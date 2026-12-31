/* ================= 寶石公園 =================
   畫面 200×150 格，圖是 Gemini 畫的（assets/59a 的 ART_PARK，提示詞在 art/scenes/gempark/prompts.md）。
   map 園區地圖挑一區；dig 從上面往下看的挖掘區；done 結算；gara 轉珠。
   砂每一格用高低圖 h 算（邏輯在 60），上下的岸蓋在上面。砂越深越暗，坑的邊緣有受光面和背光面。 */
E.pkCv.width=PKW*AR3;E.pkCv.height=PKH*AR3;arCtx(E.pkCv,AR3);
const pkRGB=h=>[1,3,5].map(k=>parseInt(h.slice(k,k+2),16)),PK_WA=pkRGB('#5DB4CE'),PK_MU=pkRGB('#A98E66');
const PK_LOOK={river:['#74583A','#F0DCB0','bank'],desert:['#8E5A24','#EDBB62','rimD'],ruin:['#5C422C','#5C422C','rimR'],cave:['#20242E','#525866','rimC']};
const pkPut=(x,k,cx,b)=>gaStand('park',x,k,cx,b),pkMid=(x,im,cx,cy)=>x.drawImage(im,cx-im.width/2,cy-im.height/2,im.width,im.height);
const pkSpark=(x,X,Y,f,k='#FFFFFF')=>{const s=f>.12&&f<.28?3:1;x.fillStyle=k;x.fillRect(X-s,Y,s*2+1,1);x.fillRect(X,Y-s,1,s*2+1);};
const pkOrb=(x,X,Y,b,r=3.5)=>{const[a,d]=b;for(let j=-r;j<=r;j+=.5)for(let i=-r;i<=r;i+=.5){const q=i*i+j*j;if(q>r*r)continue;x.fillStyle=q>(r-.7)**2?'#2B1A12':i+j>r*.55?d:a;x.fillRect(X+i,Y+j,.5,.5);}x.fillStyle='#FFFFFF';x.fillRect(X-r*.45,Y-r*.5,r*.35,r*.3);};
function pkDrawMap(x){
  const P=PK,t=P.clk,I=GART.park.im;x.drawImage(I.map,0,0);const[a,b,w,h]=pkZ().at,o=Math.floor(t*2.5)%2;
  x.fillStyle='rgba(16,22,30,.42)';PK_Z.forEach((z,k)=>{if(k!==P.z)x.fillRect(...z.at);});
  [['#2B1A12',3,9],['#FFE08A',1,7]].forEach(([k,p,l],q)=>{x.fillStyle=k;const m=o-(q?-1:0);[[a+m,b+m,1,1],[a+w-m,b+m,-1,1],[a+m,b+h-m,1,-1],[a+w-m,b+h-m,-1,-1]].forEach(([X,Y,u,v])=>{const R=(p0,q0,W,H)=>x.fillRect(u>0?X+p0:X-p0-W,v>0?Y+q0:Y-q0-H,W,H);R(0,0,l,p);R(0,0,p,l);});});
  x.fillStyle='rgba(60,40,20,.35)';x.fillRect(87,90,26,3);pkPut(x,'mini',100,92);if(pkCoin()){const f=(t*.6)%1;if(f<.4)pkSpark(x,108,68,f,'#FFF3B0');}
}
let pkDk=null;
function pkDark(x){   // 洞窟：燈照到的地方是一圈一圈的亮度
  const[a,b]=PK.lamp;if(!pkDk){pkDk=cvs(PKW,PKH);}const g=pkDk.getContext('2d'),D=PK.dk||(PK.dk=g.createImageData(PKW,PKH)),F=1+Math.sin(PK.clk*7)*.02;
  for(let y=0;y<PKH;y++)for(let X=0;X<PKW;X++){const d=Math.hypot(X-a,y-b)*F,j=(y*PKW+X)*4,q=d<17?0:d<23?.28:d<29?.55:d<36?.74:.87;D.data[j]=8;D.data[j+1]=10;D.data[j+2]=20;D.data[j+3]=q*255;}
  g.putImageData(D,0,0);x.drawImage(pkDk,0,0,PKW,PKH);
  PK.it.forEach(q=>{if(q.got||!q.glow||q.glow<=0)return;const X=q.x+q.w/2,Y=q.y+q.h/2,d=Math.hypot(X-a,Y-b);if(d<22)return;const k=Math.min(1,q.glow/2);[[7,.16],[5,.3],[2.5,.75]].forEach(([r,al])=>{x.fillStyle=`rgba(95,240,208,${al*k})`;for(let j=-Math.floor(r);j<=r;j++){const w=Math.floor(Math.sqrt(r*r-j*j));x.fillRect(Math.round(X)-w,Math.round(Y)+j,w*2+1,1);}});});
}
function pkDrawRuin(x){
  const P=PK,I=GART.park.im;x.fillStyle='#5C422C';x.fillRect(0,0,PKW,PKH);x.fillStyle='#4C3522';P.sl.forEach((s,k)=>{x.fillRect(s.x+4+k*7%9,s.y+6+k*5%11,3,1);x.fillRect(s.x+13+k*3%7,s.y+15-k*4%9,2,1);});
  P.sl.forEach(s=>{if(s.hp){const im=I[s.hp===1?'sl3':'sl'+s.im];x.drawImage(im,s.x,s.y);if(s.hp===1){x.fillStyle='#2E3238';[[12,2],[11,5],[13,8],[12,11],[9,13],[6,15],[14,14],[17,17]].forEach(([a,b])=>x.fillRect(s.x+a,s.y+b,1.33,3));}}});
  P.sl.forEach(s=>{if(s.hp)return;x.fillStyle='rgba(30,18,10,.45)';x.fillRect(s.x,s.y,25,2);x.fillRect(s.x,s.y,2,26);if(s.q&&!s.q.got)x.drawImage(s.q.im,s.q.x,s.q.y,s.q.w,s.q.h);
    else if(s.n){const w=s.n*6-1;for(let k=0;k<s.n;k++){const X=s.x+12.5-w/2+k*6,Y=s.y+10;x.fillStyle='#2B1A12';x.fillRect(X-.5,Y,6,6);x.fillRect(X,Y-.5,5,7);x.fillStyle='#F2B93B';x.fillRect(X+.5,Y+.5,4,5);x.fillStyle='#FFF0A8';x.fillRect(X+1,Y+1,2,1);}}});
  P.pop.forEach(p=>{const k=p.t;x.fillStyle='#8F959B';[[-1,-1],[1,-1],[-1,1],[1,1],[0,-1.4],[1.3,0]].forEach(([a,b],i)=>{const s=4-k*2.5;x.fillStyle=i%2?'#8F959B':'#5E646B';x.fillRect(p.x+12+a*k*15-s/2,p.y+13+b*k*13+k*k*8-s/2,s,s);});});
  x.drawImage(I.rimR,0,0,PKW,PKH);
}
function pkDrawBed(x){
  const P=PK,h=P.h,t=P.clk,I=GART.park.im,Z=pkZ().k,L=PK_LOOK[Z],LO=P.lo||(P.lo=pkRGB(L[0])),HI=P.hi||(P.hi=pkRGB(L[1])),wet=Z==='river',mud=P.mud;
  if(!P.img||P.imgZ!==Z){P.imgZ=Z;P.lo=pkRGB(L[0]);P.hi=pkRGB(L[1]);P.sand=P.sand||cvs(PKW,PKH);P.img=P.sand.getContext('2d').createImageData(PKW,PKH);return pkDrawBed(x);}const D=P.img.data;
  for(let y=PK_TOP;y<PK_BOT;y++)for(let X=0;X<PKW;X++){const i=y*PKW+X,j=i*4,v=h[i]/18,s=X&&y>PK_TOP?(h[i-1]+h[i-PKW]-2*h[i]):0,sh=Math.max(-46,Math.min(40,-s*13))+P.tx[i];
    if(wet){const w=Math.sin(X*.13+t*1.1+Math.sin(y*.21+t*.7)*1.8)+Math.sin(y*.33-t*.9+Math.sin(X*.09)*2),ca=w>1.66?.32:w>1.48?.12:0,m=.08+.3*(1-v),q=mud[i]*.9;for(let k=0;k<3;k++){let c=LO[k]+(HI[k]-LO[k])*v+sh;c+=(PK_WA[k]-c)*m;c+=(PK_MU[k]+P.tx[i]-c)*q;D[j+k]=c+(255-c)*ca;}}
    else for(let k=0;k<3;k++)D[j+k]=LO[k]+(HI[k]-LO[k])*v+sh;
    D[j+3]=255;}
  P.it.forEach(q=>{if(q.got)return;const tp=q.tip>0?Math.min(1,q.tip*2.5)*.45*q.h:0;for(let b=0;b<q.h;b++)for(let a=0;a<q.w;a++){const e=(b*q.w+a)*4;if(!q.d[e+3])continue;const i=(q.y+b)*PKW+q.x+a;if(h[i]<q.l||b<tp){const j=i*4,f=wet?mud[i]*.9:0;for(let k=0;k<3;k++)D[j+k]=q.d[e+k]*(1-f)+PK_MU[k]*f;}}});
  P.sand.getContext('2d').putImageData(P.img,0,0);x.drawImage(P.sand,0,0,PKW,PKH);x.drawImage(I[L[2]],0,0,PKW,PKH);
  if(P.gl&&!P.gl.q.got){const q=P.gl.q;pkSpark(x,q.x+(q.w>>1),q.y+(q.h>>1),P.gl.t>.12&&P.gl.t<.38?.2:0);}
  if(P.gust>0){const X=(1-P.gust)*PKW*1.1;for(let k=0;k<26;k++){const y=14+k*5,w=16+k*13%22,a=X-10-k*29%46;x.fillStyle=k%3?'rgba(255,236,190,.75)':'rgba(214,160,84,.8)';x.fillRect(Math.round(a-w),y+Math.round(Math.sin(k+t*5)*2),w,1);}}
  if(Z==='cave')pkDark(x);
}
// 轉珠機：鼓和把手先轉好 24 個角度，畫在格子上，像素才不會斜
const pkTurnC={};
function pkTurned(k,n){
  const id=k+n;if(pkTurnC[id])return pkTurnC[id];const im=GART.park.im[k],W=im.width,c=cvs(W,W),g=c.getContext('2d'),s=im.getContext('2d').getImageData(0,0,W,im.height),o=g.createImageData(W,W),A=-n*Math.PI/12,C=Math.cos(A),Q=Math.sin(A),m=(W-1)/2;
  for(let y=0;y<W;y++)for(let X=0;X<W;X++){const u=Math.round((X-m)*C-(y-m)*Q+m),v=Math.round((X-m)*Q+(y-m)*C+(im.height-1)/2);if(u<0||v<0||u>=W||v>=im.height)continue;const p=(v*W+u)*4,q=(y*W+X)*4;for(let e=0;e<4;e++)o.data[q+e]=s.data[p+e];}
  g.putImageData(o,0,0);return pkTurnC[id]=arCv(c,im.__u);
}
let pkGbg=null;
function pkGaraBg(){
  if(pkGbg)return pkGbg;const c=cvs(PKW*AR3,PKH*AR3),x=arCtx(c,AR3),I=GART.park.im;x.drawImage(I.park,0,0);x.fillStyle='rgba(30,38,44,.34)';x.fillRect(0,0,PKW,PKH);
  ['#A8713F','#9A6536','#B07A46'].forEach((k,i)=>{x.fillStyle=k;x.fillRect(0,122+i*10,PKW,10);x.fillStyle='#6E4422';x.fillRect(0,131+i*10,PKW,1);x.fillStyle='#C79058';x.fillRect(0,122+i*10,PKW,1);for(let q=0;q<9;q++){x.fillStyle='rgba(90,54,26,.45)';x.fillRect((q*47+i*31)%PKW,125+i*10+q*3%5,9+q*5%8,1);}[[40,120,170],[70,150],[25,105,185]][i].forEach(X=>{x.fillStyle='#6E4422';x.fillRect(X,122+i*10,1,10);});});
  x.fillStyle='rgba(50,28,12,.35)';x.fillRect(45,141,112,3);pkPut(x,'stand',100,143);return pkGbg=c;
}
const PK_AX=[100,82];
function pkDrawGara(x){
  const P=PK,g=P.g,I=GART.park.im,n=((Math.round(g.a/(Math.PI/12))%24)+24)%24;x.drawImage(pkGaraBg(),0,0,PKW,PKH);
  const put=(k)=>{const c=pkTurned(k,n);x.drawImage(c,PK_AX[0]-arW(c)/2,PK_AX[1]-arH(c)/2);};x.fillStyle='rgba(50,28,12,.3)';x.fillRect(76,121,48,2);put('drum');put('crank');
  pkPut(x,'tray',100,149);
  if(g.st==='turn'&&!g.auto){const f=P.clk*1.6%1;x.fillStyle='#FFF3C4';for(let k=0;k<7;k++){const a=-2.5+k*.16+f*.9,X=PK_AX[0]+Math.cos(a)*39,Y=PK_AX[1]+Math.sin(a)*39,s=1+k*.35;x.fillRect(X-s/2,Y-s/2,s,s);}}
  const B=PK_BALL[g.b];
  if(g.st==='drop'){const k=g.t,y=k<.35?114+(k/.35)**2*27:141-Math.abs(Math.sin((k-.35)*9))*7*Math.max(0,1-(k-.35)*1.8),X=100+(k>.35?Math.min(12,(k-.35)*18):0);pkOrb(x,X,y,B);}
  if(g.st==='open'){pkOrb(x,112,141,B);const e=Math.min(1,g.t*4);x.fillStyle=`rgba(20,30,36,${.66*e})`;x.fillRect(0,0,PKW,PKH);
    let im=null,z=1;if(g.k==='qz')im=I.qz;else if(g.k==='ore')im=I.pouch;else if(g.k==='geode'){im=pkIc('amethyst');z=60/im.width;}else{im=iconCanvas('u_'+g.k,20);z=2.5;}
    const u=im.__u&&z===1,w=u?arW(im):im.width*z,H=u?arH(im):im.height*z;x.imageSmoothingEnabled=false;if(e===1)x.drawImage(im,100-w/2,(g.k==='ore'?56:72)-H/2,w,H);
    if(g.k==='ore'&&e===1){const q=pkIc(g.id);x.drawImage(q,76,80,48,48);}
    pkOrb(x,100,18,B,7);for(let k=0;k<5;k++){const f=(P.clk*.6+k*.21)%1;if(f<.4)pkSpark(x,100+[-30,30,-24,26,0][k],72+[-20,-12,20,24,-38][k],f);}}
}
function pkDraw(){
  const x=E.pkCv.getContext('2d'),P=PK,t=P.clk,I=GART.park.im;
  if(P.ph==='map'){pkDrawMap(x);return;}if(P.ph==='gara'){pkDrawGara(x);return;}
  if(pkRuin())pkDrawRuin(x);else pkDrawBed(x);
  const bx=184,by=147;x.fillStyle='rgba(30,26,20,.35)';x.fillRect(bx-7,by-2,14,3);pkPut(x,P.sum||P.key||P.coin?'full':'bucket',bx,by);
  P.fly.forEach(f=>{const q=f.q,k=f.t,X=q.x+(bx-q.w/2-q.x)*k,Y=q.y+(by-14-q.h-q.y)*k-Math.sin(k*Math.PI)*16;x.drawImage(q.im,Math.round(X),Math.round(Y),q.w,q.h);});
  if(P.ph==='dig'&&!pkRuin()){if(pkZ().k==='cave')pkPut(x,'lamp',P.lamp[0]-13,P.lamp[1]+8);if(P.dn&&P.pt)pkPut(x,'shovel',P.pt[0],P.pt[1]+3);}
  if(P.ph==='done'){const CX=100,CY=75;x.fillStyle='rgba(20,30,36,.66)';x.fillRect(0,0,PKW,PKH);
    if(P.got){const n=I.qz;gaPut('park',x,'qz',CX-arW(n)/2,CY-arH(n)/2);for(let k=0;k<5;k++){const f=(t*.6+k*.21)%1;if(f<.4)pkSpark(x,CX+[-20,18,-8,12,2][k],CY+[-14,-4,16,20,-34][k],f);}}
    else{const L=P.cnt.map((n,k)=>[k,n]).filter(q=>q[1]);if(P.coin)L.push(['c',P.coin]);const W=L.length*22;L.forEach(([k,n],i)=>{const X=CX-W/2+i*22+11,g=k==='c'?pkKoban():pkGem(k,1);for(let j=0;j<Math.min(n,8);j++)x.drawImage(g,Math.round(X-g.width/2)+(j%2?1:-1),CY+14-j*7,g.width,g.height);});}}
}
{
  const pos=e=>{const r=E.pkCv.getBoundingClientRect(),b=E.pkCv.clientLeft;return[(e.clientX-r.left-b)/(r.width-b*2)*PKW,(e.clientY-r.top-b)/(r.height-b*2)*PKH];},ok=()=>PK&&!dayOpen&&!S.pausedAt,ang=p=>Math.atan2(p[1]-PK_AX[1],p[0]-PK_AX[0]);
  E.pkCv.addEventListener('pointerdown',e=>{if(!ok())return;const p=pos(e);
    if(PK.ph==='map'){if(p[0]>84&&p[0]<116&&p[1]>58&&p[1]<94&&pkCoin()){pkSpin();return;}const z=PK_Z.findIndex(z=>p[0]>=z.at[0]&&p[0]<z.at[0]+z.at[2]&&p[1]>=z.at[1]&&p[1]<z.at[1]+z.at[3]);if(z>=0&&z!==PK.z){PK.z=z;sfx.take();pkUI();}return;}
    if(PK.ph!=='dig'&&PK.ph!=='gara')return;e.preventDefault();try{E.pkCv.setPointerCapture(e.pointerId);}catch(_){}
    if(PK.ph==='dig'&&pkRuin()){pkSlab(...p);return;}PK.dn=true;PK.pt=p;if(PK.ph==='dig'){PK.lamp=p;pkGrab(...p);}sfx.take();});
  E.pkCv.addEventListener('pointermove',e=>{if(!ok()||!PK.dn)return;const p=pos(e);if(PK.ph==='dig')pkStroke(...p);else if(PK.ph==='gara'&&PK.pt){let d=ang(p)-ang(PK.pt);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;PK.pt=p;pkCrank(Math.min(.6,d));}});
  ['pointerup','pointercancel'].forEach(k=>E.pkCv.addEventListener(k,()=>{if(PK){PK.dn=false;PK.pt=null;}}));
  E.pkActs.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled||!PK)return;if('pkgo' in b.dataset)pkGo();else if('pkspin' in b.dataset)pkSpin();else if('pkmap' in b.dataset)pkMap();else if('pkturn' in b.dataset&&PK.g){PK.g.auto=1;pkUI();}});
  E.travelBody.addEventListener('click',e=>{const b=e.target.closest('[data-pk]');if(b&&!b.disabled)pkOpen();});
}
