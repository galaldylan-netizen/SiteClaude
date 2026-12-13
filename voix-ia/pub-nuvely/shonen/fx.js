// SHŌNEN — effets 3D : aura (flammes d'énergie), fumée d'impact, cratère, ambiances lumineuses.
const AURA_VS = `uniform float uT; varying vec3 vN; varying vec3 vV; varying vec3 vP; void main(){ vec3 q = position; float an = atan(q.x, q.z); float up = smoothstep(-.1, 1., q.y);
  q.y += up * (.28 + .22 * sin(an * 5. + uT * 7.) + .12 * sin(an * 11. - uT * 11.)); q.xz *= 1. - .35 * smoothstep(.35, 1., q.y); vec4 wp = modelMatrix * vec4(q,1.); vP = position; vN = normalize(normalMatrix * normal); vec4 mv = viewMatrix * wp; vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`;
const AURA_FS = `uniform float uT; uniform float uK; uniform vec3 uC; varying vec3 vN; varying vec3 vV; varying vec3 vP;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
void main(){ float fr = pow(1. - abs(dot(vN, vV)), 1.6); float a = atan(vP.x, vP.z);
  float fl = n(vec2(a*3.5, vP.y*2.2 - uT*5.)) * .65 + n(vec2(a*9., vP.y*5. - uT*9.)) * .35;
  float top = smoothstep(1.05, .2, vP.y); float alpha = clamp(fr * fr * (.35 + fl) * 2.6 * top, 0., .9) * uK;
  vec3 col = mix(uC, vec3(1.), smoothstep(.6, 1., fl * fr)); gl_FragColor = vec4(col, alpha); }`;
function aura(c, col) { const g = new T.Group(); c.g.add(g); const L = [];
  for (const [sx, sy, sz, y] of [[.62, 1.25, .55, 1.0], [.78, 1.45, .7, 1.05]]) { const m = new T.Mesh(new T.SphereGeometry(1, 40, 24), new T.ShaderMaterial({ vertexShader: AURA_VS, fragmentShader: AURA_FS, uniforms: { uT: { value: 0 }, uK: { value: 0 }, uC: { value: new T.Color(col) } }, transparent: true, depthWrite: false, side: T.FrontSide }));
    m.scale.set(sx, sy, sz); m.position.y = y; m.renderOrder = 5; g.add(m); L.push(m); }
  const lum = new T.PointLight(col, 0, 6, 2); lum.position.y = 1.2; g.add(lum); g.userData = { L, lum }; c.aura = g; g.visible = false; return g; }
function auraSet(c, k, t) { const a = c.aura; a.visible = k > 0; a.userData.L.forEach((m, i) => { m.material.uniforms.uT.value = t + i * 1.7; m.material.uniforms.uK.value = k * (i ? .7 : 1) * (.85 + .15 * Math.sin(t * 23 + i)); }); a.userData.lum.intensity = k * 2.2; }
aura(P.kai, 0x3ad8ff); aura(P.brutus, 0xb04aff);

// fumée d'impact (boules toon qui gonflent puis disparaissent)
const FUMEES = []; function fumee(x, y, z, n = 10, taille = 1, seed = 1) { const g = new T.Group(); g.position.set(x, y, z); scene.add(g); g.userData.b = [];
  for (let i = 0; i < n; i++) { const m = new T.Mesh(new T.SphereGeometry(1, 16, 12), new T.MeshToonMaterial({ color: 0xf4ead8, gradientMap: GRAD, transparent: true })); g.add(m);
    m.userData = { d: new T.Vector3((rnd(i + seed) - .5) * 2, rnd(i * 3 + seed) * .9 + .1, (rnd(i * 7 + seed) - .5) * 2).normalize().multiplyScalar(taille * (1.2 + rnd(i * 5 + seed) * 1.6)), r: taille * (.35 + rnd(i * 11 + seed) * .45) }; g.userData.b.push(m); }
  g.visible = false; FUMEES.push(g); return g; }
function fumeeEtat(g, k) { g.visible = k > 0 && k < 1; if (!g.visible) return; const e = eo(k); g.userData.b.forEach(m => { m.position.copy(m.userData.d).multiplyScalar(e); m.scale.setScalar(m.userData.r * (.4 + 1.2 * e)); m.material.opacity = 1 - p(k, .55, 1); }); }
const FUM_ROC = fumee(-4.3, .9, -9.6, 12, 1.4, 3), FUM_CIEL = fumee(0, 2, 2, 8, .9, 9), FUM_CRAT = fumee(2.2, 1, 4, 10, 1, 17);

// cratère (Brutus retombe dedans)
const cratere = new T.Group(); cratere.position.set(2.2, .91, 4); scene.add(cratere);
{ const d = new T.Mesh(new T.CircleGeometry(1.5, 32), TM(0x6b4a2a)); d.rotation.x = -Math.PI / 2; cratere.add(d); const d2 = new T.Mesh(new T.CircleGeometry(1.1, 32), TM(0x4a3018)); d2.rotation.x = -Math.PI / 2; d2.position.y = .005; cratere.add(d2);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28 + rnd(i) * .3; const m = mk(new T.DodecahedronGeometry(.22 + rnd(i * 3) * .2), TM(0xe8dcc4), Math.cos(a) * 1.55, .05, Math.sin(a) * 1.55, cratere, .03); m.rotation.set(rnd(i), rnd(i * 2), 0); m.scale.y = .6; } cratere.visible = false; }

// ambiances
const AMB = { jour: ['jour', 0xffffff, 1.3, .7, [-25, 40, 30]], couchant: ['couchant', 0xffa060, 1.25, .5, [-40, 8, -30]], nuit: ['nuit', 0x8fa6ff, .45, .28, [30, 40, -10]], aube: ['aube', 0xffd9a8, 1.1, .6, [40, 14, -20]] };
function ambiance(k) { const [c, col, si, hi, pos] = AMB[k]; setCiel(c); sun.color.set(col); sun.intensity = si; hemi.intensity = hi; sun.position.set(...pos); }
