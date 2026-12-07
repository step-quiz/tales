/* sky: banded gradient dome + sprite clouds, follows the camera (skyGroup) */
const tSk = tex(
  4,
  256,
  x => {
    const a = new T.Color(HORIZON),
      b = new T.Color(0x5b8dcf),
      o = new T.Color();
    for (let y = 0; y < 256; y++) {
      const e = Math.max(0, (128 - y) / 128),
        q = Math.round(Math.min(1, e * 2.2) * 26) / 26;
      o.copy(a).lerp(b, q);
      dot(x, 0, y, "#" + o.getHexString(), 4, 1);
    }
  },
  37
);
/* Overcast dome for the rainy puddle scene: same banding as tSk, but from the rain fog colour at the horizon to a
   dull blue-grey overhead, so the sky (and its reflection in the puddle) matches the shadowless light. */
const tSkR = tex(
  4,
  256,
  x => {
    const a = new T.Color(HORIZON).multiply(new T.Color(0.8, 0.84, 0.88)),
      b = new T.Color(0x8e9aa6),
      o = new T.Color();
    for (let y = 0; y < 256; y++) {
      const e = Math.max(0, (128 - y) / 128),
        q = Math.round(Math.min(1, e * 2.2) * 26) / 26;
      o.copy(a).lerp(b, q);
      dot(x, 0, y, "#" + o.getHexString(), 4, 1);
    }
  },
  37
);
const skyGroup = new T.Group(),
  clouds = [],
  cmV = [tCl, tCl2, tCl3].map(
    m =>
      new T.MeshBasicMaterial({
        map: m,
        transparent: true,
        alphaTest: 0.04,
        side: T.DoubleSide,
        fog: false,
        depthWrite: false,
        depthTest: true
      })
  ),
  cmC = new T.MeshBasicMaterial({
    map: tCi,
    transparent: true,
    alphaTest: 0.04,
    side: T.DoubleSide,
    fog: false,
    depthWrite: false,
    depthTest: true
  });
{
  const d = new T.Mesh(
    new T.SphereGeometry(500, 24, 16),
    new T.MeshBasicMaterial({ map: tSk, side: T.BackSide, fog: false, depthWrite: false, depthTest: false })
  );
  d.renderOrder = -2;
  skyGroup.add(d);
  const r =
      makeRng(
        41
      ); /* Clouds are transparent, so they are drawn after all opaque scenery regardless of renderOrder; with depthTest off they passed in front of the tower, trees and hills. Now depth-tested at D=560 (far plane 600, hills reach 440), the dome stays depth-less */
  for (let i = 0; i < 15; i++) {
    const ph = (i / 15) * 6.2832 + r() * 0.3,
      el = (7 + r() * 26) * 0.01745,
      w = (90 + r() * 70) * 1.3,
      D = 560,
      m = new T.Mesh(new T.PlaneGeometry(w, w * 0.375), cmV[Math.floor(hs(i * 3.7 + 1.3, 41.5) * 3)]);
    if (hs(i * 5.1 + 2.2, 43.7) > 0.5) m.scale.x = -1;
    m.position.set(D * Math.cos(el) * Math.sin(ph), D * Math.sin(el), D * Math.cos(el) * Math.cos(ph));
    m.lookAt(0, 0, 0);
    m.renderOrder = -1;
    skyGroup.add(m);
    clouds.push({ m, ph, el, D, om: 0.0014 + 0.001 * r() });
  }
  {
    const ph = r() * 6.2832,
      el = (31 + r() * 7) * 0.01745,
      w = 330,
      D = 560,
      m = new T.Mesh(new T.PlaneGeometry(w, w * 0.1875), cmC);
    m.position.set(D * Math.cos(el) * Math.sin(ph), D * Math.sin(el), D * Math.cos(el) * Math.cos(ph));
    m.lookAt(0, 0, 0);
    m.renderOrder = -1;
    skyGroup.add(m);
    clouds.push({ m, ph, el, D, om: 0.0011 });
  }
}
/* All clouds drift slowly round the vertical axis, same sense (wind), each at its own rate (.0014-.0024 rad/s = 5-8 deg/min). updCl(tm) is called from tick: 15 Hz gate in scenes 1-3, 2 Hz in the chimney scene (index 3); not in the night scene (clouds hidden); frozen under reduced motion. */
function updCl(tm) {
  for (const c of clouds) {
    const a = c.ph + c.om * tm;
    c.m.position.set(
      c.D * Math.cos(c.el) * Math.sin(a),
      c.D * Math.sin(c.el),
      c.D * Math.cos(c.el) * Math.cos(a)
    );
    c.m.lookAt(0, 0, 0);
  }
}
scene.add(skyGroup);
const billboardGeo = (() => {
  const g = new T.BufferGeometry();
  g.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      [-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0, 0, 0, -0.5, 0, 0, 0.5, 0, 1, 0.5, 0, 1, -0.5],
      3
    )
  );
  g.setAttribute("uv", new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1], 2));
  g.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]);
  return g;
})();
const ft = (() => {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const x = c.getContext("2d"),
    g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,.95)");
  g.addColorStop(0.55, "rgba(255,255,255,.45)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 70; i++) {
    const a = Math.random() * 6.28,
      d = Math.random() * 46;
    x.fillStyle = "rgba(255,255,255," + (0.2 + Math.random() * 0.4) + ")";
    x.beginPath();
    x.arc(64 + d * Math.cos(a), 64 + d * Math.sin(a), 2 + Math.random() * 5, 0, 6.28);
    x.fill();
  }
  return new T.CanvasTexture(c);
})();
