mgSet(DEFAULT_MODE);
function setScene(i) {
  tourStop();
  const d = CARDS[i];
  document.querySelectorAll("#tabs button.btn").forEach(b => {
    const a = +b.dataset.s === i;
    b.classList.toggle("on", a);
    b.setAttribute("aria-selected", a);
    b.tabIndex = a ? 0 : -1;
  });
  document.getElementById("panel").setAttribute("aria-labelledby", "tab-" + i);
  document.title = d.title.replace(/^\d+ · /, "") + " · Mesurar indirectament";
  document.getElementById("cap").innerHTML = d.cap;
  canvas.setAttribute("aria-label", "Dibuix 3D interactiu · " + d.title);
  /* r147: tab 0 (index 6) has no Tour / Mides; its card holds the steps (semCard) and the stage may show the 2D scheme */
  tbn.style.display = SHOW_TOUR && i !== 6 ? "block" : "none";
  mbn.style.display = SHOW_MIDES && i !== 6 ? "block" : "none";
  stage.classList.remove("flat");
  semStep = 0;
  pqbn.style.display = "none";
  document.getElementById("mission").scrollTop = 0;
  if (i === 6) semCard();
  else document.getElementById("mission").innerHTML =
    "<h2>" +
    d.title +
    "</h2><ul>" +
    d
      .giv()
      .filter(Boolean)
      .map(g => "<li>" + fmtCard(g, i == 1) + "</li>")
      .join("") +
    "</ul>" +
    (d.hyp ? '<p class="hyp">' + d.hyp + "</p>" : "") +
    '<p class="ask">' +
    d.ask +
    "</p>";
  const my = ++buildToken;
  if (!goal) {
    build(i, d);
    return;
  }
  requestAnimationFrame(() =>
    setTimeout(() => {
      if (my === buildToken) build(i, d);
    }, 0)
  );
}
/* Text and tabs are painted first; the heavy 3D build runs one frame later (stale builds are dropped) */
let buildToken = 0;
function build(i, d) {
  sceneIdx = i;
  retroLevels.value = RETRO_LEVELS_DAY;
  lampPos = null;
  hemi.intensity = 0.62;
  hemi.color.set(0xc4d9ee);
  hemi.groundColor.set(0x6c6a3e);
  sun.intensity = 1.05;
  sun.color.set(0xffe2b0);
  skyGroup.children[0].material.color.set(0xffffff);
  skyGroup.children[0].material.map = tSk;
  cmV.forEach(m => m.color.set(0xffffff));
  cmC.color.set(0xffffff);
  shadowOpacity = i == 2 ? 0.2 : 0.38;
  wetMats = [];
  skyGroup.children.forEach(c => (c.visible = true));
  world.traverse(o => {
    if (o.skeleton) o.skeleton.dispose();
    if (o.geometry) o.geometry.dispose();
    if (o.material)
      [].concat(o.material).forEach(m => {
        if (m.map) m.map.dispose();
        m.dispose();
      });
  });
  if (mirror) mirror.rt.dispose();
  mirror = null;
  eyePerson = null;
  walk1 = null;
  walk2 = null;
  walk3 = null;
  poles = [];
  idleState = null;
  zoomEye = null;
  texCache = new Map();
  occluders = [];
  XF = null;
  RK = []; /* rocks registered by rock(): okz() reads them; a stale list moved tab 1's forest and meadow after other tabs */
  seed = 1; /* rnd() starts every build from the same state, as on a fresh load */
  flowerList = [];
  flowerMeshes = [];
  fountainSpray = null;
  pinkMark = null;
  sightLine = null;
  dashLines = [];
  midesG = [];
  midesSet(0);
  sem = null;
  sheepAnim = [];
  ducks = [];
  mothState = null;
  world.clear();
  world.rotation.z = 0;
  labelsEl.innerHTML = "";
  labels = [];
  aoList = [];
  dampList = [];
  LV = nlv();
  LVo = nlv();
  LVt = nlv();
  LVS = 0;
  skyFollow.children.forEach(o => o.material.dispose());
  skyFollow.clear();
  lastView = d.build();
  setView(lastView);
  if (!lampPos) sunLight();
  if (d.after) d.after();
  flushFlowers();
  flushAO();
  flushDamp();
  flushLeaves();
  mergeStatic();
  redraw = 2;
  sceneFade();
}
/* r125-r126 (owner): every scene fades in over 2 s with opacity = sqrt(t / 2) (t in s, 0..2): 50 % at 0.5 s, 71 % at 1 s.
   Canvas + labels only (the Tour and Mides buttons stay). Starts on the 2nd frame after build (the first render, with
   shader compiles, lands before). Reduced motion: no fade. A newer build cancels a running fade (fadeTok). */
