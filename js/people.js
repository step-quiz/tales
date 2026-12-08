/* Every cast shadow draws each pixel ONCE (stencil NotEqual 1 + Replace on pass): the hulls of one person (legs, torso, head, hat, arm, pole) overlap, and with plain alpha the overlaps were darker. Mirror RT has a stencil buffer for the same reason. */
let shadowOpacity = 0.38,
  wetMats = [];
function shadow(p, x, z) {
  if (sceneIdx == 2) return;
  /* Overcast, no sun: no cast shadows in scene 3 */ const m = new T.Mesh(
    new T.ShapeGeometry(new T.Shape(p.map(q => new T.Vector2(q[0], q[1])))),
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
  m.rotation.x = -Math.PI / 2;
  add(m, x, 0.02, z);
}
function pine(x, z, s, y0, v) {
  y0 = y0 || 0;
  v = v || 1;
  const o = [];
  o.push(
    add(new T.Mesh(new T.CylinderGeometry(0.25 * s, 0.38 * s, 2 * s, 7), matT(0x8a6a4c, BK)), x, s + y0, z)
  );
  FIR_TIERS.forEach((c, k) => {
    const m = matT(new T.Color(c[3]).multiplyScalar(v), FO);
    m.side = T.DoubleSide;
    o.push(add(new T.Mesh(firTier(c[0] * s, c[1] * s, k, s), m), x, (c[2] + c[1] / 2) * s + y0, z));
  });
  return o;
}
/* r112 (K3): the grove firs are cut-away occluders (each fades alone), so mergeStatic cannot batch them. pineM = pine() baked into ONE group at (x,0,z) with 2 meshes: trunk (bark texture) and the 6 tiers (needle texture; each tier's colour x v goes to vertex colours). Same geometry, normals, uv, texture and world-space phase for windP (modelMatrix translation = (x,0,z)) as pine(), so pixels are identical. Returns the group; its children are the 2 meshes (call windP on their materials). */
function pineM(x, z, s, y0, v) {
  y0 = y0 || 0;
  v = v || 1;
  const G = new T.Group(),
    tr = new T.CylinderGeometry(0.25 * s, 0.38 * s, 2 * s, 7).translate(0, s + y0, 0),
    P = [],
    N = [],
    U = [],
    C = [];
  FIR_TIERS.forEach((c, k) => {
    const g = firTier(c[0] * s, c[1] * s, k, s).toNonIndexed().translate(0, (c[2] + c[1] / 2) * s + y0, 0),
      col = new T.Color(c[3]).multiplyScalar(v),
      n = g.attributes.position.count;
    P.push(...g.attributes.position.array);
    N.push(...g.attributes.normal.array);
    U.push(...g.attributes.uv.array);
    for (let i = 0; i < n; i++) C.push(col.r, col.g, col.b);
    g.dispose();
  });
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(P, 3));
  g.setAttribute("normal", new T.Float32BufferAttribute(N, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(U, 2));
  g.setAttribute("color", new T.Float32BufferAttribute(C, 3));
  G.add(
    new T.Mesh(tr, matT(0x8a6a4c, BK)),
    new T.Mesh(g, new T.MeshLambertMaterial({ map: FO, vertexColors: true, side: T.DoubleSide }))
  );
  return add(G, x, 0, z);
}
/* Fir (r101, owner R7): six overlapping open tiers instead of three closed cones. Each tier's lower rim is
   ragged: radius +-8 % and every other branch tip drooping 22 cm (x s), the middle ring pulled in a little, so the
   silhouette reads as layered branches and there is no flat underside. The top apex stays EXACTLY at 9 s
   (= H for the measured fir: pink mark, shadow and maths unchanged). [radius, height, base y, colour] in units of s. */
const FIR_TIERS = [
  [2.45, 2.9, 1.15, 0x1d462a],
  [2.2, 2.8, 2.15, 0x224d2e],
  [1.9, 2.7, 3.15, 0x275634],
  [1.58, 2.6, 4.15, 0x2b5e38],
  [1.22, 2.5, 5.15, 0x2f653c],
  [0.85, 2.75, 6.25, 0x346d41]
];
function firTier(r, h, k, s) {
  const N = 14,
    g = new T.ConeGeometry(r, h, N, 2, true),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    if (y > h / 2 - 1e-4) continue;
    const a = Math.atan2(p.getZ(i), p.getX(i)),
      j = (((Math.round((a / (2 * Math.PI)) * N) % N) + N) % N),
      bot = y < -h / 2 + 1e-4,
      f = bot ? 1 + 0.08 * Math.sin(j * 2.7 + k * 1.9) : 0.95;
    p.setX(i, p.getX(i) * f);
    p.setZ(i, p.getZ(i) * f);
    if (bot && j & 1) p.setY(i, y - 0.22 * s);
  }
  g.computeVertexNormals();
  return g;
}
/* Shadow hull of a fir of scale s at the origin (convex hull of trunk, tier rims and apex) */
const firHull = (s, n) => {
  const h = [...ring(0.38 * s, 0, 0, 0, 8), ...ring(0.25 * s, 2 * s, 0, 0, 8), [0, 9 * s, 0]];
  FIR_TIERS.forEach(c => h.push(...ring(c[0] * 1.08 * s, (c[2] - 0.22) * s, 0, 0, n)));
  return h;
};
const PROT = {
  skin: 0xa8714f,
  hair: 0x1c1410,
  shirt: 0x2f7f86,
  shorts: 0x8c7b54,
  boots: 0x5b4631,
  sock: 0xe6e1d3,
  hat: 0xd9c88c,
  pack: 0x4f5d3a,
  style: "pony"
};
const NIT = Object.assign({}, PROT, { hat: 0, dome: 1 });
const COMP = {
  skin: 0x5e3d2b,
  hair: 0x15110f,
  shirt: 0x6a4c93,
  shorts: 0x3e5568,
  boots: 0x4a3a2b,
  sock: 0xe6e1d3,
  hat: 0,
  style: "puff"
};
/* More human figure. Face + hairline painted in a 128x64 head texture (per skin/hair, cached); cloth texture for folds; tapered ellipse torso, nose/ears, belt, boots with soles, relaxed stance, optional backpack (o.pack) */
const FTc = new Map(),
  clT = tex(
    32,
    32,
    (x, r) => {
      x.fillStyle = "#e8e8e8";
      x.fillRect(0, 0, 32, 32);
      for (let i = 0; i < 70; i++) {
        const v = (170 + r() * 85) | 0;
        x.fillStyle = "rgb(" + v + "," + v + "," + v + ")";
        x.fillRect((r() * 32) | 0, (r() * 32) | 0, 1, 2 + ((r() * 6) | 0));
      }
    },
    61
  );
