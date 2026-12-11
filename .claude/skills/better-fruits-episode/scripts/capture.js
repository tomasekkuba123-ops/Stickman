// usage: node capture.js <outdir> <scale> <fps|stills> [t1,t2,...]
const { chromium } = require("playwright");
const fs = require("fs");
(async () => {
  const [outDir, scale = "1", mode = "stills", list = "1.5"] = process.argv.slice(2);
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const page = await browser.newPage({ viewport: { width: 540, height: 960 } });
  page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") console.log("[page]", m.text()); });
  page.on("pageerror", (e) => console.log("[pageerror]", e.message));
  await page.goto(`http://localhost:8765/${process.env.PAGE || "index.html"}?scale=${scale}` + (process.env.CAM ? `&cam=${process.env.CAM}` : ""), { timeout: 180000 });
  await page.waitForFunction(() => window.ready === true, null, { timeout: 120000 });
  const times = mode === "stills" ? list.split(",").map(Number) : (() => { const fps = Number(mode), n = Math.round((process.env.DUR ? Number(process.env.DUR) : 12.5) * fps); return Array.from({ length: n }, (_, i) => i / fps); })();
  const t0 = Date.now();
  for (let i = 0; i < times.length; i++) {
    const data = await page.evaluate((t) => { window.renderAt(t); return window.frameData(); }, times[i]);
    const name = mode === "stills" ? `still_${times[i].toFixed(2)}.jpg` : `f${String(i).padStart(4, "0")}.jpg`;
    fs.writeFileSync(`${outDir}/${name}`, Buffer.from(data.split(",")[1], "base64"));
    if (i % 25 === 0) console.log(`frame ${i}/${times.length} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  await browser.close();
})();
