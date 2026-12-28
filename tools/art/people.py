"""把 Gemini 畫的人物草稿還原成一格一像素：rest(原圖, 左, 右, 一格幾像素)。原圖在專案檔案 scenes-raw/people/。需要 pillow、numpy、scipy。"""
import numpy as np
from PIL import Image
from scipy import ndimage as nd
def load(f,x0,x1):
    a=np.array(Image.open(f).convert('RGB')).astype(int)[:,x0:x1];m=~((np.minimum(a[...,0],a[...,2])-a[...,1]>90)&(abs(a[...,0]-a[...,2])<100));lab,n=nd.label(m);m=lab==1+np.argmax(nd.sum(m,lab,range(1,n+1)));s=nd.find_objects(m.astype(int))[0];return a[s],m[s]
def prof(a,m,ax):
    g=np.abs(np.diff(a,axis=ax)).sum(2).astype(float);return np.minimum(g,150).sum(1-ax)
def score(g,p):x=np.arange(len(g))+1;g=g-g.mean();z=(g*np.exp(2j*np.pi*x/p)).sum();return abs(z)/np.sqrt((g*g).sum()),(np.angle(z)/2/np.pi*p)%p
def rest(f,x0,x1,p):
    a,m=load(f,x0,x1);oy=score(prof(a,m,0),p)[1];ox=score(prof(a,m,1),p)[1];h,w=m.shape;ys=np.arange(oy-p/2,h,p);xs=np.arange(ox-p/2,w,p);o=np.zeros((len(ys),len(xs),4),np.uint8);r=2 if p>8 else 1
    for j,y in enumerate(ys):
        for i,x in enumerate(xs):
            s=np.s_[max(0,int(y-r)):max(1,int(y+r+1)),max(0,int(x-r)):max(1,int(x+r+1))]
            if m[s].size and m[s].mean()>.5:o[j,i,:3]=np.median(a[s].reshape(-1,3),0);o[j,i,3]=255
    # 沾到洋紅的邊
    c=o.astype(int);mg=np.clip(np.minimum(c[...,0],c[...,2])-c[...,1]-6,0,255)*(c[...,3]>0);c[...,0]-=mg;c[...,2]-=mg;o[...,:3]=np.clip(c[...,:3],0,255)
    # 合併相近的顏色，去掉雜色
    q=np.array(Image.fromarray(o[...,:3]).quantize(48,method=Image.Quantize.MAXCOVERAGE,dither=Image.Dither.NONE).convert('RGB'));o[...,:3]=q;yy,xx=np.where(o[...,3].any(1))[0],np.where(o[...,3].any(0))[0];return Image.fromarray(o[yy[0]:yy[-1]+1,xx[0]:xx[-1]+1])
# 加一格深色邊框。a 是 RGBA 陣列；legs 以下，兩腿中間不描
def outline(a,legs=40):
    p=np.pad(a,((1,1),(1,1),(0,0)));o=p.copy();H,W=p.shape[:2]
    for y in range(H):
        for x in range(W):
            if p[y,x,3]:continue
            if y>legs and p[y,:x,3].any() and p[y,x+1:,3].any():continue   # 兩腿中間留空
            n=[p[v,u] for u,v in((x,y+1),(x,y-1),(x+1,y),(x-1,y)) if 0<=u<W and 0<=v<H and p[v,u,3]]
            if n:
                o[y,x,:3]=(38,24,26);o[y,x,3]=255
    return Image.fromarray(o)