function faceTex(sk, hr) {
  const k = sk + "|" + hr;
  if (FTc.has(k)) return FTc.get(k);
  const S = new T.Color(sk),
    H = new T.Color(hr),
    c = (o, f) => "rgb(" + [o.r, o.g, o.b].map(v => Math.min(255, (v * f * 255) | 0)).join(",") + ")",
    t = tex(
      128,
      64,
      x => {
        const R = (col, a, b, w, h) => {
          x.fillStyle = col;
          x.fillRect(a, b, w, h);
        };
        R(c(S, 1), 0, 0, 128, 64);
        R(c(S, 0.84), 0, 50, 128, 14);
        [
          [0, 0, 128, 12],
          [0, 0, 14, 28],
          [50, 0, 28, 28],
          [114, 0, 14, 28],
          [76, 0, 38, 42],
          [22, 12, 20, 2]
        ].forEach(a => R(c(H, 1), ...a));
        R("#efe9e0", 26, 30, 4, 2);
        R("#efe9e0", 35, 30, 4, 2);
        R("#2a2018", 27, 30, 2, 2);
        R("#2a2018", 36, 30, 2, 2);
        R(c(H, 0.8), 25, 27, 5, 1);
        R(c(H, 0.8), 35, 27, 5, 1);
        R(c(S, 0.88), 31, 32, 2, 5);
        R(c(S, 0.68), 31, 37, 1, 1);
        R(c(S, 0.68), 33, 37, 1, 1);
        R("#8b4a40", 29, 41, 7, 1);
        R(c(S, 0.92), 30, 42, 5, 1);
        R(c(S, 0.9), 62, 30, 4, 6);
        R(c(S, 0.9), 0, 30, 2, 6);
        R(c(S, 0.9), 126, 30, 2, 6);
      },
      71
    );
  FTc.set(k, t);
  return t;
}
/* r75 F1/A3: torso loft. Stations [y, rx, rz, zc]; Catmull-Rom between them; 28 rings x 16 (+seam). Vertex colour = shirt x occlusion/crease multiplier (armpits, belt line, neck base, waist creases, back). Built per call (about 480 vertices). */
const LST = [
    [0.88, 0.168, 0.105, -0.004],
    [0.96, 0.156, 0.099, -0.004],
    [1.06, 0.147, 0.095, -0.002],
    [1.16, 0.157, 0.102, 0],
    [1.26, 0.171, 0.111, 0.004],
    [1.35, 0.18, 0.118, 0.012],
    [1.42, 0.18, 0.113, 0.008],
    [1.47, 0.158, 0.098, 0],
    [1.5, 0.105, 0.076, 0.004],
    [1.52, 0.058, 0.056, 0.006],
    [1.54, 0.05, 0.05, 0.008]
  ],
  LNR = 28,
  LNS = 16;
