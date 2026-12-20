/* Positano.app · intelligenza artificiale con Workers AI di Cloudflare (nessuna chiave esterna, nessun dato personale).
   Usata solo per: bozza di avviso da un testo del Comune (la redazione approva sempre) e traduzione in inglese,
   segnalata come automatica (AI Act, art. 50). Mai per riscrivere o riassumere atti: fa fede solo l'Albo del Comune.
   Se il servizio non risponde, le funzioni restituiscono null e l'app continua senza. */

const MODELLO = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';

export function disponibile(env) { return !!(env && env.AI && typeof env.AI.run === 'function'); }

async function chiedi(env, sistema, utente, schema, maxTok) {
  if (!disponibile(env)) return null;
  try {
    const r = await env.AI.run(MODELLO, {
      messages: [{ role: 'system', content: sistema }, { role: 'user', content: utente }],
      response_format: { type: 'json_schema', json_schema: schema },
      max_tokens: maxTok || 700, temperature: 0.2
    });
    let v = r && r.response;
    if (typeof v === 'string') { const m = v.match(/\{[\s\S]*\}/); v = m ? JSON.parse(m[0]) : null; }
    return v && typeof v === 'object' ? v : null;
  } catch (e) {
    console.error('AI', e && e.message);
    return null;
  }
}

const S = function (props) { return { type: 'object', properties: props, required: Object.keys(props) }; };
const STR = { type: 'string' };

export async function traduci(env, campi) {
  const chiavi = Object.keys(campi).filter(function (k) { return campi[k]; });
  if (!chiavi.length) return {};
  const props = {};
  chiavi.forEach(function (k) { props[k] = STR; });
  return chiedi(env,
    'Traduci dall\'italiano all\'inglese testi di servizio di un Comune, per residenti e visitatori. Inglese semplice e cortese, nessuna aggiunta, ' +
    'mantieni nomi di luoghi, numeri, orari e date. Rispondi solo con il JSON richiesto.',
    JSON.stringify(Object.fromEntries(chiavi.map(function (k) { return [k, campi[k]]; }))), S(props));
}

export const CATEGORIE = ['emergenze', 'viabilita', 'cultura', 'sanita', 'sport', 'ambiente', 'turismo', 'scuole', 'lavori', 'sociale', 'oggi', 'comunicati', 'istituzionale', 'protezione-civile'];

export async function bozzaAvviso(env, post, oggiIso, zone) {
  return chiedi(env,
    'Sei la redazione dell\'app civica di Positano. Da un testo del Comune (avviso del sito, comunicato o post social) prepara la BOZZA di un avviso breve e chiaro. ' +
    'Usa solo informazioni presenti nel testo; se una data non c\'è usa per «dal» la data del testo e per «al» la stessa data o pochi giorni dopo. ' +
    'Date in formato AAAA-MM-GG. Titolo massimo 90 caratteri, testo massimo 400. «servizio»: acqua, luce, gas, strade oppure stringa vuota. ' +
    '«zone»: solo nomi presi da questo elenco se il post li cita, altrimenti elenco vuoto: ' + zone.join(', ') + '. ' +
    '«categoria» una di: ' + CATEGORIE.join(', ') + '. Rispondi solo con il JSON.',
    'Oggi: ' + oggiIso + '\nData del testo: ' + String(post.quando || '').slice(0, 10) + '\nTitolo: ' + (post.titolo || '') +
    '\nTesto: ' + String(post.testo || '').slice(0, 2500) + '\nTesto nell\'immagine: ' + String(post.testo_immagine || '').slice(0, 1200),
    S({ titolo_it: STR, testo_it: STR, titolo_en: STR, testo_en: STR, categoria: STR, dal: STR, al: STR, servizio: STR, zone: { type: 'array', items: STR } }), 900);
}

/* Aperture invernali da un post del Comune (testo e trascrizione delle slide): righe per «Importa un elenco»,
   nel formato «Nome; categoria; zona; periodi; nota». Solo dati presenti nel testo; la redazione controlla e importa. */
