/* Attrezzi comuni alle demo: tempo, aggiornamenti economici, misure e pezzi dell'app. */
import { tr } from '../lingua.js';

/** Quanto è avanti p nel tratto da a a b, fra 0 e 1. */
export const fase = (p, a, b) => (p <= a ? 0 : p >= b ? 1 : (p - a) / (b - a));
export const dolce = (t) => t * t * (3 - 2 * t);
export const fra = (p, a, b) => p >= a && p < b;

/* Ogni elemento ricorda ciò che mostra: il DOM si tocca solo se cambia. */
const memoria = new WeakMap();
function nuovo(el, chiave, valore) {
  let m = memoria.get(el);
  if (!m) memoria.set(el, (m = new Map()));
  if (m.get(chiave) === valore) return false;
  m.set(chiave, valore);
  return true;
}
export const classe = (el, nome, si) => {
  if (nuovo(el, `.${nome}`, !!si)) el.classList.toggle(nome, !!si);
};
export const stile = (el, nome, valore) => {
  if (nuovo(el, nome, valore)) el.style.setProperty(nome, valore);
};
export const testo = (el, valore) => {
  if (nuovo(el, 'testo', valore)) el.textContent = valore;
};
export const interno = (el, html) => {
  if (nuovo(el, 'html', html)) el.innerHTML = html;
};
/** Mostra o nasconde senza toglierlo dal layout: le misure restano buone. */
export const mostra = (el, si) => classe(el, 'd-su', si);

export const pulito = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** Gli elementi segnati con data-r, per nome. */
export function pezzi(radice) {
  const out = {};
  for (const el of radice.querySelectorAll('[data-r]')) out[el.dataset.r] = el;
  return out;
}

/* ------------------------------------------------------------------ icone */

/* I tracciati sono quelli di Icon.java: griglia 16 × 16, tratto 1,5. F riempie, T riempie appena. */
const TRACCIATI = {
  tabella: ['T:M2 2.75H14V6.25H2Z', 'M2 2.75H14V13.25H2Z', 'M2 6.25H14M2 9.75H14M6.5 6.25V13.25'],
  esegui: ['B:M4.75 3V13L13 8Z'],
  stella: ['B:M8 1.5L9.35 6.65L14.5 8L9.35 9.35L8 14.5L6.65 9.35L1.5 8L6.65 6.65Z'],
  piano: ['M5.75 1.75H10.25V5.25H5.75Z', 'M1.75 10.75H6.25V14.25H1.75Z', 'M9.75 10.75H14.25V14.25H9.75Z', 'M8 5.25V7.75M4 10.75V7.75H12V10.75'],
  cartella: ['M1.75 4.25V12.75C1.75 13.3 2.2 13.75 2.75 13.75H13.25C13.8 13.75 14.25 13.3 14.25 12.75V6.25C14.25 5.7 13.8 5.25 13.25 5.25H7.75L6.25 3.25H2.75C2.2 3.25 1.75 3.7 1.75 4.25Z'],
  chiave: ['M5 5A3 3 0 1 1 5 11A3 3 0 1 1 5 5Z', 'M8 8H14.25M11.75 8V10.5M14.25 8V10'],
  legame: ['M6.75 9.25L9.25 6.75', 'M6.1 4.9L7.3 3.7A2.65 2.65 0 0 1 11.05 7.45L9.85 8.65', 'M9.9 11.1L8.7 12.3A2.65 2.65 0 0 1 4.95 8.55L6.15 7.35'],
  filtro: ['M2 2.75H14L9.25 8.5V13L6.75 14.25V8.5Z'],
  salva: ['M2.25 2.25H11.5L13.75 4.5V13.75H2.25Z', 'M5 2.25V5.75H10.5V2.25', 'M4.75 13.75V9.25H11.25V13.75'],
  codice: ['M5 4.25L1.25 8L5 11.75M11 4.25L14.75 8L11 11.75', 'M9.25 2.5L6.75 13.5'],
  indietro: ['M8 1.75A6.25 6.25 0 1 1 8 14.25A6.25 6.25 0 1 1 8 1.75Z', 'M6.75 5.25L5 7L6.75 8.75', 'M5 7H8.75A1.9 1.9 0 0 1 8.75 10.75H7.25'],
  er: ['M1.75 2.25H6.75V6.25H1.75Z', 'M9.25 9.75H14.25V13.75H9.25Z', 'M4.25 6.25V11.75H9.25'],
  diff: ['M4.5 2V7M2 4.5H7', 'M9 11.5H14', 'M13 3L3 13'],
  esterno: ['M9.5 1.75H14.25V6.5M14.25 1.75L7.75 8.25', 'M12 9.5V14.25H1.75V4H6.5'],
  indice: ['M2 3.5H8.5M2 7H6.5M2 10.5H4.5', 'M12 2.5V13M9.5 10.75L12 13.25L14.5 10.75'],
  colonna: ['T:M4.75 2H11.25V5.25H4.75Z', 'M4.75 2H11.25V14H4.75Z', 'M4.75 5.25H11.25M4.75 9.5H11.25'],
  uscita: ['M1.75 3.25H14.25V12.75H1.75Z', 'M4.5 6.25L6.5 8L4.5 9.75', 'M8.25 9.75H11.5'],
  destra: ['M6 3L11 8L6 13'],
  giu: ['M3 5.5L8 10.5L13 5.5'],
  chiudi: ['M4 4L12 12M12 4L4 12'],
  piu: ['M7 2.25A4.75 4.75 0 1 1 7 11.75A4.75 4.75 0 1 1 7 2.25Z', 'M10.5 10.5L14.25 14.25', 'M4.75 7H9.25M7 4.75V9.25'],
  meno: ['M7 2.25A4.75 4.75 0 1 1 7 11.75A4.75 4.75 0 1 1 7 2.25Z', 'M10.5 10.5L14.25 14.25', 'M4.75 7H9.25'],
  adatta: ['M1.75 5.5V1.75H5.5M10.5 1.75H14.25V5.5M14.25 10.5V14.25H10.5M5.5 14.25H1.75V10.5'],
  disponi: ['M2 2H7V7H2Z', 'M9 2H14V7H9Z', 'M2 9H7V14H2Z', 'M9 9H14V14H9Z'],
};
const TINTE = { tabella: 'blue', esegui: 'green', cartella: 'amber', chiave: 'gold', legame: 'teal', indice: 'teal', colonna: 'muted', indietro: 'orange', er: 'blue' };

