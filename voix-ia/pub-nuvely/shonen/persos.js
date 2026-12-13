// Personnages anime shōnen ORIGINAUX (pas de personnage existant). Corps articulé, visage dessiné (canvas), synchro labiale.
// Tête : profil tourné (LatheGeometry), menton anime. Repères texture : face au centre (x = 512), yeux y ≈ 251, bouche y ≈ 406.
const HEAD_PROFIL = [[0, -.27], [.06, -.262], [.12, -.22], [.165, -.15], [.19, -.06], [.2, .02], [.198, .1], [.18, .17], [.14, .23], [.08, .265], [0, .28]];
const YMIN = -.27, YMAX = .28, vy = y => (1 - (y - YMIN) / (YMAX - YMIN)) * 512;
function teteGeo() { const g = new T.LatheGeometry(HEAD_PROFIL.map(([x, y]) => new T.Vector2(x, y)), 48, Math.PI, Math.PI * 2);
  const pos = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < pos.count; i++) uv.setY(i, (pos.getY(i) - YMIN) / (YMAX - YMIN)); g.computeVertexNormals();
  const nr = g.attributes.normal; for (let i = 0; i < nr.count; i++) if (Math.hypot(pos.getX(i), pos.getZ(i)) < 1e-4) nr.setXYZ(i, 0, Math.sign(pos.getY(i)), 0); return g; } // pôles : normales propres (sinon le contour explose)
const TETE_GEO = teteGeo();

