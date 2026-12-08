function buildChimney() {
  const d = V4_[variant],
    h1 = d.h - d.e,
    D = (d.d * d.f) / (d.b - d.f),
    H = h1 * (1 + d.d / (d.b - d.f)) + d.e,
    k = d.e / 1.68,
    zF = 6,
    zT = zF - D,
    AP = D - zF - 8,
    zP = zF + d.d,
    zE1 = zF + d.f,
    zE2 = zP + d.b,
    zc = (zT + zE2) / 2,
    r = 1.05 * (D + d.d + d.b);
  RK = [];
  XF = (x, z) => z > 6 || z < -AP - 9;
  scene.background = new T.Color(HORIZON);
  scene.fog = new T.Fog(HORIZON, 100, 410);
  grass(900, 450, 0, 225, 0, 0, [-AP - 110, 110], 1);
  grass(900, 450 - AP, 0, -(AP + (450 - AP) / 2), 0, 0, [-AP - 110, 110], 1);
  banks(AP);
  const w = new T.Mesh(
    new T.PlaneGeometry(900, AP),
    new T.MeshLambertMaterial({ map: texRepeat(tWa, 900 / 8, AP / 8) })
  );
  w.rotation.x = -Math.PI / 2;
  add(w, 0, -0.6, -AP / 2);
  animTime.value = 0;
  waterFx(w.material, 1, AP / 8); /* calm river; animTime is 0 in this scene: static */
  sun.position.set(-18, 60, -30);
  sunDir = sun.position.clone();
  seed = 601;
  for (let i = 0; i < 12; i++) {
    const x = -40 + rnd() * 80,
      z = 3 + rnd() * 16,
      q = 0.25 + rnd() * 0.4;
    if (Math.abs(x) < 4) continue;
    rock(x, z, q, 0x8a857b);
  }
  /* chimney: tapered brick shaft, top corbel; the top (y=H) is the target point */
  const br = (a, b) => new T.MeshLambertMaterial({ map: texRepeat(tBr, a, b) }),
    rb = 0.045 * H + 0.7,
    rp = rb * 0.5,
    hs = H - 0.7 - 2.2;
  add(new T.Mesh(new T.BoxGeometry(2 * rb + 1.6, 2.2, 2 * rb + 1.6), br(3, 1)), 0, 1.1, zT);
  add(new T.Mesh(new T.CylinderGeometry(rp, rb, hs, 12), br(6, hs / 2.2)), 0, 2.2 + hs / 2, zT);
  [0.33, 0.68].forEach(u => {
    const rr = rb + (rp - rb) * u + 0.07;
    add(new T.Mesh(new T.CylinderGeometry(rr, rr, 0.16, 12), mat(0x2c2a2a)), 0, 2.2 + hs * u, zT);
  });
  add(new T.Mesh(new T.CylinderGeometry(rp + 0.3, rp + 0.1, 0.7, 12), mat(0x5a3a2c)), 0, H - 0.35, zT);
  const cd = new T.Mesh(new T.CircleGeometry(rp + 0.05, 12), bas(0x1c1713));
  cd.rotation.x = -Math.PI / 2;
  add(cd, 0, H - 0.02, zT);
  ao(0, zT, 2 * rb + 1.6, 2 * rb + 1.6, 1.5);
  earth(0, zT, rb + 3);
  ao(-14.5, zT - 2, 20, 11, 1.6);
  /* Old factory hall beside the chimney (no cast shadow, cut away when between camera and subject). One storey
     (eaves 4.8 m, ridge 7.2 m) so the 13.6-17 m chimney clearly towers over it (r101, owner R5). */
  {
    const g = new T.Group(),
      hw = 20,
      hd = 11,
      hh = 4.8,
      bm = new T.Mesh(new T.BoxGeometry(hw, hh, hd), br(8, 3));
    bm.position.y = hh / 2;
    g.add(bm);
    const ro = new T.Mesh(
      gable(hw, hd, 2.4, 0.5),
      new T.MeshLambertMaterial({ map: texRepeat(tRf, 9, 3), side: T.DoubleSide })
    );
    ro.position.y = hh;
    g.add(ro);
    const en = new T.Mesh(
      gends(hw, hd, 2.4),
      new T.MeshLambertMaterial({ color: 0x8d4a37, side: T.DoubleSide })
    );
    en.position.y = hh;
    g.add(en);
    for (let i = 0; i < 5; i++) {
      const wn = new T.Mesh(new T.BoxGeometry(1.3, 1.9, 0.14), mat(0x2b2a28)),
        li = new T.Mesh(new T.BoxGeometry(1.6, 0.18, 0.2), mat(0x9a8f80)),
        si = new T.Mesh(new T.BoxGeometry(1.5, 0.1, 0.24), mat(0x9a8f80));
      wn.position.set(-8 + i * 4, 2.45, hd / 2 + 0.05);
      li.position.set(-8 + i * 4, 3.49, hd / 2 + 0.06);
      si.position.set(-8 + i * 4, 1.45, hd / 2 + 0.08);
      g.add(wn, li, si);
    }
    g.position.set(-14.5, 0, zT - 2);
    g.userData.bake = 1;
    world.add(g);
    /* r113: the hall hides only when the sight line camera -> chimney really crosses its box (footprint 20 x 11 + 2 m margin, 7.5 m high); the old test (within rho + 9 = 20 m of its centre) hid it far too often */
    occluders.push({ ms: [g], x: -14.5, z: zT - 2, rho: 11, hh: 8, bx: [-14.5 - hw / 2 - 2, -14.5 + hw / 2 + 2, zT - 2 - hd / 2 - 2, zT - 2 + hd / 2 + 2, 7.5] });
  }
  /* two equal poles, the peg of the 1st sighting, the person at the 2nd sighting */
  /* Poles and the peg are animated poles entries (group + shadow group, hidden until she hammers them in, drop-in .35 s). Script = the statement: plants pole 2, then pole 1, stands behind pole 1 and backs off while looking at the chimney top, scans, steps aside and hammers the peg at E1; walks to pole 2, backs off to E2 = old static pose (0,zE2) facing -z. Clock-seeded pace/pauses (rq, never rnd()/sd); go:1 = starts at once; fin:plEnd = everything planted under reduced motion. */
  const mv = n => {
    const g = new T.Group();
    while (world.children.length > n) g.add(world.children[n]);
    world.add(g);
    return g;
  };
  const pole = z => {
    let n = world.children.length;
    add(new T.Mesh(new T.CylinderGeometry(0.07, 0.07, d.h, 6), mat(0x777777)), 0, d.h / 2, z);
    add(new T.Mesh(new T.BoxGeometry(0.35, 0.22, 0.03), mat(0xe0b83a)), 0.2, d.h - 0.51, z);
    const g = mv(n);
    n = world.children.length;
    cast(
      [...ring(0.07, 0, 0, 0, 6), ...ring(0.07, d.h, 0, 0, 6), [0.37, d.h - 0.62, 0], [0.37, d.h - 0.4, 0]],
      0,
      z
    );
    poles.push({ g, s: mv(n), l: { h: 0 }, tp: null });
    return poles[poles.length - 1];
  };
  const pB = pole(zP),
    pA = pole(zF);
  let n1 = world.children.length;
  add(new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.6, 6), mat(0xb03a2e)), 0, 0.3, zE1);
  const pgG = mv(n1);
  n1 = world.children.length;
  cast([...ring(0.05, 0, 0, 0, 6), ...ring(0.05, 0.6, 0, 0, 6)], 0, zE1);
  poles.push({ g: pgG, s: mv(n1), l: { h: 0 }, tp: null });
  const pg = poles[poles.length - 1];
  plStep(-9);
  const o3 = Object.assign({}, PROT, { walk: 1, look: Math.atan2(H - d.e, zE2 - zT) }),
    pp = person(0, zE2, o3);
  eyePerson = pp;
  pp.rotation.y = Math.PI;
  pp.scale.setScalar(k);
  {
    const rq = makeRng((((performance.now() * 1000) | 0) % 2147483000) + 7),
      jt = (a, b) => a + (b - a) * rq(),
      vs = () => jt(1.6, 2.05),
      sp = () => jt(1.8, 2.6),
      bk = () => jt(0.8, 1),
      H2 = Math.PI / 2,
      sx = -0.6,
      x0 = -jt(0.4, 0.9),
      z0 = zP + jt(3, 4);
    walker(pp, k, o3, {
      go: 1,
      x0,
      z0,
      fy: Math.PI,
      fin: plEnd,
      pitch: (x, z) => Math.atan2(H - d.e, z - zT),
      moves: [
        { x: sx, z: zP, v: vs() },
        { x: sx, z: zP, w: sp(), face: H2, act: "plant", pl: pB },
        { x: sx, z: zF, v: vs() },
        { x: sx, z: zF, w: sp(), face: H2, act: "plant", pl: pA },
        { x: 0, z: zF + 0.8, v: vs() },
        { x: 0, z: zE1, v: bk(), face: Math.PI, lk: 1 },
        { x: 0, z: zE1, w: jt(2, 3), face: Math.PI, act: "look" },
        { x: 0.45, z: zE1, v: vs() },
        { x: 0.45, z: zE1, w: sp(), face: -H2, act: "plant", pl: pg },
        { x: 0.45, z: zP + 1.3, v: vs() },
        { x: 0, z: zE2, v: bk(), face: Math.PI, lk: 1 }
      ]
    });
    if (!reducedMotion.matches) walkPose(0, 0.1, walk1);
    idle(pp, o3, 1).tg = [
      { x: 0, y: H, z: zT, wt: 3 },
      { x: 0, y: 0.6, z: zE1, wt: 2, ok: () => pg.s.visible },
      { x: 0, y: d.h, z: zP, wt: 1.5, ok: () => pB.s.visible },
      { x: 0, y: d.h, z: zF, wt: 1.5, ok: () => pA.s.visible },
      { x: -14.5, y: 4, z: zT - 2, wt: 1.5 }
    ]; /* Chimney top, peg, poles, factory hall */
  }
  /* Red dashed = 2nd line of sight (eye E2 -> pole tip -> chimney top). Hidden while the camera is within 4 m of
     E2 (end-on there) or of the first eye position E1 (from E1 it lies in the same vertical plane and would rise
     out of the chimney top exactly when the pupil must see "pole tip = chimney top"). */
  {
    const E = vec3(0, d.e, zE2),
      Tp = vec3(0, H, zT);
    sightLine = { g: dashLine(E.clone().lerp(Tp, 0.3 / E.distanceTo(Tp)), Tp, 1.6, 1.0, 0xb03a2e), p: E, p2: vec3(0, d.e, zE1) };
  }
  const G = [0x3f6a32, 0x4b7536, 0x335a2c, 0x5a7a3a],
    Y = [0x8a9a4a, 0xb0aa62, 0x6f8f45];
  seed = 603;
  for (let i = 0; i < 22; i++) {
    const x = -45 + rnd() * 90,
      z = 8 + rnd() * 22,
      t = rnd(),
      s = 1 + rnd() * 0.8;
    if (Math.abs(x) < 6 || !okz(x, z, 1.5)) continue;
    t < 0.6 ? bush(x, z, s, G) : tuft(x, z, 1.2, Y);
  }
  seed = 607;
  for (let i = 0; i < 26; i++) {
    const x = -60 + rnd() * 120,
      z = zT - 4 - rnd() * 40,
      t = rnd(),
      s = 1 + rnd() * 0.8;
    if (Math.abs(x) < 30 && z > zT - 14) continue;
    t < 0.6 ? bush(x, z, s * 1.6, G) : tuft(x, z, 1.2, Y);
  }
  seed = 609;
  for (let i = 0; i < 4; i++) {
    const x = -70 + rnd() * 140,
      z = -AP - 1 - rnd() * 5;
    if (Math.abs(x) < 32) continue;
    willow(x, z, 1 + rnd() * 0.6);
  }
  /* r108: five mallards on the near bank and in the river instead of the far-bank cows and sheep. r111 (owner): three (a pair on the bank + a female in the river); the entries keep the seed of their old index, so their plans are the ones they had */
  [
    [-6.5, 2.2, 1, 1, 0],
    [-4.8, 3.4, 1, 0, 1],
    [-2.2, -3.2, 0, 0, 3]
  ].forEach(p => duck(p[0], p[1] - bkE(p[0], 0), p[2], p[3], 1201 + p[4] * 97, -10, 0, AP)); /* r114 (owner): moved from x 12..19 to x -6.5..-2 (wander band -10..0, was 7..27): the bank in front of the narrator's axis, in the left half of the home view (she stands at x = 0, z = zE2), instead of the far right edge */
  fence(-36, -14, 22);
  fence(15, 38, 19);
  hay(-20, 15, 0.3);
  hay(-25, 17, -0.4);
  hay(22, 13, 0.2);
  [
    [-12, 14, 0.9],
    [12, 17, 1],
    [-30, 26, 1],
    [30, 22, 0.9],
    [-8, 30, 1]
  ].forEach(f => flowers(f[0], f[1], f[2]));
  hills(0, zc, 241);
  forest(0, zc, 190, 1.7 * r, 1.7 * r + 140, 251);
  pink(vec3(0, 0, zT), vec3(0, H, zT), Math.max(0.08, 0.012 * H));
  const eP = z => [0, -Math.atan2(H - d.e, z - zT), Math.hypot(z - zT, H - d.e), 0, H, zT, 3, 4.5, 1];
  /* r119-r120 Mides: data of the card (+ total height with ?distractors=1); pole height on one pole only (owner S5) */
  {
    const up = vec3(0, 1, 0),
      zz = vec3(0, 0, 1),
      ht = (d.e * 1.8) / 1.68;
    cota(vec3(0, 0, zF), vec3(0, d.h, zF), fmtNum(d.h) + " m", zz, vec3(0.45, 0, 0));
    cota(vec3(0, 0.03, zF), vec3(0, 0.03, zP), fmtNum(d.d) + " m", up, vec3(0.6, 0, 0));
    cota(vec3(0, 0.03, zF), vec3(0, 0.03, zE1), fmtNum(d.f) + " m", up, vec3(1.3, 0, 0));
    cota(vec3(0, 0.03, zP), vec3(0, 0.03, zE2), fmtNum(d.b) + " m", up, vec3(0.6, 0, 0));
    cota(vec3(0, 0, zE2), vec3(0, d.e, zE2), Math.round(d.e * 100) + " cm", zz, vec3(0.45, 0, 0));
    if (DISTRACTORS) cota(vec3(0, 0, zE2), vec3(0, ht, zE2), Math.round(ht * 100) + " cm", zz, vec3(0.9, 0, 0));
  }
  return {
    az: 0.3,
    el: 0.06,
    r: r * 0.75,
    t: [0, 0.2 * H, zc],
    tour: [
      [1.1, 0.1, r, 0, 0.45 * H, zc, 3, 2.6],
      /* r116 (owner, X1): low oblique side view from the near bank framing both poles, the peg of the 1st observation (E1)
         and the narrator at the 2nd (E2) */
      {
        az: 1.15,
        el: 0.22,
        fit: [vec3(0, 0, zF), vec3(0, d.h, zF), vec3(0, 0, zP), vec3(0, d.h, zP), vec3(0, 0, zE1), vec3(0, 0, zE2 + 0.6), vec3(0, 1.8, zE2)],
        d: 2.6,
        w: 3
      },
      eP(zE1),
      eP(zE2)
    ]
  };
}