export function icona(nome, tinta = TINTE[nome]) {
  const vie = TRACCIATI[nome].map((t) => {
    const [, tipo, d] = /^(?:([BFT]):)?(.*)$/.exec(t);
    return `<path d="${d}"${tipo ? ` class="d-i${tipo.toLowerCase()}"` : ''}/>`;
  });
  const colore = tinta ? ` style="color:var(--d-${tinta})"` : '';
  return `<svg class="d-ico" viewBox="0 0 16 16"${colore}>${vie.join('')}</svg>`;
}

/* ------------------------------------------------------------------ finestra */

export const scheda = ({ r, nome, segno, stato = '' }) =>
  `<div class="d-scheda ${stato}"${r ? ` data-r="${r}"` : ''}>${segno}<span>${pulito(nome)}</span><i class="d-x">${icona('chiudi', 'muted')}</i></div>`;
export const pallino = (amb) => `<b class="d-pallino d-${amb}"></b>`;

/** Barra del titolo con le schede, navigator facoltativo e contenuto. */
export const finestra = ({ schede, nav = '', corpo, extra = '', cls = '' }) =>
  `<div class="d-finestra ${cls}"><div class="d-titolo"><span class="d-luci"><b></b><b></b><b></b></span>${schede}</div>
  <div class="d-sotto">${nav}<div class="d-corpo">${corpo}</div></div>${extra}<div class="d-mouse" data-r="mouse"><i></i><svg viewBox="0 0 20 26"><path d="M2 1.5V20.2L6.7 16l3 7.2 3.4-1.4-3-7h6.3Z"/></svg></div></div>`;

const connessione = (nome, amb, scelta, aperta) =>
  `<div class="d-nodo d-n1${scelta ? ' d-scelto' : ''}">${icona(aperta ? 'giu' : 'destra', 'muted')}<em class="d-sq d-${amb.toLowerCase()}">Sq</em><span>${nome}</span><small class="d-amb d-${amb.toLowerCase()}">${amb}</small></div>`;

/** Il navigator, con una connessione scelta e una tabella in evidenza. */
export function navigatore({ scelta = 'DEV', tabella = '' } = {}) {
  const tabelle = ['categories', 'customers', 'order_items', 'orders', 'products']
    .map((t) => `<div class="d-nodo d-n3${t === tabella ? ' d-scelto' : ''}">${icona('destra', 'muted')}${icona('tabella')}<span>${t}</span></div>`).join('');
  const albero = `<div class="d-nodo d-n2">${icona('giu', 'muted')}${icona('cartella')}<span>${tr('Tabelle (5)')}</span></div>${tabelle}`;
  const dentro = [['Shop (local)', 'DEV'], ['Shop (production)', 'PROD'], ['Shop (staging)', 'UAT']]
    .map(([n, a]) => connessione(n, a, a === scelta && !tabella, a === scelta) + (a === scelta ? albero : '')).join('');
  return `<div class="d-nav"><div class="d-nodo d-n0">${icona('giu', 'muted')}${icona('cartella')}<span>Coffee shop</span><small class="d-conta">3</small></div>${dentro}</div>`;
}

