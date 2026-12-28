/* Seguire una relazione: da un cliente ai suoi ordini, e alla riga di un ordine. */
import { barraEditor, classe, editor, fase, finestra, fra, griglia, icona, mostra, pallino, pezzi, puntatore, reale, scheda, testo } from './base.js';
import { tr } from '../lingua.js';

const CLIENTI = [
  [1, 'Ada Moreau', 'London', 'United Kingdom', 34.1], [2, 'Grace Lindqvist', 'New York', 'United States', 18.6],
  [3, 'Alan Whitfield', 'Manchester', 'United Kingdom', 63.6], [4, 'Hedy Baumann', 'Vienna', 'Austria', 11.5],
  [5, 'Linus Virtanen', 'Helsinki', 'Finland', 53.2], [6, 'Margaret Doyle', 'Boston', 'United States', 37.9],
  [7, 'Edsger de Wit', 'Rotterdam', 'Netherlands', null], [8, 'Barbara Okafor', 'Lagos', 'Nigeria', 10.2],
  [9, 'Katherine Reyes', 'Madrid', 'Spain', 50.7], [10, 'Donald Fischer', 'Berlin', 'Germany', 8.4],
  [11, 'Radia Costa', 'Lisbon', 'Portugal', reale(44)], [12, 'Tim Laurent', 'Geneva', 'Switzerland', 11.3],
  [13, 'Frances Marino', 'Milan', 'Italy', 13.2], [14, 'Dennis Clarke', 'Dublin', 'Ireland', 43.2],
  [15, 'Annie Dubois', 'Paris', 'France', 79.4], [16, 'Ken Nakamura', 'Osaka', 'Japan', 16.1],
];
const ORDINI = [
  [5, 1, 'paid', 55.5], [35, 1, 'paid', 358.5], [56, 1, 'pending', reale(58)], [63, 1, 'shipped', 123.3], [65, 1, 'shipped', 95.7],
  [70, 1, 'shipped', reale(150)], [110, 1, 'shipped', 132.8], [125, 1, 'shipped', reale(42)], [126, 1, 'pending', 43.8], [128, 1, 'shipped', 94.5],
];

