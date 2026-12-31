/* ================= 寶石公園的河床 =================
   168×126，從上面往下看：上下是石頭砌的河岸，中間是淺淺的水和砂。砂越深越暗，坑的邊緣有受光面和背光面。 */
let pkBankC=null;
function pkBank(){
  if(pkBankC)return pkBankC;const c=cvs(PKW,PKH),x=c.getContext('2d'),R=(k,a,b,w,h)=>{x.fillStyle=k;x.fillRect(a,b,w,h);};let s=5;const r=n=>(s=s*16807%2147483647)%n;
  const row=(Y,H,o)=>{R('#3E3A34',0,Y,PKW,H);for(let a=-o;a<PKW;){const w=9+r(8),q=['#8C857A','#9A9184','#7E786F','#A39A8A'][r(4)];R(q,a+1,Y+1,w-2,H-2);R('#C2B9A8',a+2,Y+1,w-4,1);R('#5F5A52',a+2,Y+H-2,w-4,1);for(let k=0;k<3;k++)R('#6F695F',a+2+r(w-4),Y+2+r(Math.max(1,H-4)),2,1);a+=w;}};
  row(0,5,3);row(5,7,8);row(PK_BOT,7,2);row(PK_BOT+7,5,9);return pkBankC=c;
}
const pkRGB=h=>[1,3,5].map(k=>parseInt(h.slice(k,k+2),16)),PK_LO=pkRGB('#7A6340'),PK_HI=pkRGB('#E2CD9C'),PK_WA=pkRGB('#5DB4CE');
function pkDraw(){
  const x=E.pkCv.getContext('2d'),P=PK,h=P.h,t=P.clk;if(!P.img)P.img=x.createImageData(PKW,PKH);const D=P.img.data;
  for(let y=PK_TOP;y<PK_BOT;y++)for(let X=0;X<PKW;X++){const i=y*PKW+X,j=i*4,v=h[i]/18,s=X&&y>PK_TOP?(h[i-1]+h[i-PKW]-2*h[i]):0,sh=Math.max(-46,Math.min(40,-s*13))+P.tx[i];
    const w=Math.sin(X*.13+t*1.1+Math.sin(y*.21+t*.7)*1.8)+Math.sin(y*.33-t*.9+Math.sin(X*.09)*2),ca=w>1.62?.5:w>1.45?.16:0,m=.36+.2*(1-v);
    for(let k=0;k<3;k++){let c=PK_LO[k]+(PK_HI[k]-PK_LO[k])*v+sh;c+=(PK_WA[k]-c)*m;D[j+k]=c+(255-c)*ca;}D[j+3]=255;}
  P.it.forEach(q=>{if(q.got)return;for(let b=0;b<q.h;b++)for(let a=0;a<q.w;a++){const e=(b*q.w+a)*4;if(!q.d[e+3])continue;const i=(q.y+b)*PKW+q.x+a;if(h[i]<q.l){const j=i*4;for(let k=0;k<3;k++)D[j+k]=q.d[e+k]*.92+PK_WA[k]*.08;}}});
  x.putImageData(P.img,0,0);x.drawImage(pkBank(),0,0,PKW,PK_TOP,0,0,PKW,PK_TOP);x.drawImage(pkBank(),0,PK_BOT,PKW,PKH-PK_BOT,0,PK_BOT,PKW,PKH-PK_BOT);
  x.fillStyle='rgba(30,50,60,.28)';x.fillRect(0,PK_TOP,PKW,2);
  if(P.gl&&!P.gl.q.got){const q=P.gl.q,X=q.x+(q.w>>1),Y=q.y+(q.h>>1),s=P.gl.t>.12&&P.gl.t<.38?3:1;x.fillStyle=q.key?'#FFD75A':'#FFFFFF';x.fillRect(X-s,Y,s*2+1,1);x.fillRect(X,Y-s,1,s*2+1);}
  // 水桶在右下角的岸上
  const bx=150,by=106;[['#20262C',-1,0,14,3],['#20262C',0,2,12,15],['#7F8D98',1,2,10,14],['#C3CDD4',2,3,2,12],['#56626C',9,3,2,13],['#AEB9C1',0,1,12,1]].forEach(([k,a,b,w,z])=>{x.fillStyle=k;x.fillRect(bx+a,by+b,w,z);});
  P.fly.forEach(f=>{const q=f.q,k=f.t,X=q.x+(bx+6-q.w/2-q.x)*k,Y=q.y+(by-q.h-q.y)*k-Math.sin(k*Math.PI)*16;x.drawImage(q.im,Math.round(X),Math.round(Y),q.w,q.h);});
  if(P.ph==='dig'&&P.dn&&P.pt){const X=Math.round(P.pt[0]),Y=Math.round(P.pt[1]);[['#3A2314',4,-22,4,14],['#B87845',5,-22,2,14],['#23292F',1,-9,10,12],['#9AA7B0',2,-8,8,9],['#D3DBE0',2,-8,2,8]].forEach(([k,a,b,w,z])=>{x.fillStyle=k;x.fillRect(X+a-5,Y+b,w,z);});}
  if(P.ph==='done'){x.fillStyle='rgba(20,30,36,.6)';x.fillRect(0,0,PKW,PKH);
    if(P.got){const a=specArt(SPEC.qz_jp.g,SPEC.qz_jp.fg,SPEC.qz_jp.hi),n=a.width*2;x.imageSmoothingEnabled=false;x.drawImage(a,84-n/2,63-n/2,n,n);for(let k=0;k<5;k++){const f=(t*.6+k*.21)%1;if(f>.4)continue;const X=84+[-20,18,-8,12,2][k],Y=63+[-14,-4,16,20,-28][k],s=f>.12&&f<.28?3:1;x.fillStyle='#FFFFFF';x.fillRect(X-s,Y,s*2+1,1);x.fillRect(X,Y-s,1,s*2+1);}}
    else{const L=P.cnt.map((n,k)=>[k,n]).filter(q=>q[1]),W=L.length*24;L.forEach(([k,n],i)=>{const X=84-W/2+i*24+12;for(let j=0;j<Math.min(n,8);j++){const g=pkGem(k);x.drawImage(g,Math.round(X-g.width/2)+(j%2?1:-1),82-j*6,g.width,g.height);}});}}
}
{
  const pos=e=>{const r=E.pkCv.getBoundingClientRect(),b=E.pkCv.clientLeft;return[(e.clientX-r.left-b)/(r.width-b*2)*PKW,(e.clientY-r.top-b)/(r.height-b*2)*PKH];};
  E.pkCv.addEventListener('pointerdown',e=>{if(!PK||PK.ph!=='dig'||dayOpen||S.pausedAt)return;e.preventDefault();try{E.pkCv.setPointerCapture(e.pointerId);}catch(_){}PK.dn=true;PK.pt=pos(e);sfx.take();});
  E.pkCv.addEventListener('pointermove',e=>{if(PK&&PK.ph==='dig'&&PK.dn&&!dayOpen&&!S.pausedAt)pkStroke(...pos(e));});
  ['pointerup','pointercancel'].forEach(k=>E.pkCv.addEventListener(k,()=>{if(PK){PK.dn=false;PK.pt=null;}}));
  E.pkActs.addEventListener('click',e=>{if(e.target.closest('[data-pkgo]'))pkGo();});
  E.travelBody.addEventListener('click',e=>{const b=e.target.closest('[data-pk]');if(b&&!b.disabled)pkOpen();});
}
