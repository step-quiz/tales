function proj(p, ox, oz) {
  if (lampPos) {
    const t = lampPos[1] / (lampPos[1] - p[1]),
      X = ox + p[0],
      Z = oz + p[2];
    return [lampPos[0] + (X - lampPos[0]) * t - ox, lampPos[2] + (Z - lampPos[2]) * t - oz];
  }
  return [p[0] - (p[1] * sunDir.x) / sunDir.y, p[2] - (p[1] * sunDir.z) / sunDir.y];
}
function hull(a) {
  a = a.slice().sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  const cr = (o, p, q) => (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]);
  const lo = [],
    up = [];
  for (const p of a) {
    while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop();
    lo.push(p);
  }
  for (const p of a.slice().reverse()) {
    while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop();
    up.push(p);
  }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
/* r128: castVia (set by shadowAt from walker option P.cv) reroutes a walker's per-frame hulls, e.g. to castW in
   scene 6 so the narrator's shadow climbs the wall when she stands next to it. null = plain ground cast. */
let castVia = null;
function cast(pts, x, z) {
  if (castVia) return castVia(pts, x, z);
  shadow(
    hull(pts.map(q => proj(q, x, z))).map(q => [q[0], -q[1]]),
    x,
    z
  );
}
function castPerson(x, z, k, o) {
  k = k || 1;
  o = o || {};
  const sy = o.sy || 1,
    K = a => a.map(p => [p[0] * k, p[1] * k * sy, p[2] * k]);
  /* Hulls are rotation-symmetric (castPerson has no yaw). Legs were two rings offset along x (.1), so a figure facing +-x showed a 16 cm wide leg shadow; torso was a 60 cm circle. Now legs = one 36 cm circle, torso 48-52 cm (hips .24, shoulders+arms .26). */
  cast(K([...ring(0.18, 0, 0, 0, 10), ...ring(0.17, 0.85, 0, 0, 10)]), x, z);
  cast(K([...ring(0.24, 0.88, 0, 0, 10), ...ring(0.26, 1.5, 0, 0, 10)]), x, z);
  cast(
    K(
      o.style === "puff"
        ? [...ring(0.15, 1.6, 0, 0, 8), ...ring(0.15, 1.88, 0, 0, 8)]
        : /* r139 (owner: the head shadow looked like a bottle neck: the dome hull was a cone .24 -> .10 m): a rounded
             head like the mesh (sphere r .12 at 1.68, y x1.1, hair cap to 1.83) */
          [...ring(0.07, 1.56, 0, 0, 8), ...ring(0.11, 1.61, 0, 0, 8), ...ring(0.125, 1.69, 0, 0, 8), ...ring(0.1, 1.78, 0, 0, 8), ...ring(0.045, 1.83, 0, 0, 8)]
    ),
    x,
    z
  );
  if (o.pt) cast(K(o.pt.sh), x, z);
  if (o.cs) cast(K([...ring(0.58, 2.02, 0.1, 0, 14), ...ring(0.3, 2.2, 0.1, 0, 10)]), x, z);
  if (o.hat) cast(K([...ring(0.26, 1.765, 0, 0, 10), ...ring(0.13, 1.86, 0, 0, 8)]), x, z);
}
/* The narrator acts out the statement ONCE per scene build, starting when the pink mark ends (5 s) and ending exactly on the standing pose of r41 (position, yaw, head pitch, legs/arms at 0). Skipped (final pose at once) under prefers-reduced-motion. walker(g,k,o,P): P={x0,z0 start, fy final yaw, moves:[{x,z,v m/s,face?,off?(u)=>[dx,dz],lk?}], pitch?(x,z)=>rad up}; yaw of a move = its heading unless face is given (then moving against the facing = walking backwards); turns on the spot are inserted between moves. lk = head follows pitch() (eyes on the target) during that move, else level. The cast shadow is rebuilt every frame (parallel or central projection, always correct) inside the group walk1.sg; walk1.g and walk1.sg are held out of mergeStatic. */
let walk1 = null,
  walk2 = null,
  walk3 = null,
  poles = [];
