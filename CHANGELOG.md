# CHANGELOG — index.html
Rounds r101 onwards. Rounds r1–r100 (including the pre-r101 identifier names) are in `archive/CHANGELOG-r1-r100.md`.
Newest round last. Keep each entry to what a cold-start Claude needs: what changed, which invariants it touches, how it was checked.
- r101 (`meta build` = "r101 · 2026-12-07"; owner review of 24 points, 22 yes / 2 no): **Code (C1, C2), pixel-identical
  to r100 on 81 headless captures (15 variants × home + Tour stops):** disabled code removed and archived in
  `archive/disabled-code-r100.md` (Esquema board, scene 6, bubble, conversation gestures, `greet`, `avt`, flags
  PUDDLE/RAIN/SOFTTEX/RETRO/F2 and their 0-branches); 68 top-level names made readable (table in HANDOFF v57 §3:
  W→world, WK→walk1, PLS→poles, b0…b4→buildTree…buildLamp, …); script and CSS formatted with Prettier;
  round tags stripped from comments. **Visible changes:** P1 river and chimney no longer draw the 2D scheme on the
  ground (white lines, right-angle squares, A–P and base dashes removed; only the red sight line stays); R6 sight
  lines are thin (`dashLine`/`dashWidth`, ~2.5 px, ≥ 2 cm); P4 small pennants 40 cm below the pole tips (shadow
  hulls updated); B3 chimney sight line hidden near E1 too; B2 scene-3 strollers walk ≥ 5.2 m beyond the puddle;
  B7 `resize()` recomputes only the camera (`lastView`), no rebuild; B6 moon = waxing crescent (lit right), dir
  (−1,.175,.2) (Tour stop 4 frames it); R1 scene-1 home view az .6 / el .16 shows both shadows; R3 new water
  shader (torrent with white-water streaks in the river, calm dark river at the chimney; `tWa` now grain only);
  R4 puddle mixes the reflection with dark wet paving (Fresnel-like, shallow rim) and the rain scene has its own
  overcast dome `tSkR`; R5 factory hall one storey (eaves 4.8 m) with lintels/sills; R7 fir of six ragged open
  tiers (`FIR_TIERS`, `firTier`, `firHull`; apex exact); R8 river stones and rock P use `rockGeo`; R9 night
  ambient .4 → .22. **Texts:** B5 "plaça"; B4/P2 lamp card in first person with the chalk sentence; puddle card in
  first person; P3 "Davant del campanar…, però no tinc cap manera de mesurar-la directament". **Tools:** new
  `tools/check.mjs` (static checks + 15 answers) and `tools/shots.mjs` (captures + pixel compare); HANDOFF v57
  replaces v56. Checked: static OK, 15 variants rendered with 0 page errors, strollers ≥ 5,1 m from the puddle,
  resize keeps the running scene. Not checked: real GPU, touch devices. Declined: B1, R2. Pending: B/N round.
- r102 (`meta build` = "r102 · 2026-12-07"; owner: three view modes, every scene, chosen with three buttons, kept across
  tabs): the scene-1 "B/N" button is replaced by the selector `#vm` (Clàssic · B/N · Híbrid, radio group, arrow
  keys). `MANGA_FRAG` rewritten after the owner's manga references (clean ink line, large white areas, flat
  screentone greys, black only in deep shadow): contours = 1/z second difference, detail lines from colour
  differences (not on floors), B/N tones = 45° screentone sheets by luminance bands, sky gradient tone with white
  clouds, night: dark sky tone, white stars/moon, lamp scene exposed x2.2; Híbrid = soft colour bands + dot tone in
  shadows + black ink. Pink target mark keeps its colour; B/N labels grey except "?". No vignette in B/N. Retro
  dither off while rendering the source image. Tour pie goes under the Tour button when space is short. Checked:
  5 scenes × 3 modes rendered (desktop, phone 390 px), 0 page errors (also with `window.claude` defined), mode kept
  across the 5 tabs, Classic captures identical to r101 apart from the selector. Not checked: real GPU speed of the
  extra pass, WebGL1-only devices.
- r103 (`meta build` = "r103 · 2026-12-07"; owner bug, screenshot from his device, Híbrid top view): evenly spaced
  parallel ink lines across the ground. Cause: depth precision of the B/N/Híbrid source pass on his device; the
  contour test (1/z second difference) picked up the depth steps of the flat ground. Fix: depth texture is
  32-bit float in WebGL2 (`FloatType`, UnsignedInt in WebGL1) and depth contours are kept only where the depth
  really jumps (first difference > ~1.2-3.5 % of 1/z: silhouettes); creases still come from the colour lines.
  Not reproducible in SwiftShader (also with a forced 16-bit depth); checked there that outlines are unchanged.
  To confirm on the owner's device.
