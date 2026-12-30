/* ================= 標本工坊：清修、清洗時的小動作 =================
   畫在標本格上，取代原本轉圈的陰影。只看進度算畫面，不存任何東西，也不影響結果和時間。
   化石和礦物都一樣：氣動筆一塊一塊把圍岩敲鬆，岩塊掉下去，標本慢慢露出來（Wei 2026/12/30：「清修感覺留氣動筆就好了」，刷子和水都拿掉了）。
   Wei 不要的：手、一束束的光、動作太快。所以只有工具，一塊至少停留半秒以上。 */
const PREP_PX=1.5,PREP_CELL=12,PREP_A=.95;   // 一格 1.5 px（跟標本圖一樣粗）；最後 5% 收筆，看乾淨的標本
const prepMaps={};
// 把格子分成 12 塊不規則的圍岩；照上到下、左右來回的順序清
function prepMap(N,seed){
  const key=N+'/'+seed;if(prepMaps[key])return prepMaps[key];
  const r=scRng(seed*977+13),pt=[],cell=new Uint8Array(N*N),far=new Float32Array(N*N),n1=[],G=Math.ceil(N/3)+2;
  for(let j=0;j<4;j++)for(let i=0;i<3;i++){const a=j%2?2-i:i;pt.push([N*(.2+a*.3+(r()-.5)*.13),N*(.17+j*.225+(r()-.5)*.1)]);}
  for(let k=0;k<G*G;k++)n1.push(r());
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const w=n1[Math.floor(y/3)*G+Math.floor(x/3)],w2=n1[(Math.floor(y/3)+1)*G+Math.floor(x/3)];let b=1e9,c=0;
    pt.forEach((p,k)=>{const d=Math.hypot(x+(w-.5)*5-p[0],y+(w2-.5)*5-p[1]);if(d<b){b=d;c=k;}});cell[y*N+x]=c;far[y*N+x]=Math.min(1,b/(N*.24)*.75+w*.25);}
  return prepMaps[key]={pt:pt.map(p=>p.map(Math.round)),tip:pt.map(p=>[Math.round(p[0]*.85-N*.01),Math.round(p[1]*.93+N*.13)]),cell,far,n1,G};
}
// 氣動筆：左下角是細針頭，中間金屬筆身（握的地方有一圈一圈的止滑紋），尾端的接頭接氣管。沒有手
let prepPenC=null;
const PEN_L=19;   // 針尖到尾端接頭的長度（斜的，格）
function prepPen(){
  if(prepPenC)return prepPenC;
  const c=cvs(28,28),x=c.getContext('2d'),sq=(i,w,m,h,d)=>{const X=1+i,Y=26-i-(w>>1);x.fillStyle=m;x.fillRect(X-(w>>1),Y,w,w);x.fillStyle=h;x.fillRect(X-(w>>1),Y,1,1);if(d&&w>2){x.fillStyle=d;x.fillRect(X-(w>>1)+w-1,Y+w-1,1,1);}};
  for(let i=0;i<5;i++)sq(i,1,'#E8EEF1','#E8EEF1');
  for(let i=5;i<8;i++)sq(i,2,'#9AA5AD','#E6ECEF');
  for(let i=8;i<PEN_L-3;i++)sq(i,4,i<12&&i%2?'#5E6A73':'#B4BFC6',i<12&&i%2?'#8C98A0':'#F2F6F8','#6E7A83');
  for(let i=PEN_L-3;i<PEN_L;i++)sq(i,3,'#C99A3A','#F0CF7A','#8A6420');   // 黃銅接頭
  return prepPenC=pplLine(c,99);
}
// 氣管：從筆尾順著彎出去，垂到右邊畫面外
function prepHose(x,X,Y,N){
  const c=cvs(N,N),g=c.getContext('2d'),x0=X+PEN_L-1,y0=Y-PEN_L+1;if(x0>=N||y0<-12)return;
  const cx=x0+9,cy=y0-9,x1=N+5,y1=y0+Math.max(5,(N-x0)*.45);
  for(let k=0;k<=60;k++){const t=k/60,a=(1-t)*(1-t),b=2*t*(1-t),q=t*t,u=Math.round(a*x0+b*cx+q*x1),v=Math.round(a*y0+b*cy+q*y1);g.fillStyle='#3C4650';g.fillRect(u,v,2,2);}
  for(let k=0;k<=60;k++){const t=k/60,a=(1-t)*(1-t),b=2*t*(1-t),q=t*t;g.fillStyle='#8996A0';g.fillRect(Math.round(a*x0+b*cx+q*x1),Math.round(a*y0+b*cy+q*y1),1,1);}
  x.drawImage(pplLine(c,99),0,0);
}
function prepDraw(cv,it,e,D){
  const d=SPEC[it.id],rock=d.proc==='prep',N=cv.width,x=cv.getContext('2d'),M=prepMap(N,(it.q||1)+it.id.length*7),im=x.createImageData(N,N),p=im.data;
  const tex=cv.__t||(cv.__t=genTex(rock?d.mp||'mud':'mud',rock?d.bg:'#8A6A48').map(hx));   // 礦物外面包的是土和雜質
  const s=D*PREP_A/PREP_CELL,cur=Math.min(PREP_CELL,Math.floor(e/s)),u=cur<PREP_CELL?e/s-cur:0,REL=.8,ez=t=>t*t*(3-2*t);
  const put=(i,c,a,sh)=>{i*=4;p[i]=c[0]*sh;p[i+1]=c[1]*sh;p[i+2]=c[2]*sh;p[i+3]=a;};
  const has=(X,Y)=>{if(X<0||Y<0||X>=N||Y>=N)return false;const i=Y*N+X,c=M.cell[i];if(c<cur)return false;if(c>cur||cur>=PREP_CELL)return cur<PREP_CELL;return u<REL;};
  const crack=cur<PREP_CELL?clamp((u-.3)/.45,0,1):0;
  for(let Y=0;Y<N;Y++)for(let X=0;X<N;X++){const i=Y*N+X;
    if(has(X,Y)){const t=tex[(Y>>1)%16*16+(X>>1)%16],up=has(X,Y-1)||!Y,dn=has(X,Y+1)||Y===N-1;const B=.84;let sh=!up?1.3*B:!dn?.55:B;
      if(crack&&M.cell[i]===cur&&M.far[i]<1){const q=M.tip[cur],dx=X-q[0],dy=Y-q[1],r=Math.max(Math.abs(dx),Math.abs(dy));   // 裂紋從尖端往三個方向長出去
        if(r<=crack*N*.3&&(dx===Math.round(dy*.35+(Y>>2)%2)&&dy<=0||dy===Math.round(dx*.4)+(X>>2)%2&&dx>=0||dy===-Math.round(dx*.8)+(X>>1)%2&&dx<0))sh=.38;}
      put(i,t,206,sh);
    }else if(has(X,Y-1)||has(X,Y-2))p[i*4+3]=90;                 // 圍岩落在標本上的影子
  }
  // 掉下去的岩塊：整塊往下掉，不減慢
  [cur-1,cur].forEach(c=>{if(c<0||c>=PREP_CELL)return;const a=e-(c+REL)*s;if(a<0||a>.75)return;const dy=Math.round(a*a*N*2.6),q=M.pt[c];
    for(let Y=N-1;Y>=0;Y--)for(let X=0;X<N;X++){if(M.cell[Y*N+X]!==c||M.far[Y*N+X]>.8)continue;const l=X<q[0],X2=X+Math.round((l?-1:1)*a*7),Y2=Y+dy+(l?0:Math.round(a*5));if(X2<0||X2>=N||Y2>=N)continue;const t=tex[(Y>>1)%16*16+(X>>1)%16];put(Y2*N+X2,t,255,M.far[Y*N+X]>.66?.5:.82);}});
  x.putImageData(im,0,0);
  if(RM||cur>=PREP_CELL)return;
  // 筆尖（tip）放在每一塊的左下邊，筆身才不會被標籤或格子邊擋住。筆尖一直貼著圍岩，工作時輕輕震動、慢慢沿著裂紋移，旁邊揚起一點石粉
  const P=M.tip,a=cur?P[cur-1]:[N*.62,N*.3],b=P[cur],m=ez(clamp(u/.22,0,1)),on=u>.22&&u<REL,q=on?(u-.22)/(REL-.22):0,buzz=on&&Math.floor(e*9)%2?1:0;
  const tx=Math.round(a[0]+(b[0]-a[0])*m+Math.sin(q*Math.PI*2)*3)+(on?buzz:2),ty=Math.round(a[1]+(b[1]-a[1])*m+Math.sin(q*Math.PI)*2)-(on?buzz:2);
  if(on)for(let j=0;j<5;j++){const t=(e*1.4+j*.2)%1,w=j%2?1:-1;x.fillStyle=j%3?'#E4D8C0':'#B8A98C';x.fillRect(tx+w*Math.round(1+t*(4+j)),ty+Math.round(-3*Math.sin(t*3.1)+t*4),1,1);}
  prepHose(x,tx,ty,N);
  x.drawImage(prepPen(),tx-1,ty-26);
}
const prepOn=it=>it&&it.st==='busy'&&it.job&&SPEC[it.id]&&(SPEC[it.id].proc==='prep'||SPEC[it.id].proc==='clean');
// 掛在 paintBusy 後面：第一次把轉圈的陰影換成畫布，之後由 prepLoop 自己畫
function prepPaint(tile,it){
  if(!prepOn(it))return;let cv=tile.querySelector('.prepcv');
  if(!cv){const pr=tile.querySelector('.prog'),w=tile.clientWidth;if(!pr||!w)return;cv=document.createElement('canvas');cv.className='prepcv';cv.width=cv.height=Math.round(w/PREP_PX);pr.replaceWith(cv);cv.__it=it;prepFrame(cv);}
  if(!RM&&!prepRaf)prepRaf=requestAnimationFrame(prepLoop);else if(RM)prepFrame(cv);
}
let prepRaf=0,prepLast=0;
function prepFrame(cv){const it=cv.__it;if(prepOn(it))prepDraw(cv,it,clamp((it.job.dur-(it.job.until-now()))/1000,0,it.job.dur/1000),it.job.dur/1000);}
function prepLoop(t){
  prepRaf=0;const L=[...document.querySelectorAll('.prepcv')].filter(c=>prepOn(c.__it));if(!L.length||S.view!=='lab')return;
  if(t-prepLast>66&&!dayOpen&&!S.pausedAt){prepLast=t;L.forEach(prepFrame);}
  prepRaf=requestAnimationFrame(prepLoop);
}
