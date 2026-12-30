#!/usr/bin/env python3
"""恆春四溝層的螺和貝：Gemini 的圖（洋紅底，一格 9 像素）→ 48、32、16 三種大小，存成遊戲讀的 src/assets/48m-恆春貝類圖.js。
用法：python tools/art/shells.py。特徵和提示詞在 art/scenes/fossils-hengchun/prompts.md。
48 格放得下的直接用，不縮；要縮的時候每一格取佔最多的顏色，不混色。象牙貝照真標本照片重畫；骨螺、江珧蛤、泥蚶用 Gemini 的圖，照標本修比例和細節。"""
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
    mx = max(cut('murex.png'), key=lambda a: a.size); raw = dict(zip(('tusk', 'pinna', 'pecten', 'tegil'), cut('sheet2.png')))
    pics['bonnet'] = teeth(pics['bonnet'], 18, 16, 37); pics['morum'] = teeth(callus(pics['morum']), 16, 14, 37)
    pics.update(tusk=tusk, pinna=pinna(raw['pinna']), pecten=raw['pecten'], tegil=tegil(raw['tegil']), murexl=lambda n, spines=True: murex(mx, n, 'murexl', spines), murex=lambda n, spines=True: murex(mx, n, 'murex', spines))
    out = ROOT / 'out'; out.mkdir(exist_ok=True); data = {}; sheet = Image.new('RGB', (4 * 300 + 12, 3 * 400 + 12), '#878E8F')
    for i, (n, a) in enumerate(pics.items()):
        data[n] = {}
        for z in (48, 32, 16):
            s = small(a, z) if not callable(a) else a(z) if z > 16 else small(a(48), z, .34) if n not in MUREX else a(16); g = icon(s, ~key_mask(s), z, 28 if z > 16 else 14, 1.05); data[n][z] = code(*g); p = picture(*g); p.save(out / f'{n}-{z}.png')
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

def pack(a, h, w):
    """縮成 h×w 格：每格取原圖那一塊裡佔最多的顏色，不混色，外圈描邊。"""
    H, W = a.shape[:2]; fg = ~key_mask(a); o = np.full((h, w, 3), MAG, np.uint8); lum = a.astype(int).sum(-1)
    for y in range(h):
        for x in range(w):
            ys, xs = slice(int(y * H / h), max(int(y * H / h) + 1, int((y + 1) * H / h))), slice(int(x * W / w), max(int(x * W / w) + 1, int((x + 1) * W / w))); m = fg[ys, xs]
            if m.mean() < .5: continue
            c = a[ys, xs][m].astype(int); k = c[c.sum(1) > 330]; c = k if len(k) >= len(c) * .4 else c; o[y, x] = c[abs(c - np.median(c, 0)).sum(1).argmin()]
    return outline(o, ~key_mask(o))