export async function righeAperture(env, testo, categorie, zone) {
  const v = await chiedi(env,
    'Sei la redazione dell\'app civica di Positano. Dal testo di un post del Comune con il calendario dei locali aperti d\'inverno, ' +
    'estrai un elemento per ogni locale. Usa SOLO quello che c\'è nel testo, non inventare né completare. ' +
    '«categoria» una di: ' + categorie.join(', ') + ' (se incerto: ristorante per chi fa da mangiare, bar per i bar). ' +
    '«zona»: una di queste se il testo la indica, altrimenti stringa vuota: ' + zone.join(', ') + '. ' +
    '«periodi»: intervalli di apertura come «1/11-30/11, 8/12-6/1» (giorno/mese); se il locale è aperto tutta la stagione usa «1/11-31/3». ' +
    '«nota»: giorni di chiusura, orari o altre indicazioni del testo, altrimenti stringa vuota. Rispondi solo con il JSON.',
    String(testo || '').slice(0, 12000),
    S({ locali: { type: 'array', items: S({ nome: STR, categoria: STR, zona: STR, periodi: STR, nota: STR }) } }), 3000);
  const pulisci = function (s) { return String(s || '').replace(/[;\r\n]+/g, ' ').replace(/\s+/g, ' ').trim(); };
  return v && Array.isArray(v.locali) ? v.locali.filter(function (l) { return l && pulisci(l.nome); }).map(function (l) {
    const cat = categorie.indexOf(String(l.categoria || '').toLowerCase()) !== -1 ? String(l.categoria).toLowerCase() : 'ristorante';
    const zona = zone.indexOf(l.zona) !== -1 ? l.zona : '';
    const periodi = String(l.periodi || '').split(',').map(function (s) { return s.replace(/\s+/g, ''); }).filter(function (s) { return /^\d{1,2}\/\d{1,2}-\d{1,2}\/\d{1,2}$/.test(s); }).join(', ');
    return [pulisci(l.nome), cat, zona, periodi, pulisci(l.nota)].join('; ');
  }) : null;
}

/* Post del Comune → informazione per l'app. L'AI legge didascalia e testo delle immagini e dice cos'è:
   «avviso» (chiusure, lavori, acqua, luce, strade, ordinanze, scadenze), «evento» (con una data), «info» (tutto il resto).
   Il risultato va in app in automatico, marcato come sintesi automatica con il link al post (AI Act, art. 50).
   La redazione può nasconderlo dal pannello (Proposte › Ignora). */
export const TIPI_POST = ['avviso', 'evento', 'info'];

export async function schedaPost(env, post, oggiIso, zone) {
  const v = await chiedi(env,
    'Sei la redazione di un\'app di servizio su Positano. Ricevi un post pubblico del Comune (didascalia e testo letto nelle immagini) e lo trasformi in una scheda. ' +
    'CAMPO «tipo», scegli così: ' +
    '«avviso» = il post dice che qualcosa NON funziona, è chiuso, sospeso, modificato o va fatto entro una scadenza: acqua o luce sospese, strada chiusa, orari bus cambiati, allerta meteo, ordinanza, bando o domanda con scadenza, uffici chiusi. ' +
    '«evento» = il post annuncia uno o più appuntamenti con data a cui si può partecipare: concerto, festa, laboratorio, presentazione, cinema, mercatini, escursione, cerimonia. ' +
    '«info» = tutto il resto, e SEMPRE quando il post racconta qualcosa di già avvenuto (ieri, si è svolto, è stato inaugurato, si sono accese) o fa auguri, ringraziamenti, foto. Un avviso riguarda solo oggi o il futuro. ' +
    'Esempi: «Sospensione dell\'erogazione idrica lunedì 21» → avviso. «Chiusura della SS163 a Tordigliano» → avviso. «Prossimi appuntamenti dal 20 al 25 dicembre» → evento. «Ieri abbiamo inaugurato la sede» → info. ' +
    'CAMPO «eventi»: se il tipo è «evento», un elemento per OGNI appuntamento elencato nel post (anche dieci o più), ciascuno con titolo breve, data AAAA-MM-GG, «fine» solo se dura più giorni, ora di inizio tipo 18:30, luogo, e una «nota» di una frase (chi, cosa, prenotazioni). ' +
    'Per ricavare l\'anno usa la data del post. Se il tipo non è «evento», «eventi» è un elenco vuoto. ' +
    'CAMPI «titolo»: massimo 80 caratteri, concreto, con il fatto principale (non una parola sola). «sintesi»: massimo 280 caratteri, frasi complete: cosa, dove, quando, cosa fare. ' +
    '«dal» e «al»: periodo in cui l\'avviso vale, oppure prima e ultima data degli eventi; AAAA-MM-GG o stringa vuota. «ora» e «luogo» solo se uno solo. ' +
    '«servizio»: acqua, luce, gas, strade oppure vuoto. «zone»: solo nomi di questo elenco se il post li cita: ' + zone.join(', ') + '. ' +
    '«categoria» una di: ' + CATEGORIE.join(', ') + '. ' +
    'Usa SOLO informazioni presenti nel post, non inventare. Tono neutro da servizio informativo, niente toni politici o promozionali. Compila sempre anche l\'inglese. Rispondi solo con il JSON.',
    'Oggi: ' + oggiIso + '\nData del post: ' + String(post.quando || '').slice(0, 10) + '\nDidascalia: ' + String(post.testo || '').slice(0, 3500) +
    '\nTesto nelle immagini: ' + String(post.trascritto || '').slice(0, 9000),
    S({ tipo: { type: 'string', enum: TIPI_POST }, titolo_it: STR, titolo_en: STR, sintesi_it: STR, sintesi_en: STR, categoria: STR, dal: STR, al: STR, ora: STR, luogo: STR, servizio: STR, zone: { type: 'array', items: STR },
      eventi: { type: 'array', items: S({ titolo_it: STR, titolo_en: STR, data: STR, fine: STR, ora: STR, luogo: STR, nota_it: STR, nota_en: STR }) } }), 6000);
  return v ? pulisciScheda(v, post.quando, zone) : null;
}

