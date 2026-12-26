#!/usr/bin/env python3
"""圖示後製：Gemini 的部件表（洋紅底）→ 32×32 圖示，存成遊戲直接讀的文字格子。需要 pillow、numpy。
用法：python tools/art/icons.py art/scenes/icons/recipe.json
recipe.json：colors 每個圖示幾色（最多 61）、pack 輸出的 JS、sources 每張原圖的 file 和 names（由上到下、由左到右；null 是不要的）。
  names 可以寫 {"name":…, "fit":30, "sat":1.1}：fit 是最長邊幾像素，sat 是飽和度。
輸出：out/*.png、contact.png（放大 6 倍，深淺底各一份）、pack 指定的 JS。每個圖示自己一份配色，不抖色，沒有半透明。
另外附 16×16 的小圖（貨架用），從原圖縮，不是從 32 再縮。"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image
sys.path.insert(0, str(Path(__file__).parent))
from sheet import components, defringe, key_mask, reading_order, shrink

CH = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'

def lum(c): return c[..., 0] * .3 + c[..., 1] * .59 + c[..., 2] * .11

def icon(rgb, mask, size, fit, colors, sat):
    """縮到 size×size、放在正中間、描一圈同色系的深色，再減到 colors 色。"""
    h, w = mask.shape; k = (fit - 2) / max(h, w); W, H = max(1, round(w * k)), max(1, round(h * k))
    small, al = shrink(rgb, mask.astype(np.float32), W, H)
    f = small.astype(np.float32); g = lum(f)[..., None]; f = np.clip(g + (f - g) * sat, 0, 255)
    C = np.zeros((size, size, 3), np.float32); A = np.zeros((size, size), bool); x, y = (size - W) // 2, (size - H) // 2
    C[y:y + H, x:x + W] = f; A[y:y + H, x:x + W] = al
    out = C.copy(); edge = np.zeros_like(A)   # 描邊：外圈一格，用旁邊那格的顏色壓暗
    for yy in range(size):
        for xx in range(size):
            if A[yy, xx]: continue
            near = [C[yy + dy, xx + dx] for dy, dx in ((0, 1), (1, 0), (0, -1), (-1, 0)) if 0 <= yy + dy < size and 0 <= xx + dx < size and A[yy + dy, xx + dx]]
            if near: out[yy, xx] = min(near, key=lum) * .38 + np.array([4, 6, 12]); edge[yy, xx] = True
    A |= edge; px = np.clip(out[A], 0, 255).astype(np.uint8)
    n = min(colors, len(np.unique(px, axis=0)))
    q = Image.fromarray(px[None]).quantize(n, Image.Quantize.MEDIANCUT, kmeans=4, dither=Image.Dither.NONE)
    pal = np.array(q.getpalette()[:n * 3], np.uint8).reshape(-1, 3); grid = np.full((size, size), -1); grid[A] = np.asarray(q)[0]
    return grid, pal

def picture(grid, pal):
    o = np.zeros((*grid.shape, 4), np.uint8); m = grid >= 0; o[m, :3] = pal[grid[m]]; o[m, 3] = 255; return Image.fromarray(o)

def code(grid, pal):
    used = sorted(set(grid[grid >= 0].tolist())); at = {v: CH[i] for i, v in enumerate(used)}
    return {'p': ''.join('%02x%02x%02x' % tuple(int(c) for c in pal[v]) for v in used), 'r': ''.join('.' if v < 0 else at[v] for v in grid.ravel().tolist())}

def main():
    rp = Path(sys.argv[1]).resolve(); root = rp.parent; R = json.loads(rp.read_text('utf8')); out = root / 'out'; out.mkdir(exist_ok=True)
    colors = R.get('colors', 24); data, pics = {}, []
    if colors > len(CH): sys.exit(f'每個圖示最多 {len(CH)} 色')
    for s in R['sources']:
        im = Image.open(root / s['file']).convert('RGB')
        if s.get('crop'): im = im.crop(s['crop'])
        a = np.asarray(im); bg = key_mask(a); a = defringe(a, bg, s.get('fringe', 4)); fg = ~bg
        boxes = reading_order([b for b in components(fg, s.get('gap', 6)) if (b[2] - b[0]) * (b[3] - b[1]) > s.get('min', 1500)])
        if len(boxes) != len(s['names']): sys.exit(f"{s['file']}：找到 {len(boxes)} 個，名單有 {len(s['names'])} 個。{boxes}")
        for b, n in zip(boxes, s['names']):
            if n is None: continue
            n = {'name': n} if isinstance(n, str) else n; rgb, m = a[b[1]:b[3], b[0]:b[2]], fg[b[1]:b[3], b[0]:b[2]]; sat = n.get('sat', 1.08)
            big = icon(rgb, m, 32, n.get('fit', 32), colors, sat); mini = icon(rgb, m, 16, 16, min(colors, 16), sat)
            data[n['name']] = {**code(*big), 's': code(*mini)}; p = picture(*big); p.save(out / f"{n['name']}.png"); pics.append((p, picture(*mini)))
    top = next(p for p in root.parents if (p / 'src' / 'parts.json').exists())
    (top / R['pack']['file']).write_text(f"const {R['pack']['name']}=" + json.dumps(data, separators=(',', ':')).replace('},"', '},\n"') + ';\n', 'utf8')
    cols, z = 8, 6; cw = 32 * z + 12; rows = -(-len(pics) // cols); sheet = Image.new('RGB', (cols * cw + 12, 2 * rows * cw + 24), '#2C3134')
    sheet.paste('#E9E4D6', (0, rows * cw + 12, sheet.width, sheet.height))
    for i, (p, m) in enumerate(pics):
        x, y = 12 + i % cols * cw, 12 + i // cols * cw
        for dy in (0, rows * cw + 6):
            b = p.resize((192, 192), Image.NEAREST); sheet.paste(b, (x, y + dy), b); t = m.resize((32, 32), Image.NEAREST); sheet.paste(t, (x + 160, y + dy + 160), t)
    sheet.save(root / 'contact.png'); print(f'✓ {len(pics)} 個圖示')

if __name__ == '__main__': main()
