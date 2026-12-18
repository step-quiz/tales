# tales
Mesurar indirectament: situacions de Tales a partir d’escenes realistes.

Static site, no build step (Cloudflare Pages must not see a root `package.json`). Two sub-projects behind `index.html` (site name «Mesurar indirectament»):
- **«Triangles semblants. Esquema i resolució»** = `escenes.html` + `style.css` + 24 classic scripts in `js/*.js` (one shared global scope, tag order = dependency order; Three.js r128 from cdnjs with SRI): six indirect-measurement problems for 2n–4t ESO (similarity / Thales) plus a worked example (tab 0). The pupil explores a 3D scene and solves **on paper**; the page never shows the 2D scheme.
- **«Tales i Pitàgores»** = `triangles.html` (one self-contained file): generator of similar-triangle / Pythagoras worksheets (figure → data → A4 sheet with solution). Notes: `docs/TECHNICAL_NOTES_triangles.md`.

- Canonical deployment: https://tales.step-quiz.net/ (Cloudflare Pages). Mirror: https://step-quiz.github.io/tales/ (GitHub Pages, same files).
- `index.html` (teacher page) builds the pupils’ link: switches + dataset «A·B·C», remembered under localStorage `tales-flags` (the project’s only storage).
- Scene hash on `escenes.html`: `#arbre|riu|mirall|fanal|xemeneia|pati|semafor` + `-a|b|c` (dataset); a bare `#a|#b|#c` sets the dataset only.
- Query flags on `escenes.html`: `tour=1` (Tour button), `mides=1` (Mides button), `distractors=1` (surplus data), `index=1` (link back to the index), `initial_example=1` (tab «0 · El semàfor», opened first). `#…-vista` / key I on the canvas: camera read-out.
- Licences: code MIT (`LICENSE`); texts, scenes and worksheets CC BY-NC-SA 4.0 (`LICENSE-content`).
- Rules and working agreements for a Claude session: `CLAUDE.md`. Technical reference (code map, invariants): `HANDOFF.md`. History: `CHANGELOG.md` (r101+), `archive/` (r1–r100, removed code).
- Checks: `node tools/check.mjs` (static, Node only; also run by GitHub Actions on every push; it also verifies that this README names every slug and flag). Renders: `cd tools && npm i`, then `CHROME_PATH=/path/to/chrome node shots.mjs --out shots/new` (see `HANDOFF.md` §6).
