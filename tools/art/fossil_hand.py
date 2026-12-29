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
    """Gemini 只畫了 10 節胸節（第 16～35 列，一亮一暗算一節），要 13 節：在 18～23 列後面多接 3 節。
    照真標本：胸節前端跟頭差不多寬，往尾端一路收窄；頭後面兩個角是短短往後的頰刺。"""
    a = np.concatenate([a[:24], a[18:24], a[24:]]); m = ~key_mask(a); h, w = m.shape; o = np.full((h, w, 3), MAG, np.uint8)
    for y in range(h):
        if y < 16: o[y] = a[y]; continue
        x = np.nonzero(m[y])[0]; x = x[(x > 2) & (x < w - 3)]; x0, x1 = x[0], x[-1]; n = 2 * round(np.interp(y, (16, 22, 30, 38, 42, h - 1), (14.4, 14.4, 12.8, 10, 8, 4.4)))
        src = np.rint(np.linspace(x0, x1, n)).astype(int); o[y, w // 2 - n // 2:w // 2 + n // 2] = a[y, src]
    a = o; o[h - 1, w // 2 - 1:w // 2 + 1] = MAG   # 尾板後緣中間有小缺口
    m = ~key_mask(a); g = a.astype(int).mean(-1); v = np.clip(18 + (g - 50) * 1.35, 24, 190)   # 去掉偏藍，拉開明暗：頁岩上的深灰黑色
    a[m] = np.stack([v * 1.03 + 2, v, v * .95], -1)[m].clip(0, 255).astype(np.uint8)
    D, G = rgb('#1E1C1A'), rgb('#5C5853')
    for x, d in ((0, 1), (w - 1, -1)):   # 頰刺：3 格長，往後收尖
        a[15:18, x] = D; a[15:17, x + d] = G; a[17:19, x + d] = D
    return a

def urchin(a):
    """中央頂系補 4 個生殖孔；花瓣和外圈加深。透孔照真標本改成細長的裂縫（Gemini 畫成小圓圈）：
    從花瓣尖端外面一點開始，順著半徑往外，離邊緣還有一段；裡面填砂，所以是暗的。"""
    m = ~key_mask(a); h, w = a.shape[:2]; cy, cx = (h - 1) / 2, (w - 1) / 2; yy, xx = np.mgrid[:h, :w]; r = np.hypot(yy - cy, (xx - cx) * h / w)
    a[(r > 11.4) & (r < 17.6)] = rgb('#E9D3A8')
    g = a.astype(int).mean(-1); a[m & (g < 190)] = (a[m & (g < 190)] * .8).astype(np.uint8); a[m & (g < 140)] = rgb('#6E4526')
    for t, r0, r1 in ((-90, 12, 15.6), (-18, 12, 16.4), (198, 12, 16.4), (54, 12, 16.8), (126, 12, 16.8)):
        c, s = np.cos(np.radians(t)), np.sin(np.radians(t)); dy, dx = yy - cy, xx - cx; al = dx * c + dy * s; ac = abs(dy * c - dx * s)
        a[(al > r0 - .9) & (al < r1 + .9) & (ac < 1.75)] = rgb('#C6A472'); a[(al > r0) & (al < r1) & (ac < .95)] = rgb('#5A381E')
    y, x = h // 2, w // 2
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
    後體梯形、比頭短，兩側各 6 根長的活動刺，尾劍接近身體的長度（48 格放不下完整長度，約七成）。"""
    o = slab(48, 38, (6, 4, 7, 5), 4); D, M, L, H, S = map(rgb, ('#6A3F1E', '#9A6C3C', '#B98548', '#D3A468', '#7D522B'))
    head = a[3:19, 4:30]; dark = head.astype(int).sum(-1) < 560   # 棕色的部分才搬
    o[2:18, 6:32][dark] = head[dark]; c = 6 + 12   # 中軸在第 18 欄
    for k in range(11):
        y, hw = 17 + k, 9 - (k * 6 + 5) // 11
        o[y, c - hw:c + hw + 1] = M; o[y, c - hw] = o[y, c + hw] = D; o[y, c - hw + 1:c - 2] = L if k % 4 < 2 else M; o[y, c + 2:c + hw] = M if k % 4 < 2 else S; o[y, c + hw - 1] = S
        o[y, c - 1], o[y, c], o[y, c + 1] = L, H if k % 2 else L, D
    for k in range(6):   # 活動刺：6 對，往外往後斜，越後面越短
        y = 18 + 2 * k; hw = 9 - ((y - 17) * 6 + 5) // 11
        for i in range(4 if k else 2):
            for q in (c - hw - 1 - i, c + hw + 1 + i): o[y + (i + 1) // 2, q] = D
    o[17, c - 7:c + 8] = D; o[28, c - 3:c + 4] = D
    o[28:42, c - 1] = D; o[28:45, c] = H; o[28:43, c + 1] = S; o[45:47, c] = D
    for x, d in ((c - 12, 1), (c + 12, -1)):   # 頰刺：往後伸到後體前三分之一
        o[18, x] = o[19, x] = o[20, x] = o[21, x + d] = o[18, x + 2 * d] = o[19, x + 2 * d] = D; o[18, x + d] = o[19, x + d] = L; o[20, x + d] = D
    return o


def tooth(a):
    """真鯊牙（raw/sheet5.png）：Gemini 畫得比寬還高，真標本是寬比高多，所以抽掉幾列。鋸齒只有一格，用深淺交錯表示，不往外凸。"""
    a = squash(a, a.shape[1], 41); m = ~key_mask(a); h, w = m.shape
    for y in range(4, h):
        xs = np.nonzero(m[y])[0]; e = xs[0], xs[-1]
        for x in e:
            if a[y, x].astype(int)[2] >= a[y, x].astype(int)[0] and y % 2: a[y, x] = rgb('#8FA0A6')
    return a

def antler(a):
    """四不像鹿角（raw/sheet4.png）：澎湖水道撈到的都是斷的，所以照科博館標本畫成兩枝粗的 Y、斷口鈍、有直的溝紋。"""
    return squash(a, 42, 48)

def line(o, pts, c):
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        n = max(abs(x1 - x0), abs(y1 - y0), 1)
        for i in range(n + 1): o[round(y0 + (y1 - y0) * i / n), round(x0 + (x1 - x0) * i / n)] = c

def squash(a, w, h):
    """縮幾格：平均抽掉幾列幾欄，不混色。"""
    H, W = a.shape[:2]; f = lambda n, k: ((np.arange(k) + .5) * n / k).astype(int)
    return a[f(H, h)][:, f(W, w)].copy()

def molar(a):
    """古菱齒象臼齒，咀嚼面（raw/sheet5.png）：抽掉幾欄縮到 48 格。"""
    return squash(a, 48, a.shape[0])

def fish():
    """Diplomystus。Gemini 五次都把嘴畫朝前、臀鰭畫成一片短三角，原圖又有 114 格寬，縮小後骨頭糊掉，
    所以用它的顏色（深棕身體、淺色骨頭），比例和輪廓照真標本照片重畫：體高約體長的三分之一多、嘴朝上、臀鰭低而長、尾鰭大而深叉。"""
    D, B, M, L, T = map(rgb, ('#33201A', '#573522', '#7E5534', '#A97C4C', '#C99F68')); o = slab(32, 48, (7, 5, 6, 8), 11)
    X = np.arange(48); top = np.rint(np.interp(X, (3, 6, 12, 20, 28, 36), (10, 9, 7.4, 7.4, 9.6, 12.4))).astype(int); bot = np.rint(np.interp(X, (3, 5, 8, 12, 17, 24, 36), (12, 15.6, 18.6, 20.4, 20.6, 19, 15))).astype(int)
    for x in range(3, 37): o[top[x]:bot[x] + 1, x] = B; o[top[x], x] = o[bot[x], x] = D
    for x in range(4, 37):   # 輪廓陡的地方補滿，不要斷開
        if bot[x] - bot[x - 1] > 1: o[bot[x - 1]:bot[x] + 1, x] = D
    mid = lambda x: round(13.2 + (x - 13) * .02)
    for x in range(13, 36):   # 脊椎：淺色一節一節；上面短棘，下面肋骨往後斜
        c = mid(x); o[c, x] = T if x % 2 else L
        if x % 2: o[top[x] + 2:c - 1, x] = M
        else:
            for y in range(c + 2, bot[x] - 1):
                q = x + (y - c) // 3
                if q < 36 and y < bot[q] - 1: o[y, q] = L if y < c + 5 else M
    for x in range(5, 12): o[top[x] + 1:bot[x], x] = M   # 頭：顏色淺一點的骨板
    line(o, [(12, 9), (12, 16), (10, 18)], D); line(o, [(10, 11), (10, 16)], L); line(o, [(7, 8), (11, 8)], L)
    o[10:13, 7:9] = D; o[10, 7] = B   # 眼眶
    o[9:12, 3] = D; o[8, 3] = D; o[9, 4] = rgb('#F1E0AC'); o[8, 4] = rgb('#F1E0AC'); o[10, 4] = D; o[11:13, 4] = L; o[12:15, 5] = L; o[14:17, 6] = L   # 下頜又陡又長，尖端翹到眼睛上面，嘴裂開口朝上
    o[8:10, 5] = D
    line(o, [(13, 17), (17, 18)], T)   # 胸鰭
    for k, x in enumerate(range(18, 25)):   # 背鰭：小三角
        n = (1, 3, 4, 4, 3, 2, 1)[k]; o[top[x] - n:top[x], x] = (B, M)[k % 2]; o[top[x] - n, x] = D
    line(o, [(16, 21), (18, 23)], D); o[21, 17:19] = M; o[22, 18] = M   # 腹鰭
    for k, x in enumerate(range(22, 36)):   # 臀鰭：低而長的一排鰭條，快接到尾巴
        n = 3 if k < 5 else 2 if k < 11 else 1; o[bot[x] + 1:bot[x] + n + 1, x] = D if k % 2 == 0 else L
    for i in range(10):   # 尾鰭：兩葉，深叉
        for e, sg in ((12 - round(i * .8), 1), (15 + round(i * .85), -1)):
            wd = (2, 3, 4, 5, 5, 4, 4, 3, 2, 1)[i]
            for j in range(wd): o[e + sg * j, 36 + i] = D if j == 0 else (B if (i + j) % 2 else M)
    return o

def main():
    out = ROOT / 'out'; out.mkdir(exist_ok=True); pics = {}
    tri, urc, crab = cut('sheet1.png', 9)
    pics['elrathia'], pics['star_urchin'], pics['mesolim'] = trilobite(tri), urchin(urc), horseshoe(crab)
    four, three = cut('sheet4.png', 8), cut('sheet5.png', 8)
    pics['sharktooth'], pics['deer'], pics['eleph'], pics['diplomystus'] = tooth(three[0]), antler(four[1]), molar(three[1]), fish()
    sheet = Image.new('RGB', (4 * 300 + 12, 2 * 300 + 12), '#2C3134')
    for i, (n, a) in enumerate(pics.items()):
        p = picture(*icon(a, ~key_mask(a), 48, 40, 1)); p.save(out / f'{n}-48.png'); print(n, a.shape[1], 'x', a.shape[0])
        b = p.resize((288, 288), Image.NEAREST); sheet.paste(b, (12 + i % 4 * 300, 12 + i // 4 * 300), b)
    sheet.save(ROOT / 'contact.png')

if __name__ == '__main__': main()
