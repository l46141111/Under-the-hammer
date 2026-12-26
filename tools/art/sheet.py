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
from PIL import Image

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

def defringe(a, key, n):
    """離洋紅底 n 個像素以內：紅、藍同時高過綠的部分整個拿掉。細桿子、鍊條才不會變成紫紅色。"""
    near = key.copy()
    for _ in range(n): near = ~erode(~near)
    f = a.astype(np.int16); m = np.minimum(f[..., 0], f[..., 2]) - f[..., 1]; cut = np.where(near & (m > 4), m - 4, 0)
    f[..., 0] -= cut; f[..., 2] -= cut
    d = f[..., 0] - f[..., 1]; pink = near & (d > 6) & (d < 60) & (f[..., 2] >= f[..., 1] - 6); f[..., 0] = np.where(pink, f[..., 1] + 6, f[..., 0])   # 灰色的細桿子沾到底色會偏粉紅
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
        if s.get('fringe'): a = defringe(a, ~fg, s['fringe']); core = fg   # 邊緣已經清乾淨，不用往內縮，細桿子和鍊條才不會斷
        boxes = [b for b in components(fg, s.get('gap', 4)) if (b[2] - b[0]) * (b[3] - b[1]) > s.get('min', 150)]
        boxes = reading_order(boxes); names = s['names']
        if len(boxes) != len(names): warn.append(f"{s['file']}：找到 {len(boxes)} 個部件，名單有 {len(names)} 個"); print('座標', boxes)
        scale = s['scale']
        for b, n in zip(boxes, names):
            if n is None: continue
            name, k = (n, scale) if isinstance(n, str) else (n['name'], n.get('scale', scale))
            sub, m = a[b[1]:b[3], b[0]:b[2]], core[b[1]:b[3], b[0]:b[2]]
            if isinstance(n, dict) and n.get('spill'): sub = defringe(sub, np.ones(sub.shape[:2], bool), 0)   # 葉子、欄杆這種縫很細的：整件都去紫（本來就沒有紫色的才能用）
            if any(o != b and o[0] < b[2] and b[0] < o[2] and o[1] < b[3] and b[1] < o[3] for o in boxes): m = own(m, s.get('gap', 4))
            w, h = max(1, round(sub.shape[1] * k)), max(1, round(sub.shape[0] * k))
            rgb, al = shrink(sub if s.get('fringe') else despill(sub), m.astype(np.float32), w, h)
            if isinstance(n, dict) and n.get('glass'):   # 玻璃的部分挖空，遊戲裡再疊透明的反光
                f = rgb.astype(int); al &= ~((f[..., 2] > 135) & (f[..., 2] - f[..., 0] > 12) & (f[..., 2] - f[..., 1] > 8))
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
