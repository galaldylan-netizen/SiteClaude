// PETITBOURG — les habitants (chibi façon anime 3D). Fiches : voir BIBLE.md.
// Chaque personnage : grosse tête, grands yeux dessinés, bouche animée sur la voix (synchro labiale par volume).
const EXPR = ['neutre', 'joie', 'choc', 'serieux', 'clin'];
function visage(o, kind) {
  return canvasTex(1024, 512, (g, w, h) => {
    g.fillStyle = o.peau; g.fillRect(0, 0, w, h);
    const cx = 256, ey = 276, dx = 56, iris = o.yeux || '#5b7fa6', brow = o.sourcils || '#3b2a1e';
    // joues
    g.fillStyle = 'rgba(240,120,120,' + (kind === 'joie' ? .45 : .25) + ')'; [-1, 1].forEach(s => { g.beginPath(); g.ellipse(cx + s * 80, ey + 52, 24, 13, 0, 0, 7); g.fill(); });
    const oeil = (x, s) => {
      if (kind === 'joie' || kind === 'clin') { g.strokeStyle = '#2a1d17'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); if (kind === 'joie') g.arc(x, ey + 10, 22, 1.15 * Math.PI, 1.85 * Math.PI); else { g.moveTo(x - 22, ey + 4); g.quadraticCurveTo(x, ey + 14, x + 22, ey + 4); } g.stroke(); return; }
      const ry = kind === 'serieux' ? 24 : 32, rx = 25;
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, ey, rx, ry, 0, 0, 7); g.fill();
      if (kind === 'choc') { g.fillStyle = '#2a1d17'; g.beginPath(); g.arc(x, ey + 2, 7, 0, 7); g.fill(); }
      else {
        const gr = g.createLinearGradient(0, ey - 26, 0, ey + 26); gr.addColorStop(0, '#1d1a22'); gr.addColorStop(.45, iris); gr.addColorStop(1, '#e8f1ff');
        g.save(); g.beginPath(); g.ellipse(x, ey, rx, ry, 0, 0, 7); g.clip();
        g.fillStyle = gr; g.beginPath(); g.ellipse(x + s * 1, ey + 3, 19, 26, 0, 0, 7); g.fill();
        g.fillStyle = '#15121a'; g.beginPath(); g.ellipse(x + s * 1, ey + 4, 8, 12, 0, 0, 7); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 7, ey - 10, 7.5, 0, 7); g.fill(); g.beginPath(); g.arc(x + 8, ey + 13, 3.5, 0, 7); g.fill();
        if (kind === 'serieux') { g.fillStyle = o.peau; g.fillRect(x - 30, ey - 40, 60, 22); }
        g.restore();
      }
      // cils supérieurs épais + petite aile
      g.strokeStyle = '#2a1d17'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.ellipse(x, ey + (kind === 'serieux' ? 4 : 0), rx + 1, ry, 0, 1.08 * Math.PI, 1.92 * Math.PI); g.stroke();
      g.beginPath(); g.moveTo(x + s * (rx - 2), ey - ry * .55); g.lineTo(x + s * (rx + 9), ey - ry * .8); g.stroke();
    };
    oeil(cx - dx, -1); oeil(cx + dx, 1);
    // sourcils
    g.strokeStyle = brow; g.lineWidth = o.sourcilsEpais || 8; g.lineCap = 'round';
    [-1, 1].forEach(s => { const x = cx + s * dx; g.beginPath();
      if (kind === 'serieux') { g.moveTo(x - s * 28, ey - 44); g.lineTo(x + s * 22, ey - 54); }
      else if (kind === 'choc') { g.arc(x, ey - 30, 30, 1.2 * Math.PI, 1.8 * Math.PI); }
      else { g.arc(x, ey - 18, 30, 1.25 * Math.PI, 1.75 * Math.PI); } g.stroke(); });
    // nez discret
    g.fillStyle = 'rgba(160,90,70,.35)'; g.beginPath(); g.ellipse(cx, ey + 40, 5, 3, 0, 0, 7); g.fill();
  });
}
const PERSOS = {};
function cheveux(hd, o) {
  const hc = M(o.cheveux || 0x3b2a1e, { roughness: .55 }), R0 = .34;
  const calotte = (th = .5) => { const m = new T.Mesh(new T.SphereGeometry(R0 * 1.06, 28, 18, 0, Math.PI * 2, 0, Math.PI * th), hc); m.position.set(0, .02, -.02); m.rotation.x = -.45; m.castShadow = true; hd.add(m); return m; };
  const meche = (x, y, z, rx, rz, s = 1) => { const m = new T.Mesh(new T.ConeGeometry(.08 * s, .26 * s, 8), hc); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); m.castShadow = true; hd.add(m); return m; };
  const st = o.coiffure;
  if (st === 'chauve') { [-1, 1].forEach(s => { const m = sph(.13, hc, s * .3, -.02, -.08, hd, 12); m.scale.set(.7, 1, 1.2); }); sph(.14, hc, 0, .02, -.3, hd, 12).scale.set(1.6, .9, .7); }
  else {
    calotte(st === 'herisse' ? .5 : .56);
    if (st === 'court') { for (let i = 0; i < 5; i++) meche(-.2 + i * .1, .22, .26, 2.3, (i - 2) * -.12 + .25); }
    if (st === 'carre') { [-1, 1].forEach(s => { const m = sph(.17, hc, s * .27, -.08, -.02, hd, 14); m.scale.set(.55, 1.45, 1.05); }); for (let i = 0; i < 6; i++) meche(-.24 + i * .095, .2, .27, 2.45, 0, .9); }
    if (st === 'herisse') { for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; meche(Math.cos(a) * .2, .36, Math.sin(a) * .2 - .02, Math.sin(a) * .5, -Math.cos(a) * .5, 1.1); } for (let i = 0; i < 4; i++) meche(-.15 + i * .1, .24, .27, 2.4, 0, .8); }
    if (st === 'chignon') { sph(.15, hc, 0, .3, -.18, hd, 14); for (let i = 0; i < 6; i++) meche(-.24 + i * .095, .2, .27, 2.5, (i - 2.5) * .1, .9); }
    if (st === 'tresse') { for (let i = 0; i < 5; i++) sph(.08 - i * .006, hc, .02, -.05 - i * .12, -.32 - i * .02, hd, 10); for (let i = 0; i < 6; i++) meche(-.24 + i * .095, .2, .27, 2.5, (i - 2.5) * .1, .9); }
  }
}
function perso(id, o) {
  const g = new T.Group(); scene.add(g); const sk = M(o.peau, { roughness: .6 }), hab = M(o.habit, { roughness: .8 }), pant = M(o.bas || 0x3d4250, { roughness: .8 });
  const legs = [-1, 1].map(s => { const l = new T.Group(); l.position.set(s * .1, .34, 0); g.add(l); cyl(.075, .07, .3, pant, 0, -.15, 0, l, 10); const sh = sph(.09, M(o.chaussures || 0x3a2a20, { roughness: .5 }), 0, -.31, .04, l, 10); sh.scale.set(1, .6, 1.4); return l; });
  const torse = new T.Group(); torse.position.y = .34; g.add(torse);
  const corps = cyl(.2 * (o.ventre || 1), .25 * (o.ventre || 1), .48, hab, 0, .22, 0, torse, 18); corps.scale.z = .85;
  sph(.2 * (o.ventre || 1), hab, 0, .44, 0, torse, 14).scale.set(1, .35, .85);
  if (o.tablier) { const t = box(.36, .4, .02, M(0xfbf7ef), 0, .2, .23 * (o.ventre || 1), torse); }
  if (o.echarpe) { const e = box(.08, .6, .4, M(o.echarpe), 0, .22, 0, torse); e.rotation.z = .65; e.scale.set(1, 1, 1.05 * (o.ventre || 1)); const e2 = box(.05, .6, .41, M(0xf4ecdc), 0, .22, 0, torse); e2.rotation.z = .65; e2.position.x = .03; e2.scale.z = 1.06 * (o.ventre || 1); }
  if (o.cravate) box(.07, .24, .03, M(o.cravate), 0, .3, .22, torse);
  if (o.noeud) { box(.14, .07, .03, M(o.noeud), 0, .42, .2, torse); }
  if (o.collier) for (let i = 0; i < 9; i++) sph(.018, M(0xffffff, { roughness: .2 }), -.12 + i * .03, .4 - Math.sin(i / 8 * Math.PI) * .06, .19, torse, 6);
  if (o.sacoche) { const sc = box(.2, .2, .08, M(0x6b4a33), .2, .08, .12, torse); sc.rotation.y = -.4; box(.03, .5, .02, M(0x6b4a33), 0, .3, .2, torse).rotation.z = -.7; }
  const bras = [-1, 1].map(s => { const a = new T.Group(); a.position.set(s * .25 * (o.ventre || 1), .4, 0); torse.add(a); cyl(.06, .055, .34, hab, 0, -.17, 0, a, 10); sph(.07, sk, 0, -.36, 0, a, 10); return a; });
  const tete = new T.Group(); tete.position.y = .48; torse.add(tete);
  const hd = new T.Group(); hd.position.y = .33; tete.add(hd);
  const tex = Object.fromEntries(EXPR.map(k => [k, visage(o, k)]));
  const fm = new T.MeshStandardMaterial({ map: tex.neutre, roughness: .55 });
  const crane = new T.Mesh(new T.SphereGeometry(.34, 40, 28), fm); crane.scale.set(1, .96, .94); crane.castShadow = true; hd.add(crane);
  const bouche = new T.Mesh(new T.SphereGeometry(.05, 16, 10), M(0x7a2e2e, { roughness: .4 })); bouche.position.set(0, -.19, .27); bouche.scale.set(1, .15, .35); hd.add(bouche);
  [-1, 1].forEach(s => sph(.05, sk, s * .33, -.02, 0, hd, 8).scale.set(.5, 1, .8)); // oreilles
  cheveux(hd, o);
  if (o.moustache) { [-1, 1].forEach(s => { const m = sph(.07, M(o.cheveux), s * .06, -.07, .31, hd, 10); m.scale.set(1.3, .55, .6); m.rotation.z = s * -.35; }); }
  if (o.lunettes) { [-1, 1].forEach(s => { const r = new T.Mesh(new T.TorusGeometry(.065, .01, 8, 24), M(0x2a2a2a, { metalness: .4 })); r.position.set(s * .1, .02, .325); hd.add(r); }); box(.06, .012, .012, M(0x2a2a2a), 0, .03, .335, hd); }
  if (o.chapeau === 'toque') { cyl(.25, .22, .22, M(0xfbf7ef), 0, .38, -.02, hd, 20); sph(.28, M(0xfbf7ef), 0, .55, -.02, hd, 16).scale.set(1, .6, 1); }
  if (o.chapeau === 'poste') { cyl(.3, .32, .16, M(0x2f4a66), 0, .33, 0, hd, 20); box(.6, .05, .25, M(0x2f4a66), 0, .26, .2, hd).scale.x = .8; box(.62, .05, .01, M(0xeec14e), 0, .3, .02, hd).scale.x = 1; cyl(.305, .305, .04, M(0xeec14e), 0, .31, 0, hd, 20); }
  const c = { id, g, legs, bras, torse, tete, hd, fm, tex, bouche, o, expr: 'neutre', regard: 0 };
  PERSOS[id] = c; return c;
}
// expression + clignement des yeux + synchro labiale
function expr(c, k, t = 0) { const blink = k !== 'joie' && k !== 'clin' && k !== 'choc' && ((t + c.o.ph) % 3.7) < .12; c.fm.map = c.tex[blink ? 'clin' : k]; c.expr = k; }
function parle(c, amp) { const a = cl(amp); c.bouche.scale.set(1 + a * .25, .15 + a * 1.05, .35 + a * .2); }
function bouche(c, forme) { if (forme === 'o') c.bouche.scale.set(.9, .9, .5); else if (forme === 'sourire') c.bouche.scale.set(1.8, .35, .3); else c.bouche.scale.set(1, .15, .35); }
// poses
function pose(c, kind, t, ph = 0) {
  const { legs, bras, torse, tete } = c, s = Math.sin(t * 7 + ph);
  legs.forEach(l => l.rotation.set(0, 0, 0)); bras.forEach(a => a.rotation.set(0, 0, 0)); tete.rotation.set(0, 0, 0); torse.rotation.set(0, 0, 0); torse.position.y = .34 + Math.sin(t * 2 + ph) * .006;
  bras[0].rotation.z = -.12; bras[1].rotation.z = .12;
  if (kind === 'marche' || kind === 'court') { const k = kind === 'court' ? 1.6 : 1; const s2 = Math.sin(t * 7 * k + ph); legs[0].rotation.x = s2 * .6; legs[1].rotation.x = -s2 * .6; bras[0].rotation.x = -s2 * .6; bras[1].rotation.x = s2 * .6; torse.position.y = .34 + Math.abs(Math.cos(t * 7 * k + ph)) * .04 * k; torse.rotation.x = kind === 'court' ? .15 : 0; }
  if (kind === 'pointe') { bras[1].rotation.set(-1.45, 0, .15); }
  if (kind === 'main_levee') { bras[1].rotation.set(0, 0, 2.9 + .05 * s); }
  if (kind === 'bras_haut') { bras[0].rotation.z = -2.5 - .1 * s; bras[1].rotation.z = 2.5 + .1 * s; }
  if (kind === 'mains_bouche') { bras[0].rotation.set(-2.3, 0, .55); bras[1].rotation.set(-2.3, 0, -.55); }
  if (kind === 'reflechit') { bras[1].rotation.set(-2.2, 0, -.7); tete.rotation.z = -.08; }
  if (kind === 'explique') { bras[0].rotation.set(-.6 - .2 * s, 0, -.5); bras[1].rotation.set(-.7 + .2 * s, 0, .5); }
  if (kind === 'tient') { bras[0].rotation.set(-.9, 0, .2); bras[1].rotation.set(-.9, 0, -.2); }
  if (kind === 'assis') { legs.forEach(l => l.rotation.x = -1.5); torse.position.y = .34; }
  if (kind === 'fier') { bras[0].rotation.set(0, 0, -.5); bras[1].rotation.set(0, 0, .5); torse.rotation.x = -.06; tete.rotation.x = -.1; }
}

