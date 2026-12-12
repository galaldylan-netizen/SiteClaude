// PETITBOURG — salle du conseil (intérieur de la mairie), décor fixe posé à x = 200. Voir BIBLE.md.
const salle = new T.Group(); salle.position.set(200, 0, 0); scene.add(salle);
{ const g = salle, mur = M(PAL.creme, { map: TX.crepi });
  const pq = new T.Mesh(new T.PlaneGeometry(13, 10), new T.MeshStandardMaterial({ map: TX.parquet, roughness: .7 })); pq.rotation.x = -Math.PI / 2; pq.receiveShadow = true; g.add(pq);
  box(13, 5, .2, mur, 0, 2.5, -4, g); box(.2, 5, 10, mur, -6.4, 2.5, 0, g); box(.2, 5, 10, mur, 6.4, 2.5, 0, g);
  box(13, 1.1, .06, M(PAL.sauge2), 0, .55, -3.88, g); box(.06, 1.1, 10, M(PAL.sauge2), -6.28, .55, 0, g); box(.06, 1.1, 10, M(PAL.sauge2), 6.28, .55, 0, g);
  for (const x of [-3.5, 0, 3.5]) { box(1.6, 2.6, .05, M(0xfff4d6, { emissive: 0xffe9b8, emissiveIntensity: .9 }), x, 2.7, -3.86, g); box(.08, 2.6, .07, M(0xffffff), x, 2.7, -3.84, g); box(1.6, .08, .07, M(0xffffff), x, 2.7, -3.84, g);
    [-1, 1].forEach(s => { const r = box(.5, 3.2, .12, M(PAL.terre), x + s * 1.05, 2.6, -3.78, g); }); }
  // portrait du fondateur de Petitbourg
  box(1.1, 1.4, .08, M(0xb8933f, { metalness: .4, roughness: .4 }), -5, 2.7, -3.85, g);
  const por = new T.Mesh(new T.PlaneGeometry(.9, 1.2), new T.MeshStandardMaterial({ map: canvasTex(180, 240, (c) => { c.fillStyle = '#6b7a5a'; c.fillRect(0, 0, 180, 240); c.fillStyle = '#f3cfb1'; c.beginPath(); c.arc(90, 100, 48, 0, 7); c.fill(); c.fillStyle = '#ddd'; c.beginPath(); c.ellipse(90, 128, 40, 14, 0, 0, 7); c.fill(); c.fillStyle = '#34405a'; c.fillRect(30, 160, 120, 80); c.fillStyle = '#2a1d17'; c.beginPath(); c.arc(72, 96, 6, 0, 7); c.arc(108, 96, 6, 0, 7); c.fill(); }) })); por.position.set(-5, 2.7, -3.8); g.add(por);
  // drapeau + horloge murale + plaque
  cyl(.03, .03, 2.4, M(0xb8933f, { metalness: .5 }), 5.2, 1.2, -3.4, g, 8); const fl = box(.9, .6, .02, M(PAL.terre), 5.65, 2.1, -3.4, g);
  const hz = new T.Mesh(new T.CircleGeometry(.35, 32), M(0xf8f2e4)); hz.position.set(5, 4.1, -3.88); g.add(hz);
  const plaque = new T.Mesh(new T.PlaneGeometry(2.8, .5), new T.MeshStandardMaterial({ map: enseigne('Conseil municipal', '#4f3423', '#eed49a', 640, 114) })); plaque.position.set(0, 4.45, -3.86); g.add(plaque);
  // porte latérale (entrée d'Odette)
  box(.08, 2.3, 1.2, new T.MeshStandardMaterial({ map: TX.bois }), -6.26, 1.15, 0, g);
  // table du conseil + chaises
  box(5, .1, 1.7, new T.MeshStandardMaterial({ map: TX.bois, roughness: .5 }), 0, .78, 0, g); box(4.6, .6, .1, M(PAL.brunF), 0, .45, 0, g);
  [[-2.3, -.7], [2.3, -.7], [-2.3, .7], [2.3, .7]].forEach(([x, z]) => box(.12, .75, .12, M(PAL.brunF), x, .38, z, g));
  box(4.2, .02, .8, M(PAL.sauge2), 0, .84, 0, g);
  for (let i = 0; i < 5; i++) { const pap = box(.3, .01, .4, M(0xfbf7ef), -1.8 + i * .9, .86, (i % 2 ? .45 : -.45), g); pap.rotation.y = rnd(i) - .5; }
  g.userData.marteau = new T.Group(); g.userData.marteau.position.set(2.15, .86, .35); g.add(g.userData.marteau); cyl(.06, .06, .18, M(PAL.brunF), 0, .06, 0, g.userData.marteau, 10).rotation.z = Math.PI / 2; box(.03, .03, .3, M(PAL.brun), 0, .06, .15, g.userData.marteau);
  const lustre = sph(.25, M(0xfff1c9, { emissive: 0xffe0a0, emissiveIntensity: .6 }), 0, 4.2, 0, g, 12);
}
const salleLum = new T.PointLight(0xffe2b8, 0, 14, 1.5); salleLum.position.set(200, 3.8, 1); scene.add(salleLum);
const SIEGES = { maire: [2.75, 0, -Math.PI / 2], josiane: [1.1, -1.15, 0], raymond: [1.1, 1.15, Math.PI], bernard: [-.4, -1.15, 0], elu1: [-.4, 1.15, Math.PI], elu2: [-1.9, -1.15, 0] };
const chaises = {}; Object.entries(SIEGES).forEach(([id, [x, z, ry]]) => { const ch = new T.Group(); ch.position.set(200 + x, 0, z); ch.rotation.y = ry; scene.add(ch);
  box(.5, .06, .5, M(PAL.brun), 0, .46, -.05, ch); box(.5, .7, .06, M(PAL.brun), 0, .85, -.3, ch); [[-.2, -.25], [.2, -.25], [-.2, .15], [.2, .15]].forEach(([a, b]) => box(.05, .46, .05, M(PAL.brunF), a, .23, b, ch)); chaises[id] = ch; });
function asseoir(id, t) { const c = P[id], [x, z, ry] = SIEGES[id]; c.g.visible = true; c.g.position.set(200 + x, .13, z + (ry === 0 ? -.05 : ry === Math.PI ? .05 : 0)); c.g.rotation.y = ry; pose(c, 'assis', t, c.o.ph); c.g.position.x += ry === -Math.PI / 2 ? .05 : 0; }

const porteM = mairie.getObjectByName('porteMairie'); { box(1.95, 3.1, .05, M(0x241a14), 0, 2.08, 2.79, mairie); }