const lss = (a, b, x) => {
  x = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
function lstAt(y) {
  let i = 0;
  while (i < LST.length - 2 && y >= LST[i + 1][0]) i++;
  const a = LST[Math.max(0, i - 1)],
    b = LST[i],
    c = LST[i + 1],
    d = LST[Math.min(LST.length - 1, i + 2)],
    t = (y - b[0]) / (c[0] - b[0]),
    o = [y];
  for (let k = 1; k < 4; k++) {
    const p0 = a[k],
      p1 = b[k],
      p2 = c[k],
      p3 = d[k];
    o[k] =
      0.5 *
      (2 * p1 +
        (-p0 + p2) * t +
        (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t +
        (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
  }
  return o;
}
function loftAO(x, y, z, rx) {
  const sd = Math.min(1, Math.abs(x) / rx);
  let m = 1;
  m -= 0.4 * Math.exp(-Math.pow((y - 1.37) / 0.06, 2)) * Math.pow(sd, 3);
  m -= 0.22 * lss(0.96, 0.89, y);
  m -= 0.3 * lss(1.48, 1.53, y);
  m -=
    0.05 * Math.sin(x * 34 + y * 19) * lss(1.24, 1.0, y) * lss(0.9, 0.99, y) +
    0.03 * Math.sin(x * 27 - y * 23) * lss(1.3, 1.05, y);
  m -= 0.05 * sd * sd * (z < 0 ? 1 : 0);
  return Math.min(1, Math.max(0.45, m));
}
function loftGeo(shirt) {
  const pos = [],
    uv = [],
    idx = [],
    col = [],
    sh = new T.Color(shirt);
  for (let r = 0; r < LNR; r++) {
    const y = 0.88 + (0.66 * r) / (LNR - 1),
      [, rx, rz, zc] = lstAt(y);
    for (let k = 0; k <= LNS; k++) {
      const a = (k / LNS) * 6.2832,
        x = Math.sin(a) * rx,
        z = Math.cos(a) * rz + zc,
        m = loftAO(x, y, z - zc, rx);
      pos.push(x, y, z);
      uv.push((k / LNS) * 2, y * 2.2);
      col.push(sh.r * m, sh.g * m, sh.b * m);
    }
  }
  for (let r = 0; r < LNR - 1; r++)
    for (let k = 0; k < LNS; k++) {
      const a = r * (LNS + 1) + k,
        b = a + LNS + 1;
      idx.push(a, a + 1, b, a + 1, b + 1, b);
    }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setAttribute("color", new T.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const n = g.attributes.normal;
  for (let r = 0; r < LNR; r++) {
    const a = r * (LNS + 1),
      b = a + LNS,
      x = n.getX(a) + n.getX(b),
      y = n.getY(a) + n.getY(b),
      z = n.getZ(a) + n.getZ(b),
      l = Math.hypot(x, y, z) || 1;
    n.setXYZ(a, x / l, y / l, z / l);
    n.setXYZ(b, x / l, y / l, z / l);
  }
  return g;
}
/* Legs, arms and head are pivot groups (hip y .86, shoulder y 1.47, head centre y 1.68 = eye height) so walker() can swing them and o.look can tilt the head (rad, + = up); every rotation is 0 at rest, so the standing figure is the r41 one. o.tape = plain tape-measure roll in the right hand (no figures, no marks). o.walk = the figure moves (own contact shadow child instead of the baked ao patch). */
/* Continuous skinned body. bodyMerge() bakes the rest-pose geometry of the walker's body parts (shorts, belt, legs with socks/boots/feet, arms with sleeves/hands, neck, torso loft) into ONE SkinnedMesh with 14 bones [PV,TP,TM,TC, hip/knee/ankle x2, shoulder/elbow x2]. Weights follow the rest height y (limbs are vertical at rest): knee blend y .44-.56, ankle .09-.15, elbow 1.175-1.295, torso as r77; rigid elsewhere. Colour = part colour x (cloth map mean .86) in vertex colours, attribute aSk=1 on skin parts (warm skin tint in wrapHookB). Head, hair, hat, ponytail, pack, straps and the tape roll stay separate. The cloth texture clT is dropped on the body (flat colour + the loft's baked aoList). */
function wrapHookB(mt) {
  if (!WRAP_OK) return mt;
  mt.onBeforeCompile = sh => {
    sh.uniforms.uRQ = retroOn;
    sh.uniforms.uRQL = retroLevels;
    sh.uniforms.uWr = WR;
    sh.uniforms.uWarmC = WARM_CLOTH;
    sh.uniforms.uWarmS = WARM_SKIN;
    sh.vertexShader =
      "uniform float uWr;uniform vec3 uWarmC;uniform vec3 uWarmS;attribute float aSk;\n" +
      sh.vertexShader.replace(
        "#include <lights_lambert_vertex>",
        WRC.replace(/uWarm/g, "mix(uWarmC,uWarmS,aSk)")
      );
  };
  return mt;
}
function bodyMerge(g, o, B) {
  const gi = new T.Matrix4().copy(g.matrixWorld).invert(),
    P = [],
    N = [],
    C = [],
    K = [],
    I = [],
    SI = [],
    SW = [],
    dead = [],
    sk = new T.Color(o.skin).getHex(),
    bones = [B.PV, B.TP, B.TM, B.TC];
  [-1, 1].forEach(q => bones.push(B.LGp[q], B.KNp[q], B.AKp[q]));
  [-1, 1].forEach(q => bones.push(B.AGp[q], B.EBp[q]));
  const wt = (kd, q, y) => {
    if (kd === 0) return [[0], [1]];
    if (kd === 1) {
      const a = lss(0.86, 1.04, y),
        b = lss(1.04, 1.22, y);
      return [
        [1, 2, 3],
        [1 - a, a * (1 - b), a * b]
      ];
    }
    if (kd === 2) return [[3], [1]];
    if (kd === 3) {
      const h = q < 0 ? 4 : 7,
        wk = lss(0.56, 0.44, y),
        wa = lss(0.15, 0.09, y);
      return [
        [h, h + 1, h + 2],
        [1 - wk, wk * (1 - wa), wk * wa]
      ];
    }
    const h = q < 0 ? 10 : 12,
      we = lss(1.295, 1.175, y);
    return [
      [h, h + 1],
      [1 - we, we]
    ];
  };
  const add = (me, kd, q, I0) => {
    const ge = me.geometry.clone();
    if (!I0) ge.applyMatrix4(new T.Matrix4().multiplyMatrices(gi, me.matrixWorld));
    const pa = ge.attributes.position,
      na = ge.attributes.normal,
      ca = ge.attributes.color,
      mt = me.material,
      col = mt.color.clone();
    if (mt.map) col.multiplyScalar(0.86);
    const isk = !mt.vertexColors && mt.color.getHex() === sk ? 1 : 0,
      b0 = P.length / 3;
    for (let i = 0; i < pa.count; i++) {
      const y = pa.getY(i);
      P.push(pa.getX(i), y, pa.getZ(i));
      N.push(na.getX(i), na.getY(i), na.getZ(i));
      C.push(col.r * (ca ? ca.getX(i) : 1), col.g * (ca ? ca.getY(i) : 1), col.b * (ca ? ca.getZ(i) : 1));
      K.push(isk);
      const [ix, w] = wt(kd, q, y);
      for (let j = 0; j < 4; j++) {
        SI.push(j < ix.length ? ix[j] : 0);
        SW.push(j < w.length ? w[j] : 0);
      }
    }
    for (let j = 0; j < ge.index.count; j++) I.push(b0 + ge.index.getX(j));
    ge.dispose();
    dead.push(me);
  };
  B.PV.children.forEach(c => {
    if (c.isMesh) add(c, 0, 0);
  });
  [-1, 1].forEach(q => {
    B.LGp[q].traverse(c => {
      if (c.isMesh) add(c, 3, q);
    });
    B.AGp[q].traverse(c => {
      if (c.isMesh && !c.userData.keep) add(c, 4, q);
    });
  });
  add(B.NK, 2, 0);
  add(B.LF, 1, 0, 1);
  dead.forEach(m => {
    if (m.parent) m.parent.remove(m);
    m.geometry.dispose();
    m.material.dispose();
  });
  const ge = new T.BufferGeometry();
  ge.setAttribute("position", new T.Float32BufferAttribute(P, 3));
  ge.setAttribute("normal", new T.Float32BufferAttribute(N, 3));
  ge.setAttribute("color", new T.Float32BufferAttribute(C, 3));
  ge.setAttribute("aSk", new T.Float32BufferAttribute(K, 1));
  ge.setAttribute("skinIndex", new T.Uint16BufferAttribute(SI, 4));
  ge.setAttribute("skinWeight", new T.Float32BufferAttribute(SW, 4));
  ge.setIndex(I);
  const mt = wrapHookB(new T.MeshLambertMaterial({ vertexColors: true }));
  mt.skinning = true;
  const SM = new T.SkinnedMesh(ge, mt);
  SM.frustumCulled = false;
  return { SM, bones };
}
function person(x, z, o) {
  /* Person-local material factories (skin parts and the textured head get WARM_SKIN, everything else WARM_CLOTH); FT = face texture, set before the head is built */
  let FT = null;
  const wm = (mt, c, mp) => wrapHook(mt, c === o.skin || (mp && mp === FT) ? WARM_SKIN : WARM_CLOTH),
    mat = c => wm(new T.MeshLambertMaterial({ color: c }), c),
    matT = (c, mp) => wm(new T.MeshLambertMaterial({ color: c, map: mp }), c, mp);
  const g = new T.Group(),
    lim = (p, q, r1, r2, c) => {
      const d = q.clone().sub(p),
        k = new T.Mesh(new T.CylinderGeometry(r2, r1, d.length(), 6), mat(c));
      k.position.copy(p).add(q).multiplyScalar(0.5);
      k.quaternion.setFromUnitVectors(vec3(0, 1, 0), d.normalize());
      g.add(k);
    },
    sk = o.skin,
    m = (geo, col, px, py, pz, mp) => {
      const q = new T.Mesh(geo, mp ? matT(col, mp) : mat(col));
      q.position.set(px, py, pz);
      g.add(q);
      return q;
    },
    cl = c => new T.Color(c).multiplyScalar(1.2).getHex(),
    grp = P => {
      const G = new T.Group();
      G.position.copy(P);
      g.add(G);
      return [
        G,
        (...a) => {
          const t = m(...a);
          t.position.sub(P);
          G.add(t);
          return t;
        }
      ];
    },
    LGp = {},
    AGp = {},
    KNp = {},
    AKp = {},
    EBp = {};
  let PYv = null,
    PBv = null;
  [-1, 1].forEach(q => {
    const f = q * 0.025,
      lx = q * 0.095,
      [G, l] = grp(vec3(lx, 0.86, 0));
    LGp[q] = G;
    l(new T.CylinderGeometry(0.088, 0.07, 0.36, 8), o.shorts, lx, 0.68, f * 0.6, clT).rotation.x = q * 0.06;
    /* Knee (y .50) and ankle (y .12) pivots so the figure can crouch with flat feet; all rotations 0 = the old standing leg. KG child of the hip group, AG child of KG; g.children stays 0-4 for the slice(5) below */
    const KG = new T.Group(),
      AG = new T.Group();
    KG.position.set(0, -0.36, 0);
    AG.position.set(0, -0.38, 0);
    KG.add(AG);
    G.add(KG);
    KNp[q] = KG;
    AKp[q] = AG;
    /* r130 o.jeans = long trousers: the shin (and knee joint) in the trouser colour, straight leg, down to the shoe */
    const sh = l(
      o.jeans ? new T.CylinderGeometry(0.064, 0.06, 0.3, 8) : new T.CylinderGeometry(0.056, 0.046, 0.3, 8),
      o.jeans || sk,
      lx,
      0.36,
      f * 1.2
    );
    sh.rotation.x = q * 0.04;
    sh.position.y += 0.36;
    KG.add(sh);
    [
      l(new T.CylinderGeometry(0.062, 0.066, 0.12, 8), o.jeans || o.sock, lx, 0.2, f * 1.4),
      o.snk
        ? l(new T.CylinderGeometry(0.056, 0.06, 0.07, 8), o.boots, lx, 0.115, f * 1.5)
        : l(new T.CylinderGeometry(0.068, 0.072, 0.1, 8), o.boots, lx, 0.14, f * 1.5),
      l(new T.BoxGeometry(0.115, o.snk ? 0.08 : 0.07, 0.23), o.boots, lx, o.snk ? 0.06 : 0.055, f * 1.5 + 0.04),
      l(new T.BoxGeometry(0.12, 0.025, 0.25), o.sole || 0x25201c, lx, 0.015, f * 1.5 + 0.04),
      /* r130 o.snk = sneaker accent: a slanted band on both sides of the shoe + a toe cap of the sole colour */
      ...(o.snk
        ? [
            ...[-1, 1].map(sd => {
              const b = l(new T.BoxGeometry(0.006, 0.018, 0.16), o.snk, lx + sd * 0.0585, 0.068, f * 1.5 + 0.03);
              b.rotation.x = 0.28;
              return b;
            }),
            l(new T.BoxGeometry(0.117, 0.03, 0.03), o.sole, lx, 0.035, f * 1.5 + 0.155)
          ]
        : [])
    ].forEach(t => {
      t.position.y += 0.74;
      AG.add(t);
    });
    if (o.walk) {
      const kj = new T.Mesh(new T.SphereGeometry(o.jeans ? 0.064 : 0.058, 8, 6), mat(o.jeans || sk));
      kj.position.x = 0;
      KG.add(kj);
    }
  });
  m(new T.CylinderGeometry(0.185, 0.165, 0.22, 10), o.shorts, 0, 0.86, 0, clT).scale.z = 0.7;
  m(new T.CylinderGeometry(0.172, 0.172, 0.035, 10), 0x3a2a1e, 0, 0.95, 0).scale.z = 0.7;
  m(new T.BoxGeometry(0.04, 0.035, 0.01), 0xc2a14a, 0, 0.95, 0.125);
  /* The torso is ONE lofted elliptic mesh (waist, ribs, chest, trapezius slope into the neck; 28 rings x 16) replacing the cylinder + collar + shoulder spheres. A3: baked occlusion/creases are multiplied into the vertex colour (material colour white, clT kept as map). Still a rigid child of TG here (M1/F2 later). Stations [y, half-width x, half-depth z, z centre]. */
  const LF = m(loftGeo(o.shirt), 0xffffff, 0, 0, 0, clT);
  LF.material.vertexColors = true;
  [-1, 1].forEach(q => {
    /* Shoulder pivot x=+-.205 (was .25), deltoid ellipsoid on the joint, short sleeve + bare upper arm, forearm, palm + fingers + thumb. Kinematics kept from r42/r56 (shoulder y 1.47, elbow pivot .235 below, hand tip .425 below the elbow; fkArm and the pole grip depend on them); rest rotations stay 0 and the slight outward lean is built into the geometry */
    if (o.pt && q < 0) {
      const H = vec3(o.pt.x, o.pt.y, o.pt.z),
        S0 = vec3(-0.215, 1.48, 0),
        E = S0.clone().lerp(H, 0.44);
      m(new T.SphereGeometry(0.052, 8, 6), o.shirt, -0.205, 1.45, 0, clT).scale.set(1, 1.2, 1.02);
      lim(S0, E, 0.055, 0.05, o.shirt);
      lim(E, H, 0.045, 0.04, sk);
      m(new T.SphereGeometry(0.05, 7, 6), sk, H.x, H.y, H.z);
      m(new T.CylinderGeometry(0.02, 0.022, 0.08, 6), sk, H.x, H.y + 0.06, H.z);
      return;
    }
    const [G] = grp(vec3(q * 0.205, 1.47, 0));
    AGp[q] = G;
    const am = (geo, c, x, y, z, mp) => {
      const t = new T.Mesh(geo, mp ? matT(c, mp) : mat(c));
      t.position.set(x, y, z);
      G.add(t);
      return t;
    };
    am(new T.SphereGeometry(0.052, 10, 8), o.shirt, q * 0.002, -0.022, 0, clT).scale.set(1, 1.2, 1.02);
    am(new T.CylinderGeometry(0.053, 0.052, 0.14, 8), o.shirt, q * 0.004, -0.07, 0, clT).rotation.z =
      q * 0.05;
    /* r130 o.ls = long sleeves (hoodie): upper arm and forearm in the shirt colour; o.st = two thin stripes down the
       outer side of each sleeve */
    am(new T.CylinderGeometry(0.05, 0.047, 0.095, 8), o.ls ? o.shirt : sk, q * 0.009, -0.1875, 0, o.ls ? clT : 0).rotation.z =
      q * 0.05;
    if (o.st)
      [-0.013, 0.013].forEach(dz => {
        am(new T.BoxGeometry(0.006, 0.2, 0.009), o.st, q * 0.06, -0.13, dz).rotation.z = q * 0.05;
      });
    /* Elbow pivot EG (child of the arm group, abs (q*.217,1.235,0)); forearm, hand and tape are children of EG; rotation 0 = the rest arm. Elbow flexion = EG.rotation.x = -f (f 0..2.3) */
    const EP = vec3(q * 0.012, -0.235, 0),
      EG = new T.Group();
    EG.position.copy(EP);
    G.add(EG);
    EBp[q] = EG;
    const le = (geo, c, x, y, z, mp) => {
      const t = new T.Mesh(geo, mp ? matT(c, mp) : mat(c));
      t.position.set(x, y, z).sub(EP);
      EG.add(t);
      return t;
    };
    if (o.st)
      [-0.012, 0.012].forEach(dz => {
        le(new T.BoxGeometry(0.006, 0.24, 0.008), o.st, q * 0.063, -0.36, 0.004 + dz).rotation.set(-0.04, 0, q * 0.07);
      });
    if (o.ls) le(new T.CylinderGeometry(0.045, 0.045, 0.035, 8), cl(o.shirt), q * 0.031, -0.49, 0.008);
    le(
      o.ls ? new T.CylinderGeometry(0.049, 0.043, 0.27, 8) : new T.CylinderGeometry(0.043, 0.033, 0.27, 8),
      o.ls ? o.shirt : sk,
      q * 0.022,
      -0.37,
      0.004,
      o.ls ? clT : 0
    ).rotation.set(
      -0.04,
      0,
      q * 0.04
    );
    le(new T.BoxGeometry(0.05, 0.08, 0.032), sk, q * 0.026, -0.545, 0.012);
    le(new T.BoxGeometry(0.046, 0.075, 0.026), sk, q * 0.028, -0.623, 0.024).rotation.x = -0.22;
    le(new T.BoxGeometry(0.016, 0.055, 0.022), sk, q * -0.004, -0.565, 0.03).rotation.z = q * 0.12;
    if (o.walk) EG.add(new T.Mesh(new T.SphereGeometry(o.ls ? 0.05 : 0.043, 8, 6), mat(o.ls ? o.shirt : sk)));
    if (o.tape && q > 0) {
      const nb0 = EG.children.length;
      le(new T.CylinderGeometry(0.055, 0.055, 0.03, 12), 0xe8c53a, 0.06, -0.635, 0.08).rotation.z =
        Math.PI / 2;
      le(new T.CylinderGeometry(0.024, 0.024, 0.034, 8), 0x2a2a26, 0.06, -0.635, 0.08).rotation.z =
        Math.PI / 2;
      le(new T.BoxGeometry(0.006, 0.075, 0.026), 0xd9b02e, 0.06, -0.575, 0.085);
      EG.children.slice(nb0).forEach(t => (t.userData.keep = 1));
    }
  });
  const NKv = m(new T.CylinderGeometry(0.05, 0.06, 0.12, 8), sk, 0, 1.545, 0.006);
  const [HD, h] = grp(vec3(0, 1.68, 0));
  FT = faceTex(sk, o.hair);
  h(new T.SphereGeometry(0.12, 16, 12), 0xffffff, 0, 1.68, 0, FT).scale.set(0.93, 1.1, 1);
  h(new T.BoxGeometry(0.022, 0.034, 0.03), sk, 0, 1.665, 0.118);
  [-1, 1].forEach(q =>
    h(new T.SphereGeometry(0.026, 6, 5), sk, q * 0.108, 1.68, -0.005).scale.set(0.45, 1, 0.8)
  );
  if (o.style === "puff") h(new T.SphereGeometry(0.14, 10, 8), o.hair, 0, 1.765, -0.05).scale.y = 0.88;
  else {
    h(new T.SphereGeometry(0.13, 12, 6, 0, 6.283, 0, 1.2), o.hair, 0, 1.7, -0.012);
    const t1 = h(new T.CylinderGeometry(0.03, 0.045, 0.2, 6), o.hair, 0, 1.57, -0.16),
      t2 = h(new T.SphereGeometry(0.026, 6, 5), 0xb04a3a, 0, 1.66, -0.145);
    t1.rotation.x = 0.25;
    /* Ponytail pivot PY inside the head group (abs (0,1.665,-.125)), walkers only; rotation 0 = the old rigid tail */
    if (o.walk) {
      const PY = new T.Group();
      PY.position.set(0, -0.015, -0.125);
      HD.add(PY);
      [t1, t2].forEach(t => {
        t.position.sub(PY.position);
        PY.add(t);
      });
      PYv = PY;
    }
  }
  if (o.hat) {
    h(new T.CylinderGeometry(0.125, 0.14, 0.12, 12), o.hat, 0, 1.82, 0);
    h(new T.CylinderGeometry(0.142, 0.142, 0.03, 12), 0x4a3a2b, 0, 1.775, 0);
    h(new T.CylinderGeometry(0.27, 0.27, 0.02, 14), o.hat, 0, 1.765, 0).rotation.x = -0.05;
  }
  if (o.pack) {
    const b1 = m(new T.BoxGeometry(0.26, 0.36, 0.12), o.pack, 0, 1.24, -0.172),
      b2 = m(new T.BoxGeometry(0.24, 0.1, 0.13), cl(o.pack), 0, 1.4, -0.176);
    /* Pack pivot PB at the top of the pack (abs (0,1.45,-.15)); added to g after index 4 so it moves into TG with the rest; straps stay on the chest */
    if (o.walk) {
      const PB = new T.Group();
      PB.position.set(0, 1.45, -0.15);
      g.add(PB);
      [b1, b2].forEach(t => {
        t.position.sub(PB.position);
        PB.add(t);
      });
      PBv = PB;
    }
    [-1, 1].forEach(q => m(new T.BoxGeometry(0.035, 0.34, 0.02), 0x2a2a22, q * 0.1, 1.3, 0.1));
  }
  /* Raincoat with the hood DOWN (o.hood): raised collar round the neck + the folded hood as a soft bundle on the upper back (added after the pack, so it rides with the torso like the pack) */
  if (o.hood) {
    m(new T.CylinderGeometry(0.078, 0.1, 0.06, 10), o.shirt, 0, 1.535, -0.01, clT);
    m(new T.SphereGeometry(0.1, 10, 8), o.shirt, 0, 1.5, -0.115, clT).scale.set(1.25, 0.7, 0.8);
    /* r130 hoodie (o.ls): two drawstrings hanging from the collar */
    if (o.ls) [-1, 1].forEach(q => m(new T.CylinderGeometry(0.006, 0.006, 0.13, 5), o.st || 0xf2f2ee, q * 0.032, 1.45, 0.1));
  }
  HD.rotation.x = -(o.look || 0);
  HD.rotation.order = "YXZ";
  /* Torso pivot at the hips (0,.86,0): everything above the belt (shirt, shoulders, neck, pack, arms, head) is a child of TG so walker() can twist/sway/lean it. children 0-4 = 2 leg groups + shorts, belt, buckle stay on g. */
  /* Walkers (o.walk) get a pelvis + 3-segment spine. g > PV (pelvis, abs y .86: legs, shorts, belt, buckle) > TP (lumbar, .86) > TM (mid, 1.04) > TC (chest, 1.22: neck, head, pack, straps, arms). TP/TM/TC are THREE.Bone; the torso loft is a SkinnedMesh child of g (weights TP->TM over y .86-1.04, TM->TC over 1.04-1.22, rigid chest above). U.tr = TP (so U.tr alone still means "the torso" in rigid mode), plus U.pv/tm/tc. Static figures keep the r75 rigid TG. All rest rotations 0 = the r75 standing figure. */
  let TG,
    PVv = null,
    TMv = null,
    TCv = null,
    SMv = null,
    BNv = null;
  if (o.walk) {
    const lo = g.children.slice(0, 5),
      up = g.children.slice(5).filter(c => c !== LF),
      PV = new T.Group(),
      TP = new T.Bone(),
      TM = new T.Bone(),
      TC = new T.Bone();
    PV.position.set(0, 0.86, 0);
    TM.position.set(0, 0.18, 0);
    TC.position.set(0, 0.18, 0);
    TP.add(TM);
    TM.add(TC);
    PV.add(TP);
    lo.forEach(c => {
      c.position.y -= 0.86;
      PV.add(c);
    });
    up.forEach(c => {
      c.position.y -= 1.22;
      TC.add(c);
    });
    g.remove(LF);
    g.add(PV);
    const ge = LF.geometry,
      pa = ge.attributes.position,
      n = pa.count,
      si = new Uint16Array(n * 4),
      sw = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      const y = pa.getY(i),
        a = lss(0.86, 1.04, y),
        b = lss(1.04, 1.22, y);
      sw[i * 4] = 1 - a;
      sw[i * 4 + 1] = a * (1 - b);
      sw[i * 4 + 2] = a * b;
      si[i * 4 + 1] = 1;
      si[i * 4 + 2] = 2;
    }
    ge.setAttribute("skinIndex", new T.Uint16BufferAttribute(si, 4));
    ge.setAttribute("skinWeight", new T.Float32BufferAttribute(sw, 4));
    LF.material.skinning = true;
    const SM = new T.SkinnedMesh(ge, LF.material);
    SM.frustumCulled = false;
    g.add(SM);
    TG = TP;
    PVv = PV;
    TMv = TM;
    TCv = TC;
    SMv = SM;
    BNv = [TP, TM, TC];
  } else {
    TG = new T.Group();
    TG.position.set(0, 0.86, 0);
    g.children.slice(5).forEach(c => {
      c.position.y -= 0.86;
      TG.add(c);
    });
    g.add(TG);
  }
  g.position.set(x, 0, z);
  world.add(g);
  if (SMv) {
    g.updateMatrixWorld(true);
    let S2 = SMv,
      BN = BNv;
    /* Walkers' legs, arms, pelvis (shorts, belt), neck and torso are merged into ONE skinned body (see bodyMerge) */
    if (!o.pt) {
      const r = bodyMerge(g, o, { PV: PVv, TP: TG, TM: TMv, TC: TCv, LGp, KNp, AKp, AGp, EBp, LF, NK: NKv });
      g.remove(SMv);
      S2 = r.SM;
      BN = r.bones;
      g.add(S2);
      g.updateMatrixWorld(true);
    }
    S2.bind(new T.Skeleton(BN), S2.matrixWorld);
  }
  let apm = null;
  if (o.walk) {
    const ap = (apm = new T.Mesh(
      new T.PlaneGeometry(1, 1),
      new T.MeshBasicMaterial({
        color: 0x0a1206,
        map: aoT,
        transparent: true,
        opacity: 0.36,
        depthWrite: false
      })
    ));
    ap.rotation.x = -Math.PI / 2;
    ap.position.y = 0.016;
    ap.renderOrder = -2;
    g.add(ap);
  } else ao(x, z, 0, 0, 0.5);
  g.U = {
    hd: HD,
    lg: LGp,
    ag: AGp,
    tr: TG,
    pv: PVv,
    tm: TMv,
    tc: TCv,
    kn: KNp,
    ak: AKp,
    ap: apm,
    eb: EBp,
    py: PYv,
    pb: PBv
  };
  return g;
}
