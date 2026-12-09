let lastView = null;
let cur = null,
  goal = null,
  mirror = null,
  eyePerson = null,
  zoomEye = null,
  aspectK = 1,
  home = null;
let tourRun = null,
  tourStops = [],
  tourReturn = 2.6,
  pinkMark = null,
  sightLine = null;
function fitR(P, az, el, c) {
  const f = new T.Vector3(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)),
    fw = f.clone().negate(),
    rt = new T.Vector3().crossVectors(fw, new T.Vector3(0, 1, 0)).normalize(),
    up = new T.Vector3().crossVectors(rt, fw),
    tv = Math.tan((cam.fov * Math.PI) / 360) * 0.86,
    th = tv * cam.aspect * (0.84 / 0.86); /* side margins: labels and the zoom buttons */
  let lo = 2,
    hi = 400;
  for (let it = 0; it < 40; it++) {
    const r = (lo + hi) / 2,
      e = c.clone().addScaledVector(f, r);
    let ok = true;
    for (const p of P) {
      const d = p.clone().sub(e),
        z = d.dot(fw);
      if (z < 0.5 || Math.abs(d.dot(rt)) / z > th || Math.abs(d.dot(up)) / z > tv) {
        ok = false;
        break;
      }
    }
    if (ok) hi = r;
    else lo = r;
  }
  return hi;
}
function setView(v) {
  const k = aspectK;
  /* Tour stops. Array form [az, el, r, tx, ty, tz, travel, hold, exact?]: exact stops (eye poses on a ray) keep r on
     every screen and may bring the camera down to 0.3 m (low: see tick). Object form (r116) {az, el, fit:[vec3 local],
     d, w}: target = centre of the points, r = the smallest distance that keeps them all in the view (fitR), so the
     stop frames what it must show on any aspect. */
  tourStops = (v.tour || []).map(a => {
    if (!Array.isArray(a)) {
      world.updateMatrixWorld(true);
      const P = a.fit.map(p => world.localToWorld(p.clone())),
        c = new T.Box3().setFromPoints(P).getCenter(new T.Vector3());
      return { az: a.az, el: a.el, r: fitR(P, a.az, a.el, c), tx: c.x, ty: c.y, tz: c.z, d: a.d, w: a.w || 0, low: 0 };
    }
    return {
      az: a[0],
      el: a[1],
      r: a[2] * (a[8] ? 1 : k),
      tx: a[3],
      ty: a[4],
      tz: a[5],
      d: a[6],
      w: a[7] || 0,
      low: a[8] ? 1 : 0
    };
  });
  tourReturn = v.ret || 2.6;
  zoomEye = v.zt ? { p: v.zt, r0: v.r0 * k, r1: v.r1, eye: v.eye } : null;
  let t = typeof v.t === "function" ? v.t(k) : v.t, /* a builder may make the home target depend on the aspect */
    r = v.r * k,
    az = v.az;
  if (v.fit) {
    /* r108: home view that frames given points (world-local) on any screen: target = centre of their box, distance =
       the smallest that keeps all of them inside 86 % of the view (the Tour button sits top left) */
    world.updateMatrixWorld(true);
    const P = v.fit.map(p => world.localToWorld(p.clone())),
      bx = new T.Box3().setFromPoints(P),
      c = bx.getCenter(new T.Vector3());
    t = [c.x, c.y, c.z];
    r = fitR(P, v.az, v.el, c);
    /* portrait screens: also try other azimuths (+-.7 rad) and keep the one that brings the camera closest */
    if (cam.aspect < 1)
      for (let a = v.az - 0.7; a <= v.az + 0.7001; a += 0.05) {
        const ra = fitR(P, a, v.el, c);
        if (ra < r * 0.97) {
          r = ra;
          az = a;
        }
      }
  }
  goal = { az, el: v.el, r, tx: t[0], ty: t[1], tz: t[2], lk: v.lk || 0 };
  home = Object.assign({}, goal);
  if (!cur) cur = Object.assign({}, goal);
}
/* batching: merges opaque Lambert meshes that are direct children of W and share a texture into ONE mesh (vertex colours keep each colour). Visually identical, far fewer draw calls. Skips: cut-away objects (occluders), billboards, transparent/shader/vertex-coloured/emissive/two-sided materials, groups. */
/* MergeStatic extended. Merges static, visible meshes (also those inside sub-groups, except the person eyePerson, the pink mark, the mirror and the occluders cut-away groups) that share the same render state: MeshLambert opaque, MeshBasic opaque, and MeshBasic transparent with depthWrite off (shadows, foam). The key is the texture IMAGE; each mesh's texture repeat is baked into its uv, so texRepeat() clones with different repeats merge too. Colour goes to vertex colours. Skipped: vertex-coloured, alphaTest, onBeforeCompile (water, flowers), renderOrder, depthTest/fog off, array materials, billboards billboardGeo, instanced. Geometry is unchanged (checked with tools/render-stats.mjs --merge). */
function mergeStatic() {
  const skip = new Set(),
    G = new Map(),
    ids = new Map(),
    hold = o => o.traverse(c => skip.add(c)),
    iid = t => {
      if (!ids.has(t)) ids.set(t, ids.size + 1);
      return ids.get(t);
    };
  occluders.forEach(o => o.ms.forEach(hold));
  if (eyePerson) hold(eyePerson);
  if (walk1) {
    hold(walk1.g);
    hold(walk1.sg);
  }
  if (walk2) {
    hold(walk2.g);
    hold(walk2.sg);
  }
  if (walk3) {
    hold(walk3.g);
    hold(walk3.sg);
  }
  poles.forEach(p => {
    hold(p.g);
    hold(p.s);
  });
  if (idleState) {
    idleState.a.forEach(a => {
      if (a.w) hold(a.g);
      else {
        const u = a.g.U;
        hold(u.hd);
        for (const q of [-1, 1]) {
          hold(u.lg[q]);
          if (u.ag[q]) hold(u.ag[q]);
        }
      }
    });
  }
  if (pinkMark) hold(pinkMark.g);
  if (sem) [sem.EX, sem.base, sem.cotes, sem.tris].forEach(hold); /* r147: tab 0 fades / toggles these per step */
  if (sightLine) hold(sightLine.g);
  dashLines.forEach(l => hold(l.g));
  if (mirror) hold(mirror.m);
  sheepAnim.forEach(q => hold(q.g));
  ducks.forEach(q => hold(q.g));
  if (mothState) {
    hold(mothState.g);
    hold(mothState.sh);
  }
  world.updateMatrixWorld(true);
  const Wi = new T.Matrix4().copy(world.matrixWorld).invert();
  world.traverseVisible(o => {
    if (skip.has(o)) return;
    const k = mergeKey(o, iid);
    if (k === null) return;
    if (!G.has(k)) G.set(k, []);
    G.get(k).push(o);
  });
  G.forEach(L => {
    if (L.length < 2) return;
    world.add(mergeBuild(L, Wi));
    L.forEach(o => {
      o.parent.remove(o);
      o.geometry.dispose();
      o.material.dispose();
    });
  });
  /* r111 (K1): the cut-away groups flagged userData.bake (houses, church nave, factory hall) are merged INSIDE their group */
  occluders.forEach(o =>
    o.ms.forEach(q => {
      if (q.userData && q.userData.bake) bakeGroup(q);
    })
  );
}
/* r111 (K1, owner). mergeKey/mergeBuild are the two halves of the old mergeStatic loop. mergeKey returns the batching key of a mesh (same render state = same key) or null if it must stay alone; mergeBuild(L, Pi) builds ONE mesh from the meshes of one key, baking Pi * matrixWorld into the vertices (Pi = inverse of the parent that will own the result) and each material colour into vertex colours. */
function mergeKey(o, iid) {
  const bm = T.Material.prototype.onBeforeCompile;
  if (!o.isMesh || o.isInstancedMesh || o.geometry === billboardGeo || o.renderOrder) return null;
  const m = o.material;
  if (
    o.isSkinnedMesh ||
    Array.isArray(m) ||
    m.alphaTest ||
    m.vertexColors ||
    m.onBeforeCompile !== bm ||
    m.depthTest === false ||
    m.fog === false ||
    m.alphaMap ||
    m.envMap ||
    m.lightMap ||
    m.aoMap ||
    m.blending !== T.NormalBlending ||
    m.colorWrite === false
  )
    return null;
  const t = m.map,
    ty = m.type,
    g = o.geometry;
  if (t && (!g.attributes.uv || t.offset.x || t.offset.y || t.rotation || t.center.x || t.center.y)) return null;
  let k;
  if (ty === "MeshLambertMaterial") {
    if (m.transparent || m.emissive.getHex() !== 0 || !g.attributes.normal) return null;
    k = "L";
  } else if (ty === "MeshBasicMaterial") {
    if (m.transparent) {
      if (m.depthWrite !== false) return null;
      k = "T" + m.opacity;
    } else {
      if (m.opacity !== 1 || m.depthWrite === false) return null;
      k = "B";
    }
  } else return null;
  return k + (m.stencilWrite ? "S" : "") + m.side + (t ? "|" + iid(t.image) + "|" + t.wrapS + t.wrapT : "");
}
function mergeBuild(L, Wi) {
  const m0 = L[0].material,
    t0 = m0.map,
    lam = m0.type === "MeshLambertMaterial",
    P = [],
    N = [],
    U = [],
    C = [];
  L.forEach(o => {
    o.updateWorldMatrix(true, false);
    const M = new T.Matrix4().multiplyMatrices(Wi, o.matrixWorld),
      g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(M),
      n = g.attributes.position.count,
      a = g.attributes.position.array,
      c = o.material.color;
    for (let i = 0; i < a.length; i++) P.push(a[i]);
    if (lam) {
      const b = g.attributes.normal.array;
      for (let i = 0; i < b.length; i++) N.push(b[i]);
    }
    if (t0) {
      const u = g.attributes.uv.array,
        rx = o.material.map.repeat.x,
        ry = o.material.map.repeat.y;
      for (let i = 0; i < n; i++) U.push(u[i * 2] * rx, u[i * 2 + 1] * ry);
    }
    for (let i = 0; i < n; i++) C.push(c.r, c.g, c.b);
    g.dispose();
  });
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(P, 3));
  if (lam) g.setAttribute("normal", new T.Float32BufferAttribute(N, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(C, 3));
  if (t0) g.setAttribute("uv", new T.Float32BufferAttribute(U, 2));
  let mp = null;
  if (t0) {
    mp = t0.clone();
    mp.repeat.set(1, 1);
    mp.needsUpdate = true;
  }
  return new T.Mesh(
    g,
    lam
      ? new T.MeshLambertMaterial({ map: mp, vertexColors: true, side: m0.side })
      : new T.MeshBasicMaterial({
          map: mp,
          vertexColors: true,
          side: m0.side,
          transparent: m0.transparent,
          opacity: m0.opacity,
          depthWrite: m0.depthWrite,
          stencilWrite: m0.stencilWrite,
          stencilRef: m0.stencilRef,
          stencilFunc: m0.stencilFunc,
          stencilZPass: m0.stencilZPass
        })
  ); /* Merged shadows keep the r68 stencil (the merged material is a new one, not a clone) */
}
/* r111 (K1): merges the meshes of one cut-away group inside the group. Meshes with an array of materials (house bodies) are first split into one mesh per material (geometry.groups). The merged materials are NEW and belong to this group only, so occFade (opacity per material, visible per group) keeps working. Only groups with userData.bake are touched: anything animated (smoke, walkers) is never inside them. */
function bakeGroup(g) {
  g.updateMatrixWorld(true);
  const arr = [];
  g.traverse(o => {
    if (o.isMesh && Array.isArray(o.material) && o.geometry.groups.length) arr.push(o);
  });
  arr.forEach(o => {
    const gi = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry;
    o.geometry.groups.forEach(q => {
      const bg = new T.BufferGeometry();
      for (const nm of ["position", "normal", "uv"]) {
        const at = gi.attributes[nm];
        if (!at) continue;
        bg.setAttribute(
          nm,
          new T.Float32BufferAttribute(at.array.slice(q.start * at.itemSize, (q.start + q.count) * at.itemSize), at.itemSize)
        );
      }
      const mm = new T.Mesh(bg, o.material[q.materialIndex]);
      mm.position.copy(o.position);
      mm.quaternion.copy(o.quaternion);
      mm.scale.copy(o.scale);
      o.parent.add(mm);
    });
    o.parent.remove(o);
    if (gi !== o.geometry) gi.dispose();
    o.geometry.dispose();
  });
  g.updateMatrixWorld(true);
  const Gi = new T.Matrix4().copy(g.matrixWorld).invert(),
    ids = new Map(),
    iid = t => {
      if (!ids.has(t)) ids.set(t, ids.size + 1);
      return ids.get(t);
    },
    G = new Map();
  g.traverseVisible(o => {
    const k = mergeKey(o, iid);
    if (k === null) return;
    if (!G.has(k)) G.set(k, []);
    G.get(k).push(o);
  });
  G.forEach(L => {
    if (L.length < 2) return;
    g.add(mergeBuild(L, Gi));
    L.forEach(o => {
      o.parent.remove(o);
      o.geometry.dispose();
      o.material.dispose();
    });
  });
}
