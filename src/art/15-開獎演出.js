/* ================= 開獎演出 ================= */
const TIER4=['cidaroid','rhino','eleph','mioplosus','megalodon','trex','big_trike','big_whale','mesolim','pagrus','big_hcwhale'],TIER3=['asaphiscus','deer','whale','bluechal','gr_insect','ark_cluster','diplomystus','cera','aulo_tooth','pentac','ichthyo','hcdeer','morum','murexl'],TIER1=['oyster','snail','shell','cid_spine','trace','quartz_tw','garnet','chalcedony','planus','gar','turtle','belem','promicro','saccoc','dendrite','orth','tegil','turfil'];
const tierOf=id=>!id?0:TIER4.includes(id)?4:TIER3.includes(id)?3:TIER1.includes(id)?1:2;
const TNAME=['','普通','少見','稀有','超稀有'];
const CUE_TBL=[[['gray',.82],['blue',.15],['green',.03]],[['gray',.25],['blue',.55],['green',.17],['red',.03]],[['blue',.25],['green',.5],['red',.22],['rainbow',.03]],[['green',.25],['red',.6],['rainbow',.15]],[['red',.45],['rainbow',.55]]];
const CUE_MSG={gray:'一道細細的裂縫。',blue:'裂縫裡透出一點藍光。',green:'裂縫裡有綠光！',red:'裂縫裡透出紅光……！',rainbow:'彩虹色的光……！？'};
function pickW(tbl){let x=rnd();for(const[k,p]of tbl){if((x-=p)<0)return k;}return tbl[tbl.length-1][0];}
function pxPut(x,i,j,c){x.fillStyle=c;x.fillRect(i,j,1,1);}
const CUE_HEX={gray:'#C5CCCF',blue:'#4FA3FF',green:'#3BD47A',red:'#FF4A3D',rainbow:'#FFFFFF'};
const JFILL=['#C2BFB5','#A9CDB0','#4DB27A','#169C4D','#00B85C'];
/* 賭石點陣圖：皮殼粗細、蟒帶、癬、松花、裂和補土都畫在皮上；窗口照目前看到的顏色 */
function pixJade(it,fin){
  const W=48,H=40,c=cvs(W,H),x=c.getContext('2d'),rng=seedRng('jade'+(it.jseed||7)),pts=[],f=it.jf||{},tl=it.jtl||{};
  for(let k=0;k<12;k++){const a=k/12*Math.PI*2,r=1-.15*rng();pts.push([24+Math.cos(a)*21*r,20+Math.sin(a)*17*r]);}
  const P=PX(W,H).poly(pts),m=(i,j)=>P.get(i,j)!=null,fine=!!f.xi,tx=genTex('soil',fine?'#9C8565':'#7C6446');
  const mb=f.mang?{a:-.5+rng()*.3,b:10+rng()*16}:null;
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
    if(m(i,j)){let col=tx[(j%16)*16+(i%16)];
      if(!fine&&(((i*73856093)^(j*19349663))>>>0)%7===0)col=shade(col,-.3);
      if(mb&&Math.abs(j-(mb.a*i+mb.b))<2.3)col=mix(col,'#CDB78C',.55);
      if(!m(i-1,j)||!m(i,j-1))col=shade(col,.18);else if(!m(i+1,j)||!m(i,j+1))col=shade(col,-.28);else if(j>H*.66)col=shade(col,-.08);
      pxPut(x,i,j,col);}
    else if(m(i-1,j)||m(i+1,j)||m(i,j-1)||m(i,j+1))pxPut(x,i,j,'#1F160D');}
  const dot=(i,j,col)=>{if(m(i,j))pxPut(x,i,j,col);};
  if(f.xian){let cx=10+rng()*26,cy=12+rng()*14;for(let n=0;n<3;n++){const r=1.5+rng()*1.3;for(let j=-3;j<=3;j++)for(let i=-4;i<=4;i++)if(i*i/2.4+j*j<=r*r)dot(Math.round(cx+i),Math.round(cy+j),n===1?'#3A322A':'#2A241E');cx+=(rng()-.5)*6;cy+=(rng()<.5?-1:1)*(2.5+rng()*2);}}
  if(f.song){const cx=10+rng()*24,cy=10+rng()*16,n=f.song===2?20:9,col=f.song===2?'#3F9A5E':'#8DB489';for(let k=0;k<n;k++){const i=Math.round(cx+(rng()-.5)*13),j=Math.round(cy+(rng()-.5)*8);dot(i,j,col);if(f.song===2&&rng()<.45)dot(i+1,j,col);}}
  if(f.lie){let i=12+(rng()*18|0),j=6+(rng()*5|0);for(let k=0;k<16;k++){dot(i,j,'#1A120A');if(m(i+1,j)&&!(k%3))dot(i+1,j,'#B9A47F');j++;if(rng()<.55)i++;else if(rng()<.2)i--;}}
  if(tl.patch){const i0=11+(rng()*6|0),j0=27+(rng()*3|0);for(let j=j0;j<j0+2;j++)for(let i=i0;i<i0+4;i++)dot(i,j,'#A8A398');}
  const inE=(i,j,cx,cy,a,b)=>((i+.5-cx)/a)**2+((j+.5-cy)/b)**2<=1;
  const blob=(cx,cy,a,b,fill,ring)=>{for(let j=0;j<H;j++)for(let i=0;i<W;i++){if(!inE(i,j,cx,cy,a,b))continue;const edge=!inE(i,j,cx,cy,a-1,b-1);let col=fill;if(!edge&&j<cy-b*.35&&i<cx)col=shade(fill,.25);else if(!edge&&j>cy+b*.4)col=shade(fill,-.2);pxPut(x,i,j,edge?(typeof ring==='function'?ring(i,j):ring):col);}};
  const rb=(i,j)=>`hsl(${(i*40+j*25)%360},100%,60%)`;
  if(fin){const lv=fin.fake?0:jLv(fin.jd);blob(24,20,15,11,JFILL[lv],lv===4?rb:'#1F2A1F');pxPut(x,17,14,'#fff');pxPut(x,18,14,'#fff');pxPut(x,17,15,'#fff');if(lv>=2){pxPut(x,30,16,'#E9FFE9');pxPut(x,27,25,'#E9FFE9');}}
  else{
    const cuts=it.jc||[],js=it.js||0,last=cuts[cuts.length-1];
    const lv=last?jCueLv(last[0],last[1]):it.jk==='w'?f.win:null,a=[0,4,6,8,10][Math.min(js,4)];
    if(lv!=null&&a){blob(29,14,a,Math.max(3,Math.round(a*.72)),JFILL[lv],lv===4?rb:'#22301F');pxPut(x,29-Math.round(a*.4),13-Math.round(a*.3),'#fff');}
    if(js>=3)for(let k=0;k<30;k+=2)pxPut(x,12+k,4+Math.round(k*1.05),'#EDE6D6');
  }
  return c;
}
let ovBusy=false,ovFast=false,ovTimers=[],jadeI=null;
function ovWait(ms){return new Promise(r=>{if(ovFast||RM){r();return;}const id=setTimeout(()=>{ovTimers=ovTimers.filter(x=>x.id!==id);r();},ms);ovTimers.push({id,r});});}
function ovSkipAll(){ovFast=true;ovTimers.forEach(x=>{clearTimeout(x.id);x.r();});ovTimers=[];}
function ovOpen(title){if(A)A.alive=false;E.ovArt.style.removeProperty('--cg');E.ov.hidden=false;E.ov.className='ov';ovFast=false;E.ovTitle.textContent=title;E.ovBig.textContent='';E.ovBig.className='ovbig';E.ovMsg.textContent='';E.ovBatch.hidden=true;E.ovBatch.innerHTML='';E.ovActs.innerHTML='';E.ovCues.innerHTML='';E.ovSkip.hidden=false;E.ovArt.className='ovart';}
function ovClose(){if(ovBusy)return;if(A)A.alive=false;E.ov.hidden=true;E.ov.className='ov';jadeI=null;renderGrid();renderInfo();}
function fanfare(t){const seq=[[],[523,659],[523,659,784],[523,659,784,1047],[523,659,784,1047,1319,1568,2093]][t]||[];seq.forEach((f,k)=>tone(f,.24,'triangle',.07,k*.09));if(t>=3)setTimeout(()=>noise(.5,.08,6000),300);}
function burstAt(el,t){
  if(RM||!el||!t)return;const r=el.getBoundingClientRect(),n=[0,10,18,32,64][t];
  const cols=[[],['#CFD8DC','#9AAAB3'],['#3BD47A','#BFF5D4','#fff'],['#FF4A3D','#FFC24A','#fff'],['#ff4a3d','#ffd23d','#3bd47a','#4fa3ff','#b34fff','#fff']][t];
  for(let k=0;k<n;k++){const c=document.createElement('i'),a=rnd()*Math.PI*2,d=60+rnd()*(80+t*40);c.className='spark';c.style.left=(r.left+r.width/2)+'px';c.style.top=(r.top+r.height*.48)+'px';c.style.background=pick(cols);c.style.setProperty('--dx',Math.cos(a)*d+'px');c.style.setProperty('--dy',Math.sin(a)*d+'px');E.fx.appendChild(c);setTimeout(()=>c.remove(),1000);}
}
/* 剖開舞台：96×64 點陣畫布 */
const ST_W=96,ST_H=64,GROUND=52;
let A=null;
const easeIn=t=>t*t,easeOut=t=>1-(1-t)*(1-t),easeBack=t=>{const c=1.7;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2);};
function tween(ms,fn,ease){return new Promise(r=>{if(ovFast||RM){fn(1);r();return;}const t0=performance.now();const step=tm=>{if(ovFast){fn(1);r();return;}const t=Math.min(1,(tm-t0)/ms);fn(ease?ease(t):t);if(t>=1){r();return;}requestAnimationFrame(step);};requestAnimationFrame(step);});}
// buildRock：V80 改成兩倍，放在 V80 共用模組（mod_stage2）
function dust(x,y,n){for(let k=0;k<n;k++)A.parts.push({x:x+(Math.random()-.5)*14,y,vx:(Math.random()-.5)*1.2,vy:-Math.random()*.6,g:-.01,c:'#B8B0A2',life:30+Math.random()*25|0});}
function impact(p,k){
  A.shake=k?6:4;A.spark={x:p[0],y:p[1],f:k?7:5};
  const base=ROCK[A.rk].color;
  for(let n=0;n<(k?12:7);n++)A.parts.push({x:p[0],y:p[1],vx:(Math.random()-.5)*2.8,vy:-(.8+Math.random()*2),g:.13,c:shade(base,(Math.random()-.5)*.5),life:70+Math.random()*30|0,big:Math.random()<.3});
  dust(p[0],p[1],k?6:3);sfx.hit();if(k)noise(.14,.3,900);
}
// 工作台、槌子、裂縫、火花、光芒、碎屑：V80 改成半格，放在 V80 共用模組（mod_stage2）
function stageLoop(){
  if(!A||!A.alive)return;const x=A.ctx;A.f++;
  x.clearRect(0,0,ST_W,ST_H);x.save();
  let sx=0,sy=0;if(A.shake>0){const a=RM?0:Math.min(1,A.shake/6)*1.6;sx=(A.shake%2?1:-1)*a;sy=A.shake%3===0?a*.5:0;A.shake--;}
  const cs=sx||sy?`translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px)`:'';if(x.canvas.style.transform!==cs)x.canvas.style.transform=cs;
  drawBench(x);
  if(A.sprite)drawRays(x);
  drawPieces(x);
  if(A.crackN>0&&!A.opened)drawCrackGlow(x);
  if(A.pre)A.pre(x);
  if(A.sprite){const b=0;x.drawImage(A.sprite.c,32,Math.round(A.sprite.y)+b,32,32);drawSparkles(x);}
  if(A.extra)A.extra(x);
  if(A.ham.show)drawHammer(x,A.ham.th);
  drawSpark(x);
  if(A.flash>0)drawFlash(x);
  stepParts(x);
  x.restore();requestAnimationFrame(stageLoop);
}
async function playSplit(r){
  if(ovBusy)return;ovOpen('剖開岩塊');ovBusy=true;
  E.ovArt.className='ovart stage3';E.ovArt.innerHTML='';
  const cv=cvs(ST_W*AR,ST_H*AR);E.ovArt.appendChild(cv);
  const rock=buildRock(r.rk),rx=Math.round(ST_W/2-rock.W/2),ry=GROUND-rock.H+1;
  const crackPts=rock.crack.map(([i,j])=>[rx+1+i,ry+1+j]),imp=crackPts[0]||[48,ry+2];
  A={alive:true,ctx:arCtx(cv),f:0,rock,rx,ry,rk:r.rk,tier:r.tier,offL:{x:0,y:-46},offR:{x:0,y:-46},crackPts,crackN:0,cue:null,glow:0,opened:false,ham:{show:false,th:0},parts:[],shake:0,flash:0,spk:[],sprite:null,spark:null,hand:[74,25]};
  A.ctx.imageSmoothingEnabled=false;
  const head=[imp[0]+2,imp[1]-2];A.hL=Math.hypot(head[0]-A.hand[0],head[1]-A.hand[1]);
  const thI=Math.atan2(head[1]-A.hand[1],head[0]-A.hand[0]),thUp=thI+.95;
  requestAnimationFrame(stageLoop);
  E.ovMsg.textContent=r.rich?(r.rich==='m'?`${ROCK[r.rk].name}，表面閃著礦物的光。`:`${ROCK[r.rk].name}，表面看得到化石的紋路。`):ROCK[r.rk].name;
  await tween(320,t=>{A.offL.y=A.offR.y=-46*(1-t);},easeIn);
  A.shake=2;dust(48,GROUND-1,8);sfx.thud();
  await ovWait(220);
  A.ham.th=thUp+.5;A.ham.show=true;
  for(let k=0;k<2;k++){
    await tween(k?200:260,t=>{A.ham.th=(k?thI+.5:thUp+.5)+(thUp-(k?thI+.5:thUp+.5))*t;},easeOut);
    await ovWait(90);
    await tween(120,t=>{A.ham.th=thUp+(thI-thUp)*t;},easeIn);
    impact(imp,k);if(!k)A.crackN=Math.min(6,crackPts.length);
    await tween(170,t=>{A.ham.th=thI+.5*t;},easeOut);
  }
  tween(260,t=>{A.ham.th=thI+.5+.6*t;A.hand=[74+20*t,25-14*t];}).then(()=>{A.ham.show=false;});
  const cue=pickW(CUE_TBL[r.tier]),hot=cue==='red'||cue==='rainbow';A.cue=cue;
  E.ovCues.innerHTML=`<span class="cue c-${cue}"></span>`;E.ovMsg.textContent=CUE_MSG[cue];
  noise(.4,.22,1700);
  const n0=A.crackN;await tween(Math.max(320,crackPts.length*24),t=>{A.crackN=Math.round(n0+(crackPts.length-n0)*t);});
  if(hot&&!ovFast)tone(66,1.7,'sine',.09);
  await tween(hot?1700:700,t=>{A.glow=Math.min(1,t*1.5);splitGap(Math.min(1,t*1.25));});
  A.opened=true;A.flash=8;sfx.brk();
  await splitOpen();
  if(r.hid){
    const d=SPEC[r.hid],sc=r.tier>=4?['#FFD23D','#4FA3FF','#FF4A3D','#3BD47A']:r.tier>=3?['#FFC24A','#FF6A4A']:r.tier>=2?['#BFF5D4']:['#FFFFFF'];
    A.sprite={c:specArt(d.g,d.fg,d.hi),y:GROUND-24,settled:false};
    for(let k=0;k<[0,2,4,7,10][r.tier];k++)A.spk.push({x:27+(Math.random()*42|0),y:3+(Math.random()*40|0),ph:Math.random()*48|0,c:pick(sc)});
    fanfare(r.tier);
    E.ovBig.textContent=TNAME[r.tier]+'！';E.ovBig.className='ovbig t'+r.tier;
    E.ovMsg.textContent=d.name+(d.sci?`（${sciText(d)}）`:'')+(d.proc==='prep'?'，還卡在岩石裡，要清修。':d.proc==='cut'?'的原石，要切磨。':'，要清洗。');
    await tween(540,t=>{A.sprite.y=(GROUND-24)+(8-(GROUND-24))*t;},easeBack);
    A.sprite.settled=true;
  } else {dust(48,GROUND-2,16);sfx.thud();E.ovBig.textContent='';E.ovMsg.textContent='只是石頭。';}
  if(r.batch&&r.batch.others.length){E.ovBatch.innerHTML=`<div class="obh">這次剖開 ${r.batch.n} 塊，其他收穫</div><ul>${r.batch.others.map(n=>`<li>${n}</li>`).join('')}</ul>`;E.ovBatch.hidden=false;}
  await ovWait(300);
  ovBusy=false;ovFast=false;E.ovSkip.hidden=true;
  const left=S.grid.filter(it=>it&&it.t==='rock').length;
  lastFind=r.hid&&r.tier>=3?{id:r.hid,tier:r.tier,src:r.src,day:S.day}:null;
  E.ovActs.innerHTML=(left?`<button class="btn primary" type="button" data-ov="next">剖開下一塊（還有 ${left} 塊）</button>`:'')+(lastFind?'<button class="btn" type="button" data-ov="share">分享這個發現</button>':'')+'<button class="btn" type="button" data-ov="close">關閉</button>';
  narrateOnce('cueHint',LINES.cueHint);
}
/* 市集包裹 */
function buildParcel(){
  const W=36,H=24,P=PX(W,H).poly([[1,4],[4,1],[32,1],[35,4],[35,22],[33,23.5],[3,23.5],[1,21]]);
  const L=cvs(W+2,H+2),R=cvs(W+2,H+2),lx=L.getContext('2d'),rx=R.getContext('2d'),m=(i,j)=>P.get(i,j)!=null,cut=18,rng=Math.random;
  for(let j=-1;j<=H;j++)for(let i=-1;i<=W;i++){
    const cx=i<cut?lx:rx;
    if(m(i,j)){let c='#E6DFCB';
      if(j>=8&&j<=20&&j%3===2&&i>2&&i<33&&(i+j*3)%9!==0)c='#9A9486';
      if(j>=3&&j<=5&&i>=4&&i<=15)c='#4E4A42';
      if(j>=11&&j<=18&&i>=22&&i<=30)c=(i+j)%2?'#A9A291':'#BCB5A3';
      if(rng()<.07)c=shade(c,-.07);
      if(!m(i-1,j)||!m(i,j-1))c=shade(c,.1);else if(!m(i+1,j)||!m(i,j+1))c=shade(c,-.25);else if(j>H*.72)c=shade(c,-.07);
      pxPut(cx,i+1,j+1,c);}
    else if(m(i-1,j)||m(i+1,j)||m(i,j-1)||m(i,j+1))pxPut(cx,i+1,j+1,'#3A3226');
  }
  for(let j=2;j<=H;j++){pxPut(lx,cut,j,'#B9AF98');pxPut(rx,cut+1,j,'#D4CCB7');}
  return{L,R,crack:[],W:W+2,H:H+2};
}
function drawStrings(x){
  if(!A.strings||A.opened)return;const ox=Math.round(A.rx+A.offL.x),oy=Math.round(A.ry+A.offL.y),W=A.rock.W,H=A.rock.H,cx=ox+19,cy=oy+13,c='#B07A3A',c2='#7A5428';
  for(let i=ox+2;i<ox+W-2;i++){pxPut(x,i,cy,c);pxPut(x,i,cy+1,c2);}
  for(let j=oy+2;j<oy+H-1;j++){pxPut(x,cx,j,c);pxPut(x,cx+1,j,c2);}
  [[-4,-1],[-3,-2],[-2,-2],[-1,-1],[2,-1],[3,-2],[4,-2],[5,-1],[0,0],[1,0],[-2,1],[3,1]].forEach(([a,b])=>pxPut(x,cx+a,oy+2+b,c));
}
function drawLens(x){
  if(A.uv>0){x.globalAlpha=.55*A.uv;x.fillStyle='#22093F';x.fillRect(0,0,ST_W,ST_H);x.globalAlpha=1;
    if(A.uvPatch&&A.sprite&&(A.f>>3)%2===0){const sy=Math.round(A.sprite.y);for(let j=0;j<5;j++)for(let i=0;i<7;i++)if((i+j)%3)pxPut(x,43+i,sy+13+j,'#8CFFF0');}}
  if(A.mag.show){const mx=Math.round(A.mag.x),my=Math.round(A.mag.y);
    x.globalAlpha=.22;for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++)if(i*i+j*j<=25)pxPut(x,mx+i,my+j,'#FFFFFF');x.globalAlpha=1;
    for(let k=0;k<36;k++){const a=k/36*Math.PI*2;pxPut(x,Math.round(mx+Math.cos(a)*6),Math.round(my+Math.sin(a)*6),'#2E2A26');pxPut(x,Math.round(mx+Math.cos(a)*7),Math.round(my+Math.sin(a)*7),'#C9A04A');}
    pxPut(x,mx-3,my-3,'#FFFFFF');pxPut(x,mx-2,my-3,'#FFFFFF');pxPut(x,mx-3,my-2,'#FFFFFF');
    for(let t=0;t<7;t++){pxPut(x,mx+5+t,my+5+t,'#6A4424');pxPut(x,mx+6+t,my+5+t,'#3A2410');}}
}
const LOOK_SUS=['邊緣好像有修補過的痕跡……','顏色好像有點太均勻了。','表面亮得有點不自然。','拿在手上，重量好像不太對。'];
const LOOK_OK=['看不出什麼問題。','看起來沒什麼問題……大概吧。','紋理看起來很自然。'];
async function playUnwrap(item,onBench,lot){
  if(ovBusy)return;ovOpen('拆開包裹');ovBusy=true;
  const d=SPEC[item.id],M=MARKETS[mkKey()];
  E.ovArt.className='ovart stage3';E.ovArt.innerHTML='';
  const cv=cvs(ST_W*AR,ST_H*AR);E.ovArt.appendChild(cv);
  const rock=buildParcel(),rx=Math.round(ST_W/2-rock.W/2),ry=GROUND-rock.H+1,tier=lot.price>=15000?3:lot.price>=3000?2:1;
  A={alive:true,ctx:arCtx(cv),f:0,rock,rx,ry,rk:'gravel',tier,offL:{x:0,y:-46},offR:{x:0,y:-46},crackPts:[],crackN:0,cue:null,glow:0,opened:false,ham:{show:false,th:0},parts:[],shake:0,flash:0,spk:[],sprite:null,spark:null,hand:[74,25],strings:true,mag:{show:false,x:0,y:0},uv:0,uvPatch:false,pre:drawStrings,extra:drawLens};
  A.ctx.imageSmoothingEnabled=false;requestAnimationFrame(stageLoop);
  E.ovMsg.textContent=`在${M.short}買的${d.name}。賣家說產地是${lot.claim||'不明'}，用舊報紙包著。`;
  await tween(320,t=>{A.offL.y=A.offR.y=-46*(1-t);},easeIn);
  A.shake=2;dust(48,GROUND-1,6);sfx.thud();
  await ovWait(450);
  E.ovMsg.textContent='解開繩子……';
  for(let k=0;k<2;k++){A.shake=3;tone(420+k*80,.05,'triangle',.06);await ovWait(260);}
  A.strings=false;tone(880,.08,'square',.04);
  for(let n=0;n<14;n++)A.parts.push({x:48+(Math.random()-.5)*20,y:ry+3,vx:(Math.random()-.5)*2.4,vy:-(.6+Math.random()*1.6),g:.12,c:Math.random()<.5?'#B07A3A':'#7A5428',life:60+Math.random()*30|0});
  await ovWait(300);
  A.opened=true;noise(.35,.22,3600);
  await tween(520,t=>{A.offL.x=-22*t;A.offR.x=22*t;A.offL.y=A.offR.y=-Math.round(2*Math.sin(Math.PI*t));},easeOut);
  A.sprite={c:specArt(d.g,d.fg,d.hi),y:GROUND-24,settled:false};
  for(let k=0;k<[0,3,5,8][tier];k++)A.spk.push({x:28+(Math.random()*40|0),y:4+(Math.random()*36|0),ph:Math.random()*48|0});
  sfx.find();
  await tween(500,t=>{A.sprite.y=(GROUND-24)+(8-(GROUND-24))*t;},easeBack);A.sprite.settled=true;
  E.ovBig.textContent=d.name;E.ovBig.className='ovbig t'+tier;
  await ovWait(300);
  E.ovMsg.textContent='你拿起放大鏡，仔細看……';A.mag.show=true;
  await tween(1300,t=>{A.mag.x=34+28*t;A.mag.y=16+12*t+Math.sin(t*Math.PI*3)*4;});
  A.mag.show=false;
  const look=item.id==='jade_rough'&&item.jk?`${JK[item.jk]}：${jFeatList(item.jk,item.jf,item.jtl).join('、')}。`:item.fake?(rnd()<.55?(d.tell&&rnd()<.6?d.tell:pick(LOOK_SUS)):pick(LOOK_OK)):(rnd()<.2?pick(LOOK_SUS):pick(LOOK_OK));
  E.ovMsg.textContent=look;
  let uvLine='';
  if(S.upg.uv&&item.id!=='jade_rough'){
    await ovWait(900);E.ovMsg.textContent='打開紫外線燈……';tone(220,.6,'sine',.04);
    A.uvPatch=!!(item.fake&&d.uv&&lot.uvr<.6);
    await tween(400,t=>{A.uv=t;});await ovWait(900);
    uvLine=A.uvPatch?d.uv:'紫外燈下看不出異狀。';E.ovMsg.textContent=uvLine;
    await ovWait(900);await tween(300,t=>{A.uv=1-t;});A.uvPatch=false;
  }
  let extra='';const sr=rnd();
  if(sr<.1){const sid=pick(['quartz_tw','shell','oyster','snail','garnet']),gift={t:'spec',id:sid,st:'raw',q:rint(40,80),cert:'real',fake:false,comp:false,src:'mk:'+S.region,claim:'老闆送的'};
    if(placeItem(gift,null)){extra=` 報紙底下還多塞了一個小東西：${SPEC[sid].name}，老闆送的。`;sfx.find();renderGrid();renderBox();}}
  else if(sr<.18&&item.st!=='raw'){const n=rint(8,15);item.q=Math.max(5,item.q-n);extra=` 報紙裡有碎屑……運送時碰出了一個缺角（品相 -${n}）。`;sfx.bad();}
  await ovWait(500);
  ovBusy=false;ovFast=false;E.ovSkip.hidden=true;
  E.ovMsg.textContent=`${look}${uvLine?' '+uvLine:''}${extra} ${item.id==='jade_rough'?'切開才知道裡面是什麼。':'真假要送鑑定才確定。'}${onBench?'已經放到工作台上。':'工作台滿了，先放進標本箱。'}`;
  const gi=onBench?S.grid.indexOf(item):-1;
  E.ovActs.innerHTML=(item.id==='jade_rough'&&gi>=0?`<button class="btn primary" type="button" data-ov="jstart" data-i="${gi}">現在就開始賭石</button>`:'')+`<button class="btn${item.id==='jade_rough'&&gi>=0?'':' primary'}" type="button" data-ov="close">好</button>`;
}

