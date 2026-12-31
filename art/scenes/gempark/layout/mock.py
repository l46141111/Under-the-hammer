import sys
from pathlib import Path
HERE=Path(__file__).resolve().parent; ROOT=HERE.parents[3]
sys.path.insert(0,str(ROOT/'tools/art'))
import numpy as np
from PIL import Image
from sheet import key_mask, erode, despill, defringe, components, reading_order, shrink
R=str(HERE.parent/'raw')+'/'
rd=lambda k:np.asarray(Image.open(R+k+'.png').convert('RGB'))
def quant(rgb,al,n):
    im=Image.fromarray(rgb);m=rgb[al];q=Image.fromarray(m.reshape(-1,1,3)).quantize(n,Image.MEDIANCUT)
    return np.dstack([np.asarray(im.quantize(palette=q,dither=0).convert('RGB')),(al*255).astype(np.uint8)])
def cut(k,names,gap=14,mn=500):
    a=rd(k);m=key_mask(a);al=erode(~m);bx=[b for b in reading_order(components(al,gap)) if (b[2]-b[0])*(b[3]-b[1])>mn]
    print(k,len(bx),len(names));
    if len(bx)!=len(names): print(bx)
    rgb=defringe(despill(a),m,8);return {n:(rgb[y0:y1,x0:x1],al[y0:y1,x0:x1]) for n,(x0,y0,x1,y1) in zip(names,bx)}
