"""所有人物（館長以外）：把 scenes-raw/people/ 的 p1–p11（正面）、s1–s10（側面）、b1–b10（背面）還原成一格一像素，
存成 art/scenes/people/all/<名字>.png（正、側、背三格，每格 40×60，還沒加邊框，腳底貼齊最下面），再打包成 src/assets/55b-其他人物圖.js。
邊框和走路由 src/art/55-新人物.js 在遊戲裡做。用法：python3 tools/art/people_all.py <原圖資料夾>。需要 pillow、numpy、scipy。"""
import sys,os,json
import numpy as np
from PIL import Image
sys.path.insert(0,os.path.dirname(__file__))
from people import load,prof,score,outline
CAST={'p1':'zhou kun lin','p2':'- student boy2','p3':'guard teacher courier','p4':'collector prof reporter','p5':'granny gramps tourist','p6':'girl22 hoodie dress','p7':'mm1 mm2 mm3','p8':'de us uk','p9':'auntie uncle coat','p10':'you bob cap','p11':'- student2',
's1':'zhou kun lin','s2':'student student2 boy2','s3':'guard teacher courier','s4':'collector prof reporter','s5':'granny gramps tourist','s6':'girl22 hoodie dress','s7':'mm1 mm2 mm3','s8':'de us uk','s9':'auntie uncle coat','s10':'you bob cap'}
CAST.update({'b'+k[1:]:v for k,v in list(CAST.items()) if k[0]=='s'})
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
W,H=40,60
# 側面和背面的手修（cell 之後的 40×60 格子座標，k：0 正面 1 側面 2 背面）
def glass(a,ex,ey,col,sq):   # 側面的眼鏡：中間一隻眼、外面一圈、鏡腳接到耳朵
    skin=a[ey+3,ex-1].copy();eye=(66,34,36,255)
    for y in range(ey-1,ey+3):
        for x in range(ex-6,ex+3):
            if a[y,x,3] and a[y,x,:3].astype(int).sum()>250 and (x>ex-3 or y==ey):a[y,x]=skin
    for y in range(ey-1,ey+3):
        for x in range(ex-2,ex+2):
            ed=y in(ey-1,ey+2) or x==ex-2;co=y in(ey-1,ey+2) and x==ex-2
            if a[y,x,3] and ed and (sq or not co):a[y,x]=(*col,255)
    for x in range(ex-6,ex-2):a[ey,x]=(*col,255)
    a[ey:ey+2,ex]=eye
def hand(a,x0=0,x1=W):   # 手的位置：腰部附近的皮膚
    f=a[36:46,x0:x1].astype(int);m=(f[...,3]>0)&(f[...,0]>225)&(f[...,1]>170)&(f[...,2]<180)&(f[...,2]>120);y,x=np.where(m);return int(round(x.mean()))+x0,int(y.min())+36
def retouch(n,s):
    if n=='dress':   # 背面的紅偏亮，換成跟正面同一組
        for a,b in(((184,79,59),(191,93,68)),((151,57,42),(161,68,58))):
            q=np.abs(s[2][...,:3].astype(int)-a).max(-1)<=11;s[2][q&(s[2][...,3]>0),:3]=b
    if n=='zhou':glass(s[1],25,14,(150,112,96),0)
    if n=='prof':glass(s[1],25,13,(150,112,96),0)
    if n=='lin':glass(s[1],25,14,(120,104,112),1)
    if n=='mm2':
        for y in range(11,18):
            for x in range(21,28):
                if s[2][y,x,3] and int(s[2][y,x,1])>175:s[2][y,x,:3]=(40,36,42)
    if n=='granny':   # 背面的紫色和灰髮調成跟正面一樣
        def med(a,q):
            f=a[...,:3].astype(int);m=(a[...,3]>0)&q(f);return m,np.median(f[m],0)
        for q in(lambda f:(f[...,2]-f[...,1]>35)&(f[...,0]-f[...,1]>25)&(f[...,2]>110),lambda f:(f.max(-1)-f.min(-1)<24)&(f.min(-1)>120)):
            m,c=med(s[2],q);_,d=med(s[0],q);s[2][m,:3]=np.clip(s[2][m,:3].astype(int)+(d-c).astype(int),0,255)
    if n=='teacher':   # 小旗子：側面拿在身體前面，背面在左邊
        PO,FL,FD=(176,124,72),(248,200,84),(226,168,62)
        x,y=hand(s[1]);x+=3
        for v in range(21,y+4):s[1][v,x]=(*PO,255)
        for u in range(1,9):
            for v in range(21,27):
                w=v+(1 if u>4 else 0);s[1][w,x+u]=(*(FD if v==26 or u==5 else FL),255)
        x,y=hand(s[2],0,14)
        x-=2
        for v in range(21,y+4):s[2][v,x]=(*PO,255)
        for u in range(1,8):
            for v in range(21,27):
                w=v+(1 if u>4 else 0);s[2][w,x-u]=(*(FD if v==26 or u==5 else FL),255)
    return s
