// La scena: una sola, ferma dietro la pagina. La pagina le dice a che punto è
// (aggiorna), la scena ci arriva con un poco di inerzia e disegna solo se serve.
import * as THREE from 'three';
import { creaCervo } from './cervo.js';

const misto = (a, b, k) => a + (b - a) * k;
const FOV = 22;

// Un set da fotografo per i riflessi: due luci morbide in alto, una lama di lato.
function ambiente(renderer) {
  const s = new THREE.Scene();
  s.background = new THREE.Color('#2b1c16');
  const pannello = (colore, forza, l, a, x, y, z) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(l, a), new THREE.MeshBasicMaterial({ color: new THREE.Color(colore).multiplyScalar(forza), side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    s.add(m);
  };
  pannello('#fff4e8', 9, 9, 6, -5, 9, 5);
  pannello('#ffe2cc', 5, 3, 9, 10, 2, 3);
  pannello('#ff8a45', 2.4, 14, 8, 0, -8, 4);
  pannello('#dfe6ff', 3, 8, 4, 2, 5, -10);
  const p = new THREE.PMREMGenerator(renderer);
  const t = p.fromScene(s, 0.04).texture;
  p.dispose();
  return t;
}

function sfumatura() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,.55)');
  r.addColorStop(0.5, 'rgba(255,255,255,.16)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

/**
 * Uno stato: S pixel per unità, (ax, ay) dove sta in pixel il punto alto ya del
 * cervo, gira 0 di profilo e 1 di fronte, alza l'angolo della camera, cresce le
 * corna 0–1, notte 0–1, occhi e fiato 0–1.
 */
export const CHIAVI = ['S', 'ax', 'ay', 'ya', 'gira', 'alza', 'cresce', 'notte', 'occhi', 'fiato'];

export async function creaScena(tela, { quieta = false, persa = () => {} } = {}) {
  const piccola = Math.min(innerWidth, innerHeight) < 700 || matchMedia('(pointer: coarse)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas: tela, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.localClippingEnabled = true;
  renderer.shadowMap.enabled = !piccola;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  let densita = Math.min(devicePixelRatio || 1, piccola ? 1.75 : 2);
  renderer.setPixelRatio(densita);

  const scena = new THREE.Scene();
  scena.environment = ambiente(renderer);
  const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 400);

  const chiave = new THREE.DirectionalLight('#fff1e2', 2.4);
  chiave.castShadow = !piccola;
  chiave.shadow.mapSize.set(2048, 2048);
  Object.assign(chiave.shadow.camera, { left: -8, right: 8, top: 14, bottom: -6, near: 1, far: 60 });
  chiave.shadow.radius = 5;
  chiave.shadow.bias = -0.0006;
  chiave.shadow.normalBias = 0.05;
  const contro = new THREE.DirectionalLight('#ff7a2a', 0);
  const contro2 = new THREE.DirectionalLight('#b9c6ff', 0);
  scena.add(chiave, chiave.target, contro, contro2);

  const c = await creaCervo(new URL('../cervo.bin', import.meta.url).href, !piccola);
  scena.add(c.gruppo);

  const nebbia = sfumatura();
  const sbuffi = Array.from({ length: 16 }, () => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: nebbia, transparent: true, depthWrite: false, opacity: 0, color: '#ffd9c2' }));
    c.cervo.add(s);
    return s;
  });

  let L = 1, A = 1;
  const vero = {}, meta = {};
  const punta = { x: 0, y: 0, vx: 0, vy: 0 };
  let sporca = true, ingresso = 0, girando = 0, prima = 0, lenti = 0;

  let misurata = '';
  function misura() {
    const m = `${tela.clientWidth} ${tela.clientHeight} ${densita}`;
    if (m === misurata) return;
    misurata = m;
    L = tela.clientWidth; A = tela.clientHeight;
    renderer.setSize(L, A, false);
    camera.aspect = L / A;
    sporca = true;
  }

  function disegna(t, entra) {
    const v = vero;
    // Entra salendo dal database, una volta sola.
    c.cervo.position.y = (1 - entra) * -5.9;
    c.gruppo.rotation.y = -Math.PI / 2 * v.gira + punta.vx * misto(0.1, 0.16, v.gira);
    const testa = punta.vy * 0.05 * v.gira;
    c.cervo.rotation.z = testa + Math.sin(t * 1.15) * 0.006 * v.fiato;
    c.orecchia(THREE.MathUtils.smoothstep(v.gira, 0.05, 1), Math.max(0, Math.sin(t * 0.9) - 0.96) * 5 * v.fiato);
    c.uniformi.uCrescita.value = v.cresce;
    c.uniformi.uBrace.value = misto(1.6, 4, v.notte) * (v.cresce >= 0.999 ? 0.8 : 1);
    c.occhi.emissiveIntensity = v.occhi * (2.3 + Math.sin(t * 1.15) * 0.4);

    const n = v.notte;
    scena.environmentIntensity = misto(0.42, 0.12, n);
    chiave.intensity = misto(2.3, 1.15, n);
    chiave.position.set(misto(-7, -4, n), misto(17, 13, n), misto(13, 12, n));
    chiave.target.position.set(0, 4, 0);
    contro.intensity = n * 6.5;
    contro.position.set(9, 9, -9);
    contro2.intensity = n * 1.6;
    contro2.position.set(-10, 10, -8);
    renderer.toneMappingExposure = 1;

    const d = A / (2 * Math.tan((FOV * Math.PI) / 360) * v.S);
    camera.position.set(0, v.ya + Math.sin(v.alza) * d, Math.cos(v.alza) * d);
    camera.lookAt(0, v.ya, 0);
    camera.near = Math.max(0.5, d - 20);
    camera.far = d + 30;
    camera.setViewOffset(L, A, L / 2 - v.ax, A / 2 - v.ay, L, A);
    camera.updateProjectionMatrix();

    sbuffi.forEach((s, i) => {
      const u = ((t * 0.22 + (i % 8) / 8 * 0.5) % 1);
      const lato = i < 8 ? 1 : -1;
      s.visible = v.fiato > 0.02;
      s.position.set(3.2 + u * 1.6, 3.45 + u * 0.5 - u * u * 0.9, lato * (0.16 + u * (0.7 + (i % 3) * 0.24)));
      s.scale.setScalar(0.3 + u * 2.1);
      s.material.opacity = v.fiato * 0.2 * Math.sin(Math.PI * Math.min(1, u * 1.15)) * (1 - u * 0.6);
    });
    renderer.render(scena, camera);
  }

  function giro(ora) {
    girando = 0;
    const dt = Math.min(0.05, (ora - prima) / 1000 || 0.016);
    // Se la macchina non ce la fa, meno pixel: meglio fluido che nitido.
    if (prima && ora - prima > 34 && ora - prima < 200) {
      if (++lenti > 14 && densita > 0.9) { densita = Math.max(0.85, densita * 0.8); renderer.setPixelRatio(densita); misura(); lenti = 0; }
    } else lenti = Math.max(0, lenti - 0.5);
    prima = ora;
    const k = 1 - Math.exp(-dt * 9);
    let muove = false;
    for (const q of CHIAVI) {
      const dif = meta[q] - vero[q];
      if (Math.abs(dif) > 0.0004 * Math.max(1, Math.abs(meta[q]))) { vero[q] += dif * k; muove = true; } else vero[q] = meta[q];
    }
    for (const q of ['x', 'y']) {
      const dif = punta[q] - punta['v' + q];
      if (Math.abs(dif) > 0.002) { punta['v' + q] += dif * k * 0.5; muove = true; }
    }
    // Tempo accumulato, non l'orologio: il primo fotogramma è lento e non deve saltare l'entrata.
    const entrava = ingresso < 1;
    ingresso = Math.min(1, ingresso + dt / 1.5);
    const e = ingresso;
    const entra = e >= 1 ? 1 : 1 + 2.1 * Math.pow(e - 1, 3) + 1.1 * Math.pow(e - 1, 2);
    if (muove || sporca || entrava || vero.fiato > 0.02) { disegna(ora / 1000, entra); sporca = false; }
    if (muove || e < 1 || vero.fiato > 0.02) chiama(); else prima = 0;
  }
  const chiama = () => { if (!girando && !document.hidden && !quieta) girando = requestAnimationFrame(giro); };
  tela.addEventListener('webglcontextlost', (e) => { e.preventDefault(); persa(true); });
  tela.addEventListener('webglcontextrestored', () => {
    scena.environment = ambiente(renderer);
    chiave.shadow.map?.dispose();
    chiave.shadow.map = null;
    persa(false);
    sporca = true;
    if (quieta) disegna(1.2, 1); else chiama();
  });
  document.addEventListener('visibilitychange', () => { prima = 0; chiama(); });
  if (!quieta && matchMedia('(pointer: fine)').matches) {
    addEventListener('pointermove', (e) => { punta.x = (e.clientX / innerWidth) * 2 - 1; punta.y = (e.clientY / innerHeight) * 2 - 1; chiama(); }, { passive: true });
  }

  return {
    misura,
    aggiorna(stato, subito) {
      Object.assign(meta, stato);
      if (subito || vero.S === undefined || quieta) Object.assign(vero, stato);
      if (quieta) disegna(1.2, 1); else { sporca = true; chiama(); }
    }
  };
}
