/* Exemple 0: village street with a traffic light (h = 3 m, shadow 4,5 m) and a road marker post (1 m, shadow 1,5 m).
   Built with the tales engine files loaded before this one (core, textures, sky, buildings, atmosphere, animals, props,
   terrain, people, vegetation, walkers): same textures, banded sky + sun disc, retro dither, houses with gables, AO
   contact patches, rising damp, leaf cards, people with wrap lighting, and COMPUTED shadows (cast = convex hull of the
   ground projection, one stencil pass, never a shadow map). Sun from +x with tan(elevation) = 1/1.5.
   Steps 1-2: whole street. Step 3: everything but the two objects, their shadows, the cotes and the triangles fades
   out (group EX); a plain ground fades in. Camera: orbit, drag + wheel; steps 2 and 3 share the camera. */
const EX0_Z = 2;
/* olive tree, copied from scene-mirall.js (the street trees in tree pits) */
function ex0Olive(x, z, s, a) {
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
/* asphalt and concrete textures, copied from scene-pati.js */
const ex0Asph = tex(64, 64, (x, r) => {
  x.fillStyle = "#6b6c6d";
  x.fillRect(0, 0, 64, 64);
  for (let i = 0; i < 1400; i++) {
    x.fillStyle = r() < 0.5 ? "rgba(20,20,22,.16)" : "rgba(220,220,215,.10)";
    x.fillRect((r() * 64) | 0, (r() * 64) | 0, 1, 1);
  }
}, 159);
const ex0Ct = tex(64, 64, (x, r) => {
  x.fillStyle = "#cfc9bc";
  x.fillRect(0, 0, 64, 64);
  for (let i = 0; i < 1100; i++) {
    x.fillStyle = r() < 0.5 ? "rgba(70,60,45,.10)" : "rgba(255,250,236,.10)";
    x.fillRect((r() * 64) | 0, (r() * 64) | 0, 1, 1);
  }
}, 131);
/* worn road paint: white with grey pits (1 tile = 1 m) */
const ex0Paint = tex(32, 32, (x, r) => {
  x.fillStyle = "#ecebe4";
  x.fillRect(0, 0, 32, 32);
  for (let i = 0; i < 90; i++) {
    x.fillStyle = r() < 0.6 ? "rgba(90,90,92,.35)" : "rgba(160,160,158,.3)";
    x.fillRect((r() * 32) | 0, (r() * 32) | 0, 1 + ((r() * 2) | 0), 1);
  }
}, 167);
const ex0Box = (x0, x1, y0, y1, z0, z1) => {
  const o = [];
  for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) o.push([x, y, z]);
  return o;
};

