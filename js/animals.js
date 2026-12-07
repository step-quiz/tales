/* ---- r30 life without information (ideas B1, B3, B4, B5). All motion is in vertex shaders driven by animTime (0 CPU; advances only in scenes 1-3, frozen under reduced motion). ---- */
/* wind on the billboard forest: per-tree phase/speed in aW, sway grows with height */
function windF(mt) {
  mt.onBeforeCompile = sh => {
    sh.uniforms.uT = animTime;
    sh.uniforms.uRQ = retroOn;
    sh.uniforms.uRQL = retroLevels;
    sh.vertexShader =
      "uniform float uT;\nattribute vec2 aW;\n" +
      sh.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nfloat sw=sin(uT*aW.y+aW.x)+.4*sin(uT*aW.y*.37+aW.x*3.1);transformed.x+=sw*.014*transformed.y;transformed.z+=sw*.006*transformed.y;"
      );
  };
}
/* wind on the neighbour firs of scene 1 (never the measured one, whose tip and shadow must stay exact) */
function windP(mt) {
  mt.onBeforeCompile = sh => {
    sh.uniforms.uT = animTime;
    sh.uniforms.uRQ = retroOn;
    sh.uniforms.uRQL = retroLevels;
    sh.vertexShader =
      "uniform float uT;\n" +
      sh.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nfloat hh=max((modelMatrix*vec4(transformed,1.)).y,0.),ph=modelMatrix[3].x*.71+modelMatrix[3].z*.53;transformed.x+=(sin(uT*1.25+ph)+.4*sin(uT*.47+ph*3.1))*.011*hh;"
      );
  };
}
function birds(cx, cy, cz, rad, n, seed) {
  const r = makeRng(seed),
    P = [],
    C = [],
    B = [];
  for (let i = 0; i < n; i++) {
    const o = [cx + (r() - 0.5) * rad, cy + (r() - 0.5) * 1.6, cz + (r() - 0.5) * rad * 0.5],
      q = [rad * (0.55 + 0.6 * r()), 0.16 + 0.12 * r(), (i * 6.2832) / n + r()];
    [
      [0, 0, 0.3],
      [-0.95, 0, -0.12],
      [0, 0, -0.14],
      [0, 0, 0.3],
      [0, 0, -0.14],
      [0.95, 0, -0.12]
    ].forEach(v => {
      P.push(...v);
      C.push(...o);
      B.push(...q);
    });
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(P, 3));
  g.setAttribute("aC", new T.Float32BufferAttribute(C, 3));
  g.setAttribute("aB", new T.Float32BufferAttribute(B, 3));
  const mt = new T.MeshBasicMaterial({ color: 0x262b30, side: T.DoubleSide });
  mt.onBeforeCompile = sh => {
    sh.uniforms.uT = animTime;
    sh.uniforms.uRQ = retroOn;
    sh.uniforms.uRQL = retroLevels;
    sh.vertexShader =
      "uniform float uT;\nattribute vec3 aC;\nattribute vec3 aB;\n" +
      sh.vertexShader.replace(
        "#include <begin_vertex>",
        "float a=uT*aB.y+aB.z;vec2 t=normalize(vec2(-sin(a),.6*cos(a)));vec3 l=position;l.y+=abs(l.x)*(.12+.42*sin(uT*6.5+aB.z*5.));\nvec3 transformed=aC+vec3(cos(a)*aB.x+l.x*t.y+l.z*t.x,l.y,.6*sin(a)*aB.x-l.x*t.x+l.z*t.y);"
      );
  };
  const m = new T.Mesh(g, mt);
  m.frustumCulled = false;
  world.add(m);
}
/* chimney smoke on village houses: camera-facing puffs animated in the shader */
function smoke(x, y, z, ph) {
  const P = [],
    Q = [],
    I = [];
  for (let i = 0; i < 7; i++) {
    const b = i * 4;
    [
      [-0.5, -0.5],
      [0.5, -0.5],
      [0.5, 0.5],
      [-0.5, 0.5]
    ].forEach(c => {
      P.push(x, y, z);
      Q.push(c[0], c[1], i / 7 + ph);
    });
    I.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(P, 3));
  g.setAttribute("aQ", new T.Float32BufferAttribute(Q, 3));
  g.setIndex(I);
  const m = new T.Mesh(
    g,
    new T.ShaderMaterial({
      uniforms: { uT: animTime, uRQ: retroOn, uRQL: retroLevels, t: { value: ft } },
      transparent: true,
      depthWrite: false,
      vertexShader:
        "uniform float uT;attribute vec3 aQ;varying vec2 u;varying float a;void main(){float k=fract(uT*.11+aQ.z);vec3 p=position+vec3(2.2*k*k+.18*sin(k*9.+aQ.z*20.),3.8*k,.3*k);vec4 v=modelViewMatrix*vec4(p,1.);v.xy+=aQ.xy*(.7+1.8*k);u=aQ.xy+.5;a=(1.-k)*smoothstep(0.,.1,k);gl_Position=projectionMatrix*v;}",
      fragmentShader:
        "uniform sampler2D t;uniform float uRQ;varying vec2 u;varying float a;\n" +
        RETRO_GLSL +
        "void main(){vec3 c=vec3(.88,.87,.85)-vec3(.22)*(1.-a);if(uRQ>.5)c=rq(c);gl_FragColor=vec4(c,min(1.,texture2D(t,u).a*a*1.25));}"
    })
  );
  m.frustumCulled = false;
  world.add(m);
  return m;
}
/* livestock: static low-poly props (merged by mergeStatic, no extra draw calls) */
function beast(x, z, ry, parts, len, wid) {
  const g = new T.Group();
  parts.forEach(p => {
    const m = new T.Mesh(
      p[0] ? new T.BoxGeometry(p[0], p[1], p[2]) : new T.IcosahedronGeometry(p[1], p[2]),
      mat(p[3])
    );
    m.position.set(p[4], p[5], p[6]);
    if (p[7]) m.scale.set(p[7][0], p[7][1], p[7][2]);
    if (p[8]) m.rotation.z = p[8];
    g.add(m);
  });
  g.position.set(x, 0, z);
  g.rotation.y = ry;
  world.add(g);
  ao(x, z, len, wid, 0.55, ry);
}
function cow(x, z, ry, v) {
  const c = [0xece8dc, 0x8a5636, 0xece8dc][v % 3],
    k = [0x2a2522, 0xe4d8c4, 0x7a4a30][v % 3],
    d = 0x34291f,
    p = [
      [1.7, 0.82, 0.74, c, 0, 1.02, 0],
      [0.55, 0.5, 0.76, k, -0.35, 1.2, 0],
      [0.4, 0.45, 0.77, k, 0.5, 0.88, 0],
      [0.34, 0.62, 0.34, c, 0.93, 1.02, 0, 0, 0.85],
      [0.56, 0.34, 0.36, c, 1.25, 0.72, 0, 0, -0.35],
      [0.18, 0.2, 0.3, 0xc99c8c, 1.52, 0.62, 0, 0, -0.35],
      [0.06, 0.62, 0.06, d, -0.9, 1.05, 0, 0, -0.12]
    ];
  [-0.65, 0.65].forEach(a => [-0.25, 0.25].forEach(b => p.push([0.17, 0.66, 0.17, d, a, 0.33, b])));
  [-0.2, 0.2].forEach(b => p.push([0.1, 0.1, 0.2, d, 1.08, 0.97, b]));
  beast(x, z, ry, p, 1.5, 0.6);
}
function sheep(x, z, ry) {
  const d = 0x2e2823,
    p = [
      [0, 0.5, 1, 0xe6e1d4, 0, 0.72, 0, [1.3, 0.88, 0.92]],
      [0, 0.3, 1, 0xd9d3c4, -0.42, 0.8, 0],
      [0.34, 0.28, 0.26, d, 0.72, 0.62, 0, 0, -0.5],
      [0.07, 0.07, 0.4, d, 0.63, 0.76, 0]
    ];
  [-0.32, 0.34].forEach(a => [-0.2, 0.2].forEach(b => p.push([0.1, 0.44, 0.1, d, a, 0.22, b])));
  beast(x, z, ry, p, 0.8, 0.4);
}
/* Grazing sheep (scene 1 only). Body (bobs when walking), head and a neck stretched between shoulder and head, all moved by updSheep() from tick (15 Hz, frozen under reduced motion: static pose). Cycle per sheep: graze (head down, tugging) 7-15 s -> look up 1-3 s -> 70 %: walk .25-.55 m in ~2 s (turning a bit, leash .8 m round its spot) -> graze. Own contact shadow as a child. Held out of mergeStatic (sheepAnim). */
let sheepAnim = [];
function posSheep(s, tm) {
  const k = s.k,
    tg = s.st == 0 ? Math.sin(tm * 8 + s.ph) : 0,
    hx = 0.72 + 0.14 * k,
    hy = 0.62 - 0.38 * k + 0.012 * tg * k,
    px = 0.42,
    py = 0.8,
    dx = hx - px,
    dy = hy - py;
  s.H.position.set(hx, hy, 0);
  s.H.rotation.z = -0.5 - 0.65 * k + 0.05 * tg * k;
  s.N.position.set(px + dx / 2, py + dy / 2, 0);
  s.N.rotation.z = Math.atan2(dy, dx);
  s.N.scale.x = Math.hypot(dx, dy);
  const w = s.st == 2 ? Math.sin(tm * 5.6 + s.ph) : 0;
  s.B.position.y = 0.022 * Math.abs(w);
  s.B.rotation.z = 0.035 * w;
  s.g.position.set(s.x, 0, s.z);
  s.g.rotation.y = s.ry;
  sheepShadow(s);
}
/* Cast shadow of one grazing sheep: points in the sheep frame (x forward, y up, z left), rotated by ry into world axes, projected along the sun (proj), 3 convex hulls fanned into s.sd (mesh rotated by -ry so its vertices are world offsets). Body = ellipsoid (.65, .44, .46 at y .72) + rump ball; legs = box hull; head + neck = head box + shoulder. */
function sheepShadow(s) {
  const co = Math.cos(s.ry),
    si = Math.sin(s.ry),
    W = (x, y, z) => proj([x * co + z * si, y, -x * si + z * co], s.x, s.z),
    body = [],
    legs = [],
    head = [];
  for (const f of [-0.9, 0, 0.9])
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      body.push(W(0.65 * Math.cos(f) * Math.cos(a), 0.72 + 0.44 * Math.sin(f), 0.46 * Math.cos(f) * Math.sin(a)));
    }
  for (const q of [-1, 1]) body.push(W(0, 0.72 + 0.44 * q * 0.98, 0));
  for (const q of [-0.3, 0, 0.3]) body.push(W(-0.42 - 0.3, 0.8 + q, 0), W(-0.42, 0.8 + q, 0.3 * (q ? 0.8 : 1)), W(-0.42, 0.8 + q, -0.3 * (q ? 0.8 : 1)));
  for (const a of [-0.32, 0.34])
    for (const b of [-0.2, 0.2])
      for (const dx of [-0.05, 0.05]) for (const dz of [-0.05, 0.05]) for (const y of [0, 0.44]) legs.push(W(a + dx, y, b + dz));
  const hx = s.H.position.x,
    hy = s.H.position.y;
  for (const dx of [-0.2, 0.2]) for (const dy of [-0.15, 0.15]) for (const dz of [-0.13, 0.13]) head.push(W(hx + dx, hy + dy, dz));
  for (const dz of [-0.08, 0.08]) for (const dy of [-0.08, 0.08]) head.push(W(0.42, 0.8 + dy, dz));
  const P = s.sd.geometry.attributes.position,
    A = P.array;
  let n = 0;
  for (const set of [body, legs, head]) {
    const h = hull(set);
    for (let i = 1; i < h.length - 1; i++)
      for (const q of [h[0], h[i], h[i + 1]]) {
        A[n++] = q[0];
        A[n++] = 0;
        A[n++] = q[1];
      }
  }
  P.needsUpdate = true;
  s.sd.geometry.setDrawRange(0, n / 3);
  s.sd.rotation.y = -s.ry;
}
function sheepA(x, z, ry) {
  const d = 0x2e2823,
    mk = p => {
      const m = new T.Mesh(
        p[0] ? new T.BoxGeometry(p[0], p[1], p[2]) : new T.IcosahedronGeometry(p[1], p[2]),
        mat(p[3])
      );
      m.position.set(p[4], p[5], p[6]);
      if (p[7]) m.scale.set(p[7][0], p[7][1], p[7][2]);
      return m;
    },
    G = new T.Group(),
    B = new T.Group(),
    H = new T.Group(),
    N = mk([1, 0.15, 0.17, d, 0, 0, 0]);
  [
    [0, 0.5, 1, 0xe6e1d4, 0, 0.72, 0, [1.3, 0.88, 0.92]],
    [0, 0.3, 1, 0xd9d3c4, -0.42, 0.8, 0]
  ].forEach(p => B.add(mk(p)));
  H.add(mk([0.34, 0.28, 0.26, d, 0, 0, 0]), mk([0.07, 0.07, 0.4, d, -0.09, 0.14, 0]));
  B.add(H, N);
  G.add(B);
  [-0.32, 0.34].forEach(a => [-0.2, 0.2].forEach(b => G.add(mk([0.1, 0.44, 0.1, d, a, 0.22, b]))));
  const sh = new T.Mesh(
    new T.PlaneGeometry(1.9, 1.3),
    new T.MeshBasicMaterial({
      color: 0x0a1206,
      map: aoT,
      transparent: true,
      opacity: 0.36,
      depthWrite: false
    })
  );
  sh.rotation.x = -Math.PI / 2;
  sh.position.y = 0.016;
  sh.renderOrder = -2;
  G.add(sh);
  bakeFlat(B, new Set([N]), [0.3, 1.16, 0.8, 1.04]); /* V1: soft belly shade of the wool */
  bakeFlat(H);
  bakeFlat(G);
  world.add(G);
  /* r115 (owner): the sheep cast a real shadow (sun projection, 3 convex hulls: body+rump, legs, head+neck) in one mesh child of G; rebuilt by sheepShadow() from updSheep/posSheep, so it follows the walk, the turns and the head. Held out of mergeStatic with G. */
  const sd = new T.Mesh(
    new T.BufferGeometry(),
    new T.MeshBasicMaterial({
      color: 0x121c30,
      transparent: true,
      opacity: shadowOpacity,
      depthWrite: false,
      side: T.DoubleSide,
      stencilWrite: true,
      stencilRef: 1,
      stencilFunc: T.NotEqualStencilFunc,
      stencilZPass: T.ReplaceStencilOp
    })
  );
  sd.geometry.setAttribute("position", new T.BufferAttribute(new Float32Array(3 * 3 * 48), 3));
  sd.frustumCulled = false;
  sd.position.y = 0.02;
  G.add(sd);
  const r = makeRng(Math.abs(Math.round(x * 7 + z * 3)) + 11 + sheepAnim.length * 37),
    s = {
      g: G,
      B,
      H,
      N,
      x,
      z,
      ry,
      hx: x,
      hz: z,
      r,
      ph: r() * 6.28,
      st: 0,
      t: 0,
      dur: 1 + r() * 10,
      k: r() < 0.75 ? 1 : 0,
      tr: ry,
      v: 0,
      sd
    };
  sheepAnim.push(s);
  posSheep(s, 0);
}
function updSheep(dt, tm) {
  for (const s of sheepAnim) {
    s.t += dt;
    if (s.t >= s.dur) {
      s.t = 0;
      if (s.st == 0) {
        s.st = 1;
        s.dur = 1 + s.r() * 2;
      } else if (s.st == 1 && s.r() < 0.7) {
        s.st = 2;
        s.dur = 1.8 + s.r() * 0.9;
        s.v = (0.25 + 0.3 * s.r()) / s.dur;
        let a = s.ry + (s.r() - 0.5) * 1.4;
        const ex = s.hx - s.x,
          ez = s.hz - s.z;
        if (Math.hypot(ex, ez) > 0.8) a = Math.atan2(-ez, ex) + (s.r() - 0.5) * 0.5;
        s.tr = a;
      } else {
        s.st = 0;
        s.dur = 7 + s.r() * 8;
      }
    }
    s.k += ((s.st == 0 ? 1 : s.st == 1 ? 0 : 0.3) - s.k) * Math.min(1, dt * (s.st == 1 ? 4 : 2.5));
    if (s.st == 2) {
      let e = s.tr - s.ry;
      e = Math.atan2(Math.sin(e), Math.cos(e));
      s.ry += e * Math.min(1, dt * 3);
      s.x += Math.cos(s.ry) * s.v * dt;
      s.z -= Math.sin(s.ry) * s.v * dt;
    }
    posSheep(s, tm);
  }
}
/* Mallard ducks (r108, owner: replace the boxy cows/sheep of the chimney scene by ducks that move and go in and out
   of the river). Low-poly ellipsoids; local +x = forward, heading ry: forward = (cos ry, 0, -sin ry). Each duck runs
   its own plan (own generator, never rnd()) of ~80-110 s: walk and peck on the near bank, hop down the 0.6 m mud
   wall into the water, swim to a few waypoints (pauses afloat), swim back, flap up onto the bank... then it rests
   (sits on the grass or floats) and no longer asks for redraws (no always-on motion). Near bank: land z > edge(x),
   edge = -bkE(x,0); water surface y = -0.6. Reduced motion: the first pose, static. Held out of mergeStatic. */
