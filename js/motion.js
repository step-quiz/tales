function walkPose(t, dt, w) {
  w = w || walk1;
  const ST = w.ST,
    G = w.G;
  let i = 0;
  while (i < ST.length - 1 && t >= ST[i].t1) i++;
  const s = ST[i],
    u = Math.min(1, Math.max(0, (t - s.t0) / s.T));
  w.st = s;
  w.ci = i;
  w.tt = t;
  let x = s.x0 + (s.x1 - s.x0) * u,
    z = s.z0 + (s.z1 - s.z0) * u,
    a = 0,
    bob = 0,
    tl = 0,
    tw = 0,
    twl = 0,
    tr = 0,
    ph = 0,
    kf = 0,
    arm = 0,
    lat = 0,
    yw = 0,
    lead = 0,
    kc = 0,
    hh = s.h,
    envm = 0,
    ef = 0,
    y = s.y0 + (s.y1 - s.y0) * u * u * (3 - 2 * u);
  /* r128 act "pamsg" (scene 6): crouched, the hand steps along a ground line in spans; the figure slides with it
     from (x0,z0) to (x1,z1) in N = ceil(n) span moves (touch .45 dt, move .55 dt, SS). w.pg = {tau, t1, pv}. */
  if (s.k === "w" && s.act === "pamsg" && s.pm) {
    const C = s.pm,
      dt = C.dt,
      tau = u * s.T,
      N = Math.ceil(C.n - 1e-6),
      t1 = 1 + dt * N,
      j = Math.max(0, Math.min(N - 1, Math.floor((tau - 1) / dt))),
      tj = 1 + dt * j,
      pv = tau < 1 || tau >= t1 ? 0 : SS((tau - tj - 0.45 * dt) / (0.55 * dt)),
      m = tau < 1 ? 0 : tau >= t1 ? C.n : Math.min(C.n, j + pv),
      fr = m / C.n;
    x = s.x0 + (s.x1 - s.x0) * fr;
    z = s.z0 + (s.z1 - s.z0) * fr;
    w.pg = { tau, t1, pv, sp: tau < 1 || tau >= t1 ? 0 : Math.min(1, C.n - j) };
  }
  /* r138 act "chalk" with x1,z1 (scene 6): the crouched figure slides from (x0,z0) to (x1,z1) WHILE the hand draws
     (same SS window as the stroke), so the line is longer than the arm's reach (owner: the narrator crossed the pole) */
  if (s.k === "w" && s.act === "chalk" && s.ck && s.ck.ts) {
    const fr = SS((u * s.T - 1.4) / s.ck.ts);
    x = s.x0 + (s.x1 - s.x0) * fr;
    z = s.z0 + (s.z1 - s.z0) * fr;
  }
  if (s.k === "m") {
    const tt = t - s.t0,
      r = s.rm,
      V = s.v;
    let f, env;
    if (tt < r) {
      f = (V * tt * tt) / (2 * r);
      env = tt / r;
    } else if (tt > s.T - r) {
      const e = s.T - tt;
      f = s.L - (V * e * e) / (2 * r);
      env = e / r;
    } else {
      f = V * (tt - r / 2);
      env = 1;
    }
    /* Pseudo-random gait, see gait(). All terms vanish at both ends of the segment (ed / env) */
    const L1 = s.L > 1e-6 ? s.L : 1;
    env = Math.max(0, Math.min(1, env));
    envm = env;
    const e2 = ed(Math.max(0, Math.min(1, f / L1)));
    f += Math.min(G.wf, 0.25 * L1) * e2 * gn(G, 2, t * 0.45);
    const uu = Math.max(0, Math.min(1, f / L1));
    x = s.x0 + (s.x1 - s.x0) * uu;
    z = s.z0 + (s.z1 - s.z0) * uu;
    if (s.off) {
      const q = s.off(uu);
      x += q[0];
      z += q[1];
    }
    /* Compound step = filleted path (position, heading hh, curvature kc from s.pa; head leads into the turn by the heading change over the next metre) */
    if (s.pa) {
      const sp = uu * s.L;
      let p = s.pa(sp);
      x = p[0];
      z = p[1];
      hh = p[2];
      kc = p[3];
      p = s.pa(Math.min(s.L, sp + 1.5));
      lead = p[2] - hh;
      y = hh;
    }
    const D = s.D0 + uu * s.L * s.sg,
      wv =
        G.wl * e2 * gn(G, 1, D * 0.3) * Math.min(1, s.L / 3) +
        (s.L > 6 && !s.off && !s.pa ? G.dr * e2 * gn(G, 14, D * 0.08) : 0);
    x += wv * Math.cos(hh);
    z -= wv * Math.sin(hh);
    ph = (D * 6.2832) / (G.sl * (0.8 + 0.28 * V)) + G.pj * gn(G, 3, D * 0.6);
    const sa = 1 + G.sv * G.tb[(Math.floor(ph / Math.PI) + 11) & 255],
      A0 = 0.46 * Math.min(1, 0.35 + V / 2) * G.A * env;
    a = A0 * sa * Math.sin(ph);
    arm = A0 * G.ar * (1 + 0.1 * gn(G, 5, ph / Math.PI)) * Math.sin(ph - G.lag);
    tw = -0.45 * G.tw * a;
    twl = -0.45 * G.tw * A0 * sa * Math.sin(ph - SPN.lag);
    tr = 0.12 * a - Math.max(-0.08, Math.min(0.08, (0.5 * V * V * kc) / 9.81)) * env;
    tl = (0.035 + 0.012 * V) * env;
    bob = -G.bb * env * (1 - Math.abs(Math.cos(ph)));
    lat = G.sw * env * Math.cos(ph);
    kf = env * Math.min(1, V / 1.4);
    yw = G.yw * e2 * gn(G, 4, t * 0.5);
    ef = env;
  } else if (s.k === "t") {
    const dl = s.y1 - s.y0,
      ad = Math.abs(dl),
      e3 = IDE(u),
      cy = Math.max(1, Math.round(ad / 1.6)),
      am = Math.min(1, ad / 0.8);
    ph = 6.2832 * cy * u;
    a = 0.26 * am * e3 * Math.sin(ph);
    arm = 0.4 * a;
    kf = 0.5 * am * e3;
    lead = wrp(s.y1 - y);
  }
  const nf = SS(t / 0.6) * SS((w.T - t) / 1.2),
    sf = s.k === "m" ? 1 - envm : 1,
    ns = sf * nf,
    hn = G.hn * nf,
    lkf = s.lk ? 0.4 : 1;
  const ahy = hn * (0.055 * sf + 0.03 * envm) * gn(G, 6, t * 0.33),
    ahp = lkf * hn * (0.028 * sf + 0.015 * envm) * gn(G, 7, t * 0.27),
    ntl = 0.012 * ns * gn(G, 8, t * 0.21),
    ntr = 0.018 * ns * gn(G, 9, t * 0.23),
    na = [0.035 * ns * gn(G, 10, t * 0.31), 0.035 * ns * gn(G, 11, t * 0.29)];
  /* Anticipatory gaze, distributed head/torso. Target gaze yaw gt relative to the body: turn step = remaining rotation to y1 (lead); compound step = heading change over the next 1.5 m; last Tl=G.al s (.3-.6) of a step before a turn step = full turn SS-ramped. Smoothed by spr (halflife .12 s) in w.gz.y; head = .75*min(|g|,.52)+.6*(|g|-.52)+, torso += .3*(|g|-.52)+ (clamps 1.0 / .45), the torso share is added to the gait twist. w.gz is zeroed by walkEnd; pitch layer and static noise untouched. */
  let gt = Math.max(-1.2, Math.min(1.2, lead));
  {
    const nx = ST[i + 1],
      rem = s.t1 - t,
      Tl = G.al;
    if (nx && nx.k === "t" && rem < Tl) {
      const an = Math.max(-1.2, Math.min(1.2, wrp(nx.y1 - y))) * SS((Tl - rem) / Tl);
      if (Math.abs(an) > Math.abs(gt)) gt = an;
    }
  }
  const gz = w.gz.y;
  spr(gz, gt, 0.12, dt);
  const ga = Math.abs(gz.x),
    gs = gz.x < 0 ? -1 : 1,
    gH = Math.min(1, 0.75 * Math.min(ga, 0.52) + (ga > 0.52 ? 0.6 * (ga - 0.52) : 0)) * gs,
    gT = Math.min(0.45, ga > 0.52 ? 0.3 * (ga - 0.52) : 0) * gs;
  y += yw;
  const g = w.g,
    U = g.U,
    pyv = U.tm && s.k === "m" ? -SPN.py * tw : 0,
    bdv = U.tm && s.k === "m" ? Math.cos(ph) * envm : 0,
    prl = SPN.pr * bdv;
  x += lat * w.k * Math.cos(y);
  z -= lat * w.k * Math.sin(y);
  g.position.set(x, bob * w.k, z);
  g.rotation.y = y;
  if (U.ap) U.ap.position.y = 0.016 - bob;
  for (const q of [-1, 1]) {
    const th = q * a * (1 + G.as * q);
    U.lg[q].rotation.x = th;
    if (U.ag[q]) U.ag[q].rotation.x = -q * arm * (1 + G.aa * q) + na[q > 0 ? 1 : 0];
    /* Swing flexion (not for the arm that carries the pole) */
    if (U.eb[q]) {
      let f = 0;
      if (ef > 0 && !(q < 0 && w.si >= 0 && i <= w.si)) {
        const ax = U.ag[q].rotation.x;
        f =
          ef * (Math.max(0, Math.min(0.6, 0.1 + 0.9 * Math.max(0, -ax))) * G.eb + 0.02 * gn(G, 13, t * 0.4));
      }
      U.eb[q].rotation.x = -Math.max(0, Math.min(2.3, f));
    }
    if (U.kn) {
      const sw = Math.max(0, -q * Math.cos(ph)),
        kp = G.K * kf * Math.pow(sw, 1.3);
      U.kn[q].rotation.x = kp;
      U.ak[q].rotation.x = -0.7 * (Math.min(0, th) + kp);
    }
  }
  /* Foot-plant IK for move steps. Same gait phase (distance based). Per leg: stance (q*cos(ph)>=0) = foot LOCKED in the world (point F stored at touchdown, hip-frame offset recomputed every frame, lateral error absorbed by leg rotation.z), swing = Hermite curve in the hip frame whose end tangents equal the hip speed (foot ground speed 0 at lift-off and touchdown) + clearance; touchdown reach fTD = .74 sin(A0 sa (1+as q)) (<=.36), heel strike / toe-off pitch (ankle roll). 2-bone analytic IK (thigh .36, shank .38, reach .7385: knee >= 0). Pelvis height = soft-min over both legs of ankle y + sqrt(reach^2-f^2) (replaces the r49 bob). Weight wik = SS((env-.12)/.45): old angles near the stop/start ramps, IK at cruise; 0 in turn/wait/plant/set steps. State w.ik (reset when the step changes and in walkEnd). No random numbers, no dt. */
  if (s.k === "m" && U.kn) {
    const k = w.k,
      cy = Math.cos(y + pyv),
      sy = Math.sin(y + pyv),
      sg = s.sg < 0 ? -1 : 1,
      V = s.v,
      wik = SS((envm - 0.04) / 0.25) /* r130: was (env-.12)/.45: the old sliding formulas ruled the start/stop ramps */,
      str = G.sl * (0.8 + 0.28 * V),
      A0 = 0.46 * Math.min(1, 0.35 + V / 2) * G.A * envm,
      kr = Math.min(1, envm * 1.5) * Math.min(1, 0.5 + V / 1.6),
      phiH = 0.3 * kr,
      phiT = 0.7 * kr,
      gx = g.position.x,
      gz = g.position.z,
      RE = 0.7385,
      I = w.ik && w.ik.s === s ? w.ik : (w.ik = { s, l: {} }),
      cl = (v, a, b) => Math.max(a, Math.min(b, v)),
      O = {};
    for (const q of [-1, 1]) {
      let Q = I.l[q];
      if (!Q) Q = I.l[q] = { m: -1, Fx: 0, Fz: 0, a0: 0, e0: 0, u0: 0, cur: 0, ce: 0 };
      const hx = gx + k * q * 0.095 * cy,
        hz = gz - k * q * 0.095 * sy,
        zc = 0.04 + q * 0.0375,
        hzf = 0.125 - zc,
        tzf = zc + 0.125,
        ha = 0.1175,
        rl = p =>
          p >= 0
            ? [-hzf + hzf * Math.cos(p) - ha * Math.sin(p), ha * Math.cos(p) + hzf * Math.sin(p)]
            : [tzf * (1 - Math.cos(p)) - ha * Math.sin(p), ha * Math.cos(p) - tzf * Math.sin(p)];
      let sp = (ph - (q > 0 ? 0 : Math.PI) + 1.5707963) / Math.PI;
      sp -= 2 * Math.floor(sp / 2);
      const c = sg > 0 ? sp : sp < 1 ? 1 - sp : 3 - sp,
        st = c < 1;
      const nT = Math.floor((ph + sg * Math.PI * (2 - c)) / Math.PI + 1e-6),
        sa = 1 + G.sv * G.tb[(nT + 11) & 255],
        fTD = sg * Math.min(0.3, 0.6 * Math.sin(A0 * sa * (1 + G.as * q) * 1.25)),
        mode = st ? 1 : 0;
      if (Q.m !== mode) {
        if (Q.m === -1) {
          if (st) {
            Q.Fx = hx;
            Q.Fz = hz;
          } else {
            Q.a0 = 0;
            Q.e0 = 0;
            Q.u0 = c - 1;
          }
        } else if (st) {
          const fa = Q.cur - rl(phiH)[0];
          Q.Fx = hx + k * (fa * sy + Q.ce * cy);
          Q.Fz = hz + k * (fa * cy - Q.ce * sy);
        } else {
          Q.a0 = Q.cur;
          Q.e0 = Q.ce;
          Q.u0 = 0;
        }
        Q.m = mode;
      }
      let fa, ex, ya, phi;
      if (st) {
        phi = (c < 0.2 ? phiH * (1 - SS(c / 0.2)) : 0) - (c > 0.6 ? phiT * SS((c - 0.6) / 0.4) : 0);
        const dx = Q.Fx - hx,
          dz = Q.Fz - hz;
        let fz = (dx * sy + dz * cy) / k;
        ex = (dx * cy - dz * sy) / k;
        const em = cl(ex, -0.1, 0.1),
          fm = cl(fz, -0.4, 0.4);
        if (em !== ex || fm !== fz) {
          const ce = (ex - em) * k,
            cf = (fz - fm) * k;
          Q.Fx -= ce * cy + cf * sy;
          Q.Fz -= cf * cy - ce * sy;
          ex = em;
          fz = fm;
        }
        const r = rl(phi);
        fa = fz + r[0];
        ya = r[1] + 0.0025;
      } else {
        const u = c - 1,
          v = cl((u - Q.u0) / Math.max(0.05, 1 - Q.u0), 0, 1),
          m = -sg * str * 0.425 * (1 - Q.u0),
          v2 = v * v,
          v3 = v2 * v;
        fa =
          (2 * v3 - 3 * v2 + 1) * Q.a0 +
          (v3 - 2 * v2 + v) * m +
          (3 * v2 - 2 * v3) * (fTD + rl(phiH)[0]) +
          (v3 - v2) * m;
        ex = Q.e0 * (1 - SS(u / 0.6));
        phi = -phiT * (1 - SS(u / 0.45)) + phiH * SS((u - 0.5) / 0.5);
        ya = rl(phi)[1] + 0.0025 + 0.06 * Math.min(1, 0.4 + 0.6 * envm) * Math.sin(Math.PI * u);
      }
      Q.cur = fa;
      Q.ce = ex;
      O[q] = [fa, ex, ya, phi, Math.sqrt(Math.max(0.02, RE * RE - fa * fa - ex * ex)) + ya];
    }
    const h0 = O[-1][4],
      h1 = O[1][4],
      hm = Math.min(h0, h1),
      H = hm - 0.01 * Math.log(Math.exp(-(h0 - hm) / 0.01) + Math.exp(-(h1 - hm) / 0.01)),
      bi = cl(H - 0.86, -0.08, 0);
    for (const q of [-1, 1]) {
      const [fa, ex, ya, phi] = O[q],
        hp = 0.86 + bi - ya,
        d = Math.max(0.3, Math.min(RE, Math.hypot(fa, hp, ex))),
        be = Math.acos(cl((0.1296 + d * d - 0.1444) / (0.72 * d), -1, 1)),
        de = Math.acos(cl((0.1444 + d * d - 0.1296) / (0.76 * d), -1, 1)),
        hx_ = -(Math.atan2(fa, hp) + be),
        kn = be + de,
        L = U.lg[q],
        K = U.kn[q],
        A = U.ak[q];
      L.rotation.x += wik * (hx_ - L.rotation.x);
      K.rotation.x += wik * (kn - K.rotation.x);
      {
        const Q = I.l[q],
          kv = K.rotation.x;
        if (Q.kp !== undefined && wik > 0.5) K.rotation.x = cl(kv, Q.kp - 10 * dt, Q.kp + 10 * dt);
        Q.kp = K.rotation.x;
        /* r130: when the knee slew limit binds, re-aim the thigh so the ankle keeps its horizontal place (the error goes
           into a few mm of height instead of a foot that slides: the "moonwalk") */
        if (K.rotation.x !== kv) {
          const kc = K.rotation.x,
            d2 = Math.sqrt(0.274 + 0.2736 * Math.cos(kc)),
            b2 = Math.atan2(0.38 * Math.sin(kc), 0.36 + 0.38 * Math.cos(kc));
          L.rotation.x = -(Math.asin(cl(fa / d2, -1, 1)) + b2);
        }
      }
      A.rotation.x += wik * (-phi - L.rotation.x - K.rotation.x - A.rotation.x);
      {
        /* r130: lateral reach over the hip-ankle height of the bent leg (was the 3D length d), and the ankle rolls
           back so the sole stays flat and its contact point does not swing sideways */
        const rz = Math.asin(cl(ex / (0.36 + 0.38 * Math.cos(K.rotation.x)), -0.3, 0.3));
        L.rotation.z = wik * (rz - prl);
        A.rotation.z = -wik * rz;
      }
    }
    bob += wik * (bi - bob);
    g.position.y = bob * k;
    if (U.ap) U.ap.position.y = 0.016 - bob;
  } else if (w.ik) {
    w.ik = null;
    for (const q of [-1, 1]) {
      U.lg[q].rotation.z = 0;
      U.ak[q].rotation.z = 0;
    }
  }
  const tg = s.lk && w.pitch ? w.pitch(x, z) : 0;
  w.hp += (tg - w.hp) * (1 - Math.exp(-dt * 6));
  U.hd.rotation.x = -w.hp + ahp;
  U.hd.rotation.y = -tw * 0.8 + gH + ahy;
  if (s.k === "w" && s.act) {
    const tau = u * s.T,
      env = Math.min(1, tau / 0.35, (s.T - tau) / 0.35);
    if (s.act === "plant") {
      tl = 0.16 * env;
      tw = 0.05 * Math.sin(Math.PI * 1.25 * tau) * env;
      for (const q of [-1, 1])
        if (U.ag[q]) {
          U.ag[q].rotation.x = -(1.05 - 0.6 * Math.abs(Math.sin(Math.PI * 1.25 * tau))) * env;
          if (U.eb[q]) U.eb[q].rotation.x = -1.1 * (1 - Math.abs(Math.sin(Math.PI * 1.25 * tau))) * env;
        }
    } else if (s.act === "look") U.hd.rotation.y += 0.4 * Math.sin((2 * Math.PI * tau) / 1.7) * env;
  }
  /* Carrying and setting a pole (act:"set"). Before the set step the pole arm U.ag[-1] holds the pole forward (phi .35); in the step: 0-.8 s she crouches (hip/knee/ankle, torso leans .75, head looks up .5, pole arm reaches phi 1.39 so the pole foot is on the ground), release at 1.5 s (plStep), 1.8-2.7 s she stands up and the arm returns. The pole stays world-vertical: pole rotation rho = phi - torso lean, its foot pivot is moved so the grip stays in the hand. Crouch maths: thigh a, knee a+th with sin(th)=(.36 sin a-.04 cr)/.38, ankle -th (flat foot), hip drop = .86-(.36 cos a+.38 cos th+.12). */
  let cr = 0;
  if (w.si >= 0 && U.kn) {
    let phi = null;
    if (i < w.si) phi = 0.35;
    else if (i === w.si) {
      const tau = u * s.T;
      cr = SS(tau / 0.8) * (1 - SS((tau - 1.8) / 0.9));
      phi = tau < 1.5 ? 0.35 + 1.04 * SS(tau / 0.8) : 1.39 * (1 - SS((tau - 1.6) / 1));
      tl = 0.75 * cr + tl * (1 - cr);
      const al = 1.15 * cr,
        th = Math.asin(Math.max(-1, Math.min(1, (0.36 * Math.sin(al) - 0.04 * cr) / 0.38))),
        dr = 0.86 - (0.36 * Math.cos(al) + 0.38 * Math.cos(th) + 0.12);
      for (const q of [-1, 1]) {
        U.lg[q].rotation.x = -al;
        U.kn[q].rotation.x = al + th;
        U.ak[q].rotation.x = -th;
      }
      g.position.y = (bob - dr) * w.k;
      if (U.ap) U.ap.position.y = 0.016 + dr - bob;
      U.hd.rotation.x = -w.hp + ahp - 0.5 * cr;
      U.ag[1].rotation.x = -(tl + 0.1) * cr;
      w.sy = 1 - 0.32 * cr;
    }
    if (phi !== null) {
      U.ag[-1].rotation.x = -phi;
      const pl = w.pole;
      if (pl && !pl.rel) {
        const rh = phi - tl;
        pl.g.rotation.x = rh;
        pl.g.position.set(-0.02, -0.61 - 0.45 * Math.cos(rh), 0.03 - 0.45 * Math.sin(rh));
      }
    }
  }
  /* Act:"chalk" = a second person crouches and draws a short chalk line at the tip of the first person's shadow. Step field ck={q:drawing arm (+-1), f0,f1: hand forward distance (figure units, from the figure axis) at the start/end of the stroke}. Timeline (tau = seconds inside the step): 0-1.1 crouch (thigh 1.3, torso lean 1.25 rad, rigid spine), arm reaches the start of the stroke (.25-1.15), 1.4-2.6 stroke (SS), 2.9-4.0 arm returns, 3.0-4.1 she stands up; T = 4.4. The drawing arm is solved with a planar 2-link IK (upper arm .235, forearm+hand .425, shoulder at (.86-dr+.61 cos L, .61 sin L) in the sagittal plane, hand tip at y=.02): arm pitch = -phi-L, elbow flexion = pi-gamma (numerically checked: the tip stays at y=.02 for f .56-.80, flexion .34-.79 rad). The other arm hangs forward .25 rad (hand just touching the ground). w.ckp = stroke progress 0..1 (1 after the step), read by the walker option tick. Crouch shadow: w.sy=1-.45cr. */
  if (w.cki >= 0) {
    if (i === w.cki && s.ck && U.kn) {
      const C = s.ck,
        q = C.q,
        ts = C.ts || 1.2 /* r138: stroke length in s (longer when the figure slides) */,
        tau0 = u * s.T,
        tau = tau0 < 1.4 + ts ? Math.min(tau0, 1.4 + 1.2 * Math.max(0, (tau0 - 1.4) / ts)) : tau0 - (ts - 1.2),
        sc = w.k,
        pp = SS((tau0 - 1.4) / ts),
        wa = SS((tau - 0.25) / 0.9) * (1 - SS((tau - 2.9) / 0.8));
      cr = SS(tau / 1.1) * (1 - SS((tau - 3) / 1.1));
      tl = 1.25 * cr;
      w.ckp = pp;
      const al = 1.3 * cr,
        th = Math.asin(Math.max(-1, Math.min(1, (0.36 * Math.sin(al) - 0.04 * cr) / 0.38))),
        dr = 0.86 - (0.36 * Math.cos(al) + 0.38 * Math.cos(th) + 0.12);
      for (const p of [-1, 1]) {
        U.lg[p].rotation.x = -al;
        U.kn[p].rotation.x = al + th;
        U.ak[p].rotation.x = -th;
      }
      g.position.y = (bob - dr) * sc;
      if (U.ap) U.ap.position.y = 0.016 + dr - bob;
      w.sy = 1 - 0.45 * cr;
      const ys = 0.86 - dr + 0.61 * Math.cos(tl),
        zs = 0.61 * Math.sin(tl),
        f = C.f0 + (C.f1 - C.f0) * pp,
        dy = 0.02 / sc - ys,
        dz = f - zs,
        d = Math.hypot(dy, dz),
        a1 = 0.235,
        b1 = 0.425,
        dm = Math.min(a1 + b1 - 0.002, Math.max(Math.abs(a1 - b1) + 0.01, d)),
        psi = Math.atan2(dz, -dy),
        al2 = Math.acos(Math.max(-1, Math.min(1, (a1 * a1 + dm * dm - b1 * b1) / (2 * a1 * dm)))),
        ga = Math.acos(Math.max(-1, Math.min(1, (a1 * a1 + b1 * b1 - dm * dm) / (2 * a1 * b1)))),
        fl = Math.PI - ga,
        ikx = -(psi - al2) - tl,
        hgx = -(tl + 0.25 * cr);
      U.ag[q].rotation.x = hgx + (ikx - hgx) * wa;
      if (U.eb[q]) U.eb[q].rotation.x = -fl * wa;
      if (U.ag[-q]) U.ag[-q].rotation.x = hgx;
      if (U.eb[-q]) U.eb[-q].rotation.x = 0;
      const g1 = SS(tau / 0.8) * (1 - cr);
      U.hd.rotation.x = (-w.hp + ahp) * (1 - g1) - (w.o.look || 0) * g1 - 0.32 * cr;
    } /* head: level -> final look-down pitch (o.look) as she starts, -.32 rad relative to the leaning torso while crouched, o.look again when standing (so walkEnd does not pop) */
    else if (i !== w.cki) w.ckp = i < w.cki ? 0 : 1;
  }
  /* r127e act:"pams" (scene 6, owner): the narrator measures the goal post in hand spans. She stands facing the post
     with it just in front of her arm q (step field pm={q, f: forward distance from her axis to the post face, n: spans,
     s: span m}). The hand climbs the post face: touch at heights s, 2s, ..., n s (.3 s each), lift-off moves of .25 s
     (hand .06 m off the face, SS). Crouch follows the hand: full squat (thigh 1.5, torso lean .7) while h <= .25 m,
     standing from 1.1 m. Same planar 2-link arm IK as "chalk" (shoulder (.86-dr+.61 cos L, .61 sin L), upper arm .235,
     forearm+hand .425); head pitched towards the hand. T = 1 + .55 (n-1) + .5 + .95. No random numbers. */
  if (s.k === "w" && s.act === "pams" && s.pm && U.kn) { /* r132: any number of pams steps (post, then wall) */
    const C = s.pm,
      q = C.q,
      tau = u * s.T,
      sc = w.k,
      N = Math.ceil(C.n - 1e-6) /* r128: n may end on a half span: the last touch is at n s */,
      t1 = 1 + 0.55 * (N - 1),
      j = Math.max(0, Math.min(N - 1, Math.floor((tau - 1) / 0.55))),
      tj = 1 + 0.55 * j,
      pv = tau < 1 || tau >= t1 ? 0 : SS((tau - tj - 0.3) / 0.25),
      h = C.s * Math.min(C.n, tau < 1 ? 1 : tau >= t1 ? C.n : j + 1 + pv),
      crh = 1 - SS((h - 0.25) / 0.85),
      wa = SS(tau / 0.9) * (1 - SS((tau - t1 - 0.5) / 0.85));
    cr = (tau < 1 ? SS(tau) : 1) * crh;
    tl = 0.7 * cr;
    const al = 1.5 * cr,
      th = Math.asin(Math.max(-1, Math.min(1, (0.36 * Math.sin(al) - 0.04 * cr) / 0.38))),
      dr = 0.86 - (0.36 * Math.cos(al) + 0.38 * Math.cos(th) + 0.12);
    for (const p of [-1, 1]) {
      U.lg[p].rotation.x = -al;
      U.kn[p].rotation.x = al + th;
      U.ak[p].rotation.x = -th;
    }
    g.position.y = (bob - dr) * sc;
    if (U.ap) U.ap.position.y = 0.016 + dr - bob;
    w.sy = 1 - 0.45 * cr;
    const ys = 0.86 - dr + 0.61 * Math.cos(tl),
      zs = 0.61 * Math.sin(tl),
      f = C.f + 0.06 * Math.sin(Math.PI * pv),
      dy = h / sc - ys,
      dz = f - zs,
      d = Math.hypot(dy, dz),
      a1 = 0.235,
      b1 = 0.425,
      dm = Math.min(a1 + b1 - 0.002, Math.max(Math.abs(a1 - b1) + 0.01, d)),
      psi = Math.atan2(dz, -dy),
      al2 = Math.acos(Math.max(-1, Math.min(1, (a1 * a1 + dm * dm - b1 * b1) / (2 * a1 * dm)))),
      ga = Math.acos(Math.max(-1, Math.min(1, (a1 * a1 + b1 * b1 - dm * dm) / (2 * a1 * b1)))),
      ikx = -(psi - al2) - tl,
      hgx = -0.25 * cr;
    U.ag[q].rotation.x = hgx + (ikx - hgx) * wa;
    if (U.eb[q]) U.eb[q].rotation.x = -(Math.PI - ga) * wa;
    if (U.ag[-q]) U.ag[-q].rotation.x = -(tl + 0.25 * cr) * (1 - 0.6 * cr);
    if (U.eb[-q]) U.eb[-q].rotation.x = -0.4 * cr;
    const up = Math.atan2(h - (1.62 - dr), f);
    U.hd.rotation.x = (-w.hp + ahp) * (1 - wa) + Math.max(-0.9, Math.min(0.6, -(up + tl))) * wa;
  }
  /* r128 act "pamsg" pose: chalk-like crouch (thigh 1.3, lean 1.25), arm q IK to the ground at forward C.f (hand
     lifted .06 m during each move), other arm hanging forward; stands up after the last span. */
  if (s.k === "w" && s.act === "pamsg" && s.pm && U.kn && w.pg) {
    const C = s.pm,
      q = C.q,
      P = w.pg,
      tau = P.tau,
      sc = w.k,
      wa = SS((tau - 0.2) / 0.8) * (1 - SS((tau - P.t1 - 0.1) / 0.7));
    cr = SS(tau) * (1 - SS((tau - P.t1 - 0.3) / 0.9));
    tl = 1.25 * cr;
    const al = 1.3 * cr,
      th = Math.asin(Math.max(-1, Math.min(1, (0.36 * Math.sin(al) - 0.04 * cr) / 0.38))),
      dr = 0.86 - (0.36 * Math.cos(al) + 0.38 * Math.cos(th) + 0.12);
    /* r130 (owner: no sliding feet): side-steps instead of a slide. In each span move (pv 0..1, the body moves
       sp of a span) the leading foot steps first (pv 0-.5) and the trailing foot follows (.5-1), each lifted ~4 cm;
       a foot that is not stepping stays on its ground spot (offset from the body = minus the body's progress). The
       lateral offset is made by rotating the thigh about its own axis (rotation.y: with the knee bent the foot swings
       sideways by .38 sin(knee) sin(ry)). */
    const lx = ((s.x1 - s.x0) * Math.cos(g.rotation.y) - (s.z1 - s.z0) * Math.sin(g.rotation.y)) / (C.n * sc),
      sp = P.sp,
      bo = lx * Math.min(P.pv, sp),
      zl = 0.38 * Math.sin(al + th);
    for (const p of [-1, 1]) {
      const ld = p === (lx < 0 ? -1 : 1),
        v = sp ? Math.min(1, Math.max(0, ld ? P.pv * 2 : P.pv * 2 - 1)) : 0,
        off = lx * sp * SS(v) - bo,
        lf = Math.sin(Math.PI * v);
      U.lg[p].rotation.set(-al - 0.1 * lf, zl > 0.05 ? -Math.asin(Math.max(-0.6, Math.min(0.6, off / zl))) : 0, 0);
      U.kn[p].rotation.x = al + th + 0.14 * lf;
      U.ak[p].rotation.x = -th - 0.04 * lf;
    }
    g.position.y = (bob - dr) * sc;
    if (U.ap) U.ap.position.y = 0.016 + dr - bob;
    w.sy = 1 - 0.45 * cr;
    const ys = 0.86 - dr + 0.61 * Math.cos(tl),
      zs = 0.61 * Math.sin(tl),
      hy = 0.02 + 0.06 * Math.sin(Math.PI * P.pv),
      dy = hy / sc - ys,
      dz = C.f - zs,
      d = Math.hypot(dy, dz),
      a1 = 0.235,
      b1 = 0.425,
      dm = Math.min(a1 + b1 - 0.002, Math.max(Math.abs(a1 - b1) + 0.01, d)),
      psi = Math.atan2(dz, -dy),
      al2 = Math.acos(Math.max(-1, Math.min(1, (a1 * a1 + dm * dm - b1 * b1) / (2 * a1 * dm)))),
      ga = Math.acos(Math.max(-1, Math.min(1, (a1 * a1 + b1 * b1 - dm * dm) / (2 * a1 * b1)))),
      ikx = -(psi - al2) - tl,
      hgx = -(tl + 0.25 * cr);
    U.ag[q].rotation.x = hgx + (ikx - hgx) * wa;
    if (U.eb[q]) U.eb[q].rotation.x = -(Math.PI - ga) * wa;
    if (U.ag[-q]) U.ag[-q].rotation.x = hgx;
    if (U.eb[-q]) U.eb[-q].rotation.x = 0;
    U.hd.rotation.x = (-w.hp + ahp) * (1 - cr) - 0.32 * cr;
  }
  if (U.tr)
    setSpine(U, tl + ntl, tr + ntr, s.k === "w" && s.act && i !== w.si ? 1 : cr, {
      yg: tw,
      yl: s.k === "m" ? twl : tw,
      gz: gT,
      py: pyv,
      bd: bdv
    });
  /* Secondary motion. Ponytail U.py (rx backward-positive, rz) and pack U.pb (rx backward-positive) are underdamped springs (spu) driven by the body's forward acceleration, vertical bob acceleration, yaw rate / angular acceleration (head included); state w.sc; per-person frequency/damping multipliers G.fp/G.zp. Accelerations are finite differences of the pose (divided by w.k, low-passed), clamped. Pony |rx|<=.35 |rz|<=.3, pack |rx|<=.18. Exact reset in walkEnd; no random numbers. */
  if (U.py || U.pb) {
    const S =
        w.sc ||
        (w.sc = {
          n: 0,
          tt: t,
          px: 0,
          pz: 0,
          pb: 0,
          vf: 0,
          vy: 0,
          yy: 0,
          hy: 0,
          yr: 0,
          yc: 0,
          af: 0,
          ay: 0,
          al: 0,
          vs: 0,
          p: { x: 0, v: 0 },
          q: { x: 0, v: 0 },
          b: { x: 0, v: 0 }
        }),
      hyw = U.hd.rotation.y,
      k = 1 / w.k,
      dd = Math.min(0.25, t - S.tt);
    if (S.n > 0 && dd > 0.004) {
      const dt = Math.min(0.1, dd);
      const vf = (((x - S.px) * Math.sin(y) + (z - S.pz) * Math.cos(y)) * k) / dd,
        vy = (bob - S.pb) / dd,
        yr = Math.max(-8, Math.min(8, (wrp(y - S.yy) + hyw - S.hy) / dd)),
        c = 1 - Math.exp(-dd * 25),
        yb = Math.max(-3, Math.min(3, wrp(y - S.yy) / dd));
      if (S.n > 1) {
        S.af += (Math.max(-8, Math.min(8, (vf - S.vf) / dd)) - S.af) * c;
        S.ay += (Math.max(-30, Math.min(30, (vy - S.vy) / dd)) - S.ay) * c;
        S.al += (Math.max(-80, Math.min(80, (yr - S.yr) / dd)) - S.al) * c;
      }
      S.vf = vf;
      S.vy = vy;
      S.yr = yr;
      S.vs += (vf - S.vs) * c;
      S.yc += (yb - S.yc) * c;
      const fq = G.fp,
        zq = G.zp;
      if (U.py) {
        const al = -35 * (0.125 * S.al + S.vs * S.yc);
        spu(S.p, 0, 4.2 * fq, 0.32 * zq, 35 * S.af + 2 * S.ay, dt);
        spu(S.q, 0, 4.2 * fq, 0.32 * zq, al, dt);
        S.p.x = Math.max(-0.35, Math.min(0.35, S.p.x));
        S.q.x = Math.max(-0.3, Math.min(0.3, S.q.x));
      }
      if (U.pb) {
        const wb = 6.2832 * 2.7 * fq;
        spu(S.b, 0, 2.7 * fq, 0.42 * zq, wb * wb * (0.04 * S.af + 0.003 * S.ay), dt);
        S.b.x = Math.max(-0.18, Math.min(0.18, S.b.x));
      }
    }
    if (S.n === 0 || dd > 0.004) {
      S.n++;
      S.px = x;
      S.pz = z;
      S.pb = bob;
      S.yy = y;
      S.hy = hyw;
      S.tt = t;
    }
    if (U.py) {
      U.py.rotation.x = S.p.x;
      U.py.rotation.z = S.q.x;
    }
    if (U.pb) U.pb.rotation.x = S.b.x;
  }
  /* A carried pole (poles entry with hd) casts its shadow all the time: until the static shadow p.s takes over (after release + settle) its real world pose (foot and top, from the hand/arm matrices) is added to the person's per-frame shadow as an extra hull */
  let xo = w.xo;
  const pl = w.pole;
  if (pl && pl.hd && pl.ln && !pl.s.visible) {
    w.g.updateMatrixWorld(true);
    if (pl.rel) pl.g.updateMatrixWorld(true);
    const kk = w.k || 1,
      ys = kk * (w.sy && w.sy < 1 ? w.sy : 1),
      A = new T.Vector3(0, 0, 0).applyMatrix4(pl.g.matrixWorld),
      B = new T.Vector3(0, pl.ln, 0).applyMatrix4(pl.g.matrixWorld),
      base = xo || w.o;
    xo = Object.assign({}, base, {
      pt: {
        sh: [
          ...(base.pt ? base.pt.sh : []),
          ...ring(pl.rd / kk, A.y / ys, (A.x - x) / kk, (A.z - z) / kk, 8),
          ...ring(pl.rd / kk, B.y / ys, (B.x - x) / kk, (B.z - z) / kk, 8)
        ]
      }
    });
  }
  shadowAt(x, z, w, xo);
}
function walkStep() {
  const ws = [walk1, walk2, walk3].filter(q => q && !q.done);
  if (!ws.length) return;
  if (reducedMotion.matches) {
    ws.forEach(q => walkEnd(q));
    return;
  }
  const rd = !pinkMark || pinkMark.off,
    now = performance.now(),
    pt = pinkMark && pinkMark.t0 !== null ? (now - pinkMark.t0) / 1000 : 0;
  for (const w of ws) {
    if (!rd && !w.go && !(w.pre && pt >= PINK_TOTAL - w.pre)) continue;
    if (w.t0 === null) {
      w.t0 = now - w.sk * 1000;
      w.lt = now;
    }
    const t = (now - w.t0) / 1000;
    if (t >= w.T) {
      walkEnd(w);
      continue;
    }
    walkPose(t, Math.min(0.1, (now - w.lt) / 1000), w);
    w.lt = now;
    if (w === walk1) plStep(t);
    if (w.tk) w.tk(t, w);
  }
  redraw = Math.max(redraw, 1);
}
/* r43 (owner, review r42: Q5 bursts, Q7 slow gesture, Q8 companion may greet). idle(g,o,w) registers a figure (w=1: a walker, it waits for walkEnd). idStep() (tick, after walkStep) runs once the pink mark is over. (Q5) BURSTS: 2-4 s of small motion (head glance / weight shift / double glance, random, never the same kind twice running), then 8-25 s of stillness, repeated; a redraw is requested only during a burst (need=1 per frame), so scenes that are not redrawn continuously stay idle in between; every burst ends exactly on the rest pose (rotations 0, head pitch -look). Amplitudes are small (glance .5 rad; .22 when o.look is set, so the gaze at the target is kept) and the body never yaws or moves, so the cast shadow (a rotation-symmetric hull) stays valid. (Q7) prefers-reduced-motion: no bursts, no walk; ONE slow gesture per figure per build (4.5 s head glance of .3 rad, 1.5 s after the pink mark ends). (Q8) greet(): the S2 companion (dynamic shadow like a walker) raises the arm nearer the narrator and waves for 3.5 s when the walking narrator is within 4.6 m (head follows her); under reduced motion: one slow raise / hold / lower of 7 s without waving, 2.5 s after the pink mark. During the gesture her shadow is rebuilt every frame with the arm hull (o.pt.sh). Random numbers: own generator seeded from the clock (never rnd()/sd: seeded layouts must not move). ID is reset in build(); the pivot groups of every registered figure (the whole figure for walkers) are held out of mergeStatic. */
let idleState = null;
const IDE = u => {
    u = Math.min(1, Math.max(0, u));
    const s = Math.sin(Math.PI * u);
    return s * s;
  },
  SS = u => {
    u = Math.min(1, Math.max(0, u));
    return u * u * (3 - 2 * u);
  };
