/* ================= 人物動作：走路八格、擺手、呼吸、眨眼、看展的動作 =================
   不用重畫每個人：拿站著的那一格當底，在兩倍解析度的格子上重擺手腳，所以每一種髮型、衣服、配件都適用。
   畫格要用到才產生，存在那個人身上（P.cel）。
   字母多三個：k 遠的那隻腳（暗）、n 遠的小腿皮膚（暗）、j 遠的鞋 */
const PPL_STRIDE=10,PPL_KSTRIDE=8;   // 走幾格算一個循環（左右各一步），腳才不會在地上滑
function pplGeo(P,src){
  if(src.geo)return src.geo;
  const hd=P.kid?7:10,bd=P.kid?4:6,rows=src.rows,w=rows[0].length,legs=rows.slice(hd+bd),yB=(hd+1)*2,yL=(hd+bd+1)*2;
  const runs=r=>{const o=[];[...r].forEach((ch,i)=>{if(ch==='.')return;const l=o[o.length-1];if(l&&l[1]===i-1)l[1]=i;else o.push([i,i]);});return o;};
  const g=legs.findIndex(r=>runs(r).length===2),leg=g<0?null:{top:yL+g*2,end:yL+legs.length*2-1,run:runs(legs[g]).map(([a,b])=>[(a+1)*2,(b-a+1)*2]),ch:legs[g][runs(legs[g])[0][0]],n:legs.length-g,skirt:g>1};
  return src.geo={w,W2:(w+2)*2,yB,yL,arm:yB+4,armN:(bd-2)*2,leg};
}
// 一隻腳在循環裡的位置：前半踩在地上往後推，後半抬起來往前跨
const pplStep=u=>{u=((u%1)+1)%1;if(u<.5)return[1-4*u,0];const k=(u-.5)*2;return[-Math.cos(Math.PI*k),Math.sin(Math.PI*k)];};
function pplLegs(q,G,u,dir,kid){
  const L=G.leg;if(!L)return;
  for(let y=L.top;y<=L.end;y++)q[y].fill('.');
  if(L.skirt){const s=Math.round(Math.sin(u*Math.PI*2)),r=q[L.top-1];if(s){const c=r.slice();for(let x=0;x<r.length;x++)r[x]=c[x-s]||'.';}}   // 裙襬跟著晃
  const amp=L.n>=3?(kid?3:5):kid?2:3,far={p:'k',s:'n',f:'j'};
  const one=(i,isFar)=>{
    const[s,lf]=pplStep(u+i*.5),[x0,w]=L.run[i],bot=L.end-Math.round(lf*(L.n>=3?3:1.6)),foot=2,cx=G.W2/2,base=dir?cx-w/2:x0;
    for(let y=L.top;y<=bot;y++){const t=bot>L.top?(y-L.top)/(bot-L.top):1,isF=y>bot-foot;let x=base,ww=w;
      if(dir){x=Math.round(base+dir*(amp*s*t+lf*1.8*Math.sin(Math.PI*t)));if(isF&&y===bot){ww+=kid?1:2;if(dir<0)x-=kid?1:2;}}
      let ch=isF?'f':L.ch;if(isFar)ch=far[ch]||ch;
      for(let k=0;k<ww;k++)if(x+k>1&&x+k<G.W2-2)q[y][x+k]=ch;}
  };
  if(dir){one(1,true);one(0,false);}else{one(0,false);one(1,false);}
}
// 手：side 0 左、1 右；path(t) 回傳手從肩膀到手掌的位移
function pplArm(q,G,side,path){
  const x0=side?(G.w-1)*2:4,n=G.armN;
  for(let y=G.arm;y<G.arm+n;y++)for(let k=0;k<2;k++)q[y][x0+k]='.';
  for(let k=0;k<n;k++){const[dx,dy]=path(k/(n-1),k),x=x0+Math.round(dx),y=G.arm+Math.round(dy),ch=k>=n-2?'h':'T';
    for(let i=0;i<2;i++)if(x+i>1&&x+i<G.W2-2&&q[y])q[y][x+i]=ch;}
}
const pplHolds=P=>({0:P.acc.includes('cane'),1:P.acc.includes('clip')||P.acc.includes('flag')});
function pplCel(P,im,key,opt,after){
  const C=P.cel||(P.cel=new Map()),k=key;if(C.has(k))return C.get(k);
  let c=pplSprite(im.__src.rows,im.__src.pal,im.__src.acc,opt);if(after)c=after(c);C.set(k,c);return c;
}
// 腰以上（或頭）整塊挪一格；往上挪的時候，接縫那一排留著，不會斷開
function pplShift(im,y1,dx,dy){
  const c=cvs(im.width,im.height),x=c.getContext('2d'),keep=dy<0?y1+dy:y1;
  x.drawImage(im,0,keep,im.width,im.height-keep,0,keep,im.width,im.height-keep);
  if(dy>0)x.clearRect(0,0,im.width,y1+dy);
  x.drawImage(im,0,0,im.width,y1,dx,dy,im.width,y1);return arCv(c,im.__u);
}
function pplWalkCel(P,view,f,hold){
  const im=view==='back'?P.back:P.fr[view][1],dir=view==='back'?0:view,G=pplGeo(P,im.__src),u=f/8,h=pplHolds(P);
  return pplCel(P,im,'w'+view+f+(hold?'h':''),{mod:q=>{
    pplLegs(q,G,u,dir,P.kid);if(hold)return;
    const s=pplStep(u)[0],amp=P.kid?2:3;
    for(const side of[0,1]){if(h[side])continue;const a=side?s:-s;   // 手和同一邊的腳相反
      pplArm(q,G,side,dir?(t,k)=>[dir*a*amp*t*t,k-(Math.abs(a)>.6&&t>.5?1:0)]:(t,k)=>[(side?-1:1)*(a>.5?t*1.4:0),k-(a>.5?t*2:a<-.5?t:0)]);}
  }},c=>f%4===2?pplShift(c,G.yL,0,-1):c);
}
function pplIdleCel(P,view,up,blink,tilt){
  const im=view==='back'?P.back:P.fr[view][1],G=pplGeo(P,im.__src);
  return pplCel(P,im,'i'+view+(up?'u':'')+(blink?'b':'')+(tilt||0),{blink},c=>{if(tilt)c=pplShift(c,G.yB-1,tilt,0);return up?pplShift(c,G.yL,0,-1):c;});
}
// 背影的動作：point 指著展品、photo 舉起相機
function pplActCel(P,act,up){
  const im=P.back,G=pplGeo(P,im.__src),n=G.armN;
  return pplCel(P,im,act+(up?'u':''),{mod:q=>{
    if(act==='point')pplArm(q,G,1,(t,k)=>[t*2.2,1-k]);
    else for(const side of[0,1])pplArm(q,G,side,(t,k)=>[(side?1:-1)*(k<n/2?k*.6:(n-1-k)*.6),k<2?k:3-k]);
  }},up?c=>pplShift(c,G.yL,0,-1):null);
}
// 現在該用哪一格。dy 是整個人離地多高（小孩開心跳起來）
function pplPose(p){
  const P=p.P,walk=p.st==='walk',front=walk||p.staff?p.dir:0;
  if(!P.back.__src||!P.fr[0][1].__src)return{im:p.st==='look'?P.back:P.fr[front][1],dy:0};
  if(p.sd==null)p.sd=Math.random();
  // 往畫面裡面走的時候看到背影（手上拿著東西就維持正面，不然箱子會蓋在背上）
  const mx=p.x-(p.px??p.x),my=p.y-(p.py??p.y);p.px=p.x;p.py=p.y;
  if(walk&&(mx||my)){p.vx=(p.vx||0)*.8+mx*.2;p.vy=(p.vy||0)*.8+my*.2;}
  const hold=!!(p.carry||p.carryIt);
  if(walk){const vert=Math.abs(p.vy||0)>Math.abs(p.vx||0)*1.3,view=vert?(p.vy<0&&!hold?'back':0):front;
    return{im:pplWalkCel(P,view,Math.floor((p.anim*(p.speed||20)/(P.kid?PPL_KSTRIDE:PPL_STRIDE)+p.sd)*8)%8,hold),dy:0};}
  if(RM||S&&S.pausedAt)return{im:p.st==='look'?P.back:P.fr[front][1],dy:0};
  const T=performance.now()/1000+p.sd*40,up=T%2.8>1.5;
  if(p.st==='look'){
    const b=p.bub,show=b&&b!=='done',joy=show&&['bang','star','heart'].includes(b);
    if(P.acc.includes('camera')&&p.t>.7&&p.t<1.7)return{im:pplActCel(P,'photo',false),dy:0};
    if(P.kid&&joy)return{im:pplActCel(P,'point',false),dy:p.bt<.9?Math.round(Math.abs(Math.sin(p.bt/.45*Math.PI))*6)/2:0};
    if(!P.kid&&joy&&p.sd<.45)return{im:pplActCel(P,'point',up),dy:0};
    const w=Math.floor(T/1.6)%4;return{im:pplIdleCel(P,'back',up,false,w===1?-1:w===3?1:0),dy:0};
  }
  return{im:pplIdleCel(P,front,up,T%3.7<.13,0),dy:0};
}
