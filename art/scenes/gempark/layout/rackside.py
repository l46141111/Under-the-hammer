"""鏟子架轉成側面：把 Gemini 畫的架子拆回正面（兩根柱子、橫木、三把鏟子），再照沙坑左邊那條斜線投影，正面朝右"""
from mapmock import *
def side(W=18,Hh=22,rise=17,foot=7):
    r,al=SRC['rack'];r=r[:,::-1];al=al[:,::-1];h,w=al.shape;E=np.zeros((h+40,w,4),np.uint8)
    for x in range(w):   # 拉平：原本左低右高
        d=round((w-1-x)*-.19)+36
        y=np.arange(h);E[np.clip(y+d,0,h+39),x]=np.column_stack([r[:,x],al[:,x]*255])
    X=lambda a,b:E[:,w-b:w-a]   # a、b：沒翻面之前的欄
    gap=np.zeros((h+40,4,4),np.uint8);beam=X(128//4+2,128//4+6)
    P=[X(74//4,126//4),beam,X(144//4,216//4),beam,X(326//4,408//4),beam,X(512//4,594//4),beam,X(622//4,676//4)][::-1]
    F=np.concatenate(P,1);ys=np.nonzero(F[...,3].any(1))[0];F=F[ys[0]:];cut=int(np.nonzero(P[0][...,3].any(1))[0][-1])-ys[0]-16;F=F[:cut]
    c,m=shrink(F[...,:3],(F[...,3]>0).astype(np.float32),W,Hh);c=crisp(c,m,.9)
    o=np.zeros((Hh+rise+3,W+foot,4),np.uint8);x0=foot//2
    hi,mid,lo=(184,122,76),(134,80,50),(58,34,26)
    for i,px in ((W-1,W-1),(0,0)):   # 遠的腳先畫；腳橫著放，跟架子垂直
        by=Hh+round(rise*(1-px/(W-1)));o[by-1,max(0,x0+px-foot//2):x0+px+foot//2+1]=(*hi,255);o[by,max(0,x0+px-foot//2):x0+px+foot//2+1]=(*mid,255);o[by+1,max(0,x0+px-foot//2):x0+px+foot//2+1]=(*lo,255)
    for x in range(W):
        d=round(rise*(1-x/(W-1)))
        for y in range(Hh):
            if m[y,x]: o[y+d,x0+x]=(*c[y,x],255)
    return o
