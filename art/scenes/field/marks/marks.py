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
     ['antler', 19], ['vert', 19], ['ear', 14], ['disc', 14], ['fang', 14], ['molar', 12], ['scales', 16], ['plate', 14]]
B = [['trilo', 15], ['agno', 12], ['crab', 17], None, ['insect', 18], ['crinoid', 16], ['star', 20], ['spine', 16],
     ['burrow', 17], ['oyster', 15], ['crystal', 14], ['cluster', 15], ['garnet', 10], ['rose', 13], ['nodule', 14], ['vein', 15]]

def grid(f):
    a = np.asarray(Image.open(D / 'raw' / f).convert('RGB')).astype(int); h, w = a.shape[0] // 9, a.shape[1] // 9
    c = np.zeros((h, w, 3))
    for j in range(h):
        for i in range(w): c[j, i] = np.median(a[j * 9 + 2:j * 9 + 7, i * 9 + 2:i * 9 + 7].reshape(-1, 3), 0)
    m = np.minimum(c[..., 0], c[..., 2]) - c[..., 1] < 100
    return c @ [.3, .59, .11] / 255, m

def one(L, m, name, n):
    ys, xs = np.where(m); L = L[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; m = m[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    if name == 'crab':   # 甲殼上的笑臉拿掉
        h, w = m.shape; z = L[h * 4 // 10:h * 7 // 10, w * 3 // 10:w * 7 // 10]; z[z < np.median(z)] = np.median(z)
    h, w = m.shape; p = np.pad(m, 1); q = p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:]
    core = m & q; thin = m & ~core                       # 外框；細的地方去掉框就沒了，留一半
    k = n / max(h, w); H, W = max(1, round(h * k)), max(1, round(w * k)); wt = np.where(core, 1., np.where(thin, .12, 0))
    fit = lambda x: np.asarray(Image.fromarray(x.astype('f4')).resize((W, H), Image.BOX))
    cov = fit(m * 1.); s = fit(wt); v = np.where(s > .01, fit(L * wt) / np.maximum(s, .01), 0); ok = cov > .5
    q = np.pad(ok, 1); near = sum(q[1 + a:H + 1 + a, 1 + b:W + 1 + b].astype(int) for a in (-1, 0, 1) for b in (-1, 0, 1)); ok = ok & (near > 1)   # 落單的雜點
    p = np.pad(ok, 1); inn = p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:]
    # 縮小後紋路會變淡：跟旁邊比，深的更深、淺的更淺，再拉滿明暗
    if inn.any():
        m0 = np.where(inn, v, v[inn].mean()); q = np.pad(m0, 1, 'edge'); near = sum(q[1 + a:H + 1 + a, 1 + b:W + 1 + b] for a in (-1, 0, 1) for b in (-1, 0, 1)) / 9
        v = m0 + (m0 - near) * .9; lo, hi = np.percentile(v[inn], 6), np.percentile(v[inn], 94); v = np.clip((v - lo) / max(hi - lo, .02), 0, 1)
    if name == 'urchin':   # 五片花瓣縮小後看不清楚，照原圖的位置描一次
        for j in range(H):
            for i in range(W):
                x, y = i - (W - 1) / 2, j - (H - 1) / 2; r = np.hypot(x, y); d = (np.arctan2(x, -y) + np.pi / 5) % (np.pi * .4) - np.pi / 5
                v[j, i] = .1 if 1.8 < r < 5.6 and abs(r * np.sin(d)) < .75 else .95 if x + y < -5 else .72 if x + y < 5 else .5
    return [''.join('.' if not ok[j, i] else str(int(round(2.4 + 6.6 * v[j, i] if inn[j, i] else 1))) for i in range(W)) for j in range(H)]

out = {}
for f, T in (('a.png', A), ('b.png', B)):
    L, m = grid(f)
    for i, t in enumerate(T):
        if not t: continue
        r, c = divmod(i, 4); s = np.s_[r * 24:(r + 1) * 24, c * 32:(c + 1) * 32]; out[t[0]] = one(L[s].copy(), m[s].copy(), *t)
# 鱟直接用 Wei 放行的那張化石圖縮小
a = np.asarray(Image.open(ROOT / 'art/scenes/fossils/out/mesolim-32.png').convert('RGBA')).astype(float)
a = a[1:29, 8:25]; lu = a[..., :3] @ [.3, .59, .11] / 255
out['rim'] = one(lu, lu < .62, 'rim', 21)   # 只要深色的鱟，不要石板
p = ROOT / 'src/assets/48o-岩塊小圖標.js'
p.write_text('// 岩塊上的小圖標（Gemini 畫，art/scenes/field/marks/marks.py 產生，不要手改）：0 到 9 是明暗，. 是空的\nconst MOT_ART=' + json.dumps({k: '/'.join(v) for k, v in out.items()}, ensure_ascii=False, separators=(',', ':')).replace('","', '",\n"') + ';\n', encoding='utf8')
S = Image.new('RGB', (8 * 24, 4 * 23), (128, 112, 88)); q = S.load()
for n, (k, g) in enumerate(out.items()):
    for j, r in enumerate(g):
        for i, ch in enumerate(r):
            X, Y = n % 8 * 24 + 2 + i, n // 8 * 23 + 2 + j
            if ch != '.': t = int(ch) / 9; q[X, Y] = tuple(int(a + (b - a) * t) for a, b in ((60, 215), (50, 200), (40, 170)))
S.resize((1536, 736), 0).save('/tmp/ab.png'); print(p.stat().st_size)
