// SHŌNEN — moteur d'images + surcouche 2D façon TikTok / manga (sous-titres, hook, onomatopées, lignes de vitesse, impact frame).
const out = document.getElementById('out'), o = out.getContext('2d');
const YC = 1180; // hauteur des sous-titres (au-dessus de la zone description TikTok)

// ---------- sous-titres mot à mot (Montserrat 900, contour noir, mots clés en jaune) ----------
function caption(s, t) {
  const words = (s.capw || s.cap).split(' ').filter(Boolean); let hi = false;
  const ws = words.map(w => { const a = w.startsWith('*') || hi; if (w.startsWith('*')) hi = true; if (/\*[.,!?…:]*$/.test(w)) hi = false; return [w.replace(/\*/g, ''), a]; });
  if (t < s.voixAt - .05 || t > s.voixAt + s.voixDur + .15) return;
  const segs = s.vseg || [[0, s.voixDur]], tot = segs.reduce((a, [x, y]) => a + y - x, 0), rt = t - s.voixAt;
  let el = 0; for (const [x, y] of segs) { if (rt >= y) el += y - x; else { if (rt > x) el += rt - x; break; } }
  const fr = Math.min(.9999, Math.max(0, el / tot)), totc = ws.reduce((a, [w]) => a + w.length + 1, 0);
  let acc = 0, idx = ws.length - 1, f0 = 0; for (let i = 0; i < ws.length; i++) { const dc = (ws[i][0].length + 1) / totc; if (fr < acc + dc) { idx = i; f0 = acc; break; } acc += dc; }
  const [w, a] = ws[idx], k = back(cl((fr - f0) * tot / .1));
  o.save(); o.translate(W / 2, s.capY || YC); o.rotate(a ? -.03 : 0); o.scale(k, k); o.font = '900 96px MS'; o.textAlign = 'center'; o.textBaseline = 'middle'; o.lineJoin = 'round';
  const txt = w.toUpperCase(), fit = Math.min(1, 940 / o.measureText(txt).width); o.scale(fit, fit);
  o.lineWidth = 26; o.strokeStyle = '#000'; o.strokeText(txt, 0, 0); o.fillStyle = '#FFE135'; o.fillText(txt, 0, 0); o.restore(); // tout en jaune (retour Dylan : capte l'attention)
}
// ---------- hook en haut (style texte natif TikTok : bandeaux blancs) ----------
function hook(lignes, k) { if (k <= 0) return; o.save(); o.font = '900 60px MS'; o.textAlign = 'center'; o.textBaseline = 'middle';
  lignes.forEach((l, i) => { const kk = back(cl(k * 1.6 - i * .25)); if (kk <= 0) return; const w = o.measureText(l).width + 60, y = 300 + i * 104;
    o.save(); o.translate(W / 2, y); o.scale(kk, kk); o.fillStyle = '#fff'; o.beginPath(); o.roundRect(-w / 2, -48, w, 96, 20); o.fill(); o.fillStyle = '#111'; o.fillText(l, 0, 3); o.restore(); }); o.restore(); }
// ---------- onomatopée manga (Bangers) ----------
function ono(txt, x, y, k, taille = 220, col = '#FFE135', rot = -.12) { if (k <= 0 || k > 1) return; const sc = k < .25 ? back(k / .25) : 1 + .08 * (k - .25), al = k > .8 ? (1 - k) / .2 : 1;
  o.save(); o.globalAlpha = cl(al); o.translate(x, y); o.rotate(rot); o.scale(sc, sc); o.font = `${taille}px BG`; o.textAlign = 'center'; o.textBaseline = 'middle'; o.lineJoin = 'round';
  o.lineWidth = taille * .2; o.strokeStyle = '#000'; o.strokeText(txt, 0, 0); o.lineWidth = taille * .08; o.strokeStyle = '#fff'; o.strokeText(txt, 0, 0); o.fillStyle = col; o.fillText(txt, 0, 0); o.restore(); }
