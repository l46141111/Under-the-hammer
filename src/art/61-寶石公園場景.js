/* ================= 寶石公園 =================
   畫面 200×170 格。每一件東西都是分開畫的（Gemini，assets/59a 的 ART_PARK，提示詞在 art/scenes/gempark/prompts.md），在這裡照遠近排起來：後景一格 1 塊、中景 1.2、前景 1.5。
   map 園區；dig 挖掘區（上面是正面看的後景，下面是砂，最前面有石頭和草擋住一點）；done 收進標本盒；gara 抽獎攤位。
   砂每一格用高低圖 h 算（邏輯在 60）。砂越深越暗，坑的邊緣有受光面和背光面。 */
E.pkCv.width=PKW*AR3;E.pkCv.height=PKH*AR3;arCtx(E.pkCv,AR3);
const pkRGB=h=>[1,3,5].map(k=>parseInt(h.slice(k,k+2),16)),PK_WA=pkRGB('#5DB4CE'),PK_MU=pkRGB('#A98E66');
const PK_LOOK={river:['#74583A','#F0DCB0'],desert:['#8E5A24','#EDBB62'],ruin:['#5C422C','#5C422C'],cave:['#20242E','#525866']};
const pkIm=k=>GART.park.im[k];
const pkPut=(x,k,cx,b)=>gaStand('park',x,k,cx,b);
const pkFlip=(x,k,cx,b)=>{const im=pkIm(k),w=arW(im),h=arH(im);x.save();x.translate(hq(cx+w/2),hq(b-h));x.scale(-1,1);x.drawImage(im,0,0,w,h);x.restore();};
const pkSpark=(x,X,Y,f,k='#FFFFFF')=>{const s=f>.12&&f<.28?3:1;x.fillStyle=k;x.fillRect(X-s,Y,s*2+1,1);x.fillRect(X,Y-s,1,s*2+1);};
const pkOrb=(x,X,Y,b,r=3.5)=>{const[a,d]=b;for(let j=-r;j<=r;j+=.5)for(let i=-r;i<=r;i+=.5){const q=i*i+j*j;if(q>r*r)continue;x.fillStyle=q>(r-.7)**2?'#2B1A12':i+j>r*.55?d:a;x.fillRect(X+i,Y+j,.5,.5);}x.fillStyle='#FFFFFF';x.fillRect(X-r*.45,Y-r*.5,r*.35,r*.3);};
const pkSky=(x,h,L)=>L.forEach((c,k)=>{x.fillStyle=c;x.fillRect(0,Math.round(h*k/L.length),PKW,Math.ceil(h/L.length)+1);});
const pkShade=(x,cx,y,w,h=2,a=.28)=>{x.fillStyle=`rgba(24,20,30,${a})`;x.fillRect(cx-w/2,y-h/2,w,h);x.fillRect(cx-w/2+2,y-h/2-1,w-4,h+2);};
const pkIconAt=(x,id,cx,cy,w)=>{const c=pkIc(id);x.imageSmoothingEnabled=false;x.drawImage(c,cx-w/2,cy-w/2,w,w);};
const pkLay={};const pkLayer=(k,f)=>{if(!pkLay[k]){const c=cvs(PKW*AR3,PKH*AR3);f(arCtx(c,AR3));pkLay[k]=c;}return pkLay[k];};
/* ---------- 園區 ---------- */
const PK_AT={river:[43,144],desert:[157,144],ruin:[43,87],cave:[157,87]};   // 每一區的腳底中間
const pkZoneIm=k=>'z'+k[0].toUpperCase()+k.slice(1);
const pkZoneBox=k=>{const im=pkIm(pkZoneIm(k)),[a,b]=PK_AT[k];return[a-arW(im)/2,b-arH(im),arW(im),arH(im)];};
const pkRimC={};function pkRim(k){   // 選到的那一區描一圈亮邊
  if(pkRimC[k])return pkRimC[k];const im=pkIm(k),W=im.width+4,H=im.height+4,c=cvs(W,H),x=c.getContext('2d'),t=cvs(W,H),g=t.getContext('2d');g.drawImage(im,2,2,im.width,im.height);g.globalCompositeOperation='source-in';g.fillStyle='#FFF3B0';g.fillRect(0,0,W,H);
  for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)if(Math.abs(i)+Math.abs(j)<4)x.drawImage(t,i,j,W,H);return pkRimC[k]=arCv(c,im.__u);
}
const pkMapBack=()=>pkLayer('map',x=>{
  pkSky(x,64,['#A9D3EA','#BBDDEE','#CDE7F1','#DFF0F4']);pkPut(x,'fuji',100,50);pkPut(x,'hills',50,60);pkFlip(x,'hills',152,60);
  x.fillStyle='#6F9A5B';x.fillRect(0,58,PKW,26);x.fillStyle='#5F8C4F';x.fillRect(0,58,PKW,3);
  [['cedar',8,74],['mapleO',76,76],['mapleR',122,76],['pine',190,76]].forEach(([k,a,b])=>pkPut(x,k,a,b));
  x.fillStyle='#4F9143';x.fillRect(0,98,PKW,44);gaPut('park',x,'terr',0,79);
  x.fillStyle='rgba(30,50,30,.3)';x.fillRect(0,98,PKW,3);
  x.fillStyle='#5FA24E';[[8,112,14],[88,106,10],[104,121,12],[70,134,10],[124,108,9],[184,118,12]].forEach(([a,b,w])=>{x.fillRect(a,b,w,1);x.fillRect(a+3,b-1,w-6,1);});
  x.fillStyle='#CDB58A';x.fillRect(0,154,PKW,16);x.fillStyle='#BFA477';[[12,160,16],[60,164,20],[120,161,14],[160,166,22]].forEach(([a,b,w])=>x.fillRect(a,b,w,1));
  gaPut('park',x,'terr',0,137);x.fillStyle='rgba(60,40,20,.28)';x.fillRect(0,157.5,PKW,2);
});
const pkMapFront=()=>pkLayer('mapF',x=>{pkFlip(x,'fence',176,173);pkPut(x,'bush',5,176);pkPut(x,'hedge',182,178);});
function pkFall(x,t){   // 瀑布的水往下流
  const[a,b]=pkZoneBox('river');x.fillStyle='rgba(255,255,255,.7)';for(let k=0;k<6;k++){const f=(t*1.6+k*.17)%1;x.fillRect(a+35+k*2,b+12+f*22,1,3);}for(let k=0;k<3;k++){const f=(t*.5+k*.33)%1;x.fillRect(a+39-f*13,b+38+k*2,f*8,.8);x.fillRect(a+39+f*7,b+39+k*2,f*8,.8);}
}
function pkDrawMap(x){
  const P=PK,t=P.clk,sel=pkZ().k;x.drawImage(pkMapBack(),0,0,PKW,PKH);
  ['ruin','cave','river','desert'].forEach(k=>{const im=pkIm(pkZoneIm(k)),[a,b,w,h]=pkZoneBox(k);pkShade(x,a+w/2,b+h-1,w-8,3,.2);if(k===sel&&t*1.6%1<.78)x.drawImage(pkRim(pkZoneIm(k)),a-2/1.2,b-2/1.2);x.drawImage(im,a,b);});pkFall(x,t);
  for(let k=0;k<5;k++){const f=(t*.07+k*.21)%1;x.fillStyle=k%2?'#D9812C':'#C23B32';x.fillRect(Math.round(66+k*13+Math.sin(t+k*2)*6),Math.round(50+f*44),1.5,1);}
  // 正中間的抽獎攤
  x.fillStyle='#6B4526';x.fillRect(82,122,2.5,37);x.fillRect(115.5,122,2.5,37);x.fillStyle='#8A5E36';x.fillRect(82,122,1,37);x.fillRect(115.5,122,1,37);pkShade(x,100,159,42,3,.3);pkPut(x,'mini',100,159);pkPut(x,'awning',100,127);
  if(pkCoin()){const f=(t*.6)%1;if(f<.4)pkSpark(x,111,131,f,'#FFF3B0');}
  const me=pplMakeMe().fr[0][0],yo=pplBuild('you',0).fr[0][0],b=Math.sin(t*2.2)>.93?1:0;[[me,44,0],[yo,64,b]].forEach(([c,X,d])=>{pkShade(x,X,167,14,2);x.drawImage(c,X-arW(c)/2,168-arH(c)-d);});
  x.drawImage(pkMapFront(),0,0,PKW,PKH);
}
/* ---------- 挖掘區的後景和前景 ---------- */
const PK_SET={
  river:[x=>{pkSky(x,40,['#A9D3EA','#C2E1EF','#DAEEF3']);pkPut(x,'hills',50,34);pkFlip(x,'hills',152,34);x.fillStyle='#5F8C4F';x.fillRect(0,33,PKW,14);
      [['cedar',14,42],['mapleO',42,43],['cedar',66,41],['mapleR',96,43],['pine',126,43],['cedar',150,42],['mapleO',178,43]].forEach(([k,a,b])=>pkPut(x,k,a,b));
      const g=pkIm('terr');x.drawImage(g,0,0,200,9,0,40,200,9);x.fillStyle='#6E5A3C';x.fillRect(0,49,PKW,4);x.fillStyle='#54452F';x.fillRect(0,52,PKW,1);pkPut(x,'flat',30,57);pkPut(x,'boulder',168,58);},
    x=>{pkPut(x,'boulder',14,182);pkPut(x,'reed',44,177);pkFlip(x,'flat',150,177);}],
  desert:[x=>{pkSky(x,44,['#F3C98B','#F7D9A4','#FAE7C2']);gaPut('park',x,'mesa',0,30);x.fillStyle='#C98F3C';x.fillRect(0,52,PKW,1.5);pkPut(x,'cactus',178,57);pkFlip(x,'tuft',22,56);},
    x=>{pkPut(x,'red',12,184);pkPut(x,'tuft',46,177);pkFlip(x,'cactus',146,180);}],
  ruin:[x=>{pkSky(x,20,['#BFD9C0','#CFE3C8']);gaPut('park',x,'bamboo',0,-1);x.fillStyle='#47613A';x.fillRect(0,24,PKW,33);x.fillStyle='#3B5331';x.fillRect(0,24,PKW,2);pkPut(x,'wall',41,55);pkFlip(x,'wall',160,55);pkPut(x,'tlamp',101,54);},
    x=>{pkPut(x,'block',18,177);pkPut(x,'tiles',58,177);pkPut(x,'post',142,180);}],
  cave:[x=>{x.fillStyle='#161B26';x.fillRect(0,0,PKW,56);x.fillStyle='#1D2431';[[8,24,30,28],[60,18,34,36],[128,22,40,32],[176,16,24,38]].forEach(q=>x.fillRect(...q));gaPut('park',x,'ceil',0,-4);pkPut(x,'stal',36,55);pkPut(x,'frame',100,56);pkFlip(x,'stal',166,56);x.fillStyle='#12161F';x.fillRect(0,52,PKW,2);},
    x=>{pkPut(x,'low',16,178);pkPut(x,'crys',52,178);pkFlip(x,'low',148,184);}]};
