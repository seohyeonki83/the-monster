const { chromium, devices } = require('playwright');
module.exports = async (fn, arg) => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] }); const c = await b.newContext({ ...devices['iPhone 13'] });
  await c.route(/cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/0\.160\.0\/three\.module\.min\.js/, (r) => r.fulfill({ path: __dirname + '/npm3/node_modules/three/build/three.module.min.js', contentType: 'application/javascript' }));
  await c.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { window.__map = 'm'; window.__stg = 1; window.__dif = 'n'; window.__seed = 1; });
  await p.goto('file://' + __dirname + '/rd.html'); await p.waitForTimeout(8000);
  const r = await p.evaluate(fn, arg); await b.close(); return [r, errs]; };
if (require.main === module) module.exports(() => {
  const s = window.__rd.sec().scene, st = {};
  s.traverse((o) => { if (!o.isMesh) return; const m = o.material, inGrp = o.parent && o.parent.zr ? 'grp' : o.parent === s ? 'scene' : 'sub';
    const k = [o.geometry.type, m.type, m.map ? 'tex' : '', m.transparent ? 'tr' + m.opacity : '', inGrp, o.visible ? '' : 'hid'].join('|'); st[k] = (st[k] || 0) + 1; });
  return Object.entries(st).sort((a, b) => b[1] - a[1]).slice(0, 40); }).then(([r, e]) => { console.log(r.map(x => x[1] + '  ' + x[0]).join('\n')); console.log(e); });