let fadeTok = 0;
function sceneFade() {
  const E = [canvas, labelsEl],
    my = ++fadeTok;
  if (reducedMotion.matches) {
    E.forEach(e => (e.style.opacity = ""));
    return;
  }
  E.forEach(e => (e.style.opacity = "0"));
  let t0 = null;
  const step = ts => {
    if (my !== fadeTok) return;
    if (t0 === null) t0 = ts;
    const u = Math.min(1, (ts - t0) / 2000),
      o = Math.sqrt(u);
    E.forEach(e => (e.style.opacity = u < 1 ? o.toFixed(3) : ""));
    if (u < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(() => requestAnimationFrame(step));
}
window.addEventListener("hashchange", () => {
  const s = readHash();
  setScene(s === null || (s === 6 && !SHOW_EX0) ? sceneIdx : s); /* tab 0 only with ?initial_example=1, as on load */
});
document.getElementById("tabs").addEventListener("click", e => {
  const b = e.target.closest("button");
  if (b) {
    const n = +b.dataset.s,
      h = SLUGS[n] + "-" + "abc"[variant];
    if (location.hash.slice(1) === h) setScene(n);
    else location.hash = h;
  }
});

document.getElementById("tabs").addEventListener("keydown", e => {
  const B = [...document.querySelectorAll("#tabs button.btn")].filter(b => b.offsetParent) /* r147: tab 0 only when shown */,
    i = B.indexOf(document.activeElement);
  if (i < 0) return;
  const j =
    e.key === "ArrowRight"
      ? (i + 1) % B.length
      : e.key === "ArrowLeft"
        ? (i + B.length - 1) % B.length
        : e.key === "Home"
          ? 0
          : e.key === "End"
            ? B.length - 1
            : -1;
  if (j < 0) return;
  e.preventDefault();
  B[j].focus();
  B[j].click();
});
/* "Tour" button: camera flies through the stops of the scene (v.tour = [az,el,r,tx,ty,tz,travel s,hold s,exact]) and HOLDS still at each one (maths: right angles, parallels, alignments, equal angles; NEVER a plan/top-down view nor a flat orthogonal elevation: the pupils must draw the 2D scheme themselves), then returns home; ~20-27 s. Any user input stops it where it is. */
/* r119-r120 "Mides" button (top right, mirror of Tour; shown only with ?mides=1, see the flags below): toggles the cotes
   and keeps the pink "?" mark on the unknown while on (owner N2). Off at every scene change (owner C1: build calls
   midesSet(0)); it may stay on during the Tour (C2). */
const mbn = document.getElementById("mb");
/* Mides labels (owner A2): each visible .lb.md label takes the first free spot among its own place and 10 neighbours
   (one label height up/down, 0.6 width left/right, then 2 heights) so it never covers a label already placed (letters
   A-D/P, the pink "?", earlier cote labels); none free = it stays put. Screen pixels. */
function midesLabels() {
  const R = [],
    hit = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
  for (const l of labels) {
    if (!l.vis || l.md) continue;
    const ew = l.e.offsetWidth,
      eh = l.e.offsetHeight,
      x = l.q ? l.sx + 10 : l.sx - ew / 2,
      y = l.q ? l.sy - eh / 2 : l.sy - 1.1 * eh;
    R.push([x, y, x + ew, y + eh]);
  }
  for (const l of labels) {
    if (!l.vis || !l.md) continue;
    const ew = l.e.offsetWidth + 4,
      eh = l.e.offsetHeight + 2;
    const x0 = l.sx - ew / 2,
      y0 = l.sy - 1.1 * eh,
      C = [[0, 0], [0, -1], [0, 1], [-0.6, 0], [0.6, 0], [-0.6, -1], [0.6, -1], [-0.6, 1], [0.6, 1], [0, -2], [0, 2]];
    let x = x0,
      y = y0;
    for (const [cx, cy] of C) {
      const tx = x0 + cx * ew,
        ty = y0 + cy * eh;
      if (!R.some(r => hit(r, [tx, ty, tx + ew, ty + eh]))) {
        x = tx;
        y = ty;
        break;
      }
    }
    R.push([x, y, x + ew, y + eh]);
    if (x !== x0 || y !== y0) l.e.style.transform = "translate(" + (x + 2) + "px," + y + "px)";
  }
}
/* r141 (owner): a cote too small on screen to be read becomes a compact pill (an arrow, no value, no lines): compact
   when its screen length < min(.9 x the full label width, 24 px) (r143: short cotes like the 82 cm stake shadow or the 4-span wall shadow could never reach .9 x at any zoom), full again above min(1.05 x, 27 px) (no flicker at the limit). The full
   width is measured while the label shows its value. Returns 1 when a cote changed (one more redraw). */
const _ca = new T.Vector3(),
  _cb = new T.Vector3();
function cotaFit(l, w, h) {
  if (!l.ca) return 0;
  const a = world.localToWorld(_ca.copy(l.ca)).project(cam),
    b = world.localToWorld(_cb.copy(l.cb)).project(cam);
  let c = l.cmp;
  if (!l.cmp && l.e.offsetWidth) l.fw = l.e.offsetWidth;
  if (a.z < 1 && b.z < 1 && l.fw) {
    const s = Math.hypot(((a.x - b.x) * w) / 2, ((a.y - b.y) * h) / 2);
    l.sl = s;
    c = l.cmp ? (s < Math.min(1.05 * l.fw, 27) ? 1 : 0) : s < Math.min(0.9 * l.fw, 24) ? 1 : 0;
  }
  let ch = 0;
  if (c !== l.cmp) {
    l.cmp = c;
    l.e.textContent = c ? "\u2194" : l.ct;
    l.e.classList.toggle("mc", !!c);
  }
  for (const g of l.cg)
    if (g.visible === !!c) {
      g.visible = !c;
      ch = 1;
    }
  return ch;
}
function midesSet(v) {
  midesOn = v ? 1 : 0;
  mbn.classList.toggle("on", !!midesOn);
  mbn.setAttribute("aria-pressed", midesOn ? "true" : "false");
  midesG.forEach(g => (g.visible = !!midesOn));
  if (pinkMark) {
    if (midesOn) {
      pinkMark.g.visible = true;
      pinkMark.set(1);
      pinkMark.m.opacity = 1;
      pinkMark.q.style.visibility = "";
      pinkMark.q.style.opacity = 1;
    } else if (pinkMark.off) {
      pinkMark.g.visible = false;
      pinkMark.q.style.visibility = "hidden";
    }
  }
  pqUpd();
  redraw = Math.max(redraw, 2);
}
mbn.addEventListener("click", () => midesSet(!midesOn));
/* "?" button (bottom left of the stage): replays the pink target mark once it has faded; hidden while it shows, with Mides on and in tab 0 */
const pqbn = document.getElementById("pq");
function pqUpd() {
  pqbn.style.display = pinkMark && pinkMark.off && !midesOn && sceneIdx !== 6 ? "block" : "none";
}
pqbn.addEventListener("click", () => {
  if (!pinkMark || midesOn) return;
  pinkMark.off = 0;
  pinkMark.t0 = performance.now() - PINK_WAIT * 1000; /* no initial wait: the line starts drawing at once */
  pinkMark.g.visible = true;
  pinkMark.q.style.visibility = "";
  pqbn.style.display = "none";
  redraw = Math.max(redraw, 2);
});
if (SHOW_INDEX) document.querySelector(".top .idx").style.display = "block"; /* r130 */
if (SHOW_EX0) document.getElementById("tab-6").style.display = "block"; /* r146-r147: tab 0 (worked example) */
/* r124: Tour / Mides are hidden by CSS until setScene shows them (no flash before the scripts load) */
const tbn = document.getElementById("tb"),
  tpn = document.getElementById("tp"),
  tpf = tpn.querySelector(".fg"),
  TPC = 2 * Math.PI * 8;
if (!SHOW_TOUR) tpn.style.display = "none";
function tpSet(u) {
  tpf.setAttribute("stroke-dasharray", (Math.min(1, Math.max(0, u)) * TPC).toFixed(2) + " " + TPC.toFixed(2));
}
/* The pink line and its "?" start PINK_WAIT = 2 s after the scene opens; the window is PINK_TOTAL = 5 + PINK_WAIT = 7 s (2 cycles of 2.5 s after the wait), so everything keyed to the end of the pink mark (walkers with pre:, idle bursts, pinkMark.off) is simply 2 s later. */
const PINK_WAIT = 2,
  PINK_TOTAL = 5 + PINK_WAIT;
function pinkStep() {
  if (!pinkMark || pinkMark.off || midesOn) return;
  if (pinkMark.t0 === null) pinkMark.t0 = performance.now();
  const t = (performance.now() - pinkMark.t0) / 1000;
  if (t >= PINK_TOTAL) {
    pinkMark.g.visible = false;
    pinkMark.q.style.visibility = "hidden";
    pinkMark.off = 1;
    pqUpd();
    redraw = Math.max(redraw, 2);
    return;
  }
  {
    let p = 0,
      op = 0;
    if (t >= PINK_WAIT) {
      p = 1;
      op = 1;
      if (!reducedMotion.matches) {
        const u = ((t - PINK_WAIT) % 2.5) / 2.5;
        p = Math.min(1, u / 0.45);
        op = u < 0.7 ? 1 : Math.max(0, 1 - (u - 0.7) / 0.3);
      }
    }
    /* Dashed line, drawn and faded twice */ pinkMark.set(p);
    pinkMark.m.opacity = op;
    pinkMark.q.style.opacity = op * Math.max(0, Math.min(1, (p - 0.5) * 2));
  }
  redraw = Math.max(redraw, 1);
}
function tourStop() {
  if (!tourRun) return;
  tourRun = null;
  if (goal) goal.low = 0;
  tpn.style.display = "none";
  tbn.classList.remove("on");
  tbn.setAttribute("aria-pressed", "false");
}
function tourStep() {
  if (!tourRun) return;
  goal.lk = 0;
  const t = (performance.now() - tourRun.t0) / 1000,
    K = tourRun.k,
    F = ["az", "el", "r", "tx", "ty", "tz"];
  tpSet(t / tourRun.T);
  if (t >= tourRun.T) {
    F.forEach(f => {
      cur[f] = goal[f] = K[K.length - 1][f];
    });
    goal.lk = home.lk;
    goal.low = 0;
    tourStop();
    tpSet(1);
    tpn.style.display = "block";
    setTimeout(() => {
      if (!tourRun) tpn.style.display = "none";
    }, 600);
    redraw = 2;
    return;
  }
  let a = 0,
    i = 1;
  while (i < K.length - 1 && a + K[i].d + K[i].w <= t) {
    a += K[i].d + K[i].w;
    i++;
  }
  goal.low = K[i].low || K[i - 1].low ? 1 : 0; /* exact eye stops (and the glide out of them) may go below 1.2 m */
  const u = Math.min(1, Math.max(0, (t - a) / K[i].d)),
    e = u * u * (3 - 2 * u); /* u stays 1 while t is inside the hold of key i */
  F.forEach(f => {
    cur[f] = goal[f] = K[i - 1][f] + (K[i][f] - K[i - 1][f]) * e;
  });
  redraw = 2;
}
tbn.addEventListener("click", () => {
  if (tourRun) {
    tourStop();
    return;
  }
  if (!tourStops.length) return;
  /* r116 (owner, G1): the Tour shows the finished scene: every figure still acting jumps to its final pose (as under
     reduced motion; walkEnd runs fin, which plants the poles / completes the chalk mark) */
  [walk1, walk2, walk3].forEach(q => {
    if (q && !q.done) walkEnd(q);
  });
  /* The Tour always starts from the initial (home) view; if the camera is elsewhere it first glides there in 1.2 s */
  const away = ["az", "el", "r", "tx", "ty", "tz"].some(f => Math.abs(cur[f] - home[f]) > 1e-3),
    k = [Object.assign({}, cur, { d: 0, w: 0 })].concat(
      away ? [Object.assign({}, home, { d: 1.2, w: 0 })] : [],
      tourStops,
      [Object.assign({}, home, { d: tourReturn, w: 0 })]
    );
  tourRun = { t0: performance.now(), k, T: k.reduce((s, x) => s + x.d + x.w, 0) };
  tbn.classList.add("on");
  tbn.setAttribute("aria-pressed", "true");
  tpSet(0);
  {
    /* progress pie right of the Tour button */
    tpn.style.left = tbn.offsetLeft + tbn.offsetWidth + 8 + "px";
    tpn.style.top = "10px";
  }
  tpn.style.display = "block";
  redraw = 2;
});
/* Look up. The orbit camera keeps el >= .03 (never below the horizon), so when el is at its minimum further "down" input (drag up, ArrowDown) raises goal.lk instead: the view pitches up by lk (max LK, 74 deg) with the camera position unchanged; the opposite input lowers lk first. Needed to see the sun (50-60 deg up). Tour and reset set lk to 0. */
const LK = 1.3;
function tilt(d) {
  if (d < 0) {
    const e = Math.max(0.03, goal.el + d);
    d -= e - goal.el;
    goal.el = e;
    goal.lk = Math.min(LK, goal.lk - d);
  } else {
    const t = Math.min(goal.lk, d);
    goal.lk -= t;
    goal.el = Math.min(1.52, goal.el + d - t);
  }
}
/* Key I on the canvas toggles a read-out of the current view, to pick the initial angle of each scene by eye. Shows tab, variant, az, el (rad) and f = r / home r (aspect- and variant-independent: put r = v.r*f in the scene builder; the Tour/home view uses it). Copia puts the line on the clipboard. It reads goal (where the camera settles). lk is shown only if the view is pitched up (home has lk 0). */
const vin = document.getElementById("viewinfo"),
  vinS = vin.firstChild,
  vinB = vin.lastChild;
const vq = /[?&]vista(&|$|=)/;
let vinOn = vq.test(location.search) || /vista/.test(location.hash),
  vinT = "";
try {
  if (!vinOn && window.parent !== window && vq.test(window.parent.location.search)) vinOn = true;
} catch (_) {} /* Also ?vista on the parent page when this page is inside an iframe (same origin) */
if (vinOn)
  vin.style.display =
    "flex"; /* URL ?vista (before the #) shows the read-out from the start, for phones (no keyboard) */
function vinUpd() {
  if (!vinOn || !goal || !home) return;
  const P = Math.PI * 2,
    az = goal.az - P * Math.round(goal.az / P),
    f = goal.r / home.r,
    tab = [1, 2, 3, 5, 4, 6, 0][sceneIdx],
    t =
      "escena " +
      tab +
      " (" +
      SLUGS[sceneIdx] +
      "-" +
      "abc"[variant] +
      ")  az=" +
      az.toFixed(3) +
      "  el=" +
      goal.el.toFixed(3) +
      "  f=" +
      f.toFixed(3) +
      "  (r=" +
      (goal.r / aspectK).toFixed(2) +
      ")" +
      (goal.lk > 0.01 ? "  lk=" + goal.lk.toFixed(2) : "");
  if (t !== vinT) {
    vinT = t;
    vinS.textContent = t;
  }
}
/* Long-press (0.7 s) on the Tour button toggles the read-out: works on phones whatever the URL; the click that ends the long-press does not start the Tour */
let lpT = 0,
  lpD = 0;
tbn.addEventListener("pointerdown", () => {
  lpD = 0;
  clearTimeout(lpT);
  lpT = setTimeout(() => {
    lpD = 1;
    vinOn = !vinOn;
    vin.style.display = vinOn ? "flex" : "none";
    vinUpd();
  }, 700);
});
["pointerup", "pointerleave", "pointercancel"].forEach(t => tbn.addEventListener(t, () => clearTimeout(lpT)));
tbn.addEventListener(
  "click",
  e => {
    if (lpD) {
      lpD = 0;
      e.stopImmediatePropagation();
    }
  },
  true
);
vinB.addEventListener("click", () => {
  let ok = false;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(vinT);
      ok = true;
    }
  } catch (_) {}
  if (!ok) {
    const rg = document.createRange();
    rg.selectNodeContents(vinS);
    const sl = getSelection();
    sl.removeAllRanges();
    sl.addRange(rg);
    try {
      document.execCommand("copy");
    } catch (_) {}
  }
  vinB.textContent = "Copiat";
  setTimeout(() => {
    vinB.textContent = "Copia";
  }, 1200);
});
const PT = new Map();
let pd = 0,
  lt = 0,
  lx = 0,
  ly = 0,
  mvd = 0;
