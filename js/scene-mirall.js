/* Campanar rebuilt + plaza details, scene 3 only. The roof apex stays EXACTLY at y=H on the axis (pink mark, maths, Tour untouched). Sight-line check: the ray eye-mirror-apex has slope s=ey/e<=.83, so at the parapet's outer face (x=2.45) it is at >= H-2.03, above the merlons (top = Hs+1.2 = H-3.0); inside the parapet the roof (slope 4.2/1.95) stays below it. */
function pArch(w, hs) {
  const s = new T.Shape(),
    n = 8;
  s.moveTo(-w / 2, 0);
  s.lineTo(-w / 2, hs);
  for (let i = 1; i <= n; i++) {
    const a = Math.PI - ((i / n) * Math.PI) / 3;
    s.lineTo(w / 2 + w * Math.cos(a), hs + w * Math.sin(a));
  }
  for (let i = 1; i <= n; i++) {
    const a = Math.PI / 3 - ((i / n) * Math.PI) / 3;
    s.lineTo(-w / 2 + w * Math.cos(a), hs + w * Math.sin(a));
  }
  s.lineTo(w / 2, 0);
  return new T.ShapeGeometry(s);
}
function wallA(w, t, hl, m) {
  const s = new T.Shape();
  s.moveTo(-w / 2, 0);
  s.lineTo(w / 2, 0);
  s.lineTo(w / 2, 3.2);
  s.lineTo(-w / 2, 3.2);
  hl.forEach(h => {
    const p = new T.Path(),
      hw = h[1] / 2,
      cx = h[0];
    p.moveTo(cx - hw, 0.55);
    p.lineTo(cx + hw, 0.55);
    p.lineTo(cx + hw, h[2]);
    p.absarc(cx, h[2], hw, 0, Math.PI, false);
    p.lineTo(cx - hw, 0.55);
    s.holes.push(p);
  });
  return new T.Mesh(new T.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 6 }), m);
}
function campanar(H, Hs, bx) {
  const A = (c, rx, ry) => matT(c, texRepeat(tAs, rx, ry)),
    Y0 = Hs - 3.2,
    t = 0.6,
    LI = 0xe8d6ac,
    PM = A(0xf0dfb8, 1, 0.25);
  bx(5.4, 0.8, 5.4, 0, 0, 0.4, 0, A(0xf4e8c8, 3, 0.4));
  bx(4.4, Y0, 4.4, 0, 0, Y0 / 2, 0, A(0xffffff, 2, Math.round(Y0 / 2)));
  [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1]
  ].forEach(q =>
    bx(0.36, Y0, 0.36, 0, q[0] * 2.075, Y0 / 2, q[1] * 2.075, A(0xfff0d2, 0.4, Math.round(Y0 / 2)))
  );
  bx(4.7, 0.3, 4.7, 0, 0, 8.3, 0, A(LI, 2.2, 0.15));
  bx(5.1, 0.3, 5.1, 0, 0, Y0 - 0.15, 0, A(LI, 2.5, 0.15));
  towerWx(Y0);
  /* portal + rose window on the +x face (the plaza side), pointed windows on +x and +z */
  const X = 2.2,
    on = (g, m, y, o) => {
      const q = new T.Mesh(g, m);
      q.rotation.y = Math.PI / 2;
      q.position.set(X + o, y, 0);
      world.add(q);
    };
  on(pArch(2, 1.7), A(0xffffff, 0.5, 0.5), 0.8, 0.015);
  on(pArch(1.6, 1.6), mat(0x241810), 0.8, 0.03);
  on(pArch(1.4, 1.5), matT(0xffffff, texRepeat(tDr, 1, 1)), 0.8, 0.045);
  bx(0.5, 0.4, 2.4, 0, 2.95, 0.2, 0, A(0xf4e8c8, 0.3, 0.2));
  {
    const q = new T.Mesh(new T.CircleGeometry(0.95, 24), matT(0xffffff, tRo));
    q.rotation.y = Math.PI / 2;
    q.position.set(X + 0.02, 6.6, 0);
    world.add(q);
  }
  const win = (f, y) =>
    [
      [0.8, 1, A(0xf2e0b4, 0.4, 0.4)],
      [0.5, 1, new T.MeshBasicMaterial({ color: 0x1d1a17 })]
    ].forEach((a, i) => {
      const m = new T.Mesh(pArch(a[0], a[1]), a[2]);
      if (f) m.rotation.y = Math.PI / 2;
      m.position.set(f ? X + 0.012 * (i + 1) : 0, y, f ? 0 : X + 0.012 * (i + 1));
      world.add(m);
    });
  const yw = Math.max(8.6, Y0 - 2.8);
  win(0, Y0 * 0.3 - 0.5);
  win(0, yw);
  win(1, yw);
  /* belfry: hollow walls (extruded, arched openings), dark interior, bells on a beam; merlons round the roof */
  const wm = A(0xffffff, 0.5, 0.5),
    WL = (ry, px, pz, w, hl) => {
      const m = wallA(w, t, hl, wm);
      m.rotation.y = ry;
      add(m, px, Y0, pz);
    },
    H2 = [
      [-1.05, 1, 1.8],
      [1.05, 1, 1.8]
    ],
    H1 = [[0, 1.5, 1.55]];
  WL(0, 0, 2.45 - t, 4.9, H2);
  WL(Math.PI, 0, -2.45 + t, 4.9, H2);
  WL(Math.PI / 2, 2.45 - t, 0, 3.7, H1);
  WL(-Math.PI / 2, -2.45 + t, 0, 3.7, H1);
  add(
    new T.Mesh(
      new T.BoxGeometry(3.66, 3.16, 3.66),
      new T.MeshBasicMaterial({ color: 0x17120c, side: T.BackSide })
    ),
    0,
    Y0 + 1.6,
    0
  );
  bx(3.7, 0.2, 3.7, 0, 0, Y0 + 0.1, 0, mat(0x2a2118));
  const bm = new T.MeshLambertMaterial({ color: 0xa5742f, side: T.DoubleSide }),
    bw = mat(0x3a2a1c),
    bg = new T.LatheGeometry(
      [
        [0.001, 0.66],
        [0.1, 0.64],
        [0.14, 0.52],
        [0.19, 0.36],
        [0.27, 0.15],
        [0.34, 0.02],
        [0.35, 0]
      ].map(p => new T.Vector2(p[0], p[1])),
      10
    );
  [
    [-1.05, 1.1, 0],
    [1.05, 1.1, 0],
    [-1.05, -1.1, 0],
    [1.05, -1.1, 0],
    [1.15, 0, 1],
    [-1.15, 0, 1]
  ].forEach(b => {
    add(new T.Mesh(bg, bm), b[0], Y0 + 1, b[1]);
    add(new T.Mesh(new T.BoxGeometry(b[2] ? 0.12 : 0.9, 0.1, b[2] ? 0.9 : 0.12), bw), b[0], Y0 + 1.78, b[1]);
    add(new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 0.14, 5), bw), b[0], Y0 + 1.71, b[1]);
  });
  const ph = 0.35,
    mh = 0.85,
    pt = 0.5,
    yp = Hs + ph / 2,
    ym = Hs + ph + mh / 2;
  bx(4.9, ph, pt, 0, 0, yp, 2.2, PM);
  bx(4.9, ph, pt, 0, 0, yp, -2.2, PM);
  bx(pt, ph, 3.9, 0, 2.2, yp, 0, PM);
  bx(pt, ph, 3.9, 0, -2.2, yp, 0, PM);
  for (let i = 0; i < 5; i++) {
    const u = -2.45 + 0.3 + i * 1.075;
    bx(0.6, mh, pt, 0, u, ym, 2.2, PM);
    bx(0.6, mh, pt, 0, u, ym, -2.2, PM);
  }
  for (let i = 0; i < 4; i++) {
    const v = -1.575 + i * 1.05;
    bx(pt, mh, 0.55, 0, 2.2, ym, v, PM);
    bx(pt, mh, 0.55, 0, -2.2, ym, v, PM);
  }
  const rf = new T.Mesh(new T.ConeGeometry(2.76, 4.2, 4), matT(0xffffff, texRepeat(tRf, 3, 3)));
  rf.rotation.y = Math.PI / 4;
  add(rf, 0, Hs + 2.1, 0);
}
/* r47 plaza details */
function olive(x, z, s, a) {
  const q = lq(x, z),
    ca = Math.cos(a),
    sa = Math.sin(a),
    bc = 0x6e6354,
    P = (u, y, v) => [x + (ca * u - sa * v) * s, y * s, z + (sa * u + ca * v) * s];
  ao(x, z, 0, 0, 1.7 * s);
  limb(P(0, 0, 0), P(0.2, 0.9, 0.05), 0.2 * s, bc);
  limb(P(0.2, 0.85, 0.05), P(0.75, 1.7, 0.2), 0.15 * s, bc);
  limb(P(0.2, 0.85, 0.05), P(-0.15, 1.9, -0.15), 0.13 * s, bc);
  limb(P(0.45, 1.3, 0.1), P(1.1, 2, -0.2), 0.09 * s, bc);
  [
    [0.8, 1.95, 0.2, 0.85],
    [-0.1, 2.2, -0.15, 0.8],
    [1.2, 2.2, -0.1, 0.7],
    [0.4, 2.5, 0.1, 0.65]
  ].forEach((p, i) => {
    const c = P(p[0], p[1], p[2]);
    LVS = 1;
    lcards(c[0], c[1], c[2], p[3] * s, 20, new T.Color([0xc2cca8, 0xaab68f, 0xcfd8b6, 0x9aa97f][i]), 0.7, q);
    LVS = 0;
  });
}
function parasol(x, z, o, c) {
  add(new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 2.5, 6), mat(0x2d2f33)), x, 1.25, z);
  if (o) add(new T.Mesh(new T.ConeGeometry(1.5, 0.5, 8), mat(c)), x, 2.75, z);
  else add(new T.Mesh(new T.CylinderGeometry(0.03, 0.16, 1.5, 8), mat(c)), x, 1.95, z);
}
function cafe(x, z, o, c) {
  add(new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 0.04, 10), mat(0x4a3a2c)), x, 0.76, z);
  add(new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 0.74, 5), mat(0x2d2f33)), x, 0.37, z);
  [-0.75, 0.75].forEach(p => {
    const cx = x + p,
      sg = Math.sign(p);
    add(new T.Mesh(new T.BoxGeometry(0.42, 0.05, 0.42), mat(0x6b4f35)), cx, 0.45, z);
    add(new T.Mesh(new T.BoxGeometry(0.05, 0.4, 0.42), mat(0x6b4f35)), cx + sg * 0.2, 0.68, z);
    add(new T.Mesh(new T.BoxGeometry(0.36, 0.43, 0.36), mat(0x2d2f33)), cx, 0.22, z);
  });
  parasol(x, z, o, c);
  ao(x, z, 2.2, 1.2, 0.5);
}
function cplanter(x, z) {
  add(new T.Mesh(new T.BoxGeometry(1.5, 0.8, 0.6), mat(0x8a4a2a)), x, 0.4, z);
  lcards(x, 0.95, z, 0.55, 10, new T.Color(0x5b8040), 0.8, lq(x, z));
  ao(x, z, 1.5, 0.6, 0.4);
}
function bollard(x, z) {
  add(new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 0.85, 8), mat(0x26282c)), x, 0.43, z);
}
/* r84 RAIN: ONE ShaderMaterial family for all post-rain ground water. SHEEN = big plaza plane: Fresnel (grazing view brightens) x low-frequency wet mask, tinted with the sky/fog colour (cS, set in rainSky). Decals (puddles, dark wet rims, rivulets, mud) are fans/ribbons merged into ONE mesh with attributes aE (0 centre .. 1 edge, feathered), aK (0 puddle, 1 rim, 2 mud, 3 rill) and aC (mud colour). FrontSide only, so nothing shows in the puddle reflection pass (seen from below = culled). Layering y: sheen .0135, rim .014, mud .0141, rills .0143, puddles .0145 (all renderOrder -3/-2.5, below contact aoList). Reflection of the MAIN puddle is untouched. */
const WVS = `#ifndef SHEEN
attribute float aE;attribute float aK;attribute vec3 aC;varying float vE;varying float vK;varying vec3 vC;
#endif
varying vec3 vW;void main(){
#ifndef SHEEN
vE=aE;vK=aK;vC=aC;
#endif
vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const WFS =
  `uniform float uRQ;uniform vec3 cS;varying vec3 vW;