# 骨螺的刺：(根部, 中間往哪邊彎, 尖端, 根部多粗)，都是標本照片上的座標
MUREX = {
 # 長刺骨螺 M. tribulus：Wei 給的照片（螺宅，殼口面），主刺很長、根部粗、往上彎，長短交錯
 'murexl': dict(top=62, end=757, left=453, right=890, axis=621, body=(540, 752, 62, 335), canal=((335, 603, 662), (390, 605, 654), (510, 606, 638), (640, 604, 624), (757, 607, 621)), spines=[
   ((720, 203), (792, 168), (843, 53), 34), ((744, 258), (830, 284), (890, 248), 32), ((700, 318), (742, 368), (817, 381), 26), ((655, 377), (692, 389), (731, 407), 20), ((640, 447), (700, 454), (760, 464), 20), ((636, 510), (680, 518), (722, 524), 18), ((630, 580), (662, 584), (690, 591), 14),
   ((556, 158), (528, 122), (509, 64), 30), ((545, 208), (500, 214), (454, 196), 28), ((578, 248), (544, 274), (500, 294), 22), ((606, 346), (566, 346), (523, 348), 18), ((606, 398), (590, 400), (574, 407), 12), ((607, 455), (596, 456), (583, 462), 8), ((674, 142), (698, 112), (708, 64), 24)]),
 # 鉤刺骨螺 M. aduncospinosus：NMR 53742，刺短、像鉤子，管子上的刺也短
 'murex': dict(top=62, end=712, left=132, right=468, axis=281, body=(176, 416, 62, 375), canal=((370, 250, 312), (430, 254, 303), (510, 260, 298), (600, 265, 290), (712, 270, 289)), spines=[
   ((392, 252), (432, 243), (467, 226), 34), ((404, 318), (432, 336), (468, 341), 26), ((378, 342), (394, 362), (408, 378), 20), ((345, 366), (374, 402), (426, 427), 24), ((303, 430), (342, 440), (386, 446), 18), ((300, 475), (346, 483), (394, 492), 18), ((298, 522), (330, 530), (361, 539), 16), ((295, 574), (310, 577), (322, 583), 12),
   ((326, 188), (354, 178), (366, 157), 26), ((188, 190), (150, 168), (141, 131), 30), ((190, 238), (156, 250), (132, 246), 24), ((212, 282), (192, 306), (168, 327), 24), ((222, 148), (194, 142), (184, 129), 20), ((246, 122), (236, 112), (230, 101), 14), ((254, 384), (230, 390), (207, 400), 16), ((256, 428), (238, 432), (221, 439), 14), ((260, 475), (246, 480), (233, 487), 12)]),
}
def murex(a, n, which, spines=True):
    """螺體用 Gemini 畫的，縮到標本的比例；刺和水管溝照標本：根部粗、尖端細、微彎，水管溝末端沒有刺。"""
    M = MUREX[which]; k = (n - 1) / (M['end'] - M['top']); W = int((M['right'] - M['left']) * k) + 2; X, Y = lambda x: (x - M['left']) * k + .5, lambda y: (y - M['top']) * k
    fg = ~key_mask(a); er = fg.copy()
    for _ in range(3): p = np.pad(er, 1); er = p[1:-1, 1:-1] & p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:]
    body = er
    for _ in range(4): p = np.pad(body, 1); body = (p[1:-1, 1:-1] | p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]) & fg
    body[47:] = False; ys, xs = np.nonzero(body); b = a.copy(); b[~body] = MAG; b = b[:47, xs.min():xs.max() + 1]
    bx, bx1, by, by1 = M['body']; bw, bh = round((bx1 - bx) * k), round((by1 - by) * k); b = pack(b, bh, bw); o = np.full((n, W, 3), MAG, np.uint8); m = ~key_mask(b); x0 = round(X(bx))
    LI, MI, TI = (np.array(c, np.uint8) for c in ((244, 226, 196), (206, 170, 134), (146, 104, 82))); up = 8; yy, xx = (np.mgrid[0:n * up, 0:W * up] + .5) / up
    for p0, p1, p2, w in M['spines'] if spines else []:
        if n < 48 and np.hypot(p2[0] - p0[0], p2[1] - p0[1]) * k < 2: continue
        t = np.linspace(0, 1, 40)[:, None]; c = (1 - t) ** 2 * np.array(p0) + 2 * t * (1 - t) * np.array(p1) + t * t * np.array(p2); c = np.stack([X(c[:, 0]), Y(c[:, 1])], 1); cov = np.zeros(yy.shape, bool)
        for (cx, cy), f in zip(c, t[:, 0]): cov |= (xx - cx) ** 2 + (yy - cy) ** 2 < max(.3, w * k * .62 * (1 - f) ** .8) ** 2
        hit = cov.reshape(n, up, W, up).mean((1, 3)) > .42
        for cx, cy in c: hit[min(n - 1, max(0, int(cy))), min(W - 1, max(0, int(cx)))] = True      # 細的地方至少一格，不會斷
        for y, x in zip(*np.nonzero(hit)):
            f = ((c - (x + .5, y + .5)) ** 2).sum(1).argmin() / 39; low = f < .55 and not (y + 1 < n and hit[y + 1, x]) and y > 0 and hit[y - 1, x]
            o[y, x] = TI if f > .86 or low else MI if f > .62 else LI
    for y in range(n):                                                            # 水管溝：上面寬、往下收細，末端是光的
        q = np.array(M['canal'], float); py = y / k + M['top']
        if y < bh - 1: continue
        l, r = X(np.interp(py, q[:, 0], q[:, 1])), X(np.interp(py, q[:, 0], q[:, 2])); l, r = round(l if n > 16 else X(M['axis']) - .5), max(round(l) + (2 if n > 16 else 1), round(r) if n > 16 else 0)
        for x in range(l, min(r, W)): o[y, x] = TI if x == r - 1 or y == n - 1 else LI if x - l < (r - l) * .5 else MI
        if r - l > 3: o[y, l] = TI
    sp = ~key_mask(o); o[:bh, x0:x0 + bw][m] = b[m]
    for y, x in zip(*np.nonzero(m)):                                               # 刺和水管溝是從殼上長出來的，根部不留邊線
        if sp[y, x0 + x] and b[y, x].astype(int).sum() < 330: o[y, x0 + x] = LI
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

def pinna(a):
    """雙色江珧蛤：Gemini 的圖太寬短，照 UF 585225 改成長約是寬的兩倍：左右各收掉幾行，尖的那頭加長。花紋和顏色不動。"""
    h, w = a.shape[:2]; keep = [x for x in range(w) if x not in (5, 9, 17, 21)]; a = a[:, keep]
    ys = [y for y in range(h) for _ in range(2 if y in (18, 22, 26, 30, 33, 36) else 1)]; a = a[ys]; return outline(a.copy(), ~key_mask(a))

def tegil(a):
    """泥蚶：Gemini 的圖殼頂太尖。照 NMR 45636、UF 296899 把殼頂改寬圓，兩旁露出直的鉸合線和肩角；下半和花紋不動。"""
    h, w = a.shape[:2]; fg = ~key_mask(a); o = np.full((h, w, 3), MAG, np.uint8); m = np.zeros((h, w), bool); c = 20.5
    half = [4.5, 6.5, 8, 9, 10, 10.7, 11.3, 11.8]
    for y in range(h):
        xs = np.nonzero(fg[y])[0]; l, r = xs[0], xs[-1]
        if y >= 14: o[y, l:r + 1] = a[y, l:r + 1]; m[y, l:r + 1] = True; continue
        L, R = (c - half[y], c + half[y]) if y < 8 else (np.interp(y, (8, 14), (4.5, 1)), np.interp(y, (8, 14), (35, 38)))
        for x in range(int(round(L)), int(round(R)) + 1):
            if not 0 <= x < w: continue
            m[y, x] = True; u = (x - L) / (R - L); sx = int(round(l + 1 + u * (r - l - 2))); o[y, x] = a[y, min(max(sx, l + 1), r - 1)]
            if y >= 8 and abs(x - c) > 12.5 + (y - 8) * .9: o[y, x] = TAN if x < c else SHADE   # 肩角在殼頂的陰影裡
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