const cR = r =>
  Math.max(
    sceneIdx == 2 ? 3.5 : sceneIdx == 5 || sceneIdx == 6 ? 4 : sceneIdx < 2 ? 11 : 8, /* r127: 5 = pati (was the thumb scene) */
    Math.min(home ? home.r * 1.6 : 120, r)
  );
canvas.addEventListener("pointerdown", e => {
  tourStop();
  PT.set(e.pointerId, { x: e.clientX, y: e.clientY });
  try {
    canvas.setPointerCapture(e.pointerId);
  } catch (_) {}
  pd = 0;
  if (PT.size === 1) mvd = 0;
});
canvas.addEventListener("pointermove", e => {
  const p = PT.get(e.pointerId);
  if (!p) return;
  const dx = e.clientX - p.x,
    dy = e.clientY - p.y;
  p.x = e.clientX;
  p.y = e.clientY;
  mvd += Math.abs(dx) + Math.abs(dy);
  if (PT.size === 2) {
    const a = [...PT.values()],
      d = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y);
    if (pd && d) goal.r = cR((goal.r * pd) / d);
    pd = d;
    return;
  }
  goal.az -= dx * 0.006;
  tilt(dy * 0.006);
});
const pe = e => {
  if (e.type === "pointerup" && PT.size === 1 && mvd < 8) {
    if (e.timeStamp - lt < 350 && Math.hypot(e.clientX - lx, e.clientY - ly) < 30) {
      Object.assign(goal, home);
      redraw = 2;
      lt = 0;
    } else {
      lt = e.timeStamp;
      lx = e.clientX;
      ly = e.clientY;
    }
  }
  PT.delete(e.pointerId);
  pd = 0;
  if (!PT.size) snap();
};
canvas.addEventListener("pointerup", pe);
canvas.addEventListener("pointercancel", pe);
const zs = f => {
  tourStop();
  goal.r = cR(goal.r * f);
  redraw = 2;
  if (f < 1) snap();
};
document.getElementById("zi").onclick = () => zs(0.75);
document.getElementById("zo").onclick = () => zs(1.33);
canvas.addEventListener(
  "wheel",
  e => {
    e.preventDefault();
    tourStop();
    goal.r = cR(goal.r * (1 + Math.sign(e.deltaY) * 0.1));
    if (e.deltaY < 0) snap();
  },
  { passive: false }
);

