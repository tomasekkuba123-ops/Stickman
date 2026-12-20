const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage({ viewport: { width: +(process.env.VW||960), height: +(process.env.VH||540) } });
  p.on('console', m => console.log('console', m.text())); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://localhost:8765/kids/' + process.argv[2]); await p.waitForFunction('window.done === true', null, { timeout: 120000 }); await p.screenshot({ path: process.argv[3] }); await b.close(); })();
