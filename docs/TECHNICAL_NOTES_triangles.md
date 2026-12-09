# Technical notes — "Tales i Pitàgores" exercise generator (artifact, current version)

Audience: a cold-start Claude instance (or engineer) that must understand, maintain, extend or deploy the tool.
Artifact: `https://claude.ai/artifact/MJtAinPmJhCZQe9ZgwJErX` (slug `a475f34f-fdc5-4b5a-8d45-48443575ae74`), version `1796830368-5527`, declared capability `downloads`.
Source: one self-contained file, `index.html` (~80 KB, ~880 lines, vanilla HTML/CSS/JS, no build, no framework, no dependencies except an optional Google Font).
UI language: Catalan (the teacher's mother tongue). Code identifiers and these notes are in English.

---

> **Repo port (tales r150).** In the `tales` repo this tool is the file `triangles.html` (second sub-project, linked from `index.html`).
> It is the artifact's `index.html` with these changes only: `<meta name="claude:search">` -> `description`/`author`/`build`/`canonical`;
> a "← Índex" link in the header; §13.2 applied **without the artifact branch** (no `window.claude` anywhere: repo rule; downloads are
> always native Blob + `<a download>`, plus "Imprimeix" buttons; the clipboard row stays hidden). §13.3–13.5 (deployment layout) are
> superseded by `CLAUDE.md`/`HANDOFF.md` of the repo. Code wins over this document.


## 0. TL;DR for a successor

- A teacher builds a figure **step by step**: a starting triangle, then *moves* (Tales, butterfly, mirror, chain, free parallel triangle).
- The tool **detects automatically** every triangle, right angle and similar pair in the resulting segment arrangement.
- In tab 2, the teacher picks which lengths are given. An **exact deduction engine** (Gauss–Jordan over BigInt rationals plus three rules) checks whether every length can be deduced. It proposes a minimal data set and lists the deduction chain.
- In tab 3, the tool writes an **A4 worksheet**: a statement page and a written-solution page. Every text can be edited in place. The sheet can be downloaded with or without the solution.
- Key invariant: **irrational lengths can never be asked or given**. All coordinates are exact rationals. A piece whose length is irrational (for example a 45° hypotenuse) is flagged "sense mesura" and is never data or unknown.

---

## 1. Origin and decision log (chronological)

1. **Input material.**
   - A teacher's GeoGebra example: two secants through C (F–A–C–E and G–B–C–D) cut by three parallel verticals, giving three right triangles that are all similar.
   - A previous AI attempt (a closed self-intersecting polyline found by random search). The teacher found it too complicated.
   - Assessment: the Tales/butterfly configuration is pedagogically superior, because the figure reads at a glance and the difficulty lies in the maths. It can also be generated **constructively**, so no random search is needed.
2. **Point raised early.** Giving only AB and AC does not determine the other triangles without a grid. Each additional triangle needs one *link* datum. This is why a solvability engine is required.
3. **Teacher's decisions** (via multiple-choice dialogs):
   - Lengths are integers or rationals, never irrational.
   - Pythagorean triples and their multiples or submultiples are used. A "similarity only" mode with non-right triangles also exists.
   - Data and unknowns can be single pieces or whole sides.
   - Data selection is automatic (minimal set) and editable.
   - Points are lettered A, B, C… shuffled.
   - Orientation: base horizontal or vertical with mirrors, plus a flag that allows free rotation.
   - Delivery: an artifact while iterating; a repo ZIP later.
4. **Second GeoGebra example** (the teacher enriched the figure):
   - mirror of a triangle over a leg, giving an isosceles triangle;
   - chaining at a new vertex E, with a new secant H–E–I and a triangle EJI whose correspondence is "crossed" by position.

   This led to replacing the "one vertex, two secants" model with a **move-based construction** on top of a **general detection engine**.
5. **Teacher added a fifth move:** similar triangles that share no vertex, related only by parallel sides (for example isosceles right triangles). Consequence: 45° lines are allowed, but their pieces are "sense mesura".
6. **Directions:** only those of one triple, i.e. H, V, (p,q), (q,p), (p,−q), (q,−p), plus 45° for the isosceles case.
7. **Step 2 delivered:** deduction engine, minimal proposal, chain, redundancy.
8. **Step 3 delivered:** statement, written solution, A4 export.
9. **Revision requested by the teacher:**
   - everything must fit in the viewport (no page scroll on desktop), using collapsible sections and a drawer;
   - every sheet text must be editable;
   - units are always "u";
   - two exports: with and without solution.
10. **Final revision:**
    - unknowns are named `a, b, c, …, m` (never `u`, which is the unit);
    - point letters are **off by default** ("noise"). When off, triangles and segments are **named by their lengths and unknown letters**, both in the written solution and in the teacher's screens. Hovering a table row highlights the element in the figure.

Pending (step 4 of the original plan): final polish, optional `.ggb` export, and a ZIP for the repo's `_upload` folder.

---

## 2. File structure (`index.html`)

```
<head>   meta (incl. <meta name="claude:search">), Google Font link, root tokens (light-dark()), reduced-motion rule
<body>
  <style> layout (100dvh app grid on ≥900px)                 </style>
  <header class="top">  title · tabs (#tabFig #tabDat #tabSh) · #stepBadge
  <main class="app">
    <section class="stage">  #figwrap > svg#fig + ul#msgs (overlay)
                             #drawer (tabs #dtabs, toggle #dtog, #dbody with panes [data-pane])
                             #iSh (sheet preview: #shWarn, #pages)
    <aside class="side">     #pFig (step 1 accordions) · #pDat (step 2) · #pSh (step 3)
  <script> { ...all code in one block scope... } </script>
```

The script sections appear in this order:

1. exact rationals;
2. vectors and the Gram metric;
3. `geom()`;
4. `legib()`;
5. deduction engine (`makeKnow`, `prep`, `items`, `closure`, `propose`);
6. state and constants;
7. move candidates (`rawCands`, `cands`);
8. letters;
9. naming (`namer`, `chain`);
10. drawing (`draw`, `figMarkup`);
11. panels;
12. move editor;
13. render;
14. step-2 view (`dataCtx`, `renderDat`, `stepTxt`);
15. step-3 sheet (`narrate`, `buildSheet`, `renderSh`, `docHtml`, `svgFile`, downloads);
16. tabs and drawer;
17. events;
18. random construction;
19. ResizeObserver;
20. default demo construction.

---

## 3. Exact arithmetic and the "no irrationals" invariant

### 3.1 Rationals
`Q(n,d)` holds a BigInt pair normalised by gcd. The helpers are:
- arithmetic: `qa qs qm qdv`;
- comparison: `qc` (sign of difference), `qz` (zero test);
- conversion and formatting: `qf` (to float), `qstr` (prints `3/2`), `qp` (parses `"3/2"`), `qk` (key);
- `qsqrt`, which returns an exact rational square root or `null` (it uses `isq` = BigInt isqrt on the numerator and the denominator).

### 3.2 Oblique basis with a rational Gram metric
Points are stored in a basis `(u, w)`:
- `u` is the base direction, `|u| = 1`;
- `w` is the second secant, `|w| = 1`;
- `G = cos(u,w)` is **rational**.

| Mode | Value of G | Point coordinates |
|---|---|---|
| right | `G = 0` (u, w orthonormal) | integer / rational lattice |
| sim, model triangle (a,b,c) | `G = (a²+c²−b²)/(2ac)` (law of cosines, rational) | start triangle O=(0,0), P=(a·s,0), R=(0,c·s); then OP=a·s, OR=c·s, PR=b·s exactly |

- Dot product: `dg(x,y) = x·y` computed with the Gram matrix. Squared length = `dg(v,v)`, which is always rational.
- **Measurability rule:** a piece is measurable iff `qsqrt(len²) !== null`. Irrational pieces are drawn but never labelled, given or asked. This covers 45° hypotenuses automatically.
- These operations all keep coordinates rational:
  - reflections across any line: `reflect()`, i.e. `2·proj − x` with the Gram dot;
  - homotheties with rational ratio;
  - point symmetry;
  - translations;
  - line intersections (affine cross products, `cr`).
- Rotations are rational only in right mode between directions of rational length. That is why **"Encadenar" is disabled in sim mode**.
- Float coordinates are used **only for drawing and legibility**: `E(p) = [x + y·cosθ, y·sinθ]`.

### 3.3 Allowed directions (right mode)
`ALLOWED` is the set of primitive directions `{(1,0), (0,1), (p,q), (q,p), (p,−q), (q,−p), (1,1), (1,−1)}` for the chosen triple (p,q,r), with the legs optionally swapped. A candidate triangle is rejected if one of its sides is not in `ALLOWED`. Sim mode has no direction filter.

Triples offered: 3-4-5, 5-12-13, 8-15-17, 7-24-25, 20-21-29.

---

## 4. Geometry pipeline — `geom(tris, full)`

Input: the construction triangles `st.cons[*].v`, each a list of three exact points.

1. **Lines.**
   - Each triangle side defines a line keyed by `dk(prim(direction)) + '@' + qk(cross(d, P))`.
   - `prim` gives the primitive integer direction with a normalised sign.
   - `tp(P, L)` is the affine parameter of P along the line.
2. **Maximal segments.** On each line, collinear intervals are merged when they overlap or touch, which gives `segs`.
3. **Nodes.**
   - Segment endpoints, plus every intersection between segments of different directions, endpoints included. This includes T-junctions such as D on line G–H.
   - Nodes are deduplicated by their exact key `pk`.
4. **Incidence.** `seg.on` = the nodes lying on each segment, sorted by parameter.
5. **Pieces.**
   - A piece runs between consecutive nodes of a segment: `{a, b, si, l2, len, ta, tb}`.
   - `len` is `null` if the piece is not measurable.
6. Only when `full` is set:
   - `sh[i][j]` = the segment shared by nodes i and j.
   - **Triangles** = node triples, pairwise linked, not collinear. Per triangle:
     - `sides[k] = {a, b, si, l2, len, dkey, form}`, where `form` = the list of piece indices covering that side (used by the linear engine);
     - `right` = the node of the right angle (Gram dot = 0), or −1;
     - `dirs` = the sorted triple of direction keys (the **parallel-similarity key**);
     - `shape` = the ratios l2₂/l2₁ and l2₃/l2₁ of the sorted squared sides (the **shape key**: same key ⇔ similar).
   - `groups` = shape classes with at least two triangles.

**Similar pairs.** Same `shape`.
- If `dirs` is also equal, the pair is "par" (justified by parallel sides) and corresponding sides are matched **by direction**.
- Otherwise the pair is "ang" (crossed similarity, justified by equal angles). Sides are matched by sorted length. These pairs are used only when `st.cross` is on.

**Legibility.** `legib(g)` = min(node–node distance, node–non-incident-segment distance) / figure diameter, computed in floats. Thresholds:
- `LEG = 0.03` for manual moves (a warning only);
- `0.05` for random construction (a hard filter).

---

## 5. Moves (step 1)

The construction is held in `st.cons = [{v:[P0,P1,P2], kind, m}]`, at most `MAXT = 6` triangles. Vertex order for model-based triangles is `[O, P, R]`; in right mode, P is the right-angle vertex.

**Start triangle:**

| Mode | Vertices |
|---|---|
| right | `(0,0), (p·s,0), (p·s,q·s)` |
| sim | `(0,0), (a·s,0), (0,c·s)` |

`s` is the initial scale, 1 to 3. Changing the model resets the construction.

**Candidate generators** (`rawCands(type, k)`):

| Move | Candidates | Ratio list (`KL`) |
|---|---|---|
| `tales` | every construction triangle × every vertex V: homothety (V, +k), k≠1 | 1/2, 2/3, 3/2, 2, 5/2, 3 |
| `pap` (butterfly) | homothety (V, −k) | 1/2, 2/3, 1, 3/2, 2, 5/2, 3 |
| `mir` | reflect the third vertex across a side. Right mode: **legs only** (sides through the right vertex); sim mode: any side | — |
| `enc` (chain, right mode only) | for every segment endpoint N and its outward ray r, and for every model vertex m, adjacent model side, and flip: rational rotation of the model taking the model side onto r, scaled by k, translated to N. The UI first selects the vertex N (`#encSel`); options are sorted legible first, then fewest nodes | 1/2, 1, 3/2, 2, 5/2, 3 |
| `lli` (free parallel) | source = a construction triangle (scaled by k about its centroid, optionally rotated 180°) **or** a new isosceles right triangle with legs k·p (right mode, 4 orientations). Placed right / left / above / below the bounding box with a gap; the gap grows until the exact geometry shows no contact (node count = old + 3) | 1/2, 2/3, 1, 3/2, 2, 3 |

**Filters in `cands()`:**
- not degenerate;
- not a duplicate of an existing triangle;
- directions within `ALLOWED`;
- if `!st.fracs`, every measurable piece must be an integer (rejected candidates are counted in `res.hidden`);
- node count ≤ 24 (letter pool).

Each candidate is tagged with `int`, `leg` (legible) and `lv` (the legibility value).

**UI.** A dashed blue preview is drawn, and ‹ › cycles through the options. «Afegeix» pushes the candidate; «Desfés l'últim» pops it.

**Random construction.** Each attempt:
1. picks a triple (mostly one of the first three) and the leg swap at random;
2. in sim mode, picks a random integer triangle with sides 3–9, no two sides equal, every angle ≥ 30° and none within 12° of 90°;
3. sets scale 1–2;
4. makes N moves using weighted types, random k and random sources. Each move must have `lv ≥ 0.05` and nodes ≤ 16. A free parallel triangle is never the first move.

Up to 25 attempts are made. The orientation flags are then randomised.

The **default demo** is the 3-4-5 triangle with Tales ×2 at O, butterfly ×2 at O and the mirror of the butterfly triangle over its vertical leg. It mirrors the teacher's GeoGebra example.

---

## 6. Deduction engine (step 2)

### 6.1 Variables and knowledge
- There is one variable per piece. `makeKnow(n)` is an incremental **RREF over rationals**.
- `add(form, value)` reduces the equation, returns `false` if it is redundant, and otherwise eliminates the new pivot from every other row.
- `val(form)` returns the value if the linear form is determined, else `null`.
- A side is the form Σ(its pieces), so whole-side data and additivity come for free.

### 6.2 Candidate data — `items(g)`
- every measurable piece;
- every measurable **triangle side** spanning several pieces ("costat sencer").

Each item is keyed by its sorted endpoint node keys, which makes keys stable across rebuilds.

### 6.3 Rules — `closure(g, P, given, rec)`
1. **Pythagoras.** On a right triangle whose three sides are measurable: if exactly one side is undetermined, add `side = true length`. The rule only fires when its premises are determined, so the derivation is valid.
2. **Similarity.** For each pair (par, and ang only if `st.cross`): if some pair of corresponding sides is determined, the ratio is known. Then every correspondence with exactly one determined side yields the other. Ratio 1 (congruent triangles) is allowed.
3. **Additivity.** Automatic, through the RREF.

Two modes:
- **Record mode** applies one rule at a time, so the order reads naturally. After each rule it records the pieces that became determined *only* through linearity as a `lin` step. An initial `lin` step with `start: true` covers pieces implied by given whole sides. `stepOf[piece]` is the index of the step that determined each piece.
- **Fast mode** applies sweeps to a fixpoint and is used for search.

### 6.4 Proposal — `propose(g, P, its, keep)`
- Up to 12 randomised greedy restarts, capped at about 1.5 s.
- Each restart starts from the whole pool and removes items in random order while the system stays solvable. The result is inclusion-minimal.
- Score = −10·|data| + 3·[uses Pythagoras] + 3·[uses similarity] + min(steps, 8) + noise. The best restart wins.
- `keep` = items that are forced to stay.

**Data retention when the figure changes.** `consSig()` = mode + the keys of the construction triangles.
- If the new signature extends the old one, or the old one extends the new (move added or undone), the existing data are kept. If they are no longer sufficient, `propose` adds data while **keeping** them.
- An unrelated figure triggers a fresh proposal.

**Redundant data** (shown as "sobreres") = given items whose removal keeps the system solvable.

---

## 7. Naming (`namer(g, D)`) — letters off by default

- `st.ptLet = false` by default. Letters are still assigned internally (`st.L`: node key → letter from `ABCDEFGHJKLMNPQRSTUVWXYZ`, stable across moves). They are drawn and used in text only when `ptLet` is on.
- **Unknowns:** `U(n)` returns `a … m`, then `n o p q r s t v w x y z` (never `u`, the unit). Unknowns are numbered in piece order and drawn italic orange.
- With letters **off**:
  - piece label = its value (given), its unknown letter (unknown) or `—` (not measurable);
  - multi-piece side = the given whole-side value, or else the sum of its piece labels (`b + 3`). In tab 1, where there is no data context, sides show their numeric value;
  - triangle (short form) = `(8, b, 10)`; in prose: «de catets 8 i 6 i hipotenusa h» or «de costats x, y i z»;
  - the move list and candidate texts avoid letters. For «Encadenar», the chosen vertex is marked with a blue ring.
- `chain(parts)` joins the steps of a computation with « = » and **drops consecutive duplicates** (compared on plain text). So «6² = 6²» never appears when a name is already a number.
- `NM.fac()` wraps sums in parentheses for factors and squares: `(b + 3)²`, `r · (f + g)`.
- In the written solution, a multi-piece side that has already been computed is referred to **by its value** (`SV`, `FV`), which avoids «g = f + g − f».

---

## 8. Rendering — `figMarkup(g, cand, dat, cw, ch)`

- **Pixel-exact viewBox.** The drawing area is `AW = max(340, container width)` by `AH = max(260, container height)`, so 1 viewBox unit = 1 CSS px and text sizes stay constant. A `ResizeObserver` on `#figwrap` redraws the last arguments (`LAST`) on the next animation frame.
- Margin: 44 px (36 px when narrow). The view transform is rotation θ (free, or 0°/90°) followed by optional mirrors.
- **Layers, in order:**
  1. step highlight polygons;
  2. segments;
  3. right-angle marks: a 10 px square at the right vertex of every detected right triangle, deduplicated by vertex + ray angles;
  4. parallel chevrons, if `st.parMk` (1, 2 or 3 chevrons per direction class that has ≥ 2 lines);
  5. candidate preview (dashed);
  6. hover overlays (`HOVER.tris` polygons, `HOVER.forms` thick lines) and the chain-vertex ring;
  7. node dots;
  8. dimension lines for given whole sides;
  9. point letters (if `ptLet`);
  10. piece labels;
  11. invisible hit lines for clicking (step 2).
- **Label placement** is greedy:
  - point letters: 16 directions at 16 px;
  - piece labels: midpoint ± normal at 13, 17 or 23 px, with ±18 % slide along the piece;
  - score = clearance from segments (capped) − crowding penalties (already placed labels, marks, dots).
  - Dimension lines are placed **before** the labels, on the side and offset with the most clearance (offset 22, 36 or 50 px), and they become obstacles.
- **Label classes:** `lt` letter, `lv` length (tab 1), `gv` given (bold), `un` unknown (italic orange), `bad` "?" (not deducible), `sol` value shown in green.

---

## 9. UI layout and state

- **Desktop (≥ 900 px).**
  - `body { height: 100dvh; overflow: hidden }`; the app grid is `minmax(0,1fr) 370px`.
  - The figure fills the stage. The side panel scrolls internally and uses `<details class="acc">` accordions.
  - Tables live in a bottom **drawer** with sub-tabs: Triangles / Semblances / Trams in tab 1, and Cadena de deducció / Segments in tab 2. The drawer is closed by default in tab 1 and open in tab 2.
- **Mobile.** Normal page scroll; the figure is 62vh tall.
- **Main state (`st`):**

| Group | Fields |
|---|---|
| Tabs and drawer | `tab`, `drw`, `dlab` |
| Model | `mode`, `triple`, `swap`, `a`, `b`, `c`, `scale` |
| Construction | `cons`, `L` (letters) |
| Move editor | `mv`, `k`, `src`, `cands`, `ci`, `encN`, `encNodes` |
| Options | `fracs`, `cross`, `parMk`, `showLen`, `rotFree`, `base`, `mx`, `my`, `theta`, `ptLet` |
| Data (tab 2) | `data` (a Set of item keys), `dataFor` (signature), `sideData`, `showSol`, `hl` |
| Sheet (tab 3) | `sh` (`head`, `qJust`, `qTot`, `qSim`, `solFig`), `ov` (text overrides) |

- No persistence (no localStorage), by design.

---

## 10. Worksheet (step 3)

### 10.1 Structure
- **`buildSheet(D)`** returns `{p1, p2, text, svg, title}`.
  - `p1` (statement): title, optional name/course/date line, the student figure (`sheetFig(D, false)`: givens bold, unknown letters), the intro paragraph and the questions.
  - `p2` (solution): heading, numbered steps from `narrate(D)` with tags (Pitàgores / Semblança / Sumes i restes / De les dades), the results table (`6 u`) and, optionally, the solved figure beside the table. The optional "total length" and "similar groups" sections come last.
- **Default intro text:** straight segments; square-marked angles are right angles; segments that look parallel are parallel (or "marked with the same arrows" if `parMk`); lengths are in units (u); dimension lines mean whole sides.
- **Questions:**
  - find a, b, …;
  - optional: justify each step (right mode mentions Pythagoras or similarity; sim mode asks for the pair and the ratio);
  - optional: total length (only if every piece is measurable);
  - optional challenge: all similar pairs.

### 10.2 Written solution templates (`narrate`)
- **Pythagoras:** distinguishes the hypotenuse case from the leg case, e.g. `h² = 8² + 6² = 64 + 36 = 100. Per tant, h = 10.`
- **Similarity:**
  1. a reason sentence (parallel sides, or same angles / both right);
  2. the corresponding sides `8 ↔ c, …`;
  3. the ratio `r = c / 6 = 3 / 6 = 1/2`;
  4. each derived side as `r · side` (in the second triangle) or `side / r` (in the first).

  When the ratio is 1, the text says the two triangles are equal.
- **Additivity:** each piece is explained as `piece = known side − other pieces`, or `known side − known sub-side − pieces`. If no explanation is found, the fallback is «sumant i restant trams de la mateixa recta».

### 10.3 Editable texts
- Every text block carries `data-ed="key"`: `title`, `intro`, `q0…`, `solh`, `s0…`, `resh`, `toth`, `totp`, `simh`, `simp`. It is `contenteditable` in the preview only (the `{{CE}}` placeholder is stripped in exports).
- `TX(key, auto)` returns the override `st.ov[key].html` **only if** `st.ov[key].auto === auto`. If the automatic text changed (the figure or data changed), the override is discarded and counted in `STALE`, and the user is told.
- Edited blocks get the class `ed` (an orange bar in the preview only). «Restaura els textos automàtics» clears `st.ov`.

### 10.4 Export
- `docHtml(withSol)` returns a standalone A4 HTML file: `@page { size: A4; margin: 14mm }`, a page break before the solution, a print button, and the same `SHEET_CSS` as the preview.
- `svgFile()` returns a standalone SVG of the student figure with inline styles and a white background.
- **Inside claude.ai,** `window.print()` and `<a download>` are blocked. Files are saved with the artifact **`downloads` capability**:
  - `window.claude.use('downloads')` returns a namespace (or `null`);
  - `save({filename, data})` asks the viewer to confirm;
  - error codes handled: `declined`, `rate_limited`, `host_unavailable`, and a generic fallback.

  If the capability is unavailable, the buttons are hidden and «Copia l'HTML sense/amb solució» (clipboard) is shown instead.
- Checked: `full.pdf` rendered from the exported HTML gives exactly **2 A4 pages**.

---

## 11. Platform rules followed (claude.ai artifacts)

- Never use `claude` as a variable or function name; `window.claude` belongs to the viewer. The code only reads `window.claude.use` defensively.
- Before each publish, the page was tested in headless Chrome (Playwright, `/usr/bin/google-chrome --no-sandbox`) with `add_init_script("window.claude = {};")`. The tests drove every button, the move types, random builds in both modes, the tabs, the edits and the clipboard export, and checked that `console.error` and `pageerror` were empty.
- Publishing used `publish_files` (patch mode, `as: index.html`). The `downloads` capability was declared with `declare_capabilities` before the code that uses it was published.

---

## 12. Known limitations / ideas

- **Crossed similarity.** Correspondences are matched by sorted side length (ties are possible in isosceles triangles). The justification text is generic («mateixos angles»).
- **Sim mode.** «Encadenar» is disabled because a rational rotation does not exist in general. Mirrors in sim mode may create unmeasurable pieces (flagged automatically).
- **Label placement** is greedy. Very dense figures (5 moves) can still have touching labels; random builds already filter at legibility 0.05.
- **Unlettered prose.** Two congruent triangles can receive the same length-based name. Hover highlighting solves this on screen but not on paper.
- **Minimal data set.** `propose` is inclusion-minimal and randomised, not of minimum cardinality. There is no difficulty selector yet.
- **Not done (step 4 of the plan):** `.ggb` export (a ZIP containing `geogebra.xml`; the points and segments are already exact) and a repo ZIP.

---

## 13. Deploying as a standalone page (vanilla HTML project, e.g. GitHub + Cloudflare Pages)

### 13.1 What changes outside claude.ai
| Feature | Inside claude.ai | Standalone site |
|---|---|---|
| `window.claude.use('downloads')` | available (declared capability) | **absent**, so the download buttons hide and the clipboard fallback shows |
| `window.print()` | blocked | works |
| `<a download>` / Blob URLs | blocked | work |
| Google Font | allowed by the CSP | works (or self-host) |
| `<meta name="claude:search">` | used by the artifact index | harmless; can be kept or replaced by `<meta name="description">` |

The file works unchanged as a static page. Only the export block should get a **native fallback**, so that the download buttons also work on the site.

### 13.2 Patch: native downloads plus a direct print button (keeps the artifact behaviour)
In the step-3 script block, replace `dlUI`, the `try{…api.use('downloads')…}` line and `saveFile` with:

```js
let DLS=null;
const NATIVE={save:async({filename,data})=>{               // standalone site: Blob + <a download>
  const type=filename.endsWith('.svg')?'image/svg+xml':'text/html';
  const url=URL.createObjectURL(new Blob([data],{type:type+';charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),4000);return{status:'saved'}}};
const inArtifact=!!(window.claude&&typeof window.claude.use==='function');
function dlUI(){['#dlNo','#dlSol','#dlSvg'].forEach(s=>$(s).hidden=!DLS);$('#cpRow').hidden=!!DLS;
  $('#dlMsg').textContent=DLS?'Obre el fitxer descarregat al navegador i prem «Imprimeix o desa com a PDF» (o Ctrl+P).':'Aquesta vista no permet descarregar fitxers: copia l\'HTML.'}
if(inArtifact){try{Promise.resolve(window.claude.use('downloads')).then(d=>{DLS=d||null;dlUI()}).catch(()=>{})}catch(e){}}
else DLS=NATIVE;
async function saveFile(name,data){if(!DLS)return;try{await DLS.save({filename:name,data});shMsg('Fitxer desat: '+name)}catch(e){const c=e&&e.code;
  shMsg(c==='declined'?'Descàrrega cancel·lada.':c==='rate_limited'?'Espera un moment i torna-ho a provar.':'No s\'ha pogut desar el fitxer.')}}
```

Optional: a direct «Imprimeix» button on the site (print only the sheet). Add `<button id="prNo">Imprimeix sense solució</button><button id="prSol">Imprimeix amb solució</button>` in `#pSh` and:

```js
function printSheet(withSol){const w=window.open('','_blank');if(!w)return shMsg('El navegador ha bloquejat la finestra.');
  w.document.write(docHtml(withSol).html);w.document.close();w.onload=()=>w.print()}
if(!inArtifact){$('#prNo').addEventListener('click',()=>printSheet(false));$('#prSol').addEventListener('click',()=>printSheet(true))}
else{$('#prNo').hidden=$('#prSol').hidden=true}
```

`docHtml` must be called after `dlUI()` is defined; both live in the same block, so the order above is fine. Keep the rule: no identifier named `claude`.

### 13.3 Suggested repository layout
```
<repo root>/
  index.html                 ← site home (optional link to the tool)
  tales/
    index.html               ← this tool (renamed from the artifact's index.html)
  docs/
    TECHNICAL_NOTES_tales_pitagores_generator.md
```
The tool is a single self-contained file. No other assets are needed, and no build step either.

### 13.4 Upload and publish (teacher's workflow)
1. Put the files in a ZIP whose **root is the repository root** (`tales/index.html`, `docs/…`), and upload it to the repo's `_upload/` folder. Alternatively, add the files directly.
2. If editing locally or in Codespaces:
   ```bash
   git pull
   mkdir -p tales docs
   cp /path/to/index.html tales/index.html
   cp /path/to/TECHNICAL_NOTES_tales_pitagores_generator.md docs/
   git add tales/index.html docs/TECHNICAL_NOTES_tales_pitagores_generator.md
   git commit -m "Add Tales i Pitàgores exercise generator"
   git push
   ```
   Never put `[skip ci]`, `[ci skip]` or `[cf-pages-skip]` in commit messages, because Cloudflare Pages would not deploy.
3. **Cloudflare Pages** (first time only): Workers & Pages → Create → Pages → Connect to Git → choose the repo.
   - Framework preset **None**.
   - Build command **empty**.
   - Build output directory **`/`** (or the folder that holds the site).
   - Save and deploy.

   Every later push to the production branch redeploys automatically. The tool will be served at `https://<project>.pages.dev/tales/`.
4. **Verify** on the published URL:
   - the three tabs work;
   - the figure fills the screen without page scroll on desktop;
   - «Descarrega amb solució» saves an `.html` file that prints as 2 A4 pages;
   - the console shows no errors.

### 13.5 Keeping the artifact and the site in sync
The artifact remains the place to iterate with Claude. The §13.2 patch is **dual-mode**: inside claude.ai it still uses the `downloads` capability, and on a plain site it falls back to native Blob downloads and printing. Applying it once to the artifact source therefore makes the same `index.html` valid in both places. After that, updating the site means copying the artifact's current `index.html` to `tales/index.html` and committing it.
