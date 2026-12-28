#!/usr/bin/env python3
"""算出來的水晶圖示：六角柱和尖端的角度照真的石英晶形算，再直接畫成 32 格的像素圖。需要 numpy、pillow。
用法：python tools/art/icon_quartz.py（輸出洋紅底的原圖到 art/scenes/icons/raw/，再跑 icons.py）
柱面六個、每一端尖頂六個面；錐面和柱軸夾 38.2 度；柱面有橫紋；大小錐面交替（r 面和 z 面）。"""
from pathlib import Path
import numpy as np
from PIL import Image
RAW = Path(__file__).resolve().parents[2] / 'art/scenes/icons/raw'
unit = lambda v: np.asarray(v, float) / np.linalg.norm(v)
L = unit([-.55, .62, .56])   # 光從左上來
RAMP = ['#536675', '#7F95A3', '#A9BBC5', '#CBD8DE', '#E3ECEF', '#F6FAFB', '#FFFFFF']
MILK = ['#5F6470', '#8E8F98', '#B4B2B4', '#D2CFCC', '#E6E3DE', '#F5F3EE', '#FFFFFF']   # 底部乳白的地方
OUT = '#3F5464'
rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)])

def crystal(c,axis,r,l0,l1,spin,tip0=True,tip1=True,apex=1.27,vary=.2):
    """六角柱＋兩端六面錐。回傳半空間：n·(p-c)<=d，種類(柱面k / 上錐 / 下錐 / 底)"""
    a=unit(axis);u=unit(np.cross(a,[0,0,1]) if abs(a[2])<.99 else [1,0,0]);v=np.cross(a,u);H=[]
    th=np.arctan(1/apex)      # 錐面和柱軸的夾角 38.2 度
    for k in range(6):
        t=spin+k*np.pi/3;m=np.cos(t)*u+np.sin(t)*v;e=(1.0 if k%2 else 1.0)
        H.append((m,r,('m',k)))
        big=(1-vary if k%2 else 1+vary*.6)   # r、z 面大小不一樣，尖頂才像真的
        if tip1:H.append((unit(m*np.cos(th)+a*np.sin(th)),None,('t',k,l1,big)))
        if tip0:H.append((unit(m*np.cos(th)-a*np.sin(th)),None,('b',k,l0,big)))
    P=[]
    for n,d,kind in H:
        if kind[0]=='m':P.append((n,r,kind))
        else:
            s=1 if kind[0]=='t' else -1;p=a*s*kind[2]*1.0           # 尖端
            P.append((n,float(n@p)-(1-kind[3])*r*.35,kind))
    if not tip0:P.append((-a,l0,('e',0)))
    if not tip1:P.append((a,l1,('e',0)))
    return dict(c=np.array(c,float),a=a,P=P,r=r,l0=l0,l1=l1)
