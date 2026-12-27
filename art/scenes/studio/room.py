#!/usr/bin/env python3
"""工作室的空房間：把 raw/room2.png 照粗像素重排，1 格＝1 個像素塊，輸出 raw/room-grid.png。
用法：python art/scenes/studio/room.py（之後再跑 sheet.py）
Gemini 畫的地板接縫是斜的，請它改了兩次都一樣，所以這裡只取它的顏色、木紋和木板，接縫自己排成直的。
牆的裂痕、木板的缺角都取自原圖；板子每片剛好 7 格寬，縮小才不會有粗有細。"""
from pathlib import Path
import numpy as np
from PIL import Image

HERE = Path(__file__).parent; a = np.asarray(Image.open(HERE / 'raw/room2.png').convert('RGB')).astype(np.float32)
W, H = 645, 112; rng = np.random.default_rng(12); out = np.zeros((H, W, 3), np.float32)
def box(x0, y0, x1, y1, w, h): return np.asarray(Image.fromarray(a.astype(np.uint8)).resize((w, h), Image.BOX, (x0, y0, x1, y1)), np.float32)
# 線腳：每一列一個顏色，列數照遊戲的版面
def band(y, rows):
    for k, s in enumerate(rows): out[y + k] = np.median(a[s, 600:900], 0)
band(0, [2, 10, 20, 27, 31]); band(51, [303, 308, 319]); band(72, [427, 433, 439, 448, 455, 460])
# 灰泥牆：一個底色，靠近天花板暗一階；裂痕照原圖，三道裂痕分開放
base = np.median(a[60:280, 500:900].reshape(-1, 3), 0); out[5:51] = base; out[5] = base * .86; out[6] = base * .95
def crack(sx, sy, w, h, x, y, flip=False):
    c = box(sx, sy, sx + w * 4.67, sy + h * 4.67, w, h); d = base.sum() - c.sum(-1); c = c[:, ::-1] if flip else c; d = d[:, ::-1] if flip else d
    out[y:y + h, x:x + w] = np.where(d[..., None] > 60, c, out[y:y + h, x:x + w])
crack(1004, 48, 14, 17, 176, 7); crack(243, 192, 18, 23, 335, 28); crack(1004, 48, 14, 17, 560, 7, True)
# 護牆板：原圖每片約 41.5 像素，逐片縮成 7 格
g = a[330:420].mean((0, 2)); cuts = [79, 121, 159, 201, 243, 285, 327, 369, 411, 453, 495, 537, 579, 621, 663, 705, 743, 784, 826, 868, 910, 952, 994, 1036, 1078, 1115, 1157, 1199, 1241, 1283, 1325, 1367, 1409, 1451]
boards = [box(x0 + 2, 322, x1 + 2, 424, 7, 18) for x0, x1 in zip(cuts, cuts[1:])]; last = -1
for x in range(0, W, 7):
    k = last
    while k == last: k = int(rng.integers(len(boards)))
    last = k; b = boards[k].copy(); b[:, -1] = np.median(b[:, -1], 0) * .82; out[54:72, x:x + 7] = b[:, :W - x]
# 地板：五排，越靠近越高；每片木板一個底色，加幾條短木紋，接縫是直的
tone = [np.array(c, np.float32) for c in [(176, 116, 64), (184, 124, 70), (168, 109, 60), (190, 130, 76), (172, 114, 66)]]; y = 78; prev = set()
for r, h in enumerate([5, 6, 7, 8, 8]):
    x = -int(rng.integers(10, 50)); last = -1; seams = set()
    while x < W:
        n = int(rng.integers(44, 82))
        while any(abs(x + n - s) < 12 for s in prev): n += 5   # 上下兩排的接縫錯開
        k = last
        while k == last: k = int(rng.integers(len(tone)))
        last = k; c = tone[k]; x0, x1 = max(0, x), min(W, x + n)
        if x1 > x0:
            out[y:y + h, x0:x1] = c; out[y, x0:x1] = c * 1.09
            for _ in range(int(rng.integers(3, 6))):
                L = int(rng.integers(4, 13)); gx = x + 3 + int(rng.integers(0, max(1, n - L - 6))); gy = y + 2 + int(rng.integers(0, h - 3)); out[gy, max(0, gx):max(0, min(W, gx + L))] = c * .87
            if rng.random() < .3:
                kx, ky = x + n // 2, y + h // 2
                if 2 < kx < W - 3: out[ky, kx - 1:kx + 2] = c * .7; out[ky - 1, kx] = c * .8
            if 0 <= x + n - 1 < W: out[y:y + h, x + n - 1] = c * .58
            for q in (x + 1, x + n - 3):   # 釘子
                if 0 <= q < W: out[y + h // 2, q] = c * .66
        x += n; seams.add(x)
    out[y + h - 1] = np.array([112, 68, 38]); prev = seams; y += h
out[78] *= .72; out[79] *= .88   # 踢腳板的影子
im = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)); im.resize((W * 2, H * 2), Image.NEAREST).save(HERE / 'raw/room-grid.png'); print('✓ raw/room-grid.png')
