"""所有人物（館長以外）：scenes-raw/people/p1–p10.png（每張三個人）還原成一格一像素、加邊框，存成 art/scenes/people/all/<名字>.png。
用法：python3 tools/art/people_all.py <原圖資料夾>。需要 pillow、numpy、scipy。"""
import sys,os
import numpy as np
from PIL import Image
sys.path.insert(0,os.path.dirname(__file__))
from people import load,prof,score,outline
CAST={'p1':'zhou kun lin','p2':'- student boy2','p3':'guard teacher courier','p4':'collector prof reporter','p5':'granny gramps tourist','p6':'girl22 hoodie dress','p7':'mm1 mm2 mm3','p8':'de us uk','p9':'auntie uncle coat','p10':'you bob cap'}
P=10.5
# 還原：每格取中間的顏色；最外圈沾到洋紅的格子改用往內一格的顏色；相近的顏色合併
def grid(f,x0,x1,p):
    a,m=load(f,x0,x1);oy=score(prof(a,m,0),p)[1];ox=score(prof(a,m,1),p)[1];h,w=m.shape
    ys=[y for y in np.arange(oy-p/2,h,p)];xs=[x for x in np.arange(ox-p/2,w,p)]
    c=np.zeros((len(ys),len(xs),3));k=np.zeros((len(ys),len(xs)),bool)
    for j,y in enumerate(ys):
        for i,x in enumerate(xs):
            b=np.s_[max(0,int(y-p/2+1)):max(0,int(y+p/2)),max(0,int(x-p/2+1)):max(0,int(x+p/2))];s=np.s_[max(0,int(y-2)):max(1,int(y+3)),max(0,int(x-2)):max(1,int(x+3))]
            full=max(1,(int(y+p/2)-int(y-p/2+1))*(int(x+p/2)-int(x-p/2+1)))
            if m[b].sum()/full>.5 and m[s].any():k[j,i]=True;c[j,i]=np.median(a[s][m[s]],0)
    H,W=k.shape;q=np.pad(k,1);inn=k&q[:-2,1:-1]&q[2:,1:-1]&q[1:-1,:-2]&q[1:-1,2:];mg=np.minimum(c[...,0],c[...,2])-c[...,1];d=c.copy()
    for j,i in zip(*np.where(k&~inn)):
        n=[(v,u) for v in(j-1,j,j+1) for u in(i-1,i,i+1) if 0<=v<H and 0<=u<W and inn[v,u]]
        if n and mg[j,i]>12:
            t=min(n,key=lambda z:abs(c[z]-c[j,i]).sum()+(0 if z[0]==j or z[1]==i else 20))
            if mg[j,i]>mg[t]+12:d[j,i]=c[t]
    # 合併相近的顏色
    px=d[k];u,cn=np.unique((px//4*4).astype(int),axis=0,return_counts=True);keep=[]
    for z in u[np.argsort(-cn)]:
        if all(abs(z-y).max()>13 for y in keep):keep.append(z)
    keep=np.array(keep);o=np.zeros((H,W,4),np.uint8)
    cen=np.array([np.median(px[np.abs(px[:,None]-keep).sum(2).argmin(1)==i],0) if (np.abs(px[:,None]-keep).sum(2).argmin(1)==i).any() else keep[i] for i in range(len(keep))])
    o[k,:3]=cen[np.abs(px[:,None]-keep).sum(2).argmin(1)];o[k,3]=255
    yy,xx=np.where(k.any(1))[0],np.where(k.any(0))[0];return o[yy[0]:yy[-1]+1,xx[0]:xx[-1]+1]
def cols(f):
    a=np.array(Image.open(f).convert('RGB')).astype(int);m=~((np.minimum(a[...,0],a[...,2])-a[...,1]>90)&(abs(a[...,0]-a[...,2])<100))
    c=m.sum(0)>3;r=[];s=None
    for x,v in enumerate(list(c)+[False]):
        if v and s is None:s=x
        if not v and s is not None:
            if r and s-r[-1][1]<30:r[-1][1]=x
            else:r.append([s,x])
            s=None
    return [q for q in r if q[1]-q[0]>100]
# 手修：細線眼鏡在一格一像素會碎掉，照原圖重畫；小柚的眼睛改成跟別人一樣大；大一點的孩子把身體收短
def fix(n,a):
    if n in GL:
        (e0,e1,y),sq,col=GL[n];skin=a[y+3,(e0+e1)//2,:3].copy();ey=a[y,e0,:3].copy()
        for v in range(y-1,y+3):
            for u in range(e0-3,e1+4):
                if u<e0-2 or u>e1+2:
                    if a[v,u,3] and v!=y:continue
                a[v,u,:3]=skin
        for e in(e0,e1):
            for v in range(y-1,y+3):
                for u in range(e-2,e+3):
                    edge=v in(y-1,y+2) or u in(e-2,e+2);cor=v in(y-1,y+2) and u in(e-2,e+2)
                    if edge and (sq or not cor):a[v,u,:3]=col
            a[y:y+2,e,:3]=ey
        a[y,e0+3:e1-2,:3]=col;a[y,e0-3,:3]=col;a[y,e1+3,:3]=col
    if n=='you':
        for x in(9,17):
            for v in(11,12):a[v,x,:3]=a[13,13,:3]
    if n in CUT:a=np.delete(a,CUT[n],0)
    return a
GL={'zhou':((8,14,11),0,(150,112,96)),'prof':((7,14,8),0,(150,112,96)),'lin':((8,15,11),1,(120,104,112))}   # (左眼x, 右眼x, 眼睛上緣y)，沒有邊框的座標
CUT={'student':[27,31,43,46],'boy2':[25,29,38,43]}
if __name__=='__main__':
    src=sys.argv[1];out='art/scenes/people/all';os.makedirs(out,exist_ok=True)
    for f,names in CAST.items():
        r=cols(f'{src}/{f}.png');assert len(r)==3,(f,r)
        for (x0,x1),n in zip(r,names.split()):
            if n=='-':continue
            a=grid(f'{src}/{f}.png',max(0,x0-12),x1+12,P)
            a=fix(n,a);im=outline(a,a.shape[0]-18);im.save(f'{out}/{n}.png');print(n,im.size)
