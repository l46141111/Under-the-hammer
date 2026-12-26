#!/usr/bin/env python3
"""把 Gemini 畫的「放大的像素圖」還原成真正的一格一像素，打包成剖開演出用的圖。需要 pillow、numpy、scipy。
用法：python tools/art/pixelgrid.py <原圖資料夾> <輸出資料夾> <輸出 JS>
原圖資料夾是專案檔案的 scenes-raw/split/（rocks-coarse.png、rocks-coarse1.png、wall.png）。"""
import base64, io, sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd

SHEETS = {'rocks-coarse': [['shale', 'platy'], ['schist', 'mn'], ['vein']], 'rocks-coarse1': [['sand', 'mud'], ['soil', 'cobble'], ['marble', 'breccia']]}

def pitch(im, m, ax):
    """相鄰像素的顏色落差每隔幾個像素出現一次，就是原圖的一格多大。"""
    g = np.abs(np.diff(im, axis=ax)).sum(2); g[~(m[1:] if ax == 0 else m[:, 1:])] = 0
    g = g.sum(1 - ax).astype(float); g -= g.mean(); x = np.arange(len(g)) + 1
    z, p = max(((g * np.exp(2j * np.pi * x / p)).sum() for p in np.arange(3.5, 8, .02)), key=abs), None
    p = max(np.arange(3.5, 8, .02), key=lambda p: abs((g * np.exp(2j * np.pi * x / p)).sum()))
    return p, (np.angle(z) / 2 / np.pi * p) % p

def restore(im, m):
    h, w = m.shape; (py, oy), (px, ox) = pitch(im, m, 0), pitch(im, m, 1)
    ys, xs = np.arange(oy - py / 2, h, py), np.arange(ox - px / 2, w, px); o = np.zeros((len(ys), len(xs), 4), np.uint8)
    for j, y in enumerate(ys):
        for i, x in enumerate(xs):
            s = np.s_[max(0, int(y - 1)):max(1, int(y + 2)), max(0, int(x - 1)):max(1, int(x + 2))]
            if m[s].size and m[s].mean() > .5: o[j, i, :3] = np.median(im[s].reshape(-1, 3), 0); o[j, i, 3] = 255
    return o

def clean(o):
    """去掉沾到洋紅的外圈和掉在旁邊的碎屑，重描一圈同色系的深色。"""
    m = nd.binary_opening(np.pad(o[..., 3] > 0, 2), np.ones((3, 3)))[2:-2, 2:-2]; lab, n = nd.label(m); m = lab == 1 + np.argmax(nd.sum(m, lab, range(1, n + 1)))
    m = nd.binary_erosion(np.pad(m, 1))[1:-1, 1:-1]; f = o[..., :3].astype(int); edge = m & ~nd.binary_erosion(np.pad(m, 1))[1:-1, 1:-1]
    mg = np.clip(np.minimum(f[..., 0], f[..., 2]) - f[..., 1], 0, 255) * (edge | (m & (np.minimum(f[..., 0], f[..., 2]) - f[..., 1] > 24)))
    f[..., 0] -= mg; f[..., 2] -= mg; f[edge] = (f[edge] * .5).astype(int); r = np.dstack([np.clip(f, 0, 255), m * 255]).astype(np.uint8)
    yy, xx = np.where(m.any(1))[0], np.where(m.any(0))[0]; return r[yy[0]:yy[-1] + 1, xx[0]:xx[-1] + 1]

def uri(im, n):
    a = np.array(im.convert('RGBA')); q = Image.fromarray(a[..., :3]).quantize(n, dither=Image.Dither.NONE).convert('RGB')
    b = io.BytesIO(); Image.fromarray(np.dstack([np.array(q), a[..., 3]])).save(b, 'PNG', optimize=True); return b

raw, out, js = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3]); out.mkdir(parents=True, exist_ok=True); pack = []
def put(name, im, n):
    b = uri(im, n); (out / f'{name}.png').write_bytes(b.getvalue()); pack.append(f'  {name}:"data:image/png;base64,{base64.b64encode(b.getvalue()).decode()}"'); print(name, im.size)
for f, rows in SHEETS.items():
    a = np.array(Image.open(raw / f'{f}.png').convert('RGB')).astype(int)
    key = (np.minimum(a[..., 0], a[..., 2]) - a[..., 1] > 90) & (abs(a[..., 0] - a[..., 2]) < 100)
    lab, n = nd.label(~key); sz = nd.sum(~key, lab, range(1, n + 1)); ob = nd.find_objects(lab)
    big = sorted((k for k in range(n) if sz[k] > 6000), key=lambda k: (ob[k][0].start + ob[k][0].stop) / 2)
    for names in rows:
        for k, nm in zip(sorted(big[:len(names)], key=lambda k: ob[k][1].start), names): put(nm, Image.fromarray(clean(restore(a[ob[k]], lab[ob[k]] == k + 1))), 20)
        big = big[len(names):]
w = Image.open(raw / 'wall.png').convert('RGB'); w = w.resize((120, 80), Image.BOX).crop((4, 0, 116, 80)); put('wall', w, 28)
js.write_text('/* 剖開演出的圖：tools/art/pixelgrid.py 產生，不要手改 */\nconst SPL_IMG={\n' + ',\n'.join(pack) + '\n};\n', encoding='utf8')
