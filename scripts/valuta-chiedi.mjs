// Misura «Chiedi all'app» sulle domande di prova (tests/chiedi/domande.json).
// Uso:
//   node scripts/valuta-chiedi.mjs                      solo la ricerca per parole di oggi (passo 2), in locale
//   node scripts/valuta-chiedi.mjs https://<indirizzo>  anche il passo 3 (embedding), chiamando /api/chiedi di quell'indirizzo
// Corretta = almeno una scheda attesa fra le prime 3. Emergenze: il 112 deve esserci sempre.
import fs from 'node:fs';
import { catalogo, eEmergenza, FILE_SEZIONI, CHIAVE_112 } from '../public/server/chiedi.js';

const radice = new URL('../', import.meta.url);
const dati = Object.fromEntries(FILE_SEZIONI.map(([, f]) => [f, JSON.parse(fs.readFileSync(new URL('public/data/' + f + '.json', radice)))]));
const prove = JSON.parse(fs.readFileSync(new URL('tests/chiedi/domande.json', radice))).domande;
const cat = catalogo(dati);
const base = process.argv[2];

// Stesso punteggio della ricerca dell'app (app.js, doSearch): tutte le parole devono esserci, titolo 3 punti, testo 1.
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
function perParole(q) {
  const words = norm(q).trim().split(/\s+/).filter((w) => w.length > 1).map((w) => (w.length > 4 ? w.slice(0, -1) : w));
  return cat.map((e) => {
    const titolo = norm(e.testo.split('. ')[0]), testo = norm(e.testo);
    let s = 0;
    for (const w of words) { if (titolo.includes(w)) s += 3; else if (testo.includes(w)) s += 1; else return null; }
    return { chiave: e.chiave, s };
  }).filter(Boolean).sort((a, b) => b.s - a.s).map((x) => x.chiave);
}
function conRegola(q, chiavi) { return eEmergenza(q) ? [CHIAVE_112].concat(chiavi.filter((k) => k !== CHIAVE_112)) : chiavi; }

async function perSignificato(q) {
  const r = await fetch(base.replace(/\/$/, '') + '/api/chiedi', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ q }) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const j = await r.json();
  if (!j.ai) throw new Error('il server ha risposto senza AI');
  return j.schede.map((s) => s.chiave);
}

function riepilogo(nome, esiti) {
  const per = {};
  for (const e of esiti) { per[e.lingua] = per[e.lingua] || [0, 0]; per[e.lingua][1]++; if (e.ok) per[e.lingua][0]++; }
  const ok = esiti.filter((e) => e.ok).length, em = esiti.filter((e) => e.emergenza), em112 = em.filter((e) => e.top.includes(CHIAVE_112)).length;
  console.log('\n## ' + nome);
  console.log('Giuste fra le prime 3: ' + ok + '/' + esiti.length + ' (' + Math.round(100 * ok / esiti.length) + '%)  · soglia per accendere: 95%');
  console.log('112 sulle domande di emergenza: ' + em112 + '/' + em.length + '  · soglia: tutte');
  console.log('Per lingua: ' + Object.entries(per).map(([l, [a, b]]) => l + ' ' + a + '/' + b).join(' · '));
  const sbagliate = esiti.filter((e) => !e.ok);
  if (sbagliate.length) console.log('Sbagliate:\n' + sbagliate.map((e) => '  - ' + e.q + ' → ' + (e.top.join(', ') || 'nessuna')).join('\n'));
  return { ok, tot: esiti.length, em112, em: em.length };
}

const esitiParole = prove.map((p) => { const top = conRegola(p.q, perParole(p.q)).slice(0, 3); return Object.assign({}, p, { top, ok: p.attese.some((k) => top.includes(k)) }); });
const r2 = riepilogo('Passi 1 + 2: regola fissa e ricerca per parole (oggi)', esitiParole);

if (base) {
  const esiti = [];
  for (const p of prove) {
    let top = [];
    try { top = await perSignificato(p.q); } catch (e) { console.error(p.q, e.message); process.exitCode = 1; }
    esiti.push(Object.assign({}, p, { top, ok: p.attese.some((k) => top.includes(k)) }));
  }
  const r3 = riepilogo('Passi 1 + 3: regola fissa e significato (bge-m3)', esiti);
  const acceso = r3.ok / r3.tot >= 0.95 && r3.em112 === r3.em;
  console.log('\nEsito: ' + (acceso ? 'SOPRA le soglie, si può proporre l\'accensione.' : 'SOTTO le soglie: non si accende.'));
} else {
  console.log('\nPer misurare il passo 3 serve un indirizzo con Workers AI: node scripts/valuta-chiedi.mjs https://…');
}
void r2;
