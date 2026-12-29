"""技師：照丙的身體和臉逐格改（白袍、綠圍裙、眼鏡、髮髻），輸出 art/scenes/people/technician.png。在 repo 根目錄跑。"""
import sys;sys.path.insert(0,'tools/art')
from PIL import Image
import numpy as np
from people import outline
a=np.array(Image.open('art/scenes/people/style-c.png').convert('RGBA'));a[33:36,0]=0

h2=lambda s:tuple(int(s[i:i+2],16) for i in(0,2,4))
H,W=a.shape[:2];T=6;o=np.zeros((H+T,W+4,4),np.uint8);X0=2
def put(x,y,c):o[y+T,x+X0]=(*h2(c),255)
for y in range(H):
    for x in range(W):
        sx=26-x if y>=21 and y<46 and x>14 else x   # 右邊照左邊，拿掉背包
        p=a[y,sx]
        if not p[3]:continue
        r,g,b=map(int,p[:3]);l=r*.3+g*.59+b*.11
        if y<18 and l<115 and not(y in(11,12) and x in(10,17)) and y<14:   # 頭髮
            c='23262F' if l<58 else '343947' if l<88 else '565E70'
        elif 21<=y<46 and r-b>70 and not(y>=36 and l>180 and x in(2,3,4,22,23,24)) and l<175:   # 外套變白袍
            c='F1EDE2' if l>145 else 'CBC5B6' if l>100 else 'A39C8E'
        else:c='%02x%02x%02x'%(r,g,b)
        put(x,y,c)
# 髮髻
for y,(m,n) in zip(range(-4,1),[(12,15),(11,16),(11,16),(11,16),(11,17)]):
    for x in range(m,n+1):put(x,y,'565E70' if y==-3 and x in(12,13) else '23262F' if x>=15 or y==-1 else '343947')
# 領子和襯衫
for y in range(18,25):
    for x in range(8,20):
        if y==18 and x in(12,13,14,15):continue
        if y<21 and x in(8,19) :put(x,y,'CBC5B6');continue
        d=abs(x-13.5)
        put(x,y,'F1EDE2' if d>(y-17)*0+3.4 and y<23 else 'CBC5B6' if 2.6<d<=3.5 and y<23 else '7FA3B5' if (x+y)%5 else '6E92A5')
for y in(20,21,22,23):
    for x in(6,7,20,21):
        if o[y+T,x+X0,3] and y<22 and x in(7,20) :put(x,y,'F1EDE2')
# 圍裙：兩條肩帶、口袋
for y in range(19,25):
    for x in(9,10,17,18):put(x,y,'4F8466' if x in(9,17) else '3C6A50')
for y in range(24,45):
    l,r=(9,18) if y<29 else (8,19) if y<31 else (7,20) if y<43 else (8,19) if y==43 else (9,18)
    for x in range(l,r+1):put(x,y,'6BA383' if x==l or y==24 else '3C6A50' if x>=r or y==44 or (y>41 and x in(12,13)) or (y==30 and x>9) else '4F8466')
for x in range(10,18):put(x,34,'2F5641');put(x,35,'6BA383')
for y in range(35,41):put(10,y,'3C6A50');put(17,y,'3C6A50');
for x in range(10,18):put(x,41,'3C6A50')
for y in range(31,34):put(12,y,'E8D9B0' if y>31 else 'C98A4A')   # 口袋裡的刷子
put(12,30,'E8D9B0');put(15,33,'9FB0B8');put(15,32,'C9D6DB')
# 圓眼鏡
for cx in(10,17):
    for x,y in[(cx-1,10),(cx,10),(cx+1,10),(cx-2,11),(cx-2,12),(cx+2,11),(cx+2,12),(cx-1,13),(cx,13),(cx+1,13)]:put(x,y,'8A5A3A')
    for x in(cx-1,cx+1):
        for y in(11,12):put(x,y,'FFDDBC')
put(13,11,'8A5A3A');put(14,11,'8A5A3A')
# 臉頰、嘴
for x in(8,9,18,19):put(x,14,'F2A98C')
im=outline(o,46+T);im=im.crop(im.getbbox())
im.save('art/scenes/people/technician.png')
