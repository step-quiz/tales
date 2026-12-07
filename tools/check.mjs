// Static checks of index.html (no browser needed).
//   node tools/check.mjs [path/to/page.html]
// Checks: the page script parses; the 15 answers recomputed from V1_..V5_ match the table below; no identifier
// named "claude"; no browser storage; scripts/fonts only from allowed hosts; three.js r128 with SRI; build stamp
// present; no polygonOffset; no flatShading. Exit code 1 if anything fails.
import fs from 'fs';
import vm from 'vm';

const file = process.argv[2] || new URL('../index.html', import.meta.url).pathname;
const html = fs.readFileSync(file, 'utf8');
const fails = [];
const ok = (cond, msg) => { if (!cond) fails.push(msg); else console.log('ok  ', msg); };

const a = html.indexOf('<script>\n'), b = html.indexOf('</script>', a);
const js = html.slice(a + 9, b);
try { new vm.Script(js); ok(true, 'page script parses'); } catch (e) { ok(false, 'page script parses: ' + e.message); }

// answers (tab order in the comments; code order in the arrays)
const data = {};
for (const n of ['V1_', 'V2_', 'V3_', 'V4_', 'V5_']) {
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
  'tab 5 chimney H = (h-e)(1+d/(b-f))+e': [data.V4_, d => (d.h - d.e) * (1 + d.d / (d.b - d.f)) + d.e, ['15.83', '13.63', '17.05']]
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
const allowed = ['https://cdnjs.cloudflare.com', 'https://fonts.googleapis.com', 'https://tales.step-quiz.net'];
ok(hosts.every(h => allowed.includes(h)), 'external hosts allowed: ' + [...new Set(hosts)].join(', '));
ok(/three\.js\/r128\/three\.min\.js" integrity="sha512-dLxUelApnYxpLt6K2iomGngnHO83iUvZytA3YjDUCjT0HDOHKXnVYdf3hU4JjM8uEhxf9nD1\/ey98U3t2vZ0qQ=="/.test(html), 'three.js r128 with SRI');
const bs = html.match(/<meta name="build" content="([^"]+)"/);
ok(!!bs, 'build stamp: ' + (bs ? bs[1] : 'missing'));
ok(!/polygonOffset/.test(js), 'no polygonOffset');
ok(!/flatShading/.test(js), 'no flatShading');

if (fails.length) { console.log('\nFAILED:\n  ' + fails.join('\n  ')); process.exit(1); }
console.log('\nall static checks passed');
