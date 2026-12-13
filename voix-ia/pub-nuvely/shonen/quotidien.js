// Outils communs aux pubs « comparatif » dans la ville de Petitbourg (vie normale).
const K = P.kai, TOM = P.tom, LEA = P.lea, GER = P.gerard, ROSA = P.rosa, CHK = chambre, CHT = chambreTom;
const NUV = makeNuvely(.4); scene.add(NUV); NUV.visible = false;
const NUV2 = makeNuvely(.4); scene.add(NUV2); NUV2.visible = false;
const OR_CLASSIQUE = oreiller(.85, .2, .45, 0xffffff, { froisse: true });
const ORS = [OR_PLAT, OR_HAUT, OR_BOSSES, OR_CLASSIQUE];
const ryVers = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);

function prep(t) {
  cache(); villeLum('jour'); BUS.visible = false; FUMEES.forEach(f => f.visible = false); cratere.visible = false; blocEtat(0);
  [NUV, NUV2, ...ORS].forEach(n => { n.visible = false; n.rotation.set(0, 0, 0); n.scale.setScalar(1); }); NUV.scale.setScalar(.4); NUV2.scale.setScalar(.4);
  Object.values(PERSOS).forEach(c => { c.aura.visible = false; c.g.rotation.set(0, 0, 0); c.g.scale.setScalar(c.g.userData.S); setFace(c, 'neutre', 'ferme'); });
  for (const ch of [CHK, CHT]) { ch.userData.lampe.intensity = 0; ch.userData.couette.visible = true; ch.userData.fen.material.color.set(0x16247a); const r = ch.userData.reveil; r.rotation.set(0, 0, 0); r.scale.setScalar(1); r.position.y = .6; }
  CHK.userData.soleil.intensity = 0; CHK.userData.lune.visible = true;
  PLATEAU.visible = true; PLATEAU.position.set(VX, 1.27, -6.4); PLATEAU.rotation.set(0, 0, 0); CROISSANTS.forEach(c => { c.position.set(...c.userData.o); c.rotation.set(Math.PI / 2, 0, -Math.PI * .15); });
}
// chambres : 'nuit' ou 'matin'
function chambreLum(ch, k) { const x = ch.position.x; if (k === 'nuit') { ambiance('nuit'); hemi.intensity = .35; ch.userData.lampe.intensity = .5; }
  else { ambiance('aube'); hemi.intensity = .75; ch.userData.fen.material.color.set(0xffe7b0); if (ch === CHK) { CHK.userData.soleil.intensity = 2.2; CHK.userData.lune.visible = false; } }
  sun.target.position.set(320, 0, 0); sun.position.set(320 + 15, 25, 20); }
// coucher un perso dans une chambre, tête sur un oreiller
function coucher(c, ch, or, incl = .1) { const x = ch.position.x; or.visible = true; or.position.set(x, .56, -2.62);
  c.g.visible = true; c.g.position.set(x, .74, -.62); c.g.rotation.set(-Math.PI / 2 + incl, 0, 0); pose(c, 'dort'); setFace(c, 'dort', 'ferme');
  const cou = ch.userData.couette; cou.position.set(0, .86, -.7); cou.scale.set(1, 1.3, 1.05); }
function sonne(ch, t, k = 1) { const r = ch.userData.reveil; r.rotation.z = Math.sin(t * 70) * .22 * k; r.position.y = .6 + Math.abs(Math.sin(t * 35)) * .04 * k; }
// posture avachie (fatigué, debout)
function avachi(c, t, ph = 0) { pose(c, 'debout', t); c.torse.rotation.x = .28 + Math.sin(t * 1.7 + ph) * .04; c.tete.rotation.set(.35, 0, Math.sin(t * 1.3 + ph) * .18); c.bras.forEach(b => { b.sh.rotation.set(.1, 0, 0); b.cou.rotation.x = 0; }); c.hanches.position.y = .95; c.g.rotation.z = Math.sin(t * 1.1 + ph) * .03; }
// position écran d'un objet 3D (marche aussi en écran partagé)
const pT = (c, dy = 0) => ecranM(c.hd, dy);
// plans produit (réutilisés par les 3 pubs) — Nuvely posé sur le lit de Kaï
function planMaille(lt, a, b) { chambreLum(CHK, 'matin'); NUV.visible = true; NUV.position.set(300, .56, -2.62); CHK.userData.couette.visible = false; CHK.userData.lampe.intensity = 1.2; const k = p(lt, a, b);
  camSet(300 + .95 - k * .15, .78, -2.02 - k * .1, 300 + .15, .62, -2.66, 30); S2D.push(() => puce('Côtés en maille 3D', 540, 1460, p(lt, a + .05, a + .3))); }
function planPapillon(lt, a, b) { chambreLum(CHK, 'matin'); NUV.visible = true; NUV.position.set(300, .56, -2.62); CHK.userData.couette.visible = false; CHK.userData.lampe.intensity = 1.2; const k = p(lt, a, b);
  NUV.rotation.y = Math.PI / 2 + .12 + k * .2; camSet(300.01, 2.75 - k * .3, -2.5, 300, .6, -2.62, 34); S2D.push(() => puce('Forme papillon', 540, 1460, p(lt, a + .05, a + .3))); }
// plan prix dans la rue : Nuvely qui flotte, Kaï et un habitant converti
function planPrix(s, lt, t, d, autre) {
  s.capY = 330; villeLum('jour'); const Z = -1.5; place(K, VX - 1.6, Z - 2.2, .4, 0); pose(K, 'pouce', t); setFace(K, 'joie'); auraSet(K, .45, t);
  if (autre) { place(autre, VX + 2.3, Z - 2.4, -.4, 0); pose(autre, 'pouce', t, 1); setFace(autre, 'joie'); }
  NUV.visible = true; const f = Math.sin(t * 2) * .05; NUV.position.set(VX + .35, 1.75 + f, Z + 1.0); NUV.rotation.set(.55, -.35 + Math.sin(t * .8) * .25, 0);
  camSet(VX + .35, 2.05, Z + 3.9 - p(lt, 0, d) * .3, VX + .35, 1.74, Z + 1.0, 34);
  S2D.push(() => { eclats(540, 760, (lt * .5) % 1, 9, 420, Math.floor(lt * .5) * 7); priceCard(lt); });
}
