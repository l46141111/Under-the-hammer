#!/usr/bin/env python3
"""頭溝的鬚鯨：照灰鯨骨架的側面照量比例，畫成大型展台用的 192×72 文字格子（其他骨架是一半大，展示時才放大），寫回 src/logic/23-大型化石.js。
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
def col(x): return 21 + (4.5 * ((x - 104) / 84) ** 2 if x > 104 else 1.2 * ((104 - x) / 56) ** 2)   # 椎體上緣的高度：背微微拱起

# 支架和底座
for x in (26, 84, 146):
    for y in range(24, 70): put(x, y, 't'); put(x + 1, y, 't')
for x in range(16, 180):
    for y in (70, 71): put(x, y, 's')

RIBS = 14
def rib(i, far):
    x = 57 + i * 3.45 + (1.6 if far else 0); L = (15, 20, 24, 26, 27, 27.5, 27.5, 27, 26, 24.5, 22.5, 20, 17, 13)[i] - (5 if far else 0); back = i * .55 + (1 if far else 0)
    return curve((x, col(x) + 4), (x + 5 + back * .5, col(x) + L * .5), (x + 1 + back, col(x) + L))
for i in range(RIBS): stroke(rib(i, True), 'o')
for i in range(RIBS): p = rib(i, False); stroke(p, 'm' if i in () else 'md'); stroke(p[:60], 'l')

# 脊椎。7 節頸椎擠在一起；胸 14、腰、尾一節比一節窄；上面的棘突往後斜，腰的地方最高
for i in range(7):
    x = 46 + i * 1.6
    for k in range(-2, 5): put(x, col(x) + k, ('l' if k < 1 else 'm') if i % 2 == 0 else 'd')
x, n = 57., 0
while x < 188:
    f = (x - 57) / 131; w = 3.45 if f < .36 else 3.6 if f < .72 else 3.1 if f < .88 else 2.3; r = 4 if f < .72 else 3 if f < .88 else 2; y = col(x)
    for dx in range(int(round(x + w)) - int(round(x))):
        last = dx == int(round(x + w)) - int(round(x)) - 1
        for k in range(r): put(round(x) + dx, y + k, 'o' if last and k else 'd' if last or k == r - 1 else 'l' if k == 0 else 'm')
    h = 4 if f < .12 else 5 if f < .3 else 6 if f < .55 else 5 if f < .64 else 4 if f < .72 else 3 if f < .78 else 2 if f < .85 else 0
    for k in range(1, h + 1): put(x + 1 + k * .35, y - k, 'h' if k >= h - 1 else 'l'); h > 2 and put(x + 2 + k * .35, y - k, 'm')
    if .56 < f < .88:                                                       # 尾椎下面的人字骨
        for k in range(4 if f < .68 else 3 if f < .8 else 2): put(x + 2 + k * .3, y + r + 1 + k, 'l' if k == 0 else 'm')
    x += w; n += 1
stroke(seg((124, 32), (131, 34)), 'md')                                     # 退化的骨盆，跟脊椎不相連

# 頭，占全長約兩成。頭頂高、往前往下彎的窄吻部；下頜骨粗、幾乎直，沒有明顯的冠狀突
top = curve((36, 9.5), (24, 10.5), (3, 28.5), 60); under = curve((4, 30.5), (20, 22), (33, 22.5), 60)
fill([(46, 17), (44, 12.5), (41, 9.5)] + top + under + [(35, 26), (39, 28), (43.5, 26), (46, 23)], lambda x, y, e: 'h' if 'u' in e else 'd' if 'd' in e or 'r' in e else 'l' if y < 15 + (37 - x) * .5 else 'm')
stroke(curve((34, 16), (22, 17.5), (6, 29)), 'd')                              # 上頜骨和前頜骨的縫
for x, y, c in ((33, 19, 'o'), (34, 19, 'o'), (35, 19, 'o'), (32, 20, 'o'), (33, 20, 'o'), (34, 20, 'o'), (35, 20, 'o'), (36, 20, 'o'), (32, 18, 'd'), (33, 18, 'd'), (34, 18, 'h'), (35, 18, 'h'), (36, 18, 'l'), (37, 19, 'l'), (39, 16, 'd'), (40, 17, 'd'), (41, 18, 'd'), (41, 19, 'd'), (40, 15, 'd')): put(x, y, c)   # 眼窩、顳窩
jt = curve((43, 27.5), (30, 28.5), (3.5, 38), 60); jb = curve((4, 40.5), (24, 39.5), (42, 34.5), 60)
fill([(44.5, 30)] + jt + jb + [(44.5, 33)], lambda x, y, e: 'h' if 'u' in e else 'd' if 'd' in e else 'l' if y < 34 + (24 - x) * .2 else 'm')
for x, y in ((12, 37), (17, 36), (22, 34)): put(x, y, 'o')                     # 下頜外側的小孔

# 前肢：扇形的肩胛骨、短粗的肱骨、橈骨和尺骨、四根指頭，往後往下伸
fill([(60.5, 24.5), (63, 21.5), (69, 20), (76, 20.5), (80, 23), (78, 27), (74.5, 31), (72.5, 35), (68, 35), (66.5, 31), (63, 28)], lambda x, y, e: 'h' if 'u' in e or 'l' in e else 'd' if 'r' in e or 'd' in e else 'l' if (x - 60) < (y - 18) * 1.6 + 6 else 'm')
stroke(seg((69, 27), (67.5, 32)), 'd')
fill([(68, 36.5), (72.5, 35.5), (78.5, 40.5), (76, 44), (70, 40.5)], lambda x, y, e: 'h' if 'u' in e else 'd' if 'd' in e else 'l')
stroke(seg((78, 42), (88, 47)), 'hld'); stroke(seg((76, 45.5), (86, 51)), 'lmd')
for x, y in ((89, 48), (91, 50), (89, 51), (88, 53), (90, 53), (91, 52)): put(x, y, 'l'); put(x + 1, y, 'd')
for a, c, b in (((92, 49), (99, 51), (104, 53.5)), ((92.5, 51), (101, 54), (109, 60)), ((91.5, 53), (98, 57.5), (104, 64)), ((89.5, 54.5), (92, 58), (95, 63))):
    p = curve(a, c, b, 40)
    for i, q in enumerate(p): k = i % 11; put(q[0], q[1], 'o' if k == 10 else 'h' if k < 6 else 'l'); k != 10 and put(q[0], q[1] + 1, 'm')

rows = [''.join(r) for r in g]
if '--show' in sys.argv: print('\n'.join(rows)); sys.exit()
f = Path(__file__).resolve().parents[2] / 'src/logic/23-大型化石.js'; s = f.read_text('utf8')
s, n = re.subn(r'("?big_hcwhale"?:)\[[^\]]*\]', lambda m: m[1] + json.dumps(rows, separators=(',', ':')), s, count=1); assert n == 1
f.write_text(s, 'utf8')
