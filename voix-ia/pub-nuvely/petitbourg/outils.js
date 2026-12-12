// PETITBOURG — outils communs : surcouche 2D, sous-titres, éclairages, moteur d'images.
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

// ---------- moteur d'images ----------
// LOOK : réglages d'image. flou = ancien effet maquette (ép. 1 seulement), sat/contraste = couleurs vives, ss = suréchantillonnage (netteté).
window.LOOK = Object.assign({ flou: false, sat: 1.0, contraste: 1.0, chaud: .05, vignette: .32, ss: 1 }, window.LOOK || {});
let TL, DUREE, S2D = [];
const V3 = new T.Vector3();
function ecran(obj, dy = 0) { obj.updateMatrixWorld(); V3.setFromMatrixPosition(obj.matrixWorld); V3.y += dy; V3.project(cam); return [(V3.x + 1) / 2 * W, (1 - V3.y) / 2 * H, V3.z < 1]; }
window.setup = async (tl) => { TL = tl; DUREE = tl[tl.length - 1].end; window.DUREE = DUREE; if (LOOK.ss !== 1) R.setSize(W * LOOK.ss, H * LOOK.ss, false); };
window.frame = (t, q = .92) => {
  const i = TL.findIndex(x => t < x.end), s = TL[i < 0 ? TL.length - 1 : i], lt = t - s.start, d = s.end - s.start;
  S2D = []; s.capY = 1300; prep(); SC[s.sc](s, lt, t, d); drapeau(t); eau(t);
  R.render(scene, cam);
  o.save(); o.imageSmoothingQuality = 'high'; if (LOOK.sat !== 1 || LOOK.contraste !== 1) o.filter = `saturate(${LOOK.sat}) contrast(${LOOK.contraste})`;
  o.drawImage(R.domElement, 0, 0, W, H); o.restore();
  if (LOOK.flou) { // effet maquette : flou au-dessus et au-dessous de la bande nette
    const fy = s.focus || 900, band = 260; fo.globalCompositeOperation = 'source-over'; fo.clearRect(0, 0, W, H); fo.filter = 'blur(7px)'; fo.drawImage(R.domElement, 0, 0, W, H); fo.filter = 'none';
    fo.globalCompositeOperation = 'destination-in'; const gm = fo.createLinearGradient(0, 0, 0, H);
    const a1 = cl((fy - band * 2.2) / H), a2 = cl((fy - band * .6) / H), a3 = cl((fy + band * .6) / H), a4 = cl((fy + band * 2.2) / H);
    gm.addColorStop(0, 'rgba(0,0,0,1)'); gm.addColorStop(a1, 'rgba(0,0,0,1)'); gm.addColorStop(a2, 'rgba(0,0,0,0)'); gm.addColorStop(a3, 'rgba(0,0,0,0)'); gm.addColorStop(a4, 'rgba(0,0,0,1)'); gm.addColorStop(1, 'rgba(0,0,0,1)');
    fo.fillStyle = gm; fo.fillRect(0, 0, W, H); o.drawImage(flou, 0, 0);
  }
  if (LOOK.chaud) { o.fillStyle = `rgba(255,200,140,${LOOK.chaud})`; o.fillRect(0, 0, W, H); }
  if (LOOK.vignette) { const g = o.createRadialGradient(W / 2, H / 2, H * .38, W / 2, H / 2, H * .78); g.addColorStop(0, 'rgba(40,25,10,0)'); g.addColorStop(1, `rgba(40,25,10,${LOOK.vignette})`); o.fillStyle = g; o.fillRect(0, 0, W, H); }
  S2D.forEach(f => f()); caption(s, t);
  const f = 1 - p(lt, 0, .08); if (f > 0 && s.start > 0) { o.fillStyle = `rgba(255,248,235,${.35 * f})`; o.fillRect(0, 0, W, H); }
  return out.toDataURL('image/jpeg', q);
};
