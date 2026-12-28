/* Chiedere all'AI: l'errore, la richiesta in chiaro, la correzione come differenza; eseguire tocca all'utente. */
import { ancora, barraEditor, classe, editor, fase, finestra, fra, griglia, icona, mostra, navigatore, pallino, pezzi, puntatore, reale, scheda, testo } from './base.js';
import { tr } from '../lingua.js';

const SBAGLIATA = 'SELECT nme, city, credit\nFROM customers\nORDER BY credit DESC';
const GIUSTA = SBAGLIATA.replace('nme', 'name');
const RIGHE = [
  ['Annie Dubois', 'Paris', 79.4], ['Alan Whitfield', 'Manchester', 63.6], ['Linus Virtanen', 'Helsinki', 53.2], ['Katherine Reyes', 'Madrid', 50.7],
  ['Radia Costa', 'Lisbon', reale(44)], ['Dennis Clarke', 'Dublin', 43.2], ['Margaret Doyle', 'Boston', 37.9], ['Ada Moreau', 'London', 34.1],
  ['Grace Lindqvist', 'New York', 18.6], ['Ken Nakamura', 'Osaka', 16.1], ['Frances Marino', 'Milan', 13.2], ['Hedy Baumann', 'Vienna', 11.5],
  ['Tim Laurent', 'Geneva', 11.3], ['Barbara Okafor', 'Lagos', 10.2], ['Donald Fischer', 'Berlin', 8.4], ['Edsger de Wit', 'Rotterdam', null],
];
/* Il testo che parte, dalla parte dell'utente: è quello di PromptBuilder. */
const RICHIESTA = `[user]
SQL dialect: SQLite
Schema:

TABLE customers (
  id INTEGER,
  name TEXT NOT NULL,
  city TEXT,
  country TEXT,
  credit REAL,
  PRIMARY KEY (id)
)

Statement:
SELECT nme, city, credit
FROM customers
ORDER BY credit DESC

Error:
[SQLITE_ERROR] SQL error or missing database (no such column: nme)`;

