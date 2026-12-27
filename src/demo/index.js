/* Le sei finestre animate: ogni demo è una funzione pura di p, guidata dallo scorrimento. */
import scrivi from './scrivi.js';
import esplora from './esplora.js';
import segui from './segui.js';
import vedi from './vedi.js';
import proteggi from './proteggi.js';
import chiedi from './chiedi.js';

const DEMO = { scrivi, esplora, segui, vedi, proteggi, chiedi };

/**
 * Crea la demo dentro il contenitore.
 *
 * @param {HTMLElement} contenitore l'elemento da riempire: la finestra ne prende le misure
 * @param {'scrivi'|'esplora'|'segui'|'vedi'|'proteggi'|'chiedi'} nome
 * @returns {{avanza(p: number): void}} avanza porta la demo allo stato p, da 0 a 1
 */
export function montaDemo(contenitore, nome) {
  const demo = DEMO[nome](contenitore);
  let ultimo = 0;
  const rimisura = () => {
    if (!contenitore.clientWidth || !contenitore.clientHeight) return;
    demo.misura(contenitore.clientWidth, contenitore.clientHeight);
    demo.avanza(ultimo);
  };
  demo.avanza(0);
  // Le uniche letture di layout: quando cambia la misura, e quando arrivano i font.
  new ResizeObserver(rimisura).observe(contenitore);
  document.fonts?.ready.then(rimisura);
  return {
    avanza(p) {
      const q = Math.min(1, Math.max(0, p));
      if (q === ultimo) return;
      ultimo = q;
      demo.avanza(q);
    },
  };
}