- r104 (`meta build` = "r104 · 2026-12-07"; owner video from his phone: r103 did not fix the lines): real cause found.
  `MANGA_FRAG` declared `uniform sampler2D tD`; three r128 only adds `precision highp float/int`, and in GLSL ES a
  sampler2D defaults to lowp, so phone GPUs returned a coarsely quantised depth. The flat ground became depth
  steps: an ink line at every step and light/dark bands (the floor mask flipped from step to step). Reproduced
  headless by quantising the sampled depth to 10 bits (identical pattern to the video); SwiftShader ignores
  precision qualifiers, which is why r102/r103 renders were clean. Fix: `uniform highp sampler2D tD`
  (mediump only if the GPU has no highp in fragment shaders). The r103 changes (float depth, jump-gated
  contours) stay. To confirm on the owner's phone.
- r105 (`meta build` = "r105 · 2026-12-07"; owner videos): **water**: the r101 foam streaks are removed (owner: chaotic,
  lines too perfect); `waterFx` = the r100 pixel-cell shimmer again, on the r101 grey-green colours (lighter at the
  banks, darker mid-river), softer contrast, few glints; chimney river static with half contrast. **Scene 3
  strollers**: the stiff "soldier" stop (both halting facing forward) is replaced: 80 % stop once to chat 3.5-6 s,
  turned 82-96 % towards each other, head to the partner with nods and glances away, chest turned, weight on one leg,
  the partner's stop ±.35 s; 20 % no stop. Umbrella: 40 % folds it 3 s after entering the frame (canopy gathers on
  the shaft, arm lowers, carried tip-down), 40 % none, 20 % keeps it open. Checked over 40 seeds: fold 16, none 16,
  keep 8; chat 33/40. 0 page errors.
