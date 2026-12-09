/* r147 (owner): tab 0 "El semàfor" = the worked example inside escenes.html (code index 6, slug "semafor"; the tab is
   shown only with ?initial_example=1 and is then the first scene). Same tabs, stage and card as tabs 1-6; the card holds
   the 8 steps (SEM_STEPS, owner-approved texts) with step buttons and Anterior / Següent. Steps 1-3: 3D on the app
   camera (setView: step 1 = SEM_VIEW0, steps 2-3 frame KP; steps 2 and 3 share the camera); step 2 shows cotes + tags
   (blue heights, green shadows), step 3 also the triangles + sun rays and fades out the group EX (everything else, a
   plain ground fades in). Steps 4-8: 2D SVG scheme (#semsv) over the stage (#stage.flat hides canvas, labels, zoom).
   OWNER EXCEPTION (r146): only this solved example draws cotes, h, rays and triangles in the canvas.
   Village street: traffic light (h = 3 m, shadow 4,5 m) and a road marker post (1 m, shadow 1,5 m); sun at (60,40,0),
   tan(elevation) = 1/1,5; computed shadows (cast). */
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

function buildSemafor() {
  const Z0 = EX0_Z;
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
  world.add(cotes, tris);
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
  /* value tags of the cotes: app labels (tick projects them; l.h hides them) */
  const TAGS = [[[0.75, 0, zc], "4,5 m", "g"], [[-4.75, 0, zc], "1,5 m", "g"], [[-3.68, 0.72, Z0], "1 m", "b"], [[3.4, 1.5, Z0], "h = ?", "b"]];
  const tags = TAGS.map(t => {
    const l = label(vec3(...t[0]), t[1]);
    l.e.className = "lb tg " + t[2];
    l.h = 1;
    return l;
  });
  sem = { EX, base, cotes, tris, fadeMats, tags, fade: null, shown: 0 };
  return SEM_VIEW0;
}

const SEM_VIEW0 = { az: 0.7, el: 0.4, r: 21, t: [-1, 1.6, 1.5] };
const SEM_KP = [[-5.9, 0, EX0_Z + 0.8], [-5.9, 0, EX0_Z - 0.3], [3.75, 3.15, EX0_Z], [3.75, 0, EX0_Z + 0.8], [-4, 1.1, EX0_Z]];
let sem = null /* scene objects of the current build (build() resets it; view.js mergeStatic keeps them unmerged) */,
  semStep = 0;
