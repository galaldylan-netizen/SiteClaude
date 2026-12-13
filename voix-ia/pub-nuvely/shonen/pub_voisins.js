// PUB « MÊME RUE, DEUX RÉVEILS » — Tom (oreiller plat) vs Kaï (Nuvely), en écran partagé.
const SC = {
  split_reveil(s, lt, t, d) {
    const v0 = s.voixAt - s.start; let pTom, pKai;
    SPLIT = [() => { chambreLum(CHT, 'matin'); coucher(TOM, CHT, OR_PLAT, .02); setFace(TOM, 'zombie', lt < 1.2 ? 'grand' : 'ferme'); sonne(CHT, t, 1); TOM.g.rotation.z = Math.sin(t * 3) * .05;
        camSet(340 + 1.7, 1.55, -1.1, 340 + .35, .75, -2.45, 34); pTom = ecranM(CHT.userData.reveil, .3); },
      () => { chambreLum(CHK, 'matin'); coucher(K, CHK, NUV); setFace(K, lt < .9 ? 'dort' : 'confiant', 'ferme'); sonne(CHK, t, lt < .9 ? 1 : 0);
        camSet(300 + 1.7, 1.55, -1.1, 300 + .35, .75, -2.45, 34); pKai = ecranM(K.hd, .1); }];
    S2D.push(() => { splitBande('TOM', 'KAÏ'); hook(['Même nuit…', 'deux réveils très différents'], p(lt, .05, .4) * (1 - p(lt, 3.6, 3.8)));
      ono('DRING !', pTom[0] - 120, pTom[1] + 60, (lt % 1.1) / 1.1, 120, '#fff', -.1); if (lt < .9) ono('DRING !', 700, 1380, lt / .9, 110, '#fff', .1); eclats(pKai[0], pKai[1], p(lt, .9, 2.4), 8, 260, 3); });
  },
  tom_paf(s, lt, t, d) {
    chambreLum(CHT, 'matin'); coucher(TOM, CHT, OR_PLAT, .02); voix(s, t); setFace(TOM, 'zombie', TOM.bo);
    const tc = 1.95; // chute du lit
    if (lt < .45) { const k = p(lt, 0, .32); TOM.bras[1].sh.rotation.set(-2.9 + k * 1.3, 0, .5); sonne(CHT, t, 1); }
    else if (lt < tc) { const r = CHT.userData.reveil; r.scale.set(1.25, .45, 1.25); r.position.y = .52; TOM.bras[1].sh.rotation.set(-1.5, 0, .5); }
    else { const k = eio(p(lt, tc, tc + .4)); const r = CHT.userData.reveil; r.scale.set(1.25, .45, 1.25); r.position.y = .52; CHT.userData.couette.position.x = k * .4;
      TOM.g.position.set(340 + 1.0 + k * .5, .74 - k * .58, -.62); TOM.g.rotation.set(-Math.PI / 2 + .02, 0, -k * 1.4); setFace(TOM, 'choc', 'grand'); if (lt > tc + .4) secousse(1 - p(lt, tc + .4, tc + .8)); }
    camSet(340 + 2.6, 1.7, .2, 340 + .5, .7, -1.9, 38);
    const pr = ecran(CHT.userData.reveil, .25); S2D.push(() => { ono('PAF !', pr[0] - 40, pr[1] - 60, p(lt, .3, 1.1), 170, '#FFE135', -.15); ono('BOUM !', 620, 980, p(lt, tc + .35, tc + 1.0), 230, '#ff8a2a', .1); });
  },
  oreillers(s, lt, t, d) {
    const v0 = s.voixAt - s.start, tk = v0 + 2.75;
    SPLIT = [() => { chambreLum(CHT, 'matin'); OR_PLAT.visible = true; OR_PLAT.position.set(340, .56, -2.62); CHT.userData.couette.visible = false; const k = p(lt, 0, d);
        camSet(340 + .1, 1.25 - k * .1, -1.6, 340, .58, -2.62, 32); },
      () => { chambreLum(CHK, 'matin'); NUV.visible = true; NUV.position.set(300, .56, -2.62); NUV.rotation.y = .3 + p(lt, 0, d) * .4; CHK.userData.couette.visible = false; CHK.userData.lampe.intensity = 1;
        camSet(300 + .1, 1.25, -1.6, 300, .62, -2.62, 32); }];
    s.capY = 1480; S2D.push(() => { splitBande('TOM', 'KAÏ'); verdict('TOUT PLAT', false, 540, 300, p(lt, v0 + .7, v0 + 1.3)); verdict('NUVELY', true, 540, 1730, p(lt, tk, tk + .6)); if (lt > tk) eclats(540, 1300, p(lt, tk, d), 8, 330, 9); });
  },
  bonk(s, lt, t, d) {
    villeLum('jour'); const tb = 2.0, LX = VX - 5; // le lampadaire
    const xt = Math.min(LX - .38, VX - 7.2 + lt * .95); place(TOM, xt, -4.35, Math.PI / 2, .2);
    if (lt < tb) { pose(TOM, 'zombie', t); setFace(TOM, 'zombie'); TOM.tete.rotation.y = lt > 1.2 ? -1.0 * p(lt, 1.2, 1.5) : 0; }
    else { pose(TOM, 'assis', t); setFace(TOM, 'etoiles'); TOM.g.position.x = LX - .7; TOM.g.rotation.y = Math.PI / 2 + .3; if (lt < tb + .4) secousse(1 - p(lt, tb, tb + .4)); }
    const xk = VX + 1.5 - lt * 2.4; place(K, xk, -5.75, -Math.PI / 2, .2); pose(K, 'court', t); setFace(K, 'joie'); voix(s, t);
    if (lt > .85 && lt < 2.3) { K.bras[1].sh.rotation.set(0, 0, 2.6); K.bras[1].cou.rotation.z = -.4 + Math.sin(t * 14) * .4; K.tete.rotation.y = -.8; }
    camSet(VX - 4.6, 1.6, .6, VX - 5.1, 1.35, -5.0, 40);
    S2D.push(() => { barreTete(TOM, .12, 1, t, .55); barreTete(K, 1, 1, t, .55);
      const [x, y] = ecran(TOM.hd, .2); ono('BONK !', x + 40, y - 120, p(lt, tb, tb + .8), 200, '#FFE135', -.12); if (lt > tb) for (let i = 0; i < 4; i++) { const a = t * 5 + i * 1.57; etoile(x + Math.cos(a) * 110, y - 30 + Math.sin(a) * 34, 26, '#FFE135', t * 4); } });
  },
  question(s, lt, t, d) {
    villeLum('jour'); const LX = VX - 5; place(TOM, LX - .7, -4.35, Math.PI / 2 + .6, .2); pose(TOM, 'assis', t); setFace(TOM, 'choc'); voix(s, t); TOM.bras[1].sh.rotation.set(-2.6, 0, .3); TOM.bras[1].cou.rotation.x = -1.2;
    place(K, LX + .5, -5.3, -Math.PI / 2 - .5, .2); pose(K, 'court', t * .6); setFace(K, 'confiant'); auraSet(K, .3, t);
    const k = p(lt, 0, d); camVers(TOM, 1.9 - k * .3, -.35, .25, 32, -.05);
    S2D.push(() => barreTete(TOM, .12, 1, t, .55));
  },
  reponse(s, lt, t, d) {
    const vf = s.voixAt - s.start + s.voixDur + .05;
    if (lt < vf) { villeLum('jour'); place(K, VX - 4.3, -5.3, .5, .2); pose(K, 'tient', t); setFace(K, 'confiant'); voix(s, t); auraSet(K, .3, t);
      NUV.visible = true; K.g.updateMatrixWorld(true); NUV.position.copy(new T.Vector3(0, 2.38, .42).applyMatrix4(K.g.matrixWorld)); NUV.rotation.set(1.2, .5, 0, 'YXZ'); NUV.rotation.set(0, .5, 0); NUV.rotateX(1.2);
      const k = p(lt, 0, vf); camVers(K, 2.6 - k * .3, .1, -.4, 32, -.35); S2D.push(() => eclats(540, 1000, p(lt, .3, vf), 8, 380, 4)); }
    else if (lt < vf + .72) planMaille(lt, vf, vf + .72); else planPapillon(lt, vf + .72, d);
  },
  prix(s, lt, t, d) { planPrix(s, lt, t, d, TOM); },
};
