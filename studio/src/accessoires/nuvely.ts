// @ts-nocheck
// NUVELY — l'oreiller réel, fidèle aux photos produit. Ne jamais modifier sa forme ni ses couleurs.
import * as T from 'three';
import { cl } from '../moteur/outils3d';
// NUVELY — modèle 3D fidèle aux photos produit (60 × 30 × 12 cm).
// 1 unité = 30 cm : longueur 2.0, largeur 1.0, hauteur 0.4.
// Dessus blanc matelassé en losanges avec bouton central, côtés en maille NOIRE,
// forme rectangulaire à coins arrondis avec échancrures douces au milieu de chaque côté (vue de dessus = « papillon » discret).
export function makeNuvely(sc = 1) {
  // boîte très subdivisée → coins arrondis (rayon r) → échancrures → creux du dessus
  const A = 1.0, B = .5, HT = .42, r = .13, nl = .12, ns = .12;
  const geo = new T.BoxGeometry(2 * A, HT, 2 * B, 110, 26, 56); geo.translate(0, HT / 2, 0);
  const pos = geo.attributes.position, n = pos.count, hf = new Float32Array(n), gc = new Float32Array(n);
  const coins = [[-A, -B], [A, -B], [A, B], [-A, B]], echan = [[0, -B], [0, B], [A, 0], [-A, 0]], v = new T.Vector3(), q = new T.Vector3();
  for (let i = 0; i < n; i++) {
    v.set(pos.getX(i), pos.getY(i), pos.getZ(i));
    // arrondi de toutes les arêtes
    q.set(cl(v.x, -A + r, A - r), cl(v.y, r, HT - r), cl(v.z, -B + r, B - r)); const d = v.clone().sub(q); if (d.lengthSq() > 0) v.copy(q.add(d.normalize().multiplyScalar(r)));
    const f = v.y / HT; hf[i] = f;
    // échancrures douces au milieu de chaque côté
    const x0 = v.x, z0 = v.z;
    v.z = z0 * (1 - (nl / B) * Math.exp(-x0 * x0 / .12) * Math.pow(Math.abs(z0) / B, 2));
    v.x = x0 * (1 - (ns / A) * Math.exp(-z0 * z0 / .035) * Math.pow(Math.abs(x0) / A, 2));
    // dessus : bourrelets avant/arrière, creux central, bouton capitonné (seulement la partie haute)
    const up = cl((f - .55) / .45);
    v.y += up * HT * (.07 * Math.pow(Math.abs(z0) / B, 2) - .11 * Math.exp(-(x0 * x0 / .3 + z0 * z0 / .1)) - .06 * Math.exp(-(x0 * x0 + z0 * z0) / .0025));
    pos.setXYZ(i, v.x, v.y, v.z);
    let c = 0, e = 0; coins.forEach(([cx, cz]) => c = Math.max(c, Math.exp(-((x0 - cx) ** 2 + (z0 - cz) ** 2) / .07)));
    echan.forEach(([cx, cz]) => e = Math.max(e, Math.exp(-((x0 - cx) ** 2 + (z0 - cz) ** 2) / .06)));
    gc[i] = cl(.72 - .5 * c + .25 * e, .12, .93);
  }
  geo.setAttribute('hf', new T.BufferAttribute(hf, 1)); geo.setAttribute('gc', new T.BufferAttribute(gc, 1));
  geo.clearGroups(); geo.computeVertexNormals();
  const mat = new T.MeshStandardMaterial({ roughness: .78, color: 0xffffff });
  mat.onBeforeCompile = sh => {
    sh.vertexShader = 'attribute float hf; attribute float gc; varying float vHf; varying float vGc; varying vec3 vP; varying vec3 vNo;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vHf = hf; vGc = gc; vP = position; vNo = normal;');
    sh.fragmentShader = 'varying float vHf; varying float vGc; varying vec3 vP; varying vec3 vNo;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      // matelassage en losanges (piqûres pointillées) + bouton central
      float S = .085; float q1 = abs(fract((vP.x + vP.z) / S) - .5), q2 = abs(fract((vP.x - vP.z) / S) - .5);
      float ligne = 1. - smoothstep(.0, .06, min(q1, q2));
      float point = step(.45, fract((vP.x * .7 + vP.z * 1.3) / .018));
      float bombe = smoothstep(0., .5, min(q1, q2));
      vec3 blanc = vec3(.97, .97, .96) * (.8 + .2 * bombe) * (1. - .42 * ligne * point);
      float rc = length(vP.xz); blanc *= 1. - .5 * smoothstep(.05, .015, rc) + .0 * rc;
      // maille 3D noire : alvéoles hexagonales
      vec2 mg = vec2((vP.x + vP.z) / .03, vP.y / .026);
      vec2 cg = fract(mg + vec2(.5 * step(.5, fract(mg.y * .5)), 0.)) - .5;
      float trou = smoothstep(.32, .2, length(cg));
      vec3 noir = mix(vec3(.028, .028, .03), vec3(.004, .004, .005), trou);
      float w = smoothstep(vGc - .012, vGc + .012, vHf);
      vec3 col = mix(noir, blanc, w);
      col *= 1. - .25 * (1. - smoothstep(0., .015, abs(vHf - vGc))); // couture (passepoil) à la jonction
      diffuseColor.rgb = col;`);
  };
  const m = new T.Mesh(geo, mat); m.castShadow = m.receiveShadow = true;
  const g = new T.Group(); g.add(m); g.scale.setScalar(sc); g.userData.mesh = m; return g;
}
