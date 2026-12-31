/* ================= 時間、訪客與口碑 ================= */
function poisson(l){if(l<=0)return 0;if(l>30)return Math.max(0,Math.round(l+Math.sqrt(l)*(rnd()+rnd()+rnd()-1.5)*2));let L=Math.exp(-l),k=0,p=1;do{k++;p*=rnd();}while(p>L);return k-1;}
function startDay(){
  // 在國外每天要付住宿費；付不出來就搭最早的班機回台灣（機票含回程）
  let stay=0;const RG=REG[S.region];
  if(S.region!=='tw'&&RG&&RG.stay){if(S.money>=RG.stay){S.money-=RG.stay;stay=RG.stay;S.cardNotes.push({t:`付了${RG.name}的住宿費 ${nt(RG.stay)}。`});}
    else{S.cardNotes.push({t:`經費不夠付${RG.name}的住宿費，只好搭最早的班機回台灣。`,c:'warn'});S.region='tw';S.site='dahan';S.outcrop=null;}}
  // 開幕第一天一定是晴天
  const se=seasonOf(S.day);S.wx=S.day===1?'sun':pickW((WX_TBL[S.region]||WX_TBL.tw)[se]);const W=WX[S.wx];
  S.wxHome=S.region==='tw'?S.wx:pickW(WX_TBL.tw[se]);const WH=WX[S.wxHome];
  if(dayInSeason(S.day)===1&&S.day>1){if(se===0)S.cardNotes.push({t:`第 ${yearOf(S.day)} 年開始了。`,c:'good'});S.cardNotes.push({t:SEASON_NOTE[se],c:'good'});}
  S.bonus=1;if(S.region==='tw'&&S.wxPrevReg==='tw'){if(S.wxPrev==='storm')S.bonus=1.3;else if(S.wxPrev==='plum'||S.wxPrev==='rain')S.bonus=1.2;else if(S.wxPrev==='typhoon')S.bonus=1.8;}
  else if(S.region==='uk'&&S.wxPrevReg==='uk'){if(S.wxPrev==='gale')S.bonus=1.8;else if(S.wxPrev==='rain')S.bonus=1.2;}
  if(S.site&&siteShut())S.cardNotes.push({t:'採石場冬天休息，春天才會再開；Eichstätt 的博物館商店也一樣。今天可以先回台灣。',c:'warn'});
  S.stamCap=Math.max(5,stamMax()+W.stam);S.stam=S.stamCap;S.ocLeft=ocMax();S.fever=0;
  if(S.site)S.outcrop=newOutcrop(S.site);
  scheduleAhead();exMorning();yrMorning();
  const n=poisson(lambda()*WH.vis);S.arr=Array.from({length:n},()=>rnd()*DAY).sort((a,b)=>a-b);
  S.todayV=0;S.todayM=0;S.todayDon=0;S.todayPx=null;S.todayCost=stay;refreshMarket();
  S.quakeAt=S.day>=3&&rnd()<.12?rint(DAY*.15,DAY*.85):null;
  S.ev=null;S.todayGrp=0;
  // 行事曆上排好的校外教學、採訪（颱風天取消）
  const ce=(S.cal||[]).find(e=>e.d===S.day);
  if(ce){if(S.wxHome==='typhoon')S.cardNotes.push({t:ce.type==='school'?'颱風天，原本排定的校外教學取消了。':'颱風天，記者改天再來。',c:'warn'});
    else if(ce.type==='school'){const at=DAY*(.12+rnd()*.4);for(let k=0;k<ce.n;k++)S.arr.push(at+k*DAY*.004);S.arr.sort((a,b)=>a-b);S.todayGrp=ce.n;S.ev={type:'school',n:ce.n,want:ce.want,at};}
    else S.ev={type:'press'};}
  if(!S.ev&&S.day>1&&unl('market')&&S.region==='tw'&&S.wxHome!=='typhoon'&&(S.lastOpen==null||S.lastOpen>=.5)&&rnd()<.25)S.ev=pickEvent();
  if(S.bonusV===S.day){for(let k=0;k<5;k++)S.arr.push(rnd()*DAY*.7);S.arr.sort((a,b)=>a-b);S.cardNotes.push({t:'小柚的同學和家人今天會來看展。',c:'good'});}
  aucMorning();pkMorning();commMorning();novMorning();if(!storyStep(true))pstMorning();
  payWages();processClaims();
  S.shop.forEach(l=>rollSale(l,1,0));S.todayShop=0;
  S.cardPending=true;if(S.cardNotes.length>12)S.cardNotes=S.cardNotes.slice(-12);
}
// 昨天的收入：門票（每人多少）和捐款箱分開寫
const incTxt=()=>{const don=S.lastDon||0,tk=Math.max(0,(S.lastM||0)-don);return `門票 ${nt(tk)}${S.lastPx>0&&S.lastV?`（每人 ${nt(S.lastPx)}）`:''}${don?`、捐款箱 ${nt(don)}`:''}`;};
function visitor(quiet){
  S.todayV++;S.bestDay=Math.max(S.bestDay,S.todayV);S.stats.visitors++;
  // 門票照當下的星級算；大約每 7 位訪客有 1 位會順手往捐款箱投 NT$20–100
  const px=ticketPrice(),don=rnd()<.15?Math.round(rint(2,10)*10*modM('don')):0,m=px+don;
  S.money+=m;S.todayM+=m;S.todayDon=(S.todayDon||0)+don;S.todayPx=S.todayPx==null?px:(S.todayPx===px?px:-1);S.stats.earned+=m;
  if(!quiet){if(S.cases.some(Boolean))narrateOnce('firstVisitor',LINES.firstVisitor);if(HALL.on)hallVisitor();else visitorLine();}
}
function endDay(quiet){
  const of=S.openFrac==null?1:clamp(S.openFrac,0,1);
  if(S.quakeAt!=null)quake(true);
  if(S.ev&&S.ev.type==='press'){if(of>=.75)resolvePress();else S.cardNotes.push({t:'記者傍晚來的時候，博物館已經關門了，採訪沒做成。'});}
  if(S.ev&&S.ev.type==='school'&&S.ev.want){
    if(of<.6)S.cardNotes.push({t:'校外教學到的時候，博物館已經關門了。'});
    else{const c=themeCount(S.ev.want),nm=SETS[S.ev.want].name;skXP('biz',2+2*Math.min(2,c));
      if(c>=2){const g=S.ev.n*150;S.rep=clamp(S.rep+3,0,100);S.money+=g;S.stats.earned+=g;S.cardNotes.push({t:`校外教學的小朋友看到了${nm}，老師很滿意，學校捐了 ${nt(g)}，口碑 +3。`,c:'good'});}
      else if(c===1){S.rep=clamp(S.rep+2,0,100);S.cardNotes.push({t:`小朋友只看到一件${nm}，覺得不太夠看。口碑 +2。`});}
      else{S.rep=clamp(S.rep+1,0,100);S.cardNotes.push({t:`小朋友最想看的${nm}沒有展出，有點失望。口碑 +1。`,c:'warn'});}}}
  exEvening();yrEvening(of);skXP('biz',Math.min(12,S.todayV/5)*of);
  S.shop.slice().forEach(l=>{if(l.at!=null)sellListing(l,true);});
  if(S.ev&&S.ev.type==='collector'&&!S.ev.done&&!S.ev.exposed)S.cardNotes.push({t:'想買展品的收藏家等不到你的答覆，先離開了。'});
  S.lastShop=S.todayShop;
  S.lastV=S.todayV;S.lastM=S.todayM;S.lastDon=S.todayDon||0;S.lastPx=S.todayPx;S.lastC=S.todayCost;S.lastGrp=S.todayGrp||0;S.lastLost=S.lostV||0;S.lastOpen=of;
  const A=appealSum(),target=clamp(5+2*A+1.5*speciesShown()+wingRep(),0,100);
  S.rep=clamp(S.rep+(target-S.rep)*.07*of*(target>S.rep?modM('repRate'):1),0,100);
  starCheck();
  let ex=0;
  S.cases.forEach(c=>{
    if(c&&(c.fake||c.comp)&&c.cert!=='fake'&&rnd()<Math.min(.4,.04+S.todayV*.006)){
      c.cert='fake';S.rep=Math.max(0,S.rep-15);ex++;
      if(!quiet){sfx.bad();narrate(c.comp?`一位做化石修復的訪客指著「${SPEC[c.id].name}」說：「這兩半不是同一隻。」口碑下降了。`:`一位退休的地質系教授在「${SPEC[c.id].name}」前站了很久。他轉頭說：「這是${fakeLabel(c)}。」口碑下降了。`);}
    }
  });
  if(ex)S.cardNotes.push({t:`昨天有 ${ex} 件展品被訪客認出是假的，口碑下降了。`,c:'warn'});
  commEvening();aucEvening();
  S.wxPrev=S.wx;S.wxPrevReg=S.region;S.ev=null;S.openFrac=null;S.lostV=0;
  S.day++;
  return ex;
}
function advanceTime(t){
  let days=0,v0=S.stats.visitors,m0=S.stats.earned,ex=0;
  while(t-S.dayStart>=DAY){
    const quiet=t-S.dayStart>=2*DAY;
    while(S.arr.length){S.arr.shift();visitor(quiet);}
    ex+=endDay(quiet);S.dayStart+=DAY;startDay();days++;
    if(days>=OFFLINE_MAX){const skip=Math.floor((t-S.dayStart)/DAY);if(skip>0){S.day+=skip;S.dayStart+=skip*DAY;startDay();}break;}
  }
  while(S.arr.length&&t-S.dayStart>=S.arr[0]){S.arr.shift();visitor(false);}
  if(days){
    hallReset();renderComm();novRetry();
    renderCases();renderMarket();renderOcBtn();renderField();renderGrid();renderBox();renderOps();renderShopAll();renderOffer();
    if(days>1)toast(`過了 ${days} 天：${S.stats.visitors-v0} 位訪客，收入 <span class="g">${nt(S.stats.earned-m0)}</span>${ex?`，有 ${ex} 件展品被認出是假的`:''}`);
  }
}
function renderOcBtn(){
  E.newOc.textContent=`換一片露頭（今天還能換 ${S.ocLeft} 次）`;E.newOc.disabled=!S.site||S.ocLeft<=0;
}
function rest(){
  if(!canRest())return;const t=now(),el=Math.max(0,t-S.dayStart),left=DAY-el;if(left<=0)return;
  // 跳過的時間不算營業：還沒進場的訪客不會來，網路商店今天剩下的訂單也不會出現
  S.lostV=S.arr.filter(a=>a>el).length;S.arr=S.arr.filter(a=>a<=el);
  S.shop.forEach(l=>{if(l.at!=null&&l.at>el)l.at=null;});
  S.openFrac=el/DAY;S.dayStart-=left;
  S.grid.forEach(it=>{if(it&&it.st==='busy'&&it.job)it.job.until-=left;});S.bigs.forEach(b=>{if(b.st==='busy'&&!b.paused)b.until-=left;});
  advanceTime(t);jobs(t);
  narrateOnce('restClose',LINES.restClose.replace('{shop}',unl('shop')?'，網路商店今天也不會再有人下單':''));sfx.take();
  renderField();renderOcBtn();hud(now());save();
}
function jobs(t){
  let done=false;
  for(let guard=0;guard<500;guard++){
    let bi=-1,bu=Infinity;
    S.grid.forEach((it,i)=>{if(it&&it.st==='busy'&&it.job&&it.job.until<=t&&it.job.until<bu){bu=it.job.until;bi=i;}});
    if(bi<0)break;
    const tid=S.grid[bi].job.kind==='tech'?S.grid[bi].job.tech:null;
    finishJob(bi);done=true;
    if(tid!=null&&S.techs.some(tc=>tc.id===tid))techAssign(tid,bu);
  }
  S.techs.forEach(tc=>{if(!techBusy(tc.id)&&techAssign(tc.id,t))done=true;});
  if(done){renderGrid();renderInfo();renderStaff();save();}else updateBusy(t);
}
