# tales
Situacions de Tales a partir d'escenes realistes

Static page (`escenes.html` + `style.css` + `js/*.js`; `index.html` = teacher flags page, classic scripts in one global scope, no build step; Three.js r128 from cdnjs with SRI): five indirect-measurement problems for 3r/4t ESO
(similarity / Thales). The pupil explores a 3D scene and solves **on paper**; the page never shows the 2D scheme.

- Canonical deployment: https://tales.step-quiz.net/ (Cloudflare Pages). Mirror: https://step-quiz.github.io/tales/ (GitHub Pages, same files).
- URL features: `#arbre|riu|mirall|fanal|xemeneia` (+ `-a|b|c` variant) selects the scene; `?distractors=1` shows the surplus data; `?vista` (key I on the canvas) shows the camera read-out.
- Rules and working agreements for a Claude session: `CLAUDE.md`. Technical reference (code map, invariants): `HANDOFF.md`. History: `CHANGELOG.md` (r101+), `archive/` (r1–r100, removed code).
- Checks: `node tools/check.mjs` (static, Node only; also run by GitHub Actions on every push). Renders: `cd tools && npm i`, then `CHROME_PATH=/path/to/chrome node shots.mjs --out shots/new` (see `HANDOFF.md` §6). `package.json` is in `tools/` on purpose: the repo root must stay free of one (Cloudflare Pages).
