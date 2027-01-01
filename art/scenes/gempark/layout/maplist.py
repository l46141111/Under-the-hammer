RAMP={'red':'4a1420 7d1f2a b02f30 cf4a3a e2725a','mag':'47112f 74204a 9a325e b84f76 d27d98','org':'6b2b16 a34718 d06a20 e88f35 f3b45c','yel':'6b4a14 96701e bd9230 d8b24c ecd084','brn':'4a2d16 7a4a22 a06a34 c08a4c d9ad74'}
for k in ('mapleW','mapleO','zelk','dog','mapleG'):   # 樹幹沾到洋紅會偏藍
    r,al=SRC[k];f=r.astype(np.int16);t=f[...,2]>f[...,0]-14;f[...,2]=np.where(t,np.maximum(f[...,0]-16,0),f[...,2]);f[...,1]=np.where(t,np.maximum(f[...,1],(f[...,0]*.74).astype(np.int16)),f[...,1]);SRC[k]=(f.astype(np.uint8),al)
def dye(k,c):   # 同一棵楓樹換葉子的顏色：照明暗對到新的色階，樹幹不動
    n=k+'_'+c
    if n not in SRC:
        r,al=SRC[k];f=r.astype(float);h=f.max(-1)-f.min(-1);leaf=al&(h>62);L=f@[.5,.35,.15];lo,hi=np.percentile(L[leaf],[3,97]);t=np.clip((L-lo)/(hi-lo),0,.999)*4;R=np.array([[int(q[i:i+2],16) for i in (0,2,4)] for q in RAMP[c].split()],float);i=t.astype(int);g=(t-i)[...,None];o=R[i]*(1-g)+R[i+1]*g
        SRC[n]=(np.where(leaf[...,None],o,f).astype(np.uint8),al)
    return n
import ground
paste(full('mapFar',1,48,False),0,0,1)
paste(tone(full('mapForest',1,64,rows=78),(.14,(150,165,160))),0,-9,1)
G=ground.build();paste(G,0,0,1.2);PM=ground.path(G)
FAR=(.2,(160,160,140));MIDT=(.08,(160,150,110));W_='mapleW';O_='mapleO'
TR=[  # 最後一排：接著後面的林子，中間矮，看得到富士山
 ('cedar2',5,41,18,FAR),('cedarY',20,40,10,FAR),('oak',33,42,17,FAR),('birch',45,41,12,FAR),(dye(O_,'org'),58,42,14,FAR),('cedarY',69,41,9,FAR),('zelk',80,42,14,FAR),
 ('dog',103,42,13,FAR),('cedar2',114,42,17,FAR),('larch',126,43,14,FAR),(dye(O_,'yel'),138,43,17,FAR),('birch',152,42,18,FAR),('cedar2',166,40,21,FAR),('cedarB',182,40,27,FAR),
 # 林子底下的矮叢，把樹連起來
 ('thick',40,45,13,FAR),('thick',73,46,12,FAR),('thick',121,47,14,FAR),
 # 前一排
 ('pineT',13,52,25,MIDT),('mapleG',26,54,15,MIDT),('camel',38,55,10,MIDT),(dye(W_,'red'),51,55,20,MIDT),(dye('dog','org'),66,53,13,MIDT),('larchG',78,54,9,MIDT),
 (dye(W_,'mag'),142,56,24,MIDT),('pineL',160,49,26,MIDT),(dye(O_,'red'),176,48,24,MIDT),('cedarO',195,49,25,MIDT)]
for k,x,y,w,t in sorted(TR,key=lambda q:q[2]): put(k,x,y,w,t=t,n=48)
for a_ in [('dry',101,71,6),('hydra',83,64,8),('azalea',62,62,8)]: put(*a_)
put('dome',119,64.5,27,n=48)
paste(full('mapBuild',1.2,96),0,0,1.2)
L=[]
def a(f,k,x,y,s,**o): L.append((y,f,k,x,s,o))
# 遺跡：園丁掃落葉
a(man,'staff',30,81,1.68); a(P_,'broom',47,82,.85,u=1.5); a(P_,dye('pile','brn'),19,82,.95,u=1.5,sh=0)
a(P_,'azalea',83,80,1.25)
a(man,'kids',27,106,1.1); a(P_,'sign',46,113,1.0); a(P_,'boulder',11,113,1.1)
# 溪邊洗石頭
a(P_,'basin',97,92,1.0)
a(P_,'bridge',58,135,3.3,sh=0); a(P_,'fern',30,133,.8)
# 山洞口
a(P_,'lpost',142,90,.62,u=1.5); a(P_,'crate',181,95,.85,u=1.5); a(man,'teen',162,101,1.58);
# 抽獎攤：在路左邊的草地，開口朝路
a(P_,'booth',102,123,2.25,n=56); a(man,'lady',124,121,1.62,flip=True)
# 路右邊的樹
put_=lambda k,x,y,w,**o: put(k,x,y,w,n=48,**o)
a(put_,dye(W_,'yel'),189,117,26)
# 沙坑
a(P_,'para',182,146,2.1,n=24); a(man,'mom',148,146,1.0); a(man,'you',166,143,.72,flip=True); a(P_,'bk',137,153,.45,u=1.5); a(man,'boy',157,158,.85); a(man,'baby',179,158,.62)
# 河裡和溪邊的草地
a(man,'dad',31,155,1.4); a(man,'rain',52,151,.85); a(P_,'r1',18,161,.9,u=1.5,sh=0); a(P_,'r4',43,150,.7,u=1.5,sh=0)
a(P_,'sieve',83,146,1.45,n=36); a(P_,'stump',67,146,.7); a(man,'grandpa',67,147,1.2); a(P_,'cosmos',62,163,1.2)
a(man,'me',101,161,1.62)
import rackside
def rackp(k,x,y,s,**o):   # x、y：左邊那根柱子的腳
    for i in range(9): shade(x+3.5+i*1.35,y-.3-i*1.35,7,2.2,.16)
    paste(rackside.side(),x-3/1.5,y-39/1.5,1.5)
a(rackp,'rackside',130,136,1)
for y,f,k,x,s,o in sorted(L,key=lambda q:q[0]): f(k,x,y,s,**o)
gar('mini',106,111,9.5)
for q in [('npampas',10,178,28),('nandina',193,181,28),('nbould',30,182,20),('dry',49,177,18),('nfern',172,179,18)]: put(*q,u=1.5,sh=0)
# 檢查：腳底有沒有踩在路上（人可以）、樹有沒有疊在同一條線上
foot={'booth':.9,'barrow':.7,'sieve':.9,'sign':.3,'basin':.8,'crate':.9,'azalea':.8,'cosmos':.8,'lpost':.3,'stump':.8,'boulder':.8,'lava':.8,'hosta':.8}
for y,f,k,x,s,o in L:
    if f is man: continue
    w=(s*pm(y) if f is P_ else s)*foot.get(k,.25)
    q=PM[round((y-2.5)*1.2):round(y*1.2),round((x-w/2)*1.2):round((x+w/2)*1.2)]
    if q.size and q.mean()>.12: print('在路上:',k,x,y,round(float(q.mean()),2))
for i,p in enumerate(TR):
    for q in TR[i+1:]:
        if abs(p[1]-q[1])<.36*max(p[3],q[3]): print('樹疊在一起:',p[:4],q[:4])
from collections import Counter
print('用最多次:',Counter(t[0].split('_')[0] for t in TR+[('mapleW_yel',)]).most_common(4))
