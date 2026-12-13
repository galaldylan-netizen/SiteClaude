// Règles Dylan (13/12/2026), valables pour TOUTES les vidéos :
//  1. l'oreiller est à l'échelle du personnage (Nuvely = 0,5 × taille) ;
//  2. on le tient DANS LA MAIN (pas contre le bras) ;
//  3. pour dormir, l'oreiller est posé À PLAT et EN TRAVERS du corps (comme dans un lit), la tête posée DESSUS,
//     sans que l'oreiller traverse la nuque ou la tête (mesuré avec Box3).
import * as T from 'three';

const BX = new T.Box3(), V = new T.Vector3(), V2 = new T.Vector3();
export const NUV = .5;

// Nuvely tenu par son bord dans la main i (0 = gauche, 1 = droite) : il pend sous la main, face vers l'avant du perso
export function tenirNuvely(NH, c, i = 0, ech = NUV) {
  c.g.updateMatrixWorld(true); const s = ech * c.S; c.bras[i].main.getWorldPosition(V);
  NH.visible = true; NH.scale.setScalar(s); NH.rotation.order = 'YXZ'; NH.rotation.set(Math.PI / 2 - .12, c.g.rotation.y, 0);
  // centre de l'oreiller = sous la main de la moitié de sa largeur (0,5 en local) ; l'oreiller est JUSTE DERRIÈRE la main
  // (son épaisseur part vers l'avant) → on voit les doigts agrippés sur le bord du haut
  const f = V2.set(Math.sin(c.g.rotation.y), 0, Math.cos(c.g.rotation.y)), rec = .42 * s + .02 * c.S;
  NH.position.set(V.x - f.x * rec, V.y - .5 * s * .78, V.z - f.z * rec);
}

// Perso allongé sur le dos, la tête posée sur le Nuvely. (x, z) = endroit de la TÊTE ; ry = direction vers laquelle pointe la tête ;
// sol = hauteur du support (0 = par terre, hauteur d'un banc, d'un lit…). Renvoie la position de la tête.
export function dormirSur(NH, c, o: { x: number; z: number; ry?: number; sol?: number; ech?: number; tourne?: number }) {
  const ry = o.ry ?? 0, sol = o.sol ?? 0, s = (o.ech ?? NUV) * c.S;
  // 1. le Nuvely à plat, son grand côté EN TRAVERS du corps
  NH.visible = true; NH.scale.setScalar(s); NH.rotation.order = 'YXZ'; NH.rotation.set(0, ry, 0);
  // la tête pointe vers -z local du perso couché (rotation X -π/2) puis tourne de ry
  const dx = -Math.sin(ry), dz = -Math.cos(ry);
  NH.position.set(o.x, sol, o.z); NH.updateMatrixWorld(true); const dessus = BX.setFromObject(NH).max.y - .1 * s * .42; // un peu enfoncé dans le creux
  // 2. le corps couché sur le dos, légèrement relevé côté tête (pivot aux pieds) jusqu'à ce que l'arrière du crâne touche le dessus
  c.g.visible = true; c.g.rotation.order = 'YXZ'; if (o.tourne) c.tete.quaternion.setFromEuler(new T.Euler(0, o.tourne, 0));
  let a = 0;
  for (let it = 0; it < 6; it++) {
    c.g.rotation.set(-Math.PI / 2 + a, ry, 0); c.g.position.set(0, 0, 0); c.g.updateMatrixWorld(true);
    // décale pour que la tête soit au-dessus du centre du Nuvely (un peu vers le haut du crâne → la nuque reste au bord)
    BX.setFromObject(c.tete).getCenter(V); c.g.position.set(o.x - V.x + dx * .12 * s, 0, o.z - V.z + dz * .12 * s); c.g.updateMatrixWorld(true);
    // le dos/les talons reposent sur le support
    const corps = BX.setFromObject(c.g).min.y; c.g.position.y = sol - corps; c.g.updateMatrixWorld(true);
    const bas = BX.setFromObject(c.tete).min.y; BX.getCenter(V);
    const L = Math.max(.5, Math.hypot(V.x - c.g.position.x, V.z - c.g.position.z));
    a += (dessus - bas) / L * .9; a = Math.max(0, Math.min(.6, a));
  }
  c.tete.getWorldPosition(V); return V.clone();
}
