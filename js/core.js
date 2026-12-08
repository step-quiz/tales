const T = THREE,
  stage = document.getElementById("stage"),
  canvas = document.getElementById("c"),
  labelsEl = document.getElementById("labels");
const renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true });
let PR = Math.min(window.devicePixelRatio || 1, 1.5);
renderer.setPixelRatio(PR);
/* Anisotropy up to 8 (4 on touch), capped by the GPU */
const AN = Math.min(
  matchMedia("(any-pointer:coarse)").matches ? 4 : 8,
  renderer.capabilities.getMaxAnisotropy()
);
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(38, 1.6, 0.3, 600);
const hemi = new T.HemisphereLight(0xdbe6ee, 0x5d6b46, 0.75);
scene.add(hemi);
const sun = new T.DirectionalLight(0xfff0d2, 0.9);
scene.add(sun);
const world = new T.Group();
scene.add(world);
/* r30 retro look (idea D1/D2): ordered 4x4 Bayer dither + per-channel palette quantisation, appended to three's last fragment chunk, so there is NO extra pass or render target (MSAA kept) and no vertex is moved (no PS1 snapping: it would break collinearities and right angles). Every custom onBeforeCompile must also set sh.uniforms.uRQ=retroOn. */
/* 128 px textures made with tex(...,{lin:1}) use LinearFilter magnification; 48 colour levels (56 in the lamp scene) and 26 sky bands. */
const RETRO_LEVELS_DAY = 48,
  RETRO_LEVELS_NIGHT = 56,
  retroOn = { value: 1 },
  retroLevels = {
    value: RETRO_LEVELS_DAY
  }; /* Levels/channel is a uniform (24 default, 40 in the lamp scene) */
const RETRO_GLSL =
  "uniform float uRQL;\nfloat by2(vec2 a){a=floor(a);return fract(a.x*.5+a.y*a.y*.75);}\nvec3 rq(vec3 c){vec2 p=floor(gl_FragCoord.xy*.5);return floor(c*uRQL+by2(.5*p)*.25+by2(p)+.03125)/uRQL;}\n";
T.ShaderChunk.dithering_pars_fragment += "\nuniform float uRQ;\n" + RETRO_GLSL;
T.ShaderChunk.dithering_fragment += "\nif(uRQ>.5)gl_FragColor.rgb=rq(gl_FragColor.rgb);\n";
T.Material.prototype.onBeforeCompile = function (sh) {
  sh.uniforms.uRQ = retroOn;
  sh.uniforms.uRQL = retroLevels;
};
let flowerList = [],
  flowerMeshes = [],
  fountainSpray = null,
  lastT = 0,
  lastTm = 0,
  lastC = 0;
let labels = [],
  redraw = 2,
  sunDir = null,
  lampPos = null,
  variant = 0,
  sceneIdx = 0,
  occluders = [];
const vec3 = (x, y, z) => new T.Vector3(x, y, z);
const mat = c => new T.MeshLambertMaterial({ color: c });
const bas = c => new T.MeshBasicMaterial({ color: c });
function add(m, x, y, z) {
  m.position.set(x, y, z);
  world.add(m);
  return m;
}
/* Dashed sight line (scenes 2 and 5): unit cylinders whose radius dashWidth() sets every drawn frame, so the
   line is about 2.5 CSS px wide on screen and never thinner than 2 cm in the world: no thick "planks" near the
   camera and still visible 60 m away. Groups are kept out of mergeStatic (dashLines). */
let dashLines = [];
function dashLine(a, b, dash, gap, c) {
  const g = new T.Group(),
    dn = b.clone().sub(a),
    len = dn.length(),
    geo = new T.CylinderGeometry(1, 1, 1, 6),
    m = bas(c),
    q = new T.Quaternion(),
    ds = [];
  dn.normalize();
  q.setFromUnitVectors(vec3(0, 1, 0), dn);
  for (let t = 0; t < len - dash * 0.4; t += dash + gap) {
    const l = Math.min(dash, len - t),
      mesh = new T.Mesh(geo, m);
    mesh.position.copy(a).addScaledVector(dn, t + l / 2);
    mesh.quaternion.copy(q);
    mesh.scale.set(0.02, l, 0.02);
    g.add(mesh);
    ds.push(mesh);
  }
  world.add(g);
  dashLines.push({ g, ds });
  return g;
}
/* r119-r120 "Mides" (owner): dimension lines (cotes) of the statement data, drawn only while the Mides button is on.
   cota(a, b, text, n, o): the measured points a, b (local); the cote line is a+o .. b+o (o = side offset, parallel, on
   the camera side, so it never covers a computed shadow), with dashed extension lines a -> a+o, b -> b+o when o is not
   null; end ticks along n (unit); yellow, screen-constant width (dashLines); label at the middle of the cote line
   (.lb.md, pushed apart on screen in tick when labels overlap). */
