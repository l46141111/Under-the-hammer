/* ================= 天氣、地震、隨機事件 ================= */
const WX={
  sun:{name:'晴',full:'晴天',desc:'適合出野外的好天氣。',stam:0,vis:1},
  cloud:{name:'陰',full:'陰天',desc:'天氣涼爽，今天體力 +3。',stam:3,vis:1},
  hot:{name:'酷熱',full:'酷熱',desc:'太陽很毒，今天體力 -5，來參觀的人也少一點。',stam:-5,vis:.85},
  storm:{name:'雷雨',full:'午後雷陣雨',desc:'下午會下大雷雨，野外只能做到中午。躲雨的人會跑進博物館。',stam:0,vis:1.25,pm:true},
  typhoon:{name:'颱風',full:'颱風',desc:'颱風來了。野外和市集都關閉，博物館幾乎沒有人。',stam:0,vis:.15,closed:true,mkClosed:true},
  dust:{name:'沙塵',full:'沙塵暴',desc:'沙塵暴來了，採集場今天關閉。',stam:0,vis:1,closed:true},
  monsoon:{name:'豪雨',full:'季風豪雨',desc:'雨下個不停，市場上的攤位少了一半。',stam:0,vis:1,mkFew:true},
  plum:{name:'梅雨',full:'梅雨',desc:'雨下了一整天，岩石濕滑，今天體力 -2。來博物館躲雨的人會多一點。',stam:-2,vis:1.1},
  rain:{name:'雨',full:'下雨',desc:'下著雨，岩石濕滑，今天體力 -2。',stam:-2,vis:1.05},
  cold:{name:'寒流',full:'寒流',desc:'寒流來了，又濕又冷，今天體力 -4，來參觀的人也少一點。',stam:-4,vis:.8},
  snow:{name:'下雪',full:'下雪',desc:'下雪了，採集場今天關閉。',stam:0,vis:1,closed:true},
  gale:{name:'強風',full:'強風大浪',desc:'風浪很大，海灘太危險。暴風雨過後，海灘上常會多出新的化石。',stam:0,vis:1,closed:true}
};
const SEASONS=['春','夏','秋','冬'],SEASON_DAYS=28,YEAR_DAYS=SEASON_DAYS*4;
const seasonOf=d=>Math.floor((d-1)/SEASON_DAYS)%4,dayInSeason=d=>(d-1)%SEASON_DAYS+1,yearOf=d=>Math.floor((d-1)/YEAR_DAYS)+1;
// 完整日期：「第 1 年春天第 3 天」
const dateTxt=d=>`第 ${yearOf(d)} 年${SEASONS[seasonOf(d)]}天第 ${dayInSeason(d)} 天`;
const SEASON_NOTE=['春天到了。天氣舒服，很適合出野外；春末會進入梅雨季。德國的開放採石場也重新開放了。','夏天到了。午後雷陣雨和颱風會變多，夏天是颱風最多的季節。緬甸也進入雨季。','秋天到了。剛入秋還會有颱風，之後天氣越來越穩定。','冬天到了。東北季風帶來寒流和雨；猶他州會下雪，採集場常常關閉；德國的開放採石場也休息到春天。'];
const WX_TBL={
  tw:[[['sun',.35],['cloud',.25],['plum',.2],['storm',.1],['hot',.05],['cold',.03],['typhoon',.02]],
      [['sun',.22],['storm',.3],['hot',.18],['typhoon',.16],['plum',.1],['cloud',.04]],
      [['sun',.45],['cloud',.22],['typhoon',.09],['storm',.08],['hot',.08],['cold',.08]],
      [['sun',.3],['cloud',.3],['cold',.22],['rain',.18]]],
  us:[[['sun',.6],['cloud',.2],['dust',.2]],[['sun',.45],['hot',.45],['dust',.1]],[['sun',.65],['cloud',.2],['dust',.15]],[['sun',.4],['cold',.3],['snow',.3]]],
  mm:[[['sun',.45],['hot',.55]],[['monsoon',.65],['storm',.15],['sun',.2]],[['monsoon',.35],['sun',.5],['cloud',.15]],[['sun',.75],['cloud',.25]]],
  uk:[[['cloud',.35],['rain',.3],['sun',.25],['gale',.1]],[['sun',.4],['cloud',.35],['rain',.2],['gale',.05]],[['cloud',.3],['rain',.35],['sun',.15],['gale',.2]],[['rain',.35],['cloud',.25],['gale',.25],['cold',.15]]],
  de:[[['sun',.35],['cloud',.35],['rain',.3]],[['sun',.45],['storm',.2],['cloud',.2],['hot',.15]],[['sun',.35],['cloud',.35],['rain',.3]],[['cold',.4],['snow',.3],['cloud',.3]]],
  ma:[[['sun',.6],['hot',.3],['dust',.1]],[['hot',.7],['sun',.25],['dust',.05]],[['sun',.65],['hot',.2],['dust',.15]],[['sun',.7],['cloud',.2],['cold',.1]]]
};
function drawWx(x,id,f){
  x.clearRect(0,0,32,32);const P=(i,j,c)=>{x.fillStyle=c;x.fillRect(Math.round(i),Math.round(j),1,1);};
  const disk=(cx,cy,r,c)=>{for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(i*i+j*j<=r*r+r*.6)P(cx+i,cy+j,c);};
  const cloud=(ox,oy,lt,dk)=>{disk(ox+7,oy+7,5,dk);disk(ox+14,oy+5,6,dk);disk(ox+21,oy+8,4,dk);x.fillStyle=dk;x.fillRect(ox+3,oy+8,22,5);disk(ox+7,oy+6,4,lt);disk(ox+14,oy+4,5,lt);disk(ox+21,oy+7,3,lt);x.fillStyle=lt;x.fillRect(ox+4,oy+7,20,4);};
  const sun=(cx,cy,c1,c2,c3)=>{const pl=(f>>5)%2;for(let k=0;k<8;k++){const a=k*Math.PI/4,L=(k%2?2:3)+pl;for(let r=8;r<8+L;r++)P(cx+Math.cos(a)*r,cy+Math.sin(a)*r,c2);}disk(cx,cy,6,c1);P(cx-2,cy-3,c3);P(cx-3,cy-2,c3);P(cx-2,cy-2,c3);};
  // 雨滴是直的短線；div 是每幾個畫格往下一格（越大越慢），len 是雨滴長度
  const rain=(n,div,c,len)=>{const cols=[4,8,12,16,20,24,27,6,10,14,18,22,26,5],st=Math.floor(f/div);for(let k=0;k<n;k++){const xx=cols[k%cols.length],y0=17+((st+k*5)%14);for(let j=0;j<len;j++){let y=y0+j;if(y>30)y-=14;P(xx,y,c);}}};
  if(id==='sun')sun(16,16,'#FFD23D','#FFB52E','#FFF4B0');
  else if(id==='cloud'){sun(22,10,'#FFD23D','#FFB52E','#FFF4B0');cloud(2+Math.round(Math.sin(f/40)),11,'#E4E8EA','#AEB6BA');}
  else if(id==='hot'){sun(16,13,'#FF8A3D','#FF5A2E','#FFE0A0');for(const y of[26,29])for(let i=4;i<28;i++)P(i,y+Math.round(Math.sin((i+f/8)/2)),'#FFB070');}
  else if(id==='storm'){cloud(2,3,'#6E7A80','#454F55');rain(8,3,'#7FB3FF',3);if(f%150<7){[[17,14],[16,15],[15,16],[14,17],[15,18],[16,18],[17,18],[16,19],[15,20],[14,21],[13,22],[12,23]].forEach(([a,b])=>P(a,b,'#FFE14D'));}}
  else if(id==='typhoon'){
    // 照衛星雲圖畫：中間是颱風眼和最白的眼牆，外面是濃密的雲團，最外圈是兩條螺旋雨帶；北半球的颱風逆時針轉
    const n=2,k=.4,RC=7,RM=14.8,SS=4,t0=-f*.02;
    const on=(px,py)=>{const dx=px-16,dy=py-16,r=Math.hypot(dx,dy);if(r<RC)return true;if(r>RM)return false;return Math.cos(n*(Math.atan2(dy,dx)-k*r-t0))>-1+1.75*(r-RC)/(RM-RC);};
    for(let j=0;j<32;j++)for(let i=0;i<32;i++){
      let c=0;for(let sj=0;sj<SS;sj++)for(let si=0;si<SS;si++)if(on(i+(si+.5)/SS,j+(sj+.5)/SS))c++;
      if(c*2<SS*SS)continue;
      const dx=i+.5-16,dy=j+.5-16,r=Math.hypot(dx,dy);
      P(i,j,r<1.6?'#2F4555':r<3.6?'#FFFFFF':r<RC?(r>4.6&&Math.cos(n*(Math.atan2(dy,dx)-k*r-t0))<-.55?'#CFDCE5':'#EEF3F6'):r<RC+2.5?'#D8E3EA':r<RC+4.8?'#AFC1CD':'#8199A8');
    }
  }
  else if(id==='dust'){disk(22,9,4,'#E8C88A');for(let k=0;k<34;k++){const xx=(k*11+Math.floor(f/3))%32,yy=(k*7)%30+1;P(xx,yy,k%3?'#C9A26A':'#A8804E');}}
  else if(id==='gale'){
    // 強風大浪：烏雲、被風吹斜的雨、底下翻起白頭的浪
    cloud(2,2,'#8E9AA0','#5E6A70');
    const st=Math.floor(f/3);for(let k=0;k<7;k++){const x0=5+k*4,y0=15+((st+k*3)%5);for(let j=0;j<3;j++)P(x0-j,y0+j,'#9CC4FF');}
    for(let i=0;i<32;i++){const w=Math.sin((i+f/5)/2.6),y=26+Math.round(w*1.6);for(let yy=y;yy<32;yy++)P(i,yy,yy===y?'#4E94E8':yy===y+1?'#3576C8':'#2A5E9E');if(w>.7)P(i,y-1,'#FFFFFF');}
  }
  else if(id==='monsoon'){cloud(2,3,'#7E8A90','#556066');rain(12,2,'#8FC0FF',3);}
  else if(id==='plum'||id==='rain'){cloud(2,3,id==='plum'?'#9AA6AC':'#B4BEC3',id==='plum'?'#6E7A80':'#87939A');rain(id==='plum'?11:7,id==='plum'?7:5,'#9CC4FF',2);}
  else if(id==='cold'){
    // 寒流：水銀很低的溫度計，旁邊一個往下的箭頭（氣溫下降）
    const R=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(a,b,w,h);},OL='#2F4555',GL='#EEF4F8',MC='#3E86E0',MH='#9CC8F5',cx=11,top=3,bot=24,lvl=17;
    disk(cx,bot,5,OL);R(cx-3,top+1,7,bot-top,OL);R(cx-2,top,5,1,OL);
    disk(cx,bot,4,GL);R(cx-2,top+1,5,bot-top,GL);
    disk(cx,bot,3,MC);R(cx-1,lvl,3,bot-lvl,MC);P(cx-1,bot-2,MH);P(cx-2,bot-1,MH);P(cx-1,bot-1,MH);
    for(let y=top+3;y<lvl-1;y+=3){P(cx,y,'#B9CAD6');P(cx+1,y,'#B9CAD6');}
    const dy=[0,1,2,1][Math.floor(f/10)%4],ax=24,y0=5+dy,y1=18+dy;
    R(ax-1,y0,3,y1-y0,'#5FA8FF');[9,7,5,3,1].forEach((w,k)=>R(ax-(w>>1),y1+k,w,1,'#5FA8FF'));R(ax-1,y0,1,y1-y0,'#B9DCFF');
  }
  else if(id==='snow'){cloud(2,3,'#EEF2F5','#C3CDD4');const cols=[5,12,19,26,8,15,22],st=Math.floor(f/10);for(let k=0;k<cols.length;k++){const xx=cols[k],yy=19+((st+k*4)%11);P(xx,yy,'#FFFFFF');P(xx-1,yy,'#C9D8E6');P(xx+1,yy,'#C9D8E6');P(xx,yy-1,'#C9D8E6');P(xx,yy+1,'#C9D8E6');}}
}
/* 頂部的小時鐘：遊戲的一天是早上 8 點到傍晚 6 點；金色扇形是今天已經過去的時間 */
function dayMins(t){const p=clamp((t-S.dayStart)/DAY,0,1);return 480+Math.floor(p*60)*10;}
function drawDayClock(t){
  const c=E.dayClock;if(!c)return;const mins=dayMins(t),hh=Math.floor(mins/60),mm=mins%60;
  const tt=`${String(hh).padStart(2,'0')}:${String(mm).padStart(2,'0')}`;
  if(E.dayTime.textContent!==tt)E.dayTime.textContent=tt;
  const W=WX[S.wx];if(E.dayWx._w!==S.wx){E.dayWx._w=S.wx;E.dayWx.style.backgroundImage=`url(${wxIconURL(S.wx)})`;E.dayWx.title=`今天${W.full}`;E.dayWx.setAttribute('aria-label',`今天${W.full}`);}
  if(c._k===mins)return;c._k=mins;
  c.setAttribute('aria-label',`現在 ${tt}，野外的一天從 08:00 到 18:00`);
  const x=c.getContext('2d'),N=26,C=13,TAU=Math.PI*2;x.clearRect(0,0,N,N);
  const P=(i,j,col)=>{x.fillStyle=col;x.fillRect(Math.round(i),Math.round(j),1,1);};
  const th=h=>((h%12)/12)*TAU,cw=(a,b)=>((b-a)%TAU+TAU)%TAU;
  const a8=th(8),aNow=th(mins/60),aEnd=th(18),span=cw(a8,aNow),spanEnd=cw(a8,aEnd);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
    const dx=i+.5-C,dy=j+.5-C,d=Math.hypot(dx,dy);if(d>12.6)continue;
    if(d>11.2){P(i,j,'#2B2420');continue;}
    let col='#F6EEDA';
    if(d<=10.6&&mins>480){const a=(Math.atan2(dx,-dy)+TAU)%TAU,k=cw(a8,a);if(k<=span)col='#F2C14E';else if(k<=spanEnd)col='#EADFC4';}
    else if(d<=10.6){const a=(Math.atan2(dx,-dy)+TAU)%TAU;if(cw(a8,a)<=spanEnd)col='#EADFC4';}
    P(i,j,col);
  }
  for(let k=0;k<12;k++){const a=k/12*TAU,r=k%3?9.6:9.2;P(C-.5+Math.sin(a)*r,C-.5-Math.cos(a)*r,'#6B5A48');if(k%3===0)P(C-.5+Math.sin(a)*(r-1),C-.5-Math.cos(a)*(r-1),'#6B5A48');}
  const hand=(a,len,col,w)=>{for(let r=0;r<=len;r+=.5){const px=C-.5+Math.sin(a)*r,py=C-.5-Math.cos(a)*r;P(px,py,col);if(w)P(px+Math.cos(a)*.6,py+Math.sin(a)*.6,col);}};
  hand(th(mins/60),5.6,'#2B2420',true);
  hand((mm/60)*TAU,8.6,'#8E3B2E',false);
  P(C-.5,C-.5,'#2B2420');P(C-1,C-1,'#2B2420');
}
const wxIconCache={};
function wxIconURL(id){if(wxIconCache[id])return wxIconCache[id];const c=cvs(32,32);drawWx(c.getContext('2d'),id,0);return wxIconCache[id]=c.toDataURL();}
let lastPm=null;
function renderWx(){
  if(!E.wxBar||!S.site){if(E.wxBar)E.wxBar.innerHTML='';return;}
  const W=WX[S.wx],pm=dayProg()>=.5,stormNow=W.pm&&pm;
  let msg=W.closed?`今天${W.full}，野外太危險，不能採集。`:W.pm?(pm?'雷雨來了，下午不能待在野外。':'下午會下雷雨，野外只能做到中午。'):W.desc;
  const bon=S.bonus>1?`<span class="bon">${S.bonus>=1.8?(S.region==='uk'?'暴風雨過後':'大水過後'):'雨後'}收穫 ×${S.bonus}</span>`:'';
  E.wxBar.innerHTML=`<i class="wxi" style="background-image:url(${wxIconURL(S.wx)})"></i><span><b>${W.full}</b>${msg} ${bon}</span>`;
  const wet=stormNow||['typhoon','monsoon','plum','rain','gale'].includes(S.wx);
  E.ofwrap.classList.toggle('rain',wet);E.ofwrap.classList.toggle('drizzle',wet&&!stormNow&&(S.wx==='plum'||S.wx==='rain'));E.ofwrap.classList.toggle('dust',S.wx==='dust');E.ofwrap.classList.toggle('snow',S.wx==='snow');
  const shut=siteShut(),closed=W.closed||stormNow||shut;E.wxClosed.hidden=!closed;
  if(closed)E.wxClosed.innerHTML=`<span>${shut?'採石場冬天休息，春天才會再開。':W.closed?`${W.full}天，今天先待在室內吧。`:'雷陣雨下得很大，今天的野外工作到此為止。'}</span><button class="btn" type="button" data-rest>收工，休息到明天</button>`;
}
function fieldBlocked(){const W=WX[S.wx];if(siteShut())return '採石場冬天休息，春天才會再開。';return W.closed?`今天${W.full}，野外太危險了。`:(W.pm&&dayProg()>=.5)?'雷雨來了，下午不能待在野外。可以收工，或去標本工坊整理標本。':null;}
/* 地震 */
// 同名的展品合併成一句，寫出件數，才看得出是一件還是好幾件
function quakeLines(broke,chip){
  const L=[],list=o=>{const ks=Object.keys(o);return ks.length===1?(o[ks[0]].length>1?`${o[ks[0]].length} 件「${ks[0]}」`:`「${ks[0]}」`):ks.map(k=>`「${k}」${o[k].length} 件`).join('、');};
  const bk=Object.keys(broke);
  if(bk.length){
    const all=[].concat(...bk.map(k=>broke[k])),tot=all.length,lost=all.filter(x=>!x).length;
    L.push(`${list(broke)}從展示櫃掉下來，${tot>1?'都':''}摔成兩半。`+
      (lost===0?`另一半${tot>1?'都':''}放到標本工坊了。`:lost===tot?`另一半${tot>1?'都':''}找不到地方放，只好丟了。`:`其中 ${lost} 件的另一半找不到地方放，只好丟了；其他的另一半放到標本工坊了。`));
  }
  const ck=Object.keys(chip);
  if(ck.length){
    const ns=[].concat(...ck.map(k=>chip[k]));
    L.push(`${list(chip)}從展示櫃掉下來，${ns.length>1?'都':''}摔出缺角（品相${ns.length>1?'分別':''} ${ns.map(n=>'-'+n).join('、')}）。`);
  }
  return L;
}
function quake(quiet){
  S.quakeAt=null;const out=[];
  if(!quiet&&S.site&&S.outcrop&&S.region==='tw'){
    const oc=S.outcrop,left=oc.cells.map((c,i)=>c.broken?-1:i).filter(i=>i>=0);let n=Math.min(left.length,rint(2,4)),got=0;
    for(let k=0;k<n;k++){const i=left.splice(rint(0,left.length-1),1)[0],cell=oc.cells[i],L=SITES[oc.site].rows[cell.r];cell.broken=true;cell.hp=0;
      if(rnd()<.5&&S.box.length<boxCap()){S.box.push({t:'rock',rk:L.rk,hid:roll(L.con),src:oc.site,row:cell.r});got++;}}
    if(n)out.push(`露頭崩下了 ${n} 塊岩石${got?`，有 ${got} 塊滾進了你的標本箱`:''}。`);
  }
  if(!S.upg.quake){
    const broke={},chip={};
    S.cases.forEach((c,ci)=>{
      if(!c||rnd()>=.2)return;const d=SPEC[c.id];
      if(d.proc==='prep'&&c.st==='ok'){c.st='frag';c.q=Math.max(10,c.q-rint(3,8));c.pair=++S.pairN;const tw=Object.assign({},c);tw.st='frag';
        (broke[d.name]=broke[d.name]||[]).push(placeItem(tw,null));}
      else{const n=rint(5,15);c.q=Math.max(5,c.q-n);(chip[d.name]=chip[d.name]||[]).push(n);}
    });
    out.push(...quakeLines(broke,chip));
  }
  const msg=`地震！${out.length?out.join(''):'還好，沒有東西損壞。'}`;
  if(quiet){S.cardNotes.push({t:(S.region==='tw'?'昨天發生了地震。':'昨天台灣發生了地震。')+(out.length?out.join(''):'還好沒有東西損壞。'),c:out.length?'warn':''});return;}
  if(S.region!=='tw'){narrate('台灣那邊傳來消息：發生了地震。'+(out.length?out.join(''):'博物館沒有東西損壞。'));toast('台灣發生地震');renderCases();renderGrid();renderBox();save();return;}
  quakeSound();E.app.classList.remove('quaking');void E.app.offsetWidth;E.app.classList.add('quaking');setTimeout(()=>E.app.classList.remove('quaking'),1300);
  noise(1.3,.4,110);tone(48,1.3,'sawtooth',.06);
  narrate(msg);toast('地震！');
  renderField();renderCases();renderGrid();renderInfo();renderBox();save();
}
/* 隨機事件 */
const DONATE=['shell','oyster','snail','quartz_tw','garnet','urchin_tw','sanddollar'];
function pickEvent(){
  const r=rnd();
  if(r<.65){
    const ok=S.cases.map((c,ci)=>c&&c.cert!=='fake'?ci:-1).filter(ci=>ci>=0);if(!ok.length)return null;
    const ci=pick(ok),c=S.cases[ci],d=SPEC[c.id];
    if(c.fake||c.comp){c.cert='fake';S.rep=Math.max(0,S.rep-8);return{type:'collector',exposed:true,name:d.name,label:fakeLabel(c)};}
    if(d.res)return null;
    return{type:'collector',ci,id:c.id,name:d.name,offer:Math.max(500,Math.round(valOf(c)*(1.6+rnd()*1.4)/100)*100)};
  }
  const sid=pick(DONATE);if(!placeItem({t:'spec',id:sid,st:'raw',q:rint(40,85),cert:'real',fake:false,comp:false,src:'gift'},null))return null;
  return{type:'gift',name:SPEC[sid].name};
}
function resolvePress(){skXP('biz',5);
  const sus=S.cases.filter(c=>c&&(c.fake||c.comp)&&c.cert!=='fake'),real=shownAll().filter(isReal).length;
  if(sus.length&&rnd()<.45){const c=pick(sus);c.cert='fake';S.rep=Math.max(0,S.rep-12);S.cardNotes.push({t:`記者的報導標題是：「新博物館展出假標本？」被點名的是「${SPEC[c.id].name}」。口碑下降了。`,c:'warn'});}
  else if(real>=5&&!shownAll().some(c=>c.cert===null)){S.rep=clamp(S.rep+10,0,100);S.pressBoost=S.day+7;S.cardNotes.push({t:'地方報刊出了一篇很正面的報導，口碑 +10。接下來一週，訪客會多一些。',c:'good'});}
  else{const g=real>=3?8:3;S.rep=clamp(S.rep+g,0,100);S.cardNotes.push({t:`地方報刊出了採訪，口碑 +${g}。`,c:'good'});}
}
/* 早晨過場 */
let dayOpen=false,wxAnim=0;
function showDayCard(){
  S.cardPending=false;dayOpen=true;const W=WX[S.wx];
  E.dayDate.textContent=`${dateTxt(S.day)} · ${WD[wd()]} · ${S.site?SITES[S.site].short:((REG[S.region]||{}).mk||REG.mm.mk).title}`;
  E.dayH.textContent=S.day===1?'開幕的第一天':((yrToday().find(e=>!e.show&&dayInSeason(S.day)===e.d)||{}).name||'新的一天');
  E.wxName.textContent=W.full;E.wxDesc.textContent=W.desc;
  const li=[];
  if(S.lastV!=null)li.push({t:`昨天：${S.lastV} 位訪客${S.lastGrp?`（含校外教學 ${S.lastGrp} 人）`:''}，${incTxt()}${S.lastShop?`，網路商店 ${nt(S.lastShop)}`:''}${S.lastC?`，支出 ${nt(S.lastC)}`:''}。`});
  if(S.lastLost)li.push({t:`昨天提早收工，博物館也提早閉館，少了 ${S.lastLost} 位訪客。`,c:'warn'});
  if(S.region!=='tw')li.push({t:`台灣（博物館）今天${WX[S.wxHome].full}。${S.wxHome==='typhoon'?'博物館幾乎不會有人來。':WX[S.wxHome].vis>1?'來參觀的人會多一點。':WX[S.wxHome].vis<1?'來參觀的人會少一點。':''}`,c:S.wxHome==='typhoon'?'warn':''});
  if(S.bonus>1)li.push({t:S.region==='uk'?(S.bonus>=1.8?'昨天的暴風雨讓懸崖又崩了一些，海灘上多了新的岩塊。今天收穫大增。':'昨天的雨讓懸崖滑下一些泥，海灘上多了新的岩塊。今天收穫增加。'):S.bonus>=1.8?'颱風帶來的大水沖刷了河床和海岸，翻出不少新東西。今天收穫大增。':'昨天的雨把岩面洗乾淨了，化石的輪廓比較明顯。今天收穫增加。',c:'good'});
  li.push({t:S.day===1?`今天的體力有 ${S.stamCap} 點。從地表開始往下挖吧。`:(S.site?'露頭換了一片新的，':'')+`體力恢復了（今天 ${S.stamCap} 點）。`});
  if(unl('market')&&S.region==='tw'&&[5,6].includes(wd())&&!W.mkClosed)li.push({t:'今天是週末，建國假日玉市有開。'});
  S.cardNotes.slice(-6).forEach(n=>li.push(n));S.cardNotes=[];
  E.dayList.innerHTML=li.map(n=>`<li${n.c?` class="${n.c}"`:''}>${n.t}</li>`).join('');
  renderDayEv();renderDayRem();{const y=document.getElementById('dayYr');if(y){y.innerHTML=yrAskHTML();y.hidden=!y.innerHTML;}}
  E.dayov.hidden=false;E.dayGo.focus();
  if(S.sound){tone(523,.12,'sine',.06);tone(659,.12,'sine',.06,.12);tone(784,.2,'sine',.06,.24);}
  const x=E.wxIcon.getContext('2d');let f=0;cancelAnimationFrame(wxAnim);
  const loop=()=>{if(!dayOpen)return;drawWx(x,S.wx,f++);wxAnim=requestAnimationFrame(loop);};loop();
}
function renderDayRem(){
  const el=E.dayRem;if(!el)return;if(!unlEx()){el.hidden=true;el.innerHTML='';return;}const up=exUpcoming();let h='';
  if(up.start-S.day===3){
    if(S.ex&&S.ex.k===up.k&&S.ex.st==='signed'){const e=EXH_BY[S.ex.id],miss=exReq(e).filter(r=>r.v<r.n);
      h=`${icn('r_ex','rqi')}<div><b>特展提醒</b><span>再三天（${dayName(up.start)}）「${e.name}」就要開幕了。${miss.length?`還差${miss.map(r=>r.bool?r.s:`${r.s}（現在 ${r.v}）`).join('、')}。`:'需要的展品都已經在展示櫃裡了。'}</span></div>`;}
    else if(!(S.ex&&S.ex.st==='on')){const o=exOptions(up.k);
      h=`${icn('r_ex','rqi')}<div><b>特展提醒</b><span>再三天（${dayName(up.start)}）就是下一檔特展的檔期，這次有「${o.map(e=>e.name).join('」和「')}」可以辦。博物館那邊還在等你決定要不要報名。</span></div>`;}
  }
  el.innerHTML=h;el.hidden=!h;
}
function renderDayEv(){
  const ev=S.ev;if(!ev||ev.done){E.dayEv.hidden=true;E.dayEv.innerHTML='';return;}
  let h='';
  if(ev.type==='school')h=`<b>今日事件</b><span>附近國小今天有校外教學，會有 ${ev.n} 位小朋友來參觀。${ev.want?`他們最想看${SETS[ev.want].name}，目前展出 ${themeCount(ev.want)} 件。`:''}</span>`;
  else if(ev.type==='press')h=`<b>今日事件</b><span>地方報的記者今天會來採訪，傍晚看完展覽。${prepHint({type:'press'})}</span>`;
  else if(ev.type==='gift')h=`<b>今日事件</b><span>一位退休的老師捐了一件舊收藏：${ev.name}。已經放進標本工坊了。</span>`;
  else if(ev.type==='collector'&&ev.exposed)h=`<b>今日事件</b><span>一位收藏家來看展，在「${ev.name}」前停下來，說這是${ev.label}，搖搖頭走了。口碑下降了。</span>`;
  else if(ev.type==='collector')h=`<b>今日事件</b><span>一位收藏家想用 ${nt(ev.offer)} 買下展出中的「${ev.name}」。現在不想決定的話，今天之內都可以到博物館回覆他。</span><div class="acts"><button class="btn primary" type="button" data-ev="sell">賣給他</button><button class="btn" type="button" data-ev="keep">不賣</button></div>`;
  E.dayEv.innerHTML=h;E.dayEv.hidden=!h;
}
function closeDayCard(){dayOpen=false;cancelAnimationFrame(wxAnim);E.dayov.hidden=true;if(S.ev&&S.ev.type!=='collector'||S.ev&&S.ev.exposed)S.ev.done=true;
  if(offerPending())narrate('收藏家還在館裡等你的答覆。到博物館可以回覆他，今天結束前都有效。');
  renderOffer();renderWx();hud(now());save();if(S.view==='museum')setTimeout(hallCollector,800);}