/* 整箱舊標本 */
function crateItem(){
  const pool=MARKETS[mkKey()].pool.filter(e=>!['jade_rough','trex','mbox'].includes(e[0])),tot=pool.reduce((a,e)=>a+e[1],0);
  let x=rnd()*tot,e=pool[0];for(const q of pool){if((x-=q[1])<0){e=q;break;}}
  const[sp,,,fr,raw]=e,fake=rnd()<fr;
  return{t:'spec',id:sp,st:raw?'raw':'ok',q:rint(25,85),fake,comp:false,cert:null,src:'mk:'+mkKey(),claim:'收藏家的舊標本',treat:sp==='jadeite'&&fake?(rnd()<.6?'B':'C'):null};
}
function buyCrate(l){
  const free=S.grid.filter(v=>!v).length+(boxCap()-S.box.length);
  if(S.money<l.price){sfx.deny();toast(`經費不夠，需要 ${nt(l.price)}。`);return;}
  if(free<3){sfx.deny();toast('這箱有 3 件，工作台和標本箱的空間不夠，先清出一些位置。');return;}
  S.money-=l.price;l.sold=true;S.stats.bought++;skXP('eye',1);
  const items=[crateItem(),crateItem(),crateItem()];items.forEach(it=>placeItem(it,null));sfx.coin();
  renderMarket();renderGrid();renderInfo();renderBox();hud(now());save();
  playCrate(items);
}
function buildCrate(){
  const W=36,H=26,L=cvs(W+2,H+2),R=cvs(W+2,H+2),lx=L.getContext('2d'),rx=R.getContext('2d'),cut=18;
  for(let j=0;j<H+2;j++)for(let i=0;i<W+2;i++){
    const edge=i===0||j===0||i===W+1||j===H+1;let col=edge?'#2A1D10':'#A57E4E';
    if(!edge){if(j%7===0)col='#6E5030';else if(i<=3||i>=W-2)col='#8A6638';else if((i*7+j*3)%11===0)col='#94703F';if(j%7===1)col=shade(col,.15);}
    if(!edge&&(i===2||i===W-1)&&(j%7===3))col='#2E2E2E';
    pxPut(i<=cut?lx:rx,i,j,col);
  }
  for(let j=1;j<=H;j++){pxPut(lx,cut,j,'#5E4428');pxPut(rx,cut+1,j,'#B88E5A');}
  return{L,R,crack:[],W:W+2,H:H+2};
}
function drawCrateItems(x){(A.items||[]).forEach(o=>{if(o.show)x.drawImage(o.c,Math.round(o.x),Math.round(o.y),20,20);});}
async function playCrate(items){
  if(ovBusy)return;ovOpen('打開舊紙箱');ovBusy=true;
  E.ovArt.className='ovart stage3';E.ovArt.innerHTML='';
  const cv=cvs(ST_W*AR,ST_H*AR);E.ovArt.appendChild(cv);
  const rock=buildCrate(),rx=Math.round(ST_W/2-rock.W/2),ry=GROUND-rock.H+1;
  A={alive:true,ctx:arCtx(cv),f:0,rock,rx,ry,rk:'gravel',tier:1,offL:{x:0,y:-46},offR:{x:0,y:-46},crackPts:[],crackN:0,cue:null,glow:0,opened:false,ham:{show:false,th:0},parts:[],shake:0,flash:0,spk:[],sprite:null,spark:null,hand:[74,25],extra:drawCrateItems,
    items:items.map((it,k)=>{const d=SPEC[it.id];return{c:specArt(d.g,d.fg,d.hi),x:20+k*18,y:GROUND-20,show:false};})};
  A.ctx.imageSmoothingEnabled=false;requestAnimationFrame(stageLoop);
  E.ovMsg.textContent='一個封得很緊的舊紙箱，上面寫著看不清楚的編號。';
  await tween(320,t=>{A.offL.y=A.offR.y=-46*(1-t);},easeIn);A.shake=3;dust(48,GROUND-1,10);sfx.thud();
  await ovWait(500);E.ovMsg.textContent='撕開膠帶……';noise(.5,.2,3000);
  for(let n=0;n<10;n++)A.parts.push({x:48+(Math.random()-.5)*8,y:ry+1,vx:(Math.random()-.5)*2,vy:-(.5+Math.random()*1.4),g:.1,c:'#D8C49A',life:50+Math.random()*30|0});
  await ovWait(400);A.opened=true;sfx.brk();
  await tween(520,t=>{A.offL.x=-33*t;A.offR.x=33*t;A.offL.y=A.offR.y=-Math.round(2*Math.sin(Math.PI*t));},easeOut);
  const names=[];
  for(let k=0;k<items.length;k++){const o=A.items[k];o.show=true;const it=items[k];names.push(SPEC[it.id].name);
    E.ovMsg.textContent=`箱子裡有：${names.join('、')}${k<items.length-1?'……':''}`;sfx.find();
    await tween(380,t=>{o.y=(GROUND-20)+(14-(GROUND-20))*t;},easeBack);await ovWait(250);}
  for(let k=0;k<6;k++)A.spk.push({x:10+(Math.random()*76|0),y:4+(Math.random()*30|0),ph:Math.random()*48|0});
  ovBusy=false;ovFast=false;E.ovSkip.hidden=true;
  E.ovBig.textContent='開箱！';E.ovBig.className='ovbig t2';
  E.ovMsg.textContent=`箱子裡有：${names.join('、')}。真假要送鑑定才知道。都已經放進標本工坊了。`;
  E.ovActs.innerHTML='<button class="btn primary" type="button" data-ov="close">好</button>';
}

