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
