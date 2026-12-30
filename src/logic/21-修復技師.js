/* ===== 修復技師 ===== */
const WAGE=2000,TECH_MAX=2,TECH_RISK=.08;
const techBusy=id=>S.grid.some(it=>it&&it.st==='busy'&&it.job&&it.job.kind==='tech'&&it.job.tech===id);
function techCand(){
  let best=-1,bp=0;
  S.grid.forEach((it,i)=>{if(!it||it.t!=='spec'||it.st!=='raw')return;const d=SPEC[it.id];if(d.res)return;
    let p=0;if(d.proc==='clean')p=it.toTech?3:1;else if(d.proc==='prep'){if(it.toTech)p=3;else if(tierOf(it.id)<=2)p=2;}
    if(p>bp){bp=p;best=i;}});
  return best;
}
function techAssign(id,start){
  const i=techCand();if(i<0)return false;const it=S.grid[i],d=SPEC[it.id];
  const dur=Math.round((d.proc==='clean'?5000:d.size==='l'?30000:20000)*modM('techTime'));
  it.st='busy';it.job={kind:'tech',tech:id,until:start+dur,dur};delete it.toTech;return true;
}
function techCancel(id){S.grid.forEach(it=>{if(it&&it.st==='busy'&&it.job&&it.job.kind==='tech'&&it.job.tech===id){it.st='raw';delete it.job;}});}
function hireTech(){
  if(S.techs.filter(tc=>!tc.leave).length>=TECH_MAX)return;if(S.money<WAGE){sfx.deny();toast(`經費不夠，需要 ${nt(WAGE)}。`);return;}
  S.money-=WAGE;S.todayCost+=WAGE;S.techs.push({id:++S.techN});sfx.coin();
  narrateOnce('tech',LINES.tech);toast(`雇用了一位修復技師，今天的日薪 <span class="g">${nt(WAGE)}</span> 已付。`);
  jobs(now());renderStaff();renderOps();hud(now());save();
}
function fireTech(id){
  const tc=S.techs.find(x=>x.id===id);if(!tc)return;tc.leave=!tc.leave;
  toast(tc.leave?'說好了：技師今天會把工作做完，明天起就不來了。':'技師會繼續留下來。');
  renderStaff();renderOps();save();
}
function payWages(){
  if(!S.techs.length)return;let quit=0,left=0;const keep=[];
  S.techs.forEach(tc=>{if(tc.leave){left++;S.grid.forEach(it=>{if(it&&it.st==='busy'&&it.job&&it.job.kind==='tech'&&it.job.tech===tc.id)it.job.last=true;});return;}
    if(S.money>=WAGE){S.money-=WAGE;S.todayCost+=WAGE;keep.push(tc);}else{techCancel(tc.id);quit++;}});
  S.techs=keep;if(keep.length)S.cardNotes.push({t:`付了技師的日薪 ${nt(WAGE*keep.length)}。`});if(quit)S.cardNotes.push({t:`經費不夠付日薪，${quit} 位技師離職了。`,c:'warn'});if(left)S.cardNotes.push({t:`${left} 位技師昨天做完最後一天，今天起不再來了。`});
}
function techLine(id,t){
  const it=S.grid.find(x=>x&&x.st==='busy'&&x.job&&x.job.kind==='tech'&&x.job.tech===id);
  if(!it)return '閒置中，等工作台上有可以處理的標本。';
  return `正在${SPEC[it.id].proc==='clean'?'清洗':'清修'}：${dxN(it)}，還要 ${Math.max(0,Math.ceil((it.job.until-t)/1000))} 秒`;
}
function renderStaff(){
  if(!E.staff)return;
  if(E.staffWage){const stay=S.techs.filter(tc=>!tc.leave).length;E.staffWage.hidden=!stay;E.staffWage.textContent=`技師日薪共 ${nt(WAGE*stay)}，每天早上從經費扣除。`;}const t=now();
  let h=S.techs.map((tc,k)=>`<div class="up">${upIcon('tech')}<div><b>修復技師 ${k+1}${tc.leave?'<small class="lastday">今天是最後一天</small>':''}</b><div class="d" data-tk="${tc.id}">${techLine(tc.id,t)}</div></div><button class="btn" type="button" data-fire="${tc.id}">${tc.leave?'請他留下':'解雇'}</button></div>`).join('');
  if(S.techs.filter(tc=>!tc.leave).length<TECH_MAX)h+=`<div class="up">${upIcon('hire')}<div><b>雇用修復技師</b><div class="d">日薪 ${nt(WAGE)}，每天早上付。會自動清修普通和少見的化石（損壞率 8%）、清洗礦物（5%）。稀有的標本會等你交代。</div></div><button class="btn" type="button" data-hire${S.money<WAGE?' disabled':''}>${nt(WAGE)}</button></div>`;
  E.staff.innerHTML=h;
}
function staffTick(t){
  if(!E.staff)return;
  E.staff.querySelectorAll('[data-tk]').forEach(el=>{const v=techLine(+el.dataset.tk,t);if(el.textContent!==v)el.textContent=v;});
  const hb=E.staff.querySelector('[data-hire]');if(hb){const dis=S.money<WAGE;if(hb.disabled!==dis)hb.disabled=dis;}
}
function hud(t){
  E.money.textContent=S.money>=1e4?(S.money/1e4).toFixed(S.money>=1e6?0:1)+'萬':Math.floor(S.money).toLocaleString('zh-TW');
  const dk=`<span class="wxk">第${yearOf(S.day)}年 </span>${SEASONS[seasonOf(S.day)]}${dayInSeason(S.day)}日 ${WD[wd()]}<span class="wxk"> ${WX[S.wx].name}</span>`;if(E.dayK.innerHTML!==dk)E.dayK.innerHTML=dk;
  E.todayV.textContent=`${S.todayV} 人`;
  const w=`${dateTxt(S.day)} · ${S.site?SITES[S.site].short:((REG[S.region]||{}).mk||REG.mm.mk).title}`;if(E.where.textContent!==w)E.where.textContent=w;
  drawDayClock(t);
  E.rep.textContent=Math.floor(S.rep);E.repBar.style.width=S.rep+'%';
  const sk='★'+S.star;if(E.starK.textContent!==sk)E.starK.textContent=sk;const cs=!calSoon();if(E.calDot.hidden!==cs)E.calDot.hidden=cs;
  const mx=S.stamCap||stamMax();E.stam.textContent=`${S.stam}/${mx}`;E.stamBar.style.width=(S.stam/mx*100)+'%';
  E.stamStat.classList.toggle('out',S.stam<=0);
  const cr=canRest();document.querySelectorAll('[data-rest]').forEach(b=>{if(b.disabled===cr)b.disabled=!cr;});
}
function renderQuest(){
  const q=curQuest();
  E.questText.textContent=q?q.t+(q.p?`（${q.p()}）`:''):'所有任務都完成了。博物館會繼續開著。';
  E.questReward.textContent=q?(q.rt||`補助 ${nt(q.r)}`):'';
}
function checkQuests(){
  for(let g=0;g<30;g++){
    const q=curQuest();if(!q||!q.ok())break;
    S.qdone[q.id]=1;if(q.r){S.money+=q.r;sfx.coin();toast(`任務完成：${q.t}　補助 <span class="g">+${nt(q.r)}</span>`);}else toast(`任務完成：${q.t}`);save();
  }
  renderQuest();
}
let lastDay=0;
function tick(){inTick=true;try{tickBody();}finally{inTick=false;}}
let lastStarChk=0,lastUnlChk=0;
function tickBody(){
  if(lockTick())return;
  ambUpdate();
  const t=now(),dt0=t-lastT;
  if(dayOpen&&dt0>0&&dt0<5000){S.dayStart+=dt0;S.grid.forEach(it=>{if(it&&it.st==='busy'&&it.job)it.job.until+=dt0;});S.bigs.forEach(b=>{if(b.st==='busy')b.until+=dt0;});}
  if(!document.hidden)S.stats.playMs+=Math.min(dt0,1000);lastT=t;
  advanceTime(t);
  if(!dayOpen&&S.quakeAt!=null&&t-S.dayStart>=S.quakeAt)quake(false);
  const pm=dayProg()>=.5;if(pm!==lastPm){lastPm=pm;renderWx();if(pm&&WX[S.wx].pm&&S.rainDay!==S.day&&!dayOpen){S.rainDay=S.day;narrate('轟隆一聲，午後雷陣雨下來了。野外今天只能到這裡。');}}
  if(S.cardPending&&!dayOpen&&E.ov.hidden)showDayCard();jobs(t);hud(t);checkQuests();shopState();
  if(Math.abs(t-lastUnlChk)>1000){lastUnlChk=t;checkUnlocks();storyStep(false);noteCheck();renderBookBtn();npcShowNext();if(S.ev&&S.ev.type==='press'&&!S.ev.hallDone&&dayProg()>.76&&S.view==='museum'&&!hallShut()){S.ev.hallDone=true;hallPress();}}
  if(S.day!==lastDay){lastDay=S.day;renderOps();renderStaff();}
  staffTick(t);if(!dayOpen)shopTick(t);
  bigTick(t);if(!dayOpen&&Math.abs(t-lastStarChk)>3000){lastStarChk=t;starCheck();}
  if(t-lastSave>5000)save();
}

