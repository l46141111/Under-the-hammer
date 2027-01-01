"""園區的地面：用 Gemini 畫的溪和路的材質，把小溪接進樹林、替圓頂門口鋪一條路；path() 給排圖檢查「有沒有東西擋在路上」"""
from mapmock import *
def line(P,n=400):   # 折線 → 平滑中心線
    P=np.array(P,float);t=np.linspace(0,len(P)-1,n);Q=[]
    for v in t:
        i=min(int(v),len(P)-2);f=v-i;a,b,c,d=P[max(i-1,0)],P[i],P[i+1],P[min(i+2,len(P)-1)]
        Q.append(.5*((2*b)+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f**3))
    return np.array(Q)
def norm(C): T=np.gradient(C,axis=0);T/=np.linalg.norm(T,axis=1)[:,None]+1e-6;return np.stack([-T[:,1],T[:,0]],1),np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))])
def ribbon(G,src,sw,dst,dw,edge,seed,fade=(0,0)):
    """把 src 那一段（路或溪，含兩邊的草）照寬度貼到 dst 的彎線上。sw、dw：半寬（頭、尾）；edge：貼到半寬的幾倍"""
    S=line(src);D=line(dst);sn,sl=norm(S);dn,dl=norm(D);O=G.copy();rng=np.random.default_rng(seed);H,Wd=G.shape[:2];rg=rng.normal(0,.13,400);rg=np.convolve(rg,np.ones(7)/7,'same')*2.2
    for y in range(H):
        for x in range(Wd):
            d=D-np.array([x,y]);k=int((d**2).sum(1).argmin());w=dw[0]+(dw[1]-dw[0])*k/399;t=((np.array([x,y])-D[k])@dn[k])/w
            if abs(t)>edge+rg[k] or not G[y,x,3]: continue
            if k in(0,399) and abs((np.array([x,y])-D[k])@np.array([-dn[k][1],dn[k][0]]))>1.2: continue
            s=dl[k]/w*(sw[0]+sw[1])/2%sl[-1];j=int(np.searchsorted(sl,s));j=min(j,399);q=S[j]+sn[j]*t*(sw[0]+(sw[1]-sw[0])*j/399);X,Y=int(round(q[0])),int(round(q[1]))
            if 0<=X<Wd and 0<=Y<H and G[Y,X,3]: O[y,x]=G[Y,X]
    return O
U=lambda P:[(a*1.2,b*1.2) for a,b in P]
def build():
    G=full('mapGround',1.2,96)
    # 小溪往後接：繞到林緣的灌木叢裡
    G=ribbon(G,[(116,83),(121,88),(127,93),(118,100),(106,106),(95,112)],(4.5,7.5),U([(97.5,71.5),(99,66),(96.5,61),(91,56.5),(87.5,52),(88,47.5),(91,44),(92,40)]),(4.8,1.6),1.1,3)
    # 圓頂門口的路：沿著溪和岩丘中間走下來，接到空地
    G=ribbon(G,[(64,113),(52,119),(40,124),(28,131),(22,137)],(7.5,7.5),U([(114.5,63),(112.8,67),(112.6,72),(113.6,78),(113.4,84),(115,90),(119,96)]),(3.6,5.6),1.0,5)
    G0=full('mapGround',1.2,96);m0=path(G0);m0[:100]=False;G[m0]=G0[m0]   # 接到空地以後用原本的路面
    G=clean(G);rng=np.random.default_rng(2)   # 架子的位置原本有一顆石頭，換成旁邊的草
    for y in range(150,161):
        for x in range(152,170):
            if rng.random()<1.25-max(abs(x-161)/9,abs(y-155.5)/6)*.45: G[y,x]=G[y-26,x+42]
    return G
def clean(G):   # 新路四周的深色碎點換成旁邊的草
    O=G.copy();m=path(G)
    for y in range(74,112):
        for x in range(128,150):
            if m[y,x] and m[y-1:y+2,x-1:x+2].sum()<4: O[y,x]=G[y,x+4 if not m[y,x+4] else x-4]
    return O
def path(G): a=G[...,:3].astype(int);r,g,b=a[...,0],a[...,1],a[...,2];return (r-b>32)&(r-b<82)&(b>88)&(r<205)&(r>120)&(r-g<36)&(G[...,3]>0)
