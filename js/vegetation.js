let seed = 1;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
/* Rock geometry = Dodecahedron detail 1 (non-indexed), every vertex displaced by a PURE function of its position (so shared corners stay closed, <= ~9 % of r, no rnd() call), flat normals recomputed, and UVs rebuilt per triangle by box projection on the dominant normal axis: top-facing triangles (ny > .55) use the right half of tRk2, others the left half; each triangle gets its own start phase (hash of its centroid), clamped inside its half, so no polyhedral UV seams. */
function rockGeo(r, x, z) {
  const g = new T.DodecahedronGeometry(r, 1),
    P = g.attributes.position,
    N = g.attributes.normal,
    Uv = g.attributes.uv,
    n = P.count,
    o = hs(x * 0.7 + 1.3, z * 1.3 + 2.9) * 40,
    v = new T.Vector3(),
    a = new T.Vector3(),
    b = new T.Vector3(),
    c = new T.Vector3(),
    k = 1 / (r * 1.2);
  for (let i = 0; i < n; i++) {
    v.fromBufferAttribute(P, i);
    const px = v.x / r,
      py = v.y / r,
      pz = v.z / r,
      f =
        1 +
        ((vn(px * 1.6 + o, pz * 1.6 + py * 0.9) - 0.5) * 2 + (vn(py * 2.3 + o * 0.5, px * 2.1 + 7) - 0.5)) *
          0.06;
    P.setXYZ(i, v.x * f, v.y * f, v.z * f);
  }
  for (let i = 0; i < n; i += 3) {
    a.fromBufferAttribute(P, i);
    b.fromBufferAttribute(P, i + 1);
    c.fromBufferAttribute(P, i + 2);
    const e1 = b.clone().sub(a),
      e2 = c.clone().sub(a),
      nn = e1.cross(e2).normalize(),
      cx = (a.x + b.x + c.x) / 3,
      cy = (a.y + b.y + c.y) / 3,
      cz = (a.z + b.z + c.z) / 3;
    if (nn.dot(new T.Vector3(cx, cy, cz)) < 0) nn.negate();
    const ax = Math.abs(nn.x),
      ay = Math.abs(nn.y),
      az = Math.abs(nn.z),
      top = nn.y > 0.55,
      p = [a, b, c].map(q => (ax >= ay && ax >= az ? [q.z, q.y] : ay >= az ? [q.x, q.z] : [q.x, q.y])),
      m0 = Math.min(p[0][0], p[1][0], p[2][0]),
      m1 = Math.min(p[0][1], p[1][1], p[2][1]),
      f0 = 0.04 + hs(cx * 9.1 + x, cz * 7.7 + cy * 3.3) * 0.26,
      f1 = 0.04 + hs(cz * 8.3 + z, cx * 5.9 + cy * 4.1) * 0.26;
    for (let j = 0; j < 3; j++) {
      N.setXYZ(i + j, nn.x, nn.y, nn.z);
      const uu = Math.min(0.96, f0 + (p[j][0] - m0) * k),
        vv = Math.min(0.96, f1 + (p[j][1] - m1) * k);
      Uv.setXY(i + j, (top ? 0.5 : 0) + uu * 0.5, vv);
    }
  }
  P.needsUpdate = N.needsUpdate = Uv.needsUpdate = true;
  return g;
}
function rock(x, z, r, c) {
  const m = new T.Mesh(rockGeo(r, x, z), matT(c, RKt2));
  m.scale.set(1 + rnd() * 0.5, 0.6 + rnd() * 0.3, 1 + rnd() * 0.5);
  m.rotation.y = rnd() * 6;
  RK.push([x, z, r * 1.4]);
  return add(m, x, r * 0.2, z);
}
let RK = [];
function blob(x, y, z, r, c, sy) {
  const m = new T.Mesh(new T.IcosahedronGeometry(r, 0), matT(c, LFt));
  m.scale.set(1, sy || 0.75, 1);
  m.rotation.y = rnd() * 6;
  return add(m, x, y, z);
}
/* Leaf-card foliage. rnd() call counts are kept identical to the old blob versions so seeded layouts do not move; new randomness uses a local generator */
const tLc = tex(
  64,
  64,
  (x, r) => {
    for (let i = 0; i < 46; i++) {
      const a = r() * 6.28,
        d = 27 * Math.sqrt(r()),
        v = (150 + r() * 105) | 0;
      x.fillStyle = "rgb(" + v + "," + v + "," + v + ")";
      x.beginPath();
      x.ellipse(
        32 + d * Math.cos(a),
        32 + d * Math.sin(a),
        3 + r() * 2.2,
        1.6 + r() * 1.2,
        r() * 3.14,
        0,
        6.3
      );
      x.fill();
    }
  },
  47
);
/* r111 (X3): grass-tuft card, 32x32: 8 curved tapering blades from the bottom edge, greys 200-255 (tinted per tuft by vertex colours) */
const tTu = tex(
  32,
  32,
  (x, r) => {
    for (let i = 0; i < 8; i++) {
      const bx = 6 + r() * 20,
        tx = bx + (r() - 0.5) * 12,
        ty = 2 + r() * 14;
      for (let y = 31; y >= ty; y--) {
        const t = (31 - y) / (31 - ty),
          w = Math.max(1, Math.round(3 * (1 - t) + 0.6)),
          v = (200 + r() * 55) | 0;
        dot(x, bx + (tx - bx) * t * t - w / 2, y, "rgb(" + v + "," + v + "," + v + ")", w, 1);
      }
    }
  },
  67
);
/* Olive leaf (long narrow silvery leaves); olive() draws its cards into a second batch (LVo/LVS) that flushLeaves() uploads with this texture */
const tLo = tex(
  64,
  64,
  (x, r) => {
    for (let i = 0; i < 38; i++) {
      const a = r() * 6.28,
        d = 26 * Math.sqrt(r()),
        v = (165 + r() * 90) | 0;
      x.fillStyle = "rgb(" + v + "," + v + "," + v + ")";
      x.beginPath();
      x.ellipse(
        32 + d * Math.cos(a),
        32 + d * Math.sin(a),
        5 + r() * 3.5,
        0.9 + r() * 0.7,
        r() * 3.14,
        0,
        6.3
      );
      x.fill();
    }
  },
  193
);
const nlv = () => ({ P: [], N: [], U: [], C: [], I: [] }),
  lq = (x, z) => makeRng(((Math.abs(x * 131 + z * 17) * 1000) | 0) + 7);