function snap() {
  if (!zoomEye || !zoomEye.eye || goal.r > 6) return;
  const P2 = Math.PI * 2,
    t = Math.PI / 2 + Math.round((goal.az - Math.PI / 2) / P2) * P2;
  if (Math.abs(goal.az - t) < 0.3 && Math.abs(goal.el - zoomEye.eye[0]) < 0.14) {
    goal.az = t;
    goal.el = zoomEye.eye[0];
    goal.r = zoomEye.eye[1];
    redraw = 2;
  }
}
canvas.addEventListener("keydown", e => {
  tourStop();
  const k = e.key;
  let h = true;
  if (k === "ArrowLeft") goal.az += 0.1;
  else if (k === "ArrowRight") goal.az -= 0.1;
  else if (k === "ArrowUp") tilt(0.05);
  else if (k === "ArrowDown") tilt(-0.05);
  else if (k === "+" || k === "=") zs(0.75);
  else if (k === "-" || k === "_") zs(1.33);
  else if (k === "0" || k === "Home") Object.assign(goal, home);
  else if (k === "i" || k === "I") {
    vinOn = !vinOn;
    vin.style.display = vinOn ? "flex" : "none";
    vinUpd();
  } else h = false;
  if (h) {
    e.preventDefault();
    redraw = 2;
  }
});
function resize() {
  const w = stage.clientWidth,
    h = stage.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  cam.aspect = w / h;
  cam.updateProjectionMatrix();
  redraw = 2;
  const nk = Math.min(1.5, Math.max(1, Math.sqrt(1.6 / (w / h))));
  /* Only the camera follows a change of aspect (window dragged, phone turned): the scene is NOT rebuilt, so the
     walk, the pink mark and the animations go on. At home it moves to the new home; elsewhere it keeps its angle. */
  if (Math.abs(nk - aspectK) > 0.05) {
    const old = aspectK;
    aspectK = nk;
    if (home && lastView) {
      const atHome = ["az", "el", "r", "tx", "ty", "tz"].every(f => Math.abs(goal[f] - home[f]) < 1e-3),
        g0 = Object.assign({}, goal);
      tourStop();
      setView(lastView);
      if (!atHome) Object.assign(goal, g0, { r: (g0.r * nk) / old });
    }
  }
}
window.addEventListener("resize", resize);
if (window.ResizeObserver) new ResizeObserver(resize).observe(stage);
/* Landscape: the whole stage (16:10) must fit in the viewport below the tabs and caption; the panel gets a max-width instead of changing the aspect. */
function fitPanel() {
  const pn = document.querySelector(".panel"),
    r = document.documentElement;
  if (innerWidth <= innerHeight) {
    r.style.removeProperty("--pw");
    return;
  }
  const top = pn.getBoundingClientRect().top + scrollY,
    cp = document.getElementById("cap").offsetHeight,
    av = innerHeight - top - cp - 8 - 12 - (innerWidth >= 768 ? 56 : 0); /* r123: floating author footer */
  let pw = Math.max(480, Math.round(av * 1.6) + 8);
  /* projector screens 16:10 / 4:3: shrink the stage so the statement card (min 320 px + 30 px gap) stays beside it */
  const rw = document.querySelector(".row").clientWidth - 350;
  if (rw >= 480 && pw > rw) pw = rw;
  r.style.setProperty("--pw", pw + "px");
}
window.addEventListener("resize", fitPanel);
if (window.ResizeObserver) {
  const fo = new ResizeObserver(fitPanel);
  fo.observe(document.getElementById("cap"));
  fo.observe(document.getElementById("tabs"));
}
if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitPanel);
fitPanel();
/* r148 (owner, PC capture of tab 0 step 5): when the card sits BESIDE the stage, it is never taller than the stage panel
   (cap + 3D): a longer card scrolls inside itself, so the page itself does not scroll. Stacked layout (phones): no limit. */