- r106 (`meta build` = "r106 · 2026-12-07"; owner): 4th view mode **Mix** = Clàssic with a share of the Híbrid look
  blended on top, one value per scene in `MIXK` (code order; default .2 = 80 % Clàssic + 20 % Híbrid, pending the
  owner's choice in the "Tria del mode Mix" artifact). Selector `#vm` has 4 buttons (narrower on phones); arrow
  keys cycle 4 modes. Shader uniform `mxk` (named so because `mx` is a local of `MANGA_FRAG`; the first try mixed by
  that local and showed plain Clàssic). Checked: Mix at 0/20/50/100 % on scene 1, 100 % = Híbrid; 0 page errors.
- r107 (`meta build` = "r107 · 2026-12-07"; owner, from the "Tria del mode Mix" artifact): pupils always see **Mix** with
  `MIXK` = tree .45, river .15, puddle .40, chimney .10, lamp 0 (lamp = the real Clàssic render, no post pass), and
  NO mode buttons. All modes stay in the code: `SHOW_MODES` (false) shows the selector again, `DEFAULT_MODE` (3) picks
  the start mode. Tour pie no longer moves under the Tour button when the selector is hidden. Checked: 5 scenes
  render in Mix, no selector, 0 page errors.
- r108 (`meta build` = "r108 · 2026-12-07"; owner, 5 screenshots): (1) **bushes**: solid irregular dome (`bushGeo`,
  displaced icosahedron, foliage texture, darker base / lighter top by vertex colours) + 7 smaller leaf cards on top
  (was 4 loose see-through balls of 12 cards); same `rnd()` calls, layouts unchanged. (2) **river home view** frames
  A, B, C, D, P with labels on any screen (`v.fit` + `fitR()` in `setView`: centre of their box, smallest distance
  keeping them inside the margins; portrait screens also search the azimuth ±.7 rad). Supersedes the r101 "B1 No".
  (3) **puddle scene**: a street lamp and a flower patch stood inside the fountain (lamp at u=.88 fell 1.3 m from
  it): lamps and flowers keep ≥ 3.6 m from the fountain centre. (4) **lamp scene**: both people start at once
  (`go:1`, was `pre:2` ≈ 5 s). (5) **chimney scene**: far-bank cows and sheep replaced by five mallards (2 males,
  3 females; `duck`, `duckPlan`, `duckPose`, `updDucks`): walk and peck on the near bank, hop down the mud wall,
  swim with pauses, swim back and flap up; ~80-115 s each, then rest (sit / float) and stop redrawing; reduced
  motion: first pose. The 15 Hz update block now also runs in the chimney scene while ducks exist. Checked: ducks
  move in and out of the water, fountain clear, river framed at 1280×720 and 390×844 (variants a, c), 0 page errors.
- r109 (`meta build` = "r109 · 2026-12-07"; owner): the surplus (distractor) data are shown only with `?distractors=1`
  in the URL: tree–pole distance (tab 1), "Els pals fan 3 m d’altura" (tab 2), total height (tabs 3 and 5). `DX()`
  returns the sentence or null; the card list drops nulls. The flag survives tab changes (only the hash changes).
  Checked: items per tab 3/4/4/4/6 without the flag, 4/5/5/4/7 with it; 0 page errors.
- r110 (`meta build` = "r110 · 2026-12-07"; owner, answers to the "tales · suggeriments de millora" review artifact: A1, A2, D2, D3, M1, M2, M3, T3 = Yes; R1, R2, D1, D4, T1, T2 = No). (A1) `setScene()` sets `document.title` = card question + " · Mesures indirectes" (was a fixed title). (A2) ARIA: the five tabs have `id="tab-N"` and `aria-controls="panel"`; `div.row#panel` is the `role="tabpanel"`, its `aria-labelledby` follows the active tab in `setScene()`. (D3) canonical deployment = `https://tales.step-quiz.net/` (Cloudflare Pages); `<link rel="canonical">` added; `https://step-quiz.github.io/tales/` is a mirror of the same `index.html`. (D2) `tools/package.json` + lockfile (devDependencies three 0.128.0, playwright-core, pngjs; scripts `check`, `shots`, `shots:cmp`; deliberately NOT in the repo root so Cloudflare Pages is unaffected; `shots.mjs` now loads three from `tools/node_modules`, not from the cwd), `.gitignore` (`node_modules/`, `tools/shots/`), `.github/workflows/check.yml` runs `node tools/check.mjs` on every push/PR (Node only). (M1) `tools/check.mjs` and `tools/shots.mjs` default to `index.html` (`check.mjs` also allows the canonical host in its host check). (M2) new `CLAUDE.md` (rules for a cold-start Claude), `README.md` rewritten, handoff renamed `mesures-indirectes-HANDOFF-v57.md` → `HANDOFF.md` (v58) with dead references removed. (M3) this file split: r1–r100 → `archive/CHANGELOG-r1-r100.md`. (T3) removed the `SRGB` colour-management experiment (`?srgb=1`; default was off, so the page is unchanged: `shots.mjs --cmp` 0 differ) and the `SRGB ? 3.1 : 2.0` lamp intensity (now 2.0). The view modes (`SHOW_MODES`, `MANGA_FRAG`) are untouched: Mix depends on them.
- r111 (`meta build` = "r111 · 2026-12-07"; owner, answers to review round 2: K1, K2, X1, X2, X3, V1, F2 = Yes; F1 = No, the GitHub Pages copy stays a mirror). **Draw calls** (measured, one frame, home view, variant a): (K1) `bakeGroup()` merges each cut-away group flagged `userData.bake` (houses, church nave, factory hall) inside itself; puddle 131→73, lamp 160→96, chimney 178→164 (`mergeStatic` split into `mergeKey`/`mergeBuild`). (K2) `bakeFlat()` merges the rigid parts of the ducks and the grazing sheep inside their pivots; chimney →115, tree 121→111. Both pixel-identical to r110 (81 pictures; the only 2 over the tolerance were river glints: r110 against itself gives the same 0.35 %); `occFade` checked (mid-fade opacity on all merged materials, hidden at 0, restored). Owner: ducks 5→3 (pair + female, original seeds 1201+97·{0,1,3}), grazing sheep 6→4 (`flock(4,…,931)`: placement is a prefix of the old one). (V1) countershading on the ducks (belly ×1.12 → back ×.9) and a soft belly shade on the sheep wool. (X1) clouds: three cumulus-family textures (`tCl` original, `tCl2` small compact, `tCl3` flat elongated) + random mirror, picked with `hs()` (positions unchanged); `rainSky()`/`build()` tint all `cmV`. (X2) distant forest: atlas `tPb` 256×128 with three silhouettes (slot 0 = the old pixels), slot per tree by `hs()`. (X3) `tuft()`: 5 splayed alpha-tested cards (20 triangles instead of 48) in the batch `LVt`; first try used DoubleSide and rendered BLACK (back face lit with the flipped normal) → FrontSide + both windings. (F2) mode-selector UI removed (`#vm`, CSS, keys, `SHOW_MODES`); `DEFAULT_MODE` stays. HANDOFF → v59.
- r112 (`meta build` = "r112 · 2026-12-07"; owner chose "Fases 1+2"): **Pure refactor, pixel-identical to r111 (81 captures, 0 differ, 0 page errors).** The 9 560-line `index.html` is split into `style.css` (the CSS), 22 `js/*.js` files (cut at top-level statements, same order, same single global scope, classic scripts, no ES modules/bundler) and a slim `index.html` (markup + meta + tags). File list and responsibilities: HANDOFF §3; the concatenation of the js files in tag order equals the old inline script (checked with diff). The order is the contract: a file's top-level code may only use names from itself or earlier files. Cache-busting: `style.css?r=112`, `js/X.js?r=112`; `check.mjs` requires `?r=` = build number. `tools/check.mjs` now parses each file alone and concatenated, checks orphans/missing files and `?r=`; `tools/shots.mjs` serves `style.css` and `js/*` from the page's directory and applies the clock-seed patch to every js file. Not checked: real GPU, HTTP/2 load time on Cloudflare (22+1 requests, same bytes).
- r113 (`meta build` = "r113 · 2026-12-07"; owner: K3 = Yes, S1 = Yes, plus three bug reports). **K3** `pineM()` (people.js) = `pine()` baked into one group per grove fir with 2 meshes (trunk + 6 tiers, tier colour x v in vertex colours; group at (x,0,z) so `windP` phase and world-y sway are unchanged); `grove()` uses it, the measured fir keeps `pine()`. Scene 1 home view 106 -> 69 draw calls (measured), grove firs pixel-identical. **S1** sheep wool blobs `IcosahedronGeometry(r, 1)` (static `sheep` and animated `sheepA`; ~+100 triangles in total). **Bug: darker blobs inside cast shadows (person: legs/torso, head/hat overlaps).** Cause: Mix mode (DEFAULT_MODE 3) ALWAYS draws the scene into `manga.rt`, which had no stencil buffer, so the stencil trick of `shadow()` (NotEqual 1 + Replace) was ignored and overlapping hulls were drawn twice. Fix: `manga.rt` has `stencilBuffer: true` and a `DepthStencilFormat`/`UnsignedInt248Type` depth texture (24-bit; was float32). **Bug: earth patch under the measured fir brown or black depending on camera angle.** Cause: `earth()` decal and the cast shadow are both transparent with renderOrder 0, sorted by camera distance, so their blend order flipped. Fix: `earth()` renderOrder -3.5 (< contact AO -2 < shadows 0); rule: ground decals need explicit renderOrder. **Bug: factory hall (scene 4/chimney) hidden too eagerly.** Occluders may now carry `bx = [x0, x1, z0, z1, top]`; the tick uses `segHitsBox()` (slab test camera -> look-at point, 97 %, 2 m margin) instead of the old "within rho + 9 m of the view line" test. For the hall at home radius the hiding arc shrinks from 100 deg to 40 deg. Checked: static OK; 15 variants, 0 page errors; vs r112 only scene 1 changes (shadows, earth, sheep), others 0 differ except river noise (~0.4 %). Not checked: real GPU (depth-stencil texture on phones).
- r114 (`meta build` = "r114 · 2026-12-07"; owner, three scene requests; tab numbers as on the buttons). **Tab 3 (puddle):** the umbrella carrier always folds it (`UMB` is now "fold" or "none": the former 20 % "keep" band folds; same roll, probabilities 60 % umbrella / 40 % none); the canopy hull leaves her cast shadow once folded (`o.cs` follows `UM.cp.visible`; it used to stay for the whole walk). **Tab 5 (chimney, the only scene with ducks and a river):** ducks moved from x 12..19 to x -6.5..-2 (bank pair at x -6.5/-4.8, river duck at -2.2; wander band -10..0, was 7..27) = in front of the narrator's axis, in the left half of the home view; they are only a few pixels in the home view, clear up close (checked with a close-up render). **Tab 1 (tree):** the 4th sheep is no longer in the far flock (`flock(3, ...)`) but `sheepA(0.56 sh + 4.1, -2.2 + 0.5, 3.6)`: ~1.5 m behind the narrator's right shoulder in the home frame, ~2.6 m from her start, away from the pole and its shadow; the Tour stop on the pole and the stop on the tree stay clear of it. Checked: static OK, 15 variants 0 page errors, only tab 1 changes (0.3-0.7 % of pixels); umbrella checked by running tab 3 with three clock seeds (incl. a former "keep" roll): canopy shadow goes 1 -> 0 after the fold in all.
- r115 (`meta build` = "r115 · 2026-12-07"; owner: "the sheep must cast a shadow too, at least the nearest"). The four animated sheep of tab 1 (`sheepA`) now cast a real sun shadow: `sheepShadow(s)` (animals.js) projects points of the body ellipsoid + rump, the legs and the head + neck along `sunDir` (`proj`), makes 3 convex hulls (`hull`) and fans them into ONE mesh `s.sd` (child of the sheep group, same stencil material as `shadow()`, rotated by -ry so its vertices are world offsets, draw range updated). It is rebuilt from `posSheep`, i.e. at every `updSheep` step, so it follows walk, turn and head (frozen = static under reduced motion). +4 draw calls in tab 1. The static `sheep()` of tabs 2 and 3 are unchanged (low objects cast no shadow there, convention of bushes/rocks). Note: from the home view the camera is on the sun side, so most of the shadow falls behind the body (sun elevation ~50 deg: ~0.9 m long); it shows under the belly and to the left; below the 0.3 % compare threshold (0 of 81 differ).