function dessinVisage(o, ex, bo) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d');
  g.fillStyle = o.peau; g.fillRect(0, 0, 1024, 512);
  // ombrage doux sous le menton / joues
  const gr = g.createLinearGradient(0, 380, 0, 512); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(160,80,60,.25)'); g.fillStyle = gr; g.fillRect(0, 380, 1024, 132);
  const ey = vy(.0), cx = 512, dx = 62, ink = '#1a1022';
  g.lineCap = 'round'; g.lineJoin = 'round';
  const sourcil = (s, a, b) => { g.strokeStyle = o.sourcils || ink; g.lineWidth = o.brut ? 15 : 10; g.beginPath(); g.moveTo(cx + s * 26, ey - 52 + a); g.quadraticCurveTo(cx + s * 60, ey - 64 + (a + b) / 2 - 6, cx + s * 96, ey - 56 + b); g.stroke(); };
  const oeil = (s, ouv = 1, pup = 1, haut = 0) => {
    const x = cx + s * dx; g.save();
    // blanc de l'œil (forme en amande, coin externe relevé)
    g.beginPath(); g.moveTo(x - s * 38, ey + 8); g.quadraticCurveTo(x - s * 4, ey - 44 * ouv - 6, x + s * 40, ey - 20 * ouv); g.quadraticCurveTo(x + s * 30, ey + 34 * ouv, x - s * 38, ey + 8); g.closePath();
    g.fillStyle = '#ffffff'; g.fill(); g.clip();
    // iris
    const ir = 25 * pup; const gi = g.createLinearGradient(0, ey - 24, 0, ey + 20); gi.addColorStop(0, '#14101e'); gi.addColorStop(.45, o.yeux); gi.addColorStop(1, o.yeux2 || o.yeux);
    g.fillStyle = gi; g.beginPath(); g.ellipse(x + s * 2, ey - 2, ir, ir * 1.18, 0, 0, 7); g.fill();
    g.fillStyle = '#0b0812'; g.beginPath(); g.ellipse(x + s * 2, ey - 2, ir * .42, ir * .55, 0, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x + s * 2 - 7, ey - 12, 6 * pup + 1, 0, 7); g.fill(); g.beginPath(); g.arc(x + s * 2 + 6, ey + 6, 2.5, 0, 7); g.fill();
    if (haut > 0) { g.fillStyle = o.peau; g.fillRect(x - 60, ey - 70, 120, 34 + haut * 44); }
    g.restore();
    // trait de paupière épais (shōnen)
    g.strokeStyle = ink; g.lineWidth = 11; g.beginPath(); g.moveTo(x - s * 40, ey + 8); g.quadraticCurveTo(x - s * 4, ey - 44 * ouv - 6 + haut * 40, x + s * 44, ey - 22 * ouv + haut * 12); g.stroke();
    g.lineWidth = 4; g.beginPath(); g.moveTo(x - s * 18, ey + 24 * ouv); g.quadraticCurveTo(x + s * 14, ey + 30 * ouv, x + s * 34, ey + 10); g.stroke(); };
  const ferme = (s, sourire = true) => { const x = cx + s * dx; g.strokeStyle = ink; g.lineWidth = 8; g.beginPath(); if (sourire) { g.moveTo(x - 30, ey); g.quadraticCurveTo(x, ey + 16, x + 30, ey); } else { g.moveTo(x - 30, ey + 2); g.quadraticCurveTo(x, ey - 12, x + 30, ey + 2); } g.stroke(); };
  const spirale = s => { const x = cx + s * dx; g.strokeStyle = ink; g.lineWidth = 5; g.beginPath(); for (let a = 0; a < 18; a += .2) g.lineTo(x + Math.cos(a) * a * 1.6, ey + Math.sin(a) * a * 1.6); g.stroke(); };
  // yeux + sourcils selon l'expression
  if (ex === 'neutre') { [-1, 1].forEach(s => { oeil(s); sourcil(s, 4, -6); }); }
  if (ex === 'colere') { [-1, 1].forEach(s => { oeil(s, .85, .8, .35); sourcil(s, 18, -20); }); }
  if (ex === 'confiant') { [-1, 1].forEach(s => { oeil(s, .9, 1, .25); sourcil(s, 8, -10); }); }
  if (ex === 'choc') { [-1, 1].forEach(s => { oeil(s, 1.25, .45); sourcil(s, -14, -10); }); }
  if (ex === 'fatigue') { [-1, 1].forEach(s => { oeil(s, .8, .9, .6); sourcil(s, -6, 10); g.strokeStyle = 'rgba(110,60,140,.6)'; g.lineWidth = 7; g.beginPath(); g.moveTo(cx + s * dx - 30, ey + 26); g.quadraticCurveTo(cx + s * dx, ey + 40, cx + s * dx + 30, ey + 24); g.stroke(); }); }
  if (ex === 'dort') { [-1, 1].forEach(s => { ferme(s, true); sourcil(s, -2, 4); }); }
  if (ex === 'joie') { [-1, 1].forEach(s => { ferme(s, false); sourcil(s, -6, -4); }); }
  if (ex === 'etoiles') { [-1, 1].forEach(s => { spirale(s); sourcil(s, -10, 6); }); }
  if (o.cicatrice) { g.strokeStyle = '#b04a4a'; g.lineWidth = 6; g.beginPath(); g.moveTo(cx + 36, ey - 80); g.lineTo(cx + 86, ey + 40); g.stroke(); for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(cx + 44 + k * 12, ey - 56 + k * 28); g.lineTo(cx + 64 + k * 12, ey - 62 + k * 28); g.stroke(); } }
  // nez
  g.strokeStyle = 'rgba(150,70,50,.65)'; g.lineWidth = 5; g.beginPath(); g.moveTo(cx + 4, vy(-.05)); g.lineTo(cx - 6, vy(-.085)); g.lineTo(cx + 4, vy(-.09)); g.stroke();
  // bouche
  const my = vy(-.155); g.lineWidth = 6; g.strokeStyle = ink;
  if (bo === 'ferme') { g.beginPath(); if (ex === 'confiant' || ex === 'joie' || ex === 'dort') { g.moveTo(cx - 28, my - 2); g.quadraticCurveTo(cx + 4, my + 10, cx + 34, my - 10); } else if (ex === 'colere') { g.fillStyle = '#fff'; g.fillRect(cx - 34, my - 10, 68, 22); g.strokeRect(cx - 34, my - 10, 68, 22); g.moveTo(cx - 34, my + 1); g.lineTo(cx + 34, my + 1); } else { g.moveTo(cx - 24, my); g.lineTo(cx + 24, my); } g.stroke(); }
  if (bo === 'petit') { g.fillStyle = '#5a1420'; g.beginPath(); g.ellipse(cx, my + 2, 18, 13, 0, 0, 7); g.fill(); g.stroke(); }
  if (bo === 'grand') { g.fillStyle = '#5a1420'; g.beginPath(); g.moveTo(cx - 40, my - 12); g.quadraticCurveTo(cx, my - 18, cx + 40, my - 12); g.quadraticCurveTo(cx + 30, my + 40, cx, my + 44); g.quadraticCurveTo(cx - 30, my + 40, cx - 40, my - 12); g.fill(); g.stroke();
    g.fillStyle = '#fff'; g.fillRect(cx - 30, my - 13, 60, 9); g.fillStyle = '#e0606e'; g.beginPath(); g.ellipse(cx, my + 32, 20, 9, 0, 0, 7); g.fill(); }
  if (ex === 'fatigue' || ex === 'choc') { g.fillStyle = '#7fd0ff'; g.strokeStyle = ink; g.lineWidth = 3; const sx = cx + 120, sy = ey - 40; g.beginPath(); g.moveTo(sx, sy - 22); g.quadraticCurveTo(sx + 14, sy, sx, sy + 8); g.quadraticCurveTo(sx - 14, sy, sx, sy - 22); g.fill(); g.stroke(); }
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t;
}

