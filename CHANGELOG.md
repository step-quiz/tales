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
- r116 (`meta build` = "r116 · 2026-12-08"; owner Tour review, 12/12 yes: G1 G2 G3 A1-A4 R1 R2 M1 F1 X1). Tour stops redesigned so they show the measuring geometry, not copies of the home view. Engine: object stops `{az, el, fit, d, w}` framed with `fitR` (view.js `setView`), `goal.low` (exact stops may bring the camera to 0.3 m, app.js tick clamp), Tour press finishes running walkers (`walkEnd`). Tree: pole + whole shadow, both shadows, sun ray from the tree shadow tip (sun hidden by the apex), pole seen from beyond its top on the sun side (shadow tip just behind the top). River: from 5 m behind A looking at P (pole A covers P), A-B-C-D alignment along the bank. Puddle: side view tower + puddle + narrator replaces the flat front view; eye/puddle hold 3.2 -> 4.5 s. Lamp: home-view copy and the flat back view replaced by the light ray from the shadow tip (camera 0.35 m, the head hides the bulb). Chimney: both observations from the side; E2 hold 4.5 s. Checked: static OK, 15 variants home + Tour rendered, 0 page errors, every new stop viewed (first try: pole-ray and lamp-ray cameras too close, river stop 2.2 m behind A filled by the pole, puddle side view cut the spire; fixed).
- r117 (`meta build` = "r117 · 2026-12-08"; owner: "will it look fine projected from the teacher's laptop?"). Checked layouts at 1024×768, 1280×720, 1280×800, 1366×768, 1440×900, 1920×1080: on 16:9 the card sat beside the stage, but on 16:10 / 4:3 the stage (16:10) took the whole width and the statement card wrapped below the fold. Owner chose: (1) `fitPanel` caps `--pw` at `.row` width − 350 when ≥ 480 (stage shrinks, card stays to the right; 1280×800 -> stage ~900 px wide); (2) night ambient 0.22 -> 0.3 (dark scenes wash out on projectors). Note: the shots viewport 960×600 is 16:10, so every capture changes vs r116 (narrower stage), and tab 4 is lighter. Checked: static OK, layouts viewed at the six sizes, 0 page errors.
- r118 (`meta build` = "r118 · 2026-12-08"; owner, phone screenshot orbited to +x: the rock in front is annoying; the sheep is absurdly close to the narrator and the pole; two sheep close together eating grass). Tab 1: the sheep next to the narrator (r114) and the 3rd flock sheep (`flock` 3 -> 2, its own makeRng) become a fixed pair ~6.5 m beyond the pole (home view: behind and right of the narrator, not overlapping her; from +x: to the side), heads towards 3 tufts each (`tuft` rnd() calls fenced with `seed` save/restore); the seeded rock at (11.7, -3.6) is pushed to x 23.7 (rule: rocks in x 8..20, z -8..4 move 12 m along +x, no new rr() calls). Checked: static OK, 0 page errors, compare vs r117: only tab 1 differs (9 of 72), home landscape/portrait and orbits az 1.0/1.45 viewed, Tour stops viewed (pole stop: a sheep far in the background, clear of the pole and its shadow).
- r119 (`meta build` = "r119 · 2026-12-08"; owner: a "Mides" button mirroring "Tour" that shows the known measures in 3D). PROTOTYPE on the dev branch only, pending the owner's review artifact (14 points, N1 = exception to the "no measures in the canvas" rule). `cota(a, b, text, n)` (core.js): solid yellow segment + 2 end ticks (dashLines, screen-constant width, hidden unless `midesOn`) + label `.lb.md` (tick hides it while off). Button `#mb` top right (`#tb` style mirrored), toggles `midesG`. Each builder adds the card data as cotes (tree 3, river AB/BC/CD, puddle 3, lamp 3, chimney 5). Off by default: home and Tour captures unchanged except the new button. Known issues: overlapping labels (A2), tree shadow cota lies on the shadow (A3). Not merged.
- r120 (`meta build` = "r120 · 2026-12-08"; owner review of the Mides artifact: N1 N2 C1 C3 A1 A2 A3 S1-S5 yes; C2/C4 "a previous screen where the teacher decides"; plus "index.html becomes escenes.html, index.html sets all the flags"). **Rename:** `index.html` -> `escenes.html` (git mv; canonical `/escenes.html`); new `index.html` = flags page (Tour, Mides, surplus data, start scene, data set a/b/c, view read-out) that builds `escenes.html?tour=1&mides=1&distractors=1&vista#slug-v`; no storage (its own state in its query via replaceState); an old `/#slug-v` link pre-selects scene and data set. `escenes.html` hides Tour unless `?tour=1` and Mides unless `?mides=1` (`URLQ`, `SHOW_TOUR`, `SHOW_MIDES` in cards.js). **Mides:** cotes beside the measured segments with dashed extension lines (A3; tree shadow cote outside the crown shadow), pink "?" mark kept while on (N2), off at scene change (C1), surplus data as cotes with `?distractors=1` (C3: tree-pole distance, river pole 3 m, total heights), labels placed apart on screen (A2). CLAUDE.md/HANDOFF: rule exception and flags written down. Tools: check.mjs reads escenes.html and checks index.html (link, build, ?r=, no storage/dialogs, no `claude` identifier); shots.mjs renders escenes.html. Checked: static OK; 15 variants 0 page errors, compare vs r118: only the Tour button area differs (hidden without ?tour=1); Mides captured on 5 scenes with and without distractors; flow index -> escenes tested (flags, old hash, Mides off after a tab change, no buttons without flags).
- r121 (`meta build` = "r121 · 2026-12-08"; owner: "I don't like index.html at all": make it look like the step-quiz/operacions index, author footer, Apple on/off toggles, much simpler, fewer words, a clearly visible "Començar"; remember the last choice; all flags OFF by default). New `index.html`: title "📐 Mesures indirectes" + blue subtitle "Teorema de Tales", one light-blue panel (operacions colours/radii/shadow, Segoe UI), three `role=switch` checkboxes styled as iOS switches (Tour, Mides, Dades sobrants), big blue "Començar" link to `escenes.html?…`, small "Copia l’enllaç", floating footer pill copied from operacions `css/peu.css` (© 2026 David Arso Civil · Departament de Matemàtiques, INS Miquel Tarradell · CC BY-NC-SA 4.0 · MIT). Removed from the page: start scene, data set, view read-out (still usable by hand on escenes.html). Storage: localStorage `tales-flags` (owner request; CLAUDE.md rule now names this single exception). check.mjs: index.html build = escenes build, storage only under `tales-flags`, author footer present. Checked: static OK; desktop 1280×800 and phone 390×780 screenshots viewed; defaults all OFF, switches update the link, choice survives a reload; 0 page errors.
- r122 (`meta build` = "r122 · 2026-12-08"; owner: a folded tab "Més informació" under the panel that unfolds to explain Tour, Mides and Dades sobrants). `index.html`: `<details class="info">` (closed by default, same width as the panel, white card, chevron turns on open) with a `<dl>` of three one-sentence definitions. No JS, no storage change. Checked: static OK; phone 390×844 closed and open viewed, 0 page errors (the floating footer pill overlaps the last line only until the page is scrolled: body keeps an 80 px bottom reserve).
- r123 (`meta build` = "r123 · 2026-12-08"; owner, all five scenes: title 30 % smaller; author footer always present, floating on tablets/PCs, in the flow on phones; a discreet "Índex" button top left). `escenes.html`: `.top` row = `a.idx` ("Índex", outlined pill, opacity .6 -> 1 on hover/focus, href index.html) + h1; h1 clamp(21px, 3.5vw, 31px) / landscape clamp(15px, 1.82vw, 21px) (was 30-44 / 22-30). Footer `.peu` = the operacions pill (same markup as index.html): `position: fixed` from 768 px wide (body padding-bottom 56 px; `fitPanel` subtracts 56 px from the available height so the stage still fits the screen), static centred at the end of the page below 768 px. check.mjs allows creativecommons.org, licensebuttons.net, opensource.org (links + badge image only). Checked: static OK; 1280×800, 1920×1080, 1024×768 (no page scroll), 768×1024 (floating over the scrolling page), 390×844 (footer at the end) viewed; 15 variants 0 page errors.
- r124 (`meta build` = "r124 · 2026-12-08"; owner: for ~0.3 s the Tour/Mides buttons are drawn and then removed). Cause: the buttons were visible by default and app.js (last script, after three.js) hid them without the flags. Fix: `#tb, #mb { display: none }` in style.css; app.js shows them (`display: block`) only with `?tour=1` / `?mides=1`. Checked: three.js held back in a test: both buttons `none` while loading, then `block` with the flags and `none` without; static OK, 0 page errors; buttons look as before.
- r125 (`meta build` = "r125 · 2026-12-08"; owner: every scene fades in in 1.5 s, already 90 % at 1 s, sqrt-like growth). `sceneFade()` (app.js, called at the end of `build`): canvas + `#labels` opacity = 1 − (1 − t/1.5)^K, K = ln 0.1 / ln(1/3) ≈ 2.096 (0 → 0.13 at 0.1 s, 0.50 at 0.42 s, 0.90 at 1 s, 1 at 1.5 s; concave like √x but with a finite start slope; a pure power t^p would need p ≈ 0.26 and jumps to 50 % in 0.1 s). rAF loop, starts on the 2nd frame after build, cancelled by a newer build (`fadeTok`), inline opacity cleared at the end; Tour/Mides buttons do not fade; reduced motion = no fade (shots unchanged). Checked: static OK, 0 page errors, opacity trace sampled on a tab change.
- r126 (`meta build` = "r126 · 2026-12-08"; owner: fade-in 2 s, visibility = 100·sqrt(t/2) %). `sceneFade()`: u = t / 2 s, opacity = sqrt(u) (50 % at 0.5 s, 71 % at 1 s, 87 % at 1.5 s, 100 % at 2 s); `FADE_K` removed. Rest unchanged (canvas + labels, 2nd frame after build, `fadeTok`, no fade with reduced motion). Checked: static OK, 0 page errors.
- r127 (`meta build` = "r127 · 2026-12-08"; owner sixth-scene review: S2 "ombra trencada" in the school playground,
  his design; prototype on the branch): **new tab 6 "Al pati de l’Institut"** (`js/scene-pati.js`, `buildCourt`,
  `V6_`, slug `pati`, card 6 "Quina altura té la cistella?", draft texts). Goal 2 m (10 pams × 20 cm) shadow on the
  ground; ring shadow broken on ground + perpendicular wall. New `castW` (cast with a vertical receiver: ground
  projection clipped to x ≥ wall + wall-plane projection clipped to the wall rectangle; stencil-shared material via
  `wallShadow`), `clipH` (one half-plane Sutherland–Hodgman), `pBox`/`pBar` (mesh + shadow). Tour: goal + shadow,
  basket + broken shadow, eye on the ring ray (ring hides the sun disc), eye on the crossbar-underside ray. Mides:
  10 pams, gs, d, w (+ goal width 3 m with ?distractors=1). app.js: `fmtCard(g, i == 1)` (index 5 was the archived
  thumb scene), min orbit radius 4 for index 5. index.html hash regex + `pati`. check.mjs: 18 answers (tab 6
  3.05/2.60/3.05). shots.mjs default scenes + `pati`. Checked: check.mjs passes; shots.mjs pati a/b/c (home + 4 stops)
  no page errors; exact stops verified (sun disc centred in the ring / under the crossbar). Other scenes untouched
  except the index-5 branches in app.js.
  r127b (same build, owner answers on the playground layout + photos): court ABCD with goals on the short sides and
  baskets centred on the long sides, wall parallel to CD at 2 m; goal reference = post shadow (goal 2 m to the top);
  inclined-beam basket poles; light concrete with very subtle court lines (owner exception, painted markings only);
  `V6_` = {2.5, 3, 0.65} / {2.8, 2.8, 0.6} / {3.2, 3.2, 1.05}; global `goal` (camera) is taken: builder named `futGoal`.
  r127c (same build, owner: "secondary elements: urban-style teens" + "goal and basket placed realistically, check the
  web"): 40 × 20 m multi-sport court, futsal goals on the short sides, four transversal baskets at z = ±10 (ring 1.6 m
  inside the line, pole 1 m outside); `V6_` = {3.2, 3.6, 0.8} / {3.6, 3.6, 0.6} / {4, 3.6, 1.25} (H unchanged);
  `teens()` (sitting circle, joking pair with apple + push, two strollers), urban outfits, computed shadows;
  app.js `fmtCard`/`cR` index-5 leftovers from the old thumb scene fixed.
  r127d (same build, owner reference photos of teens): bench chat (`benchPose`, benches turned to face the court),
  high five, small group by the fence; 6 more urban outfits in `URB`.