/* The two figures act out the statement. walk1 = narrator (person-2), walk2 = companion (person-1, walker(...,{two:1})). Steps {x,z,w:seconds,face,act:"plant"|"look",pl:pole}: wait in place; "plant" = arms hammer, the pole poles[i] drops in at s.t0+.85 (plStep, keyed to the narrator clock); "look" = head scans while she checks the alignment. plEnd() = all poles planted (walkEnd of the narrator, reduced motion). */
/* Carried pole. A poles entry with p.hd={x,z} is a pole the narrator holds in her hand (group child of her arm) until time tp, when she lets go: W.attach keeps the world pose, then it settles upright on p.hd in .3 s and its shadow appears. walkPose() poses the pole while it is in the hand. */
const IQ = new T.Quaternion();
function plStep(t) {
  for (const p of poles) {
    if (p.hd) {
      if (p.done) continue;
      if (p.tp === null || t < p.tp) {
        p.g.visible = true;
        p.s.visible = false;
        p.l.h = 0;
        continue;
      }
      if (!p.rel) {
        p.rel = 1;
        world.attach(p.g);
        p.fp = p.g.position.clone();
        p.fq = p.g.quaternion.clone();
      }
      const u = Math.min(1, (t - p.tp) / 0.3),
        e = u * u * (3 - 2 * u);
      p.g.position.set(p.fp.x + (p.hd.x - p.fp.x) * e, p.fp.y * (1 - e), p.fp.z + (p.hd.z - p.fp.z) * e);
      p.g.quaternion.copy(p.fq).slerp(IQ, e);
      p.s.visible = u >= 1;
      p.l.h = 0;
      continue;
    }
    const u = p.tp === null ? -1 : (t - (p.tp - 0.35)) / 0.35;
    if (u < 0) {
      p.g.visible = false;
      p.s.visible = false;
      p.l.h = 1;
      continue;
    }
    const c = Math.min(1, u);
    p.g.visible = true;
    p.g.position.y = 0.9 * (1 - c * c);
    p.s.visible = u >= 1;
    p.l.h = u < 1 ? 1 : 0;
  }
}
function plEnd() {
  for (const p of poles) {
    if (p.hd) {
      p.done = 1;
      if (!p.rel) {
        p.rel = 1;
        world.add(p.g);
      }
      p.g.position.set(p.hd.x, 0, p.hd.z);
      p.g.quaternion.set(0, 0, 0, 1);
    }
    p.g.visible = true;
    p.s.visible = true;
    p.g.position.y = 0;
    p.l.h = 0;
  }
}
const wrp = a => {
  a %= 6.283185307;
  return a > 3.141592653 ? a - 6.283185307 : a < -3.141592653 ? a + 6.283185307 : a;
};
function shadowAt(x, z, w, o) {
  w = w || walk1;
  o = o || w.o;
  if (w.sy && w.sy < 1) o = Object.assign({}, o, { sy: w.sy });
  const sg = w.sg;
  for (let i = sg.children.length - 1; i >= 0; i--) {
    const c = sg.children[i];
    sg.remove(c);
    c.geometry.dispose();
    c.material.dispose();
  }
  const n = world.children.length;
  castVia = w.cv || null;
  castPerson(x, z, w.k, o);
  castVia = null;
  while (world.children.length > n) sg.add(world.children[n]);
}
/* Spine helpers. SPN = tunables (pelvis yaw = -py x chest gait yaw; pelvis roll pr rad x cos(phase); twist share of the relative twist per segment d (TP/TM/TC); lean share l; counter lateral bend b; chest phase lag rad). Chest cumulative lean and roll equal the r75 U.tr values, so the carried pole (rho = phi - tl) stays vertical; the cumulative chest yaw is .4 tw + .6 tw(lagged) + gaze. */
const SPN = { py: 0.55, pr: 0.03, d: [0, 0.4, 0.6], l: [0.3, 0.3, 0.4], b: [0, 0.02, 0.012], lag: 0.2 };
function spineRest(U) {
  U.tr.rotation.set(0, 0, 0);
  if (U.tm) {
    U.pv.rotation.set(0, 0, 0);
    U.tm.rotation.set(0, 0, 0);
    U.tc.rotation.set(0, 0, 0);
  }
}
function chestYaw(U) {
  return U.tm ? U.pv.rotation.y + U.tr.rotation.y + U.tm.rotation.y + U.tc.rotation.y : U.tr.rotation.y;
}
function addChestYaw(U, d, m) {
  const c = chestYaw(U),
    M = Math.max(m, Math.abs(c)),
    n = Math.max(-M, Math.min(M, c + d));
  (U.tc || U.tr).rotation.y += n - c;
}
/* L = TOTAL chest lean (x), R = total chest roll (z), rg = 0 distributed .. 1 rigid (all on TP, pivot at the hips = r75 behaviour), o = {yg gait yaw, yl lagged gait yaw, gz gaze share, py pelvis yaw, bd cos(phase)*env} */
function setSpine(U, L, R, rg, o) {
  const yg = o.yg || 0,
    gz = o.gz || 0;
  if (!U.tm || rg >= 1) {
    U.tr.rotation.set(L, yg + gz, R);
    if (U.tm) {
      U.pv.rotation.set(0, 0, 0);
      U.tm.rotation.set(0, 0, 0);
      U.tc.rotation.set(0, 0, 0);
    }
    return;
  }
  const py = o.py || 0,
    bd = o.bd || 0,
    pr = SPN.pr * bd,
    D = yg - py,
    DL = (o.yl === undefined ? yg : o.yl) - py,
    rel = R - pr,
    k = 1 - rg,
    l = SPN.l,
    b = SPN.b;
  U.pv.rotation.set(0, k * py, k * pr);
  U.tr.rotation.set(k * l[0] * L + rg * L, k * SPN.d[0] * D + rg * (yg + gz), k * l[0] * rel + rg * R);
  U.tm.rotation.set(k * l[1] * L, k * SPN.d[1] * D, k * (l[1] * rel - b[1] * bd));
  U.tc.rotation.set(k * l[2] * L, k * (SPN.d[2] * DL + gz), k * (l[2] * rel - b[2] * bd));
}
function walkEnd(w) {
  w = w || walk1;
  const g = w.g,
    u = g.U;
  g.position.set(w.fx, 0, w.fz);
  g.rotation.y = w.fy;
  for (const q of [-1, 1]) {
    u.lg[q].rotation.set(0, 0, 0);
    if (u.ag[q]) u.ag[q].rotation.x = 0;
  }
  u.hd.rotation.set(-(w.o.look || 0), 0, 0);
  if (w.gz) {
    w.gz.y.x = 0;
    w.gz.y.v = 0;
  }
  w.sc = null;
  w.ik = null;
  w.st = null;
  w.xo = null;
  if (u.eb) for (const q of [-1, 1]) if (u.eb[q]) u.eb[q].rotation.x = 0;
  if (u.py) u.py.rotation.set(0, 0, 0);
  if (u.pb) u.pb.rotation.set(0, 0, 0);
  if (u.tr) spineRest(u);
  if (u.kn)
    for (const q of [-1, 1]) {
      u.kn[q].rotation.x = 0;
      u.ak[q].rotation.set(0, 0, 0); /* r130: the IK also rolls the ankle (z) */
    }
  if (u.ap) u.ap.position.y = 0.016;
  w.sy = 1;
  shadowAt(w.fx, w.fz, w);
  w.done = 1;
  if (w.fin) w.fin();
  redraw = 2;
}
/* Pseudo-random, per-person gait. Each walker gets a signature G = gait() (stride length, leg/arm amplitude and arm lag, left/right asymmetry, knee flexion, pelvis sway, bob, twist, head noise, jitter sizes) from its OWN clock-seeded generator (makeRng + Math.imul scramble + counter GS; never rnd()/sd, so seeded layouts do not move) and a 256-value noise table G.tb; gn(G,ch,x) = smooth 1-D value noise in [-1,1] on channel ch. In walkPose every random term is multiplied by a window that is 0 at the ends of a segment (ed(u)) or by the move envelope, so every move still ends exactly on its x1,z1 and the final pose of walkEnd is unchanged. Terms: stride length grows with speed; each step (half cycle) has its own amplitude (1 +- sv; sin = 0 at the step borders so it stays continuous); phase jitter; pace wobble (m) and lateral weave (m) along the path; heading wobble; knee flexion in the swing leg (+ ankle); body height is LOWEST at double support (bob = -bb*(1-|cos ph|); before r49 it was highest there); pelvis lateral sway; head/torso/arm micro-noise while standing; head leads body in turns; small foot shuffle in turns. */
let GS = 0;
function gait() {
  const r = makeRng(
    (((Math.imul((performance.now() * 1000) | 0, 2654435761) + Math.imul(++GS, 40503)) >>> 0) % 2147483000) +
      7
  );
  for (let i = 0; i < 6; i++) r();
  const tb = new Float32Array(256);
  for (let i = 0; i < 256; i++) tb[i] = r() * 2 - 1;
  return {
    tb,
    sl: 0.98 + 0.2 * r(),
    A: 0.88 + 0.24 * r(),
    as: (r() - 0.5) * 0.12,
    aa: (r() - 0.5) * 0.2,
    ar: 0.55 + 0.5 * r(),
    lag: 0.1 + 0.25 * r(),
    tw: 0.7 + 0.6 * r(),
    bb: 0.026 + 0.022 * r(),
    sw: 0.012 + 0.016 * r(),
    K: 0.7 + 0.3 * r(),
    sv: 0.05 + 0.06 * r(),
    pj: 0.04 + 0.06 * r(),
    wf: 0.06 + 0.08 * r(),
    wl: 0.03 + 0.05 * r(),
    yw: 0.02 + 0.03 * r(),
    hn: 0.7 + 0.6 * r(),
    tr: 0.88 + 0.24 * r(),
    dr: 0.12 + 0.23 * r(),
    al: 0.3 + 0.3 * r(),
    eb: 0.8 + 0.4 * r(),
    fp: 0.85 + 0.3 * r(),
    zp: 0.85 + 0.3 * r()
  };
}
const gn = (G, c, x) => {
    const i = Math.floor(x),
      f = x - i,
      u = f * f * (3 - 2 * f),
      b = c * 37,
      p = G.tb[(i + b) & 255],
      q = G.tb[(i + 1 + b) & 255];
    return p + (q - p) * u;
  },
  ed = u => SS(u * 5) * SS((1 - u) * 5);
