"""園區地圖靜態圖：python art/scenes/gempark/layout/mapmock.py（排法在 maplist.py；要先把 raw/ 從 scenes-raw/gempark 拷回來）"""
from mock import *
from sheet import crisp
from PIL import ImageDraw
A=6; W,H=200,170
def q2(rgb,al,n):
    im=Image.fromarray(rgb);m=rgb[al];q=Image.fromarray(m.reshape(-1,1,3)).quantize(n,Image.MEDIANCUT,kmeans=2)
    return np.dstack([np.asarray(im.quantize(palette=q,dither=0).convert('RGB')),(al*255).astype(np.uint8)])
def phase(a,ax):
    d=np.abs(np.diff(a.astype(float).mean(2),axis=ax)).sum(1-ax); return int(np.argmax([d[i::4].sum() for i in range(4)])+1)%4
def native(k,key=True):   # 還原成原本一格一點
    a=rd(k);px,py=phase(a,1),phase(a,0);m=key_mask(a);r=defringe(despill(a),m,8) if key else a
    r=np.roll(np.roll(r,-py,0),-px,1);m=np.roll(np.roll(m,-py,0),-px,1);h,w=216,288
    c,al=shrink(r[:h*4,:w*4],(~m)[:h*4,:w*4].astype(np.float32),w,h); return c,al
CX,CY=24,6   # 從 288×216 裡取 240×204
def full(k,u,n,key=True,rows=None):
    c,al=native(k,key)
    if rows: al=al.copy();al[rows:]=False
    if k=='mapGround':
        t=c[:60].astype(np.int16);t[...,0]=np.minimum(t[...,0],t[...,1]+36);t[...,2]=np.minimum(t[...,2],t[...,1]-30);c=c.copy();c[:60]=np.clip(t,0,255)
    c,al=c[CY:CY+204,CX:CX+240],al[CY:CY+204,CX:CX+240]
    if u!=1.2:
        w,h=round(W*u),round(H*u);c,al=shrink(c,al.astype(np.float32),w,h);c=crisp(c,al,.5)
    return q2(c,al,n)
def fit(q,w,u,n=32,sh=.6):
    rgb,al=q; ww=round(w*u);hh=round(ww*rgb.shape[0]/rgb.shape[1]); c,m=shrink(rgb,al.astype(np.float32),ww,hh);return q2(crisp(c,m,sh),m,n)
def scene(): 
    global cv; cv=Image.new('RGBA',(W*A,H*A)); return cv
def paste(arr,x,y,u):
    im=Image.fromarray(arr,'RGBA'); w,h=round(im.width/u*A),round(im.height/u*A); im=im.resize((w,h),0); X,Y=round(x*A),round(y*A)
    if X>-w and Y>-h: cv.alpha_composite(im,(max(0,X),max(0,Y)),(max(0,-X),max(0,-Y)))
def cutm(k,names,gap,box):   # box 裡的碎塊合成一件
    a=rd(k);m=key_mask(a);al=erode(~m);bs=[b for b in components(al,gap) if (b[2]-b[0])*(b[3]-b[1])>500];i=[b for b in bs if b[0]>=box[0] and b[1]>=box[1] and b[2]<=box[2] and b[3]<=box[3]]
    bs=[b for b in bs if b not in i]+[(min(b[0] for b in i),min(b[1] for b in i),max(b[2] for b in i),max(b[3] for b in i))];bs=reading_order(bs);print(k,len(bs),len(names));rgb=defringe(despill(a),m,8)
    return {n:(rgb[y0:y1,x0:x1],al[y0:y1,x0:x1]) for n,(x0,y0,x1,y1) in zip(names,bs)}