function cardFit() {
  const pn = document.querySelector(".panel"),
    m = document.getElementById("mission"),
    a = pn.getBoundingClientRect(),
    b = m.getBoundingClientRect(),
    side = b.left >= a.right && Math.abs(b.top - a.top) < 4;
  m.style.maxHeight = side ? a.height + "px" : "";
  m.classList.toggle("fit", side);
  moreUpd();
}
function moreUpd() {
  const m = document.getElementById("mission");
  m.classList.toggle("more", m.classList.contains("fit") && m.scrollHeight - m.clientHeight - m.scrollTop > 4);
}
document.getElementById("mission").addEventListener("scroll", moreUpd, { passive: true });
if (window.MutationObserver) new MutationObserver(moreUpd).observe(document.getElementById("mission"), { childList: true, subtree: true });
window.addEventListener("resize", cardFit);
if (window.ResizeObserver) new ResizeObserver(cardFit).observe(document.querySelector(".panel"));

/* The mirror pass renders ONLY the mirror's footprint. The virtual camera gets a sub-window (setViewOffset) that just covers the projected mirror rectangle; it is drawn into the corner (0,0,w,h) of the fixed 1024x640 RT at up to 2 texels per screen pixel (capped by the RT). Same geometry, same colours as a full-view pass, but frustum culling now drops everything outside that narrow cone, and the fill cost is tiny. Mirror off-screen: pass skipped. Mirror corner behind the camera: full view (old behaviour). */
/* No drawing while the stage is off-screen or the tab is hidden; adaptive pixel ratio (1.5 -> 1 if orbiting is slow) */
let vis = true;
if (window.IntersectionObserver)
  new IntersectionObserver(es => {
    vis = es[es.length - 1].isIntersecting;
    if (vis) redraw = Math.max(redraw, 2);
  }).observe(stage);