/* 富集層 */
const FEVER_TXT='這幾鎚敲下來的岩塊一定完整、不會碎掉，裡面有化石或礦物的機率大約是平常的 2.5 倍。每敲一下算一鎚，沒敲破也算。';
function renderFever(){if(!E.feverTag)return;E.feverTag.hidden=!S.fever;E.feverTag.innerHTML=`<b>富集層 · 還有 ${S.fever} 鎚</b><span>${FEVER_TXT}</span>`;E.outcrop.classList.toggle('fever',S.fever>0);}
function startFever(){S.fever=8;sfx.fever();const b=document.createElement('div');b.className='fbanner';b.innerHTML='富集層！<small>接下來 8 鎚收穫變多</small>';E.ofwrap.appendChild(b);setTimeout(()=>b.remove(),1700);narrateOnce('fever',LINES.fever);toast('<b>富集層！</b>接下來 8 鎚敲下的岩塊不會碎，也更容易有標本。');renderFever();}
/* 翡翠賭石
   每顆石頭裡面有看不到的「色、地、裂」，也可能是假貨（假皮、假窗、灌膠）。
   買的時候只看得到皮殼表現（蒙頭料）或賣家磨的窗口（開窗料）；有強光手電筒還能打燈。
   攤位照看得到的表現標價；攤商回收也只照看得到的部分估價，再打六折。 */