/* ================= 圖鑑 ================= */
/* 化石的研究進度（Wei 2026/12/30）：還沒開圖鑑的化石，名字和說明都是「？？？」；
   清修完開圖鑑，同一種才顯示名字；同一種清修越多件，說明展開越多，100% 給獎勵。
   一件標本只算一次：處理好、而且確定是真品（自己採的，或送鑑定）。自己修、交給技師、送專業都算。
   S.dxn 每種研究過幾件、S.dxd 拿過 100% 獎勵的、S.dxo 舊存檔就開過圖鑑的（說明保持全部看得到）。 */
const DXU='？？？',DX_NEED=[0,5,4,3,2],DX_PAY=[0,1000,2000,4000,8000];
const dxOn=id=>{const d=SPEC[id];return !!d&&d.cat==='化石'&&!d.nodex;};
const dxTold=it=>!SITES[it.src];                       // 別人賣的、送的：對方說了是什麼，只是還沒確認
const dxHid=it=>dxOn(it.id)&&!S.dex[it.id]&&it.cert!=='fake';
function dxN(it,short){const d=SPEC[it.id],n=(short&&d.sn)||d.name;return !dxHid(it)?n:dxTold(it)?n+'？':DXU;}
const dxCache={};
// 說明一句一段；分類也算一段，排在第一句後面，所以第一件清修完一定看得到一句說明
function dxUnits(id){
  if(dxCache[id])return dxCache[id];
  const U=(SPEC[id].desc.match(/[^。；！？]+[。；！？]?[」）]*/g)||[]).map(t=>({t}));if(SPEC[id].tax)U.splice(1,0,{tax:SPEC[id].tax});return dxCache[id]=U;
}
const dxNeed=id=>SPEC[id].res||BIGART[id]?1:Math.min(DX_NEED[tierOf(id)],dxUnits(id).length);
const dxCnt=id=>Math.min(dxNeed(id),(S.dxn||{})[id]||0);
const dxPct=id=>Math.round(dxCnt(id)/dxNeed(id)*100);
const dxFull=id=>!dxOn(id)||!!(S.dxo||{})[id]||dxCnt(id)>=dxNeed(id);
const dxPerk=id=>!SPEC[id].res&&!BIGART[id];
const dxRisk=id=>dxOn(id)&&dxPerk(id)&&(S.dxd||{})[id]?.5:1;
const dxGift=id=>`補助 ${nt(DX_PAY[tierOf(id)])}${dxPerk(id)?`，之後${SPEC[id].proc==='clean'?'清洗':'清修'}這種化石，弄壞的機率減半`:''}`;
function dxPay(id){S.dxd[id]=1;S.money+=DX_PAY[tierOf(id)];S.cardNotes.push({t:`「${SPEC[id].name}」的圖鑑說明 100%。${dxGift(id)}。`,c:'good'});}
function dxStudy(it){
  const id=it.id;if(!dxOn(id)||it.dx)return;it.dx=1;const a=dxCnt(id),need=dxNeed(id);S.dxn[id]=(S.dxn[id]||0)+1;
  if(S.dxd[id]||a>=need)return;
  if(dxCnt(id)>=need){dxPay(id);sfx.fever();toast(`「${SPEC[id].name}」的圖鑑說明 <b>100%</b>！${dxGift(id)}`);}
  else if(a)toast(`「${SPEC[id].name}」的圖鑑說明 ${Math.round(a/need*100)}% → <b>${dxPct(id)}%</b>`);
}
// 說明文字：還沒展開的句子用「？？？」
function dxText(id){
  const U=dxUnits(id),n=dxFull(id)?U.length:Math.max(1,Math.floor(U.length*dxCnt(id)/dxNeed(id)));
  let tax='',h='';U.forEach((u,k)=>{const on=k<n;if(u.tax!=null)tax=`<p class="tax">${on?u.tax:DXU}</p>`;else h+=on?u.t:`<span class="dxq">${DXU}</span>`;});
  return `${tax}<p>${h}</p>`;
}
function dxBar(id){
  const p=dxPct(id),left=dxNeed(id)-dxCnt(id);
  return `<div class="dxp"><div class="meter" role="img" aria-label="圖鑑說明 ${p}%"><i style="width:${p}%"></i></div><b class="num">${p}%</b></div><p class="dxr">${p>=100?`研究完成${dxPerk(id)?`：${SPEC[id].proc==='clean'?'清洗':'清修'}這種化石，弄壞的機率減半`:''}`:`再處理 ${left} 件到 100%：${dxGift(id)}`}</p>`;
}
function dxInfo(it){
  const d=SPEC[it.id];if(!dxOn(it.id))return `<p>${d.desc}</p>`;
  if(S.dex[it.id])return dxText(it.id)+dxBar(it.id);
  return `<p>${DXU}</p><p class="hint">${it.cert==='fake'?'這件是假的，沒辦法拿來研究。':dxTold(it)?(it.st==='raw'||it.st==='busy'?'別人是這麼說的，清修完才能確定。':'賣家是這麼說的。送鑑定確認是真品，才會開圖鑑。'):`還看不出是什麼。${d.proc==='clean'?'清洗':'清修'}完，圖鑑才會寫上名字和說明。`}</p>`;
}
function dxCard(id){
  const d=SPEC[id];
  if(!S.dex[id])return `<div class="dx"><div class="sw"><span class="unk">？</span></div><div><h4>${DXU}</h4><p>說明：${DXU}</p><p>線索：${d.find}</p></div></div>`;
  return `<div class="dx${dxCnt(id)>=dxNeed(id)?' full':''}"><div class="sw">${tileHTML({t:'spec',id,st:'ok',q:80,cert:'real'})}</div><div><h4>${d.name}${catTag(d)}</h4>${d.sci?`<p class="sciline">${sciHTML(d)}</p>`:''}${dxText(id)}${dxBar(id)}</div></div>`;
}
// 舊存檔：開過的圖鑑說明全部保留；進度從 1 件算起，補到 100% 一樣有獎勵。只要 1 件就滿的（大型骨架、犀牛），獎勵直接補發
function dxNorm(){
  const o=v=>v&&typeof v==='object'&&!Array.isArray(v),old=!o(S.dxn);
  ['dxn','dxd','dxo'].forEach(k=>{if(!o(S[k]))S[k]={};});
  if(!o(S.dex))S.dex={};if(!Array.isArray(S.cardNotes))S.cardNotes=[];
  if(old)Object.keys(S.dex).forEach(id=>{if(!S.dex[id]||!dxOn(id))return;S.dxn[id]=1;S.dxo[id]=1;if(dxNeed(id)<=1)dxPay(id);});
  Object.keys(S.dxn).forEach(id=>{const n=S.dxn[id];S.dxn[id]=typeof n==='number'&&isFinite(n)?Math.max(0,Math.floor(n)):0;});
}
function renderDex(){
  const RG=[];DEXG.forEach(g=>{let x=RG.find(e=>e.r===g.r);if(!x)RG.push(x={r:g.r,gs:[]});x.gs.push(g);});
  E.dexBody.innerHTML=RG.map(x=>{const all=x.gs.flatMap(g=>g.ids);return `<div class="dexg"><h3>${x.r}<small class="num">${all.filter(id=>S.dex[id]).length}/${all.length}</small></h3>${x.gs.map(g=>`<h4 class="dexc">${g.c}</h4><div class="dex">${g.ids.map(id=>{
    const d=SPEC[id],k=S.dex[id];if(dxOn(id))return dxCard(id);
    return `<div class="dx"><div class="sw">${k?tileHTML({t:'spec',id,st:'ok',q:80,cert:'real'}):'<span class="unk">？</span>'}</div><div><h4>${k?d.name:'？？？'}${k?catTag(d):''}</h4>${k&&d.sci?`<p class="sciline">${sciHTML(d)}</p>`:''}<p>${k?d.desc:'線索：'+d.find}</p></div></div>`;
  }).join('')}</div>`).join('')}</div>`;}).join('');
  const nv=novList();if(nv.length)E.dexBody.innerHTML+=`<div class="dexg"><h3>我們發表的新種<small class="num">${nv.length}</small></h3><div class="dex">${nv.map(id=>{const d=SPEC[id];return `<div class="dx"><div class="sw">${tileHTML({t:'spec',id,st:'ok',q:90,cert:'real'})}</div><div><h4>${d.name}</h4><p class="sciline">${sciHTML(d)}</p><p>${d.desc}</p></div></div>`;}).join('')}</div></div>`;
  E.dexTitleCount.textContent=`${dexCount()}/${DEX.length}`;E.dexTitleCount.hidden=v80Book();
}
let lastFocus=null;
function openModal(m){lastFocus=document.activeElement;m.hidden=false;const c=m.querySelector('[data-close]');if(c)c.focus();}
function closeModal(m){m.hidden=true;if(lastFocus&&lastFocus.focus)lastFocus.focus();}