- r128 (`meta build` = "r128 · 2026-12-08"; owner, scene 6: "do the hand-span measuring animation", "thicker goal bars
  so the shadow reads better", "change the landscape completely: we are in a city, the firs are absurd, all very
  urban-style", 5 reference photos of city school yards). New walker act "pams" (motion.js block after "chalk",
  walkers.js `pmi` + step field `pm`): squat (thigh 1.5, lean .7) while the hand is low, arm IK, the hand touches the
  post face at 20, 40, ..., 200 cm (.3 s each, .25 s lift-off moves), head follows the hand; T = 7.4 s. `futGoal`:
  16 cm bars with red/white bands, one hull per bar. `urbanSurround()` replaces grass/hills/forest/pines/wooden
  fence: asphalt streets, pavements, apartment blocks (two rows), brick Institut closer (x0 = -22), gym, low houses
  on the sunny side, chain-link fence, floodlights, wall murals; benches/teens unchanged. Bugs found on the way:
  asphalt plane at y = 0 z-fought with the yard patch (y .01) from ~40 m (now y = -0.06); `MIXK` had no scene-6 entry
  (now 0 = Clàssic). Checked: static OK; pati a/b/c home + 4 Tour stops viewed, 0 page errors; the measuring
  animation viewed frame by frame (virtual clock). Same round (owner): the two baskets on side AB removed (their
  shadows lie wholly on the ground: noise), with their restricted-area arcs. Six scenes everywhere: tabs fit one row
  down to 768 px (font clamp below 1000 px), 2-column grid on phones (< 600 px); meta description "Sis problemes".
