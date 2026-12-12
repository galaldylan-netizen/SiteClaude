// PETITBOURG — Épisode 1 « Conseil municipal extraordinaire »
// ---------- accessoires ----------
const baguette = new T.Mesh(new T.CapsuleGeometry ? new T.CapsuleGeometry(.05, .55, 6, 12) : new T.CylinderGeometry(.05, .05, .6, 12), M(0xd59a52, { roughness: .7 })); baguette.castShadow = true; scene.add(baguette);
const carton = new T.Group(); scene.add(carton);
{ const kr = M(0xc9a26c, { roughness: .9 }); box(.95, .45, .7, kr, 0, .225, 0, carton); box(.96, .03, .1, M(0xe8dcc0), 0, .45, 0, carton);
  carton.userData.rabats = [[0, .35, 1], [0, -.35, -1]].map(([x, z, s]) => { const pv = new T.Group(); pv.position.set(0, .45, z); carton.add(pv); const f = box(.95, .02, .35, kr, 0, 0, s * .175, pv); return [pv, s]; });
  const eti = new T.Mesh(new T.PlaneGeometry(.4, .2), new T.MeshStandardMaterial({ map: canvasTex(200, 100, (c) => { c.fillStyle = '#fbf7ef'; c.fillRect(0, 0, 200, 100); c.fillStyle = '#2f4a66'; c.font = '600 22px PO'; c.fillText('PETITBOURG', 14, 34); c.font = '400 18px PO'; c.fillText('M. Bernard', 14, 62); c.fillText('Fragile ★', 14, 86); }) })); eti.position.set(.15, .25, .352); carton.add(eti); }
const nuv = makeNuvely(.3); scene.add(nuv);

window.LOOK = { flou: true };
function prep() { cache(); baguette.visible = carton.visible = nuv.visible = false; sun.target.position.set(0, 0, 0); Object.values(P).forEach(c => { parle(c, 0); c.g.rotation.set(0, 0, 0); }); porteM.visible = true; heure(7, 2); }

// ---------- les scènes ----------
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

