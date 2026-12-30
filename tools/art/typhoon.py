#!/usr/bin/env python3
"""颱風圖示：把真的衛星照片變成 80×80 的亮度表，遊戲轉著它畫出 40 格的颱風。需要 pillow、numpy。
用法：python tools/art/typhoon.py [preview.png]　輸出 src/assets/48q-颱風雲圖.js
照片：NASA Earth Observatory，2016/7/7 尼伯特颱風在台灣東南方（公有領域），https://science.nasa.gov/earth/earth-observatory/typhoon-nepartak-88331/"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
ROOT = Path(__file__).resolve().parents[2]
EYE, HALF, N = (417, 364), 318, 80   # 颱風眼在照片的哪裡、取多大、亮度表幾格

im = Image.open(ROOT / 'art/scenes/icons/raw/typhoon-nepartak-nasa.png').convert('RGB').filter(ImageFilter.MedianFilter(7))   # 去掉海岸線和字
a = np.asarray(im).astype(float); lum = a.min(2)   # 陸地是綠的、海是藍的，最小的色版只剩雲
blur = lambda z, r: np.asarray(Image.fromarray(np.clip(z, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(float)
yy, xx = np.mgrid[0:720, 0:720]; r = np.hypot(xx - EYE[0], yy - EYE[1])
core = np.clip(1 - r / 230, 0, 1)
v = blur(lum, 3); v = v + (v - blur(lum, 22)) * (1.2 + 4.6 * core) - 14 * core   # 中間幾乎全白，把一圈圈的雲紋拉出來
v -= np.clip(r - 215, 0, None) * .95   # 只留颱風本體，遠的零碎雲淡掉
box = (EYE[0] - HALF, EYE[1] - HALF, EYE[0] + HALF, EYE[1] + HALF)
g = np.asarray(Image.fromarray(np.clip(v, 0, 255).astype(np.uint8)).crop(box).resize((N, N), Image.BOX)).astype(float)
lv = np.clip(np.round(g / 255 * 15), 0, 15).astype(int)
seen = np.zeros((N, N), bool)   # 離本體很遠、不到 40 格的小碎雲拿掉，縮小才不會變雜點
for y0, x0 in zip(*np.nonzero(lv >= 7)):
    if seen[y0, x0]: continue
    todo, part = [(y0, x0)], []; seen[y0, x0] = True
    while todo:
        y, x = todo.pop(); part.append((y, x))
        for q, p in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
            if 0 <= q < N and 0 <= p < N and lv[q, p] >= 7 and not seen[q, p]: seen[q, p] = True; todo.append((q, p))
    if len(part) < 40:
        for y, x in part: lv[y, x] = 3
(ROOT / 'src/assets/48q-颱風雲圖.js').write_text('// NASA 的尼伯特颱風衛星照片轉成的亮度（80×80，0–f），由 tools/art/typhoon.py 產生\nconst TYPHOON_LUM=' + repr(''.join('%x' % c for c in lv.ravel())) + ';\n', 'utf8')
if len(sys.argv) > 1: Image.fromarray((lv * 17).astype(np.uint8)).resize((480, 480), 0).save(sys.argv[1])
