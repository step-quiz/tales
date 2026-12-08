/* Non-tree decoration (low objects cast no shadow, same convention as bushes/rocks; woodpile, hay bales and night planters do get a hull shadow) */
const tPf = tex(
  128,
  64,
  (x, r) => {
    const C = ["#f4f1e0", "#f2d34a", "#b98ad9", "#e9627a"];
    for (let i = 0; i < 22; i++) {
      const X = 3 + r() * 122,
        h = 14 + r() * 26;
      dot(x, X, 63 - h, "#3d6b2c", 1, h);
      dot(x, X + (r() < 0.5 ? 1 : -1), 63 - h * 0.6, "#4f8038", 1, h * 0.6);
    }
    for (let i = 0; i < 12; i++) {
      const X = 4 + r() * 120,
        Y = 6 + r() * 26;
      dot(x, X, Y + 3, "#4f8038", 1, 60 - Y);
      dot(x, X - 1, Y, C[(r() * 4) | 0], 3, 3);
    }
  },
  61
);
function flowers(x, z, s) {
  flowerList.push({ x, z, s, ry: (x * 7 + z * 3) % 3 });
}
/* 4 pixel-shifted frames of the flower texture (tops move +-1 px) = light breeze; flushFlowers() merges all patches into 3 meshes (3 wind phases) */
const animTime = { value: 0 },
  T_START = performance.now();
function flushFlowers() {
  if (!flowerList.length) return;
  const bp = billboardGeo.attributes.position.array,
    bu = billboardGeo.attributes.uv.array,
    bi = billboardGeo.index.array,
    rr = makeRng(777),
    P = [],
    U = [],
    R = [],
    I = [];
  let nv = 0;
  flowerList.forEach(f => {
    const co = Math.cos(f.ry),
      si = Math.sin(f.ry),
      ph = rr() * 6.2832,
      sp = 0.4 + rr() * 0.8;
    for (let k = 0; k < 8; k++) {
      const px = bp[k * 3] * 2.1 * f.s,
        py = bp[k * 3 + 1] * 1.4 * f.s,
        pz = bp[k * 3 + 2] * 2.1 * f.s;
      P.push(f.x + px * co + pz * si, py, f.z - px * si + pz * co);
      U.push(bu[k * 2], bu[k * 2 + 1]);
      R.push(ph, sp);
    }
    for (let k = 0; k < bi.length; k++) I.push(nv + bi[k]);
    nv += 8;
  });
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(P, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(U, 2));
  geo.setAttribute("aR", new T.Float32BufferAttribute(R, 2));
  geo.setIndex(I);
  /* round 14b: every patch has its own random phase and speed; the pixel shift (0, +-1, +-2 px, growing with height) is computed per fragment, so patches move at different, random moments */
  const mt = new T.MeshBasicMaterial({ map: tPf, alphaTest: 0.5, side: T.DoubleSide });
  mt.onBeforeCompile = sh => {
    sh.uniforms.uT = animTime;
    sh.uniforms.uRQ = retroOn;
    sh.uniforms.uRQL = retroLevels;
    sh.vertexShader = sh.vertexShader
      .replace("void main() {", "attribute vec2 aR;\nvarying vec2 vR;\nuniform float uT;\nvoid main() {")
      .replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nvR=aR;float sw=sin(uT*aR.y+aR.x)+.4*sin(uT*aR.y*.37+aR.x*3.1);transformed.x+=sw*.1*transformed.y;transformed.z+=sw*.04*transformed.y;"
      );
    sh.fragmentShader = sh.fragmentShader.replace("void main() {", "varying vec2 vR;\nvoid main() {");
  };
  const m = new T.Mesh(geo, mt);
  m.frustumCulled = false;
  world.add(m);
  flowerMeshes.push(m);
  flowerList = [];
}
/* River water. r105 (owner): the r101 foam streaks are gone (too chaotic, lines too perfect); back to the
   r14/r34 PIXEL shimmer: each 12.5 cm cell flips lighter / darker at its own random moments and the cell grid
   drifts downstream in bands of 1 m with their own speed and slow gusts. Kept from r101: the natural colour (grey
   green, deeper and darker mid-river, lighter at the banks). Contrast is softer than r100: no cyan, few glints.
   kind 0 = river of scene 2 (moving), kind 1 = calm river of scene 5 (animTime is 0 there: static, half contrast).
   aw = river width / 8 (the plane is 900 x 8aw m, centred on x = 0).
   r145 (owner video, phone): on phone GPUs the cells merged into long thin streaks along the flow. Cause: the cell
   index came from vUv (0..112 units x 64 = up to 7200) and the hash was sin() of numbers up to ~2e5, both beyond
   mobile float / sin precision, so neighbouring cells got the same value. Now the cell index comes from the plane's
   local metres (small near x = 0, where every view looks), the drift is wrapped mod 512 (a multiple of the hash
   period: seamless) and the hash is a 64x64 random texture read with NEAREST (no trig). Same look on desktop. */
