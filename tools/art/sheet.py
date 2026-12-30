#!/usr/bin/env python3
"""場景素材後製：Gemini 生成的大圖 → 遊戲用的像素圖。需要 pillow、numpy。
用法：python tools/art/sheet.py art/scenes/hall/recipe.json
recipe.json 寫每一張原圖怎麼處理（欄位說明見 art/scenes/README.md）：
  plate  整張背景，縮到指定寬度
  sheet  洋紅底的部件表：去背、自動切開、照順序命名、縮到指定寬度
所有圖共用一份配色，不抖色；邊緣不留半透明。輸出：out/*.png、contact.png（放大檢查用）、report.json。"""
import base64, io, json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

def key_mask(a):
    """洋紅底 → True。用色相判斷，JPEG 或縮放造成的雜色也抓得到。"""
    r, g, b = (a[..., i].astype(np.int16) for i in range(3))
    return (np.minimum(r, b) - g > 110) & (abs(r - b) < 90)

def erode(m):
    """往內縮一個像素：最外圈通常混到底色。"""
    p = np.pad(m, 1); return m & p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:]

def despill(a):
    """邊緣沾到的洋紅：把紅、藍壓回接近綠的程度。"""
    f = a.astype(np.int16); r, g, b = f[..., 0], f[..., 1], f[..., 2]
    m = np.minimum(r, b) - g; bad = (m > 18) & (b > g + 18) & (r > g + 18) & (abs(r - b) < 90)
    f[..., 0] = np.where(bad, r - m + 8, r); f[..., 2] = np.where(bad, b - m + 8, b)
    return np.clip(f, 0, 255).astype(np.uint8)

def defringe(a, key, n, leaf=False):
    """離洋紅底 n 個像素以內：紅、藍同時高過綠的部分整個拿掉。細桿子、鍊條才不會變成紫紅色。"""
    near = key.copy()
    for _ in range(n): near = ~erode(~near)
    f = a.astype(np.int16); m = np.minimum(f[..., 0], f[..., 2]) - f[..., 1]; cut = np.where(near & (m > 4), m - 4, 0)
    f[..., 0] -= cut; f[..., 2] -= cut
    d = f[..., 0] - f[..., 1]; pink = near & (d > 6) & (d < 60) & (f[..., 2] >= f[..., 1] - 6); f[..., 0] = np.where(pink, f[..., 1] + 6, f[..., 0])   # 灰色的細桿子沾到底色會偏粉紅
    if leaf:
        hole = np.minimum(f[..., 0], f[..., 2]) - f[..., 1] > 2   # 葉子之間小到沒去背的洞
        fix = hole if leaf == 'holes' else near | hole            # 山和樹：靠近底色的地方也不該有比綠還高的紅
        f[..., 0] = np.where(fix, np.minimum(f[..., 0], f[..., 1]), f[..., 0]); f[..., 2] = np.where(fix, np.minimum(f[..., 2], f[..., 1] + 14), f[..., 2])
    return np.clip(f, 0, 255).astype(np.uint8)

