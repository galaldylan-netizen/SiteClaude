// PUB « LE COMBAT » — Kaï, le plus fort de Petitbourg, perd parce qu'il ne dort plus… jusqu'à sa nuit sur un Nuvely.
const K = P.kai, B = P.brutus, CH = chambre.userData, CX = 300;
const NUV = makeNuvely(.4); scene.add(NUV);           // 80 × 40 cm à l'échelle des persos : lisible à l'écran
const KP = [-1.05, .9, -1.2], BP = [0, .9, 1.5];       // positions de combat
const RY_K = Math.atan2(BP[0] - KP[0], BP[2] - KP[2]), RY_B = RY_K + Math.PI;
const CRASH = [-4.0, 0, -8.7], BP2 = [-2.6, .9, -5.8];
const ryVers = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);

function prep(t) {
  cache(); ambiance('jour'); sun.target.position.set(0, 0, 0); blocEtat(0); FUMEES.forEach(f => f.visible = false); cratere.visible = false;
  NUV.visible = false; NUV.rotation.set(0, 0, 0); [K, B].forEach(c => { c.aura.visible = false; c.g.rotation.set(0, 0, 0); c.g.scale.setScalar(c.g.userData.S); setFace(c, 'neutre', 'ferme'); });
  CH.lampe.intensity = 0; CH.soleil.intensity = 0; CH.lune.visible = true; CH.fen.material.color.set(0x16247a); CH.couette.visible = true;
  NUAGES.forEach((n, i) => n.position.x += Math.sin(t * .1 + i) * .002);
}
function auLit() { // Kaï couché, tête sur le Nuvely
  ambiance('nuit'); sun.target.position.set(CX, 0, 0); sun.position.set(CX + 20, 30, 10); hemi.intensity = .35;
  NUV.visible = true; NUV.position.set(CX, .56, -2.62); NUV.rotation.set(0, 0, 0);
  K.g.visible = true; K.g.position.set(CX, .74, -.62); K.g.rotation.set(-Math.PI / 2 + .1, 0, 0); pose(K, 'dort'); setFace(K, 'dort', 'ferme');
  CH.couette.position.set(0, .86, -.7); CH.couette.scale.set(1, 1.3, 1.05);
}