- r129 (`meta build` = "r129 · 2026-12-08"; owner: the girl measures in hand spans the goal shadow, then the ground
  shadow and the wall shadow of the basket; dialog: all in spans, half spans allowed, card in spans only). V6_ c
  w 1.25 -> 1.3 (6,5 pams, ring 3,10 m; check.mjs table updated). Card 6 data: "fa X pams", "hi ha X pams", "a X pams
  del terra" (`PAMS()` in scene-pati.js; fmtCard bolds "pams" like m/cm). Mides cotes in pams. New act "pamsg"
  (crouched ground measuring with a sliding figure; walkers.js: w steps may end at x1, z1); act "pams" accepts a
  fractional n. Narrator sequence goal shadow -> ground to the wall (0.3 m beside the pole) -> wall; her shadow uses
  castW through the new `castVia` hook in cast() (walker option `cv`). Checked: static OK; a/b/c home + Tour viewed,
  0 page errors; the three measuring phases viewed frame by frame (virtual clock), hand on the post-shadow line, on
  the ground line beside the pole and on the ring-shadow centre on the wall; her shadow never covers them.
- r130 (`meta build` = "r130 · 2026-12-08"; owner: finish the teen motion, apply the sentence review, "Enllaç a índex"
  flag, walking feet slide like a moonwalk). **Texts**: the 22 edits of the sentence-review artifact (cards.js: captions,
  hypotheses, data of scenes 1-6; scene 4 has no hypothesis line now; every ask ends "Expressa el resultat en metres.";
  title "Mesurar indirectament" in both pages, h1s and `document.title`); replies written in the artifact.
  **Teens** (scene 6): `tIdle`/`hiFive` in scene-pati.js, occasional pseudo-random bursts on top of each built pose,
  never in step; idStep accepts ov() === 2 (no redraw). **Flag**: index.html 4th switch "Enllaç a índex" (`index`,
  saved in `tales-flags`, "Més informació" line added); escenes.html hides `.idx` in CSS, app.js shows it with
  `?index=1` (`SHOW_INDEX`, cards.js). **Feet**: foot-plant IK active through the start/stop ramps, knee-clamp
  compensation, lateral roll fix (HANDOFF §4); act "pamsg" side-steps instead of sliding (crouched contact slip
  .57 -> .09 m/s, lift <= 5.7 cm). Checked: static OK; teen bursts timeline over 120 s (15 figures, unsynchronised, base
  restored, reduced motion static) and frames of the high five / sitting circle; slip and joint-step measurements in 6
  scenes; shots of all 18 variants (home + Tour), 0 page errors.
