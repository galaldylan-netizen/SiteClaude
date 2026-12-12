// PETITBOURG — Épisode 1 « Conseil municipal extraordinaire »
// ---------- salle du conseil (intérieur de la mairie, décor posé à x = 200) ----------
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
// ---------- accessoires ----------
const baguette = new T.Mesh(new T.CapsuleGeometry ? new T.CapsuleGeometry(.05, .55, 6, 12) : new T.CylinderGeometry(.05, .05, .6, 12), M(0xd59a52, { roughness: .7 })); baguette.castShadow = true; scene.add(baguette);
const carton = new T.Group(); scene.add(carton);
{ const kr = M(0xc9a26c, { roughness: .9 }); box(.95, .45, .7, kr, 0, .225, 0, carton); box(.96, .03, .1, M(0xe8dcc0), 0, .45, 0, carton);
  carton.userData.rabats = [[0, .35, 1], [0, -.35, -1]].map(([x, z, s]) => { const pv = new T.Group(); pv.position.set(0, .45, z); carton.add(pv); const f = box(.95, .02, .35, kr, 0, 0, s * .175, pv); return [pv, s]; });
  const eti = new T.Mesh(new T.PlaneGeometry(.4, .2), new T.MeshStandardMaterial({ map: canvasTex(200, 100, (c) => { c.fillStyle = '#fbf7ef'; c.fillRect(0, 0, 200, 100); c.fillStyle = '#2f4a66'; c.font = '600 22px PO'; c.fillText('PETITBOURG', 14, 34); c.font = '400 18px PO'; c.fillText('M. Bernard', 14, 62); c.fillText('Fragile ★', 14, 86); }) })); eti.position.set(.15, .25, .352); carton.add(eti); }
const nuv = makeNuvely(.3); scene.add(nuv);
const porteM = mairie.getObjectByName('porteMairie'); { const nuit = box(1.95, 3.1, .05, M(0x241a14), 0, 2.08, 2.79, mairie); }

// ---------- outils 2D (sous-titres, cartouches, tampon, prix) ----------
const out = document.getElementById('out'), o = out.getContext('2d');
const flou = document.createElement('canvas'); flou.width = W; flou.height = H; const fo = flou.getContext('2d');
function cartouche(nom, role, k) { if (k <= 0) return; const a = eo(cl(k)); o.save(); o.globalAlpha = cl(k * 2); o.translate(70 - 60 * (1 - a), 1530);
  o.font = '600 58px PF'; const w1 = o.measureText(nom).width; o.font = '400 36px PO'; const w2 = o.measureText(role).width; const w = Math.max(w1, w2) + 70;
  o.fillStyle = 'rgba(244,236,220,.94)'; o.beginPath(); o.roundRect(0, 0, w, 150, 22); o.fill(); o.fillStyle = '#c8714f'; o.fillRect(0, 26, 8, 98);
  o.fillStyle = '#4f3423'; o.font = '600 58px PF'; o.fillText(nom, 34, 66); o.fillStyle = '#7a5236'; o.font = '400 36px PO'; o.fillText(role, 34, 116); o.restore(); }
function tampon(txt, col, k) { if (k <= 0) return; const sc = 1 + 1.4 * (1 - eo(cl(k))); o.save(); o.translate(540, 760); o.rotate(-.1); o.scale(sc, sc); o.globalAlpha = cl(k * 2) * .92;
  o.font = '600 120px PF'; const w = o.measureText(txt).width + 80; o.lineWidth = 12; o.strokeStyle = col; o.strokeRect(-w / 2, -100, w, 145); o.fillStyle = col; o.textAlign = 'center'; o.fillText(txt, 0, 12); o.restore(); }
function titre(txt, sous, k) { if (k <= 0) return; o.save(); o.globalAlpha = cl(k); o.textAlign = 'center'; o.fillStyle = '#fbf7ef'; o.shadowColor = 'rgba(0,0,0,.35)'; o.shadowBlur = 18;
  o.font = '600 120px PF'; o.fillText(txt, 540, 600); o.font = '400 40px PO'; o.fillText(sous, 540, 670); o.restore(); }
