# CLAUDE.md — tales (escenes.html + index.html + exemple0.html + style.css + js/*.js)

Audience: cold-start Claude. Read this file, then `HANDOFF.md` (code map + invariants) before touching the page.
**The code (`escenes.html`, `index.html`, `exemple0.html`, `style.css`, `js/*.js`) is the source of truth; code wins over documents.** History: `CHANGELOG.md` (r101+), `archive/`.

## Owner and communication
- Owner: secondary maths teacher (Catalonia), programs in C, tech level 6/10. Talk to him in **Catalan**.
- All page text is Catalan (decimal comma via `fmtNum()`, typographic `’`, never `'`). All `.md` files: English, highly technical.
- Never change the owner's sentences without approval. Questions → multiple-choice dialog, recommended option first.
  5+ decisions → a review artifact with decision buttons and auto-saved answers (read them back with `db_list`, collection `answers`).
- Git/ZIP steps: explain in detail, copy-paste blocks. ZIPs go to `_upload`; ZIP root = repo root.
- Commit messages NEVER contain `[skip ci]`, `[ci skip]`, `[cf-pages-skip]` (Cloudflare Pages would not publish the commit).

## File layout (r112; r120 rename)
`index.html` (r121) = start page in the style of the step-quiz/operacions index (title, one panel, floating author footer pill): three
Apple-style switches (Tour, Mides, Dades sobrants; all OFF by default, remembered in localStorage key `tales-flags`) + "Començar" + a folded "Més informació" (`<details>`, r122) ->
`escenes.html?tour=1&mides=1&distractors=1`. **r146:** 5th switch "Exemple inicial resolt" = `initial_example=1`, **ON by default** (the only one);
when on, "Començar" opens `exemple0.html?…` (worked example "0 · El semàfor", 8 steps: 3D steps 1–3, SVG scheme 4–8; its "Escenes →"
link and last-step button go to `escenes.html` + the same query) and escenes.html shows a link tab «0 · El semàfor» (`#tab-ex0`, an `<a>`, not a
`role=tab`; tab code selects `#tabs button.btn`). `exemple0.html` = own inline UI script + CSS, loads three + the 12 engine files core…motion + `js/ex0.js`
(`window.ex0Build`), same `?r=N`; check.mjs validates it. `?vista` and `#<scene>-<variant>` still work by hand on escenes.html. `escenes.html` (was index.html until r119) = markup + `<meta name="build">` + `<link rel="stylesheet" href="style.css?r=N">` + 22 classic `<script src="js/X.js?r=N">`
(three.js from cdnjs first). **No ES modules, no bundler**: the js files share ONE global scope and run in tag order, so the order IS the
dependency contract (same order as the old single inline script). A file may only call, at its top level, names defined in the same or an
earlier file (function declarations are hoisted per file, not across files); function bodies may use later names. Each file must parse on its
own (whole top-level statements only). `N` = build number: bump `meta build`, `?r=` on style.css and on every script together (check.mjs enforces it;
it avoids a stale cached js file mixed with a new escenes.html; index.html carries the same build). New file → add its tag in order; HANDOFF §3 has the file map.

## Deployment
Canonical `https://tales.step-quiz.net/` (Cloudflare Pages, built from this repo; `/` = flags page, scenes at `/escenes.html`); mirror `https://step-quiz.github.io/tales/`.
Both serve the same files. The cloud sandbox cannot reach either host (egress proxy).

## Non-negotiable page rules (details: `HANDOFF.md` §2, §4)
- Pupils draw the 2D scheme: no plan/top view, flat elevation, drawn triangles, ground lines, right-angle marks, rays, solutions, hints or measures in the 3D canvas. Only drawn line: the red dashed sight line (river, chimney 2nd observation); the pink target mark (`pink()`) is the other exception. **r120 exception (owner):** the yellow cotes of the card data (`cota()`), only while the Mides button is on (button shown only with `?mides=1`; off at every scene change); never the unknown's value nor a solving step. **r127 exception (owner):** very subtle painted court markings in scene 6 (playground), not scheme lines. **r146 exception (owner):** `exemple0.html` is a solved example: its 3D canvas draws cotes, the unknown h, sun rays and the triangles, and steps 4–8 show the 2D scheme and the solution (escenes.html rules unchanged).
- No browser storage (only exception, owner r121: index.html remembers its switches under `tales-flags`), no alert/confirm/prompt, no `window.claude` / `api.anthropic.com`; **never an identifier named `claude`**. Scripts only from cdnjs (three r128 + SRI), fonts from Google Fonts.
- No always-on motion (battery): every motion lives in a walker timeline or an idle burst and ends on the rest pose; `prefers-reduced-motion` = final poses.
- Shadows are always computed (`cast`/`shadow`), never hand-drawn. Seeded layouts: never add `rnd()` calls inside existing seeded blocks.
- Declined (do not re-propose): see `HANDOFF.md` §2 list.
- Bump `<meta name="build">` every round (escenes.html, index.html, exemple0.html); add a `CHANGELOG.md` entry; keep `HANDOFF.md` current (rewrite sections, no round diaries).

## Verification before every delivery
```
node tools/check.mjs                           # static: parse each file + concatenation, 18 answers, rules, ?r= (Node only; CI runs this too)
cd tools && npm i                              # once: three 0.128.0, playwright-core, pngjs (package.json lives in tools/ ON PURPOSE:
                                               # a root package.json could change how Cloudflare Pages builds the site)
CHROME_PATH=/path/to/chrome node shots.mjs --out shots/new    # 18 variants x (home + Tour), page errors
node shots.mjs --cmp shots/base shots/new      # refactors: 0 differ
```
Look at the pictures (home + every Tour stop) before delivering; never deliver unviewed visual changes.

## Branches
Develop on the branch the session names; do not open pull requests unless asked.
