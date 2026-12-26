/* ================= 人物動作：走路八格、擺手、呼吸、眨眼、看展的動作 =================
   不用重畫每個人：拿站著的那一格當底，在兩倍解析度的格子上重擺手腳，所以每一種髮型、衣服、配件都適用。
   畫格要用到才產生，存在那個人身上（P.cel）。
   字母多四個：k 遠的那隻腳（暗）、n 暗的皮膚、j 遠的鞋、m 遠的袖子 */
const PPL_STRIDE=11,PPL_KSTRIDE=8;   // 走幾格算一個循環（左右各一步），腳才不會在地上滑
function pplGeo(P,src){
  if(src.geo)return src.geo;
  const hd=P.kid?7:10,bd=P.kid?4:6,rows=src.rows,w=rows[0].length,legs=rows.slice(hd+bd),yB=(hd+1)*2,yL=(hd+bd+1)*2;
  const runs=r=>{const o=[];[...r].forEach((ch,i)=>{if(ch==='.')return;const l=o[o.length-1];if(l&&l[1]===i-1)l[1]=i;else o.push([i,i]);});return o;};
  const g=legs.findIndex(r=>runs(r).length===2),leg=g<0?null:{top:yL+g*2,end:yL+legs.length*2-1,run:runs(legs[g]).map(([a,b])=>[(a+1)*2,(b-a+1)*2]),ch:legs[g][runs(legs[g])[0][0]],n:legs.length-g,skirt:g>1};
  return src.geo={w,W2:(w+2)*2,yB,yL,arm:yB+4,armN:(bd-2)*2,leg};
}
// 一隻腳在循環裡的位置：前半踩在地上往後推，後半抬起來往前跨
const pplStep=u=>{u=((u%1)+1)%1;if(u<.5)return[1-4*u,0];const k=(u-.5)*2;return[-Math.cos(Math.PI*k),Math.sin(Math.PI*k)];};
// 正面、背面走路：腳輪流抬起一點點，鞋子一直看得到
function pplLegs(q,G,u){
  const L=G.leg;if(!L)return;
  for(let y=L.top;y<=L.end;y++)q[y].fill('.');
  for(const i of[0,1]){const lf=pplStep(u+i*.5)[1],[x0,w]=L.run[i],bot=L.end-Math.round(lf*(L.n>=3?2:1));
    for(let y=L.top;y<=bot;y++)for(let k=0;k<w;k++)q[y][x0+k]=y>bot-2?'f':L.ch;}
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
/* ---------- 側面 ----------
   往左右走的時候整個人都是側面。這裡畫朝右的；朝左的左右翻過來。E 眼睛、n 耳朵（暗一點的皮膚） */
const PPL_SHEAD={
  short:["....HHHH....","..HHHHHHHH..",".HHHHHHHHHH.",".HHHHHHHHHs.",".HHHHHHssss.",".HHHHnsssEs.",".HHHHnsssEs.",".HHHsssssbs.","..HHsssssss.","....sssss..."],
  long: ["....HHHH....","..HHHHHHHH..",".HHHHHHHHHH.",".HHHHHHHHHH.",".HHHHHHssss.",".HHHHHsssEs.",".HHHHHsssEs.",".HHHHHsssbs.",".HHHHHsssss.",".HHHHsssss.."],
  bun:  [".HHH.HHH....","HHHHHHHHHH..","HHHHHHHHHHH.",".HHHHHHHHHs.",".HHHHHHssss.",".HHHHnsssEs.",".HHHsnsssEs.","..HHsssssbs.","...ssssssss.","....sssss..."],
  bob:  ["...HHHHHH...","..HHHHHHHH..",".HHHHHHHHHH.",".HHHHHHHHHH.",".HHHHHHHsss.",".HHHHHHssEs.",".HHHHHHssEs.",".HHHHHHssbs.",".HHHHHsssss.","..HH.ssss..."],
  slick:["...HHHHH....","..HHHHHHHH..",".HHHHHHHHHs.",".HHHHHHHsss.",".HHHHHsssss.",".HHHHnsssEs.",".HHHHnsssEs.",".HHHsssssbs.","..HHsssssss.","....sssss..."],
  bald: ["............","....ssss....","..ssssssss..",".ssssssssss.",".Hsssssssss.",".HHHsnsssEs.",".HHHsnsssEs.",".HHssssssbs.","..Hssssssss.","....sssss..."],
  cap:  ["...CCCCC....","..CCCCCCCC..",".CCCCCCCCCC.",".CCCCCCCKKKK",".HHHHHHssss.",".HHHHnsssEs.",".HHHHnsssEs.",".HHHsssssbs.","..HHsssssss.","....sssss..."],
  bucket:["...AAAAAA...","..AAAAAAAA..","..AAAAAAAA..","BBBBBBBBBBBB",".HHHHHHssss.",".HHHHnsssEs.",".HHHHnsssEs.",".HHHsssssbs.","..HHsssssss.","....sssss..."],
  fedora:["....FFFF....","...FFFFFF...","...GGGGGG...","FFFFFFFFFFFF",".HHHHHHssss.",".HHHHnsssEs.",".HHHHnsssEs.",".HHHsssssbs.","..HHsssMMMM.","....sssss..."]
},PPL_SKHEAD={
  short:["...HHHH...","..HHHHHH..",".HHHHHHHH.",".HHHHHHss.",".HHHnssEs.",".HHsssbss.","..Hsssss.."],
  bob:  ["...HHHH...","..HHHHHH..",".HHHHHHHH.",".HHHHHHHH.",".HHHHHsEs.",".HHHHsbss.",".HHHsssss."],
  cap:  ["..CCCCCC..",".CCCCCCCC.",".CCCCCKKKK",".HHHHHsss.",".HHHnssEs.",".HHsssbss.","..Hsssss.."],
  tails:["...HHHH...","..HHHHHH..",".HHHHHHHH.",".HHHYHHss.",".HHHHssEs.",".HHHHsbss.",".HHHssss.."]
};
// 身體、裙子和外套的側面：從正面的格子變窄，衣襟（領帶、襯衫）露在前面那一邊
function pplSideRows(P,src){
  const kid=P.kid,hd=kid?7:10,bd=kid?4:6,R=src.rows,w=R[0].length,a=3,n=kid?4:6,G=pplGeo(P,src),mid=Math.floor(w/2)-1;
  const head=kid?PPL_SKHEAD[P.hs]||PPL_SKHEAD.short:PPL_SHEAD[P.hs]||PPL_SHEAD.short,row=f=>Array.from({length:w},(_,i)=>i>=a&&i<a+n?f(i-a):'.').join('');
  const body=R.slice(hd,hd+bd).map((r,y)=>{const m=r[2]!=='.'?r[2]:r[3];
    if(y===0)return row(k=>k===0||k===n-1?'.':r[mid]);
    if(P.body==='aloha')return row(k=>r[k+a]);
    return row(k=>k===n-1&&!kid&&y<4?r[mid]:m);});
  const legs=R.slice(hd+bd).map((r,y)=>{const g=G.leg?(G.leg.top-G.yL)/2:0;return y<g?(y&&!kid?row(()=>r[mid]).replace(/^(\.\.)\./,(_,p)=>p+r[mid]):row(()=>r[mid])):'.'.repeat(w);});
  return[...head,...body,...legs];
}
// 側面的手腳：先畫遠的（暗、被身體擋住），再畫近的
function pplSideLimbs(q,G,u,kid,still){
  const L=G.leg,cx=G.W2/2,put=(x,y,ch,under)=>{if(q[y]&&x>1&&x<G.W2-2&&(!under||q[y][x]==='.'))q[y][x]=ch;};
  const far={p:'k',s:'n',f:'j',T:'m',h:'n'};
  const leg=(uu,isFar)=>{
    const[s,lf]=pplStep(uu),full=L.n>=3,amp=full?(kid?3:4):kid?2:3,w=kid?3:4,bot=L.end-Math.round(lf*(full?2.4:1)),H=Math.max(1,bot-L.top);
    for(let y=L.top;y<=bot;y++){const t=(y-L.top)/H,isF=y>bot-2;
      const x=Math.round(cx-w/2+amp*s*t+lf*(full?2:1)*(Math.sin(Math.PI*Math.min(1,t*1.15))-t*.6));
      let ch=isF?'f':L.ch;if(isFar)ch=far[ch]||ch;for(let k=0;k<w+(y===bot?kid?1:2:isF?1:0);k++)put(x+k,y,ch);}
  };
  const arm=(s,isFar)=>{
    const n=G.armN+(kid?1:0),w=kid?2:3,amp=kid?3:4,y0=G.arm-(kid?1:2);
    for(let k=0;k<n;k++){const t=k/(n-1),x=Math.round(cx-w/2+amp*s*Math.pow(t,1.3)),y=y0+k-(Math.abs(s)>.6&&t>.6?1:0),hand=k>=n-2;
      for(let i=0;i<w;i++){const ch=hand?'h':'T';put(x+i,y,isFar?far[ch]:ch,isFar);}
      if(!isFar&&!hand)put(x-1,y,q[y]&&q[y][x-1]!=='.'?'m':'.');}   // 手臂後面一道暗線，和身體分開
  };
  const s=pplStep(u)[0];
  if(!still)arm(s,true);
  if(L){leg(u+.5,true);leg(u,false);}
  arm(still?.15:-s,false);
}
// 側面的配件（朝右，兩倍的座標）
function pplSideAcc(P,G){
  return(x)=>{
    const has=a=>P.acc.includes(a),R=(i,j,a,b,c)=>{x.fillStyle=c;x.fillRect(i,j,a,b);},B=G.yB,ex=(G.w-(P.kid?3:3)+1)*2,ey=P.kid?10:12,back=8,front=G.W2-8;
    if(has('glasses')){const F='#3A3A40';R(ex-1,ey,4,1,F);R(ex-1,ey+4,4,1,F);R(ex-2,ey+1,1,3,F);R(ex+3,ey+1,1,3,F);R(ex-8,ey+1,6,1,F);}
    if(has('shades')){R(ex-2,ey,6,3,'#1A1A20');R(ex-1,ey+3,4,1,'#1A1A20');R(ex-8,ey,6,1,'#1A1A20');R(ex+1,ey+1,1,1,'#8A9CAE');}
    if(has('scarf')){R(back+1,B,front-back-1,2,'#C2453A');R(back+1,B+1,front-back-1,1,'#A83A30');R(back-1,B+1,2,4,'#C2453A');}
    if(has('chain')){R(front-3,B+2,1,3,'#E6C46A');R(front-2,B+4,2,2,'#E6C46A');}
    if(has('badge'))R(front-3,B+4,2,2,'#E6C46A');
    if(has('camera')){R(front-1,B+5,3,4,'#26262C');R(front+2,B+6,1,2,'#4F6E9E');R(front-1,B+5,3,1,'#55555C');}
    if(has('pack')){const h=P.kid?6:8;R(back-4,B+2,4,h,'#9C6A3E');R(back-4,B+2,4,1,'#B8875A');R(back-4,B+5,4,1,'#7A4B2C');R(back-5,B+3,1,h-2,'#5E3A20');R(back-4,B+2+h,4,1,'#5E3A20');}
    if(has('clip')){R(front-1,B+4,4,7,'#8A6A48');R(front,B+5,3,5,'#F4F1EA');R(front,B+7,2,1,'#B9C2C8');}
  };
}
function pplWalkCel(P,view,f,hold){
  const im=view==='back'?P.back:P.fr[view][1],src=im.__src,G=pplGeo(P,src),u=f/8,h=pplHolds(P),key='w'+view+f+(hold?'h':''),C=P.cel||(P.cel=new Map());
  if(C.has(key))return C.get(key);
  const lift=c=>f%4===2?pplShift(c,G.yL,0,-1):c;let c;
  if(view===1||view===-1){
    const L=view<0,rev=r=>[...r].reverse().join(''),rows=pplSideRows(P,src),acc=pplSideAcc(P,G);
    c=pplSprite(L?rows.map(rev):rows,src.pal,x=>{x.save();if(L){x.translate(G.W2,0);x.scale(-1,1);}acc(x);x.restore();},
      {mod:q=>{if(L)q.forEach(r=>r.reverse());q[P.kid?11:15][P.kid?20:24]='s';pplSideLimbs(q,G,u,P.kid,hold||h[0]||h[1]);if(L)q.forEach(r=>r.reverse());}});
  }else c=pplSprite(src.rows,src.pal,src.acc,{mod:q=>{
    pplLegs(q,G,u);if(hold)return;const s=pplStep(u)[0];
    for(const side of[0,1]){if(h[side])continue;const a=side?s:-s;pplArm(q,G,side,(t,k)=>[(side?-1:1)*(a>.5?t*1.4:0),k-(a>.5?t*2:a<-.5?t:0)]);}}});
  c=lift(c);C.set(key,c);return c;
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
  if(walk){const vx=p.vx||0,vy=p.vy||0,vert=Math.abs(vy)>Math.abs(vx)*(p.vw===1||p.vw===-1?1.8:1.1),want=vert?(vy<0&&!hold?'back':0):vx?Math.sign(vx):front;
    // 換方向要穩定一小段時間才真的轉身，走斜線才不會一直翻來翻去
    if(p.vw==null||want===p.vw){p.vw=want;p.vt=p.anim;}else if(p.anim-(p.vt||0)>.14||p.anim<(p.vt||0)){p.vw=want;p.vt=p.anim;}
    const view=p.vw;
    return{im:pplWalkCel(P,view,Math.floor((p.anim*(p.speed||20)/(P.kid?PPL_KSTRIDE:PPL_STRIDE)+p.sd)*8)%8,hold),dy:0};}
  p.vw=null;p.vx=p.vy=0;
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
