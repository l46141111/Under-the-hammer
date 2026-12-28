/* ================= 市集、商店、網路商店的動畫場景 ================= */
// 跟展示廳同一套人物點陣圖。邏輯高度固定、寬依畫面 240–520，一律整數倍放大（不然像素會一格寬一格窄）。
// 市集依地點換場景：台灣＝建國假日玉市（高架橋下的攤位）、緬甸＝曼德勒玉石市場（露天、鐵皮棚、遮陽傘），
// 其他地方是化石礦物店（店面、層架、玻璃櫃台）。網路商店是館長的工作室：有人下單就拿貨、打包，宅配來收件。
const SCH={market:124,shop:112};
const SC={};
const scRng=seed=>{let a=seed>>>0||1;return()=>{a^=a<<13;a>>>=0;a^=a>>17;a^=a<<5;a>>>=0;return a/4294967296;};};
function scMake(key){
  const wrap=document.getElementById(key+'W'),cv=document.getElementById(key+'Cv');if(!cv)return null;
  const o=SC[key]={key,wrap,cv,cx:cv.getContext('2d'),off:cvs(10,10),bg:cvs(10,10),fg:cvs(10,10),W:0,s:0,H:SCH[key],ppl:[],on:false,raf:0,last:0,bgKey:'',spawnT:1,lay:null,fx:[],capAt:0};
  o.g=o.off.getContext('2d');return o;
}
function scFit(o){
  const cw=o.wrap.clientWidth;if(!cw)return false;const dpr=window.devicePixelRatio||1,dev=cw*dpr;
  const maxCssH=Math.min(innerHeight*.42,360);let s=Math.max(1,Math.floor(dev/240));
  while(s>1&&o.H*s/dpr>maxCssH)s--;s=arFixS(s,dpr);
  const W=Math.min(640,Math.floor(dev/s));
  const ar=o.key==='market'&&mkKey()!=='tw'&&mkKey()!=='mm'?XAR:AR;   // 國外的展和店有 1.25、1.5 倍的像素，畫布要細一點
  if(W!==o.W||s!==o.s||ar!==o.ar){o.W=W;o.s=s;o.ar=ar;o.cv.width=W*s;o.cv.height=o.H*s;o.cv.style.width=(W*s/dpr)+'px';o.cv.style.height=(o.H*s/dpr)+'px';
    [o.off,o.bg,o.fg].forEach(c=>{c.width=W*ar;c.height=o.H*ar;arCtx(c,ar);});o.g=o.off.getContext('2d');o.bgKey='';o.cx.imageSmoothingEnabled=s%ar>0;}
  return true;
}
function scShow(key,on){
  const o=SC[key]||scMake(key);if(!o)return;o.on=on;
  if(on){if(!o.raf){o.last=0;o.raf=requestAnimationFrame(ts=>scLoop(o,ts));}}
  else if(o.raf){cancelAnimationFrame(o.raf);o.raf=0;}
}
function scLoop(o,ts){
  o.raf=0;if(!o.on||!S)return;
  const dt=Math.min(.05,(ts-(o.last||ts))/1000);o.last=ts;
  if(scFit(o)){
    const k=o.key==='market'?mkSceneKey():shopSceneKey();
    if(k!==o.bgKey){o.bgKey=k;o.ppl=o.ppl.filter(p=>p.keep);o.key==='market'?mkBuild(o):shopBuild(o);}
    if(!S.pausedAt&&!dayOpen&&!document.hidden)(o.key==='market'?mkUpdate:shopUpdate)(o,dt);
    scDraw(o);
  }
  o.raf=requestAnimationFrame(t=>scLoop(o,t));
}
function scDraw(o){
  const g=o.g;g.clearRect(0,0,o.W,o.H);g.drawImage(o.bg,0,0,o.W,o.H);
  // 攤販、店員在桌子後面：先畫人，再蓋上桌子
  o.ppl.filter(p=>p.behind).forEach(p=>hallDrawP(g,p));
  g.drawImage(o.fg,0,0,o.W,o.H);
  (o.draw2||(()=>{}))(o,g);
  o.ppl.filter(p=>!p.behind).sort((a,b)=>a.y-b.y).forEach(p=>hallDrawP(g,p));
  if(o.lay&&o.lay.front)g.drawImage(o.lay.front,0,0,o.W,o.H);   // 最前面的擺設，蓋在人前面
  o.fx=o.fx.filter(f=>f.t>0);o.fx.forEach(f=>f.d(g,f));
  const pr=S?dayProg():0;if(pr>.75&&o.outdoor){g.fillStyle=`rgba(255,150,70,${Math.min(.14,(pr-.75)*.6)})`;g.fillRect(0,0,o.W,o.H);}
  o.cx.clearRect(0,0,o.cv.width,o.cv.height);o.cx.drawImage(o.off,0,0,o.W*o.s,o.H*o.s);
}
// 一個人：走到 tx,ty；到了就照 todo 做下一件事
function scPerson(o,kind,opt){
  const P=opt&&opt.P||pplMake(kind,opt&&opt.npc);
  const p=Object.assign({P,kind,x:-10,y:104,dir:1,st:'walk',t:0,anim:0,delay:0,todo:[],speed:16+rnd()*6,bub:null,bt:0},opt||{});
  o.ppl.push(p);return p;
}
function scStep(o,p,dt){
  p.bt+=dt;if(p.bub&&p.bt>2.4){p.bub=null;}
  if(p.st==='walk'){
    const dx=p.tx-p.x,dy=(p.ty??p.y)-p.y,d=Math.hypot(dx,dy);
    if(d<1){p.x=p.tx;p.y=p.ty??p.y;p.st='idle';p.t=0;p.dir=0;if(p.arrive)p.arrive(p);return;}
    const v=Math.min(d,p.speed*dt);p.x+=dx/d*v;p.y+=dy/d*v;p.dir=Math.abs(dx)>.3?Math.sign(dx):p.dir;p.anim+=dt;
  }else{p.t+=dt;if(p.wait!=null&&p.t>=p.wait){p.wait=null;const f=p.next;p.next=null;if(f)f(p);}}
}
const scGo=(p,x,y,arrive)=>{p.tx=x;p.ty=y;p.st='walk';p.arrive=arrive||null;};
const scWait=(p,s,next,look)=>{p.st=look?'look':'idle';p.t=0;p.wait=s;p.next=next;};
const scSay=(p,b)=>{p.bub=b;p.bt=0;};
function scCap(o,t,force){const n=performance.now();if(!force&&n-o.capAt<5000)return;o.capAt=n;const el=document.getElementById(o.key+'Cap');if(el)el.innerHTML=t;}
// 館長：卡其色田野背心、後背包
function pplMakeMe(){
  if(SC.me)return SC.me;
  const look=pplLook('adult');Object.assign(look,{hs:'short',body:'vest',legs:'pants',acc:['pack']});
  Object.assign(look.pal,{H:'#2B2420',s:'#E8B48A',t:'#E7E2D6',V:'#9C8458',p:'#4A4E58'});look.pal.T=shade(look.pal.t,-.15);
  const head=PPL_HEAD.short,body=PPL_BODY.vest,legs=PPL_LEGS.pants,fr={};
  for(const d of[-1,0,1]){const hd=pplEyes(head,d,false),er=hd.findIndex(r=>r.includes('E')),ec=[];[...hd[er]].forEach((ch,i)=>{if(ch==='E')ec.push(i+1);});
    fr[d]=legs.map(lg=>pplSprite([...hd,...body,...lg],look.pal,pplAcc(look,{eyeRow:er+1,eyeCols:ec,bodyRow:head.length+1},false)));}
  const back=pplSprite([...pplBack(head,false),...pplBackBody(body,'V'),...legs[1]],look.pal,pplAcc(look,{eyeRow:0,eyeCols:[],bodyRow:head.length+1},true));
  return SC.me=Object.assign(look,{fr,back,w:arW(fr[0][1]),h:arH(fr[0][1]),me:true});
}
// 小圖示（加在對話泡泡裡）
HICON.coin=["..yyy..",".yokoy.",".yokky.",".yykoy.",".yokoy.","..yyy.."];

