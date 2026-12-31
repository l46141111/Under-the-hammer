paste(full('mapFar',1,48,False),0,0,1)
paste(tone(full('mapForest',1,64,rows=78),(.14,(150,165,160))),0,-9,1)
paste(full('mapGround',1.2,96),0,0,1.2)
HZ=(.14,(165,155,120)); RD=(.16,(160,105,60))
# 林緣：左右各一叢，高高低低，中間矮，看得到富士山
for a in [('cedar2',5,43,20),('oak',22,44,20),('larchG',37,41,12),('zelk',88,43,17),('cedarY',112,42,11),('larch',121,43,14),('thick',103,47,14),('birch',142,42,18),('cedar2',160,40,20),('mapleO',176,43,24),('cedarO',194,46,25)]: put(*a,t=HZ,n=48)
for a in [('pineT',14,58,27),('mapleG',38,54,21),('thick',61,49,12)]: put(*a,n=48)
put('mapleW',124,60,28,t=RD,n=48)
for a in [('hydra',50,58,9),('azalea',112,64,9),('weed',140,65,9),('dry',79,57,7),('fern',27,60,7),('cobble',74,63,6),('dry',134,57,6),('moss',98,55,8)]: put(*a)
put('dome',92,67,29,n=48)
paste(full('mapBuild',1.2,96),0,0,1.2)
L=[]
def a(f,k,x,y,s,**o): L.append((y,f,k,x,s,o))
# 遺跡：園丁掃落葉，奶奶級的長椅在牆外
a(man,'staff',30,81,1.68); a(P_,'broom',47,82,.85,u=1.5); a(P_,'pile',19,82,.95,u=1.5,sh=0); a(P_,'rope',55,98,1.3)
a(P_,'azalea',84,80,1.25); a(P_,'nbench',70,83,1.7,flip=True)
a(man,'kids',30,104,1.1); a(P_,'sign',46,113,1.0); a(P_,'boulder',12,112,1.2); a(P_,'birds',31,118,.55,u=1.5); a(P_,'nandina',9,124,1.1); a(P_,'bfence',14,137,2.0,sh=0)
# 溪邊
a(P_,'basin',104,91,1.15); a(P_,'towel',119,91,1.0,u=1.5); a(P_,'bk',95,94,.45,u=1.5); a(P_,'split',70,112,.7)
a(P_,'sieve',104,119,1.7,n=36); a(P_,'stump',91,121,.75); a(man,'grandpa',90,123,1.2); a(P_,'bkR',113,124,.5,u=1.5); a(P_,'dry',87,107,.8); a(P_,'hosta',98,106,.8)
a(P_,'bridge',58,135,3.3,sh=0); a(P_,'fern',30,133,.8)
# 山洞口
a(P_,'lpost',143,96,.62,u=1.5); a(P_,'crate',186,97,.85,u=1.5); a(man,'teen',163,103,1.58); a(P_,'lava',133,91,.8); a(P_,'wood',193,113,1.4)
# 抽獎攤
a(P_,'booth',137,118,2.9,n=56); a(P_,'cat',159,121,.75,u=1.5); a(P_,'scatter',178,117,1.2,sh=0)
# 沙坑：媽媽帶小孩挖
a(P_,'para',182,146,2.1,n=24); a(P_,'picnic',191,149,1.2,u=1.5,sh=0); a(man,'mom',148,146,1.0); a(man,'you',166,143,.72,flip=True); a(P_,'spade',164,131,.6,u=1.5,sh=0); a(P_,'bk',137,153,.45,u=1.5); a(man,'boy',157,158,.85); a(man,'baby',179,158,.62)
a(P_,'rack',121,146,1.4,u=1.5)
# 河裡
a(man,'dad',31,155,1.4); a(man,'rain',55,150,.85); a(P_,'r1',18,161,.9,u=1.5,sh=0); a(P_,'r4',43,150,.7,u=1.5,sh=0); a(P_,'boots',74,151,.4,u=1.5); a(P_,'pack',81,154,.65,u=1.5); a(P_,'cosmos',78,164,1.3)
a(man,'me',101,160,1.62); a(P_,'barrow',98,139,1.1); a(P_,'scatter',87,140,1.0,sh=0); a(man,'lady',118,106,1.62)
for y,f,k,x,s,o in sorted(L,key=lambda q:q[0]): f(k,x,y,s,**o)
gar('mini',142,103,12)
for q in [('npampas',10,178,28),('nandina',193,181,28),('nbould',30,182,20),('dry',49,177,18),('nfern',172,179,18)]: put(*q,u=1.5,sh=0)
