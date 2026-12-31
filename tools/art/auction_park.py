"""拍賣會和寶石公園的圖：python tools/art/auction_park.py
原圖在 art/scenes/auction/raw、gempark/raw（不進 git，備份在專案檔案 scenes-raw/），輸出 src/assets/59a-拍賣和寶石公園圖.js 和 art/scenes/auction/contact.png。
尺寸寫的是場景的格數（畫面 200×150 格）；背景一格 1 塊、中景 1.2、前景 1.5、小東西 2。"""
import base64, io, json, sys
from pathlib import Path
import numpy as np
from PIL import Image
sys.path.insert(0, str(Path(__file__).parent))
from sheet import key_mask, erode, despill, defringe, components, reading_order, shrink, crisp
R = Path(__file__).resolve().parents[2]; S = R / 'art/scenes'; L = {'back': 1, 'mid': 1.2, 'front': 1.5, 'small': 2}
rd = lambda p: np.asarray(Image.open(S / p).convert('RGB'))
def quant(rgb, al, n):
    im = Image.fromarray(rgb); m = rgb[al]; q = Image.fromarray(m.reshape(-1, 1, 3)).quantize(n, Image.MEDIANCUT) if len(m) else None
    out = np.asarray(im.quantize(palette=q, dither=0).convert('RGB')); return np.dstack([out, (al * 255).astype(np.uint8)])
def plate(p, w, h, n): im = Image.open(S / p).convert('RGB').resize((w, h), Image.BOX); a = np.asarray(im); return quant(a, np.ones(a.shape[:2], bool), n)
def cut(p, names, gap=14):
    a = rd(p); k = key_mask(a); al = erode(~k); bx = [b for b in reading_order(components(al, gap)) if (b[2] - b[0]) * (b[3] - b[1]) > 900]
    assert len(bx) == len(names), (p, len(bx), bx); rgb = defringe(despill(a), k, 8)
    return {n: (rgb[y0:y1, x0:x1], al[y0:y1, x0:x1]) for n, (x0, y0, x1, y1) in zip(names, bx)}
def fit(q, w, layer, n=40, h=None):
    rgb, al = q; u = L[layer]; W = round(w * u); H = round((h * u) if h else W * rgb.shape[0] / rgb.shape[1]); c, m = shrink(rgb, al.astype(np.float32), W, H); return quant(c, m, n)
