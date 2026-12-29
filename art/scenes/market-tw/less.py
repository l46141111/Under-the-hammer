#!/usr/bin/env python3
"""攤位的東西拿掉一點（Wei 2026/12/29：「東西放的有一點點太多 可以減少一點點」）。
從 raw/stalls*.png 把一部分貨用旁邊的桌面、桌布顏色蓋掉，存成 raw/stalls*-less.png；其他東西一格都不動。
每一列的底色取自 donor（那一列最常見的顏色）；要拿掉別的東西就在下面加一行。"""
import os
import numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)) + '/../'

def mode(px):   # 最常見的顏色
    px = px.reshape(-1, 3).astype(int); q = px // 20; k = q[:, 0] * 10000 + q[:, 1] * 100 + q[:, 2]
    v, n = np.unique(k, return_counts=True); return np.median(px[k == v[n.argmax()]], 0)

class Sheet:
    def __init__(s, f): s.f = D + f; s.a = np.array(Image.open(s.f).convert('RGB')); s.o = s.a.copy()
    def mask(s, x0, y0, x1, y1, cut):   # 四個角各切掉 cut 比例
        yy, xx = np.mgrid[y0:y1, x0:x1]; u = np.minimum(xx - x0 + .5, x1 - xx - .5) / (x1 - x0); v = np.minimum(yy - y0 + .5, y1 - yy - .5) / (y1 - y0)
        return u + v >= cut
    def row(s, x0, y0, x1, y1, d=None, cut=0):   # 橫著補：d＝(從哪一欄, 到哪一欄)，沒給就用這塊加左右 8 格
        x0, y0, x1, y1 = map(round, (x0, y0, x1, y1)); a, b = map(round, d) if d else (x0 - 8, x1 + 8); m = s.mask(x0, y0, x1, y1, cut)
        for y in range(y0, y1): s.o[y, x0:x1][m[y - y0]] = mode(s.a[y, a:b])
    def flat(s, x0, y0, x1, y1, d, cut=0):       # 整塊一色：d＝取色的方塊，或直接給顏色
        x0, y0, x1, y1 = map(round, (x0, y0, x1, y1)); a = list(map(round, d)); s.o[y0:y1, x0:x1][s.mask(x0, y0, x1, y1, cut)] = mode(s.a[a[1]:a[3], a[0]:a[2]]) if len(a) == 4 else a
    def col(s, x0, y0, x1, y1, y, k=0):          # 直條紋的布：照第 y 列往上補，k＝條紋斜多少
        x0, y0, x1, y1, y = map(round, (x0, y0, x1, y1, y))
        for j in range(y0, y1): d = round(k * (y - j)); s.o[j, x0:x1] = s.a[y, x0 + d:x1 + d]
    def save(s): Image.fromarray(s.o).save(s.f.replace('.png', '-less.png'))

# ---------- 建國 ----------
s = Sheet('market-tw/raw/stalls1.png')
s.row(227, 220, 347, 253, (118, 460)); s.row(311, 130, 350, 147, (258, 350)); s.flat(337, 147, 384, 161, (262, 139, 300, 145)); s.flat(349, 139, 384, 148, (262, 139, 300, 145))   # 玉：散放的墜子留兩邊
for x0, x1, y0, y1, g in ((759, 783, 114, 139, 758), (829, 857, 114, 139, 758), (755, 780, 143, 167, 754), (831, 854, 143, 167, 754), (752, 779, 171, 198, 803), (829, 855, 171, 198, 803)):
    s.row(x0, y0, x1, y1, (g, g + 1))            # 翡翠：玻璃櫃每層六件留四件
s.row(867, 214, 910, 249, (910, 916))
for y0, y1, g, xs, w in ((526, 567, 182, (238, 349), 19), (567, 607, 175, (234, 349), 19), (607, 648, 166, (227, 350), 20), (648, 691, 158, (223, 351), 21)):
    for x in xs: s.row(x - w, y0, x + w, y1, (g, g + 1))   # 手鐲：拿掉第三、第六直排，變成兩個一組
s.row(790, 652, 816, 665, (926, 934)); s.row(812, 640, 853, 665, (926, 934)); s.row(884, 627, 927, 638, (927, 934)); s.row(858, 638, 927, 667, (927, 934))   # 原石：碎石和小玉片
s.save()
s = Sheet('market-tw/raw/stalls2.png')
s.row(396, 140, 443, 219, (388, 395)); s.row(277, 238, 335, 287, (335, 345)); s.row(535, 236, 581, 288, (524, 534))   # 玉石：階梯上三件
s.row(202, 358, 266, 411, (266, 273)); s.row(463, 368, 502, 412, (457, 463)); s.row(502, 381, 554, 412, (457, 463))
s.row(1135, 357, 1276, 388, (1276, 1284)); B = (930, 199, 980, 202); s.flat(926, 201, 1018, 233, B); s.flat(983, 193, 1018, 202, B); s.flat(926, 232, 996, 238, B)   # 藍玉髓：一排戒指、左邊板子中間那排
s.save()
s = Sheet('market-tw/raw/stalls3.png')
s.row(1105, 287, 1143, 302, (1096, 1150)); s.row(1105, 302, 1132, 488, (1098, 1136))   # 珠串：細的那條、兩個碗、散珠
G = (1198, 352, 1213, 378)
for q in ((1240, 337, 1270, 346), (1214, 345, 1270, 382), (1247, 306, 1287, 347), (1286, 311, 1297, 347), (1231, 342, 1241, 346), (1287, 320, 1302, 347), (1267, 358, 1298, 388), (1297, 371, 1307, 388)): s.flat(*q, G)
s.save()

