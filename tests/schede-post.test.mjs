import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pulisciScheda } from '../public/server/ai.js';

const ZONE = ['Fornillo', 'Nocelle'];

test('un evento senza data diventa notizia', () => {
  const s = pulisciScheda({ tipo: 'evento', titolo_it: 'Concerto in piazza', dal: '' }, '2026-12-18T10:00:00+0000', ZONE);
  assert.equal(s.tipo, 'info');
});

test('un avviso senza date parte dal giorno del post e dura tre giorni', () => {
  const s = pulisciScheda({ tipo: 'avviso', titolo_it: 'Interruzione idrica', servizio: 'acqua', zone: ['Fornillo', 'Marte'] }, '2026-12-18T10:00:00+0000', ZONE);
  assert.equal(s.tipo, 'avviso');
  assert.equal(s.dal, '2026-12-18');
  assert.equal(s.al, '2026-12-20');
  assert.equal(s.servizio, 'acqua');
  assert.deepEqual(s.zone, ['Fornillo']);
});

test('tipi, categorie e orari sconosciuti vengono ripuliti', () => {
  const s = pulisciScheda({ tipo: 'promo', titolo_it: 'Auguri', categoria: 'boh', ora: 'sera' }, '2026-12-18', ZONE);
  assert.equal(s.tipo, 'info');
  assert.equal(s.categoria, 'comunicati');
  assert.equal(s.ora, '');
});

test('senza titolo non c\'è scheda', () => {
  assert.equal(pulisciScheda({ tipo: 'info', titolo_it: '  ' }, '2026-12-18', ZONE), null);
});

test('un evento con fine prima dell\'inizio dura un giorno', () => {
  const s = pulisciScheda({ tipo: 'evento', titolo_it: 'Presepe vivente', dal: '2026-12-26', al: '2026-12-01', ora: '18.30' }, '2026-12-18', ZONE);
  assert.equal(s.al, '2026-12-26');
  assert.equal(s.ora, '18:30');
});

test('un post con più appuntamenti diventa un elenco di eventi', () => {
  const s = pulisciScheda({ tipo: 'info', titolo_it: 'Appuntamenti dal 20 al 25 dicembre', eventi: [
    { titolo_it: 'Brindisi della vigilia', data: '2026-12-24', ora: '11:00', luogo: 'Piazza Thurnau' },
    { titolo_it: 'Santa Claus Village', data: '2026-12-23', ora: '12:00–16:00', luogo: 'Spiaggia Grande' },
    { titolo_it: 'Senza data', data: 'domani' }
  ] }, '2026-12-18', ZONE);
  assert.equal(s.tipo, 'evento');
  assert.equal(s.eventi.length, 2);
  assert.equal(s.dal, '2026-12-23');
  assert.equal(s.al, '2026-12-24');
  assert.equal(s.eventi[1].ora, '12:00');
});
