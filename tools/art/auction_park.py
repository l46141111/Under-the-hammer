"""拍賣會和寶石公園的圖：python tools/art/auction_park.py
原圖在 art/scenes/auction/raw、gempark/raw（不進 git，備份在專案檔案 scenes-raw/），輸出 src/assets/59a-拍賣和寶石公園圖.js 和 art/scenes/auction/contact.png。
尺寸寫的是場景的格數（拍賣 200×150、寶石公園 200×170 格）；背景一格 1 塊、中景 1.2、前景 1.5、小東西 2。"""
import base64, io, json, sys
from pathlib import Path
import numpy as np
from PIL import Image
sys.path.insert(0, str(Path(__file__).parent))
from sheet import key_mask, erode, despill, defringe, components, reading_order, shrink, crisp
R = Path(__file__).resolve().parents[2]; S = R / 'art/scenes'; L = {'back': 1, 'mid': 1.2, 'front': 1.5, 'small': 2}
rd = lambda p: np.asarray(Image.open(S / p).convert('RGB'))
def quant(rgb, al, n, how=Image.MEDIANCUT):
    im = Image.fromarray(rgb); m = rgb[al]; q = Image.fromarray(m.reshape(-1, 1, 3)).quantize(n, how) if len(m) else None
    out = np.asarray(im.quantize(palette=q, dither=0).convert('RGB')); return np.dstack([out, (al * 255).astype(np.uint8)])
def plate(p, w, h, n, how=Image.MEDIANCUT): im = Image.open(S / p).convert('RGB').resize((w, h), Image.BOX); a = np.asarray(im); return quant(a, np.ones(a.shape[:2], bool), n, how)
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
rm = Image.open(S / 'auction/raw/room.png').convert('RGB'); fl = 612   # 房間：牆照原比例，地板從第 fl 列往下拉長，多出來的地方坐觀眾
rm = np.concatenate([np.asarray(rm.crop((0, 0, 1152, fl)).resize((200, 106), Image.BOX)), np.asarray(rm.crop((0, fl, 1152, 864)).resize((200, 60), Image.BOX))]); put('AUC', 'room', quant(rm, np.ones(rm.shape[:2], bool), 60), 'back')
put('AUC', 'rostrum', fit(f['rostrum'], 44, 'mid'), 'mid'); put('AUC', 'board', nine(f['board'], 58, 15, 'mid'), 'mid'); put('AUC', 'spot', fit(f['spot'], 10, 'mid', 20), 'mid'); put('AUC', 'desk', fit(f['desk'], 46, 'mid'), 'mid'); put('AUC', 'plinth', fit(f['plinth'], 54, 'mid'), 'mid')
put('AUC', 'chair', fit(s['ch1'], 20, 'front', 30), 'front')   # 全場同一種椅子
put('AUC', 'pic1', fit(s['pic1'], 32, 'mid', 48), 'mid'); put('AUC', 'pic2', fit(s['pic2'], 21, 'mid', 30), 'mid'); put('AUC', 'gavel', fit(s['gavel'], 13, 'small', 20), 'small'); put('AUC', 'block', fit(s['block'], 10, 'small', 16), 'small')
t = cut('gempark/raw/things.png', ['mine', 'stall', 'qz', 'key', 'shovel', 'bucket', 'full'])
put('PARK', 'qz', fit(t['qz'], 28, 'small', 40), 'small'); t['key'] = (np.clip(t['key'][0] * np.array([1.22, 1.18, .95]), 0, 255).astype(np.uint8), t['key'][1])   # 銅鑰匙調亮成金色，在砂上才看得到
put('PARK', 'key', fit(t['key'], 24, 'back', 16), 'back'); put('PARK', 'shovel', fit(t['shovel'], 9, 'front', 20), 'front'); put('PARK', 'bucket', fit(t['bucket'], 15, 'front', 24), 'front'); put('PARK', 'full', fit(t['full'], 15, 'front', 40), 'front')
# 第三版（Wei 2026/12/31：圖不要很 AI、要分層、要好幾個物件、前中後景）：每個場景用一件一件的物件排，在 src/art/61 組合
def items(p, names, spec, gap=14):   # spec：名字 → (寬, 哪一層, 幾色)
    c = cut(p, names, gap)
    for k, (w, layer, n) in spec.items(): put('PARK', k, fit(c[k], w, layer, n), layer)
    return c