const PERSOS = {};
function capsule(r, l, mat, par, y, ow = .018) { const m = mk(new T.CapsuleGeometry(r, l, 6, 14), mat, 0, y, 0, par, ow); return m; }
function perso(id, o) {
  window.OWF = .65; const g = new T.Group(); scene.add(g); const S = o.taille || 1; g.userData.S = S;
  const peau = TM(o.peauHex), haut = TM(o.haut), bas = TM(o.bas), larg = o.carrure || 1;
  const hanches = new T.Group(); hanches.position.y = .98 * S; g.add(hanches);
  const bassin = sph(.2 * larg, bas, 0, 0, 0, hanches, 16, .02); bassin.scale.set(1.1, .75, .85);
  const jambes = [-1, 1].map(s => { const hip = new T.Group(); hip.position.set(s * .12 * larg, -.02, 0); hanches.add(hip);
    capsule(.1 * larg, .3, bas, hip, -.22); const genou = new T.Group(); genou.position.y = -.46; hip.add(genou);
    capsule(.085 * larg, .3, bas, genou, -.2); const pied = box(.15, .1, .3, TM(o.bottes || 0x1a1022), 0, -.46, .06, genou, .02); if (o.bottes2) box(.17, .12, .14, TM(o.bottes2), 0, -.36, 0, genou, .02);
    return { hip, genou }; });
  const torse = new T.Group(); torse.position.y = .04; hanches.add(torse);
  const poit = mk(new T.CylinderGeometry(.28 * larg, .2 * larg, .58, 22), haut, 0, .32, 0, torse, .022); poit.scale.z = .72;
  if (o.revers) [-1, 1].forEach(s => { const r = box(.06, .4, .03, TM(o.revers), s * .07 * larg, .45, .19 * larg, torse, .012); r.rotation.z = s * .45; });
  const ceint = mk(new T.TorusGeometry(.215 * larg, .045, 10, 28), TM(o.ceinture), 0, .07, 0, torse, .015); ceint.rotation.x = Math.PI / 2; ceint.scale.y = .74;
  [-1, 1].forEach(s => { const q = box(.05, .2, .03, TM(o.ceinture), s * .05, -.04, .17 * larg, torse, .012); q.rotation.z = s * .3; });
  if (o.pecs) [-1, 1].forEach(s => { const pc = sph(.13 * larg, haut, s * .1 * larg, .45, .1 * larg, torse, 14, .015); pc.scale.set(1, .7, .5); });
  const bras = [-1, 1].map(s => { const sh = new T.Group(); sh.position.set(s * .31 * larg, .55, 0); torse.add(sh); sph(.1 * larg, haut, 0, 0, 0, sh, 14, .018);
    capsule(.075 * larg, .2, o.manches === false ? peau : haut, sh, -.16); const cou = new T.Group(); cou.position.y = -.34; sh.add(cou);
    capsule(.068 * larg, .2, peau, cou, -.15); cyl(.08 * larg, .08 * larg, .09, TM(o.poignets || o.ceinture), 0, -.26, 0, cou, 12, .015);
    const main = sph(.088 * larg, peau, 0, -.36, .01, cou, 14, .018); main.scale.set(1, 1.05, 1.1); return { sh, cou, main }; });
  cyl(.07 * larg, .075 * larg, .16, peau, 0, .64, 0, torse, 12, .015);
  const tete = new T.Group(); tete.position.y = .7; torse.add(tete); const hd = new T.Group(); hd.position.y = .27; tete.add(hd);
  const fm = new T.MeshToonMaterial({ gradientMap: GRAD, color: 0xd6d6d6 }); const crane = mk(TETE_GEO, fm, 0, 0, 0, hd, .02); crane.scale.set(1, 1, .95);
  [-1, 1].forEach(s => { const e = sph(.05, peau, s * .195, -.01, -.02, hd, 10, .012); e.scale.set(.45, 1, .75); });
  if (o.cheveux) o.cheveux(hd, TM(o.cheveuxHex));
  if (o.bandeau) { const b = mk(new T.TorusGeometry(.205, .03, 8, 40), TM(o.bandeau), 0, .11, -.005, hd, .014); b.rotation.x = Math.PI / 2 - .12; b.scale.set(1, 1, 1);
    [-1, 1].forEach(s => { const q = box(.05, .32, .02, TM(o.bandeau), s * .05, -.02, -.22, hd, .01); q.rotation.set(.5, 0, s * .35); }); }
  const tex = {}; const face = (ex, bo) => tex[ex + bo] || (tex[ex + bo] = dessinVisage(o, ex, bo));
  g.scale.setScalar(S);
  const c = { id, g, hanches, jambes, torse, bras, tete, hd, fm, face, o, ex: 'neutre', bo: 'ferme', dy: 0 };
  window.OWF = 1; setFace(c, 'neutre', 'ferme'); PERSOS[id] = c; return c;
}
function setFace(c, ex, bo = c.bo) { c.ex = ex; c.bo = bo; c.fm.map = c.face(ex, bo); }
function parle(c, amp) { setFace(c, c.ex, amp < .12 ? 'ferme' : amp < .45 ? 'petit' : 'grand'); }