// ---------- le casting de Petitbourg ----------
const P = {
  maire: perso('maire', { peau: '#f3cfb1', cheveux: 0xb8b4ad, coiffure: 'chauve', moustache: true, habit: 0x34405a, bas: 0x2a3142, echarpe: 0xc8714f, ventre: 1.22, yeux: '#6b5640', sourcils: '#8f8a84', sourcilsEpais: 11, ph: .3 }),
  bernard: perso('bernard', { peau: '#efc6a5', cheveux: 0x5a3a24, coiffure: 'court', lunettes: true, habit: 0xd8c3a0, cravate: 0x7f9c7c, bas: 0x5a5148, yeux: '#4f7a5a', ph: 1.1 }),
  mireille: perso('mireille', { peau: '#f6d5bd', cheveux: 0x7a4a2a, coiffure: 'chignon', chapeau: 'toque', habit: 0xe9b8a8, tablier: true, bas: 0xe9b8a8, yeux: '#a0643a', ph: 2.2 }),
  josiane: perso('josiane', { peau: '#f1cdb4', cheveux: 0xa5482c, coiffure: 'carre', habit: 0x7f9c7c, collier: true, bas: 0x4f5a4e, yeux: '#3f7b8a', ph: .7 }),
  raymond: perso('raymond', { peau: '#dfb08c', cheveux: 0xeeeeee, coiffure: 'herisse', habit: 0x7a5236, noeud: 0xc8714f, bas: 0x4a3a2e, yeux: '#5b4a3a', sourcils: '#2a2a2a', sourcilsEpais: 13, ph: 1.6 }),
  odette: perso('odette', { peau: '#f4d2b6', cheveux: 0xe0b866, coiffure: 'tresse', chapeau: 'poste', habit: 0x2f4a66, bas: 0x2f4a66, sacoche: true, yeux: '#4a78b0', ph: 2.9 }),
  elu1: perso('elu1', { peau: '#c98e66', cheveux: 0x1d1d1d, coiffure: 'court', habit: 0x9fc0d6, bas: 0x3d4250, yeux: '#4a3a2a', ph: .9 }),
  elu2: perso('elu2', { peau: '#f3d0b8', cheveux: 0x3b2a1e, coiffure: 'carre', habit: 0xe6d6bd, collier: true, bas: 0x6b5a4a, yeux: '#6a8a4a', ph: 2.5 }),
};
function cache() { Object.values(PERSOS).forEach(c => c.g.visible = false); }