let ducks = [];
/* r111 (K2, owner): merges the direct Mesh children of a pivot P (except those in the Set keep) that share a render state into ONE vertex-coloured mesh, in the pivot's own frame; the pivots (and so every animation) are unchanged. Skips shadow decals (renderOrder) and groups. gr = optional vertical colour gradient [y0, y1, kBottom, kTop] on the vertex colours (V1: countershading / belly shade). */
function bakeFlat(P, keep, gr) {
  P.updateMatrixWorld(true);
  const Pi = new T.Matrix4().copy(P.matrixWorld).invert(),
    ids = new Map(),
    iid = t => {
      if (!ids.has(t)) ids.set(t, ids.size + 1);
      return ids.get(t);
    },
    G = new Map();
  P.children.forEach(o => {
    if (keep && keep.has(o)) return;
    const k = mergeKey(o, iid);
    if (k === null) return;
    if (!G.has(k)) G.set(k, []);
    G.get(k).push(o);
  });
  G.forEach(L => {
    if (L.length < 2) return;
    const m = mergeBuild(L, Pi);
    if (gr) {
      const ps = m.geometry.attributes.position,
        cl = m.geometry.attributes.color;
      for (let i = 0; i < ps.count; i++) {
        const t = Math.min(1, Math.max(0, (ps.getY(i) - gr[0]) / (gr[1] - gr[0]))),
          f = gr[2] + (gr[3] - gr[2]) * t;
        cl.setXYZ(i, cl.getX(i) * f, cl.getY(i) * f, cl.getZ(i) * f);
      }
    }
    P.add(m);
    L.forEach(o => {
      P.remove(o);
      o.geometry.dispose();
      o.material.dispose();
    });
  });
}
function duckMesh(male) {
  const g = new T.Group(),
    B = new T.Group(),
    H = new T.Group(),
    L = new T.Group(),
    W = [],
    e = (r, sx, sy, sz, c, x, y, z, p) => {
      const m = new T.Mesh(new T.IcosahedronGeometry(r, 1), mat(c));
      m.scale.set(sx, sy, sz);
      m.position.set(x, y, z);
      (p || B).add(m);
      return m;
    },
    cBody = male ? 0x9b978f : 0x8c6a44,
    cWing = male ? 0x7a7166 : 0x6e5133,
    cHead = male ? 0x1d5a38 : 0x7a5937,
    cBill = male ? 0xd9b83a : 0xc9843a;
  g.add(B, L);
  e(0.13, 2.0, 0.95, 1.05, cBody, 0, 0.13, 0);
  e(0.105, 1, 1, 1.05, male ? 0x6a3727 : 0x7c5c3a, 0.15, 0.135, 0);
  [-1, 1].forEach(sd => {
    const w = e(0.08, 1.7, 0.6, 0.75, cWing, -0.03, 0.175, 0.085 * sd);
    W.push(w);
    const sp = new T.Mesh(new T.BoxGeometry(0.08, 0.025, 0.012), mat(0x2f4f9a));
    sp.position.set(-0.07, 0.165, 0.118 * sd);
    B.add(sp);
  });
  const tl = new T.Mesh(new T.ConeGeometry(0.05, 0.14, 6), mat(male ? 0x2a2a2a : 0x6a4a2c));
  tl.position.set(-0.27, 0.18, 0);
  tl.rotation.z = 1.9;
  B.add(tl);
  H.position.set(0.19, 0.2, 0);
  B.add(H);
  const nk = new T.Mesh(new T.CylinderGeometry(0.032, 0.04, 0.11, 7), mat(cHead));
  nk.position.set(0, 0.04, 0);
  H.add(nk);
  if (male) {
    const ring = new T.Mesh(new T.CylinderGeometry(0.041, 0.041, 0.014, 8), mat(0xf2efe6));
    ring.position.set(0, 0.0, 0);
    H.add(ring);
  }
  e(0.062, 1.15, 1, 0.95, cHead, 0.02, 0.11, 0, H);
  const bl = new T.Mesh(new T.BoxGeometry(0.075, 0.018, 0.042), mat(cBill));
  bl.position.set(0.095, 0.098, 0);
  H.add(bl);
  [-1, 1].forEach(sd => {
    const ey = new T.Mesh(new T.BoxGeometry(0.012, 0.012, 0.012), mat(0x111111));
    ey.position.set(0.055, 0.125, 0.045 * sd);
    H.add(ey);
  });
  const legs = [-1, 1].map(sd => {
    const lg = new T.Group(),
      c = mat(0xe2843a),
      sh = new T.Mesh(new T.CylinderGeometry(0.011, 0.011, 0.07, 5), c),
      ft = new T.Mesh(new T.BoxGeometry(0.06, 0.008, 0.045), c);
    sh.position.set(0, -0.035, 0);
    ft.position.set(0.02, -0.07, 0);
    lg.add(sh, ft);
    lg.position.set(0.02, 0.075, 0.045 * sd);
    L.add(lg);
    return lg;
  });
  const sh = new T.Mesh(
    new T.PlaneGeometry(0.75, 0.42),
    new T.MeshBasicMaterial({ color: 0x0a1206, map: aoT, transparent: true, opacity: 0.32, depthWrite: false })
  );
  sh.rotation.x = -Math.PI / 2;
  sh.position.y = 0.016;
  sh.renderOrder = -2;
  g.add(sh);
  bakeFlat(B, new Set(W), [0.01, 0.26, 1.12, 0.9]); /* V1: countershading, belly lighter than back */
  bakeFlat(H);
  legs.forEach(lg => bakeFlat(lg));
  world.add(g);
  return { g, B, H, L, W, legs, sh };
}
function duckPlan(r, x0, z0, land, xl, xr, AP, Tmax) {
  const S = [],
    edge = x => -bkE(x, 0),
    cx = x => Math.max(xl, Math.min(xr, x));
  let t = 0,
    x = x0,
    z = z0;
  const go = (k, nx, nz, v, extra) => {
    const d = Math.hypot(nx - x, nz - z),
      T = extra !== undefined ? extra : Math.max(0.4, d / v);
    S.push({ k, t0: t, t1: t + T, a: [x, z], b: [nx, nz] });
    t += T;
    x = nx;
    z = nz;
  };
  const stay = (k, T) => {
    S.push({ k, t0: t, t1: t + T, a: [x, z], b: [x, z] });
    t += T;
  };
  while (t < Tmax) {
    if (land) {
      for (let i = 0, n = 1 + ((r() * 3) | 0); i < n; i++) {
        const nx = cx(x + (r() - 0.5) * 2.4),
          nz = Math.max(edge(nx) + 0.5, Math.min(edge(nx) + 4.5, z + (r() - 0.5) * 2));
        go("walk", nx, nz, 0.32 + r() * 0.1);
        stay("peck", 1.5 + r() * 3);
      }
      if (t > Tmax) break;
      const ex = cx(x + (r() - 0.5) * 1.5);
      go("walk", ex, edge(ex) + 0.12, 0.35);
      go("hopD", ex + 0.1, edge(ex) - 0.75, 0, 0.55);
      land = false;
    } else {
      for (let i = 0, n = 2 + ((r() * 3) | 0); i < n; i++) {
        const nx = cx(x + (r() - 0.5) * 7),
          nz = Math.max(-AP + 2.5, Math.min(edge(nx) - 0.9, z + (r() - 0.6) * 5));
        go("swim", nx, nz, 0.28 + r() * 0.1);
        if (r() < 0.5) stay("float", 1 + r() * 3);
      }
      if (t > Tmax) break;
      const ex = cx(x + (r() - 0.5) * 2);
      go("swim", ex, edge(ex) - 0.75, 0.3);
      go("hopU", ex + 0.05, edge(ex) + 0.3, 0, 0.65);
      land = true;
    }
  }
  S.push({ k: land ? "sit" : "float", t0: t, t1: 1e9, a: [x, z], b: [x, z] });
  return S;
}
function duck(x, z, land, male, sd, xl, xr, AP) {
  const r = makeRng(sd),
    D = duckMesh(male);
  D.S = duckPlan(r, x, z, land, xl, xr, AP, 80 + r() * 30);
  D.ph = r() * 6.28;
  D.ry = r() * 6.28;
  D.end = D.S[D.S.length - 1].t0;
  D.t00 = null;
  ducks.push(D);
  duckPose(D, 0);
  return D;
}
function duckPose(D, t) {
  let sg = D.S[D.S.length - 1];
  for (const q of D.S)
    if (t < q.t1) {
      sg = q;
      break;
    }
  const u = Math.min(1, Math.max(0, (t - sg.t0) / Math.max(1e-3, sg.t1 - sg.t0))),
    x = sg.a[0] + (sg.b[0] - sg.a[0]) * u,
    z = sg.a[1] + (sg.b[1] - sg.a[1]) * u,
    k = sg.k,
    wl = -0.66,
    mv = sg.b[0] !== sg.a[0] || sg.b[1] !== sg.a[1];
  let y = 0;
  if (mv) {
    const th = Math.atan2(-(sg.b[1] - sg.a[1]), sg.b[0] - sg.a[0]);
    D.ry += wrp(th - D.ry) * (k === "hopD" || k === "hopU" ? 1 : 0.25);
  }
  const water = k === "swim" || k === "float" || (k === "hopD" && u > 0.6) || (k === "hopU" && u < 0.35);
  if (k === "hopD") y = wl * u + 0.28 * Math.sin(Math.PI * u);
  else if (k === "hopU") y = wl * (1 - u) + 0.32 * Math.sin(Math.PI * u);
  else if (water) y = wl + 0.008 * Math.sin(t * 2.1 + D.ph);
  else if (k === "sit") y = -0.06;
  D.g.position.set(x, y, z);
  D.g.rotation.y = D.ry;
  const wad = k === "walk" ? Math.sin(t * 2 * Math.PI * 3 + D.ph) : 0;
  D.B.rotation.x = 0.12 * wad;
  D.B.rotation.z = k === "hopU" ? 0.35 * Math.sin(Math.PI * u) : k === "hopD" ? -0.3 * Math.sin(Math.PI * u) : 0;
  D.legs[0].rotation.z = 0.5 * wad;
  D.legs[1].rotation.z = -0.5 * wad;
  D.L.visible = !water && k !== "sit";
  D.sh.visible = !water && k !== "hopD" && k !== "hopU";
  D.sh.position.y = 0.016 - y;
  /* head: dips while pecking (two quick pecks every ~1.4 s), bobs a little while walking, tucked when resting */
  const pk = k === "peck" ? Math.max(0, Math.sin(t * 4.5 + D.ph)) ** 3 : 0;
  D.H.rotation.z = -1.1 * pk + 0.05 * wad + (k === "sit" || (k === "float" && t > D.end) ? 0.25 : 0);
  D.H.position.x = 0.19 + 0.02 * wad;
  /* wings flap only when hopping up */
  const fl = k === "hopU" ? Math.sin(t * 28) : 0;
  D.W.forEach((w, i) => (w.rotation.x = (i ? 1 : -1) * 0.9 * Math.max(0, fl) * Math.sin(Math.PI * u)));
}
function updDucks(tm) {
  let on = false;
  for (const D of ducks) {
    if (D.t00 === null) D.t00 = tm;
    const t = tm - D.t00;
    if (t > D.end + 1) continue;
    duckPose(D, t);
    on = true;
  }
  return on;
}
/* flock: rejection sampling inside a rectangle, away from rocks and from the spots in av=[[x,z,radius]] */
function flock(n, x0, x1, z0, z1, seed, av, type, an) {
  const r = makeRng(seed),
    T0 = (av || []).slice();
  for (let k = 0, t = 0; k < n && t < 300; t++) {
    const x = x0 + r() * (x1 - x0),
      z = z0 + r() * (z1 - z0),
      ry = r() * 6.28,
      v = (r() * 3) | 0;
    if (!okz(x, z, 1.6) || T0.some(p => Math.hypot(x - p[0], z - p[1]) < p[2])) continue;
    type ? cow(x, z, ry, v) : an ? sheepA(x, z, ry) : sheep(x, z, ry);
    T0.push([x, z, 3]);
    k++;
  }
}