// ---------- lignes de vitesse radiales ----------
function vitesse(cx, cy, k, seed, col = '#000', r0 = 380) { if (k <= 0) return; o.save(); o.globalAlpha = k; o.fillStyle = col;
  for (let i = 0; i < 90; i++) { const a = rnd(i * 7 + seed) * 6.283, ww = .004 + rnd(i * 13 + seed) * .012, r = r0 + rnd(i * 3 + seed) * 260;
    o.beginPath(); o.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); o.lineTo(cx + Math.cos(a - ww) * 2400, cy + Math.sin(a - ww) * 2400); o.lineTo(cx + Math.cos(a + ww) * 2400, cy + Math.sin(a + ww) * 2400); o.fill(); } o.restore(); }
// ---------- jauge d'énergie (code jeu vidéo) ----------
function jauge(v, k, t) { if (k <= 0) return; const x = 120, y = 300, w = 840, bas = v < .2; o.save(); o.globalAlpha = cl(k * 3);
  o.font = '64px BG'; o.textBaseline = 'middle'; o.lineJoin = 'round'; o.lineWidth = 12; o.strokeStyle = '#000'; o.strokeText('ÉNERGIE', x, y - 60); o.fillStyle = '#fff'; o.fillText('ÉNERGIE', x, y - 60);
  const pc = Math.round(v * 100) + '%'; o.textAlign = 'right'; o.strokeText(pc, x + w, y - 60); o.fillStyle = bas ? (Math.sin(t * 18) > 0 ? '#ff3b3b' : '#fff') : '#5dff6a'; o.fillText(pc, x + w, y - 60);
  o.fillStyle = '#000'; o.beginPath(); o.roundRect(x - 8, y - 8, w + 16, 66, 20); o.fill(); o.fillStyle = '#3a3a3a'; o.beginPath(); o.roundRect(x, y, w, 50, 14); o.fill();
  const g = o.createLinearGradient(x, 0, x + w, 0); if (bas) { g.addColorStop(0, '#ff2a2a'); g.addColorStop(1, '#ff8a2a'); } else { g.addColorStop(0, '#2affb8'); g.addColorStop(1, '#5dff6a'); }
  o.fillStyle = g; o.beginPath(); o.roundRect(x, y, Math.max(16, w * v), 50, 14); o.fill(); o.fillStyle = 'rgba(255,255,255,.35)'; o.fillRect(x + 8, y + 8, Math.max(0, w * v - 16), 10); o.restore(); }
// ---------- étincelles / étoiles 2D ----------
function etoile(x, y, r, col = '#fff', rot = 0) { o.save(); o.translate(x, y); o.rotate(rot); o.fillStyle = col; o.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, rr = i % 2 ? r * .22 : r; o.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } o.fill(); o.restore(); }
function eclats(cx, cy, k, n = 7, rad = 240, seed = 1) { if (k <= 0 || k >= 1) return; for (let i = 0; i < n; i++) { const a = rnd(i + seed) * 6.28, d = rad * (.5 + rnd(i * 3 + seed) * .7), ph = cl(k * 1.6 - rnd(i * 5 + seed) * .6), s = Math.sin(Math.PI * ph);
  if (s > 0) etoile(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 34 * s, i % 2 ? '#fff' : '#FFE135', k * 3); } }
function zzz(x, y, t) { for (let i = 0; i < 3; i++) { const ph = (t * .7 + i / 3) % 1; o.save(); o.globalAlpha = Math.sin(Math.PI * ph); o.font = `${70 + ph * 60}px BG`; o.lineWidth = 12; o.strokeStyle = '#1a1022'; o.lineJoin = 'round'; o.textAlign = 'center';
  const xx = x + ph * 160 + Math.sin(ph * 9) * 20, yy = y - ph * 260; o.strokeText('Z', xx, yy); o.fillStyle = '#bfe8ff'; o.fillText('Z', xx, yy); o.restore(); } }