let LV = nlv(),
  LVo = nlv(),
  LVt = nlv(),
  LVS = 0;
function lcards(cx, cy, cz, R, n, col, sy, q) {
  const L = LVS ? LVo : LV,
    UV = [0, 0, 1, 0, 1, 1, 0, 1],
    SG = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1]
    ];
  for (let k = 0; k < n; k++) {
    const u = q() * 6.28,
      w = q() * 2 - 1,
      sn = Math.sqrt(1 - w * w),
      rr = R * Math.cbrt(q()),
      ox = rr * sn * Math.cos(u),
      oy = rr * w * sy,
      oz = rr * sn * Math.sin(u),
      nv = new T.Vector3(
        ox + (q() - 0.5) * R * 0.4,
        oy / sy + (q() - 0.5) * R * 0.4,
        oz + (q() - 0.5) * R * 0.4
      ).normalize(),
      t1 = new T.Vector3().crossVectors(nv, new T.Vector3(0, 1, 0));
    if (t1.length() < 0.1) t1.set(1, 0, 0);
    t1.normalize();
    const t2 = new T.Vector3().crossVectors(nv, t1),
      ro = q() * 6.28,
      co = Math.cos(ro),
      si = Math.sin(ro),
      h = Math.min(R * (0.5 + 0.3 * q()), 1.1),
      a1 = t1
        .clone()
        .multiplyScalar(co * h)
        .addScaledVector(t2, si * h),
      a2 = t2
        .clone()
        .multiplyScalar(co * h)
        .addScaledVector(t1, -si * h),
      sv = new T.Vector3(ox, oy / sy + 0.3 * R, oz);
    if (sv.length() < 1e-3) sv.set(0, 1, 0);
    sv.normalize();
    const tone = 0.82 + 0.3 * q(),
      gj = 0.94 + 0.12 * q(),
      bj = 0.9 + 0.1 * q(),
      b = L.P.length / 3;
    for (let c = 0; c < 4; c++) {
      const sx = SG[c][0],
        sz = SG[c][1],
        px = cx + ox + a1.x * sx + a2.x * sz,
        py = cy + oy + a1.y * sx + a2.y * sz,
        pz = cz + oz + a1.z * sx + a2.z * sz,
        hf = Math.max(0, Math.min(1, (py - (cy - R * sy)) / (2 * R * sy))),
        f = tone * (0.58 + 0.52 * hf);
      L.P.push(px, py, pz);
      L.N.push(sv.x, sv.y, sv.z);
      L.U.push(UV[c * 2], UV[c * 2 + 1]);
      L.C.push(col.r * f, col.g * f * gj, col.b * f * bj);
    }
    L.I.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
}
function flushLeaves() {
  [
    [LV, tLc],
    [LVo, tLo],
    [LVt, tTu]
  ].forEach(([L, tx]) => {
    if (!L.I.length) return;
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(L.P, 3));
    g.setAttribute("normal", new T.Float32BufferAttribute(L.N, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(L.U, 2));
    g.setAttribute("color", new T.Float32BufferAttribute(L.C, 3));
    g.setIndex(L.I);
    world.add(
      new T.Mesh(
        g,
        new T.MeshLambertMaterial({
          map: tx,
          vertexColors: true,
          alphaTest: 0.5,
          side: L === LVt ? T.FrontSide : T.DoubleSide
        })
      )
    );
  });
  LV = nlv();
  LVo = nlv();
  LVt = nlv();
}
function limb(a, b, r, c) {
  const d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
    l = d.length(),
    m = new T.Mesh(new T.CylinderGeometry(r * 0.55, r, l, 5), mat(c));
  m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
  world.add(m);
}
/* Bush (r108, owner: the old one = 4 loose balls of leaf cards, see-through and blotchy). Now: one solid, irregular,
   slightly flattened dome (displaced icosahedron, foliage texture, darker at the base and lighter on top through
   vertex colours) that hides the gaps, with fewer, smaller leaf cards only on its upper surface for a leafy edge.
   The rnd() calls are the same as before (seeded layouts do not move); the dome shape comes from a hash of (x,z). */
