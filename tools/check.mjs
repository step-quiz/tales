// Static checks of escenes.html (+ index.html, the flags page) (no browser needed).
//   node tools/check.mjs [path/to/page.html]
// Checks: the page script parses; the 18 answers recomputed from V1_..V6_ match the table below; no identifier
// named "claude"; no browser storage; scripts/fonts only from allowed hosts; three.js r128 with SRI; build stamp
// present; no polygonOffset; no flatShading. Exit code 1 if anything fails.
import fs from 'fs';
import vm from 'vm';
import path from 'path';

const file = process.argv[2] || new URL('../escenes.html', import.meta.url).pathname;
const html = fs.readFileSync(file, 'utf8');
const fails = [];
const ok = (cond, msg) => { if (!cond) fails.push(msg); else console.log('ok  ', msg); };

// r112: the page is index.html + style.css + js/*.js (classic scripts, one shared global scope, loaded in tag order).
// `js` below is the concatenation in load order, i.e. what the old single inline <script> was.
const dir = path.dirname(file);
const tags = [...html.matchAll(/<script src="(js\/[^"?]+)(?:\?r=(\d+))?"><\/script>/g)];
ok(tags.length > 0 && !/<script>/.test(html), 'no inline script; ' + tags.length + ' local script files');
const buildNum = (html.match(/<meta name="build" content="r(\d+)/) || [])[1];
ok(tags.every(m => m[2] === buildNum) && new RegExp('href="style\\.css\\?r=' + buildNum + '"').test(html), 'cache-bust ?r= equals the build number (r' + buildNum + ') on style.css and every script');
let js = '';
for (const m of tags) {
  const f = path.join(dir, m[1]);
  if (!fs.existsSync(f)) { ok(false, m[1] + ' exists'); continue; }
  const t = fs.readFileSync(f, 'utf8');
  try { new vm.Script(t, { filename: m[1] }); } catch (e) { ok(false, m[1] + ' parses on its own: ' + e.message); }
  js += t;
}
const listed = new Set(tags.map(m => m[1]));
// r147: exemple0.html is only a redirect to escenes.html tab 0 (the worked example moved into escenes.html as scene-semafor.js)
const ex0 = path.join(dir, 'exemple0.html');
if (fs.existsSync(ex0)) {
  const eh = fs.readFileSync(ex0, 'utf8');
  ok(!/<script src=/.test(eh) && /escenes\.html\?initial_example=1#semafor-a/.test(eh) && (eh.match(/<meta name="build" content="r(\d+)/) || [])[1] === buildNum, 'exemple0.html: redirect to escenes.html tab 0, same build');
}
ok(/id="tab-6"[^>]*data-s="6"/.test(html) && /function buildSemafor\b/.test(js), 'tab 0 (semàfor, code index 6) present');
const orphans = fs.readdirSync(path.join(dir, 'js')).filter(f => f.endsWith('.js') && !listed.has('js/' + f));
ok(orphans.length === 0, 'every js/*.js is loaded by escenes.html' + (orphans.length ? ' (orphans: ' + orphans.join(', ') + ')' : ''));
ok(fs.existsSync(path.join(dir, 'style.css')), 'style.css exists');
try { new vm.Script(js); ok(true, 'page scripts parse (concatenated)'); } catch (e) { ok(false, 'page scripts parse: ' + e.message); }

// answers (tab order in the comments; code order in the arrays)
const data = {};
for (const n of ['V1_', 'V2_', 'V3_', 'V4_', 'V5_', 'V6_']) {
  const m = js.match(new RegExp('const ' + n + '\\s*=\\s*(\\[[\\s\\S]*?\\]);'));
  data[n] = m ? vm.runInNewContext(m[1]) : null;
  ok(!!data[n], n + ' found');
}
const r2 = x => (Math.round(x * 100) / 100).toFixed(2);
const EXPECT = {
  'tab 1 tree   H = sh·po/ps': [data.V1_, d => (d.sh * d.po) / d.ps, ['8.82', '8.90', '10.30']],
  'tab 2 river  AP = CD·AB/BC': [data.V2_, d => (d.cd * d.ab) / d.bc, ['18.00', '18.67', '15.75']],
  'tab 3 puddle H = ey·d/e': [data.V3_, d => (d.ey * d.d) / d.e, ['19.82', '23.20', '18.49']],
  'tab 4 lamp   H = h(x+s)/s': [data.V5_, d => (d.h * (d.x + d.s)) / d.s, ['5.95', '7.39', '4.58']],
  'tab 5 chimney H = (h-e)(1+d/(b-f))+e': [data.V4_, d => (d.h - d.e) * (1 + d.d / (d.b - d.f)) + d.e, ['15.83', '13.63', '17.05']],
  'tab 6 court  H = d·2/gs + w': [data.V6_, d => (d.d * 2) / d.gs + d.w, ['3.05', '2.60', '3.10']]
};
for (const [k, [arr, f, exp]] of Object.entries(EXPECT)) {
  if (!arr) continue;
  const got = arr.map(d => r2(f(d)));
  ok(got.join('/') === exp.join('/'), `${k}: ${got.join(' / ')}`);
}

ok(!/\b(?:let|const|var|function)\s+claude\b|\bclaude\s*=/.test(js), 'no identifier named claude');
ok(!/localStorage|sessionStorage|indexedDB|window\.storage|window\.fs\b|api\.anthropic\.com/.test(html), 'no storage / forbidden APIs');
const hosts = [...html.matchAll(/(?:src|href)="(https?:\/\/[^/"]+)/g)].map(m => m[1]);
// the 3rd host is the page's own canonical URL (<link rel="canonical">, r110), not a dependency
const allowed = ['https://cdnjs.cloudflare.com', 'https://fonts.googleapis.com', 'https://tales.step-quiz.net',
  // r123 author footer: licence links + the CC badge image (no scripts)
  'https://creativecommons.org', 'https://licensebuttons.net', 'https://opensource.org'];
ok(hosts.every(h => allowed.includes(h)), 'external hosts allowed: ' + [...new Set(hosts)].join(', '));
ok(/three\.js\/r128\/three\.min\.js" integrity="sha512-dLxUelApnYxpLt6K2iomGngnHO83iUvZytA3YjDUCjT0HDOHKXnVYdf3hU4JjM8uEhxf9nD1\/ey98U3t2vZ0qQ=="/.test(html), 'three.js r128 with SRI');
const bs = html.match(/<meta name="build" content="([^"]+)"/);
ok(!!bs, 'build stamp: ' + (bs ? bs[1] : 'missing'));
ok(!/polygonOffset/.test(js), 'no polygonOffset');
ok(!/flatShading/.test(js), 'no flatShading');

// r120/r121: index.html = the start page (flags: Apple-style switches, all OFF by default, remembered in localStorage
// "tales-flags": the project's only storage, owner request r121); it opens escenes.html with ?tour/?mides/?distractors
{
  const ix = fs.readFileSync(new URL('../index.html', import.meta.url).pathname, 'utf8'),
    ib = (ix.match(/<meta name="build" content="r(\d+)/) || [])[1];
  ok(/escenes\.html/.test(ix), 'index.html (start page) links escenes.html');
  ok(ib === buildNum, 'index.html build equals escenes.html (r' + ib + ')');
  ok(!/sessionStorage|indexedDB|alert\(|confirm\(|prompt\(|api\.anthropic\.com/.test(ix), 'index.html: no dialogs / forbidden APIs');
  ok([...ix.matchAll(/localStorage\.(?:get|set)Item\((\w+|"[^"]*")/g)].every(m => m[1] === 'KEY') && /KEY = "tales-flags"/.test(ix), 'index.html: storage only under the key tales-flags');
  ok(/David Arso Civil/.test(ix), 'index.html: author footer');
  ok(!/\b(?:let|const|var|function)\s+claude\b|\bclaude\s*=/.test(ix), 'index.html: no identifier named claude');
}
// r150: triangles.html = second sub-project (similar-triangle exercise generator), one self-contained file linked from index.html
{
  const tr = fs.readFileSync(new URL('../triangles.html', import.meta.url).pathname, 'utf8'),
    tb = (tr.match(/<meta name="build" content="r(\d+)/) || [])[1],
    ix2 = fs.readFileSync(new URL('../index.html', import.meta.url).pathname, 'utf8');
  ok(/href="triangles\.html"/.test(ix2), 'index.html links triangles.html');
  ok(tb === buildNum, 'triangles.html build equals escenes.html (r' + tb + ')');
  ok(!/claude/i.test(tr), 'triangles.html: no "claude" anywhere (no viewer API, no identifier)');
  ok(!/localStorage|sessionStorage|indexedDB|alert\(|confirm\(|prompt\(|api\.anthropic\.com/.test(tr), 'triangles.html: no storage / dialogs / forbidden APIs');
  const th = [...tr.matchAll(/(?:src|href)="(https?:\/\/[^/"]+)/g)].map(m => m[1]);
  ok(th.every(h => ['https://fonts.googleapis.com', 'https://tales.step-quiz.net'].includes(h)), 'triangles.html: external hosts allowed: ' + [...new Set(th)].join(', '));
  tr.match(/<script>([\s\S]*?)<\/script>/g).forEach((b, i) => { try { new Function(b.replace(/^<script>|<\/script>$/g, '')); ok(true, 'triangles.html: script ' + i + ' parses'); } catch (e) { ok(false, 'triangles.html: script ' + i + ' parse error ' + e.message); } });
}
if (fails.length) { console.log('\nFAILED:\n  ' + fails.join('\n  ')); process.exit(1); }
console.log('\nall static checks passed');
