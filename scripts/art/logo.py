#!/usr/bin/env python3
"""Ana menü logosu (siluet, kandil perdesi üzerinde): dile göre iki satır + isteğe bağlı bağlaç (VS, VE, &).

Ad değişirse yalnız LOGOS'u düzenleyip çalıştırın, ardından `node scripts/build-art.mjs`:
    python3 scripts/art/logo.py          tüm diller (fonttools gerekir: pip install fonttools)
    python3 scripts/art/logo.py -en      yalnız İngilizce
"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from portraits import f, diamond, circ
from scenes import bat, poly

ROOT = os.path.join(os.path.dirname(__file__), "..", "..")
FONT = TTFont(os.path.join(ROOT, "node_modules/@expo-google-fonts/cinzel/900Black/Cinzel_900Black.ttf"))
OUT = os.path.join(ROOT, "assets/art/brand")

# dosya adı eki → (üst satır, bağlaç ya da None, alt satır)
LOGOS = {
    "": ("VAMPİR", None, "KÖYLÜ"),
    "-en": ("VAMPIRES", "VS", "VILLAGERS"),
}

INK = "#0B0705"
SIZE, TRACK, PAD = 120, 0.04, 24
TOP_BASE, BOTTOM_BASE, RULE_Y, ORN_Y = 190, 372, 212, 230
CAP = 0.7  # Cinzel büyük harf yüksekliği (em)
MAX_TRACK = 0.3  # kısa satır en fazla bu kadar açılır; yetmezse ortalanır


def text_path(txt, x, base, size, track):
    gs = FONT.getGlyphSet(); cm = FONT.getBestCmap(); s = size / 1000; d = ""; cx = x
    for ch in txt:
        name = cm[ord(ch)]
        pen = SVGPathPen(gs, ntos=f)
        gs[name].draw(TransformPen(pen, (s, 0, 0, -s, cx, base)))
        d += pen.getCommands()
        cx += gs[name].width * s + track * size
    return d, cx - x - track * size


def width(txt, size, track=TRACK):
    return text_path(txt, 0, 0, size, track)[1]


def line_size(txt, W):
    w = width(txt, SIZE)
    return SIZE * W / w if w > W else SIZE


def fit_line(txt, W, base):
    """Satırı W genişliğine yayar: aralıkları açar, açılamıyorsa küçültür ya da ortalar."""
    size = line_size(txt, W)
    if size < SIZE:  # uzun satır: küçült
        return text_path(txt, PAD, base, size, TRACK)[0]
    gaps = max(len(txt) - 1, 1)
    track = min(TRACK + (W - width(txt, SIZE)) / SIZE / gaps, MAX_TRACK)
    real = width(txt, SIZE, track)
    return text_path(txt, PAD + (W - real) / 2, base, SIZE, track)[0]


def logo_svg(top, joiner, bottom):
    W = max(width(top, SIZE), width(bottom, SIZE))
    W = min(W, 543.12)  # Türkçe logoyla aynı en: çok uzun adlar küçülür
    VW = W + PAD * 2; cx = VW / 2
    # Satırlar küçülse de yarasaya ve ayraca uzaklıkları aynı kalır; artan boşluk kırpılır.
    dt = CAP * (SIZE - line_size(top, W))
    db = CAP * (SIZE - line_size(bottom, W))
    top_base, rule_y, orn_y = TOP_BASE - dt, RULE_Y - dt, ORN_Y - dt
    bottom_base = BOTTOM_BASE - dt - db
    H = 400 - dt - db
    d1 = fit_line(top, W, top_base)
    d2 = fit_line(bottom, W, bottom_base)

    def bar(x0, x1):
        return poly([(x0, rule_y), (x1, rule_y), (x1, rule_y + 5), (x0, rule_y + 5)])

    dot_x = [PAD + 30 + i * (W - 60) / 15 for i in range(16)]
    if joiner:
        js = 40; jw = width(joiner, js, 0.08); gap = jw / 2 + 22
        rule = bar(PAD, cx - gap) + bar(cx + gap, VW - PAD)
        orn = text_path(joiner, cx - jw / 2, orn_y + js * CAP / 2, js, 0.08)[0]
        orn += "".join(circ(x, orn_y, 3) for x in dot_x if abs(x - cx) > gap + 6)
    else:
        rule = bar(PAD, VW - PAD)
        orn = diamond(cx, orn_y, 9, 13) + "".join(circ(x, orn_y, 3) for i, x in enumerate(dot_x) if i not in (7, 8))
    name = " ".join(w for w in (top, joiner, bottom) if w)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {f(VW)} {f(H)}">'
            f'<!-- {name} logosu · Cinzel Black harfleri path olarak (OFL) · siluet sürümü: kandil perdesi (açık zemin) üzerinde kullanın -->'
            f'<g id="bat"><!-- pivot: {f(cx)},46 (kanat: scaleY 1→.6, 300 ms) --><path fill="{INK}" d="{bat(cx, 46, 4.2)}"/></g>'
            f'<g id="word"><path fill="{INK}" d="{d1}{d2}"/></g>'
            f'<g id="divider"><path fill="{INK}" d="{rule}"/><path fill="{INK}" d="{orn}"/></g></svg>\n')


if __name__ == "__main__":
    wanted = sys.argv[1:] or list(LOGOS)
    for suffix in wanted:
        words = LOGOS[suffix]
        path = os.path.join(OUT, f"logo-silhouette{suffix}.svg")
        open(path, "w").write(logo_svg(*words))
        print(path)