const JSTAGE=[{name:'擦皮',cost:0},{name:'開窗',cost:100},{name:'切一刀',cost:200},{name:'切第二刀',cost:200}];
const JK={m:'蒙頭料',w:'開窗料'},JCN=['無色','淡綠','綠','濃綠'],JTN=['豆地','糯地','冰地','玻璃地'],JKN=['','有裂','裂多'],JFN={fs:'假皮',fw:'假窗',fg:'灌膠'};
const JQ2=[[5,12,25,40],[18,30,45,60],[35,50,68,82],[55,70,88,99]],JKP=[0,10,25];
const JPRI={m:[[.50,.30,.15,.05],[.45,.35,.16,.04]],w:[[.32,.33,.23,.12],[.33,.35,.22,.10]]},JPK=[.55,.30,.15],JFAKE={m:{fs:.10,fg:.04},w:{fw:.12,fg:.05}};
const JL={song:[[.80,.17,.03],[.55,.35,.10],[.30,.40,.30],[.15,.35,.50]],mang:[.15,.25,.40,.50],xian:[.25,.30,.35,.40],lie:[.08,.45,.80],xi:[.30,.45,.65,.80],
  win:[[.60,.30,.08,.02,0],[.15,.45,.30,.08,.02],[.03,.17,.45,.28,.07],[0,.05,.25,.45,.25]],wr:[[.55,.30,.12,.03],[.20,.45,.28,.07],[.07,.23,.45,.25],[.02,.10,.33,.55]],ilie:[.05,.65,.92],
  r0:[[.65,.25,.08,.02,0],[.20,.45,.25,.08,.02],[.05,.20,.40,.27,.08],[.02,.08,.25,.40,.25]],r1:[[.85,.13,.02,0,0],[.10,.65,.20,.05,0],[.02,.13,.60,.20,.05],[0,.02,.15,.53,.30]],
  w1:[[.75,.20,.05,0],[.15,.65,.17,.03],[.03,.17,.60,.20],[0,.03,.22,.75]]};
