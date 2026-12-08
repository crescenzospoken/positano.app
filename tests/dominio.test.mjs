import test from 'node:test';
import assert from 'node:assert/strict';
import { reindirizza } from '../public/server/dominio.js';

test('vecchi host: 301 su GET, 308 su POST, percorso e query conservati', () => {
  const r = reindirizza(new URL('https://positano-app.crescy.workers.dev/#x'), 'GET');
  assert.equal(r.status, 301);
  assert.equal(r.headers.get('Location'), 'https://positanoapp.cre.cy/');
  const p = reindirizza(new URL('https://positano.cre.cy/api/chiedi?a=1'), 'POST');
  assert.equal(p.status, 308);
  assert.equal(p.headers.get('Location'), 'https://positanoapp.cre.cy/api/chiedi?a=1');
});

test('dominio nuovo e anteprime dei rami: nessun reindirizzamento', () => {
  assert.equal(reindirizza(new URL('https://positanoapp.cre.cy/'), 'GET'), null);
  assert.equal(reindirizza(new URL('https://claude-x-positano-app.crescy.workers.dev/'), 'GET'), null);
});
