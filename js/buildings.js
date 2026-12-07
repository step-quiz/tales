function patch(x0, x1, z0, z1, y, tx, per, col, po) {
  const w = x1 - x0,
    d = z1 - z0,
    g = new T.PlaneGeometry(w, d, Math.max(1, Math.round(w / 6)), Math.max(1, Math.round(d / 6)));
  g.rotateX(-Math.PI / 2);
  g.translate((x0 + x1) / 2, y, (z0 + z1) / 2);
  const p = g.attributes.position,
    c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const q =
      0.82 + 0.18 * (0.6 * vn(p.getX(i) / 9 + 5, p.getZ(i) / 9) + 0.4 * vn(p.getX(i) / 3, p.getZ(i) / 3 + 4));
    c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = q;
  }
  g.setAttribute("color", new T.BufferAttribute(c, 3));
  world.add(
    new T.Mesh(
      g,
      new T.MeshLambertMaterial({ map: texRepeat(tx, w / per, d / per), vertexColors: true, color: col })
    )
  );
}
/* Grass creeping onto the border of a paved patch. tEg 128x48 = 4 m x ~1.6 m, alpha 0/1 (pixel look, Nearest, alphaTest, so it merges/depth-sorts like opaque): outer edge dense, ragged inner edge. edgeStrips(x0,x1,z0,z1,m,col): the 4 sides of a patch with border margin m; ONE mesh, y .009 (between border .006 and slabs .012; slabs start m inside the border edge, strips reach <=.45 m inside). Never near the measuring axes. */
const tEg = tex(
  128,
  48,
  (x, r) => {
    const G = ["#628a40", "#74994d", "#86ad58", "#587f3a", "#6d9446"],
      S = ["#6b5a3e", "#7d6a4a"];
    for (let j = 0; j < 48; j++)
      for (let i = 0; i < 128; i++) {
        const t = j / 47,
          u = (i / 128) * 6.2832,
          n =
            0.5 +
            0.25 * Math.sin(u * 3 + j * 0.12) +
            0.2 * Math.sin(u * 7 + 1.3 + j * 0.2) +
            0.1 * Math.sin(u * 11 + 2.1 - j * 0.15),
          p = 1.15 * Math.pow(1 - t, 1.1) + (n - 0.5) * 0.8 + (r() - 0.5) * 0.25;
        if (p > 0.45) dot(x, i, j, t > 0.45 && r() < 0.14 ? S[(r() * 2) | 0] : G[(r() * 5) | 0], 1, 1);
      }
    for (let k = 0; k < 60; k++) {
      const i = r() * 128,
        j = r() * 30,
        h = 2 + ((r() * 3) | 0);
      dot(x, i, j, "#93b862", 1, h);
    }
  },
  211
);
function edgeStrips(x0, x1, z0, z1, m, col) {
  const o = 0.45,
    ii = Math.min(1.2, m * 0.45),
    P = [],
    U = [],
    I = [];
  [
    [x0, z0, x1, z0, 0, 1],
    [x1, z0, x1, z1, -1, 0],
    [x1, z1, x0, z1, 0, -1],
    [x0, z1, x0, z0, 1, 0]
  ].forEach(s => {
    const b = P.length / 3,
      L = Math.hypot(s[2] - s[0], s[3] - s[1]),
      nx = s[4],
      nz = s[5];
    P.push(
      s[0] - nx * o,
      0.009,
      s[1] - nz * o,
      s[2] - nx * o,
      0.009,
      s[3] - nz * o,
      s[2] + nx * ii,
      0.009,
      s[3] + nz * ii,
      s[0] + nx * ii,
      0.009,
      s[1] + nz * ii
    );
    U.push(0, 0, L / 4, 0, L / 4, 1, 0, 1);
    I.push(b, b + 1, b + 2, b, b + 2, b + 3);
  });
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(P, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(U, 2));
  g.setIndex(I);
  g.computeVertexNormals();
  const q = g.attributes.normal;
  for (let i = 0; i < q.count; i++) q.setXYZ(i, 0, 1, 0);
  world.add(
    new T.Mesh(g, new T.MeshLambertMaterial({ map: tEg, alphaTest: 0.5, color: col, side: T.DoubleSide }))
  );
}
/* Dark rain streaks under the two cornice bands of the campanar and a few grey-green lichen patches, on the side thirds of each shaft face only (the central 2 m keep the rose window and the pointed windows clear). ONE transparent mesh, 3 cm off the face (shaft faces at +-2.2). Texture tStk 32x64 = 1.1 m x 2.2 m, alpha in 4 steps. The tower stands on the world origin. */
const tStk = tex(
  32,
  64,
  (x, r) => {
    for (let k = 0; k < 6; k++) {
      const X = 1 + r() * 29,
        L = 22 + r() * 42,
        w = 1 + ((r() * 2) | 0);
      for (let j = 0; j < L; j++) {
        const a = Math.round(0.34 * (1 - j / L) * 4) / 4;
        if (a > 0) dot(x, X, j, "rgba(38,30,22," + a + ")", w, 1);
      }
    }
    for (let k = 0; k < 4; k++) {
      const X = r() * 28,
        Y = 2 + r() * 30,
        w = 3 + ((r() * 3) | 0),
        h = 2 + ((r() * 3) | 0);
      dot(x, X, Y, "rgba(150,160,128,.4)", w, h);
      dot(x, X + 1, Y + 1, "rgba(120,134,100,.4)", Math.max(1, w - 2), Math.max(1, h - 2));
    }
  },
  213
);
/* Rectangular variant of towerWx. ONE transparent mesh added to the nave group G (local coords; G is at world x -12.7), so it fades/cuts away with the nave. Per long face (z = +-(nd/2+.03)): rain streaks under the eaves (y nh-.02 down 2.1-2.8 m, so always above y 5.1, clear of the windows which end near y 3.9) and a few lichen patches (y 4.6-7). Both reuse tStk (streak alpha <= .34, lichen .4) with a random half-width window of its u range so the 6 streaks never repeat identically. Buttress columns (world x -7.25, -11.75, -16.25, -20.75, 1 m wide, up to y 7.2) are avoided. Private rng makeRng(227): no shared stream is touched. */
function naveWx(G, nw, nd, nh) {
  const r = makeRng(227),
    P = [],
    U = [],
    N = [],
    I = [],
    BT = [-7.25, -11.75, -16.25, -20.75],
    ok = X => BT.every(b => Math.abs(X - b) > 0.9);
  const quad = (sg, xw, yb, yt, wd, u0, u1, v0) => {
    const b = P.length / 3,
      z = sg * (nd / 2 + 0.03),
      xl = xw + 12.7,
      h = wd / 2;
    P.push(xl - h, yb, z, xl + h, yb, z, xl + h, yt, z, xl - h, yt, z);
    for (let k = 0; k < 4; k++) N.push(0, 0, sg);
    U.push(u0, v0, u1, v0, u1, 1, u0, 1);
    I.push(b, b + 1, b + 2, b, b + 2, b + 3);
  };
  [1, -1].forEach(sg => {
    [-4, -5.9, -8.5, -10.4, -13, -14.9, -17.6, -19.5, -22.1].forEach(X => {
      const d = (r() - 0.5) * 0.4,
        wd = 1.1 + r() * 0.5,
        h = 2.1 + r() * 0.7,
        a = r() * 0.5,
        fl = r() < 0.5,
        sk = r() < 0.2;
      if (sk || !ok(X + d)) return;
      quad(sg, X + d, nh - 0.02 - h, nh - 0.02, wd, fl ? a + 0.5 : a, fl ? a : a + 0.5, 0);
    });
    for (let q = 0; q < 6; q++) {
      let X = -3.2 - r() * 19.4,
        t = 0;
      while (!ok(X) && t++ < 20) X = -3.2 - r() * 19.4;
      const yc = 4.6 + r() * 2.2,
        wd = 0.9 + r() * 0.4,
        hh = 0.7 + r() * 0.3,
        a = r() * 0.5;
      quad(sg, X, yc, yc + hh, wd, a, a + 0.5, 0.5);
    }
  });
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(P, 3));
  g.setAttribute("normal", new T.Float32BufferAttribute(N, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(U, 2));
  g.setIndex(I);
  const m = new T.Mesh(
    g,
    new T.MeshLambertMaterial({ map: tStk, transparent: true, depthWrite: false, side: T.DoubleSide })
  );
  m.renderOrder = -1;
  G.add(m);
}
function towerWx(Y0) {
  const hw = 2.2,
    P = [],
    U = [],
    N = [],
    I = [];
  [8.15, Y0 - 0.3].forEach(yt =>
    [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1]
    ].forEach(n =>
      [-1, 1].forEach(sd => {
        const b = P.length / 3,
          tx = -n[1],
          tz = n[0],
          q = (u, y) => [n[0] * (hw + 0.03) + tx * u, y, n[1] * (hw + 0.03) + tz * u],
          yb = yt - 2.2,
          a = q(sd * 1.0, yb),
          c = q(sd * 2.1, yb),
          d = q(sd * 2.1, yt),
          e = q(sd * 1.0, yt);
        P.push(...a, ...c, ...d, ...e);
        for (let k = 0; k < 4; k++) N.push(n[0], 0, n[1]);
        U.push(0, 0, 1, 0, 1, 1, 0, 1);
        I.push(b, b + 1, b + 2, b, b + 2, b + 3);
      })
    )
  );
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(P, 3));
  g.setAttribute("normal", new T.Float32BufferAttribute(N, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(U, 2));
  g.setIndex(I);
  const m = new T.Mesh(
    g,
    new T.MeshLambertMaterial({ map: tStk, transparent: true, depthWrite: false, side: T.DoubleSide })
  );
  m.renderOrder = -1;
  world.add(m);
  damp(0, 0, 4.4, 4.4, 0, 0.8, 1.7);
}
function gable(w, d, rh, ov) {
  const hw = w / 2 + ov,
    hd = d / 2 + ov,
    g = new T.BufferGeometry();
  g.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      [-hw, 0, hd, hw, 0, hd, hw, rh, 0, -hw, rh, 0, hw, 0, -hd, -hw, 0, -hd, -hw, rh, 0, hw, rh, 0],
      3
    )
  );
  g.setAttribute("uv", new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1], 2));
  g.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]);
  g.computeVertexNormals();
  return g;
}
function gends(w, d, rh) {
  const g = new T.BufferGeometry();
  g.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      [-w / 2, 0, -d / 2, -w / 2, 0, d / 2, -w / 2, rh, 0, w / 2, 0, d / 2, w / 2, 0, -d / 2, w / 2, rh, 0],
      3
    )
  );
  g.computeVertexNormals();
  return g;
}
/* village buildings (no cast shadows: same convention as the tower; cut away when between camera and subject) */
let HS = 0;
function house(x, z, w, d, h, rot, wi, rc, nc, dr) {
  const g = new T.Group(),
    rx = Math.max(1, Math.round(w / 3.2)),
    ry = Math.max(2, Math.round(h / 3.2)),
    sx = Math.max(1, Math.round(d / 3.2)),
    tw = WN[wi % 4][Math.min(2, Math.floor(hs(x * 0.173 + 3.1, z * 0.291 + 7.7) * 3))],
    fm = (a, b) => new T.MeshLambertMaterial({ map: texRepeat(tw, a, b) }),
    pl = new T.MeshLambertMaterial({ color: new T.Color(WNC[wi % 4]).multiplyScalar(0.95) }),
    rh = Math.max(2.2, w * 0.22),
    ls = Math.hypot(d / 2 + 0.5, rh);
  const b = new T.Mesh(
    new T.BoxGeometry(
      w,
      h,
      d,
      HS ? Math.ceil(w / 2) : 1,
      HS ? Math.ceil(h / 2) : 1,
      HS ? Math.ceil(d / 2) : 1
    ),
    [fm(sx, ry), fm(sx, ry), pl, pl, fm(rx, ry), fm(rx, ry)]
  );
  b.position.y = h / 2;
  g.add(b);
  const ro = new T.Mesh(
    gable(w, d, rh, 0.5),
    new T.MeshLambertMaterial({
      map: texRepeat(tRf, Math.max(2, Math.round(w / 2.3)), Math.max(2, Math.round(ls / 2.3))),
      side: T.DoubleSide,
      color: rc || 0xffffff
    })
  );
  ro.position.y = h;
  g.add(ro);
  const en = new T.Mesh(
    gends(w, d, rh),
    new T.MeshLambertMaterial({ color: WNC[wi % 4], side: T.DoubleSide })
  );
  en.position.y = h;
  g.add(en);
  {
    const fx = (a, b, c, m, px, py, pz) => {
        const q = new T.Mesh(new T.BoxGeometry(a, b, c), m);
        q.position.set(px, py, pz);
        g.add(q);
      },
      sk = mat(0x6a6256);
    fx(w + 0.08, 0.5, d + 0.08, sk, 0, 0.25, 0);
    if (dr) {
      const dx = ((Math.floor(rx / 2) + 0.5 - rx / 2) * w) / rx,
        sc2 = mat(0xcfc7b2);
      fx(1.1, 2.6, 0.1, mat(0x4a2f1c), dx, 1.3, d / 2 + 0.05);
      fx(1.5, 0.14, 0.2, sc2, dx, 2.67, d / 2 + 0.1);
      fx(1.6, 0.18, 0.6, sc2, dx, 0.09, d / 2 + 0.3);
      fx(0.07, 0.07, 0.07, mat(0xcdb36a), dx + 0.4, 1.25, d / 2 + 0.11);
      if (dr > 1) fx(0.16, 0.24, 0.16, bas(0xffd98a), dx + 0.85, 2.3, d / 2 + 0.1);
    }
  }
  g.position.set(x, 0, z);
  g.rotation.y = rot;
  g.userData.bake = 1;
  world.add(g);
  occluders.push(
    nc
      ? { ms: [g], x, y: h * 0.8, z, rho: 0.5 * Math.hypot(w, d) + 5, n: 1 }
      : { ms: [g], x, z, rho: 0.5 * Math.hypot(w, d), hh: h + 4 }
  );
  ao(x, z, w, d, 1.4, rot);
  damp(x, z, w, d, rot);
  return g;
}
/* r30 contact shadows (idea A3): soft dark patches under buildings, trunks, people and animals, merged into ONE mesh. Rectangular footprints are a 9-slice of the same radial texture. Weak and small on purpose: the cast shadows stay the only strong shadows. ao(x,z,w,d,s,rot): footprint w x d (0 = round), soft margin s. */
const radT = (stops, n) => {
  const c = document.createElement("canvas");
  c.width = c.height = n || 64;
  const x = c.getContext("2d"),
    h = c.width / 2,
    g = x.createRadialGradient(h, h, 0, h, h, h);
  stops.forEach(q => g.addColorStop(q[0], q[1]));
  x.fillStyle = g;
  x.fillRect(0, 0, c.width, c.height);
  return new T.CanvasTexture(c);
};
const aoT = radT([
  [0, "rgba(255,255,255,1)"],
  [0.45, "rgba(255,255,255,.62)"],
  [1, "rgba(255,255,255,0)"]
]);
let aoList = [];
function ao(x, z, w, d, s, rot) {
  aoList.push([x, z, w, d, s, rot || 0]);
}
/* Rising damp at the foot of every house wall (above the .5 m plinth, 3 cm off the wall): ONE transparent mesh for all houses (dampList batch, flushDamp). tDm: per-column irregular height, alpha fades upwards. */
const tDm = tex(
  64,
  32,
  (x, r) => {
    for (let i = 0; i < 64; i++) {
      const hh =
        0.45 +
        0.5 *
          (0.5 +
            0.5 * Math.sin((i / 64) * 6.2832 * 3 + 1) * 0.6 +
            0.4 * Math.sin((i / 64) * 6.2832 * 5 + 2)) *
          r() *
          1.2;
      for (let j = 0; j < 32; j++) {
        const t = 1 - j / 31,
          a = Math.max(0, 1 - t / Math.max(0.2, hh)) * 0.9;
        if (a > 0.02) dot(x, i, j, "rgba(255,255,255," + Math.round(a * 8) / 8 + ")", 1, 1);
      }
    }
  },
  197
);
let dampList = [];
function damp(x, z, w, d, rot, ya, yb) {
  dampList.push([x, z, w, d, rot || 0, ya, yb]);
}
function flushDamp() {
  if (!dampList.length) return;
  const P = [],
    N = [],
    U = [],
    I = [],
    e = 0.03;
  dampList.forEach(([x, z, w, d, r, ya, yb]) => {
    const y0 = ya || 0.5,
      y1 = yb || 1.4,
      co = Math.cos(r),
      si = Math.sin(r),
      F = [
        [-w / 2, d / 2 + e, w / 2, d / 2 + e, 0, 1, w],
        [w / 2, -d / 2 - e, -w / 2, -d / 2 - e, 0, -1, w],
        [w / 2 + e, d / 2, w / 2 + e, -d / 2, 1, 0, d],
        [-w / 2 - e, -d / 2, -w / 2 - e, d / 2, -1, 0, d]
      ];
    F.forEach(f => {
      const b = P.length / 3,
        nx = f[4] * co + f[5] * si,
        nz = -f[4] * si + f[5] * co,
        wp = (u, v) => [x + u * co + v * si, z - u * si + v * co],
        A = wp(f[0], f[1]),
        B = wp(f[2], f[3]),
        k = f[6] / 3.2;
      P.push(A[0], y0, A[1], B[0], y0, B[1], B[0], y1, B[1], A[0], y1, A[1]);
      for (let q = 0; q < 4; q++) N.push(nx, 0, nz);
      U.push(0, 0, k, 0, k, 1, 0, 1);
      I.push(b, b + 1, b + 2, b, b + 2, b + 3);
    });
  });
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(P, 3));
  g.setAttribute("normal", new T.Float32BufferAttribute(N, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(U, 2));
  g.setIndex(I);
  const m = new T.Mesh(
    g,
    new T.MeshLambertMaterial({
      color: 0x2a2218,
      map: tDm,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      side: T.DoubleSide
    })
  );
  m.renderOrder = -1;
  world.add(m);
  dampList = [];
}
function flushAO() {
  if (!aoList.length) return;
  const P = [],
    U = [],
    I = [],
    u = [0, 0.5, 0.5, 1];
  aoList.forEach(a => {
    const [x, z, w, d, s, r] = a,
      co = Math.cos(r),
      si = Math.sin(r),
      X = [-w / 2 - s, -w / 2, w / 2, w / 2 + s],
      Z = [-d / 2 - s, -d / 2, d / 2, d / 2 + s],
      b = P.length / 3;
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 4; i++) {
        P.push(x + X[i] * co + Z[j] * si, 0.016, z - X[i] * si + Z[j] * co);
        U.push(u[i], u[j]);
      }
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 3; i++) {
        if ((i === 1 && !w) || (j === 1 && !d)) continue;
        const p = b + j * 4 + i;
        I.push(p, p + 4, p + 1, p + 1, p + 4, p + 5);
      }
  });
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(P, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(U, 2));
  g.setIndex(I);
  const m = new T.Mesh(
    g,
    new T.MeshBasicMaterial({
      color: 0x0a1206,
      map: aoT,
      transparent: true,
      opacity: 0.36,
      depthWrite: false
    })
  );
  m.renderOrder = -2;
  world.add(m);
  aoList = [];
}
