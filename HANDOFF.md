# escenes.html + index.html + style.css + js/*.js — Technical Handoff v87 (build r154)

Audience: cold-start Claude. **Source of truth = the code (escenes.html, index.html, style.css, js/*.js)**; code wins over this document. This file
REPLACES v60 and every earlier handoff (they described r1–r100 round by round; that history is in
`CHANGELOG.md` and `archive/CHANGELOG-r1-r100.md`). Keep this document short and current: rewrite sections, do not append round diaries.

## 0. Owner and working rules
- Owner: secondary maths teacher (Catalonia), programs in C, tech level 6/10. Talk to him in **Catalan**.
  All page text is Catalan (decimal comma via `fmtNum()`, typographic `’`, never `'`). MD files: English.
- Git/ZIP steps: explain in detail, copy-paste blocks. ZIPs go to `_upload` of the repo; ZIP root = repo root.
  Commit messages never contain `[skip ci]`, `[ci skip]`, `[cf-pages-skip]` (Cloudflare Pages).
- Decisions with 5+ points: review artifact with decision buttons and auto-saved answers (owner preference).
  Questions: multiple-choice dialog, recommended option first.
- Never change the owner's sentences without approval. Bump `<meta name="build">` every round.
- **Before every delivery run the checks of §6** (static check + renders). Do not deliver unviewed changes.
- Deployment (decided r110): canonical = `https://tales.step-quiz.net/` (Cloudflare Pages, built from this repo); mirror = `https://step-quiz.github.io/tales/` (GitHub Pages, same files). `<link rel="canonical">` points at the first.
- Rules for a Claude session live in `CLAUDE.md`; this file is the technical reference.

## 1. What the page is
Static Three.js r128 page (cdnjs with SRI; `escenes.html` + `style.css` + 24 classic scripts), six indirect-measurement problems for 2n–4t ESO
(similarity / Thales). The pupil reads the statement card, explores the 3D scene and solves **on paper**
(draws the 2D scheme, justifies AA, sets up the proportion). Tabs, slugs (`#slug-a|b|c`), builders:

| tab | title | slug | builder | data | answer formula | a / b / c |
|---|---|---|---|---|---|---|
| 1 | L’arbre | arbre | `buildTree` | `V1_` | H = sh·po/ps | 8,82 / 8,90 / 10,30 m |
| 2 | El riu | riu | `buildRiver` | `V2_` | AP = CD·AB/BC | 18,00 / 18,67 / 15,75 m |
| 3 | El bassal | mirall | `buildPuddle` | `V3_` | H = ey·d/e | 19,82 / 23,20 / 18,49 m |
| 4 | El fanal | fanal | `buildLamp` | `V5_` | H = h(x+s)/s | 5,95 / 7,39 / 4,58 m |
| 5 | La xemeneia | xemeneia | `buildChimney` | `V4_` | H = (h−e)(1+d/(b−f))+e | 15,83 / 13,63 / 17,05 m |
| 6 | Al pati de l’Institut | pati | `buildCourt` | `V6_` | H = d·2/gs + w | 3,05 / 2,60 / 3,10 m |

**Index trap:** `sceneIdx`, `CARDS[]`, `SLUGS[]` and the tab buttons' `data-s` use the CODE order
(0 tree, 1 river, 2 puddle, 3 chimney, 4 lamp, 5 court, 6 semàfor); the visible tab order is (0 semàfor), tree, river, puddle, **lamp (4), chimney (5)**, court (6).
Surplus data (each matches a typical error), shown ONLY with `?distractors=1` since r109 (`DISTRACTORS`, `DX()`): tree–pole distance, 3 m poles (river), total height
(puddle, chimney). Every number derives from `V1_…V6_` (constants: 3 m river poles; eye/total height 1,68/1,8).

**Tab 0 "El semàfor" = worked example (r146-r147, owner)**: code index 6, slug `semafor` (`SLUGS[6]`, `#semafor-a`), card `CARDS[6]`
(`build: buildSemafor`, `after: semAfter` = sun/hemi tint applied after app.js `sunLight()`), file `js/scene-semafor.js` (after scene-pati).
Tab button `#tab-6` (first in the nav, `display:none` until app.js sees `SHOW_EX0` = `?initial_example=1`, index switch ON by default);
then it is also the default scene. Arrow-key tab cycle skips hidden tabs. No Tour / Mides on tab 0 (setScene hides the buttons).
Data: traffic light shadow 4,5 m, marker post 1 m / 1,5 m → h = 3 m (sun at (60,40,0), tan elevation = 1/1,5); one variant only.
Card = `semCard()`: title + data + `.sem` block: step buttons `.sst` (8 in one row), `.snav` Anterior/Següent (above the step text so it
does not move; last step → `#arbre-<v>`), "Pas N de 8", `SEM_STEPS[k].t/.h` (owner-approved texts; `SEM_F` = fraction markup).
`semShow(k)`: `semStep`, `#stage.flat` for k >= 3 (hides canvas, labels, zoom; shows `<svg id="semsv">` drawn by `semSvg()` from
`stage` size, colours = CSS vars --blu/--grn/--amb/--ambf/--mute, light + dark), `semGo(k)`: cotes / tags (`label()` with class `lb tg b|g`,
`l.h`) from step 2, triangles + rays (renderOrder 3) from step 3; camera = app camera: step 1 `setView(SEM_VIEW0)`, steps 2-3
`setView({az:.38, el:.5, fit:SEM_KP})` only when coming from step 1 (owner: steps 2 and 3 share the camera); `lastView` follows.
Step 3 fades group `sem.EX` (every extra) over 0.9 s (`semTick` from tick) and fades in an opaque base plane. `sem` = {EX, base, cotes,
tris, fadeMats, tags, fade, shown}, reset to null in build(); mergeStatic holds EX/base/cotes/tris (fade and toggles need the meshes).
**Card height (r148, all tabs):** `cardFit()` (app.js) — when `#mission` sits beside the stage panel (`.panel`), its max-height =
the panel height and class `fit` gives `overflow-y:auto`: a long card (tab 0 steps 5-7) scrolls inside, the page does not.
Stacked layout (phones): no limit. Scroll reset to top on scene / step change.
tick clamps `goal.az` to ±1.25 on tab 0 (street side of the houses). `exemple0.html` = redirect only (keeps the query + initial_example=1).

## 2. Non-negotiable rules (owner)
- **The pupils make the 2D scheme.** The 3D stage and the Tour never show it: no plan/top view, no flat
  elevation (az 0/π/2 with el≈0), no drawn triangles, ground lines, right-angle marks or rays. Since r101 the only
  drawn line is the red dashed sight line the statement mentions (river P–B–D; chimney 2nd observation).
- No solutions, hints, steps or measures in the canvas. Labels only A–D, P (river).
- **Tab 0 exception (r146, owner):** only tab 0 (semàfor, a solved example) draws cotes, h, rays and triangles in its canvas
  and the scheme + solution in its card/steps. Never port these into tabs 1-6.
- **Mides exception (r120, owner review N1-S5):** with `?mides=1` a "Mides" button (top right, mirror of Tour) shows
  yellow cotes of the card data only (`cota(a, b, text, n, o)` in core.js: cote line offset by `o` to the camera side,
  dashed extension lines, end ticks, `.lb.md` label; surplus data too with `?distractors=1`) and keeps the pink "?"
  mark on the unknown (`midesSet`, `pinkStep` paused). Off at every scene change (`build` -> `midesSet(0)`), may stay on
  during the Tour. Labels avoid each other on screen (`midesLabels`, 11 candidate spots). Never the unknown's value.
  r141 (owner video: zoomed out the values pile up on lines shorter than their labels): `cotaFit` (app.js, every
  rendered frame while Mides is on) projects the cote ends `l.ca`/`l.cb`; a cote shorter on screen than .9 x its
  full label width (`l.fw`, measured while the value shows) becomes compact (`l.cmp`): label text "↔" (class `mc`),
  its lines (`l.cg`) hidden; full again above 1.05 x (hysteresis). r142 (owner, phone captures: r141 was too strict):
  thresholds 1.3/1.5 -> .9/1.05 and smaller labels; r143 (owner: the 82 cm stake shadow and the 4-span wall shadow
  were compact at every zoom): compact only below min(.9 x label, 24 px), full above min(1.05 x label, 27 px), so a
  short but visible cote shows its value (the label may overhang the line; midesLabels keeps labels apart) (`.lb.md`: 12.5 px, weight 500, padding 0 4px, height 19 px). Owner: no action on tap.
- **Scene page chrome (r123):** `.top` = "Índex" link (index.html; r130: hidden by CSS, shown by app.js only with `?index=1`) + h1 (30 % smaller); author footer `.peu` (operacions pill) fixed from 768 px wide (fitPanel reserves 56 px), in the flow on phones.
- **Sub-projects (r150):** `index.html` shows two columns: scenes (this document; left) and `triangles.html` (self-contained exercise generator, see `docs/TECHNICAL_NOTES_triangles.md`; it shares nothing with `style.css`/`js/*.js`). The right column has only Començar (`#go2`) and Copia l’enllaç (`#cp2`); the flags below live in the left column.
- **URL flags (r120; start page r121):** `index.html` is the start page (operacions-style, Apple switches, all OFF by
  default, remembered in localStorage `tales-flags` = the only storage of the project); `escenes.html` reads `URLQ` (cards.js): `tour=1`
  shows Tour (`SHOW_TOUR`), `mides=1` Mides (`SHOW_MIDES`), `distractors=1` surplus data, `index=1` the "Índex" link
  (`SHOW_INDEX`, r130 switch "Enllaç a índex"), `vista` the view read-out;
  hash `#<slug>-<a|b|c>` = scene + data set. Without flags escenes.html shows none of the three.
- Pink target mark (only exception): dashed pink segment + "?" on the unknown, drawn twice in a 7 s window that
  starts 2 s after the scene opens (`PINK_WAIT`, `PINK_TOTAL`, `pink()`, `pinkStep()`). Never on data or steps.
- Nothing physically implausible. Shadows are always computed (§4), never hand-drawn.
- No browser storage, no alert/confirm/prompt, no `window.claude`/`api.anthropic.com`; **never an identifier
  named `claude`**. Scripts only from cdnjs, fonts from Google Fonts.
- No always-on motion (battery): every motion lives in a walker timeline or an idle burst and ends on the
  rest pose. `prefers-reduced-motion` = final poses, frozen water/clouds.
- Declined, do not re-propose: breathing/idle sway, per-student variants, answer field, solution reveal,
  trigonometry scene, "fes un esquema" text, drag hint, printable statement, teacher guide, QR/link table,
  difficulty notes, rubric in solutions.md (not in this repo), figurants, roof/tile changes, cloud shadows, pigeons.
  r101 review: B1 (river home view) was declined, then asked for in r108 (home view now fits A–D, P),
  **R2 No** (scene-1 pole keeps its 18 cm diameter).

- Scene 6 (r127, owner sixth-scene review S2, PROTOTYPE): "6 · Al pati de l’Institut" (slug `pati`, sceneIdx 5,
  `V6_` {gs, d, w}). r127c realistic school multi-sport layout (web refs: 40 × 20 m futsal court with two transversal
  basketball courts): boundary x 2..22, z ±20 (CD on x = 2, AB on x = 22), futsal goals on the short sides z = ±20,
  FOUR baskets on the long sides at z = ±10 (ring 1.6 m inside the line, pole 1 m outside it: `xp = 1`, d = 3.6 m
  from the wall face x = 0, 2 m beyond CD); measured basket at z = ZB = -10 on CD; vertical pole + inclined beam.
  Sun along -x (rays perpendicular to the wall = card hypothesis), so the goal shadow is one strip along its goal
  line: reference = a post (goal 2 m to the TOP = 10 pams of 20 cm; gs = post foot -> shadow end). Unknown: ring,
  H = d·2/gs + w (3,05 / 2,60 minibasket / 3,05); its shadow runs on the ground and climbs the wall; the pole's
  shadow crosses the ring's on the wall (real, kept by the owner). Light concrete, very subtle court lines (owner
  exception to "no ground lines": painted court markings only, `courtLines`). Secondary teens (`teens()`, owner request r127c, overriding the old "figurants" decline for this scene only): urban
  outfits `URB`, no food in their hands (r133). Home view (r140, owner's phone picture): az 1.05, el .55, r 20.5 x aspectK, from above the court towards the wall (basket left, goal right); target `t(k)` lerps with aspectK from (8.9, .5, -13.6) on wide screens to (6.8, .5, -13.1) on phone portrait, so all five groups and the narrator's final spot are framed. Placement (r134, owner: the groups must be seen from the home view; chosen with the old r134 home view az .72 / el .17): the sitting circle (centre 9.3, -14.5), the
  high-five pair (3.6..4.2, -16, in front of the mural; also seen from the basket Tour stop) and the strollers' stop
  (9.5..10.2, -7.5, right of the basket) are inside the home frame, off the narrator's runs, off the camera->basket and
  camera->goal sight lines and out of the goal Tour stop. r136 (owner): the bench stands AGAINST THE WALL at (0.3, -12.8),
  facing the court (+x), between the basket pole and the first mural; its two teens sit on it turned to each other;
  bench and teens cast onto ground AND wall (`castW(boxPts…)`; the teens through `castVia` = castW for their
  castPerson call). The joking pair and the standing trio became ONE group of five (centre 13.5, -8.4, radius .85,
  all facing the centre; one talks, chosen per build by `idleRnd`, the other four turn their heads to the speaker), in
  the right foreground clear of the zoom buttons and of the goal posts; the narrator starts off screen at (16, -15).
  All five groups are in the home frame; the bench at (24, 15) stays (no shadow, never seen). Groups: a sitting
  circle where one talks (speaker chosen per build, clock rng `idleRnd`) and the other two turn their heads to the
  speaker and listen; the group of five; two on the wall bench (`benchPose`); two friends
  face to face, standing at rest, now and then a 2 s high five (`actHi`) or a 4.4 s choreography
  (`actDance`, arms out / forward / up / clap); two strollers (walk2/walk3, lane x 9.5/10.2 from z 12) who walk,
  stop 4-7 s face to face at z 3 (behind the home camera), walk on to z = -7.5 and end facing each other. Shadows via `castPerson` (r139: rounded head hull for every style but puff, rings r .07/.11/.125/.10/.045 at y 1.56/1.61/1.69/1.78/1.83; the old dome hull was a cone and cast a bottle-neck shadow). Motion (r130/r133):
  `tIdle(g, kinds, gp, sit)` stores each built pose as its BASE and runs its own bursts in `a.ov` (base + offsets, last frame
  = base; between bursts ov returns 2 = no redraw); `tPair` runs the shared pair acts (`actPush` removed in r136 with
  its pair); scheduler `TSC`: at most 2
  bursts at a time and 3-9 s between burst starts (`TSG`), the narrator's and strollers' generic bursts included
  (`idleState.gate`, motion.js). r136 micro cycle (owner: many small pseudo-random moves, a cycle of 16 that restarts
  after a short random pause, forwards or backwards by a random bit): per teen, 17 key poses MK[0..16] built once
  from `idleState.r` (MK[0] = MK[16] = base; each changes ONE feature of the previous: head yaw/pitch/roll, torso
  twist `U.tr` <= .15 rad, weight shift (standing only), one arm); move k eases MT[k] (380-800 ms, last 900-1320) and
  holds MH[k] (150-900 ms); pause between cycles 0.8-3 s; r137 amplitudes x2.5: head yaw <= .42 rad, pitch .15, roll .11, arm .2, weight 2.5 x (.05/.025/.09); it never overlaps a burst or a pair act (a burst waits for
  the cycle's end) and is not counted in TSC. Redraw budget: every teen redraw (micro moves, bursts, pair acts) is
  taken only when a new tick of a shared 12 fps grid starts (`Math.floor(now/83.3)`), holds are drawn once, and
  `idleState.gm = 83.3` (set by teens(); motion.js idStep) puts the generic bursts of the narrator and strollers on
  the same grid, so all figures redraw on the same frames. idStep updates idle poses at <= 30 fps (all scenes).
  Measured (virtual clock, scene 6, 120 s after the walks): 12.4 renders/s on average (r135 13.1, r131 ~58). Only
  held joints move (head, torso twist, arms, legs), never the body position or yaw. Reduced motion: no bursts, no
  micro cycle.
  r128 (owner): goal bars 16 cm (real 8 cm, so the post shadow reads), red/white bands, post axes still 10.38 /
  13.62, top 2 m. r129 (owner): everything measured in hand spans of 20 cm; the card gives the three lengths in
  pams only (`PAMS`, half spans allowed): a 16/18/4, b 18/18/3, c 20/18/6,5 pams (c ring 3,10 m). Narrator (r132 order, owner review of a video): 1) act "pams" up the
  goal post, 10 spans to its top (f .36, she reaches 2 m); 2) act "pamsg" (motion.js; walkers.js lets a w step end
  at x1, z1): crouched, facing the goal line from 0.5 m on the court side, the hand steps from the post foot to the
  shadow tip, she follows with crouched side-steps (leading foot then trailing foot per span); 3) she stands next to
  the point under the ring and looks up at it (w step with `lk` + walker `pitch`), then act "chalk" draws a 69 cm line
  through the point right under the ring centre (x = d.d, z ZB-.02..ZB+.67; r138: the chalk step has x1,z1 and
  ck.ts = 2.6 s: she slides back .45 m crouched while the hand strokes f .8 -> .56, motion.js stretches the stroke
  window and shifts the rest of the act timeline, step w = 4.4 + ts - 1.2; mesh like the lamp scene's chalk mark,
  grows with walk1.ckp, `tick`/`fin`) - owner: the ground distance had no visible start; 4) "pamsg" from the chalk
  line to the wall on z = ZB + .65 (r138, was .2: her crouched body crossed the pole, which stands on z = ZB; measured
  min clearance body-pole now ~.16 m in a/b/c, was -.07); 5) act "pams" (fractional n) up the wall
  to the centre of the ring shadow, standing 0.5 m beside it; then she stands at (2.4, ZB + 2.8) facing the ring.
  Several "pams" steps per walker are allowed (motion.js tests s.act, not w.pmi). Her per-frame shadow goes through
  castW (walker option `cv` -> `castVia` in cast()), so it climbs the wall near it; she never covers a measured shadow. Urban surroundings (`urbanSurround`, `blk`; owner: "we are in a city, no firs"):
  asphalt plane at y = -0.06 (at y = 0 it z-fought with the yard 1 cm above: asphalt blobs on the yard from 40 m),
  pavements, apartment blocks (`tApt` facades) on the north/south/west sides plus a 2nd taller row, brick Institut
  (`tIns`) at x -22..-7 behind the wall, gym (brick + white cladding) on the south side, low houses on the sunny +x
  side kept low enough (h 6 at x >= 41) that no shadow reaches the yard, chain-link fence 4 m (z = +-26, x = 26;
  posts cast, the x = 26 mesh casts no hull), two floodlight poles, painted panels on the wall away from the ring
  shadows (z +-10). All buildings cast (box hulls). The two AB baskets were removed (owner: whole ground shadows =
  noise), so only the two CD baskets remain. `MIXK[5] = 0` (scene 6 had no entry: plain Clàssic, as seen).
  Card texts reviewed sentence by sentence (r130). Tabs (r128, style.css): six in one row from 768 px (smaller font
  below 1000 px), 2-column grid below 600 px.

## 3. Code map (24 classic scripts, ~11 500 lines, formatted with Prettier)
Files in `escenes.html` tag order (= load order = dependency order; one shared global scope, `const`/`let` are shared too; see CLAUDE.md "File layout").
`core` renderer, scene, lights, retro shader, helpers (`vec3 mat bas add dashLine pink label makeRng tex texRepeat hs vn sm`) ·
`textures` all `t…` canvas textures, `mkWn` · `sky` `tSk`, `skyGroup`, `updCl`, forest billboards · `buildings` `patch`, `house`, `gable`, `ao`, `damp` ·
`atmosphere` `skyFollow`, `sunLight`, `rainSky`, `nightSky`, `lampGlow`, `moth` · `animals` `litWindows`, `windF`, `birds`, `smoke`, `beast`, `sheep`, `ducks`, `flock` ·
`props` flowers, `waterFx`, `hay`, `fence`, `bench`, `lamp`, `fountain` · `terrain` `village`, `gax`, `earth`, `grass`, `hills`, `forest` ·
`people` `shadow`, `pine` + `FIR_TIERS`, `PROT`, `bodyMerge`, `person` · `vegetation` `seed`/`rnd`, `rock`, `bush`, `willow`, `tuft`, `veg` ·
`walkers` `proj`, `hull`, `cast`, `shadowAt`, `walker` · `motion` `walkPose`, `walkStep`, `idle*`, `lampTurn` ·
`data` `V1_…V6_`, `fmtNum`, `SLUGS`, `readHash` (**the numbers: edit here**) · `scene-arbre` · `scene-riu` · `scene-mirall` (puddle, campanar, plaza) · `scene-xemeneia` · `scene-fanal` · `scene-pati` (r127 tab 6: `buildCourt`, `castW`/`clipH`/`wallShadow` = shadows on a vertical wall, `WALL`) (builders) ·
`cards` `fmtCard`, `DISTRACTORS`, `CARDS` (**all page text: edit here**; needs the builders, hence after them) · `view` `setView`, `mergeStatic`, `bakeGroup` ·
`manga` view modes · `app` `mgSet(DEFAULT_MODE)`, `SHOW_EX0` tab link, `setScene`, `build`, Tour, input, `resize`, `occFade`, `tick`, start line (must stay last).
`scene-semafor` (r147, tab 0): `buildSemafor`, `semAfter`, `semCard`, `semShow`, `semGo`, `semTick`, `semSvg`, `SEM_STEPS`, helpers `ex0Olive`/`ex0Asph`/`ex0Ct`/`ex0Paint`/`ex0Box` (copies of scene helpers).
`style.css` = all CSS of escenes.html (index.html carries its own). Add a new scene = new `scene-X.js` after the last scene file and before `cards` (r127: `scene-pati`). Cut points were chosen at top-level statements; the old line numbers in the CHANGELOG (r101–r111) refer to the former single script.


Narrative order (same as the file order): renderer/scene/lights (`renderer`, `scene`, `cam`, `hemi`, `sun`, `world` = root group of the
current scene) → retro shader chunks (`retroOn`, `retroLevels`, `RETRO_GLSL`; every custom `onBeforeCompile`
must set `uRQ`/`uRQL`) → helpers (`vec3`,
`mat`, `matT`, `bas`, `add`, `dashLine`/`dashWidth`, `pink`, `label`, `tex`, `texRepeat`, noise `hs vn sm`) →
canvas textures (`t…`) → sky (`skyGroup`, `tSk`, overcast `tSkR`, `clouds`, `skyFollow`) → props, houses,
ground, decals (`ao`, `damp`, `earth`) → night (`nightSky`, moon `moonT`, `lampGlow`, `moth`) → animals,
flowers, water (`waterFx`) → vegetation (`pine` + `FIR_TIERS`/`firTier`/`firHull`, `bush`, `willow`, `rock`/
`rockGeo`) → people (`PROT`, `NIT`, `COMP`, `person`, `bodyMerge`) → shadows (`proj`, `hull`, `cast`,
`castPerson`, `shadow`) → motion (`walker`, `walkPose`, `walkStep`, `gait`, `idle`, `idStep`, `lampTurn`) → data
`V1_…V6_`, `SLUGS`, `readHash` → builders (`buildTree` … `buildLamp`, plus `grove`, `banks`, `campanar`,
`village`, `rainFx`, `umbWalker`) → `CARDS[]` (all page text) → `setView`, `mergeStatic`, view modes (`manga`,
`MANGA_FRAG`, `mgDraw`, `mgSet`) → `setScene` (text, tabs; 3D build deferred one frame, stale builds dropped by `buildToken`) →
`build` (dispose, reset globals, `lastView = d.build()`) → Tour, input, `resize`, `fitPanel`, mirror pass,
`occFade`, `tick` → start line.
`fitPanel` (landscape): stage width `--pw` = available height × 1.6, capped since r117 at `.row` width − 350 px (card
min 320 + gap 30) when that is ≥ 480, so on 16:10 / 4:3 screens (projectors, 1280×800, 1024×768) the statement card stays
beside the stage instead of wrapping below it. Night ambient (lamp scene `hemi.intensity`) = 0.3 since r117 (projectors).

Builders return the view: `{az, el, r, t:[x,y,z] | (k)=>[x,y,z], lk?, zt?, r0?, r1?, eye?, tour:[stop,…]}`.
`r` and non-exact Tour radii are multiplied by `aspectK` (portrait → farther).
Tour stop = array `[az,el,r,tx,ty,tz,travel,hold,exact?]` OR object `{az, el, fit:[vec3 local], d, w}` (r116): `setView`
maps `fit` points to world, target = their box centre, `r = fitR(P, az, el, c)` (so the stop frames them at any aspect).
Exact stops (`exact` = 1) are not scaled and set `goal.low` while travelling to/holding them: the tick clamp lets the
camera go down to 0.3 m instead of 1.2 m (sight-line views from a shadow tip). Pressing Tour first runs `walkEnd()` on
unfinished walkers (poles planted, chalk mark done, strollers gone) so every stop shows the final state.
Stops (r116, owner review G1-X1): tree = pole + its shadow (fit) · both shadows (fit) · along the sun ray from the tree
shadow tip (exact, 1.2 m) · pole seen from beyond its top on the sun side (exact); river = from behind A towards P
(exact) · A-B-C-D along the bank (fit) · near B · narrator view (exact); puddle = overview · tower+puddle+narrator from
the side (fit) · narrator · eye/puddle (hold 4.5); lamp = lamp · both people · along the light ray from the shadow tip
(exact, 0.35 m: the head hides the bulb); chimney = overview · both observations from the side (fit) · E1 · E2 (holds 4.5).

**Renamed in r101 (old → new), for reading the CHANGELOG:** W→world, S→scene, R→renderer, HL→hemi, V→vec3,
need→redraw, PK→pinkMark, PKW/PKT→PINK_WAIT/PINK_TOTAL, WK/WK2/WK3→walk1/walk2/walk3, PLS→poles,
ID→idleState, PG→eyePerson, SL→sightLine, MR→mirror, OCC→occluders, LS→sunDir, LP→lampPos, SK→skyGroup,
SX→skyFollow, CL→clouds, BG→billboardGeo, FU→animTime, RQ→retroOn, RQLv→retroLevels, RQD/RQN→RETRO_LEVELS_DAY/
NIGHT, RQF→RETRO_GLSL, HZ→HORIZON, TK→tourStops, TR→tourRun, TRET→tourReturn, Z→zoomEye, ak→aspectK,
sc→sceneIdx, vi→variant, SN→SLUGS, SC→CARDS, bt→buildToken, MG→manga, MGF→MANGA_FRAG, RM→reducedMotion,
L→labels, lab→labelsEl, cv→canvas, sd→seed, mkr→makeRng, tcl→texRepeat, fm→fmtNum, fmt→fmtCard, AO→aoList,
DM→dampList, SHP→sheepAnim, MO→mothState, FL/FM/FP→flowerList/flowerMeshes/fountainSpray, TCM→texCache,
SHO→shadowOpacity, RW→wetMats, TS0→T_START, b0…b4→buildTree, buildRiver, buildPuddle, buildChimney, buildLamp.
Removed in r101 (kept in `archive/disabled-code-r100.md`): Esquema board (r25–r27), scene 6 thumb (r24), narrator
bubble (r62), conversation gestures (r57, off since r81), `greet`/`grStep`, `avt`, flags `PUDDLE`, `RAIN`,
`SOFTTEX`, `RETRO`, `F2` (all were 1; their 0-branches are gone).

## 4. Systems that bite (invariants)
- **Seeds.** Layouts use the seeded `rnd()`/`seed` (save/restore `seed` around any new use); people use
  clock-seeded `makeRng` generators. Never add `rnd()` calls inside existing seeded blocks (layouts move).
  `build()` resets `seed = 1` and the rock list `RK = []` (read by `okz()`: forest, flock, meadow) before every builder (r154):
  a scene must look the same whichever tab was open before (until r153 tab 1's forest and meadow moved after tabs 2/5).
- **Stage and card UI (r154).** `#pq` («?», bottom left) replays the pink target mark once `pinkMark.off` (app.js `pqUpd()`;
  hidden while the mark shows, with Mides on, in tab 0). Side card (`#mission.fit`) gets class `more` while text hides below
  its fold (`moreUpd()`: scroll + MutationObserver) → sticky «▾ més» cue. `#keys` (visually hidden) lists the canvas keys
  for screen readers (`aria-describedby="mission keys"`). index.html «Dades A·B·C» → `escenes.html#b` / `#c`
  (`readHash()` takes a bare variant without choosing a scene), remembered in `tales-flags.variant`.
- **Shadows**: `cast(points,x,z)` = convex hull of the projection from `sunDir` (parallel) or `lampPos`
  (central, lamp scene). All through `shadow()` (stencil: overlaps never double-darken). No shadows in the
  overcast puddle scene. Firs: `firHull(s,n)`.
- **mergeStatic()** merges static meshes per render state after `build()`. Anything toggled/animated after the
  build must be `hold(...)`-ed there (walkers, poles, pink, sight lines `dashLines`, mirror, occluders, sheep, moth).
  Its two halves are reusable: `mergeKey(o, iid)` (batching key or null) and `mergeBuild(L, Pi)` (one vertex-coloured
  mesh). **r111, draw calls**: (1) cut-away groups (`occluders`) are NOT merged into `world` (each must fade/hide on its
  own), but a group with `g.userData.bake = 1` (houses, church nave, factory hall) is merged INSIDE itself by
  `bakeGroup(g)` at the end of `mergeStatic()` (array-material boxes are split per `geometry.groups` first; the merged
  materials are new and private to the group, so `occFade` still works: opacity per material, `visible` per group).
  (2) `bakeFlat(P, keep, gr)` merges the rigid parts of an animated pivot (duck B/H/legs, sheep B/H/legs) in the pivot's
  frame; the pivots, `duckPose` and `posSheep` are untouched; `gr` = optional vertical colour gradient (countershading).
  Measured (variant a, home view, one frame): draw calls puddle 131→73, lamp 160→96, chimney 178→115 (ducks).
- **Layering (y)**: decals .006–.017, shadows .02, puddle .04; camera near .3; never `polygonOffset`.
- **Puddle** = exact planar reflection about y=.04 (`mirrorPass`, render target 1024×640, only the puddle
  footprint). r101 shader mixes the reflection with dark wet paving (Fresnel-like) — geometry unchanged, the
  tower top is still seen exactly at the centre from the eye.
- **Fir apex** of the measured tree is exactly (0, 9q, 0) = H (`FIR_TIERS` top tier). Keep it.
- **Water** (`waterFx(mat, kind, acrossUV)`): r105 = the old PIXEL shimmer (12.5 cm cells flipping lighter/darker,
  drifting downstream in 1 m bands) on the r101 natural colours (grey-green, darker mid-river). The owner rejected
  the r101 foam streaks: do not bring back streaks or "perfect" lines. kind 0 river (moving), 1 chimney (static).
  r145 precision rule (phone GPUs showed the cells as long streaks): keep shader numbers small. Cell index from the
  plane-local metres `vWq` (varying, = position.xy), drift wrapped mod 512 (multiple of the 64-cell hash period),
  hash = `waterNoise` 64x64 random DataTexture read NEAREST; never sin()-hashes of large arguments or vUv x 64.
- **Sight lines** (`dashLine`): unit cylinders, radius set each frame by `dashWidth()` ≈ 2.5 CSS px, ≥ 2 cm.
  Chimney line hidden within 4 m of E2 and of E1 (`sightLine.p`, `.p2`).
- **Camera**: orbit target fixed; `cur` eases to `goal`; `lk` = extra pitch (look up). Camera ≥ 1.2 m above
  the (tilted) ground. River world is tilted `TH=.07` about z (+x uphill, flow to −x). `resize()` no longer
  rebuilds: on an aspect change it recomputes the view from `lastView` (at home → new home; else keeps angle).
- **Scene 3 strollers** (`umbWalker`): walking line ≥ 5.2 m beyond the puddle centre along the camera axis
  (measured min distance 5,1 m). Two walkers share one leg list (side by side). r105 (owner): 80 % stop ONCE to chat
  3.5-6 s (almost face to face, head towards the partner with nods and glances away, chest turned, relaxed leg and
  elbow; partner's stop ±.35 s), 20 % never stop. Umbrella of walker 0: 40 % folds it 3 s after entering the frame
  (canopy gathers, arm lowers, carried tip-down), 40 % no umbrella, 20 % keeps it open. Own generator `ur`, so the
  path sequence `q` is unchanged. Arm gestures stay forbidden (owner r81).
- **People**: edit only through `PROT/NIT/COMP` and `person()` options (r131 adds `jeans` = trouser colour for shin
  and knee, `ls` long sleeves, `st` sleeve stripe colour, `snk` sneaker side band + `sole` colour); walkers use one skinned body
  (`bodyMerge`); torso through `setSpine/spineRest`; new gestures add to `eb/ag` after `walkPose`.
- **Foot-plant IK** (walkPose, move steps; r130 owner: "they slide, like a moonwalk"): weight `wik = SS((env-.04)/.25)`
  (was (env-.12)/.45: the old sinusoid legs, which slide, ruled the start/stop ramps); knee slew limit 10 rad/s kept,
  but when it binds the thigh is re-aimed (`asin(fa/d2) + b2` for the clamped knee) so the ankle keeps its horizontal
  place; lateral roll `rz = asin(ex / (.36 + .38 cos knee))` with the ankle rolled back (`ak.rotation.z = -rz`, reset in
  walkEnd and when w.ik is dropped). Measured (virtual clock, stance contact point, scene 6 narrator at cruise): forward
  slip .14 -> .02 m/s, lateral .14 -> .08 m/s, joint steps > .2 rad/frame 1-2 -> 3-6 per run, soles dip <= 3.4 cm.
  Cost: a few trig calls per leg per frame, only while someone walks.
- **idStep / a.ov**: ov(now) returns true = it moved the figure (redraw), 2 = handled, nothing moved (no redraw),
  falsy = generic bursts.
- **Ducks** (chimney scene, r108; r111: three, a pair + a female, same seeds as before): `duck()` plans of ~80-115 s (walk/peck on the near bank, hop down/up the 0.6 m mud
  wall, swim), then rest; own generators; held out of mergeStatic; the 15 Hz block runs in that scene while `ducks`
  is not empty. **Fitted home view**: a builder may return `fit:[Vector3...]` (world-local); `setView` then computes
  target and distance with `fitR()` (portrait: azimuth searched ±.7). Used by the river.
- **r111 building blocks**: clouds = 3 cumulus-family textures `tCl/tCl2/tCl3` (`cloudFill`), materials `cmV`, one per cloud picked with `hs()`, random mirror (`scale.x = -1`); `rainSky()`/`build()` tint ALL of `cmV` + `cmC`. Distant forest = atlas `tPb` 256×128 (3 silhouettes in 64 px slots, slot picked with `hs()`, u shifted by slot/4; never `rnd()`/`r()`). `tuft()` = 5 splayed cards (front + back winding) in the batch `LVt` (texture `tTu`, FrontSide), flushed with the leaves; it still consumes the 12 `rnd()` calls of the old 6-cone tuft. Rule: any new batch of alpha-tested cards lit by Lambert needs FrontSide + both windings (DoubleSide lights the back with the flipped normal: black).
- **Tab 1 layout** (r144, owner, option A): fir at the origin, sun at (sh, H, 0) so shadows run along −x. Pole at `polePos(sh)` = (−0.39 sh, −4.8) (was (0.56 sh, ·) on the other side); narrator end pose (px+3.6, pz+1). Home view az 2.5, el .22, r 21·f, target (px−1.2, .17 H, .75 pz): looks from the +x/−z side, pole near the middle, fir and its shadow behind; the + zoom closes in on the pole shadow (82 cm cote readable). Mides cote offsets of the tree shadow and the pole shadow point to −z (camera side). Tour stop 1 az 2.6 (.55 now looked through the fir). Kept clear for the home view: grove footprint z1 > −13 plus a widening corridor along the sight line (`grove` ok()), rocks z > −14, meadow z > −8.
- **Tab 1 sheep** (r118; r144 moved): `flock(2, ...)` far away + a fixed grazing pair at (−1.29 sh − 0.2, −2.4) and (−1.29 sh + 1.1, −2.9), ~2.5 m beyond the fir shadow tip, in the background on the right of the home view; each with 3 tufts at the muzzle (rnd() fenced by saving/restoring `seed`). Nothing between the narrator/pole and the camera. Rocks in x 8..20, z −8..4 are pushed 12 m along +x (same rr() calls).
- **Bushes** (r108): `bushGeo` solid dome + few leaf cards. **Fountain** (puddle scene): lamps/flowers ≥ 3.6 m away.
- **Moon** (lamp, evening): waxing crescent, lit side right, direction (−1,.175,.2): higher would leave the frame of
  Tour stop 4 (top of view ≈ 12°).
- **View modes** (r102, owner; Mix r106): Clàssic · B/N · Híbrid · Mix = Clàssic + MIXK[scene] of Híbrid. Since r107 pupils see ONLY Mix (MIXK .45/.15/.40/.10/0, code order); r111: the selector UI (`#vm`, CSS, arrow keys, `SHOW_MODES`) is gone, `DEFAULT_MODE` (3) picks the mode. `manga.mode` 0/1/2; modes 1-2 render the scene into `manga.rt` (colour +
  depth texture, retro dither off) and draw `MANGA_FRAG`: contours from the second difference of 1/z (0 on
  planes), colour-difference detail lines (suppressed on near-horizontal surfaces, normal rebuilt from depth),
  depth contours only where the depth really jumps (r103: low depth precision on some phones drew the ground as parallel lines), float depth texture in WebGL2, **depth sampler declared highp** (r104: three r128 leaves samplers lowp; on phones the ground turned into steps and lines; SwiftShader cannot show this); B/N = screentone sheets (white / 3 tones / black by luminance, floors lighter, sky gradient tone, night sky
  dark with white stars/moon; lamp scene exposed x2.2, uniform `nt`), Híbrid = colours pulled to 4 soft bands +
  dot tone in shadows + black ink. The pink target mark keeps its colour in both. Classic is untouched (r102
  captures identical to r101 except the selector itself). The Tour pie moves under the Tour button when the
  selector leaves no room (phones).
- **Retro look**: 4×4 Bayer dither + 48 levels (56 at night) in `dithering_fragment`; Nearest magnification
  except 128 px textures (`tex(...,{lin:1})`).

## 5. Status r101 and open items
Done in r101 (owner review): code cleanup and renames (pixel-identical, 81/81 pictures), scheme lines removed,
thin sight lines, small pennants, E1 line hidden, first-person cards (puddle, lamp) + chalk sentence, "plaça",
"mesurar-la", waxing moon, resize without rebuild, scene-1 home view showing both shadows, torrent/calm water,
puddle + overcast sky, lower factory hall, layered fir, irregular river stones, darker night façades,
strollers away from the puddle, new `tools/check.mjs` and `tools/shots.mjs`.

Open:
1. **View modes**: B/N and Híbrid are no longer reachable by pupils (selector removed r111); keep `MANGA_FRAG` (Mix depends on it).
2. `solutions.md` is NOT in this repo (the owner keeps it elsewhere): answers unchanged; cards 3 and 4 speak in first person.
3. `tools/` holds only `check.mjs` (static, also run by CI) and `shots.mjs` (renders). The old `check-semafor.mjs` / `render-stats.mjs` no longer exist.
4. Not seen on a real GPU / touch device: water look in motion, dash widths on phones, Tour on phones.
5. Pending from earlier rounds: touch scroll-strip design; Tour stop on the chalk mark (lamp).
6. Audit r153 (owner answers, 18 Dec): approved and still pending — C1 scene registry, C2 per-scene state object,
   C3 split `walkPose`, C4 history out of comments, C6 split + test triangles.html, D2 shorter HANDOFF, U2 phone data bar,
   U4 shared visual identity, U8 self-hosted fonts, 4:3 wider card (U1 second half). Declined: B2 (vendored three + fallback),
   C5 (ESLint/acorn in CI), P2–P6 (new scenes), A1–A3 (.ggb export, offline, translations).

## 6. Verification (run before every delivery)
```
(cd tools && npm i)                                    # tools/package.json: three 0.128.0, playwright-core, pngjs
node tools/check.mjs                                   # static: parse (each file + concatenated), 18 answers, rules, ?r= = build
CHROME_PATH=/path/to/chrome node tools/shots.mjs --out tools/shots/new   # 18 variants x (home + Tour), errors
node tools/shots.mjs --cmp tools/shots/base tools/shots/new              # pixel compare (refactors: 0 differ)
```
Look at the pictures (home + every Tour stop) before delivering. `tools/shots/` is not committed.

## 7. Rendering gotchas learnt in r113 (keep)
- **Stencil shadows need a stencil buffer in EVERY render target the scene is drawn into.** Mix mode draws into `manga.rt` (depth+stencil texture, 24-bit). A new target without stencil silently turns every overlapping hull darker.
- **Transparent decals of equal `renderOrder` are sorted by camera distance** = their stacking order changes with the view. Give every ground decal a fixed order: earth -3.5, rain decals -3..-2.5, chalk/light pools -1, contact AO -2 (`ao`, sheep/duck blobs), cast shadows 0.
- **Cut-away occluders**: `{ms, x, z, rho, hh}` hide by distance to the view line (legacy), `n:1` by camera distance, `bx:[x0,x1,z0,z1,top]` only when the camera -> look-at segment crosses the box (`segHitsBox`, used by the factory hall). Prefer `bx` for big buildings.
- `pineM()` (grove firs, one group of 2 meshes) must keep the group at (x,0,z): `windP` phase uses `modelMatrix` translation.