T=cut('sTrees','cedarO cedarY pineW ginkgo mapleW mapleG cherry kaki bamboo stake camel stump'.split())
P=cut('sPlants','azalea hydra nandina pampas weed fern cosmos hosta dry moss boulder slab cobble split sunk lava lava2 sandst pile scatter'.split())
F=cut('sFacil','booth hut dome bridge bench table para paraF basin sieve buckets rack bfence wfence sign barrow'.split())
O=cut('sPeople','mom boy me you grandpa baby dad rain kids lady staff teen'.split())
V=cutm('sRiver','r1 r2 r3 r4 r5 r6 nbould ngrass npampas nhydra nbench nbuck lR lY lB l3 twig nfern'.split(),7,(612,680,730,770))
T2=cut('sTrees2','larch larchG cedar2 cedarB pineT pineL mapleO oak birch zelk dog thick'.split(),6)
Q=cutm('sThings2','bk bkR sv spade gravel lpost rope flags boots towel picnic pack steps tap wood birds cat crate stakeF broom'.split(),9,(100,690,280,800))
SRC={**T,**P,**F,**O,**V,**T2,**Q}
for k in 'dry pampas weed npampas ngrass sieve sv nbuck dad nbench rack para grandpa basin'.split():   # 沒去乾淨的洋紅：紅藍都不能比綠高
    r,al=SRC[k];f=r.astype(np.int16);h=np.minimum(f[...,0],f[...,2])-f[...,1]>2;f[...,2]=np.where(h,np.minimum(f[...,2],f[...,1]-6),f[...,2]);f[...,0]=np.where(h,np.minimum(f[...,0],f[...,1]+14),f[...,0]);SRC[k]=(np.clip(f,0,255).astype(np.uint8),al)
for k,lim in (('dry',26),('rope',34),('azalea',60),('weed',60)):
    r,al=SRC[k];f=r.astype(np.int16);f[...,0]=np.minimum(f[...,0],f[...,1]+lim);f[...,2]=np.minimum(f[...,2],np.maximum(f[...,1]-14,10));SRC[k]=(np.clip(f,0,255).astype(np.uint8),al)
def shade(cx,y,w,h,a=.34,u=1.2):
    Wd=Image.new('L',(round(W*u),round(H*u)),0);d=ImageDraw.Draw(Wd);d.ellipse([(cx-w/2)*u,(y-h/2)*u,(cx+w/2)*u,(y+h/2)*u],fill=round(a*255))
    m=Wd.resize((W*A,H*A),0);cv.alpha_composite(Image.merge('RGBA',[Image.new('L',m.size,v) for v in (28,34,40)]+[m]))
def tone(a,t):
    o=a.astype(np.float32);k,c=t;o[...,:3]=o[...,:3]*(1-k)+np.array(c,np.float32)*k;return np.clip(o,0,255).astype(np.uint8)
def put(k,cx,b,w,u=1.2,sh=None,n=40,flip=False,t=None):
    a=fit(SRC[k],w,u,n)
    if t:a=tone(a,t)
    if flip:a=a[:,::-1]
    h=a.shape[0]/u; sw=(sh or .8)*w
    if sh!=0: shade(cx+sw*.12,b-.6,sw,max(2.5,sw*.2))
    paste(a,cx-w/2,b-h,u)
pm=lambda y:(14+(y-80)*.085)/1.6
def P_(k,cx,b,m,**o): put(k,cx,b,m*pm(b),**o)
def man(k,cx,b,hm,**o):   # 人：給身高（公尺）
    r=SRC[k][0].shape;put(k,cx,b,hm*pm(b)*r[1]/r[0],u=1.5,n=28,**o)
import re,base64,io
_js=open(ROOT/'src/assets/59a-拍賣和寶石公園圖.js').read();_js=_js[_js.index('const ART_PARK'):]
_U=eval(re.search(r'_u:(\{.*?\})',_js).group(1))
def art(k): return np.asarray(Image.open(io.BytesIO(base64.b64decode(re.search(r'\b'+k+r":'data:image/png;base64,([^']+)'",_js).group(1)))).convert('RGBA')),_U[k]
def gar(k,cx,b,w,**o):
    a,u=art(k);im=Image.fromarray(a);W2=round(w*2);im=im.resize((W2,round(W2*im.height/im.width)),Image.BOX);a=np.asarray(im).copy();a[...,3]=(a[...,3]>110)*255;paste(a,cx-w/2,b-a.shape[0]/2,2)
if __name__=='__main__':
    scene();exec(open(HERE/'maplist.py').read());cv.convert('RGB').save(HERE/'map.png')
