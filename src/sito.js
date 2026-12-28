// La regia: lo scorrimento decide la posa del cervo, il colore del campo e a che
// punto è ogni finestra. Nessuno scorrimento forzato: la pagina resta del lettore.
import { montaDemo } from './demo/index.js';
import { tr } from './lingua.js';

const radice = document.documentElement;
const tela = document.getElementById('scena');
const testata = document.querySelector('.testata');
const ridotto = matchMedia('(prefers-reduced-motion: reduce)').matches;

const stretto = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const morbido = (x, a = 0, b = 1) => { const t = stretto((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const misto = (a, b, k) => a + (b - a) * k;
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

/* ---------- Pose ---------- */
// Quanto sono cresciute le corna all'inizio di ogni capitolo, e alla fine dell'ultimo.
const TAPPE = [0.2, 0.36, 0.51, 0.66, 0.8, 0.9, 1];
const FERMO = { ya: 4.2, gira: 1, alza: 0.03, cresce: 0, notte: 0, occhi: 0, fiato: 0 };

// Ogni posa ha un inizio e una fine: lo scorrimento della sezione va dall'una all'altra.
function pose(nome, l, a, capitolo, libero) {
  const largo = l >= 900;
  // Su schermi stretti il cervo occupa lo spazio che il testo gli lascia sopra.
  const sopra = (alto) => {
    const S = Math.min((libero - 78) / (alto + 4.5), l / 7.4);
    return { S, ax: l * 0.5, ay: libero - 18 - 4.4 * S, ya: 0, gira: 0, alza: 0.07 };
  };
  const profilo = largo
    ? { S: Math.min(a / 8.5, l / 14.4), ax: l * 0.25, ay: a * 0.79, ya: 0, gira: 0, alza: 0.07 }
    : sopra(5.8);
  if (nome === 'inizio') return [{ ...FERMO, ...profilo }, { ...FERMO, ...profilo }];
  if (nome === 'svolta') {
    const S = largo ? a / 9.2 : Math.min(l / 5, a / 11);
    const fronte = { ...FERMO, S, ax: l / 2, ay: a * (largo ? 0.72 : 0.73) };
    return [{ ...fronte, gira: 0.55 }, { ...fronte, cresce: TAPPE[0] }];
  }
  if (nome === 'capitolo') {
    let q;
    if (largo) {
      const f = Math.min(l * 0.62, a * 0.94, 1300);
      const S = Math.min((f / 2 + 46) / 4.72, a / 9.2);
      q = { ...FERMO, S, ax: l / 2, ay: a * 0.885 };
    } else {
      const S = Math.min(l / 13.9, a * 0.046);
      q = { ...FERMO, S, ax: l / 2, ay: a - S * 1.75 };
    }
    const n = capitolo >= 5 ? 0.75 : capitolo >= 2 ? 0.25 : 0;
    return [{ ...q, cresce: TAPPE[capitolo], notte: n }, { ...q, cresce: TAPPE[capitolo + 1], notte: n }];
  }
  if (nome === 'sguardo') {
    const S = Math.min(a / 12.6, l / 14.2);
    const q = { ...FERMO, cresce: 1, notte: 1, fiato: 1, ax: l / 2 };
    return [{ ...q, S, ay: a * 0.74, occhi: 0 }, { ...q, S: S * 1.15, ay: a * 0.785, occhi: 1 }];
  }
  if (nome === 'fine') {
    const q = largo ? { ...profilo, S: Math.min(a / 15.8, l / 16), ax: l * 0.25, ay: a * 0.86 } : sopra(12.6);
    const v = { ...FERMO, ...q, gira: 0.16, cresce: 1 };
    return [v, v];
  }
  return null;
}

const sezioni = [...document.querySelectorAll('[data-posa]')].map((el) => ({
  el, posa: el.dataset.posa, campo: rgb(el.dataset.campo), scuro: el.matches('.chiaro, .notte'),
  opaca: el.matches('.foglio'), demo: null,
  testo: el.querySelector('.inizio-testo, .svolta-testo, .capitolo-testo, .sguardo h2'),
  fondo: el.matches('.foglio') ? getComputedStyle(el).backgroundColor.match(/\d+/g).slice(0, 3).map(Number) : null,
  // Il momento da mostrare a chi non vuole movimento.
  ferma: Number(el.dataset.ferma || 1)
}));
let conta = 0;
for (const s of sezioni) if (s.posa === 'capitolo') s.numero = conta++;

// Quanti pixel restano liberi sopra il testo di una sezione, quando è ferma al suo posto.
function spazio(s, r) {
  const t = s.el.querySelector('.inizio-testo, .fine-testo');
  if (!t) return 0;
  const su = t.getBoundingClientRect().top - r.top;
  return su;
}

let chiavi = [], alta = 1;
function misura() {
  alta = tela.clientHeight;
  const l = tela.clientWidth;
  chiavi = [];
  for (const s of sezioni) {
    const r = s.el.getBoundingClientRect();
    s.su = r.top + scrollY;
    s.giu = s.su + r.height;
    s.corsa = Math.max(1, r.height - alta);
    const p = pose(s.posa, l, alta, s.numero, spazio(s, r));
    if (!p) continue;
    // Il primo e l'ultimo cervo scorrono insieme al loro testo, così non ci finiscono sopra.
    const lega = (y) => ({ ...p[0], ay: p[0].ay + s.su - y });
    if (s.posa === 'fine') {
      const prima = sezioni[sezioni.indexOf(s) - 1].el.getBoundingClientRect().top + scrollY;
      const fondo = Math.max(s.su + 1, document.documentElement.scrollHeight - alta);
      chiavi.push([Math.min(prima, s.su) - alta, lega(s.su - alta)], [s.su - alta, lega(s.su - alta), true], [fondo, lega(fondo)]);
    } else if (s.posa === 'inizio' && l < 900) {
      const via = Math.max(1, r.height - alta) + alta * 0.3;
      chiavi.push([0, p[0], true], [via, lega(via)]);
    } else chiavi.push([s.su, p[0]], [Math.max(s.su + 1, s.giu - alta), p[1]]);
  }
  // Sui monitor grandi la finestra cresce con i suoi caratteri.
  const f = document.querySelector('.finestra');
  radice.style.setProperty('--zoom', Math.max(1, f.clientWidth / 960).toFixed(3));
}

function posaA(y) {
  if (y <= chiavi[0][0]) return chiavi[0][1];
  for (let i = 0; i < chiavi.length - 1; i++) {
    const [ya, a, dritto] = chiavi[i], [yb, b] = chiavi[i + 1];
    if (y > yb) continue;
    const t = (y - ya) / (yb - ya);
    const k = dritto ? t : morbido(t);
    const v = {};
    for (const q in a) v[q] = misto(a[q], b[q], q === 'cresce' ? t : k);
    return v;
  }
  return chiavi[chiavi.length - 1][1];
}

/* ---------- Finestre ---------- */
for (const s of sezioni) {
  if (!s.el.dataset.demo) continue;
  const f = s.el.querySelector('.finestra');
  try {
    const dentro = document.createElement('div');
    dentro.setAttribute('aria-hidden', 'true');
    dentro.className = 'finestra-dentro';
    const vera = f.querySelector('img');
    vera.remove();
    f.append(dentro);
    try { s.demo = montaDemo(dentro, s.el.dataset.demo); } catch (e) { dentro.replaceWith(vera); throw e; }
  } catch (e) { console.error(e); }
}

/* ---------- Scorrimento ---------- */
let scena = null, atteso = 0, campoOra = '', sezioneOra = -1, eraCoperto = false;
function aggiorna(subito) {
  atteso = 0;
  const y = scrollY;
  const centro = y + alta / 2;
  let i = sezioni.findIndex((s) => centro < s.giu);
  if (i < 0) i = sezioni.length - 1;

  // Il campo cambia colore mentre il confine fra due sezioni attraversa lo schermo.
  const s = sezioni[i];
  let c = s.campo;
  const altra = centro - s.su < alta * 0.22 ? sezioni[i - 1] : s.giu - centro < alta * 0.22 ? sezioni[i + 1] : null;
  if (altra && !ridotto) {
    const d = altra === sezioni[i - 1] ? centro - s.su : s.giu - centro;
    const k = 0.5 + 0.5 * morbido(d / (alta * 0.22));
    c = c.map((v, n) => Math.round(misto(altra.campo[n], v, k)));
  }
  const campo = `rgb(${c.join(' ')})`;
  if (campo !== campoOra) radice.style.setProperty('--campo', (campoOra = campo));

  const inCima = sezioni.find((x) => y + 36 < x.giu) || sezioni[sezioni.length - 1];
  const fondo = inCima.opaca ? inCima.fondo : c;
  testata.classList.toggle('su-scuro', 0.3 * fondo[0] + 0.59 * fondo[1] + 0.11 * fondo[2] < 100);
  testata.classList.toggle('coperta', inCima.opaca);
  if (inCima.opaca) testata.style.setProperty('--fondo-testata', `rgb(${fondo.join(' ')})`);

  // Il testo si dissolve prima di passare sul cervo o sotto il menu.
  for (const q of sezioni) {
    if (!q.testo) continue;
    const arriva = q.posa === 'inizio' || q.posa === 'fine' ? 1 : 1 - morbido((q.su - y) / alta, 0.05, 0.28);
    const lascia = q.posa === 'fine' ? 1 : 1 - morbido((y - Math.max(q.su, q.giu - alta)) / alta, q.posa === 'inizio' ? 0.08 : 0.02, q.posa === 'inizio' ? 0.42 : 0.2);
    const o = Math.min(arriva, lascia).toFixed(2);
    if (o !== q.o) q.testo.style.opacity = q.o = o;
  }

  for (const q of sezioni) {
    if (!q.demo || q.giu < y - alta || q.su > y + 2 * alta) continue;
    const p = ridotto ? q.ferma : stretto((y - q.su + alta * 0.12) / (q.corsa * 0.9 + alta * 0.12));
    if (p !== q.p) q.demo.avanza((q.p = p));
  }

  if (!scena) return;
  if (ridotto) {
    // Con il movimento ridotto il cervo cambia posa solo da una sezione all'altra.
    if (i === sezioneOra && !subito) return;
    sezioneOra = i;
    const p = pose(s.posa, tela.clientWidth, alta, s.numero, spazio(s, s.el.getBoundingClientRect()));
    if (p) scena.aggiorna({ ...p[1], fiato: 0 }, true);
  } else {
    // Sotto le pagine opache il cervo non si vede: non serve che respiri.
    const coperto = sezioni.every((q) => q.opaca || q.giu <= y || q.su >= y + alta);
    if (!coperto) scena.aggiorna(posaA(y), subito === true);
    else if (subito || !eraCoperto) scena.aggiorna({ ...posaA(y), fiato: 0 }, subito === true);
    eraCoperto = coperto;
  }
}
const chiedi = () => { if (!atteso) atteso = requestAnimationFrame(() => aggiorna()); };

let largoOra = 0;
function rimisura(forza) {
  // Sul telefono la barra del browser cambia l'altezza di continuo: non è un ridimensionamento.
  misura();
  if (scena) scena.misura();
  aggiorna(forza === true || ridotto || innerWidth !== largoOra);
  largoOra = innerWidth;
}
misura();
aggiorna(true);
addEventListener('scroll', chiedi, { passive: true });
new ResizeObserver(() => rimisura()).observe(document.body);
addEventListener('resize', () => rimisura());

/* ---------- La scena 3D arriva dopo il testo ---------- */
import('./scena/scena.js')
  .then(({ creaScena }) => creaScena(tela, {
    quieta: ridotto,
    persa: (si) => { radice.classList.toggle('senza-scena', si); radice.classList.toggle('con-scena', !si); }
  }))
  .then((s) => {
    scena = s;
    radice.classList.add('con-scena');
    rimisura(true);
  })
  .catch((e) => {
    console.warn('Scena 3D non disponibile:', e.message);
    radice.classList.add('senza-scena');
  });

/* ---------- Copia ---------- */
for (const b of document.querySelectorAll('[data-copia]')) {
  b.addEventListener('click', async () => {
    const testo = document.getElementById(b.dataset.copia).textContent;
    try { await navigator.clipboard.writeText(testo); b.textContent = tr('Copiato'); } catch { b.textContent = tr('Non riuscito'); }
    setTimeout(() => { b.textContent = tr('Copia'); }, 1800);
  });
}

/* ---------- Lingua ---------- */
// La scelta fatta nel selettore vale anche per le visite dopo: la legge l'index.html della radice.
for (const a of document.querySelectorAll('.lingue a[hreflang]')) {
  a.addEventListener('click', () => { try { localStorage.setItem('lingua', a.hreflang); } catch {} });
}
