#!/usr/bin/env python3
"""化石：Gemini 的圖還原成一格一像素後，把不符合物種特徵的地方逐格改掉，再輸出 48×48。
用法：python tools/art/fossil_hand.py
特徵和來源在 art/scenes/fossils/prompts.md。輸出：art/scenes/fossils/out/<代號>-48.png 和 contact.png（放大 6 倍，核對用）。"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
sys.path.insert(0, str(Path(__file__).parent))
from icons import icon, picture, snap, tidy
from sheet import components, key_mask, reading_order

ROOT = Path(__file__).resolve().parents[2] / 'art/scenes/fossils'
MAG = np.array((255, 0, 255), np.uint8)
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))

def cut(name, pitch):
    """整張表 → 每一件一塊，底色整齊成純洋紅。"""
    a = snap(np.asarray(Image.open(ROOT / 'raw' / name).convert('RGB')), pitch); fg = ~key_mask(a); a = tidy(a, fg, None); a[~fg] = MAG
    return [a[b[1]:b[3], b[0]:b[2]].copy() for b in reading_order([b for b in components(fg, 1) if (b[2] - b[0]) * (b[3] - b[1]) > 60])]

def trilobite(a):
    """Gemini 只畫了 10 節胸節（第 16～35 列，一亮一暗算一節），要 13 節：在 18～23 列後面多接 3 節。"""
    a = np.concatenate([a[:24], a[18:24], a[24:]]); m = ~key_mask(a)
    for y in range(a.shape[0]):   # 兩側飄在外面的雜點
        for x in range(4, 0, -1):
            for i, j in ((x, x + 1), (-1 - x, -2 - x)):
                if m[y, i] and not m[y, j]: a[y, i if i < 0 else 0:None if i < 0 else i + 1] = MAG
    m = ~key_mask(a); g = a.astype(int).mean(-1); v = np.clip(18 + (g - 50) * 1.35, 24, 190)   # 去掉偏藍，拉開明暗：頁岩上的深灰黑色
    a[m] = np.stack([v * 1.03 + 2, v, v * .95], -1)[m].clip(0, 255).astype(np.uint8)
    return a

def urchin(a):
    """中央頂系補 4 個生殖孔；花瓣和外圈加深，縮小才看得清楚。"""
    m = ~key_mask(a); g = a.astype(int).mean(-1); a[m & (g < 190)] = (a[m & (g < 190)] * .8).astype(np.uint8); a[m & (g < 140)] = rgb('#6E4526')
    h, w = a.shape[:2]; y, x = h // 2, w // 2
    for dy, dx in ((-2, -1), (-2, 1), (0, -2), (0, 1)): a[y + dy, x + dx] = rgb('#5A381E')
    return a

def slab(h, w, corners, seed):
    """不規則的米黃色石灰岩薄板：corners 是四個角各切掉幾格（左上、右上、右下、左下），邊緣再隨機缺一兩格。"""
    r = np.random.default_rng(seed); yy, xx = np.mgrid[:h, :w]; tl, tr, br, bl = corners
    m = (xx + yy >= tl) & (w - 1 - xx + yy >= tr) & (w - 1 - xx + h - 1 - yy >= br) & (xx + h - 1 - yy >= bl)
    for side in range(4):   # 每一邊缺一到兩段淺淺的缺口
        for _ in range(2):
            n = h if side % 2 else w; a = r.integers(5, n - 9); b = a + r.integers(3, 7)
            if side == 0: m[0, a:b] = False
            elif side == 1: m[a:b, -1] = False
            elif side == 2: m[-1, a:b] = False
            else: m[a:b, 0] = False
    p = np.pad(m, 1); up, dn, lf, rt = p[:-2, 1:-1], p[2:, 1:-1], p[1:-1, :-2], p[1:-1, 2:]
    o = np.full((h, w, 3), MAG, np.uint8); o[m] = rgb('#F1E0AC'); edge = m & ~(up & dn & lf & rt)
    q = np.pad(m & ~edge, 1); inner = m & ~edge
    o[inner & ~(q[:-2, 1:-1] & q[1:-1, :-2])] = rgb('#FFF1CC'); o[inner & ~(q[2:, 1:-1] & q[1:-1, 2:])] = rgb('#DCBE82'); o[edge] = rgb('#A6825A')
    for _ in range(9):
        y, x = r.integers(4, h - 4), r.integers(4, w - 4)
        if inner[y, x]: o[y, x:x + 2] = rgb('#E2CC94')
    return o

def horseshoe(a):
    """頭胸甲留 Gemini 的；後體的活動刺糊在一起、尾劍太短、石板是正方形，這三樣重畫。
    後體梯形，兩側各 6 根活動刺（隔一列一根，看得出是分開的），頰刺只到後體前五分之一，尾劍跟身體差不多長。"""
    o = slab(48, 38, (6, 4, 7, 5), 4); D, M, L, H, S = map(rgb, ('#6A3F1E', '#9A6C3C', '#B98548', '#D3A468', '#7D522B'))
    head = a[3:19, 4:30]; dark = head.astype(int).sum(-1) < 560   # 棕色的部分才搬
    o[2:18, 6:32][dark] = head[dark]; c = 6 + 12   # 中軸在第 18 欄
    for k in range(14):
        y, hw = 17 + k, 9 - (k * 5 + 5) // 13
        o[y, c - hw:c + hw + 1] = M; o[y, c - hw] = o[y, c + hw] = D; o[y, c - hw + 1:c - 2] = L if k % 4 < 2 else M; o[y, c + 2:c + hw] = M if k % 4 < 2 else S; o[y, c + hw - 1] = S
        o[y, c - 1], o[y, c], o[y, c + 1] = L, H if k % 2 else L, D
        if k % 2 == 0 and k > 1:
            o[y, c - hw - 2:c - hw] = D; o[y + 1, c - hw - 3] = D; o[y, c + hw + 1:c + hw + 3] = D; o[y + 1, c + hw + 3] = D
    o[17, c - 7:c + 8] = D; o[30, c - 4:c + 5] = D; o[31, c - 4:c - 1] = D; o[31, c + 2:c + 5] = D
    o[31:41, c - 1] = D; o[31:44, c] = H; o[31:42, c + 1] = S; o[44:46, c] = D
    for x, d in ((c - 12, 1), (c + 12, -1)):   # 頰刺
        o[18, x] = o[18, x + 2 * d] = o[19, x] = o[19, x + d] = o[20, x + d] = D; o[18, x + d] = L
    return o

def clean(a, n):
    """細像素的圖（鯊魚牙、鹿角）縮到 n 格：每一格取佔最多的顏色，不混色；外圈統一成深色描邊。"""
    h, w = a.shape[:2]; k = n / max(h, w); H, W = round(h * k), round(w * k); fg = ~key_mask(a); o = np.full((H, W, 3), MAG, np.uint8)
    for y in range(H):
        for x in range(W):
            ys, xs = slice(int(y / k), max(int(y / k) + 1, int((y + 1) / k))), slice(int(x / k), max(int(x / k) + 1, int((x + 1) / k))); m = fg[ys, xs]
            if m.mean() < .5: continue
            c = a[ys, xs][m].astype(int); o[y, x] = c[abs(c - np.median(c, 0)).sum(1).argmin()]
    m = ~key_mask(o); p = np.pad(m, 1); edge = m & ~(p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:])
    return o, edge

def tooth(a):
    """真鯊牙：縮小後鋸齒會不見，沿牙冠兩邊隔一格補一個往外凸的小齒。"""
    o, edge = clean(a, 46); h, w = o.shape[:2]; o = np.pad(o, ((0, 0), (1, 1), (0, 0)), constant_values=0); o[:, 0] = o[:, -1] = MAG
    edge = np.pad(edge, ((0, 0), (1, 1))); o[edge] = rgb('#23292D'); m = ~key_mask(o)
    root = next(y for y in range(h) if m[y].any() and o[y, np.nonzero(m[y])[0][0] + 2].astype(int)[0] > o[y, np.nonzero(m[y])[0][0] + 2].astype(int)[2] + 12 and y > h // 2)
    o[root:][edge[root:]] = rgb('#51453C')
    for y in range(3, root - 1, 2):
        xs = np.nonzero(m[y])[0]
        for x, d in ((xs[0], -1), (xs[-1], 1)): o[y, x + d] = rgb('#3A4348'); o[y, x] = rgb('#6D787D')
    return o

def antler(a):
    """四不像鹿角：形狀照 Gemini，描邊換回棕色，表面補小瘤突。"""
    o, edge = clean(a, 48); o[edge] = rgb('#3E2818'); r = np.random.default_rng(3); m = ~key_mask(o) & ~edge
    for y, x in zip(*np.nonzero(m)):
        if y > 14 and r.random() < .07: o[y, x] = rgb('#B58F63'); o[y + 1, x] = rgb('#3E2818') if m[y + 1, x] else o[y + 1, x]
    return o

def line(o, pts, c):
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        n = max(abs(x1 - x0), abs(y1 - y0), 1)
        for i in range(n + 1): o[round(y0 + (y1 - y0) * i / n), round(x0 + (x1 - x0) * i / n)] = c

def molar():
    """古菱齒象臼齒，咀嚼面。Gemini 的（raw/sheet3.png）對，但有 84 格寬，縮小會糊，所以照它的樣子和顏色重畫成 48 格：
    7 片琺瑯質環，每一環封閉、中間鼓成菱形，環和環不相連；環裡是深色齒質，環外是白堊質，下緣有斷掉的牙根。"""
    O, C0, C1, C2, D0, D1, E0, E1 = map(rgb, ('#4A2B18', '#8A5A35', '#A87548', '#C4925E', '#4E2C18', '#6B3F24', '#F4E6C2', '#D9C294'))
    h, w = 30, 48; o = np.full((h, w, 3), MAG, np.uint8); yy, xx = np.mgrid[:h, :w]; cy = 12
    m = (abs((xx - 23.5) / 24) ** 2.6 + abs((yy - cy) / 12.6) ** 2.6) <= 1
    side = (abs((xx - 23.5) / 24) ** 2.6 + abs((yy - cy - 3) / 12.6) ** 2.6) <= 1   # 看得到一點側面
    for x0, x1, y1 in ((8, 13, 28), (17, 22, 29), (27, 31, 29), (35, 39, 28)): side |= (xx >= x0) & (xx <= x1) & (yy > 18) & (yy <= y1 - (abs(xx * 2 - x0 - x1) > x1 - x0 - 2))
    o[side] = C0; o[m] = C1; p = np.pad(m, 1); o[m & ~p[:-2, 1:-1]] = C2
    a = m | side; p = np.pad(a, 1); o[a & ~(p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:])] = O
    for x in (8, 14, 20, 26, 32, 38): o[cy - 7:cy - 2, x] = o[cy + 3:cy + 8, x] = C0   # 白堊質的紋理
    for x, t in zip((5, 11, 17, 23, 29, 35, 41), (6, 9, 10, 10, 10, 9, 7)):   # x 是環的中線，t 是半高
        for y in range(cy - t, cy + t + 1):
            d = abs(y - cy); half = 2 if d <= 1 else 1
            o[y, x - half:x + half + 1] = D0
            o[y, x - half], o[y, x + half] = E0, E1 if d > 1 else E0
            if d in (0, 1): o[y, x] = D1
            if d == t: o[y, x - 1:x + 2] = C1; o[y, x] = E0
    return o

def fish():
    """Diplomystus。Gemini 三次都把嘴畫朝前、臀鰭畫短，縮小後骨頭也糊掉，所以照它的顏色重畫：
    嘴朝上（下頜陡）、肚子深、腹緣一排稜鱗、背鰭在背中間、腹鰭在它稍前方、臀鰭長到快接尾巴、尾鰭深叉而且下葉略長。"""
    D, B, M, T = map(rgb, ('#5A3820', '#7C5230', '#A67C50', '#D3B482')); o = slab(32, 48, (7, 5, 6, 8), 11)
    top = np.interp(np.arange(48), (3, 8, 13, 20, 28, 37), (10, 8, 6.4, 6, 8, 12.4)); bot = np.interp(np.arange(48), (3, 5, 7, 10, 14, 19, 25, 37), (11, 15, 18, 21, 23, 23.4, 21, 15.6))
    for x in range(3, 38):
        t, b = round(top[x]), round(bot[x]); o[t:b + 1, x] = T; o[t, x] = o[b, x] = B
        if x > 3 and round(bot[x - 1]) < b: o[round(bot[x - 1]):b + 1, x] = B
    for x in range(13, 37):   # 脊椎和肋骨
        c = round(13.6 + (x - 13) * .02); o[c, x] = D if x % 2 else B; o[c + 1, x] = M
        if x % 2:
            for y in range(round(top[x]) + 2, c - 0): o[y, x] = M
            for y in range(c + 2, round(bot[x]) - 1):
                xx = x - (y - c) // 4
                if xx > 12: o[y, xx] = B if y < c + 5 else M
    line(o, [(12, 7), (13, 11), (13, 16), (11, 20)], D); line(o, [(10, 14), (11, 17), (9, 19)], M)   # 鰓蓋
    o[8:13, 6:12][(o[8:13, 6:12] == T).all(-1)] = M; o[10:12, 8:10] = D; o[10, 8] = B   # 眼眶
    line(o, [(3, 9), (4, 13), (6, 17), (8, 19)], D)   # 下頜：陡，尖端在最上面
    o[8, 3] = D; o[9, 4] = rgb('#F1E0AC'); o[10, 5] = D; line(o, [(5, 8), (7, 7)], D); o[9, 5] = D; o[11, 5] = D; o[12, 6] = B
    line(o, [(13, 18), (17, 19), (19, 19)], D); o[19, 14:17] = B   # 胸鰭
    for x in range(9, 25):   # 腹緣的稜鱗
        if x % 2: o[round(bot[x]) + 1, x] = D
        o[round(bot[x]), x] = D
    for k, x in enumerate(range(19, 27)): line(o, [(x, round(top[x]) - 1), (x, round(top[x]) - (1, 2, 3, 4, 4, 3, 2, 1)[k])], (D, M)[k % 2])   # 背鰭
    line(o, [(18, 24), (20, 26)], D); o[25, 18] = o[25, 20] = M   # 腹鰭
    for k, x in enumerate(range(25, 37)):   # 臀鰭：一根一根的鰭條
        y = round(bot[x]); n = 4 - k // 4
        for j in range(1, n + 1): o[y + j, x] = (B if k % 2 == 0 else T) if j < n else (B if k % 2 == 0 else o[y + j, x])
    for i in range(9):   # 尾鰭：兩葉都是越往外越尖，每隔一格一根鰭條
        for top_edge, sg, n in ((12 - i, 1, 9), (16 + i, -1, 9)):
            if i == 8 and sg == 1: continue   # 上葉短一格
            wd = (3, 4, 5, 5, 4, 4, 3, 2, 1)[i]
            for j in range(wd): o[top_edge + sg * j, 37 + i] = D if j == 0 else (B if (i + j) % 2 else M)
    o[13:16, 37] = B; o[14, 38] = B
    return o

def main():
    out = ROOT / 'out'; out.mkdir(exist_ok=True); pics = {}
    tri, urc, crab = cut('sheet1.png', 9)
    pics['elrathia'], pics['star_urchin'], pics['mesolim'] = trilobite(tri), urchin(urc), horseshoe(crab)
    fine = cut('sheet2-fine.png', 4.5); pics['sharktooth'], pics['deer'] = tooth(fine[0]), antler(fine[1])
    pics['eleph'], pics['diplomystus'] = molar(), fish()
    sheet = Image.new('RGB', (4 * 300 + 12, 2 * 300 + 12), '#2C3134')
    for i, (n, a) in enumerate(pics.items()):
        p = picture(*icon(a, ~key_mask(a), 48, 40, 1)); p.save(out / f'{n}-48.png'); print(n, a.shape[1], 'x', a.shape[0])
        b = p.resize((288, 288), Image.NEAREST); sheet.paste(b, (12 + i % 4 * 300, 12 + i // 4 * 300), b)
    sheet.save(ROOT / 'contact.png')

if __name__ == '__main__': main()