const reducedMotion = window.matchMedia ? matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
let pf = 0,
  pn = 0,
  ps = 0;
function perf(now, mv) {
  if (PR <= 1) return;
  if (!mv) {
    pf = 0;
    return;
  }
  if (pf) {
    ps += now - pf;
    pn++;
    if (pn >= 45) {
      if (ps / pn > 42) {
        PR = 1;
        renderer.setPixelRatio(1);
        resize();
      }
      pn = ps = 0;
    }
  }
  pf = now;
}
const _q4 = new T.Vector4();
function mirrorPass() {
  retroOn.value = 0;
  mirrorDraw();
  retroOn.value = 1;
} /* The reflection is rendered clean and dithered once, by the mirror shader */
function mirrorDraw() {
  const M = mirror,
    v = M.vc,
    sw = renderer.domElement.width,
    sh = renderer.domElement.height,
    RW = M.rt.width,
    RH = M.rt.height;
  v.clearViewOffset();
  v.updateProjectionMatrix();
  let x0 = 1 / 0,
    x1 = -1 / 0,
    y0 = 1 / 0,
    y1 = -1 / 0,
    ok = true,
    s = 1,
    t = 1,
    w = RW,
    h = RH;
  for (const c of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1]
  ]) {
    _q4
      .set(c[0] * M.hw, c[1] * M.hh, 0, 1)
      .applyMatrix4(M.m.matrixWorld)
      .applyMatrix4(v.matrixWorldInverse)
      .applyMatrix4(v.projectionMatrix);
    if (_q4.w < 0.01) {
      ok = false;
      break;
    }
    const X = _q4.x / _q4.w,
      Y = _q4.y / _q4.w;
    x0 = Math.min(x0, X);
    x1 = Math.max(x1, X);
    y0 = Math.min(y0, Y);
    y1 = Math.max(y1, Y);
  }
  if (ok) {
    x0 = Math.max(-1, x0 - 0.01);
    x1 = Math.min(1, x1 + 0.01);
    y0 = Math.max(-1, y0 - 0.01);
    y1 = Math.min(1, y1 + 0.01);
    if (x0 >= x1 || y0 >= y1) return;
    const wp = ((x1 - x0) / 2) * sw,
      hp = ((y1 - y0) / 2) * sh,
      q = Math.min(2, (RW - 8) / wp, (RH - 8) / hp),
      fw = sw * q,
      fh = sh * q;
    const ox = Math.floor(((x0 + 1) / 2) * fw) - 2,
      oy = Math.floor(((1 - y1) / 2) * fh) - 2;
    w = Math.min(RW, Math.ceil(wp * q) + 4);
    h = Math.min(RH, Math.ceil(hp * q) + 4);
    v.setViewOffset(fw, fh, ox, oy, w, h);
    s = w / RW;
    t = h / RH;
  }
  M.u
    .set(0.5 * s, 0, 0, 0.5 * s, 0, 0.5 * t, 0, 0.5 * t, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
    .multiply(v.projectionMatrix)
    .multiply(v.matrixWorldInverse)
    .multiply(M.m.matrixWorld);
  M.rt.viewport.set(0, 0, w, h);
  M.rt.scissor.set(0, 0, w, h);
  M.rt.scissorTest = true;
  const pv = pinkMark ? pinkMark.g.visible : 0;
  if (pinkMark) pinkMark.g.visible = false;
  M.m.visible = false;
  skyGroup.position.copy(v.position);
  skyFollow.position.copy(v.position);
  renderer.setRenderTarget(M.rt);
  renderer.render(scene, v);
  renderer.setRenderTarget(null);
  M.m.visible = true;
  if (pinkMark) pinkMark.g.visible = pv;
}
/* Cut-away objects (occluders) now fade out/in over ~.45 s instead of popping. Materials are made transparent only while fading and restored afterwards; visible=false only at alpha 0. */
/* r113: does the segment camera (c) -> target (ex,ey,ez), up to 97 % of its length, cross the box bx = [x0,x1,z0,z1,top]? (slab test; a camera inside the box counts) */
function segHitsBox(c, ex, ey, ez, bx) {
  let t0 = 0,
    t1 = 0.97;
  const lo = [bx[0], 0, bx[2]],
    hi = [bx[1], bx[4], bx[3]],
    p = [c.x, c.y, c.z],
    d = [ex - c.x, ey - c.y, ez - c.z];
  for (let i = 0; i < 3; i++) {
    if (Math.abs(d[i]) < 1e-9) {
      if (p[i] < lo[i] || p[i] > hi[i]) return false;
      continue;
    }
    let a = (lo[i] - p[i]) / d[i],
      b = (hi[i] - p[i]) / d[i];
    if (a > b) [a, b] = [b, a];
    t0 = Math.max(t0, a);
    t1 = Math.min(t1, b);
    if (t0 > t1) return false;
  }
  return true;
}
function occFade(o, tg) {
  if (o.a === undefined) o.a = 1;
  const now = performance.now();
  if (o.a === tg) {
    o.lt = 0;
    return;
  }
  const dt = o.lt ? Math.min(0.1, (now - o.lt) / 1000) : 0.016;
  o.lt = now;
  o.a += Math.sign(tg - o.a) * Math.min(Math.abs(tg - o.a), dt / 0.45);
  redraw = Math.max(redraw, 2);
  if (!o.mt) {
    const S_ = new Set();
    o.ms.forEach(g =>
      g.traverse(c => {
        if (c.isMesh && c.material)
          [].concat(c.material).forEach(m => {
            if (m.isMeshBasicMaterial || m.isMeshLambertMaterial) S_.add(m);
          });
      })
    );
    o.mt = [...S_].map(m => ({ m, t: m.transparent, o: m.opacity }));
  }
  const a = o.a;
  o.mt.forEach(q => {
    if (a >= 1) {
      if (q.m.transparent !== q.t) {
        q.m.transparent = q.t;
        q.m.needsUpdate = true;
      }
      q.m.opacity = q.o;
    } else {
      if (!q.m.transparent) {
        q.m.transparent = true;
        q.m.needsUpdate = true;
      }
      q.m.opacity = q.o * a;
    }
  });
  for (const m of o.ms) m.visible = a > 0.01;
}
function tick() {
  if (!goal || !vis || document.hidden) {
    requestAnimationFrame(tick);
    return;
  }
  let mv = false;
  vinUpd();
  tourStep();
  pinkStep();
  walkStep();
  idStep();
  if (sceneIdx == 6) {
    semTick();
    goal.az = Math.min(1.25, Math.max(-1.25, goal.az)); /* tab 0: stay on the street side of the houses */
  }
  if (fountainSpray && reducedMotion.matches && !fountainSpray.s) {
    updSpray(1.2);
    fountainSpray.s = 1;
    redraw = Math.max(redraw, 1);
  }
  if ((sceneIdx < 3 || sceneIdx == 4 || ducks.length) && !reducedMotion.matches) {
    const tm = (performance.now() - T_START) / 1000,
      st = Math.floor(tm * 15);
    if (st !== lastT) {
      lastT = st;
      const dt = Math.min(0.25, tm - lastTm);
      lastTm = tm;
      animTime.value = tm;
      if (sceneIdx != 4) updCl(tm);
      if (fountainSpray) updSpray(tm);
      if (sceneIdx < 3) redraw = Math.max(redraw, 1);
      if (sheepAnim.length) updSheep(dt, tm);
      if (mothState && updMoth(tm, dt)) redraw = Math.max(redraw, 1);
      if (ducks.length && updDucks(tm)) redraw = Math.max(redraw, 1);
    }
  }
  if (sceneIdx == 3 && !reducedMotion.matches) {
    const tc = (performance.now() - T_START) / 1000,
      sc2 = Math.floor(tc * 2);
    if (sc2 !== lastC) {
      lastC = sc2;
      updCl(tc);
      redraw = Math.max(redraw, 1);
    }
  }
  for (const k of ["az", "el", "r", "tx", "ty", "tz", "lk"]) {
    const df = goal[k] - cur[k];
    if (Math.abs(df) > 1e-3) {
      cur[k] += df * 0.1;
      mv = true;
    } else cur[k] = goal[k];
  }
  if (mv || redraw > 0) {
    perf(performance.now(), mv);
    redraw = Math.max(0, redraw - 1);
    const ce = Math.cos(cur.el);
    let ex = cur.tx,
      ey = cur.ty,
      ez = cur.tz;
    if (zoomEye) {
      let w = Math.min(1, Math.max(0, (zoomEye.r0 - cur.r) / (zoomEye.r0 - zoomEye.r1)));
      w = w * w * (3 - 2 * w);
      ex += (zoomEye.p[0] - ex) * w;
      ey += (zoomEye.p[1] - ey) * w;
      ez += (zoomEye.p[2] - ez) * w;
    }
    cam.position.set(
      ex + cur.r * ce * Math.sin(cur.az),
      ey + cur.r * Math.sin(cur.el),
      ez + cur.r * ce * Math.cos(cur.az)
    );
    {
      const th = world.rotation.z,
        ct = Math.cos(th),
        ly = cam.position.y * ct - cam.position.x * Math.sin(th);
      const mY = goal.low ? 0.3 : 1.2; /* r116: 0.3 m only on exact Tour eye stops (pole sun ray, tab 1) */
      if (ly < mY) cam.position.y += (mY - ly) / ct;
    }
    cam.lookAt(ex, ey, ez);
    if (cur.lk) cam.rotateX(cur.lk);
    cam.updateMatrixWorld();
    if (occluders.length) {
      const cp = cam.position,
        dx = ex - cp.x,
        dz = ez - cp.z,
        L2 = dx * dx + dz * dz || 1;
      for (const o of occluders) {
        let h;
        if (o.n) h = Math.hypot(cp.x - o.x, cp.y - o.y, cp.z - o.z) < o.rho;
        else if (o.bx) h = segHitsBox(cp, ex, ey, ez, o.bx);
        else {
          const q = ((o.x - cp.x) * dx + (o.z - cp.z) * dz) / L2;
          h =
            q > -0.05 &&
            q < 0.97 &&
            Math.hypot(cp.x + dx * q - o.x, cp.z + dz * q - o.z) < o.rho + 9 &&
            cp.y + (ey - cp.y) * q < (o.hh || 1e9);
        }
        occFade(o, h ? 0 : 1);
      }
    }
    if (eyePerson) eyePerson.visible = cam.position.distanceTo(eyePerson.position) > 2.2;
    if (sightLine)
      sightLine.g.visible =
        cam.position.distanceTo(sightLine.p) > 4 && !(sightLine.p2 && cam.position.distanceTo(sightLine.p2) < 4);
    dashWidth();
    if (mirror) {
      const v = mirror.vc,
        p = cam.position,
        dr = new T.Vector3(),
        up = new T.Vector3(0, 1, 0).transformDirection(cam.matrixWorld);
      cam.getWorldDirection(dr);
      v.position.set(p.x, 0.08 - p.y, p.z);
      v.up.set(up.x, -up.y, up.z);
      v.lookAt(p.x + dr.x, 0.08 - p.y - dr.y, p.z + dr.z);
      v.aspect = cam.aspect;
      v.updateProjectionMatrix();
      v.updateMatrixWorld();
      v.matrixWorldInverse.copy(v.matrixWorld).invert();
      mirror.m.updateWorldMatrix(true, false);
      mirrorPass();
    }
    skyGroup.position.copy(cam.position);
    skyFollow.position.copy(cam.position);
    if (manga.mode && !(manga.mode === 3 && MIXK[sceneIdx] === 0)) mgDraw(); /* Mix at 0 % = the real Clàssic render */
    else renderer.render(scene, cam);
    const w = stage.clientWidth,
      h = stage.clientHeight;
    for (const l of labels) {
      const v = world.localToWorld(l.p.clone()).project(cam);
      l.vis = 0;
      if (v.z > 1 || l.h || (l.md && !midesOn)) {
        l.e.style.display = "none";
        continue;
      }
      l.e.style.display = "";
      l.vis = 1;
      l.sx = (v.x * 0.5 + 0.5) * w;
      l.sy = (-v.y * 0.5 + 0.5) * h;
      l.e.style.transform =
        "translate(" +
        l.sx +
        "px," +
        l.sy +
        "px) translate(" +
        (l.q ? "10px,-50%" : "-50%,-110%") +
        ")";
    }
    if (midesOn) {
      let ch = 0;
      for (const l of labels) if (l.vis && l.md) ch |= cotaFit(l, w, h);
      if (ch) redraw = Math.max(redraw, 1);
      midesLabels(w, h);
    }
  }
  requestAnimationFrame(tick);
}
const s0 = readHash();
resize();
setScene(s0 === null || (s0 === 6 && !SHOW_EX0) ? (SHOW_EX0 ? 6 : 0) : s0); /* r147: with ?initial_example=1 tab 0 opens first */
tick();
