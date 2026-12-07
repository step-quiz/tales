/* The ground is flat (only vertex colours vary), so it no longer needs 8 m cells over 900 m: gax() gives 8 m cells inside the fine range [a,b] (world coordinates) and cells that grow x1.7 outside it (25.5 K -> ~3 K triangles). gridG() builds the indexed grid with the same uv/normal/winding as the old PlaneGeometry+rotateX(-PI/2). */
function gax(lo, hi, a, b, h) {
  a = Math.min(Math.max(a, lo), hi);
  b = Math.min(Math.max(b, lo), hi);
  const n = b - a < 1e-6 ? 0 : Math.max(1, Math.round((b - a) / h)),
    P = [];
  for (let i = 0; i <= n; i++) P.push(a + ((b - a) * i) / n);
  let q = h,
    p = a;
  while (p > lo + 1e-6) {
    q *= 1.7;
    p = Math.max(lo, p - q);
    P.unshift(p);
  }
  q = h;
  p = b;
  while (p < hi - 1e-6) {
    q *= 1.7;
    p = Math.min(hi, p + q);
    P.push(p);
  }
  return P;
}
function gridG(xs, zs) {
  const nx = xs.length,
    nz = zs.length,
    w = xs[nx - 1] - xs[0],
    d = zs[nz - 1] - zs[0],
    P = new Float32Array(nx * nz * 3),
    N = new Float32Array(nx * nz * 3),
    U = new Float32Array(nx * nz * 2),
    I = [];
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      const v = j * nx + i;
      P[v * 3] = xs[i];
      P[v * 3 + 2] = zs[j];
      N[v * 3 + 1] = 1;
      U[v * 2] = (xs[i] - xs[0]) / w;
      U[v * 2 + 1] = 1 - (zs[j] - zs[0]) / d;
    }
  for (let j = 0; j < nz - 1; j++)
    for (let i = 0; i < nx - 1; i++) {
      const a = j * nx + i,
        b = a + 1,
        c = a + nx,
        e = c + 1;
      I.push(a, c, b, b, c, e);
    }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.BufferAttribute(P, 3));
  g.setAttribute("normal", new T.BufferAttribute(N, 3));
  g.setAttribute("uv", new T.BufferAttribute(U, 2));
  g.setIndex(I);
  return g;
}
const eaT = radT(
  [
    [0, "rgba(118,88,54,.9)"],
    [0.55, "rgba(118,88,54,.65)"],
    [1, "rgba(118,88,54,0)"]
  ],
  64
);
function earth(x, z, r) {
  const m = new T.Mesh(
    new T.PlaneGeometry(2 * r, 2 * r),
    new T.MeshBasicMaterial({ map: eaT, transparent: true, depthWrite: false })
  );
  m.rotation.x = -Math.PI / 2;
  /* r113: transparent decals of equal renderOrder are sorted by distance to the camera, so the brown earth patch and the cast shadow above it swapped places as the camera orbited (patch brown or black, owner, tab 1). Fixed order: earth (-3.5) < contact AO (-2) < cast shadows (0). */
  m.renderOrder = -3.5;
  add(m, x, 0.014, z);
}
const WGR = new T.Color(0.72, 0.78, 0.74);
function grass(w, d, x, z, tx, k, fz, v) {
  const t = texRepeat(tx || gt, w / 4, d / 4);
  fz = fz || [-110, 110];
  const g = gridG(gax(x - w / 2, x + w / 2, -110, 110, 8), gax(z - d / 2, z + d / 2, fz[0], fz[1], 8));
  const p = g.attributes.position,
    c = new Float32Array(p.count * 3),
    o = new T.Color(),
    MS = new T.Color(0.6, 0.82, 0.42);
  for (let i = 0; i < p.count; i++) {
    const X = p.getX(i),
      Z = p.getZ(i),
      n = 0.5 * vn(X / 70 + 3, Z / 70) + 0.3 * vn(X / 23, Z / 23 + 7) + 0.2 * vn(X / 9, Z / 9 + 2);
    if (k) {
      const s = 0.72 + 0.28 * n;
      o.setRGB(s, s, s * 0.97).lerp(MS, sm(70, 230, Math.hypot(X, Z)) * (0.35 + 0.65 * vn(X / 40, Z / 40)));
    } else {
      const s = 0.8 + 0.2 * n;
      o.setRGB(Math.min(1, s * (1 + 0.13 * (1 - n))), s, s * (0.78 + 0.22 * n));
      if (v) {
        const ly = sm(0.5, 0.8, vn(X / 37 + 9, Z / 37)),
          db = sm(0.5, 0.85, vn(X / 52, Z / 52 + 5)),
          m = 1 - 0.6 * sm(120, 300, Math.hypot(X, Z));
        o.r *= 1 + m * (0.07 * ly - 0.12 * db);
        o.g *= 1 + m * (0.03 * ly - 0.05 * db);
        o.b *= 1 + m * (-0.1 * ly + 0.06 * db);
      }
    }
    if (sceneIdx == 2) o.multiply(WGR);
    c[i * 3] = o.r;
    c[i * 3 + 1] = o.g;
    c[i * 3 + 2] = o.b;
  }
  g.setAttribute("color", new T.BufferAttribute(c, 3));
  const gm = new T.MeshLambertMaterial({ map: t, vertexColors: true });
  add(new T.Mesh(g, !tx || tx === gt ? macroHook(gm) : gm), 0, 0, 0);
}
const HB = new T.Color(0.52, 0.64, 0.76);
function hills(cx, cz, seed) {
  const r = makeRng(seed),
    N = 110,
    M = 9,
    R0 = 200,
    R1 = 440,
    ph = [r() * 6.28, r() * 6.28, r() * 6.28],
    P = [],
    C = [],
    o = new T.Color(),
    vt = (i, j) => {
      i %= N;
      const a = (i / N) * 6.2832,
        q = j / M,
        rad = R0 + (R1 - R0) * q,
        amp =
          8 +
          15 * (0.5 + 0.5 * Math.sin(2 * a + ph[0])) +
          9 * (0.5 + 0.5 * Math.sin(5 * a + ph[1])) +
          4 * Math.sin(11 * a + ph[2]),
        h = j ? amp * Math.sin(Math.min(1, q * 1.7) * 1.5708) * (0.65 + 0.7 * hs(i, j)) : 0.06,
        u = Math.min(1, h / 45);
      o.setRGB(0.26 + 0.2 * u + 0.05 * hs(i + 9, j), 0.4 + 0.04 * u - 0.08 * hs(i, j + 5), 0.2 + 0.17 * u)
        .lerp(new T.Color(0.13, 0.26, 0.16), 0.7 * (1 - sm(0.6, 0.95, u)) * hs(i + 3, j + 1))
        .lerp(HB, 0.55 * q * q);
      return [
        [cx + rad * Math.cos(a), h, cz + rad * Math.sin(a)],
        [o.r, o.g, o.b]
      ];
    };
  for (let j = 0; j < M; j++)
    for (let i = 0; i < N; i++) {
      const a = vt(i, j),
        b = vt(i + 1, j),
        c = vt(i, j + 1),
        d = vt(i + 1, j + 1);
      [a, b, c, b, d, c].forEach(v => {
        P.push(...v[0]);
        C.push(...v[1]);
      });
    }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(P, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(C, 3));
  g.computeVertexNormals();
  add(new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true })), 0, 0, 0);
}
function forest(cx, cz, n, r0, r1, seed, dm) {
  const r = makeRng(seed),
    cs = [0xffffff, 0xc2d2c2].map(c => new T.Color(c).multiplyScalar(dm || 1)),
    P = [],
    U = [],
    C = [],
    I = [],
    A = [],
    bp = billboardGeo.attributes.position.array,
    bu = billboardGeo.attributes.uv.array,
    bi = billboardGeo.index.array;
  let nv = 0;
  /* All firs in ONE mesh (vertex colours carry the two tints); same random sequence, same cross-quads, same alphaTest/double-sided material as before */
  for (let i = 0; i < n; i++) {
    const a = r() * 6.2832,
      q = r0 + (r1 - r0) * Math.sqrt(r()),
      x = cx + q * Math.cos(a),
      z = cz + q * Math.sin(a),
      h = 11 + r() * 9,
      t = r();
    if (vn(a * 1.7 + seed, 3.3) < 0.22 || !okz(x, z, 3)) continue;
    const ry = r() * 3,
      co = Math.cos(ry),
      si = Math.sin(ry),
      c = cs[t < 0.4 ? 1 : 0],
      vv = Math.floor(hs(i * 1.7 + 0.5, seed + 0.3) * 3),
      sx = h * 0.62;
    for (let k = 0; k < 8; k++) {
      const px = bp[k * 3] * sx,
        py = bp[k * 3 + 1] * h,
        pz = bp[k * 3 + 2] * sx;
      P.push(x + px * co + pz * si, py, z - px * si + pz * co);
      U.push((bu[k * 2] + vv) / 4, bu[k * 2 + 1]);
      C.push(c.r, c.g, c.b);
      A.push(hs(i, seed) * 6.2832, 0.7 + 0.8 * hs(seed, i));
    }
    for (let k = 0; k < bi.length; k++) I.push(nv + bi[k]);
    nv += 8;
  }
  if (!nv) return;
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(P, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(U, 2));
  g.setAttribute("color", new T.Float32BufferAttribute(C, 3));
  g.setAttribute("aW", new T.Float32BufferAttribute(A, 2));
  g.setIndex(I);
  const fm_ = new T.MeshBasicMaterial({ map: tPb, alphaTest: 0.5, side: T.DoubleSide, vertexColors: true });
  windF(fm_);
  const fo = new T.Mesh(g, fm_);
  fo.frustumCulled = false;
  world.add(fo);
}