- r131 (`meta build` = "r131 · 2026-12-08"; owner: the protagonist wears no backpack nor hat, urban style: sneakers,
  sporty hoodie, jeans; every Mides cote in pams). people.js: new `person()` options `jeans`, `ls`, `st`, `snk`, `sole`
  (skinned walker body merges them like the other parts); scene 6 narrator outfit (blue hoodie with two white
  stripes, hood down + drawstrings, blue jeans, white sneakers with a red side band; no brand logos); other scenes
  keep PROT. Surplus goal width now "15 pams" (card sentence and cote). Checked: static OK; narrator viewed front /
  back / side / feet close-up; Mides with surplus data: 10 / 16 / 18 / 4 / 15 pams; shots of all variants, 0 page
  errors.
- r132 (`meta build` = "r132 · 2026-12-08"; owner video review: she forgot to measure the goal height; the ground
  measurement under the basket started from nothing visible; dialog: "marca amb guix"). Scene 6 narrator: measures the
  post (10 pams, act "pams" at the post) before its shadow; under the ring she looks up (wait step with `lk`; walkers.js
  copies `lk` to w steps) and draws a chalk line through the point right under the ring centre (act "chalk", mark mesh
  grown by walk1.ckp), then measures from the chalk line to the wall (hand line z = ZB + .2) and the wall shadow as
  before. motion.js: act "pams" keyed on s.act (several per walker). Card texts unchanged. Checked: static OK; timeline
  printed; post climb, look-up, chalk stroke and the mark (centre of the painted semicircle, under the ring) viewed with
  the virtual clock; shots of all variants, 0 page errors.
- r133 (`meta build` = "r133 · 2026-12-08"; owner screenshots of 4 teen groups + "small motions, not everybody at once,
  not much CPU/GPU"). Scene 6: apple and sandwich removed (`eatPose` deleted); the high-five pair stands at rest and only
  now and then does a 2 s high five or a 4.4 s choreography (`tPair`, `actHi`, `actDance`); the joking pair 0.7 m apart
  with an occasional playful push (`actPush`, was a permanent push pose); the sitting circle has one speaker (talk
  bursts) and two listeners whose heads turn to the speaker; the strollers walk, stop 4-7 s face to face, walk on and
  end facing each other. CPU/GPU: shared scheduler (max 2 bursts, 3-9 s between starts, the generic bursts of the
  narrator and strollers too through the new `idleState.gate` hook in idStep) and idle poses updated at <= 30 fps in
  every scene. Measured with a virtual clock (scene 6, 120 s after the walks): 13.8 renders/s on average (r131: ~58).
  Checked: static OK; burst timeline (15 figures); forced high five / choreography / push viewed frame by frame; circle
  and strollers viewed; shots of all variants, 0 page errors.
- r134 (`meta build` = "r134 · 2026-12-08"; owner: in the home view of scene 6 almost no secondary teen is seen): three
  groups moved into the home frame (`teens()` in js/scene-pati.js): sitting circle 16.5, 7 -> 9.3, -14.5; high-five /
  choreography pair 9.2, 7.6 -> 3.6, -16 (in front of the mural, also in the basket Tour stop); strollers lane x 19.2 ->
  9.5, start z 15 -> 12, chat stop z 3.5 -> 3, end z -7.5 (right of the basket on screen). Spots chosen by projecting
  them with the home camera (az .72, el .17, r 18.5, t 6.5/1.3/-13): clear of the narrator's runs (>= 1.4 m, all three
  variants), of the camera->basket and camera->goal sight lines and of the goal Tour stop; shadows stay on the ground
  (x > 0). No seeded block touched. Checked: static OK; shots of pati a/b/c (home + Tour), 0 page errors.
