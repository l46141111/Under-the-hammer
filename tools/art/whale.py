#!/usr/bin/env python3
"""頭溝的鬚鯨：照灰鯨骨架的側面照逐點量，畫成大型展台用的 192×72 文字格子（其他骨架是一半大，展示時才放大），寫回 src/logic/23-大型化石.js。
用法：python3 tools/art/whale.py（加 --show 只印出來）。照片和出處在 art/scenes/fossils-hengchun/whale.md。
頭在左邊。h 最亮、l 亮、m 中、d 暗、o 最暗；t 支架、s 底座。"""
import json, re, sys
from pathlib import Path
import numpy as np
W, H = 192, 72
g = [['.'] * W for _ in range(H)]
def put(x, y, c):
    x, y = int(round(x)), int(round(y))
    if 0 <= x < W and 0 <= y < H: g[y][x] = c
def curve(a, c, b, n=90): t = np.linspace(0, 1, n)[:, None]; return ((1 - t) ** 2 * np.array(a) + 2 * t * (1 - t) * np.array(c) + t * t * np.array(b)).tolist()
def seg(a, b, n=60): return curve(a, ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), b, n)
def stroke(pts, cs):
    """cs 由左到右（或由上到下）是這條線的每一格顏色。"""
    a, b = pts[0], pts[-1]; flat = abs(b[0] - a[0]) > abs(b[1] - a[1])
    for x, y in pts:
        for k, c in enumerate(cs): put(x + (0 if flat else k), y + (k if flat else 0), c)
def fill(poly, f):
    """多邊形；f(x, y, 是不是邊緣) 決定顏色。"""
    n = len(poly); hit = set()
    for y in range(H):
        for x in range(W):
            ins = False
            for i in range(n):
                (ax, ay), (bx, by) = poly[i], poly[(i + 1) % n]
                if (ay > y) != (by > y) and x < (bx - ax) * (y - ay) / (by - ay) + ax: ins = not ins
            if ins: hit.add((x, y))
    for x, y in hit: put(x, y, f(x, y, {k for k, q in (('u', (x, y - 1)), ('d', (x, y + 1)), ('l', (x - 1, y)), ('r', (x + 1, y))) if q not in hit}))
K = 184 / 1700
def T(x, y): return 189 - (x - 120) * K, (y - 132) * K + 23      # 照片上的點（1920 寬，頭朝右）→ 畫布（頭朝左）
def at(tab, x): t = np.array(tab, float); return float(np.interp(x, t[:, 0], t[:, 1]))
AXIS = [(120, 153), (240, 160), (440, 158), (600, 150), (700, 140), (800, 133), (900, 131), (1000, 127), (1200, 126), (1300, 134), (1400, 158)]   # 椎體中心
SPINE = [(300, 141), (350, 135), (440, 124), (520, 116), (600, 107), (700, 98), (800, 92), (900, 89), (1000, 92), (1100, 96), (1200, 102), (1300, 112), (1400, 132)]   # 棘突頂端
THICK = [(120, 1.2), (180, 2.2), (240, 3), (300, 4), (500, 4), (900, 4), (1200, 3.4), (1400, 3.4)]   # 椎體高度（格）

# 支架和底座
for x in (30, 88, 146):
    for y in range(26, 70): put(x, y, 't'); put(x + 1, y, 't')
for x in range(16, 180):
    for y in (70, 71): put(x, y, 's')

# 肋骨：每側 14 根，照同一張照片放大到 3840 寬重新量。(直的那段在哪一欄, 從脊椎往後彎多少, 下端 y)
# 前 7 根間隔寬、幾乎垂直，縫裡看得到對側的肋骨；後 7 根從背上往後彎、越來越短。每根之間都留空，不黏在一起
RIB = [(57, 0, 44), (61, 1, 49), (65, 1, 51), (69, 2, 51), (73, 3, 50.6), (77, 4, 50.4), (81, 5, 50), (85, 5.5, 49.4), (88, 6, 48.6), (91, 6.5, 47.4), (94, 7, 46), (97, 7.5, 44.4), (100, 8, 42.8), (103, 8.5, 41.4)]
def rib(v, lean, y1, cs, y0=23):
    knee = y0 + 2 + lean * 1.7; last = None
    for y in range(int(y0), int(round(y1)) + 1):
        u = min(1, (y - y0) / (knee - y0)); X = v - lean * (1 - u) ** 1.35 + max(0, (y - y1 + 7) / 7) * 1.2; X = int(round(X)); end = y >= round(y1) - 1
        for x in range(X if last is None else min(X, last + 1), X + 1): put(x, y, cs[0])
        if len(cs) > 1: put(X, y, 'h' if knee < y < knee + 6 else cs[0]); put(X + 1, y, 'd' if end or lean > 5 else cs[1])
        last = X