const pkBackOf=k=>pkLayer(k+'B',PK_SET[k][0]),pkFrontOf=k=>pkLayer(k+'F',PK_SET[k][1]);
let pkDk=null;
function pkDark(x){   // 洞窟：燈照到的地方是一圈一圈的亮度；木架上的油燈照亮後面一小塊
  const[a,b]=PK.lamp;if(!pkDk){pkDk=cvs(PKW,PKH);}const g=pkDk.getContext('2d'),D=PK.dk||(PK.dk=g.createImageData(PKW,PKH)),F=1+Math.sin(PK.clk*7)*.02;
  for(let y=0;y<PKH;y++)for(let X=0;X<PKW;X++){const d=Math.hypot(X-a,y-b)*F,j=(y*PKW+X)*4;let q=d<17?0:d<23?.28:d<29?.55:d<36?.74:.87;if(y<92){const e=Math.hypot(X-100,(y-30)*1.1)*F;q=Math.min(q,e<20?.05:e<32?.25:e<46?.48:y<54?.66:e<60?.74:1);}D.data[j]=8;D.data[j+1]=10;D.data[j+2]=20;D.data[j+3]=q*255;}
  g.putImageData(D,0,0);x.drawImage(pkDk,0,0,PKW,PKH);
  PK.it.forEach(q=>{if(q.got||!q.glow||q.glow<=0)return;const X=q.x+q.w/2,Y=q.y+q.h/2,d=Math.hypot(X-a,Y-b);if(d<22)return;const k=Math.min(1,q.glow/2);[[7,.16],[5,.3],[2.5,.75]].forEach(([r,al])=>{x.fillStyle=`rgba(95,240,208,${al*k})`;for(let j=-Math.floor(r);j<=r;j++){const w=Math.floor(Math.sqrt(r*r-j*j));x.fillRect(Math.round(X)-w,Math.round(Y)+j,w*2+1,1);}});});
}
// 石板底下的數字：1 藍、2 綠、3 紅，跟踩地雷一樣
const PK_NUM={1:['#8FD0FF','..#..,.##..,..#..,..#..,..#..,..#..,.###.'],2:['#9BE58A','.###.,#...#,....#,...#.,..#..,.#...,#####'],3:['#FF9A86','.###.,#...#,....#,..##.,....#,#...#,.###.']};
function pkNum(x,n,X,Y){const[c,g]=PK_NUM[n],L=g.split(','),s=2;['#1E120A',c].forEach((k,q)=>{x.fillStyle=k;L.forEach((r,j)=>[...r].forEach((h,i)=>{if(h==='#')q?x.fillRect(X+(i-2.5)*s,Y+(j-3.5)*s,s,s):x.fillRect(X+(i-2.5)*s-1,Y+(j-3.5)*s-1,s+2,s+2);}));});}
function pkDrawRuin(x){
  const P=PK,I=GART.park.im;x.drawImage(pkBackOf('ruin'),0,0,PKW,PKH);x.fillStyle='#5C422C';x.fillRect(0,PK_SY-1,PKW,PKH);x.fillStyle='#4C3522';for(let k=0;k<30;k++)x.fillRect(k*47%196,PK_SY+4+k*31%108,3,1);x.fillStyle='#3E2A1A';x.fillRect(0,PK_SY-1,PKW,1.5);
  P.sl.forEach(s=>{if(s.hp){const im=I[s.hp===1?'sl3':'sl'+s.im];x.drawImage(im,s.x,s.y);if(s.hp===1){x.fillStyle='#2E3238';[[12,2],[11,5],[13,8],[12,11],[9,13],[6,15],[14,14],[17,17]].forEach(([a,b])=>x.fillRect(s.x+a,s.y+b,1.33,3));}
      if(s.lit>0){const a=Math.min(1,s.lit*2.5);x.fillStyle=`rgba(255,214,90,${.34*a})`;x.fillRect(s.x+1,s.y+1,23,24);x.fillStyle=`rgba(255,240,170,${a})`;[[1,1,23,1.5],[1,23.5,23,1.5],[1,1,1.5,24],[22.5,1,1.5,24]].forEach(([p,q,w,h])=>x.fillRect(s.x+p,s.y+q,w,h));}}});
  P.sl.forEach(s=>{if(s.hp)return;x.fillStyle='rgba(30,18,10,.45)';x.fillRect(s.x,s.y,25,2);x.fillRect(s.x,s.y,2,26);if(s.q&&!s.q.got)x.drawImage(s.q.im,s.q.x,s.q.y,s.q.w,s.q.h);
    else if(s.q&&s.q.coin){x.fillStyle='#3A2616';const X=s.x+12.5,Y=s.y+13;x.fillRect(X-3,Y-7,6,14);x.fillRect(X-4.5,Y-5,9,10);x.fillStyle='#4C3522';x.fillRect(X-2,Y-5,4,10);x.fillRect(X-3,Y-3.5,6,7);}   // 金幣拿走以後只剩一個印子
    else if(s.n)pkNum(x,s.n,s.x+12.5,s.y+13.5);});
  P.pop.forEach(p=>{const k=p.t;[[-1,-1],[1,-1],[-1,1],[1,1],[0,-1.4],[1.3,0]].forEach(([a,b],i)=>{const s=4-k*2.5;x.fillStyle=i%2?'#8F959B':'#5E646B';x.fillRect(p.x+12+a*k*15-s/2,p.y+13+b*k*13+k*k*8-s/2,s,s);});});
  x.drawImage(pkFrontOf('ruin'),0,0,PKW,PKH);
}
function pkDrawBed(x){
  const P=PK,h=P.h,t=P.clk,Z=pkZ().k,L=PK_LOOK[Z],wet=Z==='river',mud=P.mud;
  if(!P.img||P.imgZ!==Z){P.imgZ=Z;P.lo=pkRGB(L[0]);P.hi=pkRGB(L[1]);P.sand=P.sand||cvs(PKW,PKH);P.img=P.sand.getContext('2d').createImageData(PKW,PKH);}const D=P.img.data,LO=P.lo,HI=P.hi;
  for(let y=PK_TOP;y<PKH;y++)for(let X=0;X<PKW;X++){const i=y*PKW+X,j=i*4,v=h[i]/18,s=X&&y>PK_TOP?(h[i-1]+h[i-PKW]-2*h[i]):0,sh=Math.max(-46,Math.min(40,-s*13))+P.tx[i];
    if(wet){const w=Math.sin(X*.13+t*1.1+Math.sin(y*.21+t*.7)*1.8)+Math.sin(y*.33-t*.9+Math.sin(X*.09)*2),ca=w>1.66?.32:w>1.48?.12:0,m=.24+.34*(1-v),q=mud[i]*.9;for(let k=0;k<3;k++){let c=LO[k]+(HI[k]-LO[k])*v+sh;c+=(PK_WA[k]-c)*m;c+=(PK_MU[k]+P.tx[i]-c)*q;D[j+k]=c+(255-c)*ca;}}
    else for(let k=0;k<3;k++)D[j+k]=LO[k]+(HI[k]-LO[k])*v+sh;
    D[j+3]=255;}
  P.it.forEach(q=>{if(q.got)return;const tp=q.tip>0?Math.min(1,q.tip*2.5)*.45*q.h:0;for(let b=0;b<q.h;b++)for(let a=0;a<q.w;a++){const e=(b*q.w+a)*4;if(!q.d[e+3])continue;const i=(q.y+b)*PKW+q.x+a;if(h[i]<q.l||b<tp){const j=i*4,f=wet?mud[i]*.9:0;for(let k=0;k<3;k++)D[j+k]=q.d[e+k]*(1-f)+PK_MU[k]*f;}}});
  P.sand.getContext('2d').putImageData(P.img,0,0);x.drawImage(P.sand,0,0,PKW,PKH);x.drawImage(pkBackOf(Z),0,0,PKW,PKH);x.drawImage(pkFrontOf(Z),0,0,PKW,PKH);
  if(P.gl&&!P.gl.q.got){const q=P.gl.q;pkSpark(x,q.x+(q.w>>1),q.y+(q.h>>1),P.gl.t>.12&&P.gl.t<.38?.2:0);}
  if(P.gust>0){const X=(1-P.gust)*PKW*1.1;for(let k=0;k<26;k++){const y=46+k*4.7,w=16+k*13%22,a=X-10-k*29%46;x.fillStyle=k%3?'rgba(255,236,190,.75)':'rgba(214,160,84,.8)';x.fillRect(Math.round(a-w),Math.round(y+Math.sin(k+t*5)*2),w,1);}}
  if(P.sc){const{x:X,y,t:k}=P.sc,d=k<.45?-14+k/.45*18:4-(k-.45)*26;if(k>=.45)for(let i=0;i<9;i++){const a=-2.8+i*.31,f=(k-.45)/.55;x.fillStyle=i%2?'#EDBB62':'#C98F3C';x.fillRect(Math.round(X+Math.cos(a)*f*20),Math.round(y+Math.sin(a)*f*17+f*f*16),2,2);}pkPut(x,'shovel',X,y+d);}
  if(Z==='cave')pkDark(x);
}
/* ---------- 抽獎攤位 ---------- */
// 轉珠機：鼓和把手先轉好 24 個角度，畫在格子上，像素才不會斜
const pkTurnC={};
function pkTurned(k,n){
  const id=k+n;if(pkTurnC[id])return pkTurnC[id];const im=GART.park.im[k],W=im.width,c=cvs(W,W),g=c.getContext('2d'),s=im.getContext('2d').getImageData(0,0,W,im.height),o=g.createImageData(W,W),A=-n*Math.PI/12,C=Math.cos(A),Q=Math.sin(A),m=(W-1)/2;
  for(let y=0;y<W;y++)for(let X=0;X<W;X++){const u=Math.round((X-m)*C-(y-m)*Q+m),v=Math.round((X-m)*Q+(y-m)*C+(im.height-1)/2);if(u<0||v<0||u>=W||v>=im.height)continue;const p=(v*W+u)*4,q=(y*W+X)*4;for(let e=0;e<4;e++)o.data[q+e]=s.data[p+e];}
  g.putImageData(o,0,0);return pkTurnC[id]=arCv(c,im.__u);
}
// 後面是木板牆，獎品擺在層板上，前面各一顆球；櫃檯鋪紅布
const pkBooth=()=>pkLayer('booth',x=>{
  gaPut('park',x,'booth',0,0);x.fillStyle='rgba(20,10,6,.35)';x.fillRect(0,0,PKW,17);
  const Y=57;x.fillStyle='#7A5030';x.fillRect(0,54,PKW,11);x.fillStyle='#9A6B42';x.fillRect(0,54,PKW,2.5);x.fillStyle='#3A2012';x.fillRect(0,64,PKW,1);pkShade(x,100,Y,34,2,.4);pkPut(x,'cushion',100,Y);
  pkIconAt(x,'rose_qz',15,Y-9,16);pkIconAt(x,'agate',29,Y-10,18);
  [[0,-9,0],[4,-2,0],[1,6,0],[3,-5,-6],[2,3,-6],[0,-1,-11]].forEach(([k,a,b])=>{const im=pkGem(k,1);x.drawImage(im,Math.round(61+a-im.width/2),Y+b-im.height,im.width,im.height);});
  pkIconAt(x,'ruby',141,Y-12,24);pkIconAt(x,'amethyst',178,Y-12,26);
  x.fillStyle='#4A2A18';x.fillRect(0,65,PKW,40);x.fillStyle='#3A2012';for(let k=0;k<8;k++)x.fillRect(12+k*25,65,1,40);x.fillStyle='rgba(16,8,4,.45)';x.fillRect(0,65,PKW,4);
  x.fillStyle='#B8372E';x.fillRect(0,96,PKW,74);x.fillStyle='#CF5143';x.fillRect(0,96,PKW,2);x.fillStyle='#A62F28';[[0,120,46],[150,132,50],[30,150,40]].forEach(([a,b,w])=>x.fillRect(a,b,w,1));
});
const pkLamps=(x,t)=>{[[16,0],[184,1.3]].forEach(([X,o])=>{const s=Math.round(Math.sin(t*1.1+o)*1.4)/2;x.fillStyle='#2B1A12';x.fillRect(X-.5+s/2,0,1,12);pkPut(x,'lantern',X+s,33);});};
const pkAwn=x=>gaPut('park',x,'valance',0,-1);
const PK_AX=[100,103],PK_PZ=[22,61,178,141,100];   // 獎品在層板上的位置，照 PK_BALL 的順序
function pkDrawBooth(x,t){
  x.drawImage(pkBooth(),0,0,PKW,PKH);pkIconAt(x,'diamond',100,36,32);const f=t*.45%1;if(f<.4)pkSpark(x,108,27,f);
  PK_BALL.forEach((b,k)=>pkOrb(x,PK_PZ[k],61,b,4));pkAwn(x);
}
function pkDrawGara(x){
  const P=PK,g=P.g,n=((Math.round(g.a/(Math.PI/12))%24)+24)%24,B=PK_BALL[g.b];pkDrawBooth(x,P.clk);
  pkShade(x,100,163,104,4,.3);pkPut(x,'stand',100,163);
  const put=k=>{const c=pkTurned(k,n);x.drawImage(c,PK_AX[0]-arW(c)/2,PK_AX[1]-arH(c)/2);};put('drum');put('crank');
  pkPut(x,'tray',100,168);pkLamps(x,P.clk);
  if(g.st==='turn'&&!g.auto){const f=P.clk*1.6%1;x.fillStyle='#FFF3C4';for(let k=0;k<7;k++){const a=-2.5+k*.16+f*.9,X=PK_AX[0]+Math.cos(a)*39,Y=PK_AX[1]+Math.sin(a)*39,s=1+k*.35;x.fillRect(X-s/2,Y-s/2,s,s);}}
  if(g.st==='drop'){const k=g.t,y=k<.35?134+(k/.35)**2*26:160-Math.abs(Math.sin((k-.35)*9))*7*Math.max(0,1-(k-.35)*1.8),X=100+(k>.35?Math.min(12,(k-.35)*18):0);pkOrb(x,X,y,B);}
  if(g.st!=='open')return;
  pkOrb(x,112,160,B);const e=Math.min(1,g.t*4);x.fillStyle=`rgba(20,16,24,${.74*e})`;x.fillRect(0,0,PKW,PKH);if(e<1)return;
  if(g.k==='ruby'||g.k==='diamond'){const r=g.k==='diamond'?B[0]:'#E0584C';for(let k=0;k<12;k++){const a=k*Math.PI/6+P.clk*.25,d=52+(k%2)*10;x.fillStyle=r;for(let q=34;q<d;q+=4)x.fillRect(Math.round(100+Math.cos(a)*q),Math.round(90+Math.sin(a)*q),2,2);}}
  const w=g.t>1.3&&g.win.length?g.win[g.win.length-1]:null;
  if(g.hs&&!w)g.hs.forEach((k,i)=>{const im=pkGem(k,1),a=i*Math.PI/3-Math.PI/2,d=Math.min(1,g.t*3)*28;x.drawImage(im,100+Math.cos(a)*d-im.width,90+Math.sin(a)*d-im.height,im.width*2,im.height*2);});
  else pkIconAt(x,w?w.id:g.id,100,90,72);
  pkOrb(x,100,26,B,7);for(let k=0;k<5;k++){const f=(P.clk*.6+k*.21)%1;if(f<.4)pkSpark(x,100+[-36,36,-28,30,0][k],90+[-24,-14,24,28,-44][k],f);}
}
/* ---------- 標本盒 ---------- */
const PK_BX=[100,164],PK_CELL=[[24.5,22],[64,22],[103.5,22],[23,55],[64,55],[105,55]];   // 盒子的腳底中間；六格的正中間（從盒子左上角算）
function pkDrawBox(x){
  const P=PK,t=P.ft,im=pkIm('box'),bx=PK_BX[0]-arW(im)/2,by=PK_BX[1]-arH(im);pkDrawBooth(x,P.clk);pkShade(x,100,PK_BX[1]-1,130,4,.35);x.drawImage(im,bx,by);
  let left=Math.floor(t*12);PK_ST.forEach(([id,need],k)=>{const X=bx+PK_CELL[k][0],Y=by+PK_CELL[k][1],in0=P.cnt[k],add=Math.min(in0,Math.max(0,left));left-=in0;const all=P.g0[k]+add,W=P.win.filter(w=>w.k===k).length,T=t-P.sum/12-.3,done=W&&T>0,n=done?all-W*need:Math.min(all,need);
    const L=[[-9,5],[0,6],[9,5],[-5,-1],[5,-1],[-10,-3],[10,-3],[0,-5],[-7,-8],[7,-8],[1,-11],[-3,3]];
    for(let j=0;j<Math.min(n,12);j++){const o=pkGem(k,j%3===0),d=j===Math.min(all,need)-1&&add&&add<in0?-6:0;x.drawImage(o,Math.round(X+L[j][0]*.85-o.width/2),Math.round(Y+L[j][1]-o.height/2+d),o.width,o.height);}
    if(done){const s=Math.min(1,T*4),z=30*s;pkIconAt(x,id,X,Y-4-Math.sin(Math.min(1,T*2)*Math.PI)*8,z);for(let q=0;q<3;q++){const f=(P.clk*.7+q*.33+k*.1)%1;if(f<.4)pkSpark(x,Math.round(X+[-14,13,2][q]),Math.round(Y+[-12,-4,-20][q]),f);}}});
  pkLamps(x,P.clk);
}
function pkDraw(){
  const x=E.pkCv.getContext('2d'),P=PK,t=P.clk;x.imageSmoothingEnabled=false;
  if(P.ph==='map'){pkDrawMap(x);return;}if(P.ph==='gara'){pkDrawGara(x);return;}
  if(P.ph==='done'){pkDrawBox(x);if(P.got&&P.ft>P.sum/12+(P.win.length?1.6:.4)){const im=pkIm('qz');x.fillStyle='rgba(20,16,24,.74)';x.fillRect(0,0,PKW,PKH);x.drawImage(im,100-arW(im)/2,88-arH(im)/2);pkPut(x,'key',100,158);for(let k=0;k<5;k++){const f=(t*.6+k*.21)%1;if(f<.4)pkSpark(x,100+[-20,18,-8,12,2][k],88+[-14,-4,16,20,-34][k],f);}}return;}
  if(pkRuin())pkDrawRuin(x);else pkDrawBed(x);
  const bx=185,by=167;pkShade(x,bx,by-1,16,3,.35);pkPut(x,P.sum||P.key||P.coin?'full':'bucket',bx,by);
  P.fly.forEach(f=>{const q=f.q,k=f.t,X=q.x+(bx-q.w/2-q.x)*k,Y=q.y+(by-14-q.h-q.y)*k-Math.sin(k*Math.PI)*16;x.drawImage(q.im,Math.round(X),Math.round(Y),q.w,q.h);});
  if(!pkRuin()){if(pkZ().k==='cave')pkPut(x,'lamp',P.lamp[0]-13,P.lamp[1]+8);if(P.dn&&P.pt&&!pkZ().shov)pkPut(x,'shovel',P.pt[0],P.pt[1]+3);}
}
{
  const pos=e=>{const r=E.pkCv.getBoundingClientRect(),b=E.pkCv.clientLeft;return[(e.clientX-r.left-b)/(r.width-b*2)*PKW,(e.clientY-r.top-b)/(r.height-b*2)*PKH];},ok=()=>PK&&!dayOpen&&!S.pausedAt,ang=p=>Math.atan2(p[1]-PK_AX[1],p[0]-PK_AX[0]);
  E.pkCv.addEventListener('pointerdown',e=>{if(!ok())return;const p=pos(e);
    if(PK.ph==='map'){if(p[0]>80&&p[0]<120&&p[1]>110&&p[1]<162&&pkCoin()){pkSpin();return;}const z=PK_Z.findIndex(z=>{const[a,b,w,h]=pkZoneBox(z.k);return p[0]>=a&&p[0]<a+w&&p[1]>=b&&p[1]<b+h;});if(z>=0&&z!==PK.z){PK.z=z;sfx.take();pkUI();}return;}
    if(PK.ph!=='dig'&&PK.ph!=='gara')return;e.preventDefault();try{E.pkCv.setPointerCapture(e.pointerId);}catch(_){}
    if(PK.ph==='dig'&&pkRuin()){pkSlab(...p);return;}if(PK.ph==='dig'&&pkZ().shov){pkScoop(...p);return;}PK.dn=true;PK.pt=p;if(PK.ph==='dig'){PK.lamp=p;pkGrab(...p);}sfx.take();});
  E.pkCv.addEventListener('pointermove',e=>{if(!ok()||!PK.dn)return;const p=pos(e);if(PK.ph==='dig')pkStroke(...p);else if(PK.ph==='gara'&&PK.pt){let d=ang(p)-ang(PK.pt);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;PK.pt=p;pkCrank(Math.min(.6,d));}});
  ['pointerup','pointercancel'].forEach(k=>E.pkCv.addEventListener(k,()=>{if(PK){PK.dn=false;PK.pt=null;}}));
  E.pkActs.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled||!PK)return;if('pkgo' in b.dataset)pkGo();else if('pkspin' in b.dataset)pkSpin();else if('pkmap' in b.dataset)pkMap();else if('pkturn' in b.dataset&&PK.g){PK.g.auto=1;pkUI();}});
  E.travelBody.addEventListener('click',e=>{const b=e.target.closest('[data-pk]');if(b&&!b.disabled)pkOpen();});
}
