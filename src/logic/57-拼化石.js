
/* ================= 拼化石（Wei 2026/12/31） =================
   主線以外的小玩法，不拼也可以按「直接黏」，結果跟以前一樣。
   兩種來源：清修時裂成兩半的；剖開沒東西的岩塊裡，偶爾有一件碎掉的化石（it.pz＝幾片）。
   最大的一片放在沙盤中間不動，其他的拖過來、點一下轉 90 度。對得越準品相越高，最多 +16，不會超過 90（修過的不會是極品）。
   碎片每次打開現算，不存檔。 */
const PZ_P=.07,PZ_UP=16,PZ_CAP=90,PZ_TOL=4;
// 沒東西的岩塊裡有沒有碎化石：只給這一層本來就有的、不稀有的化石。前幾塊不會出現，讓玩家先學會剖開和清修
function pzRoll(rk){
  const s=SITES[rk.src],L=s&&s.rows[rk.row];if(!L||S.stats.splits<8||S.stats.prepped<1||rnd()>=PZ_P)return null;
  const c=L.con.filter(([id])=>dxOn(id)&&!dxWhole(id)&&!SPEC[id].res&&SPEC[id].proc==='prep'&&tierOf(id)<=2);if(!c.length)return null;
  return{t:'spec',id:pick(c)[0],st:'frag',q:rint(40,80),cert:'self',fake:false,comp:false,src:rk.src,pz:rint(4,5)};
}
const pzBase=(a,b)=>clamp(Math.round(b?(a.q+b.q)/2:a.q)-6,5,99);
const pzQ=(base,sc)=>Math.max(base,Math.min(PZ_CAP,base+Math.round(PZ_UP*sc)));
function pzArt(id){const d=SPEC[id],ic=iconOfSpec(d.g,d.fg,d.hi);return ic&&ART_ICON[ic][48]?iconCanvas(ic,48):specArt(d.g,d.fg,d.hi);}
// 把標本圖切成 K 片：斷口不規則，每一片都連在一起
function pzCut(src,K){
  const W=src.width,H=src.height,D=src.getContext('2d').getImageData(0,0,W,H).data,on=i=>D[i*4+3]>40,px=[];for(let i=0;i<W*H;i++)if(on(i))px.push(i);
  let best=null,bs=-1;
  for(let t=0;t<14;t++){
    const sd=[pick(px)],G=Math.ceil(W/3)+1,nz=Array.from({length:G*(Math.ceil(H/3)+1)},()=>Math.random()*5);
    while(sd.length<K){let m=null,md=-1;for(let n=0;n<60;n++){const p=pick(px),d=Math.min(...sd.map(q=>Math.hypot(p%W-q%W,(p/W|0)-(q/W|0))))*(.6+Math.random()*.4);if(d>md){md=d;m=p;}}sd.push(m);}
    const own=new Int8Array(W*H).fill(-1);
    px.forEach(p=>{const x=p%W,y=p/W|0;let b=1e9;sd.forEach((q,k)=>{const d=Math.hypot(x-q%W,y-(q/W|0))+nz[(((y+k*5)/3|0)%Math.ceil(H/3))*G+(x/3|0)];if(d<b){b=d;own[p]=k;}});});
    // 被切散的小塊併到旁邊那一片
    const seen=new Uint8Array(W*H),comp=[];
    px.forEach(p=>{if(seen[p])return;const q=[p],k=own[p];seen[p]=1;for(let n=0;n<q.length;n++){const c=q[n],x=c%W;[x?c-1:-1,x<W-1?c+1:-1,c-W,c+W].forEach(j=>{if(j>=0&&j<W*H&&!seen[j]&&own[j]===k){seen[j]=1;q.push(j);}});}comp.push({k,q});});
    comp.sort((a,b)=>b.q.length-a.q.length);const got={};
    comp.forEach(c=>{if(!got[c.k]){got[c.k]=1;return;}for(const p of c.q){const x=p%W,j=[x?p-1:-1,x<W-1?p+1:-1,p-W,p+W].find(j=>j>=0&&j<W*H&&own[j]>=0&&own[j]!==c.k);if(j!=null){const k=own[j];c.q.forEach(e=>{own[e]=k;});return;}}});
    const n=Array(K).fill(0);px.forEach(p=>n[own[p]]++);const mn=Math.min(...n);if(mn>bs){bs=mn;best={own,n};}if(mn>px.length/K*.45)break;
  }
  const {own,n}=best;
  return n.map((num,k)=>{if(!num)return null;let l=W,t=H,r=0,b=0;px.forEach(p=>{if(own[p]!==k)return;const x=p%W,y=p/W|0;l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);});
    const w=r-l+1,h=b-t+1,c=cvs(w,h),x=c.getContext('2d'),im=x.createImageData(w,h),d=im.data;
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){const p=(j+t)*W+i+l;if(own[p]!==k)continue;const X=i+l,Y=j+t,cut=[[X-1,Y],[X+1,Y],[X,Y-1],[X,Y+1]].some(([a,e])=>a>=0&&e>=0&&a<W&&e<H&&own[e*W+a]>=0&&own[e*W+a]!==k),s=cut?.74:1,o=(j*w+i)*4;d[o]=D[p*4]*s;d[o+1]=D[p*4+1]*s;d[o+2]=D[p*4+2]*s;d[o+3]=255;}
    x.putImageData(im,0,0);return{n:num,c:[c],l,t,r:0,x:0,y:0};}).filter(Boolean).sort((a,b)=>b.n-a.n);
}
const pzImg=p=>{while(p.c.length<=p.r){const s=p.c[p.c.length-1],c=cvs(s.height,s.width),x=c.getContext('2d');x.translate(s.height,0);x.rotate(Math.PI/2);x.drawImage(s,0,0);p.c.push(c);}return p.c[p.r];};
let PZ=null;
const pzOff=p=>p.r?99:Math.max(Math.abs(p.x-PZ.ox-p.l),Math.abs(p.y-PZ.oy-p.t));
const pzPts=d=>d<=1?1:d===2?.6:d===3?.35:d<=PZ_TOL?.15:0;
const pzScore=()=>{const L=PZ.ps.slice(1);return L.reduce((a,p)=>a+pzPts(pzOff(p)),0)/L.length;};
const pzReady=()=>PZ.ps.slice(1).every(p=>pzOff(p)<=PZ_TOL);
// a：工作台上選的那件；b：它的另一半（碎化石沒有）
function openPz(a,b){
  const m=E.pzModal,src=pzArt(a.id),n=src.width,W=Math.round(n*1.75),H=Math.round(n*2.05),cv=E.pzCv;
  const ps=pzCut(src,a.pz||4);if(ps.length<2){pzDone(a,b,0);return;}
  cv.width=W;cv.height=H;PZ={a,b,ps,ox:(W-n)>>1,oy:(H-n)>>1,base:pzBase(a,b),on:null,bg:pzTray(W,H),pop:0};
  const f=ps[0];f.x=PZ.ox+f.l;f.y=PZ.oy+f.t;const put=[f];
  ps.slice(1).forEach(p=>{p.r=rint(1,3);const c=pzImg(p),w=c.width,h=c.height;let bd=1e9,bx=0,by=0;
    for(let k=0;k<160;k++){const x=rint(4,W-w-4),y=rint(4,H-h-4);let o=0;put.forEach(q=>{const e=pzImg(q),X=Math.min(x+w+2,q.x+e.width)-Math.max(x-2,q.x),Y=Math.min(y+h+2,q.y+e.height)-Math.max(y-2,q.y);if(X>0&&Y>0)o+=X*Y;});if(o<bd){bd=o;bx=x;by=y;if(!o)break;}}
    p.x=bx;p.y=by;put.push(p);});
  pzDraw();pzBtns();openModal(m);
}
function pzTray(W,H){   // 修復室用的沙盤：木框、細沙
  const c=cvs(W,H),x=c.getContext('2d'),R=(k,a,b,w,h)=>{x.fillStyle=k;x.fillRect(a,b,w,h);};
  R('#5A3A22',0,0,W,H);R('#8A5C36',1,1,W-2,H-2);R('#A97848',1,1,W-2,1);R('#4A2F1B',3,3,W-6,H-6);R('#D9C59A',4,4,W-8,H-8);R('#C4AE80',4,4,W-8,1);R('#C4AE80',4,4,1,H-8);
  const r=scRng(41);for(let k=0;k<W*H/38;k++)R(r()<.5?'#CDB788':'#E4D3AD',5+Math.floor(r()*(W-11)),6+Math.floor(r()*(H-12)),r()<.4?2:1,1);
  return c;
}
function pzDraw(){
  const x=E.pzCv.getContext('2d');x.drawImage(PZ.bg,0,0);
  PZ.ps.forEach(p=>{const c=pzImg(p),up=p===PZ.on?2:1;if(!p.sh||p.shr!==p.r){p.sh=cvs(c.width,c.height);p.shr=p.r;const s=p.sh.getContext('2d');s.drawImage(c,0,0);s.globalCompositeOperation='source-in';s.fillStyle='rgba(74,48,24,.42)';s.fillRect(0,0,c.width,c.height);}x.drawImage(p.sh,p.x+up,p.y+up);});
  PZ.ps.forEach(p=>x.drawImage(pzImg(p),p.x,p.y));
  if(PZ.on)x.drawImage(pzImg(PZ.on),PZ.on.x,PZ.on.y);
}
function pzBtns(){
  const ok=pzReady();E.pzSkip.innerHTML=`直接黏 <small>品相 ${PZ.base}</small>`;E.pzGlue.innerHTML=`黏起來 <small>品相 ${pzQ(PZ.base,pzScore())}</small>`;E.pzGlue.disabled=!ok;E.pzSkip.disabled=false;
}
function pzCommit(sc){
  if(!PZ||PZ.end)return;const P=PZ,ok=pzDone(P.a,P.b,sc);
  if(!ok||!sc){PZ=null;closeModal(E.pzModal);return;}
  P.end=true;E.pzSkip.disabled=E.pzGlue.disabled=true;
  P.ps.forEach(p=>{p.r=0;p.x=P.ox+p.l;p.y=P.oy+p.t;});pzDraw();   // 黏好：一道光掃過去
  const x=E.pzCv.getContext('2d'),art=pzArt(P.a.id),n=art.width;let f=0;const go=()=>{if(PZ!==P)return;pzDraw();const w=cvs(n,n),z=w.getContext('2d');z.fillStyle='#FFF8DC';for(let j=0;j<n;j++)z.fillRect(Math.round(f*(n*1.6)-j*.5),j,5,1);z.globalCompositeOperation='destination-in';z.drawImage(art,0,0,n,n);x.globalAlpha=.8;x.drawImage(w,P.ox,P.oy);x.globalAlpha=1;f+=1/22;if(f<1&&!RM)setTimeout(go,33);else setTimeout(()=>{if(PZ===P){PZ=null;closeModal(E.pzModal);}},350);};go();
}
// 真的黏起來。中途標本被賣掉、搬走就不做
function pzDone(a,b,sc){
  const i=S.grid.indexOf(a),j=b?S.grid.indexOf(b):-1;if(i<0||a.st!=='frag'||(b&&(j<0||!canMerge(a,b)))){sfx.deny();return false;}
  const q=pzQ(pzBase(a,b),sc);
  if(b){mergeFrag(i,j);S.grid[j].q=q;}
  else{const it=Object.assign({},a,{st:'ok',q});delete it.pz;S.grid[i]=it;sel=i;popSet.add(i);skXP('prep',2);sfx.find();checkDiscover(it);}
  renderGrid();renderInfo();renderComm();save();return true;
}
{ // 拖曳：照手指移動的距離搬，不用剛好按在碎片上；點一下轉 90 度
  const cv=E.pzCv;let g=null;
  const at=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height];};
  cv.addEventListener('pointerdown',e=>{
    if(!PZ||PZ.end||g)return;e.preventDefault();const[x,y]=at(e);let b=null,bd=7;
    PZ.ps.slice(1).forEach(p=>{const c=pzImg(p),D=c.getContext('2d').getImageData(0,0,c.width,c.height).data;for(let j=0;j<c.height;j++)for(let i=0;i<c.width;i++)if(D[(j*c.width+i)*4+3]){const d=Math.hypot(p.x+i+.5-x,p.y+j+.5-y);if(d<=bd){bd=d;b=p;}}});
    if(!b)return;const k=PZ.ps.indexOf(b);PZ.ps.push(PZ.ps.splice(k,1)[0]);PZ.on=b;g={id:e.pointerId,p:b,x,y,px:b.x,py:b.y,t:performance.now(),mv:false};try{cv.setPointerCapture(e.pointerId);}catch(_){}sfx.take();pzDraw();
  });
  cv.addEventListener('pointermove',e=>{
    if(!g||e.pointerId!==g.id||!PZ)return;const[x,y]=at(e);if(!g.mv&&Math.hypot(x-g.x,y-g.y)<1.5)return;g.mv=true;const c=pzImg(g.p);
    g.p.x=clamp(Math.round(g.px+x-g.x),2,cv.width-c.width-2);g.p.y=clamp(Math.round(g.py+y-g.y),2,cv.height-c.height-2);pzDraw();
  });
  const up=e=>{
    if(!g||e.pointerId!==g.id)return;const p=g.p,o=g;g=null;if(!PZ)return;PZ.on=null;
    if(!o.mv&&e.type==='pointerup'){const a=pzImg(p),w=a.width,h=a.height;p.r=(p.r+1)%4;p.x=clamp(p.x+Math.round((w-h)/2),2,cv.width-h-2);p.y=clamp(p.y+Math.round((h-w)/2),2,cv.height-w-2);}
    const d=pzOff(p);if(d<=1){p.x=PZ.ox+p.l;p.y=PZ.oy+p.t;sfx.ding();}else if(d<=PZ_TOL)sfx.hit();
    pzDraw();pzBtns();
  };
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  E.pzSkip.addEventListener('click',()=>pzCommit(0));E.pzGlue.addEventListener('click',()=>{if(PZ&&pzReady())pzCommit(pzScore());});
}
