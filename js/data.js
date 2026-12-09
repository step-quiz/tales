const V1_ = [
  { sh: 7.23, po: 1, ps: 0.82 },
  { sh: 6.9, po: 1.2, ps: 0.93 },
  { sh: 9.2, po: 1.5, ps: 1.34 }
];
const V2_ = [
  { ab: 15, bc: 10, cd: 12 },
  { ab: 12, bc: 9, cd: 14 },
  { ab: 14, bc: 8, cd: 9 }
];
const V3_ = [
  { ey: 1.64, e: 2.35, d: 28.4 },
  { ey: 1.58, e: 1.9, d: 27.9 },
  { ey: 1.7, e: 2.4, d: 26.1 }
];
const V4_ = [
  { h: 3, e: 1.6, d: 14.2, f: 4.3, b: 5.85 },
  { h: 3, e: 1.58, d: 11.6, f: 3.9, b: 5.45 },
  { h: 3, e: 1.68, d: 16.5, f: 5.4, b: 6.95 }
];
const V5_ = [
  { h: 1.72, x: 6.4, s: 2.6, b: 4.3 },
  { h: 1.65, x: 7.3, s: 2.1, b: 3.7 },
  { h: 1.8, x: 5.1, s: 3.3, b: 6.2 }
];
/* r127 scene 6 (pati): gs = shadow of a goal post (from its foot to the end of the shadow, m; the goal is 2 m high
   = 10 pams), d = ground distance from the point under the ring to the wall, w = height of the centre of the ring
   shadow on the wall; d = 2 m (wall to CD) + 1.6 m (ring centre inside the line). Ring height H = d * 2 / gs + w (3,05 m; b = minibasket 2,60 m; c 3,10 m).
   r128 (owner): the card gives them in spans of 20 cm, half spans allowed: a 16/18/4, b 18/18/3, c 20/18/6,5 pams. */
const V6_ = [
  { gs: 3.2, d: 3.6, w: 0.8 },
  { gs: 3.6, d: 3.6, w: 0.6 },
  { gs: 4, d: 3.6, w: 1.3 }
];
const fmtNum = x => String(Math.round(x * 100) / 100).replace(".", ",");
const SLUGS = ["arbre", "riu", "mirall", "xemeneia", "fanal", "pati", "semafor"]; /* r147: 6 = tab 0, the worked example */
function readHash() {
  const h = location.hash.slice(1).replace(/[-&]?vista$/, ""),
    m = h.match(/^(arbre|riu|mirall|xemeneia|fanal|pati|semafor)-([abc])$/);
  if (m) {
    variant = "abc".indexOf(m[2]);
    return SLUGS.indexOf(m[1]);
  }
  variant = Math.max(0, ["a", "b", "c"].indexOf(h));
  return null;
}
