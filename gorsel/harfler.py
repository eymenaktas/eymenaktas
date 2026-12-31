"""Geist ve Caveat harflerini SVG yollarına çevirir (gorsel/harfler.json).
GitHub SVG'de web fontu garanti etmediği için görsellerdeki yazılar yol olarak çizilir.
  python3 gorsel/harfler.py <portfolyo>/public/assets/yazi"""
import json, sys
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
K = sys.argv[1]
H = "".join(map(chr, range(32, 127))) + "ğĞıİöÖüÜçÇşŞâÂîÎûÛ’·–→"
def al(on, w):
    d = {}
    for ek in ("latin", "latin-ext"):
        f = instantiateVariableFont(TTFont(f"{K}/{on}-{ek}.woff2"), {"wght": w})
        g, c, u = f.getGlyphSet(), f.getBestCmap(), 1000 / f["head"].unitsPerEm
        for h in H:
            if h in d or ord(h) not in c: continue
            p = SVGPathPen(g, ntos=lambda v: str(round(v))); g[c[ord(h)]].draw(p)
            d[h] = [round(g[c[ord(h)]].width * u), p.getCommands() if u == 1 else p.getCommands()]
        birim = f["head"].unitsPerEm
    return {"birim": birim, "h": d}
json.dump({"g5": al("geist", 500), "g6": al("geist", 600), "c6": al("caveat", 600)},
          open("gorsel/harfler.json", "w"), ensure_ascii=False, separators=(",", ":"))
