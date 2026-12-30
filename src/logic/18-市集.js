/* ================= 市集 ================= */
const mkOpen=()=>{const M=MARKETS[mkKey()];if(WX[S.wx]&&WX[S.wx].mkClosed)return false;if(M.shut&&M.shut.includes(seasonOf(S.day)))return false;return !M.days||M.days.includes(wd());};
function genLots(){
  const M=MARKETS[mkKey()],tot=M.pool.reduce((a,p)=>a+p[1],0),lots=[];
  const N=M.show?8:WX[S.wx]&&WX[S.wx].mkFew?3:5;
  for(let k=0;k<N;k++){
    let x=rnd()*tot,e=M.pool[0];for(const p of M.pool){if((x-=p[1])<0){e=p;break;}}
    const[sp,,pr,fr,raw]=e,d=SPEC[sp];
    if(sp==='jade_rough'){const J=genJade();lots.push(Object.assign({sp,q:50,fake:jIsFake(J.jst),raw:true,claim:d.from||'',uvr:1,sold:false},J));continue;}
    const fake=rnd()<fr*(M.show?.6:1),q=rint(35,90);
    const base=pr[0]+(pr[1]-pr[0])*(q-35)/55;
    const price=Math.max(100,Math.round(base*(fake?0.55+rnd()*0.3:0.9+rnd()*0.3)*(S.region==='tw'&&((S.npcLv||{}).kun||0)>=3?.9:1)*(M.show?1.15:1)*modM('buyPx')/100)*100);
    let pitch=pick(PITCH);if(fake&&d.tell&&rnd()<.5)pitch=d.tell;
    lots.push({sp,q,fake,raw:!!raw||sp==='jade_rough',price,claim:d.from||'',pitch,treat:sp==='jadeite'&&fake?(rnd()<.6?'B':'C'):null,uvr:rnd(),eye:rnd(),sold:false});
  }
  if(S.region!=='mm'&&rnd()<.35)lots[rint(0,lots.length-1)]={sp:'mbox',crate:true,q:50,fake:false,raw:false,price:rint(30,60)*100,claim:'一位過世收藏家的遺物',pitch:'老闆說他也沒打開過，整箱賣。',uvr:1,sold:false};
  kunLots(lots);
  return lots;
}
function refreshMarket(){S.mk={day:S.day,region:S.region,lots:mkOpen()?genLots():[]};}
function renderMarket(){
  const M=MARKETS[mkKey()];
  if(!S.mk||S.mk.day!==S.day||S.mk.region!==S.region)refreshMarket();
  E.mkName.textContent=M.name;setTimeout(renderAuc,0);
  const open=mkOpen();E.mkDot.hidden=!open||!S.mk.lots.some(l=>!l.sold);
  if(!open){
    const next=(5-wd()+7)%7,shut=M.shut&&M.shut.includes(seasonOf(S.day));
    E.mkMeta.textContent=`${M.where} · ${M.hrs||'只在週六、週日開市'}`;
    E.mkBody.innerHTML=`<div class="notice"><p>${WX[S.wx].mkClosed?`${WX[S.wx].full}天，${M.name}沒有開。`:shut?`${M.name}冬天休息，春天才會再開。`:S.region==='tw'?`今天是${WD[wd()]}，${M.name}沒有開。${next?`再過 ${next} 天就是週六。`:''}`:`今天是${WD[wd()]}，${M.name}公休。`}</p>${unl('abroad')&&S.region==='tw'?'<p class="meta">在國外時，可以逛當地的市場。</p>':''}<button class="btn" type="button" data-rest>收工，休息到明天</button></div>`;
    return;
  }
  E.mkMeta.textContent=M.show?`${M.where} · 展期三天 · 攤位很多，每天逛到的都不一樣`:`${M.where} · ${M.days?(M.open||'週末開市'):'每天營業'} · 每天換一批貨`;
  E.mkBody.innerHTML=`${S.region==='mm'?'<div class="mkjn"><button class="btn" type="button" data-jnote>賭石筆記</button></div>':''}<div class="lots">${S.mk.lots.map((l,k)=>{
    if(l.sp==='jade_rough'&&l.jk)return jadeLotHTML(l,k);
    const d=SPEC[l.sp],uv=S.upg.uv&&l.fake&&d.uv&&l.uvr<.6;
    return `<div class="lot${l.sold?' sold':''}"><div class="sw">${tileHTML({t:'spec',id:l.sp,st:l.raw?'raw':'ok',q:l.q,cert:null})}</div><div><h4>${d.name}</h4><div class="claim">賣家說：${l.claim||'產地不明'}${l.raw?' · 原石':''}</div>${collNeedsId(l.sp)?'<p class="kunp need">館藏計畫需要</p>':''}<p class="pitch">${l.pitch}</p>${uv?`<p class="uv">${d.uv}</p>`:''}${l.fake&&l.eye!=null&&l.eye<modA('spot')?'<p class="uv eye">你仔細看了看，覺得這件有點不對勁。</p>':''}${l.kun?`<p class="kunp">${l.kun===2?'阿坤留給你的好貨':'阿坤保證真品'}</p>`:''}<div class="buy"><span class="price">${nt(l.price)}</span><button class="btn${l.sold?'':' primary'}" type="button" data-lot="${k}"${l.sold?' disabled':''}>${l.sold?'已買下':'買下'}</button></div></div></div>`;
  }).join('')}</div>`;
}
function buyLot(k){
  const l=S.mk&&S.mk.lots[k];if(!l||l.sold||l.refused)return;
  if(S.money<l.price){sfx.deny();toast(`經費不夠，需要 ${nt(l.price)}。`);return;}
  if(l.crate){buyCrate(l);return;}
  const onBench=S.grid.indexOf(null)>=0;
  if(!onBench&&S.box.length>=boxCap()){sfx.deny();toast('工作台和標本箱都滿了，先清出一些空間。');return;}
  S.money-=l.price;l.sold=true;S.stats.bought++;skXP('eye',1);
  const item={t:'spec',id:l.sp,st:l.raw?'raw':'ok',q:l.q,fake:l.fake,comp:false,cert:null,src:'mk:'+mkKey(),claim:l.claim,treat:l.treat};
  if(l.sp==='jade_rough')Object.assign(item,{jv:2,jk:l.jk,jst:l.jst,jf:l.jf,jtl:l.jtl,jtc:l.jtc,jseed:l.jseed,paid:l.price,js:l.jk==='w'?1:0,jc:[]});
  placeItem(item,null);sfx.coin();
  renderMarket();renderGrid();renderInfo();renderBox();hud(now());save();
  playUnwrap(item,onBench,l);
}