function caption(s, t) {
  const words = (s.capw || s.cap).split(' ').filter(Boolean); let hi = false;
  const ws = words.map(w => { const a = w.startsWith('*') || hi; if (w.startsWith('*')) hi = true; if (/\*[.,!?…:]*$/.test(w)) hi = false; return [w.replace(/\*/g, ''), a]; });
  if (t < s.voixAt - .05 || t > s.voixAt + s.voixDur + .15) return;
  const segs = s.vseg || [[0, s.voixDur]], tot = segs.reduce((a, [x, y]) => a + y - x, 0), rt = t - s.voixAt;
  let el = 0; for (const [x, y] of segs) { if (rt >= y) el += y - x; else { if (rt > x) el += rt - x; break; } }
  const fr = Math.min(.9999, Math.max(0, el / tot)), totc = ws.reduce((a, [w]) => a + w.length + 1, 0);
  let acc = 0, idx = ws.length - 1, f0 = 0; for (let i = 0; i < ws.length; i++) { const dc = (ws[i][0].length + 1) / totc; if (fr < acc + dc) { idx = i; f0 = acc; break; } acc += dc; }
  const [w, a] = ws[idx], k = back(cl((fr - f0) * tot / .12));
  o.save(); o.translate(W / 2, s.capY || 1300); o.scale(k, k); o.font = '600 104px PO'; o.textAlign = 'center'; o.lineJoin = 'round';
  const fit = Math.min(1, 960 / o.measureText(w).width); o.scale(fit, fit);
  o.lineWidth = 20; o.strokeStyle = '#2b1d14'; o.strokeText(w, 0, 0); o.fillStyle = a ? '#F4C95D' : '#FFFFFF'; o.fillText(w, 0, 0); o.restore();
}
function priceCard(lt) {
  const k = back(p(lt, .2, .6)); if (k <= 0) return; o.save(); o.translate(W / 2, 1290); o.scale(k, k);
  o.shadowColor = 'rgba(60,40,20,.35)'; o.shadowBlur = 50; o.fillStyle = '#fbf7ef'; o.beginPath(); o.roundRect(-400, -210, 800, 420, 40); o.fill(); o.shadowColor = 'transparent';
  o.strokeStyle = '#c8714f'; o.lineWidth = 4; o.beginPath(); o.roundRect(-380, -190, 760, 380, 30); o.stroke();
  o.textAlign = 'center'; o.fillStyle = '#9a8a78'; o.font = '400 56px PO'; o.fillText('59,90.-', 0, -95);
  const sk = p(lt, .6, .9); o.strokeStyle = '#c8714f'; o.lineWidth = 7; o.beginPath(); o.moveTo(-115, -112); o.lineTo(-115 + 230 * sk, -116); o.stroke();
  const k2 = back(p(lt, .8, 1.2)); o.save(); o.scale(k2, k2); o.fillStyle = '#4f3423'; o.font = '600 168px PF'; o.fillText('39,90.-', 0, 75); o.restore();
  o.globalAlpha = p(lt, 1.1, 1.4); o.fillStyle = '#5f7f5c'; o.font = '600 36px PO'; o.fillText('90 nuits d’essai · Livraison offerte', 0, 155); o.restore();
  const bk = back(p(lt, 1.5, 1.9)); if (bk > 0) { o.save(); o.translate(W / 2, 1640); o.scale(bk, bk); o.fillStyle = '#F4C95D'; o.strokeStyle = '#4f3423'; o.lineWidth = 5; o.beginPath(); o.roundRect(-320, -60, 640, 120, 60); o.fill(); o.stroke();
    o.fillStyle = '#4f3423'; o.font = '600 52px PO'; o.textAlign = 'center'; o.fillText('Lien en bio ↓', 0, 18); o.restore(); }
}

// ---------- éclairages ----------
function jour() { scene.background.set(0xa9cfe2); scene.fog.color.set(0xc9dde2); sun.color.set(0xffd9a6); sun.intensity = 2.5; sun.position.set(-22, 30, 18); hemi.intensity = .5; salleLum.intensity = 0; }
function aube() { scene.background.set(0xf1c9b0); scene.fog.color.set(0xf0d2bf); sun.color.set(0xffb08a); sun.intensity = 1.9; sun.position.set(-30, 12, 22); hemi.intensity = .45; salleLum.intensity = 0; }
function interieur() { scene.background.set(0x3a2a20); sun.color.set(0xffe2b8); sun.intensity = 1.4; sun.position.set(200, 20, -30); sun.target.position.set(200, 0, 0); hemi.intensity = .55; salleLum.intensity = 1.6; }
function camSet(px, py, pz, lx, ly, lz, fov = 34) { if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); } cam.position.set(px, py, pz); cam.lookAt(lx, ly, lz); }
const L3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
function place(c, x, z, ry) { c.g.visible = true; c.g.position.set(x, 0, z); c.g.rotation.y = ry; }
function voix(s, t) { const c = P[s.who]; if (!c || !s.env) return; const i = Math.floor((t - s.voixAt) * 30); parle(c, i >= 0 && i < s.env.length ? s.env[i] : 0); }
function prep() { cache(); baguette.visible = carton.visible = nuv.visible = false; sun.target.position.set(0, 0, 0); Object.values(P).forEach(c => { parle(c, 0); c.g.rotation.set(0, 0, 0); }); porteM.visible = true; heure(7, 2); }

