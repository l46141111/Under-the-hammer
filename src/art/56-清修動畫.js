/* ================= 標本工坊：清修、清洗時的小動作 =================
   畫在標本格上，取代原本轉圈的陰影。只看進度算畫面，不存任何東西，也不影響結果和時間。
   清修化石：探針一塊一塊把圍岩敲鬆，岩塊掉下去；最後用軟毛刷掃掉粉塵。清洗礦物：淋濕、板刷來回刷、泥水往下流、沖乾淨。
   Wei 不要的：手、一束束的光、動作太快。所以只有工具，一塊至少停留半秒以上。 */
const PREP_PX=1.5,PREP_CELL=12,PREP_A=.76,PREP_B=.96;   // 一格 1.5 px（跟標本圖一樣粗）；前 76% 去圍岩，到 96% 掃乾淨
const prepMaps={};
// 把格子分成 12 塊不規則的圍岩；照上到下、左右來回的順序清
function prepMap(N,seed){
  const key=N+'/'+seed;if(prepMaps[key])return prepMaps[key];
  const r=scRng(seed*977+13),pt=[],cell=new Uint8Array(N*N),far=new Float32Array(N*N),n1=[],G=Math.ceil(N/3)+2;
  for(let j=0;j<4;j++)for(let i=0;i<3;i++){const a=j%2?2-i:i;pt.push([N*(.2+a*.3+(r()-.5)*.13),N*(.17+j*.225+(r()-.5)*.1)]);}
  for(let k=0;k<G*G;k++)n1.push(r());
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const w=n1[Math.floor(y/3)*G+Math.floor(x/3)],w2=n1[(Math.floor(y/3)+1)*G+Math.floor(x/3)];let b=1e9,c=0;
    pt.forEach((p,k)=>{const d=Math.hypot(x+(w-.5)*5-p[0],y+(w2-.5)*5-p[1]);if(d<b){b=d;c=k;}});cell[y*N+x]=c;far[y*N+x]=Math.min(1,b/(N*.24)*.75+w*.25);}
  return prepMaps[key]={pt:pt.map(p=>p.map(Math.round)),cell,far,n1,G};
}
// 探針：尖端在左下角，柄往右上。沒有手
const prepTools={};
function prepTool(){
  if(prepTools.pick)return prepTools.pick;
  const c=cvs(30,30),x=c.getContext('2d'),bar=(a,b,w,m,h)=>{for(let i=a;i<b;i++){x.fillStyle=m;x.fillRect(1+i,29-i-w,w,w);}x.fillStyle=h;for(let i=a;i<b-1;i++)x.fillRect(1+i,29-i-w,1,1);};
  bar(0,8,1,'#C9D1D6','#EEF2F4');bar(8,11,2,'#9AA5AD','#DDE3E6');bar(11,24,3,'#4E6E86','#86A6BC');
  return prepTools.pick=pplLine(c,99);
}
// 刷子：wash 洗標本的板刷（刷毛朝下、握柄在右邊），soft 掃粉塵的毛筆刷（握柄朝上）。lean：刷毛往哪邊彎（-1、0、1）
function prepBrush(k,lean){
  const key=k+lean;if(prepTools[key])return prepTools[key];
  const wash=k==='wash',c=cvs(wash?36:19,wash?17:32),x=c.getContext('2d'),R=(col,a,b,w,h)=>{x.fillStyle=col;x.fillRect(a,b,w,h);};
  const hair=(x0,y0,n,L,A)=>{for(let t=0;t<n;t++)for(let v=0;v<L-(t%2);v++){const o=Math.round(lean*(v/L)*2.4);R(t%2?A[1]:A[0],x0+t*2+o,y0+v,1,1);R(t%2?A[2]:A[1],x0+t*2+1+o,y0+v,1,1);}};
  if(wash){
    hair(4,9,8,7,['#FBF7EA','#D8CFB8','#B9AE94']);
    R('#3E7CA8',3,5,18,4);R('#8CC0DF',3,5,18,1);R('#28557A',3,8,18,1);
    for(let i=0;i<13;i++){const y=5-Math.min(3,Math.floor(i/3));R('#3E7CA8',21+i,y,1,3);R('#8CC0DF',21+i,y,1,1);R('#28557A',21+i,y+2,1,1);}
    R('#17324A',31,3,1,1);
  }else{
    hair(4,22,5,8,['#F3DFB0','#CFA968','#B08A4C']);R('#E8CE94',4,21,10,1);
    R('#A9B4BB',5,17,8,4);R('#E6ECEF',6,17,2,4);R('#76828A',5,19,8,1);
    R('#A0522F',7,3,4,14);R('#CF8455',7,3,1,14);R('#74381E',10,3,1,14);R('#A0522F',6,13,6,4);R('#CF8455',6,13,1,4);R('#74381E',11,13,1,4);R('#2A1812',8,5,2,1);
  }
  return prepTools[key]=pplLine(c,99);
}
function prepDraw(cv,it,e,D){
  const d=SPEC[it.id];if(d.proc==='clean'){prepWash(cv,it,e,D);return;}
  const N=cv.width,x=cv.getContext('2d'),M=prepMap(N,(it.q||1)+it.id.length*7),im=x.createImageData(N,N),p=im.data;
  const tex=cv.__t||(cv.__t=genTex(d.mp||'mud',d.bg).map(hx)),dust=hx(mix(d.bg,'#E8E0D0',.45));
  const s=D*PREP_A/PREP_CELL,cur=Math.min(PREP_CELL,Math.floor(e/s)),u=cur<PREP_CELL?e/s-cur:0,REL=.8,ez=t=>t*t*(3-2*t);
  const put=(i,c,a,sh)=>{i*=4;p[i]=c[0]*sh;p[i+1]=c[1]*sh;p[i+2]=c[2]*sh;p[i+3]=a;};
  // 最後掃乾淨：分三排，左右來回
  const f=clamp((e/D-PREP_A)/(PREP_B-PREP_A),0,1)*3,row=Math.min(2,Math.floor(f)),fx=row%2?1-(f-row):f-row,rh=N/3;
  const swept=(X,Y)=>{if(f<=0)return false;if(f>=3)return true;const R=Math.floor(Y/rh);return R<row||R===row&&(row%2?X>=fx*N:X<=fx*N);};
  const has=(X,Y)=>{if(X<0||Y<0||X>=N||Y>=N)return false;const i=Y*N+X,c=M.cell[i];if(c<cur)return false;if(c>cur||cur>=PREP_CELL)return cur<PREP_CELL;return u<REL;};
  const crack=cur<PREP_CELL?clamp((u-.3)/.45,0,1):0;
  for(let Y=0;Y<N;Y++)for(let X=0;X<N;X++){const i=Y*N+X;
    if(has(X,Y)){const t=tex[(Y>>1)%16*16+(X>>1)%16],up=has(X,Y-1)||!Y,dn=has(X,Y+1)||Y===N-1;const B=.84;let sh=!up?1.3*B:!dn?.55:B;
      if(crack&&M.cell[i]===cur&&M.far[i]<1){const q=M.pt[cur],dx=X-q[0],dy=Y-q[1],r=Math.max(Math.abs(dx),Math.abs(dy));   // 裂紋從尖端往三個方向長出去
        if(r<=crack*N*.17&&(dx===Math.round(dy*.35+(Y>>2)%2)&&dy<=0||dy===Math.round(dx*.4)+(X>>2)%2&&dx>=0||dy===-Math.round(dx*.8)+(X>>1)%2&&dx<0))sh=.38;}
      put(i,t,206,sh);
    }else if(has(X,Y-1)||has(X,Y-2))p[i*4+3]=90;                 // 圍岩落在標本上的影子
    else if(!swept(X,Y)&&e<D*PREP_B)put(i,dust,M.n1[(Y>>1)%M.G*M.G+(X>>1)%M.G]>.9?120:58,1);
  }
  // 掉下去的岩塊：整塊往下掉，不減慢
  [cur-1,cur].forEach(c=>{if(c<0||c>=PREP_CELL)return;const a=e-(c+REL)*s;if(a<0||a>.75)return;const dy=Math.round(a*a*N*2.6),q=M.pt[c];
    for(let Y=N-1;Y>=0;Y--)for(let X=0;X<N;X++){if(M.cell[Y*N+X]!==c||M.far[Y*N+X]>.8)continue;const l=X<q[0],X2=X+Math.round((l?-1:1)*a*7),Y2=Y+dy+(l?0:Math.round(a*5));if(X2<0||X2>=N||Y2>=N)continue;const t=tex[(Y>>1)%16*16+(X>>1)%16];put(Y2*N+X2,t,255,M.far[Y*N+X]>.66?.5:.82);}});
  x.putImageData(im,0,0);
  if(RM||e>=D*PREP_B)return;
  // 工具
  if(cur<PREP_CELL){const P=M.pt,a=cur?P[cur-1]:[N*.62,N*.3],b=P[cur],m=ez(clamp(u/.22,0,1)),o=u>.22&&u<REL&&(e*1.5)%1<.45?0:2;
    x.drawImage(prepTool(),Math.round(a[0]+(b[0]-a[0])*m+o)-1,Math.round(a[1]+(b[1]-a[1])*m-o)-28);return;}
  const dir=row%2?-1:1,tx=Math.round(fx*N),ty=Math.round((row+.8)*rh+Math.sin(e*5)*2);   // 軟毛刷：刷毛往後拖，前面揚起一點粉塵
  x.fillStyle='rgb('+dust.join()+')';for(let j=0;j<5;j++){const a=(e*1.1+j*.23)%1;x.fillRect(tx+dir*(5+Math.round(a*6))+(j%2),ty-1-Math.round(Math.sin(a*3)*4)+j%3,1,1);}
  x.drawImage(prepBrush('soft',-dir),tx-9,ty-30);
}
// 清洗礦物：先淋濕，再用板刷一排一排來回刷，刷到的地方泥才掉、混著泥往下流，最後沖乾淨
const WASH=[.13,.82,.95],WASH_Y=[0,.42,.7,1.1],WASH_B=[.4,.68,.95];   // 三排的分界、刷毛停的高度（第一排不能太高，會被右上角的標籤擋住）
function prepWash(cv,it,e,D){
  const N=cv.width,x=cv.getContext('2d'),M=prepMap(N,(it.q||1)+it.id.length*7),im=x.createImageData(N,N),p=im.data,put=(X,Y,c,a)=>{X=Math.round(X);Y=Math.round(Y);if(X<0||Y<0||X>=N||Y>=N)return;const i=(Y*N+X)*4;p[i]=c[0];p[i+1]=c[1];p[i+2]=c[2];p[i+3]=a;};
  const tex=cv.__t||(cv.__t=genTex('mud','#8A6A48').map(hx)),nz=(X,Y)=>M.n1[Math.floor(Y/3)*M.G+Math.floor(X/3)],k=e/D,RW=3;
  const wetY=clamp(k/WASH[0],0,1)*(N+6),f=clamp((k-WASH[0])/(WASH[1]-WASH[0]),0,1)*RW,row=Math.min(RW-1,Math.floor(f)),u=f-row,on=k>=WASH[0]&&k<WASH[1],rin=clamp((k-WASH[1])/(WASH[2]-WASH[1]),0,1)*(N+5);
  // 刷子的位置：慢慢往前，一邊來回刷。每一排換方向
  const at=(r,v)=>{const q=r%2?1-v:v;return N*(.12+q*.76);},sway=Math.sin(e*Math.PI*2*1.1),bx=at(row,u)+sway*5,by=Math.round(WASH_B[row]*N+Math.sin(e*2.3)*1.5),lean=Math.cos(e*Math.PI*2*1.1)>0?-1:1;
  const mud=(X,Y)=>{if(X<0||X>=N||Y<0||Y>=N)return Y>=N;if(k>=WASH[1])return false;const yy=(Y+(nz(X,Y)-.5)*4)/N,R=yy<WASH_Y[1]?0:yy<WASH_Y[2]?1:2;if(!on||R>row)return true;if(R<row)return false;
    const c=at(row,u),h=8+(nz(X,Y)-.5)*7;return row%2?X<c-h:X>c+h;};
  for(let Y=0;Y<N;Y++)for(let X=0;X<N;X++){
    if(mud(X,Y)){const t=tex[(Y>>1)%16*16+(X>>1)%16],w=Y+nz(X,Y)*5<wetY,sh=(w?.74:1)*(!mud(X,Y-1)?1.3:!mud(X,Y+1)?.6:1);
      put(X,Y,w&&nz(X+3,Y)>.93&&X%3===1&&Y%3===0?[188,206,212]:t.map(v=>v*sh),218);}      // 濕了顏色變深，有一點反光
    else if(mud(X,Y-1))put(X,Y,[30,22,16],90);
    else if(Y+nz(X,Y)*4>rin&&k<WASH[2])put(X,Y,[122,100,72],nz(X,Y)>.86?120:64);
  }
  // 帶著泥的水：從刷毛下面流出來，彎彎地往下，前端圓圓一滴
  const RD=D*(WASH[1]-WASH[0])/RW,T0=D*WASH[0];
  for(let r=0;r<RW;r++)for(let j=0;j<4;j++){const t0=T0+(r+(j+.4)/4)*RD,a=e-t0;if(a<0||a>4||k>=WASH[2])continue;
    const X0=at(r,(j+.4)/4)+((j*7)%5-2)*2,Y0=WASH_B[r]*N,hd=Y0+a*N*.3,tl=Math.max(Y0,hd-N*.3),wx=y=>X0+Math.round(Math.sin(y*.33+j*2+r)*1.6);
    for(let y=Math.ceil(tl);y<hd;y++){const q=(y-tl)/(hd-tl);put(wx(y)-1,y,[78,58,38],200);put(wx(y),y,[148,120,86],235);put(wx(y)+1,y,q>.4?[186,196,190]:[164,138,104],235);put(wx(y)+2,y,[78,58,38],200);}
    for(const[dx,dy,c]of[[-1,0,[158,176,176]],[0,0,[176,206,216]],[1,0,[222,238,242]],[2,0,[158,176,176]],[-1,1,[132,140,132]],[0,1,[150,182,192]],[1,1,[190,214,222]],[2,1,[132,140,132]],[0,2,[128,130,118]],[1,2,[128,130,118]],[-2,0,[62,46,32]],[3,0,[62,46,32]],[-2,1,[62,46,32]],[3,1,[62,46,32]],[-1,2,[62,46,32]],[2,2,[62,46,32]],[0,3,[62,46,32]],[1,3,[62,46,32]]])put(wx(hd)+dx,hd+dy,c,245);}
  // 泥水積在下面，沖洗時流掉
  const pool=Math.round(5*(k<WASH[1]?clamp((k-WASH[0])/.4,0,1):1-clamp((k-WASH[1])/(WASH[2]-WASH[1]),0,1)));
  if(pool)for(let X=0;X<N;X++){const top=N-pool+(Math.sin(X*.42+e*2.2)>.35?1:0);for(let y=top;y<N;y++)put(X,y,y===top?(Math.sin(X*.42+e*2.2+1)>-.2?[196,214,218]:[150,150,140]):[126,108,84],235);}
  // 淋水、沖水：一滴一滴落下，碰到標本濺開
  if((k<WASH[0]+.03||k>=WASH[1])&&k<WASH[2])for(let j=0;j<11;j++){const a=(e*.95+j*.377)%1,X=2+((j*17+Math.floor(e*.95+j*.377)*11)%(N-5)),YL=N*(.25+((j*29)%60)/100);
    if(a<.72){const Y=a/.72*YL;for(const[dx,dy,c]of[[0,-1,[214,236,244]],[0,0,[176,214,230]],[1,0,[126,180,206]],[0,1,[150,198,220]],[1,1,[104,160,190]]])put(X+dx,Y+dy,c,250);}
    else{const s=Math.round((a-.72)*14);for(const q of[-1,1]){put(X+q*(1+s),YL-2+Math.abs(s-2),[196,226,238],240);put(X+q*(2+s),YL-1+Math.abs(s-2),[140,190,212],220);}}}
  // 刷毛底下的水泡
  if(on&&!RM)for(let j=0;j<9;j++){const s=Math.floor(e*4+j*.6),X=bx-10+j*2.4+((s*5+j*3)%3),Y=by+((s*3+j*5)%4)-1;put(X,Y,[240,249,252],250);put(X+1,Y,[196,226,238],240);if((s+j)%3===0){put(X,Y+1,[196,226,238],240);put(X+1,Y+1,[150,196,216],240);}}
  x.putImageData(im,0,0);
  if(on&&!RM)x.drawImage(prepBrush('wash',lean),Math.round(bx)-12,by-15);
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
