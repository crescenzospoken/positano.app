/* Positano.app · post pubblici del Comune su Instagram, letti con l'API ufficiale di Meta (Business Discovery).
   Il lettore è un account Instagram professionale: il suo token sta nella KV condivisa (chiave «fb:auth», solo lettura).
   ⚠️ In prova si usa l'account business di CREO: prima della pubblicazione va sostituito con un account apposito dell'app.
   Si conservano solo testo, link, data e gli indirizzi delle foto (temporanei, di Meta), mai le foto.
   Il testo nelle immagini (locandine, calendari) lo trascrive un modello di Workers AI. Poi un secondo modello fa di ogni post
   una scheda (avviso, evento o notizia) con titolo e sintesi: in app compare in automatico, marcata come sintesi automatica
   e col link al post originale. La redazione può nascondere una scheda dal pannello. */
import { schedaPost } from './ai.js';

const GRAPH = 'https://graph.facebook.com';
const ACCOUNT_BASE = 'comunepositanoofficial';
const NOME = /^[a-z0-9._]{1,30}$/;
export const MODELLO_VISIONE = '@cf/meta/llama-4-scout-17b-16e-instruct';
const MAX_FOTO = 10, MAX_BYTE = 8 * 1024 * 1024, TRASCRIVI_PER_GIRO = 3, GIORNI_TRASCRIZIONE = 21, SCHEDE_PER_GIRO = 8, GIORNI_SCHEDE = 45, ORE_ATTESA_FOTO = 6, GIORNI_CONSERVATI = 120, PAGINA = 25;

const CAMPI = [
  'id,caption,media_type,permalink,timestamp,media_url,thumbnail_url,children{media_type,media_url,thumbnail_url}',
  'id,caption,media_type,permalink,timestamp,media_url'
];

export function account(env) {
  const a = String((env && env.IG_COMUNE) || ACCOUNT_BASE).replace(/^@/, '').toLowerCase();
  return NOME.test(a) ? a : ACCOUNT_BASE;
}

async function lettore(env) {
  if (env.IG_AUTH && typeof env.IG_AUTH.get === 'function') {
    try {
      const v = await env.IG_AUTH.get('fb:auth', 'json');
      if (v && v.token && v.ig_user_id) return { token: v.token, ig_user_id: String(v.ig_user_id), nome: v.ig_username || null };
    } catch (e) { /* KV non leggibile: si prova coi segreti */ }
  }
  if (env.IG_ACCESS_TOKEN && env.IG_USER_ID) return { token: env.IG_ACCESS_TOKEN, ig_user_id: String(env.IG_USER_ID), nome: null };
  return null;
}

export function disponibile(env) { return !!(env && (env.IG_AUTH || (env.IG_ACCESS_TOKEN && env.IG_USER_ID))); }