items('gempark/raw/zones.png', ['zRiver', 'zDesert', 'zRuin', 'zCave'], {k: (78, 'mid', 48) for k in ['zRiver', 'zDesert', 'zRuin', 'zCave']}, 9)
items('gempark/raw/trees.png', ['fuji', 'hills', 'cedar', 'pine', 'mapleR', 'mapleO', 'bush', 'hedge'], {'fuji': (112, 'back', 12), 'hills': (104, 'back', 12), 'cedar': (26, 'back', 14), 'pine': (34, 'back', 16), 'mapleR': (32, 'back', 14), 'mapleO': (34, 'back', 14), 'bush': (34, 'front', 20), 'hedge': (60, 'front', 20)}, 9)
items('gempark/raw/props.png', ['boulder', 'flat', 'reed', 'red', 'cactus', 'tuft', 'fence', 'rack', 'crate'], {'boulder': (46, 'front', 20), 'flat': (34, 'front', 14), 'reed': (30, 'front', 18), 'red': (48, 'front', 14), 'cactus': (34, 'front', 20), 'tuft': (28, 'front', 16), 'fence': (46, 'front', 18), 'rack': (34, 'mid', 20), 'crate': (34, 'mid', 22)}, 9)
items('gempark/raw/ruins.png', ['wall', 'tlamp', 'tiles', 'block', 'post', 'stal', 'crys', 'frame', 'low'], {'wall': (84, 'mid', 20), 'tlamp': (19, 'mid', 18), 'tiles': (40, 'front', 14), 'block': (40, 'front', 20), 'post': (14, 'front', 16), 'stal': (40, 'mid', 14), 'crys': (30, 'front', 18), 'frame': (46, 'mid', 24), 'low': (50, 'front', 14)}, 9)
items('gempark/raw/stall.png', ['shelf', 'awning', 'lantern', 'cushion', 'box', 'stool'], {'awning': (42, 'mid', 14), 'lantern': (21, 'front', 20), 'cushion': (34, 'mid', 16), 'box': (128, 'mid', 30)}, 9)
def strip(y0, y1, w, layer, n, key=None):   # 橫的長條：左右剛好接滿
    a = rd('gempark/raw/strips.png')[y0:y1, 38:1114]; k = key_mask(a); u = L[layer]; W = round(w * u); H = round(W * a.shape[0] / a.shape[1]); c, m = shrink(defringe(despill(a), k, 8), (~k).astype(np.float32), W, H); return quant(c, m, n)
