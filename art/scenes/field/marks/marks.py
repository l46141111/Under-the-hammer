#!/usr/bin/env python3
"""岩塊上的小圖標：raw/a.png、b.png（Gemini，一格 9 像素）→ src/assets/48o-岩塊小圖標.js。
每個圖標先去掉外框，縮到「寬」欄的格數，再補一圈一格的深色框，存成明暗 0 到 9 的字串（. 是空的）。
顏色在遊戲裡照岩石上，所以只留明暗。用法：python3 art/scenes/field/marks/marks.py"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image
D = Path(__file__).parent; ROOT = D.parents[3]
# 名字和長邊的格數（含框）。None 是不用的
A = [['shell', 14], ['cone', 19], ['urchin', 16], ['ammo', 17], ['tooth', 13], ['belem', 17], ['tusk', 18], ['bone', 18],
     ['antler', 19], ['vert', 19], ['ear', 14], ['disc', 14], None, ['molar', 12], ['scales', 16], ['plate', 14]]
B = [['trilo', 15], ['agno', 12], ['crab', 17], None, ['insect', 18], ['crinoid', 16], ['star', 20], ['spine', 16],
     ['burrow', 17], ['oyster', 15], ['crystal', 14], ['cluster', 15], ['garnet', 10], ['rose', 15], ['nodule', 14], ['vein', 15]]
# 第三張照標本照片重畫，同名的蓋掉前面的
C = [['crinoid', 18], ['ear', 17], ['scales', 18], ['cera', 16], ['burrow', 19], ['spine', 18], ['cidaris', 16], ['heart', 15],
     ['crab', 23], ['vert', 21], ['molar', 15], ['insect', 24], ['lozenge', 18], ['leaf', 20], None, None]
# 已經對照過標本、Wei 放行的化石圖，直接縮小
OK = [['fossils', 'deer', 'antler', 21], ['fossils', 'elrathia', 'trilo', 18], ['fossils', 'sharktooth', 'tooth', 15]] + [
    ['fossils-hengchun', k, k, n] for k, n in (('bonnet', 16), ('morum', 16), ('pecten', 16), ('pinna', 18), ('tegil', 15), ('turfil', 20), ('tusk', 18))]

def grid(f):
    a = np.asarray(Image.open(D / 'raw' / f).convert('RGB')).astype(int); h, w = a.shape[0] // 9, a.shape[1] // 9
    c = np.zeros((h, w, 3))
    for j in range(h):
        for i in range(w): c[j, i] = np.median(a[j * 9 + 2:j * 9 + 7, i * 9 + 2:i * 9 + 7].reshape(-1, 3), 0)
    m = np.minimum(c[..., 0], c[..., 2]) - c[..., 1] < 100
    return c @ [.3, .59, .11] / 255, m

BIG = 1.55   # 遊戲裡只露出四成多，所以整件畫大一點，露出來的部分才跟以前一樣大
def one(L, m, name, n):
    n = round(n * BIG)
    ys, xs = np.where(m); L = L[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; m = m[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    if name == 'crab':   # 化石的螯不會舉著：拿掉舉起來的部分；甲殼上的笑臉也拿掉
        if m.shape[1] > 22: m = m.copy(); m[:6] = False; m[6:9, :5] = False; m[6:9, -5:] = False; ys = np.where(m)[0]; L = L[ys.min():]; m = m[ys.min():]
        h, w = m.shape; z = L[h * 4 // 10:h * 7 // 10, w * 3 // 10:w * 7 // 10]; z[z < np.median(z)] = np.median(z)
    n = min(n, max(m.shape)); h, w = m.shape; p = np.pad(m, 1); q = p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:]
    core = m & q; thin = m & ~core                       # 外框；細的地方去掉框就沒了，留一半
    k = n / max(h, w); H, W = max(1, round(h * k)), max(1, round(w * k)); wt = np.where(core, 1., np.where(thin, .12, 0))
    fit = lambda x: np.asarray(Image.fromarray(x.astype('f4')).resize((W, H), Image.BOX))
    cov = fit(m * 1.); s = fit(wt); v = np.where(s > .01, fit(L * wt) / np.maximum(s, .01), 0); ok = cov > .5
    q = np.pad(ok, 1); near = sum(q[1 + a:H + 1 + a, 1 + b:W + 1 + b].astype(int) for a in (-1, 0, 1) for b in (-1, 0, 1)); ok = ok & (near > 1)   # 落單的雜點
    if name in ('antler', 'tusk'):   # 太細，去掉框就沒了：框加在外面
        ok = np.pad(ok, 1); v = np.pad(v, 1); H, W = ok.shape; c0 = ok; q = np.pad(ok, 1); ok = q[1:-1, 1:-1] | q[:-2, 1:-1] | q[2:, 1:-1] | q[1:-1, :-2] | q[1:-1, 2:]
    if name == 'tooth':   # 縮小後牙尖會變鈍：齒冠照真鯊上顎齒的三角形重修，兩側微微內凹、尖端是尖的
        c = (W - 1) / 2
        for j in range(int(H * .75)):
            for i in range(W): ok[j, i] = abs(i - c) <= .6 + 9 * (j / (H * .75)) ** 1.25
    p = np.pad(ok, 1); inn = p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:]
    if name in ('antler', 'tusk'): inn = c0
    # 縮小後紋路會變淡：跟旁邊比，深的更深、淺的更淺，再拉滿明暗
    if inn.any():
        m0 = np.where(inn, v, v[inn].mean()); q = np.pad(m0, 1, 'edge'); near = sum(q[1 + a:H + 1 + a, 1 + b:W + 1 + b] for a in (-1, 0, 1) for b in (-1, 0, 1)) / 9
        v = m0 + (m0 - near) * .9; lo, hi = np.percentile(v[inn], 6), np.percentile(v[inn], 94); v = np.clip((v - lo) / max(hi - lo, .02), 0, 1)
    if name == 'antler':   # 角枝細，只剩暗邊會像一截樹根：亮面整條提亮，下緣留一道暗
        q = np.pad(c0, 1); low = c0 & ~q[2:, 1:-1]; v = np.where(low, .35, .6 + .4 * v)
    if name == 'urchin':   # 五片花瓣縮小後看不清楚，照原圖的位置描一次
        for j in range(H):
            for i in range(W):
                x, y = i - (W - 1) / 2, j - (H - 1) / 2; r = np.hypot(x, y) * 16 / W; d = (np.arctan2(x, -y) + np.pi / 5) % (np.pi * .4) - np.pi / 5
                v[j, i] = .1 if 1.8 < r < 5.6 and abs(r * np.sin(d)) < .75 else .95 if x + y < -5 else .72 if x + y < 5 else .5
    if name == 'rose': v = np.where(fit((L < .3) * core * 1.) > .3, 0, .35 + .65 * v)   # 粉紅底上的黑色錳紋
    if name == 'trilo':   # 頭、胸、尾分開：中軸鼓起來，兩側的肋節往外下方斜，一節一道溝
        for j in range(H):
            for i in range(W):
                x = i - (W - 1) / 2; ax = abs(x); a = j / H; axis = W * .1; lit = .95 if x < -axis * .3 else .78 if x < axis else .6
                if a < .3: v[j, i] = lit if ax < axis + .5 else .1 if ax < axis + 1.5 else .7 if x < 0 else .52
                elif a < .33: v[j, i] = .05
                else: s = j if ax < axis else j - (ax - axis) * .4; v[j, i] = .08 if abs(ax - axis - .5) < .5 else .2 if int(s) % 3 == 0 else lit if ax < axis else .74 if x < 0 else .55
    if name == 'tooth':   # 齒冠是亮面，中間鼓、兩側暗；邊緣一深一淺是鋸齒
        for j in range(H):
            r = np.where(ok[j])[0]
            for i in r:
                f = (i - r[0]) / max(1, r[-1] - r[0]); v[j, i] = .95 if .2 < f < .45 else .75 if f <= .2 else .62 if f < .75 else .42
                if j < H * .75 and i in (r[0], r[-1]): inn[j, i] = j % 2 == 0; v[j, i] = .5
                if j >= H * .75: v[j, i] *= .55
    if name == 'lozenge': v[:] = [[.95 if i == W // 2 else .1 if i == W // 2 + 1 else .66 if i < W // 2 else .45 for i in range(W)]] * H   # 中間一道直稜
    if name == 'lunule':   # 孔盾海膽：花瓣短，花瓣外面還有五個透孔（科博館標本 F034464）
        for j in range(H):
            for i in range(W):
                x, y = i - (W - 1) / 2, j - (H - 1) / 2; r = np.hypot(x, y) * 18 / W; d = (np.arctan2(x, -y) + np.pi / 5) % (np.pi * .4) - np.pi / 5; e = abs(r * np.sin(d))
                v[j, i] = 0 if 4.6 < r < 6.7 and e < .75 else .35 if .8 < r < 3.7 and e < .7 else .95 if x + y < -5 else .75 if x + y < 5 else .55
    return [''.join('.' if not ok[j, i] else str(int(round((2.4 + 6.6 * v[j, i] if name != 'rose' or v[j, i] else 0) if inn[j, i] else 1 if name != 'rose' else 0))) for i in range(W)) for j in range(H)]

out = {}
for f, T in (('a.png', A), ('b.png', B), ('c.png', C)):
    L, m = grid(f)
    for i, t in enumerate(T):
        if not t: continue
        r, c = divmod(i, 4); s = np.s_[r * 24:(r + 1) * 24, c * 32:(c + 1) * 32]; out[t[0]] = one(L[s].copy(), m[s].copy(), *t)
L, m = grid('a.png'); out['lunule'] = one(L[:24, 64:96].copy(), m[:24, 64:96].copy(), 'lunule', 18)
for d, f, k, n in OK:
    a = np.asarray(Image.open(ROOT / f'art/scenes/{d}/out/{f}-32.png').convert('RGBA')).astype(float); out[k] = one(a[..., :3] @ [.3, .59, .11] / 255, a[..., 3] > 127, k, n)
# 兩種骨螺：刺只有一格寬，再縮就沒了，直接用 32 格那張（恆春，Wei 2026/12/30 放行）
for k in ('murex', 'murexl'):
    a = np.asarray(Image.open(ROOT / f'art/scenes/fossils-hengchun/out/{k}-32.png').convert('RGBA')).astype(float); m = a[..., 3] > 127; lu = a[..., :3] @ [.3, .59, .11]; lo, hi = np.percentile(lu[m], [4, 96])
    ys, xs = np.where(m); out[k] = [''.join(str(int(round(1 + 8 * np.clip((lu[j, i] - lo) / (hi - lo), 0, 1)))) if m[j, i] else '.' for i in range(xs.min(), xs.max() + 1)) for j in range(ys.min(), ys.max() + 1)]
# 鱟直接用 Wei 放行的那張化石圖縮小
a = np.asarray(Image.open(ROOT / 'art/scenes/fossils/out/mesolim-32.png').convert('RGBA')).astype(float)
a = a[1:29, 8:25]; lu = a[..., :3] @ [.3, .59, .11] / 255
out['rim'] = one(lu, lu < .62, 'rim', 21)   # 只要深色的鱟，不要石板
p = ROOT / 'src/assets/48o-岩塊小圖標.js'
p.write_text('// 岩塊上的小圖標（Gemini 畫，art/scenes/field/marks/marks.py 產生，不要手改）：0 到 9 是明暗，. 是空的\nconst MOT_ART=' + json.dumps({k: '/'.join(v) for k, v in out.items()}, ensure_ascii=False, separators=(',', ':')).replace('","', '",\n"') + ';\n', encoding='utf8')
S = Image.new('RGB', (8 * 32, 6 * 32), (128, 112, 88)); q = S.load()
for n, (k, g) in enumerate(out.items()):
    for j, r in enumerate(g):
        for i, ch in enumerate(r):
            X, Y = n % 8 * 32 + 2 + i, n // 8 * 32 + 2 + j
            if ch != '.' and X < S.width and Y < S.height: t = int(ch) / 9; q[X, Y] = tuple(int(a + (b - a) * t) for a, b in ((60, 215), (50, 200), (40, 170)))
S.resize((1536, 1152), 0).save('/tmp/ab.png'); print(p.stat().st_size)