def components(mask, gap):
    """切開部件：先把相距 gap 以內的像素連起來，再找連通區塊。回傳 (x0,y0,x1,y1)。"""
    h, w = mask.shape; k = max(1, gap)
    small = mask[:h // k * k, :w // k * k].reshape(h // k, k, w // k, k).any((1, 3)); seen = np.zeros_like(small); out = []
    for y, x in zip(*np.nonzero(small)):
        if seen[y, x]: continue
        st = [(y, x)]; seen[y, x] = True; ys, xs = [], []
        while st:
            cy, cx = st.pop(); ys.append(cy); xs.append(cx)
            for ny in range(max(0, cy - 1), min(small.shape[0], cy + 2)):
                for nx in range(max(0, cx - 1), min(small.shape[1], cx + 2)):
                    if small[ny, nx] and not seen[ny, nx]: seen[ny, nx] = True; st.append((ny, nx))
        sub = mask[min(ys) * k:(max(ys) + 1) * k, min(xs) * k:(max(xs) + 1) * k]; yy, xx = np.nonzero(sub)
        out.append((min(xs) * k + xx.min(), min(ys) * k + yy.min(), min(xs) * k + xx.max() + 1, min(ys) * k + yy.max() + 1))
    return out

def own(m, k):
    """別的部件伸進這個方框時，只留最大的那一塊。"""
    h, w = m.shape; H, W = -(-h // k), -(-w // k); sm = np.pad(m, ((0, H * k - h), (0, W * k - w))).reshape(H, k, W, k).any((1, 3)); lab = np.zeros((H, W), int); best = (0, 0); n = 0
    for y, x in zip(*np.nonzero(sm)):
        if lab[y, x]: continue
        n += 1; st = [(y, x)]; lab[y, x] = n; c = 0
        while st:
            cy, cx = st.pop(); c += 1
            for ny in range(max(0, cy - 1), min(H, cy + 2)):
                for nx in range(max(0, cx - 1), min(W, cx + 2)):
                    if sm[ny, nx] and not lab[ny, nx]: lab[ny, nx] = n; st.append((ny, nx))
        best = max(best, (c, n))
    return m & np.repeat(np.repeat(lab == best[1], k, 0), k, 1)[:h, :w]

def reading_order(boxes):
    """由上到下分排（中心落在那一排的高度範圍內就算同一排），排內由左到右。"""
    rows = []
    for b in sorted(boxes, key=lambda b: b[1]):
        c = (b[1] + b[3]) / 2
        for r in rows:
            if min(x[1] for x in r) <= c <= max(x[3] for x in r) - .25 * (b[3] - b[1]): r.append(b); break
        else: rows.append([b])
    return [b for r in rows for b in sorted(r)]

def shrink(rgb, alpha, w, h):
    """面積平均縮小（顏色先乘透明度，邊緣不會變髒），透明度最後切成 0 或 255。"""
    a = Image.fromarray((alpha * 255).astype(np.uint8)).resize((w, h), Image.BOX)
    pre = Image.fromarray((rgb * alpha[..., None]).astype(np.uint8)).resize((w, h), Image.BOX)
    A = np.asarray(a, np.float32) / 255; P = np.asarray(pre, np.float32)
    return np.clip(P / np.maximum(A, 1e-3)[..., None], 0, 255).astype(np.uint8), A >= .5

def widen(rgb, W, bands, ov=36):
    """背景接長到 W 像素：不鏡射，每一段（牆、護牆板、地板）各找最像的地方接，沿著差異最小的彎線縫起來，每次接的位置都不同。"""
    out = []
    for y0, y1 in zip(bands, bands[1:]):
        src = rgb[y0:y1].astype(np.float32); w = src.shape[1]; cur = src; used = []; last = w   # last：目前這一段結尾對應原圖的哪一欄
        while cur.shape[1] < W:
            best = None
            for e in range(w * 3 // 4, w + 1, 1):   # 前一段用到第 e 欄為止
                tail = cur[:, cur.shape[1] - (last - e) - ov:cur.shape[1] - (last - e)]
                for a in range(0, w // 4):
                    if any(abs(a - u) < 12 for u in used): continue
                    c = float(((tail[::3, ::3] - src[::3, a:a + ov:3]) ** 2).mean())
                    if best is None or c < best[0]: best = (c, e, a)
            _, e, a = best; used.append(a); end = cur.shape[1] - (last - e); d = ((cur[:, end - ov:end] - src[:, a:a + ov]) ** 2).sum(-1)
            cost = d.copy()
            for y in range(1, len(d)):
                p = np.pad(cost[y - 1], 1, constant_values=np.inf); cost[y] += np.minimum(np.minimum(p[:-2], p[1:-1]), p[2:])
            x = int(cost[-1].argmin()); new = np.concatenate([cur[:, :end], src[:, a + ov:]], 1)
            for y in range(len(d) - 1, -1, -1):
                if y < len(d) - 1: lo = max(0, x - 1); x = lo + int(cost[y, lo:x + 2].argmin())
                new[y, end - ov + x:end] = src[y, a + x:a + ov]
            cur = new; last = w
        out.append(cur[:, :W])
    return np.vstack(out).astype(np.uint8)

LAYER = {'back': 1.0, 'mid': 1.2, 'front': 1.5}   # 三層的粗細：背景 1.5 點、中景 1.25 點、前景 1 點。數字是一格（手機上 1.5 點）放幾個像素塊

def crisp(f, a, sharp):
    """縮小之後把明暗邊界拉回來。f 顏色（float）、a 哪些像素有畫。"""
    f = f.astype(np.float32); f[~a] = f[a].mean(0) if a.any() else 0; p = np.pad(f, ((1, 1), (1, 1), (0, 0)), 'edge')
    blur = sum(p[1 + dy:p.shape[0] - 1 + dy, 1 + dx:p.shape[1] - 1 + dx] for dy in (-1, 0, 1) for dx in (-1, 0, 1)) / 9
    return np.clip(f + (f - blur) * sharp, 0, 255).astype(np.uint8)

def chunky(rgb, al, n, colors=0, sharp=.7):
    """把一張圖改成粗像素：先縮成 1/n，加強明暗邊界（不然只是糊），需要時減少顏色，再用整塊放大回來。"""
    h, w = rgb.shape[0] // n * n, rgb.shape[1] // n * n; r, a = shrink(rgb[:h, :w], al[:h, :w].astype(np.float32), w // n, h // n); f = r.astype(np.float32)
    f = crisp(f, a, sharp)
    if colors: f = np.asarray(Image.fromarray(f).quantize(colors, Image.Quantize.MEDIANCUT, kmeans=3, dither=Image.Dither.NONE).convert('RGB'))
    return np.repeat(np.repeat(f, n, 0), n, 1), np.repeat(np.repeat(a, n, 0), n, 1)

def even(rgb, bands):
    """把左右的明暗拉平（原圖中間亮、兩邊暗）：接長之後才不會一段亮一段暗，光由遊戲自己打。"""
    f = rgb.astype(np.float32)
    for y0, y1 in zip(bands, bands[1:]):
        m = f[y0:y1].mean((0, 2)); n = len(m) // 3 | 1; m = np.convolve(np.pad(m, n // 2, 'edge'), np.ones(n) / n, 'valid'); f[y0:y1] *= (np.median(m) / m)[None, :, None]
    return np.clip(f, 0, 255).astype(np.uint8)

def persp_floor(a, F, W, k):
    """有透視的方格地板接長到 W 像素：先照消失點拉直，每 period 個格子循環一次，再用比較平的透視（out）畫回去。
    F：from/to 原圖的上下界、h 畫幾像素高、cx 消失點的欄、y0 量格子的那一列、s 到 to 為止放大幾倍、slab 格子寬、period 幾格一循環。"""
    q = 4; h, H = F['h'], F['to'] - F['from']; P = F['slab'] * F['period']; y = (np.arange(h * q) + .5) / (h * q); ys = F['from'] + y * H
    s = 1 + (F['s'] - 1) * (ys - F['y0']) / (F['to'] - F['y0']); o = 1 + (F['out'] - 1) * y; x = (np.arange(W * q) + .5) / q - W / 2
    X = x[None] / k / o[:, None]; X = (X + P / 2) % P - P / 2; sx = np.clip(np.round(F['cx'] + X * s[:, None]), 0, a.shape[1] - 1).astype(int)
    big = a[np.clip(ys.astype(int), 0, a.shape[0] - 1)[:, None], sx].astype(np.float32)
    return big.reshape(h, q, W, q, 3).mean((1, 3)).astype(np.uint8)

def slab_lines(rgb, F, k, n):
    """格子地板的銅條：縮成粗像素後會斷掉，照同一個透視重畫。line 顏色、rows 原圖裡橫線的列。"""
    h, W = F['h'], rgb.shape[1]; top = len(rgb) - h; col = [int(F['line'][i:i + 2], 16) for i in (1, 3, 5)]
    for y in range(0, h, n):
        o = 1 + (F['out'] - 1) * (y + n / 2) / h; g = F['slab'] * k * o; m = int(W / 2 / g) + 1
        for q in range(-m, m + 1):
            x = int((W / 2 + q * g) // n) * n
            if 0 <= x < W: rgb[top + y:top + y + n, x:x + n] = col
    for r in F['rows']:
        y = int((r - F['from']) / (F['to'] - F['from']) * h // n) * n; rgb[top + y:top + y + n] = col

def main():
    rp = Path(sys.argv[1]).resolve(); root = rp.parent; R = json.loads(rp.read_text('utf8')); out = root / 'out'; out.mkdir(exist_ok=True)
    items, warn, units = [], [], {}
    for s in R['sources']:
        im = Image.open(root / s['file']).convert('RGB')
        if s.get('crop'): im = im.crop(s['crop'])
        a = np.asarray(im)
        if s['kind'] == 'plate':
            w = s['w']; h = s.get('h') or round(a.shape[0] * w / a.shape[1])
            if s.get('bands'):   # 直的方向分段縮放：[原圖從, 到, 縮成幾像素高]，把地平線、柱腳對到遊戲裡的位置
                rgb = np.vstack([shrink(a[y0:y1], np.ones((y1 - y0, a.shape[1]), np.float32), w, bh)[0] for y0, y1, bh in s['bands']]); al = np.ones(rgb.shape[:2], bool)
            else: rgb, al = shrink(a, np.ones(a.shape[:2], np.float32), w, h)
            if s.get('wide'):
                if s['wide'].get('even'): rgb = even(rgb, s['wide']['bands'])
                rgb = widen(rgb, s['wide']['w'], s['wide']['bands'])
                if s.get('floor'): rgb = np.vstack([rgb, even(persp_floor(a, s['floor'], s['wide']['w'], w / a.shape[1]), [0, s['floor']['h']])])
                al = np.ones(rgb.shape[:2], bool)
            if s.get('px', 1) > 1:   # 每一段（天花板、牆、護牆板、地板）各自只用幾個顏色，色塊才乾淨
                bs = s.get('px_bands') or [0, len(rgb)]; cs = s.get('px_colors') or [0] * (len(bs) - 1)
                for (y0, y1), g in zip(zip(bs, bs[1:]), s.get('px_soft', [])):   # 磨石子這種滿是碎點的面：先把碎點的對比壓低，縮成粗像素才不會變雜訊
                    if g < 1: f = rgb[y0:y1].astype(np.float32); b = np.asarray(Image.fromarray(rgb[y0:y1]).filter(ImageFilter.GaussianBlur(8)), np.float32); rgb[y0:y1] = np.clip(b + (f - b) * g, 0, 255).astype(np.uint8)
                rgb = np.vstack([chunky(rgb[y0:y1], al[y0:y1], s['px'], c, s.get('sharp', .7))[0] for y0, y1, c in zip(bs, bs[1:], cs)]); al = np.ones(rgb.shape[:2], bool)
                for t in s.get('tile', []):   # 線腳、護牆板這種一模一樣重複的建築：只取一格，縮到整數個粗像素再排開，每一格才會一樣清楚
                    if t.get('grid'):   # 直接照格子畫：線腳、護牆板只有幾個粗像素高，一格一格指定顏色最乾淨（顏色取自生成的圖）
                        y0 = bs[t['band']]; n = s['px']; f = np.array([[[int(t['pal'][c][i:i + 2], 16) for i in (1, 3, 5)] for c in row] for row in t['grid']], np.uint8); f = np.repeat(np.repeat(f, n, 0), n, 1)
                        rgb[y0:y0 + len(f)] = np.tile(f, (1, rgb.shape[1] // f.shape[1] + 1, 1))[:, :rgb.shape[1]]; continue
                    y0, y1 = bs[t['band']], bs[t['band'] + 1]; n = s['px']; cell = im.crop((0, t['from'], im.width, t['to'])).resize((t['cells'], (y1 - y0) // n), Image.BOX, (t['x0'], 0, t['x0'] + t['period'], t['to'] - t['from']))
                    g = np.asarray(cell, np.float32); m = g.mean((0, 1)); cell = Image.fromarray(np.clip(m + (g - m) * t.get('gain', 1.0) + t.get('lift', 0), 0, 255).astype(np.uint8))   # 縮這麼小明暗會變平，拉開一點
                    f = np.asarray(cell.quantize(t.get('colors', 6), Image.Quantize.MEDIANCUT, kmeans=3, dither=Image.Dither.NONE).convert('RGB')); f = np.repeat(np.repeat(f, n, 0), n, 1); rgb[y0:y1] = np.tile(f, (1, rgb.shape[1] // f.shape[1] + 1, 1))[:, :rgb.shape[1]]
                if (s.get('floor') or {}).get('line'): slab_lines(rgb, s['floor'], w / a.shape[1], s['px'])
            if s.get('layer'): n = s['px']; rgb, al = rgb[::n, ::n], al[::n, ::n]; units[s['name']] = LAYER[s['layer']]   # 一個像素塊存一個像素，遊戲裡再放大
            items.append((s['name'], rgb, al)); continue
        # 單張圖外圍的框線不要：四邊各去掉 trim 像素
        t = s.get('trim', 2); a = a[t:-t, t:-t] if t else a
        fg = ~key_mask(a); core = erode(fg)
        if s.get('fringe'): a = defringe(a, ~fg, s['fringe'], s.get('leaf')); core = fg   # 邊緣已經清乾淨，不用往內縮，細桿子和鍊條才不會斷
        boxes = [b for b in components(fg, s.get('gap', 4)) if (b[2] - b[0]) * (b[3] - b[1]) > s.get('min', 150)]
        boxes = reading_order(boxes); names = s['names']
        if len(boxes) != len(names): warn.append(f"{s['file']}：找到 {len(boxes)} 個部件，名單有 {len(names)} 個"); print('座標', boxes)
        scale = s['scale']
        jobs = [(b, v) for b, n in zip(boxes, names) if n is not None for v in [n] + (n.get('more', []) if isinstance(n, dict) else [])]   # more：同一個部件另外出一張（例如放大的掛畫、最前面的葉子）
        for b, n in jobs:
            name, k = (n, scale) if isinstance(n, str) else (n['name'], n.get('scale', scale))
            q = s.get('inset', 0); b = (b[0] + q, b[1] + q, b[2] - q, b[3] - q)   # 方塊的岩面：四邊沾到底色的幾個像素不要
            sub, m = a[b[1]:b[3], b[0]:b[2]], core[b[1]:b[3], b[0]:b[2]]
            if isinstance(n, dict) and n.get('spill'): sub = defringe(sub, np.ones(sub.shape[:2], bool), 0)   # 葉子、欄杆這種縫很細的：整件都去紫（本來就沒有紫色的才能用）
            if not q and any(o != b and o[0] < b[2] and b[0] < o[2] and o[1] < b[3] and b[1] < o[3] for o in boxes): m = own(m, s.get('gap', 4))
            if isinstance(n, dict) and n.get('rows'):   # 直的方向分段拉長或壓扁：[原圖從第幾列, 到（-1 是最底）, 變成幾格高]，例如桌面拉深、桌腳縮短
                ix = np.concatenate([np.linspace(y0, (y1 if y1 > 0 else len(sub)) - 1, max(1, round(u * 2 / k))).round().astype(int) for y0, y1, u in n['rows']]); sub, m = sub[ix], m[ix]
            if isinstance(n, dict) and n.get('slice'):   # slice：[從, 到, 斜度]，照斜的岩層切一段（寬度的比例；斜度＝每往上一個像素往右幾個像素）
                c0, c1, lean = n['slice']; H, W = m.shape; X = np.arange(W)[None] - lean * (H - 1 - np.arange(H))[:, None]; m = m & (X >= c0 * W) & (X < c1 * W)
                xs = np.nonzero(m.any(0))[0]; ys = np.nonzero(m.any(1))[0]; sub, m = sub[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1], m[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1]
            if isinstance(n, dict) and n.get('gain'): sub = np.clip(sub * np.asarray(n['gain'], float), 0, 255).astype(np.uint8)   # 調亮或調暗
            if isinstance(n, dict) and n.get('sat') is not None: g = sub.astype(np.float32).mean(-1, keepdims=True); sub = np.clip(g + (sub - g) * n['sat'], 0, 255).astype(np.uint8)   # 顏色太鮮豔時降低飽和度
            if isinstance(n, dict) and n.get('tint'): *c, q = n['tint']; sub = np.clip(sub * (1 - q) + np.array(c, np.float32) * q, 0, 255).astype(np.uint8)   # 往某個顏色靠：[紅, 綠, 藍, 比例]
            if isinstance(n, dict) and n.get('trim'): q = n['trim']; m = m & np.pad(m, ((q, 0), (0, 0)))[:-q]   # 上緣沾到底色的幾個原圖像素不要（遠山的稜線才不會有紅點）
            if isinstance(n, dict) and n.get('foot'): sub, m = sub[:-n['foot']], m[:-n['foot']]   # 底邊多出來的幾列原圖像素不要
            w, h = max(1, round(sub.shape[1] * k)), max(1, round(sub.shape[0] * k))
            for _ in range(n.get('thin', 0) if isinstance(n, dict) else 0): m = erode(m)   # 鐵窗、欄杆太密的時候把線修細
            if isinstance(n, dict) and n.get('w'): k = n['w'] / sub.shape[1]; w, h = n['w'], max(1, round(sub.shape[0] * k))   # 直接指定寬度（像素），高度照比例
            if isinstance(n, dict) and n.get('h'): h = n['h']   # 要壓扁或拉高時直接指定高度（像素）
            if isinstance(n, dict) and n.get('layer'):   # 直接縮到那一層的粗細，一個像素塊存一個像素
                q = LAYER[n['layer']] / 2; units[name] = LAYER[n['layer']]; w, h = max(1, round(sub.shape[1] * k * q)), max(1, round((n.get('h') or sub.shape[0] * k) * q))
            if isinstance(n, dict) and n.get('squash'):   # 桌面、層板要壓扁：[到原圖高度的幾成, 縮成幾列]，一段一段縮，寬度照 w；有 layer 時一列就是一個像素塊
                y0 = 0; parts = []; src = sub if s.get('fringe') else despill(sub)
                for f, bh in n['squash']: y1 = round(sub.shape[0] * f); parts.append(shrink(src[y0:y1], m[y0:y1].astype(np.float32), w, bh)); y0 = y1
                rgb, al = np.vstack([q[0] for q in parts]), np.vstack([q[1] for q in parts])
            else: rgb, al = shrink(sub if s.get('fringe') else despill(sub), m.astype(np.float32), w, h)
            if isinstance(n, dict) and n.get('glass'):   # 玻璃的部分挖空，遊戲裡再疊透明的反光
                f = rgb.astype(int); al &= ~((f[..., 2] > 135) & (f[..., 2] - f[..., 0] > 12) & (f[..., 2] - f[..., 1] > 8)); al &= ~((f.min(-1) > 160) & (f[..., 2] >= f[..., 0] + 2) & (f[..., 2] >= f[..., 1] - 3) & (f.max(-1) - f.min(-1) < 55))
            if isinstance(n, dict) and n.get('warm'):   # 透明的水晶、燭光透出洋紅底：粉紅的地方改成暖白
                f = rgb.astype(int); pink = f[..., 2] > f[..., 1] + 3; f[..., 1] = np.where(pink, np.maximum(f[..., 1], f[..., 0] * 84 // 100), f[..., 1]); f[..., 2] = np.where(pink, np.minimum(f[..., 2], f[..., 0] * 68 // 100), f[..., 2]); rgb = f.astype(np.uint8)
            if isinstance(n, dict) and n.get('straw'):   # 枯草的細葉沾到洋紅底偏粉紅的地方，改回草黃色
                f = rgb.astype(int); pink = (f[..., 2] * 100 > f[..., 1] * 70) & (f[..., 1] * 100 < f[..., 0] * 82); f[..., 1] = np.where(pink, f[..., 0] * 80 // 100, f[..., 1]); f[..., 2] = np.where(pink, f[..., 0] * 48 // 100, f[..., 2]); rgb = f.astype(np.uint8)
            if isinstance(n, dict) and n.get('clear'):   # 玻璃櫃、玻璃罐透出洋紅底：淺的粉紫色改成淡藍灰的玻璃色
                f = rgb.astype(int); bad = (np.minimum(f[..., 0], f[..., 2]) - f[..., 1] > 8) & (f[..., 2] > 90) & (f[..., 0] > 80) & (f[..., 2] - f[..., 0] < 60); v = f[..., 1]; f = np.where(bad[..., None], np.dstack([v * 96 // 100, np.minimum(v + 14, 255), np.minimum(v + 20, 255)]), f); rgb = f.astype(np.uint8)
            if isinstance(n, dict) and n.get('green'):   # 葉子縫隙透出洋紅底：偏紫的地方改成暗綠
                f = rgb.astype(int); bad = f[..., 2] > f[..., 1] - 4; f[..., 0] = np.where(bad, f[..., 1] * 7 // 10, f[..., 0]); f[..., 2] = np.where(bad, f[..., 1] * 6 // 10, f[..., 2]); rgb = f.astype(np.uint8)
            if isinstance(n, dict) and n.get('cut'): y0, y1 = (round(v * (LAYER[n['layer']] / 2 if n.get('layer') else 1)) for v in n['cut']); rgb = np.delete(rgb, np.s_[y0:y1], 0); al = np.delete(al, np.s_[y0:y1], 0)   # 抽掉中間幾列（玻璃罩太高時）
            px = n.get('px', s.get('px', 1)) if isinstance(n, dict) else s.get('px', 1)
            if px > 1:
                ph, pw = -rgb.shape[0] % px, -rgb.shape[1] % px; pad = ((ph, 0), (pw // 2, pw - pw // 2)); rgb, al = chunky(np.pad(rgb, pad + ((0, 0),)), np.pad(al, pad), px)
            if name in units: rgb = crisp(rgb, al, n.get('sharp', .6))
            if isinstance(n, dict) and n.get('plain'):   # 本來沒有紫色的東西（黑鐵、黃銅）：縮小後浮出來的紫紅色壓掉
                f = rgb.astype(int); bad = (f[..., 2] > f[..., 1] + 4) & (f[..., 0] > f[..., 1] + 4); f[..., 0] = np.where(bad, f[..., 1] + 6, f[..., 0]); f[..., 2] = np.where(bad, f[..., 1], f[..., 2]); rgb = f.astype(np.uint8)
            if s.get('sharp'): rgb = np.asarray(Image.fromarray(np.where(al[..., None], rgb, rgb[al].mean(0).astype(np.uint8))).filter(ImageFilter.UnsharpMask(1, s['sharp'], 0)))   # 粗像素：縮小後會糊，把明暗拉開
            if s.get('edge'):   # 山和樹的上緣混到底色而偏紅的，換成底下附近的綠
                far = rgb.astype(int); pink = np.maximum(np.minimum(far[..., 0], far[..., 2]) - far[..., 1], 0)   # 山稜和樹縫裡剩下的一點點粉紅
                far[..., 0] -= pink; far[..., 2] -= pink; rgb = far.astype(np.uint8); src = far; ok = al & (src[..., 1] >= src[..., 0] + 3); W = al.shape[1]
                for x in range(W):
                    ys = np.nonzero(al[:, x])[0]
                    for d, y in enumerate(ys[:7]):
                        if d and ok[y, x]: continue
                        v = (x + (y * 5 + x * 3) % 5 - 2) % W; g = np.nonzero(ok[y + 1:, v])[0]   # 左右錯開取色，才不會拉出直條
                        if len(g): rgb[y, x] = src[y + 1 + g[0], v]
            if isinstance(n, dict) and n.get('empty'):   # 挖空：[左, 上, 右, 下] 幾塊，單位是做好的像素。例如玻璃櫃後面那一圈框，看起來會像兩層玻璃
                for x0, y0, x1, y1 in n['empty']: al[y0:y1, x0:x1] = False
            if isinstance(n, dict) and n.get('seam'):   # 底邊沿著石頭之間最暗的縫切，變成一顆顆石頭的邊，不是一條直線
                if n.get('lip'): rgb = rgb[:-n['lip']]; al = al[:-n['lip']]   # lip：先整條切掉幾格，地面前緣只蓋住第一排岩塊一點點
                q = n['seam']; lum = rgb[-q:].astype(int).sum(-1); cost = lum.astype(float); W = lum.shape[1]
                if n.get('wave'):   # wave：照一條平緩起伏的線走，才不會一段切平、一段挖個大缺口
                    rs = np.random.default_rng(len(name) * 7 + W); kx = np.arange(0, W + 24, 12); ln = np.interp(np.arange(W), kx, rs.uniform(.5, q - 1.2, len(kx))); cost += n['wave'] * np.abs(np.arange(q)[:, None] - ln[None])
                for x in range(1, W):
                    pv = np.pad(cost[:, x - 1], 1, constant_values=1e9); cost[:, x] += np.minimum(np.minimum(pv[:-2] + 20, pv[1:-1]), pv[2:] + 20)
                y = int(cost[:, -1].argmin()); al = al.copy()
                for x in range(W - 1, -1, -1):
                    al[al.shape[0] - q + y + 1:, x] = False
                    if x: ys = [v for v in (y - 1, y, y + 1) if 0 <= v < q]; y = min(ys, key=lambda v: cost[v, x - 1] + (20 if v != y else 0))
            if k > 1: warn.append(f'{name}：原圖太小，放大了 {k:.2f} 倍')
            items.append((name, rgb, al))
    # 共用配色
    pal_file = root / R.get('palette', 'palette.png')
    if pal_file.exists(): pal = np.asarray(Image.open(pal_file).convert('RGB')).reshape(-1, 3)
    else:
        px = np.concatenate([rgb[al][np.random.default_rng(7).choice(al.sum(), int(300 * al.sum() ** .4))] for _, rgb, al in items]);   # 小東西抽樣的比例比較高，顏色才不會被大背景吃掉
        side = int(np.ceil(np.sqrt(len(px)))); buf = np.resize(px, (side * side, 3)).reshape(side, side, 3)
        q = Image.fromarray(buf).quantize(R.get('colors', 64), Image.Quantize.MEDIANCUT, kmeans=4); pal = np.array(q.getpalette()[:R.get('colors', 64) * 3], np.uint8).reshape(-1, 3)
        pal = np.unique(pal, axis=0); Image.fromarray(pal.reshape(1, -1, 3)).save(pal_file)
    rep = {'palette': len(pal), 'items': {}, 'units': units, 'warnings': warn}; cells = []
    for name, rgb, al in items:
        if len(pal) > 255: sys.exit('配色最多 255 色')
        d = ((rgb[:, :, None].astype(np.int32) - pal[None, None].astype(np.int32)) ** 2 * np.array([3, 4, 2])).sum(-1); idx = d.argmin(-1)
        o = np.dstack([pal[idx], np.where(al, 255, 0).astype(np.uint8)]).astype(np.uint8); o[~al] = 0
        img = Image.fromarray(o); img.save(out / f'{name}.png'); rep['items'][name] = [img.width, img.height]; cells.append(img)
    if R.get('pack'):   # 打包成一個 JS 檔，遊戲直接讀
        top = next(p for p in root.parents if (p / 'src' / 'parts.json').exists()); js = []
        for (name, _, _), im in zip(items, cells):
            buf = io.BytesIO(); im.quantize(256, Image.Quantize.FASTOCTREE).save(buf, 'PNG', optimize=True); js.append(f"  {name}:'data:image/png;base64,{base64.b64encode(buf.getvalue()).decode()}'")
        if units: js.append('  _u:' + json.dumps(units, separators=(',', ':')).replace('"', ''))   # 每張圖一格放幾個像素
        (top / R['pack']['file']).write_text(f"const {R['pack']['name']}={{\n" + ',\n'.join(js) + '\n};\n', 'utf8')
    z = 3 if units else 2; W = 1400; x = y = 8; rowh = 0; sheet = Image.new('RGB', (W, 4000), R.get('bg', '#2E4B48'))
    for c in cells:
        if c.width * z > W: c = c.crop((0, 0, W // z - 8, c.height))
        b = c.resize((c.width * z, c.height * z), Image.NEAREST)
        if x + b.width > W - 8: x = 8; y += rowh + 12; rowh = 0
        sheet.paste(b, (x, y), b); x += b.width + 12; rowh = max(rowh, b.height)
    sheet.crop((0, 0, W, y + rowh + 8)).save(root / 'contact.png')
    (root / 'report.json').write_text(json.dumps(rep, ensure_ascii=False, indent=1), 'utf8')
    print(f'✓ {len(items)} 張，{len(pal)} 色' + ''.join('\n⚠ ' + w for w in warn))

if __name__ == '__main__': main()
