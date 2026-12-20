# usage: python3 ttf2typeface.py font.ttf out.json  -> three.js typeface JSON (printable ASCII)
import json, sys
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
f = TTFont(sys.argv[1]); gs = f.getGlyphSet(); cmap = f.getBestCmap(); upm = f["head"].unitsPerEm
class Pen(BasePen):
    def __init__(s, gs): super().__init__(gs); s.o = []
    def _moveTo(s, p): s.o += ["m", round(p[0]), round(p[1])]
    def _lineTo(s, p): s.o += ["l", round(p[0]), round(p[1])]
    def _qCurveToOne(s, p1, p2): s.o += ["q", round(p2[0]), round(p2[1]), round(p1[0]), round(p1[1])]
    def _curveToOne(s, p1, p2, p3): s.o += ["b", round(p3[0]), round(p3[1]), round(p1[0]), round(p1[1]), round(p2[0]), round(p2[1])]
    def _closePath(s): pass
glyphs = {}
for c in range(32, 127):
    name = cmap.get(c)
    if not name: continue
    g = gs[name]; pen = Pen(gs); g.draw(pen); xs = [v for i, v in enumerate(pen.o) if isinstance(v, int) and False]
    glyphs[chr(c)] = {"ha": g.width, "x_min": 0, "x_max": g.width, "o": " ".join(str(v) for v in pen.o)}
hh = f["hhea"]; head = f["head"]
out = {"glyphs": glyphs, "familyName": "Fredoka", "ascender": hh.ascent, "descender": hh.descent, "underlinePosition": -100, "underlineThickness": 50,
       "boundingBox": {"yMin": head.yMin, "xMin": head.xMin, "yMax": head.yMax, "xMax": head.xMax}, "resolution": upm, "original_font_information": {"license": "SIL Open Font License 1.1 (Fredoka, Google Fonts)"}, "cssFontWeight": "bold", "cssFontStyle": "normal"}
json.dump(out, open(sys.argv[2], "w")); print(len(glyphs), "glyphs", upm)