// 假貨的表現：假皮會畫上濃松花，假窗的窗口很綠，灌膠打燈會透綠光
const JFL={song:{fs:[.05,.25,.70]},mang:{fs:.40,_:.15},xian:{_:.25},lie:{_:.15},xi:{fs:.60,fw:.60,_:.35},win:{fw:[0,.05,.30,.45,.20],_:[.10,.20,.35,.25,.10]},wr:{fw:[.55,.35,.10,0],fg:[.10,.25,.40,.25],_:[.6,.3,.1,0]},ilie:{_:.2}};
// 破綻：真貨偶爾也會看起來像
const JTELL={soft:{fs:.35,_:.03},patch:{fg:.25,_:.03},float:{fw:.60,_:.04},glow:{fg:.50,_:.03}};
const JMKT={m:[['song',3],['mang',2],['xian',2],['lie',2],['xi',2]],w:[['win',5],['lie',2],['xi',2]]},JTLS={m:['soft','patch'],w:['patch']},JTORCH=[['wr',4],['ilie',2],['float',2],['glow',2]];
const JREV={fs:0,fw:1,fg:2},jIsFake=s=>typeof s==='string';
const jq=s=>jIsFake(s)?5:Math.max(3,JQ2[s[0]][s[1]]-JKP[s[2]]);
const jVal=s=>valOf({id:'jadeite',q:jq(s),st:'ok'});
const jLv=jd=>jd[0]===3&&jd[1]>=2?4:jd[0];
const pickIdx=p=>{let x=rnd();for(let i=0;i<p.length;i++){x-=p[i];if(x<0)return i;}return p.length-1;};
function jLik(s,n,v){
  const bin=p=>v?p:1-p;
  if(JTELL[n]){const t=JTELL[n];return bin(jIsFake(s)&&t[s]!=null?t[s]:t._);}
  if(jIsFake(s)){const t=JFL[n];if(!t)return 1;const x=t[s]!=null?t[s]:t._;if(n==='song')return(x||JL.song[0])[v];return Array.isArray(x)?x[v]:bin(x);}
  const[c,t,k]=s;
  switch(n){case'song':return JL.song[c][v];case'mang':return bin(JL.mang[c]);case'xian':return bin(JL.xian[c]);case'lie':return bin(JL.lie[k]);
    case'xi':return bin(Math.max(.05,JL.xi[t]-.12*k));case'win':return JL.win[c][v];case'wr':return JL.wr[t][v];case'ilie':return bin(JL.ilie[k]);}
  return 1;
}
function jSample(s,n,nv){let x=rnd();for(let v=0;v<nv;v++){x-=jLik(s,n,v);if(x<0)return v;}return nv-1;}
const jStatesC={};
function jStates(k){if(jStatesC[k])return jStatesC[k];const[PC,PT]=JPRI[k],F=JFAKE[k],real=1-Object.values(F).reduce((a,b)=>a+b,0),o=[];
  for(let c=0;c<4;c++)for(let t=0;t<4;t++)for(let kk=0;kk<3;kk++)o.push([[c,t,kk],real*PC[c]*PT[t]*JPK[kk]]);
  for(const f in F)o.push([f,F[f]]);return jStatesC[k]=o;}