let waterNoise = null;
function waterFx(mt, kind, aw) {
  if (!waterNoise) {
    const r = makeRng(9091),
      a = new Uint8Array(64 * 64 * 4);
    for (let k = 0; k < a.length; k++) a[k] = Math.floor(r() * 256);
    waterNoise = new T.DataTexture(a, 64, 64, T.RGBAFormat);
    waterNoise.magFilter = waterNoise.minFilter = T.NearestFilter;
    waterNoise.wrapS = waterNoise.wrapT = T.RepeatWrapping;
    waterNoise.generateMipmaps = false;
    waterNoise.needsUpdate = true;
  }
  mt.onBeforeCompile = sh => {
    sh.uniforms.uT = animTime;
    sh.uniforms.uRQ = retroOn;
    sh.uniforms.uRQL = retroLevels;
    sh.uniforms.uK = { value: kind };
    sh.uniforms.uAW = { value: aw };
    sh.uniforms.uN = { value: waterNoise };
    sh.vertexShader = sh.vertexShader
      .replace("void main() {", "varying vec2 vWq;\nvoid main() {")
      .replace("#include <uv_vertex>", "#include <uv_vertex>\nvWq=position.xy;");
    sh.fragmentShader = sh.fragmentShader
      .replace(
        "void main() {",
        "uniform float uT;uniform float uK;uniform float uAW;uniform sampler2D uN;varying vec2 vWq;\nfloat wh(vec2 c){return texture2D(uN,(mod(c,64.)+.5)/64.).r;}\nvoid main() {"
      )
      .replace(
        "#include <map_fragment>",
        "#include <map_fragment>\nfloat fy=clamp(vWq.y/(8.*uAW)+.5,0.,1.);float dp=sin(3.1416*fy);vec3 deep=mix(vec3(.19,.29,.29),vec3(.14,.21,.22),uK),shal=mix(vec3(.40,.45,.39),vec3(.31,.35,.31),uK);vec3 w=mix(shal,deep,smoothstep(0.,.6,dp))*(.94+.06*diffuseColor.r);float wbd=floor(vWq.y);float wsp=.7+.6*wh(vec2(wbd,5.));float wdr=uT*5.*wsp*(.55+.45*dp)+1.8*sin(uT*.55+wbd*1.7)+1.1*sin(uT*1.45+wbd*3.1+1.3);vec2 c=floor(vec2(vWq.x*8.+mod(wdr,512.),vWq.y*8.));float h1=wh(c);float tt=uT/(.5+1.2*fract(h1*13.7))+h1*40.;float n=floor(tt);float h2=mix(wh(c+mod(n,64.)*vec2(17.,29.)),wh(c+mod(n+1.,64.)*vec2(17.,29.)),smoothstep(0.,1.,fract(tt)));float cs=1.-.5*uK;w=mix(w,vec3(.56,.64,.60),smoothstep(.8,.93,h2)*.5*cs);w=mix(w,deep*.75,(1.-smoothstep(.05,.16,h2))*.45*cs);w+=vec3(.85,.9,.88)*smoothstep(.975,.995,h2)*.28*(1.-uK);diffuseColor.rgb=w;"
      );
  };
}
/* Fountain jet (scene 3 only): ballistic droplets, updated from tick */
function spray(x, z) {
  const N = 64,
    pr = [],
    r = makeRng(91),
    col = [],
    cb = new T.Color(0x87ceeb),
    cw = new T.Color(0xffffff);
  for (let i = 0; i < N; i++) {
    const c = i < 22,
      vy = c ? 3.6 + r() * 0.8 : 3.2 + r() * 0.6,
      vr = c ? 0.05 + r() * 0.25 : 1.1 + r() * 0.6,
      yl = c ? 2.4 : 0.68;
    pr.push({ a: r() * 6.2832, vy, vr, T: (vy + Math.sqrt(vy * vy + 19.6 * (2.45 - yl))) / 9.8, ph: r() });
    const q = r() < 0.5 ? cb : cw;
    col.push(q.r, q.g, q.b);
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(new Float32Array(N * 3), 3));
  g.setAttribute("color", new T.Float32BufferAttribute(col, 3));
  const p = new T.Points(
    g,
    new T.PointsMaterial({
      vertexColors: true,
      size: 0.14,
      transparent: true,
      opacity: 0.95,
      depthWrite: false
    })
  );
  p.frustumCulled = false;
  p.position.set(x, 0, z);
  world.add(p);
  const w = new T.Mesh(new T.CircleGeometry(0.8, 12), new T.MeshLambertMaterial({ color: 0x4f86a8 }));
  w.rotation.x = -Math.PI / 2;
  add(w, x, 2.37, z);
  fountainSpray = { g, pr };
}
function updSpray(tm) {
  const a = fountainSpray.g.attributes.position;
  fountainSpray.pr.forEach((q, i) => {
    const u = (tm + q.ph * q.T) % q.T,
      r = q.vr * u;
    a.setXYZ(i, r * Math.cos(q.a), 2.45 + q.vy * u - 4.9 * u * u, r * Math.sin(q.a));
  });
  a.needsUpdate = true;
}
function hay(x, z, ry) {
  ao(x, z, 1.2, 1.4, 0.5, ry);
  const g = new T.Group(),
    m = new T.Mesh(new T.CylinderGeometry(0.75, 0.75, 1.3, 10), mat(0xcdb35a));
  m.rotation.z = Math.PI / 2;
  g.add(m);
  g.position.set(x, 0.75, z);
  g.rotation.y = ry;
  world.add(g);
  const c = Math.cos(ry),
    sn = Math.sin(ry),
    h = [];
  [-0.65, 0.65].forEach(a =>
    [0, 1.5].forEach(y => [-0.75, 0.75].forEach(b => h.push([a * c + b * sn, y, -a * sn + b * c])))
  );
  cast(h, x, z);
}
function fence(x0, x1, z) {
  const n = Math.max(1, Math.round((x1 - x0) / 3)),
    st = (x1 - x0) / n,
    w = 0x7b6446;
  for (let i = 0; i <= n; i++)
    add(new T.Mesh(new T.BoxGeometry(0.14, 1.1, 0.14), mat(w)), x0 + i * st, 0.55, z);
  [0.4, 0.85].forEach(y =>
    add(new T.Mesh(new T.BoxGeometry(x1 - x0, 0.08, 0.05), mat(w)), (x0 + x1) / 2, y, z)
  );
}
function cairn(x, z) {
  [
    [0.55, 0.16],
    [0.45, 0.5],
    [0.36, 0.8],
    [0.28, 1.06],
    [0.2, 1.28]
  ].forEach((c, i) => {
    const m = new T.Mesh(new T.DodecahedronGeometry(c[0]), matT(0x8a857b, RKt));
    m.scale.set(1, 0.55, 1);
    m.rotation.y = i * 1.3;
    add(m, x + (i % 2 ? 0.04 : -0.04), c[1], z);
  });
}
function bench(x, z, rot) {
  const g = new T.Group(),
    m = (a, b, c, px, py, pz, mm) => {
      const q = new T.Mesh(new T.BoxGeometry(a, b, c), mm || mat(0x6b4f35));
      q.position.set(px, py, pz);
      g.add(q);
    };
  m(1.8, 0.07, 0.5, 0, 0.46, 0);
  m(1.8, 0.4, 0.05, 0, 0.72, -0.24);
  [-0.8, 0.8].forEach(u => m(0.08, 0.46, 0.46, u, 0.23, 0, mat(0x4a4a4a)));
  g.position.set(x, 0.012, z);
  g.rotation.y = rot;
  world.add(g);
}
function lamp(x, z) {
  const d = mat(0x2d2f33);
  add(new T.Mesh(new T.CylinderGeometry(0.06, 0.09, 3.6, 6), d), x, 1.81, z);
  add(
    new T.Mesh(
      new T.BoxGeometry(0.4, 0.5, 0.4),
      new T.MeshLambertMaterial({ color: 0xf3e3a8, emissive: 0x6a5a2a })
    ),
    x,
    3.85,
    z
  );
  add(new T.Mesh(new T.ConeGeometry(0.35, 0.25, 4), d), x, 4.2, z);
}
function fountain(x, z) {
  const st = (a, b) => matT(0xece0c8, texRepeat(tSt, a, b));
  add(new T.Mesh(new T.CylinderGeometry(2.2, 2.3, 0.6, 12), st(5, 1)), x, 0.31, z);
  const w = new T.Mesh(new T.CircleGeometry(1.9, 16), new T.MeshLambertMaterial({ color: 0x4f86a8 }));
  w.rotation.x = -Math.PI / 2;
  add(w, x, 0.62, z);
  add(new T.Mesh(new T.CylinderGeometry(0.25, 0.32, 1.5, 8), st(2, 1)), x, 1.37, z);
  add(new T.Mesh(new T.CylinderGeometry(0.95, 0.4, 0.3, 10), st(3, 1)), x, 2.2, z);
  if (sceneIdx == 2) spray(x, z);
}
function planter(x, z, sh) {
  seed = 621 + ((x * 3) | 0);
  add(new T.Mesh(new T.BoxGeometry(0.9, 0.5, 0.5), matT(0xece0c8, texRepeat(tSt, 1, 1))), x, 0.26, z);
  rnd();
  lcards(x, 0.5, z, 0.4, 9, new T.Color(0x4b7536), 0.85, lq(x, z));
  [0xe9627a, 0xf2d34a, 0xf4f1e0].forEach((c, i) =>
    blob(x + (i - 1) * 0.27, 0.86, z + (i % 2 ? 0.1 : -0.08), 0.13, c, 1)
  );
  if (sh)
    cast(
      [
        [-0.45, 0, -0.25],
        [0.45, 0, -0.25],
        [0.45, 0.5, -0.25],
        [-0.45, 0.5, -0.25],
        [-0.45, 0, 0.25],
        [0.45, 0, 0.25],
        [0.45, 0.5, 0.25],
        [-0.45, 0.5, 0.25]
      ],
      x,
      z
    );
}
function village(px, sw) {
  const NX = px + 13,
    r = makeRng(501),
    dk = 0x2b2620;
  {
    const WT = sceneIdx == 2;
    patch(-26.5, NX + 2.5, -18.5, 26.5, 0.006, WT ? tPvW : tPv, 4, WT ? 0xa8a69c : 0xb9b2a2, 0);
    patch(-24, NX, -16, 24, 0.012, WT ? tPlW : tPl, 4, 0xffffff, 0);
    edgeStrips(
      -26.5,
      NX + 2.5,
      -18.5,
      26.5,
      2.5,
      WT ? new T.Color(0.62, 0.67, 0.64) : new T.Color(0.86, 0.86, 0.86)
    );
  }
  /* church nave behind the tower (tower = west facade tower, plaza opens to the east) */
  const G = new T.Group(),
    nw = 21,
    nd = 9.6,
    nh = 8,
    rf = 3.6,
    st = (a, b) => new T.MeshLambertMaterial({ map: texRepeat(tRu, Math.round(a), Math.round(b)) });
  const nb = new T.Mesh(new T.BoxGeometry(nw, nh, nd), [
    st(nd / 2, nh / 2),
    st(nd / 2, nh / 2),
    mat(0x8a8272),
    mat(0x8a8272),
    st(nw / 2, nh / 2),
    st(nw / 2, nh / 2)
  ]);
  nb.position.y = nh / 2;
  G.add(nb);
  const nr = new T.Mesh(
    gable(nw, nd, rf, 0.6),
    new T.MeshLambertMaterial({ map: texRepeat(tRf, 9, 3), side: T.DoubleSide })
  );
  nr.position.y = nh;
  G.add(nr);
  const ne = new T.Mesh(gends(nw, nd, rf), mat(0xb9ad92));
  ne.material.side = T.DoubleSide;
  ne.position.y = nh;
  G.add(ne);
  /* Pointed windows with a light surround, big sloped ashlar buttresses between them, ashlar quoins at the west corners */
  [-5, -9.5, -14, -18.5].forEach(u =>
    [1, -1].forEach(sg =>
      [
        [pArch(1.3, 1.5), mat(0xf0dcae), 0],
        [pArch(0.9, 1.4), mat(dk), 0.012]
      ].forEach(a => {
        const m = new T.Mesh(a[0], a[1]);
        m.position.set(u + 12.7, 2.4, sg * (nd / 2 + 0.02 + a[2]));
        if (sg < 0) m.rotation.y = Math.PI;
        G.add(m);
      })
    )
  );
  {
    const bs = new T.Shape();
    bs.moveTo(0, 0);
    bs.lineTo(1.5, 0);
    bs.lineTo(1.5, 3.2);
    bs.lineTo(0.4, nh - 1.2);
    bs.lineTo(0, nh - 0.8);
    const bg = new T.ExtrudeGeometry(bs, { depth: 1, bevelEnabled: false });
    bg.rotateY(-Math.PI / 2);
    bg.translate(0.5, 0, 0);
    const bm = new T.MeshLambertMaterial({ map: texRepeat(tAs, 0.5, 0.5), color: 0xfff0d2 });
    [-7.25, -11.75, -16.25, -20.75].forEach(u =>
      [1, -1].forEach(sg => {
        const m = new T.Mesh(bg, bm);
        m.position.set(u + 12.7, 0, sg * (nd / 2 - 0.05));
        if (sg < 0) m.rotation.y = Math.PI;
        G.add(m);
      })
    );
    [1, -1].forEach(sg => {
      const q = new T.Mesh(new T.BoxGeometry(0.8, nh, 0.8), matT(0xfff0d2, texRepeat(tAs, 0.4, 4)));
      q.position.set(-nw / 2 + 0.2, nh / 2, sg * (nd / 2 - 0.2));
      G.add(q);
    });
  }
  naveWx(G, nw, nd, nh);
  G.position.set(-12.7, 0, 0);
  G.userData.bake = 1;
  world.add(G);
  occluders.push({ ms: [G], x: -12.7, z: 0, rho: 12, hh: 11 });
  ao(-12.7, 0, 21, 9.6, 1.5);
  damp(-12.7, 0, 21, 9.6, 0, 0, 1.2);
  add(new T.Mesh(new T.BoxGeometry(0.14, 2.4, 1.5), mat(dk)), 2.27, 2, 0);
  /* north row (facades to +z) and east row (facades to -x) */
  let x = -24,
    i = 0;
  while (x < NX - 7) {
    const w = 7 + r() * 4,
      h = 6.5 + r() * 3,
      d = 8 + r() * 2,
      wi = Math.floor(r() * 4);
    if (x + w > NX) break;
    const hg = house(x + w / 2, -16 - d / 2, w, d, h, 0, wi, [0xffffff, 0xe8c8b8, 0xd9b8a8][i % 3], 1, 1);
    if (sceneIdx == 2 && i % 2 === 1) {
      const rh = Math.max(2.2, w * 0.22),
        cx = w * 0.24,
        ch = new T.Mesh(
          new T.BoxGeometry(0.6, 1.5, 0.6),
          new T.MeshLambertMaterial({ map: texRepeat(tBr, 1, 1) })
        );
      ch.position.set(cx, h + rh + 0.25, 0);
      hg.add(ch);
      occluders[occluders.length - 1].ms.push(smoke(x + w / 2 + cx, h + rh + 1.15, -16 - d / 2, i * 0.31));
    }
    x += w + (r() < 0.3 ? 0.6 : 0);
    i++;
  }
  /* plane trees along the north side of the square */
  seed = 401;
  const GG = [0x4b7536, 0x3f6a32, 0x5a7a3a];
  [0.3, 0.74].forEach(u => {
    const tx = -4 + u * (NX + 4),
      tz = -12.5;
    add(
      new T.Mesh(new T.CylinderGeometry(0.2, 0.3, 3.6, 7), matT(0xe0d8c4, texRepeat(tBkP, 2, 3))),
      tx,
      1.8,
      tz
    );
    {
      const q = lq(tx, tz);
      [
        [tx, 5.2, tz, 2.6, 0],
        [tx + 1.2, 4.6, tz + 0.6, 2, 1],
        [tx - 1, 4.8, tz - 0.7, 2.1, 2]
      ].forEach(p => {
        rnd();
        limb([tx, 3.4, tz], [p[0], p[1] - 0.6, p[2]], 0.14, 0x6b5a3c);
        lcards(p[0], p[1], p[2], p[3], 56, new T.Color(GG[p[4]]), 0.9, q);
      });
    }
    ao(tx, tz, 0, 0, 2.6);
  });
  [0.3, 0.74].forEach(u => {
    const tx = -4 + u * (NX + 4);
    bench(tx - 2.6, -10.8, 0);
    bench(tx + 2.6, -10.8, 0);
    [-2.6, 2.6].forEach(u => ao(tx + u, -10.8, 1.5, 0.25, 0.45));
  });
  /* r108 (owner: a street lamp and flowers stood INSIDE the fountain): lamps and flower patches keep >= 3.6 m from
     the fountain centre (basin radius 2.3 m) */
  const FX = px + 6,
    FZ = -14.5,
    nearF = (x, z) => Math.hypot(x - FX, z - FZ) < 3.6;
  [0.12, 0.5, 0.88].forEach(u => {
    let x = -4 + u * (NX + 4);
    if (nearF(x, -13.8)) x = FX + (x < FX ? -4.2 : 4.2);
    lamp(x, -13.8);
  });
  fountain(FX, FZ);
  ao(px + 6, -14.5, 2.4, 2.4, 1.5);
  /* Was z=-9, its basin was clipped by the home-view frame (lower right) */ planter(-8, 5.7);
  planter(-15, 5.7);
  /* Olives beside the portal and the nave, bollards marking the forecourt (gap on the measuring axis z=0), corten planters, café terrace with parasols in front of the north row */
  olive(4.4, 3.9, 1.1, 0.5);
  olive(4.9, -4.2, 1, -2.4);
  olive(-11.8, 7.8, 1.15, 0.2);
  [-5.25, -3.75, -2.25, 2.25, 3.75, 5.25].forEach(z => bollard(9, z));
  cplanter(6.4, 6.2);
  cplanter(6.4, -6.2);
  [
    [13.2, 1],
    [15.4, 0],
    [17.4, 1]
  ].forEach(c => cafe(c[0], -14.3, c[1], c[1] ? 0x1f4a2e : 0x24543a));
  if (sceneIdx == 2) {
    const fr = makeRng(337);
    for (let x = -22; x < NX - 1; x += 3.2 + fr() * 2) {
      const z = -15.2 + fr() * 0.5,
        s = 0.6 + fr() * 0.4;
      if (!nearF(x, z)) flowers(x, z, s);
    }
    for (let k = 0; k < 12; k++) flowers(NX + 4.5 + fr() * 12, -12 + fr() * 34, 0.7 + fr() * 0.5);
    for (let k = 0; k < 10; k++) flowers(-20 + fr() * (px + 28), 28 + fr() * 8, 0.7 + fr() * 0.5);
  }
}