/* Exact critically damped spring (Holden), halflife hl s, state s={x,v}; open-ended targets only (gaze layer), never for exact-ending timelines */
/* Underdamped spring (semi-implicit Euler, substeps so w*dt<=.25) for secondary motion; drive = extra acceleration; no settled() helper (removed, unused) */
function spu(s, tg, f, z, drive, dt) {
  const w = 6.2832 * f,
    n = Math.max(1, Math.ceil((w * dt) / 0.25)),
    h = dt / n;
  for (let i = 0; i < n; i++) {
    s.v += (-w * w * (s.x - tg) - 2 * z * w * s.v + drive) * h;
    s.x += s.v * h;
  }
}
function spr(s, tg, hl, dt) {
  const d = 1.38629436 / hl,
    j0 = s.x - tg,
    j1 = s.v + j0 * d,
    e = Math.exp(-d * dt);
  s.x = e * (j0 + j1 * dt) + tg;
  s.v = e * (s.v - j1 * d * dt);
}

/* Corner fillets. fillet(Q,V,base) rounds the corners of the polyline Q (n+1 points, n segments, speeds V) with circular arcs: radius r = clamp(vbar^2/1.6,.6,1.8) m (lateral accel ~1.6 m/s^2), tangent length t = r*tan(|d|/2) shrunk to .45*min(adjacent segment lengths). Returns {L, v, h, y1, pa(s)}: pa(s) writes [x,z,heading,curvature] into the shared scratch FP (read it at once; heading = atan2(dx,dz), unwrapped from `base`, curvature >0 = turning towards +heading, i.e. the figure's left), exact end point for s>=L. No random numbers. */
const FQ = [0, 0, 0, 0];
function fillet(Q, V, base) {
  const n = V.length,
    Ls = [],
    PS = [base],
    Tn = [];
  for (let i = 0; i < n; i++) {
    const dx = Q[i + 1][0] - Q[i][0],
      dz = Q[i + 1][1] - Q[i][1];
    Ls.push(Math.hypot(dx, dz));
    if (i > 0)
      PS.push(PS[i - 1] + wrp(Math.atan2(dx, dz) - Math.atan2(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1])));
  }
  const R = [];
  for (let i = 0; i < n - 1; i++) {
    const dl = PS[i + 1] - PS[i],
      ad = Math.abs(dl),
      vb = (Ls[i] + Ls[i + 1]) / (Ls[i] / V[i] + Ls[i + 1] / V[i + 1]),
      tn = Math.tan(ad / 2),
      lim = 0.45 * Math.min(Ls[i], Ls[i + 1]);
    let r = Math.max(0.6, Math.min(1.8, (vb * vb) / 1.6)),
      t = r * tn;
    if (t > lim) {
      t = lim;
      r = lim / tn;
    }
    Tn.push(t);
    R.push(r);
  }
  const pc = [];
  let x = Q[0][0],
    z = Q[0][1],
    s0 = 0,
    tm = 0;
  for (let i = 0; i < n; i++) {
    const ti = i > 0 ? Tn[i - 1] : 0,
      to = i < n - 1 ? Tn[i] : 0,
      ln = Math.max(0, Ls[i] - ti - to),
      ps = PS[i];
    pc.push({ s0, len: ln, x, z, ps, k: 0 });
    x += Math.sin(ps) * ln;
    z += Math.cos(ps) * ln;
    s0 += ln;
    tm += Ls[i] / V[i];
    if (i < n - 1) {
      const k = (PS[i + 1] > PS[i] ? 1 : -1) / R[i],
        al = Math.abs(PS[i + 1] - PS[i]) * R[i];
      pc.push({ s0, len: al, x, z, ps, k });
      const pe = ps + k * al;
      x += (Math.cos(ps) - Math.cos(pe)) / k;
      z += (Math.sin(pe) - Math.sin(ps)) / k;
      s0 += al;
    }
  }
  const L = s0,
    ex = Q[n][0],
    ez = Q[n][1],
    pf = PS[n - 1];
  const pa = sv => {
    if (sv >= L) {
      FQ[0] = ex;
      FQ[1] = ez;
      FQ[2] = pf;
      FQ[3] = 0;
      return FQ;
    }
    if (sv < 0) sv = 0;
    let j = 0;
    while (j < pc.length - 1 && sv >= pc[j + 1].s0) j++;
    const c = pc[j],
      sg = sv - c.s0;
    if (c.k === 0) {
      FQ[0] = c.x + Math.sin(c.ps) * sg;
      FQ[1] = c.z + Math.cos(c.ps) * sg;
      FQ[2] = c.ps;
      FQ[3] = 0;
    } else {
      const pe = c.ps + c.k * sg;
      FQ[0] = c.x + (Math.cos(c.ps) - Math.cos(pe)) / c.k;
      FQ[1] = c.z + (Math.sin(pe) - Math.sin(c.ps)) / c.k;
      FQ[2] = pe;
      FQ[3] = c.k;
    }
    return FQ;
  };
  let ls = 0;
  for (const l of Ls) ls += l;
  return { L, v: ls / tm, pa, y1: pf };
}
function walker(g, k, o, P) {
  const ST = [],
    G = gait();
  let x = P.x0,
    z = P.z0,
    yaw = null,
    t = 0,
    D = 0;
  const turn = y => {
    const dl = wrp(y - yaw);
    if (Math.abs(dl) < 0.02) return;
    const d = Math.max(0.45, Math.abs(dl) / 2) * G.tr;
    ST.push({
      k: "t",
      x0: x,
      z0: z,
      x1: x,
      z1: z,
      y0: yaw,
      y1: yaw + dl,
      t0: t,
      t1: t + d,
      T: d,
      D0: D,
      L: 0,
      sg: 1
    });
    t += d;
    yaw += dl;
  };
  /* A free move (no face/off/act/pl/lk) followed directly by another free move (no w step between) is merged into one compound step with filleted corners when the corner angle is .12..2.6 rad, both legs are >= .3 m and the fillet radius would stay >= .45 m (else the old turn on the spot); the first start, the last end and every w step stay exact stops */
  /* Pre-pass BEFORE T1: a move of >= 1.2 m whose next step is a w step with act (plant/set/look) or which is the last move is split into m' ending d = .08-.2 m short of the target (+-.05 m sideways) and adj = {v:.4, nf:1}: decelerate, one or two tiny steps, settle exactly on (x1,z1). adj keeps the current yaw (no turn step is inserted; y = yaw when nf) and is never fillet-merged. Random numbers: own clock-seeded generator r2 (never rnd()/sd). */
  const r2 = makeRng(
    (((Math.imul((performance.now() * 1000) | 0, 2654435761) + Math.imul(++GS, 40503)) >>> 0) % 2147483000) +
      7
  );
  for (let i = 0; i < 4; i++) r2();
  const MV = [];
  {
    let qx = P.x0,
      qz = P.z0;
    P.moves.forEach((mv, j, A) => {
      if (mv.w !== undefined) {
        MV.push(mv);
        return;
      }
      const dx = mv.x - qx,
        dz = mv.z - qz,
        Ln = Math.hypot(dx, dz),
        nx = A[j + 1];
      if (Ln >= 1.2 && (!nx || (nx.w !== undefined && nx.act))) {
        const ux = dx / Ln,
          uz = dz / Ln,
          dd = 0.08 + 0.12 * r2(),
          lt = (r2() * 2 - 1) * 0.05;
        MV.push(Object.assign({}, mv, { x: mv.x - ux * dd + uz * lt, z: mv.z - uz * dd - ux * lt }), {
          x: mv.x,
          z: mv.z,
          v: 0.4,
          nf: 1,
          lk: mv.lk
        });
      } else MV.push(mv);
      qx = mv.x;
      qz = mv.z;
    });
  }
  const isFree = m =>
    m.w === undefined && m.face === undefined && !m.off && !m.act && !m.pl && !m.lk && !m.nf;
  for (let j = 0; j < MV.length; j++) {
    const mv = MV[j];
    if (mv.w !== undefined) {
      if (yaw === null) yaw = mv.face;
      else turn(mv.face);
      ST.push({
        k: "w",
        x0: x,
        z0: z,
        x1: mv.x1 !== undefined ? mv.x1 : x,
        z1: mv.z1 !== undefined ? mv.z1 : z,
        y0: yaw,
        y1: yaw,
        t0: t,
        t1: t + mv.w,
        T: mv.w,
        D0: D,
        L: 0,
        sg: 1,
        act: mv.act,
        pl: mv.pl,
        ck: mv.ck,
        pm: mv.pm,
        chat: mv.chat,
        lk: mv.lk /* r132: a wait step may look at the pitch() target too */
      });
      t += mv.w;
      /* r128: a w step may end elsewhere (x1, z1: act "pamsg" slides the crouched figure along the measured line) */
      if (mv.x1 !== undefined) {
        x = mv.x1;
        z = mv.z1;
      }
      continue;
    }
    if (isFree(mv)) {
      const Q = [
          [x, z],
          [mv.x, mv.z]
        ],
        V = [mv.v];
      let hp = Math.atan2(mv.x - x, mv.z - z),
        lp = Math.hypot(mv.x - x, mv.z - z);
      while (lp >= 0.3 && j + V.length < MV.length) {
        const b = MV[j + V.length];
        if (!isFree(b)) break;
        const e = Q[Q.length - 1],
          lb = Math.hypot(b.x - e[0], b.z - e[1]),
          hb = Math.atan2(b.x - e[0], b.z - e[1]),
          ad = Math.abs(wrp(hb - hp));
        if (lb < 0.3 || ad <= 0.12 || ad >= 2.6 || (0.45 * Math.min(lp, lb)) / Math.tan(ad / 2) < 0.45) break;
        Q.push([b.x, b.z]);
        V.push(b.v);
        hp = hb;
        lp = lb;
      }
      if (V.length > 1) {
        const h0 = Math.atan2(Q[1][0] - x, Q[1][1] - z);
        if (yaw === null) yaw = h0;
        else turn(h0);
        const F = fillet(Q, V, yaw),
          d = F.L / F.v + Math.min(0.4, (0.9 * F.L) / F.v),
          rm = Math.min(0.4, (0.9 * F.L) / F.v),
          dE = Q[Q.length - 1];
        ST.push({
          k: "m",
          rm,
          x0: x,
          z0: z,
          x1: dE[0],
          z1: dE[1],
          y0: yaw,
          y1: F.y1,
          t0: t,
          t1: t + d,
          T: d,
          D0: D,
          L: F.L,
          sg: 1,
          v: F.v,
          h: yaw,
          pa: F.pa
        });
        t += d;
        D += F.L;
        yaw += F.y1 - yaw;
        x = dE[0];
        z = dE[1];
        j += V.length - 1;
        continue;
      }
    }
    {
      const dx = mv.x - x,
        dz = mv.z - z,
        Ln = Math.hypot(dx, dz),
        h = Math.atan2(dx, dz),
        y = mv.nf ? yaw : mv.face === undefined ? h : mv.face;
      if (yaw === null) yaw = y;
      else turn(y);
      const sg = Math.cos(h - y) < 0 ? -1 : 1,
        rm = Math.min(0.4, (0.9 * Ln) / mv.v),
        d = Ln / mv.v + rm;
      ST.push({
        k: "m",
        rm,
        x0: x,
        z0: z,
        x1: mv.x,
        z1: mv.z,
        y0: yaw,
        y1: yaw,
        t0: t,
        t1: t + d,
        T: d,
        D0: D,
        L: Ln,
        sg,
        off: mv.off,
        lk: mv.lk,
        v: mv.v,
        h
      });
      t += d;
      D += Ln * sg;
      x = mv.x;
      z = mv.z;
    }
  }
  turn(P.fy);
  const sgp = new T.Group();
  world.add(sgp);
  ST.forEach(q => {
    if (q.pl) q.pl.tp = q.t0 + (q.act === "set" ? 1.5 : 0.85);
  });
  const ws = {
    g,
    G,
    pre: P.pre || 0,
    sg: sgp,
    k,
    o,
    ST,
    T: t,
    t0: null,
    lt: 0,
    hp: 0,
    done: 0,
    fx: x,
    fz: z,
    fy: P.fy,
    pitch: P.pitch,
    fin: P.fin,
    go: P.go,
    gz: { y: { x: 0, v: 0 } },
    sk: ((s0, fp) => (fp ? Math.max(0, Math.min(s0, fp.t0 - 0.15)) : s0))(
      P.skip || 0,
      ST.find(q => q.act === "plant" && q.pl)
    ),
    /* The initial instant must show NO flag/pole: the start skip is clamped to .15 s before the first plant step, so the pole appears only after the narrator's arms start to move (it drops in at t0+.85) */ si: ST.findIndex(
      q => q.act === "set"
    ),
    pole: P.pole,
    sy: 1,
    cki: ST.findIndex(q => q.act === "chalk"),
    pmi: ST.findIndex(q => q.act === "pams"),
    cv: P.cv,
    ckp: 0,
    tk: P.tick
  };
  if (P.three) walk3 = ws;
  else if (P.two) walk2 = ws;
  else walk1 = ws;
  g.position.set(P.x0, 0, P.z0);
  g.rotation.y = ST[0].y0;
  ws.hp = ST[0].lk && P.pitch ? P.pitch(P.x0, P.z0) : 0;
  g.U.hd.rotation.x = -ws.hp;
  shadowAt(P.x0, P.z0, ws);
  if (ws.sk && !reducedMotion.matches) {
    walkPose(ws.sk, 0.1, ws);
    if (!P.two) plStep(ws.sk);
  }
  if (reducedMotion.matches) walkEnd(ws);
  return ws;
}