function evChoice(a){
  const ev=S.ev;if(!ev||ev.type!=='collector'||ev.done)return;ev.done=true;
  const c=S.cases[ev.ci];let msg;
  if(a==='sell'&&c&&c.id===ev.id){ev.sold=true;S.cases[ev.ci]=null;S.money+=ev.offer;sfx.coin();msg=`成交，收到 ${nt(ev.offer)}。展示櫃空出了一格。`;renderCases();}
  else if(a==='sell')msg='那件展品已經不在展示櫃裡了，收藏家只好離開。';
  else msg='你婉拒了。收藏家說，改天再來看看。';
  if(dayOpen)E.dayEv.innerHTML=`<b>今日事件</b><span>${msg}</span>`;else toast(msg);
  renderOffer();hud(now());save();
}
function offerPending(){const ev=S.ev;return !!(ev&&ev.type==='collector'&&!ev.done&&!ev.exposed);}
function renderOffer(){
  yrAskMuseum();if(!E.offer)return;const on=offerPending();E.offer.hidden=!on;E.musDot.hidden=!(on||commReady()||cerPending());
  if(on)E.offer.innerHTML=`<b>收藏家在等你的答覆</b><span>他想用 ${nt(S.ev.offer)} 買下展出中的「${S.ev.name}」。今天結束前都可以回覆。</span><div class="acts"><button class="btn primary" type="button" data-ev="sell">賣給他</button><button class="btn" type="button" data-ev="keep">不賣</button></div>`;
}

