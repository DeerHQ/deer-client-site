/* Un ambiente protetto: la striscia rossa, l'avviso, la conferma e nessuna riga toccata. */
import { barraEditor, classe, editor, finestra, fra, griglia, icona, mostra, navigatore, pallino, pezzi, puntatore, reale, scheda, scrittura, testo } from './base.js';
import { tr } from '../lingua.js';

const RIGHE = [
  [1, 3, 'shipped', 72, '02 18:23'], [2, 14, 'paid', 18, '02 23:28'], [3, 2, 'pending', 48, '03 07:46'], [4, 2, 'pending', 118, '03 09:32'],
  [5, 1, 'paid', 55.5, '03 17:40'], [6, 7, 'paid', 227.7, '03 23:33'], [7, 5, 'paid', 138.4, '04 07:22'], [8, 2, 'pending', 186, '04 13:45'],
  [9, 9, 'shipped', 403.5, '04 18:53'], [10, 10, 'pending', 102, '04 23:38'], [11, 6, 'pending', 369.5, '05 04:26'], [12, 2, 'returned', 22, '05 10:06'],
  [13, 3, 'paid', 340, '05 18:40'], [14, 3, 'pending', 339, '05 22:58'],
].map(([id, c, s, a, d]) => [id, c, s, reale(a), `2026-01-${d}`]);

export default function proteggi(contenitore) {
  contenitore.innerHTML = finestra({
    cls: 'd-proteggi',
    schede: scheda({ nome: 'Shop (production) 1', segno: `${pallino('prod')}<small class="d-amb d-prod d-pieno">PROD</small>`, stato: 'd-attiva d-t-prod' }),
    nav: navigatore({ scelta: 'PROD' }),
    corpo: `<div class="d-striscia"></div>${barraEditor({ nome: 'Shop (production)', amb: 'PROD' })}
      <div class="d-editor" data-r="editor"><div class="d-nota d-avviso" data-r="nota">${tr('DELETE senza WHERE: cambia tutte le righe')}</div></div>
      <div class="d-problemi"><span data-r="problemi"></span></div>
      <div class="d-linguette"><span data-r="lRis">${icona('tabella')}${tr('Risultati')}</span><span data-r="lOut">${icona('uscita', 'icon')}${tr('Output')}</span></div>
      <div class="d-risultati"><div class="d-pagina" data-r="pRis"><div data-r="griglia"></div></div><div class="d-pagina d-uscita" data-r="pOut"><div>15:18:24&nbsp; ✓ SELECT * FROM orders; <span class="d-larga">— ${tr('200 righe (altre disponibili)')} · 3 ms</span></div><div data-r="saltata">15:19:02&nbsp; ⊘ ${tr('non eseguita')}: DELETE FROM orders;</div></div></div>
      <div class="d-piede"><span data-r="piede"><strong>${tr('200 righe')}</strong> · 3 ms · ${tr('altre disponibili')}</span></div>`,
    extra: `<div class="d-dialogo d-d-conferma" data-r="dialogo"><header>${tr("Confermi l'esecuzione?")}</header><section><h3>${tr("Confermi l'esecuzione?")}</h3><p>${tr('Connessione «Shop (production)» (PROD), database «shop.db».')}<br>${tr("L'istruzione può cancellare dati o oggetti (DROP, TRUNCATE, DELETE o UPDATE senza WHERE).")}</p><p>DELETE FROM orders;</p></section><footer><span class="d-bott">OK</span><span class="d-bott d-acc" data-r="annulla">${tr('Annulla')}</span></footer></div>`,
  });
  const radice = contenitore.firstElementChild;
  const r = pezzi(radice);
  const ed = editor(r.editor, 3);
  const g = griglia(r.griglia, [
    { nome: 'id', tipo: 'integer', chiave: 'chiave', num: 1, w: 0.75 }, { nome: 'customer_id', tipo: 'integer', chiave: 'legame', num: 1, w: 1 },
    { nome: 'status', tipo: 'text', w: 0.9 }, { nome: 'amount', tipo: 'real', num: 1, w: 0.9 }, { nome: 'created_at', tipo: 'text', w: 1.5, via: 'm' },
  ], RIGHE.length);
  g.riempi(RIGHE);
  const scrive = scrittura('SELECT * FROM orders;\n', [{ da: 0.03, a: 0.15, metti: 'DELETE FROM orders;' }]);
  const topo = puntatore(radice, r.mouse, [
    [0, g.celle[2][3], 0.6], [0.16, g.celle[2][3], 0.6], [0.2, r.nota, 0.1, -0.35], [0.28, r.nota, 0.1, -0.35], [0.33, r.esegui, 0.84, 0.72], [0.52, r.esegui, 0.84, 0.72],
    [0.62, r.annulla, 0.84, 0.72], [0.7, r.annulla, 0.84, 0.72], [0.77, r.lOut], [0.8, r.lOut], [0.85, r.lOut, 1.6, 4.2], [1, r.lOut, 1.6, 4.2],
  ], [0.345, 0.65, 0.785]);

  return {
    misura: topo.misura,
    avanza(p) {
      const { testo: t, pos } = scrive(p);
      const avviso = p >= 0.17;
      ed.imposta(t, { pos, onde: avviso ? [{ riga: 1, da: 0, lungo: 18, tipo: 'avv' }] : [] });
      mostra(r.nota, fra(p, 0.19, 0.29));
      testo(r.problemi, avviso ? tr('0 errori, 1 avviso') : '');
      classe(r.esegui, 'd-premuto', fra(p, 0.337, 0.367));
      mostra(r.dialogo, fra(p, 0.36, 0.66));
      classe(r.annulla, 'd-premuto', fra(p, 0.642, 0.672));
      const uscita = p >= 0.79;
      classe(r.lRis, 'd-attiva', !uscita);
      classe(r.lOut, 'd-attiva', uscita);
      mostra(r.pRis, !uscita);
      mostra(r.pOut, uscita);
      mostra(r.piede, !uscita);
      topo.avanza(p);
    },
  };
}