def nine(q, w, h, layer, e=.09):   # 框：四邊照比例，中間拉到要的大小
    im, _ = q; H0, W0 = im.shape[:2]; b = int(H0 * e); u = L[layer]; W, H = round(w * u), round(h * u); t = 2; o = np.zeros((H, W, 3), np.uint8); I = lambda a, ww, hh: np.asarray(Image.fromarray(a).resize((ww, hh), Image.BOX))
    o[:] = im[H0 // 2, W0 // 2]; o[:t] = I(im[:b, :], W, t); o[-t:] = I(im[-b:, :], W, t); o[:, :t] = I(im[:, :b], t, H); o[:, -t:] = I(im[:, -b:], t, H); return quant(o, np.ones((H, W), bool), 24)
out = {}; U = {}
def put(g, k, a, layer): out.setdefault(g, {})[k] = a; U.setdefault(g, {})[k] = L[layer]
f = cut('auction/raw/furn.png', ['rostrum', 'board', 'spot', 'desk', 'plinth']); s = cut('auction/raw/seats.png', ['ch0', 'ch1', 'ch2', 'ch3', 'pic1', 'pic2', 'gavel', 'block'])
put('AUC', 'room', plate('auction/raw/room.png', 200, 150, 60), 'back')
put('AUC', 'rostrum', fit(f['rostrum'], 44, 'mid'), 'mid'); put('AUC', 'board', nine(f['board'], 58, 15, 'mid'), 'mid'); put('AUC', 'spot', fit(f['spot'], 10, 'mid', 20), 'mid'); put('AUC', 'desk', fit(f['desk'], 46, 'mid'), 'mid'); put('AUC', 'plinth', fit(f['plinth'], 54, 'mid'), 'mid')
for i in range(4): put('AUC', f'ch{i}', fit(s[f'ch{i}'], 23, 'front', 30), 'front')
put('AUC', 'pic1', fit(s['pic1'], 32, 'mid', 48), 'mid'); put('AUC', 'pic2', fit(s['pic2'], 21, 'mid', 30), 'mid'); put('AUC', 'gavel', fit(s['gavel'], 13, 'small', 20), 'small'); put('AUC', 'block', fit(s['block'], 10, 'small', 16), 'small')
t = cut('gempark/raw/things.png', ['mine', 'stall', 'qz', 'key', 'shovel', 'bucket', 'full'])
put('PARK', 'park', plate('gempark/raw/park.png', 200, 150, 110), 'back')
put('PARK', 'mine', fit(t['mine'], 52, 'mid', 48), 'mid'); put('PARK', 'stall', fit(t['stall'], 62, 'mid', 48), 'mid')
put('PARK', 'qz', fit(t['qz'], 28, 'small', 40), 'small'); t['key'] = (np.clip(t['key'][0] * np.array([1.22, 1.18, .95]), 0, 255).astype(np.uint8), t['key'][1])   # 銅鑰匙調亮成金色，在砂上才看得到
put('PARK', 'sqz', fit(t['qz'], 5, 'small', 16), 'small'); put('PARK', 'key', fit(t['key'], 24, 'back', 16), 'back'); put('PARK', 'skey', fit(t['key'], 18, 'small', 16), 'small'); put('PARK', 'shovel', fit(t['shovel'], 9, 'front', 20), 'front'); put('PARK', 'bucket', fit(t['bucket'], 13, 'front', 24), 'front'); put('PARK', 'full', fit(t['full'], 13, 'front', 40), 'front')
# 河床：砂的地方挖空，下面由遊戲畫
b = plate('gempark/raw/bed.png', 200, 150, 60).copy(); c = b[..., :3].astype(int); blue = c[..., 2] > c[..., 0] + 4; sand = (c[..., 0] > 165) & (c[..., 0] - c[..., 2] > 40) & (c[..., 1] > 140); keep = ~sand & ~blue; keep[34:116] = False
lab = components(keep, 1); keep2 = np.zeros_like(keep)
for x0, y0, x1, y1 in lab:
    if (x1 - x0) * (y1 - y0) >= 20: keep2[y0:y1, x0:x1] |= keep[y0:y1, x0:x1]
b[..., 3] = keep2 * 255; put('PARK', 'bank', b, 'back')
def uri(a):
    o = io.BytesIO(); im = Image.fromarray(a, 'RGBA'); im.save(o, 'PNG', optimize=True); return 'data:image/png;base64,' + base64.b64encode(o.getvalue()).decode()
js = '/* 拍賣會和寶石公園的圖（Gemini 重繪，tools/art/auction_park.py 產生，不要手改） */\n' + ''.join(f"const ART_{g}={{\n" + ''.join(f"  {k}:'{uri(a)}',\n" for k, a in d.items()) + f"  _u:{json.dumps(U[g])}\n}};\n" for g, d in out.items())
# 水晶柱的標本圖示：格式跟 48k 一樣
CH = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'; ic = {}
for n in (48, 32, 16):
    rgb, al = t['qz']; h = n - (2 if n > 16 else 0); w = round(h * rgb.shape[1] / rgb.shape[0]); w += (n - w) % 2; c, m = shrink(rgb, al.astype(np.float32), w, h); q = quant(c, m, 24 if n > 16 else 12); A = np.zeros((n, n, 4), np.uint8); A[(n - h) // 2:(n - h) // 2 + h, (n - w) // 2:(n - w) // 2 + w] = q
    pal = []; r = ''
    for p in A.reshape(-1, 4):
        if not p[3]: r += '.'; continue
        x = '%02x%02x%02x' % tuple(p[:3]);
        if x not in pal: pal.append(x)
        r += CH[pal.index(x)]
    ic[str(n)] = {'p': ''.join(pal), 'r': r}
js += 'ART_ICON.qz_jp=' + json.dumps(ic, separators=(',', ':')) + ';\n'
(R / 'src/assets/59a-拍賣和寶石公園圖.js').write_text(js, 'utf8'); print(len(js) // 1024, 'KB')
W = 1300; o = Image.new('RGB', (W, 1500), '#5f7a72'); x = y = 8; rh = 0
for g, d in out.items():
    for k, a in d.items():
        z = 3 if a.shape[1] > 150 else 4; im = Image.fromarray(a, 'RGBA').resize((a.shape[1] * z, a.shape[0] * z), 0)
        if x + im.width > W: x = 8; y += rh + 8; rh = 0
        o.paste(im, (x, y), im); x += im.width + 10; rh = max(rh, im.height)
o.crop((0, 0, W, min(1500, y + rh + 8))).save(S / 'auction/contact.png')