/** La barra dell'editor SQL: connessione, ambiente, Esegui. */
export const barraEditor = ({ nome = 'Shop (local)', amb = 'DEV' } = {}) =>
  `<div class="d-barra d-b-editor"><span class="d-pillola">${pallino(amb.toLowerCase())}<span>${nome}</span>${icona('giu', 'muted')}</span><span class="d-badge d-${amb.toLowerCase()}">${amb}</span><span class="d-sep"></span><span class="d-bott d-acc" data-r="esegui">${icona('esegui', 'bianco')}${tr('Esegui')}</span><span class="d-voce d-largo">${icona('stella', 'icon')}AI</span><span class="d-voce d-largo">${icona('piano', 'icon')}${tr('Piano')}</span></div>`;

/* ------------------------------------------------------------------ editor SQL */

const PAROLE = new Set('SELECT FROM WHERE JOIN ON GROUP BY ORDER AS DESC LIMIT DELETE UPDATE SET ALTER TABLE ADD COLUMN CREATE INDEX DEFAULT INTEGER REAL TEXT PRIMARY KEY NOT NULL'.split(' '));
/** Colora l'SQL con le classi dell'editor. */
export const colora = (s) =>
  s.replace(/("[^"]*"?)|('[^']*'?)|(--.*)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]+)|([&<>])/g, (t, q, st, com, num, id, sp) => {
    if (sp) return pulito(sp);
    const c = q ? 'q' : st ? 's' : com ? 'c' : num ? 'n' : PAROLE.has(id) ? 'k' : '';
    return c ? `<span class="d-${c}">${pulito(t)}</span>` : t;
  });

/**
 * Un editor di n righe. `imposta(testo, {pos, onde, errore})`: pos è la posizione del cursore,
 * onde le sottolineature [{riga, da, lungo, tipo}], errore la riga col segno nel margine.
 */
export function editor(el, n) {
  const righe = Array.from({ length: n }, (_, i) => {
    const r = document.createElement('div');
    r.className = 'd-riga';
    r.innerHTML = `<b>${i + 1}</b><code></code>`;
    el.append(r);
    return { r, code: r.lastChild };
  });
  return {
    riga: (i) => righe[i].code,
    imposta(t, { pos = -1, onde = [], errore = -1 } = {}) {
      const linee = t.split('\n');
      let resto = pos;
      let qui = -1;
      let col = 0;
      if (pos >= 0) {
        for (qui = 0; resto > linee[qui].length; qui++) resto -= linee[qui].length + 1;
        col = resto;
      }
      righe.forEach(({ r, code }, i) => {
        const o = onde.filter((x) => x.riga === i)
          .map((x) => `<u class="d-onda d-${x.tipo || 'err'}" style="left:${x.da}ch;width:${x.lungo}ch"></u>`).join('');
        interno(code, colora(linee[i] ?? '') + o + (qui === i ? `<i class="d-caret" style="left:${col}ch"></i>` : ''));
        classe(r, 'd-qui', qui === i);
        classe(r, 'd-vuota', i >= linee.length);
        classe(r, 'd-guasta', errore === i);
      });
    },
  };
}

/**
 * La scrittura del testo in funzione di p. Ogni passo {da, a, dopo, togli, metti} lavora subito dopo
 * il testo `dopo` (in fondo se manca), a partire dall'esito dei passi prima.
 */
export function scrittura(iniziale, passi) {
  let t = iniziale;
  const pronti = passi.map((s) => {
    const base = t;
    const togli = s.togli ?? 0;
    const metti = s.metti ?? '';
    const dove = s.dopo == null ? base.length : base.indexOf(s.dopo) + s.dopo.length;
    t = base.slice(0, dove) + metti + base.slice(dove + togli);
    return { ...s, base, togli, metti, dove };
  });
  return (p) => {
    let i = pronti.length - 1;
    while (i > 0 && p < pronti[i].da) i--;
    const s = pronti[i];
    const mosse = s.togli + s.metti.length;
    const n = Math.round(fase(p, s.da, s.a) * mosse);
    const via = Math.min(n, s.togli);
    const messi = n - via;
    return {
      testo: s.base.slice(0, s.dove) + s.metti.slice(0, messi) + s.base.slice(s.dove + via),
      pos: s.dove + messi,
    };
  };
}