// ---------- accessoires de nuit (créés une fois, réutilisables d'un épisode à l'autre) ----------
const TX_RAYURES = (a, b) => canvasTex(128, 128, (g) => { g.fillStyle = a; g.fillRect(0, 0, 128, 128); g.fillStyle = b; for (let i = 0; i < 128; i += 32) g.fillRect(0, i, 128, 16); });
function accessoire(c, nom) {
  c.acc = c.acc || {}; if (c.acc[nom]) return c.acc[nom];
  const g = new T.Group(); c.acc[nom] = g;
  if (nom === 'bonnet') { // bonnet de nuit rayé, pointe retombante + pompon
    c.hd.add(g); g.position.set(0, .17, -.02); g.rotation.z = .2;
    const m = new T.MeshStandardMaterial({ map: TX_RAYURES('#2f6fd6', '#ffffff'), roughness: .8 });
    const cone = new T.Mesh(new T.ConeGeometry(.31, .62, 24, 1, true), m); cone.position.y = .3; cone.rotation.z = -.35; cone.castShadow = true; g.add(cone);
    const bord = new T.Mesh(new T.TorusGeometry(.29, .035, 10, 28), M(0xffffff)); bord.rotation.x = Math.PI / 2; bord.position.y = .0; g.add(bord);
    sph(.075, M(0xffffff), .2, .5, 0, g, 12);
  }
  if (nom === 'bigoudis') { c.hd.add(g); const cols = [0xff6fa5, 0x6fc8ff, 0xffd34d]; for (let i = 0; i < 7; i++) { const a = -1.2 + i * .4; const b = cyl(.055, .055, .16, M(cols[i % 3], { roughness: .4 }), Math.sin(a) * .3, .22 + Math.cos(a) * .1, -.05 + Math.cos(a) * .12, g, 12); b.rotation.z = Math.PI / 2; b.rotation.y = a; } }
  if (nom === 'torche') { // lampe torche dans la main droite, faisceau visible
    c.bras[1].add(g); g.position.set(0, -.4, .02);
    const corps = cyl(.045, .04, .22, M(0xffc21a, { roughness: .4 }), 0, -.05, 0, g, 12);
    sph(.05, M(0xfff6d0, { emissive: 0xfff0b0, emissiveIntensity: 2 }), 0, -.17, 0, g, 10);
    const sp = new T.SpotLight(0xfff0c8, 6, 12, .38, .5, 1.2); sp.position.set(0, -.17, 0); g.add(sp); const tg = new T.Object3D(); tg.position.set(0, -3, 0); g.add(tg); sp.target = tg; g.userData.spot = sp;
    const fx = new T.Mesh(new T.ConeGeometry(.55, 2.6, 24, 1, true), new T.MeshBasicMaterial({ color: 0xfff2c4, transparent: true, opacity: .12, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }));
    fx.position.y = -.17 - 1.3; g.add(fx);
  }
  return g;
}
function sansAccessoires() { Object.values(PERSOS).forEach(c => c.acc && Object.values(c.acc).forEach(a => a.visible = false)); }
function porte(c, nom) { const a = accessoire(c, nom); a.visible = true; return a; }
