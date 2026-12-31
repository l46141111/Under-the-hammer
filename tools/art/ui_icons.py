"""介面小圖示（20×20）：用格子一筆一筆畫，再自動描深色邊。
跑 python tools/art/ui_icons.py 產生 src/assets/57a-小圖示圖.js，加 --sheet=檔名 另存放大對照圖。需要 pillow。"""
import json, math, sys
from PIL import Image, ImageDraw
N = 20; CH = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'; OUT = '#2a211a'

class P:
    def __init__(s): s.im = Image.new('RGBA', (N, N)); s.d = ImageDraw.Draw(s.im)
    def r(s, c, x, y, w, h): s.d.rectangle([x, y, x + w - 1, y + h - 1], fill=c)
    def p(s, c, *q):
        for x, y in q: s.d.point((x, y), fill=c)
    def l(s, c, *q): s.d.line(q, fill=c)
    def g(s, c, *q): s.d.polygon(q, fill=c)
    def rows(s, x, y, rows, pal):
        for j, row in enumerate(rows):
            for i, ch in enumerate(row):
                if ch != '.': s.p(pal[ch], (x + i, y + j))
    def edge(s, c=OUT):
        a = s.im.load(); add = [(x, y) for y in range(N) for x in range(N) if not a[x, y][3] and any(0 <= x + i < N and 0 <= y + j < N and a[x + i, y + j][3] for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
        for q in add: s.p(c, q)
        return s

def brush():   # 清修用的軟毛刷，斜放
    s = P()
    s.rows(2, 2, ['............HHh.', '...........HWMd.', '..........HWMd..', '.........HWMd...', '........HWMd....', '.......HWMd.....', '.....GGWMd......', '....GSGgd.......', '....SGgg........', '...BbGg.........', '..BLbbk.........', '.BLbbk..........', 'BLbbk...........', 'Bbbk............', 'bk..............'],
           {'H': '#f0b765', 'h': '#d08f3f', 'W': '#d99a48', 'M': '#b8752f', 'd': '#8a5320', 'G': '#d5dbe0', 'S': '#ffffff', 'g': '#8d979f', 'B': '#f4e6c4', 'L': '#fff6dd', 'b': '#dcc391', 'k': '#a98a57'})
    return s.edge()

def coin():
    s = P()
    for y, x in ((13, 3), (10, 4), (7, 3)):
        s.d.ellipse([x, y, x + 12, y + 5], fill='#b87a1c'); s.d.ellipse([x, y - 2, x + 12, y + 3], fill='#f2b93b'); s.d.ellipse([x + 2, y - 1, x + 10, y + 2], fill='#d9962a')
        s.l('#ffe08a', x + 3, y - 2, x + 8, y - 2)
    s.l('#ffe9a8', 7, 7, 11, 7)
    for y, x in ((16, 5), (17, 9), (16, 13), (13, 6), (14, 10), (10, 5), (11, 9), (10, 13)): s.p('#8a5614', (x, y))
    return s.edge()

def food():   # 池上飯包那種木片盒：白飯、排骨、滷蛋、青菜、醃蘿蔔
    s = P(); s.r('#c98f4e', 1, 3, 18, 14); s.r('#e8bd7c', 1, 3, 18, 1); s.r('#e8bd7c', 1, 3, 1, 14); s.r('#8f5c2b', 1, 16, 18, 1); s.r('#8f5c2b', 18, 3, 1, 14); s.r('#6e431d', 2, 4, 16, 12)
    s.r('#f6f3ea', 3, 5, 7, 10); s.p('#d8d3c4', (4, 7), (7, 6), (6, 9), (8, 12), (4, 12), (9, 8), (5, 14), (8, 14)); s.p('#ffffff', (5, 5), (8, 7), (4, 10), (7, 13)); s.r('#c0392f', 6, 10, 2, 2); s.p('#e8756a', (6, 10))
    s.r('#9a5424', 11, 5, 6, 5); s.r('#c07a38', 11, 5, 5, 2); s.p('#e0a45c', (12, 5), (14, 6)); s.p('#6f3813', (13, 8), (15, 9), (16, 7))
    s.r('#5f9a3a', 11, 11, 3, 4); s.p('#8fc65a', (11, 11), (13, 12), (12, 14)); s.p('#3d6b24', (12, 12), (13, 14))
    s.r('#a86a34', 14, 11, 3, 4); s.r('#fbf0d0', 15, 11, 2, 4); s.r('#f0a62c', 15, 12, 2, 2)
    return s.edge()

def glue():   # 褐色玻璃瓶裝的加固膠，瓶口一滴
    s = P(); s.r('#3d4650', 7, 1, 6, 4); s.r('#66727e', 7, 1, 2, 4); s.r('#222a31', 12, 1, 1, 4); s.r('#a55f22', 8, 5, 4, 2); s.r('#d58b3d', 8, 5, 1, 2)
    s.g('#b5692a', (5, 9), (7, 7), (12, 7), (14, 9), (14, 18), (5, 18)); s.l('#e3a257', 5, 9, 5, 17); s.l('#e3a257', 6, 8, 6, 9); s.l('#7a4116', 14, 9, 14, 18); s.l('#7a4116', 6, 18, 14, 18)
    s.r('#f7f0dc', 5, 11, 10, 5); s.r('#d9cda9', 14, 11, 1, 5); s.r('#d9cda9', 5, 15, 10, 1)
    s.g('#5aa3d8', (9, 11), (10, 11), (12, 14), (10, 15), (9, 15), (7, 14)); s.p('#cfeaff', (9, 13))
    return s.edge()

def cert():   # 鑑定書：紙、字、紅印
    s = P(); s.r('#f7f0dc', 3, 2, 14, 16); s.r('#fffaf0', 3, 2, 14, 1); s.r('#d6c9a4', 16, 2, 1, 16); s.r('#d6c9a4', 3, 17, 14, 1)
    s.r('#c9a24a', 4, 3, 12, 1); s.r('#6b7680', 5, 6, 9, 1); s.r('#9aa3a9', 5, 8, 7, 1); s.r('#9aa3a9', 5, 10, 8, 1); s.r('#9aa3a9', 5, 12, 4, 1)
    s.d.ellipse([9, 11, 15, 17], fill='#c8372d'); s.d.ellipse([10, 12, 14, 16], fill='#e2584b'); s.rows(10, 13, ['....w', '...w.', 'w.w..', '.w...'], {'w': '#fff3e8'})
    return s.edge()

def medal():
    s = P(); s.g('#2f5fa8', (4, 1), (8, 1), (11, 8), (8, 10)); s.g('#4a7fd0', (4, 1), (6, 1), (9, 8), (8, 10)); s.g('#b63a31', (15, 1), (11, 1), (8, 8), (11, 10)); s.g('#dd6156', (15, 1), (13, 1), (10, 8), (11, 10))
    s.d.ellipse([4, 7, 15, 18], fill='#b87a1c'); s.d.ellipse([4, 7, 14, 17], fill='#f2b93b'); s.d.ellipse([6, 9, 13, 16], fill='#d9962a'); s.l('#ffe9a8', 6, 8, 11, 7); s.l('#ffe9a8', 5, 9, 5, 13)
    s.rows(7, 10, ['..ww..', '..ww..', 'wwwwww', '.wwww.', '.w..w.'], {'w': '#fff3c4'})
    return s.edge()

def crack():   # 裂開的化石：菊石中間一道裂縫
    s = P(); s.d.ellipse([2, 2, 17, 17], fill='#a8804e'); s.d.ellipse([2, 2, 16, 16], fill='#d6b27c'); s.d.arc([5, 5, 14, 14], 0, 360, fill='#8a6236'); s.d.ellipse([8, 8, 11, 11], fill='#a8804e'); s.p('#8a6236', (9, 9), (10, 10))
    for a in range(0, 360, 36): s.l('#b58d58', round(9.5 + 5.5 * math.cos(math.radians(a))), round(9.5 + 5.5 * math.sin(math.radians(a))), round(9.5 + 7 * math.cos(math.radians(a))), round(9.5 + 7 * math.sin(math.radians(a))))
    s.l('#f3dcb0', 5, 4, 9, 2); s.l('#f3dcb0', 3, 7, 3, 10); s.edge()
    q = [(12, 1), (11, 4), (13, 6), (9, 9), (12, 12), (8, 15), (9, 18)]
    for i in range(6): s.d.line([q[i], q[i + 1]], fill=OUT, width=2)
    for i in range(6): s.d.line([(q[i][0] + 2, q[i][1]), (q[i + 1][0] + 2, q[i + 1][1])], fill='#e0503f')
    return s

def bolt():
    s = P(); s.g('#f2b93b', (11, 1), (4, 11), (9, 11), (7, 18), (15, 8), (10, 8), (13, 1)); s.l('#ffe9a8', 11, 1, 5, 10); s.l('#c98a1e', 15, 8, 8, 17); s.l('#c98a1e', 13, 2, 11, 7)
    return s.edge()

def pin():
    s = P(); s.d.ellipse([4, 1, 15, 12], fill='#c8372d'); s.g('#c8372d', (5, 10), (14, 10), (10, 18), (9, 18)); s.l('#8f221b', 15, 6, 10, 18); s.l('#8f221b', 14, 9, 10, 17); s.l('#f08a7d', 6, 3, 9, 1); s.l('#f08a7d', 4, 5, 4, 7)
    s.d.ellipse([7, 4, 12, 9], fill='#fff3e8'); return s.edge()

def loupe():
    s = P(); s.d.line([(12, 12), (17, 17)], fill='#8a5320', width=3); s.l('#d99a48', 12, 13, 16, 17); s.d.ellipse([1, 1, 13, 13], fill='#7d8790'); s.d.ellipse([1, 1, 12, 12], fill='#c4ccd2'); s.d.ellipse([3, 3, 11, 11], fill='#a9d8ee'); s.l('#ffffff', 5, 5, 7, 4); s.l('#ffffff', 4, 6, 4, 7); s.p('#7fb9d6', (10, 9), (9, 10), (8, 10))
    return s.edge()

def bag():   # 採集背包
    s = P(); s.r('#6e431d', 7, 1, 6, 1); s.r('#6e431d', 6, 2, 2, 3); s.r('#6e431d', 12, 2, 2, 3)
    s.r('#4f7a45', 4, 5, 12, 13); s.r('#4f7a45', 5, 4, 10, 1); s.r('#6fa05f', 5, 4, 9, 1); s.r('#6fa05f', 4, 5, 1, 12); s.r('#38582f', 15, 5, 1, 13); s.r('#38582f', 4, 17, 12, 1)
    s.r('#3d6235', 2, 11, 2, 6); s.r('#5d8c50', 2, 11, 1, 5); s.r('#38582f', 16, 11, 2, 6)
    s.r('#5d8c50', 5, 5, 10, 4); s.r('#38582f', 5, 9, 10, 1); s.r('#a8702f', 7, 5, 1, 6); s.r('#a8702f', 12, 5, 1, 6); s.p('#f2c65a', (7, 10), (12, 10))
    s.r('#5d8c50', 6, 12, 8, 4); s.r('#38582f', 6, 12, 8, 1); s.r('#38582f', 6, 16, 8, 1); s.p('#f2c65a', (9, 13), (10, 13))
    return s.edge()

def puz():   # 裂成三片的化石
    s = P(); s.d.ellipse([2, 3, 16, 17], fill='#d9bd86'); s.d.ellipse([3, 3, 14, 14], fill='#ecd6a6'); s.d.ellipse([6, 7, 12, 13], fill='#b8935a'); s.d.ellipse([7, 7, 12, 12], fill='#ecd6a6')
    a = s.im.load()
    for q in [(9, y) for y in range(2, 8)] + [(10, y) for y in range(2, 9)] + [(x, 9 + (12 - x) // 4) for x in range(1, 10)] + [(x, 10 + (12 - x) // 4) for x in range(1, 10)] + [(10 + k // 2, 9 + k) for k in range(9)] + [(11 + k // 2, 9 + k) for k in range(9)]: a[q] = (0, 0, 0, 0)
    return s.edge()

def move():   # 四個方向的箭頭：拖著搬
    s = P()
    for t in range(4):
        s.g('#f2b93b', (9, 1), (10, 1), (12, 3), (7, 3)); s.r('#f2b93b', 9, 4, 2, 6); s.im = s.im.rotate(90); s.d = ImageDraw.Draw(s.im)
    return s.edge()

def turn():   # 轉一圈的箭頭：點一下轉
    s = P(); s.d.arc([3, 3, 16, 16], 20, 300, fill='#f2b93b', width=3); s.g('#f2b93b', (11, 1), (17, 5), (11, 9)); return s.edge()

def gavel():   # 拍賣木槌和底座
    s = P(); s.r('#a9683a', 3, 1, 8, 10); s.r('#c98a52', 3, 1, 3, 10); s.r('#8a5230', 10, 1, 1, 10); s.r('#f2b93b', 3, 3, 8, 1); s.r('#f2b93b', 3, 8, 8, 1); s.r('#8a5230', 11, 4, 7, 3); s.r('#c98a52', 11, 4, 7, 1)
    s.r('#7a4526', 1, 14, 13, 3); s.r('#a9683a', 1, 14, 13, 1); return s.edge()

def plus():
    s = P(); s.r('#4db463', 8, 3, 4, 14); s.r('#4db463', 3, 8, 14, 4); s.r('#9be0a4', 8, 3, 1, 5); s.r('#9be0a4', 3, 8, 6, 1); return s.edge('#173d22')

def paddle():   # 舉牌
    s = P(); x = 5
    s.r('#b87845', x + 4, 12, 2, 6); s.r('#2f63b8', x, 2, 10, 10); s.r('#6e9be6', x, 2, 10, 1); s.r('#ffffff', x + 4, 4, 2, 6); s.r('#ffffff', x + 3, 5, 1, 1); return s.edge()

def jump():   # 跳價：連三級往上
    s = P()
    for k, c in enumerate(('#ffe08a', '#f2b93b', '#d9962a')):
        for t in range(2): s.l(c, 3, 8 + k * 5 - t, 9, 2 + k * 5 - t); s.l(c, 10, 2 + k * 5 - t, 16, 8 + k * 5 - t)
    return s.edge()

def key():   # 寶石公園的小鑰匙
    s = P(); s.r('#f2b93b', 2, 4, 7, 9); s.r('#ffe9a0', 3, 4, 4, 1); s.r('#c4861e', 2, 11, 7, 2); s.im.paste((0, 0, 0, 0), (4, 7, 7, 10)); s.r('#f2b93b', 9, 7, 9, 3); s.r('#ffe9a0', 9, 7, 9, 1); s.r('#f2b93b', 12, 10, 2, 4); s.r('#f2b93b', 16, 10, 2, 3); return s.edge()

def qz():   # 水晶柱：三個柱面、尖頂
    s = P(); s.g('#dceef6', (9, 1), (5, 7), (8, 7)); s.g('#ffffff', (9, 1), (8, 7), (12, 7), (10, 1)); s.g('#a9c8d8', (10, 1), (12, 7), (14, 7)); s.r('#c6deea', 5, 7, 3, 11); s.r('#eef8fc', 8, 7, 4, 11); s.r('#8fb2c6', 12, 7, 3, 11)
    for y in (10, 13, 16): s.r('#b4d0de', 9, y, 2, 1)
    return s.edge('#3f5a6e')

def vis():   # 來館的人：前面一個、後面兩個
    s = P()
    for x, hr, c in ((1, '#3a2a22', '#7f9a6a'), (13, '#8a5a34', '#a8705a')): s.r('#e8b48c', x + 1, 5, 4, 4); s.r(hr, x + 1, 4, 4, 2); s.r(c, x, 10, 6, 6)
    s.r('#2b1a12', 6, 1, 8, 10); s.r('#2b1a12', 4, 9, 12, 10); s.r('#f0c49c', 7, 3, 6, 6); s.r('#6b4226', 7, 2, 6, 3); s.r('#3f6fb4', 5, 11, 10, 7); s.r('#6e96cf', 5, 11, 10, 1); s.r('#2b1a12', 8, 6, 1, 2); s.r('#2b1a12', 11, 6, 1, 2)
    return s.edge()

ALL = {k: globals()[k] for k in 'brush coin food glue cert medal crack bolt pin loupe bag puz move turn gavel plus paddle jump key qz vis'.split()}
def main():
    out = {}; ims = []
    for k, f in ALL.items():
        im = f().im
        b = im.getbbox(); dx = (N - b[2] - b[0]) // 2; dy = (N - b[3] - b[1]) // 2; c = Image.new('RGBA', (N, N)); c.paste(im, (dx, dy)); ims.append(c); pal = []; r = ''   # 置中
        for y in range(N):
            for x in range(N):
                q = c.getpixel((x, y))
                if not q[3]: r += '.'; continue
                h = '%02x%02x%02x' % q[:3]
                if h not in pal: pal.append(h)
                r += CH[pal.index(h)]
        out['u_' + k] = {20: {'p': ''.join(pal), 'r': r}}
    open('src/assets/57a-小圖示圖.js', 'w', encoding='utf8').write('\n/* 介面小圖示 20×20，由 tools/art/ui_icons.py 產生，不要手改 */\nObject.assign(ART_ICON,' + json.dumps(out, separators=(',', ':')) + ');\n')
    for a in sys.argv[1:]:
        if a.startswith('--sheet='):
            S = Image.new('RGB', (len(ims) * 180, 230), '#f3f5ee')
            for i, c in enumerate(ims): b = c.resize((160, 160), 0); S.paste(b, (i * 180 + 10, 10), b); S.paste(c, (i * 180 + 80, 190), c)
            S.save(a[8:])
if __name__ == '__main__': main()
