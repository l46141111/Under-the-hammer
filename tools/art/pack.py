#!/usr/bin/env python3
"""把好幾個場景的 out/*.png 打包成一個 JS 檔。需要 pillow。
用法：python tools/art/pack.py src/assets/48e-國外展店圖.js ART_ABROAD munich tucson store-us …
輸出 const 名稱={場景:{部件:'data:image/png…'}}；場景照 art/scenes/<場景>/report.json 的部件名單。"""
import base64, io, json, sys
from pathlib import Path
from PIL import Image

top = Path(__file__).resolve().parents[2]
out, name, scenes = sys.argv[1], sys.argv[2], sys.argv[3:]
js = []
for s in scenes:
    d = top / 'art/scenes' / s; rep = json.loads((d / 'report.json').read_text('utf8')); parts = []
    for k in rep['items']:
        im = Image.open(d / 'out' / f'{k}.png').convert('RGBA'); buf = io.BytesIO()
        if im.getextrema()[3][0] == 255: im = im.convert('RGB').quantize(256, Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
        else: im = im.quantize(256, Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
        im.save(buf, 'PNG', optimize=True); parts.append(f"    {k}:'data:image/png;base64,{base64.b64encode(buf.getvalue()).decode()}'")
    parts.append('    _u:' + json.dumps(rep.get('units', {}), separators=(',', ':')))   # 每張圖一格放幾個像素塊，沒寫的是 2
    js.append(f"  '{s}':{{\n" + ',\n'.join(parts) + '\n  }')
(top / out).write_text(f'const {name}={{\n' + ',\n'.join(js) + '\n};\n', 'utf8')
print(f'✓ {out}　{(top / out).stat().st_size // 1024} KB')
