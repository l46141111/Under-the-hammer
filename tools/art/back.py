"""玩家和技師的背面：輪廓照正面，臉換成後腦的頭髮，外套換成背後的樣子。在 repo 根目錄跑。"""
import sys;sys.path.insert(0,'tools/art')
from PIL import Image
import numpy as np
from people import outline
P='art/scenes/people/';h2=lambda s:tuple(int(s[i:i+2],16) for i in(0,2,4))
def back(tech):
    a=np.array(Image.open(P+'style-c.png').convert('RGBA'));a[33:36,0]=0;H,W=a.shape[:2];T=6;o=np.zeros((H+T,W+4,4),np.uint8)
    def put(x,y,c):o[y+T,x+2]=(*h2(c),255)
    hd,hm,hl=('23262F','343947','565E70') if tech else ('4A2F26','64432F','875640')
    cl,cm,cd=('F1EDE2','CBC5B6','A39C8E') if tech else ('CD9A46','A87434','8A5A2A')
    for y in range(H):
        for x in range(W):
            sx=26-x if 21<=y<46 and x>14 else x;p=a[y,sx]
            if not p[3]:continue
            r,g,b=map(int,p[:3]);l=r*.3+g*.59+b*.11
            if y<18:   # 頭：整片頭髮，兩邊露一點耳朵
                if y in(11,12,13) and x in(6,20):put(x,y,'D99A7C');continue
                put(x,y,hd if x<6 or x>19 or y>14 or (x in(9,14,18) and 9<y<15) else hl if y==5 and x in(8,9,12,13,14,17) or y==4 and x in(7,19) else hm)
            elif y>=46:put(x,y,'%02x%02x%02x'%(r,g,b))
            elif y>=36 and l>175 and x in(2,3,4,22,23,24):put(x,y,'%02x%02x%02x'%(r,g,b))
            else:put(x,y,cl if x in(1,2,3,4,5) and l>140 or x in(21,22,23,24,25) and l>140 or 8<=x<=18 else cm if l>95 else cd)
    for x in range(10,17):
        if o[16+T,x+2,3]:put(x,16,hd);put(x,17,'D99A7C' if 11<=x<=15 else hd)
    for y in range(26,46):put(13,y,cm if y<36 else cd)      # 背後中線，下襬開衩
    for y in range(24,40):
        for x in(7,19):put(x,y,cm)
    for y in(45,):
        for x in(12,14):put(x,y,cl)
    if tech:
        for y,(m,n) in zip(range(-4,1),[(12,15),(11,16),(11,16),(11,16),(11,17)]):
            for x in range(m,n+1):put(x,y,hl if y==-3 and x in(12,13) else hd if x>=15 or y==-1 else hm)
        for y in range(18,21):
            for x in range(9,19):put(x,y,cl if y>18 else cm)
        for k in range(12):   # 圍裙的帶子在背後交叉，腰上打結
            for q in(0,1):put(9+k*8//11+q,20+k,'4F8466' if q==0 else '3C6A50');put(17-k*8//11-q+1,20+k,'4F8466' if q==0 else '3C6A50')
        for x in range(8,20):put(x,32,'4F8466');put(x,33,'3C6A50')
        for x,y in[(11,31),(12,30),(11,30),(15,31),(15,30),(16,30),(12,34),(12,35),(11,36),(15,34),(15,35),(16,36)]:put(x,y,'6BA383')
        for x in(13,14):put(x,32,'6BA383')
    else:
        for y,(m,n) in zip(range(18,23),[(8,19),(7,20),(7,20),(7,20),(8,19)]):
            for x in range(m,n+1):put(x,y,'465A44' if y==22 or (y==20 and x%5) or x in(m,n) else '66805A')
        for k in range(13):   # 背帶：從右肩斜到左邊的背包（跟正面左右相反）
            x=19-k*11//12;put(x,22+k,'85573A');put(x-1,22+k,'633A2A')
        for y in range(33,41):
            for x in range(4,11):
                if (y,x) in((33,4),(33,10),(40,4),(40,10)):continue
                put(x,y,'533022' if y==40 or x==10 or y==37 else '633A2A' if y>37 else '85573A')
        put(7,37,'C9A060');put(7,38,'C9A060')
    im=outline(o,46+T);return im.crop(im.getbbox())
if __name__=='__main__':
    for t,n in((0,'player-back'),(1,'technician-back')):back(t).save(P+n+'.png')