const GIORNO = /^\d{4}-\d{2}-\d{2}$/;
function giorniDopo(iso, n) { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
function corto(s, n) { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + '…' : s; }

/* Controlla e ripulisce quello che risponde l'AI: tipi, date e campi sempre validi. */
export function pulisciScheda(v, quando, zone) {
  const giorno = String(quando || '').slice(0, 10);
  let tipo = TIPI_POST.indexOf(String(v.tipo || '').toLowerCase()) !== -1 ? String(v.tipo).toLowerCase() : 'info';
  let dal = GIORNO.test(v.dal || '') ? v.dal : '', al = GIORNO.test(v.al || '') ? v.al : '';
  const ora = function (o) { const m = String(o || '').match(/^(\d{1,2})[:.](\d{2})/); return m ? m[1] + ':' + m[2] : ''; };
  const eventi = (Array.isArray(v.eventi) ? v.eventi : []).filter(function (e) { return e && GIORNO.test(e.data || '') && corto(e.titolo_it, 90); }).slice(0, 40).map(function (e) {
    const fine = GIORNO.test(e.fine || '') && e.fine > e.data && e.fine <= giorniDopo(e.data, 60) ? e.fine : '';
    return { titolo: { it: corto(e.titolo_it, 90), en: corto(e.titolo_en, 90) }, data: e.data, fine: fine, ora: ora(e.ora), luogo: corto(e.luogo, 80), nota: { it: corto(e.nota_it, 220), en: corto(e.nota_en, 220) } };
  });
  if (eventi.length) {
    tipo = 'evento';
    dal = eventi.map(function (e) { return e.data; }).sort()[0];
    al = eventi.map(function (e) { return e.fine || e.data; }).sort().pop();
  }
  if (tipo === 'evento' && !dal) tipo = 'info';
  if (tipo === 'avviso' && !dal) dal = GIORNO.test(giorno) ? giorno : '';
  if (tipo === 'avviso' && !dal) tipo = 'info';
  if (dal && (!al || al < dal)) al = tipo === 'avviso' ? giorniDopo(dal, 2) : dal;
  if (dal && al > giorniDopo(dal, 120)) al = giorniDopo(dal, 120);
  const titolo = corto(v.titolo_it, 90);
  if (!titolo) return null;
  return {
    tipo: tipo, titolo: { it: titolo, en: corto(v.titolo_en, 90) }, sintesi: { it: corto(v.sintesi_it, 320), en: corto(v.sintesi_en, 320) },
    categoria: CATEGORIE.indexOf(v.categoria) !== -1 ? v.categoria : (tipo === 'evento' ? 'cultura' : 'comunicati'),
    dal: dal, al: al, ora: ora(v.ora), luogo: corto(v.luogo, 80), eventi: eventi,
    servizio: ['acqua', 'luce', 'gas', 'strade'].indexOf(v.servizio) !== -1 ? v.servizio : '',
    zone: Array.isArray(v.zone) ? v.zone.filter(function (z) { return (zone || []).indexOf(z) !== -1; }) : []
  };
}
