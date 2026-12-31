"""河川靜態圖：python art/scenes/gempark/layout/rivmock.py"""
from mapmock import *
import mapmock as M
M.scene()
rng=np.random.default_rng(7)
c,_=native('rivBed',False); bed=c[8:212,24:264].astype(np.float32)   # 240×204
bed=np.asarray(Image.fromarray(bed.astype(np.uint8)).resize((200,170),Image.BOX)).astype(np.float32); bed=crisp(bed,np.ones((170,200),bool),.5).astype(np.float32)
Y,X=np.mgrid[0:170,0:200]; h=16+1.1*np.sin(X/9+1+np.sin(Y/14)*1.6)+.8*np.sin(Y/7+X/23+2)
def hole(cx,cy,r,d):
    global h; k=np.clip(1-((X-cx)**2+((Y-cy)*1.25)**2)/r**2,0,1); h=np.maximum(h-d*np.sqrt(k)*np.minimum(1,k*2.2),0)
    ring=np.exp(-((np.hypot(X-cx,(Y-cy)*1.25)-r*1.08)/2.2)**2); h+=1.6*ring
for q in [(62,96,11,11),(71,101,10,10),(80,97,9,8),(121,118,12,11),(131,113,9,9),(150,86,8,5)]: hole(*q)
v=np.clip(h/18,0,1.1)[...,None]; s=np.zeros_like(h); s[1:,1:]=h[1:,:-1]+h[:-1,1:]-2*h[1:,1:]; s=np.clip(-s*9,-44,34)[...,None]
wet=np.array([84,136,140.]); o=bed*(.60+.50*v)+s; m=(.20+.34*np.clip(1-v,0,1)); o=o*(1-m)+wet*m
D=np.clip(o,0,255).astype(np.uint8)
def gem(k,cx,cy,bury=0):
    a,u=art(k);hh,ww=a.shape[:2];x,y=int(cx-ww/2),int(cy-hh/2);al=a[...,3]>0
    if bury:
        r,cc=np.mgrid[0:hh,0:ww];al=al&(r<hh*(1-bury)+np.sin(cc*1.7+cx)*.9)
    D[y:y+hh,x:x+ww][al]=(a[...,:3][al]*.92+np.array([62,92,94])*.08).astype(np.uint8)
gem('b0',66,98);gem('g4',78,99);gem('g1',126,119);gem('g5',133,113,.3);gem('g2',150,87,.45);gem('g3',40,118,.5);gem('b1',171,106,.55)
M.paste(np.dstack([D,np.full((170,200),255,np.uint8)]),0,0,1)
# 水面波紋（自己一層，慢慢漂）：不蓋到挖開的地方
a=rd('rivWater');r=a.astype(np.int16);dist=np.abs(r-np.array([255,0,255])).sum(-1);al=dist>150
c,al=shrink(np.where(al[...,None],defringe(despill(a),~al,8),0).astype(np.uint8),al.astype(np.float32),288,216);W1,al=c[8:212,24:264],al[8:212,24:264]
sh=np.zeros_like(al);C2=np.zeros_like(W1)
for x in range(240):   # 原圖的水流是斜的，一欄一欄拉平
    d=round((240-x)*.19)-6
    for y in range(204):
        yy=y+d
        if 0<=yy<204: sh[y,x]=al[yy,x];C2[y,x]=W1[yy,x]
lum=C2.astype(float).mean(-1);A1=np.where(sh,np.where(lum>170,190,120),0).astype(np.uint8);col=np.where((lum>170)[...,None],[226,238,226],[158,190,184]).astype(np.uint8)
A1[:74]=0
M.paste(np.dstack([col,A1]),0,0,1.2)
# 水裡的石頭、落葉
def rk(k,cx,b,w,**q): put(k,cx,b,w,sh=0,u=1.5,**q)
b=native('rivBank2');bk=q2(b[0][20:94,24:264],b[1][20:94,24:264],90)
Z=Image.new('L',(200,170),0);ZZ=np.zeros((170,200));ZZ[58:80]=np.linspace(.5,0,22)[:,None]   # 岸邊的水比較深、有岸的倒影
Zm=Image.fromarray((np.round(ZZ*6)/6*255).astype(np.uint8)).resize((1200,1020),0);M.cv.alpha_composite(Image.merge('RGBA',[Image.new('L',Zm.size,q) for q in (34,58,58)]+[Zm]))
M.paste(bk,0,0,1.2)
for a in [('nhydra',88,29,20),('nbuck',118,40,14),('nbench',164,30,28)]: put(*a,u=1.2)
for a in [('r1',24,84,24),('r2',181,80,21),('r6',101,74,11),('r5',52,76,13),('r4',188,136,17),('r3',12,126,15)]: rk(*a)
for a in [('lR',84,78,6),('l3',142,74,11),('lY',34,100,5.5),('lB',110,142,6),('twig',93,130,12)]: rk(*a)
for a in [('nbould',14,182,40),('ngrass',38,178,28),('npampas',2,176,34),('nfern',156,180,24)]: rk(*a)
sv,su=art('full');M.paste(sv,185-sv.shape[1]/su/2,167-sv.shape[0]/su,su)
sv,su=art('shovel');M.paste(sv,137-sv.shape[1]/su/2,116-sv.shape[0]/su,su)
M.cv.convert('RGB').save(HERE/'river.png')
