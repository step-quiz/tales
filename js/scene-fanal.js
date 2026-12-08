function buildLamp() {
  const d = V5_[variant],
    H = (d.h * (d.x + d.s)) / d.s,
    k = d.h / 1.82,
    dm = new T.Color(0.28, 0.3, 0.42),
    hz = new T.Color(HORIZON).multiply(dm);
  RK = [];
  scene.background = hz;
  scene.fog = new T.Fog(hz, 60, 300);
  retroLevels.value = RETRO_LEVELS_NIGHT;
  /* Night: weak sky light (r101, owner R9: was .4, the façades far from the lamp looked like a blue day) */
  hemi.intensity = 0.3;
  hemi.color.set(0x7f8fb8);
  hemi.groundColor.set(0x2b3022);
  sun.intensity = 0.1;
  sun.color.set(0x8fa0d0);
  sun.position.set(-10, 30, 10);
  skyGroup.children[0].material.color.copy(dm);
  skyGroup.children.forEach((c, i) => {
    if (i) c.visible = false;
  });
  grass(900, 900, 0, 0);
  hills(0, 0, 257);
  forest(0, 0, 150, 52, 190, 247, 0.3);
  patch(-23, 26, -21.5, 13.5, 0.006, tPv, 4, 0x6e6a5f, 0);
  patch(-22, 25, -20.5, 12.5, 0.012, tPl, 4, 0x8f8a7c, 0);
  edgeStrips(
    -23,
    26,
    -21.5,
    13.5,
    1,
    new T.Color(0.5, 0.5, 0.5)
  ); /* Village square (was a bare 44x13 strip) */
  HS = 1;
  const r = makeRng(521);
  let hx = -34,
    i = 0;
  while (hx < 36) {
    const w = 7 + r() * 4,
      h = 6 + r() * 3,
      dd = 8 + r() * 2;
    litWindows(
      house(hx + w / 2, -22 - dd / 2, w, dd, h, 0, Math.floor(r() * 4), 0xffffff, 0, 2),
      w,
      dd,
      h,
      i
    );
    hx += w + 1 + r() * 2;
    i++;
  }
  /* West row, fronts at x=-24 facing the square (rot pi/2: door side = +x); own generator, the north row is unchanged */
  {
    const r2 = makeRng(547);
    let hz = -19;
    while (hz < 6) {
      const w = 7 + r2() * 4,
        h = 6 + r2() * 3,
        dd = 8 + r2() * 2;
      litWindows(
        house(-24 - dd / 2, hz + w / 2, w, dd, h, Math.PI / 2, Math.floor(r2() * 4), 0xffffff, 0, 2),
        w,
        dd,
        h,
        i
      );
      hz += w + 1 + r2() * 2;
      i++;
    }
  }
  HS = 0;
  const pl = new T.PointLight(
    0xffd9a0,
    2.0,
    34,
    2
  ); /* Quadratic falloff, 34 m reach (was 1.5,48,1 = linear) */
  pl.position.set(0, H, 0);
  world.add(pl);
  lampPos = [0, H, 0];
  lampGlow(H);
  moth(H);
  nightSky();
  ao(0, 0, 0, 0, 0.55);
  [-11, 14].forEach(x => ao(x, -20, 0.8, 0.4, 0.45));
  add(new T.Mesh(new T.CylinderGeometry(0.16, 0.2, 0.5, 8), mat(0x2e3338)), 0, 0.25, 0);
  add(new T.Mesh(new T.CylinderGeometry(0.06, 0.09, H - 0.2, 8), mat(0x3b4148)), 0, (H - 0.2) / 2, 0);
  add(new T.Mesh(new T.SphereGeometry(0.2, 10, 8), bas(0xffeab5)), 0, H, 0);
  add(new T.Mesh(new T.ConeGeometry(0.36, 0.28, 8), mat(0x2e3338)), 0, H + 0.3, 0);
  add(new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 0.1, 8), mat(0x2e3338)), 0, H - 0.25, 0);
  const bx = (w, h, q, c, x, y, z) => add(new T.Mesh(new T.BoxGeometry(w, h, q), mat(c)), x, y, z),
    bn = -d.b;
  planter(-11, -20, 1);
  planter(14, -20, 1);
  /* Village square. Benches + bins round the lamp, four olives, flower beds, a playground (sandbox, swings, slide, seesaw). Rules: nothing tall in the lane |z|<3.5, x in [-2,22] (person + shadow + walk-in); every object that stands up casts its central-projection shadow (cast, thin parts as tubes); trees cast none (same convention as the scenery trees) and stay >= 8 m from the lamp (bulb at H >= 4.58 m, crowns <= 3.8 m); playground in the NE quadrant so its shadows point away from the lane. Own seed (sd restored). */
  {
    const sd0 = seed;
    seed = 733;
    const rt = (p, ry) => {
      const c = Math.cos(ry),
        sn = Math.sin(ry);
      return [p[0] * c + p[2] * sn, p[1], -p[0] * sn + p[2] * c];
    };
    const bxc = (w, h, q, ry, x, z) => {
      const o = [];
      [-1, 1].forEach(u =>
        [-1, 1].forEach(v => [0, h].forEach(y => o.push(rt([(u * w) / 2, y, (v * q) / 2], ry))))
      );
      cast(o, x, z);
    };
    const tube = (a, b, r) => cast([...ring(r, a[1], a[0], a[2], 5), ...ring(r, b[1], b[0], b[2], 5)], 0, 0);
    const quad = P => cast(P, 0, 0);
    const bin = (x, z) => {
      add(new T.Mesh(new T.CylinderGeometry(0.22, 0.19, 0.8, 8), mat(0x2f5a3a)), x, 0.42, z);
      add(new T.Mesh(new T.CylinderGeometry(0.24, 0.24, 0.06, 8), mat(0x26282c)), x, 0.85, z);
      cast([...ring(0.2, 0, 0, 0, 6), ...ring(0.23, 0.88, 0, 0, 6)], x, z);
      ao(x, z, 0, 0, 0.35);
    };
    const bn = (x, z) => {
      const ry = Math.atan2(-x, -z);
      bench(x, z, ry);
      bxc(1.8, 0.96, 0.5, ry, x, z);
      ao(x, z, 1.8, 0.5, 0.4, ry);
      bin(x + 1.4 * Math.cos(ry), z - 1.4 * Math.sin(ry));
    };
    [
      [-6, -4.5],
      [-3.5, 5.8],
      [7.5, -7.5],
      [-13, -5]
    ].forEach(q => bn(q[0], q[1]));
    [
      [-15, -13, 1.2, 0.3],
      [-16, 8, 1.1, 2],
      [20, -5.5, 1.2, 4.2],
      [4, -14.5, 1.15, 1.1]
    ].forEach(q => olive(q[0], q[1], q[2], q[3]));
    const bed = (x, z, w, d) => {
      add(new T.Mesh(new T.BoxGeometry(w, 0.3, d), mat(0xd8cdb4)), x, 0.15, z);
      const n = Math.max(2, Math.round(Math.max(w, d) / 1.1)),
        al = w > d;
      for (let k = 0; k < n; k++) {
        const u = (k + 0.5) / n - 0.5,
          bx = x + (al ? u * w : 0),
          bz = z + (al ? 0 : u * d);
        bush(bx, bz, 0.7, [0x4b7536, 0x3f6a32, 0x5a7a3a]);
        [0xe9627a, 0xf2d34a, 0xf4f1e0].forEach((c, j) =>
          blob(bx + (rnd() - 0.5) * 0.5, 0.78 + 0.1 * j, bz + (rnd() - 0.5) * 0.5, 0.13, c, 1)
        );
      }
      bxc(w, 0.9, d, 0, x, z);
      ao(x, z, w, d, 0.35);
    };
    bed(3, -19.8, 3.2, 0.9);
    bed(-7, -19.8, 3.2, 0.9);
    bed(-22.2, -5, 0.9, 3.2);
    bed(-22.2, 2.6, 0.9, 3.2);
    {
      const px = 14,
        pz = -13.5;
      patch(px - 5.5, px + 5.5, pz - 4.5, pz + 4.5, 0.014, tPv, 4, 0xb69a66, 0);
      const wd = 0x6b4f35,
        sbx = px - 3.2,
        sbz = pz + 2.2;
      [
        [0, -1.1, 2.4, 0.14],
        [0, 1.1, 2.4, 0.14],
        [-1.1, 0, 0.14, 2.2],
        [1.1, 0, 0.14, 2.2]
      ].forEach(e =>
        add(new T.Mesh(new T.BoxGeometry(e[2], 0.24, e[3]), mat(wd)), sbx + e[0], 0.12, sbz + e[1])
      );
      {
        const sa = new T.Mesh(new T.PlaneGeometry(2.1, 2.1), mat(0xcfb27a));
        sa.rotation.x = -Math.PI / 2;
        add(sa, sbx, 0.2, sbz);
      }
      bxc(2.4, 0.24, 2.4, 0, sbx, sbz);
      const sx = px,
        sz = pz - 2.6,
        red = 0xc0392b;
      [-1.7, 1.7].forEach(u =>
        [-0.9, 0.9].forEach(v => {
          limb([sx + u, 0, sz + v], [sx + u, 2.2, sz], 0.05, red);
          tube([sx + u, 0, sz + v], [sx + u, 2.2, sz], 0.05);
        })
      );
      limb([sx - 1.8, 2.2, sz], [sx + 1.8, 2.2, sz], 0.05, red);
      tube([sx - 1.8, 2.2, sz], [sx + 1.8, 2.2, sz], 0.05);
      [-0.6, 0.6].forEach(u => {
        [-0.17, 0.17].forEach(v => {
          limb([sx + u + v, 2.2, sz], [sx + u + v, 0.52, sz], 0.012, 0x8a8d92);
          tube([sx + u + v, 2.2, sz], [sx + u + v, 0.52, sz], 0.012);
        });
        add(new T.Mesh(new T.BoxGeometry(0.46, 0.05, 0.2), mat(0x2e6fb5)), sx + u, 0.5, sz);
        quad([
          [sx + u - 0.23, 0.5, sz - 0.1],
          [sx + u + 0.23, 0.5, sz - 0.1],
          [sx + u + 0.23, 0.55, sz + 0.1],
          [sx + u - 0.23, 0.55, sz + 0.1]
        ]);
      });
      const tx = px + 2.6,
        tz = pz + 2.4,
        bl = 0x2e6fb5;
      [-0.45, 0.45].forEach(u =>
        [-0.45, 0.45].forEach(v => {
          limb([tx + u, 0, tz + v], [tx + u, 1.5, tz + v], 0.045, bl);
          tube([tx + u, 0, tz + v], [tx + u, 1.5, tz + v], 0.045);
        })
      );
      add(new T.Mesh(new T.BoxGeometry(1, 0.06, 1), mat(0xf2c230)), tx, 1.5, tz);
      quad([
        [tx - 0.5, 1.5, tz - 0.5],
        [tx + 0.5, 1.5, tz - 0.5],
        [tx + 0.5, 1.53, tz + 0.5],
        [tx - 0.5, 1.53, tz + 0.5]
      ]);
      {
        const dx = 1.8,
          dy = 1.25,
          ln = Math.hypot(dx, dy),
          m = new T.Mesh(new T.BoxGeometry(ln, 0.04, 0.5), mat(0xd7263d));
        m.rotation.z = -Math.atan2(dy, dx);
        add(m, tx + 0.5 + dx / 2, 1.45 - dy / 2 + 0.02, tz);
        quad([
          [tx + 0.5, 1.45, tz - 0.25],
          [tx + 0.5, 1.45, tz + 0.25],
          [tx + 0.5 + dx, 0.2, tz + 0.25],
          [tx + 0.5 + dx, 0.2, tz - 0.25]
        ]);
      }
      [-0.2, 0.2].forEach(v => {
        limb([tx - 1.0, 0, tz + v], [tx - 0.5, 1.45, tz + v], 0.03, 0x8a8d92);
        tube([tx - 1.0, 0, tz + v], [tx - 0.5, 1.45, tz + v], 0.03);
      });
      const ox = px - 2.4,
        oz = pz - 0.2,
        tl = Math.atan2(0.46, 2.6);
      {
        const m = new T.Mesh(new T.BoxGeometry(2.6, 0.07, 0.28), mat(0xf2c230));
        m.rotation.z = tl;
        add(m, ox, 0.5, oz);
        limb([ox, 0, oz], [ox, 0.46, oz], 0.06, 0x2e6fb5);
        tube([ox, 0, oz], [ox, 0.46, oz], 0.06);
        quad([
          [ox - 1.3, 0.27, oz - 0.14],
          [ox + 1.3, 0.73, oz - 0.14],
          [ox + 1.3, 0.73, oz + 0.14],
          [ox - 1.3, 0.27, oz + 0.14]
        ]);
      }
      ao(sx, sz, 3.6, 1.8, 0.4);
      ao(tx + 1, tz, 3.6, 0.8, 0.4);
      ao(ox, oz, 2.6, 0.3, 0.3);
    }
    seed = sd0;
  }
  {
    const o4 = Object.assign({}, NIT, { walk: 1, tape: 1, look: Math.atan2(H - 1.68 * k, d.x) }),
      p4 = person(d.x, 0, o4);
    p4.scale.setScalar(k);
    p4.rotation.y = -Math.PI / 2;
    {
      const rq = makeRng((((performance.now() * 1000) | 0) % 2147483000) + 7),
        zs = (rq() < 0.5 ? -1 : 1) * (0.9 + rq() * 0.8),
        cv =
          (rq() - 0.5) *
          0.9; /* r108 (owner: they waited too long): starts at once (go:1, was pre:2 = 5 s after the pink mark began), closer (5.5-7 m), off the lamp-shadow axis (lateral start + gentle bow, both 0 at the end) */
      walker(p4, k, o4, {
        go: 1,
        x0: d.x + 5.5 + rq() * 1.5,
        z0: zs,
        fy: -Math.PI / 2,
        pitch: x => Math.atan2(H - 1.68 * k, x),
        moves: [{ x: d.x, z: 0, v: 1.7, lk: 1, off: u => [0, cv * Math.sin(Math.PI * u)] }]
      });
      /* A second person (companion look, COMP) marks the tip of the first person's shadow with chalk. Geometry: tip = (d.x+d.s, 0). She stands on the side opposite to the first person's start lane (s2), at distance Fm=.68 m from the lane axis, facing the lane (th = 0 or pi), her drawing hand (q=+1, lateral offset .231 m) on x = tip x, and draws one 24 cm line across the lane (hand forward distance F0=.80 -> F1=.56, i.e. z = +-.12 m about the lane axis). She waits (head scan) until the first person has stopped (walk1.T-.6 s), walks over, crouches, draws, stands up and stays next to the mark (final static pose). The chalk mark is a flat box (y .0185, renderOrder -1: under the cast shadows .02, above the light pool .017) that grows with the stroke (w.ckp from walkPose, tick hook); reduced motion: complete at once (fin). Own clock-seeded generator (never rnd()/sd). */
      {
        const s2 = zs < 0 ? 1 : -1,
          th = s2 < 0 ? 0 : Math.PI,
          cs = Math.cos(th),
          sn = Math.sin(th),
          q = 1,
          xt = d.x + d.s,
          F0 = 0.8,
          F1 = 0.56,
          Fm = (F0 + F1) / 2,
          px = xt - q * 0.231 * cs,
          pz = s2 * Fm,
          gx = f => px + q * 0.231 * cs + f * sn,
          gz = f => pz - q * 0.231 * sn + f * cs,
          za = gz(F0),
          zb = gz(F1),
          xm = gx(F0),
          cm = new T.Mesh(
            new T.BoxGeometry(1, 0.004, 1),
            new T.MeshBasicMaterial({ color: 0xe9e5d8, transparent: true, opacity: 0.92, depthWrite: false })
          );
        cm.renderOrder = -1;
        cm.visible = false;
        add(cm, xm, 0.0185, za);
        const ckS = p => {
          cm.visible = p > 0.001;
          cm.scale.set(0.05, 1, Math.max(Math.abs(zb - za) * p, 0.001));
          cm.position.set(xm, 0.0185, za + ((zb - za) * p) / 2);
        };
        const o5 = Object.assign({}, COMP, { walk: 1, look: -0.7 }),
          x5 = xt + 2.5 + rq() * 1,
          z5 = s2 * (2.5 + rq() * 0.8),
          p5 = person(x5, z5, o5),
          f5 = Math.atan2(d.x - x5, -z5) + (rq() - 0.5) * 0.3;
        p5.rotation.y = f5;
        walker(p5, 1, o5, {
          two: 1,
          go: 1,
          x0: x5,
          z0: z5,
          fy: th,
          fin: () => ckS(1),
          tick: () => ckS(walk2.ckp || 0),
          moves: [
            { x: x5, z: z5, w: Math.max(0.6, walk1.T - 0.6), face: f5, act: "look" },
            { x: px, z: pz, v: 1.4 + rq() * 0.3 },
            { x: px, z: pz, w: 4.4, face: th, act: "chalk", ck: { q, f0: F0, f1: F1 } }
          ]
        });
        idle(p5, o5, 1).tg = [
          { x: xt, y: 0.02, z: 0, wt: 3 },
          { x: d.x, y: 1.5 * k, z: 0, wt: 2 },
          { x: 0, y: H, z: 0, wt: 1 }
        ]; /* The chalk mark, the first person's head, the bulb */
      }
    }
    lampTurn(idle(p4, o4, 1), p4, o4).tg = [
      { x: 0, y: H, z: 0, wt: 3 },
      { f: () => (mothState && mothState.on && mothState.g.visible ? mothState.g.position : null), wt: 2 },
      { x: -11, y: 0.8, z: -20, wt: 1 },
      { x: 14, y: 0.8, z: -20, wt: 1 },
      { x: 0, y: 3, z: -22, wt: 1.5 }
    ]; /* Lamp head, moth (when visible), planters, house fronts */
  }
  pink(vec3(0, 0, 0), vec3(0, H, 0), Math.max(0.06, 0.012 * H));
  /* r119-r120 Mides: data of the card */
  {
    const up = vec3(0, 1, 0);
    cota(vec3(d.x, 0, 0), vec3(d.x, d.h, 0), Math.round(d.h * 100) + " cm", vec3(1, 0, 0), vec3(0, 0, 0.45));
    cota(vec3(0, 0.03, 0), vec3(d.x, 0.03, 0), fmtNum(d.x) + " m", up, vec3(0, 0, 0.6));
    cota(vec3(d.x, 0.03, 0), vec3(d.x + d.s, 0.03, 0), Math.round(d.s * 100) + " cm", up, vec3(0, 0, 0.6));
  }
  return {
    az: 0.92,
    el: 0.288,
    r: 0.75 * Math.max(18, 3.1 * H + 1, (d.x + 10.5) / 1.05),
    t: [(d.x + 7.5) / 2, 0.3 * H, 0],
    /* Home view frames lamp (x 0) and the figure from its start (x up to d.x+7) */ tour: [
      [0.5, 0.1, 1.7 * H + 2, 0, 0.5 * H, 0, 2.6, 2.4],
      [0.5, 0.12, Math.max(7, 1.1 * d.s + 6), d.x + d.s / 2, d.h / 2, 0, 2.4, 2.6],
      /* r116 (owner, F1): the light ray. Eye 1.2 m up on the ray bulb -> top of the head -> chalk mark, looking at the
         bulb: the top of the head just covers it. Removed: the near copy of the home view and the view from behind. */
      [Math.PI / 2, -Math.atan2(H, d.x + d.s), ((H - 0.35) / H) * Math.hypot(H, d.x + d.s), 0, H, 0, 3, 4.5, 1]
    ]
  };
}
