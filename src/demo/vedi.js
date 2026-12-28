/* Vedere lo schema: il diagramma si compone, poi il confronto scrive la migrazione. */
import { classe, colora, dolce, fase, finestra, fra, icona, mostra, pallino, pezzi, puntatore, scheda, stile } from './base.js';
import { tr } from '../lingua.js';

const TABELLE = {
  customers: [['id', 'integer', 'pk'], ['name', 'text'], ['city', 'text'], ['country', 'text'], ['credit', 'real']],
  orders: [['id', 'integer', 'pk'], ['customer_id', 'integer', 'fk'], ['status', 'text'], ['amount', 'real'], ['created_at', 'text']],
  order_items: [['id', 'integer', 'pk'], ['order_id', 'integer', 'fk'], ['product_id', 'integer', 'fk'], ['quantity', 'integer'], ['price', 'real']],
  products: [['id', 'integer', 'pk'], ['category_id', 'integer', 'fk'], ['name', 'text'], ['price', 'real']],
  categories: [['id', 'integer', 'pk'], ['name', 'text']],
};
/* Figlia, colonna, madre; poi i lati da cui esce la linea nelle due disposizioni. */
const LEGAMI = [
  ['orders', 1, 'customers', { largo: ['sx', 'dx'], stretto: ['sx', 'dx'] }],
  ['order_items', 1, 'orders', { largo: ['sx', 'dx'], stretto: ['sx', 'dx'] }],
  ['order_items', 2, 'products', { largo: ['dx', 'sx'], stretto: ['giu', 'su'] }],
  ['products', 1, 'categories', { largo: ['giu', 'su'], stretto: ['sx', 'dx'] }],
];
const LATI = { sx: [-1, 0], dx: [1, 0], su: [0, -1], giu: [0, 1] };

const ALBERO = [
  ['t', '~', 'customers', '(1)', 'tabella'], ['v', '+', 'credit', 'real DEFAULT 0', 'colonna'],
  ['t', '~', 'orders', '(2)', 'tabella'], ['v', '+', 'created_at', 'text', 'colonna'], ['v', '+', 'orders_customer', '(customer_id)', 'indice'],
];
const SCRIPT = [
  'ALTER TABLE "customers" ADD COLUMN "credit" REAL DEFAULT 0;',
  'ALTER TABLE "orders" ADD COLUMN "created_at" TEXT;',
  'CREATE INDEX "orders_customer" ON "orders" ("customer_id");',
];

/* Il DDL di customers nei due schemi: le prime n colonne. */
const ddl = (n) => colora(`CREATE TABLE customers (\n  ${['id INTEGER PRIMARY KEY', 'name TEXT NOT NULL', 'city TEXT', 'country TEXT', 'credit REAL DEFAULT 0'].slice(0, n).join(',\n  ')}\n);`);

const tabella = (nome) => `<div class="d-er-t" data-r="t_${nome}"><h5>${nome}</h5>${TABELLE[nome]
  .map(([n, t, k]) => `<div class="${k === 'pk' ? 'd-pk' : ''}"><i>${k === 'pk' ? '◆' : k === 'fk' ? '<svg viewBox="0 0 10 10"><path d="M2 8L8 2M3.5 2H8V6.5"/></svg>' : ''}</i><span>${n}</span><small>${t}</small></div>`).join('')}</div>`;
const lato = (nome, conn) => `<label>${nome}</label><span class="d-campo d-combo">${conn}${icona('giu', 'muted')}</span><span class="d-campo d-combo d-medio">${tr('(predefinito)')}${icona('giu', 'muted')}</span>`;