for v, l, y in RIB[:7]: rib(v + 3 - (l > 3), l, y - 4, 'o')
for v, l, y in RIB: rib(v, l, y, 'lm')

# 脊椎：一塊一塊分開，每節上面一片寬的棘突，腰椎兩側還有橫突（下面暗的那排）
def vert(x, w):
    X, Y = T(x, at(AXIS, x)); h = at(THICK, x); y0, y1 = round(Y - h / 2), round(Y + h / 2) - 1; X = round(X)
    for k in range(w):
        for y in range(y0, max(y0, y1) + 1): put(X + k, y, 'd' if k == w - 1 and w > 2 else 'l' if y == y0 or (k == 0 and y < y1) else 'm' if y < y1 or w < 3 else 'd')
    for y in range(y0 + 1, y1 + 1): put(X + w, y, 'o')
    if x >= 296:
        top = round(T(x, at(SPINE, x))[1]); wide = 2
        for y in range(top, y0):
            s = 1 if y - top < (y0 - top) * .55 else 0                        # 往後斜
            for k in range(wide): put(X + k + s, y, 'l' if k == 0 else 'm')
    if 560 < x < 985:                                                        # 橫突
        for k in range(2): put(X + k, y1 + 1, 'm'); put(X + k, y1 + 2, 'd')
    if 250 < x < 600:                                                        # 人字骨：掛在兩節尾椎下面，中間的最大
        n = round(at([(255, 1), (320, 2.4), (400, 4.4), (500, 4.6), (560, 4), (600, 3.4)], x))
        for k in range(n): put(X + 2, y1 + 2 + k, 'l'); put(X + 3, y1 + 2 + k, 'm' if k < n - 1 else 'd'); n > 3 and k > n - 3 and put(X + 1, y1 + 2 + k, 'l')
x = 1330.
while x > 300: vert(x, 3 if x < 1000 else 2); x -= 4 / K if x < 1000 else 3 / K + 2
while x > 215: vert(x, 2); x -= 3 / K
while x > 118: vert(x, 1); x -= 2 / K
for a, b in (((1300, 112), (1312, 128)), ((1322, 116), (1332, 132))): pass

# 頸椎 7 節，壓得很扁，整段只有全長的 4%，直接接在頭後面
for i in range(7):
    X, Y = T(1412 - i * 11, 155 - i * 2.8); X = round(X)
    for y in range(round(Y) - 3 + (i % 2), round(Y) + 3): put(X, y, 'o' if i % 2 else 'h' if y < Y - 2 else 'l' if y < Y + 1 else 'm')

# 退化的骨盆，跟脊椎不相連
stroke(seg(T(584, 212), T(630, 230)), 'ld')