export default function chiedi(contenitore) {
  contenitore.innerHTML = finestra({
    cls: 'd-chiedi',
    schede: scheda({ nome: 'Shop (local) 1 •', segno: pallino('dev'), stato: 'd-attiva' }),
    nav: navigatore(),
    corpo: `${barraEditor()}
      <div class="d-errore" data-r="errore"><span>✗ [SQLITE_ERROR] SQL error or missing database (no such column: nme)</span><span class="d-bott d-acc" data-r="correggi">${tr("Correggi con l'AI")}</span><span class="d-bott d-xs">×</span></div>
      <div class="d-editor" data-r="editor"></div>
      <div class="d-problemi"><span data-r="problemi"></span></div>
      <div class="d-linguette"><span data-r="lRis">${icona('tabella')}${tr('Risultati')}</span><span data-r="lOut">${icona('uscita', 'icon')}${tr('Output')}</span></div>
      <div class="d-risultati"><div class="d-pagina" data-r="pRis"><div data-r="griglia"></div><div class="d-attesa" data-r="attesa"><span>${icona('tabella', 'link')}</span><strong>${tr('Ancora nessun risultato')}</strong><p>${tr('Esegui una query per vedere i risultati')}</p></div></div>
        <div class="d-pagina d-uscita" data-r="pOut"><div>15:19:22&nbsp; ✗ SELECT nme, city, credit <span class="d-larga">FROM customers ORDER BY credit DESC</span></div><div>&nbsp;&nbsp; [SQLITE_ERROR] SQL error or missing database (no such column: nme)</div></div></div>
      <div class="d-piede"><span data-r="piede"><strong>${tr('16 righe')}</strong> · 0 ms</span></div>`,
    extra: `<div class="d-dialogo d-d-ai" data-r="dialogo"><header>${tr("Correggi con l'AI")}</header><section><p class="d-medio">${tr("Manda l'istruzione, il messaggio d'errore e la struttura delle tabelle citate. La correzione arriva come differenza da accettare.")}</p>
        <div class="d-due"><div><label>${tr('Testo esatto che verrà inviato al provider')}</label><pre>${RICHIESTA}</pre></div><div><label>${tr('Risposta')}</label><pre data-r="risposta"></pre></div></div></section>
        <footer><span class="d-grigio" data-r="stato"></span><span class="d-bott" data-r="porta">${tr("Mostra nell'editor")}</span><span class="d-bott d-acc" data-r="invia">${tr('Invia')}</span><span class="d-bott d-medio">${tr('Chiudi')}</span></footer></div>
      <div class="d-proposta" data-r="proposta"><h4>${tr('Correzione proposta')}</h4><pre><div class="d-meno">- SELECT nme, city, credit</div><div class="d-piu">+ SELECT name, city, credit</div><div>  FROM customers</div><div>  ORDER BY credit DESC</div></pre>
        <footer><span class="d-grigio">${tr('Tab accetta, Esc rifiuta. Niente viene eseguito.')}</span><span class="d-bott">${tr('Rifiuta (Esc)')}</span><span class="d-bott d-acc" data-r="accetta">${tr('Accetta (Tab)')}</span></footer></div>`,
  });
  const radice = contenitore.firstElementChild;
  const r = pezzi(radice);
  const ed = editor(r.editor, 3);
  const g = griglia(r.griglia, [
    { nome: 'name', tipo: 'text', w: 1.4 }, { nome: 'city', tipo: 'text', w: 1.1 }, { nome: 'credit', tipo: 'real', num: 1, w: 0.8 },
  ], RIGHE.length);
  g.riempi(RIGHE);
  const risposta = `\`\`\`sql\n${GIUSTA}\n\`\`\`\n${tr('La colonna si chiama name, non nme.')}`;
  const topo = puntatore(radice, r.mouse, [
    [0, r.editor, 0.6, 0.9], [0.05, r.esegui, 0.84, 0.72], [0.1, r.esegui, 0.84, 0.72], [0.17, r.correggi, 0.84, 0.72], [0.2, r.correggi, 0.84, 0.72], [0.27, r.invia, 0.84, 0.72], [0.38, r.invia, 0.84, 0.72],
    [0.43, r.porta, 0.84, 0.72], [0.46, r.porta, 0.84, 0.72], [0.61, r.accetta, 0.84, 0.72], [0.69, r.accetta, 0.84, 0.72], [0.75, r.esegui, 0.84, 0.72], [1, r.esegui, 0.84, 0.72],
  ], [0.065, 0.185, 0.285, 0.445, 0.665, 0.775]);

  return {
    misura() {
      // La barra d'errore sposta l'editor: si misura con la barra aperta, come quando la proposta si vede.
      mostra(r.errore, true);
      ancora(r.proposta, ed.riga(0), radice, 0, 1, 0, 44);
      topo.misura();
    },
    avanza(p) {
      const fallita = fra(p, 0.08, 0.67);
      const corretta = p >= 0.67;
      ed.imposta(corretta ? GIUSTA : SBAGLIATA, {
        pos: corretta ? GIUSTA.length : SBAGLIATA.length,
        onde: corretta ? [] : [{ riga: 0, da: 7, lungo: 3 }],
        errore: fallita ? 0 : -1,
      });
      mostra(r.errore, fallita);
      testo(r.problemi, corretta ? '' : tr('1 errore, 0 avvisi'));
      classe(r.correggi, 'd-premuto', fra(p, 0.177, 0.207));

      mostra(r.dialogo, fra(p, 0.2, 0.455));
      classe(r.invia, 'd-premuto', fra(p, 0.277, 0.307));
      const attende = fra(p, 0.29, 0.39);
      const arrivata = p >= 0.39;
      classe(r.invia, 'd-spento', attende);
      classe(r.porta, 'd-spento', !arrivata);
      classe(r.porta, 'd-premuto', fra(p, 0.437, 0.467));
      testo(r.stato, attende ? tr('Richiesta in corso…') : arrivata ? '✓' : '');
      testo(r.risposta, risposta.slice(0, Math.round(fase(p, 0.31, 0.39) * risposta.length)));

      mostra(r.proposta, fra(p, 0.46, 0.67));
      classe(r.accetta, 'd-premuto', fra(p, 0.657, 0.687));

      const eseguita = p >= 0.785;
      const uscita = fra(p, 0.08, 0.785);
      classe(r.esegui, 'd-premuto', fra(p, 0.057, 0.087) || fra(p, 0.767, 0.797));
      classe(r.lRis, 'd-attiva', !uscita);
      classe(r.lOut, 'd-attiva', uscita);
      mostra(r.pRis, !uscita);
      mostra(r.pOut, uscita);
      mostra(r.attesa, !eseguita);
      classe(r.griglia, 'd-assente', !eseguita);
      const arrivate = Math.ceil(fase(p, 0.785, 0.84) * RIGHE.length);
      g.righe.forEach((x, i) => mostra(x, i < arrivate));
      mostra(r.piede, eseguita);
      topo.avanza(p);
    },
  };
}