// cheveux en pointes (héros) et crâne rasé (rival)
function cheveuxPics(hd, mat) {
  const base = mk(new T.SphereGeometry(.218, 28, 18), mat, 0, .075, -.045, hd, .018); base.scale.set(1.04, 1, 1.06);
  const up = new T.Vector3(0, 1, 0), pics = [[0, .27, -.02, .46, .1], [.13, .24, -.05, .42, .09], [-.13, .24, -.05, .42, .09], [.21, .15, -.08, .36, .085], [-.21, .15, -.08, .36, .085], [.07, .21, -.17, .42, .095], [-.08, .21, -.17, .42, .095], [.15, .09, -.19, .34, .085], [-.15, .09, -.19, .34, .085], [0, .1, -.23, .38, .095], [.23, .0, -.1, .28, .075], [-.23, .0, -.1, .28, .075]];
  pics.forEach(([x, y, z, l, r]) => { const d = new T.Vector3(x, y + .22, z * 1.2).normalize(); const m = mk(new T.ConeGeometry(r, l, 12), mat, x, y + .02, z, hd, .016); m.quaternion.setFromUnitVectors(up, d); m.translateY(l * .4); });
  // mèches sur le front
  [[-.13, .15, .13, -.4], [-.04, .17, .16, -.12], [.06, .17, .16, .18], [.15, .14, .12, .45]].forEach(([x, y, z, a]) => { const m = mk(new T.ConeGeometry(.06, .22, 10), mat, x, y, z, hd, .012); m.rotation.set(Math.PI - .45, 0, a); });
}
function cheveuxRase(hd, mat) { }