function puce(txt, x, y, k) { if (k <= 0) return; const kk = back(cl(k)); o.save(); o.translate(x, y); o.scale(kk, kk); o.font = '900 52px MS'; o.textAlign = 'center'; o.textBaseline = 'middle'; const w = o.measureText(txt).width + 60;
  o.fillStyle = '#000'; o.beginPath(); o.roundRect(-w / 2 - 6, -44, w + 12, 88, 44); o.fill(); o.fillStyle = '#fff'; o.beginPath(); o.roundRect(-w / 2, -38, w, 76, 38); o.fill(); o.fillStyle = '#111'; o.fillText(txt, 0, 3); o.restore(); }
// ---------- carte prix ----------
function priceCard(lt) {
  const k = back(p(lt, .15, .5)); if (k <= 0) return; o.save(); o.translate(W / 2, 1300); o.rotate(-.03); o.scale(k, k);
  o.fillStyle = '#000'; o.beginPath(); o.roundRect(-410, -200, 820, 400, 36); o.fill(); o.fillStyle = '#FFE135'; o.beginPath(); o.roundRect(-396, -186, 792, 372, 28); o.fill();
  o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillStyle = '#6a5a1a'; o.font = '900 64px MS'; o.fillText('59,90.-', 0, -105);
  const sk = p(lt, .5, .8); o.strokeStyle = '#e8323c'; o.lineWidth = 10; o.beginPath(); o.moveTo(-135, -100); o.lineTo(-135 + 270 * sk, -112); o.stroke();
  const k2 = back(p(lt, .7, 1.1)); o.save(); o.translate(0, 25); o.scale(k2, k2); o.font = '190px BG'; o.lineJoin = 'round'; o.lineWidth = 22; o.strokeStyle = '#000'; o.strokeText('39,90.-', 0, 0); o.fillStyle = '#e8323c'; o.fillText('39,90.-', 0, 0); o.restore();
  o.globalAlpha = p(lt, 1.0, 1.3); o.fillStyle = '#111'; o.font = '900 36px MS'; o.fillText('90 nuits d’essai · Livraison offerte', 0, 140); o.restore();
  const bk = back(p(lt, 1.4, 1.8)); if (bk > 0) { const pu = 1 + .04 * Math.sin(lt * 7); o.save(); o.translate(W / 2, 1625); o.scale(bk * pu, bk * pu); o.fillStyle = '#000'; o.beginPath(); o.roundRect(-330, -66, 660, 132, 66); o.fill();
    o.fillStyle = '#e8323c'; o.beginPath(); o.roundRect(-320, -56, 640, 112, 56); o.fill(); o.fillStyle = '#fff'; o.font = '900 56px MS'; o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillText('LIEN EN BIO ↓', 0, 4); o.restore(); }
}


// ---------- outils « comparatif » ----------
// barre d'énergie au-dessus d'une tête (HUD jeu vidéo)
function barreTete(c, v, k = 1, t = 0, dy = .55, pos) { if (k <= 0) return; const [x, y, ok] = pos || ecran(c.hd, dy); if (ok === false) return; const w = 230, bas = v < .3; o.save(); o.globalAlpha = cl(k * 3); o.translate(x, y);
  o.fillStyle = '#000'; o.beginPath(); o.roundRect(-w / 2 - 6, -20, w + 12, 40, 14); o.fill(); o.fillStyle = '#444'; o.beginPath(); o.roundRect(-w / 2, -14, w, 28, 10); o.fill();
  o.fillStyle = bas ? (Math.sin(t * 16) > 0 ? '#ff2a2a' : '#ff7a2a') : '#3dff7a'; o.beginPath(); o.roundRect(-w / 2, -14, Math.max(12, w * v), 28, 10); o.fill();
  o.font = '44px BG'; o.textAlign = 'center'; o.lineJoin = 'round'; o.lineWidth = 9; o.strokeStyle = '#000'; const txt = Math.round(v * 100) + '%'; o.strokeText(txt, 0, -32); o.fillStyle = bas ? '#ff5a5a' : '#5dff8a'; o.fillText(txt, 0, -32); o.restore(); }
