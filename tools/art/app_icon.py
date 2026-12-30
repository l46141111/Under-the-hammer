#!/usr/bin/env python3
"""app 圖示：從 art/app-icon/icon-128.png（一格一像素）做出各種大小。需要 pillow。
用法：python tools/art/app_icon.py
輸出：icons/（網站用：32 分頁、180 iPhone 桌面、192 Android 桌面）、
      art/app-icon/android/（Android 版上架用：前景、背景、整張 1024，商店 512）。"""
from pathlib import Path
from PIL import Image, ImageDraw

R = Path(__file__).resolve().parents[2]; SRC = R / 'art/app-icon'; WEB = R / 'icons'; APP = SRC / 'android'
art = Image.open(SRC / 'icon-128.png').convert('RGB'); bg = art.getpixel((0, 0))

def size(n):
    """整數倍直接放大，不是整數倍的先放大再縮，邊緣才不會一格寬一格窄。"""
    if n % 128 == 0: return art.resize((n, n), Image.Resampling.NEAREST)
    return art.resize((2048, 2048), Image.Resampling.NEAREST).resize((n, n), Image.Resampling.BOX)

def main():
    WEB.mkdir(exist_ok=True); APP.mkdir(exist_ok=True)
    for n in (32, 180, 192): size(n).save(WEB / f'icon-{n}.png', optimize=True)
    size(1024).save(APP / 'icon-only.png', optimize=True); size(512).save(APP / 'play-icon-512.png', optimize=True)
    Image.new('RGB', (1024, 1024), bg).save(APP / 'icon-background.png', optimize=True)
    # Android 會把圖示切成圓形或圓角：主體放大 5 倍（640），留在中間不會被切到的範圍
    key = art.copy(); ImageDraw.floodfill(key, (0, 0), (255, 0, 255)); fg = art.convert('RGBA')
    fg.putdata([(0, 0, 0, 0) if k == (255, 0, 255) else p for k, p in zip(key.get_flattened_data(), fg.get_flattened_data())])
    out = Image.new('RGBA', (1024, 1024)); out.paste(fg.resize((640, 640), Image.Resampling.NEAREST), (192, 192)); out.save(APP / 'icon-foreground.png', optimize=True)

if __name__ == '__main__': main()
