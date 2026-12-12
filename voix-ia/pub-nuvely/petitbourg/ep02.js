// PETITBOURG — Épisode 2 « Opération Sommeil »
// Image nette (pas de flou), couleurs vives, suréchantillonnage 1,5×.
window.LOOK = { flou: false, sat: 1.32, contraste: 1.07, chaud: .03, vignette: .18, ss: 1.5 };
R.toneMappingExposure = .95;

// ---------- ciel de nuit (dôme étoilé + lune) ----------
const dome = new T.Mesh(new T.SphereGeometry(160, 32, 16), new T.MeshBasicMaterial({ side: T.BackSide, fog: false, map: canvasTex(1024, 512, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#0b1240'); g.addColorStop(.45, '#1d2f7a'); g.addColorStop(.6, '#3b4fa0'); g.addColorStop(1, '#1d2f7a'); c.fillStyle = g; c.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 700; i++) { const y = rnd(i * 3) * 250, r = rnd(i * 7) < .08 ? 1.8 : .9; c.fillStyle = `rgba(255,255,240,${.4 + rnd(i * 5) * .6})`; c.beginPath(); c.arc(rnd(i) * 1024, y, r, 0, 7); c.fill(); } }) }));
dome.visible = false; scene.add(dome);
const lune = new T.Mesh(new T.SphereGeometry(4, 24, 16), new T.MeshBasicMaterial({ color: 0xfff3c0, fog: false })); lune.position.set(-30, 48, -110); lune.visible = false; scene.add(lune);
// lampadaires : on récupère leurs globes pour les allumer la nuit, + quelques lumières chaudes
const GLOBES = []; scene.traverse(m => { if (m.material && m.material.emissive && m.material.emissive.getHex() === 0xffe0a0) GLOBES.push(m.material); });
const LUMRUE = [[-4.6, 16], [4.6, 16], [-4.6, 30], [4.6, 30], [-8.5, 9], [8.5, 9]].map(([x, z]) => { const l = new T.PointLight(0xffa64d, 0, 10, 2); l.position.set(x, 3.4, z); scene.add(l); return l; });
const VITRES_MAIRIE = []; mairie.traverse(m => { if (m.material && m.material.color && m.material.color.getHex() === 0x3d5566) VITRES_MAIRIE.push(m); });
const vitreMairieNuit = M(0xffd27a, { emissive: 0xffc04a, emissiveIntensity: 1.6 }), vitreMairieJour = VITRES_MAIRIE[0] && VITRES_MAIRIE[0].material;
const VITRES_SALLE = []; salle.traverse(m => { if (m.material && m.material.emissive && m.material.emissive.getHex() === 0xffe9b8) VITRES_SALLE.push(m); });
const vitreSalleNuit = new T.MeshBasicMaterial({ color: 0x1c2f6e }), vitreSalleJour = VITRES_SALLE[0] && VITRES_SALLE[0].material;
const MAISON_BERNARD = HAUT.maison1, MAISON_JOSIANE = HAUT.maison4;

function eclairageJour() { dome.visible = lune.visible = false; scene.background.set(0x7fc4f0); scene.fog.color.set(0xbfe0f2); scene.fog.near = 50; scene.fog.far = 130;
  hemi.color.set(0xfff0dc); hemi.groundColor.set(0x7a6a52); hemi.intensity = .6; sun.color.set(0xfff0d8); sun.intensity = 2.7; sun.position.set(-22, 30, 18); sun.target.position.set(0, 0, 0); fill.intensity = .35;
  GLOBES.forEach(m => m.emissiveIntensity = .25); LUMRUE.forEach(l => l.intensity = 0); MAISONS.forEach(g => g.userData.vitre.emissiveIntensity = 0);
  VITRES_MAIRIE.forEach(m => m.material = vitreMairieJour); VITRES_SALLE.forEach(m => m.material = vitreSalleJour); salleLum.intensity = 0; chambre.userData.lampe.intensity = 0; }
function eclairageNuit(lumieres) { // lumieres(g) → intensité des fenêtres de la maison g
  dome.visible = lune.visible = true; scene.background.set(0x14204a); scene.fog.color.set(0x1a2760); scene.fog.near = 40; scene.fog.far = 150;
  R.toneMappingExposure = .72; hemi.color.set(0x7f96ff); hemi.groundColor.set(0x1f1a35); hemi.intensity = .2; sun.color.set(0x9fb6ff); sun.intensity = .55; sun.position.set(-15, 32, -12); sun.target.position.set(0, 0, 10); fill.intensity = .12;
  GLOBES.forEach(m => m.emissiveIntensity = 3); LUMRUE.forEach(l => l.intensity = 1.4);
  MAISONS.forEach(g => g.userData.vitre.emissiveIntensity = lumieres(g)); }
function chambreNuit(lampe = 0) { R.toneMappingExposure = .85; scene.background.set(0x10183a); dome.visible = false; hemi.color.set(0x8fa2ff); hemi.groundColor.set(0x2a2240); hemi.intensity = .32; sun.color.set(0x9fb6ff); sun.intensity = .55;
  sun.position.set(303, 22, -20); sun.target.position.set(300, 0, 0); fill.intensity = .1; chambre.userData.lampe.intensity = lampe; chambre.userData.vitre.material.color.set(0x1c2f6e); chambre.userData.lune.visible = true; }
function chambreJour() { scene.background.set(0xbfe6ff); hemi.color.set(0xfff4e6); hemi.groundColor.set(0x8a7a62); hemi.intensity = .9; sun.color.set(0xfff0d8); sun.intensity = 2.4;
  sun.position.set(296, 22, 14); sun.target.position.set(300, 0, -1); fill.intensity = .35; chambre.userData.lampe.intensity = 0; chambre.userData.vitre.material.color.set(0xbfe8ff); chambre.userData.lune.visible = false; }

// ---------- accessoires ----------
const nuv = makeNuvely(.36); scene.add(nuv);
function prep() { R.toneMappingExposure = .95; cache(); sansAccessoires(); nuv.visible = false; eclairageJour(); heure(3, 0);
  Object.values(P).forEach(c => { parle(c, 0); c.g.rotation.set(0, 0, 0); c.g.position.y = 0; }); chambre.userData.porte.rotation.y = 0; chambre.userData.couette.visible = true; }
function bernardDort(t) { const b = P.bernard; b.g.visible = true; b.g.position.set(300, .87, -1.22); b.g.rotation.set(-Math.PI / 2 + .2, 0, 0); pose(b, 'neutre', t); expr(b, 'joie', t); bouche(b, 'sourire');
  b.torse.position.y = .34 + Math.sin(t * 1.6) * .012; nuv.visible = true; nuv.position.set(300, .6, -2.35); nuv.rotation.set(0, 0, 0); }
function zzz(t, k = 1) { S2D.push(() => { const [x, y] = ecran(P.bernard.hd, .25); for (let i = 0; i < 3; i++) { const f = ((t * .6 + i / 3) % 1); o.save(); o.globalAlpha = Math.sin(f * Math.PI) * k; o.fillStyle = '#ffffff'; o.strokeStyle = '#2b3a8a'; o.lineWidth = 8;
  o.font = `600 ${50 + f * 50}px PO`; const xx = x + 40 + f * 140, yy = y - 30 - f * 230; o.strokeText('Z', xx, yy); o.fillText('Z', xx, yy); o.restore(); } }); }
function horloge(txt, k) { if (k <= 0) return; S2D.push(() => { o.save(); o.globalAlpha = cl(k); o.translate(W / 2, 250); const s = back(cl(k)); o.scale(s, s);
  o.fillStyle = 'rgba(15,20,50,.85)'; o.beginPath(); o.roundRect(-210, -95, 420, 170, 34); o.fill(); o.strokeStyle = '#ff4d4d'; o.lineWidth = 5; o.stroke();
  o.fillStyle = '#ff4d4d'; o.shadowColor = '#ff2a2a'; o.shadowBlur = 25; o.font = '600 130px PO'; o.textAlign = 'center'; o.fillText(txt, 0, 40); o.restore(); }); }
function equipe(x, z, t, ry, marche = true) { // maire devant, Josiane et Raymond derrière
  const mm = P.maire, jo = P.josiane, ra = P.raymond, dx = Math.sin(ry), dz = Math.cos(ry);
  place(mm, x, z, ry); place(jo, x - dx * .9 - dz * .7, z - dz * .9 + dx * .7, ry); place(ra, x - dx * .9 + dz * .7, z - dz * .9 - dx * .7, ry);
  [mm, jo, ra].forEach((c, i) => { pose(c, marche ? 'marche' : 'neutre', t * .55, i * 1.3); });
  porte(mm, 'bonnet'); porte(jo, 'bigoudis'); porte(ra, 'torche'); ra.bras[1].rotation.set(-1.25, 0, .1); }

// ---------- les scènes ----------
const SC = {
  nuit_ville(s, lt, t, d) { eclairageNuit(g => g === MAISON_BERNARD ? 0 : 2.6 + .6 * rnd(g.position.x * 3 + g.position.z));
    const k = eio(p(lt, 0, d)); camSet(...L3([7, 16, 54], [3.5, 8.5, 33], k), ...L3([-4, 2, 20], [-6.5, 3.4, 25], k), 50); heure(3, 0);
    horloge('03:00', p(lt, .05, .3) * (1 - p(lt, d - .5, d - .1)));
    if (lt > d * .62) S2D.push(() => { const [x, y] = ecran(MAISON_BERNARD, 5); const a = back(p(lt, d * .62, d * .62 + .25)); o.save(); o.translate(x, y); o.scale(a, a); o.fillStyle = '#ffd34d'; o.strokeStyle = '#2b1d14'; o.lineWidth = 10; o.font = '600 150px PO'; o.textAlign = 'center'; o.strokeText('?', 0, 0); o.fillText('?', 0, 0); o.restore(); }); },
  josiane(s, lt, t, d) { eclairageNuit(g => g === MAISON_BERNARD ? 0 : 2.8); const j = P.josiane; place(j, 4.7, 25.4, -Math.PI / 2 + .35); porte(j, 'bigoudis');
    pose(j, lt < .3 ? 'mains_bouche' : 'pointe', t); expr(j, lt < .3 ? 'choc' : 'serieux', t); voix(s, t);
    const k = eio(p(lt, 0, d)); camSet(2.6 - .25 * k, 1.25, 24.0 + .15 * k, 4.7, 1.15, 25.4);
    S2D.push(() => cartouche('Josiane', 'voisine · réveillée', p(lt, .15, .5))); },
  operation(s, lt, t, d) { eclairageNuit(g => g === MAISON_BERNARD ? 0 : 2.8); const x = 3.4 - 2.0 * p(lt, 0, d); equipe(x, 24, t, -Math.PI / 2);
    expr(P.maire, 'serieux', t); expr(P.josiane, 'serieux', t); expr(P.raymond, 'serieux', t); voix(s, t);
    camSet(x - 3.3, .95, 24.9, x, 1.05, 24.1);
    S2D.push(() => cartouche('Aimé Pochon', 'maire · en pyjama', p(lt, .1, .45))); },
  entree(s, lt, t, d) { chambreNuit(0); bernardDort(t); const op = eo(p(lt, 0, .8)); chambre.userData.porte.rotation.y = -1.35 * op;
    const k = p(lt, .3, d); equipe(297.2 + 1.2 * k, 1.75 - .6 * k, t * .6, 2.3, true); [P.maire, P.josiane, P.raymond].forEach(c => { expr(c, 'serieux', t); c.torse.rotation.x = .18; });
    P.raymond.acc.torche.rotation.z = Math.sin(t * 2.2) * .35; zzz(t, .8);
    const c = eio(p(lt, 0, d)); camSet(301.7, 1.7 - .2 * c, -.7 + .2 * c, 298.2, 1.15, 1.2); },
  chambre(s, lt, t, d) { chambreNuit(0); bernardDort(t); const ra = P.raymond; place(ra, 298.95, -1.75, Math.PI / 2 - .25); porte(ra, 'torche'); pose(ra, 'neutre', t); ra.bras[1].rotation.set(-1.0, 0, -.25); ra.torse.rotation.x = .25;
    expr(ra, 'choc', t); voix(s, t); place(P.maire, 298.3, -.6, Math.PI / 2 + .4); porte(P.maire, 'bonnet'); expr(P.maire, 'choc', t);
    const k = eio(p(lt, 0, d)); camSet(301.7 - .2 * k, 2.9, .4, 299.7, 1.05, -2.1); zzz(t); },
  produit(s, lt, t, d) { chambreNuit(1.6); bernardDort(t); const f = lt / d;
    if (f < .3) { const k = f / .3; camSet(301.05 - .1 * k, 1.15, -2.85, 300.3, .74, -2.3); }
    else if (f < .6) { const k = (f - .3) / .3; camSet(301.25, .74, -2.7 + .5 * k, 300.3, .7, -2.35); }
    else { const k = (f - .6) / .4; hemi.color.set(0xfff6ea); hemi.intensity = 1.0; chambre.userData.lampe.intensity = 2.6; P.bernard.g.visible = false; nuv.position.y = 1.3 + .06 * Math.sin(lt * 4); nuv.rotation.y = -.5 + k * 1.2; camSet(300 + .35, 3.4, -.5, 300, 1.2, -2.35);
      S2D.push(() => { const [x, y] = ecran(nuv); const g = o.createRadialGradient(x, y, 20, x, y, 520); g.addColorStop(0, 'rgba(255,230,160,.35)'); g.addColorStop(1, 'rgba(255,230,160,0)'); o.fillStyle = g; o.fillRect(0, 0, W, H); }); }
    S2D.push(() => { const a = back(p(lt, .1, .35)); if (a <= 0) return; o.save(); o.translate(W / 2, 330); o.scale(a, a); o.fillStyle = '#ffffff'; o.beginPath(); o.roundRect(-250, -70, 500, 120, 60); o.fill();
      o.fillStyle = '#2f6fd6'; o.font = '600 78px PF'; o.textAlign = 'center'; o.fillText('Nuvely', 0, 22); o.restore(); }); },
  requisition(s, lt, t, d) { chambreNuit(1.6); bernardDort(t); const mm = P.maire; place(mm, 298.3, -.9, -.27); porte(mm, 'bonnet'); pose(mm, 'main_levee', t); expr(mm, 'serieux', t); voix(s, t);
    place(P.josiane, 297.6, -1.9, .3); porte(P.josiane, 'bigoudis'); pose(P.josiane, 'fier', t, 1); expr(P.josiane, 'serieux', t);
    place(P.raymond, 299.0, -2.1, -.4); porte(P.raymond, 'torche'); pose(P.raymond, 'fier', t, 2); expr(P.raymond, 'serieux', t);
    const k = eio(p(lt, 0, d)); camSet(297.6 + .1 * k, 1.55, 2.5 - .4 * k, 298.3, 1.15, -.9); },
  nuit_apres(s, lt, t, d) { eclairageNuit(() => 0); VITRES_MAIRIE.forEach(m => m.material = vitreMairieNuit); GLOBES.forEach(m => m.emissiveIntensity = .6); LUMRUE.forEach(l => l.intensity = 0); heure(3, 0);
    const k = eio(p(lt, 0, d)); camSet(...L3([3, 17, 34], [0, 6.5, 3], k), ...L3([0, 3, 0], [0, 4.6, -9], k));
    horloge('03:00', p(lt, .05, .3) * (1 - p(lt, d - .4, d - .05))); },
  bureau(s, lt, t, d) { interieur(); VITRES_SALLE.forEach(m => m.material = vitreSalleNuit); scene.background.set(0x10183a); sun.intensity = .35; sun.color.set(0x9fb6ff); hemi.intensity = .3; salleLum.intensity = 1.2;
    asseoir('maire', t); const mm = P.maire; porte(mm, 'bonnet'); pose(mm, 'reflechit', t); mm.legs.forEach(l => l.rotation.x = -1.5); expr(mm, 'serieux', t); voix(s, t);
    const k = eio(p(lt, 0, d)); camSet(200.5 + .2 * k, 1.5, .75 - .1 * k, 202.75, 1.15, 0);
    S2D.push(() => cartouche('Le maire', 'toujours réveillé', p(lt, .1, .4))); },
  prix(s, lt, t, d) { chambreJour(); chambre.userData.couette.visible = false; nuv.visible = true; nuv.position.set(300, .6, -2.35); nuv.rotation.y = .3 + lt * .45; P.bernard.g.visible = false;
    const a = -.5 + lt * .22; camSet(300 + Math.sin(a) * 2.2, 2.5, -2.35 + Math.cos(a) * 2.2, 300, .3, -2.35); s.capY = -200;
    S2D.push(() => priceCard(lt)); },
};
