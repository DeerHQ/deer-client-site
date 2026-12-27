// Il cervo del logo in tre dimensioni. Le forme arrivano da assets/cervo.bin
// (scripts/scolpisci-cervo.py); qui prendono materia e si muovono.
import * as THREE from 'three';

const ARANCIO = new THREE.Color('#ff5500');
const AVORIO = new THREE.Color('#f2f1ee');

async function leggi(url) {
  const risposta = await fetch(url);
  if (!risposta.ok) throw new Error(`cervo.bin: ${risposta.status}`);
  const buf = await risposta.arrayBuffer();
  const lunga = new DataView(buf).getUint32(0, true);
  const indice = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, lunga)));
  const inizio = 4 + lunga;
  const geometrie = {};
  for (const [nome, v] of Object.entries(indice)) {
    const g = new THREE.BufferGeometry();
    const vettore = (da, norma) => new THREE.BufferAttribute(new Int16Array(buf, inizio + da, v.n * 3), 3, norma);
    g.setAttribute('position', vettore(v.pos, true));
    g.setAttribute('normal', vettore(v.nor, true));
    if (v.asse !== undefined) g.setAttribute('asse', vettore(v.asse, true));
    if (v.peso !== undefined) g.setAttribute('peso', new THREE.BufferAttribute(new Uint16Array(buf, inizio + v.peso, v.n), 1, true));
    g.setIndex(new THREE.BufferAttribute(new (v.largo ? Uint32Array : Uint16Array)(buf, inizio + v.ind, v.m), 1));
    g.userData.scala = v.scala;
    geometrie[nome] = g;
  }
  return geometrie;
}

function disco(alto, basso, raggio = 2.73, smusso = 0.13) {
  const p = [new THREE.Vector2(0, alto)];
  for (let i = 0; i <= 8; i++) {
    const a = (Math.PI / 2) * (i / 8);
    p.push(new THREE.Vector2(raggio - smusso + Math.sin(a) * smusso, alto - smusso + Math.cos(a) * smusso));
  }
  for (let i = 0; i <= 8; i++) {
    const a = (Math.PI / 2) * (i / 8);
    p.push(new THREE.Vector2(raggio - smusso + Math.cos(a) * smusso, basso + smusso - Math.sin(a) * smusso));
  }
  p.push(new THREE.Vector2(0, basso));
  return new THREE.LatheGeometry(p.reverse(), 128);
}

// Le corna crescono nello shader: ogni vertice sa quando nasce («peso») e a quale
// punto dell'asse appartiene. Prima di nascere sta sull'asse, poi si allarga.
const VERTICE_CORNA = /* glsl */ `
  float eta = uCrescita * 1.04 - peso;
  vEta = eta;
  vNasce = peso;
  float corpo = sqrt(clamp(eta / 0.085, 0.0, 1.0)) * mix(0.62, 1.0, smoothstep(0.0, 0.7, eta));
  vec3 transformed = mix(asse, position, corpo);
`;
function cresci(materiale, uniformi, colora) {
  materiale.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniformi);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 asse; attribute float peso; uniform float uCrescita; varying float vEta; varying float vNasce; varying vec3 vLocale;')
      .replace('#include <begin_vertex>', VERTICE_CORNA + 'vLocale = position;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vEta; varying float vNasce; varying vec3 vLocale; uniform float uBrace;')
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (vEta < 0.0) discard;');
    if (!colora) return;
    s.fragmentShader = s.fragmentShader
      .replace('#include <color_fragment>', /* glsl */ `#include <color_fragment>
        float venatura = sin(vLocale.x * 210.0 + sin(vLocale.y * 26.0) * 2.0) * sin(vLocale.z * 190.0 + vLocale.y * 12.0);
        vec3 radice = vec3(0.36, 0.17, 0.075);
        vec3 punta = vec3(0.93, 0.86, 0.74);
        diffuseColor.rgb = mix(radice, punta, smoothstep(-0.12, 0.5, vNasce)) * (1.0 + 0.09 * venatura);`)
      .replace('#include <emissivemap_fragment>', /* glsl */ `#include <emissivemap_fragment>
        float fresca = 1.0 - smoothstep(0.0, 0.07, vEta);
        totalEmissiveRadiance += vec3(1.0, 0.27, 0.02) * fresca * fresca * uBrace;`);
  };
  return materiale;
}

