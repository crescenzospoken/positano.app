/* Indirizzo canonico: positanoapp.cre.cy. I vecchi host rimandano qui. */
'use strict';

const HOST_CANONICO = 'positanoapp.cre.cy';
const HOST_VECCHI = ['positano.cre.cy', 'positano-app.crescy.workers.dev'];   // le anteprime dei rami hanno altri nomi e non sono toccate

/** Sui vecchi indirizzi: 301 per GET/HEAD, 308 per il resto (tiene metodo e corpo). */
export function reindirizza(url, metodo) {
  if (!HOST_VECCHI.includes(url.hostname)) return null;
  const dove = 'https://' + HOST_CANONICO + url.pathname + url.search;
  return new Response(null, { status: metodo === 'GET' || metodo === 'HEAD' ? 301 : 308, headers: { Location: dove } });
}
