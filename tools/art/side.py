"""玩家側面：六張 Gemini 草稿還原、統一顏色，組成站立一格＋走路八格（每格 46×60），輸出 art/scenes/people/player-side.png。在 repo 根目錄跑。"""
import sys;sys.path.insert(0,'tools/art')
from people import rest
from PIL import Image
import numpy as np
R=[('idle','s1a',140,380),('A','s1a',505,850),('P','s1b',525,750),('B','s2a',540,790),('C','s2b',525,750),('D','s3a',100,430)]
S={}
for n,f,a,b in R:
    im=rest(f'/mnt/project-files/scenes-raw/people/{f}.png',a,b,10.5);A=np.array(im)
    hx=np.where(A[8,:,3])[0][0];o=np.zeros((57,44,4),np.uint8);dx=14-hx;y=56-A.shape[0];o[y:y+A.shape[0],dx:dx+A.shape[1]]=A;S[n]=o
# 共用一組顏色
st=np.concatenate([s for s in S.values()],1);m=st[...,3]>0
px=st[m][:,:3].reshape(1,-1,3);q=np.array(Image.fromarray(px).quantize(40,method=Image.Quantize.MAXCOVERAGE).convert('RGB')).reshape(-1,3);st[m,:3]=q
for k,n in enumerate(S):S[n]=st[:,k*44:(k+1)*44]
# ---- 整理 ----
lum=lambda p:p[...,0]*.3+p[...,1]*.59+p[...,2]*.11
for n in S:
    o=S[n].astype(int)
    for _ in range(2):
        for y in range(56):
            xs=np.where(o[y,:,3])[0]
            if len(xs):
                r,g,b=o[y,xs[0],:3]
                if b>g+5 and r>g+12 and xs[0]<19:o[y,xs[0]]=0
    S[n]=o.astype(np.uint8)
for n in S:
    p=S[n];f=p.astype(int);L=lum(f);coat=(p[...,3]>0)&(f[...,0]-f[...,2]>78)&(f[...,0]>150)&(f[...,0]-f[...,1]<75)&(np.arange(56+1)[:,None]>21)
    p[coat&(L>=134)&(L<175),:3]=(205,154,70);p[coat&(L>=108)&(L<134),:3]=(176,122,56)
    bt=(p[...,3]>0)&(np.arange(57)[:,None]>46)&~((f[...,0]<70)&(f[...,2]>=f[...,0]-2))
    p[bt,:3]=np.clip(L[bt][:,None]/76*np.array([119,70,47]),0,255)
hd=S['C'][:18].copy()
for n in S:S[n][:18]=hd
def isp(p):return (p[...,3]>0)&(p[...,0]<70)&(p[...,2]>=p[...,0].astype(int)-2)&(lum(p)<66)
def split(s):
    leg=np.zeros(s.shape[:2],bool);leg[46:]=s[46:,:,3]>0;leg[35:46]=isp(s[35:46]);l=s.copy();l[~leg]=0;b=s.copy();b[leg]=0;return b,l
LT,DK=(46,49,60),(28,28,41)
def swap(l):
    o=l.copy();P=isp(l)
    for y in range(35,56):
        for x in range(44):
            if not l[y,x,3]:continue
            v=float(lum(l[y,x]))
            if P[y,x]:o[y,x,:3]=DK if v>42 else LT
            elif y<55:
                f=.78 if v>92 or (v>70 and l[y,x,0]>115) else 1.28;o[y,x,:3]=np.clip(l[y,x,:3]*f,0,255)
    return o
def comp(body,legs,dy):
    o=np.zeros((58,44,4),np.uint8)
    def put(s,dy):
        t=np.zeros_like(o);t[1+dy:57+dy if dy<1 else 58]=s[:56 if dy<1 else 56];m=t[...,3]>0;o[m]=t[m]
    if dy>0:
        t=legs.copy();t[46:]=0;put(t,dy)
    put(legs,0);put(body,dy);return o
B={n:split(S[n]) for n in S}
from people import outline
fr=[comp(B['A'][0],B['A'][1],1),comp(B['P'][0],swap(B['B'][1]),1),comp(B['P'][0],B['P'][1],0),comp(B['C'][0],B['C'][1],0),
    comp(B['D'][0],swap(B['D'][1]),1),comp(B['B'][0],B['B'][1],1),comp(B['P'][0],swap(B['P'][1]),0),comp(B['C'][0],swap(B['C'][1]),0)]
idle=comp(*B['idle'],0)
F=[outline(f,99) for f in [idle]+fr]
sh=Image.new('RGBA',(46*9,60));[sh.alpha_composite(f,(46*k,0)) for k,f in enumerate(F)]
sh.save('art/scenes/people/player-side.png')
