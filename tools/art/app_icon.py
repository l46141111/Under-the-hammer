#!/usr/bin/env python3
"""app 圖示：從 art/app-icon/ 的原圖做出各種大小。需要 pillow、numpy。
用法：python tools/art/app_icon.py
原圖：icon-640.png（整張，鎚子一格 4 像素、背景一格 8 像素）、hammers.png（去背的兩把鎚子，一格一像素）。
輸出：icons/（網站用：32 分頁、180 iPhone 桌面、192 Android 桌面）、
      art/app-icon/android/（Android 版上架用：前景、背景、整張 1024，商店 512）。"""
import math
from pathlib import Path
import numpy as np
from PIL import Image

R = Path(__file__).resolve().parents[2]; SRC = R / 'art/app-icon'; WEB = R / 'icons'; APP = SRC / 'android'
art = Image.open(SRC / 'icon-640.png').convert('RGB'); hammers = Image.open(SRC / 'hammers.png').convert('RGBA')

def size(im, n):
    """先放大到兩邊都整除的大小再縮，每一格才會一樣寬。"""
    k = math.lcm(im.width, n); return im.resize((k, k), Image.Resampling.NEAREST).resize((n, n), Image.Resampling.BOX)

def panel():
    """Android 會把圖示切成圓形，邊框會被切斷，所以背景只留藍綠色光影，拿掉金色邊框和鎚子。
    光影左右上下對稱：每一格取四個對稱位置裡最不像邊框、也不是鎚子的顏色。"""
    g = np.asarray(Image.open(SRC / 'gemini-frame.png').convert('RGB'))[6:, 6:]   # 一格 12.8 像素，從每格中間取色
    c = (np.arange(80) * 12.8).astype(int); g = g[c][:, c].astype(int)
    f = np.stack([g, g[::-1], g[:, ::-1], g[::-1, ::-1]]); gold = f[..., 0] > f[..., 2]
    g = np.where(gold.all(0)[..., None], g[0, 0], np.take_along_axis(f, gold.argmin(0)[None, ..., None], 0)[0])
    return Image.fromarray(g.astype(np.uint8))

def main():
    WEB.mkdir(exist_ok=True); APP.mkdir(exist_ok=True)
    for n in (32, 180, 192): size(art, n).save(WEB / f'icon-{n}.png', optimize=True)
    size(art, 1024).save(APP / 'icon-only.png', optimize=True); size(art, 512).save(APP / 'play-icon-512.png', optimize=True)
    # 看得到的是中間 72/108：光影縮到這個範圍，外面補最外圈的顏色
    bg = panel(); out = Image.new('RGB', (1024, 1024), bg.getpixel((0, 0))); out.paste(bg.resize((720, 720), Image.Resampling.NEAREST), (152, 152)); out.save(APP / 'icon-background.png', optimize=True)
    # 鎚子放大 5 倍，四個角都在不會被切到的圓裡
    h = hammers.resize((hammers.width * 5, hammers.height * 5), Image.Resampling.NEAREST)
    out = Image.new('RGBA', (1024, 1024)); out.paste(h, ((1024 - h.width) // 2, (1024 - h.height) // 2)); out.save(APP / 'icon-foreground.png', optimize=True)

if __name__ == '__main__': main()