/* ================= 批量賣給標本商 ================= */
let bulk=null;   // 勾選中的標本（以物件本身記，排序移動也不會選錯）
const bulkOK=it=>!!it&&it.t==='spec'&&it.st!=='busy'&&!SPEC[it.id].res&&offer(it)>0;
function bulkStart(){if(!S.grid.some(bulkOK)){toast('工作台上沒有可以賣的標本。');return;}bulk=new Set();sel=null;listMode=null;E.bulkBtn.setAttribute('aria-pressed','true');renderGrid(true);renderInfo();}
function bulkEnd(){bulk=null;E.bulkBtn.setAttribute('aria-pressed','false');renderGrid();renderInfo();}
function bulkPick(mode){
  const L=S.grid.filter(bulkOK);
  if(mode==='none')bulk.clear();
  else{bulk.clear();L.filter(it=>mode==='all'||(mode==='raw'&&it.st==='raw')||(mode==='junk'&&(it.st==='frag'||it.cert==='fake'))).forEach(it=>bulk.add(it));}
  renderGrid(true);renderBulk();
}
function renderBulk(){
  const L=[...bulk].filter(it=>S.grid.includes(it)),sum=L.reduce((a,it)=>a+offer(it),0),rare=L.filter(it=>tierOf(it.id)>=3).length,unk=L.some(it=>it.cert===null);
  E.info.className='info bulkp';
  E.info.innerHTML=`<div class="bulkhd"><h3>批量賣給標本商</h3><button class="btn xclose" type="button" data-bulk="cancel" aria-label="結束批量賣出">×</button></div>
<p class="from">點工作台上的標本來勾選。標本商的收購價：處理好的約行情七成，沒鑑定過的約四成，已知仿品只收一點點。</p>
<div class="acts"><button class="btn" type="button" data-bulk="all">全選</button><button class="btn" type="button" data-bulk="raw">只選未處理的</button><button class="btn" type="button" data-bulk="junk">只選碎片和仿品</button><button class="btn" type="button" data-bulk="none">清除</button></div>
<p class="bsum">已選 <b class="num">${L.length}</b> 件 · 出價合計 <b class="num g">${nt(sum)}</b></p>
${rare?`<p class="hint warn">裡面有 ${rare} 件稀有標本，賣掉就沒了，確定嗎？</p>`:''}${unk?'<p class="hint">沒鑑定過的標本如果其實是假的，標本商可能會當場認出來退還給你。</p>':''}
<div class="acts"><button class="btn primary" type="button" data-bulk="go"${L.length?'':' disabled'}>賣出 ${L.length} 件，收 ${nt(sum)}</button><button class="btn" type="button" data-bulk="cancel">取消</button></div>`;
}
function bulkSell(){
  const L=[...bulk].filter(it=>S.grid.includes(it)&&bulkOK(it));if(!L.length)return;
  let got=0,n=0;const caught=[];
  L.forEach(it=>{
    if((it.fake||it.comp)&&it.cert!=='fake'&&rnd()<.5){it.cert='fake';caught.push(it);return;}
    const v=offer(it);S.grid[S.grid.indexOf(it)]=null;S.money+=v;got+=v;n++;
  });
  if(n)sfx.coin();if(caught.length){sfx.bad();narrate(LINES.dealerCaught);}
  toast(n?`賣給標本商 ${n} 件，收到 <span class="g">${nt(got)}</span>${caught.length?`。有 ${caught.length} 件被認出是仿品，退還給你了`:''}`:`標本商認出${caught.length>1?`這 ${caught.length} 件都`:'這件'}是仿品，不收。`);
  bulk=null;E.bulkBtn.setAttribute('aria-pressed','false');sel=null;
  renderGrid();renderInfo();hud(now());save();
}

