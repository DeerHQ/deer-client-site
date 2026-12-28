/* Esplorare una tabella: filtro dalla cella, modifica, SQL in vista, salvataggio. */
import { ancora, classe, finestra, fra, griglia, icona, interno, mostra, navigatore, pallino, pezzi, puntatore, reale, scheda, testo } from './base.js';
import { tr } from '../lingua.js';

const ordine = ([id, cliente, stato, importo, creato], i) => [i + 1, id, cliente, stato, reale(importo), `2026-01-${creato}`];
const TUTTE = [
  [1, 3, 'shipped', 72, '02 18:23'], [2, 14, 'paid', 18, '02 23:28'], [3, 2, 'pending', 48, '03 07:46'], [4, 2, 'pending', 118, '03 09:32'],
  [5, 1, 'paid', 55.5, '03 17:40'], [6, 7, 'paid', 227.7, '03 23:33'], [7, 5, 'paid', 138.4, '04 07:22'], [8, 2, 'pending', 186, '04 13:45'],
  [9, 9, 'shipped', 403.5, '04 18:53'], [10, 10, 'pending', 102, '04 23:38'], [11, 6, 'pending', 369.5, '05 04:26'], [12, 2, 'returned', 22, '05 10:06'],
  [13, 3, 'paid', 340, '05 18:40'], [14, 3, 'pending', 339, '05 22:58'], [15, 3, 'pending', 322.5, '06 06:09'], [16, 6, 'paid', 222, '06 09:27'],
  [17, 12, 'shipped', 375.5, '06 16:37'], [18, 15, 'paid', 279, '06 22:17'],
].map(ordine);
const IN_ATTESA = [
  [3, 2, 'pending', 48, '03 07:46'], [4, 2, 'pending', 118, '03 09:32'], [8, 2, 'pending', 186, '04 13:45'], [10, 10, 'pending', 102, '04 23:38'],
  [11, 6, 'pending', 369.5, '05 04:26'], [14, 3, 'pending', 339, '05 22:58'], [15, 3, 'pending', 322.5, '06 06:09'], [19, 2, 'pending', 84.9, '07 04:16'],
  [24, 10, 'pending', 145, '08 11:48'], [28, 5, 'pending', 123, '09 11:56'], [31, 2, 'pending', 62.5, '10 04:14'], [40, 9, 'pending', 13, '12 13:18'],
  [56, 1, 'pending', 58, '16 09:54'], [59, 7, 'pending', 181.5, '17 07:19'], [66, 8, 'pending', 290.5, '19 01:22'], [74, 7, 'pending', 96.7, '20 23:10'],
  [84, 2, 'pending', 169, '23 09:26'], [88, 2, 'pending', 373, '24 12:27'],
].map(ordine);

const voce = (nome, { ico = '', freccia = false, r = '' } = {}) =>
  `<div${r ? ` data-r="${r}"` : ''}><i>${ico ? icona(ico, 'icon') : ''}</i><span>${nome}</span>${freccia ? icona('destra', 'muted') : ''}</div>`;

