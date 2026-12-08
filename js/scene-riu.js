const bkE = (x, s) => {
  const o = s ? 71 : 19,
    n =
      0.4 * vn(x / 26 + o, s * 5.3) +
      0.3 * vn(x / 10 + o * 2, s * 3.1) +
      0.2 * vn(x / 3.6 + o * 3, s * 1.7) +
      0.1 * vn(x / 1.5 + o * 4, s * 0.7);
  let e = 0.5 + 3.9 * n;
  if (!s) {
    const p = 1 - sm(1.5, 4.5, Math.abs(x - 1));
    e = e * (1 - p) + 2 * p;
  }
  return e;
};
/* irregular banks: dry skirt between the straight survey line (z=0 / z=-AP) and a wobbly water edge, plus a mud wall down to the water */
function banks(AP) {
  const N = 450,
    st = 2,
    P = [],
    C = [],
    U = [],
    I = [];
  [0, 1].forEach(s => {
    const b = P.length / 3;
    for (let i = 0; i <= N; i++) {
      const x = -450 + i * st,
        z0 = s ? -AP : 0,
        ze = s ? -AP + bkE(x, 1) : -bkE(x, 0);
      P.push(x, 0, z0, x, 0, ze, x, 0, ze, x, -0.85, ze);
      C.push(0.9, 0.9, 0.86, 0.34, 0.31, 0.26, 0.5, 0.41, 0.28, 0.3, 0.24, 0.17);
      U.push(x / 4, -z0 / 4, x / 4, -ze / 4, x / 4, -ze / 4, x / 4, -ze / 4 - 0.2);
    }
    for (let i = 0; i < N; i++) {
      const a = b + i * 4,
        c = b + (i + 1) * 4;
      I.push(a, a + 1, c, a + 1, c + 1, c, a + 2, a + 3, c + 2, a + 3, c + 3, c + 2);
    }
  });
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(P, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(C, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(U, 2));
  g.setIndex(I);
  g.computeVertexNormals();
  add(
    new T.Mesh(
      g,
      new T.MeshLambertMaterial({ map: texRepeat(rt, 1, 1), vertexColors: true, side: T.DoubleSide })
    ),
    0,
    0,
    0
  );
  {
    const s0 = seed,
      q = makeRng(733),
      GC = [0x6f8f3a, 0x5d7d33, 0x86a147];
    for (let i = 0; i < 44; i++) {
      const s1 = i % 2;
      tuft(-70 + q() * 140, s1 ? -AP - 0.5 - q() * 1.5 : 0.5 + q() * 1.5, 0.8 + q() * 0.7, GC);
    }
    seed = s0;
  }
}
function buildRiver() {
  const d = V2_[variant],
    AB = d.ab,
    AC = d.ab + d.bc,
    CD = d.cd,
    AP = (CD * AB) / d.bc,
    TH = 0.07;
  RK = [];
  world.rotation.z = TH;
  scene.background = new T.Color(HORIZON);
  scene.fog = new T.Fog(HORIZON, 60, 340);
  sunDir = vec3(40, 80, 30).applyAxisAngle(vec3(0, 0, 1), -TH);
  sun.position.set(40, 80, 30);
  grass(900, 450, 0, 225, rt, 1, [-AP - 110, 110]);
  grass(900, 450 - AP, 0, -(AP + (450 - AP) / 2), rt, 1, [-AP - 110, 110]);
  seed = 11;
  for (let i = 0; i < 9; i++) rock(-20 + rnd() * 40, 2 + rnd() * 14, 0.25 + rnd() * 0.4, 0x8a857b);
  seed = 23;
  for (let i = 0; i < 26; i++) {
    const x = -60 + rnd() * 140,
      z = -(AP + 3) - rnd() * 45,
      r = 0.5 + rnd() * rnd() * 3.2;
    if ((Math.abs(x) < 16 && z > -AP - 18 && r > 1.2) || Math.hypot(x, z + AP) < 7) {
      rnd();
      rnd();
      rnd();
      rnd();
      continue;
    }
    rock(x, z, r, [0x8a857b, 0x7a756c, 0x9a9488][i % 3]);
  }
  seed = 37;
  [
    [-35, -62, 9],
    [22, -92, 10],
    [55, -60, 8],
    [-75, -78, 15]
  ].forEach(b => rock(b[0], b[1], b[2], 0x7a756c));
  banks(AP);
  const cl = (x, z, r) => Math.min(Math.max(z, -AP + bkE(x, 1) + r + 0.3), -bkE(x, 0) - r - 0.3);
  const w = new T.Mesh(
    new T.PlaneGeometry(900, AP),
    new T.MeshLambertMaterial({ map: texRepeat(tWa, 900 / 8, AP / 8) })
  );
  w.rotation.x = -Math.PI / 2;
  add(w, 0, -0.6, -AP / 2);
  waterFx(w.material, 0, AP / 8);
  const foam = (x, z, pw, pd, o, a) => {
    const f = new T.Mesh(
      new T.PlaneGeometry(pw, pd),
      new T.MeshBasicMaterial({ map: ft, transparent: true, opacity: o, depthWrite: false })
    );
    f.rotation.x = -Math.PI / 2;
    f.rotation.z = a || 0;
    f.position.set(x, -0.58, z);
    world.add(f);
  };
  seed = 41;
  for (let i = 0; i < 12; i++)
    foam(
      -30 + rnd() * 90,
      -3 - rnd() * (AP - 6),
      4 + rnd() * 6,
      0.8 + rnd() * 0.8,
      0.22 + rnd() * 0.12,
      rnd() * 0.3 - 0.15
    );
  const stone = (x, z, r) => {
    const m = new T.Mesh(rockGeo(r, x, z), matT(0x77736b, RKt2)); /* river stone: same irregular rock as the banks (r101) */
    m.position.set(x, -0.62 + r * 0.55, z);
    world.add(m);
    foam(x, z, r * 4.6, r * 4.6, 0.7, rnd() * 6);
    foam(x - r * 3.2, z, r * 7, r * 2.4, 0.5, rnd() * 0.2 - 0.1);
  };
  seed = 53;
  for (let i = 0; i < 16; i++) {
    const x = -25 + rnd() * 75,
      z = -3 - rnd() * (AP - 6),
      r = 0.5 + rnd() * 0.6;
    if (x > -3 && x < AB + 2) continue;
    stone(x, cl(x, z, r), r);
  }
  seed = 67;
  [-16, -9, AC + 7].forEach(rx => {
    for (let j = 0; j < 6; j++) {
      const sx = rx + rnd() * 4 - 2,
        sz = -2 - rnd() * (AP - 4);
      const rr = 0.35 + rnd() * 0.45;
      stone(sx, cl(sx, sz, rr), rr);
      foam(sx - 2, sz + rnd() - 0.5, 3 + rnd() * 3, 1.5 + rnd(), 0.4, rnd() * 0.4 - 0.2);
    }
  });
  [
    ["A", 0, 0],
    ["B", AB, 0],
    ["C", AC, 0],
    ["D", AC, CD]
  ].forEach(p => {
    const mv = n => {
      const g = new T.Group();
      while (world.children.length > n) g.add(world.children[n]);
      world.add(g);
      return g;
    };
    let n = world.children.length;
    stake(p[1], p[2], 0xe0b83a, 3);
    const pg = mv(n),
      pl = label(vec3(p[1], 3.7, p[2]), p[0]);
    n = world.children.length;
    cast([...ring(0.05, 0, 0, 0, 6), ...ring(0.05, 3, 0, 0, 6), [0.37, 2.38, 0], [0.37, 2.6, 0]], p[1], p[2]);
    poles.push({ g: pg, s: mv(n), l: pl, tp: null });
  });
  plStep(-9);
  const bn = Math.hypot(d.bc, CD),
    ux = d.bc / bn,
    uz = CD / bn,
    sg = 0.45,
    th = Math.atan2(-ux, -uz),
    cx = -0.7 * ux,
    pz = -AP - 0.7 * uz;
  const pr = new T.Mesh(rockGeo(0.5, 0, -1), matT(0x756f66, RKt2));
  pr.scale.set(0.8, 0.6, 1.4);
  pr.rotation.y = th;
  add(pr, cx, 0.25, pz);
  label(vec3(cx, 1.6, pz), "P");
  const e = [];
  [-1, -0.5, 0, 0.5, 1].forEach(l => {
    const rr = Math.sqrt(1 - l * l);
    for (let i = 0; i < 12; i++) {
      const a = i * 0.5236;
      const qx = 0.4 * rr * Math.cos(a),
        qz = 0.7 * rr * Math.sin(a);
      e.push([qx * Math.cos(th) + qz * Math.sin(th), 0.25 + 0.3 * l, -qx * Math.sin(th) + qz * Math.cos(th)]);
    }
  });
  cast(e, cx, pz);
  const q2 = [AB + sg * ux, sg * uz],
    q1 = [AC - sg * ux, CD - sg * uz];
  const rq = makeRng((((performance.now() * 1000) | 0) % 2147483000) + 7),
    jt = (a, b) => a + (b - a) * rq(),
    H2 = Math.PI / 2,
    [pA, pB, pC, pD] = poles,
    fq = Math.atan2(ux, uz),
    fy = Math.atan2(-ux, -uz),
    vs = () => jt(1.6, 2.05),
    sp = () => jt(2, 2.9);
  /* No 5 s pause (go:1), and each figure gets its own pseudo-random pace, pauses, lane and facing (clock-seeded rq, never rnd()/sd), so they do not move in lockstep */
  let i1 = null,
    i2 = null,
    cp,
    np; /* Partner glances need both figures */
  {
    const co = Object.assign({}, COMP, { walk: 1 });
    cp = person(q2[0], q2[1], co);
    cp.rotation.y = fq;
    const zl = jt(0.75, 1.15),
      x0 = -jt(0.45, 0.9),
      f2 = H2 + jt(-0.3, 0.3);
    walker(cp, 1, co, {
      go: 1,
      skip: 2,
      two: 1,
      x0,
      z0: zl,
      fy: fq,
      moves: [
        { x: x0, z: zl, w: jt(0.6, 1.3), face: Math.PI + jt(-0.25, 0.25) },
        {
          x: x0,
          z: zl,
          w: sp(),
          face: f2
        } /* r82 owner: the companion no longer mimics planting (she has no pole): act:"plant" removed */,
        { x: AB - 0.6 + x0 + 0.6, z: zl + jt(-0.1, 0.1), v: vs() },
        { x: AB + x0, z: zl, w: sp(), face: f2 },
        { x: q2[0], z: q2[1], v: vs() }
      ]
    });
    i1 = idle(cp, co, 1);
  }
  {
    const o1 = Object.assign({}, PROT, { walk: 1 });
    np = person(q1[0], q1[1], o1);
    np.rotation.y = fy;
    walker(np, 1, o1, {
      go: 1,
      skip: 2,
      x0: -0.6,
      z0: 0,
      fy,
      fin: plEnd,
      moves: [
        { x: -0.6, z: 0, w: jt(0.6, 1.2), face: Math.PI },
        { x: -0.6, z: 0, w: sp(), face: H2, act: "plant", pl: pA },
        { x: AB - 0.6, z: jt(-0.05, 0.15), v: vs() },
        { x: AB - 0.6, z: 0, w: sp(), face: H2, act: "plant", pl: pB },
        { x: AC - 0.6, z: jt(-0.05, 0.15), v: vs() },
        { x: AC - 0.6, z: 0, w: sp(), face: H2, act: "plant", pl: pC },
        { x: AC - 0.6, z: CD - 1.4, v: vs() },
        { x: q1[0], z: q1[1], v: vs() },
        { x: q1[0], z: q1[1], w: jt(2, 3.2), face: fy, act: "look" },
        { x: q1[0], z: q1[1], w: sp(), face: fq, act: "plant", pl: pD }
      ]
    });
    i2 = idle(np, o1, 1);
  }
  {
    const tg = pt => [
      { x: cx, y: 0.4, z: pz, wt: 1.5 },
      ...[
        [pA, 0, 0],
        [pB, AB, 0],
        [pC, AC, 0],
        [pD, AC, CD]
      ].map(e => ({ x: e[1], y: 2.6, z: e[2], wt: 1.5, ok: () => e[0].s.visible })),
      { f: () => ({ x: pt.position.x, y: 1.62, z: pt.position.z }), wt: 3 }
    ];
    i1.tg = tg(np);
    i2.tg = tg(cp);
  } /* Rock P, planted poles, partner */
  veg(AC, CD, AP);
  cairn(AC + 14, -AP - 9);
  flock(4, -31, -13, -AP - 27, -AP - 11, 951, [], 0);
  flock(
    3,
    AC + 7,
    AC + 27,
    -AP - 28,
    -AP - 14,
    953,
    [
      [AC + 14, -AP - 9, 3],
      [AC + 10, -AP - 15, 3]
    ],
    1
  );
  birds(-4, 8, -AP - 22, 13, 3, 957);
  {
    const fr = makeRng(331);
    for (let k = 0, t = 0; k < 16 && t < 400; t++) {
      const nr = fr() < 0.6,
        x = -36 + fr() * (AC + 76),
        z = nr ? 2.5 + fr() * 16 : -AP - 2.5 - fr() * 20,
        q = 0.7 + fr() * 0.5;
      if (nr ? x > -8 && x < AC + 8 && z < CD + 6 : Math.abs(x) < 9 && z > -AP - 16) continue;
      if (!okz(x, z, 2)) continue;
      flowers(x, z, q);
      k++;
    }
  }
  [
    [-14, 5, 0.9],
    [AC + 16, 8, 1],
    [-26, -AP - 14, 1.1],
    [AC + 10, -AP - 15, 0.9]
  ].forEach(f => flowers(f[0], f[1], f[2]));
  hills(0, -AP / 2, 227);
  forest(0, -AP / 2, 160, 85, 200, 229);
  /* Only the sight line P-B-D that the statement mentions is drawn (no 2D scheme on the ground: the pupils draw it) */
  dashLine(vec3(0, 0.12, -AP), vec3(AC, 0.12, CD), 1.2, 0.8, 0xb03a2e);
  pink(vec3(0, 0.2, 0), vec3(0, 0.2, -AP), 0.14);
  const tx = 0.48 * AC;
  /* In portrait (ak>1, phones) the home view was centred at .48*AC and the protagonists (x~-.6, start of the baseline) fell outside the frame: the target slides towards x=0 as ak grows (ak 1 = unchanged) */
  const txh = k => tx * (1 - 0.85 * Math.min(1, Math.max(0, (k - 1) / 0.5)));
  /* r119-r120 Mides: data of the card (+ pole height with ?distractors=1) */
  {
    const up = vec3(0, 1, 0);
    cota(vec3(0, 0.08, 0), vec3(AB, 0.08, 0), "AB = " + fmtNum(AB) + " m", up, vec3(0, 0, 0.7));
    cota(vec3(AB, 0.08, 0), vec3(AC, 0.08, 0), "BC = " + fmtNum(d.bc) + " m", up, vec3(0, 0, 0.7));
    cota(vec3(AC, 0.08, 0), vec3(AC, 0.08, CD), "CD = " + fmtNum(CD) + " m", up, vec3(0.7, 0, 0));
    if (DISTRACTORS) cota(vec3(0, 0, 0), vec3(0, 3, 0), "3 m", vec3(0, 0, 1), vec3(-0.45, 0, 0));
  }
  return {
    az: 0.324,
    el: 0.492,
    r: 0.422 * 52 * Math.max(1, Math.max(AC, AP + CD) / 30),
    t: k => [txh(k), txh(k) * TH + 0.8, (CD - AP) / 2 + 3],
    /* r108 (owner: P, A, B, C were not comfortable to see): the home view frames A, B, C, D, P with their labels */
    fit: [
      [0, -AP],
      [0, 0],
      [AB, 0],
      [AC, 0],
      [AC, CD]
    ].flatMap(p => [vec3(p[0], 0, p[1]), vec3(p[0], 3.6, p[1])]),
    /* r116 (owner, Tour review): 1 eye 1.7 m up, 2.2 m behind A, looking straight across at P (A's pole in front of P:
       AP crosses the river square to the bank); 2 low oblique view along the bank from beyond C: the poles at A, B, C in a
       row and CD leaving the bank towards D (framed by points); 3 the companion at B on the red line; 4 from D, B hides P.
       Removed: the close view of C alone and the near copy of the home view. Local coordinates: the world group is
       tilted by TH, so a local height y sits at about y + x*TH. */
    tour: [
      [0, Math.atan2(1.7 - 0.5, AP + 5), Math.hypot(AP + 5, 1.2), 0, 0.5, -AP, 2.6, 3.4, 1],
      {
        az: 1.2,
        el: 0.3,
        fit: [
          [0, 0],
          [AB, 0],
          [AC, 0],
          [AC, CD]
        ].flatMap(p => [vec3(p[0], 0, p[1]), vec3(p[0], 3.4, p[1])]),
        d: 2.8,
        w: 3
      },
      [0.4, 0.6, 16, AB, AB * TH + 0.3, 0, 2.4, 2.8],
      [Math.atan2(ux, uz), 0.1, (bn + 5) / Math.cos(0.1), AB, AB * TH + 1.3, 0, 3, 4.5, 1]
    ]
  };
}
