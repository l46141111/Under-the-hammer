#!/usr/bin/env python3
"""剖開岩塊的舞台：牆、燈、工具架、層架、工作台、沙袋排成一張 112×106 的背景（1 像素＝1 格，跟標本圖一樣粗），寫進 src/assets/54a 的 wall。
用法：python art/scenes/split/stage.py。原圖 raw/stage-parts.png 不進 git，備份在專案檔案 scenes-raw/split/。
規矩：正中間（x 27～85）只有牆和光，標本和石塊後面不放東西；兩邊的東西壓暗。沙袋左右對稱、對 x＝56。"""
import base64, io, re, sys
from pathlib import Path
import numpy as np
from PIL import Image
HERE = Path(__file__).resolve().parent; ROOT = HERE.parents[2]; sys.path.insert(0, str(ROOT / 'tools/art'))
from sheet import components, crisp, defringe, key_mask, reading_order, shrink
W, H, T = 112, 106, 10   # T：畫面最上面多留的 10 列；底下的 y 都是演出的座標
src = np.asarray(Image.open(HERE / 'raw/stage-parts.png').convert('RGB')); fg = ~key_mask(src); clean = defringe(src, ~fg, 6)
box = dict(zip(['rack', 'shelf', 'lamp', 'vise', 'bench', 'bag'], sorted([b for b in components(fg, 4) if (b[2] - b[0]) * (b[3] - b[1]) > 3000], key=lambda b: (b[1] > 432, b[0]))))
out = np.zeros((H, W, 3), np.float32); rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32); rng = np.random.default_rng(4)
def part(name, w, h, y0=0, y1=1):
    a, b, c, d = box[name]; n = d - b; s = np.s_[b + int(n * y0):b + int(n * y1), a:c]; p, m = shrink(clean[s], fg[s].astype(np.float32), w, h); return crisp(p, m, .5).astype(np.float32), m
def put(p, m, x, y, k=1.0, cool=0):
    y += T
    for j in range(p.shape[0]):
        for i in range(p.shape[1]):
            if m[j, i] and 0 <= y + j < H and 0 <= x + i < W: out[y + j, x + i] = p[j, i] * k * (1 - cool) + rgb('#1B2A2C') * cool
# 燈光照到多亮：離燈越遠越暗，分四階，差得很少；不畫成一束束的光（Wei 不喜歡）
yy, xx = np.mgrid[0:H, 0:W]; d = np.hypot((xx - 55.5) / 1.05, yy - T + 4); lv = np.select([d < 27, d < 44, d < 60, d < 78], [4, 3, 2, 1], 0)
# 牆：灰綠的灰泥，光裡偏暖；下半截是深色木板，上緣一條木條
wall = [rgb(c) for c in ('#1F2C2D', '#253433', '#2C3C39', '#344540', '#3D4D45')]
for k in range(5): out[lv == k] = wall[k]
for x, y in ((21, -9), (21, -8), (22, -7), (22, -6), (23, -5), (22, -4), (21, -3), (24, -4), (25, -3), (90, 46), (91, 47), (91, 48), (92, 49), (92, 50), (90, 49), (89, 50)): out[T + y, x] *= .72   # 兩道裂痕，都在角落
wood = [rgb(c) for c in ('#1C1917', '#241E1A', '#2C241D', '#352A20', '#3C2F22')]; R = 53
for x in range(W):
    for y in range(R + 3, 71):
        k = lv[T + 40, x]; b = (x + 3) // 8; c = wood[k] * (1 + .05 * ((b * 5) % 3 - 1)); out[T + y, x] = c * .6 if (x + 3) % 8 == 0 else c * 1.12 if (x + 3) % 8 == 1 else c
    for j, m in enumerate((1.75, 1.35, .75)): out[T + R + j, x] = wood[lv[T + 40, x]] * m
out[T + 69:T + 71] *= .7
# 兩邊的東西：壓暗，讓中間最清楚
put(*part('rack', 34, 21), -10, 16, .68, .1); put(*part('shelf', 30, 32), 88, 10, .66, .1)
# 工作台：三片木板的桌面到 y 91，最下面是桌緣；中間被燈照到，兩邊暗
a, b, c, d = box['bench']; x0, x1 = a + 82, c - 82; n = d - b
top = np.asarray(Image.fromarray(clean).resize((W, 21), Image.BOX, (x0, b + 4, x1, b + n * .585)), np.float32); edge = np.asarray(Image.fromarray(clean).resize((W, 4), Image.BOX, (x0, b + n * .585, x1, b + n * .72)), np.float32)
bench = crisp(np.vstack([top, edge]), np.ones((25, W), bool), .5).astype(np.float32)
q = np.abs(np.arange(W) - 55.5) / 56; shade = np.select([q < .5, q < .74, q < .9], [.8, .72, .64], .57); out[T + 71:] = bench * shade[None, :, None]; out[T + 71] *= .6; out[T + 72] *= .82
put(*part('vise', 28, 21), -10, 57, 1.05)
# 沙袋：左右對稱，中央被壓下去，兩端收圓；從四個角往中間有皺褶
bag = [rgb(c) for c in ('#D6C59C', '#BFAC80', '#AA976B', '#8C7952', '#5C4A32')]
for i in range(62):
    u = abs(i - 30.5) / 31; a = 75 + round(1.6 * (1 - min(1, u * u * 2.4))) + (u > .86) + (u > .92) + 2 * (u > .97); e = 85 - (u > .9) - (u > .95) - (u > .98); n = min(i, 61 - i)
    for y in range(a, e + 1):
        k = 0 if y == a else 4 if y == e else 3 if y >= e - 2 else 2 if y > 80 or (n * 3 + y * 5) % 11 == 0 else 1
        if 2 < n < 13 and y in (78 + n // 5, 83 - n // 6): k = min(3, k + 1)   # 皺褶
        out[T + y, 25 + i] = bag[k]
    out[T + e + 1, 25 + i] *= .5
for x, s2 in ((24, 1), (87, -1)): out[T + 77, x] = out[T + 78, x + s2] = bag[0]; out[T + 82, x] = out[T + 82, x + s2] = bag[3]   # 四個小角
# 燈：正中間，燈泡在底下露一點
p, m = part('lamp', 27, 10, .48, 1); put(p, m, 42, -10)
im = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).quantize(96, Image.Quantize.MEDIANCUT, kmeans=4, dither=Image.Dither.NONE); im.save(HERE / 'stage.png')
buf = io.BytesIO(); im.save(buf, 'PNG', optimize=True); f = next((ROOT / 'src/assets').glob('54a-*.js')); s = f.read_text('utf8')
s, n = re.subn(r'wall:(["\'])[^"\']*\1', lambda m: f'wall:{m[1]}data:image/png;base64,{base64.b64encode(buf.getvalue()).decode()}{m[1]}', s); assert n == 1; f.write_text(s, 'utf8'); print('✓ stage.png', len(buf.getvalue()), 'bytes')