/* ================= 一天的長度 ================= */
function renderDayLen(){if(!E.dayLen)return;E.dayLen.querySelectorAll('[data-min]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.min===S.dayMin)));E.dayLenTxt.textContent=S.dayMin;}
function setDayLen(min){
  if(min===S.dayMin)return;const old=DAY,nw=min*60000,r=nw/old,t=now(),f=clamp((t-S.dayStart)/old,0,1);
  S.dayStart=t-f*nw;S.arr=S.arr.map(a=>a*r);if(S.quakeAt!=null)S.quakeAt*=r;S.shop.forEach(l=>{if(l.at!=null)l.at*=r;});
  S.dayMin=min;DAY=nw;renderDayLen();hud(t);save();toast(`一天改成約 ${min} 分鐘。`);
}

/* ================= 整理工作台 ================= */
function sortCmp(mode){
  const CAT={'化石':0,'礦物':1,'寶石':2},RK=Object.keys(ROCK);
  const dexI=it=>{if(it.t==='rock')return 999;const k=DEX.indexOf(it.id);return k<0?998:k;};
  const rkI=it=>it.t==='rock'?RK.indexOf(it.rk):-1;
  const prom=it=>it.t!=='rock'?0:it.rich?1:0;
  const stR=it=>it.t==='rock'?0:it.st==='raw'?1:it.st==='busy'?2:it.st==='frag'?3:it.cert===null?4:5;
  const catR=it=>{if(it.t==='rock')return 9;const c=CAT[SPEC[it.id].cat];return c==null?5:c;};
  const val=it=>it.t==='rock'?-1:shopBase(it);
  const q=it=>it.q||0;
  const cmp=mode==='state'?(a,b)=>stR(a)-stR(b)||prom(b)-prom(a)||rkI(a)-rkI(b)||dexI(a)-dexI(b)||q(b)-q(a)
           :mode==='kind'?(a,b)=>catR(a)-catR(b)||dexI(a)-dexI(b)||rkI(a)-rkI(b)||prom(b)-prom(a)||stR(a)-stR(b)||q(b)-q(a)
           :(a,b)=>val(b)-val(a)||prom(b)-prom(a)||dexI(a)-dexI(b)||rkI(a)-rkI(b);
  return cmp;
}
function applySort(mode){
  const items=S.grid.filter(Boolean);items.sort(sortCmp(mode));
  const ng=S.grid.map((_,i)=>items[i]||null),changed=ng.some((v,i)=>v!==S.grid[i]);S.grid=ng;return changed;
}
/* 自動整理：只要選了排序方式，工作台內容一變就重新排好；選取、上架中的標本跟著移動 */
function resort(){
  if(!S||!S.sortMode||!SORT_NAME[S.sortMode]||jadeI!=null||(drag&&drag.moved))return;
  const keep=sel!=null?S.grid[sel]:null,keepL=listMode!=null?S.grid[listMode]:null,pops=[...popSet].map(i=>S.grid[i]).filter(Boolean);
  if(!applySort(S.sortMode))return;
  sel=keep?S.grid.indexOf(keep):null;if(sel!=null&&sel<0)sel=null;
  listMode=keepL?S.grid.indexOf(keepL):null;if(listMode!=null&&listMode<0)listMode=null;
  popSet.clear();pops.forEach(o=>{const k=S.grid.indexOf(o);if(k>=0)popSet.add(k);});
}
const SORT_NAME={state:'依處理進度',kind:'依種類',value:'依價值'};
function sortBench(mode){
  if(S.sortMode===mode){S.sortMode=null;renderSortBar();save();toast('已關閉自動整理，之後可以自己排。');return;}
  const keep=sel!=null?S.grid[sel]:null;
  S.sortMode=mode;applySort(mode);
  S.grid.forEach((it,i)=>{if(it)popSet.add(i);});
  sel=keep?S.grid.indexOf(keep):null;if(sel!=null&&sel<0)sel=null;
  listMode=null;sfx.take();
  toast(`工作台會一直${SORT_NAME[mode]}排好，剖開、取出的東西也會自動歸位。`);
  renderGrid();renderInfo();renderSortBar();save();
}
function manualMove(){if(S.sortMode){S.sortMode=null;renderSortBar();toast('你自己移動了標本，自動整理先關掉了。');}}
function renderSortBar(){if(!E.sortBar)return;E.sortBar.querySelectorAll('[data-sort]').forEach(b=>b.setAttribute('aria-pressed',String(S.sortMode===b.dataset.sort)));}

