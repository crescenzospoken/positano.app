/* Positano.app · «Chiedi all'app» (prototipo, ramo claude/chiedi-app).
   L'AI non scrive nulla: confronta il significato della domanda con le schede che esistono già
   e restituisce al massimo 3 chiavi di schede. Il contenuto lo disegna il telefono dai dati verificati.
   Passi: (1) regole fisse per le emergenze, senza modello; (3) embedding multilingue bge-m3 su Workers AI.
   Il passo (2) è la ricerca locale dell'app; il passo (4), llama con elenco chiuso, non c'è finché le prove non lo chiedono.
   Le domande non si salvano da nessuna parte. */

export const MODELLO_EMBEDDING = '@cf/baai/bge-m3';
export const CHIAVE_112 = 'emergenze/112';
export const SOGLIA = 0.45; // sotto questa somiglianza la scheda non si propone (da tarare con le prove)
export const MAX_SCHEDE = 3;

import { eEmergenza } from '../js/emergenza.js';
export { eEmergenza };

/* Le sezioni con un file dati e le pagine intere, con le stesse chiavi che usa la ricerca dell'app (sezione/id). */
export const FILE_SEZIONI = [['emergenze', 'numeri-utili'], ['servizi', 'servizi'], ['chiamo', 'chi-chiamo'], ['muoversi', 'trasporti'], ['rifiuti', 'rifiuti'],
  ['eventi', 'eventi'], ['regole', 'regole'], ['mare', 'spiagge'], ['sentieri', 'sentieri'], ['luoghi', 'luoghi'], ['comune', 'comune']];
export const PAGINE = {
  muoversi: 'Bus, traghetti, orari e prossime partenze. Bus timetable, ferries, next departures, SITA, Travelmar, Mobility Amalfi Coast',
  rifiuti: 'Raccolta differenziata: cosa si butta stasera, calendario, dove si butta. Rubbish and recycling collection tonight, waste calendar',
  eventi: 'Feste, eventi e cosa fare. Events, festivals, what is on',
  albo: "Albo pretorio: atti del Comune in pubblicazione, ordinanze, delibere, bandi. Official notice board, orders, resolutions",
  consiglio: 'Consiglio comunale: prossima seduta. Town council meeting',
  mappa: 'Mappa offline di Positano: fermate, farmacie, defibrillatori, spiagge. Offline map, bus stops, defibrillator',
  avvisi: 'Avvisi in corso: acqua sospesa, strade chiuse, lavori. Current notices: water cuts, road closures, works',
  inverno: "Locali aperti d'inverno, bar, ristoranti, negozi aperti. Open in winter, what is open now",
  zona: 'La tua zona e le notifiche. Your area and notifications',
  regole: 'Regole del giorno: ZTL, targhe alterne, divieti. Traffic rules, restricted traffic zone, alternate plates'
};

function flat(x) {
  if (x == null) return '';
  if (Array.isArray(x)) return x.map(flat).join(' ');
  if (typeof x === 'object') return [x.it, x.en, x.label && flat(x.label), x.n].filter(Boolean).join(' ');
  return String(x);
}
function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }

/* dati: { 'numeri-utili': {...}, servizi: {...}, ... } → [{ chiave, testo }] */
export function catalogo(dati) {
  const out = [];
  const add = function (chiave, parti) { out.push({ chiave: chiave, testo: parti.map(flat).filter(Boolean).join('. ').replace(/\s+/g, ' ').slice(0, 1200) }); };
  FILE_SEZIONI.forEach(function (sf) {
    const sec = sf[0], d = dati[sf[1]];
    if (!d) return;
    (d.gruppi || []).forEach(function (g) {
      (g.voci || []).forEach(function (v) { if (v.id) add(sec + '/' + v.id, [v.nome, v.sottotitolo, g.titolo, v.nota, v.cerca, v.dettagli, v.punti]); });
    });
    if (sec === 'eventi') (d.eventi || []).forEach(function (e) { if (e.id) add('eventi/' + e.id, [e.titolo, e.luogo, e.nota, e.cerca]); });
    if (sec === 'rifiuti') (d.glossario || []).forEach(function (g) { add('rifiuti/g-' + norm(flat(g.voce && (g.voce.it || g.voce))), [g.voce, g.dove, g.cerca]); });
  });
  Object.keys(PAGINE).forEach(function (p) { add(p, [PAGINE[p]]); });
  return out;
}

export function coseno(a, b) {
  let p = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) { p += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; }
  return na && nb ? p / Math.sqrt(na * nb) : 0;
}

/* Sceglie fino a MAX_SCHEDE chiavi sopra la soglia. Con una domanda di emergenza il 112 va sempre primo. */
export function scegli(q, vq, indice, opzioni) {
  const soglia = (opzioni && opzioni.soglia) || SOGLIA, max = (opzioni && opzioni.max) || MAX_SCHEDE;
  const em = eEmergenza(q);
  const ordinate = vq ? indice.map(function (x) { return { chiave: x.chiave, punteggio: coseno(vq, x.v) }; })
    .filter(function (x) { return x.punteggio >= soglia; }).sort(function (a, b) { return b.punteggio - a.punteggio; }) : [];
  const scelte = (em ? [{ chiave: CHIAVE_112, punteggio: 1, regola: true }] : []).concat(ordinate.filter(function (x) { return !em || x.chiave !== CHIAVE_112; }));
  return { emergenza: em, schede: scelte.slice(0, max).map(function (x) { return { chiave: x.chiave, punteggio: Math.round(x.punteggio * 1000) / 1000, regola: !!x.regola }; }) };
}

/* Indice in memoria per isolato: si ricalcola solo se cambiano i dati.
   shortcut: niente Vectorize né tabella D1 per ~170 schede; se le schede superano qualche migliaio, passare a Vectorize. */
let cacheIndice = null;
async function firma(testi) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(testi.join('\n')));
  return Array.from(new Uint8Array(b).slice(0, 8), function (x) { return x.toString(16).padStart(2, '0'); }).join('');
}
async function embed(env, testi) {
  const out = [];
  for (let i = 0; i < testi.length; i += 50) {
    const r = await env.AI.run(MODELLO_EMBEDDING, { text: testi.slice(i, i + 50) });
    if (!r || !Array.isArray(r.data)) throw new Error('embedding non disponibile');
    out.push.apply(out, r.data);
  }
  return out;
}
export async function indice(env, dati) {
  const cat = catalogo(dati);
  const f = await firma(cat.map(function (x) { return x.chiave + '|' + x.testo; }));
  if (cacheIndice && cacheIndice.firma === f) return cacheIndice.voci;
  const vettori = await embed(env, cat.map(function (x) { return x.testo; }));
  cacheIndice = { firma: f, voci: cat.map(function (x, i) { return { chiave: x.chiave, v: vettori[i] }; }) };
  return cacheIndice.voci;
}

/* Risposta di /api/chiedi. Senza AI risponde lo stesso con la sola regola delle emergenze. */
export async function rispondi(env, q, caricaDati) {
  q = String(q || '').trim().slice(0, 200);
  if (q.length < 3) return { schede: [], emergenza: false, ai: false };
  let vq = null, idx = [], ai = false;
  if (env && env.AI && typeof env.AI.run === 'function') {
    try {
      idx = await indice(env, await caricaDati());
      vq = (await embed(env, [q]))[0];
      ai = true;
    } catch (e) { console.error('chiedi', e && e.message); }
  }
  return Object.assign(scegli(q, vq, idx), { ai: ai });
}
