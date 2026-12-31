/* ================= 寶石公園 =================
   畫面 200×150 格，圖是 Gemini 畫的（assets/59a 的 ART_PARK）。開始前看到整個園區，開始後從上面往下看河床：
   砂和水每一格用高低圖 h 算（邏輯在 60），上下的石頭岸蓋在上面。砂越深越暗，坑的邊緣有受光面和背光面。 */
E.pkCv.width=PKW*AR3;E.pkCv.height=PKH*AR3;arCtx(E.pkCv,AR3);
const pkRGB=h=>[1,3,5].map(k=>parseInt(h.slice(k,k+2),16)),PK_LO=pkRGB('#74583A'),PK_HI=pkRGB('#F0DCB0'),PK_WA=pkRGB('#5DB4CE');
const pkPut=(x,k,cx,b)=>gaStand('park',x,k,cx,b);
let pkSh=null;
function pkShow(){
  if(pkSh)return pkSh;const c=cvs(PKW*AR3,PKH*AR3),x=arCtx(c,AR3),I=GART.park.im;x.drawImage(I.park,0,0);
  const sh=(cx,b,w)=>{x.fillStyle='rgba(40,30,16,.3)';x.fillRect(cx-w/2,b-2,w,3);x.fillRect(cx-w/2+2,b-3,w-4,5);};
  sh(35,99,50);pkPut(x,'mine',35,100);sh(163,99,56);pkPut(x,'stall',163,100);
  // 攤子：檯面上三支水晶，牌子上一把鑰匙，換什麼一看就懂
  [151,163,175].forEach(X=>pkPut(x,'sqz',X,82));gaPut('park',x,'skey',163-arW(I.skey)/2,90-arH(I.skey)/2);
  const man=(im,cx,b)=>{const w=arW(im),h=arH(im);x.drawImage(im,cx-w/2,b-h);};
  const wet=(cx,b)=>{x.fillStyle='rgba(60,130,150,.5)';x.fillRect(cx-7,b-2,14,2);x.fillStyle='rgba(236,250,252,.85)';x.fillRect(cx-9,b-1,5,1);x.fillRect(cx+4,b-1,5,1);x.fillRect(cx-5,b,10,1);};
  man(pplMake(null,'girl22').fr[0][0],62,121);wet(62,121);pkPut(x,'bucket',76,121);man(pplMake(null,'hoodie').back,134,124);wet(134,124);
  man(pplMakeMe().back,100,133);wet(100,133);pkPut(x,'bucket',116,134);
  return pkSh=c;
}
const pkSpark=(x,X,Y,f,k='#FFFFFF')=>{const s=f>.12&&f<.28?3:1;x.fillStyle=k;x.fillRect(X-s,Y,s*2+1,1);x.fillRect(X,Y-s,1,s*2+1);};
function pkDraw(){
  const x=E.pkCv.getContext('2d'),P=PK,h=P.h,t=P.clk,I=GART.park.im;
  if(P.ph==='show'){x.drawImage(pkShow(),0,0,PKW,PKH);const f=(t*.5)%1;if(f<.4)pkSpark(x,151+12*(Math.floor(t*.5)%3),74,f);[[88,122],[124,118],[64,131],[150,119]].forEach(([a,b],k)=>{const f=(t*.4+k*.27)%1;if(f<.4)pkSpark(x,a,b,f*.3);});return;}
  if(!P.img){P.sand=cvs(PKW,PKH);P.img=P.sand.getContext('2d').createImageData(PKW,PKH);}const D=P.img.data;
  for(let y=PK_TOP;y<PK_BOT;y++)for(let X=0;X<PKW;X++){const i=y*PKW+X,j=i*4,v=h[i]/18,s=X&&y>PK_TOP?(h[i-1]+h[i-PKW]-2*h[i]):0,sh=Math.max(-46,Math.min(40,-s*13))+P.tx[i];
    const w=Math.sin(X*.13+t*1.1+Math.sin(y*.21+t*.7)*1.8)+Math.sin(y*.33-t*.9+Math.sin(X*.09)*2),ca=w>1.66?.32:w>1.48?.12:0,m=.08+.3*(1-v);
    for(let k=0;k<3;k++){let c=PK_LO[k]+(PK_HI[k]-PK_LO[k])*v+sh;c+=(PK_WA[k]-c)*m;D[j+k]=c+(255-c)*ca;}D[j+3]=255;}
  P.it.forEach(q=>{if(q.got)return;for(let b=0;b<q.h;b++)for(let a=0;a<q.w;a++){const e=(b*q.w+a)*4;if(!q.d[e+3])continue;const i=(q.y+b)*PKW+q.x+a;if(h[i]<q.l){const j=i*4;for(let k=0;k<3;k++)D[j+k]=q.d[e+k]*.94+PK_WA[k]*.06;}}});
  P.sand.getContext('2d').putImageData(P.img,0,0);x.drawImage(P.sand,0,0,PKW,PKH);x.drawImage(I.bank,0,0,PKW,PKH);
  if(P.gl&&!P.gl.q.got){const q=P.gl.q;pkSpark(x,q.x+(q.w>>1),q.y+(q.h>>1),P.gl.t>.12&&P.gl.t<.38?.2:0,q.key?'#FFD75A':'#FFFFFF');}
  const bx=184,by=147;x.fillStyle='rgba(30,26,20,.35)';x.fillRect(bx-7,by-2,14,3);pkPut(x,P.sum||P.key?'full':'bucket',bx,by);
  P.fly.forEach(f=>{const q=f.q,k=f.t,X=q.x+(bx-q.w/2-q.x)*k,Y=q.y+(by-14-q.h-q.y)*k-Math.sin(k*Math.PI)*16;x.drawImage(q.im,Math.round(X),Math.round(Y),q.w,q.h);});
  if(P.ph==='dig'&&P.dn&&P.pt)pkPut(x,'shovel',P.pt[0],P.pt[1]+3);
  if(P.ph==='done'){const CX=100,CY=75;x.fillStyle='rgba(20,30,36,.66)';x.fillRect(0,0,PKW,PKH);
    if(P.got){const n=I.qz;gaPut('park',x,'qz',CX-arW(n)/2,CY-arH(n)/2);for(let k=0;k<5;k++){const f=(t*.6+k*.21)%1;if(f<.4)pkSpark(x,CX+[-20,18,-8,12,2][k],CY+[-14,-4,16,20,-34][k],f);}}
    else{const L=P.cnt.map((n,k)=>[k,n]).filter(q=>q[1]),W=L.length*24;L.forEach(([k,n],i)=>{const X=CX-W/2+i*24+12;for(let j=0;j<Math.min(n,8);j++){const g=pkGem(k,1);x.drawImage(g,Math.round(X-g.width/2)+(j%2?1:-1),CY+14-j*7,g.width,g.height);}});}}
}
{
  const pos=e=>{const r=E.pkCv.getBoundingClientRect(),b=E.pkCv.clientLeft;return[(e.clientX-r.left-b)/(r.width-b*2)*PKW,(e.clientY-r.top-b)/(r.height-b*2)*PKH];};
  E.pkCv.addEventListener('pointerdown',e=>{if(!PK||PK.ph!=='dig'||dayOpen||S.pausedAt)return;e.preventDefault();try{E.pkCv.setPointerCapture(e.pointerId);}catch(_){}PK.dn=true;PK.pt=pos(e);sfx.take();});
  E.pkCv.addEventListener('pointermove',e=>{if(PK&&PK.ph==='dig'&&PK.dn&&!dayOpen&&!S.pausedAt)pkStroke(...pos(e));});
  ['pointerup','pointercancel'].forEach(k=>E.pkCv.addEventListener(k,()=>{if(PK){PK.dn=false;PK.pt=null;}}));
  E.pkActs.addEventListener('click',e=>{if(e.target.closest('[data-pkgo]'))pkGo();});
  E.travelBody.addEventListener('click',e=>{const b=e.target.closest('[data-pk]');if(b&&!b.disabled)pkOpen();});
}
