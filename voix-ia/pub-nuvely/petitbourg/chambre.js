// PETITBOURG — chambre de Bernard (intérieur de sa maison, rue du Marché). Décor fixe posé à x = 300. Voir BIBLE.md.
const chambre = new T.Group(); chambre.position.set(300, 0, 0); scene.add(chambre);
{ const g = chambre, mur = new T.MeshStandardMaterial({ color: 0x8fc6ea, map: TX.crepi, roughness: .95 });
  const pq = new T.Mesh(new T.PlaneGeometry(8, 8), new T.MeshStandardMaterial({ map: TX.parquet, roughness: .7 })); pq.rotation.x = -Math.PI / 2; pq.receiveShadow = true; g.add(pq);
  box(8, 4, .2, mur, 0, 2, -3.2, g); box(.2, 4, 8, mur, -3, 2, 0, g); box(.2, 4, 8, mur, 3.2, 2, 0, g);
  box(8, .12, .06, M(0xffffff), 0, .06, -3.08, g); // plinthe
  // tapis rond jaune
  const tap = new T.Mesh(new T.CircleGeometry(1.3, 40), M(0xffc94d, { roughness: 1 })); tap.rotation.x = -Math.PI / 2; tap.position.set(-.2, .015, 1.4); tap.receiveShadow = true; g.add(tap);
  // fenêtre + lune
  const vit = box(1.4, 1.5, .05, new T.MeshBasicMaterial({ color: 0x1c2f6e }), 1.6, 2.3, -3.08, g); g.userData.vitre = vit;
  box(1.6, .1, .12, M(0xffffff), 1.6, 1.52, -3.04, g); box(.08, 1.5, .08, M(0xffffff), 1.6, 2.3, -3.04, g); box(1.4, .08, .08, M(0xffffff), 1.6, 2.3, -3.04, g);
  const lune = new T.Mesh(new T.CircleGeometry(.2, 30), new T.MeshBasicMaterial({ color: 0xfff4c4 })); lune.position.set(1.95, 2.7, -3.04); g.add(lune); g.userData.lune = lune;
  [-1, 1].forEach(s => box(.5, 1.9, .06, M(0xff8a7a), 1.6 + s * 1.0, 2.2, -2.98, g)); // rideaux
  // lit
  const bois = new T.MeshStandardMaterial({ map: TX.bois, roughness: .6 });
  box(1.8, 1.3, .12, bois, 0, .65, -2.95, g); box(1.8, .5, .1, bois, 0, .25, .55, g);
  box(1.7, .3, 3.4, M(0xfffaf0), 0, .45, -1.25, g); // matelas, dessus à y = .6
  box(1.8, .18, 3.5, bois, 0, .22, -1.25, g);
  const couette = box(1.78, .42, 2.15, new T.MeshStandardMaterial({ map: canvasTex(256, 256, (c) => { c.fillStyle = '#ffd34d'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#ff9f43'; for (let y = 0; y < 256; y += 64) for (let x = (y / 64 % 2) * 32; x < 256; x += 64) { c.beginPath(); c.arc(x + 16, y + 16, 10, 0, 7); c.fill(); } }, [2, 2]), roughness: .9 }), 0, .84, -.98, g);
  g.userData.couette = couette;
  // table de nuit + lampe
  box(.6, .6, .5, bois, -1.35, .3, -2.6, g); cyl(.06, .09, .3, M(0xffffff), -1.35, .75, -2.6, g, 12);
  const abat = cyl(.16, .24, .25, M(0xfff1c9, { emissive: 0xffd28a, emissiveIntensity: .8 }), -1.35, 1.0, -2.6, g, 16);
  const lampe = new T.PointLight(0xffc77a, 0, 6, 1.6); lampe.position.set(-1.35, 1.1, -2.4); g.add(lampe); g.userData.lampe = lampe;
  // réveil sur la table de nuit
  box(.22, .16, .1, M(0xff5a5a), -1.25, .68, -2.45, g);
  // cadre + étagère
  box(.9, .7, .05, M(0xffffff), -1.5, 2.4, -3.08, g); const tab = new T.Mesh(new T.PlaneGeometry(.78, .58), new T.MeshBasicMaterial({ map: canvasTex(156, 116, (c) => { c.fillStyle = '#7ed0ff'; c.fillRect(0, 0, 156, 116); c.fillStyle = '#5fbf5f'; c.fillRect(0, 70, 156, 46); c.fillStyle = '#ffd34d'; c.beginPath(); c.arc(120, 30, 16, 0, 7); c.fill(); c.fillStyle = '#e8584a'; c.fillRect(30, 46, 40, 30); c.beginPath(); c.moveTo(24, 48); c.lineTo(50, 26); c.lineTo(76, 48); c.fill(); }) })); tab.position.set(-1.5, 2.4, -3.05); g.add(tab);
  // porte (gauche) avec charnière
  const ch = new T.Group(); ch.position.set(-2.83, 0, 2.1); g.add(ch); const pt = box(.08, 2.3, 1.1, bois, 0, 1.15, -.55, ch); sph(.05, M(0xd8b55a, { metalness: .6 }), .08, 1.1, -.95, ch, 8); g.userData.porte = ch;
  box(.02, 2.45, 1.3, M(0x1a1a2e), -2.885, 1.2, 1.55, g); // ouverture sombre derrière la porte
}
