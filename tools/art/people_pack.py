"""把 art/scenes/people/ 的玩家和技師打包成 src/assets/55a-人物圖.js（調色盤＋格子字串）。在 repo 根目錄跑。"""
import json
import numpy as np
from PIL import Image
P='art/scenes/people/';CH='.abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!#$%&()*+,-/:;<=>?@[]^_{|}~'
W,H=38,60   # 每一格的大小：左右對中線、腳底貼齊最下面
rd=lambda n:np.array(Image.open(P+n+'.png').convert('RGBA'))
def cell(a):
    ys,xs=np.where(a[...,3]>0);a=a[ys.min():ys.max()+1];h,w=a.shape[:2];o=np.zeros((H,W,4),np.uint8);x=round((W-w)/2);o[H-h:,x:x+w]=a;return o
def step(a):   # 正面、背面走路：兩隻腳輪流抬兩格，踩下去時身體低一格
    h,w=a.shape[:2];hem=h-12;mid=w//2
    def f(l,dy):
        o=np.zeros_like(a)
        for q in(0,1):
            sl=np.s_[:mid] if q==0 else np.s_[mid:];up=2 if l==q else 0;t=np.zeros_like(a);t[hem-up:h-up,sl]=a[hem:h,sl];m=t[...,3]>0;o[m]=t[m]
        b=np.zeros_like(a);b[dy:hem+dy]=a[:hem];m=b[...,3]>0;o[m]=b[m];return o
    return [f(0,0),f(2,1),f(1,0)]
def cells():
    fr,bk=cell(rd('style-c-outline')),cell(rd('player-back'));s=rd('player-side');sd=[s[:,k*46:(k+1)*46] for k in range(7)]
    m=np.where(sd[0][...,3].any(0))[0];c=(m[0]+m[-1]+1)//2   # 七格用同一條中線、同一個腳底，不能各自對齊，不然會抖
    sd=[x[59-H if 59-H>0 else 0:59][-H:,c-W//2:c+W//2] for x in sd];sd=[np.concatenate([np.zeros((H-len(x),W,4),np.uint8),x]) for x in sd]
    return {'front':fr,'back':bk,**{f'front{i}':f for i,f in enumerate(step(fr))},**{f'back{i}':f for i,f in enumerate(step(bk))},**{f'side{i}':f for i,f in enumerate(sd)}}
def enc(cs,w,h):
    pal={};out={}
    for n,a in cs.items():
        r=''
        for p in a.reshape(-1,4):r+='.' if not p[3] else CH[min(len(CH)-1,pal.setdefault('%02x%02x%02x'%tuple(p[:3]),len(pal)+1))]
        out[n]=r
    assert len(pal)<len(CH),len(pal)
    return {'w':w,'h':h,'p':''.join(pal),'r':out}
C=cells();T=rd('technician');t=np.zeros((54,54,4),np.uint8);t[:, (54-T.shape[1])//2:(54-T.shape[1])//2+T.shape[1]]=T[:54]
D={'me':enc({k:v for k,v in C.items() if k[0]=='f'},W,H),'meback':enc({k:v for k,v in C.items() if k[0]=='b'},W,H),'meside':enc({k:v for k,v in C.items() if k[0]=='s'},W,H),'tech':enc({'icon':t},54,54)}
open('src/assets/55a-人物圖.js','w').write('/* 玩家和技師的圖：tools/art/people_pack.py 產生，不要手改 */\nconst PPL_IMG='+json.dumps(D,separators=(',',':'))+';\n')
print({k:len(v['p'])//6 for k,v in D.items()})