function bushGeo(r, x, z) {
  const g = new T.IcosahedronGeometry(r, 2),
    p = g.attributes.position,
    C = [],
    v = new T.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = v.clone().normalize(),
      f = 1 + 0.16 * (vn(n.x * 2.3 + x * 0.37, n.z * 2.3 + n.y * 1.7 + z * 0.29) - 0.5) * 2 + 0.07 * Math.sin(n.x * 7 + n.z * 5 + x);
    v.copy(n).multiplyScalar(r * f);
    v.y = v.y * 0.78;
    if (v.y < -r * 0.25) v.y = -r * 0.25;
    p.setXYZ(i, v.x, v.y, v.z);
    const l = 0.62 + 0.5 * Math.min(1, Math.max(0, (v.y / r + 0.25) / 1.0));
    C.push(l, l, l);
  }
  g.setAttribute("color", new T.Float32BufferAttribute(C, 3));
  g.computeVertexNormals();
  return g;
}
function bush(x, z, s, C) {
  const q = lq(x, z);
  ao(x, z, 0, 0, s * 1.25);
  const base = new T.Color(C[0]),
    core = matT(base.clone().multiplyScalar(0.82), FO);
  core.vertexColors = true;
  add(new T.Mesh(bushGeo(s * 0.72, x, z), core), x, s * 0.42, z);
  for (let i = 0; i < 4; i++) {
    const a = rnd() * 6.28,
      d = i ? s * 0.4 * rnd() : 0,
      r = s * (0.55 + rnd() * 0.3),
      c = C[(rnd() * C.length) | 0];
    rnd();
    lcards(x + d * Math.cos(a), s * 0.5 + r * 0.25, z + d * Math.sin(a), r * 0.8, 7, new T.Color(c), 0.55, q);
  }
}
function broom(x, z, s) {
  bush(x, z, s, [0x56803c, 0x4a7335]);
  for (let i = 0; i < 10; i++) {
    const a = rnd() * 6.28,
      d = s * 0.5 * Math.sqrt(rnd());
    blob(x + d * Math.cos(a), s * (0.7 + 0.25 * rnd()), z + d * Math.sin(a), 0.11 * s, 0xe8c53a, 1);
  }
}
function willow(x, z, s) {
  const q = lq(x, z);
  ao(x, z, 0, 0, 1.3 * s);
  add(new T.Mesh(new T.CylinderGeometry(0.05 * s, 0.12 * s, 1.9 * s, 7), mat(0x6b5a3c)), x, 0.95 * s, z);
  for (let i = 0; i < 5; i++) {
    const a = i * 1.26 + rnd(),
      d = (0.2 + 0.5 * rnd()) * s,
      cy = (1.6 + rnd() * 1.2) * s,
      cx = x + d * Math.cos(a),
      cz = z + d * Math.sin(a);
    rnd();
    limb([x, 1.5 * s, z], [cx, cy - 0.3 * s, cz], 0.07 * s, 0x6b5a3c);
    lcards(cx, cy, cz, 0.78 * s, 15, new T.Color([0x8fa65e, 0x7f9a55, 0x9bb06a][i % 3]), 1.1, q);
  }
}
/* r111 (X3, owner): a tuft is 5 splayed alpha-tested cards with a curved-blade texture (tTu, grey, tinted by the vertex colours: base .6 -> tip 1.12 of the colour C[k]) accumulated in the batch LVt (one mesh per build, flushLeaves). 20 triangles instead of 48. The 12 rnd() calls of the old 6-cone version are still made, in the same order: seeded layouts do not move. */
function tuft(x, z, s, C) {
  const L = LVt,
    A = [],
    Hh = [];
  for (let i = 0; i < 6; i++) {
    A.push(i * 1.05 + rnd() * 0.5);
    Hh.push(s * (0.7 + rnd() * 0.6));
  }
  for (let k = 0; k < 5; k++) {
    const a = A[k] * 0.4 + (k * Math.PI) / 5,
      h = (Hh[k] + Hh[(k + 3) % 6]) * 0.52,
      hw = 0.3 * s,
      c = new T.Color(C[k % C.length]),
      dx = Math.cos(a) * hw,
      dz = Math.sin(a) * hw,
      la = A[(k + 1) % 6] * 3.1,
      lx = Math.cos(la) * 0.24 * h,
      lz = Math.sin(la) * 0.24 * h,
      ox = x + 0.05 * s * Math.cos(A[k]),
      oz = z + 0.05 * s * Math.sin(A[k]),
      b = L.P.length / 3;
    /* two quads per card (front and back winding, same normal): the batch material is FrontSide, because DoubleSide lights the back face with the flipped normal (black tufts). The top edge leans out by .24 h so the cards splay like blades */
    for (let side = 0; side < 2; side++)
      [
        [-1, 0],
        [1, 0],
        [1, 1],
        [-1, 1]
      ].forEach(q => {
        L.P.push(ox + dx * q[0] + lx * q[1], q[1] * h, oz + dz * q[0] + lz * q[1]);
        L.N.push(0, 1, 0);
        L.U.push((q[0] + 1) / 2, q[1]);
        const f = 0.6 + 0.52 * q[1];
        L.C.push(c.r * f, c.g * f, c.b * f);
      });
    L.I.push(b, b + 1, b + 2, b, b + 2, b + 3, b + 4, b + 6, b + 5, b + 4, b + 7, b + 6);
  }
}
let XF = null;
const okz = (x, z, m) => RK.every(k => Math.hypot(x - k[0], z - k[1]) > k[2] + m) && (!XF || XF(x, z));
function veg(AC, CD, AP) {
  const G = [0x3f6a32, 0x4b7536, 0x335a2c, 0x5a7a3a],
    Y = [0x8a9a4a, 0xb0aa62, 0x6f8f45];
  seed = 79;
  for (let i = 0; i < 24; i++) {
    const x = -34 + rnd() * (AC + 70),
      z = 1.5 + rnd() * 22,
      t = rnd(),
      s = 1 + rnd() * 0.9;
    if ((x > -8 && x < AC + 8 && z < CD + 6) || !okz(x, z, 1.5)) continue;
    t < 0.55 ? bush(x, z, s, G) : t < 0.8 ? broom(x, z, s) : tuft(x, z, 1 + rnd() * 0.6, Y);
  }
  seed = 83;
  for (let i = 0; i < 8; i++) {
    const x = -34 + rnd() * (AC + 70),
      z = 0.8 + rnd() * 1.2;
    if (x > -6 && x < AC + 6) continue;
    tuft(x, z, 0.9 + rnd() * 0.6, Y);
  }
  seed = 89;
  for (let i = 0; i < 40; i++) {
    const x = -50 + rnd() * (AC + 110),
      z = -AP - 1.5 - rnd() * 26,
      t = rnd(),
      s = 1 + rnd() * 0.8;
    if ((Math.abs(x) < 9 && z > -AP - 16) || !okz(x, z, 1.5)) continue;
    t < 0.35 && z > -AP - 9
      ? willow(x, z, s * 1.1)
      : t < 0.7
        ? bush(x, z, s * 1.7, G)
        : t < 0.85
          ? broom(x, z, s * 1.3)
          : tuft(x, z, 1.2, Y);
  }
  seed = 97;
  for (let i = 0; i < 8; i++) {
    const x = -50 + rnd() * (AC + 110),
      z = -AP - 0.6 - rnd() * 1.6;
    if (Math.abs(x) < 4) continue;
    tuft(x, z, 0.9 + rnd() * 0.6, Y);
  }
}
function stake(x, z, c, h) {
  add(new T.Mesh(new T.CylinderGeometry(0.05, 0.05, h, 6), mat(0x777777)), x, h / 2, z);
  /* small pennant 40 cm below the tip, so the tip stays a clear sighting point */
  add(new T.Mesh(new T.BoxGeometry(0.35, 0.22, 0.03), mat(c)), x + 0.2, h - 0.51, z);
}
function ring(r, y, cx, cz, n) {
  const o = [];
  for (let i = 0; i < n; i++) {
    const a = (i * 6.2832) / n;
    o.push([cx + r * Math.cos(a), y, cz + r * Math.sin(a)]);
  }
  return o;
}