// tampon ✗ / ✓ (verdict sur un oreiller)
function verdict(txt, bon, x, y, k) { if (k <= 0) return; const sc = k < .3 ? 1 + 1.2 * (1 - eo(k / .3)) : 1; o.save(); o.translate(x, y); o.rotate(bon ? -.06 : .08); o.scale(sc, sc); o.globalAlpha = cl(k * 4);
  const col = bon ? '#1fc46a' : '#ff2a3a'; o.font = '900 74px MS'; const w = o.measureText(txt).width + 170; o.fillStyle = '#fff'; o.beginPath(); o.roundRect(-w / 2, -64, w, 128, 24); o.fill(); o.lineWidth = 12; o.strokeStyle = col; o.stroke();
  o.strokeStyle = col; o.lineWidth = 16; o.lineCap = 'round'; o.beginPath(); const ix = -w / 2 + 70; if (bon) { o.moveTo(ix - 26, 2); o.lineTo(ix - 6, 24); o.lineTo(ix + 30, -26); } else { o.moveTo(ix - 24, -24); o.lineTo(ix + 24, 24); o.moveTo(ix + 24, -24); o.lineTo(ix - 24, 24); } o.stroke();
  o.fillStyle = col; o.textAlign = 'left'; o.textBaseline = 'middle'; o.fillText(txt, ix + 50, 4); o.restore(); }
// horloge numérique (time-lapse de la nuit)
function horloge(min, x, y, k, rouge) { if (k <= 0) return; const kk = back(cl(k * 3)); const h = Math.floor(min / 60) % 24, m = Math.floor(min % 60); const txt = String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
  o.save(); o.translate(x, y); o.scale(kk, kk); o.fillStyle = '#000'; o.beginPath(); o.roundRect(-230, -95, 460, 190, 34); o.fill(); o.fillStyle = '#16161f'; o.beginPath(); o.roundRect(-214, -79, 428, 158, 24); o.fill();
  o.font = '150px BG'; o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillStyle = rouge ? '#ff3b3b' : '#5dff8a'; o.shadowColor = o.fillStyle; o.shadowBlur = 30; o.fillText(txt, 0, 8); o.restore(); }
// carte de transition (« LE LENDEMAIN », « NUIT 1 »…)
function carte(txt, sous, k, fond = '#FFE135') { if (k <= 0 || k >= 1) return; const a = k < .15 ? eo(k / .15) : k > .85 ? 1 - eo((k - .85) / .15) : 1; o.save(); o.globalAlpha = 1;
  o.fillStyle = fond; o.beginPath(); o.moveTo(0, 760 - 260 * a); o.lineTo(W, 700 - 260 * a); o.lineTo(W, 1220 + 260 * a); o.lineTo(0, 1160 + 260 * a); o.closePath(); o.globalAlpha = a; o.fill();
  o.translate(W / 2, 960); o.rotate(-.06); o.font = '170px BG'; o.textAlign = 'center'; o.textBaseline = 'middle'; o.lineJoin = 'round'; o.lineWidth = 26; o.strokeStyle = '#000'; o.strokeText(txt, 0, -20); o.fillStyle = '#fff'; o.fillText(txt, 0, -20);
  if (sous) { o.font = '900 56px MS'; o.fillStyle = '#000'; o.fillText(sous, 0, 110); } o.restore(); }
// souvenir / flashback : teinte + bord ondulé
function souvenir(k) { if (k <= 0) return; o.save(); o.globalAlpha = .28 * k; o.fillStyle = '#ffb3e0'; o.fillRect(0, 0, W, H); o.globalAlpha = k; const g = o.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .62); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,.95)'); o.fillStyle = g; o.fillRect(0, 0, W, H);
  o.font = '900 46px MS'; o.textAlign = 'center'; o.fillStyle = '#7b4fd6'; o.fillText('· LA NUIT DERNIÈRE ·', W / 2, 230); o.restore(); }