put('PARK', 'terr', strip(76, 180, 200, 'back', 20), 'back'); put('PARK', 'mesa', strip(272, 396, 200, 'back', 14), 'back'); put('PARK', 'bamboo', strip(470, 611, 200, 'back', 14), 'back'); put('PARK', 'ceil', strip(686, 832, 200, 'back', 12), 'back')
# 攤位的木板牆：層架背板的木紋拉長、接成整面，下面一條層板
sh = rd('gempark/raw/stall.png'); I = lambda a, w, h: np.asarray(Image.fromarray(a).resize((w, h), Image.BOX)); bk = I(sh[172:222, 96:352], 57, 11); bk = np.repeat(bk, 6, 0); bd = I(sh[228:262, 112:340], 51, 8)
wall = np.concatenate([bk if i % 2 == 0 else bk[:, ::-1] for i in range(5)], 1)[:58, :240]; bdr = np.concatenate([bd if i % 2 == 0 else bd[:, ::-1] for i in range(5)], 1)[:, :240]; bo = np.concatenate([wall, bdr], 0); put('PARK', 'booth', quant(bo, np.ones(bo.shape[:2], bool), 14), 'mid')
b2 = cut('gempark/raw/bits.png', ['sl0', 'sl1', 'sl2', 'sl3', 'koban', 'detector', 'pouch', 'lamp'])
for i in range(4): put('PARK', f'sl{i}', fit(b2[f'sl{i}'], 25, 'front', 24, 26), 'front')
put('PARK', 'koban', fit(b2['koban'], 9, 'back', 14), 'back'); put('PARK', 'skoban', fit(b2['koban'], 9, 'small', 16), 'small'); put('PARK', 'lamp', fit(b2['lamp'], 12, 'front', 24), 'front')
g = cut('gempark/raw/garapon.png', ['drum', 'stand', 'tray', 'crank'])
raw = rd('gempark/raw/garapon.png'); Y, X = np.mgrid[0:864, 0:1152]; ax, ay, ap = 306, 304, 191; dx, dy = np.abs(X - ax), np.abs(Y - ay)   # 只留正面的八角形，轉起來才不會歪
octo = (dx <= ap) & (dy <= ap) & (dx + dy <= ap * 1.4142); al = octo & ~key_mask(raw); drum = (raw[ay - ap:ay + ap + 1, ax - ap:ax + ap + 1], al[ay - ap:ay + ap + 1, ax - ap:ax + ap + 1])
put('PARK', 'drum', fit(drum, 62, 'front', 40), 'front'); put('PARK', 'stand', fit(g['stand'], 106, 'front', 40), 'front'); put('PARK', 'tray', fit(g['tray'], 46, 'front', 30), 'front')
# 把手：轉軸放在正中間，整張跟著鼓一起轉
kx, ky, kr = 576 + 244, 729, 156; box = (slice(ky - kr, ky + kr), slice(kx - kr, kx + kr)); pad = np.pad(raw, ((0, 60), (0, 0), (0, 0)), constant_values=0); pad[864:] = [255, 0, 255]; kk = key_mask(pad[box]); kal = erode(~kk); q = np.zeros_like(kal); q[:200] = True; q[200:, :200] = True
put('PARK', 'crank', fit((defringe(despill(pad[box]), kk, 8), kal), 52, 'front', 30), 'front')
# 地圖中間的小轉珠機
S1, D1 = Image.fromarray(np.dstack([g['stand'][0], g['stand'][1] * 255]).astype(np.uint8), 'RGBA'), Image.fromarray(np.dstack([drum[0], drum[1] * 255]).astype(np.uint8), 'RGBA'); K1 = Image.fromarray(np.dstack([defringe(despill(pad[box]), kk, 8), kal * 255]).astype(np.uint8), 'RGBA')
S1 = S1.resize((round(S1.width * 1.5), round(S1.height * 1.5)), 0); mini = Image.new('RGBA', (S1.width, S1.height + 130)); mini.alpha_composite(S1, (0, 130)); cy = 130 + 69; mini.alpha_composite(D1, (S1.width // 2 - D1.width // 2, cy - D1.height // 2)); mini.alpha_composite(K1, (S1.width // 2 - K1.width // 2, cy - K1.height // 2)); mm = np.asarray(mini)
put('PARK', 'mini', fit((mm[..., :3], mm[..., 3] > 128), 30, 'front', 30), 'front')
# 埋在砂裡、放進標本盒的小石頭：跟標本同一張圖縮小，g 小顆、b 大顆，順序同 src/logic/60 的 PK_ST
M = cut('gempark/raw/minerals.png', ['rose_qz', 'agate', 'aventurine', 'aquamarine', 'fluorite', 'diamond'], 9); am = cut('gempark/raw/ruins.png', ['wall', 'tlamp', 'tiles', 'block', 'post', 'stal', 'crys', 'frame', 'low'], 9)['crys']; am = (np.clip(am[0] * np.array([1.55, 1.4, 1.6]), 0, 255).astype(np.uint8), am[1])
for i, k in enumerate(['rose_qz', 'agate', 'aventurine', 'amethyst', 'aquamarine', 'fluorite']):
    q = am if k == 'amethyst' else M[k]; r = q[0].shape[1] / q[0].shape[0]
    for c, e in (('g', 10), ('b', 15)): put('PARK', f'{c}{i}', fit(q, round(e * min(1, r)), 'back', 12, round(e * min(1, 1 / r))), 'back')
# 攤位最上面的紅白布簾：拿正中間那一條直的紅布，一條紅、一條改成白，排滿整個寬度
aw = rd('gempark/raw/stall.png')[180:312, 613:653]; ak = ~key_mask(aw); wc, wm = shrink(aw, ak.astype(np.float32), 10, 20); rc = wc; lum = rc[..., :1].astype(float) / 215; wc = np.clip(lum * np.array([236, 234, 228]), 0, 255).astype(np.uint8)
val = np.concatenate([np.dstack([rc if i % 2 == 0 else wc, wm * 255]).astype(np.uint8) for i in range(25)], 1)[:, 5:245]; put('PARK', 'valance', quant(val[..., :3].copy(), val[..., 3] > 128, 10), 'mid')
def uri(a):
    o = io.BytesIO(); im = Image.fromarray(a, 'RGBA'); im.save(o, 'PNG', optimize=True); return 'data:image/png;base64,' + base64.b64encode(o.getvalue()).decode()
js = '/* 拍賣會和寶石公園的圖（Gemini 重繪，tools/art/auction_park.py 產生，不要手改） */\n' + ''.join(f"const ART_{g}={{\n" + ''.join(f"  {k}:'{uri(a)}',\n" for k, a in d.items()) + f"  _u:{json.dumps(U[g])}\n}};\n" for g, d in out.items())
# 礦物的標本圖示：格式跟 48k 一樣
CH = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'; M['qz_jp'] = t['qz']; icons = {}
for name, n in [(k, n) for k in M for n in (48, 32, 16)]:
    ic = icons.setdefault(name, {}); rgb, al = M[name]; e = n - (2 if n > 16 else 0); h = e; w = round(h * rgb.shape[1] / rgb.shape[0]);
    if w > e: w = e; h = round(w * rgb.shape[0] / rgb.shape[1])
    w += (n - w) % 2; h += (n - h) % 2; c, m = shrink(rgb, al.astype(np.float32), w, h); q = quant(c, m, 24 if n > 16 else 12); A = np.zeros((n, n, 4), np.uint8); A[(n - h) // 2:(n - h) // 2 + h, (n - w) // 2:(n - w) // 2 + w] = q
    pal = []; r = ''
    for p in A.reshape(-1, 4):
        if not p[3]: r += '.'; continue
        x = '%02x%02x%02x' % tuple(p[:3]);
        if x not in pal: pal.append(x)
        r += CH[pal.index(x)]
    ic[str(n)] = {'p': ''.join(pal), 'r': r}
js += ''.join(f'ART_ICON.{k}=' + json.dumps(v, separators=(',', ':')) + ';\n' for k, v in icons.items())
(R / 'src/assets/59a-拍賣和寶石公園圖.js').write_text(js, 'utf8'); print(len(js) // 1024, 'KB')
W = 1300; o = Image.new('RGB', (W, 4200), '#5f7a72'); x = y = 8; rh = 0
for g, d in out.items():
    for k, a in d.items():
        z = 3 if a.shape[1] > 150 else 4; im = Image.fromarray(a, 'RGBA').resize((a.shape[1] * z, a.shape[0] * z), 0)
        if x + im.width > W: x = 8; y += rh + 8; rh = 0
        o.paste(im, (x, y), im); x += im.width + 10; rh = max(rh, im.height)
o.crop((0, 0, W, min(4200, y + rh + 8))).save(S / 'auction/contact.png')