function jCutLik(s,st,ob){
  if(jIsFake(s)){if(JREV[s]===st)return ob==='X'?1:0;if(ob==='X')return 0;if(st===0)return JL.r0[0][ob[0]];if(st===1)return JL.r1[0][ob[0]]*JL.w1[0][ob[1]];return 0;}
  if(ob==='X')return 0;const[c,t,k]=s;
  if(st===0)return JL.r0[c][ob[0]];if(st===1)return JL.r1[c][ob[0]]*JL.w1[t][ob[1]];return ob[0]===c&&ob[1]===t&&ob[2]===k?1:0;
}
function jCutSample(s,st){
  if(jIsFake(s)){if(JREV[s]<=st)return 'X';if(st===0)return[pickIdx(JL.r0[0])];return[pickIdx(JL.r1[0]),pickIdx(JL.w1[0])];}
  const[c,t,k]=s;if(st===0)return[pickIdx(JL.r0[c])];if(st===1)return[pickIdx(JL.r1[c]),pickIdx(JL.w1[t])];return[c,t,k];
}
/* 只用看得到的部分估價：皮殼或窗口的表現，加上已經切開看到的 */
function jFair(k,f,cuts){let num=0,den=0;for(const[s,p0]of jStates(k)){let p=p0;for(const n in f)p*=jLik(s,n,f[n]);if(cuts)for(const[st,ob]of cuts)p*=jCutLik(s,st,ob);if(p>0){num+=p*jVal(s);den+=p;}}return den?num/den:0;}
function genJade(k){
  k=k||(rnd()<.5?'m':'w');const sts=jStates(k);let x=rnd(),s=sts[sts.length-1][0];for(const[e,p]of sts){if((x-=p)<0){s=e;break;}}
  const f={},tl={},tc={};JMKT[k].forEach(([n,nv])=>f[n]=jSample(s,n,nv));JTLS[k].forEach(n=>tl[n]=jSample(s,n,2));JTORCH.forEach(([n,nv])=>tc[n]=jSample(s,n,nv));
  // 大約 3% 是賣家看走眼的撿漏，其他都照表現加價
  const fair=jFair(k,f),steal=rnd()<.03,mu=steal?.5+rnd()*.2:k==='m'?.95+rnd()*.25:1.05+rnd()*.25;
  return{jk:k,jst:s,jf:f,jtl:tl,jtc:tc,price:Math.max(300,Math.round(fair*mu/100)*100),jseed:(Math.random()*1e9|0)+1};
}
const jadeOffer=it=>Math.max(100,Math.round(jFair(it.jk,it.jf,it.jc)*.6/100)*100);
const jadeLabel=jd=>`${JTN[jd[1]]}・${JCN[jd[0]]}翡翠${jd[2]?`（${JKN[jd[2]]}）`:''}`;
const JWINT=['灰灰白白','淡淡的綠','綠色明顯','濃綠','整面濃綠'],JWAT=['光打不太進去','微微透光','透光不錯','光整個透進去'];
const JRUB=['擦開的地方灰灰白白的。','擦開的地方有一點淡淡的綠。','擦出綠色了！','擦出一片濃綠……','整片都是濃豔的綠……！'];
function jFeatList(k,f,tl){
  const o=[];
  if(k==='m'){o.push(['看不到松花','有淡淡的松花','松花很濃'][f.song]);if(f.mang)o.push('有一條蟒帶');if(f.xian)o.push('有黑色的癬');}
  else o.push(`窗口${JWINT[f.win]}`);
  if(f.lie)o.push('皮殼上看得到裂');
  o.push(f.xi?'皮殼又細又薄':'皮殼粗糙不平');
  if(tl){if(tl.soft)o.push('皮殼摸起來有點軟');if(tl.patch)o.push('側面有一小塊像補土的痕跡');}
  return o;
}
function jTorchList(tc,k){if(!tc)return[];const o=[`打燈：${JWAT[tc.wr]}`];if(tc.ilie)o.push('打燈看到裡面有裂');if(k==='w'&&tc.float)o.push('窗口的綠像浮在表面');if(tc.glow)o.push('綠光只從一個小點透出來');return o;}
const jStName=(it,st)=>it.jk==='w'&&st===1?'磨大窗口':JSTAGE[st].name;
const jStageLabel=it=>{const js=it.js||0;if(!js)return '蒙頭料';if(it.jk==='w'&&js===1)return '開窗料';return '已'+jStName(it,js-1);};
function jCutMsg(st,ob){if(st===0)return JRUB[ob[0]];if(st===1)return `窗口磨大了：${JWINT[ob[0]]}，${JWAT[ob[1]]}。`;return `切開了：${JTN[ob[1]]}，${JCN[ob[0]]}${ob[2]?`，${JKN[ob[2]]}`:''}。`;}
function jFakeMsg(s){return s==='fs'?'皮一擦就掉了，像一層粉——是假皮。底下灰灰白白的。':s==='fw'?(rnd()<.5?'窗口再磨深一點，綠色就不見了——窗口是染的。':'磨到一半，窗口那片綠色的薄片掉了下來——是黏上去的。'):'鋸片切到一團綠色的膠，旁邊還有一片反光片——是灌膠的。';}
const jCueLv=(st,ob)=>st===2?jLv(ob):ob[0];
function jCuesHTML(it){
  const tags=jFeatList(it.jk,it.jf,it.jtl).map(t=>`<span class="jtag">${t}</span>`).concat(S.upg.torch?jTorchList(it.jtc,it.jk).map(t=>`<span class="jtag t">${t}</span>`):[]);
  const steps=(it.jk==='w'?[`<span class="cstep"><span class="cue j${it.jf.win}"></span>窗口</span>`]:[]).concat((it.jc||[]).map(([st,ob])=>`<span class="cstep"><span class="cue j${jCueLv(st,ob)}"></span>${jStName(it,st)}</span>`));
  return `<div class="jtags">${tags.join('')}</div>${steps.length?`<div class="jsteps">${steps.join('')}</div>`:''}`;
}
function jInfoExtra(it){
  if(it.id==='jade_rough'&&it.jk)return `<p class="jfline">${jFeatList(it.jk,it.jf,it.jtl).concat(S.upg.torch?jTorchList(it.jtc,it.jk):[]).join('、')}</p>`;
  if(it.id==='jadeite'&&Array.isArray(it.jd))return '<p class="jfline">「地」是質地和透明度，由差到好：豆地、糯地、冰地、玻璃地。</p>';
  return '';
}
/* 舊存檔的賭石換成新的蒙頭料 */
function jMigrate(it){if(!it||it.t!=='spec'||it.id!=='jade_rough'||it.jv===2)return;const J=genJade('m');Object.assign(it,{jv:2,jk:'m',jst:J.jst,jf:J.jf,jtl:J.jtl,jtc:J.jtc,jseed:it.jseed||J.jseed,paid:it.paid||J.price,js:0,jc:[],fake:jIsFake(J.jst)});delete it.jg;delete it.fakeWin;}
function jadeView(it,msg){
  E.ovArt.innerHTML='';E.ovArt.appendChild(pixJade(it,null));E.ovCues.innerHTML=jCuesHTML(it);E.ovBig.textContent='';E.ovBig.className='ovbig';
  E.ovMsg.textContent=msg||it.jlast||(it.jk==='w'?'賣家在最綠的地方磨了一個窗口。要把窗口再磨大一點，還是先放著？':'外皮包著，只看得到皮殼。先擦一小塊皮看看嗎？');
  const st=JSTAGE[it.js];
  E.ovActs.innerHTML=`<button class="btn primary" type="button" data-ov="jcut">${jStName(it,it.js)}（${st.cost?nt(st.cost):'免費'}）</button><button class="btn" type="button" data-ov="jsell">賣給攤商 ${nt(jadeOffer(it))}</button><button class="btn" type="button" data-ov="jnote">賭石筆記</button><button class="btn" type="button" data-ov="close">先放著</button>`;
}
function jadeShow(i){const it=S.grid[i];if(!it||it.id!=='jade_rough'||ovBusy)return;jMigrate(it);ovOpen('翡翠賭石・'+JK[it.jk]);jadeI=i;E.ovSkip.hidden=true;jadeView(it);narrateOnce('jadeHow2',LINES.jadeHow);save();}
function jFinish(i,it,fake){
  const s=it.jst,q=fake?rint(3,8):clamp(jq(s)+rint(-2,2),3,99),jd=fake?null:s.slice();
  const out={t:'spec',id:'jadeite',st:'ok',q,cert:'self',fake:false,comp:false,src:it.src,claim:it.claim,jd};if(fake)out.jx=s;
  S.grid[i]=out;S.stats.prepped++;popSet.add(i);checkDiscover(out);
  const v=valOf(out);jNoteAdd(it,fake,v);
  return{fake,q,v,jd,cost:(it.paid||0)+(it.cutCost||0)};
}
async function jadeCut(){
  const i=jadeI,it=S.grid[i];if(ovBusy||!it||it.id!=='jade_rough')return;
  const st=JSTAGE[it.js];if(S.money<st.cost){sfx.deny();toast(`經費不夠，需要 ${nt(st.cost)}。`);return;}
  S.money-=st.cost;it.cutCost=(it.cutCost||0)+st.cost;
  const stg=it.js,ob=jCutSample(it.jst,stg);it.js++;
  let fin=null,msg;
  if(ob==='X'){msg=jFakeMsg(it.jst);fin=jFinish(i,it,true);}
  else{it.jc.push([stg,ob]);msg=jCutMsg(stg,ob);it.jlast=msg;if(it.js>=JSTAGE.length)fin=jFinish(i,it,false);}
  save();hud(now());
  ovBusy=true;ovFast=false;E.ovActs.innerHTML='';E.ovSkip.hidden=false;
  sfx.saw();E.ovArt.classList.remove('shake');void E.ovArt.offsetWidth;E.ovArt.classList.add('shake');
  await ovWait(650);
  if(!fin){E.ovCues.innerHTML=jCuesHTML(it);ovBusy=false;ovFast=false;E.ovSkip.hidden=true;jadeView(it,msg);return;}
  E.ovArt.innerHTML='';E.ovArt.appendChild(pixJade(it,null));E.ovCues.innerHTML=jCuesHTML(it);E.ovMsg.textContent=msg;
  await ovWait(800);
  if(!fin.fake&&fin.q>=70)await ovWait(1000);
  E.ovArt.innerHTML='';E.ovArt.appendChild(pixJade(it,fin));
  const t=fin.fake?0:fin.q>=85?4:fin.q>=70?3:fin.q>=45?2:fin.q>=20?1:0;
  E.ovBig.textContent=fin.fake?JFN[it.jst]+'……':['廢料……','普通','不錯','好料！','極品！'][t];E.ovBig.className='ovbig t'+t;
  const gain=fin.v-fin.cost;
  E.ovMsg.textContent=fin.fake?`${msg} 只剩一點邊角料，品相 ${fin.q}。`:`${jadeLabel(fin.jd)}，品相 ${fin.q}，估價約 ${nt(fin.v)}。${gain>=0?`切漲了！比買價加切工多了 ${nt(gain)}。`:`切垮了……比買價加切工少了 ${nt(-gain)}。`}`;
  if(t===0)sfx.bad();else{fanfare(t);burstAt(E.ovArt,t);}
  await ovWait(400);
  ovBusy=false;ovFast=false;E.ovSkip.hidden=true;
  E.ovActs.innerHTML='<button class="btn primary" type="button" data-ov="close">收下</button><button class="btn" type="button" data-ov="jnote">賭石筆記</button>';
}
function jadeSell(){
  const i=jadeI,it=S.grid[i];if(ovBusy||!it||it.id!=='jade_rough')return;
  const v=jadeOffer(it);S.grid[i]=null;sel=null;S.money+=v;sfx.coin();
  toast(`把賭石賣給攤商，收到 <span class="g">${nt(v)}</span>`);save();hud(now());ovClose();
}
/* 殺價：每顆只能殺一次 */
function haggle(k,m){
  const l=S.mk&&S.mk.lots[k];if(!l||l.sold||l.hg)return;
  if(!l.resv)l.resv=Math.round(l.price*(.75+rnd()*.22));
  const off=Math.round(l.price*m/100)*100;
  if(off>=l.resv){l.price=off;l.hg='ok';l.hgMsg=`老闆想了一下：「好啦，${nt(off)} 給你。」`;sfx.coin();}
  else if(off>=l.resv*.88){l.hg='same';l.hgMsg='老闆搖搖頭：「這個價錢不行。」';sfx.deny();}
  else if(rnd()<.5){l.hg='up';l.price=Math.round(l.price*1.1/100)*100;l.hgMsg=`老闆不太高興：「這樣殺，我要算你 ${nt(l.price)}。」`;sfx.deny();}
  else{l.hg='no';l.refused=true;l.hgMsg='老闆把石頭收了起來：「不賣你了。」';sfx.deny();}
  l.hgOpen=false;renderMarket();save();
}
function hagHTML(l,k){
  if(l.sold||l.hg)return '';
  if(!l.hgOpen)return `<button class="btn hagbtn" type="button" data-hagopen="${k}">殺價</button>`;
  return `<div class="hag">${[[.9,'九'],[.8,'八'],[.7,'七']].map(([m,z])=>`<button class="btn" type="button" data-hag="${k}:${m}">${z}折 ${nt(Math.round(l.price*m/100)*100)}</button>`).join('')}</div>`;
}
const jArtCache={};
function jadeLotArt(l){return jArtCache[l.jseed]||(jArtCache[l.jseed]=pixJade({jseed:l.jseed,jk:l.jk,jf:l.jf,jtl:l.jtl,js:l.jk==='w'?1:0,jc:[]},null).toDataURL());}
function jadeLotHTML(l,k){
  const feats=jFeatList(l.jk,l.jf,l.jtl).map(t=>`<li>${t}</li>`).concat(S.upg.torch?jTorchList(l.jtc,l.jk).map(t=>`<li class="t">${t}</li>`):[]);
  const off=l.sold||l.refused;
  return `<div class="lot jlot${l.sold?' sold':''}"><div class="sw"><img class="jimg" src="${jadeLotArt(l)}" alt="翡翠賭石"></div><div><h4>${JK[l.jk]}<span class="cls">翡翠賭石</span></h4><ul class="jfl">${feats.join('')}</ul>${l.hgMsg?`<p class="hgmsg">${l.hgMsg}</p>`:''}${hagHTML(l,k)}<div class="buy"><span class="price">${nt(l.price)}</span><button class="btn${off?'':' primary'}" type="button" data-lot="${k}"${off?' disabled':''}>${l.sold?'已買下':l.refused?'不賣你了':'買下'}</button></div></div></div>`;
}
/* 賭石筆記 */
function jNoteAdd(it,fake,v){
  if(!Array.isArray(S.jnote))S.jnote=[];
  S.jnote.push({d:S.day,k:it.jk,f:it.jf,tl:it.jtl,tc:S.upg.torch?it.jtc:null,r:fake?it.jst:it.jst.slice(),p:it.paid||0,c:it.cutCost||0,v:Math.round(v)});
  if(S.jnote.length>150)S.jnote=S.jnote.slice(-150);
}
const jNoteRes=r=>jIsFake(r)?({fs:'皮是假的',fw:'窗口是染的',fg:'裡面灌了膠'}[r]+'，是假貨'):`${JTN[r[1]]}、${['沒什麼顏色','淡綠','綠','濃綠'][r[0]]}${r[2]===2?'，裂很多':r[2]?'，有裂':''}`;
function renderJnote(){
  const L=Array.isArray(S.jnote)?S.jnote:[];
  if(!L.length){E.jnoteBody.innerHTML='<p class="fine">還沒有紀錄。切完第一顆賭石，這裡就會記上一筆。</p>';return;}
  const good=e=>!jIsFake(e.r)&&e.r[0]>=2,spent=L.reduce((a,e)=>a+e.p+e.c,0),got=L.reduce((a,e)=>a+e.v,0),up=L.filter(e=>e.v>=e.p+e.c).length,net=got-spent;
  const groups=[
    ['蒙頭料',e=>e.k==='m',[['看不到松花',e=>e.f.song===0],['有淡淡的松花',e=>e.f.song===1],['松花很濃',e=>e.f.song===2],['有蟒帶',e=>e.f.mang],['有癬',e=>e.f.xian],['皮殼上看得到裂',e=>e.f.lie],['皮殼又細又薄',e=>e.f.xi],['皮殼粗糙不平',e=>!e.f.xi],['皮殼摸起來有點軟',e=>e.tl&&e.tl.soft],['有像補土的痕跡',e=>e.tl&&e.tl.patch]]],
    ['開窗料',e=>e.k==='w',JWINT.map((w,n)=>['窗口'+w,e=>e.f.win===n]).concat([['皮殼上看得到裂',e=>e.f.lie],['皮殼又細又薄',e=>e.f.xi],['皮殼粗糙不平',e=>!e.f.xi],['有像補土的痕跡',e=>e.tl&&e.tl.patch]])],
    ['打過燈的',e=>!!e.tc,JWAT.map((w,n)=>['打燈時'+w,e=>e.tc.wr===n]).concat([['打燈看到裡面有裂',e=>e.tc.ilie],['窗口的綠像浮在表面',e=>e.k==='w'&&e.tc.float],['綠光只從一個小點透出來',e=>e.tc.glow]])]
  ];
  let h=`<p class="jsum">到現在切了 <b>${L.length}</b> 顆，賺的 ${up} 顆、虧的 ${L.length-up} 顆。買石頭加切工一共花了 ${nt(spent)}，切出來的翡翠值 ${nt(got)}，${net>=0?`算起來賺了 <b class="jup">${nt(net)}</b>`:`算起來虧了 <b class="jdn">${nt(-net)}</b>`}。</p>`;
  groups.forEach(([g,inG,rows])=>{
    const G=L.filter(inG);if(!G.length)return;
    const li=rows.map(([lab,te])=>{const R=G.filter(e=>{try{return!!te(e);}catch(_){return false;}});if(!R.length)return '';
      const n=R.length,gd=R.filter(good).length,fk=R.filter(e=>jIsFake(e.r)).length,avg=Math.round(R.reduce((a,e)=>a+e.v,0)/n);
      const gs=gd===0?(n===1?'沒切出綠':'一顆綠都沒切出來'):gd===n?(n===1?'切出了綠':'每一顆都切出綠'):`${gd} 顆切出綠`;
      const fs=fk===0?'':fk===n?(n===1?'，而且是假的':'，而且全是假的'):`，其中 ${fk} 顆是假的`;
      return `<li><b>${lab}</b>：切過 ${n} 顆，${gs}${fs}。平均一顆值 ${nt(avg)}。</li>`;}).join('');
    if(li)h+=`<h3 class="jh">${g}・切過 ${G.length} 顆</h3><ul class="jlines">${li}</ul>`;
  });
  h+=`<h3 class="jh">最近切的幾顆</h3><ol class="jrec">${L.slice(-12).reverse().map(e=>{const c=e.p+e.c,d=e.v-c,ft=jFeatList(e.k,e.f,e.tl).concat(jTorchList(e.tc,e.k).map(x=>x.replace(/^打燈：/,'打燈時')));
    return `<li><span class="jd">${dayName(e.d)}</span>${JK[e.k]}，${ft.join('、')}。切開來：<b class="${d>=0?'jup':'jdn'}">${jNoteRes(e.r)}</b>。花了 ${nt(c)}，值 ${nt(e.v)}，${d>=0?`賺 ${nt(d)}`:`虧 ${nt(-d)}`}。</li>`;}).join('')}</ol>`;
  E.jnoteBody.innerHTML=h;
}
function openJnote(){renderJnote();openModal(E.jnoteModal);}