function idle(g, o, w) {
  if (!idleState)
    idleState = { a: [], r: makeRng((((performance.now() * 1000) | 0) % 2147483000) + 7), lt: 0 };
  const a = { g, o, w, nx: null, b: null, kd: -1, done: 0, busy: 0, q8: 0, tg: null, lg: -1 };
  idleState.a.push(a);
  return a;
}
/* Idle glances go to POINTS OF INTEREST instead of a random sign. Per figure a.tg=[{x,y,z,wt,ok?},{f:()=>({x,y,z})|null,wt},{hz:1,wt}] (W-local points; ok() = visible now; f() = moving object read at burst start; hz = far horizon, random yaw +-.25..+-.5, pitch 0). idPick() weights them (wt), skips the one used last (a.lg / the first of a double glance), skips targets behind the figure (|yaw|>1.9 rad) and targets that would give no visible motion (clamped glance < .05 rad, e.g. the chimney top for the figure that already looks at it), and clamps yaw to the burst cap (.5, .22 with o.look) and pitch to .35 (.2 with o.look) around the rest pitch. Never the pink mark (idStep only runs after it is gone). IDD = glance envelope with a dwell (ramps .25 / plateau .5 / ramps .25), exactly 0 at both ends. Only kinds 0, 2, 3 use targets; kind 1 (weight shift) and reduced motion keep the r43/r49 behaviour. Randomness: ID.r only (clock-seeded). */
const IDD = u => SS(u / 0.25) * (1 - SS((u - 0.75) / 0.25));
function idPick(a, ban) {
  const g = a.g,
    r = idleState.r,
    lk = a.o.look || 0,
    cap = lk ? 0.22 : 0.5,
    pc = lk ? 0.2 : 0.35,
    hy = 1.68 * g.scale.y,
    gx = g.position.x,
    gz = g.position.z,
    c = [];
  let sw = 0;
  a.tg.forEach((t, i) => {
    if (i === ban || (t.ok && !t.ok())) return;
    let y, p;
    if (t.hz) {
      y = (r() < 0.5 ? -1 : 1) * (0.25 + 0.25 * r());
      p = 0;
    } else {
      const P = t.f ? t.f() : t;
      if (!P) return;
      const dx = P.x - gx,
        dz = P.z - gz;
      y = wrp(Math.atan2(dx, dz) - g.rotation.y);
      if (Math.abs(y) > 1.9) return;
      p = Math.atan2(P.y - hy, Math.hypot(dx, dz));
    }
    y = Math.max(-cap, Math.min(cap, y));
    p = Math.max(-pc, Math.min(pc, p - lk));
    if (Math.hypot(y, p) < 0.05) return; /* no visible motion (she already looks there): not a glance */
    c.push({ i, y, p, w: t.wt });
    sw += t.wt;
  });
  if (!c.length) return null;
  let x = r() * sw,
    s = c[0];
  for (const e of c) {
    x -= e.w;
    if (x <= 0) {
      s = e;
      break;
    }
  }
  return s;
}
/* Forward kinematics of arm q in the figure frame: elbow and hand centre (r75: shoulder (q*.205,1.47,0); elbow pivot (q*.012,-.235,0) in the arm; forearm .425; arm rotation Rx(x)Rz(z), elbow Rx(-f)) */
function fkArm(U, q) {
  const A = U.ag[q].rotation,
    f = -U.eb[q].rotation.x,
    th = A.x,
    z = A.z,
    R = v => {
      let x = v[0] * Math.cos(z) - v[1] * Math.sin(z),
        y = v[0] * Math.sin(z) + v[1] * Math.cos(z),
        zz = v[2];
      const y2 = y * Math.cos(th) - zz * Math.sin(th),
        z2 = y * Math.sin(th) + zz * Math.cos(th);
      return [x + q * 0.205, y2 + 1.47, z2];
    };
  return {
    e: R([q * 0.012, -0.235, 0]),
    h: R([q * 0.026, -0.235 - 0.425 * Math.cos(f), 0.425 * Math.sin(f)])
  };
}
/* When person 2 (walk2, chalk) leaves her waiting spot and walks towards the tip of the shadow, person 1 (static after her walk) turns chest and head a little towards her, follows her while she walks and crouches, and ~.9 s after she has finished eases back to the rest pose (looking up at the lamp). a.ov(now) is an override read by idStep: while it returns true it replaces the idle bursts (a running burst is cancelled first). Chest yaw = .22 x bearing (<= .42 rad) on the chest segment TC (head, arms and pack follow), head yaw = .45 x bearing (<= .9 rad, relative to the chest), head pitch relaxes from the lamp towards the horizon (-look x (1-.8k)). Only chest/head rotate, the figure does not move, so its cast shadow (rotation-symmetric hull, tip = measured point) is unchanged. No rnd()/ID.r draws. Reduced motion: no override (walk2 ends at once). */
function lampTurn(a, g, o) {
  const U = g.U,
    lk = o.look || 0,
    tc = U.tc || U.tr;
  let k = 0,
    lt = 0,
    off = 0,
    on0 = 0;
  a.ov = now => {
    if (reducedMotion.matches || !walk2) return false;
    const dt = lt ? Math.min(0.1, (now - lt) / 1000) : 0.016;
    lt = now;
    if (walk2.done && !off) off = now;
    const act = walk2.t0 !== null && (walk2.ci || 0) >= 1 && (!walk2.done || now - off < 1600);
    if (!act && k <= 0) return false;
    if (act && !on0) {
      on0 = 1;
      if (a.b) {
        idRest(a);
        a.b = null;
      }
    }
    k = Math.max(0, Math.min(1, k + ((act ? 1 : -1) * dt) / 0.9));
    const P = walk2.g.position,
      Y = wrp(Math.atan2(P.x - g.position.x, P.z - g.position.z) - g.rotation.y),
      Yc = Math.max(-1.9, Math.min(1.9, Y)),
      e = SS(k);
    tc.rotation.y = Math.max(-1, Math.min(1, Yc * 0.5)) * e;
    U.hd.rotation.y = Math.max(-0.85, Math.min(0.85, Yc * 0.4)) * e;
    U.hd.rotation.x =
      -lk * (1 - 0.8 * e) +
      0.22 *
        e; /* Chest .5 x bearing (<= 1 rad) + head .4 x bearing (<= .85 rad), head tilted .22 rad down towards her while she crouches at the mark */
    if (!act && k <= 0) {
      tc.rotation.y = 0;
      idRest(a);
      a.nx = now + 2500;
      on0 = 0;
      off = 0;
    }
    return true;
  };
  return a;
}
function idRest(a) {
  const u = a.g.U;
  for (const q of [-1, 1]) {
    u.lg[q].rotation.set(0, 0, 0);
    if (u.ag[q]) u.ag[q].rotation.set(0, 0, 0);
    if (u.eb && u.eb[q]) u.eb[q].rotation.x = 0;
  }
  u.hd.rotation.set(-(a.o.look || 0), 0, 0);
  if (u.kn)
    for (const q of [-1, 1]) {
      u.kn[q].rotation.x = 0;
      u.ak[q].rotation.x = 0;
    }
}
function idStep() {
  if (!idleState || (pinkMark && !pinkMark.off)) return;
  const now = performance.now(),
    dt = Math.min(0.1, (now - (idleState.lt || now)) / 1000),
    rm = reducedMotion.matches,
    r = idleState.r;
  idleState.lt = now;
  /* r133 (owner: not much CPU/GPU): idle poses are updated at most 30 times a second, so a scene where only idle
     figures move is redrawn at <= 30 fps (walkers, camera and other animations keep their own rate) */
  if (now - (idleState.ft || 0) < 32) return;
  idleState.ft = now;
  /* r136: an optional scene grid (idleState.gm ms, scene 6: 83.3 = 12 fps): a running generic burst is advanced only
     on a frame where a new grid tick starts, so all idle figures redraw on the same, fewer frames */
  const gk = idleState.gm ? Math.floor(now / idleState.gm) : 0,
    gSame = idleState.gm && gk === idleState.gkp;
  idleState.gkp = gk;
  for (const a of idleState.a) {
    if (a.busy || (a.w && [walk1, walk2, walk3].some(q => q && q.g === a.g && !q.done))) continue;
    const ov = a.ov && a.ov(now); /* r130: ov() === 2 = handled, nothing moved (no redraw) */
    if (ov) {
      if (ov !== 2) redraw = Math.max(redraw, 1);
      continue;
    }
    if (a.b && gSame) continue;
    if (a.nx === null) a.nx = now + (rm ? 1500 : 2500 + r() * 8000);
    if (!a.b) {
      if (now < a.nx || (rm && (a.done || a.q8))) continue;
      /* r133: an optional scene gate (idleState.gate = {ok(now), start(now), end()}, scene 6) spaces the bursts of
         all figures; a figure whose turn comes too early waits */
      const gt = !rm && idleState.gate;
      if (gt && !gt.ok(now)) {
        a.nx = now + 300 + r() * 2500;
        continue;
      }
      if (gt) {
        gt.start(now);
        a.gt = 1;
      }
      const U0 = a.g.U,
        al = [0, 1, 2, 3];
      if (!rm && U0.eb && U0.eb[1] && U0.eb[-1] && U0.ag[1] && U0.ag[-1]) {
        al.push(
          6
        ); /* r81 owner: kind 4 (pack strap) removed too */ /* r74 owner: kind 5 (scratch the neck, elbow raised) removed */
      } /* Hand/foot kinds */
      let kd = rm ? 0 : al[(r() * al.length) | 0];
      if (kd === a.kd) kd = al[(al.indexOf(kd) + 1) % al.length];
      a.kd = kd;
      a.b = {
        t0: now,
        T: rm ? 4500 : Math.max(kd === 4 ? 3000 : 0, 2000 + r() * 2200),
        kd,
        sg: r() < 0.5 ? -1 : 1,
        am: rm ? 1 : 0.75 + 0.5 * r(),
        gl: null
      };
      a.b.q = a.o.tape ? -1 : a.b.sg;
      if (!rm && a.tg && (kd === 0 || kd === 2 || kd === 3)) {
        const g1 = idPick(a, a.lg),
          g2 = g1 && kd === 2 ? idPick(a, g1.i) : null;
        if (g1) {
          a.b.gl = g2 ? [g1, g2] : [g1];
          a.lg = a.b.gl[a.b.gl.length - 1].i;
        }
      }
    }
    const b = a.b,
      u = (now - b.t0) / b.T,
      U = a.g.U;
    if (u >= 1) {
      idRest(a);
      if (a.xs) {
        a.xs = 0;
        const wk = [walk1, walk2, walk3].find(k => k && k.g === a.g);
        if (wk) shadowAt(wk.fx, wk.fz, wk);
      }
      a.b = null;
      a.done = 1;
      if (a.gt && idleState.gate) idleState.gate.end();
      a.gt = 0;
      a.nx = now + Math.min(28000, 5000 - Math.log(1 - r()) * 9000);
      redraw = Math.max(redraw, 1);
      continue;
    }
    const e = IDE(u),
      s = b.sg,
      lk = a.o.look || 0;
    if (b.gl) {
      const h = b.gl.length > 1 && u >= 0.5 ? 1 : 0,
        G = b.gl[h],
        ee = IDD(b.gl.length > 1 ? (u < 0.5 ? u * 2 : u * 2 - 1) : u);
      U.hd.rotation.y = G.y * ee;
      U.hd.rotation.x = -lk - G.p * ee;
    } /* Target glance */
    else if (b.kd === 0) U.hd.rotation.y = s * (rm ? 0.3 : lk ? 0.22 : 0.5) * e * b.am;
    else if (b.kd === 1) {
      U.lg[s].rotation.x = 0.08 * e * b.am;
      U.lg[-s].rotation.x = -0.04 * e * b.am;
      if (U.kn) U.kn[-s].rotation.x = 0.14 * e * b.am;
      /* r81 owner: no arm motion in the weight shift */ U.hd.rotation.y = s * 0.12 * e * b.am;
    } else if (b.kd === 2)
      U.hd.rotation.y = s * (lk ? 0.2 : 0.4) * Math.sin(2 * Math.PI * u) * Math.sin(Math.PI * u) * b.am;
    else if (b.kd === 3) {
      U.hd.rotation.x = -lk - s * (lk ? 0.06 : 0.16) * e * b.am;
      U.hd.rotation.y = -s * 0.18 * e * b.am;
    } /* Kind 3 = slow look up/down with a little yaw */
    else if (b.kd < 6) {
      /* 4 = adjust pack strap (hand to the front of the shoulder, ~1.5 s hold), 5 = scratch the back of the neck (small oscillation, head tilts to the hand). Arm q = random, the left one when o.tape. FK-checked: hand >= .2 m from the torso axis, outside the head */
      const q = b.q,
        E = IDD(u),
        t = (now - b.t0) / 1000,
        st = b.kd === 4,
        os = st ? 0 : Math.sin(6.2832 * 2.8 * t) * E;
      U.ag[q].rotation.set((st ? -0.15 : -2.4 + 0.05 * os) * E, 0, q * (st ? 0.45 : 0.5) * E);
      U.eb[q].rotation.x = -(st ? 2.2 : 2.3 - 0.1 * os) * E;
      U.hd.rotation.y = st ? q * 0.2 * E : 0;
      U.hd.rotation.x = -lk + (st ? 0.1 : 0.08) * E;
      U.hd.rotation.z = st ? 0 : -q * 0.12 * E;
      const wk = [walk1, walk2, walk3].find(k => k && k.g === a.g);
      if (wk && E > 0.02) {
        const P = fkArm(U, q),
          c = Math.cos(a.g.rotation.y),
          sn = Math.sin(a.g.rotation.y),
          wd = p => [p[0] * c + p[2] * sn, p[1], -p[0] * sn + p[2] * c];
        if (Math.hypot(P.h[0], P.h[2]) > 0.3 || Math.hypot(P.e[0], P.e[2]) > 0.3) {
          const e2 = wd(P.e),
            h2 = wd(P.h);
          a.xs = 1;
          shadowAt(
            wk.fx,
            wk.fz,
            wk,
            Object.assign({}, wk.o, {
              pt: { sh: [...ring(0.05, e2[1], e2[0], e2[2], 6), ...ring(0.06, h2[1], h2[0], h2[2], 6)] }
            })
          );
        }
      }
    } else {
      /* r58 R2 kind 6: short foot reposition, the lifted foot steps 6-12 cm sideways and back (hip groups only, no body translation) */
      const L = IDE((u - 0.05) / 0.35) + IDE((u - 0.6) / 0.35),
        la = SS((u - 0.1) / 0.25) * (1 - SS((u - 0.65) / 0.25));
      U.lg[s].rotation.set(-0.18 * L, 0, s * 0.1 * b.am * la);
      if (U.kn) {
        U.kn[s].rotation.x = 0.42 * L;
        U.ak[s].rotation.x = -0.24 * L;
      }
      U.hd.rotation.y = s * 0.08 * e * b.am;
    }
    redraw = Math.max(redraw, 1);
  }
}