// ---------- poses ----------
const POSE0 = c => { c.jambes.forEach(j => { j.hip.rotation.set(0, 0, 0); j.genou.rotation.set(0, 0, 0); }); c.bras.forEach((b, i) => { b.sh.rotation.set(0, 0, (i ? 1 : -1) * .12); b.cou.rotation.set(0, 0, 0); }); c.torse.rotation.set(0, 0, 0); c.tete.rotation.set(0, 0, 0); c.hanches.position.y = .98; c.hanches.rotation.set(0, 0, 0); };
function pose(c, k, t = 0, ph = 0) {
  POSE0(c); const [L, Rt] = c.jambes, [BL, BR] = c.bras, s = Math.sin(t * 2.4 + ph), b = Math.sin(t * 9 + ph);
  c.torse.position.y = .04 + s * .006;
  if (k === 'garde') { L.hip.rotation.set(-.55, 0, -.12); L.genou.rotation.x = .8; Rt.hip.rotation.set(.25, 0, .15); Rt.genou.rotation.x = .55; c.hanches.position.y = .9 + s * .01;
    c.torse.rotation.set(.12, -.35, 0); c.tete.rotation.y = .3; BL.sh.rotation.set(-1.2, 0, -.25); BL.cou.rotation.x = -1.7; BR.sh.rotation.set(-.6, 0, .35); BR.cou.rotation.x = -1.9; }
  if (k === 'coup') { L.hip.rotation.set(-.8, 0, -.1); L.genou.rotation.x = .7; Rt.hip.rotation.set(.55, 0, .1); Rt.genou.rotation.x = .1; c.hanches.position.y = .86;
    c.torse.rotation.set(.2, .5, 0); c.tete.rotation.y = -.45; BR.sh.rotation.set(-1.55, 0, .05); BR.cou.rotation.x = -.05; BL.sh.rotation.set(-.5, 0, -.4); BL.cou.rotation.x = -2.0; }
  if (k === 'genou') { L.hip.rotation.set(-1.45, 0, -.1); L.genou.rotation.x = 1.5; Rt.hip.rotation.set(.1, 0, .1); Rt.genou.rotation.x = 1.55; c.hanches.position.y = .5;
    c.torse.rotation.set(.45 + s * .03, 0, 0); c.tete.rotation.set(.2, 0, 0); BL.sh.rotation.set(-.9, 0, -.1); BL.cou.rotation.x = -.6; BR.sh.rotation.set(-.15, 0, .25); BR.cou.rotation.x = -.2; }
  if (k === 'baille') { c.torse.rotation.x = -.18; c.tete.rotation.x = -.35; BL.sh.rotation.set(0, 0, -2.75); BR.sh.rotation.set(0, 0, 2.75); BL.cou.rotation.x = -.4; BR.cou.rotation.x = -.4; L.hip.rotation.z = -.08; Rt.hip.rotation.z = .08; }
  if (k === 'debout') { BL.sh.rotation.z = -.15; BR.sh.rotation.z = .15; BL.cou.rotation.x = -.15; BR.cou.rotation.x = -.15; }
  if (k === 'bras_croises') { BL.sh.rotation.set(-.9, 0, -.45); BL.cou.rotation.set(-1.9, 0, 0); BR.sh.rotation.set(-1.0, 0, .45); BR.cou.rotation.set(-1.8, 0, 0); c.torse.rotation.x = -.06; c.tete.rotation.x = -.08; }
  if (k === 'hanches') { BL.sh.rotation.set(0, 0, -.75); BL.cou.rotation.set(0, 0, 1.95); BR.sh.rotation.set(0, 0, .75); BR.cou.rotation.set(0, 0, -1.95); c.torse.rotation.x = -.05; L.hip.rotation.z = -.1; Rt.hip.rotation.z = .1; }
  if (k === 'poing') { BR.sh.rotation.set(-1.25, 0, .25); BR.cou.rotation.set(-1.5, 0, 0); BL.sh.rotation.z = -.2; c.torse.rotation.y = -.15; c.tete.rotation.x = -.05; }
  if (k === 'pouce') { BR.sh.rotation.set(-1.1, 0, .3); BR.cou.rotation.set(-1.3, 0, 0); BL.sh.rotation.z = -.15; c.tete.rotation.z = .08; }
  if (k === 'assis') { L.hip.rotation.set(-1.45, 0, -.35); L.genou.rotation.x = .9; Rt.hip.rotation.set(-1.45, 0, .35); Rt.genou.rotation.x = .9; c.hanches.position.y = .22; c.torse.rotation.x = -.15 + s * .05; c.torse.rotation.z = Math.sin(t * 5) * .08;
    BL.sh.rotation.set(-.4, 0, -.5); BR.sh.rotation.set(-.4, 0, .5); BL.cou.rotation.x = -.4; BR.cou.rotation.x = -.4; c.tete.rotation.z = Math.sin(t * 5 + 1) * .15; }
  if (k === 'rire') { BL.sh.rotation.set(-.3, 0, -.6); BL.cou.rotation.x = -1.6; BR.sh.rotation.set(-.3, 0, .6); BR.cou.rotation.x = -1.6; c.torse.rotation.x = -.2 + b * .03; c.tete.rotation.x = -.3; }
  if (k === 'tient') { BL.sh.rotation.set(-1.15, 0, -.1); BL.cou.rotation.set(-.55, 0, 0); BR.sh.rotation.set(-1.15, 0, .1); BR.cou.rotation.set(-.55, 0, 0); }
  if (k === 'brandit') { BL.sh.rotation.set(0, 0, -2.9); BR.sh.rotation.set(0, 0, 2.9); BL.cou.rotation.z = .2; BR.cou.rotation.z = -.2; c.torse.rotation.x = -.08; c.tete.rotation.x = -.1; L.hip.rotation.z = -.14; Rt.hip.rotation.z = .14; }
  if (k === 'cri') { L.hip.rotation.set(-.3, 0, -.25); L.genou.rotation.x = .5; Rt.hip.rotation.set(-.3, 0, .25); Rt.genou.rotation.x = .5; c.hanches.position.y = .88; BL.sh.rotation.set(-.2, 0, -.7); BL.cou.rotation.x = -.5; BR.sh.rotation.set(-.2, 0, .7); BR.cou.rotation.x = -.5; c.torse.rotation.x = -.15; c.tete.rotation.x = -.25; }
  if (k === 'vol') { c.torse.rotation.x = -.4; c.tete.rotation.x = -.5; BL.sh.rotation.set(-.3 + b * .3, 0, -1.6); BR.sh.rotation.set(-.3 - b * .3, 0, 1.6); L.hip.rotation.set(-.6 + b * .4, 0, -.4); Rt.hip.rotation.set(-.3 - b * .4, 0, .4); L.genou.rotation.x = .8; Rt.genou.rotation.x = .6; }
  if (k === 'etale') { BL.sh.rotation.set(0, 0, -1.5); BR.sh.rotation.set(0, 0, 1.4); L.hip.rotation.z = -.35; Rt.hip.rotation.z = .3; }
  if (k === 'dort') { BL.sh.rotation.set(0, 0, -.1); BR.sh.rotation.set(-2.5, 0, .3); BR.cou.rotation.x = -1.2; }
  c.hanches.position.y *= 1;
}
// mélange de deux poses (k = 0 → a, 1 → b) pour des mouvements fluides
function articulations(c) { return [c.hanches.rotation, c.torse.rotation, c.tete.rotation, ...c.jambes.flatMap(j => [j.hip.rotation, j.genou.rotation]), ...c.bras.flatMap(b => [b.sh.rotation, b.cou.rotation])]; }
function poseMix(c, a, b, k, t = 0) { pose(c, a, t); const A = articulations(c).map(r => [r.x, r.y, r.z]), ya = c.hanches.position.y; pose(c, b, t);
  articulations(c).forEach((r, i) => r.set(A[i][0] + (r.x - A[i][0]) * k, A[i][1] + (r.y - A[i][1]) * k, A[i][2] + (r.z - A[i][2]) * k)); c.hanches.position.y = ya + (c.hanches.position.y - ya) * k; }
