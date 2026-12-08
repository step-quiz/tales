/* r144 (owner, top-view picture: the pole and the narrator were too near the home camera, the 82 cm shadow could
   hardly be zoomed to): pole foot beside the fir on the far side, x = -.39 sh (in sun: the fir shadow runs along -x
   at z = 0 and is ~1.5 m wide there), z = -4.8 (was .56 sh, -2.2) */
function polePos(sh) {
  return [-0.39 * sh, -4.8];
}
/* neighbours of the measured fir: placed so that their own shadows (along -x, same sun) never touch the tree, its shadow, the pole or the person */
function grove(q, sh) {
  const r = makeRng(301),
    T0 = [],
    Ls = sh / q,
    ok = (x, z, s) => {
      const x0 = x - Ls * s - 2.7 * s,
        x1 = x + 2.7 * s,
        z0 = z - 2.8 * s,
        z1 = z + 2.8 * s;
      if (x0 < 8 && x1 > -sh - 3.5 && z0 < 5 && z1 > -13) return false; /* r144: was -5.5 (pole, route and sheep moved to -z) */
      /* r144: keep the home sight line clear (camera az 2.5 from the target near the pole, see buildTree) */
      const ux = x - (-0.39 * sh - 1.2), uz = z + 3.6, al = 0.6 * ux - 0.8 * uz;
      if (al > 0 && Math.abs(0.8 * ux + 0.6 * uz) < 4 + 0.35 * al + 2.7 * s) return false;
      return T0.every(t => Math.hypot(x - t[0], z - t[1]) > 4.2);
    },
    put = (n, xa, xb, za, zb, sa, sb) => {
      for (let k = 0, t = 0; k < n && t < 400; t++) {
        const x = xa + r() * (xb - xa),
          z = za + r() * (zb - za),
          s = q * (sa + r() * (sb - sa));
        if (!ok(x, z, s)) continue;
        T0.push([x, z, s]);
        k++;
      }
    };
  put(5, -38, -15, -12, 8, 0.6, 1);
  put(10, -28, 32, -46, -13, 0.55, 1);
  flock(
    2,
    -4,
    25,
    -34,
    -17,
    931,
    T0.map(t => [t[0], t[1], 3.2 * t[2] + 1.5]),
    0,
    1
  );
  /* r118 (owner): two sheep graze side by side ~5 m behind the narrator's end pose (camera side +z in the home view, so they are seen beyond her; from +x they are to her side), off the pole, the shadows and her route; tufts at their muzzles (head = local +x, world (cos ry, -sin ry)). The 3rd flock sheep moved here (flock 3 -> 2: its own makeRng, the other two keep their spots). Fixed spots; the tufts' rnd() calls are fenced by saving/restoring seed, so seeded layouts do not move. */
  {
    const sx = -1.29 * sh, sz = 4.2, sv = seed; /* r144 (owner chose option A): the sheep graze in the background on the right of the new home view, ~2.5 m beyond the fir shadow tip */
    [[sx - 0.2, sz - 6.6, 2.5], [sx + 1.1, sz - 7.1, 0.5]].forEach(([x, z, ry]) => {
      sheepA(x, z, ry);
      const hx = Math.cos(ry), hz = -Math.sin(ry);
      [[0.85, 0], [1.05, 0.45], [0.7, -0.5]].forEach(([f, l]) => tuft(x + hx * f - hz * l, z + hz * f + hx * l, 1.1, [0x8a9a4a, 0x6f8f45, 0xb0aa62]));
    });
    seed = sv;
  }
  T0.forEach(t => {
    const x = t[0],
      z = t[1],
      s = t[2],
      F = pineM(x, z, s, 0, 0.8 + r() * 0.32);
    cast(firHull(s, 12), x, z);
    F.children.forEach(m => windP(m.material));
    ao(x, z, 0, 0, 1.9 * s);
    occluders.push({ ms: [F], x, y: 4.5 * s, z, rho: 2.6 * s + 2.8, n: 1 });
  });
  const G = [0x3f6a32, 0x4b7536, 0x335a2c, 0x5a7a3a],
    Y = [0x8a9a4a, 0xb0aa62, 0x6f8f45];
  seed = 303;
  for (let i = 0; i < 14; i++) {
    const x = -36 + rnd() * 70,
      z = -4 - rnd() * 36,
      t = rnd(),
      s = 0.9 + rnd() * 0.7;
    if ((z > -12 && x > -14) || !T0.every(p => Math.hypot(x - p[0], z - p[1]) > (2.4 * p[2]) / q + 1.5))
      continue;
    t < 0.5 ? bush(x, z, s * 1.3, G) : tuft(x, z, 1.3, Y);
  }
  const fr = (x, z, m) =>
      !(x > -sh - 5.5 && x < 10 && z > -14 && z < 7) && /* r144: was -7 */ T0.every(t => Math.hypot(x - t[0], z - t[1]) > m),
    rr = makeRng(311);
  seed = 311;
  for (let k = 0, t = 0; k < 5 && t < 80; t++) {
    let x = -34 + rr() * 62,
      z = -40 + rr() * 50,
      rad = 0.5 + rr() * 0.9;
    if (!fr(x, z, 3.5)) continue;
    if (x > 8 && x < 20 && z > -8 && z < 4) x += 12; /* r118 (owner): the rock behind the narrator sat in the foreground when orbiting to +x: pushed 12 m farther (same rr() calls) */
    rock(x, z, rad, [0x8a857b, 0x7a756c, 0x9a9488][k % 3]);
    k++;
  }
  /* Scene 1 has a static grass meadow with a few tiny flowers instead of the tall flower patches. Nothing in the strip of the measured shadows. */
  const clear = (x, z) =>
      !(x > -sh - 3.5 && x < 0.56 * sh + 3.5 && z > -8 && z < 4.5) && /* r144: was -5 */
      okz(x, z, 0.3) &&
      T0.every(t => Math.hypot(x - t[0], z - t[1]) > 0.6),
    G1 = [],
    F1 = [],
    mr = makeRng(313),
    clumps = (L, n, per, rad, x0, x1, z0, z1, s0, s1) => {
      for (let k = 0, t = 0; k < n && t < n * 8; t++) {
        const cx = x0 + mr() * (x1 - x0),
          cz = z0 + mr() * (z1 - z0);
        if (!clear(cx, cz)) continue;
        k++;
        for (let j = 0; j < per; j++) {
          const x = cx + (mr() - 0.5) * 2 * rad,
            z = cz + (mr() - 0.5) * 2 * rad,
            q = s0 + mr() * (s1 - s0),
            ry = mr() * 3.14;
          if (clear(x, z)) L.push([x, z, q, ry]);
        }
      }
    };
  clumps(G1, 85, 6, 1.5, -34, 32, -34, 20, 0.75, 1.3);
  clumps(G1, 30, 7, 1.8, -8, 27, -36, -15, 0.8, 1.35);
  clumps(F1, 44, 3, 0.6, -28, 28, -30, 18, 0.8, 1.2);
  meadow(G1, tGr, 0.95, 0.4);
  meadow(F1, tFl, 0.55, 0.33);
}
/* Short static meadow billboards. Lambert with up-facing normals (lit exactly like the ground); both windings instead of DoubleSide so back faces are not darkened. One mesh per texture. */
const tGr = tex(
  64,
  32,
  (x, r) => {
    const C = ["#628a40", "#86ad58", "#587f3a", "#93b862", "#6d9446"];
    for (let i = 0; i < 46; i++) {
      const X = 3 + r() * 57,
        h = 7 + r() * 22 * (1 - Math.abs(X - 32) / 44),
        l = (r() - 0.5) * 7,
        c = C[(r() * 5) | 0];
      for (let k = 0; k < h; k++) dot(x, X + l * (k / h) * (k / h), 31 - k, c, k < h * 0.5 ? 2 : 1, 1);
    }
  },
  67
);
const tFl = tex(
  32,
  20,
  (x, r) => {
    const C = ["#f6f3e4", "#f4d648", "#f6f3e4", "#c79be0", "#ee7d92"];
    for (let i = 0; i < 5; i++) {
      const X = 3 + i * 5.6 + r() * 2,
        Y = 3 + r() * 9;
      dot(x, X + 1, Y + 2, "#4f7a34", 1, 18 - Y);
      dot(x, X, Y + 1, C[(r() * 5) | 0], 4, 2);
      dot(x, X + 1, Y, C[0], 2, 4);
      dot(x, X + 1, Y + 1, "#e3a52c", 2, 2);
    }
    for (let i = 0; i < 18; i++) {
      const X = r() * 31,
        h = 3 + r() * 6;
      dot(x, X, 20 - h, "#6d9446", 1, h);
    }
  },
  71
);
function meadow(L, t, w, h) {
  if (!L.length) return;
  const bp = billboardGeo.attributes.position.array,
    bu = billboardGeo.attributes.uv.array,
    bi = billboardGeo.index.array,
    P = [],
    N = [],
    U = [],
    I = [];
  let nv = 0;
  L.forEach(f => {
    const co = Math.cos(f[3]),
      si = Math.sin(f[3]);
    for (let k = 0; k < 8; k++) {
      const px = bp[k * 3] * w * f[2],
        py = bp[k * 3 + 1] * h * f[2],
        pz = bp[k * 3 + 2] * w * f[2];
      P.push(f[0] + px * co + pz * si, py, f[1] - px * si + pz * co);
      N.push(0, 1, 0);
      U.push(bu[k * 2], bu[k * 2 + 1]);
    }
    for (let k = 0; k < bi.length; k += 3)
      I.push(nv + bi[k], nv + bi[k + 1], nv + bi[k + 2], nv + bi[k], nv + bi[k + 2], nv + bi[k + 1]);
    nv += 8;
  });
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(P, 3));
  g.setAttribute("normal", new T.Float32BufferAttribute(N, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(U, 2));
  g.setIndex(I);
  world.add(new T.Mesh(g, new T.MeshLambertMaterial({ map: t, alphaTest: 0.5 })));
}
function buildTree() {
  const d = V1_[variant],
    k = d.ps / d.po,
    H = d.sh / k,
    q = H / 9;
  scene.background = new T.Color(HORIZON);
  scene.fog = new T.Fog(HORIZON, 60, 340);
  grass(900, 900, 0, 0, 0, 0, 0, 1);
  hills(0, 0, 211);
  forest(0, 0, 170, 52, 190, 223);
  sun.position.set(d.sh, H, 0);
  sunDir = sun.position.clone();
  pine(0, 0, q);
  ao(0, 0, 0, 0, 1.5 * q);
  earth(0, 0, 2.6 * q);
  grove(q, d.sh);
  birds(-6, 8.5, -48, 12, 4, 941);
  const [px, pz] = polePos(d.sh);
  /* The narrator walks in, plants the pole (drops in, its shadow appears on landing), walks along the pole's shadow to the tip, then goes to the old static pose. Same engine as scene 2 (PEOPLE-MOTION guide): pole + shadow in groups held out of mergeStatic via poles, narrator = walker (walk:1), final pose = r41-r44 static one (px+1.5,pz+.5, facing +z) */
  const mv = n => {
    const g = new T.Group();
    while (world.children.length > n) g.add(world.children[n]);
    world.add(g);
    return g;
  };
  /* She CARRIES the pole (group child of her arm U.ag[-1], grip .45 m above its foot), crouches, stands it on the ground, lets go and stands up (act:"set", see walkPose); no drop-in from the air */
  let n0;
  const pg = new T.Group(),
    pm = new T.Mesh(new T.CylinderGeometry(0.09, 0.09, d.po, 8), mat(0xb03a2e));
  pm.position.y = d.po / 2;
  pg.add(pm);
  const o1 = Object.assign({}, PROT, { tape: 1, walk: 1 }),
    np = person(px + 1.5, pz + 0.5, o1);
  np.U.ag[-1].add(pg);
  pg.position.set(-0.02, -1.06, 0.03);
  cast(firHull(q, 18), 0, 0);
  n0 = world.children.length;
  cast([...ring(0.09, 0, 0, 0, 8), ...ring(0.09, d.po, 0, 0, 8)], px, pz);
  poles.push({ g: pg, s: mv(n0), l: { h: 0 }, tp: null, hd: { x: px, z: pz }, ln: d.po, rd: 0.09 });
  plStep(-9);
  /* Clock-seeded pace/pauses/lane (rq, never rnd()/sd); go:1 = no wait for the pink mark (as r44b); fin:plEnd = pole planted under reduced motion. No castPerson: the walker rebuilds its own shadow every frame. */
  {
    const rq = makeRng((((performance.now() * 1000) | 0) % 2147483000) + 7),
      jt = (a, b) => a + (b - a) * rq(),
      vs = () => jt(1.6, 2.05),
      sp = () => jt(2, 2.9),
      x0 = px + jt(3, 3.6),
      z0 = pz - jt(1.5, 2.1),
      ax = px + 0.315 + jt(-0.04, 0.04),
      az = pz - 0.8 + jt(-0.04, 0.04),
      tx = px - d.ps,
      tz = pz - jt(0.5, 0.65);
    /* r74 owner: she ends 3.1 m from the pole, facing it (was 1.6 m, back to it); r144: 3.7 m (owner's red mark,
       beside the fir, sunlit side) */ const fx = px + 3.6,
      fz = pz + 1,
      fyw = Math.atan2(px - fx, pz - fz);
    walker(np, 1, o1, {
      go: 1,
      x0,
      z0,
      fy: fyw,
      fin: plEnd,
      pole: poles[0],
      moves: [
        { x: ax, z: az, v: vs() },
        { x: ax, z: az, w: jt(2.8, 3.3), face: 0, act: "set", pl: poles[0] },
        { x: tx, z: tz, v: vs() },
        { x: tx, z: tz, w: jt(2, 3), face: 0, act: "look" },
        { x: px + 2.4, z: pz - 0.8, v: vs() },
        { x: fx, z: fz, v: vs() },
        { x: fx, z: fz, w: 0.6, face: fyw }
      ]
    });
    if (!reducedMotion.matches) walkPose(0, 0.1, walk1);
    idle(np, o1, 1).tg = [
      { x: px, y: d.po, z: pz, wt: 3, ok: () => poles[0].s.visible },
      { x: 0, y: 0.8 * H, z: 0, wt: 3 },
      { hz: 1, wt: 1.5 }
    ]; /* Pole top, tree crown, horizon */
  }
  pink(vec3(0, 0, 0), vec3(0, H, 0), Math.max(0.07, 0.012 * H));
  const f = Math.max(1, d.sh / 7.23);
  /* r119-r120 Mides: data of the card (+ the surplus datum with ?distractors=1); cote lines beside, on the camera side */
  {
    const up = vec3(0, 1, 0),
      dl = Math.hypot(px, pz);
    cota(vec3(0, 0.03, 0), vec3(-d.sh, 0.03, 0), fmtNum(d.sh) + " m", up, vec3(0, 0, -(2.6 * q + 0.4))); /* r144: camera side is now -z */
    cota(vec3(px, 0, pz), vec3(px, d.po, pz), fmtNum(d.po) + " m", vec3(0, 0, 1), vec3(0.45, 0, 0));
    cota(vec3(px, 0.03, pz), vec3(px - d.ps, 0.03, pz), Math.round(d.ps * 100) + " cm", up, vec3(0, 0, -0.6));
    if (DISTRACTORS)
      cota(vec3(0, 0.03, 0), vec3(px, 0.03, pz), fmtNum(dl) + " m", up, vec3((-pz / dl) * 0.6, 0, (px / dl) * 0.6));
  }
  return {
    /* Home view (r101, owner R1): oblique from the side, so the tree shadow, the pole and its shadow and the
       narrator are all visible at once (r96 looked along the sun and hid both shadows behind their objects).
       r144 (owner, option A): the pole and the narrator moved to the -z side of the fir, so the camera looks from
       that side (az .6 -> 2.5): pole in front of the fir near the middle (the + zoom keeps it in frame), the fir
       shadow behind, to the right */
    az: 2.5,
    el: 0.22,
    r: 21 * f,
    t: [px - 1.2, 0.17 * H, 0.75 * pz] /* r144: target near the pole, so the + zoom closes in on the 82 cm shadow */,
    /* r116 (owner, Tour review): 1 the pole and its WHOLE shadow (framed by points); 2 both shadows side by side from
       the shadow side, low (parallel sun rays); 3 eye 1.2 m up on the tree's sun ray, near its shadow tip: the tree tip
       hides the sun disc; 4 the same for the pole: eye .45 m up on the pole's ray (the pole is shorter than 1.2 m, so this
       exact stop may go low), the pole top hides the sun disc. Removed: the near copy of the home view and the view
       along the sun rays (from above: the tree hid its own shadow, too close to a plan view). */
    tour: [
      {
        az: 2.6 /* r144: was .55, which now looks at the pole through the fir */,
        el: 0.22,
        fit: [vec3(px, 0, pz), vec3(px, d.po + 0.15, pz), vec3(px - d.ps - 0.25, 0, pz), vec3(px + 0.3, 0, pz)],
        d: 2.4,
        w: 2.8
      },
      {
        az: -0.95,
        el: 0.42,
        fit: [vec3(0, 0, 0), vec3(0, 0.45 * H, 0), vec3(-d.sh - 0.3, 0, 0), vec3(px, d.po, pz), vec3(px - d.ps - 0.3, 0, pz)],
        d: 2.6,
        w: 3
      },
      [-Math.PI / 2, -Math.atan2(H, d.sh), ((H - 1.2) / H) * Math.hypot(H, d.sh), 0, H, 0, 3.2, 4.5, 1],
      [Math.PI / 2 + 0.35, Math.atan2(d.po, d.ps), Math.hypot(d.po, d.ps) + 3.2, px - d.ps / 2, d.po / 2, pz, 3.2, 4.5, 1]
    ]
  };
}
