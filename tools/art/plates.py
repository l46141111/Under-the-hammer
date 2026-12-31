"""圖鑑名稱的標籤和緞帶：Gemini 原圖（洋紅底）→ 一格一像素、左右對稱、中間純色，輸出文字格子。
跑 python tools/art/plates.py 原圖.png 輸出.json。需要 pillow、numpy。"""
import json, sys
import numpy as np
from PIL import Image
CH = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'; P = 9.6
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int)
H, W = round(a.shape[0] / P), round(a.shape[1] / P)
g = np.array([[np.median(a[int(y * P + 3):int(y * P + 7), int(x * P + 3):int(x * P + 7)].reshape(-1, 3), 0) for x in range(W)] for y in range(H)]).astype(int)
bg = (g[..., 0] > 150) & (g[..., 2] > 150) & (g[..., 1] < 90)
rows = (~bg).any(1); cuts = []; s = None
for y in range(H + 1):
    on = y < H and rows[y]
    if on and s is None: s = y
    if not on and s is not None: cuts.append((s, y)); s = None
def clean(c, m):
    """相近的顏色併成一種（多的吃掉少的），沾到洋紅的換成最近的乾淨顏色"""
    from collections import Counter
    n = Counter(tuple(c[y, x]) for y, x in zip(*np.where(m))); dist = lambda p, q: sum(abs(i - j) for i, j in zip(p, q))
    pink = lambda p: p[2] > p[1] + 14
    keep = []
    for p, k in n.most_common():
        if k >= 6 and not pink(p) and all(dist(p, q) > 22 for q in keep): keep.append(p)
    d = c.copy()
    for y, x in zip(*np.where(m)): d[y, x] = min(keep, key=lambda q: dist(q, c[y, x]))
    return d

out = {}
for name, (y0, y1) in zip(('paper', 'brass', 'red', 'green'), cuts):
    m = ~bg[y0:y1]; xs = np.where(m.any(0))[0]; x0, x1 = xs[0], xs[-1] + 1; c = g[y0:y1, x0:x1].copy(); m = m[:, x0:x1]; n = c.shape[1]
    for x in range(n // 2): c[:, n - 1 - x] = c[:, x]; m[:, n - 1 - x] = m[:, x]      # 左右對稱
    c = clean(c, m)
    pal, r = [], []
    for y in range(c.shape[0]):
        t = ''
        for x in range(n):
            if not m[y, x]: t += '.'; continue
            h = '%02x%02x%02x' % tuple(c[y, x])
            if h not in pal: pal.append(h)
            t += CH[pal.index(h)]
        r.append(t)
    out[name] = {'p': pal, 'r': r}; print(name, n, c.shape[0]); print('\n'.join(r)); print(pal)
json.dump(out, open(sys.argv[2], 'w'))