/* Un post di Meta nella forma che conserviamo. */
export function normalizza(m) {
  const figli = (m.children && m.children.data) || [];
  const foto = (figli.length ? figli : [m]).map(function (f) { return f.media_type === 'VIDEO' ? f.thumbnail_url : f.media_url; })
    .filter(function (u) { return typeof u === 'string' && /^https:\/\//.test(u); }).slice(0, MAX_FOTO);
  return { id: String(m.id || ''), quando: String(m.timestamp || ''), testo: String(m.caption || '').slice(0, 5000), link: String(m.permalink || ''), foto: foto };
}

async function pagina(r, acc, campi, dopo) {
  const u = new URL(GRAPH + '/' + encodeURIComponent(r.ig_user_id));
  u.searchParams.set('fields', 'business_discovery.username(' + acc + '){media.limit(' + PAGINA + ')' + (dopo ? '.after(' + dopo + ')' : '') + '{' + campi + '}}');
  u.searchParams.set('access_token', r.token);
  const res = await fetch(u.toString());
  const d = await res.json().catch(function () { return null; });
  if (!d || d.error) { const e = new Error('Meta: ' + String((d && d.error && d.error.message) || res.status).slice(0, 160)); e.code = d && d.error && d.error.code; throw e; }
  const m = (d.business_discovery && d.business_discovery.media) || {};
  const c = m.paging && m.paging.cursors && m.paging.cursors.after;
  return { items: m.data || [], dopo: typeof c === 'string' && /^[A-Za-z0-9_=-]{1,512}$/.test(c) ? c : null };
}

/* Gli ultimi «quanti» post (a pagine da 25). */
export async function leggiPost(env, quanti) {
  const r = await lettore(env);
  if (!r) throw new Error('nessun token Meta');
  let campi = 0, dopo = null;
  const tutti = [];
  while (tutti.length < (quanti || PAGINA)) {
    let p;
    try { p = await pagina(r, account(env), CAMPI[campi], dopo); }
    catch (e) { if (e.code === 100 && campi < CAMPI.length - 1) { campi++; continue; } throw e; }
    tutti.push.apply(tutti, p.items);
    if (!p.dopo || !p.items.length) break;
    dopo = p.dopo;
  }
  return tutti.slice(0, quanti || PAGINA).map(normalizza).filter(function (p) { return p.id && p.link && p.quando; });
}

function base64(bytes) {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

const ISTRUZIONI = 'Trascrivi fedelmente tutto il testo leggibile in questa immagine di un post del Comune di Positano, ' +
  'riga per riga e nell\'ordine di lettura. Se c\'è una tabella o un calendario, scrivi una riga per voce con tutte le colonne separate da « | ». ' +
  'Non aggiungere commenti, non riassumere, non inventare: se una parte non si legge scrivi [illeggibile].';

/* Testo nelle foto di un post, una sezione per foto. null se l'AI non c'è o non risponde. */
export async function trascrivi(env, foto) {
  if (!env.AI || typeof env.AI.run !== 'function' || !foto.length) return null;
  const parti = [];
  for (let i = 0; i < foto.length; i++) {
    try {
      const res = await fetch(foto[i]);
      if (!res.ok) continue;
      const tipo = String(res.headers.get('content-type') || 'image/jpeg').split(';')[0];
      if (!/^image\/(jpeg|png|webp)$/.test(tipo)) continue;
      const bytes = new Uint8Array(await res.arrayBuffer());
      if (bytes.length > MAX_BYTE) continue;
      const out = await env.AI.run(MODELLO_VISIONE, {
        messages: [{ role: 'user', content: [{ type: 'text', text: ISTRUZIONI }, { type: 'image_url', image_url: { url: 'data:' + tipo + ';base64,' + base64(bytes) } }] }],
        max_tokens: 2000, temperature: 0
      });
      const t = String((out && out.response) || '').trim();
      if (t) parti.push((foto.length > 1 ? '[Foto ' + (i + 1) + ']\n' : '') + t);
    } catch (e) { console.error('trascrivi', e && e.message); }
  }
  return parti.length ? parti.join('\n\n').slice(0, 20000) : null;
}

/* Trascrive adesso le foto di un post (dal pannello). */
export async function trascriviPost(env, id) {
  const p = await env.DB.prepare('SELECT foto FROM social WHERE id = ?').bind(id).first();
  if (!p) return null;
  const t = await trascrivi(env, JSON.parse(p.foto || '[]'));
  if (t) await env.DB.prepare('UPDATE social SET trascritto = ?, scheda = CASE WHEN scheda LIKE \'%"fissa":true%\' THEN scheda ELSE NULL END WHERE id = ?').bind(t, id).run();
  return t;
}

/* Dal cron (25 post) o dal pannello (fino a 100): aggiorna i post e trascrive le foto dei più recenti, pochi per giro. */
export async function sincronizzaInstagram(env, quanti, zone) {
  if (!disponibile(env)) return { saltato: 'nessun lettore configurato' };
  const posts = await leggiPost(env, quanti || PAGINA);
  const adesso = new Date().toISOString(), acc = account(env);
  for (const p of posts) {
    await env.DB.prepare('INSERT INTO social (id, account, quando, testo, link, foto, visto) VALUES (?,?,?,?,?,?,?) ' +
      'ON CONFLICT(id) DO UPDATE SET testo = excluded.testo, link = excluded.link, foto = excluded.foto, visto = excluded.visto')
      .bind(p.id, acc, p.quando, p.testo, p.link, JSON.stringify(p.foto), adesso).run();
  }
  const recenti = new Date(Date.now() - GIORNI_TRASCRIZIONE * 864e5).toISOString().slice(0, 10);
  const da = (await env.DB.prepare("SELECT id, foto FROM social WHERE trascritto IS NULL AND foto != '[]' AND quando >= ? ORDER BY quando DESC LIMIT ?").bind(recenti, TRASCRIVI_PER_GIRO).all()).results;
  let trascritti = 0;
  for (const p of da) {
    const t = await trascrivi(env, JSON.parse(p.foto || '[]'));
    if (t) { await env.DB.prepare('UPDATE social SET trascritto = ?, scheda = CASE WHEN scheda LIKE \'%"fissa":true%\' THEN scheda ELSE NULL END WHERE id = ?').bind(t, p.id).run(); trascritti++; }
  }
  const schede = await faiSchede(env, zone || []);
  await env.DB.prepare("DELETE FROM social WHERE quando < datetime('now', ?)").bind('-' + GIORNI_CONSERVATI + ' day').run();
  return { letti: posts.length, trascritti: trascritti, schede: schede };
}

/* Prima riga utile della didascalia, come titolo in redazione. */
export function titolo(testo) {
  const r = String(testo || '').split(/\r?\n/).map(function (s) { return s.replace(/#[\p{L}\p{N}_]+/gu, '').trim(); }).find(function (s) { return /\p{L}/u.test(s); }) || 'Post del Comune';
  const t = r.length > 90 ? r.slice(0, 90).replace(/\s+\S*$/, '') + '…' : r;
  const lettere = t.replace(/[^\p{L}]/gu, ''), maiuscole = t.replace(/[^\p{Lu}]/gu, '');
  return lettere.length >= 4 && maiuscole.length / lettere.length > 0.8 ? t.charAt(0) + t.slice(1).toLowerCase() : t;
}

/* Una scheda con «fissa»: true è stata scritta o corretta a mano e non si rifà.
   Schede dei post recenti ancora da leggere: prima si aspetta il testo delle immagini (fino a 6 ore), poi si va comunque. */
export async function faiSchede(env, zone) {
  if (!env.AI || typeof env.AI.run !== 'function') return 0;
  const da = new Date(Date.now() - GIORNI_SCHEDE * 864e5).toISOString().slice(0, 10);
  const attesa = new Date(Date.now() - ORE_ATTESA_FOTO * 36e5).toISOString();
  const righe = (await env.DB.prepare("SELECT id, quando, testo, trascritto FROM social WHERE scheda IS NULL AND (testo != '' OR trascritto IS NOT NULL) AND quando >= ? AND (trascritto IS NOT NULL OR foto = '[]' OR quando < ?) ORDER BY quando DESC LIMIT ?")
    .bind(da, attesa, SCHEDE_PER_GIRO).all()).results;
  const oggi = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Rome' });
  let n = 0;
  for (const r of righe) {
    const sc = await schedaPost(env, r, oggi, zone);
    if (sc) { await env.DB.prepare('UPDATE social SET scheda = ? WHERE id = ?').bind(JSON.stringify(sc), r.id).run(); n++; }
  }
  return n;
}