# ---------- 曼德勒 ----------
s = Sheet('market-mm/raw/stalls1.png')
X = lambda v: 60 + v / 2.2; Y = lambda v: 60 + v / 2.2; C = (196, 216, 200, 222)
for a, b, c, d in ((540, 121, 633, 172), (335, 163, 445, 230), (586, 225, 692, 292), (196, 335, 296, 412), (742, 327, 838, 412)): s.flat(X(a), Y(b), X(c), Y(d), C, .22 if b > 121 else 0)   # 玉片
s.o[round(Y(104)):round(Y(121)), round(X(540)):round(X(634))] = (255, 0, 255)
s.flat(X(110), Y(184), X(218), Y(255), (X(32), Y(378), X(52), Y(400)), .2); s.flat(X(812), Y(257), X(918), Y(326), (X(950), Y(385), X(970), Y(405)), .2)
X = lambda v: 640 + (v - 1005) / 2.2; Y = lambda v: 45 + v / 2.2
for a, b, c, d in ((1767, 249, 1862, 318), (1208, 372, 1278, 424), (1243, 328, 1278, 354), (1485, 395, 1548, 436), (1488, 280, 1524, 306), (1633, 212, 1682, 246), (1742, 310, 1785, 342), (1728, 396, 1778, 430)): s.row(X(a), Y(b), X(c), Y(d))   # 原石旁的碎石
X = lambda v: 60 + v / 2.2; Y = lambda v: 490 + (v - 487) / 2.2; R = (X(560), Y(852), X(592), Y(876))
s.flat(X(347), Y(853), X(378), Y(881), R); s.flat(X(362), Y(880), X(378), Y(893), R); s.flat(X(362), Y(848), X(412), Y(854), R); s.flat(X(377), Y(853), X(597), Y(937), R)   # 零散的手鐲留左右兩組
X = lambda v: 640 + (v - 1005) / 2.2; Y = lambda v: 525 + (v - 487) / 2.2
s.row(X(1812), Y(598), X(1850), Y(608), (X(1812), X(1822))); s.row(X(1738), Y(607), X(1876), Y(692), (X(1722), X(1738)))   # 看貨桌的鈔票
s.save()
s = Sheet('market-mm/raw/stalls2.png')
X = lambda v: 60 + v / 2.2; Y = lambda v: 35 + v / 2.2
W = (X(100), Y(287), X(122), Y(300)); t = s.a[round(Y(270)):round(Y(415)), round(X(260)):round(X(720))].reshape(-1, 3).astype(int); T = mode(t[t[:, 0] - t[:, 1] > 70])   # 雕件：盤子裡少兩排，桌邊少兩隻
s.flat(X(95), Y(307), X(192), Y(383), W); s.flat(X(822), Y(330), X(912), Y(390), W)
s.row(X(413), Y(236), X(493), Y(262), (X(493), X(499))); s.flat(X(413), Y(262), X(495), Y(418), T); s.flat(X(402), Y(366), X(414), Y(418), T)
s.row(X(576), Y(188), X(652), Y(262), (X(572), X(576))); s.flat(X(576), Y(262), X(652), Y(296), T); s.flat(X(574), Y(290), X(684), Y(418), T)
X = lambda v: 640 + (v - 1005) / 2.2; Y = lambda v: 80 + v / 2.2
M = (255, 0, 255); k = 26                         # 滾石：左邊一直排拿掉，剩下三排往左移一點；空出來的地方照那一列的木頭補
for y in range(int(Y(58)), int(Y(364))):
    v = (y - 80) * 2.2; r = round(X(1296 if v < 145 else 1272 if v < 234 else 1232)); q = round(X(1704 if v < 143 else 1731 if v < 233 else 1759))
    if v < 78: w = M
    else: e = 640 + int(np.argmax(np.abs(s.a[y, 640:760].astype(int) - M).sum(1) > 200)); w = np.median(s.a[y, e + 4:e + 8], 0)
    if v < 78: s.o[y, 700:q] = w
    else: s.o[y, e + 8:q] = w
    s.o[y, r - k:q - k] = s.a[y, r:q]
X = lambda v: 60 + v / 2.2; Y = lambda v: 490 + (v - 497) / 2.2
s.col(X(477), Y(690), X(551), Y(746), Y(748)); s.col(X(361), Y(880), X(443), Y(938), Y(939), -.35); s.col(X(538), Y(882), X(621), Y(938), Y(939))   # 手鐲胚：落單的
X = lambda v: 640 + (v - 1005) / 2.2; Y = lambda v: 525 + (v - 497) / 2.2
L = mode(s.a[round(Y(700)):round(Y(712)), round(X(1120)):round(X(1160))]); Q = mode(s.a[round(Y(716)):round(Y(730)), round(X(1810)):round(X(1850))]); N = mode(s.a[round(Y(850)):round(Y(880)), round(X(1450)):round(X(1580))])
for y in range(int(Y(712)), int(Y(866))):        # 琥珀：左上、右下兩張紙，桌布的邊是斜的
    v = (y - 525) * 2.2 + 497
    for x in range(round(X(1090)), round(X(1257))):
        u = (x - 640) * 2.2 + 1005
        if v < 820 and v < 822 - (u - 1157) * .37: s.o[y, x] = L if u < 1232 - (v - 640) * .25 else N
    if v > 733: b = round(X(1786 + (v - 740) * .33)); s.o[y, b:round(X(1908))] = Q; s.o[y, round(X(1727)):b] = N
for a, b, c, d in ((1315, 792, 1363, 834), (1377, 825, 1435, 866), (1426, 802, 1465, 828), (1700, 768, 1732, 796)): s.o[round(Y(b)):round(Y(d)), round(X(a)):round(X(c))] = N
s.save()
