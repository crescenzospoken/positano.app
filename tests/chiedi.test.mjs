// «Chiedi all'app» (prototipo): catalogo, regola delle emergenze, scelta delle schede. Nessuna chiamata all'AI.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { catalogo, scegli, rispondi, eEmergenza, FILE_SEZIONI, CHIAVE_112 } from '../public/server/chiedi.js';

const dati = Object.fromEntries(FILE_SEZIONI.map(([, f]) => [f, JSON.parse(fs.readFileSync(new URL('../public/data/' + f + '.json', import.meta.url)))]));
const prove = JSON.parse(fs.readFileSync(new URL('./chiedi/domande.json', import.meta.url))).domande;

test('ogni scheda attesa nelle prove esiste nel catalogo', () => {
  const chiavi = new Set(catalogo(dati).map((x) => x.chiave));
  assert.ok(chiavi.has(CHIAVE_112));
  for (const p of prove) for (const k of p.attese) assert.ok(chiavi.has(k), k + ' (' + p.q + ')');
});

test('regola fissa: tutte le domande di emergenza portano il 112, poche false', () => {
  const em = prove.filter((p) => p.emergenza), altre = prove.filter((p) => !p.emergenza);
  for (const p of em) assert.ok(eEmergenza(p.q), 'manca il 112: ' + p.q);
  const falsi = altre.filter((p) => eEmergenza(p.q));
  // Meglio un 112 in più che uno in meno: in cima resta il 112, sotto le schede giuste.
  assert.ok(falsi.length <= 5, 'troppi 112 fuori luogo: ' + falsi.map((p) => p.q).join(' | '));
});

test('scelta: 112 primo in emergenza, massimo 3 schede, soglia rispettata', () => {
  const indice = [{ chiave: 'a', v: [1, 0] }, { chiave: 'b', v: [0.9, 0.1] }, { chiave: 'c', v: [0.8, 0.2] }, { chiave: 'd', v: [0.7, 0.3] }, { chiave: 'z', v: [0, 1] }];
  const r = scegli('ambulanza subito', [1, 0], indice);
  assert.equal(r.schede[0].chiave, CHIAVE_112);
  assert.equal(r.schede.length, 3);
  const n = scegli('orari bus', [1, 0], indice);
  assert.deepEqual(n.schede.map((x) => x.chiave), ['a', 'b', 'c']);
  assert.ok(!n.schede.some((x) => x.chiave === 'z'));
});

test('senza AI risponde solo la regola, e non inventa schede', async () => {
  const r = await rispondi({}, 'incidente in strada', async () => dati);
  assert.deepEqual(r.schede.map((x) => x.chiave), [CHIAVE_112]);
  assert.equal(r.ai, false);
  assert.deepEqual((await rispondi({}, 'orari del bus', async () => dati)).schede, []);
});

test('con AI finta: risponde solo con chiavi del catalogo', async () => {
  const env = { AI: { run: async (m, { text }) => ({ data: text.map((t) => [t.length % 7 + 1, t.length % 5 + 1, 1]) }) } };
  const chiavi = new Set(catalogo(dati).map((x) => x.chiave));
  const r = await rispondi(env, 'dove butto il vetro', async () => dati);
  assert.equal(r.ai, true);
  assert.ok(r.schede.length <= 3);
  for (const s of r.schede) assert.ok(chiavi.has(s.chiave));
});