/* after app.js build() calls sunLight(): it warms the light for a low sun (33.7 deg); a softer tint keeps the street from looking sepia */
function semAfter() {
  sun.color.set(0xfff0da);
  hemi.color.set(0xc4d9ee);
}
function semSetFade(op) {
  for (const m of sem.fadeMats) {
    m.transparent = op < 1 || m.userData.f.t;
    m.opacity = m.userData.f.o * op;
  }
  sem.EX.visible = op > 0.001;
  sem.base.visible = op < 0.999;
  sem.base.material.opacity = 1 - op;
  sem.base.material.transparent = op > 0.001; /* opaque once the street is gone, so the triangles draw over it */
}
/* called by app.js tick(): the 0.9 s fade of the street (step 3) */
function semTick() {
  const f = sem && sem.fade;
  if (!f) return;
  const u = Math.min(1, (performance.now() - f.t0) / 900);
  semSetFade(f.out ? 1 - u : u);
  if (u >= 1) sem.fade = null;
  redraw = Math.max(redraw, 2);
}
/* 3D state of step st (0-based); steps >= 3 keep the 3D state of step 3 behind the SVG */
function semGo(st) {
  if (!sem) return;
  const s3 = Math.min(st, 2);
  sem.cotes.visible = s3 >= 1;
  sem.tris.visible = s3 >= 2;
  sem.tags.forEach(l => (l.h = s3 >= 1 ? 0 : 1));
  if (!(s3 >= 1 && sem.shown >= 1)) {
    /* owner: steps 2 and 3 share the camera (also after a drag) */
    lastView = s3 >= 1 ? { az: 0.38, el: 0.5, fit: SEM_KP.map(p => vec3(...p)) } : SEM_VIEW0;
    setView(lastView);
  }
  const out = s3 >= 2;
  if (out !== sem.shown >= 2) {
    if (reducedMotion.matches) semSetFade(out ? 0 : 1);
    else sem.fade = { t0: performance.now(), out };
  }
  sem.shown = s3;
  redraw = Math.max(redraw, 2);
}
const semSv = document.getElementById("semsv");
/* 2D scheme (steps 4-8): world metres, shadows run to the left as in the 3D scene. Colours = CSS variables (style.css) */
function semSvg() {
  const W = stage.clientWidth,
    H = stage.clientHeight;
  if (!W || !H) return;
  const st = semStep + 1,
    xl = -6.6,
    xr = 5.2,
    yt = 3.9,
    m = 30;
  const s = Math.min((W - 2 * m) / (xr - xl), (H - 2 * m - 46) / yt);
  const ox = (W - s * (xr - xl)) / 2 - s * xl,
    oy = Math.min(H - m - 42, H / 2 + (s * yt) / 2);
  const P = (x, y) => [ox + s * x, oy - s * y];
  const ink = "var(--ink)",
    blu = "var(--blu)",
    grn = "var(--grn)",
    amb = "var(--amb)",
    mute = "var(--mute)";
  const hl = st >= 6,
    fs = W < 520 ? 14 : 17;
  const tri = (tip, bx, h, name, hl0, sl, hc) => {
    const [ax, ay] = P(tip, 0),
      [bxp, byp] = P(bx, 0),
      [cx, cy] = P(bx, h);
    let g = `<polygon points="${ax},${ay} ${bxp},${byp} ${cx},${cy}" fill="var(--ambf)"/>`;
    g += `<line x1="${ax}" y1="${ay}" x2="${cx}" y2="${cy}" stroke="${amb}" stroke-width="3"/>`;
    g += `<line x1="${ax}" y1="${ay}" x2="${bxp}" y2="${byp}" stroke="${hl ? grn : ink}" stroke-width="${hl ? 5 : 3}" stroke-linecap="round"/>`;
    g += `<line x1="${bxp}" y1="${byp}" x2="${cx}" y2="${cy}" stroke="${hl ? hc : ink}" stroke-width="${hl ? 5 : 3}" stroke-linecap="round"/>`;
    g += `<text x="${(ax + bxp) / 2}" y="${ay + 24}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="${grn}">${sl}</text>`;
    g += `<text x="${cx + 10}" y="${(cy + byp) / 2 + 5}" font-size="${fs + 1}" font-weight="700" fill="${hc}">${hl0}</text>`;
    g += `<text x="${(ax + bxp) / 2}" y="${ay + 44}" text-anchor="middle" font-size="${fs - 1}" fill="${mute}">${name}</text>`;
    if (st >= 5) {
      const q = 13;
      g += `<polyline points="${bxp - q},${byp} ${bxp - q},${byp - q} ${bxp},${byp - q}" fill="none" stroke="${ink}" stroke-width="2"/>`;
      const r = Math.min(34, 0.5 * (bxp - ax)),
        a = Math.atan2(1, 1.5),
        ex = ax + r * Math.cos(a),
        ey = ay - r * Math.sin(a);
      g += `<path d="M${ax + r},${ay} A${r},${r} 0 0 0 ${ex},${ey}" fill="none" stroke="${amb}" stroke-width="3"/>`;
      if (bxp - ax > 60) g += `<text x="${ax + r + 4}" y="${ay - 6}" font-size="${fs + 2}" font-weight="700" fill="${amb}">α</text>`;
      const [ux, uy] = P(bx + 1.2, h + 0.8);
      g += `<line x1="${cx}" y1="${cy}" x2="${ux}" y2="${uy}" stroke="${amb}" stroke-width="2.5" stroke-dasharray="7 6"/>`;
      const d = Math.hypot(ux - cx, uy - cy),
        dx = (cx - ux) / d,
        dy = (cy - uy) / d,
        mx = ux + dx * 8,
        my = uy + dy * 8,
        nx = ux + dx * 24,
        ny = uy + dy * 24;
      g += `<polygon points="${nx},${ny} ${mx - dy * 7},${my + dx * 7} ${mx + dy * 7},${my - dx * 7}" fill="${amb}"/>`;
    }
    return g;
  };
  const [gx0, gy] = P(xl + 0.2, 0),
    [gx1] = P(xr - 0.2, 0);
  let o = `<line x1="${gx0}" y1="${gy}" x2="${gx1}" y2="${gy}" stroke="${mute}" stroke-width="1.5"/>`;
  o += tri(-5.5, -4, 1, "fita", "1 m", "1,5 m", blu);
  o += tri(-1.5, 3, 3, "semàfor", st >= 8 ? "3 m" : st >= 6 ? "h" : "h = ?", "4,5 m", blu);
  if (st >= 5) {
    const [sx, sy] = P(4.75, 3.65);
    o +=
      `<circle cx="${sx}" cy="${sy}" r="13" fill="${amb}"/>` +
      [0, 1, 2, 3, 4, 5, 6, 7]
        .map(k => {
          const a = (k * Math.PI) / 4;
          return `<line x1="${sx + 17 * Math.cos(a)}" y1="${sy + 17 * Math.sin(a)}" x2="${sx + 24 * Math.cos(a)}" y2="${sy + 24 * Math.sin(a)}" stroke="${amb}" stroke-width="2.5" stroke-linecap="round"/>`;
        })
        .join("");
  }
  if (st === 5) {
    const [tx, ty] = P(-2.3, 2.55);
    o += `<text x="${tx}" y="${ty}" text-anchor="middle" font-size="${fs - 1}" fill="${amb}">raigs de sol paral·lels</text>`;
  }
  semSv.innerHTML = o;
}
if (window.ResizeObserver)
  new ResizeObserver(() => {
    if (sceneIdx === 6 && semStep >= 3) semSvg();
  }).observe(stage);
