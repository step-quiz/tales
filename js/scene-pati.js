/* r127 scene 6 "Al pati de l’Institut" (owner, sixth-scene review S2): the school playground at break time.
   Reference: the futsal goal (2 m from the ground to the underside of the crossbar = 10 hand spans of 20 cm), whose
   shadow lies on the ground. Unknown: the height of the basketball ring, whose shadow runs along the ground and climbs
   the perpendicular wall (sun rays perpendicular to the wall, along -x). Layout: wall face on x = 0 (court x > 0),
   ring centre (d, H, 0) (board on z = -0.375, facing +z), goal posts on the line x = XG, z = ZG +- 1.5. H = d * 2 / gs + w.
   Shadows are computed (castW = cast with a vertical receiver): the ground part is the ground projection clipped to
   x >= wall, the wall part is the projection on the wall plane clipped to 0 <= y <= wall height (exact for convex
   pieces; the ring is cast as 24 short tube segments so its shadow is an annulus, not a disc). */
const tCt = tex(
  64,
  64,
  (x, r) => {
    x.fillStyle = "#c2b9a6";
    x.fillRect(0, 0, 64, 64);
    for (let i = 0; i < 1100; i++) {
      x.fillStyle = r() < 0.5 ? "rgba(70,60,45,.10)" : "rgba(255,250,236,.10)";
      x.fillRect((r() * 64) | 0, (r() * 64) | 0, 1, 1);
    }
  },
  131
);
const tWl = tex(
  64,
  64,
  (x, r) => {
    x.fillStyle = "#e7e3da";
    x.fillRect(0, 0, 64, 64);
    for (let i = 0; i < 800; i++) {
      x.fillStyle = r() < 0.5 ? "rgba(120,100,70,.08)" : "rgba(255,255,255,.09)";
      x.fillRect((r() * 64) | 0, (r() * 64) | 0, 2, 1);
    }
  },
  137
);
/* Institut facade: one 4 m x 3.5 m bay per tile (window with a light frame and a blind) */
const tIns = tex(
  64,
  56,
  (x, r) => {
    x.fillStyle = "#e3d6bd";
    x.fillRect(0, 0, 64, 56);
    for (let i = 0; i < 300; i++) {
      x.fillStyle = r() < 0.5 ? "rgba(110,90,60,.07)" : "rgba(255,255,255,.08)";
      x.fillRect((r() * 64) | 0, (r() * 56) | 0, 2, 1);
    }
    x.fillStyle = "#f4efe4";
    x.fillRect(10, 12, 44, 30);
    x.fillStyle = "#4b6272";
    x.fillRect(12, 14, 40, 26);
    x.fillStyle = "#c9b07a";
    x.fillRect(12, 14, 40, 6 + ((r() * 10) | 0));
    x.fillStyle = "#f4efe4";
    x.fillRect(31, 14, 2, 26);
    x.fillStyle = "#cdbf9f";
    x.fillRect(8, 42, 48, 2);
  },
  139
);
/* Backboard: white with a black frame and the black target square above the ring */
const tBd = tex(
  90,
  52,
  x => {
    x.fillStyle = "#f6f6f2";
    x.fillRect(0, 0, 90, 52);
    x.fillStyle = "#1d1d1d";
    x.fillRect(0, 0, 90, 2);
    x.fillRect(0, 50, 90, 2);
    x.fillRect(0, 0, 2, 52);
    x.fillRect(88, 0, 2, 52);
    x.fillRect(30, 21, 30, 2);
    x.fillRect(30, 43, 30, 2);
    x.fillRect(30, 21, 2, 24);
    x.fillRect(58, 21, 2, 24);
  },
  141,
  { lin: 1 }
);
let WALL = null; /* {x, h, z0, z1}: the vertical shadow receiver of scene 6 */
/* Keep the part of polygon P where f(p) >= 0 (Sutherland-Hodgman against one half-plane) */
function clipH(P, f) {
  const o = [];
  for (let i = 0; i < P.length; i++) {
    const a = P[i],
      b = P[(i + 1) % P.length],
      fa = f(a),
      fb = f(b);
    if (fa >= 0) o.push(a);
    if (fa >= 0 !== fb >= 0) {
      const t = fa / (fa - fb);
      o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return o;
}
/* Shadow polygon [[z, y]] (world) drawn 1.2 cm in front of the wall face; same material as shadow() (stencil: overlaps once) */
function wallShadow(p) {
  const m = new T.Mesh(
    new T.ShapeGeometry(new T.Shape(p.map(q => new T.Vector2(-q[0], q[1])))),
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
  m.rotation.y = Math.PI / 2;
  add(m, WALL.x + 0.012, 0, 0);
}
function castW(pts) {
  const sx = sunDir.x / sunDir.y,
    sz = sunDir.z / sunDir.y;
  let g = hull(pts.map(p => [p[0] - p[1] * sx, p[2] - p[1] * sz]));
  g = clipH(g, q => q[0] - WALL.x);
  if (g.length > 2) shadow(g.map(q => [q[0], -q[1]]), 0, 0);
  let w = hull(
    pts
      .filter(p => p[0] > WALL.x)
      .map(p => {
        const t = (p[0] - WALL.x) / sunDir.x;
        return [p[2] - t * sunDir.z, p[1] - t * sunDir.y];
      })
  );
  if (w.length < 3) return;
  w = clipH(w, q => q[1]);
  w = clipH(w, q => WALL.h - q[1]);
  w = clipH(w, q => q[0] - WALL.z0);
  w = clipH(w, q => WALL.z1 - q[0]);
  if (w.length > 2) wallShadow(w);
}
const boxPts = (x0, x1, y0, y1, z0, z1) => {
  const o = [];
  for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) o.push([x, y, z]);
  return o;
};
/* Box mesh between corners + its shadow (castW) */
function pBox(x0, x1, y0, y1, z0, z1, m) {
  add(new T.Mesh(new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m), (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  castW(boxPts(x0, x1, y0, y1, z0, z1));
}
/* Round bar a -> b (radius r) + its shadow */
function pBar(a, b, r, m) {
  const d = b.clone().sub(a),
    L = d.length(),
    me = new T.Mesh(new T.CylinderGeometry(r, r, L, 8), m);
  me.position.copy(a).addScaledVector(d, 0.5);
  me.quaternion.setFromUnitVectors(vec3(0, 1, 0), d.clone().normalize());
  world.add(me);
  const u = Math.abs(d.y) < 0.9 * L ? vec3(0, 1, 0) : vec3(1, 0, 0),
    e1 = new T.Vector3().crossVectors(d, u).normalize(),
    e2 = new T.Vector3().crossVectors(d, e1).normalize(),
    P = [];
  for (const c of [a, b])
    for (let i = 0; i < 8; i++) {
      const t = (i * Math.PI) / 4,
        p = c.clone().addScaledVector(e1, r * Math.cos(t)).addScaledVector(e2, r * Math.sin(t));
      P.push([p.x, p.y, p.z]);
    }
  castW(P);
}
function buildCourt() {
  const d = V6_[variant],
    k = 2 / d.gs,
    H = d.d * k + d.w,
    XG = 8.2,
    ZG = -6.2,
    zp = -0.405 - d.arm /* pole axis (z), behind the board */;
  WALL = { x: 0, h: 3.2, z0: -13, z1: 13 };
  scene.background = new T.Color(HORIZON);
  scene.fog = new T.Fog(HORIZON, 70, 360);
  grass(900, 900, 0, 0, 0, 0, 0, 1);
  hills(0, 0, 611);
  forest(0, 0, 150, 60, 190, 623);
  sun.position.set(d.gs * 20, 40, 0);
  sunDir = sun.position.clone();
  /* court (light concrete, no lines: the pupils draw every line), wall, Institut behind the wall */
  patch(0, 30, -13, 13, 0.01, tCt, 4, 0xffffff);
  const wm = new T.MeshLambertMaterial({ map: texRepeat(tWl, 26 / 3, 1) });
  add(new T.Mesh(new T.BoxGeometry(0.3, WALL.h, 26), wm), -0.15, WALL.h / 2, 0);
  add(new T.Mesh(new T.BoxGeometry(0.4, 0.08, 26.1), mat(0xbdb4a0)), -0.15, WALL.h + 0.04, 0);
  cast(boxPts(-0.3, 0, 0, WALL.h, -13, 13), 0, 0);
  {
    const bw = 15,
      bh = 10.5,
      bl = 44,
      x0 = -48,
      fm = new T.MeshLambertMaterial({ map: texRepeat(tIns, bl / 4, 3) }),
      sm = new T.MeshLambertMaterial({ map: texRepeat(tIns, bw / 4, 3) }),
      tm = mat(0xcabba0),
      b = new T.Mesh(new T.BoxGeometry(bw, bh, bl), [fm, sm, tm, tm, sm, sm]);
    add(b, x0 + bw / 2, bh / 2, 0);
    add(new T.Mesh(new T.BoxGeometry(bw + 0.4, 0.5, bl + 0.4), mat(0xb8a98d)), x0 + bw / 2, bh + 0.25, 0);
    cast(boxPts(x0, x0 + bw, 0, bh, -bl / 2, bl / 2), 0, 0);
  }
  [-16, 16].forEach(z => fence(-0.3, 30, z));
  [
    [33, -9, 1],
    [34, 6, 0.9],
    [12, 18, 1.1],
    [24, 19, 0.85],
    [5, -19, 1]
  ].forEach(([x, z, s]) => {
    pine(x, z, s);
    cast(firHull(s, 12), x, z);
  });
  bench(16, 14.6, 0);
  bench(22, 14.6, 0);
  /* basketball: ring (orange), backboard, two arms, pole on a base plate. No net (its shadow would hide the ring's). */
  const steel = mat(0x2f5d8a),
    rg = new T.Mesh(new T.TorusGeometry(0.225, 0.012, 6, 28), mat(0xd9541e));
  rg.rotation.x = Math.PI / 2;
  add(rg, d.d, H, 0);
  for (let i = 0; i < 24; i++) {
    const P = [];
    for (const a of [(i * Math.PI) / 12, ((i + 1) * Math.PI) / 12]) {
      const cx = d.d + 0.225 * Math.cos(a),
        cz = 0.225 * Math.sin(a);
      for (const [dr, dy] of [
        [-0.012, 0],
        [0.012, 0],
        [0, -0.012],
        [0, 0.012]
      ])
        P.push([cx + dr * Math.cos(a), H + dy, cz + dr * Math.sin(a)]);
    }
    castW(P);
  }
  /* the board faces +z (the court runs along the wall), so the pole stands 1.2 m behind the ring along -z: the
     ring's ray to the wall (along -x) never meets the pole, and the board (edge-on to the sun) casts a thin line */
  pBox(d.d - 0.05, d.d + 0.05, H - 0.012, H + 0.012, -0.375, -0.215, mat(0xd9541e));
  add(new T.Mesh(new T.BoxGeometry(1.8, 1.05, 0.03), mat(0xf6f6f2)), d.d, H + 0.375, -0.39);
  {
    const f = new T.Mesh(new T.PlaneGeometry(1.8, 1.05), new T.MeshLambertMaterial({ map: tBd, emissive: 0x3a3a36 })); /* grazing sun: lift the white a little */
    add(f, d.d, H + 0.375, -0.374);
  }
  castW(boxPts(d.d - 0.9, d.d + 0.9, H - 0.15, H + 0.9, -0.405, -0.375));
  pBox(d.d - 0.04, d.d + 0.04, H + 0.06, H + 0.14, zp, -0.405, steel);
  pBox(d.d - 0.04, d.d + 0.04, H + 0.56, H + 0.64, zp, -0.405, steel);
  pBar(vec3(d.d, 0, zp), vec3(d.d, H + 0.7, zp), 0.07, steel);
  pBox(d.d - 0.25, d.d + 0.25, 0, 0.03, zp - 0.25, zp + 0.25, mat(0x5a5f66));
  /* futsal goal: 3 m x 2 m inside, square 8 cm posts and crossbar (white), ground frame and back struts (red) */
  const gw = mat(0xf2f2ee),
    gr = mat(0xb0362c);
  [-1, 1].forEach(s => pBox(XG - 0.04, XG + 0.04, 0, 2.08, ZG + s * 1.5 - (s < 0 ? 0.08 : 0), ZG + s * 1.5 + (s > 0 ? 0.08 : 0), gw));
  pBox(XG - 0.04, XG + 0.04, 2, 2.08, ZG - 1.58, ZG + 1.58, gw);
  [-1, 1].forEach(s => {
    const z = ZG + s * 1.54;
    pBar(vec3(XG - 0.04, 0.02, z), vec3(XG - 0.9, 0.02, z), 0.02, gr);
    pBar(vec3(XG - 0.04, 1.6, z), vec3(XG - 0.9, 0.02, z), 0.02, gr);
  });
  pBar(vec3(XG - 0.9, 0.02, ZG - 1.54), vec3(XG - 0.9, 0.02, ZG + 1.54), 0.02, gr);
  /* the narrator: walks to the near post of the goal, looks at it (she measured it in hand spans), then steps back
     and turns to the basket. TODO (owner chose an animation of the hand-span measurement): prototype = walk + look. */
  const o1 = Object.assign({}, PROT, { walk: 1 }),
    sx = XG + 0.55,
    sz = ZG + 1.95,
    np = person(sx, sz, o1);
  {
    const rq = makeRng((((performance.now() * 1000) | 0) % 2147483000) + 7),
      jt = (a, b) => a + (b - a) * rq(),
      vs = () => jt(1.6, 2.05),
      fx = XG + 1.4,
      fz = ZG - 2.5,
      fyw = Math.atan2(d.d - fx, -fz);
    walker(np, 1, o1, {
      go: 1,
      x0: XG + 6,
      z0: ZG + 6.5,
      fy: fyw,
      moves: [
        { x: sx, z: sz, v: vs() },
        { x: sx, z: sz, w: jt(2.6, 3.2), face: Math.atan2(XG - sx, ZG + 1.54 - sz), act: "look" },
        { x: fx, z: fz, v: vs() },
        { x: fx, z: fz, w: 0.6, face: fyw }
      ]
    });
    if (!reducedMotion.matches) walkPose(0, 0.1, walk1);
    idle(np, o1, 1).tg = [
      { x: d.d, y: H, z: 0, wt: 3 },
      { x: XG, y: 2, z: ZG, wt: 2 },
      { hz: 1, wt: 1.5 }
    ];
  }
  pink(vec3(d.d, 0, 0), vec3(d.d, H, 0), 0.05);
  /* Mides: the card data (and the surplus data with ?distractors=1), cote lines beside the shadows, camera side */
  {
    const up = vec3(0, 1, 0),
      zc = ZG + 1.58;
    cota(vec3(XG + 0.04, 0, zc), vec3(XG + 0.04, 2, zc), "10 pams", vec3(0, 0, 1), vec3(0.45, 0, 0.1));
    cota(vec3(XG + 0.04, 0.03, zc), vec3(XG + 0.04 - d.gs, 0.03, zc), fmtNum(d.gs) + " m", up, vec3(0, 0, 0.7));
    cota(vec3(d.d, 0.03, 0), vec3(0, 0.03, 0), fmtNum(d.d) + " m", up, vec3(0, 0, 1.25));
    cota(vec3(0.03, 0, 0), vec3(0.03, d.w, 0), fmtNum(d.w) + " m", vec3(1, 0, 0), vec3(0, 0, 1.25));
    if (DISTRACTORS) cota(vec3(XG + 0.04, 2.08, ZG - 1.5), vec3(XG + 0.04, 2.08, ZG + 1.5), "3 m", up, vec3(0, 0.35, 0));
  }
  return {
    /* Home view: from the court, oblique, so the goal and its shadow, the basket and its shadow on the ground and on
       the wall, and the narrator are all in the frame */
    az: 0.72,
    el: 0.22,
    r: 14.8,
    t: [4.4, 1.4, -3.2],
    tour: [
      /* 1 the goal and its whole shadow */
      {
        az: 0.5,
        el: 0.62,
        fit: [vec3(XG + 0.6, 2.7, ZG - 2.2), vec3(XG + 0.6, 2.7, ZG + 2.2), vec3(XG - d.gs - 1, 0, ZG - 2.2), vec3(XG - d.gs - 1, 0, ZG + 2.2), vec3(XG + 0.6, 0, ZG + 2.2)],
        d: 2.6,
        w: 3
      },
      /* 2 the basket and its broken shadow: ground part and wall part, from the side */
      {
        az: 0.8,
        el: 0.14,
        fit: [vec3(d.d + 0.3, H + 0.95, 0), vec3(0, 0, -0.95), vec3(0, 0, 0.95), vec3(d.d + 0.4, 0, 0), vec3(0, H + 0.6, 0)],
        d: 2.6,
        w: 3.2
      },
      /* 3 eye on the ring's sun ray, 40 cm in front of the wall: the ring hides the sun disc */
      [-Math.PI / 2, -Math.atan(k), ((d.d - 0.4) / d.d) * Math.hypot(d.d, H - d.w), d.d, H, 0, 3.2, 4.5, 1],
      /* 4 eye on the ray of the crossbar's underside, 45 cm above the ground */
      [-Math.PI / 2, -Math.atan(k), ((2 - 0.45) / 2) * Math.hypot(2, d.gs), XG + 0.04, 2, ZG, 3.2, 4.5, 1]
    ]
  };
}
