/* small pixel-art textures: hard-pixel magnification (nearest), trilinear mipmaps: late-90s PC look */
const gt = tex(
  64,
  64,
  (x, r) => {
    x.fillStyle = "#74994d";
    x.fillRect(0, 0, 64, 64);
    const G = ["#628a40", "#86ad58", "#587f3a", "#93b862", "#6d9446"];
    for (let i = 0; i < 460; i++) dot(x, r() * 64, r() * 64, G[(r() * 5) | 0], 1, 1 + ((r() * 3) | 0));
  },
  3
);
/* The 6 flower pixels were removed from gt (they formed a lattice every 4 m; real flowers exist: tFl/meadow). tMc = tileable luminance noise from periodic sines (no RNG), sampled at ~13 m and ~2.4 m by the ground shader: green on green only (r38), mean factor ~1. vUv already includes the texture repeat (4 m per unit). */
const tMc = tex(
  64,
  64,
  x => {
    for (let j = 0; j < 64; j++)
      for (let i = 0; i < 64; i++) {
        const u = (i / 64) * 6.2832,
          v = (j / 64) * 6.2832,
          n =
            0.5 +
            0.18 * Math.sin(u + 1.7 * Math.sin(v)) +
            0.14 * Math.sin(2 * v + u + 1) +
            0.1 * Math.sin(3 * u - 2 * v + 2),
          g = Math.round(n * 255);
        dot(x, i, j, "rgb(" + g + "," + g + "," + g + ")");
      }
  },
  181,
  { lin: 1 }
);
function macroHook(mt) {
  mt.onBeforeCompile = sh => {
    sh.uniforms.uRQ = retroOn;
    sh.uniforms.uRQL = retroLevels;
    sh.uniforms.tMc = { value: tMc };
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <map_pars_fragment>", "#include <map_pars_fragment>\nuniform sampler2D tMc;")
      .replace(
        "#include <map_fragment>",
        "#include <map_fragment>\n{float m=texture2D(tMc,vUv*.31).g*.6+texture2D(tMc,vUv*1.7+.37).g*.4;diffuseColor.rgb*=.86+.28*m;}"
      );
  };
  return mt;
}
const rt = tex(
  64,
  64,
  (x, r) => {
    x.fillStyle = "#8d887c";
    x.fillRect(
      0,
      0,
      64,
      64
    ); /* Gravel, no outlines: soft blotches + many small pebbles + a few larger stones; hue 25-55, sat <= 10 % */
    for (let i = 0; i < 7; i++) {
      x.globalAlpha = 0.12;
      dot(x, r() * 64, r() * 64, "hsl(" + (30 + r() * 20) + ",7%," + (r() < 0.5 ? 38 : 56) + "%)", 16, 16);
    }
    x.globalAlpha = 1;
    for (let i = 0; i < 260; i++) {
      const l = 47 + (r() - 0.5) * 0.16 * 100;
      dot(
        x,
        r() * 64,
        r() * 64,
        "hsl(" + (25 + r() * 30) + ",8%," + l + "%)",
        1 + ((r() * 3) | 0),
        1 + ((r() * 2) | 0)
      );
    }
    for (let i = 0; i < 25; i++) {
      const X = r() * 64,
        Y = r() * 64,
        l = 40 + r() * 22,
        hu = 25 + r() * 30;
      dot(x, X, Y, "hsl(" + hu + ",9%," + l + "%)", 3 + ((r() * 2) | 0), 2 + ((r() * 2) | 0));
      dot(x, X, Y, "hsl(" + hu + ",9%," + (l + 10) + "%)", 1, 1);
    }
  },
  5
);
const tSt = tex(
  64,
  64,
  (x, r) => {
    x.fillStyle = "#5b5244";
    x.fillRect(0, 0, 64, 64);
    for (let w = 0; w < 4; w++) {
      let X = -(w % 2) * 14 - ((r() * 6) | 0);
      while (X < 64) {
        const bw = 18 + ((r() * 16) | 0),
          l = 150 + ((r() * 55) | 0);
        dot(x, X + 1, w * 16 + 1, "rgb(" + l + "," + (l - 13) + "," + (l - 36) + ")", bw - 2, 14);
        dot(x, X + 1, w * 16 + 1, "rgb(" + (l + 18) + "," + (l + 5) + "," + (l - 18) + ")", bw - 2, 1);
        dot(x, X + 1, w * 16 + 14, "rgb(" + (l - 30) + "," + (l - 42) + "," + (l - 62) + ")", bw - 2, 1);
        for (let k = 0; k < 7; k++)
          dot(
            x,
            X + 1 + r() * (bw - 3),
            w * 16 + 2 + r() * 12,
            r() < 0.5
              ? "rgb(" + (l - 22) + "," + (l - 35) + "," + (l - 55) + ")"
              : "rgb(" + (l + 14) + "," + l + "," + (l - 24) + ")",
            1,
            1
          );
        X += bw;
      }
    }
  },
  7
);
/* Honey-gold ashlar, six courses per 2 m tile (~.33 m), blocks .45-.95 m, a few darker/greyer blocks; used ONLY by the scene-3 campanar and church (tSt stays for the rest). */
const tAs = tex(
  128,
  128,
  (x, r) => {
    x.fillStyle = "#8d7550";
    x.fillRect(0, 0, 128, 128);
    let Y = 0;
    const C = (a, b, c) =>
      "rgb(" +
      Math.max(0, Math.min(255, a | 0)) +
      "," +
      Math.max(0, Math.min(255, b | 0)) +
      "," +
      Math.max(0, Math.min(255, c | 0)) +
      ")";
    /* 128 px per 2 m tile (64 px/m). Courses 22,21,22,21,21,21 = 128 px; every course is a list of blocks summing to EXACTLY 128 px and each block is also drawn at -128, so the tile has no seam (the 64 px version left the last block of each course unclosed). 3 tones, ~7 % lighter repair blocks, light top/left edge, 2 px dark bottom edge, pitting clusters. */
    [22, 21, 22, 21, 21, 21].forEach((h, w) => {
      const bs = [];
      let q = 0;
      while (q < 128) {
        let bw = 30 + ((r() * 30) | 0);
        if (128 - q - bw < 28) bw = 128 - q;
        bs.push(bw);
        q += bw;
      }
      let X = (w % 2 ? 18 : 0) + ((r() * 10) | 0);
      bs.forEach(bw => {
        const rep = r() < 0.07,
          l = 206 + [-14, 0, 12][(r() * 3) | 0] + ((r() * 22) | 0) + (rep ? 10 : 0),
          g = r() < 0.2 ? -14 : 0,
          y = rep ? 8 : 0,
          pits = [];
        for (let k = 0; k < 3; k++) {
          const cx = 2 + r() * (bw - 6),
            cy = 3 + r() * (h - 8),
            n = 2 + ((r() * 3) | 0);
          for (let j = 0; j < n; j++)
            pits.push([cx + ((r() * 4) | 0) - 1, cy + ((r() * 3) | 0) - 1, r() < 0.7]);
        }
        [0, -128].forEach(o => {
          const px = (X % 128) + o;
          dot(x, px + 1, Y + 1, C(l, l - 30 + g + y, l - 86 + g), bw - 1, h - 1);
          dot(x, px + 1, Y + 1, C(l + 14, l - 12, l - 66), bw - 1, 1);
          dot(x, px + 1, Y + 2, C(l + 7, l - 21, l - 76), 1, h - 4);
          dot(x, px + bw - 1, Y + 2, C(l - 16, l - 46, l - 98), 1, h - 4);
          dot(x, px + 1, Y + h - 2, C(l - 36, l - 64, l - 114), bw - 1, 2);
          pits.forEach(t =>
            dot(
              x,
              px + 1 + t[0],
              Y + 1 + t[1],
              t[2] ? C(l - 28, l - 58, l - 106) : C(l + 12, l - 18, l - 72),
              1,
              1
            )
          );
        });
        X += bw;
      });
      Y += h;
    });
  },
  47,
  { lin: 1 }
);
/* r47 rose window (rosassa): carved stone ring, twelve spokes, two rings of glass, hub; drawn inside a circle (CircleGeometry, no alpha needed) */
const tRo = tex(
  64,
  64,
  (x, r) => {
    const C = 32;
    for (let j = 0; j < 64; j++)
      for (let i = 0; i < 64; i++) {
        const dx = i + 0.5 - C,
          dy = j + 0.5 - C,
          d = Math.hypot(dx, dy);
        if (d > 31.5) continue;
        let c = "#d8b878";
        if (d < 28.5) c = "#bf9b62";
        if (d < 26) {
          const an = Math.atan2(dy, dx) / (Math.PI / 6),
            fr = Math.abs(an - Math.round(an)),
            sk = Math.floor((an + 12.5) % 12);
          c =
            d < 5.5 || (d > 14 && d < 16.5) || (d > 24 && d < 26) || fr * (Math.PI / 6) * d < 1.25
              ? "#d2b076"
              : (sk + (d > 16.5 ? 1 : 0)) % 2
                ? "#33406a"
                : "#1c2036";
        }
        dot(x, i, j, c, 1, 1);
      }
  },
  53
);
/* r47 rubble masonry of the nave (third photo): small irregular stones .15-.4 m in dark mortar, a few putlog holes; ashlar (tAs) is kept for quoins, buttresses and the tower */
const tRu = tex(
  128,
  128,
  (x, r) => {
    x.fillStyle = "#6f6048";
    x.fillRect(0, 0, 128, 128);
    const MO = "#6f6048";
    let Y = 0;
    /* 128 px per 2 m; rows and stones close exactly at 128 px (wrap copies at -128): no seam; rounded stone corners, per-stone tone, pitting. */
    const hs = [];
    let q = 0;
    while (q < 128) {
      let h = 12 + ((r() * 10) | 0);
      if (128 - q - h < 12) h = 128 - q;
      hs.push(h);
      q += h;
    }
    hs.forEach(h => {
      const ws = [];
      let u = 0;
      while (u < 128) {
        let w = 14 + ((r() * 22) | 0);
        if (128 - u - w < 14) w = 128 - u;
        ws.push(w);
        u += w;
      }
      let X = (r() * 16) | 0;
      ws.forEach(w => {
        const l = 170 + ((r() * 52) | 0),
          g = r() < 0.3 ? -16 : 0,
          s2 = r() < 0.25 ? 10 : 0,
          pits = [];
        for (let k = 0; k < 2; k++) pits.push([2 + r() * (w - 6), 2 + r() * (h - 6), r() < 0.65]);
        [0, -128].forEach(o => {
          const px = (X % 128) + o;
          dot(
            x,
            px + 1,
            Y + 1,
            "rgb(" + (l - s2) + "," + (l - 26 + g) + "," + (l - 76 + g + s2) + ")",
            w - 1,
            h - 1
          );
          dot(
            x,
            px + 1,
            Y + 1,
            "rgb(" + Math.min(255, l + 12) + "," + (l - 12) + "," + (l - 60) + ")",
            w - 1,
            1
          );
          dot(x, px + 1, Y + h - 2, "rgb(" + (l - 40) + "," + (l - 66) + "," + (l - 110) + ")", w - 1, 2);
          [
            [px + 1, Y + 1],
            [px + w - 1, Y + 1],
            [px + 1, Y + h - 1],
            [px + w - 1, Y + h - 1]
          ].forEach(c => dot(x, c[0], c[1], MO, 1, 1));
          pits.forEach(t =>
            dot(
              x,
              px + 1 + t[0],
              Y + 1 + t[1],
              t[2]
                ? "rgb(" + (l - 34) + "," + (l - 60) + "," + (l - 104) + ")"
                : "rgb(" + Math.min(255, l + 14) + "," + (l - 14) + "," + (l - 66) + ")",
              1 + ((t[0] | 0) % 2),
              1
            )
          );
        });
        X += w;
      });
      Y += h;
    });
    for (let k = 0; k < 3; k++) dot(x, 8 + r() * 108, 8 + r() * 108, "#3a2f22", 4, 4);
  },
  61,
  { lin: 1 }
);
/* r47 plank door */
const tDr = tex(
  32,
  32,
  (x, r) => {
    x.fillStyle = "#4a2d1a";
    x.fillRect(0, 0, 32, 32);
    for (let p = 0; p < 6; p++) {
      const l = (r() * 16) | 0;
      dot(
        x,
        p * 5 + 1,
        0,
        "rgb(" + (96 + l) + "," + ((60 + l * 0.6) | 0) + "," + ((36 + l * 0.4) | 0) + ")",
        4,
        32
      );
      dot(x, p * 5, 0, "#2a1a0e", 1, 32);
    }
    dot(x, 0, 6, "#2a2622", 32, 2);
    dot(x, 0, 22, "#2a2622", 32, 2);
  },
  59
);
const tRf = tex(
  64,
  64,
  (x, r) => {
    x.fillStyle = "#4d2418";
    x.fillRect(0, 0, 64, 64);
    for (let w = 0; w < 8; w++)
      for (let c = 0; c < 8; c++) {
        const l = r(),
          X = c * 8 + (w % 2) * 4;
        dot(
          x,
          X % 64,
          w * 8,
          "rgb(" + ((138 + l * 44) | 0) + "," + ((58 + l * 20) | 0) + "," + ((38 + l * 14) | 0) + ")",
          7,
          7
        );
        dot(
          x,
          X % 64,
          w * 8,
          "rgb(" + ((176 + l * 30) | 0) + "," + ((86 + l * 14) | 0) + "," + 56 + ")",
          7,
          1
        );
        if (X > 56)
          dot(
            x,
            0,
            w * 8,
            "rgb(" + ((138 + l * 44) | 0) + "," + ((58 + l * 20) | 0) + "," + ((38 + l * 14) | 0) + ")",
            3,
            7
          );
      }
  },
  9
);
const tFo = tex(
  32,
  32,
  (x, r) => {
    x.fillStyle = "#bdbdbd";
    x.fillRect(0, 0, 32, 32);
    for (let i = 0; i < 150; i++) {
      const l = r() < 0.5 ? "#8e8e8e" : "#e4e4e4";
      dot(x, r() * 32, r() * 32, l, 1, 2 + ((r() * 4) | 0));
    }
  },
  11
);
const tBk = tex(
  16,
  32,
  (x, r) => {
    x.fillStyle = "#b4b4b4";
    x.fillRect(0, 0, 16, 32);
    for (let i = 0; i < 40; i++)
      dot(x, r() * 16, r() * 32, r() < 0.6 ? "#7c7c7c" : "#d8d8d8", 1, 3 + ((r() * 8) | 0));
  },
  13
);
/* Plane-tree bark (patchy cream/olive/grey), 32x32, wraps both ways */
const tBkP = tex(
  32,
  32,
  (x, r) => {
    x.fillStyle = "#b9b19a";
    x.fillRect(0, 0, 32, 32);
    const P = ["#d3cbb2", "#a8a98a", "#8f8a78", "#c4bda2"];
    for (let i = 0; i < 16; i++) {
      const w = 4 + ((r() * 7) | 0),
        h = 4 + ((r() * 7) | 0),
        X = r() * 32,
        Y = r() * 32,
        c = P[(r() * 4) | 0];
      [0, -32].forEach(ox => [0, -32].forEach(oy => dot(x, X + ox, Y + oy, c, w, h)));
    }
    for (let i = 0; i < 30; i++) dot(x, r() * 32, r() * 32, "rgba(70,62,50,.35)", 1, 1 + ((r() * 2) | 0));
  },
  191
);
const tRk = tex(
  32,
  32,
  (x, r) => {
    x.fillStyle = "#c2c2c2";
    x.fillRect(0, 0, 32, 32);
    for (let i = 0; i < 120; i++) {
      const l = 150 + ((r() * 90) | 0);
      dot(
        x,
        r() * 32,
        r() * 32,
        "rgb(" + l + "," + l + "," + l + ")",
        1 + ((r() * 3) | 0),
        1 + ((r() * 2) | 0)
      );
    }
    for (let k = 0; k < 3; k++) {
      let X = r() * 32,
        Y = r() * 32;
      for (let j = 0; j < 8; j++) {
        dot(x, X, Y, "#6a6a6a");
        X += r() < 0.5 ? 1 : 0;
        Y += 1;
      }
    }
  },
  17
);
/* Rock texture 64x32 for rock() only. Left half (u 0-.5) = the tRk side stone, right half (u .5-1) = lighter weathered top with moss. rockGeo() maps top-facing triangles to the right half, so no vertex colours are needed and mergeStatic still merges the rocks. */
const tRk2 = tex(
  64,
  32,
  (x, r) => {
    x.drawImage(tRk.image, 0, 0);
    x.fillStyle = "#d4d4cc";
    x.fillRect(32, 0, 32, 32);
    for (let i = 0; i < 120; i++) {
      const l = 185 + ((r() * 60) | 0);
      dot(
        x,
        32 + r() * 32,
        r() * 32,
        "rgb(" + l + "," + l + "," + (l - 4) + ")",
        1 + ((r() * 3) | 0),
        1 + ((r() * 2) | 0)
      );
    }
    for (let i = 0; i < 11; i++)
      dot(
        x,
        34 + r() * 24,
        r() * 28,
        "rgba(104,128,78," + (0.28 + r() * 0.14) + ")",
        3 + ((r() * 4) | 0),
        2 + ((r() * 3) | 0)
      );
    for (let k = 0; k < 2; k++) {
      let X = 34 + r() * 26,
        Y = r() * 32;
      for (let j = 0; j < 7; j++) {
        dot(x, X, Y, "#8a8a84");
        X += r() < 0.5 ? 1 : 0;
        Y += 1;
      }
    }
  },
  223
);
const tWa = tex(
  64,
  64,
  (x, r) => {
    x.fillStyle = "#d8d8d8";
    x.fillRect(0, 0, 64, 64);
    for (let i = 0; i < 90; i++) dot(x, r() * 64, r() * 64, r() < 0.5 ? "#c4c4c4" : "#ececec", 3 + ((r() * 9) | 0), 1);
  },
  19
);
const tLf = tex(
  32,
  32,
  (x, r) => {
    x.fillStyle = "#d2d2d2";
    x.fillRect(0, 0, 32, 32);
    for (let i = 0; i < 70; i++) {
      const l = r() < 0.55 ? "#9a9a9a" : "#f4f4f4";
      dot(x, r() * 32, r() * 32, l, 1 + ((r() * 3) | 0), 1 + ((r() * 2) | 0));
    }
  },
  23
);
/* r111 (X2, owner): atlas of 3 fir silhouettes, 64 px each in a 256x128 texture (slot 3 empty so the size stays a power of two). Slot 0 = the original silhouette, pixel for pixel; slot 1 = slender spruce (6 tiers), slot 2 = broad fir with a few big tiers and a bare spike on top. forest() picks the slot with hs() (never rnd()/r(): layouts do not move) and shifts the u coordinate by slot/4. */
const tPb = tex(
  256,
  128,
  (x, r) => {
    const P = ["#1c4a29", "#245a33", "#2f6d3e", "#16391f"],
      fir = (ox, y0, y1, pitch, tiers, w0, wk, trunkH) => {
        for (let y = y0; y < y1; y++) {
          const t = Math.min(tiers - 1, Math.floor((y - y0) / pitch)),
            f = ((y - y0) % pitch) / pitch,
            hw = (w0 + t * wk) * (0.3 + 0.7 * f) + 0.6;
          for (let X = Math.round(32 - hw); X < Math.round(32 + hw); X++) {
            const d = (X - 32) / hw;
            let k = d < -0.35 ? 2 : d > 0.3 ? 3 : 1;
            if (r() < 0.22) k = (k + 1) % 4;
            dot(x, ox + X, y, P[k], 1, 1);
          }
        }
        dot(x, ox + 30, 112, "#4a3526", 4, trunkH);
      };
    fir(0, 3, 114, 22, 5, 3, 5.6, 16);
    fir(64, 3, 114, 18, 6, 2, 3.9, 16);
    fir(128, 22, 114, 23, 4, 6, 5.4, 16);
    dot(x, 128 + 31, 5, "#245a33", 2, 18);
  },
  29
);
/* r111 (X1): cloudFill paints a cloud (array of blobs [x, y, rx, ry]) on a 256x96 canvas: alpha rounded to 8 levels, white top, pale blue-grey middle, grey flat base. tCl is the original cumulus, the two new textures are the other shapes of the same family a single fair-weather sky really mixes: tCl2 small compact cumulus (humilis), tCl3 flat elongated stratocumulus. */
const cloudFill = (x, B) => {
  for (let j = 0; j < 88; j++)
    for (let i = 0; i < 256; i++) {
      let d = 0,
        ym = 0;
      for (const b of B) {
        const dx = (i - b[0]) / b[2],
          dy = (j - b[1]) / b[3],
          q = 1 - (dx * dx + dy * dy);
        if (q > 0) {
          d += q;
          ym = Math.max(ym, b[1] + b[3]);
        }
      }
      const a = Math.round(Math.min(1, d * 1.5) * 8) / 8;
      if (a > 0)
        dot(
          x,
          i,
          j,
          "rgba(" +
            (j < ym - 24 ? "255,255,255" : j < ym - 10 ? "232,238,243" : "203,214,224") +
            "," +
            a +
            ")",
          1,
          1
        );
    }
};
const tCl = tex(
  256,
  96,
  (x, r) => {
    const B = [];
    for (let i = 0; i < 12; i++) B.push([36 + r() * 184, 52 + r() * 10, 18 + r() * 24, 10 + r() * 14]);
    cloudFill(x, B);
  },
  31,
  { lin: 1 }
);
const tCl2 = tex(
    256,
    96,
    (x, r) => {
      const B = [];
      for (let i = 0; i < 6; i++) B.push([76 + r() * 104, 54 + r() * 8, 15 + r() * 13, 13 + r() * 13]);
      cloudFill(x, B);
    },
    32,
    { lin: 1 }
  ),
  tCl3 = tex(
    256,
    96,
    (x, r) => {
      const B = [];
      for (let i = 0; i < 15; i++) B.push([22 + r() * 212, 60 + r() * 7, 12 + r() * 12, 6 + r() * 6]);
      cloudFill(x, B);
    },
    33,
    { lin: 1 }
  );
