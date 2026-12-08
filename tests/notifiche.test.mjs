// Regole delle notifiche push (v0.6): solo servizio, niente politica, periodo elettorale (L. 28/2000, art. 9).
import test from 'node:test';
import assert from 'node:assert/strict';
import { controllaNotifica, inPeriodoElettorale } from '../public/server/notifiche.js';

const periodo = { dal: '2027-04-20', al: '2027-05-24' };
const n = (o) => Object.assign({ titolo: 'Acqua sospesa a Liparlati', testo: 'Giovedì dalle 9 alle 14 per lavori Ausino.', tipo: 'servizio' }, o);

test('fuori periodo: serve un tipo di servizio', () => {
  assert.equal(controllaNotifica(n(), null, '2026-12-08'), null);
  assert.match(controllaNotifica(n({ tipo: '' }), null, '2026-12-08'), /tipo/);
  assert.match(controllaNotifica(n({ tipo: 'eventi' }), null, '2026-12-08'), /tipo/);
});

test('niente nomi, ruoli o temi politici, ma «ordinanza sindacale» va bene', () => {
  assert.match(controllaNotifica(n({ testo: 'La Sindaca informa che...' }), null, '2026-12-08'), /politic/);
  assert.match(controllaNotifica(n({ titolo: "L'assessore ai lavori" }), null, '2026-12-08'), /politic/);
  assert.match(controllaNotifica(n({ testo: 'Domenica si vota a scuola' }), null, '2026-12-08'), /politic/);
  assert.equal(controllaNotifica(n({ tipo: 'strade', titolo: 'Ordinanza sindacale: chiusa via Pasitea' }), null, '2026-12-08'), null);
});

test('periodo elettorale: solo servizi indispensabili e con conferma', () => {
  assert.ok(inPeriodoElettorale(periodo, '2027-04-20'));
  assert.ok(inPeriodoElettorale(periodo, '2027-05-24'));
  assert.ok(!inPeriodoElettorale(periodo, '2027-05-25'));
  assert.ok(!inPeriodoElettorale(null, '2027-05-01'));
  assert.match(controllaNotifica(n({ tipo: 'rifiuti' }), periodo, '2027-05-01'), /Periodo elettorale/);
  assert.match(controllaNotifica(n(), periodo, '2027-05-01'), /impersonale e indispensabile/);
  assert.equal(controllaNotifica(n({ indispensabile: true }), periodo, '2027-05-01'), null);
  assert.equal(controllaNotifica(n({ tipo: 'allerta', indispensabile: true, titolo: 'Allerta meteo arancione' }), periodo, '2027-05-01'), null);
});
