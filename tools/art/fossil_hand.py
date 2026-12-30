#!/usr/bin/env python3
"""化石：Gemini 的圖還原成一格一像素後，把不符合物種特徵的地方逐格改掉，再輸出 48、32、16 三種大小，存成遊戲讀的 src/assets/48n-化石圖.js。
用法：python tools/art/fossil_hand.py
特徵和來源在 art/scenes/fossils/prompts.md。輸出：art/scenes/fossils/out/<代號>-48.png 和 contact.png（放大 6 倍，核對用）。"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, str(Path(__file__).parent))
from icons import code, icon, picture, snap, tidy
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
        x = np.nonzero(m[y])[0]; x = x[(x > 2) & (x < w - 3)]; x0, x1 = x[0], x[-1]; n = 2 * round(np.interp(y, (16, 22, 30, 34, 40, 43, h - 1), (14.4, 14.4, 13.6, 12.6, 9.4, 7.2, 4.4)))
        src = np.rint(np.linspace(x0, x1, n)).astype(int); o[y, w // 2 - n // 2:w // 2 + n // 2] = a[y, src]
    a = o; o[h - 1, w // 2 - 1:w // 2 + 1] = MAG   # 尾板後緣中間有小缺口
    m = ~key_mask(a); g = a.astype(int).mean(-1); v = np.clip(18 + (g - 50) * 1.35, 24, 190)   # 去掉偏藍，拉開明暗：頁岩上的深灰黑色
    a[m] = np.stack([v * 1.03 + 2, v, v * .95], -1)[m].clip(0, 255).astype(np.uint8)
    D, G = rgb('#1E1C1A'), rgb('#5C5853')
    for x, d in ((0, 1), (w - 1, -1)):   # 頰刺：貼著胸部往後，照標本伸到第四節旁邊，收尖
        a[15:21, x] = D; a[15:19, x + d] = G; a[19:23, x + d] = D
    return a

def urchin(a):
    """外形用 Gemini 的，花瓣和透孔照標本重畫：科博館高雅孔盾海膽 F034464 的照片，比例量自水湳洞化石的照片。
    花瓣從中心到半徑的四成多，兩側是寬的孔帶；透孔是長卵形，從半徑約五成半到七成五，外面還有一圈完整的殼；孔裡填砂，所以是暗的。"""
    m = ~key_mask(a); h, w = a.shape[:2]; cy, cx = (h - 1) / 2, (w - 1) / 2; yy, xx = np.mgrid[:h, :w]; dy, dx = yy - cy, xx - cx; r = np.hypot(dy, dx * h / w)
    a[r < 17.4] = rgb('#E9D3A8'); g = a.astype(int).mean(-1); a[m & (g < 190)] = (a[m & (g < 190)] * .8).astype(np.uint8); a[m & (g < 140)] = rgb('#6E4526')
    a[(r < 17) & (dy - dx > 21)] = rgb('#DFC798'); a[(r < 17) & (dx + dy < -19)] = rgb('#F2E0BA')
    for t in (-90, -18, 198, 54, 126):
        c, s = np.cos(np.radians(t)), np.sin(np.radians(t)); al = dx * c + dy * s; ac = abs(dy * c - dx * s); L = 9.6 if t == -90 else 9
        u = np.clip(al / L, 0, 1); hw = 2.15 * np.sin(np.pi * u ** 1.5) ** .7; on = (al > 2) & (al < L + .3)
        a[on & (ac < hw + .45)] = rgb('#9C6E42'); a[on & (ac < hw - .55)] = rgb('#F0DDB6')
        a[(abs(al - L + .3) <= .75) & (ac < 1)] = rgb('#9C6E42')   # 末端閉合
        a[((al - 13) / 2.5) ** 2 + (ac / 1.35) ** 2 <= 1] = rgb('#5A381E')
    for y, x in ((-1, -1), (-1, 1), (1, -1), (1, 1)): a[h // 2 + y - (h % 2 == 0), w // 2 + x - (w % 2 == 0)] = rgb('#5A381E')   # 4 個生殖孔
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
    照 Wikipedia 的索倫霍芬標本照片量比例；尾劍 48 格放不下完整長度。"""
    o = slab(48, 38, (6, 4, 7, 5), 4); D, M, L, H, S = map(rgb, ('#6A3F1E', '#9A6C3C', '#B98548', '#D3A468', '#7D522B'))
    head = a[3:19, 4:30]; dark = head.astype(int).sum(-1) < 560   # 棕色的部分才搬
    o[2:18, 6:32][dark] = head[dark]; c = 6 + 12   # 中軸在第 18 欄
    for y, hw in enumerate((8, 9, 9, 8, 8, 7, 7, 6, 5, 4, 4, 3, 2), 17):   # 後體：前面最寬，往後收成接近三角形
        o[y, c - hw:c + hw + 1] = L; o[y, c + 1:c + hw + 1] = M; o[y, c - hw] = o[y, c + hw] = D
        if hw > 4: o[y, c - hw // 2 - 1] = S; o[y, c + hw // 2 + 1] = S   # 兩側的稜
        o[y, c] = H if y % 2 else L
    for k, q in enumerate((10, 9, 8, 7, 5, 4)):   # 活動刺 6 對，往後斜；最前面那根短，藏在頰刺旁邊
        y = 18 + 2 * k
        for d in (-1, 1):
            o[y, c + d * q] = o[y + 1, c + d * (q + 1)] = D
            if k: o[y + 2, c + d * (q + 1)] = D
    o[17, c - 7:c + 8] = D; o[29, c - 3] = o[29, c + 3] = o[30, c - 3] = o[30, c + 3] = D   # 最後一對是固定的尖角，不是活動刺
    o[30:42, c - 1] = D; o[30:45, c] = H; o[30:43, c + 1] = S; o[45:47, c] = D
    for x, d in ((c - 12, 1), (c + 13, -1)):   # 頰刺：伸到後體一半的地方（頭胸甲寬 26 格，左右各貼著自己那一邊）
        o[18:23, x] = D; o[18, x + d] = L; o[19:21, x + d] = L if d < 0 else o[19:21, x + d]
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
    """真鯊牙：外形用 Gemini 第一次畫的（raw/sheet2-fine.png，寬三角、粗鋸齒，Wei 說實體就是這樣）。
    台灣六重溪層的公牛鯊牙（論文圖 9）寬比高多一到三成，所以高度縮成 41 格；鋸齒沿牙冠兩邊隔一格一個。"""
    o, _ = clean(a, 46); o = squash(o, 46, 41); o = np.pad(o, ((0, 0), (1, 1), (0, 0))); o[:, 0] = o[:, -1] = MAG
    m = ~key_mask(o); p = np.pad(m, 1); edge = m & ~(p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:]); o[edge] = rgb('#23292D'); h = len(o)
    warm = lambda y: (lambda c: c[0] > c[2] + 12)(o[y, np.nonzero(m[y])[0][0] + 2].astype(int)); root = next(y for y in range(h // 2, h) if warm(y))
    o[root:][edge[root:]] = rgb('#51453C')
    for y in range(3, root - 1, 2):
        xs = np.nonzero(m[y])[0]
        for x, d in ((xs[0], -1), (xs[-1], 1)): o[y, x + d] = rgb('#3A4348'); o[y, x] = rgb('#6D787D')
    return o

def antler(a):
    """四不像鹿角（raw/sheet6.png）：照科博館的四不像角模型畫。主幹離基部一段才分前後；後枝又長又直、往後伸、不再分；
    前枝往上，先有一個小叉，頂端再分成兩枝。沒有眉枝。"""
    a = a.copy(); a[-8:, :26][~key_mask(a[-8:, :26])] = MAG   # 截圖時的游標
    m = ~key_mask(a); ys, xs = np.nonzero(m.any(1))[0], np.nonzero(m.any(0))[0]; a = a[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1]
    return squash(a, 45, 48)

def line(o, pts, c):
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        n = max(abs(x1 - x0), abs(y1 - y0), 1)
        for i in range(n + 1): o[round(y0 + (y1 - y0) * i / n), round(x0 + (x1 - x0) * i / n)] = c

def squash(a, w, h):
    """縮幾格：平均抽掉幾列幾欄，不混色。"""
    H, W = a.shape[:2]; f = lambda n, k: ((np.arange(k) + .5) * n / k).astype(int)
    return a[f(H, h)][:, f(W, w)].copy()

def molar(a):
    """古菱齒象臼齒，咀嚼面（raw/sheet5.png，抽掉幾欄縮到 48 格）。後來照科博館標本改畫過細密平行的 11 片，Wei 2026/12/30 看過說用這一版。"""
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

def outline(o, c):
    """最外圈補成一格深色描邊。"""
    m = ~key_mask(o); p = np.pad(m, 1); o[m & ~(p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:])] = c; return o

def galene(a):
    """顆粒靜蟹（raw/sheet7.png）。照三件台灣標本的照片：背甲很大、寬約長的 1.4 倍、前面圓後面收窄，兩道縱溝，表面細顆粒；螯收在背甲前面。
    螯腳照 Gemini 的位置不要移：往下移會切掉腕節，看起來斷開（Wei 2026/12/30 圈出來的）。長節加粗，從背甲前側角接出來。顆粒和縱溝手補。"""
    o = a.copy(); W = a.shape[1]; c = W // 2; dark, light, line, D, M, H = map(rgb, ('#A5713A', '#D6A562', '#7F5228', '#5D3B2A', '#A36C38', '#C08B49'))
    ARM = {10: 'DHHHMD', 11: 'DHHHMMD', 12: '.DHHHMD', 13: '..DHHMD', 14: '...DHMD', 15: '...DMMD'}   # 左邊的腕節和長節，從第 6 欄開始；右邊左右對稱
    for y, row in ARM.items():
        for k, ch in enumerate(row):
            if ch != '.':
                for x in (6 + k, W - 7 - k): o[y, x] = {'D': D, 'H': H, 'M': M}[ch]
    for y in range(12, 25):   # 兩道縱溝：前面往外張，往後靠攏
        k = round(np.interp(y, (12, 17, 24), (6, 4, 3)))
        for x in (c - 1 - k, c + k): o[y, x] = line
    r = np.random.default_rng(7); n = 0
    while n < 26:
        y, x = r.integers(12, 24), r.integers(14, W - 14)
        if abs(o[y, x].astype(int) - np.array(rgb('#BC8845'))).sum() < 60: o[y, x] = dark if n % 2 else light; n += 1
    return o

def oyster(a):
    """巨牡蠣（raw/sheet7.png）：真標本長是寬的兩倍多、上下差不多寬、往一邊彎。拉長到 47 格、再照弧線一列一列平移。"""
    h, w, n = 47, 21, 7; b = squash(a, w, h); o = np.full((h, w + n, 3), MAG, np.uint8); D, S = rgb('#5B4F47'), rgb('#83766A')
    for y in range(h):
        d = round(n * (1 - np.sin(np.pi * (.1 + .8 * y / (h - 1)))) / (1 - np.sin(np.pi * .1))); o[y, d:d + w] = b[y]
    g = o.astype(int).sum(-1); m = ~key_mask(o); f = o.astype(int); grey = (f[..., 0] - f[..., 2] < 55) & (f[..., 0] > f[..., 2]); g[~grey] = 500; up = np.roll(g, 1, 0)
    o[m & (g < 480) & (g > 330)] = S   # 殼層的邊緣加深，底下那一格提亮，一層一層才看得出來
    o[1:][m[1:] & (up[1:] < 480) & (up[1:] > 330) & (g[1:] > 520)] = rgb('#EDE4CF')
    return outline(o, D)

def tower(h=48):
    """塔螺，照兩件新第三紀的錐螺標本照重畫（Neogene Atlas：T. cookei UF 132838、T. alumensis）。
    高約寬的三倍；螺層很多、一層比一層大一點，兩側平順；縫線細，由左下往右上斜（右旋的殼，斜反了就變左旋）；每層兩道隆起的螺肋；殼口在右下，圓角、淺色的唇。配色照牡蠣：灰米色加一點赭色和灰綠。"""
    k = h / 48; w = round(19 * k); o = np.full((h, w, 3), MAG, np.uint8); c = 8.2 * k; base = 40.5 * k
    ramp = [rgb(x) for x in ('#6B5A4A', '#8C7860', '#AC967A', '#C6B294', '#DBCAAC', '#EDE2C9')]; D, ochre, moss = rgb('#54463B'), rgb('#C79A58'), rgb('#9A9C84')
    edge = [-1.5]; step = 3 if h > 32 else 2.6
    while edge[-1] < h + 4: edge.append(edge[-1] + step); step *= 1.14 if h > 32 else 1.15
    r = np.random.default_rng(5); spot = [(r.uniform(8, 40) * k, r.uniform(-.7, .8), r.uniform(1.6, 3) * k, n % 3 == 2) for n in range(6)]
    for y in range(h):
        for x in range(w):
            q = y + (x - c) * .26; n = max(i for i, e in enumerate(edge) if e <= max(q, -1.5)); z = edge[n + 1] - edge[n]; f = (q - edge[n]) / z
            hw = .9 * k + 7.4 * k * min(y, base) / base; ridge = max(np.exp(-((f - .4) / .12) ** 2), np.exp(-((f - .82) / .12) ** 2))
            b = hw; t = (x - c) / max(hw, .5)
            if y > base: b = hw * np.sqrt(max(0, 1 - ((y - base) / (5.2 * k)) ** 2))
            if abs(x - c) > b: continue
            v = 3.5 - 1.5 * max(0, t) ** 1.3 - (.9 if t < -.75 else 0) + (.5 if -.6 < t < -.1 else 0) + 1.9 * (ridge - .5)
            if y > base: v -= (y - base) / (5 * k)
            col = ramp[int(np.clip(round(v), 1, 5))]
            for sy, st, sr, g in spot:
                if (y - sy) ** 2 + ((t - st) * hw) ** 2 * .6 < sr ** 2: col = tuple(int(a * (.62 if g else .55) + b * (.38 if g else .45)) for a, b in zip(col, moss if g else ochre))   # 淡淡一層，不要一塊一塊
            if q - edge[n] < 1 and y < base + 1 and n: col = ramp[0] if t > -.5 else ramp[1]   # 縫線
            o[y, x] = col
    # 殼底和殼口：體螺層從左邊斜收到殼口下緣；殼口圓角、上緣貼著縫線往右上斜，外唇和螺層側面接成一條線
    P = lambda pts: [((x + .5) * k, (y + .5) * k) for x, y in pts]
    def poly(pts, c0):
        im = Image.new('L', (w * 8, h * 8)); ImageDraw.Draw(im).polygon([(a * 8, b * 8) for a, b in P(pts)], fill=255); o[np.asarray(im.resize((w, h), Image.BOX)) > 127] = c0
    o[round(41 * k):] = MAG
    poly([(.4, 40), (16.5, 38), (16.5, 46), (9, 46.6), (5.5, 44.4), (1.2, 42)], ramp[3]); poly([(1.6, 42), (9, 41), (9, 46), (5.5, 43.8)], ramp[2])
    poly([(7.6, 40.4), (10, 38.6), (15.6, 37.6), (17, 39.4), (16.8, 45.2), (15.4, 46.8), (9.2, 46.8), (7.8, 45)], ramp[5])
    poly([(9.4, 41), (11, 39.8), (14.8, 39), (15.6, 40.2), (15.4, 44.4), (14.4, 45.4), (10.4, 45.4), (9.4, 44.2)], rgb('#8A6240'))
    poly([(9.4, 41), (11, 39.8), (14, 39.2), (13.4, 43), (10, 43.6)], rgb('#4F3829'))
    return outline(o, D)

def dollar(a):
    """餅乾海膽 Laganum（raw/sheet7.png 的輪廓和顏色）。照兩件大漢溪的標本：圓角五邊形，邊緣一圈隆起，內側一圈淺溝，中間微凸；五片細長花瓣到半徑的三分之二，兩條孔帶在末端快要閉合。沒有透孔。"""
    m = ~key_mask(a); h, w = m.shape; D, S, B, L, H = map(rgb, ('#5E4D3E', '#94866C', '#BDB093', '#CFC3A6', '#E2D8BD')); o = np.full_like(a, MAG); o[m] = B
    d = np.zeros((h, w), int); q = m.copy()   # 離邊緣幾格
    while q.any(): d[q] += 1; p = np.pad(q, 1); q = q & p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:] & p[:-2, :-2] & p[2:, 2:] & p[:-2, 2:] & p[2:, :-2]
    yy, xx = np.mgrid[:h, :w]; cy, cx = h / 2 - .2, (w - 1) / 2; lit = (yy - cy) + (xx - cx) * .8
    o[d == 1] = D; o[(d == 2) | (d == 3)] = L; o[((d == 2) | (d == 3)) & (lit < -8)] = H; o[((d == 2) | (d == 3)) & (lit > 12)] = B
    o[d == 4] = S; o[(d > 4) & (lit < -7)] = L; o[(d > 4) & (lit > 13)] = rgb('#AEA083')
    R = h * .475
    for t in (-90, -18, 198, 54, 126):
        cs, sn = np.cos(np.radians(t)), np.sin(np.radians(t)); dy, dx = yy - cy, xx - cx; al = dx * cs + dy * sn; ac = abs(dy * cs - dx * sn); Ln = R * .68
        hw = (2.3 if h > 32 else 1.75) * np.sin(np.pi * np.clip((al - 1.5) / (Ln - 1.5), 0, 1)); on = (al > 2) & (al < Ln); o[on & (ac < hw + .45)] = rgb('#7F7058'); o[on & (ac < hw - .55)] = L
    o[(abs(yy - cy) < 1) & (abs(xx - cx) < 1)] = rgb('#7F7058')
    return o

