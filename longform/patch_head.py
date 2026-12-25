# usage: python3 patch_head.py < head.js > out.js   (Better Fruits head -> 1920x1080 + characters v2)
import sys
s = sys.stdin.read()
def r(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:70]); s = s.replace(a, b)
r("const W = 1080, H = 1920, DUR = 30;", "const W = 1920, H = 1080, DUR = 30;")
for f in ("makeEye(r, skinM)", "makeMouth(kind, w, h, lipColor)", "makeFist(skin, size = 0.1)"):
    n = f.split("(")[0]; r("function " + f, "function " + n + "_v1" + f[len(n):])
r("m.scale.set(1 + (f.mw ?? 0), Math.max(0.12, f.mo ?? 1), 1);", "setMouth(m, f);")
# strawberry: smooth skin, bigger seeds in their pits, fuller calyx
r("const k = 1 + 0.012 * S(a * 18 + y * 40) * S(y * 30);", "const k = 1;")
r("dm.scale.set(0.8, 1.4, 0.5);", "dm.scale.set(1.05, 1.75, 0.7);")
r("dm.position.set(x * 1.005, y, z * 1.005); dm.scale.set(1, 1.3, 0.25);", "dm.position.set(x * 0.999, y, z * 0.999); dm.scale.set(0.95, 1.25, 0.13);")
r("dm.position.set(x * 0.995, y, z * 0.995);", "dm.position.set(x * 1.002, y, z * 1.002);")
r("  c.head.add(im);\n", "  c.head.add(im); ip.receiveShadow = true; c.head.add(ip);\n")
r("0.02 + 0.09 * S(PI * Math.pow(t, 0.7))", "0.02 + 0.13 * S(PI * Math.pow(t, 0.7))")
r('mat("#3f8a2e", { roughness: 0.55, side', 'mat("#4aa834", { roughness: 0.5, side')
# banana: cleaner skin, a few freckles only
r("for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(120,70,20", "for (let i = 0; i < 22; i++) { g.fillStyle = `rgba(120,70,20")
# pineapple: teal hoodie of its own, no old series name
r('g.fillStyle = "#18181d"; g.fillRect(0, 0, w, h); g.fillStyle = "#d6d3cc"; g.textAlign = "center";', 'g.fillStyle = "#0f6f73"; g.fillRect(0, 0, w, h); g.fillStyle = "#fff3cf"; g.textAlign = "center";')
r('g.font = "900 54px Inter, Arial"; g.fillText("HEIST CLUB", w / 2, h * 0.62); g.fillRect(w / 2 - 120, h * 0.66, 240, 6);', 'g.font = "900 64px Inter, Arial"; g.fillText("FRUITS", w / 2, h * 0.55);')
r('g.font = "900 46px Inter, Arial"; g.fillText("BETTER FRUITS", w / 2, h * 0.36);', 'g.fillText("BETTER", w / 2, h * 0.43);')
i = s.index("function buildPineapple()"); j = s.index("const hp = makeHeadphones(0.5", i); p = s[i:j]
for a in ('fabric("#16161b")', 'fabric("#111115")', 'fabric("#17171c")'):
    assert a in p, a; p = p.replace(a, 'fabric("#0e6468")')
s = s[:i] + p + s[j:]
# speed: lights that do not reach a pixel (switched off or out of range) are skipped in the shader; the picture stays the same
r("const composer = new EffectComposer", "{ const c = THREE.ShaderChunk; c.lights_fragment_begin = c.lights_fragment_begin.replace(/RE_Direct\\( directLight/g, \"if ( directLight.visible ) RE_Direct( directLight\"); }\nconst composer = new EffectComposer")
# captions: a long highlighted word grows only as far as the gap around it allows (it used to touch its neighbour)
r("g.scale(pop * (isCur ? 1.12 : 1), pop * (isCur ? 1.12 : 1));", "const kz = Math.min(pop * (isCur ? 1.12 : 1), 1 + (sp * 1.1) / q.ww); g.scale(kz, kz);")
sys.stdout.write(s)
