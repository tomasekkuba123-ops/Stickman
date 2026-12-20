// usage: PAGE=kids/p1.html node cap_range.js outdir fps i0 i1   (frames i0..i1-1, named fNNNNN.jpg)
const { chromium } = require("playwright"); const fs = require("fs");
(async () => {
  const [outDir, fps, i0, i1] = process.argv.slice(2); fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const page = await browser.newPage({ viewport: { width: 540, height: 960 } });
  page.on("pageerror", (e) => console.log("[pageerror]", e.message));
  await page.goto(`http://localhost:8765/${process.env.PAGE}?scale=1`, { timeout: 180000 });
  await page.waitForFunction(() => window.ready === true, null, { timeout: 180000 });
  const t0 = Date.now();
  for (let i = +i0; i < +i1; i++) {
    const fn = `${outDir}/f${String(i).padStart(5, "0")}.jpg`; if (fs.existsSync(fn)) continue;
    const data = await page.evaluate((t) => { window.renderAt(t); return window.frameData(); }, i / fps);
    fs.writeFileSync(fn + ".tmp", Buffer.from(data.split(",")[1], "base64")); fs.renameSync(fn + ".tmp", fn);
    if (i % 50 === 0) console.log(`frame ${i} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  await browser.close();
})();
