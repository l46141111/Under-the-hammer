#!/usr/bin/env python3
"""手畫的圖示：防震固定座整張、琥珀裡的小蟲、阿肯色石英的下端。輸出洋紅底的原圖到 art/scenes/icons/raw/，再跑 icons.py。
用法：python tools/art/icon_hand.py
防震固定座照土木的隔震做法：上下鋼板中間夾兩個積層橡膠隔震墊（黑橡膠和薄鋼板一層一層疊），再橫放一支油壓阻尼器。
小蟲是雙翅目的蚊蚋（波羅的海琥珀裡最常見的一類）：小頭、拱起的胸、細長的腹、一對翅膀、六隻腳。"""
from pathlib import Path
import numpy as np
from PIL import Image
RAW = Path(__file__).resolve().parents[2] / 'art/scenes/icons/raw'
MAG = (255, 0, 255)
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))

def quake():
    im = Image.new('RGB', (74, 74), MAG); p = im.load()
    def R(x, y, w, h, c):
        for j in range(y, y + h):
            for i in range(x, x + w): p[i + 10, j + 10] = rgb(c)
    O, S0, S1, S2, S3 = '#272F38', '#4E5B66', '#76858F', '#9DABB3', '#D3DCDF'
    # 紫水晶：左亮、中間平、右暗的三個柱面，上面收成尖頂
    for y in range(0, 21):
        half = min(7, 1 + (y * 7) // 8); l, r = 27 - half, 26 + half
        R(l, y, r - l + 1, 1, '#35194F')
        for x in range(l + 1, r):
            top = y < 9; t = (x - l) / max(1, r - l)
            c = ('#E9D3F5' if t < .34 else '#A66FCB' if t < .68 else '#6F3E9C') if top else ('#C79AE3' if t < .3 else '#8E53BC' if t < .7 else '#5A2D86')
            R(x, y, 1, 1, c)
    R(21, 9, 5, 1, '#F6ECFB'); R(26, 8, 5, 1, '#C79AE3')
    R(22, 11, 1, 7, '#F6ECFB'); R(25, 12, 1, 8, '#A66FCB'); R(28, 13, 1, 6, '#7A43A8'); R(31, 12, 1, 5, '#7A43A8')
    # 胡桃木座
    R(16, 20, 22, 5, '#2E1B12'); R(17, 21, 20, 1, '#A9754A'); R(17, 22, 20, 2, '#74472B'); R(20, 23, 6, 1, '#5A351F'); R(29, 22, 5, 1, '#8A5836')
    def plate(x, y, w, bolts):
        R(x + 2, y, w - 4, 1, O); R(x + 1, y + 1, w - 2, 1, O); R(x + 2, y + 1, w - 4, 1, S2)
        R(x, y + 2, w, 5, O); R(x + 1, y + 2, w - 2, 1, S3); R(x + 1, y + 3, w - 2, 2, S1); R(x + 1, y + 5, w - 2, 1, S0)
        for b in bolts: R(b, y + 3, 2, 2, O); R(b, y + 3, 1, 1, S3)
    # 積層橡膠隔震墊：法蘭鋼板、厚的黑橡膠夾三層薄鋼板
    plate(1, 24, 52, (5, 47)); plate(1, 46, 52, (5, 47))
    for x in (2, 40):
        R(x, 31, 12, 2, O); R(x + 1, 31, 10, 1, S2); R(x, 44, 12, 2, O); R(x + 1, 44, 10, 1, S2)
        R(x + 1, 33, 10, 11, '#15171B')
        for y in (35, 38, 41): R(x + 2, y, 8, 1, '#76858F'); R(x + 3, y, 2, 1, '#C3CCD0')
        for y in (33, 36, 39, 42): R(x + 3, y, 2, 2, '#3A3F48')
    # 油壓阻尼器：水平放在隔震層裡。左端的座固定在下鋼板、右端的座固定在上鋼板，上下錯動時鋼桿在油缸裡伸縮
    R(15, 36, 5, 10, O); R(16, 37, 3, 8, S1); R(16, 37, 1, 8, S3); R(16, 39, 3, 3, O); R(17, 40, 1, 1, S3)
    R(34, 31, 5, 13, O); R(35, 31, 3, 12, S1); R(35, 31, 1, 12, S3); R(35, 39, 3, 3, O); R(36, 40, 1, 1, S3)
    R(29, 38, 6, 5, O); R(29, 39, 6, 1, '#FFFFFF'); R(29, 40, 6, 1, S2); R(29, 41, 6, 1, S0)
    R(19, 36, 11, 9, O)
    for k, c in enumerate(('#FFC46E', '#F6A046', '#EE8627', '#EE8627', '#C95A17', '#C95A17', '#96400F')): R(20, 37 + k, 9, 1, c)
    for x in (20, 27): R(x, 37, 2, 7, S1); R(x, 37, 2, 1, S3); R(x, 42, 2, 2, S0)
    im.save(RAW / 'quake-hand.png')

GNAT = ['..........ww....',
        '........wwvww...',
        '......wwvvww....',
        '.a...wwvww......',
        '..abbwvw........',
        '.abkbbbkk.......',
        '..kkbbbbbkbkk...',
        '..l.l.lkbkbkbkk.',
        '.l..l..l..kkkk..',
        '.l.l...l........',
        'l..l....l.......']
GPAL = {'k': '#3A170B', 'b': '#6B3114', 'a': '#5A2610', 'l': '#6E2F0E', 'w': '#C97A1C', 'v': '#FFD27A'}

def amber():
    a = np.asarray(Image.open(RAW / 'amber.png').convert('RGB')); g = a[9::18, 9::18].copy()   # 一格 18 像素
    ys, xs = np.nonzero(~((g[..., 0] > 200) & (g[..., 1] < 60) & (g[..., 2] > 200))); y0, x0 = ys.min() + 10, xs.min() + 9
    for y, r in enumerate(GNAT):
        for x, c in enumerate(r):
            if c != '.': g[y0 + y, x0 + x] = rgb(GPAL[c])
    Image.fromarray(g).save(RAW / 'amber-hand.png')

def quartz():
    """阿肯色石英：Gemini 那張（fix1.png 左半，一格 9 像素）下端是斷口，換成跟上端一樣的六面尖頂。
    晶體是 45 度斜的，把上端對著晶體的長軸翻過去就是下端：(x, y) → (y + k, x - k)，稜線會剛好接上。"""
    from icons import snap
    a = snap(np.asarray(Image.open(RAW / 'fix1.png').convert('RGB').crop((0, 0, 576, 864))), 9)
    fg = ~((a[..., 0] > 200) & (a[..., 1] < 90) & (a[..., 2] > 200)); ys, xs = np.nonzero(fg)
    k = xs.min() - ys.min(); s = xs - ys; s0 = 2 * k   # 翻過去以後左邊界跟原本一樣
    out = a.copy(); H, W = fg.shape; cut = s0 - (s.max() - 34)   # 尖頂加一小段柱面
    yy, xx = np.mgrid[0:H, 0:W]; low = xx - yy < cut; sx, sy = yy + k, xx - k   # 反過來查：下端的 (x, y) 來自上端
    ok = low & (sx >= 0) & (sx < W) & (sy >= 0) & (sy < H); out[low] = MAG; out[ok] = a[sy[ok], sx[ok]]
    m = ok & ~((out[..., 0] > 200) & (out[..., 1] < 90) & (out[..., 2] > 200)); tip = m & (xx - yy < cut - 8)
    f = out.astype(float); f[tip] = f[tip] * [.84, .89, .93]; out = np.clip(f, 0, 255).astype(np.uint8)   # 下端背光，暗一點
    Image.fromarray(out).save(RAW / 'ark-quartz-hand.png')

quake(); amber(); quartz()