/* the card of tab 0: data, step buttons 1-8, Anterior / Següent (fixed place: above the step text, which changes
   height; last step: go to tab 1), then the current step */
function semCard() {
  const d = CARDS[6],
    s = SEM_STEPS[semStep],
    n = SEM_STEPS.length;
  document.getElementById("mission").innerHTML =
    "<h2>" +
    d.title +
    "</h2><ul>" +
    d
      .giv()
      .map(g => "<li>" + fmtCard(g) + "</li>")
      .join("") +
    '</ul><div class="sem"><div class="sst" role="group" aria-label="Passos">' +
    SEM_STEPS.map(
      (q, k) =>
        '<button type="button" data-k="' +
        k +
        '" title="' +
        q.t +
        '"' +
        (k === semStep ? ' aria-current="step"' : "") +
        (k < semStep ? ' class="done"' : "") +
        ">" +
        (k + 1) +
        "</button>"
    ).join("") +
    '</div><div class="snav"><button type="button" data-k="' +
    (semStep - 1) +
    '"' +
    (semStep ? "" : " disabled") +
    '>← Anterior</button><button type="button" class="go" data-k="' +
    (semStep + 1) +
    '">' +
    (semStep === n - 1 ? "1 · L’arbre →" : "Següent →") +
    '</button></div><p class="k">Pas ' +
    (semStep + 1) +
    " de " +
    n +
    "</p><h3>" +
    s.t +
    '</h3><div class="txt">' +
    s.h +
    "</div></div>";
}
/* show step k (0-based) of tab 0 */
function semShow(k) {
  semStep = Math.max(0, Math.min(SEM_STEPS.length - 1, k));
  const flat = semStep >= 3;
  stage.classList.toggle("flat", flat);
  if (flat) semSvg();
  semCard();
  document.getElementById("mission").scrollTop = 0;
  semGo(semStep);
}
document.getElementById("mission").addEventListener("click", e => {
  const b = e.target.closest(".sem button");
  if (!b || b.disabled || sceneIdx !== 6) return;
  const k = +b.dataset.k,
    nav = b.parentNode.className;
  if (k >= SEM_STEPS.length) {
    location.hash = "arbre-" + "abc"[variant];
    return;
  }
  semShow(k);
  /* keep the keyboard focus on the button that was pressed (the card was rewritten) */
  const q = document.querySelector("#mission ." + nav + " button" + (nav === "sst" ? '[data-k="' + semStep + '"]' : b.classList.contains("go") ? ".go" : ":not(.go)"));
  if (q && document.activeElement === document.body) q.focus();
});
const SEM_F = (a, b, c) => `<span class="fr${c ? " " + c : ""}"><span>${a}</span><span>${b}</span></span>`;
const SEM_STEPS = [
  { t: "Escena inicial", h: `<p>Som en un carrer del poble. Hi ha un semàfor i, una mica més enllà, una fita de carretera. Fa sol, i tots dos projecten la seva ombra a la vorera.</p><p>A l’escena hi ha moltes coses: cases, finestres, un arbre, un cotxe, un banc, el pas de vianants… Moltes no ens caldran.</p>` },
  { t: "Prenem mides", h: `<p>Mesurem allò que podem mesurar sense enfilar-nos enlloc:</p><ul><li>l’ombra del semàfor: <b class="g">4,5 m</b>;</li><li>l’altura de la fita: <b class="b">1 m</b>;</li><li>l’ombra de la fita: <b class="g">1,5 m</b>.</li></ul><p>L’altura del semàfor és la incògnita: l’anomenem <b class="b">h</b>.</p>` },
  { t: "Només l’essencial", h: `<p>Traiem tot el que no ens cal: cases, arbre, cotxe, carretera…</p><p>Ens quedem amb els dos objectes, les seves ombres i els <b class="a">raigs de sol</b> que passen per les seves puntes. Cada objecte, la seva ombra i el seu raig formen un <b>triangle rectangle</b>.</p>` },
  { t: "Esquema 2D", h: `<p>Dibuixem els dos triangles en un esquema pla, amb les mides que coneixem.</p><ul><li>Costat vertical: l’objecte (la seva altura).</li><li>Costat horitzontal: la seva ombra.</li><li>Hipotenusa: el raig de sol.</li></ul>` },
  { t: "Triangles semblants", h: `<p>Per què els dos triangles són semblants?</p><ul><li>Tots dos tenen un <b>angle recte</b>: l’objecte és vertical i el terra, horitzontal.</li><li>Els raigs de sol arriben <b class="a">paral·lels</b>, i per tant fan el mateix angle <b class="a">α</b> amb el terra.</li></ul><p>Dos triangles amb dos angles iguals són semblants (criteri angle–angle).</p>` },
  { t: "Proporció", h: `<p>En triangles semblants, els costats corresponents són proporcionals. Posem les dades en una taula:</p><table class="tb"><thead><tr><th></th><th>Semàfor</th><th>Fita</th></tr></thead><tbody><tr><th>Altura</th><td class="b">h</td><td class="b">1 m</td></tr><tr><th>Ombra</th><td class="g">4,5 m</td><td class="g">1,5 m</td></tr></tbody></table><p>Comparem cada altura amb la seva <b class="g">ombra</b>:</p><div class="math"><div class="eq">${SEM_F('<b class="b">h</b>', '<b class="g">4,5</b>')} = ${SEM_F('<b class="b">1</b>', '<b class="g">1,5</b>')}</div></div>` },
  { t: "Resolem", h: `<p>Primer multipliquem en creu i, després, aïllem la incògnita <b class="b">h</b>:</p><div class="math"><div class="eq">${SEM_F("h", "4,5")} = ${SEM_F("1", "1,5")}</div><div class="eq">h · 1,5 = 4,5 · 1</div><div class="eq">h = ${SEM_F("4,5", "1,5")}</div><div class="eq"><b class="b">h = 3</b></div></div>` },
  { t: "Resposta", h: `<p class="ans">El semàfor fa 3 metres d’altura.</p>` }
];
