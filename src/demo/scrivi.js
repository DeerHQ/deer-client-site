/* Scrivere una query: completamento, errore prima di eseguire, risultati. */
import { barraEditor, classe, editor, fase, finestra, fra, griglia, icona, mostra, navigatore, pallino, pezzi, puntatore, reale, scheda, scrittura, testo } from './base.js';
import { tr } from '../lingua.js';

const INIZIO = 'SELECT c.name, c.cty,\n  COUNT(*) AS orders,\n  ROUND(SUM(o.amount), 2) AS total\n';
const RIGHE = [
  ['Grace Lindqvist', 'New York', 143, reale(19816.2)], ['Hedy Baumann', 'Vienna', 120, reale(19446.1)],
  ['Alan Whitfield', 'Manchester', 142, reale(19257.2)], ['Linus Virtanen', 'Helsinki', 105, reale(15516.3)],
  ['Katherine Reyes', 'Madrid', 100, reale(14594.1)], ['Margaret Doyle', 'Boston', 99, reale(13939.7)],
  ['Edsger de Wit', 'Rotterdam', 80, reale(13814.9)], ['Barbara Okafor', 'Lagos', 76, reale(12663.2)],
  ['Ada Moreau', 'London', 82, reale(12482.1)], ['Donald Fischer', 'Berlin', 65, reale(10396.2)],
];
const PROPOSTE = [['amount', 'real'], ['created_at', 'text'], ['customer_id', 'integer'], ['id', 'integer'], ['status', 'text']];

export default function scrivi(contenitore) {
  contenitore.innerHTML = finestra({
    cls: 'd-scrivi',
    schede: scheda({ nome: 'Shop (local) 1 •', segno: pallino('dev'), stato: 'd-attiva' }),
    nav: navigatore(),
    corpo: `${barraEditor()}
      <div class="d-editor" data-r="editor">
        <div class="d-completa" data-r="completa">${PROPOSTE.map(([n, t]) => `<div><b>C</b><span>${n}</span><small>${t} · orders</small></div>`).join('')}</div>
        <div class="d-nota" data-r="nota">${tr("La colonna cty non c'è in customers")}</div>
      </div>
      <div class="d-problemi"><span data-r="problemi"></span></div>
      <div class="d-risultati"><div data-r="griglia"></div>
        <div class="d-attesa" data-r="attesa"><span>${icona('tabella', 'link')}</span><strong>${tr('Ancora nessun risultato')}</strong><p>${tr('Esegui una query per vedere i risultati')}</p></div></div>
      <div class="d-piede"><span data-r="piede"><strong>${tr('10 righe')}</strong> · 4 ms</span></div>`,
  });
  const radice = contenitore.firstElementChild;
  const r = pezzi(radice);
  const ed = editor(r.editor, 8);
  const g = griglia(r.griglia, [
    { nome: 'name', tipo: 'text', w: 1.5 }, { nome: 'city', tipo: 'text', w: 1.15 },
    { nome: 'orders', tipo: 'integer', num: 1, w: 0.8 }, { nome: 'total', tipo: 'float', num: 1, w: 1 },
  ], 10);
  g.riempi(RIGHE);
  const voci = [...r.completa.children];
  const scrive = scrittura(INIZIO, [
    { da: 0.01, a: 0.13, metti: 'FROM customers c\nJOIN orders o ON o.' },
    { da: 0.255, a: 0.256, metti: 'customer_id' },
    { da: 0.265, a: 0.32, metti: ' = c.id\nGROUP BY c.name, c.city\nORDER BY total DESC\nLIMIT 10;' },
    { da: 0.47, a: 0.5, dopo: 'c.c', metti: 'i' },
  ]);
  const topo = puntatore(radice, r.mouse, [
    [0, ed.riga(6), 0.8, 0.5], [0.31, ed.riga(6), 0.8, 0.5], [0.345, r.nota, 0.12, -0.35],
    [0.5, r.nota, 0.12, -0.35], [0.58, r.esegui, 0.84, 0.72], [1, r.esegui, 0.84, 0.72],
  ], [0.46, 0.6]);

  return {
    misura: topo.misura,
    avanza(p) {
      const { testo: t, pos } = scrive(p);
      const guasta = fra(p, 0.33, 0.49);
      ed.imposta(t, {
        // Finché non si clicca sull'errore il cursore resta in fondo.
        pos: fra(p, 0.455, 0.47) ? t.indexOf('c.c') + 3 : p < 0.455 || p >= 0.47 ? pos : t.length,
        onde: guasta ? [{ riga: 0, da: 15, lungo: 5 }] : [],
      });
      mostra(r.completa, fra(p, 0.135, 0.255));
      const scelta = p < 0.18 ? 0 : p < 0.205 ? 1 : 2;
      voci.forEach((v, i) => classe(v, 'd-scelto', i === scelta));
      mostra(r.nota, fra(p, 0.342, 0.47));
      testo(r.problemi, guasta ? tr('1 errore, 0 avvisi') : '');
      classe(r.esegui, 'd-premuto', fra(p, 0.592, 0.622));
      const arrivate = Math.ceil(fase(p, 0.63, 0.8) * 10);
      mostra(r.attesa, p < 0.63);
      classe(r.griglia, 'd-assente', p < 0.63);
      g.righe.forEach((x, i) => mostra(x, i < arrivate));
      mostra(r.piede, arrivate === 10);
      topo.avanza(p);
    },
  };
}