- r135 (`meta build` = "r135 · 2026-12-08"; owner: move the bench and fence groups closer too): bench (24, -4) ->
  (8, -5) facing the court (+x), its pair on it (turn signs flipped for the new facing); the bench gets a computed
  shadow (`cast(boxPts…)` for seat, back and the two leg slabs; benches had none). The fence trio -> right foreground
  (centre 13.4, -10), clear of the zoom buttons and of the goal posts on screen; the narrator's start (15, -12) ->
  (16, -15), off screen, so her first walk does not cross the trio. Now all six teen groups are in the home view.
  Checked: static OK; shots of pati a/b/c (home + Tour), 0 page errors; the goal and basket Tour stops unchanged.
- r136 (`meta build` = "r136 · 2026-12-08"; owner, scene 6): the bench (8, -5) -> against the wall at (0.3, -12.8),
  facing the court, between the basket pole and the first mural; bench and its two teens cast on ground and wall
  (`castW`, the teens via `castVia`). The joking pair (with `actPush`) and the standing trio -> one group of five in a
  loose circle (centre 13.5, -8.4; one speaker per build, the others turn their heads to it). New per-teen micro
  cycle in `tIdle` (16 small pre-built moves of head / torso twist / weight / one arm, played forwards or backwards
  by a random bit, 1.5-7 s random pause between cycles; never during a burst; reduced motion: none). CPU/GPU: all
  teen redraws on one shared 12 fps grid, holds drawn once, and the new optional `idleState.gm` (motion.js idStep;
  scene 6 sets 83.3 ms) puts the narrator's and strollers' generic bursts on the same grid; laugh shake 4.5 -> 2.5 Hz.
  Measured with the virtual-clock script (120 s after the walks): 12.4 renders/s (r135 13.1). Checked: static OK;
  shots of pati a/b/c (home + Tour), 0 page errors; 16 motion frames show small natural pose changes.
- r137 (`meta build` = "r137 · 2026-12-08"; owner: the r136 micro moves are not visible): micro-cycle amplitudes
  x2.5 (`MA` in `tIdle`: head yaw .42, pitch .15, roll .11, torso twist .15, arm .2 rad, weight 2.5), pause between
  cycles 1.5-7 s -> 0.8-3 s. Redraw grid unchanged. Checked: static OK, render rate re-measured, pati shots.
- r138 (`meta build` = "r138 · 2026-12-08"; owner video: in scene 6 the narrator passes THROUGH the basket pole while
  she measures the ground in spans): the ground run to the wall moves to hand line z = ZB + .65 (body z = ZB + 1.15;
  was .2 / .7). To join it, the chalk line under the ring is longer (24 -> 69 cm): the chalk step gets x1,z1 (slide
  back .45 m) and `ck.ts` = 2.6 s; motion.js: the slide follows the stroke window SS((tau-1.4)/ts), the act's
  other timings shift by ts-1.2 (default ts 1.2 = old behaviour, lamp scene unchanged). Measured min clearance
  between any narrator vertex and the pole surface: r137 -.067 m (interpenetration), r138 .157-.159 m (a/b/c).
- r139 (`meta build` = "r139 · 2026-12-08"; owner: some head shadows look like the neck of a wine bottle):
  `castPerson` head hull. Short hair (`dome`) used ring .12 at 1.57 + ring .05 at 1.82 = a cone (bottle-neck
  shadow); the other styles a flat-topped cylinder. Now every style but puff uses a rounded hull matching the head
  mesh (sphere r .12 at 1.68, y x1.1, hair cap to 1.83): rings r .07/.11/.125/.10/.045 at y 1.56/1.61/1.69/1.78/1.83.
  Affects every static figure and every walker shadow drawn through castPerson. Checked: static OK; 18 variants,
  0 page errors; scene 6 shadows compared before/after.
