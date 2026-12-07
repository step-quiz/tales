/* r30 sky objects (skyFollow follows the camera like skyGroup). Opaque queue + additive blending + renderOrder -1.5: drawn right after the dome and under clouds, hills and everything else. */
const skyFollow = new T.Group();
scene.add(skyFollow);
const sunT = radT(
  [
    [0, "rgba(255,255,255,1)"],
    [0.17, "rgba(255,255,255,1)"],
    [0.21, "rgba(255,246,214,.55)"],
    [0.5, "rgba(255,226,160,.16)"],
    [1, "rgba(255,215,140,0)"]
  ],
  128
);
const skm = o =>
  Object.assign(
    { transparent: false, blending: T.AdditiveBlending, depthTest: false, depthWrite: false, fog: false },
    o
  );
function skyAt(o, dir, sc_) {
  o.position.copy(dir).normalize().multiplyScalar(460);
  if (sc_) o.scale.set(sc_, sc_, 1);
  o.renderOrder = -1.5;
  skyFollow.add(o);
  return o;
}
/* Sun colour, sky light and haze follow the REAL sun elevation, i.e. the direction used for the shadows (sunDir / sun.position): lower sun = warmer. Only colour: sunDir is never changed. The disc sits exactly on that direction. */
function sunLight() {
  const dir = sun.position.clone().normalize(),
    el = (Math.asin(dir.y) * 180) / Math.PI,
    w = 1 - sm(40, 70, el),
    tint = new T.Color(1, 1, 1).lerp(new T.Color(1.05, 0.985, 0.92), w);
  sun.color.set(0xfff3e0).lerp(new T.Color(0xffc880), w);
  hemi.color.set(0xc4d9ee).lerp(new T.Color(0xe4d2c8), w * 0.6);
  scene.fog.color.set(HORIZON).multiply(tint);
  scene.background.copy(scene.fog.color);
  skyGroup.children[0].material.color.copy(tint);
  if (sceneIdx == 2) {
    rainSky();
    return;
  }
  skyAt(
    new T.Sprite(
      new T.SpriteMaterial(skm({ map: sunT, color: sun.color.clone().lerp(new T.Color(0xffffff), 0.45) }))
    ),
    dir,
    44
  );
}
/* Post-rain sky: cool grey-blue overcast, no sun disc (called from sunLight in scene index 2 only; build() resets everything) */
function rainSky() {
  const dm = new T.Color(0.8, 0.84, 0.88);
  scene.fog.color.multiply(dm);
  scene.background.copy(scene.fog.color);
  skyGroup.children[0].material.map = tSkR;
  cmV.forEach(m => m.color.set(0xb4bfce));
  cmC.color.set(0xb4bfce);
  hemi.color.set(0xc9d4de);
  hemi.groundColor.set(0x5f6a5c);
  sun.color.set(0xdfe6ee);
  wetMats.forEach(m => m.uniforms.cS.value.copy(scene.fog.color).lerp(new T.Color(1, 1, 1), 0.18));
}
/* r30 night sky (idea A5): stars + moon */
/* Moon: waxing crescent (evening: lit side on the right, turned towards the set sun), faint earthshine disc + soft halo, direction (-1,.175,.2) (~1 deg higher than r36, still inside Tour stop 4). Drawn at 256 px so the edge is crisp. */
const moonT = (() => {
  const n = 256,
    h = n / 2,
    R = 0.3 * h,
    c = document.createElement("canvas");
  c.width = c.height = n;
  const x = c.getContext("2d"),
    g = x.createRadialGradient(h, h, 0, h, h, h);
  [
    [0, "rgba(150,170,220,.16)"],
    [0.3, "rgba(150,170,220,.16)"],
    [0.34, "rgba(140,160,215,.10)"],
    [1, "rgba(120,140,200,0)"]
  ].forEach(q => g.addColorStop(q[0], q[1]));
  x.fillStyle = g;
  x.fillRect(0, 0, n, n);
  const t = document.createElement("canvas");
  t.width = t.height = n;
  const y = t.getContext("2d");
  y.translate(h, h);
  /* Evening (vespre) = waxing crescent: lit limb on the RIGHT, turned down-right towards the set sun. A waning
     crescent (lit on the left) only rises before dawn, so it cannot be seen in the evening. */
  y.rotate(0.45);
  y.fillStyle = "#ecf0fc";
  y.beginPath();
  y.arc(0, 0, R, 0, 6.2832);
  y.fill();
  y.globalCompositeOperation = "destination-out";
  y.beginPath();
  y.arc(-0.62 * R, 0, R * 0.98, 0, 6.2832);
  y.fill();
  x.drawImage(t, 0, 0);
  return new T.CanvasTexture(c);
})();
function nightSky() {
  const r = makeRng(871),
    P = [],
    C = [],
    md = vec3(-1, 0.175, 0.2).normalize();
  for (let i = 0; i < 340; i++) {
    const a = r() * 6.2832,
      e = 0.04 + 1.35 * Math.pow(r(), 1.5),
      q = 0.25 + 0.6 * r() * r();
    const ux = Math.cos(e) * Math.sin(a),
      uy = Math.sin(e),
      uz = Math.cos(e) * Math.cos(a),
      f = sm(0.03, 0.5, Math.acos(Math.max(-1, Math.min(1, ux * md.x + uy * md.y + uz * md.z))));
    P.push(460 * ux, 460 * uy, 460 * uz);
    C.push(q * f * 0.92, q * f * 0.95, q * f);
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(P, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(C, 3));
  const p = new T.Points(
    g,
    new T.PointsMaterial(skm({ vertexColors: true, size: 2.4, sizeAttenuation: false }))
  );
  p.renderOrder = -1.6;
  p.frustumCulled = false;
  skyFollow.add(p);
  skyAt(new T.Sprite(new T.SpriteMaterial(skm({ map: moonT }))), vec3(-1, 0.175, 0.2), 34);
}
/* Light pool baked into a fine polar grid (the ground's 6-8 m cells are too coarse): horizontal irradiance of a point source at height H, (H/d)^3, added over the paving and under the cast shadows. Halo = additive sprite round the bulb; the bulb itself stays in front. */
function lampGlow(H) {
  const NR = 28,
    NA = 48,
    R1 = 18,
    P = [],
    C = [],
    I = [];
  for (let i = 0; i <= NR; i++) {
    const q = R1 * Math.pow(i / NR, 1.3),
      f = Math.pow(H / Math.hypot(H, q), 3) * (1 - sm(0.55 * R1, R1, q));
    for (let j = 0; j <= NA; j++) {
      const a = (j / NA) * 6.2832;
      P.push(q * Math.cos(a), 0.017, q * Math.sin(a));
      C.push(0.23 * f, 0.16 * f, 0.075 * f);
    }
  }
  for (let i = 0; i < NR; i++)
    for (let j = 0; j < NA; j++) {
      const a = i * (NA + 1) + j,
        b = a + NA + 1;
      I.push(a, a + 1, b, b, a + 1, b + 1);
    }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(P, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(C, 3));
  g.setIndex(I);
  const m = new T.Mesh(
    g,
    new T.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false
    })
  );
  m.renderOrder = -1;
  world.add(m);
  const h = new T.Sprite(
    new T.SpriteMaterial({
      map: radT(
        [
          [0, "rgba(255,232,170,.9)"],
          [0.22, "rgba(255,218,140,.55)"],
          [0.5, "rgba(255,196,110,.14)"],
          [1, "rgba(255,180,90,0)"]
        ],
        128
      ),
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      fog: false
    })
  );
  h.scale.set(1.7, 1.7, 1);
  add(h, 0, H, 0);
}
/* Moth in the lamp scene (code scene 5 / tab 4). First one after 4-8 s, then a random gap after each one leaves (2 s + exponential, mean 9 s, max 30 s; the generator is seeded from the clock, so every build differs); it flies in, circles the bulb 6-9 s, flies off. Below the bulb and near it, it casts a faint soft shadow on the ground: central projection from the bulb, point = moth * H/(H - moth_y) (same geometry as cast(); no umbra is possible because the bulb is wider than the moth, so only a soft patch, radius capped .25-.6 m, position smoothed). Moved from tick at 15 Hz; nothing under reduced motion. */
const mtT = radT([
  [0, "rgba(255,255,255,1)"],
  [0.5, "rgba(255,255,255,.6)"],
  [1, "rgba(255,255,255,0)"]
]);
let mothState = null;
function moth(H) {
  const g = new T.Group(),
    c = new T.MeshBasicMaterial({ color: 0xf3e8c8, side: T.DoubleSide, fog: false }),
    wg = new T.PlaneGeometry(0.13, 0.1).rotateX(-Math.PI / 2).translate(0.065, 0, 0),
    wr = new T.Group(),
    wl = new T.Group(),
    a = new T.Mesh(wg, c),
    b = new T.Mesh(wg, c);
  b.scale.x = -1;
  wr.add(a);
  wl.add(b);
  g.add(
    new T.Mesh(
      new T.BoxGeometry(0.035, 0.035, 0.11),
      new T.MeshBasicMaterial({ color: 0xb9a77c, fog: false })
    ),
    wr,
    wl
  );
  g.visible = false;
  world.add(g);
  const sh = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.MeshBasicMaterial({ color: 0x121c30, map: mtT, transparent: true, opacity: 0, depthWrite: false })
  );
  sh.rotation.x = -Math.PI / 2;
  sh.position.y = 0.021;
  sh.visible = false;
  world.add(sh);
  const r = makeRng((Math.floor(performance.now() * 1000) % 2147483000) + 1);
  mothState = {
    g,
    wr,
    wl,
    sh,
    H,
    r,
    on: 0,
    tn: (performance.now() - T_START) / 1000 + 4 + r() * 4,
    px: 0,
    pz: 0,
    sv: 0,
    sx: 0,
    sz: 0
  };
}
function updMoth(tm, dt) {
  const M = mothState;
  if (!M.on) {
    if (tm < M.tn) return false;
    M.on = 1;
    M.t0 = tm;
    M.D = 6 + M.r() * 3;
    M.ph = M.r() * 6.28;
    M.a1 = M.r() * 6.28;
    M.a2 = M.r() * 6.28;
    M.sv = 0;
    M.px = M.pz = 0;
    M.g.visible = true;
  }
  const u = tm - M.t0;
  if (u > M.D) {
    M.on = 0;
    M.tn = tm + 2 + Math.min(28, -Math.log(1 - M.r()) * 7);
    M.g.visible = false;
    M.sh.visible = false;
    return true;
  }
  const p = M.ph,
    H = M.H,
    fi = 1 - sm(0, 1.6, u),
    fo = sm(M.D - 1.6, M.D, u),
    fa = p + 1.5 * u + 0.8 * Math.sin(1.1 * u + p),
    rho = 0.7 + 0.18 * Math.sin(0.9 * u + 2 * p) + 0.07 * Math.sin(3.7 * u),
    dy = -0.45 + 0.3 * Math.sin(0.65 * u + p) + 0.14 * Math.sin(2.1 * u + 1.1) + 0.05 * Math.sin(8.3 * u),
    X = rho * Math.cos(fa) + fi * 9 * Math.cos(M.a1) + fo * 10 * Math.cos(M.a2),
    Z = rho * Math.sin(fa) + fi * 9 * Math.sin(M.a1) + fo * 10 * Math.sin(M.a2),
    Y = H + dy + fi * 2.5 + fo * 3.5;
  if (M.px || M.pz) {
    const vx = X - M.px,
      vz = Z - M.pz;
    if (vx * vx + vz * vz > 1e-5) M.g.rotation.y = Math.atan2(vx, vz);
  }
  M.px = X;
  M.pz = Z;
  M.g.position.set(X, Y, Z);
  const f = 0.1 + 0.5 * Math.sin(34 * tm);
  M.wr.rotation.z = f;
  M.wl.rotation.z = -f;
  const dz = Y - H,
    near = Math.hypot(X, Z, dz);
  let q = 0,
    t = 0;
  if (dz < -0.3) {
    t = H / -dz;
    q = sm(2.4, 1.2, near) * sm(0.3, 0.5, -dz) * sm(11, 8, Math.hypot(X * t, Z * t));
  }
  if (q > 0.01) {
    const gx = X * t,
      gz = Z * t;
    if (!M.sv) {
      M.sx = gx;
      M.sz = gz;
      M.sv = 1;
    } else {
      const k = 1 - Math.exp(-dt * 9);
      M.sx += (gx - M.sx) * k;
      M.sz += (gz - M.sz) * k;
    }
    const R = Math.min(0.6, Math.max(0.25, 0.075 * t));
    M.sh.position.set(M.sx, 0.021, M.sz);
    M.sh.scale.set(2 * R, 2 * R, 1);
    M.sh.material.opacity = 0.34 * q;
    M.sh.visible = true;
  } else {
    M.sh.visible = false;
    M.sv = 0;
  }
  return true;
}
/* Lit windows, quads over the panes of the wall texture (mkWn: 4 panes), front face only, one mesh per house inside its cut-away group */
function litWindows(g, w, d, h, id) {
  const rx = Math.max(1, Math.round(w / 3.2)),
    ry = Math.max(2, Math.round(h / 3.2)),
    P = [],
    I = [];
  for (let i = 0; i < rx; i++)
    for (let j = 0; j < ry; j++) {
      if (hs(id * 13 + i, j * 7 + 3) > 0.27) continue;
      [
        [0.375, 0.484],
        [0.516, 0.625]
      ].forEach(u =>
        [
          [0.344, 0.5625],
          [0.594, 0.8125]
        ].forEach(v => {
          const x0 = -w / 2 + ((i + u[0]) / rx) * w,
            x1 = -w / 2 + ((i + u[1]) / rx) * w,
            y0 = ((j + v[0]) / ry) * h,
            y1 = ((j + v[1]) / ry) * h,
            b = P.length / 3,
            z = d / 2 + 0.015;
          P.push(x0, y0, z, x1, y0, z, x1, y1, z, x0, y1, z);
          I.push(b, b + 1, b + 2, b, b + 2, b + 3);
        })
      );
    }
  if (!I.length) return;
  const q = new T.BufferGeometry();
  q.setAttribute("position", new T.Float32BufferAttribute(P, 3));
  q.setIndex(I);
  g.add(new T.Mesh(q, new T.MeshBasicMaterial({ color: 0xe9b45c })));
}
