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
  return `正在清修：${dxN(it)}，還要 ${Math.max(0,Math.ceil((it.job.until-t)/1000))} 秒`;
}
function renderStaff(){
  if(!E.staff)return;
  if(E.staffWage){const stay=S.techs.filter(tc=>!tc.leave).length;E.staffWage.hidden=!stay;E.staffWage.textContent=`技師日薪共 ${nt(WAGE*stay)}，每天早上從經費扣除。`;}const t=now();
  let h=S.techs.map((tc,k)=>`<div class="up">${upIcon('tech')}<div><b>修復技師 ${k+1}${tc.leave?'<small class="lastday">今天是最後一天</small>':''}</b><div class="d" data-tk="${tc.id}">${techLine(tc.id,t)}</div></div><button class="btn" type="button" data-fire="${tc.id}">${tc.leave?'請他留下':'解雇'}</button></div>`).join('');
  if(S.techs.filter(tc=>!tc.leave).length<TECH_MAX)h+=`<div class="up">${upIcon('hire')}<div><b>雇用修復技師</b><div class="d">日薪 ${nt(WAGE)}，每天早上付。會自動清修普通和少見的化石（損壞率 8%）和礦物（5%）。稀有的標本會等你交代。</div></div><button class="btn" type="button" data-hire${S.money<WAGE?' disabled':''}>${nt(WAGE)}</button></div>`;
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
  E.stamStat.classList.toggle('out',S.stam<=0);bagHud();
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
/* 化石的研究進度（Wei 2026/12/30、12/31）：還沒開圖鑑的化石，名字是一個「？」，說明不顯示。「？」只用在這裡，其他地方都不要（Wei 2026/12/31）。
   清修完開圖鑑，一階一階慢慢開：第 1 階只有名字 → 第 2 階一句話說是什麼（加學名、分類）→ 之後 1～3 段細項。
   每開一階給一點獎勵，全部開完給大的。大型骨架和犀牛不分階，1 件就全開。
   一件標本只算一次：處理好、而且確定是真品（自己採的，或送鑑定）。自己修、交給技師、送專業都算。
   S.dxn 每種研究過幾件、S.dxr 領過第幾階的獎勵、S.dxd 全部開完的、S.dxo 說明保持全部看得到的（舊存檔就開過的）、S.aid 道具。 */
const DXU='？',DX_PAY=[0,1000,2000,4000,8000],DX_TIP=[0,100,200,400,800];
const DX_AT=[0,[1,2,4,6,8],[1,2,3,5,7],[1,2,3,4],[1,2,3]];   // 照稀有度：清修到第幾件，開第幾階
const AID={glue:'加固膠',food:'便當',cert:'鑑定卡'},FOOD_ST=5;
const dxOn=id=>{const d=SPEC[id];return !!d&&d.cat==='化石'&&!d.nodex;};
const dxTold=it=>!SITES[it.src];                       // 別人賣的、送的：對方說了是什麼，只是還沒確認
const dxHid=it=>dxOn(it.id)&&!S.dex[it.id]&&it.cert!=='fake';
function dxN(it,short){const d=SPEC[it.id],n=(short&&d.sn)||d.name;return dxHid(it)&&!dxTold(it)?DXU:n;}
const dxWhole=id=>!!(SPEC[id].res||BIGART[id]);         // 不分階的
const dxCache={};
// 細項：照句子切成 1～3 段，每段長度差不多；稀有的不容易再找到，段數少一點
function dxSegs(id){
  if(dxCache[id])return dxCache[id];
  const L=SPEC[id].desc.match(/[^。！？]+[。！？]?[」）]*/g)||[SPEC[id].desc],n=Math.min(L.length,DX_AT[tierOf(id)].length-2),tot=SPEC[id].desc.length,out=[];let cur='',used=0;
  L.forEach((x,k)=>{cur+=x;used+=x.length;const need=n-out.length-1,rest=L.length-k-1;if(need>0&&rest>=need&&(rest===need||used>=tot*(out.length+1)/n*.85)){out.push(cur);cur='';}});
  if(cur)out.push(cur);return dxCache[id]=out;
}
const dxStages=id=>dxWhole(id)?1:2+dxSegs(id).length;
const dxNeed=id=>dxWhole(id)?1:DX_AT[tierOf(id)][dxStages(id)-1];
const dxCnt=id=>Math.min(dxNeed(id),(S.dxn||{})[id]||0);
const dxStg=id=>dxWhole(id)?dxCnt(id):DX_AT[tierOf(id)].slice(0,dxStages(id)).filter(n=>n<=dxCnt(id)).length;   // 開到第幾階
const dxPct=id=>Math.round(dxCnt(id)/dxNeed(id)*100);
const dxFull=id=>!dxOn(id)||!!(S.dxo||{})[id]||dxCnt(id)>=dxNeed(id);
const dxSci=id=>dxFull(id)||dxWhole(id)||dxStg(id)>=2;   // 學名、分類看得到了沒
const dxPerk=id=>!dxWhole(id);
const dxRisk=id=>dxOn(id)&&dxPerk(id)&&(S.dxd||{})[id]?.5:1;
const aidN=k=>(S.aid||{})[k]||0;
const aidAdd=(k,n)=>{S.aid[k]=Math.max(0,aidN(k)+n);};
const dxGift=id=>`${uic('medal','100%')} ${uic('coin')}${nt(DX_PAY[tierOf(id)])}${dxPerk(id)?` ${uic('crack','弄壞的機率')}-50%`:''}`;
function dxPay(id){S.dxd[id]=1;S.money+=DX_PAY[tierOf(id)];S.cardNotes.push({t:`${SPEC[id].name} ${dxGift(id)}`,c:'good'});}
const dxAid=(id,s)=>s<2?'':s===2?(tierOf(id)>=3?'glue':'food'):s===3?'glue':'cert';   // 第 s 階給哪一種道具，第 1 階是錢
// 開到第 s 階（不是最後一階）的獎勵，回傳要顯示的字
function dxTip(id,s){
  const t=tierOf(id);if(s<=1){S.money+=DX_TIP[t];return uic('coin')+nt(DX_TIP[t]);}
  const k=dxAid(id,s);aidAdd(k,1);return `${uic(k,AID[k])}+1`;
}
function dxStudy(it){
  const id=it.id;if(!dxOn(id)||it.dx)return;it.dx=1;const a=dxCnt(id);S.dxn[id]=(S.dxn[id]||0)+1;
  if(S.dxd[id]||a>=dxNeed(id))return;
  const s=dxStg(id),got=S.dxr[id]||0;
  if(s>=dxStages(id)){S.dxr[id]=s;dxPay(id);sfx.fever();toast(`${SPEC[id].name} ${dxGift(id)}`);}
  else if(s>got){S.dxr[id]=s;const g=dxTip(id,s);toast(`${SPEC[id].name} ${g}`);}
  else toast(`${SPEC[id].name} ${uic('brush','研究')}+1`);
}
// 說明文字：還沒開的部分不顯示
function dxText(id){
  const d=SPEC[id],G=dxSegs(id),full=dxFull(id),s=dxStg(id);if(dxWhole(id))return `${d.tax?`<p class="tax">${d.tax}</p>`:''}<p>${d.desc}</p>`;
  const n=full?G.length:Math.max(0,s-2);
  return (dxSci(id)?`${d.tax?`<p class="tax">${d.tax}</p>`:''}${n&&DX_DUP.has(id)?'':`<p>${DX_ONE[id]||''}</p>`}`:'')+G.slice(0,n).map(x=>`<p>${x}</p>`).join('');
}
const uic=(k,label)=>`<i class="uic u-${k}"${label?` role="img" aria-label="${label}"`:' aria-hidden="true"'}></i>`;
// 進度（Wei 2026/12/31 選的版面）：一條進度，走到底就拿到右邊那一個獎勵，再換下一個
function dxBar(id){
  const n=dxCnt(id),need=dxNeed(id),s=dxStg(id),to=n>=need?need:dxWhole(id)?1:DX_AT[tierOf(id)][s],k=to>=need?'medal':dxAid(id,s+1)||'coin';
  return `<div class="dxp${n>=need?' full':''}"><b class="num">${n}/${to}</b><div class="dxb" role="img" aria-label="研究 ${n}/${to}"><i style="width:${n/to*100}%"></i></div><span class="dxg">${uic(k,k==='medal'?'全部完成':k==='coin'?'補助':AID[k])}</span></div>`;
}
function dxInfo(it){
  const d=SPEC[it.id];if(!dxOn(it.id))return `<p>${d.desc}</p>`;
  if(S.dex[it.id])return dxText(it.id)+dxBar(it.id);
  return '';
}
// 還沒收到的：標本的影子，和在哪裡找得到
const dxSil=id=>`<div class="sw sil">${tileHTML({t:'spec',id,st:'ok',q:80,cert:'real'})}</div>`,dxFind=d=>`<p class="dxf">${uic('pin','線索')}<span>${d.find}</span></p>`;
let dexSel=null,dexTop=0;                             // 圖鑑正在看哪一種；null 是格子牆
const dexNov=id=>!DEX.includes(id),dexHas=id=>!!S.dex[id]||dexNov(id);
// 名稱的小標籤：有學名的、超過四個字的分兩行，斷在詞的中間會很怪，所以從最後一個詞斷
const dxLabel=t=>{const la=t.indexOf(' '),k=la>0?la:t.length>4?t.length-(/(三葉蟲|磨光片|大眼蟹|翼足螺|楊桃螺|江瑤蛤|海扇蛤|脊椎骨)$/.test(t)?3:t.length>7?4:2):0;return `<span class="dxl${k?' two':''}${la>0?' la':''}">${k?`${t.slice(0,k)}<br><small>${t.slice(k).trim()}</small>`:t}</span>`;};
// 格子牆的一格：有收到的是標本加進度，沒收到的是影子
// 格子裡的標本照實際外形放大：寬不超過地層底的七成、高不超過七成八，上下也對正
const dxFitC={};
function dxFit(id){
  if(dxFitC[id])return dxFitC[id];
  const d=SPEC[id],c=specArt(d.g,d.fg,d.hi),n=c.width,p=c.getContext('2d').getImageData(0,0,n,n).data;let l=n,r=0,t=n,b=0;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(p[(y*n+x)*4+3]>40){l=Math.min(l,x);r=Math.max(r,x+1);t=Math.min(t,y);b=Math.max(b,y+1);}
  const m=Math.max((r-l)/70,(b-t)*11/9/78);return dxFitC[id]=r>l?`--gs:${(n/m).toFixed(1)}%;--oy:${((n-t-b)/2/n*100).toFixed(1)}%`:'';
}
function dxCell(id){
  const k=dexHas(id),p=k&&dxOn(id)?dxPct(id):null;
  return `<button class="dxc${k?'':' lock'}${p===100?' full':''}" type="button" data-dex="${id}" style="${dxFit(id)}" aria-label="${k?SPEC[id].name:'還沒收到'}">${k?`<div class="sw">${tileHTML({t:'spec',id,st:'ok',q:80,cert:'real'})}</div>`:dxSil(id)}<span class="dxn">${dxLabel(k?SPEC[id].name:DXU)}</span><span class="dxb${p===null?' no':''}">${p===null?'':`<i style="width:${p}%"></i>`}</span></button>`;
}
function dxPage(id){
  const d=SPEC[id],k=dexHas(id),on=dxOn(id),ic=iconOfSpec(d.g,d.fg,d.hi),x3=ic&&ART_ICON[ic][48];
  return `<div class="dxd"><button class="btn" type="button" data-dex="">返回</button><div class="dxv${x3?' x3':''}">${k?`<div class="sw">${tileHTML({t:'spec',id,st:'ok',q:80,cert:'real'})}</div>`:dxSil(id)}</div><h3>${k?d.name:DXU}</h3>${!k?dxFind(d):`${d.sci&&(!on||dxSci(id))?`<p class="sciline">${sciHTML(d)}</p>`:''}${on?dxText(id)+dxBar(id):`<p>${d.desc}</p>`}`}</div>`;
}
function dexGo(id){
  const m=E.dexModal;if(id&&!dexSel)dexTop=m.scrollTop;const was=dexSel;dexSel=id||null;renderDex();m.scrollTop=dexSel?0:dexTop;
  const f=E.dexBody.querySelector(`[data-dex="${dexSel?'':was||''}"]`);if(f)f.focus({preventScroll:true});
}
// 舊存檔：開過的圖鑑說明全部保留；進度從 1 件算起，後面每一階一樣有獎勵。只要 1 件就滿的（大型骨架、犀牛），獎勵直接補發
function dxNorm(){
  const o=v=>v&&typeof v==='object'&&!Array.isArray(v),old=!o(S.dxn),oldR=!o(S.dxr);
  ['dxn','dxr','dxd','dxo','aid'].forEach(k=>{if(!o(S[k]))S[k]={};});
  if(!o(S.dex))S.dex={};if(!Array.isArray(S.cardNotes))S.cardNotes=[];
  if(old)Object.keys(S.dex).forEach(id=>{if(!S.dex[id]||!dxOn(id))return;S.dxn[id]=1;S.dxo[id]=1;if(dxNeed(id)<=1)dxPay(id);});
  [S.dxn,S.dxr,S.aid].forEach(m=>Object.keys(m).forEach(id=>{const n=m[id];m[id]=typeof n==='number'&&isFinite(n)?Math.max(0,Math.floor(n)):0;}));
  if(oldR)Object.keys(S.dxn).forEach(id=>{if(!dxOn(id))return;S.dxr[id]=dxStg(id);if(S.dxd[id])S.dxo[id]=1;});
}
// 便當：在野外吃，體力 +5，不會超過上限
const stamCapN=()=>S.stamCap||stamMax();
function eatLunch(){if(aidN('food')<1||S.stam>=stamCapN())return;aidAdd('food',-1);const n=Math.min(FOOD_ST,stamCapN()-S.stam);S.stam+=n;sfx.take();toast(`${uic('bolt','體力')}+${n}`);hud(now());save();}
// 包包（Wei 2026/12/31）：道具都放這裡。便當直接吃；加固膠、鑑定卡會帶到工坊，選好用得上的那一件
const BAG={food:()=>[['bolt','體力'],`+${FOOD_ST}`],glue:()=>[['crack','弄壞的機率'],'0%'],cert:()=>[['coin','鑑定費'],'0']};
const bagPick=k=>k==='food'?(S.stam<stamCapN()?0:-1):S.grid.findIndex(it=>it&&it.t==='spec'&&(k==='glue'?it.st==='raw'&&dxOn(it.id)&&!SPEC[it.id].res&&(SPEC[it.id].proc==='prep'||SPEC[it.id].proc==='clean'):it.st==='ok'&&it.cert===null));
function renderBag(){
  E.bagBody.innerHTML=Object.keys(BAG).map(k=>{const n=aidN(k),[[ic,lb],v]=BAG[k]();
    return `<button class="bagi${n?'':' none'}" type="button" data-bag="${k}"${n&&bagPick(k)>=0?'':' disabled'} aria-label="${AID[k]}，剩 ${n}"><i class="uic big u-${k}" aria-hidden="true"></i><span class="bagn num">×${n}</span><span class="bage num">${uic(ic,lb)}${v}</span></button>`;}).join('');
}
function bagUse(k){
  const i=bagPick(k);if(aidN(k)<1||i<0)return;
  if(k==='food'){eatLunch();renderBag();return;}
  closeModal(E.bagModal);setView('lab');sel=i;renderGrid();renderInfo();E.info.scrollIntoView({block:'nearest'});save();
}
function bagHud(){const n=Object.keys(BAG).reduce((a,k)=>a+aidN(k),0);if(E.bagCount.textContent!==String(n))E.bagCount.textContent=n;}
// 圖鑑分類前面的小圖示：化石是菊石、礦物是晶簇、寶石是紅寶石（32 格，一格一像素）
const dxCatIc=c=>{const d=SPEC[c==='化石'?'ammonite':c==='寶石'?'ruby':'ark_cluster'];return specArt(d.g,d.fg,d.hi).toDataURL();};
function renderDex(){
  const RG=[];DEXG.forEach(g=>{let x=RG.find(e=>e.r===g.r);if(!x)RG.push(x={r:g.r,gs:[]});x.gs.push(g);});
  const nv=novList();
  E.dexBody.innerHTML=dexSel&&SPEC[dexSel]?dxPage(dexSel):RG.map(x=>{const all=x.gs.flatMap(g=>g.ids);return `<div class="dexg"><h3>${x.r}<small class="num">${all.filter(id=>S.dex[id]).length}/${all.length}</small></h3>${x.gs.map(g=>`<h4 class="dexc"><i style="background-image:url(${dxCatIc(g.c)})"></i>${g.c}</h4><div class="dex">${g.ids.map(dxCell).join('')}</div>`).join('')}</div>`;}).join('')+(nv.length?`<div class="dexg"><h3>我們發表的新種<small class="num">${nv.length}</small></h3><div class="dex">${nv.map(dxCell).join('')}</div></div>`:'');
  E.dexTitleCount.textContent=`${dexCount()}/${DEX.length}`;E.dexTitleCount.hidden=v80Book();
}
let lastFocus=null;
function openModal(m){lastFocus=document.activeElement;m.hidden=false;const c=m.querySelector('[data-close]');if(c)c.focus();}
function closeModal(m){m.hidden=true;if(lastFocus&&lastFocus.focus)lastFocus.focus();}