- r140 (`meta build` = "r140 · 2026-12-08"; owner picture from his phone): scene 6 home view higher and more
  frontal, wall across the top, basket left, goal right, groups below: az .72 -> 1.05, el .17 -> .55, r 18.5 ->
  20.5 (x aspectK); target `t(k)` lerps with aspectK (1 wide .. 1.5 phone portrait) from (8.9, .5, -13.6) to
  (6.8, .5, -13.1) so the group of five fits on wide screens and the narrator's final spot fits in portrait.
  Tour stops unchanged. tools/shots.mjs: new `--vp WxH` viewport option. Checked: static OK; pati a/b/c at
  410x590, 768x1024, 960x600 and 1280x720, 0 page errors.
- r141 (`meta build` = "r141 · 2026-12-08"; owner video, Mides in scene 3: zoomed out, "164 cm" and "2,35 m" pile up
  on lines that can no longer be seen): a cote too small on screen to be read becomes a compact yellow pill with an
  arrow "↔" and no value; its lines are hidden. Rule (`cotaFit`, app.js, per rendered frame while Mides is on):
  compact when the projected cote length < 1.3 x the full label width, full again above 1.5 x. `cota()` (core.js)
  stores ends, text and its line groups on the label; CSS `.lb.md.mc`. Owner choices: pill with arrow (not a dot, not
  nothing), no action on tap. Checked: static OK; Mides zoom in/mid/out in scenes 2, 3, 6 (phone 410x800 and
  1100x700); 18 variants, 0 page errors (window.claude defined in the Mides test).
- r142 (`meta build` = "r142 · 2026-12-08"; owner phone captures: r141 hid the values too often): Mides labels smaller
  (`.lb.md` 15 px bold, padding 7 px -> 12.5 px weight 500, padding 0 4px, height 19 px, border 1.5 px) and the
  compact rule relaxed: compact below .9 x the label width (was 1.3), full above 1.05 x (was 1.5). On a 400 px phone
  the home views now show most values (only the really tiny cotes stay compact: scene 1 stake and its shadow,
  scene 3 puddle, scene 5 4,3 m and eye height, scene 6 10/18/4 pams) and a few zoom steps show them. Checked: static
  OK; Mides home + zoom in scenes 1-6 at 400x780; 18 variants, 0 page errors.
- r143 (`meta build` = "r143 · 2026-12-08"; owner: scene 1 "82 cm" and scene 6 "4 pams" were always compact, at any
  angle and zoom): short cotes can never reach .9 x their label on screen, so the compact rule gets an absolute floor:
  compact only when the projected cote < min(.9 x label width, 24 px), full again above min(1.05 x, 27 px). Checked
  with Mides on at every Tour stop of scenes 1 and 6 (400x780): 82 cm, 1 m, 4 pams and 10 pams now show their values;
  the home views keep only the really tiny cotes compact. Static OK; 18 variants, 0 page errors.
- r144 (`meta build` = "r144 · 2026-12-08"; owner: scene 1 pole and narrator too close to the home camera, the 82 cm
  shadow was hard to reach with the zoom; owner marked new spots on a screenshot and chose option A): `polePos(sh)`
  = (−0.39 sh, −4.8) (marks projected with a camera fitted to the screenshot), narrator end pose (px+3.6, pz+1),
  sheep pair beyond the fir shadow tip (−1.29 sh, sz 4.2). Home view az .6 → 2.5, el .22, r 21·f, target near the
  pole (px−1.2, .17 H, .75 pz) so + zooms onto the pole shadow. Mides offsets of the two shadow cotes → −z; Tour
  stop 1 az .55 → 2.6 (the fir hid the pole). Exclusion zones widened to −z (grove, rocks, meadow) plus a grove
  corridor along the home sight line (variant c had a fir in front of the scene). Checked: check.mjs, 18 variants
  home + Tour with 0 page errors, Mides home/zoom-in 410x700 and 960x600 (a, c), Mides at the Tour stops.