// ---------- les scènes ----------
let S2D = [];
const SC = {
  aerien(s, lt, t, d) { jour(); const k = eio(p(lt, 0, d));
    camSet(...L3([0, 34, 40], [0, 11.2, 1.5], k), ...L3([0, 2, -4], [0, 10.4, -8.7], k)); s.focus = 760 - 300 * k;
    S2D.push(() => titre('Petitbourg', 'Épisode 1 · Le conseil extraordinaire', p(lt, .1, .4) * (1 - p(lt, d - .6, d - .2)))); },
  bernard(s, lt, t, d) { jour(); const k = p(lt, 0, d), b = P.bernard, pos = L3([3.4, 0, 7], [1.4, 0, -6.2], k);
    place(b, pos[0], pos[2], Math.atan2(-2, -13.2)); pose(b, 'marche', t); expr(b, 'joie', t); bouche(b, 'sourire');
    place(P.mireille, -9.4, -2.7, Math.PI / 2); pose(P.mireille, 'neutre', t); expr(P.mireille, 'neutre', t);
    camSet(pos[0] - .9, 1.0, pos[2] - 2.6, pos[0], .95, pos[2]); s.focus = 900;
    S2D.push(() => cartouche('Bernard', 'conseiller municipal', p(lt, .4, .8))); },
  mireille(s, lt, t, d) { jour(); const m = P.mireille; place(m, -9.4, -2.7, Math.PI / 2 + .25); expr(m, 'choc', t);
    const f = p(lt, .25, .7); pose(m, f > 0 ? 'mains_bouche' : 'tient', t);
    baguette.visible = true; if (f <= 0) { baguette.position.set(-9.15, .7, -2.55); baguette.rotation.set(0, 0, 1.3); } else { baguette.position.set(-9.0 + .2 * f, .7 - .62 * eo(f), -2.45 + .1 * f); baguette.rotation.set(f * 2, 0, 1.3 + f * 2.2); }
    voix(s, t); const k = eio(p(lt, 0, d)); camSet(-7.5 - .3 * k, 1.05, -1.9 - .3 * k, -9.4, .98, -2.7); s.focus = 760;
    S2D.push(() => cartouche('Mireille', 'boulangère', p(lt, .2, .6))); },
  maire_sort(s, lt, t, d) { jour(); const mm = P.maire, k = p(lt, .2, d), z = -8.4 + 3.2 * eo(k); porteM.visible = lt < .25;
    place(mm, 0, z, 0); pose(mm, lt < .2 ? 'neutre' : 'court', t); expr(mm, 'serieux', t);
    camSet(.9, .75, -2.4, 0, 1.15, -6.6); s.focus = 820;
    S2D.push(() => cartouche('Aimé Pochon', 'maire de Petitbourg', p(lt, .5, .9))); },
  conseil(s, lt, t, d) { interieur(); Object.keys(SIEGES).forEach(id => { asseoir(id, t); expr(P[id], id === s.who ? 'serieux' : 'neutre', t); });
    const c = P[s.who]; pose(c, s.who === 'raymond' ? 'pointe' : 'explique', t); c.g.position.y = .13; c.legs.forEach(l => l.rotation.x = -1.5); voix(s, t);
    const [x, z] = SIEGES[s.who], sgn = z < 0 ? 1 : -1; camSet(200 + x + .7, 1.45, z + sgn * 2.5, 200 + x, 1.15, z); s.focus = 800;
    if (!s.vu) S2D.push(() => cartouche(s.who === 'josiane' ? 'Josiane' : 'Raymond', s.who === 'josiane' ? 'adjointe aux festivités' : 'doyen du conseil', p(lt, .1, .4))); },
  conseil_maire(s, lt, t, d) { interieur(); Object.keys(SIEGES).forEach(id => { asseoir(id, t); expr(P[id], 'neutre', t); });
    const mm = P.maire, rx = lt > s.voixAt - s.start + s.voixDur + .05; voix(s, t);
    if (!rx) { pose(mm, 'reflechit', t); mm.legs.forEach(l => l.rotation.x = -1.5); expr(mm, 'serieux', t); camSet(200.6, 1.5, .7, 202.75, 1.15, 0); s.focus = 800; }
    else { Object.keys(SIEGES).forEach(id => { expr(P[id], 'choc', t); bouche(P[id], 'o'); P[id].tete.rotation.y = 0; }); camSet(197.3, 2.3, .1, 201, 1.0, 0, 62); s.focus = 900; } },
  odette(s, lt, t, d) { interieur(); Object.keys(SIEGES).forEach(id => { asseoir(id, t); expr(P[id], 'choc', t); P[id].tete.rotation.y = -.5; });
    const od = P.odette, k = p(lt, 0, .6); place(od, 194.6 + .7 * eo(k), 0, Math.PI / 2 - .4); pose(od, k < 1 ? 'marche' : 'explique', t); expr(od, 'neutre', t); voix(s, t);
    camSet(197.2, 1.15, 1.6, 195.1, 1.0, 0); s.focus = 760;
    S2D.push(() => cartouche('Odette', 'postière', p(lt, .3, .7))); },
  colis(s, lt, t, d) { interieur(); Object.keys(SIEGES).forEach(id => id !== 'elu1' && id !== 'raymond' && asseoir(id, t)); Object.values(P).forEach(c => c.g.visible && expr(c, 'choc', t));
    carton.visible = true; carton.position.set(200, .84, 0); const o1 = eio(p(lt, .1, .7)); carton.userData.rabats.forEach(([pv, sg]) => pv.rotation.x = sg * 2.2 * o1);
    nuv.visible = true; const r = eo(p(lt, .5, 1.3)); nuv.position.set(200, .84 + .45 + .25 * r, 0); nuv.rotation.y = -.6 + lt * .5; nuv.scale.setScalar(.3);
    const k = eio(p(lt, 0, d)); camSet(200 + .1, 3.0 - .3 * k, 3.6 - .6 * k, 200, .95 + .25 * r, 0); s.focus = 900;
    S2D.push(() => { const g = o.createRadialGradient(540, 860, 20, 540, 860, 560); g.addColorStop(0, `rgba(255,236,190,${.45 * r})`); g.addColorStop(1, 'rgba(255,236,190,0)'); o.fillStyle = g; o.fillRect(0, 0, W, H); }); },
  vote(s, lt, t, d) { interieur(); Object.keys(SIEGES).forEach(id => { asseoir(id, t); expr(P[id], 'neutre', t); P[id].tete.rotation.y = id === 'maire' ? 0 : (SIEGES[id][1] < 0 ? -.6 : .6); });
    nuv.visible = true; nuv.position.set(200 - .3, .86, 0); nuv.rotation.y = .3; carton.visible = true; carton.position.set(200 + .9, .84, .1); carton.userData.rabats.forEach(([pv, sg]) => pv.rotation.x = sg * 2.2);
    const mm = P.maire; pose(mm, 'explique', t); mm.legs.forEach(l => l.rotation.x = -1.5); expr(mm, 'serieux', t); voix(s, t);
    const k = eio(p(lt, 0, d)); camSet(196.6 + .6 * k, 1.8, .9, 201.6, 1.05, 0); s.focus = 840; },
  vote_ok(s, lt, t, d) { interieur(); Object.keys(SIEGES).forEach(id => { asseoir(id, t); const c = P[id], up = p(lt, .05 + rnd(id.length) * .25, .3 + rnd(id.length) * .25); pose(c, up > .5 ? 'main_levee' : 'assis', t, c.o.ph); c.legs.forEach(l => l.rotation.x = -1.5); expr(c, up > .5 ? 'joie' : 'neutre', t); });
    nuv.visible = true; nuv.position.set(200 - .3, .86, 0); nuv.rotation.y = .3;
    const mt = salle.userData.marteau, bang = p(lt, .9, 1.0) * (1 - p(lt, 1.05, 1.25)); mt.rotation.x = -1.1 * (1 - bang) + 0;
    camSet(196.2, 2.4, -.2, 201, 1, .1); s.focus = 880;
    S2D.push(() => tampon('ADOPTÉ', '#5f7f5c', p(lt, 1.0, 1.25))); },
  lendemain(s, lt, t, d) { aube(); heure(6, 40); const ids = ['elu2', 'josiane', 'maire', 'raymond', 'elu1'];
    ids.forEach((id, i) => { const c = P[id]; place(c, -2.4 + i * 1.2, -7.4 + (i % 2) * .15, 0); pose(c, 'fier', t, i); expr(c, 'joie', t); bouche(c, 'sourire'); });
    const k = eio(p(lt, 0, d)); camSet(.8 - 1.2 * k, 1.6, -.6, 0, 1.1, -7.4); s.focus = 880;
    S2D.push(() => cartouche('Le lendemain', '6 h 40 · la mairie ouvre à 8 h', p(lt, .2, .6))); },
  dernier(s, lt, t, d) { aube(); heure(7, 2); const ids = ['elu2', 'josiane', 'maire', 'raymond', 'elu1'];
    const b = P.bernard, k = p(lt, 0, d * .55), stop = k >= 1; place(b, 4.8 - 2.2 * k, -3.2 - 2.4 * k, Math.atan2(-2.2, -2.4)); pose(b, stop ? 'neutre' : 'marche', t); expr(b, stop ? 'choc' : 'joie', t); if (stop) bouche(b, 'o'); else bouche(b, 'sourire');
    ids.forEach((id, i) => { const c = P[id]; place(c, -2.4 + i * 1.2, -7.4 + (i % 2) * .15, 0); pose(c, 'fier', t, i); expr(c, 'joie', t); bouche(c, 'sourire'); c.tete.rotation.y = .6 * p(lt, d * .35, d * .55); });
    camSet(5.4, 1.5, 1.2, 1.2, 1.1, -6.2); s.focus = 880; },
  prix(s, lt, t, d) { interieur(); nuv.visible = true; nuv.scale.setScalar(.3); nuv.position.set(200, .86, 0); nuv.rotation.y = lt * .5;
    const a = .4 + lt * .25; camSet(200 + Math.sin(a) * 2.9, 2.2, Math.cos(a) * 2.9, 200, .45, 0); s.focus = 600; s.capY = 260;
    S2D.push(() => priceCard(lt)); },
};