export default function vedi(contenitore) {
  contenitore.innerHTML = finestra({
    cls: 'd-vedi',
    schede: scheda({ r: 'schedaEr', nome: 'ER Shop (local)', segno: icona('er') }) + scheda({ r: 'schedaDiff', nome: tr('Confronto di schemi'), segno: icona('diff', 'icon') }),
    corpo: `<div class="d-pagina" data-r="er"><div class="d-barra d-medio"><span class="d-tasto">${icona('meno', 'icon')}</span><span class="d-grigio">100%</span><span class="d-tasto">${icona('piu', 'icon')}</span><span class="d-voce">${icona('adatta', 'icon')}${tr('Adatta')}</span><span class="d-sep"></span><span class="d-voce">${icona('disponi', 'icon')}${tr('Disposizione automatica')}</span><span class="d-campo d-combo d-largo">Crow's foot${icona('giu', 'muted')}</span></div>
        <div class="d-tela" data-r="tela"><svg data-r="linee"></svg>${Object.keys(TABELLE).map(tabella).join('')}</div></div>
      <div class="d-pagina" data-r="diff"><div class="d-scelte"><div>${lato(tr('Sorgente'), `${pallino('dev')}Shop (local)`)}</div><div>${lato(tr('Destinazione'), `${pallino('uat')}Shop (staging)`)}</div>
          <div class="d-azione"><span class="d-bott d-acc" data-r="confronta">${icona('diff', 'bianco')}${tr('Confronta')}</span><span class="d-esito"><span data-r="prima">${tr('Scegli i due schemi e premi «Confronta».')}</span><span data-r="dopo">${tr('0 aggiunte, 0 tolte, 2 cambiate, 3 uguali')}</span></span></div></div>
        <div class="d-confronto"><div class="d-albero" data-r="albero">${ALBERO.map(([k, s, n, d, i]) => `<div class="d-ramo d-r-${k} ${s === '+' ? 'd-piu' : 'd-cambia'}">${k === 't' ? icona('giu', 'muted') : ''}${icona(i)}<span>${s} ${n}</span><small>${d}</small></div>`).join('')}</div>
          <div class="d-script"><div class="d-ddl">${[[tr('DDL della sorgente'), 5], [tr('DDL della destinazione'), 4]].map(([t, n], i) => `<div><strong>${t}</strong><pre data-r="ddl${i}">${ddl(n)}</pre></div>`).join('')}</div><div class="d-script-t"><strong>${tr('Script di migrazione (destinazione → sorgente)')}</strong><span class="d-bott d-largo">${icona('esterno', 'icon')}${tr("Apri nell'editor SQL")}</span></div>
          <p data-r="cambia">${tr('Lo script cambia: Shop (staging) · shop.db')}</p><pre data-r="script">${SCRIPT.map((s) => `<div>${colora(s)}</div>`).join('')}</pre></div></div></div>`,
  });
  const radice = contenitore.firstElementChild;
  const r = pezzi(radice);
  const nomi = Object.keys(TABELLE);
  const rami = [...r.albero.children];
  const righe = [...r.script.children];
  let linee = [];

  const topo = puntatore(radice, r.mouse, [
    [0, r.tela, 0.5, 0.9], [0.5, r.tela, 0.5, 0.9], [0.58, r.confronta, 0.84, 0.72], [0.65, r.confronta, 0.84, 0.72], [0.71, rami[0], 0.5], [0.76, rami[0], 0.5], [0.84, r.script, 0.85, 0.8], [1, r.script, 0.85, 0.8],
  ], [0.595, 0.725]);

  /** Dispone le tabelle nella tela e ricalcola le linee: solo quando cambia la misura. */
  function disponi() {
    const L = r.tela.clientWidth;
    const A = r.tela.clientHeight;
    const largo = L >= 800;
    const tipi = L >= 600 && A >= 330;
    classe(r.tela, 'd-tipi', tipi);
    const w = tipi ? (largo ? 154 : 156) : L < 350 ? 85 : 88;
    // I segni si stringono con lo spazio fra le tabelle, così non si toccano.
    let s = tipi ? 1 : 0.72;
    const testa = tipi ? 30 : 21;
    const alta = tipi ? 22 : 15.5;
    const h = (n) => testa + TABELLE[n].length * alta + (tipi ? 7 : 4);
    const posti = {};
    if (largo) {
      const vuoto = Math.min(96, (L - 4 * w - 36) / 3);
      const x0 = (L - 4 * w - 3 * vuoto) / 2;
      const y0 = Math.max(16, (A - 322) / 2);
      [['customers', 0, 26], ['orders', 1, 56], ['order_items', 2, 92], ['products', 3, 0]].forEach(([n, i, y]) => { posti[n] = [x0 + i * (w + vuoto), y0 + y]; });
      posti.categories = [posti.products[0] - 18, y0 + h('products') + 62];
    } else {
      const vuoto = Math.min(92, (L - 3 * w - (tipi ? 32 : 16)) / 2);
      const x0 = (L - 3 * w - 2 * vuoto) / 2;
      const giu = Math.min(tipi ? 70 : 56, A - h('orders') - h('products') - 20);
      s = Math.max(0.3, Math.min(s, vuoto / 54, giu / 50));
      const y0 = Math.max(8, (A - h('orders') - giu - h('products')) / 2);
      ['customers', 'orders', 'order_items'].forEach((n, i) => { posti[n] = [x0 + i * (w + vuoto), y0]; });
      posti.products = [posti.order_items[0], y0 + h('orders') + giu];
      posti.categories = [posti.orders[0], posti.products[1] + (tipi ? 14 : 8)];
    }
    for (const n of nomi) {
      const t = r[`t_${n}`];
      t.style.left = `${posti[n][0]}px`;
      t.style.top = `${posti[n][1]}px`;
      t.style.width = `${w}px`;
    }
    const capo = (n, col, dove) => {
      const [x, y] = posti[n];
      const riga = y + testa + (col + 0.5) * alta;
      return dove === 'sx' ? [x, riga] : dove === 'dx' ? [x + w, riga] : dove === 'su' ? [x + w / 2, y] : [x + w / 2, y + h(n)];
    };
    let corpo = '';
    for (const [figlia, col, madre, lati] of LEGAMI) {
      const [lf, lm] = lati[largo ? 'largo' : 'stretto'];
      const f = capo(figlia, col, lf);
      const m = capo(madre, 0, lm);
      const segno = (c, d, forme) => forme(([a, b]) => [c[0] + d[0] * a * s - d[1] * b * s, c[1] + d[1] * a * s + d[0] * b * s].map((v) => v.toFixed(1)).join(' '));
      const nf = LATI[lf];
      const nm = LATI[lm];
      const cerchio = (c, d) => `<circle cx="${c[0] + d[0] * 18 * s}" cy="${c[1] + d[1] * 18 * s}" r="${4.2 * s}"/>`;
      const da = [f[0] + nf[0] * 22 * s, f[1] + nf[1] * 22 * s];
      const a = [m[0] + nm[0] * 22 * s, m[1] + nm[1] * 22 * s];
      const passo = nf[0] ? Math.abs(a[0] - da[0]) : Math.abs(a[1] - da[1]);
      const tira = Math.min(8, passo / 2) + passo / 2;
      const via = `M${a[0]} ${a[1]}C${a[0] + nm[0] * tira} ${a[1] + nm[1] * tira} ${da[0] + nf[0] * tira} ${da[1] + nf[1] * tira} ${da[0]} ${da[1]}`;
      corpo += `<g><g class="d-segno">${`<path d="${segno(m, nm, (z) => `M${z([0, 0])}L${z([14, 0])}M${z([8, -6])}L${z([8, 6])}`)}"/>`}${cerchio(m, nm)}</g>`
        + `<path class="d-linea" pathLength="1" d="${via}"/>`
        + `<g class="d-segno">${`<path d="${segno(f, nf, (z) => `M${z([0, -6.5])}L${z([14, 0])}L${z([0, 6.5])}M${z([0, 0])}L${z([14, 0])}`)}"/>`}${cerchio(f, nf)}</g></g>`;
    }
    r.linee.innerHTML = corpo;
    linee = [...r.linee.children].map((g) => ({ madre: g.children[0], linea: g.children[1], figlia: g.children[2] }));
  }

  return {
    misura() {
      disponi();
      topo.misura();
    },
    avanza(p) {
      nomi.forEach((n, i) => {
        const t = dolce(fase(p, i * 0.035, i * 0.035 + 0.085));
        stile(r[`t_${n}`], 'opacity', t.toFixed(3));
        stile(r[`t_${n}`], 'transform', `translateY(${(-26 * (1 - t)).toFixed(1)}px)`);
      });
      linee.forEach((l, i) => {
        const da = 0.2 + i * 0.05;
        const t = fase(p, da, da + 0.09);
        mostra(l.madre, t > 0);
        stile(l.linea, 'stroke-dashoffset', (1 - dolce(t)).toFixed(3));
        mostra(l.linea, t > 0);
        mostra(l.figlia, t >= 0.96);
      });

      const confronto = p >= 0.53;
      mostra(r.er, !confronto);
      mostra(r.diff, confronto);
      classe(r.schedaEr, 'd-attiva', !confronto);
      classe(r.schedaDiff, 'd-attiva', confronto);
      mostra(r.schedaDiff, confronto);
      classe(r.confronta, 'd-premuto', fra(p, 0.587, 0.617));
      const fatto = p >= 0.62;
      mostra(r.prima, !fatto);
      mostra(r.dopo, fatto);
      rami.forEach((x, i) => mostra(x, p >= 0.62 + i * 0.02));
      classe(rami[0], 'd-scelto', p >= 0.725);
      mostra(r.ddl0, p >= 0.735);
      mostra(r.ddl1, p >= 0.735);
      mostra(r.cambia, fatto);
      righe.forEach((x, i) => mostra(x, p >= 0.75 + i * 0.03));
      mostra(r.mouse, p > 0.47);
      topo.avanza(p);
      mostra(r.mouse, p > 0.47);
    },
  };
}
