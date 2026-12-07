# CLAUDE.md — tales (index.html)

Audience: cold-start Claude. Read this file, then `HANDOFF.md` (code map + invariants) before touching `index.html`.
**The HTML is the source of truth; code wins over documents.** History: `CHANGELOG.md` (r101+), `archive/`.

## Owner and communication
- Owner: secondary maths teacher (Catalonia), programs in C, tech level 6/10. Talk to him in **Catalan**.
- All page text is Catalan (decimal comma via `fmtNum()`, typographic `’`, never `'`). All `.md` files: English, highly technical.
- Never change the owner's sentences without approval. Questions → multiple-choice dialog, recommended option first.
  5+ decisions → a review artifact with decision buttons and auto-saved answers (read them back with `db_list`, collection `answers`).
- Git/ZIP steps: explain in detail, copy-paste blocks. ZIPs go to `_upload`; ZIP root = repo root.
- Commit messages NEVER contain `[skip ci]`, `[ci skip]`, `[cf-pages-skip]` (Cloudflare Pages would not publish the commit).

## Deployment
Canonical `https://tales.step-quiz.net/` (Cloudflare Pages, built from this repo); mirror `https://step-quiz.github.io/tales/`.
Both serve `index.html`. The cloud sandbox cannot reach either host (egress proxy).

## Non-negotiable page rules (details: `HANDOFF.md` §2, §4)
- Pupils draw the 2D scheme: no plan/top view, flat elevation, drawn triangles, ground lines, right-angle marks, rays, solutions, hints or measures in the 3D canvas. Only drawn line: the red dashed sight line (river, chimney 2nd observation); the pink target mark (`pink()`) is the only other exception.
- No browser storage, no alert/confirm/prompt, no `window.claude` / `api.anthropic.com`; **never an identifier named `claude`**. Scripts only from cdnjs (three r128 + SRI), fonts from Google Fonts.
- No always-on motion (battery): every motion lives in a walker timeline or an idle burst and ends on the rest pose; `prefers-reduced-motion` = final poses.
- Shadows are always computed (`cast`/`shadow`), never hand-drawn. Seeded layouts: never add `rnd()` calls inside existing seeded blocks.
- Declined (do not re-propose): see `HANDOFF.md` §2 list.
- Bump `<meta name="build">` every round; add a `CHANGELOG.md` entry; keep `HANDOFF.md` current (rewrite sections, no round diaries).

## Verification before every delivery
```
node tools/check.mjs                           # static: parse, 15 answers, rules (Node only; CI runs this too)
cd tools && npm i                              # once: three 0.128.0, playwright-core, pngjs (package.json lives in tools/ ON PURPOSE:
                                               # a root package.json could change how Cloudflare Pages builds the site)
CHROME_PATH=/path/to/chrome node shots.mjs --out shots/new    # 15 variants x (home + Tour), page errors
node shots.mjs --cmp shots/base shots/new      # refactors: 0 differ
```
Look at the pictures (home + every Tour stop) before delivering; never deliver unviewed visual changes.

## Branches
Develop on the branch the session names; do not open pull requests unless asked.