function coeurs(cx, cy, k) { if (k <= 0 || k >= 1) return; for (let i = 0; i < 5; i++) { const ph = cl(k * 1.4 - i * .08), x = cx + (rnd(i * 3) - .5) * 300, y = cy - ph * 300 - rnd(i) * 60, r = 26 + rnd(i * 5) * 16; if (ph <= 0) continue;
  o.save(); o.globalAlpha = Math.sin(Math.PI * ph); o.translate(x, y); o.fillStyle = '#ff3b6b'; o.strokeStyle = '#000'; o.lineWidth = 6; o.beginPath(); o.moveTo(0, r * .9); o.bezierCurveTo(-r * 1.6, -r * .2, -r * .6, -r * 1.3, 0, -r * .4); o.bezierCurveTo(r * .6, -r * 1.3, r * 1.6, -r * .2, 0, r * .9); o.fill(); o.stroke(); o.restore(); } }
// tableau des scores final
function score(lt) { const k = back(p(lt, 0, .35)); if (k <= 0) return; o.save(); o.translate(W / 2, 560); o.scale(k, k); o.fillStyle = '#000'; o.beginPath(); o.roundRect(-430, -150, 860, 300, 34); o.fill(); o.fillStyle = '#fff'; o.beginPath(); o.roundRect(-418, -138, 836, 276, 26); o.fill();
  o.textAlign = 'center'; o.textBaseline = 'middle'; o.font = '900 48px MS'; o.fillStyle = '#111'; o.fillText('NUIT 1', -210, -80); o.fillText('NUIT 2', 210, -80); o.font = '130px BG';
  o.fillStyle = '#ff2a3a'; o.globalAlpha = p(lt, .3, .5); o.fillText('3/10', -210, 40); o.fillStyle = '#1fc46a'; o.globalAlpha = p(lt, .6, .8); o.fillText('10/10', 210, 40); o.globalAlpha = 1; o.fillStyle = '#111'; o.fillRect(-3, -120, 6, 240); o.restore(); }
// écran partagé : étiquettes au milieu
function splitBande(haut, bas, cH = '#ff8a2a', cB = '#1fb0a6') { o.save(); o.fillStyle = '#000'; o.fillRect(0, 952, W, 16); o.font = '64px BG'; o.textBaseline = 'middle'; o.lineJoin = 'round';
  const tag = (txt, y, col) => { const w = o.measureText(txt).width + 50; o.fillStyle = '#000'; o.beginPath(); o.roundRect(40, y - 44, w + 12, 88, 18); o.fill(); o.fillStyle = col; o.beginPath(); o.roundRect(46, y - 38, w, 76, 14); o.fill(); o.fillStyle = '#fff'; o.fillText(txt, 71, y + 3); };
  tag(haut, 890, cH); tag(bas, 1030, cB); o.restore(); }

// ---------- caméra ----------
// DÉZOOM global (retour Dylan : « trop zoomé » une fois posté) : champ de vision élargi de 65 % pour tous les plans.
window.DEZOOM = window.DEZOOM || 1.65;
function camSet(px, py, pz, lx, ly, lz, fov = 38) { fov = Math.min(80, 2 * Math.atan(Math.tan(fov * Math.PI / 360) * DEZOOM) * 180 / Math.PI); if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); } cam.up.set(0, 1, 0); cam.position.set(px, py, pz); cam.lookAt(lx, ly, lz); }
const VT = new T.Vector3();
function tete(c) { c.hd.updateMatrixWorld(true); return c.hd.getWorldPosition(new T.Vector3()); }
function camVers(c, dist, a = 0, dy = 0, fov = 32, ly = 0) { c.g.updateMatrixWorld(true); const h = tete(c), ry = c.g.rotation.y + a; camSet(h.x + Math.sin(ry) * dist, h.y + dy, h.z + Math.cos(ry) * dist, h.x, h.y + ly, h.z, fov); }
let SHAKE = 0; function secousse(k) { SHAKE = Math.max(SHAKE, k); }
const L3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
function voix(s, t) { const c = P[s.who]; if (!c || !s.env) return; const i = Math.floor((t - s.voixAt) * 30); parle(c, i >= 0 && i < s.env.length ? s.env[i] : 0); }
const V3 = new T.Vector3();
function ecran(obj, dy = 0) { cam.updateMatrixWorld(); obj.updateMatrixWorld(true); V3.setFromMatrixPosition(obj.matrixWorld); V3.y += dy; V3.project(cam); return [(V3.x + 1) / 2 * W, (1 - V3.y) / 2 * H, V3.z < 1]; }
function ecranP(v) { cam.updateMatrixWorld(); V3.copy(v).project(cam); return [(V3.x + 1) / 2 * W, (1 - V3.y) / 2 * H]; }