- r145 (`meta build` = "r145 · 2026-12-09"; owner phone video of scene 2: the river shows long thin lines, "neither
  moving water nor foam"): `waterFx` (props.js) unchanged in look but made precision-safe. The phone GPU merged the
  12.5 cm cells along the flow because the cell index came from vUv (up to 112 x 64 = 7200) and the hash was
  sin() of arguments up to ~2e5. Now: varying `vWq` = plane-local metres, `c = floor(vWq.x*8 + mod(drift,512),
  vWq.y*8)`, hash = 64x64 random texture `waterNoise` (NEAREST, repeat), flip counter `mod(n,64)`. Desktop
  render matches r144 by eye (zoomed river, chimney). Not checkable here: a real phone GPU (SwiftShader is fp32).
- r146 (`meta build` = "r146 · 2026-12-09" on escenes.html, index.html, exemple0.html; owner: add the approved artifact
  "Exemple 0 · Semàfor" as "Exemple 0: el semàfor", index option "Exemple inicial resolt" = `initial_example=1`, ON by default;
  dialog: tab «0 · El semàfor»). New `exemple0.html` (artifact page: inline CSS/UI, 8 steps, top links "Índex" (only with
  `?index=1`) and "Escenes →", last step's button "Escenes →"; h1 "Exemple 0: el semàfor") + `js/ex0.js` (scene on the shared
  engine files core…motion, `?r=146`). index.html: 5th switch first in the panel, default ON (`ON[]`: checked unless saved 0),
  "Començar" → exemple0.html when on (scene hash only to escenes), new dt/dd. escenes.html: `<a class="btn ex0" id="tab-ex0">`
  before tab 1, dashed border, full row on phones, shown by app.js with `SHOW_EX0` (cards.js), href keeps the query; tab code now
  selects `#tabs button.btn` (link outside the arrow-key cycle and the `on` toggling). check.mjs: exemple0.html build/`?r=`,
  scripts parse alone and concatenated, SRI, no storage/dialogs/claude, orphan check counts its scripts. Rule exception
  documented (CLAUDE.md, HANDOFF §1–§3). Checked: check.mjs; 87 scene captures r145 vs r146: 0 differ; Playwright with
  window.claude defined: index default href `exemple0.html?initial_example=1`, off → escenes.html, exemple0 steps 1/3/4/8,
  last button → escenes with the query, tab visible only with the flag, ArrowLeft from tab 1 → tab 6, phone 400 px layout.
- r147 (`meta build` = "r147 · 2026-12-09"; owner: tab 0 must use the same layout as tabs 1-6, with the scene menu always
  visible; dialog: steps in the card, look of tabs 1-6, remove exemple0.html (redirect), tab only with `initial_example=1`).
  The worked example moved into escenes.html: `js/scene-semafor.js` (from js/ex0.js, deleted; own render loop, camera and tags
  replaced by the app's tick/setView/label), code index 6 / slug `semafor` / `#tab-6` first in the nav, default scene with the
  flag. app.js: setScene hides Tour/Mides on tab 0 and draws `semCard`; build resets `sem` and calls `d.after`; tick runs
  `semTick` + az clamp; cR min 4; vinUpd tab 0; arrow keys skip hidden tabs; start scene 6 with the flag. data.js SLUGS/readHash,
  manga MIXK[6] = 0, view.js mergeStatic holds the tab-0 groups. style.css: --blu/--grn/--amb/--ambf/--mute (light/dark),
  `#semsv`, `#stage.flat`, `.lb.tg`, `.sem/.sst/.snav` in the tabs' style. index.html: Començar always escenes.html; dd text.
  exemple0.html = redirect. check.mjs: redirect check + tab-0 presence (ex0 block removed). Checked: check.mjs; 87 captures
  r146 vs r147 0 differ (no flag); Playwright (window.claude defined) 1200x820 steps 1-8 light, steps 2/5 dark, 400x860 steps
  1/6, last step → #arbre-a with Tour/Mides back, back to tab 0 + steps 3→2, ArrowLeft from tab 1 → tab 0, no flag → tab hidden
  and scene 1, exemple0.html?index=1 → escenes.html?index=1&initial_example=1#semafor-a.
- r148 (`meta build` = "r148 · 2026-12-09"; owner PC capture: tab 0 steps 5-7 made the whole page scroll although the stage fits):
  `cardFit()` in app.js (resize + ResizeObserver on `.panel`): when the card is beside the stage panel, `#mission` max-height =
  panel height and `.row #mission.fit {overflow-y:auto; overscroll-behavior:contain}`; stacked layout unchanged. `scrollTop = 0`
  on scene change (setScene) and step change (semShow). Checked: check.mjs; 87 captures r147 vs r148 0 differ; Playwright
  steps 1/5/6/7/8 at 1903x1008, 1280x720, 1000x800 (page height = viewport, card scrolls when longer) and 400x860 (stacked).
- r149 (`meta build` = "r149 · 2026-12-09"; owner): tab 0 step 6 table transposed: columns Semàfor | Fita, rows Altura / Ombra
  (heights blue, shadows green); the equation h/4,5 = 1/1,5 unchanged. Checked: check.mjs; step 6 rendered.
- r150 (`meta build` = "r150 · 2026-12-09"; owner): **second sub-project** (first as a chooser with two cards, see r150b):
  "Escenes de mesura indirecta" (reveals the former flags panel in the same page, view `#vEscenes`, URL `#escenes`; a scene hash
  `#arbre-a`… opens it directly; «← Tria un altre sub-projecte» goes back) and "Resoldre triangles semblants" -> new
  `triangles.html` (similar-triangle exercise generator, ported from the artifact described in `docs/TECHNICAL_NOTES_triangles.md`).
  `triangles.html` = one self-contained file (own CSS/JS, Atkinson Hyperlegible from Google Fonts, no storage), independent of
  `style.css`/`js/*.js`; changes vs the artifact: no `window.claude`, native downloads + print buttons, "← Índex" link, build meta.
  `tools/check.mjs` gains triangles.html checks (link from index, same build, no "claude" string, no storage/dialogs, hosts, parse).
  Escenes flags/`tales-flags` untouched. Checked: check.mjs; headless: both index views, hash entry, triangles tabs, download
  (file name kept), no page errors. Not checked: real print dialog.
- r150b (same build; owner, after seeing the cards): `index.html` shows **two columns** instead of a chooser: left = scenes panel
  (switches, Començar, Copia l’enllaç, «Més informació»), right = «Resoldre triangles semblants» (description, Començar -> `triangles.html`,
  Copia l’enllaç). The view-switching JS (`#escenes` hash, back link) is removed; scene hashes only feed the left Començar. Stacks under 760 px.
  Checked: check.mjs; desktop 1100 px and phone 420 px captures, both copy buttons, no page errors.
- r151 (`meta build` = "r151 · 2026-12-09"; owner): `triangles.html`: (1) font Atkinson Hyperlegible -> **Inter** everywhere (page, sheet `SHEET_CSS`,
  exported HTML and SVG): Atkinson draws a slashed zero, wrong for a maths sheet; Inter has a plain zero. (2) Unknown-segment letters
  (`#fig .un`, `.pg .un`, legend) orange -> dark grey 80 % (`#333`; dark theme on screen `--unk` #ddd) so a black-and-white print keeps them.
  Build bumped to r151 on all pages. Checked: check.mjs; sheet captured (zero plain, letters grey). Not checked: real print.
- r152 (`meta build` = "r152 · 2026-12-09"; owner): `triangles.html` font Inter -> **Tinos** (Google Fonts, metric-compatible with Times New Roman, plain zero;
  fallback stack "Times New Roman", Times, serif) in page, sheet, exported HTML and SVG. Unknown-segment letters grey `#333` -> `#595959`
  (black at 65 %; dark theme on screen still `--unk` #ddd). Checked: check.mjs; sheet captured ("paral·lels" renders normally). Not checked: real print.
- r153 (`meta build` = "r153 · 2026-12-09"; owner): `triangles.html`: unknown-segment letters (`#fig .un`, `.pg .un`, legend) no longer bold (weight 400, italic kept). Checked: check.mjs.
- r154 (`meta build` = "r154 · 2026-12-18"; owner review of the r153 audit, 33 points: 23 yes / 10 no; first batch of the yes):
  **B1** `build()` resets `RK = []` and `seed = 1`: tab 1's forest and meadow moved after tabs 2/5 (stale rock list read by `okz()`;
  reproduced off-line: 47 of 139 background firs and 76–87 % of ~840 meadow cards changed); fresh loads unchanged. **B6** `hashchange`
  to `#semafor-*` without `?initial_example=1` keeps the current scene (same guard as on load). **B5** `check.mjs`: storage / dialog /
  network rules now scan `js/*.js` too, paths via `fileURLToPath`, plus doc-fact checks (README slugs + flags, "N classic scripts" in
  CLAUDE.md/HANDOFF.md, HANDOFF header build, LICENSE files); negative-tested. **U1** side card: class `more` + sticky «▾ més» cue while
  text hides below the fold (`moreUpd()`). **U6** `#pq` «?» button replays the pink target mark (`pqUpd()`). **U7** `#keys`
  (screen-reader text, `aria-describedby="mission keys"`); `--grn` #117a54 / `--amb` #9a5c00 (≥4,7:1 on the card); index.html: one
  `<main>` (was inside a `<section>`), subtitle #1a66c9. **U8 (part)** CC badge drawn in CSS on index/escenes (licensebuttons.net
  dropped from the allowed hosts); fonts still from Google Fonts (cannot be fetched from the sandbox). **U3** index.html «Dades A·B·C»
  → `escenes.html#b|#c` (bare variant, `readHash()`), remembered in `tales-flags.variant`. **U4 (names, owner)** site «Mesurar
  indirectament»; columns «Triangles semblants. Esquema i resolució» (escenes) and «Tales i Pitàgores» (triangles.html, also its
  `<title>`). **B3** «Pas N de 3». **B4** triangles dark mode: `--onacc` #121418 on #7fa8ff (2,35 → 7,86:1). **U5** ~30 straight
  apostrophes → `’` in triangles.html texts. **D1/D3/D4/P1** README rewritten (all slugs/flags, 2n–4t ESO), CLAUDE.md/HANDOFF.md facts
  (24 scripts, ~11 500 lines, tab 6 row, header v87), `LICENSE` (MIT) + `LICENSE-content` (CC BY-NC-SA 4.0), triangles notes
  rewritten for the repo file (§11, §13). Checked: `check.mjs` all pass; DOM/UI of index, escenes (card, keys, button logic) and
  triangles in headless Chrome with an inert three.js stand-in (the sandbox cannot load three.js: **3D not seen**, owner to check
  tab 1 after tab 2, the «?» replay and the «▾ més» cue on a projector). Still pending from the audit: C1, C2, C3, C4, C6, D2, U2,
  U4 visual identity, U8 fonts, U1 wider card on 4:3.