export async function creaCervo(url, ombre) {
  const forme = await leggi(url);
  const gruppo = new THREE.Group();
  // Finché sale, ciò che sta sotto la faccia del database non si vede.
  const taglio = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.06);
  const cervo = new THREE.Group();
  gruppo.add(cervo);

  const pelle = new THREE.MeshPhysicalMaterial({ color: ARANCIO, roughness: 0.5 });
  pelle.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLocale;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLocale = position;');
    // Il naso è la parte oltre la linea che lo separa dal muso nel logo.
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLocale; float naso;')
      .replace('#include <color_fragment>', /* glsl */ `#include <color_fragment>
        vec2 q = vLocale.xy * ${forme.corpo.userData.scala.toFixed(5)};
        float lato = dot(q - vec2(2.70, 3.79), normalize(vec2(0.68, 0.22)));
        naso = smoothstep(-0.012, 0.012, lato + 0.07 * sin((q.y - 3.11) * 4.6));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.022, 0.018, 0.017), naso);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.28, naso);');
  };
  const pelleOrecchio = pelle.clone();
  pelleOrecchio.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float peso; varying float vCavo;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCavo = peso;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vCavo;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.16, 0.028, 0.008), vCavo * 0.85);');
  };
  const avorio = new THREE.MeshPhysicalMaterial({ color: AVORIO, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.4 });
  const nero = new THREE.MeshPhysicalMaterial({ color: '#0d0b0a', roughness: 0.12, clearcoat: 1, emissive: '#ffffff', emissiveIntensity: 0 });
  // Quando si accende, l'occhio brucia dal centro come una brace.
  nero.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLocale;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLocale = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLocale;')
      .replace('#include <emissivemap_fragment>', /* glsl */ `
        vec2 e = (vLocale.xy * ${forme.occhio.userData.scala.toFixed(5)} - vec2(0.86, 4.13)) / vec2(0.3, 0.2);
        float r = length(e);
        // Il ciglio fa ombra: brucia solo la parte bassa.
        float ciglio = smoothstep(0.55, -0.35, e.y - 0.25 * e.x);
        totalEmissiveRadiance *= mix(vec3(1.0, 0.42, 0.05), vec3(0.55, 0.025, 0.0), smoothstep(0.15, 1.0, r)) * exp(-r * r * 0.9) * ciglio;`);
  };

  const pezzo = (nome, materiale, padre = cervo) => {
    const m = new THREE.Mesh(forme[nome], materiale);
    m.scale.setScalar(forme[nome].userData.scala);
    m.castShadow = m.receiveShadow = ombre;
    padre.add(m);
    return m;
  };
  pezzo('corpo', pelle);

  pelle.clippingPlanes = pelleOrecchio.clippingPlanes = nero.clippingPlanes = [taglio];

  const uniformi = { uCrescita: { value: 0 }, uBrace: { value: 1 } };
  const osso = cresci(new THREE.MeshPhysicalMaterial({ roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.5 }), uniformi, true);
  const profondita = cresci(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), uniformi, false);
  const orecchie = [];
  for (const lato of [1, -1]) {
    const meta = new THREE.Group();
    meta.scale.z = lato;
    cervo.add(meta);
    pezzo('occhio', nero, meta);
    const corno = pezzo('corno', osso, meta);
    corno.customDepthMaterial = profondita;
    corno.frustumCulled = false;
    // L'orecchio ruota intorno all'attaccatura.
    const perno = new THREE.Group();
    perno.position.set(-0.75, 4.3, 0.62);
    const o = pezzo('orecchio', pelleOrecchio, perno);
    o.position.set(0.75, -4.3, 0);
    meta.add(perno);
    orecchie.push(perno);
  }

  const database = new THREE.Group();
  for (const [a, b] of [[0, -1.12], [-1.4, -2.52], [-2.8, -4.2]]) {
    const m = new THREE.Mesh(disco(a, b), avorio);
    m.castShadow = m.receiveShadow = ombre;
    database.add(m);
  }
  gruppo.add(database);

  return {
    gruppo, cervo, database, orecchie, uniformi, occhi: nero,
    /** apertura 0: orecchie chiuse sul profilo, come nel logo; 1: aperte ai lati. */
    orecchia(apertura, guizzo = 0) {
      orecchie.forEach((o, i) => {
        o.rotation.set(0, apertura * 1.12 + (i ? guizzo : -guizzo * 0.4), apertura * 0.12);
      });
    }
  };
}
