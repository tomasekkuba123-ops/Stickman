// EP9: writes "pan" into each voice line from the speaker's screen x, and pans for point sfx. usage: node pan9.js voicesp9.json pts.json
const { chromium } = require("playwright"); const fs = require("fs");
(async () => { const [vf, pf] = process.argv.slice(2); const V = JSON.parse(fs.readFileSync(vf)); const P = JSON.parse(fs.readFileSync(pf));
  const b = await chromium.launch(); const page = await b.newPage({ viewport: { width: 480, height: 270 } });
  await page.goto("http://localhost:8765/kids/p17.html?scale=0.25"); await page.waitForFunction(() => window.ready === true, null, { timeout: 400000 });
  const cl = (x) => x === null ? 0 : Math.round(Math.max(-0.75, Math.min(0.75, x * 0.75)) * 100) / 100;
  for (const L of V.lines) { L.pan = cl(await page.evaluate(([w, t]) => window.panAt(w, t), [L.who, L.t0 + 0.4])); console.log(L.who, L.t0, L.pan); }
  fs.writeFileSync(vf, JSON.stringify(V, null, 1));
  const out = {}; for (const [k, a, bb, h, t] of P) { out[k] = cl(await page.evaluate((q) => window.panPt(...q), [a, bb, h, t])); } fs.writeFileSync(pf.replace(".json", "_out.json"), JSON.stringify(out)); console.log(out);
  await b.close(); })();