/* One elongated cirrus sprite (thin bands), own material (tinted in rainSky like the other clouds) */
const tCi = tex(
  256,
  48,
  (x, r) => {
    for (let k = 0; k < 6; k++) {
      const cy = 8 + k * 6 + r() * 3,
        L = 70 + r() * 150,
        c0 = r() * (256 - L),
        th = 1 + r() * 1.6,
        A = 0.25 + r() * 0.3;
      for (let i = 0; i < L; i++) {
        const f = Math.sin((i / L) * Math.PI),
          yy = cy + Math.sin(i * 0.05 + k) * 1.2;
        for (let j = -2; j <= 2; j++) {
          const a = Math.round(A * f * Math.max(0, 1 - Math.abs(j) / (th + 1)) * 8) / 8;
          if (a > 0) dot(x, c0 + i, yy + j, "rgba(246,249,252," + a + ")", 1, 1);
        }
      }
    }
  },
  199,
  { lin: 1 }
);
const tPv = tex(
  64,
  64,
  (x, r) => {
    x.fillStyle = "#a8a191";
    x.fillRect(0, 0, 64, 64);
    for (let i = 0; i < 260; i++) {
      const l = r() < 0.5 ? "rgba(0,0,0,.05)" : "rgba(255,255,255,.07)";
      dot(x, r() * 64, r() * 64, l, 1 + ((r() * 2) | 0), 1);
    }
    for (let i = 0; i < 14; i++) {
      const X = r() * 64,
        Y = r() * 64;
      dot(x, X, Y, "#968f80", 2, 1);
      dot(x, X, Y - 1, "#bab3a3", 1, 1);
    }
  },
  43
);
/* Human-scale slabs. 128 px = 4 m (32 px/m): rows 14-18 px (.44-.56 m, summing to 128), slabs .9-1.9 m in running bond with a small random start; every row closes at EXACTLY 128 px (wrap copies at -128) so the 4 m tile has no seam. Joints stay on the world x/z axes. tPv stays as the 64 px border texture. paveSlabs gets its OWN rng (seed 173) so the dry and the wet variant (tPlW) share the identical slab layout. */
const PVH = [16, 14, 18, 15, 17, 16, 14, 18];
function paveBase(x, r) {
  x.fillStyle = "#a8a191";
  x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 520; i++) {
    const l = r() < 0.5 ? "rgba(0,0,0,.05)" : "rgba(255,255,255,.07)";
    dot(x, r() * 128, r() * 128, l, 1 + ((r() * 2) | 0), 1);
  }
  for (let i = 0; i < 28; i++) {
    const X = r() * 128,
      Y = r() * 128;
    dot(x, X, Y, "#968f80", 2, 1);
    dot(x, X, Y - 1, "#bab3a3", 1, 1);
  }
}
function paveSlabs(x, r, J, Lh) {
  let Y = 0;
  for (let w = 0; w < 8; w++) {
    const h = PVH[w];
    let q = 0,
      X = (w % 2) * 16 + ((r() * 6) | 0);
    while (q < 128) {
      let bw = 28 + ((r() * 10) | 0);
      if (128 - q - bw < 24) bw = 128 - q;
      const l = (r() - 0.5) * 0.14;
      [0, -128].forEach(o => {
        const px = (X % 128) + o;
        dot(
          x,
          px + 1,
          Y + 1,
          l > 0 ? "rgba(255,255,255," + l + ")" : "rgba(0,0,0," + -l + ")",
          bw - 1,
          h - 1
        );
        dot(x, px + 1, Y + 1, Lh, bw - 1, 1);
        dot(x, px, Y, J, 1, h);
        dot(x, px, Y, J, bw, 1);
      });
      X += bw;
      q += bw;
    }
    Y += h;
  }
}
const tPl = tex(
  128,
  128,
  (x, r) => {
    paveBase(x, r);
    paveSlabs(x, makeRng(173), "rgba(60,55,45,.30)", "rgba(255,255,255,.10)");
  },
  43,
  { lin: 1 }
);
/* Wet paving (scene 3, RAIN): same slab layout as tPv/tPl, darker, cooler, joints bluish-dark */
const tPvW = tex(
  64,
  64,
  (x, r) => {
    x.drawImage(tPv.image, 0, 0);
    x.globalCompositeOperation = "multiply";
    x.fillStyle = "#aab3bc";
    x.fillRect(0, 0, 64, 64);
    x.globalCompositeOperation = "source-over";
    for (let i = 0; i < 10; i++)
      dot(x, r() * 60, r() * 60, "rgba(30,42,56,.10)", 3 + ((r() * 4) | 0), 2 + ((r() * 3) | 0));
  },
  71
);
const tPlW = tex(
  128,
  128,
  (x, r) => {
    paveBase(x, r);
    x.globalCompositeOperation = "multiply";
    x.fillStyle = "#aab3bc";
    x.fillRect(0, 0, 128, 128);
    x.globalCompositeOperation = "source-over";
    for (let i = 0; i < 20; i++)
      dot(x, r() * 120, r() * 120, "rgba(30,42,56,.10)", 6 + ((r() * 8) | 0), 4 + ((r() * 6) | 0));
    paveSlabs(x, makeRng(173), "rgba(24,36,50,.5)", "rgba(190,205,220,.14)");
  },
  71,
  { lin: 1 }
);
const tBr = tex(
  32,
  32,
  (x, r) => {
    x.fillStyle = "#b9a58c";
    x.fillRect(0, 0, 32, 32);
    for (let w = 0; w < 8; w++)
      for (let c = 0; c < 5; c++) {
        const l = r(),
          X = c * 8 - (w % 2) * 4;
        dot(
          x,
          (X + 32) % 32,
          w * 4,
          "rgb(" + ((150 + l * 40) | 0) + "," + ((66 + l * 22) | 0) + "," + ((44 + l * 14) | 0) + ")",
          7,
          3
        );
      }
  },
  47
);
const mkWn = (w, seed, st) =>
  tex(
    128,
    128,
    (x, r) => {
      st = st || 0;
      const SH = [
        ["#4c6b3c", "#3a542d"],
        ["#6b4a2e", "#523620"],
        ["#6d8196", "#56697d"]
      ][st];
      x.save();
      x.scale(2, 2);
      x.fillStyle = w;
      x.fillRect(0, 0, 64, 64);
      for (let i = 0; i < 150; i++)
        dot(
          x,
          r() * 64,
          r() * 64,
          r() < 0.5 ? "rgba(0,0,0,.07)" : "rgba(255,255,255,.1)",
          1,
          1 + ((r() * 2) | 0)
        );
      dot(x, 12, 10, SH[0], 9, 34);
      dot(x, 43, 10, SH[0], 9, 34);
      for (let y = 12; y < 42; y += 3) {
        dot(x, 12, y, SH[1], 9, 1);
        dot(x, 43, y, SH[1], 9, 1);
      }
      dot(x, 22, 10, "#efe9d8", 20, 34);
      for (let y = 0; y < 30; y++) {
        const t = y / 29;
        dot(
          x,
          24,
          12 + y,
          "rgb(" + ((84 - 57 * t) | 0) + "," + ((112 - 62 * t) | 0) + "," + ((142 - 79 * t) | 0) + ")",
          16,
          1
        );
      }
      dot(x, 31, 12, "#efe9d8", 2, 30);
      dot(x, 24, 26, "#efe9d8", 16, 2);
      dot(x, 25, 13, "#8fa6bc", 3, 7);
      {
        const q = seed % 4;
        if (q === 1) dot(x, 24, 12, "#d8cdb2", 16, 12);
        if (q === 2) {
          dot(x, 24, 12, "#b8654a", 5, 30);
          dot(x, 35, 12, "#b8654a", 5, 30);
        }
        if (q === 3) dot(x, 24, 12, "#cfc7b2", 16, 20);
      }
      dot(x, 20, 44, "#cfc7b2", 24, 3);
      /* r87 P4 step B: window dressing per style (no rng draws; panes stay where litWindows expects them). 1 = brown shutters + geranium box, 2 = grey-blue shutters + wrought-iron railing */
      if (st === 1) {
        dot(x, 21, 47, "#5a3c26", 22, 5);
        dot(x, 21, 47, "#7a5638", 22, 1);
        for (let k = 0; k < 11; k++) {
          dot(x, 21 + k * 2, 44 + (k % 3), k % 2 ? "#c23b3b" : "#3f6b34", 2, 3 + (k % 2));
        }
        dot(x, 23, 45, "#d9605a", 2, 2);
        dot(x, 33, 44, "#d9605a", 2, 2);
      }
      if (st === 2) {
        dot(x, 23, 37, "#2b2b2e", 18, 1);
        dot(x, 23, 43, "#2b2b2e", 18, 1);
        for (let k = 0; k < 7; k++) dot(x, 23 + k * 3, 37, "#2b2b2e", 1, 7);
        dot(x, 22, 36, "#2b2b2e", 1, 8);
        dot(x, 40, 36, "#2b2b2e", 1, 8);
      }
      x.restore();
      /* r85 P4 step A: 128 px cell (the original 64 px drawing above, scaled x2) + 1 px relief and weathering. Everything repeats per storey, so nothing here depends on the wall base (rising damp is a decal under each house). */
      for (let i = 0; i < 170; i++)
        dot(x, r() * 128, r() * 128, r() < 0.5 ? "rgba(0,0,0,.06)" : "rgba(255,255,255,.08)", 1, 1);
      dot(x, 40, 88, "rgba(255,255,255,.38)", 48, 1);
      dot(x, 40, 94, "rgba(0,0,0,.20)", 48, 2);
      dot(x, 38, 88, "rgba(0,0,0,.12)", 2, 6);
      dot(x, 88, 88, "rgba(0,0,0,.12)", 2, 6);
      for (let y = 26; y < 84; y += 6) {
        dot(x, 24, y + 3, "rgba(0,0,0,.14)", 18, 1);
        dot(x, 86, y + 3, "rgba(0,0,0,.14)", 18, 1);
      }
      for (let t = 0; t < 26; t++) dot(x, 52 + ((t * 0.55) | 0), 28 + t, "rgba(255,255,255,.14)", 2, 1);
      for (let i = 0; i < 5; i++) {
        const X = 44 + r() * 40,
          L = 14 + r() * 18,
          a = 0.08 + r() * 0.04;
        for (let t = 0; t < L; t++)
          dot(
            x,
            X + (t > 8 ? ((t / 9) | 0) % 2 : 0),
            96 + t,
            "rgba(60,50,40," + a * (1 - (t / L) * 0.6) + ")",
            1,
            1
          );
      }
      for (let i = 0; i < 4; i++)
        dot(
          x,
          r() * 100,
          r() * 100,
          "rgba(70,60,45," + (0.04 + r() * 0.02) + ")",
          12 + ((r() * 20) | 0),
          8 + ((r() * 12) | 0)
        );
      {
        let X = 4 + r() * 12,
          Y = 34 + r() * 60;
        for (let t = 0; t < 12; t++) {
          dot(x, X, Y, "rgba(50,40,30,.34)", 1, 1);
          X += r() < 0.5 ? 1 : 0;
          Y += 1;
        }
      }
      {
        const X = 108 + r() * 12,
          Y = 30 + r() * 70;
        dot(x, X, Y, "#b4694a", 6, 4);
        dot(x, X, Y + 4, "rgba(0,0,0,.18)", 6, 1);
      }
    },
    seed,
    { lin: 1 }
  );
const WNC = ["#d9b676", "#e6dbc0", "#d6a08c", "#b9c7c9"],
  WN = WNC.map((c, i) => [
    mkWn(c, 50 + i, 0),
    mkWn(c, [83, 89, 93, 97][i], 1),
    mkWn(c, [101, 103, 107, 109][i], 2)
  ]);
const FO = texRepeat(tFo, 6, 4),
  BK = texRepeat(tBk, 2, 4),
  RKt = texRepeat(tRk, 2, 2),
  RKt2 = texRepeat(tRk2, 1, 1),
  LFt = texRepeat(tLf, 4, 4);