def render(crs,size=32,ss=5):
    N=size*ss;ys,xs=np.mgrid[0:N,0:N];X=(xs+.5)/ss-size/2;Y=size/2-(ys+.5)/ss
    Z=np.full((N,N),-1e9);ID=np.full((N,N),-1);F=np.full((N,N),-1);S=np.zeros((N,N));K=np.zeros((N,N))
    for i,q in enumerate(crs):
        zlo=np.full((N,N),-1e9);zhi=np.full((N,N),1e9);f=np.full((N,N),-1);ok=np.ones((N,N),bool)
        for j,(n,d,k) in enumerate(q['P']):
            rest=d-(n[0]*(X-q['c'][0])+n[1]*(Y-q['c'][1]))+n[2]*q['c'][2]
            if abs(n[2])<1e-6:ok&=rest>=0
            elif n[2]>0:
                z=rest/n[2];b=z<zhi;zhi=np.where(b,z,zhi);f=np.where(b,j,f)
            else:zlo=np.maximum(zlo,rest/n[2])
        hit=ok&(zhi>=zlo)&(zhi>Z);Z=np.where(hit,zhi,Z);ID=np.where(hit,i,ID);F=np.where(hit,f,F)
        sh=np.array([max(0,n@L) for n,_,_ in q['P']])
        S=np.where(hit,sh[np.clip(f,0,None)],S)
        al=(X-q['c'][0])*q['a'][0]+(Y-q['c'][1])*q['a'][1]+(zhi-q['c'][2])*q['a'][2];K=np.where(hit,al,K)
    # 每格取多數
    o=np.full((size,size,2),-1);sv=np.zeros((size,size));kv=np.zeros((size,size))
    for y in range(size):
        for x in range(size):
            sl=(slice(y*ss,y*ss+ss),slice(x*ss,x*ss+ss));code=(ID[sl]*100+F[sl]).ravel();u,c=np.unique(code[ID[sl].ravel()>=0],return_counts=True)
            if len(u) and c.sum()>=ss*ss*.5:
                b=u[c.argmax()];o[y,x]=(b//100,b%100);m=(ID[sl]*100+F[sl])==b;sv[y,x]=S[sl][m].mean();kv[y,x]=K[sl][m].mean()
    return o,sv,kv
def paint(crs,size=32,ramp=RAMP,milky=None):
    o,sv,kv=render(crs,size);img=np.zeros((size,size,4),np.uint8);R=[rgb(c) for c in ramp]
    kind=lambda t:crs[t[0]]['P'][t[1]][2]
    lev=np.full((size,size),-1)
    for y in range(size):
        for x in range(size):
            t=o[y,x]
            if t[0]<0:continue
            q=crs[t[0]];k=kind(t);s=sv[y,x];l=1+int(np.clip(s*4.6,0,4))
            if k[0]=='m' and int(np.floor(kv[y,x]/1.0))%5==0 and l>1:l-=1       # 柱面橫紋
            lev[y,x]=l
    n=lambda y,x:o[y,x] if 0<=y<size and 0<=x<size else np.array([-1,-1])
    out=np.zeros((size,size),bool);lv=lev.copy()
    for y in range(size):
        for x in range(size):
            t=o[y,x]
            if t[0]<0:continue
            nb=[n(y-1,x),n(y,x-1),n(y+1,x),n(y,x+1)]
            if any(m[0]<0 for m in nb):out[y,x]=True;continue
            # 稜線：換面的地方亮一格；後面那根晶體靠近前面的地方暗
            if any(m[0]!=t[0] for m in nb) and any(m[0]>t[0] for m in nb):lv[y,x]=0;continue
            if n(y,x+1)[1]!=t[1] and n(y,x+1)[0]==t[0] or n(y+1,x)[1]!=t[1] and n(y+1,x)[0]==t[0]:lv[y,x]=min(6,lev[y,x]+1)
    for y in range(size):
        for x in range(size):
            if o[y,x][0]<0:continue
            c=rgb(OUT) if out[y,x] else R[lv[y,x]]
            if milky is not None and out[y,x] and y>milky[0]:c=rgb('#565A66')
            if milky is not None and not out[y,x]:
                w=np.clip((milky[0]-(y))/milky[1],0,1);c=c*w+rgb(MILK[lv[y,x]])*(1-w)
            img[y,x,:3]=np.clip(c,0,255);img[y,x,3]=255
    return Image.fromarray(img)

def save(im, name):
    o = Image.new('RGB', (48, 48), (255, 0, 255)); o.paste(im, (8, 8), im); o.save(RAW / name)

# 阿肯色石英：透明的單晶，兩端都是六面的尖頂
t = np.radians(30)
save(paint([crystal([0, 0, 0], [np.sin(t), np.cos(t), .2], 5.8, 18.6, 18.6, .42, vary=.08)], 34), 'ark-quartz-hand.png')

# 石英晶簇：最高的一根在正中間，兩邊對稱但不一樣高，底部是乳白的塊狀石英
C = lambda x, y, z, ax, r, l, s: crystal([x, y, z], ax, r, 1, l, s, tip0=False, vary=.15)
b = -9
save(paint([C(-5, b, -6, [-.6, .8, -.1], 2.5, 16, .2), C(5, b, -6, [.6, .8, -.1], 2.5, 16.5, .5), C(-3.6, b, -3, [-.3, 1, 0], 3.1, 20, .1), C(3.8, b, -3, [.32, 1, 0], 2.9, 18.5, .4),
            C(0, b, 0, [.02, 1, .12], 4.4, 24.5, .3), C(-7.5, b - 1, 4, [-.85, .45, .3], 2.3, 9.5, .4), C(7.5, b - 1, 4, [.85, .45, .3], 2.3, 9.5, .1),
            C(-4.6, b - 1, 7, [-.3, .8, .5], 2.9, 10.5, .6), C(5, b - 1, 7, [.3, .8, .5], 2.7, 11.5, .2),
            C(-6, b - 4.5, 6, [-.5, .3, .9], 4.2, 5, .1), C(5.5, b - 4.5, 6, [.5, .3, .9], 4.4, 5, .5), C(0, b - 4.5, 10, [.05, .35, .9], 4.6, 4.6, .3)], milky=(22, 3)), 'ark-cluster-hand.png')