#ifndef SHEEN
varying float vE;varying float vK;varying vec3 vC;
#endif
` +
  RETRO_GLSL +
  `float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
void main(){vec3 V=normalize(cameraPosition-vW);float fr=.05+.95*pow(1.-clamp(V.y,0.,1.),5.);vec3 c;float a;
#ifdef SHEEN
float m=.55*vn2(vW.xz*.18)+.3*vn2(vW.xz*.55+7.)+.15*vn2(vW.xz*1.7+3.);m=smoothstep(.3,.6,m);c=cS;a=clamp(m*fr*.9,0.,.85);
#else
float e=1.-smoothstep(.72,1.,vE);
if(vK<.5){c=mix(vec3(.30,.37,.43),cS*1.04,.38+.62*fr);a=.84*e;}
else if(vK<1.5){c=vec3(.10,.12,.14);a=.3*e;}
else if(vK<2.5){float n=.6*vn2(vW.xz*3.1)+.4*vn2(vW.xz*9.);c=vC*(.75+.5*n)+cS*.3*fr*step(.6,n);a=.92*e;}
else{c=mix(vec3(.34,.41,.47),cS*1.02,.3+.7*fr);a=.8*e;}
#endif
if(uRQ>.5)c=rq(c);gl_FragColor=vec4(c,a);}`;
function wetMat(sh) {
  const m = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    defines: sh ? { SHEEN: 1 } : {},
    uniforms: { uRQ: retroOn, uRQL: retroLevels, cS: { value: new T.Color(HORIZON) } },
    vertexShader: WVS,
    fragmentShader: WFS
  });
  wetMats.push(m);
  return m;
}
function rainFx(px, dd) {
  const NX = px + 13,
    r = makeRng(8401),
    P = [],
    E = [],
    K = [],
    C = [],
    I = [];
  let nv = 0;
  const vtx = (x, y, z, e, k, c) => {
    P.push(x, y, z);
    E.push(e);
    K.push(k);
    C.push(c.r, c.g, c.b);
    return nv++;
  };
  const col = new T.Color(0x3f3023);
  const blob = (cx, cz, a, b, rot, ph, y, k, c, sc) => {
    sc = sc || 1;
    const n = 26,
      c0 = vtx(cx, y, cz, 0, k, c),
      cr = Math.cos(rot),
      sr = Math.sin(rot);
    let f = -1,
      p = -1;
    for (let i = 0; i <= n; i++) {
      const t = (i / n) * 6.2832,
        q =
          1 +
          0.12 * Math.cos(2 * t + ph) +
          0.08 * Math.cos(3 * t + 1.7 * ph) +
          0.05 * Math.cos(5 * t + 0.6 * ph),
        u = q * a * sc * Math.cos(t),
        v = q * b * sc * Math.sin(t),
        id = i < n ? vtx(cx + u * cr - v * sr, y, cz + u * sr + v * cr, 1, k, c) : f;
      if (i === 0) f = id;
      if (p >= 0) I.push(c0, p, id);
      p = id;
    }
  };
  const rill = (pts, w0, y, k) => {
    let prev = null,
      L = 0;
    const segs = [];
    for (let j = 0; j < pts.length - 1; j++) {
      const A = pts[j],
        B = pts[j + 1],
        dx = B[0] - A[0],
        dz = B[1] - A[1],
        ln = Math.hypot(dx, dz),
        nx = -dz / ln,
        nz = dx / ln,
        ph = r() * 6;
      for (let i = j ? 1 : 0; i <= 8; i++) {
        const u = i / 8,
          off = 0.35 * Math.sin(u * 3.4 + ph) * Math.min(1, ln / 4);
        segs.push([A[0] + dx * u + nx * off, A[1] + dz * u + nz * off]);
      }
    }
    const N = segs.length;
    segs.forEach((q, i) => {
      const a = segs[Math.max(0, i - 1)],
        b = segs[Math.min(N - 1, i + 1)],
        dx = b[0] - a[0],
        dz = b[1] - a[1],
        ln = Math.hypot(dx, dz) || 1,
        nx = -dz / ln,
        nz = dx / ln,
        tp = Math.min(1, 0.25 + i / 5) * (i > N - 3 ? 0.8 : 1),
        w = w0 * tp * (0.75 + 0.45 * Math.sin(i * 0.9 + 1));
      const l = vtx(q[0] + nx * w, y, q[1] + nz * w, 1, k, col),
        m = vtx(q[0], y, q[1], 0, k, col),
        rr = vtx(q[0] - nx * w, y, q[1] - nz * w, 1, k, col);
      if (prev) {
        I.push(prev[0], prev[1], l, prev[1], m, l, prev[1], prev[2], m, prev[2], rr, m);
      }
      prev = [l, m, rr];
    });
  };
  /* mud: dark wet earth at the rill outfalls, tree pits and olive pits (never a big tan area) */
  const tx1 = -4 + 0.3 * (NX + 4),
    tx2 = -4 + 0.74 * (NX + 4),
    MC = [0x3f3023, 0x4a3828, 0x35291f];
  [
    [tx1, -12.5, 1.1],
    [tx2, -12.5, 1.1],
    [4.4, 3.9, 0.9],
    [4.9, -4.2, 0.8],
    [-11.8, 7.8, 0.9]
  ].forEach((q, i) =>
    blob(q[0], q[1], q[2], q[2] * 0.85, r() * 3, r() * 6, 0.0141, 2, new T.Color(MC[i % 3]))
  );
  /* puddles: shallow, irregular, kept off the measuring axis (|z|>2.5) so none reads as a second mirror */
  const PD = [
    [px - 9, -5.5, 1.5, 0.8, 0.3],
    [px - 3.5, 5.5, 1.1, 0.65, -0.4],
    [dd - 7, 4.2, 2, 1, 0.1],
    [dd - 12, -4.8, 1.3, 0.7, 0.6],
    [dd - 16, 7.5, 1.6, 0.9, -0.2],
    [px - 14, -8.8, 1, 0.6, 0.2],
    [px + 2, 6.5, 0.9, 0.5, 0],
    [dd - 2.5, -6.8, 0.8, 0.5, 0.5]
  ];
  const mud = [
    [px - 17, -10.5],
    [dd - 18, -9.4],
    [dd - 14, 10.8],
    [dd - 4, 10.4],
    [px + 1, -11.4]
  ];
  mud.forEach((q, i) => blob(q[0], q[1], 1.2, 0.7, r() * 3, r() * 6, 0.0141, 2, new T.Color(MC[i % 3])));
  rill(
    [
      [px - 17, -10.2],
      [px - 13, -8.6],
      [px - 9.5, -5.9]
    ],
    0.13,
    0.0143,
    3
  );
  rill(
    [
      [dd - 18, -9.2],
      [dd - 14.5, -7],
      [dd - 12.5, -5]
    ],
    0.1,
    0.0143,
    3
  );
  rill(
    [
      [dd - 14, 10.5],
      [dd - 10.5, 8.2],
      [dd - 7.5, 4.9]
    ],
    0.12,
    0.0143,
    3
  );
  rill(
    [
      [dd - 4, 10.2],
      [dd - 3, 8],
      [px - 3.5, 5.9]
    ],
    0.1,
    0.0143,
    3
  );
  rill(
    [
      [px + 1, -11.2],
      [px - 1.5, -9],
      [dd - 2.8, -7.1]
    ],
    0.1,
    0.0143,
    3
  );
  PD.forEach((q, i) => {
    blob(q[0], q[1], q[2], q[3], q[4], i * 1.7, 0.014, 1, col, 1.2);
    blob(q[0], q[1], q[2], q[3], q[4], i * 1.7, 0.0145, 0, col);
  });
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(P, 3));
  g.setAttribute("aE", new T.Float32BufferAttribute(E, 1));
  g.setAttribute("aK", new T.Float32BufferAttribute(K, 1));
  g.setAttribute("aC", new T.Float32BufferAttribute(C, 3));
  g.setIndex(I);
  /* index order = draw order inside the mesh: mud, rills, then (rim, water) per puddle; mud/rills first so puddles sit on top */
  const md = new T.Mesh(g, wetMat(0));
  md.renderOrder = -2.5;
  md.frustumCulled = false;
  world.add(md);
  const sg = new T.PlaneGeometry(NX + 24, 40);
  sg.rotateX(-Math.PI / 2);
  const sm_ = new T.Mesh(sg, wetMat(1));
  sm_.position.set((NX - 24) / 2, 0.0135, 4);
  sm_.renderOrder = -3;
  world.add(sm_);
}
/* The passer-by. A second walker (walk2, free in scene 3) from a clock-seeded side to the other, outside the home frame at both ends, on a line ~5.5 m behind the narrator's start (clear of her whole route, ~2 m from the puddle); starts at t=0 (go:1), speed 1.5..2.1 m/s from the frame width (aspect-aware), carries an OPEN umbrella in the right hand (arm overridden after walkPose by tk, handle at the fkArm hand), canopy hull in her cast shadow (o.cs), hidden by fin at the end (and at once under reduced motion). */
function umbWalker(px, r0) {
  const d = V3_[variant],
    H = (d.ey * d.d) / d.e,
    asp = cam.aspect || 1.6,
    tf = Math.tan((19 * Math.PI) / 180),
    rr = r0 * 0.422 * aspectK,
    Z0 = r0 * aspectK;
  let w = Math.min(1, Math.max(0, (Z0 - rr) / (Z0 - 3.5)));
  w = w * w * (3 - 2 * w);
  const tx = px * 0.5,
    ex = tx + (d.d - tx) * w,
    az = 1.882,
    el = 0.03,
    cx = ex + rr * Math.cos(el) * Math.sin(az),
    cz = rr * Math.cos(el) * Math.cos(az);
  let fx = ex - cx,
    fz = -cz;
  const n = Math.hypot(fx, fz);
  fx /= n;
  fz /= n;
  const rx = -fz,
    rz = fx;
  /* The walking line must stay well clear of the puddle (nobody steps in it, and the water must stay still): its
     depth along the camera axis is at least 5.2 m beyond the puddle centre, so even with the -1 m leg jitter both
     strollers pass >= 4 m from it, between the puddle and the church. */
  const ds = (px + 4 - cx) * fx + (-4 - cz) * fz,
    dp = (d.d - cx) * fx + (0 - cz) * fz,
    D = Math.max(ds + 8.5, dp + 5.2),
    ck = ((performance.now() * 1000) | 0) % 2147483000,
    dr = makeRng(ck + 11)() < 0.5 ? -1 : 1;
  /* TWO strollers, further from the narrator (walking line ~8.5 m behind her start, was 5.5 m). r91 (owner): they walk SIDE BY SIDE and talk. Person 2's path is person 1's path translated by a constant vector (1.3 m along the camera forward axis = across the walking direction, minus .3 m along the path so they are not perfectly abreast), same legs/speeds/hesitation, so they stay together; each keeps its own gait() table (own cadence phase), so they are not in step. While walking each turns the head towards the other at random moments (own makeRng schedule: every ~1.6-4.6 s, .9-1.7 s long, up to ~1 rad, smooth IDD envelope), so they look at each other as they talk. i=0: open umbrella (as r84) in walk2; i=1: raincoat with the hood down (o.hood, dark green) in walk3. */
  const q = makeRng(ck + 11 + 977),
    hw = D * tf * asp * 1.15 + 2.6,
    ax = cx + fx * D,
    az2 = cz + fz * D,
    A = [ax + rx * hw * -dr, az2 + rz * hw * -dr],
    B = [ax + rx * hw * dr, az2 + rz * hw * dr],
    hd = Math.atan2(B[0] - A[0], B[1] - A[1]),
    OF = [fx * 1.3 - Math.sin(hd) * 0.3, fz * 1.3 - Math.cos(hd) * 0.3];
  /* Erratic legs (random depth/along-path jitter, different speed per leg, one hesitation); the last point stays exactly B (outside the viewport) */
  /* r105 (owner): 80 % of the time they stop ONCE to chat (3.5-6 s, turned towards each other, see the tick), 20 %
     they never stop. Umbrella (walker 0): 40 % opens with it and folds it 3 s after entering the frame, 40 % no
     umbrella (r114: the former 20 % that kept it open now folds it too: 60 % with umbrella, always folded). Own generator ur (the q sequence of the path is unchanged). */
  const ur = makeRng(ck + 71),
    chatOn = ur() < 0.8,
    uRoll = ur(),
    UMB = uRoll >= 0.4 && uRoll < 0.8 ? "none" : "fold" /* r114 (owner): whoever carries the umbrella always folds it (the old 20 % "keep" band now folds too; same roll, same probabilities) */,
    chatT = 3.5 + 2.5 * ur();
  const mv0 = [],
    NS = 6,
    hz = 1 + Math.floor(q() * 3);
  for (let k = 1; k <= NS; k++) {
    const u = k / NS,
      j = k < NS ? q() * 1.3 - 1.0 : 0,
      tj = k < NS ? (q() - 0.5) * 0.8 : 0,
      X = A[0] + (B[0] - A[0]) * u + fx * j + rx * tj * dr,
      Z = A[1] + (B[1] - A[1]) * u + fz * j + rz * tj * dr;
    mv0.push({ x: X, z: Z, v: 1.2 * (0.75 + 0.5 * q()) });
    q(); /* old hesitation length: still drawn so the rest of the q sequence does not move */
    const hf = (q() - 0.5) * 0.5;
    if (k === hz && chatOn) mv0.push({ x: X, z: Z, w: chatT, face: hd + hf * 0.3, chat: 1 });
  }
  const one = i => {
    const qt0 = makeRng(ck + 91 + i * 17)();
    const o = Object.assign(
        {},
        COMP,
        i
          ? { walk: 1, shirt: 0x2f6b5a, shorts: 0x2a3340, hair: 0x3a2a1c, skin: 0xd9a98a, hood: 1 }
          : Object.assign({ walk: 1, shirt: 0xd9a521, shorts: 0x2f3a4a, hair: 0x1c1410 }, UMB === "none" ? {} : { cs: 1 })
      ),
      ox = i ? OF[0] : 0,
      oz = i ? OF[1] : 0,
      g = person(A[0] + ox, A[1] + oz, o),
      U = g.U,
      th = -0.5,
      fl = 1.6,
      pa = i ? Math.atan2(-fx, -fz) : Math.atan2(fx, fz),
      /* chat stance: turned 82-96 % of the way towards the partner (almost face to face); the partner's stop lasts up to
         +-.35 s more or less, so they do not set off in lockstep */
      mv = mv0.map(m =>
        Object.assign({}, m, { x: m.x + ox, z: m.z + oz }, m.chat ? { face: hd + wrp(pa - hd) * (0.82 + 0.14 * qt0), w: m.w + (i ? 0.7 * (qt0 - 0.5) : 0) } : {})
      ),
      qt = makeRng(ck + 51 + i * 313),
      GL = [],
      hasU = !i && UMB !== "none",
      UM = {};
    for (let tt = 0.8 + qt() * 2, n = 0; n < 30; n++) {
      const du = 0.9 + qt() * 0.8;
      GL.push([tt, du, 0.6 + qt() * 0.35]);
      tt += du + 1.6 + qt() * 3;
    }
    if (hasU) {
      U.ag[1].rotation.set(th, 0, 0);
      U.eb[1].rotation.x = -fl;
      const h = fkArm(U, 1).h;
      const ug = new T.Group();
      ug.position.set(h[0], h[1], h[2]);
      ug.rotation.z = -0.1;
      g.add(ug);
      const um = (geo, c, x, y, z, ds_) => {
        const m = new T.Mesh(
          geo,
          new T.MeshLambertMaterial({ color: c, side: ds_ ? T.DoubleSide : T.FrontSide })
        );
        m.position.set(x, y, z);
        ug.add(m);
        return m;
      };
      um(new T.CylinderGeometry(0.012, 0.012, 0.85, 6), 0x2a2a2a, 0, 0.3, 0);
      um(new T.BoxGeometry(0.05, 0.03, 0.03), 0x2a2a2a, 0, -0.12, 0);
      um(new T.ConeGeometry(0.012, 0.07, 5), 0x2a2a2a, 0, 0.78, 0);
      const cp = um(new T.SphereGeometry(0.62, 14, 6, 0, 6.2832, 0, 1.15), 0x2c3f6b, 0, 0.62, 0, 1);
      cp.scale.y = 0.55;
      const cf = um(new T.ConeGeometry(0.055, 0.62, 8), 0x2c3f6b, 0, 0.44, 0); /* folded canopy */
      cf.visible = false;
      Object.assign(UM, { ug, cp, cf, tv: null });
    }
    walker(g, 1, o, {
      go: 1,
      two: 1,
      three: i,
      x0: A[0] + ox,
      z0: A[1] + oz,
      fy: hd,
      moves: mv,
      tick: (t, w2) => {
        const u = w2.g.U;
        if (hasU) {
          /* time of entering the frame (feet or head inside the view) */
          if (UM.tv === null) {
            const p = w2.g.position,
              a = vec3(p.x, 1, p.z).project(cam);
            if (Math.abs(a.x) < 0.98 && Math.abs(a.y) < 1 && a.z < 1) UM.tv = t;
          }
          const f = UMB === "fold" && UM.tv !== null ? Math.min(1, Math.max(0, (t - UM.tv - 3) / 1.2)) : 0,
            a = UMB === "fold" && UM.tv !== null ? SS(Math.min(1, Math.max(0, (t - UM.tv - 4.1) / 1.1))) : 0,
            sf = SS(f);
          /* fold: the canopy gathers onto the shaft, then the arm comes down and carries it tip-down like a cane */
          UM.cp.scale.set(1 - 0.88 * sf, 0.55 + 0.6 * sf, 1 - 0.88 * sf);
          UM.cp.visible = f < 0.9;
          UM.cf.visible = f >= 0.9;
          o.cs = UM.cp.visible ? 1 : 0; /* r114: the canopy hull leaves the cast shadow once the umbrella is folded (shadowAt rebuilds it every frame from w.o) */
          u.ag[1].rotation.set(th + (0.06 - th) * a, 0, 0);
          u.eb[1].rotation.x = -(fl + (0.3 - fl) * a);
          const h = fkArm(u, 1).h;
          UM.ug.position.set(h[0], h[1], h[2]);
          UM.ug.rotation.set((Math.PI - 0.35) * a, 0, -0.1 * (1 - a));
        }
        /* chat stop: head towards the partner with slow nods and a glance away now and then, chest a little turned */
        const st = w2.st;
        if (st && st.chat && t >= st.t0 && t < st.t1) {
          const k = (t - st.t0) / st.T,
            env = SS(Math.min(1, k * 4)) * SS(Math.min(1, (1 - k) * 4)),
            br = Math.max(-1.1, Math.min(1.1, wrp(pa - w2.g.rotation.y))),
            away = Math.sin(t * 0.9 + i * 2.1) > 0.82 ? 0.45 * (i ? -1 : 1) : 0;
          u.hd.rotation.y = (br * 0.85 + away) * env;
          u.hd.rotation.x += (0.06 * Math.sin(t * (i ? 2.3 : 1.9)) - 0.04) * env;
          addChestYaw(u, br * 0.25 * env, 0.4);
          /* relaxed stance (no arm gestures, owner r81): weight on one leg, the other knee bent and a little forward,
             slight elbow bend on the free arm */
          const sd = i ? 1 : -1;
          if (u.kn) u.kn[sd].rotation.x = 0.2 * env;
          u.lg[sd].rotation.x = -0.07 * env;
          if (u.eb && u.eb[-1]) u.eb[-1].rotation.x = -0.18 * env;
          return;
        }
        let e = 0;
        for (const c of GL) {
          if (t < c[0]) break;
          if (t < c[0] + c[1]) {
            e = c[2] * IDD((t - c[0]) / c[1]);
            break;
          }
        }
        if (e > 0) {
          const yw = Math.max(-1.1, Math.min(1.1, wrp(pa - w2.g.rotation.y)));
          u.hd.rotation.y = yw * e;
        } else u.hd.rotation.y = 0;
      },
      fin: () => {
        g.visible = false;
        const w = i ? walk3 : walk2;
        if (w) w.sg.visible = false;
      }
    });
  };
  one(0);
  one(1);
}
function buildPuddle() {
  const d = V3_[variant],
    H = (d.ey * d.d) / d.e,
    Hs = H - 4.2,
    k = d.ey / 1.68,
    px = d.d + d.e;
  scene.background = new T.Color(HORIZON);
  scene.fog = new T.Fog(HORIZON, 45, 300);
  RK = [];
  sun.intensity = 0.55;
  hemi.intensity = 0.85;
  grass(900, 900, 0, 0);
  hills(px / 2, 0, 233);
  sun.position.set(8, 45, -30);
  sunDir = sun.position.clone();
  const sw = (rx, ry, c) => matT(c, texRepeat(tSt, rx, ry)),
    bx = (w, h, q, c, x, y, z, m) => add(new T.Mesh(new T.BoxGeometry(w, h, q), m || mat(c)), x, y, z),
    dk = 0x2b2620;
  campanar(H, Hs, bx);
  const mrt = new T.WebGLRenderTarget(1024, 640, { stencilBuffer: true });
  mrt.texture.minFilter = T.LinearFilter;
  mrt.texture.generateMipmaps = false;
  const rm = new T.ShaderMaterial({
    uniforms: {
      t: { value: mrt.texture },
      m: { value: new T.Matrix4() },
      uRQ: retroOn,
      uRQL: retroLevels,
      tn: { value: new T.Vector3(0.8, 0.86, 0.84) },
      hs: { value: new T.Vector2(1.1, 0.85) }
    },
    /* Puddle look (r101, owner R4): the exact planar reflection is mixed with the dark wet paving under the water by
       a Fresnel-like weight (stronger at grazing angles) and the shallow rim shows more bottom. The reflected
       geometry is unchanged, so the tower top is still seen exactly at the centre from the eye. */
    vertexShader:
      "uniform mat4 m;varying vec4 u;varying vec3 vW;varying vec2 vL;void main(){u=m*vec4(position,1.);vL=position.xy;vW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:
      "uniform sampler2D t;uniform float uRQ;uniform vec3 tn;uniform vec2 hs;varying vec4 u;varying vec3 vW;varying vec2 vL;\n" +
      RETRO_GLSL +
      "void main(){vec3 r=texture2DProj(t,u).rgb*tn;float c=clamp(normalize(cameraPosition-vW).y,0.,1.),F=.58+.42*pow(1.-c,2.);float e=smoothstep(.62,1.,length(vL/hs));vec3 bt=vec3(.15,.16,.17);vec3 col=mix(bt,r,F*(1.-.55*e));gl_FragColor=vec4(col,1.);if(uRQ>.5)gl_FragColor.rgb=rq(gl_FragColor.rgb);}"
  });
  rm.uniforms.uRQ = retroOn;
  const MW = 2.2,
    MH = 1.7;
  /* Puddle outline = smooth irregular blob fitted to the MW x MH box (hw, hh stay the bounding half-extents the mirror pass needs); bl(f,ph) = THREE.Shape scaled by f */
  const bl = (f, ph) => {
    const P = [];
    for (let i = 0; i < 56; i++) {
      const a = (i / 56) * Math.PI * 2,
        r =
          1 +
          0.1 * Math.cos(2 * a + ph) +
          0.07 * Math.cos(3 * a + 1.7 * ph) +
          0.04 * Math.cos(5 * a + 0.6 * ph);
      P.push([r * Math.cos(a), r * Math.sin(a)]);
    }
    let a0 = 1 / 0,
      a1 = -1 / 0,
      b0 = 1 / 0,
      b1 = -1 / 0;
    for (const p of P) {
      a0 = Math.min(a0, p[0]);
      a1 = Math.max(a1, p[0]);
      b0 = Math.min(b0, p[1]);
      b1 = Math.max(b1, p[1]);
    }
    const sh = new T.Shape();
    P.forEach((p, i) => {
      const x = ((p[0] - (a0 + a1) / 2) / (a1 - a0)) * MW * f,
        y = ((p[1] - (b0 + b1) / 2) / (b1 - b0)) * MH * f;
      i ? sh.lineTo(x, y) : sh.moveTo(x, y);
    });
    sh.closePath();
    return sh;
  };
  const wet = (sh, x, z, c, op, y) => {
    const m = new T.Mesh(
      new T.ShapeGeometry(sh),
      new T.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false })
    );
    m.rotation.x = -Math.PI / 2;
    add(m, x, y, z);
    return m;
  };
  const mr = new T.Mesh(new T.ShapeGeometry(bl(1, 0.7)), rm);
  mr.rotation.x = -Math.PI / 2;
  add(mr, d.d, 0.04, 0);
  wet(bl(1.16, 1.3), d.d, 0, 0x14181c, 0.2, 0.03); /* darker wet rim round the puddle */
  mirror = {
    m: mr,
    rt: mrt,
    vc: new T.PerspectiveCamera(38, 1.6, 0.3, 600),
    u: rm.uniforms.m.value,
    hw: MW / 2,
    hh: MH / 2
  };
  {
    const o2 = Object.assign(
      {},
      PROT,
      { walk: 1, look: -Math.atan2(d.ey, d.e) },
      { hat: 0, shirt: 0xb23a2e, hood: 1 }
    );
    eyePerson = person(px, 0, o2);
    eyePerson.scale.setScalar(k);
    eyePerson.rotation.y = -Math.PI / 2;
    /* She no longer backs away along the lane (parallel to the sides of the square): she starts farther from the mirror, off the axis (x px+3.5..4.5, z -(3.6..4.4), the screen-right side of the home view), and walks forward on a diagonal with a gentle bow (`off`, 0 at both ends) towards (px,0), head down on the mirror (lk), then turns to face it (fy). Clock-seeded generator, never rnd()/sd. */
    {
      const rq = makeRng((((performance.now() * 1000) | 0) % 2147483000) + 7),
        cv = (rq() < 0.5 ? -1 : 1) * (0.35 + 0.3 * rq());
      walker(eyePerson, k, o2, {
        x0: px + 3.5 + rq(),
        z0: -(3.6 + 0.8 * rq()),
        fy: -Math.PI / 2,
        pitch: (x, z) => -Math.atan2(d.ey, Math.hypot(x - d.d, z)),
        moves: [{ x: px, z: 0, v: 1.15, lk: 1, off: u => [0, cv * Math.sin(Math.PI * u)] }]
      });
    }
    idle(eyePerson, o2, 1).tg = [
      { x: 0, y: H, z: 0, wt: 3 },
      { x: d.d, y: 0.04, z: -MH / 2, wt: 1 },
      { x: d.d, y: 0.04, z: MH / 2, wt: 1 },
      { hz: 1, wt: 1.5 }
    ]; /* Tower top, mirror edges, horizon */
  }
  village(px);
  rainFx(px, d.d);
  ao(0, 0, 5.4, 5.4, 1.6);
  flock(4, px + 19, px + 34, -30, -3, 961, [], 1);
  flock(4, -52, -30, 8, 30, 963, [], 0);
  birds(px * 0.7, 22, -52, 18, 4, 967);
  forest(px / 2, 0, 160, 70, 190, 239, 0.8);
  pink(vec3(0, 0, 0), vec3(0, H, 0), Math.max(0.08, 0.012 * H));
  const r0 = 1.1 * Math.max(2.2 * H, 1.2 * (px + 6));
  umbWalker(px, r0);
  /* r119-r120 Mides: data of the card (+ total height with ?distractors=1) */
  {
    const up = vec3(0, 1, 0),
      ht = (d.ey * 1.8) / 1.68;
    cota(vec3(px, 0, 0), vec3(px, d.ey, 0), Math.round(d.ey * 100) + " cm", vec3(1, 0, 0), vec3(0, 0, 0.45));
    cota(vec3(d.d, 0.03, 0), vec3(px, 0.03, 0), fmtNum(d.e) + " m", up, vec3(0, 0, 0.6));
    cota(vec3(0, 0.03, 0), vec3(d.d, 0.03, 0), fmtNum(d.d) + " m", up, vec3(0, 0, 0.6));
    if (DISTRACTORS) cota(vec3(px, 0, 0), vec3(px, ht, 0), Math.round(ht * 100) + " cm", vec3(1, 0, 0), vec3(0, 0, 0.9));
  }
  return {
    az: 1.882,
    el: 0.03,
    lk: 0.1,
    r: r0 * 0.422,
    t: [px * 0.5, 0.22 * H, 0],
    zt: [d.d, 0, 0],
    r0,
    r1: 3.5,
    eye: [Math.atan2(d.ey, d.e), Math.hypot(d.ey, d.e)],
    tour: [
      [0.5, 0.15, Math.max(1.3 * (px + 6), 1.9 * H), px / 2, 0.45 * H, 0, 3, 2.8],
      /* r116 (owner, M1): oblique view framing the narrator, the puddle and the foot of the tower together (the plane of
         the figure), instead of the near-flat front view of the tower that left the puddle and the narrator out */
      {
        az: 1.05,
        el: 0.3,
        fit: [vec3(0, 0, -2.7), vec3(0, 0, 2.7), vec3(0, H + 1.5, 0), vec3(d.d, 0, -1.2), vec3(d.d, 0, 1.2), vec3(px, 0, 0), vec3(px, 1.9, 0)],
        d: 3,
        w: 3
      },
      [0.6, 0.18, 2.2 * d.e + 5, d.d + d.e / 2, d.ey / 2 + 0.2, 0, 2.6, 2.6],
      [Math.PI / 2, Math.atan2(d.ey, d.e), Math.hypot(d.ey, d.e), d.d, 0, 0, 2.6, 4.5, 1]
    ]
  };
}