export default function esplora(contenitore) {
  contenitore.innerHTML = finestra({
    cls: 'd-esplora',
    schede: scheda({ nome: 'orders', segno: icona('tabella'), stato: 'd-attiva' }),
    nav: navigatore({ tabella: 'orders' }),
    corpo: `<div class="d-barra d-dove"><label>WHERE</label><span class="d-campo" data-r="dove"><span class="d-vuoto">WHERE …</span><code data-r="condizione"><span class="d-q">"status"</span> = <span class="d-s">'pending'</span></code></span><label class="d-largo">ORDER BY</label><span class="d-campo d-largo d-corto"><span class="d-vuoto">ORDER BY …</span></span><span class="d-voce d-medio">${icona('filtro', 'icon')}${tr('Applica')}</span></div>
      <div class="d-barra"><span class="d-bott d-acc" data-r="salva">${icona('salva', 'bianco')}${tr('Salva')}</span><span class="d-tasto" data-r="annulla">${icona('indietro')}</span><span class="d-tasto" data-r="sql">${icona('codice', 'icon')}</span><span class="d-grigio">${tr('Chiave: id')}</span></div>
      <div class="d-risultati"><div data-r="griglia"></div></div>
      <div class="d-piede"><span class="d-su"><strong>${tr('200 righe')}</strong><span data-r="piede"></span></span></div>`,
    extra: `<div class="d-menu" data-r="menu">${voce(tr('Copia'))}${voce(tr('Copia con intestazione'))}<hr>${voce(tr('Filtra'), { ico: 'filtro', freccia: true, r: 'filtra' })}${voce(tr('Genera SQL'), { freccia: true })}<hr>${voce(tr('Imposta NULL'))}${voce(tr('Duplica riga'))}${voce(tr('Elimina riga'))}</div>
      <div class="d-menu d-codice" data-r="sotto">${voce("status = 'pending'", { r: 'uguale' })}${voce("status <> 'pending'".replace('<>', '&lt;&gt;'))}${voce("status > 'pending'".replace('>', '&gt;'))}${voce("status < 'pending'".replace('<', '&lt;'))}${voce('status IS NULL')}${voce("status LIKE '%pending%'")}</div>
      <div class="d-dialogo d-d-sql" data-r="dialogo"><header>${tr('Mostra SQL')}</header><section><p>${tr('Le istruzioni che il salvataggio eseguirà su orders')}</p><pre><span class="d-k">UPDATE</span> <span class="d-q">"orders"</span> <span class="d-k">SET</span> <span class="d-q">"amount"</span> = <span class="d-n">42.0</span> <span class="d-k">WHERE</span> <span class="d-q">"id"</span> = <span class="d-n">3</span>;</pre></section><footer><span class="d-bott">${tr("Apri nell'editor SQL")}</span><span class="d-bott" data-r="chiudi">${tr('Chiudi')}</span></footer></div>
      <div class="d-toast" data-r="toast"><strong>${tr('Modifiche salvate')}</strong><span>${tr('1 riga modificata.')}</span></div>`,
  });
  const radice = contenitore.firstElementChild;
  const r = pezzi(radice);
  const g = griglia(r.griglia, [
    { nome: '#', tipo: '', num: 1, w: '38px', via: 's', cls: 'd-nriga' }, { nome: 'id', tipo: 'integer', chiave: 'chiave', num: 1, w: 0.75 },
    { nome: 'customer_id', tipo: 'integer', chiave: 'legame', num: 1, w: 1 }, { nome: 'status', tipo: 'text', w: 0.9 },
    { nome: 'amount', tipo: 'real', num: 1, w: 0.9 }, { nome: 'created_at', tipo: 'text', w: 1.5, via: 'm' },
  ], TUTTE.length);
  const stato = g.celle[2][3];
  const importo = g.celle[0][4];
  const topo = puntatore(radice, r.mouse, [
    [0, g.celle[7][4], 0.3], [0.07, stato, 0.4], [0.1, stato, 0.4], [0.16, r.filtra, 0.5], [0.18, r.filtra, 0.5], [0.23, r.uguale, 0.3],
    [0.29, r.uguale, 0.3], [0.35, importo, 0.45], [0.47, importo, 0.45], [0.53, r.sql], [0.66, r.sql],
    [0.71, r.chiudi, 0.84, 0.72], [0.73, r.chiudi, 0.84, 0.72], [0.79, r.salva, 0.84, 0.72], [0.83, r.salva, 0.84, 0.72], [0.85, r.salva, 0.7, 1.1], [1, r.salva, 0.7, 1.1],
  ], [0.085, 0.24, 0.36, 0.375, 0.545, 0.72, 0.8]);

  let prima;

  return {
    misura() {
      ancora(r.menu, stato, radice, 0.4, 0.6);
      // Il sottomenu si apre a destra; se non c'è posto, a sinistra, come fa il sistema.
      const destra = r.menu.offsetLeft + r.menu.offsetWidth + r.sotto.offsetWidth < radice.clientWidth - 8;
      ancora(r.sotto, r.filtra, radice, destra ? 1 : 0, 0, destra ? 2 : -r.sotto.offsetWidth - 2, -5);
      topo.misura();
    },
    avanza(p) {
      const filtrata = p >= 0.25;
      if (filtrata !== prima) g.riempi(filtrata ? IN_ATTESA : TUTTE);
      prima = filtrata;
      mostra(r.menu, fra(p, 0.085, 0.25));
      mostra(r.sotto, fra(p, 0.165, 0.25));
      classe(r.filtra, 'd-scelto', p >= 0.15);
      classe(r.uguale, 'd-scelto', p >= 0.215);
      classe(r.dove, 'd-scritto', filtrata);
      classe(r.dove, 'd-acceso', fra(p, 0.25, 0.32));
      classe(stato, 'd-fuoco', fra(p, 0.08, 0.25));

      const scrive = fra(p, 0.375, 0.47);
      const cambiata = fra(p, 0.47, 0.81);
      const nuovo = ['48.0', '', '4', '42', '42.', '42.0'][Math.min(5, Math.floor(Math.max(0, p - 0.385) / 0.013))];
      if (filtrata) interno(importo, scrive ? `<span class="d-scrivo">${nuovo}</span>` : p >= 0.47 ? '42.0' : '48.0');
      classe(importo, 'd-fuoco', p >= 0.355);
      classe(importo, 'd-inedit', scrive);
      classe(importo, 'd-cambiata', cambiata);

      classe(r.salva, 'd-spento', !cambiata);
      classe(r.annulla, 'd-spento', !cambiata);
      classe(r.salva, 'd-premuto', fra(p, 0.792, 0.822));
      classe(r.sql, 'd-premuto', fra(p, 0.537, 0.567));
      mostra(r.dialogo, fra(p, 0.55, 0.725));
      classe(r.chiudi, 'd-premuto', fra(p, 0.712, 0.742));
      testo(r.piede, ` · ${filtrata ? 1 : 3} ms · ${tr('altre disponibili')}${filtrata ? ` · ${tr('filtri: 1')}` : ''}${cambiata ? ` · ${tr('1 modifica')}` : ''}`);
      mostra(r.toast, p >= 0.82);
      topo.avanza(p);
    },
  };
}