const SC = {
  // HOOK : coup de poing → impact frame → Kaï traverse le rocher → à genoux, épuisé
  coup(s, lt, t, d) {
    S2D.push(() => hook(['Le plus fort de Petitbourg…', 'a un énorme problème'], p(lt, .05, .5) * (1 - p(lt, 3.3, 3.5))));
    if (lt < .42) { // gros plan Brutus qui frappe vers nous
      place(B, ...[BP[0], BP[2]], RY_B, BP[1]); place(K, KP[0], KP[2], RY_K, KP[1]); poseMix(B, 'garde', 'coup', eio(p(lt, .05, .36)), t); pose(K, 'garde', t); setFace(B, 'colere', 'grand'); auraSet(B, .9, t);
      const h = tete(B); const k = p(lt, 0, .42); camSet(h.x - 1.6 + k * .3, h.y - .55, h.z - 2.1 + k * .5, h.x - .1, h.y - .3, h.z, 40); secousse(.4 * p(lt, .25, .42));
      S2D.push(() => vitesse(W / 2, 820, .55, Math.floor(t * 30) * 3));
    } else if (lt < .56) { // impact frame
      place(B, BP[0], BP[2], RY_B, BP[1]); place(K, KP[0], KP[2], RY_K, KP[1]); pose(B, 'coup'); pose(K, 'etale'); setFace(K, 'choc', 'grand'); setFace(B, 'colere', 'grand');
      const h = tete(K); camSet(h.x + 1.4, h.y + .1, h.z + 1.2, h.x, h.y - .3, h.z, 44); IMPACT = lt < .49 ? 1 : 2; secousse(1);
      S2D.push(() => { vitesse(540, 800, 1, 11, IMPACT === 1 ? '#000' : '#fff', 200); ono('BAM !', 560, 760, p(lt, .42, .9), 300, '#FFE135', -.15); });
    } else if (lt < 1.4) { // Kaï projeté dans le rocher
      const k = p(lt, .56, 1.0), ex = lt - 1.0;
      place(B, BP[0], BP[2], RY_B, BP[1]); pose(B, 'coup');
      const pa = L3(KP, [-4.15, 1.1, -9.3], eo(k)); pa[1] += Math.sin(Math.PI * k) * .9;
      if (ex < 0) { place(K, pa[0], pa[2], RY_K, pa[1]); pose(K, 'etale', t); setFace(K, 'choc', 'grand'); K.g.rotation.x = -.5 * k; }
      blocEtat(Math.max(0, ex) * .9); fumeeEtat(FUM_ROC, cl(ex / .9));
      camSet(2.2 - k * .4, 2.4, -.6 - k * .6, -3.4, 1.2, -8.6, 42); if (ex > 0) secousse(1 - p(ex, 0, .35));
      S2D.push(() => { if (ex < 0) vitesse(540, 700, .35, Math.floor(t * 30) * 7, '#000', 520); ono('BOOOM !', 560, 640, ex / .8, 250, '#ff8a2a', .1); });
    } else { // à genoux dans les débris, Brutus le domine
      blocEtat(9); place(K, CRASH[0], CRASH[2], ryVers(CRASH, BP2)); pose(K, 'genou', t); setFace(K, 'fatigue', 'petit');
      place(B, BP2[0], BP2[2], ryVers(BP2, CRASH), BP2[1]); pose(B, 'hanches', t); setFace(B, 'colere'); voix(s, t); auraSet(B, .55, t);
      if (lt < 3.0) { // contre-plongée par-dessus l'épaule de Kaï
        const hk = tete(K), hb = tete(B); const dx = hb.x - hk.x, dz = hb.z - hk.z, n = Math.hypot(dx, dz);
        camSet(hk.x - dx / n * .9 + dz / n * .55, hk.y - .25, hk.z - dz / n * .9 - dx / n * .55, hb.x, hb.y - .25, hb.z, 40);
      } else { const k = p(lt, 3.0, d); camVers(K, 1.9 - .25 * k, .35, -.32, 30, .02); parle(K, 0); S2D.push(() => { const [x, y] = ecran(K.hd, .3); ono('HAH… HAH…', x + 30, y - 190, p(lt, 3.05, 4.3), 90, '#fff', -.05); }); }
    }
  },
  // Kaï bâille au milieu de l'arène — jauge d'énergie à 3 %
  baille(s, lt, t, d) {
    place(K, 0, .3, .35, .9); poseMix(K, 'debout', 'baille', Math.sin(Math.PI * p(lt, .1, d - .1)), t); setFace(K, lt > .3 && lt < d - .4 ? 'dort' : 'fatigue', lt > .3 && lt < d - .4 ? 'grand' : 'ferme');
    K.g.rotation.z = Math.sin(t * 2.2) * .04; const k = p(lt, 0, d); camVers(K, 4.3 - k * .7, .2, -.45, 34, -.6);
    S2D.push(() => { jauge(.03, p(lt, 0, .15), t); const [x, y] = ecran(K.hd, .2); ono('BÂÂÂILLE…', x + 150, y - 130, p(lt, .35, 1.9), 110, '#fff', .12); });
  },
  // coucher de soleil : la promesse
  promesse(s, lt, t, d) {
    ambiance('couchant'); place(K, 0, 0, -.9, .9); poseMix(K, 'debout', 'poing', eio(p(lt, 0, .5)), t); setFace(K, 'colere'); voix(s, t);
    const k = p(lt, 0, d); camVers(K, 1.9 - k * .35, -.7, -.1, 30, -.15);
  },
  // nuit : il dort sur le Nuvely + 3 plans produit rapides
  dodo(s, lt, t, d) {
    auLit(); CH.lampe.intensity = .5;
    if (lt < 1.45) { const k = p(lt, 0, 1.45); camSet(CX - 1.25 + k * .15, 1.5 - k * .1, -1.45, CX + .05, .72, -2.6, 36); const h = tete(K); S2D.push(() => { const [x, y] = ecranP(h); zzz(x + 40, y - 60, t); }); }
    else if (lt < 2.15) { const k = p(lt, 1.45, 2.15); K.g.visible = false; CH.couette.visible = false; CH.lampe.intensity = 1.2;
      camSet(CX + .95 - k * .15, .78, -2.02 - k * .1, CX + .15, .62, -2.66, 30); S2D.push(() => puce('Côtés en maille 3D', 540, 1460, p(lt, 1.5, 1.75))); }
    else if (lt < 2.85) { const k = p(lt, 2.15, 2.85); K.g.visible = false; CH.couette.visible = false; CH.lampe.intensity = 1.2; NUV.rotation.y = Math.PI / 2 + .12 + k * .2;
      camSet(CX + .01, 2.75 - k * .3, -2.5, CX, .6, -2.62, 34); S2D.push(() => puce('Forme papillon', 540, 1460, p(lt, 2.2, 2.45))); }
    else { const h = tete(K); const k = p(lt, 2.85, d); camSet(h.x + .7, h.y + 1.0 - k * .12, h.z + .85, h.x, h.y - .05, h.z - .1, 30); S2D.push(() => { const [x, y] = ecranP(h); eclats(x, y, p(lt, 2.9, d), 8, 300, 5); }); }
  },
  // réveil : yeux grands ouverts, puis explosion d'aura
  reveil(s, lt, t, d) {
    if (lt < .62) { auLit(); ambiance('aube'); sun.target.position.set(CX, 0, 0); sun.position.set(CX + 10, 14, -25); CH.soleil.intensity = 2.5; CH.lune.visible = false; CH.fen.material.color.set(0xffe7b0);
      setFace(K, lt < .3 ? 'dort' : 'choc', 'ferme'); const h = tete(K); camSet(h.x + .45, h.y + 1.25, h.z + .6, h.x, h.y, h.z - .05, 30);
      S2D.push(() => { const [x, y] = ecranP(h); ono('!!', x + 210, y - 230, p(lt, .3, 1.3), 220, '#FFE135', .15); });
    } else { place(K, 0, 0, 0, .9); poseMix(K, 'debout', 'cri', eo(p(lt, .62, .8)), t); setFace(K, 'colere', 'grand'); auraSet(K, eo(p(lt, .62, .9)) * 1.1, t);
      const k = p(lt, .62, d); camVers(K, 4.6 - k * .6, 0, -.7, 36, -.75); secousse(.5 * (1 - k));
      S2D.push(() => { vitesse(540, 900, .5 * (1 - k), Math.floor(t * 30) * 5, '#fff', 500); jauge(.03 + .97 * eo(p(lt, .65, 1.2)), 1, t); });
    }
  },
  // deuxième round : Kaï en garde avec aura, Brutus transpire
  round2(s, lt, t, d) {
    place(K, KP[0], KP[2], RY_K, KP[1]); place(B, BP[0], BP[2], RY_B, BP[1]); pose(K, 'garde', t); pose(B, 'garde', t); auraSet(K, lt < .78 ? .6 : 1, t); setFace(K, 'confiant'); setFace(B, 'choc');
    if (lt < .78) { voix(s, t); const k = p(lt, 0, .78); camVers(K, 1.9 - k * .5, .1, -.3, 32, -.25); }
    else { const hk = tete(K), hb = tete(B); const k = p(lt, .78, d); camSet(hk.x + .5, hk.y + .1, hk.z - .2 - .2 * k, hb.x, hb.y - .1, hb.z, 32); S2D.push(() => { const [x, y] = ecranP(hb); ono('GLUPS', x - 170, y - 230, p(lt, .8, d + .3), 100, '#7fd0ff', -.2); }); }
  },
  // « Impossible ! » → coup unique → Brutus s'envole
  ko(s, lt, t, d) {
    place(K, KP[0], KP[2], RY_K, KP[1]); place(B, BP[0], BP[2], RY_B, BP[1]); auraSet(K, 1, t);
    if (lt < .9) { pose(B, 'garde', t); pose(K, 'garde', t); setFace(B, 'choc'); voix(s, t); const k = p(lt, 0, .9); camVers(B, 1.7 - k * .4, -.15, -.1, 32, -.1); secousse(.15); }
    else if (lt < 1.12) { const k = p(lt, .9, 1.12); const pk = L3(KP, L3(KP, BP, .62), eo(k)); place(K, pk[0], pk[2], RY_K, pk[1]); poseMix(K, 'garde', 'coup', eo(k), t); pose(B, 'garde'); setFace(K, 'colere', 'grand'); setFace(B, 'choc', 'grand');
      const M = L3(KP, BP, .5); camSet(M[0] + Math.cos(RY_K) * 4.4, 2.1, M[2] - Math.sin(RY_K) * 4.4, M[0], 1.85, M[2], 40);
      S2D.push(() => vitesse(540, 820, .7, Math.floor(t * 30) * 13, '#000', 300)); }
    else if (lt < 1.28) { const pk = L3(KP, BP, .62); place(K, pk[0], pk[2], RY_K, pk[1]); pose(K, 'coup'); pose(B, 'etale'); setFace(B, 'choc', 'grand'); IMPACT = lt < 1.2 ? 1 : 2; secousse(1.2);
      const h = tete(B); camSet(h.x + 1.6, h.y - .2, h.z + .3, h.x, h.y - .3, h.z, 44); S2D.push(() => { vitesse(540, 820, 1, 23, IMPACT === 1 ? '#000' : '#fff', 200); ono('BOOM !', 540, 760, p(lt, 1.12, 1.6), 320, '#ff8a2a', .12); }); }
    else { const k = p(lt, 1.28, d); const pk = L3(KP, BP, .62); place(K, pk[0], pk[2], RY_K, pk[1]); pose(K, 'coup');
      const pb = [BP[0] + Math.sin(RY_K) * 30 * eo(k), BP[1] + 28 * eo(k), BP[2] + Math.cos(RY_K) * 30 * eo(k)]; place(B, pb[0], pb[2], RY_B, pb[1]); pose(B, 'vol', t); setFace(B, 'etoiles', 'grand'); B.g.rotation.x = t * 9;
      fumeeEtat(FUM_CIEL, k * 1.2); camSet(pk[0] - 2.5, 1.0, pk[2] - 3.2, BP[0] + 3, 5 + 6 * k, BP[2] + 6, 50); secousse(.3 * (1 - k));
      const hb = tete(B); S2D.push(() => { const [x, y] = ecranP(hb); if (k > .72) etoile(x, y, 90 * Math.sin(Math.PI * p(k, .72, 1)), '#fff', k * 8); }); }
  },
  // Brutus K.O. dans son cratère : « C'est quoi ton secret ?! »
  secret(s, lt, t, d) {
    cratere.visible = true; place(B, 2.2, 4, -2.6, .9); pose(B, 'assis', t); setFace(B, 'etoiles'); voix(s, t); place(K, .4, 1.6, .9, .9); pose(K, 'debout'); setFace(K, 'confiant'); auraSet(K, .35, t);
    const k = p(lt, 0, d); camVers(B, 2.4 - k * .5, -.35, .15, 34, -.15);
    S2D.push(() => { const [x, y] = ecran(B.hd, .3); for (let i = 0; i < 4; i++) { const a = t * 5 + i * 1.57; etoile(x + Math.cos(a) * 170, y - 40 + Math.sin(a) * 50, 34, '#FFE135', t * 4); } });
  },
  // la réponse : Kaï montre son Nuvely
  reponse(s, lt, t, d) {
    place(K, 0, 0, 0, .9); pose(K, 'tient', t); setFace(K, 'confiant'); voix(s, t); auraSet(K, .25, t);
    NUV.visible = true; NUV.position.set(0, 2.38, .42); NUV.rotation.set(1.2, 0, 0);
    if (lt < 1.3) { const k = p(lt, 0, 1.3); camVers(K, 2.4 - k * .3, .15, -.35, 32, -.3); }
    else { const k = p(lt, 1.3, d); camSet(.2, 2.75, 2.7 - k * .4, 0, 2.55, .4, 32); S2D.push(() => { eclats(540, 860, p(lt, 1.35, d), 9, 380, 11); }); }
  },
  // prix : le Nuvely flotte dans son aura
  prix(s, lt, t, d) {
    s.capY = 330; place(K, -1.6, -1.8, .5, .9); pose(K, 'pouce', t); setFace(K, 'joie'); auraSet(K, .5, t);
    NUV.visible = true; const f = Math.sin(t * 2) * .05; NUV.position.set(.35, 1.75 + f, 1.0); NUV.rotation.set(.55, -.35 + Math.sin(t * .8) * .25, 0);
    camSet(.35, 2.05, 3.9 - p(lt, 0, d) * .3, .35, 1.74, 1.0, 34);
    S2D.push(() => { eclats(540, 760, (lt * .5) % 1, 9, 420, Math.floor(lt * .5) * 7); priceCard(lt); });
  },
};