// ---------- moteur d'images ----------
window.LOOK = Object.assign({ sat: 1.12, contraste: 1.05, ss: 1.5 }, window.LOOK || {});
let TL, DUREE, S2D = [], IMPACT = 0, SPLIT = null, MOITIE = -1;
// projection écran valable aussi dans une moitié d'écran partagé (à appeler juste après camSet)
function ecranM(obj, dy = 0) { cam.updateMatrixWorld(); obj.updateMatrixWorld(true); V3.setFromMatrixPosition(obj.matrixWorld); V3.y += dy; V3.project(cam); if (MOITIE < 0) return [(V3.x + 1) / 2 * W, (1 - V3.y) / 2 * H]; return [(V3.x + 1) / 2 * W, (1 - V3.y) / 2 * H / 2 + MOITIE * H / 2]; }
window.setup = async (tl) => { TL = tl; DUREE = tl[tl.length - 1].end; window.DUREE = DUREE; if (LOOK.ss !== 1) R.setSize(W * LOOK.ss, H * LOOK.ss, false); };
window.frame = (t, q = .92) => {
  const i = TL.findIndex(x => t < x.end), s = TL[i < 0 ? TL.length - 1 : i], lt = t - s.start, d = s.end - s.start;
  S2D = []; SHAKE = 0; IMPACT = 0; SPLIT = null; MOITIE = -1; s.capY = YC; prep(t); SC[s.sc](s, lt, t, d);
  if (SHAKE > 0) { const a = SHAKE * .12; cam.position.x += (rnd(t * 91) - .5) * a; cam.position.y += (rnd(t * 57) - .5) * a; cam.position.z += (rnd(t * 33) - .5) * a; }
  if (SPLIT) { const sz = R.getSize(new T.Vector2()), hh = sz.y / 2; R.setScissorTest(true);
    SPLIT.forEach((f, k) => { cam.aspect = W / (H / 2); cam.updateProjectionMatrix(); MOITIE = k; f(); cam.updateProjectionMatrix(); const y = k === 0 ? hh : 0; R.setViewport(0, y, sz.x, hh); R.setScissor(0, y, sz.x, hh); R.render(scene, cam); });
    R.setScissorTest(false); R.setViewport(0, 0, sz.x, sz.y); cam.aspect = W / H; cam.updateProjectionMatrix(); MOITIE = -1; }
  else R.render(scene, cam);
  o.save(); o.imageSmoothingQuality = 'high';
  if (IMPACT) o.filter = IMPACT === 1 ? 'grayscale(1) contrast(6) invert(1)' : 'grayscale(1) contrast(6)'; else if (LOOK.sat !== 1 || LOOK.contraste !== 1) o.filter = `saturate(${LOOK.sat}) contrast(${LOOK.contraste})`;
  o.drawImage(R.domElement, 0, 0, W, H); o.restore();
  S2D.forEach(f => f()); if (!IMPACT) caption(s, t);
  const f = 1 - p(lt, 0, .06); if (f > 0 && s.start > 0 && !s.sansFlash) { o.fillStyle = `rgba(255,255,255,${.5 * f})`; o.fillRect(0, 0, W, H); }
  return out.toDataURL('image/jpeg', q);
};
