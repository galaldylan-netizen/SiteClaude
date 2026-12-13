// @ts-nocheck
// MONSTRE ORIGINAL de la forêt des géants : sanglier géant violet à défenses, crête d'épines, yeux rouges (style anime cel-shading + contours).
import * as T from 'three';
import { toon, encre } from '../moteur/outils3d';

const grp = (par, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); par.add(g); return g; };
const S = (par, r, c, x, y, z, sx = 1, sy = 1, sz = 1, w = .03) => { const m = new T.Mesh(new T.SphereGeometry(r, 20, 14), typeof c === 'number' ? toon(c) : c); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; par.add(m); if (w) encre(m, w); return m; };
const Cn = (par, r, h, c, x, y, z, w = .02) => { const m = new T.Mesh(new T.ConeGeometry(r, h, 10), toon(c)); m.position.set(x, y, z); m.castShadow = true; par.add(m); if (w) encre(m, w); return m; };

export function sanglier(par, taille = 2.4) {
  const g = grp(par); g.scale.setScalar(taille); const V = 0x6a4aa0, V2 = 0x8a6ac8, P = 0xd8a0b0;
  const corps = grp(g, 0, 1.15, 0); S(corps, .9, V, 0, 0, 0, .85, .8, 1.3);
  for (let i = 0; i < 8; i++) { const e = Cn(corps, .14, .55, 0x3a2a5a, 0, .72 - Math.abs(i - 3) * .04, .8 - i * .25); e.rotation.x = -.5; } // crête
  const tete = grp(corps, 0, .1, 1.1); S(tete, .55, V2, 0, 0, 0, .9, .85, 1); S(tete, .3, P, 0, -.12, .5, 1, .8, .7); // groin
  [-1, 1].forEach((s) => { S(tete, .06, 0x3a1a2a, s * .1, -.1, .72, 1, 1.3, .5, 0); // narines
    const oe = S(tete, .1, new T.MeshBasicMaterial({ color: 0xff3a2a, toneMapped: false }), s * .25, .2, .38, 1.3, .7, .6, .015); oe.rotation.z = s * .4;
    const d = Cn(tete, .07, .55, 0xfff6e0, s * .25, -.15, .55); d.rotation.set(-.9, 0, -s * .5); // défenses
    const or = Cn(tete, .16, .35, V, s * .35, .45, -.1); or.rotation.z = -s * .6; });
  const pattes = [[.4, .6], [-.4, .6], [.42, -.6], [-.42, -.6]].map(([x, z]) => { const p = grp(corps, x, -.4, z); S(p, .18, V, 0, -.35, 0, 1, 2.2, 1); S(p, .17, 0x2a1a3a, 0, -.75, .04, 1, .6, 1.2); return p; });
  const queue = Cn(corps, .05, .5, V, 0, .2, -1.2); queue.rotation.x = -2.2;
  const M: any = { g, corps, tete, pattes };
  M.anim = (t, k = 'court') => { const v = k === 'court' ? 14 : 3; pattes.forEach((p, i) => (p.rotation.x = Math.sin(t * v + (i % 2 ? Math.PI : 0) + (i > 1 ? .5 : 0)) * (k === 'court' ? .8 : .1)));
    corps.position.y = 1.15 + Math.abs(Math.sin(t * v)) * (k === 'court' ? .15 : .02); tete.rotation.x = k === 'charge' ? .35 : Math.sin(t * v * .5) * .08; };
  return M;
}
