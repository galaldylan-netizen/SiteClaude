// @ts-nocheck
// CHAMBRES (intérieurs) pour les plans de réveil et de sommeil — plus de dodo dehors.
// Chaque chambre : sol parquet, 3 murs (ouverte côté caméra +z), fenêtre avec ciel peint (nuit étoilée / matin), rideaux, lit + couette,
// table de nuit + lampe (lumière chaude), réveil à chiffres, tapis, cadre, étagère, plante. Coordonnées LOCALES au groupe de la chambre.
import * as T from 'three';
import { canvasTex, rnd } from '../moteur/outils3d';
import { sm } from '../personnages/perso3d';

const W = 5.2, P = 4.6, H = 3.3; // largeur (x), profondeur (z), hauteur
function bx(par, w, h, d, mat, x, y, z) { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; par.add(m); return m; }
function rb(par, w, h, d, r, mat, x, y, z) { const g = new T.BoxGeometry(w, h, d, 5, 5, 5), Pp = g.attributes.position, v = new T.Vector3(), c = new T.Vector3(), hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r;
  for (let i = 0; i < Pp.count; i++) { v.fromBufferAttribute(Pp, i); c.set(Math.max(-hx, Math.min(hx, v.x)), Math.max(-hy, Math.min(hy, v.y)), Math.max(-hz, Math.min(hz, v.z))); const n = v.clone().sub(c); if (n.length() > 0) n.normalize().multiplyScalar(r); Pp.setXYZ(i, c.x + n.x, c.y + n.y, c.z + n.z); }
  g.computeVertexNormals(); const m = new T.Mesh(g, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; par.add(m); return m; }
const TX: any = {};
function texs() { if (TX.ok) return TX; TX.ok = 1;
  TX.parquet = canvasTex(512, 512, (g) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) { const l = 52 + rnd(i * 7 + j) * 14; g.fillStyle = `hsl(28,45%,${l}%)`; g.fillRect(i * 64, j * 171 + (i % 2) * 85 - 85, 63, 170); g.fillStyle = 'rgba(80,40,10,.15)'; for (let k = 0; k < 6; k++) g.fillRect(i * 64 + 6 + rnd(i + k * 3) * 50, j * 171, 1.5, 170); } }, [3, 3]);
  TX.nuit = canvasTex(512, 512, (g) => { const d = g.createLinearGradient(0, 0, 0, 512); d.addColorStop(0, '#0b1440'); d.addColorStop(1, '#2a3f8a'); g.fillStyle = d; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(255,255,240,${.4 + rnd(i) * .6})`; const s = rnd(i * 5) < .1 ? 3 : 1.5; g.fillRect(rnd(i * 3) * 512, rnd(i * 7) * 330, s, s); }
    g.fillStyle = '#fff6d8'; g.shadowColor = '#fff6d8'; g.shadowBlur = 30; g.beginPath(); g.arc(380, 110, 38, 0, 7); g.fill(); g.shadowBlur = 0;
    g.fillStyle = '#16204a'; for (let i = 0; i < 9; i++) { const x = i * 60 - 10, h = 90 + rnd(i * 9) * 80; g.fillRect(x, 512 - h, 56, h); g.beginPath(); g.moveTo(x - 4, 512 - h); g.lineTo(x + 28, 512 - h - 30); g.lineTo(x + 60, 512 - h); g.fill();
      g.fillStyle = '#ffd27a'; for (let k = 0; k < 3; k++) if (rnd(i * 3 + k) > .5) g.fillRect(x + 10 + k * 14, 512 - h + 20 + rnd(i + k) * 40, 8, 10); g.fillStyle = '#16204a'; } });
  TX.matin = canvasTex(512, 512, (g) => { const d = g.createLinearGradient(0, 0, 0, 512); d.addColorStop(0, '#7fb6ec'); d.addColorStop(.7, '#ffd9a8'); d.addColorStop(1, '#ffb98a'); g.fillStyle = d; g.fillRect(0, 0, 512, 512);
    g.fillStyle = '#fff8e0'; g.shadowColor = '#fff1b0'; g.shadowBlur = 50; g.beginPath(); g.arc(150, 330, 50, 0, 7); g.fill(); g.shadowBlur = 0;
    g.fillStyle = 'rgba(255,255,255,.85)'; [[300, 120, 60], [360, 110, 45], [250, 130, 40]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
    g.fillStyle = '#c98a6a'; for (let i = 0; i < 9; i++) { const x = i * 60 - 10, h = 90 + rnd(i * 9) * 80; g.fillRect(x, 512 - h, 56, h); g.fillStyle = '#a04a3a'; g.beginPath(); g.moveTo(x - 4, 512 - h); g.lineTo(x + 28, 512 - h - 30); g.lineTo(x + 60, 512 - h); g.fill(); g.fillStyle = '#c98a6a'; } });
  TX.cadre = [0, 1, 2, 3].map((k) => canvasTex(256, 320, (g) => { g.fillStyle = ['#ffd166', '#8fd3c7', '#f4a6b7', '#a7c7ff'][k]; g.fillRect(0, 0, 256, 320); g.fillStyle = ['#ef476f', '#118ab2', '#7a4fd0', '#ff8a3c'][k];
    g.beginPath(); g.arc(128, 150, 70, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(40, 250, 176, 16); }));
  TX.reveil = {}; return TX; }
export const texReveil = (txt, on = true) => { const X = texs(); const k = txt + on; return X.reveil[k] || (X.reveil[k] = canvasTex(256, 128, (g) => { g.fillStyle = '#120a0a'; g.fillRect(0, 0, 256, 128); g.fillStyle = on ? '#ff3a2a' : '#5a1a14'; g.shadowColor = '#ff3a2a'; g.shadowBlur = on ? 18 : 0; g.font = 'bold 84px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 128, 68); })); };

const MURS = [[0xf4c6b8, 0xfbe9e2, 0xc65a4a], [0xbfe0d6, 0xeaf6f2, 0x2f7f6a], [0xf7e09a, 0xfff6d8, 0xe0902a], [0xc9c6f2, 0xefeefe, 0x6a5ad0]];
export function chambre3d(par, x, z, k = 0) {
  const X = texs(), g = new T.Group(); g.position.set(x, 0, z); par.add(g); const [mur, plinthe, accent] = MURS[k % 4];
  const sol = new T.Mesh(new T.PlaneGeometry(W, P), sm(0xffffff, { map: X.parquet, roughness: .6 })); sol.rotation.x = -Math.PI / 2; sol.receiveShadow = true; g.add(sol);
  const mm = sm(mur, { roughness: .9 }); bx(g, W, H, .12, mm, 0, H / 2, -P / 2); bx(g, .12, H, P, mm, -W / 2, H / 2, 0); bx(g, .12, H, P, mm, W / 2, H / 2, 0); bx(g, W, .1, P, sm(0xfaf6ee), 0, H, 0); // murs + plafond
  [[0, -P / 2 + .07, W, 0], [-W / 2 + .07, 0, P, 1], [W / 2 - .07, 0, P, 1]].forEach(([px, pz, l, r]) => { const b = bx(g, r ? .04 : l, .14, r ? l : .04, sm(plinthe), px, .07, pz); });
  // fenêtre (mur du fond, côté droit) : ciel peint derrière + cadre + croisillons + rideaux
  const fx = 1.15, fy = 1.95, fw = 1.4, fh = 1.3; const ciel = new T.Mesh(new T.PlaneGeometry(fw, fh), new T.MeshBasicMaterial({ map: X.nuit, toneMapped: false })); ciel.position.set(fx, fy, -P / 2 + .02); g.add(ciel);
  const cm = sm(0xffffff, { roughness: .5 }); bx(g, fw + .14, .08, .14, cm, fx, fy + fh / 2, -P / 2 + .08); bx(g, fw + .14, .1, .26, cm, fx, fy - fh / 2, -P / 2 + .12); bx(g, .08, fh, .14, cm, fx - fw / 2, fy, -P / 2 + .08); bx(g, .08, fh, .14, cm, fx + fw / 2, fy, -P / 2 + .08); bx(g, .04, fh, .06, cm, fx, fy, -P / 2 + .07); bx(g, fw, .04, .06, cm, fx, fy, -P / 2 + .07);
  const rid = sm(accent, { roughness: .95 }); [-1, 1].forEach((s) => { const r = rb(g, .36, fh + .5, .12, .05, rid, fx + s * (fw / 2 + .16), fy - .1, -P / 2 + .14); });
  bx(g, fw + 1.0, .04, .04, sm(0x8a6a4a), fx, fy + fh / 2 + .22, -P / 2 + .18);
  // lit (tête contre le mur du fond, à gauche) : cadre bois, matelas, couette, emplacement d'oreiller
  const lx = -1.2, bois = sm(0xb07a4a, { roughness: .6 });
  rb(g, 1.7, .35, 2.7, .05, bois, lx, .25, -P / 2 + 1.45); rb(g, 1.8, 1.1, .12, .05, bois, lx, .75, -P / 2 + .12); rb(g, 1.8, .55, .1, .04, bois, lx, .45, -P / 2 + 2.8);
  rb(g, 1.6, .25, 2.55, .1, sm(0xfdfbf6), lx, .54, -P / 2 + 1.45);
  const couette = rb(g, 1.72, .18, 1.75, .09, sm(accent, { roughness: .95 }), lx, .72, -P / 2 + 1.85); const rabat = rb(g, 1.72, .06, .3, .03, sm(0xfdfbf6), lx, .8, -P / 2 + 1.0);
  // table de nuit + lampe (lumière chaude) + réveil
  const tn = -2.15; rb(g, .55, .55, .45, .04, bois, lx - 1.25 + .05, .28, -P / 2 + .4); // (côté gauche du lit)
  const lampe = new T.Group(); lampe.position.set(lx - 1.2, .56, -P / 2 + .35); g.add(lampe); const pied = new T.Mesh(new T.CylinderGeometry(.03, .06, .32, 12), sm(0x3a2a20)); pied.position.y = .16; lampe.add(pied);
  const abat = new T.Mesh(new T.CylinderGeometry(.12, .2, .2, 20, 1, true), sm(0xfff1d8, { emissive: 0xffc070, emissiveIntensity: .8, side: T.DoubleSide })); abat.position.y = .38; lampe.add(abat);
  const lum = new T.PointLight(0xffc67a, 6, 7, 1.5); lum.position.set(lx - 1.2, 1.05, -P / 2 + .45); lum.castShadow = true; lum.shadow.mapSize.set(1024, 1024); g.add(lum);
  const rv = rb(g, .26, .16, .12, .03, sm(0x2a2a2e), lx - 1.05, .64, -P / 2 + .52); const ecran = new T.Mesh(new T.PlaneGeometry(.2, .1), new T.MeshBasicMaterial({ map: texReveil('07:00'), toneMapped: false })); ecran.position.set(lx - 1.05, .64, -P / 2 + .585); g.add(ecran);
  // tapis, cadre, étagère, plante, petite commode
  const tap = new T.Mesh(new T.CircleGeometry(1, 40), sm(accent, { roughness: 1 })); tap.rotation.x = -Math.PI / 2; tap.position.set(.9, .006, .5); tap.scale.set(1.2, .8, 1); tap.receiveShadow = true; g.add(tap);
  const cad = new T.Mesh(new T.PlaneGeometry(.6, .75), sm(0xffffff, { map: X.cadre[k % 4], roughness: .7 })); cad.position.set(-W / 2 + .07, 2.0, -.2); cad.rotation.y = Math.PI / 2; g.add(cad); bx(g, .04, .85, .7, sm(0xf4f1ea), -W / 2 + .08, 2.0, -.2);
  bx(g, .3, .05, 1.2, bois, W / 2 - .2, 1.5, .6); [0, 1, 2].forEach((i) => rb(g, .2, .28 + rnd(i + k) * .1, .07, .02, sm([0xef476f, 0x118ab2, 0xffd166][i]), W / 2 - .2, 1.68, .2 + i * .12));
  rb(g, .9, .8, .5, .04, bois, W / 2 - .35, .4, -1.2); const pot = new T.Mesh(new T.CylinderGeometry(.13, .1, .22, 16), sm(0xd0703a)); pot.position.set(W / 2 - .35, .91, -1.2); g.add(pot);
  for (let i = 0; i < 6; i++) { const f = new T.Mesh(new T.SphereGeometry(.12, 12, 8), sm(0x4fa86b)); f.position.set(W / 2 - .35 + Math.cos(i) * .1, 1.08 + rnd(i) * .15, -1.2 + Math.sin(i) * .1); f.scale.y = 1.5; g.add(f); }
  const lune = new T.PointLight(0x9fb8ff, 0, 8, 1.2); lune.position.set(1.0, 2.6, 0); g.add(lune); // lumière de lune (nuit) pour lire les visages
  const R: any = { g, lum, lune, abat, ciel, ecran, couette, rabat, lit: { x: lx, y: .66, zTete: -P / 2 + .5 }, X, k };
  R.nuit = (n) => { ciel.material.map = n ? X.nuit : X.matin; ciel.material.needsUpdate = true; lum.intensity = n ? 14 : 2; abat.material.emissiveIntensity = n ? .9 : .1; lune.intensity = n ? 5 : 0; };
  R.reveil = (txt, on) => { ecran.material.map = texReveil(txt, on); ecran.material.needsUpdate = true; };
  return R;
}