window.ex0Build = function (U) {
  const { fig, cv, tagsEl, hint, SR } = U,
    Z0 = EX0_Z;
  /* light and sky as app.js build() + buildTree() */
  retroLevels.value = RETRO_LEVELS_DAY;
  hemi.intensity = 0.62;
  hemi.color.set(0xc4d9ee);
  hemi.groundColor.set(0x6c6a3e);
  sun.intensity = 1.05;
  sun.color.set(0xffe2b0);
  skyGroup.children[0].material.map = tSk;
  scene.background = new T.Color(HORIZON);
  scene.fog = new T.Fog(HORIZON, 60, 340);
  sun.position.set(60, 40, 0);
  sunDir = sun.position.clone();
  shadowOpacity = 0.42;

  /* ---------- essentials: plain ground (step 3), traffic light, marker post ---------- */
  const base = new T.Mesh(new T.PlaneGeometry(900, 900), new T.MeshLambertMaterial({ color: 0xdedbd2, transparent: true, opacity: 0 }));
  base.rotation.x = -Math.PI / 2;
  base.visible = false;
  add(base, 0, 0.001, 0);
  const dark = mat(0x30343a),
    Bx = (w, h, d) => new T.BoxGeometry(w, h, d),
    Cy = (r, h, n) => new T.CylinderGeometry(r, r, h, n || 12);
  /* traffic light: the yellow car head faces the cars (+x, they drive on the right towards -x); the pedestrian head
     faces the zebra crossing (+z). Head top 2.92 m + cap to 3.00 m on the pole axis: the shadow tip is at 4,5 m */
  add(new T.Mesh(Cy(0.055, 2.15), dark), 3, 1.075, Z0);
  add(new T.Mesh(new T.CylinderGeometry(0.1, 0.12, 0.12, 12), dark), 3, 0.06, Z0);
  add(new T.Mesh(Bx(0.24, 0.8, 0.3), mat(0xf0c419)), 3, 2.52, Z0);
  add(new T.Mesh(Bx(0.03, 0.9, 0.42), mat(0xe2b40e)), 2.86, 2.52, Z0);
  add(new T.Mesh(Cy(0.03, 0.08, 8), dark), 3, 2.96, Z0);
  for (const [y, c, e] of [[2.77, 0xe0283c, 0x8a0a16], [2.52, 0x5a4a20, 0], [2.27, 0x1f4f35, 0]]) {
    const l = add(new T.Mesh(Cy(0.08, 0.04, 16), new T.MeshLambertMaterial({ color: c, emissive: e })), 3.13, y, Z0);
    l.rotation.z = Math.PI / 2;
    add(new T.Mesh(Bx(0.1, 0.025, 0.2), dark), 3.17, y + 0.1, Z0);
  }
  const ped = (lit, walk) =>
    tex(64, 64, x => {
      x.fillStyle = "#151515";
      x.fillRect(0, 0, 64, 64);
      x.fillStyle = x.strokeStyle = lit ? (walk ? "#3dff8a" : "#ff4040") : "#3a2020";
      x.lineWidth = 6;
      x.lineCap = "round";
      x.beginPath();
      x.arc(32, 13, 6, 0, 7);
      x.fill();
      x.beginPath();
      if (walk) { x.moveTo(32, 22); x.lineTo(30, 40); x.lineTo(20, 56); x.moveTo(30, 40); x.lineTo(42, 55); x.moveTo(31, 27); x.lineTo(20, 36); x.moveTo(31, 27); x.lineTo(42, 34); }
      else { x.moveTo(32, 22); x.lineTo(32, 42); x.lineTo(27, 57); x.moveTo(32, 42); x.lineTo(37, 57); x.moveTo(32, 25); x.lineTo(24, 40); x.moveTo(32, 25); x.lineTo(40, 40); }
      x.stroke();
    }, 5, { lin: 1 });
  add(new T.Mesh(Bx(0.22, 0.5, 0.2), dark), 3, 1.95, Z0 + 0.155);
  add(new T.Mesh(Bx(0.16, 0.16, 0.02), new T.MeshBasicMaterial({ map: ped(0, 0) })), 3, 2.07, Z0 + 0.26);
  add(new T.Mesh(Bx(0.16, 0.16, 0.02), new T.MeshBasicMaterial({ map: ped(1, 1) })), 3, 1.83, Z0 + 0.26);
  cast([...ring(0.055, 0, 0, 0, 8), ...ring(0.055, 2.15, 0, 0, 8)], 3, Z0);
  cast(ex0Box(-0.12, 0.12, 2.12, 2.92, -0.15, 0.15), 3, Z0);
  cast([...ring(0.03, 2.9, 0, 0, 6), ...ring(0.03, 3, 0, 0, 6)], 3, Z0);
  cast(ex0Box(-0.11, 0.11, 1.7, 2.2, 0.055, 0.255), 3, Z0);
  /* road marker post (fita): white, black band with an orange reflector */
  add(new T.Mesh(Cy(0.07, 1, 10), mat(0xf4f4f0)), -4, 0.5, Z0);
  add(new T.Mesh(Cy(0.073, 0.13, 10), mat(0x1b1b1b)), -4, 0.84, Z0);
  add(new T.Mesh(Bx(0.06, 0.08, 0.02), new T.MeshLambertMaterial({ color: 0xff8c1a, emissive: 0x803d00 })), -4, 0.84, Z0 + 0.075);
  cast([...ring(0.07, 0, 0, 0, 8), ...ring(0.07, 1, 0, 0, 8)], -4, Z0);
  ao(3, Z0, 0, 0, 0.3);
  ao(-4, Z0, 0, 0, 0.22);
  flushAO();
  aoList = [];

  /* ---------- everything that step 3 removes ---------- */
  const n0 = world.children.length;
  grass(900, 900, 0, 0, 0, 0, 0, 1);
  hills(0, 0, 211);
  /* road (asphalt, a hair above the grass), both pavements, kerbs, lane dashes, zebra crossing */
  patch(-450, 450, 3, 10, 0.004, ex0Asph, 4, 0xd6d6d4);
  patch(-70, 70, -1, 3, 0.006, tPv, 4, 0xb9b2a2, 0);
  patch(-70, 70, -0.6, 2.8, 0.012, tPl, 4, 0xffffff, 0);
  patch(-70, 70, 10, 13, 0.006, ex0Ct, 4, 0xe8e4dc);
  for (const z of [2.95, 10.05]) add(new T.Mesh(Bx(140, 0.15, 0.22), matT(0xddd8cb, texRepeat(ex0Ct, 35, 1))), 0, 0.075, z);
  const paint = (w, d, x, z) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, d), matT(0xffffff, texRepeat(ex0Paint, w, d)));
    m.rotation.x = -Math.PI / 2;
    add(m, x, 0.009, z);
  };
  for (let x = -60; x < 60; x += 4.5) paint(2.4, 0.13, x, 6.5);
  for (let i = 0; i < 6; i++) paint(0.5, 6.2, -1.6 + i * 0.85, 6.5);
  paint(0.3, 3.3, 3.6, 4.7);
  /* terraced village houses, fronts on z = 0 (the app's house(): window textures, gable roofs, plinth, doors, AO, damp) */
  HS = 1;
  {
    const r = makeRng(523);
    let hx = -44,
      i = 0;
    while (hx < 40) {
      const w = 6 + r() * 4,
        h = 6.2 + r() * 3.2,
        dd = 8 + r() * 2;
      house(hx + w / 2, -dd / 2, w, dd, h, 0, Math.floor(r() * 4), [0xffffff, 0xe8c8b8, 0xd9b8a8][i % 3], 0, 1 + (i % 2));
      hx += w + 0.15;
      i++;
    }
  }
  HS = 0;
  /* street furniture: lamps, bench, planters, bin, olive trees (every standing object casts; trees cast none, as in the app) */
  const tube = (x, z, r, y0, y1) => cast([...ring(r, y0, 0, 0, 6), ...ring(r, y1, 0, 0, 6)], x, z);
  for (const x of [-15, 11.5]) {
    lamp(x, 2.55);
    tube(x, 2.55, 0.08, 0, 3.6);
    cast(ex0Box(-0.2, 0.2, 3.6, 4.32, -0.2, 0.2), x, 2.55);
    ao(x, 2.55, 0, 0, 0.3);
  }
  bench(7, 0.55, 0);
  cast(ex0Box(-0.9, 0.9, 0, 0.94, -0.27, 0.25), 7, 0.55);
  ao(7, 0.55, 1.8, 0.5, 0.4);
  planter(0.4, 0.45, 1);
  planter(-2.4, 0.45, 1);
  ao(0.4, 0.45, 0.9, 0.5, 0.3);
  ao(-2.4, 0.45, 0.9, 0.5, 0.3);
  add(new T.Mesh(new T.CylinderGeometry(0.22, 0.19, 0.8, 8), mat(0x2f5a3a)), 8.9, 0.42, 2.3);
  add(new T.Mesh(new T.CylinderGeometry(0.24, 0.24, 0.06, 8), mat(0x26282c)), 8.9, 0.85, 2.3);
  cast([...ring(0.2, 0, 0, 0, 6), ...ring(0.23, 0.88, 0, 0, 6)], 8.9, 2.3);
  ao(8.9, 2.3, 0, 0, 0.35);
  ex0Olive(-10, 1.7, 1.15, 0.4);
  ex0Olive(17, 1.7, 1.1, 2.2);
  ex0Olive(-22, 1.7, 1.2, -0.8);
  /* cars drive on the right: near lane heading -x, far lane heading +x. Box body + cabin + wheels + lights, box hull shadows */
  const car = (x, z, dir, col) => {
    const G = new T.Group(),
      b = (w, h, d, px, py, pz, m) => { const q = new T.Mesh(Bx(w, h, d), m); q.position.set(px, py, pz); G.add(q); };
    b(3.9, 0.62, 1.74, 0, 0.58, 0, mat(col));
    b(2.0, 0.56, 1.56, 0.35, 1.16, 0, mat(col));
    b(2.04, 0.4, 1.5, 0.35, 1.18, 0, mat(0x2b3440));
    b(1.4, 0.05, 1.52, 0.35, 1.45, 0, mat(col));
    for (const dz of [-0.55, 0.55]) {
      b(0.04, 0.13, 0.32, -1.96, 0.66, dz, new T.MeshLambertMaterial({ color: 0xfffbe0, emissive: 0x777755 }));
      b(0.04, 0.12, 0.28, 1.96, 0.68, dz, new T.MeshLambertMaterial({ color: 0xd01c1c, emissive: 0x500000 }));
    }
    b(3.94, 0.12, 1.78, 0, 0.32, 0, mat(0x2a2c30));
    for (const [dx, dz] of [[-1.25, -0.82], [1.25, -0.82], [-1.25, 0.82], [1.25, 0.82]]) {
      const w = new T.Mesh(new T.CylinderGeometry(0.32, 0.32, 0.22, 14), mat(0x1d1d1f));
      w.rotation.x = Math.PI / 2;
      w.position.set(dx, 0.32, dz);
      G.add(w);
    }
    G.position.set(x, 0.004, z);
    G.rotation.y = dir > 0 ? Math.PI : 0;
    world.add(G);
    cast(ex0Box(-1.95, 1.95, 0, 0.9, -0.87, 0.87), x, z);
    const cx = dir > 0 ? -0.35 : 0.35;
    cast(ex0Box(cx - 1, cx + 1, 0.9, 1.47, -0.78, 0.78), x, z);
    ao(x, z, 3.9, 1.74, 0.45);
  };
  car(-7.5, 4.75, -1, 0x3b6ea5);
  car(-24, 8.2, 1, 0xb8372e);
  /* two people (the app's person(): face texture, wrap lighting) with their computed shadows */
  const P1 = { skin: 0xd8a27c, hair: 0x3b2416, shirt: 0x56704a, shorts: 0x1f2430, boots: 0xe9e4d8, sock: 0xe9e4d8, hat: 0, style: "pony", pack: 0x2b2f36 },
    P2 = { skin: 0x8d5a3b, hair: 0x15110f, shirt: 0xd9a520, shorts: 0x2e3440, boots: 0xffffff, sock: 0xffffff, hat: 0, style: "puff" };
  person(8.6, 1.25, P1).rotation.y = -Math.PI / 2 - 0.4;
  castPerson(8.6, 1.25, 1, P1);
  person(-8.2, 0.9, P2).rotation.y = Math.PI / 2 + 0.3;
  castPerson(-8.2, 0.9, 1, P2);
  flushAO();
  flushDamp();
  flushLeaves();
  sunLight();
  /* sunLight() warms the light for a low sun (33.7 deg here); a softer midday tint keeps the street from looking sepia */
  sun.color.set(0xfff0da);
  hemi.color.set(0xc4d9ee);
  const EX = new T.Group();
  while (world.children.length > n0) EX.add(world.children[n0]);
  world.add(EX);
  const fadeMats = [];
  EX.traverse(o => {
    if (o.material) [].concat(o.material).forEach(m => { if (!m.userData.f) { m.userData.f = { o: m.opacity, t: m.transparent }; fadeMats.push(m); } });
  });

  /* ---------- step 2: cotes (blue = heights, green = shadows); step 3: triangles + sun rays ---------- */
  const BLU = 0x1f5fbf, GRN = 0x138a5e, AMB = 0xe8960c, basic = c => new T.MeshBasicMaterial({ color: c });
  const bar = (a, b, c, r, grp) => {
    const A = vec3(...a), B = vec3(...b), d = B.clone().sub(A), m = new T.Mesh(Cy(r, d.length(), 8), basic(c));
    m.position.copy(A).add(B).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(vec3(0, 1, 0), d.normalize());
    grp.add(m);
  };
  const cotes = new T.Group(), tris = new T.Group();
  scene.add(cotes, tris);
  tris.renderOrder = 3;
  cotes.visible = tris.visible = false;
  const zc = 2.72, cw = 0.025;
  const hcote = (x0, x1, c) => { bar([x0, 0.04, zc], [x1, 0.04, zc], c, cw, cotes); for (const x of [x0, x1]) bar([x, 0.04, zc - 0.13], [x, 0.04, zc + 0.13], c, cw, cotes); };
  const vcote = (x, h, c) => { bar([x, 0, Z0], [x, h, Z0], c, cw, cotes); for (const y of [0.02, h]) bar([x - 0.14, y, Z0], [x + 0.14, y, Z0], c, cw, cotes); };
  hcote(-1.5, 3, GRN); hcote(-5.5, -4, GRN); vcote(-3.68, 1, BLU); vcote(3.4, 3, BLU);
  for (const [tip, bx, h] of [[-5.5, -4, 1], [-1.5, 3, 3]]) {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute([tip, 0.03, Z0, bx, 0.03, Z0, bx, h, Z0], 3));
    { const tm = new T.Mesh(g, new T.MeshBasicMaterial({ color: AMB, transparent: true, opacity: 0.25, side: T.DoubleSide, depthWrite: false })); tm.renderOrder = 3; tris.add(tm); }
    bar([tip, 0.03, Z0], [bx + 1.8, h + 1.2, Z0], AMB, 0.03, tris);
  }
  const TAGS = [[[0.75, 0, zc], "4,5 m", "g"], [[-4.75, 0, zc], "1,5 m", "g"], [[-3.68, 0.72, Z0], "1 m", "b"], [[3.4, 1.5, Z0], "h = ?", "b"]];
  tagsEl.innerHTML = TAGS.map(t => `<div class="tag ${t[2]}">${t[1]}</div>`).join("");
  const tagEls = [...tagsEl.children], v3 = new T.Vector3();

  /* ---------- camera ---------- */
  const VIEWS = [{ az: 0.7, el: 0.4, r: 21, t: [-1, 1.6, 1.5] }, { az: 0.38, el: 0.5, r: 10.5, t: [-1.1, 0.9, 2.2] }, { az: 0.38, el: 0.5, r: 10.5, t: [-1.1, 0.9, 2.2] }];
  const V = Object.assign({}, VIEWS[0], { t: [...VIEWS[0].t] });
  let tw = null, fade = null, raf = 0, drag = null, shown = 0;
  const KP = [[-5.9, 0, Z0 + 0.8], [-5.9, 0, Z0 - 0.3], [3.75, 3.15, Z0], [3.75, 0, Z0 + 0.8], [-4, 1.1, Z0]];
  const place = fit => {
    const W = fig.clientWidth, H = fig.clientHeight, k = fit ? 1 : Math.max(1, 1.25 / (W / H));
    const c = Math.cos(V.el), r = V.r * (V.fit ? 1 : k);
    cam.position.set(V.t[0] + r * c * Math.sin(V.az), V.t[1] + r * Math.sin(V.el), V.t[2] + r * c * Math.cos(V.az));
    cam.lookAt(V.t[0], V.t[1], V.t[2]);
  };
  const fitR = b => {
    const keep = Object.assign({}, V, { t: [...V.t] });
    Object.assign(V, b, { t: [...b.t] });
    let r = 4;
    for (; r < 40; r += 0.25) {
      V.r = r; place(1); cam.updateMatrixWorld();
      if (KP.every(q => { v3.set(...q).project(cam); return Math.abs(v3.x) < 0.9 && Math.abs(v3.y) < 0.86; })) break;
    }
    Object.assign(V, keep);
    return r;
  };
  const setFade = op => {
    for (const m of fadeMats) { m.transparent = op < 1 || m.userData.f.t; m.opacity = m.userData.f.o * op; }
    EX.visible = op > 0.001;
    base.visible = op < 0.999;
    base.material.opacity = 1 - op;
    base.material.transparent = op > 0.001; /* opaque once the street is gone, so the triangles (transparent) draw over it */
  };
  const frame = now => {
    raf = 0;
    let more = false;
    if (tw) {
      const u = Math.min(1, (now - tw.t0) / tw.d), e = u * u * (3 - 2 * u);
      for (const k of ["az", "el", "r"]) V[k] = tw.a[k] + (tw.b[k] - tw.a[k]) * e;
      V.fit = tw.b.fit;
      for (let i = 0; i < 3; i++) V.t[i] = tw.a.t[i] + (tw.b.t[i] - tw.a.t[i]) * e;
      if (u < 1) more = true; else tw = null;
    }
    if (fade) {
      const u = Math.min(1, (now - fade.t0) / fade.d);
      setFade(fade.out ? 1 - u : u);
      if (u < 1) more = true; else fade = null;
    }
    place();
    skyGroup.position.copy(cam.position);
    skyFollow.position.copy(cam.position);
    renderer.render(scene, cam);
    const W = fig.clientWidth, H = fig.clientHeight;
    tagEls.forEach((el, i) => {
      v3.set(...TAGS[i][0]).project(cam);
      const ok = cotes.visible && v3.z < 1;
      el.style.display = ok ? "" : "none";
      if (ok) { el.style.left = ((v3.x + 1) / 2) * W + "px"; el.style.top = ((1 - v3.y) / 2) * H + "px"; }
    });
    if (more) kick();
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
  const resize = () => {
    const W = fig.clientWidth, H = fig.clientHeight;
    if (!W || !H) return;
    renderer.setSize(W, H, false);
    cam.aspect = W / H;
    cam.updateProjectionMatrix();
    kick();
  };
  const go = st => {
    cotes.visible = st >= 1;
    tris.visible = st >= 2;
    const b = Object.assign({}, VIEWS[st], { t: [...VIEWS[st].t] });
    if (st >= 1) { b.r = fitR(b); b.fit = 1; }
    const same = st >= 1 && shown >= 1; /* owner: steps 2 and 3 share the camera (also after a drag) */
    if (same) tw = null;
    else if (SR) { tw = null; Object.assign(V, b, { t: [...b.t] }); }
    else tw = { t0: performance.now(), d: 1100, a: { az: V.az, el: V.el, r: V.r, t: [...V.t] }, b };
    const out = st >= 2;
    if (out !== shown >= 2) { if (SR) setFade(out ? 0 : 1); else fade = { t0: performance.now(), d: 900, out }; }
    shown = st;
    kick();
  };
  cv.addEventListener("pointerdown", e => { drag = { x: e.clientX, y: e.clientY, az: V.az, el: V.el }; tw = null; cv.setPointerCapture(e.pointerId); hint.hidden = true; });
  cv.addEventListener("pointermove", e => {
    if (!drag) return;
    V.az = Math.min(1.25, Math.max(-1.25, drag.az - (e.clientX - drag.x) * 0.008)); /* stay on the street side of the houses */
    V.el = Math.min(1.2, Math.max(0.03, drag.el + (e.clientY - drag.y) * 0.006));
    kick();
  });
  const up = () => { drag = null; };
  cv.addEventListener("pointerup", up);
  cv.addEventListener("pointercancel", up);
  cv.addEventListener("wheel", e => { e.preventDefault(); V.r = Math.min(30, Math.max(4, V.r * (e.deltaY > 0 ? 1.1 : 0.9))); kick(); }, { passive: false });
  return { resize, go };
};
