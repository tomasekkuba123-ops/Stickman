// lfcap.js outdir scale f0 f1 step [k n]: frames f0..f1 (30 fps) as f_%05d.jpg, only i%n==k, skips files that exist (resumable)
const { chromium } = require('playwright'), fs = require('fs');
(async () => { const [o, sc, a, b, st, k = 0, n = 1] = process.argv.slice(2).map((x, i) => (i ? +x : x)); fs.mkdirSync(o, { recursive: true });
  const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await br.newPage({ viewport: { width: 960, height: 540 } }); let err = 0; p.on('pageerror', (e) => { err++; console.log('PAGEERROR', e.message); });
  await p.goto(`http://localhost:8765/lf1.html?scale=${sc}`); await p.waitForFunction(() => window.ready === true, null, { timeout: 120000 }); await p.waitForTimeout(1500);
  const t0 = Date.now(); let c = 0; for (let f = a, i = 0; f < b; f += st, i++) { if (i % n !== k) continue; const fn = `${o}/f_${String(f).padStart(5, '0')}.jpg`; if (fs.existsSync(fn) && fs.statSync(fn).size > 1000) continue; const d = await p.evaluate((t) => { window.renderAt(t); return window.frameData(); }, f / 30); fs.writeFileSync(fn + '.tmp', Buffer.from(d.split(',')[1], 'base64')); fs.renameSync(fn + '.tmp', fn); c++; }
  console.log(`k${k} ${c} frames ${((Date.now() - t0) / 1000).toFixed(1)} s`, err ? 'ERR ' + err : ''); await br.close(); })();