let midesOn = 0,
  midesG = [];
function cota(a, b, t, n, o) {
  const A = o ? a.clone().add(o) : a,
    B = o ? b.clone().add(o) : b,
    L = [[A, B]],
    G = [];
  [A, B].forEach(p => L.push([p.clone().addScaledVector(n, -0.2), p.clone().addScaledVector(n, 0.2)]));
  const put = g => {
    g.visible = !!midesOn;
    midesG.push(g);
    G.push(g);
  };
  L.forEach(([p, q]) => put(dashLine(p, q, p.distanceTo(q), 1, 0xffd23f)));
  if (o)
    [
      [a, A],
      [b, B]
    ].forEach(([p, q]) => put(dashLine(p, q, 0.12, 0.1, 0xffd23f)));
  const l = label(A.clone().add(B).multiplyScalar(0.5), t);
  l.md = 1;
  l.e.className = "lb md";
  /* r141 (owner video: zoomed out, the cote line gets shorter than its label and the values pile up): the label
     keeps the cote's ends (ca, cb), text and lines; tick (app.js, cotaFit) shows a compact pill with an arrow
     and hides the lines while the cote is shorter on screen than min(.9 x its label, 24 px) (r143) */
  l.ca = A;
  l.cb = B;
  l.ct = t;
  l.cg = G;
  l.cmp = 0;
}
const _dw = new T.Vector3();
function dashWidth() {
  if (!dashLines.length) return;
  const k = (2.5 * Math.tan((cam.fov * Math.PI) / 360)) / Math.max(1, stage.clientHeight);
  for (const l of dashLines)
    for (const m of l.ds) {
      const r = Math.max(0.02, m.getWorldPosition(_dw).distanceTo(cam.position) * k);
      m.scale.x = m.scale.z = r;
    }
}
/* Pink segment marking the length to be found; visible only during the first 5 s of each scene (pinkStep). No text. */
function pink(a, b, w, sa, sb) {
  const m = new T.MeshBasicMaterial({
      color: 0xff4fa3,
      transparent: true,
      opacity: 0,
      depthTest: false,
      depthWrite: false,
      fog: false
    }),
    g = new T.Group(),
    d = b.clone().sub(a),
    len = d.length(),
    dn = d.clone().normalize(),
    qn = new T.Quaternion().setFromUnitVectors(vec3(0, 1, 0), dn);
  /* The pink segment is DASHED and is drawn / faded out TWICE within the same 5 s (pinkStep: 2 cycles of 2.5 s = draw a->b 1.1 s, hold .6 s, fade .8 s). One InstancedMesh of N unit cylinders (N = len / (12 w), 8..30), each scaled along its axis by the draw progress; the end balls appear with the first dash (a) and when the draw reaches b. Reduced motion: complete dashed line for 5 s, no animation. */
  const N = Math.max(8, Math.min(30, Math.round(len / (12 * w)))),
    dl = (0.58 * len) / N,
    pt = (len - dl) / (N - 1),
    im = new T.InstancedMesh(new T.CylinderGeometry(w, w, 1, 8), m, N);
  im.frustumCulled = false;
  g.add(im);
  const M4 = new T.Matrix4(),
    P3 = new T.Vector3(),
    S3 = new T.Vector3(),
    ends = [];
  const set = p => {
    for (let k = 0; k < N; k++) {
      const f = Math.max(0, Math.min(1, p * N - k));
      P3.copy(a).addScaledVector(dn, k * pt + (dl * f) / 2);
      S3.set(1, Math.max(1e-4, dl * f), 1);
      M4.compose(P3, qn, S3);
      im.setMatrixAt(k, M4);
    }
    im.instanceMatrix.needsUpdate = true;
    ends[0].visible = p > 0;
    ends[1].visible = p >= 1;
  };
  [
    [a, sa],
    [b, sb]
  ].forEach(q => {
    const e = new T.Mesh(new T.SphereGeometry(q[1] || 1.9 * w, 10, 8), m);
    e.position.copy(q[0]);
    g.add(e);
    ends.push(e);
  });
  g.children.forEach(o => (o.renderOrder = 999));
  set(0);
  world.add(g);
  /* Pink "?" beside the middle of the segment, same 5 s and fade */
  label(a.clone().add(b).multiplyScalar(0.5), "?");
  const q = labels[labels.length - 1];
  q.q = 1;
  q.e.className = "lb qm";
  q.e.style.display = "none";
  pinkMark = { g, m, q: q.e, t0: null, off: 0, set };
}
function label(p, t) {
  const e = document.createElement("div");
  e.className = "lb";
  e.textContent = t;
  labelsEl.appendChild(e);
  const o = { p, e };
  labels.push(o);
  return o;
}
const HORIZON = 0xbccfd9;
const makeRng = q => () => (q = (q * 16807) % 2147483647) / 2147483647;
const dot = (x, X, Y, c, w, h) => {
  x.fillStyle = c;
  x.fillRect(X | 0, Y | 0, w || 1, h || 1);
};
function tex(w, h, fn, seed, o) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  fn(c.getContext("2d"), makeRng(seed || 1), w, h);
  const t = new T.CanvasTexture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.magFilter = o && o.lin ? T.LinearFilter : T.NearestFilter;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.anisotropy = AN;
  return t;
}
/* Clones are shared per (base,repeat) within one build (texCache is emptied in build()) so equal repeats upload once and mergeStatic can group them */
let texCache = new Map();
const texRepeat = (b, rx, ry) => {
  const k = b.uuid + "|" + rx + "|" + ry;
  let t = texCache.get(k);
  if (!t) {
    t = b.clone();
    t.needsUpdate = true;
    t.repeat.set(rx, ry);
    texCache.set(k, t);
  }
  return t;
};
const matT = (c, m) => new T.MeshLambertMaterial({ color: c, map: m });
/* Wrap lighting on PERSON materials only (cheap subsurface look). three r128 Lambert lights per vertex: in lights_lambert_vertex every "vLightFront += saturate(dotNL)*directLightColor_Diffuse" (point, spot, directional) becomes a wrapped term wr=saturate((dotNL+w)/(1+w)) with a warm tint on the extra band (wr-saturate(dotNL)). Hemisphere light untouched. WR.value = w (0.25-0.35); WARM_SKIN / WARM_CLOTH = tint of the terminator band. Falls back to the plain material if the chunk text does not match (WRAP_OK). Own onBeforeCompile (overrides the global one), so it sets uRQ/uRQL itself. mat/matT stay global and unwrapped; person() shadows them locally. */
const WR = { value: 0.3 },
  WARM_SKIN = { value: vec3(1, 0.66, 0.52) },
  WARM_CLOTH = { value: vec3(1, 0.9, 0.84) },
  WRX = /vLightFront\s*\+=\s*saturate\(\s*dotNL\s*\)\s*\*\s*directLightColor_Diffuse\s*;/g,
  WRAP_OK = (T.ShaderChunk.lights_lambert_vertex.match(WRX) || []).length === 3,
  WRC = WRAP_OK
    ? T.ShaderChunk.lights_lambert_vertex.replace(
        WRX,
        () =>
          "{float wr=saturate((dotNL+uWr)/(1.0+uWr));vLightFront+=wr*directLightColor_Diffuse*mix(vec3(1.0),uWarm,clamp((wr-saturate(dotNL))*2.5,0.0,1.0));}"
      )
    : "";
function wrapHook(mt, warm) {
  if (!WRAP_OK) return mt;
  mt.onBeforeCompile = sh => {
    sh.uniforms.uRQ = retroOn;
    sh.uniforms.uRQL = retroLevels;
    sh.uniforms.uWr = WR;
    sh.uniforms.uWarm = warm;
    sh.vertexShader =
      "uniform float uWr;\nuniform vec3 uWarm;\n" +
      sh.vertexShader.replace("#include <lights_lambert_vertex>", WRC);
  };
  return mt;
}
const hs = (i, j) => {
  const n = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return n - Math.floor(n);
};
const vn = (x, z) => {
  const i = Math.floor(x),
    j = Math.floor(z),
    fx = x - i,
    fz = z - j,
    u = fx * fx * (3 - 2 * fx),
    v = fz * fz * (3 - 2 * fz);
  return (
    hs(i, j) * (1 - u) * (1 - v) +
    hs(i + 1, j) * u * (1 - v) +
    hs(i, j + 1) * (1 - u) * v +
    hs(i + 1, j + 1) * u * v
  );
};
const sm = (a, b, x) => {
  x = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
