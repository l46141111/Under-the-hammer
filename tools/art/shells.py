#!/usr/bin/env python3
"""恆春四溝層的螺和貝：Gemini 的圖（洋紅底，一格 9 像素）→ 48、32、16 三種大小，存成遊戲讀的 src/assets/48m-恆春貝類圖.js。
用法：python tools/art/shells.py。特徵和提示詞在 art/scenes/fossils-hengchun/prompts.md。
48 格放得下的直接用，不縮；要縮的時候每一格取佔最多的顏色，不混色；骨螺的刺只有一格寬，一般縮法會斷掉，所以刺另外照骨架重畫。"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image
sys.path.insert(0, str(Path(__file__).parent))
from icons import code, icon, picture, snap, tidy
from sheet import components, key_mask, reading_order

TOP = Path(__file__).resolve().parents[2]; ROOT = TOP / 'art/scenes/fossils-hengchun'
MAG = np.array((255, 0, 255), np.uint8)

def cut(name):
    a = snap(np.asarray(Image.open(ROOT / 'raw' / name).convert('RGB')), 9); fg = ~key_mask(a); a = tidy(a, fg, None); a[~fg] = MAG
    return [a[b[1]:b[3], b[0]:b[2]].copy() for b in reading_order([b for b in components(fg, 1) if (b[2] - b[0]) * (b[3] - b[1]) > 60])]

def small(a, n, keep=.5):
    """縮到 n 格以內；keep 是「這一格有多少是殼才算有」，外圈換成深色描邊。"""
    h, w = a.shape[:2]; k = min(1, n / max(h, w))
    if k == 1: return a
    H, W = round(h * k), round(w * k); fg = ~key_mask(a); lum = a.astype(int).sum(-1); o = np.full((H, W, 3), MAG, np.uint8); dark = a[fg][lum[fg].argsort()[:max(1, fg.sum() // 12)]]
    line = np.median(dark, 0).astype(np.uint8)
    for y in range(H):
        for x in range(W):
            ys, xs = slice(int(y / k), max(int(y / k) + 1, round((y + 1) / k))), slice(int(x / k), max(int(x / k) + 1, round((x + 1) / k))); m = fg[ys, xs]
            if m.mean() < keep: continue
            c = a[ys, xs][m].astype(int); inner = c[abs(c - line).sum(1) > 60]; c = inner if len(inner) else c
            o[y, x] = c[abs(c - np.median(c, 0)).sum(1).argmin()]
    m = ~key_mask(o); p = np.pad(m, 1); edge = m & ~(p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:]); o[edge] = line
    return o

def main():
    pics = dict(zip(('turfil', 'bonnet', 'morum', '_'), cut('sheet1.png'))); pics.pop('_')
    pics.update(zip(('tusk', 'pinna', 'pecten', 'tegil'), cut('sheet2.png'))); pics['murexl'] = max(cut('murex.png'), key=lambda a: a.size)
    out = ROOT / 'out'; out.mkdir(exist_ok=True); data = {}; sheet = Image.new('RGB', (4 * 300 + 12, 2 * 400 + 12), '#878E8F')
    for i, (n, a) in enumerate(pics.items()):
        data[n] = {}
        for z in (48, 32, 16):
            s = murex(a, z) if n == 'murexl' and z > 16 else small(a, z); g = icon(s, ~key_mask(s), z, 28 if z > 16 else 14, 1.05); data[n][z] = code(*g); p = picture(*g); p.save(out / f'{n}-{z}.png')
            b = p.resize((z * (6 if z == 48 else 2), z * (6 if z == 48 else 2)), Image.NEAREST); sheet.paste(b, (12 + i % 4 * 300 + {48: 0, 32: 40, 16: 160}[z], 12 + i // 4 * 400 + (0 if z == 48 else 300)), b)
        print(n, a.shape[1], 'x', a.shape[0])
    sheet.save(ROOT / 'contact.png')
    (TOP / 'src/assets/48m-恆春貝類圖.js').write_text('const ART_HC=' + json.dumps(data, separators=(',', ':')).replace('}},"', '}},\n"') + ';\n', 'utf8')

def murex(a, n):
    """長刺骨螺：螺體和水管溝縮小；刺（在原圖寬度 4 格以內的細條）用線重畫，一格寬、尖端深色，左右兩排都看得到。"""
    h, w = a.shape[:2]; k = n / max(h, w); fg = ~key_mask(a); er = fg.copy()
    for _ in range(2): p = np.pad(er, 1); er = p[1:-1, 1:-1] & p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:]
    body = er.copy()
    for _ in range(3): p = np.pad(body, 1); body = (p[1:-1, 1:-1] | p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]) & fg
    b = a.copy(); b[~body] = MAG; o = small(b, n); H, W = o.shape[:2]; core = ~key_mask(o)
    tips = [c for c in components(fg & ~body, 0) if (c[2] - c[0]) + (c[3] - c[1]) > 7]; cx = np.nonzero(body.any(0))[0].mean()
    lit, shade = np.array((236, 214, 180), np.uint8), np.array((139, 104, 88), np.uint8)
    used = {-1: [], 1: []}
    for x0, y0, x1, y1 in tips:
        ys, xs = np.nonzero((fg & ~body)[y0:y1, x0:x1]); xs = xs + x0; ys = ys + y0; left = (x0 + x1) / 2 < cx
        far, near = (xs.argmin(), xs.argmax()) if left else (xs.argmax(), xs.argmin())
        pts = [(xs[j] * k, ys[j] * k) for j in (near, far)]; L = int(max(abs(pts[1][0] - pts[0][0]), abs(pts[1][1] - pts[0][1]))) + 1
        row = round(pts[1][1]); side = used[-1 if left else 1]
        if row > H * .4 and any(abs(row - r) < 2 for r in side): continue   # 太近會黏成一塊
        side.append(row)
        for t in range(L + 1):
            x, y = (min(int(p0 + (p1 - p0) * t / L), m - 1) for p0, p1, m in zip(pts[0], pts[1], (W, H)))
            if core[y, x]: continue
            o[y, x] = shade if t == L else lit
            if n >= 48 and y + 1 < H and not core[y + 1, x] and (o[y + 1, x] == MAG).all(): o[y + 1, x] = shade
    o[H - 8:, :round(np.nonzero(fg[-3])[0].mean() * k) - 1] = MAG   # 底端的雜點
    # 水管溝縮小後只剩描邊：重畫成中間亮、兩側深的直管，到底收尖
    top = round(47 * k); cw = np.nonzero(fg[-3])[0].mean(); c = round(cw * k); mid = np.array((214, 180, 148), np.uint8)
    for y in range(top, H):
        o[y, c - 1] = shade
        if y == H - 1: o[y, c - 1] = MAG; o[y, c] = shade; o[y, c + 1:c + 3] = MAG; continue
        o[y, c] = lit
        if n >= 48 and y < H - 8: o[y, c + 1] = mid; o[y, c + 2] = shade
        else:
            o[y, c + 1] = shade
            if (o[y, c + 2] == shade).all() and y >= H - 8: o[y, c + 2] = MAG
    return o

if __name__ == '__main__': main()
