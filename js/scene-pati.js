/* r127 scene 6 "Al pati de l’Institut" (owner, sixth-scene review S2): the school playground at break time.
   Reference: the futsal goal (2 m = 10 hand spans of 20 cm); the shadow of its post lies on the ground (the rays
   are parallel to the crossbar, so the whole goal shadow is one strip along the goal line). Unknown: the height of the basketball ring, whose shadow runs along the ground and climbs
   the perpendicular wall (sun rays perpendicular to the wall, along -x). Layout: wall face on x = 0 (court x > 0),
   ring centre (d, H, 0) (board on z = -0.375, facing +z), goal posts on the line x = XG, z = ZG +- 1.5. H = d * 2 / gs + w.
   Shadows are computed (castW = cast with a vertical receiver): the ground part is the ground projection clipped to
   x >= wall, the wall part is the projection on the wall plane clipped to 0 <= y <= wall height (exact for convex
   pieces; the ring is cast as 24 short tube segments so its shadow is an annulus, not a disc). */
const tCt = tex(
  64,
  64,
  (x, r) => {
    x.fillStyle = "#cfc9bc";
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
/* r127e (owner: urban surroundings): Institut facade, red brick, one 4 m x 3.5 m bay per tile (wide window with a
   white frame and a white roller blind, concrete sill) */
const tIns = tex(
  64,
  56,
  (x, r) => {
    x.fillStyle = "#9c4f37";
    x.fillRect(0, 0, 64, 56);
    for (let y = 0; y < 56; y += 3)
      for (let c = 0; c < 9; c++) {
        const l = r();
        dot(x, c * 8 - ((y / 3) % 2) * 4, y, "rgb(" + ((150 + l * 30) | 0) + "," + ((72 + l * 18) | 0) + "," + ((50 + l * 12) | 0) + ")", 7, 2);
      }
    x.fillStyle = "#f1eee6";
    x.fillRect(6, 12, 52, 28);
    x.fillStyle = "#3f5563";
    x.fillRect(8, 14, 48, 24);
    x.fillStyle = "#e9e6dc";
    x.fillRect(8, 14, 48, 8 + ((r() * 12) | 0));
    x.fillStyle = "#f1eee6";
    x.fillRect(31, 14, 2, 24);
    x.fillStyle = "#c9c3b5";
    x.fillRect(4, 40, 56, 2);
  },
  139
);
/* Apartment facades (one 3.5 m x 3 m bay per tile): rendered plaster, balcony door with a roller blind, iron railing */
const aptT = (base, sd) =>
  tex(
    64,
    56,
    (x, r) => {
      x.fillStyle = base;
      x.fillRect(0, 0, 64, 56);
      for (let i = 0; i < 260; i++) {
        x.fillStyle = r() < 0.5 ? "rgba(70,55,40,.08)" : "rgba(255,255,255,.09)";
        x.fillRect((r() * 64) | 0, (r() * 56) | 0, 2, 1);
      }
      x.fillStyle = "rgba(0,0,0,.10)";
      x.fillRect(0, 54, 64, 2);
      x.fillStyle = "#f2efe8";
      x.fillRect(20, 10, 24, 36);
      x.fillStyle = "#33424d";
      x.fillRect(22, 12, 20, 34);
      x.fillStyle = r() < 0.5 ? "#d8cfbd" : "#b9a27c";
      x.fillRect(22, 12, 20, 6 + ((r() * 18) | 0));
      x.fillStyle = "rgba(0,0,0,.18)";
      x.fillRect(12, 46, 40, 3);
      x.fillStyle = "#2c2f33";
      x.fillRect(12, 32, 40, 2);
      for (let k = 12; k <= 51; k += 3) x.fillRect(k, 32, 1, 14);
      if (r() < 0.4) {
        x.fillStyle = ["#c0392b", "#3d6fa8", "#e2b33c", "#4f9a5a"][(r() * 4) | 0];
        x.fillRect(14, 36, 6, 8);
      }
    },
    sd
  );
const tApt = [aptT("#d9b98a", 151), aptT("#e8dcc4", 152), aptT("#d49a82", 153), aptT("#b9bcbf", 154), aptT("#e6cf8f", 155)];
/* Gym: white cladding panels (upper part) */
const tClad = tex(
  64,
  64,
  (x, r) => {
    x.fillStyle = "#e9e9e6";
    x.fillRect(0, 0, 64, 64);
    for (let i = 0; i < 200; i++) {
      x.fillStyle = r() < 0.5 ? "rgba(0,0,0,.05)" : "rgba(255,255,255,.1)";
      x.fillRect((r() * 64) | 0, (r() * 64) | 0, 2, 1);
    }
    x.fillStyle = "rgba(0,0,0,.12)";
    x.fillRect(0, 31, 64, 1);
    x.fillRect(0, 63, 64, 1);
    x.fillRect(31, 0, 1, 64);
    x.fillRect(63, 0, 1, 64);
  },
  157
);
const tAsph = tex(
  64,
  64,
  (x, r) => {
    x.fillStyle = "#6b6c6d";
    x.fillRect(0, 0, 64, 64);
    for (let i = 0; i < 1400; i++) {
      x.fillStyle = r() < 0.5 ? "rgba(20,20,22,.16)" : "rgba(220,220,215,.10)";
      x.fillRect((r() * 64) | 0, (r() * 64) | 0, 1, 1);
    }
  },
  159
);
/* chain-link fence: transparent tile 1 m x 1 m, diamond mesh */
const tMesh = (() => {
  const t = tex(
    32,
    32,
    x => {
      x.strokeStyle = "rgba(70,78,80,.9)";
      x.lineWidth = 1;
      for (let k = -32; k < 64; k += 8) {
        x.beginPath();
        x.moveTo(k, 0);
        x.lineTo(k + 32, 32);
        x.moveTo(k + 32, 0);
        x.lineTo(k, 32);
        x.stroke();
      }
    },
    161
  );
  t.magFilter = T.LinearFilter;
  return t;
})();
/* murals on the playground wall (painted panels, as in many city schools): a coloured ground and simple shapes */
const murT = (base, sd) =>
  tex(
    64,
    64,
    (x, r) => {
      x.fillStyle = base;
      x.fillRect(0, 0, 64, 64);
      for (let i = 0; i < 7; i++) {
        x.strokeStyle = ["#ffffff", "#1d2a3a", "#e2b33c", "#c0392b", "#3d6fa8", "#4f9a5a"][(r() * 6) | 0];
        x.lineWidth = 2 + ((r() * 3) | 0);
        x.beginPath();
        const cx = 8 + r() * 48,
          cy = 8 + r() * 48,
          rr = 4 + r() * 12;
        if (r() < 0.5) x.arc(cx, cy, rr, 0, 2 * Math.PI);
        else {
          x.moveTo(cx - rr, cy);
          x.quadraticCurveTo(cx, cy - rr * 1.5, cx + rr, cy);
        }
        x.stroke();
      }
    },
    sd
  );
const tMur = [murT("#3d6fa8", 171), murT("#e2b33c", 172), murT("#ece5d2", 173), murT("#4f9a5a", 174), murT("#c0392b", 175)];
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
/* very subtle painted court lines (owner: "molt subtils"): one flat mesh, 5 cm wide, pale and half transparent */
function courtLines(S) {
  const P = [],
    I = [],
    w = 0.025,
    seg = (x0, z0, x1, z1) => {
      const dx = x1 - x0,
        dz = z1 - z0,
        L = Math.hypot(dx, dz),
        nx = (-dz / L) * w,
        nz = (dx / L) * w,
        n = P.length / 3;
      P.push(x0 + nx, 0.013, z0 + nz, x0 - nx, 0.013, z0 - nz, x1 + nx, 0.013, z1 + nz, x1 - nx, 0.013, z1 - nz);
      I.push(n, n + 2, n + 1, n + 1, n + 2, n + 3);
    },
    arc = (cx, cz, r, a0, a1) => {
      const N = Math.max(8, Math.round((Math.abs(a1 - a0) * r) / 0.5));
      for (let i = 0; i < N; i++) {
        const u = a0 + ((a1 - a0) * i) / N,
          v = a0 + ((a1 - a0) * (i + 1)) / N;
        seg(cx + r * Math.cos(u), cz + r * Math.sin(u), cx + r * Math.cos(v), cz + r * Math.sin(v));
      }
    };
  S(seg, arc);
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(P, 3));
  g.setIndex(I);
  g.computeVertexNormals();
  world.add(new T.Mesh(g, new T.MeshLambertMaterial({ color: 0xf3efe6, transparent: true, opacity: 0.45, depthWrite: false })));
}
/* Basket: ring at (x, H, 0), board facing s (+1 = +x), pole 'arm' m behind the board; vertical pole + inclined beam
   (owner photos), all with computed shadows */
function basket(x, H, s, arm, z0) {
  const steel = mat(0x2f3d4a),
    rg = new T.Mesh(new T.TorusGeometry(0.225, 0.012, 6, 28), mat(0xd9541e)),
    bf = x - s * 0.375 /* board face */,
    bb = x - s * 0.405 /* board back */,
    xp = bb - s * arm /* pole axis */;
  rg.rotation.x = Math.PI / 2;
  add(rg, x, H, z0);
  for (let i = 0; i < 24; i++) {
    const P = [];
    for (const a of [(i * Math.PI) / 12, ((i + 1) * Math.PI) / 12]) {
      const cx = x + 0.225 * Math.cos(a),
        cz = z0 + 0.225 * Math.sin(a);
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
  const o = (a, b) => [Math.min(a, b), Math.max(a, b)];
  pBox(...o(bf, x - s * 0.215), H - 0.012, H + 0.012, z0 - 0.05, z0 + 0.05, mat(0xd9541e));
  add(new T.Mesh(new T.BoxGeometry(0.03, 1.05, 1.8), mat(0xf6f6f2)), (bf + bb) / 2, H + 0.375, z0);
  {
    const f = new T.Mesh(new T.PlaneGeometry(1.8, 1.05), new T.MeshLambertMaterial({ map: tBd }));
    f.rotation.y = (s * Math.PI) / 2;
    add(f, bf + s * 0.001, H + 0.375, z0);
  }
  castW(boxPts(...o(bf, bb), H - 0.15, H + 0.9, z0 - 0.9, z0 + 0.9));
  pBar(vec3(xp, 0, z0), vec3(xp, H - 0.45, z0), 0.075, steel);
  pBar(vec3(xp, H - 0.5, z0), vec3(bb - s * 0.04, H + 0.25, z0), 0.06, steel);
  pBox(xp - 0.25, xp + 0.25, 0, 0.03, z0 - 0.25, z0 + 0.25, mat(0x5a5f66));
}
/* Futsal goal on the short side z = zl, opening towards the court (sz = +1: +z); posts at x = 12 -+ 1.54 (3 m inside),
   2 m to the top of the crossbar, square 8 cm; back frame and struts (red) 0.9 m behind */
/* r127e (owner): goal bars 16 cm thick (real ones are 8 cm) so the post shadow reads well; red/white bands (urban
   school goals). Post axes stay at x = 10.38 / 13.62 (the cote and the Tour use 10.38); top of the posts and
   crossbar = 2 m. Shadow = one hull per bar (the bands are paint, same box). */
function futGoal(zl, sz) {
  const gw = mat(0xf2f2ee),
    gr = mat(0xc0392b),
    zb = zl - sz * 0.9,
    band = (x0, x1, y0, y1, along) => {
      const L = along ? x1 - x0 : y1 - y0,
        n = Math.round(L / 0.25);
      for (let i = 0; i < n; i++) {
        const a = i / n,
          b = (i + 1) / n,
          m = i % 2 ? gr : gw,
          g = along
            ? new T.BoxGeometry((x1 - x0) / n, y1 - y0, 0.16)
            : new T.BoxGeometry(x1 - x0, (y1 - y0) / n, 0.16);
        add(
          new T.Mesh(g, m),
          along ? x0 + (x1 - x0) * (a + b) / 2 : (x0 + x1) / 2,
          along ? (y0 + y1) / 2 : y0 + (y1 - y0) * (a + b) / 2,
          zl
        );
      }
      cast(boxPts(x0, x1, y0, y1, zl - 0.08, zl + 0.08), 0, 0);
    };
  band(10.3, 10.46, 0, 2, 0);
  band(13.54, 13.7, 0, 2, 0);
  band(10.46, 13.54, 1.84, 2, 1);
  [10.38, 13.62].forEach(x => {
    pBar(vec3(x, 0.02, zl), vec3(x, 0.02, zb), 0.025, gr);
    pBar(vec3(x, 1.6, zl), vec3(x, 0.02, zb), 0.025, gr);
  });
  pBar(vec3(10.38, 0.02, zb), vec3(13.62, 0.02, zb), 0.025, gr);
}
/* r127c (owner): secondary figures, teenagers in urban-style clothes (hoodies, plain tees, shorts, white trainers):
   a circle sits on the ground chatting, five stand in a loose circle (r136, was a joking pair + a trio), two sit on
   the bench against the wall (r136), two stroll along the court (walk2, walk3: they stop on their last step, no loop).
   Static poses = fixed rotations of the rig (U.lg hips, U.kn knees, U.ak ankles, U.ag shoulders, U.eb elbows,
   U.hd head); shadows: castPerson (sitting: height scaled .6). All far from the wall, the goal and the measured basket. */
const URB = [
  { skin: 0xc68a64, hair: 0x2a1b12, shirt: 0x23262c, shorts: 0x3b4a66, boots: 0xf2f2ee, sock: 0xf2f2ee, hat: 0, style: "pony", hood: 1 },
  { skin: 0x8d5a3b, hair: 0x15110f, shirt: 0xd9a520, shorts: 0x2e3440, boots: 0xffffff, sock: 0xffffff, hat: 0, style: "puff" },
  { skin: 0xe0b08a, hair: 0x6b4a2e, shirt: 0xf1efe8, shorts: 0x55657a, boots: 0x1e1e1e, sock: 0xe6e1d3, hat: 0, dome: 1 },
  { skin: 0x6e4630, hair: 0x121010, shirt: 0xb5332e, shorts: 0x2f3a4f, boots: 0xf2f2ee, sock: 0xf2f2ee, hat: 0, dome: 1, hood: 1 },
  { skin: 0xd8a27c, hair: 0x3b2416, shirt: 0x56704a, shorts: 0x1f2430, boots: 0xe9e4d8, sock: 0xe9e4d8, hat: 0, style: "pony", pack: 0x2b2f36 },
  { skin: 0xb07a55, hair: 0x1a1210, shirt: 0x3d6fa8, shorts: 0x262a33, boots: 0xf4f4f0, sock: 0xf4f4f0, hat: 0, dome: 1 },
  { skin: 0xe8bf9c, hair: 0x8a5a2e, shirt: 0xc9a4c8, shorts: 0x3b4a66, boots: 0xffffff, sock: 0xffffff, hat: 0, style: "pony" },
  { skin: 0x7a4a30, hair: 0x2a1410, shirt: 0xf3f1ea, shorts: 0xb9a17c, boots: 0xffffff, sock: 0xffffff, hat: 0, style: "pony", pack: 0xc0392b },
  { skin: 0x9a6a48, hair: 0x15110f, shirt: 0xb89c78, shorts: 0x6f87a8, boots: 0x2a2a2a, sock: 0xe6e1d3, hat: 0, dome: 1, pack: 0xc8c2b8 },
  { skin: 0xe2b48e, hair: 0x2c1d14, shirt: 0x6e6e72, shorts: 0x2b2f3a, boots: 0xf2f2ee, sock: 0xf2f2ee, hat: 0, dome: 1, hood: 1 },
  { skin: 0xd09a72, hair: 0x1a120e, shirt: 0x5b3a8c, shorts: 0x23262c, boots: 0xf4f4f0, sock: 0xf4f4f0, hat: 0, dome: 1, hood: 1 },
  { skin: 0xf0c9a6, hair: 0xc9a06a, shirt: 0xc94f4f, shorts: 0x3b5a86, boots: 0xe0563a, sock: 0xffffff, hat: 0, style: "pony" },
  { skin: 0xc8946c, hair: 0x241812, shirt: 0xe7dcc6, shorts: 0x2f3a4f, boots: 0x7a5ad0, sock: 0xffffff, hat: 0, dome: 1, pack: 0xd2742c }
];
function teen(x, z, yaw, o) {
  const g = person(x, z, o);
  g.rotation.y = yaw;
  return g;
}
/* sitting on the ground, knees up, hands on the knees (sy .6 shadow) */
function sitPose(g) {
  const U = g.U;
  g.position.y -= 0.72;
  [-1, 1].forEach(q => {
    U.lg[q].rotation.x = -2.27; /* thigh 40 deg above the horizontal: knee at .37 m */
    U.kn[q].rotation.x = 1.53; /* shin down-forward, sole on the ground */
    U.ak[q].rotation.x = 0.74; /* foot flat */
    U.lg[q].rotation.z = q * 0.14;
    U.ag[q].rotation.x = -0.95;
    U.eb[q].rotation.x = -0.35;
  });
}
/* sitting on a 46 cm bench seat: thigh horizontal, shin vertical, forearms on the thighs */
function benchPose(g) {
  const U = g.U;
  g.position.y -= 0.34;
  [-1, 1].forEach(q => {
    U.lg[q].rotation.x = -Math.PI / 2;
    U.kn[q].rotation.x = Math.PI / 2;
    U.lg[q].rotation.z = q * 0.06;
    U.ag[q].rotation.x = -0.55;
    U.eb[q].rotation.x = -0.9;
  });
}
/* r130/r133 (owner: the secondary characters move a little on their own feet, gesture or move the head, not
   constantly, with pseudo-random parameters, not in step; r133: no food in their hands, the high five only a moment,
   one talks and the others listen, the strollers walk more, and not much CPU/GPU). tIdle(g, K, gp) registers a teen
   with idle() and a custom a.ov: the pose built by teens() is stored as the BASE (Euler copies of the head, arm,
   elbow, hip, knee and ankle joints, the groups view.js holds out of mergeStatic); a burst rewrites base + offsets
   every frame and its last frame restores the base exactly. Between bursts a.ov returns 2 (idStep: no redraw).
   Shared scheduler TSC: at most 2 teen bursts at a time and a new one at least 3-9 s after the previous start (`TSG`; the narrator's and strollers' generic
   bursts too, through `idleState.gate`) (a
   teen whose turn comes too early waits), so the yard is never all moving and the scene is still about half of the
   time. r136: between bursts every teen also plays its micro cycle (below); all teen redraws (bursts, pair acts,
   micro moves) and, through idleState.gm, the generic bursts land on one shared 12 fps grid (83.3 ms), so the
   figures redraw on the same frames (measured, virtual clock, 120 s after the walkers: 12.4 renders/s; r135 13.1). gp = [first gap max, gap base, gap scale] in s (default
   [14, 9, 12]: first burst 1.5-14 s after the pink mark, then 9 s + exponential (mean 12 s), capped 40 s). Bursts
   2-3.6 s, the same kind rarely twice running; all draws from idleState.r (clock-seeded, never rnd()). Kinds (K):
   turn (head yaw to a side, dwell), nod (two small nods), laugh (head back, small shake), talk (one forearm rises and
   beats), shift (weight shift, hip/knee only), step (one foot steps sideways and back). Pairs (tPair): occasional
   shared bursts of both figures (high five, a short choreography; r136: the playful push went with its pair), run by the first figure, counted
   as one slot of TSC. The body never moves or yaws (the micro torso twist is .15 rad at most), so the static cast shadows stay valid. Reduced motion: no bursts
   (the base pose). idStep (motion.js) updates idle poses at most 30 times a second. */
let TSC = { n: 0, nx: 0 };
const TSG = () => 3000 + idleState.r() * 6000; /* spacing between burst starts, ms */
function tIdle(g, K, gp, sit) {
  const U = g.U,
    J = [U.hd, U.tr];
  [-1, 1].forEach(q => J.push(U.ag[q], U.eb[q], U.lg[q], U.kn[q], U.ak[q]));
  const G = gp || [14, 9, 12],
    base = J.map(j => j.rotation.clone()),
    rest = () => J.forEach((j, i) => j.rotation.copy(base[i])),
    a = idle(g, { look: 0 }, 0),
    r = idleState.r;
  let b = null,
    nx = null,
    kd = "",
    mc = null,
    mnx = null;
  /* r136 micro cycle (owner: more small movements, pseudo-random and pre-configured, a cycle of 16 that starts
     again after a short random pause, played forwards or backwards by a random bit): 17 key poses MK[0..16], MK[0] =
     MK[16] = the base; each key pose changes ONE feature of the previous one (head yaw / pitch / roll, torso twist,
     weight shift (standing only), one arm); move k = MK[k] -> MK[k+1] eases in MT[k] ms then holds MH[k] ms. */
  const MF = sit ? ["hy", "hx", "hz", "ty", "a"] : ["hy", "hx", "hz", "ty", "w", "w", "a"],
    MA = { hy: 0.42, hx: 0.15, hz: 0.11, ty: 0.15, w: 2.5, a: 0.2 } /* r137: x2.5 (owner: r136 moves not visible) */,
    M0 = { hy: 0, hx: 0, hz: 0, ty: 0, w: 0, a: 0, q: 1 },
    MK = [M0];
  for (let k = 1; k < 16; k++) {
    const P = Object.assign({}, MK[k - 1]),
      f = MF[(r() * MF.length) | 0];
    P[f] = (r() * 2 - 1) * MA[f];
    if (f === "a") P.q = r() < 0.5 ? -1 : 1;
    MK.push(P);
  }
  MK.push(M0);
  const MT = MK.map((_, k) => (k === 15 ? 900 : 380) + r() * 420),
    MH = MK.map(() => 150 + r() * 750),
    mPose = (A, B, e) => {
      const L = f => A[f] + (B[f] - A[f]) * e,
        w = L("w"),
        sw = w < 0 ? -1 : 1,
        aw = Math.abs(w);
      rest();
      U.hd.rotation.y += L("hy");
      U.hd.rotation.x += L("hx");
      U.hd.rotation.z += L("hz");
      U.tr.rotation.y += L("ty");
      if (aw) {
        U.lg[sw].rotation.x += 0.05 * aw;
        U.lg[-sw].rotation.x += -0.025 * aw;
        U.kn[-sw].rotation.x += 0.09 * aw;
      }
      U.ag[A.q].rotation.x += A.a * (1 - e);
      U.ag[B.q].rotation.x += B.a * e;
    },
    /* one cycle step: every micro change (eases, the hold's first frame, the end) lands on a shared 12 fps grid, so
       all teens redraw on the same frames; nothing is redrawn during a hold */
    mStep = now => {
      const tk = Math.floor(now / 83.3);
      if (mc.tk === tk) return 2;
      mc.tk = tk;
      let t = now - mc.t0;
      for (let j = 0; j < 16; j++) {
        const k = mc.fw ? j : 15 - j,
          A = mc.fw ? MK[k] : MK[k + 1],
          B = mc.fw ? MK[k + 1] : MK[k];
        if (t < MT[k]) {
          mc.hk = -1;
          mPose(A, B, SS(t / MT[k]));
          return true;
        }
        t -= MT[k];
        if (t < MH[k]) {
          if (mc.hk === j) return 2;
          mc.hk = j;
          mPose(A, B, 1);
          return true;
        }
        t -= MH[k];
      }
      mc = null;
      rest();
      mnx = now + 800 + r() * 2200;
      return true;
    };
  a.ov = now => {
    if (reducedMotion.matches) return 2;
    if (nx === null) nx = now + 1500 + r() * (G[0] * 1000 - 1500);
    if (mnx === null) mnx = now + r() * 4000;
    const P = a.pair;
    if (P) {
      if (P.nx === null) P.nx = now + 8000 + r() * 14000;
      if (a === P.a1 && !P.on && !b && !mc && now >= P.nx) {
        if (!P.a2.busyB() && TSC.n < 2 && now >= TSC.nx) {
          TSC.nx = now + TSG();
          P.on = { t0: now, f: P.acts[(r() * P.acts.length) | 0] };
          P.on.T = P.on.f.T * (0.9 + 0.2 * r());
          TSC.n++;
        } else P.nx = now + 1500 + r() * 2500;
      }
      if (P.on) return a === P.a1 ? P.run(now) : 2;
    }
    if (!b) {
      if (mc) return mStep(now);
      let go = now >= nx;
      if (go && (TSC.n >= 2 || now < TSC.nx)) {
        nx = Math.max(now, TSC.nx) + 300 + r() * 2500;
        go = false;
      }
      if (!go) {
        if (now < mnx || (P && P.on)) return 2;
        mc = { t0: now, fw: r() < 0.5, tk: -1, hk: -1 };
        return mStep(now);
      }
      TSC.nx = now + TSG();
      let k = K[(r() * K.length) | 0];
      if (k === kd && r() < 0.7) k = K[(K.indexOf(k) + 1) % K.length];
      kd = k;
      b = { t0: now, T: 2000 + r() * 1600, k, s: r() < 0.5 ? -1 : 1, am: 0.75 + 0.5 * r(), q: r() < 0.5 ? -1 : 1 };
      if (k === "talk" && a.tq) b.q = a.tq;
      TSC.n++;
    }
    const u = (now - b.t0) / b.T,
      t = (now - b.t0) / 1000,
      tk = Math.floor(now / 83.3);
    if (u < 1 && b.tk === tk) return 2; /* r136: bursts on the same shared 12 fps grid as the micro cycles */
    b.tk = tk;
    rest();
    if (u >= 1) {
      b = null;
      TSC.n--;
      nx = now + Math.min(40000, G[1] * 1000 - Math.log(1 - r()) * G[2] * 1000);
      mnx = now + 1500 + r() * 4000;
      return true;
    }
    const e = IDE(u),
      E = IDD(u),
      s = b.s,
      m = b.am,
      q = b.q;
    if (b.k === "turn") {
      U.hd.rotation.y += s * (0.3 + 0.2 * m) * E;
      U.hd.rotation.x += 0.05 * E;
    } else if (b.k === "nod") U.hd.rotation.x += 0.1 * m * 0.5 * (1 - Math.cos(4 * Math.PI * u)) * e;
    else if (b.k === "laugh") {
      U.hd.rotation.x += (-0.16 * m + 0.035 * Math.sin(2 * Math.PI * 2.5 * t)) * E;
      U.hd.rotation.z += s * 0.05 * E;
    } else if (b.k === "talk") {
      U.ag[q].rotation.x += -0.3 * m * E;
      U.eb[q].rotation.x += -(0.6 + 0.12 * Math.sin(2 * Math.PI * 2.2 * t)) * m * E;
      U.hd.rotation.y += -q * 0.1 * E;
    } else if (b.k === "shift") {
      U.lg[s].rotation.x += 0.08 * e * m;
      U.lg[-s].rotation.x += -0.04 * e * m;
      U.kn[-s].rotation.x += 0.14 * e * m;
      U.hd.rotation.y += s * 0.1 * e * m;
    } else {
      const L = IDE((u - 0.05) / 0.35) + IDE((u - 0.6) / 0.35),
        la = SS((u - 0.1) / 0.25) * (1 - SS((u - 0.65) / 0.25));
      U.lg[s].rotation.x += -0.18 * L;
      U.lg[s].rotation.z += s * 0.1 * m * la;
      U.kn[s].rotation.x += 0.42 * L;
      U.ak[s].rotation.x += -0.24 * L;
      U.hd.rotation.y += s * 0.08 * e * m;
    }
    return true;
  };
  a.busyB = () => !!b || !!mc;
  a.rest = rest;
  return a;
}
/* Pair bursts. tPair(a1, q1, a2, q2, acts): every 18-45 s (first 8-22 s after the pink mark), when neither figure has
   its own burst and a TSC slot is free, a1 runs one act f(u, A, B, t) on both figures (A, B = {U, q}: q = the arm
   that faces the partner), offsets on top of the base poses; the last frame restores both bases. */
function tPair(a1, q1, a2, q2, acts) {
  const P = { a1, a2, acts, on: null, nx: null };
  a1.pair = a2.pair = P;
  P.run = now => {
    const u = (now - P.on.t0) / P.on.T,
      t = (now - P.on.t0) / 1000,
      tk = Math.floor(now / 83.3);
    if (u < 1 && P.on.tk === tk) return 2;
    P.on.tk = tk;
    a1.rest();
    a2.rest();
    if (u >= 1) {
      P.on = null;
      TSC.n--;
      P.nx = now + 18000 + idleState.r() * 27000;
      return true;
    }
    P.on.f(u, { U: a1.g.U, q: q1 }, { U: a2.g.U, q: q2 }, t);
    return true;
  };
}
/* high five: the facing arms rise (.35), the palms meet with a short snap (.35-.5), the arms come down (.5-.8), both
   laugh (head back) to the end. T 2 s. */
function actHi(u, A, B) {
  const up = SS(u / 0.33) * (1 - SS((u - 0.52) / 0.3)),
    sn = Math.sin(Math.PI * Math.min(1, Math.max(0, (u - 0.36) / 0.12))),
    lh = IDE((u - 0.45) / 0.55);
  [A, B].forEach(({ U, q }, i) => {
    U.ag[q].rotation.x += -2.45 * up - 0.12 * sn;
    U.ag[q].rotation.z += -q * 0.12 * up;
    U.eb[q].rotation.x += -0.25 * up;
    U.hd.rotation.x += -(0.1 * up + (0.1 + 0.04 * i) * lh);
  });
}
actHi.T = 2000;
/* a short choreography practised face to face: four beats of .25 (arms out to the sides, arms forward, arms up, a
   clap in front), SS between key poses, a head nod on every beat, ends on the base pose. Both use both arms, so the
   two figures mirror each other. T 4.4 s. */
function actDance(u, A, B) {
  const K = [
      [0, 0, 0],
      [0, 1.25, -0.25],
      [-1.45, 0.15, -0.2],
      [-2.7, 0.15, -0.1],
      [-1.35, -0.25, -0.9],
      [0, 0, 0]
    ] /* [arm pitch x, arm out z (x q), elbow] */,
    v = Math.min(4.999, u * 5),
    k = Math.floor(v),
    w = SS((v - k - 0.15) / 0.55),
    p = K[k].map((x, i) => x + (K[k + 1][i] - x) * w),
    nod = 0.08 * Math.max(0, Math.sin(Math.PI * 2 * v)) * (1 - SS((u - 0.85) / 0.15));
  [A, B].forEach(({ U }) => {
    [-1, 1].forEach(q => {
      U.ag[q].rotation.x += p[0];
      U.ag[q].rotation.z += q * p[1];
      U.eb[q].rotation.x += p[2];
    });
    U.hd.rotation.x += nod;
  });
}
actDance.T = 4400;
function teens() {
  TSC = { n: 0, nx: 0 };
  /* 1 three sitting in a circle: one of them talks (chosen per build, clock rng), the other two turn their heads to
     the speaker and listen (nods, laughs); the speaker talks with the hands and looks at both */
  const cx = 9.3 /* r134 (owner): inside the home view, between the narrator's two runs */,
    cz = -14.5,
    sp = (idleRnd() * 3) | 0,
    ang = i => (i * 2 * Math.PI) / 3 + 0.4,
    P = [0, 1, 2].map(i => [cx + 0.75 * Math.sin(ang(i)), cz + 0.75 * Math.cos(ang(i))]);
  [0, 1, 2].forEach(i => {
    const [x, z] = P[i],
      yw = ang(i) + Math.PI,
      g = teen(x, z, yw, URB[i]);
    sitPose(g);
    g.U.hd.rotation.x = -0.12;
    if (i !== sp) {
      const rel = Math.atan2(P[sp][0] - x, P[sp][1] - z) - yw,
        wr = Math.atan2(Math.sin(rel), Math.cos(rel));
      g.U.hd.rotation.y = Math.max(-0.6, Math.min(0.6, 0.9 * wr));
    }
    castPerson(x, z, 1, { sy: 0.6 });
    tIdle(g, i === sp ? ["talk", "talk", "turn", "nod"] : ["nod", "laugh", "nod", "turn"], i === sp ? [6, 3, 6] : [16, 10, 14], 1);
  });
  /* 2 (r136, owner: the joking pair and the standing trio form ONE group of five) five standing in a loose circle,
     one talks (chosen per build, clock rng) and the other four turn their heads to the speaker and listen */
  {
    const gx = 13.5,
      gz = -8.4,
      s5 = (idleRnd() * 5) | 0,
      an = i => (i * 2 * Math.PI) / 5 + 0.3,
      Q = [0, 1, 2, 3, 4].map(i => [gx + 0.85 * Math.sin(an(i)), gz + 0.85 * Math.cos(an(i))]),
      O5 = [URB[3], URB[11], URB[4], URB[12], URB[2]];
    Q.forEach(([x, z], i) => {
      const yw = Math.atan2(gx - x, gz - z),
        g = teen(x, z, yw, O5[i]);
      if (i !== s5) {
        const rel = Math.atan2(Q[s5][0] - x, Q[s5][1] - z) - yw,
          wr = Math.atan2(Math.sin(rel), Math.cos(rel));
        g.U.hd.rotation.y = Math.max(-0.6, Math.min(0.6, 0.9 * wr));
      }
      castPerson(x, z, 1, O5[i]);
      tIdle(g, i === s5 ? ["talk", "talk", "turn", "nod", "shift"] : ["nod", "laugh", "turn", "shift", "step"]);
    });
  }
  /* 3 two sitting on the bench against the wall (0.3, -12.8), facing the court (+x), turned towards each other
     (owner photo: bench chat); their shadows go through castW (castVia) and climb the wall behind them */
  [
    [-13.22, URB[7], -0.35],
    [-12.38, URB[8], 0.35]
  ].forEach(([z, o, tw]) => {
    const g = teen(0.33, z, Math.PI / 2, o);
    benchPose(g);
    g.U.tr.rotation.y = tw;
    g.U.hd.rotation.y = tw * 0.9;
    castVia = (pts, x, z) => castW(pts.map(q => [q[0] + x, q[1], q[2] + z]));
    castPerson(0.33, z, 1, { sy: 0.72 });
    castVia = null;
    tIdle(g, ["turn", "nod", "laugh", "talk"], null, 1);
  });
  /* 4 two friends face to face (owner: the high five only a moment; they may practise a choreography): standing at
     rest, now and then a high five or a short choreography */
  const hx = 3.6 /* r134 (owner): in front of the mural, seen from home and from the basket stop */,
    hz = -16,
    C = teen(hx, hz, Math.PI / 2, URB[9]),
    D = teen(hx + 0.6, hz, -Math.PI / 2, URB[10]);
  castPerson(hx, hz, 1, URB[9]);
  castPerson(hx + 0.6, hz, 1, URB[10]);
  {
    const KC = ["turn", "laugh", "shift", "step"];
    tPair(tIdle(C, KC), 1, tIdle(D, KC), -1, [actHi, actDance, actHi]);
  }
  /* 6 two strolling side by side along the court (owner: they stood still side by side): they walk, stop to chat face
     to face for 4-7 s, walk on and end facing each other; the generic idle bursts afterwards */
  const ct = 4 + idleRnd() * 3;
  [
    [URB[5], 0, { two: 1 }, Math.PI / 2],
    [URB[6], 0.7, { three: 1 }, -Math.PI / 2]
  ].forEach(([o0, dx, P, fc]) => {
    const o = Object.assign({}, o0, { walk: 1 }),
      X = 9.5 + dx /* r134 (owner): they walk into the home view and stop in it, right of the basket */,
      g = person(X, 12, o);
    walker(
      g,
      1,
      o,
      Object.assign(
        {
          go: 1,
          x0: X,
          z0: 12,
          fy: fc,
          moves: [
            { x: X, z: 3, v: 1.05 },
            { x: X, z: 3, w: ct, face: fc },
            { x: X, z: -7.5, v: 1 },
            { x: X, z: -7.5, w: 0.6, face: fc }
          ]
        },
        P
      )
    );
    idle(g, o, 1);
  });
  /* the narrator's and the strollers' generic bursts share the same spacing and limit (motion.js idStep gate) */
  idleState.gm = 83.3; /* r136: generic bursts on the teens' 12 fps grid too (motion.js idStep) */
  idleState.gate = {
    ok: now => TSC.n < 2 && now >= TSC.nx,
    start: now => {
      TSC.n++;
      TSC.nx = now + TSG();
    },
    end: () => TSC.n--
  };
}
/* clock-seeded draws for the teens' per-build choices (never rnd()) */
let idleRng = null;
function idleRnd() {
  if (!idleRng) idleRng = makeRng((((performance.now() * 1000) | 0) % 2147483000) + 11);
  return idleRng();
}
/* r127e (owner: "change the landscape completely, we are in a city, all very urban-style"; reference photos of city
   school yards): asphalt streets, apartment blocks (6-8 floors, balconies), the brick Institut behind the wall, a
   gym (brick + white cladding) on the south side, a tall chain-link fence round the yard, floodlight poles, painted
   panels on the wall. Sun along -x: blocks on the north/south sides cast their shadows inside their own z band;
   on the sunny +x side only low buildings near the yard (h <= (x - 27) / 2.1) so no shadow reaches the yard. Every
   building casts (box hull). Own generator makeRng(683): never rnd(). */
function blk(x0, x1, z0, z1, h, tx, rc) {
  const w = x1 - x0,
    d = z1 - z0,
    ry = Math.max(1, Math.round(h / 3)),
    sx = new T.MeshLambertMaterial({ map: texRepeat(tx, Math.max(1, Math.round(d / 3.5)), ry) }),
    sz = new T.MeshLambertMaterial({ map: texRepeat(tx, Math.max(1, Math.round(w / 3.5)), ry) }),
    rf = mat(rc || 0x9a9893);
  add(new T.Mesh(new T.BoxGeometry(w, h, d), [sx, sx, rf, rf, sz, sz]), (x0 + x1) / 2, h / 2, (z0 + z1) / 2);
  add(new T.Mesh(new T.BoxGeometry(w + 0.3, 0.5, d + 0.3), mat(0xc9c4b8)), (x0 + x1) / 2, h + 0.25, (z0 + z1) / 2);
  cast(boxPts(x0, x1, 0, h + 0.5, z0, z1), 0, 0);
}
function urbanSurround() {
  const r = makeRng(683),
    pick = () => tApt[(r() * tApt.length) | 0];
  /* streets: one asphalt plane 6 cm BELOW the yard (at 1 cm the depth buffer could not separate them 40 m away:
     z-fighting blobs of asphalt on the yard); pavements along the blocks */
  const gp = new T.PlaneGeometry(900, 900);
  gp.rotateX(-Math.PI / 2);
  add(new T.Mesh(gp, new T.MeshLambertMaterial({ map: texRepeat(tAsph, 225, 225), color: 0xd6d6d4 })), 0, -0.06, 0);
  patch(-30, 70, 36, 40, 0.008, tCt, 4, 0xe8e4dc);
  patch(-30, 70, -50, -47, 0.008, tCt, 4, 0xe8e4dc);
  patch(36, 40, -36, 36, 0.008, tCt, 4, 0xe8e4dc);
  /* north blocks (across the street) */
  let x = -34;
  while (x < 66) {
    const w = 12 + r() * 8,
      h = 3 * (5 + ((r() * 3) | 0));
    blk(x, Math.min(x + w, 78), 40, 52, h, pick());
    x += w + 0.4;
  }
  /* south: the gym, then blocks */
  blk(2, 34, -46, -28, 3, tIns);
  {
    const m = new T.MeshLambertMaterial({ map: texRepeat(tClad, 16, 3) });
    add(new T.Mesh(new T.BoxGeometry(32, 6, 18), m), 18, 6, -37);
    add(new T.Mesh(new T.BoxGeometry(32.3, 0.4, 18.3), mat(0xbdbdb8)), 18, 9.2, -37);
    cast(boxPts(2, 34, 0, 9.4, -46, -28), 0, 0);
  }
  blk(-30, 0, -46, -34, 18, pick());
  x = -34;
  while (x < 66) {
    const w = 12 + r() * 8,
      h = 3 * (6 + ((r() * 3) | 0));
    blk(x, x + w, -64, -50, h, pick());
    x += w + 0.4;
  }
  /* west, behind the Institut: taller blocks */
  for (let z = -60; z < 60; ) {
    const w = 14 + r() * 10,
      h = 3 * (7 + ((r() * 3) | 0));
    blk(-62, -44, z, z + w, h, pick());
    z += w + 0.5;
  }
  /* east (sunny side): low old houses with tiled roofs (h 6.4), then taller blocks far away */
  for (let z = -34; z < 34; ) {
    const w = 8 + r() * 5;
    blk(41, 52, z, Math.min(z + w, 37), 6, pick(), 0xa65a3c);
    z += w + 0.3;
  }
  for (let z = -60; z < 60; ) {
    const w = 14 + r() * 10,
      h = 3 * (6 + ((r() * 3) | 0));
    blk(82, 100, z, z + w, h, pick());
    z += w + 0.5;
  }
  /* second row of taller blocks behind the north and south rows (city depth; their shadows stay in their z band) */
  x = -60;
  while (x < 70) {
    const w = 14 + r() * 10,
      h = 3 * (8 + ((r() * 4) | 0));
    blk(x, Math.min(x + w, 80), 58, 74, h, pick());
    x += w + 0.5;
  }
  x = -60;
  while (x < 70) {
    const w = 14 + r() * 10,
      h = 3 * (8 + ((r() * 4) | 0));
    blk(x, Math.min(x + w, 80), -86, -70, h, pick());
    x += w + 0.5;
  }
  /* chain-link fence 4 m round the yard (z = +-26, x = 26), posts every 3 m (posts cast; the mesh plane on z = +-26
     is parallel to the sun rays, so its shadow is a line; the x = 26 mesh casts a fine diamond pattern in reality:
     left out, it would be a dark band as a hull) */
  {
    const fm = new T.MeshLambertMaterial({ map: texRepeat(tMesh, 26, 4), transparent: true, alphaTest: 0.25, side: T.DoubleSide }),
      fm2 = new T.MeshLambertMaterial({ map: texRepeat(tMesh, 52, 4), transparent: true, alphaTest: 0.25, side: T.DoubleSide }),
      pm = mat(0x3d4a44);
    [-26, 26].forEach(z => {
      add(new T.Mesh(new T.PlaneGeometry(26, 4), fm), 13, 2, z);
      for (let px = 3; px <= 26; px += 3) pBar(vec3(px, 0, z), vec3(px, 4.05, z), 0.035, pm);
      pBar(vec3(0, 4, z), vec3(26, 4, z), 0.03, pm);
    });
    const pl = new T.Mesh(new T.PlaneGeometry(52, 4), fm2);
    pl.rotation.y = Math.PI / 2;
    add(pl, 26, 2, 0);
    for (let pz = -26; pz <= 26; pz += 3.25) pBar(vec3(26, 0, pz), vec3(26, 4.05, pz), 0.035, pm);
    pBar(vec3(26, 4, -26), vec3(26, 4, 26), 0.03, pm);
  }
  /* floodlight poles at the two far corners */
  [-24.6, 24.6].forEach(z => {
    pBar(vec3(25.2, 0, z), vec3(25.2, 9, z), 0.09, mat(0x8c9196));
    pBox(24.6, 25.6, 8.6, 9.4, z - 0.6, z + 0.6, mat(0x4a4f55));
  });
  /* painted panels on the wall, away from the ring shadows (z = +-10) */
  [
    [-24.5, -14],
    [-5.5, 5.5],
    [14, 24.5]
  ].forEach(([a, b], j) => {
    const n = Math.round((b - a) / 2.3),
      w = (b - a) / n;
    for (let i = 0; i < n; i++) {
      const pg = new T.Mesh(new T.PlaneGeometry(w - 0.06, 2.3), new T.MeshLambertMaterial({ map: tMur[(i + 2 * j) % 5] }));
      pg.rotation.y = Math.PI / 2;
      add(pg, 0.006, 1.45, a + w * (i + 0.5));
    }
  });
}
/* r128: lengths of scene 6 given in hand spans of 20 cm (half spans allowed): "16 pams", "6,5 pams" */
const PAMS = m => fmtNum(Math.round((m / 0.2) * 2) / 2) + " pams";
function buildCourt() {
  const d = V6_[variant],
    k = 2 / d.gs,
    H = d.d * k + d.w,
    xp = 1 /* pole axis, 1 m outside CD */,
    ZG = -20,
    ZB = -10 /* measured basket */;
  WALL = { x: 0, h: 3.2, z0: -26, z1: 26 };
  scene.background = new T.Color(HORIZON);
  scene.fog = new T.Fog(HORIZON, 70, 360);
  sun.position.set(d.gs * 20, 40, 0);
  sunDir = sun.position.clone();
  urbanSurround();
  /* playground (light concrete), court ABCD 16 x 30 m with subtle lines, wall 2 m beyond CD, Institut behind it */
  patch(0, 26, -26, 26, 0.01, tCt, 4, 0xffffff);
  courtLines((seg, arc) => {
    seg(2, -20, 22, -20);
    seg(22, -20, 22, 20);
    seg(22, 20, 2, 20);
    seg(2, 20, 2, -20);
    seg(2, 0, 22, 0);
    arc(12, 0, 3, 0, 2 * Math.PI);
    arc(12, -20, 6, 0, Math.PI);
    arc(12, 20, 6, Math.PI, 2 * Math.PI);
    /* restricted-area arcs (1.25 m) under the two rings of side CD */
    [-10, 10].forEach(z => {
      arc(3.6, z, 1.25, -Math.PI / 2, Math.PI / 2);
    });
  });
  const wm = new T.MeshLambertMaterial({ map: texRepeat(tWl, 52 / 3, 1) });
  add(new T.Mesh(new T.BoxGeometry(0.3, WALL.h, 52), wm), -0.15, WALL.h / 2, 0);
  add(new T.Mesh(new T.BoxGeometry(0.4, 0.08, 52.1), mat(0xbdb4a0)), -0.15, WALL.h + 0.04, 0);
  cast(boxPts(-0.3, 0, 0, WALL.h, -26, 26), 0, 0);
  {
    const bw = 15,
      bh = 10.5,
      bl = 64,
      x0 = -22,
      fm = new T.MeshLambertMaterial({ map: texRepeat(tIns, bl / 4, 3) }),
      sm = new T.MeshLambertMaterial({ map: texRepeat(tIns, bw / 4, 3) }),
      tm = mat(0x8f8b84),
      b = new T.Mesh(new T.BoxGeometry(bw, bh, bl), [fm, sm, tm, tm, sm, sm]);
    add(b, x0 + bw / 2, bh / 2, 0);
    add(new T.Mesh(new T.BoxGeometry(bw + 0.4, 0.5, bl + 0.4), mat(0xc9c4b8)), x0 + bw / 2, bh + 0.25, 0);
    cast(boxPts(x0, x0 + bw, 0, bh + 0.5, -bl / 2, bl / 2), 0, 0);
  }
  bench(24, 15, -Math.PI / 2);
  bench(0.3, -12.8, Math.PI / 2) /* r136 (owner): against the wall, between the basket and the mural, facing the court */;
  /* its shadow (seat, back, two leg slabs) through castW: on the ground and up the wall behind it */
  castW(boxPts(0.05, 0.55, 0.425, 0.495, -13.7, -11.9));
  castW(boxPts(0.035, 0.085, 0.52, 0.92, -13.7, -11.9));
  [-0.8, 0.8].forEach(u => castW(boxPts(0.07, 0.53, 0, 0.46, -12.8 + u - 0.04, -12.8 + u + 0.04)));
  /* four baskets (two transversal courts, FIBA-like: ring centre 1.6 m inside the side line, poles 1 m outside) */
  /* r128 (owner): only the two baskets on side CD (their shadow climbs the wall); the two on side AB cast whole
     ground shadows = noise with no teaching value: removed */
  [-10, 10].forEach(z => basket(d.d, H, 1, d.d - 0.405 - xp, z));
  futGoal(ZG, 1);
  futGoal(-ZG, -1);
  /* r128 (owner): the narrator measures everything in hand spans (20 cm): 1) the shadow of the DA goal post on the
     ground (act "pamsg": crouched, facing the goal line from the court side, the hand steps from the post foot to
     the shadow tip, she slides along), 2) the ground from the point under the CD ring to the wall (same act), 3) the
     ring shadow on the wall (act "pams": the hand climbs the wall to the centre of the ring shadow, last touch on a
     half span when w / .2 is not whole). She keeps .5 m off each measured line so her own shadow never covers it (the ground run to the wall
     follows a parallel line .65 m beside the pole (r138, was .2: she crossed it): same length);
     her per-frame shadow goes through castW (castVia) so it climbs the wall when she is next to it. */
  /* r130 (owner): the narrator of the school yard dresses urban style: no backpack, no hat; hoodie with two white
     stripes on the sleeves (hood down, drawstrings), blue jeans, white sneakers with a red side band (no brand logos) */
  const o1 = Object.assign({}, PROT, {
      walk: 1,
      hat: 0,
      pack: 0,
      hood: 1,
      ls: 1,
      shirt: 0x24448c,
      st: 0xf4f4f0,
      shorts: 0x4a6a96,
      jeans: 0x4a6a96,
      boots: 0xf6f6f2,
      sole: 0xe0ded8,
      snk: 0xd8392b
    }),
    gx = 10.545 /* right hand (arm offset .205) on the post's west part, x 10.34 */,
    gz = ZG + 0.5,
    bz = ZB + 1.15 /* ground run: hand line z = ZB + .65 (r138, was .2: her crouched body crossed the pole, which stands on the ring's line z = ZB) */,
    wx = 0.24 /* at the wall: hand .035 m off the wall face */,
    np = person(16, ZG + 5, o1) /* r135: start moved off screen (16, -15), clear of the standing trio */,
    nG = d.gs / 0.2,
    nD = d.d / 0.2,
    nW = d.w / 0.2,
    tG = n => 1 + 0.36 * Math.ceil(n - 1e-6) + 1.3,
    tW = n => 1 + 0.55 * (Math.ceil(n - 1e-6) - 1) + 0.5 + 0.95;
  /* r132 chalk line under the ring (owner: "marca amb guix"): drawn by the narrator's right hand (lateral .231 m)
     facing -z from (cpx, cpz), hand forward .80 -> .56: x = d.d, z from ZB - .02 to ZB + .22 (it crosses the point
     right under the ring centre; r138: she slides back cdz while drawing, the line reaches the measuring line z = ZB + .65). Flat box like the lamp scene's chalk
     mark (y .0185, renderOrder -1), grows with walk1.ckp. */
  const cpx = d.d + 0.231,
    cpz = ZB + 0.78,
    cza = cpz - 0.8,
    cdz = 0.45 /* r138: she slides back .45 m while drawing, so the line reaches the measuring line z = ZB + .65 */,
    czb = cpz + cdz - 0.56,
    cm = new T.Mesh(
      new T.BoxGeometry(1, 0.004, 1),
      new T.MeshBasicMaterial({ color: 0xf2efe6, transparent: true, opacity: 0.95, depthWrite: false })
    );
  cm.renderOrder = -1;
  cm.visible = false;
  add(cm, d.d, 0.0185, cza);
  const ckS = p => {
    cm.visible = p > 0.001;
    cm.scale.set(0.05, 1, Math.max(Math.abs(czb - cza) * p, 0.001));
    cm.position.set(d.d, 0.0185, cza + ((czb - cza) * p) / 2);
  };
  {
    const rq = makeRng((((performance.now() * 1000) | 0) % 2147483000) + 7),
      jt = (a, b) => a + (b - a) * rq(),
      vs = () => jt(1.6, 2.05),
      fx = 2.4,
      fz = ZB + 2.8,
      fyw = Math.atan2(d.d - fx, ZB - fz);
    walker(np, 1, o1, {
      go: 1,
      x0: 16,
      z0: ZG + 5,
      fy: fyw,
      cv: (pts, x, z) => castW(pts.map(p => [p[0] + x, p[1], p[2] + z])),
      pitch: (x, z) => Math.min(0.85, Math.atan2(H - 1.55, Math.hypot(d.d - x, ZB - z))),
      tick: () => ckS(walk1.ckp || 0),
      fin: () => ckS(1),
      moves: [
        /* r132 (owner): 1) the post height in spans (10 pams), 2) the post shadow, 3) under the ring she looks up and
           marks the point below it with a chalk line, 4) chalk line -> wall, 5) the ring shadow on the wall */
        { x: gx, z: ZG + 0.44, v: vs() },
        { x: gx, z: ZG + 0.44, w: tW(10), face: Math.PI, act: "pams", pm: { q: 1, f: 0.36, n: 10, s: 0.2 } },
        { x: gx, z: gz, v: 0.4, face: Math.PI },
        { x: gx, z: gz, w: tG(nG), face: Math.PI, act: "pamsg", x1: gx - d.gs, z1: gz, pm: { q: 1, f: 0.5, n: nG, s: 0.2, dt: 0.36 } },
        { x: cpx, z: cpz, v: vs() },
        { x: cpx, z: cpz, w: 2, face: Math.PI, lk: 1 },
        { x: cpx, z: cpz, w: 4.4 + 1.4, face: Math.PI, act: "chalk", x1: cpx, z1: cpz + cdz, ck: { q: 1, f0: 0.8, f1: 0.56, ts: 2.6 } },
        { x: d.d + 0.205, z: bz, v: 0.4, face: Math.PI },
        { x: d.d + 0.205, z: bz, w: tG(nD), face: Math.PI, act: "pamsg", x1: wx, z1: bz, pm: { q: 1, f: 0.5, n: nD, s: 0.2, dt: 0.36 } },
        { x: wx, z: ZB + 0.5, v: 0.6 },
        { x: wx, z: ZB + 0.5, w: tW(nW), face: Math.PI, act: "pams", pm: { q: 1, f: 0.5, n: nW, s: 0.2 } },
        { x: fx, z: fz, v: vs() },
        { x: fx, z: fz, w: 0.6, face: fyw }
      ]
    });
    if (!reducedMotion.matches) walkPose(0, 0.1, walk1);
    idle(np, o1, 1).tg = [
      { x: d.d, y: H, z: ZB, wt: 3 },
      { x: 0, y: d.w, z: ZB, wt: 2 },
      { hz: 1, wt: 1.5 }
    ];
  }
  teens();
  pink(vec3(d.d, 0, ZB), vec3(d.d, H, ZB), 0.05);
  /* Mides: the card data (and the goal width with ?distractors=1), cote lines beside, camera side */
  {
    const up = vec3(0, 1, 0);
    cota(vec3(10.42, 0, ZG), vec3(10.42, 2, ZG), "10 pams", vec3(1, 0, 0), vec3(0, 0, 0.5));
    cota(vec3(10.38, 0.03, ZG), vec3(10.38 - d.gs, 0.03, ZG), PAMS(d.gs), up, vec3(0, 0, 0.7));
    cota(vec3(d.d, 0.03, ZB), vec3(0, 0.03, ZB), PAMS(d.d), up, vec3(0, 0, 1.3));
    cota(vec3(0.03, 0, ZB), vec3(0.03, d.w, ZB), PAMS(d.w), vec3(1, 0, 0), vec3(0, 0, 1.3));
    if (DISTRACTORS) cota(vec3(10.46, 2, ZG), vec3(13.54, 2, ZG), PAMS(3), up, vec3(0, 0.35, 0)); /* r130: pams too */
  }
  return {
    /* Home view: from above the court towards the wall: the CD basket and its broken shadow, the DA goal and its
       shadow, the narrator and the five teen groups */
    az: 1.05,
    el: 0.55,
    r: 20.5,
    /* r140 (owner picture from his phone): higher and more frontal home view; the target slides with the aspect
       (k 1 = wide, 1.5 = phone portrait) so on wide screens the group of five is in the frame too */
    t: k => {
      const u = Math.min(1, Math.max(0, (k - 1) / 0.5));
      return [8.9 - 2.1 * u, 0.5, -13.6 + 0.5 * u];
    },
    tour: [
      /* 1 the goal and the shadow of its post, from the court side */
      {
        az: 0.35,
        el: 0.55,
        fit: [vec3(13.8, 2.2, ZG), vec3(10.38 - d.gs - 0.6, 0, ZG), vec3(10, 0, ZG - 1), vec3(13.8, 0, ZG + 0.5)],
        d: 2.6,
        w: 3
      },
      /* 2 the basket and its broken shadow: ground and wall */
      {
        az: 0.75,
        el: 0.14,
        fit: [vec3(d.d + 0.3, H + 0.95, ZB), vec3(0, 0, ZB - 1), vec3(0, 0, ZB + 1), vec3(d.d + 0.4, 0, ZB), vec3(0, H, ZB)],
        d: 2.6,
        w: 3.2
      },
      /* 3 eye on the ring's sun ray, 35 cm in front of the pole: the ring hides the sun disc */
      [-Math.PI / 2, -Math.atan(k), ((d.d - xp - 0.35) / d.d) * Math.hypot(d.d, H - d.w), d.d, H, ZB, 3.2, 4.5, 1],
      /* 4 eye on the ray of the post top, 45 cm above the ground */
      [-Math.PI / 2, -Math.atan(k), ((2 - 0.45) / 2) * Math.hypot(2, d.gs), 10.38, 2, ZG, 3.2, 4.5, 1]
    ]
  };
}
