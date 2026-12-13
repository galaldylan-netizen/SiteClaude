// PUB « L'ARRÊT DE BUS DE 7H12 » — tout le monde a mal dormi… sauf Kaï. Chacun raconte son oreiller.
const AX = VX + 13, AZ = -6.1; // devant l'abri de bus
const POS = { lea: [AX - 1.3, AZ, .15], gerard: [AX, AZ - .2, 0], tom: [AX + 1.25, AZ, -.15] };
function arretMonde(t, fatigues = true) {
  villeLum('jour'); [[LEA, 'lea', 0], [GER, 'gerard', 1.3], [TOM, 'tom', 2.4]].forEach(([c, k, ph]) => { const [x, z, ry] = POS[k]; place(c, x, z, ry, .2);
    if (fatigues) { avachi(c, t, ph); setFace(c, 'zombie'); } else { pose(c, 'etire', t); setFace(c, 'joie'); auraSet(c, .45, t + ph); } }); }
function flash(or, lt, a, txt) { chambreLum(CHT, 'matin'); or.visible = true; or.position.set(340, .56, -2.62); CHT.userData.couette.visible = false; const k = p(lt, a, a + 1.5);
  camSet(340 + .55, 1.15 - k * .1, -1.75, 340, .62, -2.62, 32); S2D.push(() => { souvenir(cl((lt - a) / .15)); verdict(txt, false, 540, 1500, p(lt, a + .15, a + .7)); }); }
function gros(c, s, t, lt, d, a = 0) { arretMonde(t); voix(s, t); setFace(c, 'zombie', c.bo); const k = p(lt, 0, d); camVers(c, 1.6 - k * .25, a, -.05, 32, -.05); S2D.push(() => barreTete(c, c === GER ? .12 : c === LEA ? .08 : .05, 1, t, .55)); }
const SC = {
  bus_hook(s, lt, t, d) {
    arretMonde(t); const ts = s.voixAt - s.start + 2.1; // « … sauf un »
    const kx = AX + 2.6 + 3.2 * (1 - eo(p(lt, ts, ts + .45))); place(K, kx, AZ + .1, -.25, .2); pose(K, lt < ts + .45 ? 'court' : 'pouce', t); setFace(K, 'confiant'); if (lt > ts) auraSet(K, .6, t);
    const k = p(lt, 0, ts); camSet(AX + .6 + k * .5, 1.9, AZ + 6.2 - k * 1.6, AX + .4 + k * .6, 1.5, AZ, 38);
    S2D.push(() => { hook(['Ils ont tous mal dormi…', '…sauf un.'], p(lt, .05, .4) * (1 - p(lt, 3.6, 3.9)));
      barreTete(LEA, .08, 1, t); barreTete(GER, .12, 1, t); barreTete(TOM, .05, 1, t); if (lt > ts) { barreTete(K, 1, p(lt, ts, ts + .2), t); const [x, y] = ecran(K.hd, .2); eclats(x, y, p(lt, ts + .2, ts + 1.4), 8, 260, 2); ono('DING !', x, y - 260, p(lt, ts + .3, ts + 1.2), 130, '#5dff8a', .1); } });
  },
  lea_or(s, lt, t, d) { const a = s.voixAt - s.start + 1.15; if (lt < a) gros(LEA, s, t, lt, a, .2); else flash(OR_HAUT, lt, a, 'TROP HAUT'); },
  gerard_or(s, lt, t, d) { const a = s.voixAt - s.start + 1.1; if (lt < a) gros(GER, s, t, lt, a, -.1); else flash(OR_PLAT, lt, a, 'TOUT PLAT'); },
  tom_or(s, lt, t, d) { const a = s.voixAt - s.start + .7; if (lt < a) gros(TOM, s, t, lt, a, -.2); else flash(OR_BOSSES, lt, a, 'PLEIN DE BOSSES'); },
  kai_or(s, lt, t, d) {
    const v0 = s.voixAt - s.start, a = v0 + 1.1, b = s.voixAt - s.start + s.voixDur + .35;
    if (lt < a) { arretMonde(t); place(K, AX + 2.6, AZ + .1, -.25, .2); pose(K, 'pouce', t); setFace(K, 'confiant'); voix(s, t); auraSet(K, .4, t); [LEA, GER, TOM].forEach(c => c.tete.rotation.y = .7);
      const k = p(lt, 0, a); camVers(K, 1.7 - k * .2, .1, -.1, 32, -.1); S2D.push(() => barreTete(K, 1, 1, t)); }
    else if (lt < b) { planPapillon(lt, a, b); S2D.push(() => verdict('NUVELY', true, 540, 300, p(lt, a + .1, a + .6))); }
    else planMaille(lt, b, d);
  },
  lendemain(s, lt, t, d) {
    arretMonde(t, false); place(K, AX + 2.6, AZ + .1, -.25, .2); pose(K, 'pouce', t); setFace(K, 'joie'); auraSet(K, .5, t);
    BUS.visible = true; BUS.position.set(AX - 40 + 38 * eo(p(lt, .9, d)), .02, 1.9);
    const k = p(lt, 0, d); camSet(AX + 1.2, 2.1, AZ + 7 - k * 1.2, AX + .6, 1.5, AZ, 40);
    S2D.push(() => { carte('LE LENDEMAIN', '7h12 · même arrêt', p(lt, 0, 1.25)); if (lt > 1.0) { barreTete(LEA, 1, 1, t); barreTete(GER, 1, 1, t); barreTete(TOM, 1, 1, t); barreTete(K, 1, 1, t); eclats(540, 900, p(lt, 1.1, d), 10, 450, 6); } });
  },
  tous(s, lt, t, d) {
    arretMonde(t, false); [LEA, GER, TOM].forEach((c, i) => { pose(c, 'brandit', t, i); }); voix(s, t); setFace(LEA, 'joie', LEA.bo);
    place(K, AX + 2.6, AZ + .1, -.25, .2); pose(K, 'brandit', t); setFace(K, 'joie'); auraSet(K, .5, t);
    BUS.visible = true; BUS.position.set(AX - 2, .02, 1.9); const k = p(lt, 0, d); camSet(AX + .5, 1.7, AZ + 4.8 - k * .6, AX + .5, 1.7, AZ, 40);
    S2D.push(() => { coeurs(540, 900, p(lt, .1, d)); eclats(540, 800, p(lt, 0, d), 10, 450, 8); });
  },
  prix(s, lt, t, d) { planPrix(s, lt, t, d, LEA); },
};