def pts(l, dx=900): return [T(x + dx, y) for x, y in l]
# 頭：腦殼高，吻部窄、往前往下彎；下頜骨粗，後端圓，緊貼在頭骨下面
cran = pts([(497, 178), (512, 150), (534, 122), (556, 103), (580, 97), (606, 106), (650, 112), (690, 130), (740, 166), (800, 210), (850, 254), (890, 292), (904, 310), (896, 319), (876, 314), (830, 284), (780, 250), (730, 224), (690, 212), (650, 208), (612, 210), (590, 228), (556, 232), (530, 224), (508, 206)])
fill(cran, lambda x, y, e: 'h' if 'u' in e else 'd' if 'd' in e or 'r' in e else 'l' if y < 26.5 + max(0, 30 - x) * .62 else 'm')
stroke(curve(T(1545, 140), T(1660, 150), T(1790, 292)), 'd')                 # 上頜骨和前頜骨的縫
for x, y in pts([(596, 160), (606, 158), (616, 160), (626, 164), (600, 170), (610, 170), (620, 172), (630, 174)]): put(x, y, 'o')       # 眼窩
for x, y in pts([(566, 118), (560, 130), (552, 142), (548, 154), (556, 166), (570, 176), (584, 184)]): put(x, y, 'd')                  # 顳窩、鱗骨的邊
for x, y in pts([(590, 150), (604, 148), (620, 150), (634, 156)]): put(x, y, 'h')
jaw = pts([(527, 238), (540, 222), (566, 212), (600, 214), (650, 232), (720, 262), (790, 298), (860, 334), (904, 352), (917, 364), (906, 378), (876, 378), (810, 358), (740, 330), (670, 302), (600, 278), (548, 266), (530, 254)])
fill(jaw, lambda x, y, e: 'h' if 'u' in e else 'd' if 'd' in e else 'l' if y < 33.5 + (46 - x) * .30 else 'm')
for x, y in pts([(700, 272), (752, 298), (806, 326)]): put(x, y, 'o')

# 前肢：很寬的扇形肩胛骨、短粗的肱骨、橈骨和尺骨、四根指頭，往後往下伸
fill(pts([(195, 132), (214, 112), (250, 102), (300, 101), (345, 110), (364, 124), (352, 150), (354, 170), (336, 200), (312, 214), (276, 216), (252, 206), (236, 178), (216, 154)]), lambda x, y, e: 'h' if 'u' in e or 'l' in e else 'd' if 'r' in e or 'd' in e else 'l' if x - 67 < 11 - (y - 20) * .5 else 'm')
stroke(seg(T(1245, 120), T(1262, 196)), 'd')                                  # 肩胛棘
# 手：Wei 說用前一版的（張開的四根指頭）。從肩胛骨的關節接出來，周圍留一格空，才不會跟肋骨混在一起
body = [r[:] for r in g]; g[:] = [['.'] * W for _ in range(H)]; DX, DY = 6, -4
def mv(*q): return [(x + DX, y + DY) for x, y in q]
fill(mv((68, 36.5), (72.5, 35.5), (78.5, 40.5), (76, 44), (70, 40.5)), lambda x, y, e: 'h' if 'u' in e else 'd' if 'd' in e else 'l')
stroke(seg(*mv((78, 42), (88, 47))), 'hld'); stroke(seg(*mv((76, 45.5), (86, 51))), 'lmd')
for x, y in mv((89, 48), (91, 50), (89, 51), (88, 53), (90, 53), (91, 52)): put(x, y, 'l'); put(x + 1, y, 'd')
for f in (((92, 49), (99, 51), (104, 53.5)), ((92.5, 51), (101, 54), (109, 60)), ((91.5, 53), (98, 57.5), (104, 64)), ((89.5, 54.5), (92, 58), (95, 63))):
    for i, q in enumerate(curve(*mv(*f), 40)): k = i % 11; put(q[0], q[1], 'o' if k == 10 else 'h' if k < 6 else 'l'); k != 10 and put(q[0], q[1] + 1, 'm')
hand = g[:]; g[:] = body
for y in range(H):
    for x in range(W):
        if hand[y][x] != '.': g[y][x] = hand[y][x]
        elif y > 33 and g[y][x] in 'hlmdo' and any(hand[j][i] != '.' for j in range(max(0, y - 1), min(H, y + 2)) for i in range(max(0, x - 1), min(W, x + 2))): g[y][x] = '.'

rows = [''.join(r) for r in g]
if '--show' in sys.argv: print('\n'.join(rows)); sys.exit()
f = Path(__file__).resolve().parents[2] / 'src/logic/23-大型化石.js'; s = f.read_text('utf8')
s, n = re.subn(r'("?big_hcwhale"?:)\[[^\]]*\]', lambda m: m[1] + json.dumps(rows, separators=(',', ':')), s, count=1); assert n == 1
f.write_text(s, 'utf8')