export default function segui(contenitore) {
  contenitore.innerHTML = finestra({
    cls: 'd-segui',
    schede: scheda({ r: 'schedaTabella', nome: 'customers', segno: icona('tabella') }) + scheda({ r: 'schedaEditor', nome: 'Shop (local) 2', segno: pallino('dev') }),
    corpo: `<div class="d-pagina" data-r="pagina"><div class="d-barra d-oggetto">${icona('tabella')}<strong>customers</strong><span class="d-grigio">${tr('Tabella')} · Shop (local)</span></div>
        <div class="d-affianco"><div class="d-colonna"><div class="d-risultati"><div data-r="clienti"></div></div><div class="d-piede"><span class="d-su"><strong>${tr('16 righe')}</strong> · 0 ms</span></div></div>
        <div class="d-laterale"><h4>${icona('legame')}${tr('Riferimenti')}</h4><p class="d-grigio" data-r="quante"></p>
          <div class="d-sezione" data-r="sezione"><div class="d-tit" data-r="apri">${icona('destra', 'icon')}<strong>orders (customer_id) · <span data-r="conta">82</span></strong></div>
          <div class="d-ref" data-r="ref"><div data-r="ordini"></div><div class="d-ref-piede"><span>${tr('Doppio clic: apre la riga')}</span><span class="d-bott">${icona('esterno', 'icon')}${tr('Apri')}</span></div></div></div></div></div></div>
      <div class="d-pagina" data-r="query">${barraEditor()}<div class="d-editor" data-r="editor"></div>
        <div class="d-risultati"><div data-r="riga"></div><div class="d-attesa" data-r="attesa"><span>${icona('tabella', 'link')}</span><strong>${tr('Ancora nessun risultato')}</strong><p>${tr('Esegui una query per vedere i risultati')}</p></div></div>
        <div class="d-piede"><span data-r="piede"><strong>${tr('1 riga')}</strong> · 0 ms</span></div></div>`,
  });
  const radice = contenitore.firstElementChild;
  const r = pezzi(radice);
  const clienti = griglia(r.clienti, [
    { nome: 'id', tipo: 'integer', chiave: 'chiave', num: 1, w: 0.75, via: 's' }, { nome: 'name', tipo: 'text', w: 1.45 },
    { nome: 'city', tipo: 'text', w: 1.1, via: 's' }, { nome: 'credit', tipo: 'real', num: 1, w: 0.7, via: 'm' },
  ], 16);
  clienti.riempi(CLIENTI.map(([id, nome, citta, , credito]) => [id, nome, citta, credito]));
  const ordini = griglia(r.ordini, [
    { nome: 'id', tipo: '', w: 0.6 }, { nome: 'customer_id', tipo: '', w: 1.15, via: 'm' }, { nome: 'status', tipo: '', w: 1 }, { nome: 'amount', tipo: '', w: 0.9 },
  ], ORDINI.length);
  ordini.riempi(ORDINI);
  const riga = griglia(r.riga, [
    { nome: 'id', tipo: 'integer', chiave: 'chiave', num: 1, w: 0.7 }, { nome: 'customer_id', tipo: 'integer', chiave: 'legame', num: 1, w: 1 },
    { nome: 'status', tipo: 'text', w: 0.9 }, { nome: 'amount', tipo: 'real', num: 1, w: 0.8 }, { nome: 'created_at', tipo: 'text', w: 1.4, via: 's' },
  ], 1);
  riga.riempi([[35, 1, 'paid', 358.5, '2026-01-11 04:06']]);
  editor(r.editor, 3).imposta('SELECT * FROM "orders"\nWHERE "id" = 35;\n', { pos: 0 });

  const ada = clienti.righe[0];
  const scelta = ordini.righe[1];
  const topo = puntatore(radice, r.mouse, [
    [0, clienti.righe[5], 0.7], [0.07, ada, 0.6], [0.11, ada, 0.6], [0.2, r.apri, 0.35], [0.34, r.apri, 0.35], [0.43, scelta, 0.4], [0.49, scelta, 0.4],
    [0.56, r.esegui, 0.84, 0.72], [0.7, r.esegui, 0.84, 0.72], [0.78, r.schedaTabella, 0.55], [0.8, r.schedaTabella, 0.55], [0.85, scelta, 0.75, 0.9], [1, scelta, 0.75, 0.9],
  ], [0.08, 0.21, 0.455, 0.475, 0.575, 0.785]);

  return {
    misura: topo.misura,
    avanza(p) {
      const cliente = p >= 0.08;
      const aperta = p >= 0.215;
      const nuova = fra(p, 0.49, 0.795);
      classe(ada, 'd-scelta', cliente);
      testo(r.quante, cliente ? tr('Chiavi esterne che puntano qui: 1') : tr('Scegli una riga.'));
      mostra(r.sezione, cliente);
      testo(r.conta, p < 0.11 ? '…' : '82');
      classe(r.apri, 'd-aperto', aperta);
      mostra(r.ref, aperta);
      const arrivati = Math.ceil(fase(p, 0.225, 0.32) * ORDINI.length);
      ordini.righe.forEach((x, i) => mostra(x, i < arrivati));
      classe(scelta, 'd-scelta', p >= 0.455);

      mostra(r.pagina, !nuova);
      mostra(r.query, nuova);
      classe(r.schedaTabella, 'd-attiva', !nuova);
      classe(r.schedaEditor, 'd-attiva', nuova);
      mostra(r.schedaEditor, p >= 0.49);
      classe(r.esegui, 'd-premuto', fra(p, 0.567, 0.597));
      mostra(r.attesa, p < 0.595);
      classe(r.riga, 'd-assente', p < 0.595);
      mostra(riga.righe[0], p >= 0.6);
      mostra(r.piede, p >= 0.6);
      topo.avanza(p);
    },
  };
}