/* ------------------------------------------------------------------ griglia */

/**
 * Una griglia. Colonne: {nome, tipo, chiave, num, via, w}; `via` è la larghezza sotto cui la
 * colonna sparisce ('s' stretta, 'm' media); w è la frazione di larghezza.
 */
export function griglia(el, colonne, quante) {
  const misure = (tolte) => colonne.filter((c) => !tolte.includes(c.via)).map((c) => (typeof c.w === 'number' ? `minmax(0,${c.w}fr)` : c.w)).join(' ');
  el.classList.add('d-griglia');
  el.style.setProperty('--d-col', misure(''));
  el.style.setProperty('--d-col-m', misure('m'));
  el.style.setProperty('--d-col-s', misure('sm'));
  const cls = (c) => `${c.num ? 'd-num' : ''} ${c.via ? `d-via-${c.via}` : ''} ${c.cls || ''}`;
  el.innerHTML = `<div class="d-testa">${colonne.map((c) => `<div class="${cls(c)}"><strong>${c.nome}</strong><small>${c.chiave ? icona(c.chiave) : ''}${c.tipo}</small></div>`).join('')}</div>`
    + `<div class="d-righe">${Array.from({ length: quante }, () => `<div class="d-tr">${colonne.map((c) => `<div class="${cls(c)}"></div>`).join('')}</div>`).join('')}</div>`;
  const righe = [...el.querySelectorAll('.d-tr')];
  const celle = righe.map((r) => [...r.children]);
  return {
    righe,
    celle,
    riempi: (dati) => celle.forEach((r, i) => r.forEach((c, j) => interno(c, dati[i] ? valore(dati[i][j]) : ''))),
  };
}
function valore(v) {
  if (v === null) return '<em class="d-null">NULL</em>';
  if (typeof v === 'number') return Number.isInteger(v) ? String(v) : v.toFixed(1);
  if (v && v.reale) return v.reale.toFixed(1);
  const data = /^(\d{4}-\d\d-\d\d) (\d\d:\d\d)$/.exec(v);
  return data ? `${data[1]} <small>${data[2]}</small>` : pulito(v);
}
/** Un numero «real»: 48 si mostra 48.0. */
export const reale = (n) => ({ reale: n });

/* ------------------------------------------------------------------ mouse e misure */

/** Il centro (o un altro punto) di un elemento dentro la radice, senza contare le trasformazioni. */
function punto(el, radice, fx, fy) {
  let x = el.offsetWidth * fx;
  let y = el.offsetHeight * fy;
  for (let e = el; e && e !== radice; e = e.offsetParent) {
    x += e.offsetLeft;
    y += e.offsetTop;
  }
  return [x, y];
}

/**
 * Il puntatore. Tappe [p, elemento, fx, fy] in ordine; clic: i p in cui si preme.
 * Fra una tappa e la successiva si muove con un avvio e una frenata morbidi.
 */
export function puntatore(radice, el, tappe, clic) {
  let punti = [];
  return {
    misura() {
      punti = tappe.map(([p, su, fx = 0.5, fy = 0.55]) => [p, ...punto(su, radice, fx, fy)]);
    },
    avanza(p) {
      if (!punti.length) return;
      let i = 0;
      while (i < punti.length - 1 && p >= punti[i + 1][0]) i++;
      const [pa, xa, ya] = punti[i];
      const [pb, xb, yb] = punti[i + 1] ?? punti[i];
      const t = pb > pa ? dolce(fase(p, pa, pb)) : 0;
      stile(el, 'transform', `translate(${(xa + (xb - xa) * t).toFixed(1)}px,${(ya + (yb - ya) * t).toFixed(1)}px)`);
      mostra(el, true);
      classe(el, 'd-preme', clic.some((c) => fra(p, c - 0.008, c + 0.022)));
    },
  };
}

/** Mette un riquadro accanto a un elemento, tutto dentro la radice. Solo nelle misure. */
export function ancora(riquadro, su, radice, fx, fy, dx = 0, dy = 0) {
  const [x, y] = punto(su, radice, fx, fy);
  const largo = radice.clientWidth - riquadro.offsetWidth - 8;
  const alto = radice.clientHeight - riquadro.offsetHeight - 8;
  riquadro.style.left = `${Math.max(8, Math.min(x + dx, largo))}px`;
  riquadro.style.top = `${Math.max(8, Math.min(y + dy, alto))}px`;
}
