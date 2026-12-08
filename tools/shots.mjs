// Visual check of escenes.html in headless Chrome (SwiftShader).
//
//   cd tools && npm i            (three 0.128.0, playwright-core, pngjs)
//   CHROME_PATH=/path/to/chrome node tools/shots.mjs --out tools/shots/new [--scenes arbre,riu] [--variants abc]
//   node tools/shots.mjs --cmp tools/shots/base tools/shots/new
//
// Capture: for every scene x variant it opens the page with reduced motion (final poses, no animation), waits
// 16 s, then screenshots the canvas at the home view and at every Tour stop (960x600 viewport), saves the text
// of the caption + statement card, and reports page errors. three.js is served from node_modules instead of
// cdnjs, and the clock-based seeds of the page are replaced by a constant, so two runs of the same page give
// identical pictures. Use it before every delivery; to prove a pure refactor, capture before and after and
// compare (0 images must differ).
// Compare: per image, the share of pixels whose channels differ by more than 24 (out of 255); above --tol % (default
// 0.3) it differs. SwiftShader is not bit-exact on a few foam/glint pixels of the river next to rock silhouettes
// (~0.1 %), hence the tolerance; a real change is far above it.
import fs from 'fs';
import path from 'path';

const args = process.argv.slice(2);
const opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const root = path.dirname(new URL(import.meta.url).pathname);

if (args[0] === '--cmp') {
  const { PNG } = await import('pngjs');
  const [A, B] = [args[1], args[2]], tol = +(opt('--tol') || 0.3);
  let n = 0, bad = 0;
  for (const f of fs.readdirSync(A).filter(f => f.endsWith('.png')).sort()) {
    const g = path.join(B, f);
    if (!fs.existsSync(g)) continue;
    n++;
    const x = PNG.sync.read(fs.readFileSync(path.join(A, f))), y = PNG.sync.read(fs.readFileSync(g));
    if (x.width !== y.width || x.height !== y.height) { console.log(f, 'size differs'); bad++; continue; }
    let d = 0;
    for (let i = 0; i < x.data.length; i += 4)
      if (Math.max(Math.abs(x.data[i] - y.data[i]), Math.abs(x.data[i + 1] - y.data[i + 1]), Math.abs(x.data[i + 2] - y.data[i + 2])) > 24) d++;
    const p = (100 * d) / (x.width * x.height);
    if (p > tol) { console.log(`${f}: ${p.toFixed(2)} % of pixels differ`); bad++; }
  }
  for (const f of fs.readdirSync(A).filter(f => f.endsWith('.txt'))) {
    const g = path.join(B, f);
    if (fs.existsSync(g) && fs.readFileSync(path.join(A, f), 'utf8') !== fs.readFileSync(g, 'utf8')) console.log('text differs:', f);
  }
  console.log(`${n} images compared, ${bad} differ`);
  process.exit(bad ? 1 : 0);
}

const { chromium } = await import('playwright-core');
const out = opt('--out') || path.join(root, 'shots', 'new');
const page = opt('--page') || path.join(root, '..', 'escenes.html');
const scenes = (opt('--scenes') || 'arbre,riu,mirall,fanal,xemeneia,pati').split(',');
const variants = (opt('--variants') || 'abc').split('');
fs.mkdirSync(out, { recursive: true });
const seedFix = t => t
  .replace(/\(performance\.now\(\)\s*\*\s*1000\)\s*\|\s*0/g, '123456789')
  .replace(/Math\.floor\(performance\.now\(\)\s*\*\s*1000\)/g, '123456789');
const pageDir = path.dirname(page);
const html = seedFix(fs.readFileSync(page, 'utf8'));
const three = fs.readFileSync(path.join(root, 'node_modules/three/build/three.min.js')); // npm i inside tools/
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox']
});
let errors = 0;
async function one(job) {
  const ctx = await browser.newContext({ viewport: (v => ({ width: +v[0], height: +v[1] }))((opt('--vp') || '960x600').split('x')), reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  p.on('console', m => { if (m.type() === 'error' && !m.text().includes('ERR_FAILED')) errs.push(m.text()); });
  await p.route('**/*', r => {
    const u = r.request().url();
    if (u.startsWith('http://page.local/')) {
      const rel = decodeURIComponent(new URL(u).pathname.slice(1));
      if (!rel) return r.fulfill({ body: html, contentType: 'text/html; charset=utf-8' });
      const f = path.join(pageDir, rel); // r112: style.css and js/*.js live next to the page
      if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
      const t = fs.readFileSync(f, 'utf8');
      return r.fulfill(rel.endsWith('.js') ? { body: seedFix(t), contentType: 'application/javascript; charset=utf-8' } : { body: t, contentType: 'text/css; charset=utf-8' });
    }
    if (u.includes('three.min.js')) return r.fulfill({ body: three, contentType: 'application/javascript', headers: { 'access-control-allow-origin': '*' } });
    return r.abort(); // fonts etc.: not needed for the check
  });
  await p.goto('http://page.local/#' + job);
  await p.waitForTimeout(16000);
  const n = await p.evaluate(() => tourStops.length);
  for (let i = -1; i < n; i++) {
    await p.evaluate(i => {
      const k = i < 0 ? home : tourStops[i];
      Object.assign(goal, k);
      goal.lk = i < 0 ? home.lk || 0 : 0;
      Object.assign(cur, goal);
      redraw = 3;
    }, i);
    await p.waitForTimeout(700);
    await p.locator('#c').screenshot({ path: path.join(out, `${job}_${i < 0 ? 'home' : 't' + i}.png`) });
  }
  const txt = await p.evaluate(() => document.getElementById('cap').textContent + '\n' + document.getElementById('mission').textContent);
  fs.writeFileSync(path.join(out, `${job}_text.txt`), txt);
  if (errs.length) { errors++; console.log(job, 'PAGE ERRORS:', errs.join(' | ')); } else console.log(job, 'ok,', n + 1, 'views');
  await ctx.close();
}
const jobs = scenes.flatMap(s => variants.map(v => s + '-' + v));
for (let i = 0; i < jobs.length; i += 3) await Promise.all(jobs.slice(i, i + 3).map(one));
await browser.close();
console.log(errors ? `${errors} jobs with page errors` : 'no page errors', '- pictures in', out);
process.exit(errors ? 1 : 0);
