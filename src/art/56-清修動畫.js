/* ================= 標本工坊：清修、清洗時的小動作 =================
   畫在標本格上，取代原本轉圈的陰影。只看進度算畫面，不存任何東西，也不影響結果和時間。
   清修化石：探針一塊一塊把圍岩敲鬆，岩塊掉下去；最後用軟毛刷掃掉粉塵。清洗礦物：刷子帶著水把泥刷開。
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
// 工具：尖端在左下角，柄往右上。沒有手
const prepTools={};
function prepTool(k){
  if(prepTools[k])return prepTools[k];
  const c=cvs(30,30),x=c.getContext('2d'),sq=(i,w,col)=>{x.fillStyle=col;x.fillRect(1+i,29-i-w,w,w);},bar=(a,b,w,m,h)=>{for(let i=a;i<b;i++)sq(i,w,m);x.fillStyle=h;for(let i=a;i<b-1;i++)x.fillRect(1+i,29-i-w,1,1);};
  if(k==='pick'){bar(0,8,1,'#C9D1D6','#EEF2F4');bar(8,11,2,'#9AA5AD','#DDE3E6');bar(11,24,3,'#4E6E86','#86A6BC');}
  else{const s=k==='soft';bar(0,7,5,s?'#D9BE8C':'#E8EDF0',s?'#F0DDB2':'#FFFFFF');bar(7,9,4,'#9AA5AD','#DDE3E6');bar(9,23,3,s?'#8A4A2E':'#3E7CA8',s?'#B87048':'#7FB2D4');}
  return prepTools[k]=pplLine(c,99);
}
function prepDraw(cv,it,e,D){
  const d=SPEC[it.id],wet=d.proc==='clean',N=cv.width,x=cv.getContext('2d'),M=prepMap(N,(it.q||1)+it.id.length*7),im=x.createImageData(N,N),p=im.data;
  const tex=cv.__t||(cv.__t=genTex(wet?'mud':d.mp||'mud',wet?'#8A6A48':d.bg).map(hx)),dust=hx(wet?'#A08660':mix(d.bg,'#E8E0D0',.45));
  const s=D*PREP_A/PREP_CELL,cur=Math.min(PREP_CELL,Math.floor(e/s)),u=cur<PREP_CELL?e/s-cur:0,REL=.8,ez=t=>t*t*(3-2*t);
  const put=(i,c,a,sh)=>{i*=4;p[i]=c[0]*sh;p[i+1]=c[1]*sh;p[i+2]=c[2]*sh;p[i+3]=a;};
  // 最後掃乾淨：分三排，左右來回
  const f=clamp((e/D-PREP_A)/(PREP_B-PREP_A),0,1)*3,row=Math.min(2,Math.floor(f)),fx=row%2?1-(f-row):f-row,rh=N/3;
  const swept=(X,Y)=>{if(f<=0)return false;if(f>=3)return true;const R=Math.floor(Y/rh);return R<row||R===row&&(row%2?X>=fx*N:X<=fx*N);};
  const wetK=wet?clamp((u-.22)/.62,0,1):0,has=(X,Y)=>{if(X<0||Y<0||X>=N||Y>=N)return false;const i=Y*N+X,c=M.cell[i];if(c<cur)return false;if(c>cur||cur>=PREP_CELL)return cur<PREP_CELL;return wet?M.far[i]>wetK:u<REL;};
  const crack=!wet&&cur<PREP_CELL?clamp((u-.3)/.45,0,1):0;
  for(let Y=0;Y<N;Y++)for(let X=0;X<N;X++){const i=Y*N+X;
    if(has(X,Y)){const t=tex[(Y>>1)%16*16+(X>>1)%16],up=has(X,Y-1)||!Y,dn=has(X,Y+1)||Y===N-1;const B=wet?1:.84;let sh=!up?1.3*B:!dn?.55:B;
      if(crack&&M.cell[i]===cur&&M.far[i]<1){const q=M.pt[cur],dx=X-q[0],dy=Y-q[1],r=Math.max(Math.abs(dx),Math.abs(dy));   // 裂紋從尖端往三個方向長出去
        if(r<=crack*N*.17&&(dx===Math.round(dy*.35+(Y>>2)%2)&&dy<=0||dy===Math.round(dx*.4)+(X>>2)%2&&dx>=0||dy===-Math.round(dx*.8)+(X>>1)%2&&dx<0))sh=.38;}
      put(i,t,wet?214:206,sh);
    }else if(has(X,Y-1)||has(X,Y-2)&&!wet)p[i*4+3]=90;                 // 圍岩落在標本上的影子
    else if(!swept(X,Y)&&e<D*PREP_B)put(i,dust,M.n1[(Y>>1)%M.G*M.G+(X>>1)%M.G]>.9?120:58,1);
  }
  // 掉下去的岩塊：整塊往下掉，不減慢
  if(!wet)[cur-1,cur].forEach(c=>{if(c<0||c>=PREP_CELL)return;const a=e-(c+REL)*s;if(a<0||a>.75)return;const dy=Math.round(a*a*N*2.6),q=M.pt[c];
    for(let Y=N-1;Y>=0;Y--)for(let X=0;X<N;X++){if(M.cell[Y*N+X]!==c||M.far[Y*N+X]>.8)continue;const l=X<q[0],X2=X+Math.round((l?-1:1)*a*7),Y2=Y+dy+(l?0:Math.round(a*5));if(X2<0||X2>=N||Y2>=N)continue;const t=tex[(Y>>1)%16*16+(X>>1)%16];put(Y2*N+X2,t,255,M.far[Y*N+X]>.66?.5:.82);}});
  // 泥水往下流
  if(wet&&cur<PREP_CELL&&wetK>0)[-4,1,5].forEach((o,k)=>{const q=M.pt[cur],L=Math.round((wetK*1.3-k*.15)*N*.3);for(let j=0;j<L;j++){const X=q[0]+o,Y=q[1]+4+j;if(X<0||X>=N||Y>=N)continue;put(Y*N+X,j>L-3?[176,208,222]:[134,142,138],j>L-3?235:150,1);}});
  x.putImageData(im,0,0);
  if(RM||e>=D*PREP_B)return;
  // 工具
  let tx,ty,k=wet?'wash':'pick';const P=M.pt,home=[N*.62,N*.3];
  if(cur<PREP_CELL){const a=cur?P[cur-1]:home,b=P[cur],m=ez(clamp(u/.22,0,1)),w=u>.22&&u<REL?(e*(wet?1.1:1.5))%1:.9;
    tx=a[0]+(b[0]-a[0])*m;ty=a[1]+(b[1]-a[1])*m;if(wet){if(u>.22)tx+=Math.round(Math.sin(w*Math.PI*2)*4);}else{const o=u>.22&&u<REL&&w<.45?0:2;tx+=o;ty-=o;}}
  else{k=wet?'wash':'soft';tx=fx*N;ty=(row+.62)*rh+Math.round(Math.sin(e*5));
    x.fillStyle=wet?'#B0D0DE':'rgb('+dust.join()+')';for(let j=0;j<4;j++){const a=(e*1.1+j*.27)%1;x.fillRect(Math.round(tx-3+j*2+(row%2?-1:1)*a*3),Math.round(ty+2+a*8),1,1);}}
  x.drawImage(prepTool(k),Math.round(tx)-1,Math.round(ty)-28);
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
