// Instagram del Comune: forma dei post e titoli. Nessuna chiamata a Meta o all'AI.
import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizza, titolo, account } from '../public/server/instagram.js';

test('carosello: una foto per slide, solo https, video con anteprima', () => {
  const p = normalizza({ id: 1, caption: 'X', permalink: 'https://www.instagram.com/p/a/', timestamp: '2026-11-02T10:00:00+0000', media_type: 'CAROUSEL_ALBUM',
    children: { data: [{ media_type: 'IMAGE', media_url: 'https://a/1.jpg' }, { media_type: 'VIDEO', thumbnail_url: 'https://a/2.jpg' }, { media_type: 'IMAGE', media_url: 'http://a/3.jpg' }] } });
  assert.deepEqual(p.foto, ['https://a/1.jpg', 'https://a/2.jpg']);
  assert.equal(p.id, '1');
});

test('foto singola e post senza immagini', () => {
  assert.deepEqual(normalizza({ id: '2', media_type: 'IMAGE', media_url: 'https://a/x.jpg' }).foto, ['https://a/x.jpg']);
  assert.deepEqual(normalizza({ id: '3', media_type: 'IMAGE' }).foto, []);
});

test('titolo: prima riga utile, maiuscolo addolcito, senza hashtag', () => {
  assert.equal(titolo('RISTORANTI E BAR APERTI\nStagione invernale'), 'Ristoranti e bar aperti');
  assert.equal(titolo('\n#positano\nAcqua sospesa a Liparlati #avviso'), 'Acqua sospesa a Liparlati');
  assert.equal(titolo(''), 'Post del Comune');
});

test('account: valore di base e nomi non validi', () => {
  assert.equal(account({}), 'comunepositanoofficial');
  assert.equal(account({ IG_COMUNE: '@Altro.Account' }), 'altro.account');
  assert.equal(account({ IG_COMUNE: 'x){media}' }), 'comunepositanoofficial');
});