function cache() { Object.values(PERSOS).forEach(c => c.g.visible = false); }
function place(c, x, z, ry, y = 0) { c.g.visible = true; c.g.position.set(x, y, z); c.g.rotation.set(0, ry, 0); }

// ---------- le casting ----------
const P = {
  kai: perso('kai', { peau: '#f3bb8e', peauHex: 0xf0b98e, haut: 0x1fb0a6, bas: 0xf5f3ea, ceinture: 0xe8323c, revers: 0x147a73, poignets: 0xe8323c, bottes: 0x1a1022, bottes2: 0xe8323c,
    yeux: '#ffb020', yeux2: '#ff7a10', sourcils: '#7a1018', cheveux: cheveuxPics, cheveuxHex: 0xe8323c, bandeau: 0xfdfcf7, taille: 1 }),
  brutus: perso('brutus', { peau: '#e9b58c', peauHex: 0xe9b58c, haut: 0x4a2a7a, bas: 0x1f1b2e, ceinture: 0xffc21a, manches: false, col: false, pecs: true, poignets: 0xffc21a, bottes: 0x2a2238,
    yeux: '#c02a2a', yeux2: '#7a1010', sourcils: '#2a1a12', brut: true, cicatrice: true, cheveux: cheveuxRase, carrure: 1.38, taille: 1.16 }),
};
