#!/usr/bin/env python3
"""圖示後製：Gemini 的部件表（洋紅底）→ 圖示，存成遊戲直接讀的文字格子。需要 pillow、numpy。
用法：python tools/art/icons.py art/scenes/icons/recipe.json
recipe.json：pack 是輸出的 JS；sources 每張原圖一筆：
  file、names（由上到下、由左到右；null 是不要的）、colors 每個圖示幾色（最多 62）、
  pitch：原圖一格是幾像素（礦物 9、工具 4.5），先還原成一格一像素，不會糊；
  crop：只用原圖的一塊（起點要是 pitch 的倍數）；
  tidy：清掉邊緣沾到的洋紅；glass：玻璃的範圍（還原後的格數）；
  sat：飽和度，預設 1.05（梅雨的雲太粉紅，調成 0.2）；
  join：相隔幾格以內算同一件（預設 1；太陽的光芒沒有連著，要 3）；
  sizes：要輸出的大小，例如 [32,16]。比原圖小才縮。
輸出：out/*.png、contact.png（放大 4 倍檢查用）、pack 指定的 JS。每個圖示自己一份配色，不抖色，沒有半透明。"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image
sys.path.insert(0, str(Path(__file__).parent))
from sheet import components, erode, key_mask, reading_order, shrink

CH = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'

def snap(a, pitch):
    """Gemini 的圖是放大的像素：每一格取正中間的顏色，還原成一格一像素。"""
    if pitch == 1: return a   # 手畫的，本來就是一格一像素
    h, w = round(a.shape[0] / pitch), round(a.shape[1] / pitch)
    ys, xs = ((np.arange(n) + .5) * pitch for n in (h, w))
    f = [a[np.clip(ys + dy, 0, a.shape[0] - 1).astype(int)][:, np.clip(xs + dx, 0, a.shape[1] - 1).astype(int)] for dy in (-1, 0, 1) for dx in (-1, 0, 1)]
    return np.median(np.stack(f), 0).astype(np.uint8)

def tidy(a, fg, glass):
    """最外圈沾到的洋紅拿掉（粉紅、紫色的礦物不要開）；glass 範圍 [x0,y0,x1,y1] 裡透出底色的玻璃改成淡藍。"""
    f = a.astype(np.int16); tint = np.minimum(f[..., 0], f[..., 2]) - f[..., 1]; cut = np.where(fg & ~erode(fg) & (tint > 0), tint, 0)
    f[..., 0] -= cut; f[..., 2] -= cut
    if glass:
        x0, y0, x1, y1 = glass; g = f[y0:y1, x0:x1]; lav = (g[..., 1] > 120) & (g[..., 2] > g[..., 1] + 12) & (g[..., 0] > g[..., 1])
        g[lav] = np.stack([g[..., 1] - 8, g[..., 1] + 22, g[..., 1] + 34], -1)[lav]
    return np.clip(f, 0, 255).astype(np.uint8)

def icon(rgb, mask, size, colors, sat):
    """放在 size×size 的正中間（太大才縮小），再減到 colors 色。"""
    h, w = mask.shape; k = min(1, size / max(h, w)); W, H = round(w * k), round(h * k)
    small, al = (rgb, mask) if k == 1 else shrink(rgb, mask.astype(np.float32), W, H)
    f = small.astype(np.float32); g = (f @ np.array([.3, .59, .11], np.float32))[..., None]; f = np.clip(g + (f - g) * sat, 0, 255)
    px = f[al].astype(np.uint8); n = min(colors, len(np.unique(px, axis=0)))
    q = Image.fromarray(px[None]).quantize(n, Image.Quantize.MEDIANCUT, kmeans=4, dither=Image.Dither.NONE)
    pal = np.array(q.getpalette()[:n * 3], np.uint8).reshape(-1, 3); inner = np.full((H, W), -1); inner[al] = np.asarray(q)[0]
    grid = np.full((size, size), -1); x, y = (size - W) // 2, (size - H) // 2; x += int((size - W) % 2 and np.nonzero(inner >= 0)[1].mean() + .5 < W / 2)   # 差半格的時候，往重心的反方向放
    grid[y:y + H, x:x + W] = inner
    return grid, pal

def picture(grid, pal):
    o = np.zeros((*grid.shape, 4), np.uint8); m = grid >= 0; o[m, :3] = pal[grid[m]]; o[m, 3] = 255; return Image.fromarray(o)

def code(grid, pal):
    used = sorted(set(grid[grid >= 0].tolist())); at = {v: CH[i] for i, v in enumerate(used)}
    return {'p': ''.join('%02x%02x%02x' % tuple(int(c) for c in pal[v]) for v in used), 'r': ''.join('.' if v < 0 else at[v] for v in grid.ravel().tolist())}

def main():
    rp = Path(sys.argv[1]).resolve(); root = rp.parent; R = json.loads(rp.read_text('utf8')); out = root / 'out'; out.mkdir(exist_ok=True)
    data, pics = {}, []
    for s in R['sources']:
        im = Image.open(root / s['file']).convert('RGB'); a = snap(np.asarray(im.crop(s['crop']) if s.get('crop') else im), s['pitch']); fg = ~key_mask(a); a = tidy(a, fg, s.get('glass')) if s.get('tidy') else a; colors = s.get('colors', 32)
        if colors > len(CH): sys.exit(f'每個圖示最多 {len(CH)} 色')
        boxes = reading_order([b for b in components(fg, s.get('join', 1)) if (b[2] - b[0]) * (b[3] - b[1]) > 60])
        if len(boxes) != len(s['names']): sys.exit(f"{s['file']}：找到 {len(boxes)} 個，名單有 {len(s['names'])} 個。{boxes}")
        for b, n in zip(boxes, s['names']):
            if n is None: continue
            rgb, m = a[b[1]:b[3], b[0]:b[2]], fg[b[1]:b[3], b[0]:b[2]]
            sizes = s['sizes']; data[n] = {}
            for z in sizes:
                g = icon(rgb, m, z, colors if z > 16 else 16, s.get('sat', 1.05)); data[n][z] = code(*g); p = picture(*g); p.save(out / f'{n}-{z}.png')
                if z == sizes[0]: pics.append(p)
            print(f'{n} 原圖 {b[2] - b[0]}×{b[3] - b[1]}', end='　')
    top = next(p for p in root.parents if (p / 'src' / 'parts.json').exists())
    (top / R['pack']['file']).write_text(f"const {R['pack']['name']}=" + json.dumps(data, separators=(',', ':')).replace('}},"', '}},\n"') + ';\n', 'utf8')
    cols, z = 7, 4; cw = 54 * z + 12; rows = -(-len(pics) // cols); sheet = Image.new('RGB', (cols * cw + 12, rows * cw + 12), '#2C3134')
    for i, p in enumerate(pics):
        b = p.resize((p.width * z, p.height * z), Image.NEAREST); x, y = 12 + i % cols * cw, 12 + i // cols * cw
        if p.width > 32: sheet.paste('#E9E4D6', (x, y, x + b.width, y + b.height))
        sheet.paste(b, (x, y), b)
    sheet.save(root / 'contact.png'); print(f'\n✓ {len(pics)} 個圖示')

if __name__ == '__main__': main()