def less(a, n, keep):
    """縮到 n 格以內（展示廳用 32、貨架用 16）：每一格取最接近中間的顏色，不混色；外圈換成深色描邊。keep：佔多少才算有，細長的要低一點才不會斷。"""
    h, w = a.shape[:2]; k = min(1, n / max(h, w)); fg = ~key_mask(a)
    if k == 1: return a
    H, W = round(h * k), round(w * k); o = np.full((H, W, 3), MAG, np.uint8); lum = a.astype(int).sum(-1); dark = np.median(a[fg][lum[fg].argsort()[:max(1, fg.sum() // 12)]], 0)
    for y in range(H):
        for x in range(W):
            ys, xs = slice(int(y * h / H), -int(-(y + 1) * h // H)), slice(int(x * w / W), -int(-(x + 1) * w // W)); q = fg[ys, xs]
            if q.mean() < keep: continue
            c = a[ys, xs][q].astype(int); o[y, x] = c[abs(c - c.mean(0)).sum(1).argmin()]
    q = ~key_mask(o); p = np.pad(q, 1); o[q & ~(p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:])] = dark
    return o

def small(n, a, z):
    """32 和 16 格另外處理，平均縮小會把節、花瓣、齒板糊掉。這兩種只在展示廳和貨架上出現，數量（13 節、6 根刺）放不下，只保留看得出來的樣子。"""
    if n == 'elrathia':   # 照 48 格的輪廓重畫：半圓的頭、三葉、一亮一暗的胸節（32 格 9 節、16 格 4 節）
        H, w, head, tail = (32, 22, 10, 4) if z == 32 else (16, 12, 5, 3); c = w // 2; ax = 3 if z == 32 else 1; o = np.full((H, w, 3), MAG, np.uint8); D, G, L, W = map(rgb, ('#1E1C1A', '#55514C', '#7B766F', '#989289'))
        for y in range(H):
            t = (y - head) / (H - head); hw = round(c * np.sqrt(1 - ((head - 1 - y) / (head + .3)) ** 2)) if y < head else round((c - (z == 32)) * (1 - .55 * t ** 2.4)); o[y, c - hw:c + hw] = G
            if head <= y < H - tail:
                if (y - head) % 2: o[y, c - hw:c + hw] = L; o[y, c - ax:c + ax] = W
                else: o[y, c - hw:c + hw] = D
            if y >= 3 * z // 32: o[y, c - ax - 1] = o[y, c + ax] = D
            if z == 32 and 3 <= y < head - 1: o[y, c - ax:c + ax] = L; o[y, c - ax - 4 + (y > 5)] = o[y, c + ax + 3 - (y > 5)] = D if 4 <= y <= 7 else G
        for x in (0, w - 1): o[head - 1:head + 3 * z // 32, x] = D   # 頰刺
        q = ~key_mask(o); p = np.pad(q, 1); o[q & ~(p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:])] = D; return o
    if n == 'star_urchin':   # 花瓣畫成五條，透孔一到兩格
        o = squash(a, z, round(38 * z / 40)); h, w = o.shape[:2]; cy, cx = (h - 1) / 2, (w - 1) / 2; yy, xx = np.mgrid[:h, :w]; r = np.hypot(yy - cy, (xx - cx) * h / w); R = h / 2; o[r < R * .86] = rgb('#E9D3A8')
        for t in (-90, -18, 198, 54, 126):
            cs, sn = np.cos(np.radians(t)), np.sin(np.radians(t)); dy, dx = yy - cy, xx - cx; al = dx * cs + dy * sn; ac = abs(dy * cs - dx * sn)
            if z == 32: o[(al > 1.5) & (al < R * .48) & (ac < 1.7)] = rgb('#9C6E42'); o[(al > 2) & (al < R * .42) & (ac < .6)] = rgb('#F0DDB6'); o[(al > R * .58) & (al < R * .8) & (ac < .8)] = rgb('#5A381E')
            else: o[(al > .5) & (al < R * .42) & (ac < .6)] = rgb('#B98C5C'); o[round(cy + sn * R * .68), round(cx + cs * R * .68)] = rgb('#5A381E')
        return o
    if n == 'diplomystus':   # 石板縮小，魚用同一個輪廓：背鰭、臀鰭、分叉的尾巴、淺色脊椎
        D, B, T = map(rgb, ('#33201A', '#6B4429', '#C99F68'))
        if z == 32: o = slab(22, 32, (5, 3, 4, 5), 11); top, bot, x1, my = np.interp(range(32), (2, 5, 9, 14, 23), (6, 5, 4.6, 5.6, 8)), np.interp(range(32), (2, 4, 7, 11, 16, 23), (8, 11, 13.4, 14, 12.8, 10)), 24, 9
        else: o = np.full((12, 16, 3), MAG, np.uint8); o[:, 1:15] = o[1:11] = rgb('#A6825A'); o[1:11, 1:15] = rgb('#F1E0AC'); top, bot, x1, my = np.interp(range(16), (1, 4, 7, 11), (3, 2.6, 3, 4.6)), np.interp(range(16), (1, 3, 5, 8, 11), (4, 7, 7.6, 7, 5.6)), 12, 5
        for x in range(2 if z == 32 else 1, x1):
            a0, b0 = round(top[x]), round(bot[x]); o[a0:b0 + 1, x] = B
            if z == 32: o[a0, x] = o[b0, x] = D
            if x > x1 // 3: o[my, x] = T
        if z == 32:
            for x in range(10, 22, 2): o[my + 2:round(bot[x]) - 1, x] = T
            o[7:9, 5] = D; o[5, 2] = D; o[6:12, 8] = D; o[4, 11:15] = B; o[3, 12:14] = D; o[2, 13] = D; o[15, 11] = D
            for k, x in enumerate(range(15, 23)): o[round(bot[x]) + 1:round(bot[x]) + (3 if k < 4 else 2), x] = D if k % 2 == 0 else T
            for i in range(6): o[8 - i:11 - i, x1 + i] = D, B, B; o[9 + i:12 + i, x1 + i] = B, B, D
        else:
            o[4, 3] = D; o[1, 6] = o[2, 6] = D; o[8, 8] = o[7, 9] = D
            for i in range(3): o[4 - i, x1 + i] = o[6 + i, x1 + i] = D
        return o
    if z == 32 and n == 'sanddollar': return dollar(squash(a, 32, 32))
    if z == 16 and n == 'sanddollar':
        o = squash(a, 16, 16); m = ~key_mask(o); o[m] = rgb('#C9BD9F'); outline(o, rgb('#5E4D3E'))
        for y, x in ((3, 7), (4, 7), (5, 7), (6, 3), (6, 4), (7, 5), (6, 11), (6, 10), (7, 9), (9, 6), (10, 5), (11, 5), (9, 8), (10, 9), (11, 9), (7, 7), (8, 7)): o[y, x] = rgb('#7F7058')
        return o
    if n == 'snail' and z == 32: return tower(32)
    if n == 'snail':   # 16 格只留外形、斜的縫線和殼口
        o = np.full((16, 8, 3), MAG, np.uint8); S, M, L, H = map(rgb, ('#54463B', '#B8A486', '#D8C8AA', '#8C7860'))
        for y in range(16):
            hw = .7 + 2.6 * y / 13 if y < 14 else 3.3 - (y - 13) * .8
            for x in range(8):
                if abs(x - 3.2) <= hw + .3: o[y, x] = H if (y * 2 + x) % 6 < 2 and 2 < y < 13 else L if x < 4 else M
        outline(o, S); o[1:3, 3] = L; o[11:15, 4:8] = S; o[12:14, 4:7] = L; o[12:14, 5:7] = rgb('#5A3F2C'); return o
    if z == 16 and n == 'oyster':
        o = squash(a, 9, 16); outline(o, rgb('#6E6157'))
        for y in (4, 7, 10, 13): q = np.nonzero(~key_mask(o[y:y + 1])[0])[0]; o[y, q[1]:q[-1]] = rgb('#8C7F71')
        return o
    if n == 'oyster': return outline(squash(a, round(a.shape[1] * z / 48), z), rgb('#5B4F47'))
    if n in ('eleph', 'mesolim'): return squash(a, round(a.shape[1] * z / 48), round(a.shape[0] * z / 48))
    return less(a, z, .4 if n == 'deer' else .5)

def main():
    out = ROOT / 'out'; out.mkdir(exist_ok=True); pics = {}
    tri, urc, crab = cut('sheet1.png', 9)
    pics['elrathia'], pics['star_urchin'], pics['mesolim'] = trilobite(tri), urchin(urc), horseshoe(crab)
    fine, two, one = cut('sheet2-fine.png', 4.5), cut('sheet5.png', 8), cut('sheet6.png', 16)
    pics['sharktooth'], pics['deer'], pics['eleph'], pics['diplomystus'] = tooth(fine[0]), antler(one[0]), molar(two[1]), fish()
    c, y, t, d = cut('sheet7.png', 9); pics.update(crab=galene(c), oyster=oyster(y), snail=tower(), sanddollar=dollar(d))   # 大溪的四種
    sheet = Image.new('RGB', (4 * 300 + 12, 3 * 300 + 12), '#2C3134')
    data = {}
    for i, (n, a) in enumerate(pics.items()):
        data[n] = {}
        for z in (48, 32, 16):
            q = a if z == 48 else small(n, a, z); g = icon(q, ~key_mask(q), z, 40 if z > 16 else 16, 1); data[n][z] = code(*g); p = picture(*g); p.save(out / f'{n}-{z}.png')
            if z == 48: b = p.resize((288, 288), Image.NEAREST); sheet.paste(b, (12 + i % 4 * 300, 12 + i // 4 * 300), b)
    (ROOT.parents[2] / 'src/assets/48n-化石圖.js').write_text('const ART_FOS=' + json.dumps(data, separators=(',', ':')).replace('}},"', '}},\n"') + ';\n', 'utf8')
    sheet.save(ROOT / 'contact.png')

if __name__ == '__main__': main()
