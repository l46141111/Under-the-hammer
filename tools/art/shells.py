#!/usr/bin/env python3
"""恆春四溝層的螺和貝：Gemini 的圖（洋紅底，一格 9 像素）→ 48、32、16 三種大小，存成遊戲讀的 src/assets/48m-恆春貝類圖.js。
用法：python tools/art/shells.py。特徵和提示詞在 art/scenes/fossils-hengchun/prompts.md。
48 格放得下的直接用，不縮；要縮的時候每一格取佔最多的顏色，不混色。骨螺、象牙貝、江珧蛤、泥蚶的外形照真標本照片重畫（Gemini 的比例不對），江珧蛤的花紋沿用 Gemini。"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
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
    raw = dict(zip(('tusk', 'pinna', 'pecten', 'tegil'), cut('sheet2.png')))
    pics['bonnet'] = teeth(pics['bonnet'], 18, 16, 37); pics['morum'] = teeth(callus(pics['morum']), 16, 14, 37)
    pics.update(tusk=tusk, pinna=lambda n: pinna(raw['pinna'], n), pecten=raw['pecten'], tegil=tegil, murexl=murex)
    out = ROOT / 'out'; out.mkdir(exist_ok=True); data = {}; sheet = Image.new('RGB', (4 * 300 + 12, 2 * 400 + 12), '#878E8F')
    for i, (n, a) in enumerate(pics.items()):
        data[n] = {}
        for z in (48, 32, 16):
            s = small(a, z) if not callable(a) else a(z) if z > 16 else small(a(48) if n != 'murexl' else murex(48, False), z, .34); g = icon(s, ~key_mask(s), z, 28 if z > 16 else 14, 1.05); data[n][z] = code(*g); p = picture(*g); p.save(out / f'{n}-{z}.png')
            b = p.resize((z * (6 if z == 48 else 2), z * (6 if z == 48 else 2)), Image.NEAREST); sheet.paste(b, (12 + i % 4 * 300 + {48: 0, 32: 40, 16: 160}[z], 12 + i // 4 * 400 + (0 if z == 48 else 300)), b)
    sheet.save(ROOT / 'contact.png')
    (TOP / 'src/assets/48m-恆春貝類圖.js').write_text('const ART_HC=' + json.dumps(data, separators=(',', ':')).replace('}},"', '}},\n"') + ';\n', 'utf8')

# ---- 照真標本照片改的部分。數字是從鹿特丹自然史博物館（NMR）的標本照片量的輪廓，編號在 prompts.md ----
LIT, MID, TAN, SHADE, LINE = (np.array(c, np.uint8) for c in ((247, 233, 208), (228, 204, 168), (201, 168, 131), (156, 119, 96), (124, 86, 78)))

def outline(o, m, line=LINE):
    p = np.pad(m, 1); o[m & ~(p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:])] = line; return o

def poly(pts, k, W, H, x0, y0, up=8):
    im = Image.new('L', (W * up, H * up)); ImageDraw.Draw(im).polygon([((x - x0) * k * up, (y - y0) * k * up) for x, y in pts], fill=1)
    return np.asarray(im).reshape(H, up, W, up).mean((1, 3)) >= .45

def rows(prof, k, y0, H):
    """輪廓表 (y, 左, 右) → 每一列的左右邊。"""
    p = np.array(prof, float); y = (np.arange(H) + .5) / k + y0; return np.interp(y, p[:, 0], p[:, 1]), np.interp(y, p[:, 0], p[:, 2])

def murex(n, spines=True):
    """長刺骨螺（NMR 58499）：水管溝占全長六成以上，刺只長在螺體和水管溝上半，下面三分之一是光的；殼口這側的刺比較長。"""
    k, x0, y0 = n / 672, 85, 54; W, H = round(434 * k), n; o = np.full((H, W, 3), MAG, np.uint8)
    spine = [[(300, 112), (341, 58)], [(345, 180), (395, 135), (454, 56)], [(360, 235), (420, 243), (517, 231)], [(345, 283), (427, 323)], [(280, 330), (422, 366)], [(278, 378), (427, 402)], [(272, 422), (394, 450)], [(270, 468), (368, 496)], [(268, 514), (317, 523)],
             [(215, 108), (183, 78)], [(190, 150), (140, 100)], [(185, 190), (86, 181)], [(210, 232), (138, 249)], [(245, 290), (155, 302)], [(246, 327), (183, 337)], [(248, 364), (188, 370)], [(250, 398), (207, 401)]]
    last = {}
    for s in spine if spines else []:
        side = s[0][0] > 260; tip = s[-1][1] * k
        if tip > 13 * n / 48 and tip - last.get(side, -9) < 1.9: continue
        last[side] = tip; pts = [((x - x0) * k, (y - y0) * k) for x, y in s]; tot = len(pts) - 1
        for j, ((ax, ay), (bx, by)) in enumerate(zip(pts, pts[1:])):
            L = max(1, int(max(abs(bx - ax), abs(by - ay)) * 2))
            for t in range(L + 1):
                x, y = min(W - 1, int(ax + (bx - ax) * t / L)), min(H - 1, max(0, int(ay + (by - ay) * t / L))); o[y, x] = SHADE if (j + t / L) / tot > .72 else np.array((217, 186, 150), np.uint8)
    body = poly([(252, 54), (264, 80), (290, 95), (302, 120), (330, 152), (358, 175), (374, 215), (358, 252), (330, 285), (292, 312), (286, 330), (283, 420), (277, 530), (274, 610), (268, 726), (254, 726), (248, 610), (244, 420), (238, 300), (232, 252), (198, 218), (178, 190), (183, 155), (200, 130), (205, 105), (235, 88), (246, 70)], k, W, H, x0, y0)
    cx, tip = int((252 - x0) * k), int(np.nonzero(body.any(1))[0][0])
    if n >= 32: body[max(0, tip - 2):tip + 1, cx] = True   # 尖的殼頂
    yy, xx = np.nonzero(body)
    for y, x in zip(yy, xx):
        px, py = (x + .5) / k + x0, (y + .5) / k + y0; c = MID if px < 300 else TAN
        if px < 235 and py < 260: c = LIT
        slope = py - (px - 250) * .22
        if any(abs(slope - q) < 9 for q in (96, 130)): c = SHADE if px > 235 else TAN            # 縫合線
        elif 135 < slope < 230 and px < 262 and int(slope / 21) % 2: c = TAN   # 螺肋
        if ((px - 262) / 24) ** 2 + ((py - 225) / 62) ** 2 < 1: c = LIT        # 白色的內唇
        if ((px - 303) / 31) ** 2 + ((py - 238) / 56) ** 2 < 1: c = SHADE if px > 300 else LINE
        if py > 320: c = MID if px < 257 else LIT if px < 266 else TAN
        o[y, x] = c
    m = np.zeros((H + 2, W + 2), bool); m[1:-1, 1:-1] = body; edge = body & ~(m[:-2, 1:-1] & m[2:, 1:-1] & m[1:-1, :-2] & m[1:-1, 2:])
    ys = (np.arange(H) + .5) / k + y0; edge[ys > 320] &= (np.arange(W) + .5) / k + x0 > 268   # 水管溝太細，只描右邊
    o[edge] = LINE
    c, top = int((262 - x0) * k), int(20 * n / 48)   # 水管溝：上半寬一點，下半一路細到底，右邊一條暗線
    for y in range(top, H):
        o[y][np.nonzero(body[y])[0]] = MAG; o[y, c] = LIT; o[y, c + 1] = SHADE
        if y < H * .62: o[y, c - 1] = MID
    o[H - 1, c] = SHADE; o[H - 1, c + 1] = MAG
    return o

def tusk(n):
    """大象牙貝（NMR 51007、75954）：很細長，長度約是粗端的十倍，只有一點點彎。"""
    o = np.full((n, n, 3), MAG, np.uint8); q = n / 48; A, B = np.array((1.5, 45.5)) * q, np.array((44, 4.2)) * q; C = (A + B) / 2 + np.array((-.70, -.72)) * 7 * q
    t = np.linspace(0, 1, 400)[:, None]; cur = (1 - t) ** 2 * A + 2 * t * (1 - t) * C + t * t * B; d = np.gradient(cur, axis=0); d /= np.linalg.norm(d, axis=1)[:, None]; m = np.zeros((n, n), bool)
    for y in range(n):
        for x in range(n):
            v = np.array((x + .5, y + .5)) - cur; i = (v ** 2).sum(1).argmin(); u = i / 399; r = (1.35 + 2.75 * u ** .8) * q; s = v[i] @ np.array((-d[i][1], d[i][0])); a = v[i] @ d[i]
            if abs(s) > r or abs(a) > .8: continue
            m[y, x] = True; w = s / r; c = LIT if w < -.35 else MID if w < .1 else TAN if w < .55 else SHADE
            if int(u * 40) in (11, 20, 28, 34) and w < .55: c = TAN              # 淡的橫色帶
            o[y, x] = c
    o = outline(o, m)
    e = [(y, x) for y in range(n) for x in range(n) if m[y, x] and ((np.array((x + .5, y + .5)) - B) @ d[-1] / (1.5 * q)) ** 2 + ((np.array((x + .5, y + .5)) - B) @ np.array((-d[-1][1], d[-1][0])) / (2.9 * q)) ** 2 < 1]
    for y, x in e: o[y, x] = LINE                                                 # 粗端的開口
    return o

def pinna(a, n):
    """雙色江珧蛤（NMR 3211）：長是寬的兩倍多，一邊幾乎直、另一邊鼓出來，寬的那頭斜斜截掉。花紋沿用 Gemini 的圖，逐列拉到標本的輪廓。"""
    prof = [(90, 392, 418), (95, 376, 440), (105, 362, 446), (120, 355, 446), (140, 347, 444), (160, 336, 442), (175, 332, 440), (188, 333, 438), (196, 340, 436), (206, 350, 434), (220, 359, 430), (240, 367, 425), (260, 375, 419), (280, 381, 414), (300, 387, 409), (320, 392, 404), (331, 395, 401)]
    k = (n - 2) / 241; H, W = n - 2, round(115 * k) + 1; l, r = rows(prof, k, 90, H); o = np.full((H, W, 3), MAG, np.uint8); m = np.zeros((H, W), bool); fg = ~key_mask(a)
    for y in range(H):
        sy = min(a.shape[0] - 2, 1 + int(y / H * (a.shape[0] - 2))); xs = np.nonzero(fg[sy])[0]; x1, x2 = xs[0] + 1, max(xs[0] + 1, xs[-1] - 1)
        for x in range(W):
            px = (x + .5) / k + 331.5
            if l[y] - 1 <= px <= r[y] + 1: m[y, x] = True; o[y, x] = a[sy, int(round(x1 + (px - l[y]) / (r[y] - l[y]) * (x2 - x1))) if x2 > x1 else x1]
    f = o[m].astype(float) * (.95, .87, .84); o[m] = np.clip(f, 0, 255).astype(np.uint8); return outline(o, m)

def tegil(n):
    """泥蚶（NMR 45636、UF 296899）：殼頂是寬圓的一大塊，兩旁露出直的鉸合線和肩角；約 19 條粗肋，肋上一顆顆突起。"""
    prof = [(38, 268, 332), (44, 246, 350), (55, 228, 366), (72, 211, 382), (92, 199, 398), (110, 190, 408), (127, 183, 413), (128, 146, 452), (150, 122, 459), (180, 107, 470), (210, 97, 476), (250, 92, 479), (290, 109, 470), (320, 136, 446), (350, 181, 409), (370, 225, 366), (382, 268, 322)]
    k = (n - 3) / 388; W, H = n - 3, round(345 * k); l, r = rows(prof, k, 38, H); o = np.full((H, W, 3), MAG, np.uint8); m = np.zeros((H, W), bool)
    for y in range(H):
        py = (y + .5) / k + 38; dome = py < 128
        for x in range(W):
            px = (x + .5) / k + 92
            if not l[y] <= px <= r[y]: continue
            m[y, x] = True; mid = 297; half = np.interp(py, (38, 128, 180, 250, 382), (105, 155, 185, 200, 215)); u = (px - mid) / half   # 肋從殼頂往下張開
            g = (u * 9.5 + .5) % 1; rib = abs(g - .5) < .32; far = np.hypot((px - mid) * .8, py - 20) / 15; c = np.array((214, 185, 148), np.uint8) if u > .35 else MID
            if not rib: c = np.array((176, 139, 110), np.uint8) if u > .3 else np.array((190, 154, 121), np.uint8)
            elif int(far * 1.25 + int(u * 9.5 + 50) % 2 * 1.5) % 3 == 0: c = LIT if u < .55 else MID                      # 突起
            if not dome and py < 175 and abs(px - mid) > np.interp(py, (128, 175), (118, 175)): c = SHADE if px > mid else TAN   # 肩角
            o[y, x] = c
    return outline(o, m)

def callus(a):
    """麥氏楊桃螺（NMR 82889）：白色滑層蓋到殼的左下緣，下半看不到格子紋；外唇內側一排齒。"""
    a = a.copy(); fg = ~key_mask(a); p = np.pad(fg, 1); inner = fg & p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:]
    for y in range(14, 40):
        for x in range(0, 13):
            if inner[y, x] and x >= np.interp(y, (14, 20, 25), (10, 6.5, 0)): a[y, x] = (248, 243, 231) if x > np.interp(y, (22, 38), (4, 10)) + (y % 5 == 0) else (228, 215, 194)
    return a

def teeth(a, x0, y0, y1):
    """外唇內側的齒：沿著殼口的右緣，隔一格一顆深色的縫。"""
    a = a.copy(); lum = a.astype(int).sum(-1); fg = ~key_mask(a)
    for y in range(y0, y1, 2):
        xs = [x for x in range(x0, a.shape[1] - 2) if fg[y, x] and lum[y, x] < 560]; xs = [x for x in xs if x < a.shape[1] - 4 and lum[y, x + 1] > lum[y, x]]
        if xs: a[y, xs[-1] + 1] = (150, 122, 108)
    return a

if __name__ == '__main__': main()
