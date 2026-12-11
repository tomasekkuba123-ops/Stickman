// usage: PAGE=epN.html node pan.js voicesN.json [specN.json]  -> writes "pan" into each voice line (and a 4th field into spec reacts)
// on-screen speaker: pan follows his face (x * 0.7); off screen or radio/phone fx: centred
const { chromium } = require("playwright"); const fs = require("fs");
(async () => {
  const [vf, sf] = process.argv.slice(2); const V = JSON.parse(fs.readFileSync(vf)); const S = sf ? JSON.parse(fs.readFileSync(sf)) : null;
  const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const page = await browser.newPage({ viewport: { width: 540, height: 960 } });
  await page.goto(`http://localhost:8765/${process.env.PAGE}?scale=0.25`); await page.waitForFunction(() => window.ready === true, null, { timeout: 120000 });
  const pan = async (who, t) => { const x = await page.evaluate(([w, tt]) => window.panAt(w, tt), [who, t]); return x === null ? 0 : Math.round(Math.max(-0.8, Math.min(0.8, x * 0.7)) * 100) / 100; };
  for (const L of V.lines) { if (L.with || !["sb", "bn", "pa"].includes(L.who) || ["radio", "phone", "megaphone"].includes(L.fx)) { L.pan = 0; continue; } L.pan = await pan(L.who, L.t0 + 0.4); console.log(L.who, L.t0, L.pan); }
  fs.writeFileSync(vf, JSON.stringify(V, null, 1));
  if (S) { for (const r of S.reacts || []) { r[3] = await pan(r[0], r[2] + 0.2); console.log("react", r); } fs.writeFileSync(sf, JSON.stringify(S)); }
  await browser.close();
})();