def manager(D):   # 范經理：連帽衫男生的頭（頭髮改黑）＋收藏家的西裝
    o=D['collector'].copy();c=H-1-38
    for k in range(3):
        hd=D['hoodie'][k][:c].copy();f=hd[...,:3].astype(int);hd[(f[...,1]>f[...,0]+8)]=0
        dk=(hd[...,3]>0)&(f.sum(-1)<330)&(f[...,0]-f[...,2]<70);
        if k<2:dk[12:18]&=f[12:18].sum(-1)>130
        l=f.mean(-1)[dk][:,None];hd[dk,:3]=np.clip(l*np.array([.62,.6,.68]),0,255);o[k][:c]=hd
    return o
# 把身體收短：挑脖子以下、鞋子以上，跟下一列最像的那一列拿掉
def shrink(a,h):
    a=a.copy()
    while a.shape[0]>h:
        n=a.shape[0];b=a.astype(int);d=[(np.abs(b[y]-b[y+1]).sum(),y) for y in range(24,n-6)];a=np.delete(a,min(d)[1],0)
    return a
def cell(a,v,n):
    m=a[...,3]>0;h=a.shape[0];r=m[h-2:h].any(0) if v!='s' else m[h-7:h-4].any(0);x=np.where(r)[0]
    if n=='gramps' and v=='p':x=x[x>x[0]+4]
    c=(x[0]+x[-1]+1)/2;o=np.zeros((H,W,4),np.uint8);x0=int(np.floor(W/2-c+.5));w=a.shape[1]
    s0,s1=max(0,-x0),min(w,W-x0);assert (s1-s0)>=w-1,(n,v,x0,w);o[H-1-h:H-1,x0+s0:x0+s1]=a[:,s0:s1];return o
def merge(s):   # 三個方向共用一組顏色
    m=s[...,3]>0;px=s[m][:,:3].astype(int);u,cn=np.unique(px,axis=0,return_counts=True);keep=[]
    for z in u[np.argsort(-cn)]:
        if all(abs(z-y).max()>11 for y in keep):keep.append(z)
    keep=np.array(keep[:87]);s[m,:3]=keep[np.abs(px[:,None]-keep).sum(2).argmin(1)];return s
if __name__=='__main__':
    src=sys.argv[1];out='art/scenes/people/all';os.makedirs(out,exist_ok=True);V={}
    for f,names in CAST.items():
        r=cols(f'{src}/{f}.png');assert len(r)==len(names.split()),(f,r)
        for (x0,x1),n in zip(r,names.split()):
            if n!='-':a=grid(f'{src}/{f}.png',max(0,x0-12),x1+12,P);V.setdefault(n,{})[f[0]]=fix(n,a) if f[0]=='p' else a
    D={}
    for n,v in V.items():
        if n=='student2':v['p']=shrink(v['p'],V['student']['p'].shape[0])
        h=v['p'].shape[0]
        for k in 'sb':
            if n in('student','student2','boy2'):v[k]=shrink(v[k],h)
        D[n]=retouch(n,np.stack([cell(v[k],k,n) for k in 'psb']))
    D['fan']=manager(D)
    CH='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!#$%&()*+,-/:;<=>?@[]^_{|}~';J={}
    for n,s in D.items():
        s=merge(s);Image.fromarray(np.concatenate(list(s),1)).save(f'{out}/{n}.png');pal={};vs=[]
        for a in s:
            ys,xs=np.where(a[...,3]>0);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
            vs.append([int(x0),int(y0),int(x1-x0),int(y1-y0),''.join('.' if not p[3] else CH[pal.setdefault('%02x%02x%02x'%tuple(p[:3]),len(pal))] for p in a[y0:y1,x0:x1].reshape(-1,4))])
        J[n]=[''.join(pal)]+vs
    open('src/assets/55b-其他人物圖.js','w').write('/* 其他人物的正面、側面、背面：tools/art/people_all.py 產生，不要手改 */\nconst PPL_ALL='+json.dumps(J,separators=(',',':'))+';\n')
