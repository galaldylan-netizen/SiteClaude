// @ts-nocheck
// Lumière cinématographique + ciel + brume légère (profondeur sans flou). Ambiances : matin, jour, golden (fin d'après-midi), soir, nuit.
import * as T from 'three';
import { canvasTex, rnd } from './outils3d';

const CIELS = {
  matin: ['#8fbfe8', '#cfe2f0', '#f6e6cf'], jour: ['#6fa8dc', '#a9cbe8', '#eaf2f4'], golden: ['#7a9bd0', '#f2c79a', '#ffe3b8'],
  soir: ['#2f3f7a', '#c8708a', '#f2b48a'], nuit: ['#0e1638', '#1f2f6a', '#38508a'] };
const REGL = { // [hémisphère ciel, sol, intensité], [soleil couleur, intensité, position], brouillard
  matin: [[0xdfeaff, 0xcbb894, 1.1], [0xfff0d8, 2.2, [-30, 25, 25]], 0xe8eef2],
  jour: [[0xe6f0ff, 0xc9b48c, 1.2], [0xfff6e6, 2.6, [-25, 40, 30]], 0xe4edf2],
  golden: [[0xffe6c8, 0xb89a74, 1.0], [0xffc27a, 2.6, [-40, 14, 22]], 0xf2dcc0],
  soir: [[0x8a8ad0, 0x7a5a5a, .8], [0xff9a6a, 1.6, [-40, 8, 10]], 0xb89aa8],
  nuit: [[0x6a7ac8, 0x3a3a55, .9], [0x9fb4ff, .6, [20, 40, -10]], 0x1f2a4a] };

export function creerAmbiance(scene: T.Scene) {
  const hemi = new T.HemisphereLight(0xffffff, 0xcccccc, 1); scene.add(hemi);
  const sun = new T.DirectionalLight(0xffffff, 2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 160 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .04; scene.add(sun, sun.target);
  const ciel = new T.Mesh(new T.SphereGeometry(300, 32, 16), new T.MeshBasicMaterial({ side: T.BackSide, fog: false })); scene.add(ciel);
  const TX = {}; Object.entries(CIELS).forEach(([k, [a, b, c]]) => { TX[k] = canvasTex(512, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, a); gr.addColorStop(.4, b); gr.addColorStop(.5, c); gr.addColorStop(1, c); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
    if (k === 'nuit') for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(255,255,255,${.3 + rnd(i) * .7})`; const s = rnd(i * 5) < .1 ? 2.5 : 1.2; g.fillRect(rnd(i * 3) * 512, rnd(i * 7) * 220, s, s); } }); });
  // nuages ronds façon maquette (coton)
  const nuages = new T.Group(); scene.add(nuages); const nm = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0xffffff, emissiveIntensity: .25 });
  for (let i = 0; i < 7; i++) { const n = new T.Group(); n.position.set(-120 + i * 40, 45 + rnd(i) * 20, -150 - rnd(i * 3) * 60); n.scale.setScalar(3 + rnd(i * 2) * 2); nuages.add(n);
    [[0, 0, 0, 3], [3, -.5, 0, 2.4], [-3, -.6, .3, 2.2], [1.4, 1.6, 0, 2.2]].forEach(([a, b, c, r]) => { const m = new T.Mesh(new T.SphereGeometry(r, 14, 10), nm); m.position.set(a, b, c); n.add(m); }); }
  scene.fog = new T.Fog(0xe4edf2, 70, 260);
  const A = { hemi, sun, ciel, nuages,
    set(k: string, cible = [0, 0, 0]) { const [h, s, f] = REGL[k]; hemi.color.set(h[0]); hemi.groundColor.set(h[1]); hemi.intensity = h[2];
      sun.color.set(s[0]); sun.intensity = s[1]; sun.position.set(cible[0] + s[2][0], cible[1] + s[2][1], cible[2] + s[2][2]); sun.target.position.set(...cible);
      ciel.material.map = TX[k]; ciel.material.needsUpdate = true; scene.fog.color.set(f); nm.emissiveIntensity = k === 'nuit' ? 0 : .25; nm.color.set(k === 'nuit' ? 0x55608a : 0xffffff); A.k = k; },
    // éclairage de la ville selon l'heure (fenêtres et lampadaires allumés le soir)
    ville(V, k = A.k) { const n = k === 'nuit' ? 1 : k === 'soir' ? .6 : 0;
      V.lampes.forEach(l => { l.material.emissiveIntensity = .2 + n * 2.2; }); V.vitres.forEach((v, i) => { v.material.emissiveIntensity = n * (rnd(i) > .35 ? 1.1 : .05) + .02; }); } };
  A.set('jour'); return A;
}
