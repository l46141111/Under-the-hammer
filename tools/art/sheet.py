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

def main():
    rp = Path(sys.argv[1]).resolve(); root = rp.parent; R = json.loads(rp.read_text('utf8')); out = root / 'out'; out.mkdir(exist_ok=True)
    items, warn = [], []
    for s in R['sources']:
        im = Image.open(root / s['file']).convert('RGB')
        if s.get('crop'): im = im.crop(s['crop'])
        a = np.asarray(im)
        if s['kind'] == 'plate':
            w = s['w']; h = s.get('h') or round(a.shape[0] * w / a.shape[1])
            if s.get('bands'):   # 直的方向分段縮放：[原圖從, 到, 縮成幾像素高]，把地平線、柱腳對到遊戲裡的位置
                rgb = np.vstack([shrink(a[y0:y1], np.ones((y1 - y0, a.shape[1]), np.float32), w, bh)[0] for y0, y1, bh in s['bands']]); al = np.ones(rgb.shape[:2], bool)
            else: rgb, al = shrink(a, np.ones(a.shape[:2], np.float32), w, h)
            items.append((s['name'], rgb, al)); continue
        # 單張圖外圍的框線不要：四邊各去掉 trim 像素
        t = s.get('trim', 2); a = a[t:-t, t:-t] if t else a
        fg = ~key_mask(a); core = erode(fg)
        if s.get('fringe'): a = defringe(a, ~fg, s['fringe'], s.get('leaf')); core = fg   # 邊緣已經清乾淨，不用往內縮，細桿子和鍊條才不會斷
        boxes = [b for b in components(fg, s.get('gap', 4)) if (b[2] - b[0]) * (b[3] - b[1]) > s.get('min', 150)]
        boxes = reading_order(boxes); names = s['names']
        if len(boxes) != len(names): warn.append(f"{s['file']}：找到 {len(boxes)} 個部件，名單有 {len(names)} 個"); print('座標', boxes)
        scale = s['scale']
        pairs = [(b, m) for b, n in zip(boxes, names) for m in ([n] + n.get('also', []) if isinstance(n, dict) else [n])]   # also：同一件再切出別的大小或一部分
        for b, n in pairs:
            if n is None: continue
            name, k = (n, scale) if isinstance(n, str) else (n['name'], n.get('scale', scale))
            q = s.get('inset', 0); b = (b[0] + q, b[1] + q, b[2] - q, b[3] - q)   # 方塊的岩面：四邊沾到底色的幾個像素不要
            sub, m = a[b[1]:b[3], b[0]:b[2]], core[b[1]:b[3], b[0]:b[2]]
            if isinstance(n, dict) and n.get('cut'):   # cut：[從, 到, 斜度]，照斜的岩層切一段（寬度的比例；斜度＝每往上一個像素往右幾個像素）
                c0, c1, lean = n['cut']; H, W = m.shape; X = np.arange(W)[None] - lean * (H - 1 - np.arange(H))[:, None]; m = m & (X >= c0 * W) & (X < c1 * W)
                xs = np.nonzero(m.any(0))[0]; ys = np.nonzero(m.any(1))[0]; sub, m = sub[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1], m[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1]
            if isinstance(n, dict) and n.get('gain'): sub = np.clip(sub * np.asarray(n['gain'], float), 0, 255).astype(np.uint8)   # 調亮或調暗
            w, h = max(1, round(sub.shape[1] * k)), max(1, round(sub.shape[0] * k))
            if isinstance(n, dict) and n.get('h'): h = n['h']   # 只壓高度：整條的地面邊緣用
            rgb, al = shrink(sub if s.get('fringe') else despill(sub), m.astype(np.float32), w, h)
            if isinstance(n, dict) and n.get('glass'):   # 玻璃的部分挖空，遊戲裡再疊透明的反光
                f = rgb.astype(int); al &= ~((f[..., 2] > 135) & (f[..., 2] - f[..., 0] > 12) & (f[..., 2] - f[..., 1] > 8))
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
            if isinstance(n, dict) and n.get('seam'):   # 底邊沿著石頭之間最暗的縫切，變成一顆顆石頭的邊，不是一條直線
                q = n['seam']; lum = rgb[-q:].astype(int).sum(-1); cost = lum.astype(float); W = lum.shape[1]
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
    rep = {'palette': len(pal), 'items': {}, 'warnings': warn}; cells = []
    for name, rgb, al in items:
        if len(pal) > 255: sys.exit('配色最多 255 色')
        d = ((rgb[:, :, None].astype(np.int32) - pal[None, None].astype(np.int32)) ** 2 * np.array([3, 4, 2])).sum(-1); idx = d.argmin(-1)
        o = np.dstack([pal[idx], np.where(al, 255, 0).astype(np.uint8)]).astype(np.uint8); o[~al] = 0
        img = Image.fromarray(o); img.save(out / f'{name}.png'); rep['items'][name] = [img.width, img.height]; cells.append(img)
    if R.get('pack'):   # 打包成一個 JS 檔，遊戲直接讀
        top = next(p for p in root.parents if (p / 'src' / 'parts.json').exists()); js = []
        for (name, _, _), im in zip(items, cells):
            buf = io.BytesIO(); im.quantize(256, Image.Quantize.FASTOCTREE).save(buf, 'PNG', optimize=True); js.append(f"  {name}:'data:image/png;base64,{base64.b64encode(buf.getvalue()).decode()}'")
        (top / R['pack']['file']).write_text(f"const {R['pack']['name']}={{\n" + ',\n'.join(js) + '\n};\n', 'utf8')
    z = 2; W = 1400; x = y = 8; rowh = 0; sheet = Image.new('RGB', (W, 4000), R.get('bg', '#2E4B48'))
    for c in cells:
        b = c.resize((c.width * z, c.height * z), Image.NEAREST)
        if x + b.width > W - 8: x = 8; y += rowh + 12; rowh = 0
        sheet.paste(b, (x, y), b); x += b.width + 12; rowh = max(rowh, b.height)
    sheet.crop((0, 0, W, y + rowh + 8)).save(root / 'contact.png')
    (root / 'report.json').write_text(json.dumps(rep, ensure_ascii=False, indent=1), 'utf8')
    print(f'✓ {len(items)} 張，{len(pal)} 色' + ''.join('\n⚠ ' + w for w in warn))

if __name__ == '__main__': main()