// ---------- moteur d'images ----------
let TL, DUREE;
window.setup = async (tl) => { TL = tl; DUREE = tl[tl.length - 1].end; window.DUREE = DUREE; };
window.frame = (t, q = .92) => {
  const i = TL.findIndex(x => t < x.end), s = TL[i < 0 ? TL.length - 1 : i], lt = t - s.start, d = s.end - s.start;
  S2D = []; s.capY = 1300; prep(); SC[s.sc](s, lt, t, d); drapeau(t); eau(t);
  R.render(scene, cam);
  o.drawImage(R.domElement, 0, 0, W, H);
  // effet maquette : flou au-dessus et au-dessous de la bande nette
  const fy = s.focus || 900, band = 260; fo.globalCompositeOperation = 'source-over'; fo.clearRect(0, 0, W, H); fo.filter = 'blur(7px)'; fo.drawImage(R.domElement, 0, 0, W, H); fo.filter = 'none';
  fo.globalCompositeOperation = 'destination-in'; const gm = fo.createLinearGradient(0, 0, 0, H);
  const a1 = cl((fy - band * 2.2) / H), a2 = cl((fy - band * .6) / H), a3 = cl((fy + band * .6) / H), a4 = cl((fy + band * 2.2) / H);
  gm.addColorStop(0, 'rgba(0,0,0,1)'); gm.addColorStop(a1, 'rgba(0,0,0,1)'); gm.addColorStop(a2, 'rgba(0,0,0,0)'); gm.addColorStop(a3, 'rgba(0,0,0,0)'); gm.addColorStop(a4, 'rgba(0,0,0,1)'); gm.addColorStop(1, 'rgba(0,0,0,1)');
  fo.fillStyle = gm; fo.fillRect(0, 0, W, H); o.drawImage(flou, 0, 0);
  // étalonnage chaud + vignettage léger
  o.fillStyle = 'rgba(255,200,140,.05)'; o.fillRect(0, 0, W, H);
  const g = o.createRadialGradient(W / 2, H / 2, H * .38, W / 2, H / 2, H * .78); g.addColorStop(0, 'rgba(40,25,10,0)'); g.addColorStop(1, 'rgba(40,25,10,.32)'); o.fillStyle = g; o.fillRect(0, 0, W, H);
  S2D.forEach(f => f()); caption(s, t);
  const f = 1 - p(lt, 0, .08); if (f > 0 && s.start > 0) { o.fillStyle = `rgba(255,248,235,${.35 * f})`; o.fillRect(0, 0, W, H); }
  return out.toDataURL('image/jpeg', q);
};
