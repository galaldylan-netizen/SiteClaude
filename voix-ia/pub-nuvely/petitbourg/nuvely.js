function makeNuvely(sc = 1) {
  // vue de dessus (photo produit) : 4 lobes aux coins, grandes échancrures avant/arrière, petites aux extrémités
  const A = 1.25, B = .74, s = new T.Shape();
  s.moveTo(-A, -B + .3);
  s.quadraticCurveTo(-A, -B, -A + .3, -B);                       // coin avant gauche
  s.bezierCurveTo(-.55, -B, -.5, -B + .4, 0, -B + .42);           // échancrure avant (profonde)
  s.bezierCurveTo(.5, -B + .4, .55, -B, A - .3, -B);
  s.quadraticCurveTo(A, -B, A, -B + .3);                          // coin avant droit
  s.bezierCurveTo(A, -.15, A - .2, -.12, A - .2, 0);              // encoche côté droit
  s.bezierCurveTo(A - .2, .12, A, .15, A, B - .3);
  s.quadraticCurveTo(A, B, A - .3, B);                            // coin arrière droit
  s.bezierCurveTo(.6, B, .5, B - .3, 0, B - .32);                 // échancrure arrière
  s.bezierCurveTo(-.5, B - .3, -.6, B, -A + .3, B);
  s.quadraticCurveTo(-A, B, -A, B - .3);
  s.bezierCurveTo(-A, .15, -A + .2, .12, -A + .2, 0);
  s.bezierCurveTo(-A + .2, -.12, -A, -.15, -A, -B + .3); s.closePath();
  const geo = new T.ExtrudeGeometry(s, { depth: .26, bevelEnabled: true, bevelThickness: .14, bevelSize: .14, bevelSegments: 10, curveSegments: 64, steps: 2 });
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position, n = pos.count, hf = new Float32Array(n), gc = new Float32Array(n), Y0 = -.14, H0 = .54;
  const corners = [[-A, -B], [A, -B], [A, B], [-A, B]];
  for (let i = 0; i < n; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    // hauteur : ailes hautes (12 cm), centre plus bas, creux pour la tête + bouton capitonné
    const H = .5 + .1 * Math.pow(Math.abs(x) / A, 1.6) - .07 * Math.exp(-((x / .55) ** 2 + (z / .45) ** 2)) - .035 * Math.exp(-((x * x + z * z) / .004));
    const f = (y - Y0) / H0; pos.setY(i, Y0 + f * H); hf[i] = f;
    let c = 0; corners.forEach(([cx, cz]) => { c = Math.max(c, Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / .09)); });
    gc[i] = .9 - .78 * c; // frontière blanc/gris : la maille grise monte dans les échancrures, le blanc descend sur les coins
  }
  geo.setAttribute('hf', new T.BufferAttribute(hf, 1)); geo.setAttribute('gc', new T.BufferAttribute(gc, 1));
  geo.clearGroups(); geo.computeVertexNormals();
  const mat = new T.MeshStandardMaterial({ roughness: .82, color: 0xffffff });
  mat.onBeforeCompile = sh => {
    sh.vertexShader = 'attribute float hf; attribute float gc; varying float vHf; varying float vGc; varying vec3 vP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vHf = hf; vGc = gc; vP = position;');
    sh.fragmentShader = 'varying float vHf; varying float vGc; varying vec3 vP;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      float q1 = abs(fract((vP.x + vP.z) / .11) - .5), q2 = abs(fract((vP.x - vP.z) / .11) - .5);
      float ln = 1. - smoothstep(.0, .045, min(q1, q2));
      float dash = step(.35, fract((vP.x * 1.3 + vP.z * .7) / .025));
      vec3 white = vec3(.95, .95, .94) * (1. - .32 * ln * dash) * (.86 + .14 * smoothstep(0., .5, min(q1, q2)));
      white *= 1. - .55 * smoothstep(.045, .02, length(vP.xz));
      vec2 mg = vec2((vP.x + vP.z) / .028, vP.y / .028);
      vec2 cg = fract(mg + vec2(.5 * step(.5, fract(mg.y * .5)), 0.)) - .5;
      float hole = smoothstep(.3, .2, length(cg));
      vec3 grey = mix(vec3(.42, .43, .46), vec3(.16, .17, .19), hole);
      float w = smoothstep(vGc - .015, vGc + .015, vHf);
      vec3 col = mix(grey, white, w);
      col *= 1. - .35 * (1. - smoothstep(0., .02, abs(vHf - vGc)));
      diffuseColor.rgb = col;`);
  };
  const m = new T.Mesh(geo, mat); m.castShadow = m.receiveShadow = true;
  const g = new T.Group(); g.add(m); m.position.y = .14; g.scale.setScalar(sc); return g;
}
