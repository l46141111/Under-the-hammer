/* ================= 標本工坊 ================= */
const slotEl=i=>E.tray.querySelector(`[data-i="${i}"]`);
function renderGrid(hold){
  if(!hold&&!(inTick&&S.view==='lab'))resort();
  const need=v80Book()?S.grid.map(it=>!!collFor(it)):[];
  E.tray.innerHTML=S.grid.map((it,i)=>`<div class="slot${sel===i?' sel':''}${popSet.has(i)?' pop':''}${bulk&&it?(bulkOK(it)?(bulk.has(it)?' bon':' bk'):' bno'):''}${need[i]?' need':''}" data-i="${i}" role="button" tabindex="0" aria-label="${it?nameOf(it)+(need[i]?'，館藏計畫需要':''):'空格'}">${it?tileHTML(it):''}<span class="snm">${it?tileName(it):''}</span></div>`).join('');
  popSet.clear();updateBusy(now());if(S.view==='shop')renderShopPick();
  if(E.benchCount)E.benchCount.textContent=`${S.grid.filter(Boolean).length}/${S.grid.length} 格`;
  E.splitAll.disabled=!S.grid.some(it=>it&&it.t==='rock');
}
function originText(it){
  if(it.src&&it.src.startsWith('mk:')){const M=MARKETS[it.src.slice(3)];return `購自${M.name} · 賣家說產地是${it.claim||SPEC[it.id].from||'不明'}${SPEC[it.id].age?' · '+SPEC[it.id].age:''}`;}
  if(it.src==='auc')return '拍賣會';
  if(it.src==='pk')return '日本 那須 寶石公園';
  const s=SITES[it.src];return s?`${s.name} · ${s.strat} · ${s.age}`:'';
}
function certText(it){
  if(it.cert==='fake')return `<b class="w">${fakeLabel(it)}</b>`;
  if(it.cert==='cast')return '複製品（翻模）';
  if(it.cert==='real')return '鑑定為真品';
  if(it.cert==='self')return it.comp?'自己拼起來的（不同個體）':'自己採集';
  return '未鑑定';
}
const apCost=d=>Math.round((d.cat==='寶石'?1200:d.cat==='化石'?600:400)*modM('apCost',d.cat)/10)*10;
const cutCost=d=>Math.round((d.cut||600)*modM('cut')/10)*10;
const diyBusy=()=>S.grid.some(it=>it&&it.st==='busy'&&it.job&&(it.job.kind==='diy'||it.job.kind==='clean'));
function renderInfo(){
  if(bulk){renderBulk();return;}
  const it=sel!=null?S.grid[sel]:null;if(listMode!==sel)listMode=null;
  if(!it){E.info.className='info empty';E.info.textContent=S.grid.some(Boolean)?'點一下標本看說明和處理方式。準備好的標本可以拖到展示櫃。':'工作台是空的。從標本箱「全部取出」，或先去野外採集。';return;}
  E.info.className='info';
  if(it.t==='rock'){
    const R=ROCK[it.rk],s=SITES[it.src];
    E.info.innerHTML=`<div class="sw">${tileHTML(it)}</div><div><button class="btn xclose" type="button" data-act="close" aria-label="取消選取">×</button><h3>${R.name}<span class="cls">未剖開</span></h3><p class="from">${s?s.name+' · '+s.strat:''}</p><p>裡面可能有化石或礦物，也可能什麼都沒有。剖開才知道。</p>${it.rich?`<p class="hint">${it.rich==='m'?'敲下來的時候，表面就閃著礦物的光。':'表面看得到化石的紋路。'}這塊比較可能有東西。</p>`:''}<div class="acts"><button class="btn primary" type="button" data-act="split">剖開</button></div></div>`;
    return;
  }
  const d=SPEC[it.id]; const acts=[]; let hint='';
  if(it.st==='raw'){
    if(d.proc==='prep'){
      const pro=d.size==='l'?2500:800, risk=Math.round((d.size==='l'?45:30)*(S.upg.kit?.5:1)*modM('diyRisk')*dxRisk(it.id));
      if(!d.res) acts.push(`<button class="btn" type="button" data-act="diy"${diyBusy()?' disabled':''}>自己清修 <small>免費 · ${Math.round((S.upg.kit?15:25)*modM('diyTime'))} 秒 ${uic('crack','弄裂的機率')}${risk}%</small></button>`);
      acts.push(`<button class="btn primary" type="button" data-act="pro">送專業清修 <small>${nt(pro)} · 15 秒</small></button>`);
      if(S.techs.length&&!d.res)acts.push(`<button class="btn" type="button" data-act="totech"${it.toTech?' disabled':''}>${it.toTech?'排隊等技師':'交給技師'} <small>${uic('crack','損壞率')}8%</small></button>`);
      hint=d.res?'這件太重要了，只能交給專業修復。':(S.techs.length&&!d.res&&tierOf(it.id)>=3&&!it.toTech?'稀有標本不會自動交給技師。':'');
    } else if(d.proc==='cut'){acts.push(`<button class="btn primary" type="button" data-act="cut">送切磨 <small>${nt(cutCost(d))} · 20 秒</small></button>`);hint='原石要切開打磨，才看得出它真正的樣子。';}
    else if(d.proc==='clean'){
      acts.push(`<button class="btn" type="button" data-act="clean"${diyBusy()?' disabled':''}>自己清修 <small>免費 · ${Math.round(15*modM('diyTime'))} 秒 ${uic('crack','碰斷的機率')}${Math.round(15*modM('diyRisk')*dxRisk(it.id))}%</small></button>`);
      acts.push(`<button class="btn primary" type="button" data-act="proclean">送專業清修 <small>${nt(500)} · 10 秒</small></button>`);
      if(S.techs.length)acts.push(`<button class="btn" type="button" data-act="totech"${it.toTech?' disabled':''}>${it.toTech?'排隊等技師':'交給技師'} <small>${uic('crack','損壞率')}5%</small></button>`);}
    else if(d.proc==='jade'){acts.push(`<button class="btn primary" type="button" data-act="gamble">${it.jc&&it.jc.length?`繼續賭石（${jStageLabel(it)}）`:'開始賭石'}</button>`);hint='一步步切開，每一步都可以選擇繼續，或把石頭賣給攤商。攤商只照看得到的部分估價，而且會壓價。';}
    if(!d.res&&d.val>0)acts.push(`<button class="btn" type="button" data-act="sell">直接賣給標本商 <small>${nt(offer(it))}</small></button>`);
    if(aidN('glue')&&!d.res&&dxOn(it.id)&&(d.proc==='prep'||d.proc==='clean'))acts.splice(1,0,`<button class="btn" type="button" data-act="gluejob" aria-label="塗加固膠清修，不會弄壞，剩 ${aidN('glue')}" data-k="${d.proc==='prep'?'diy':'clean'}"${diyBusy()?' disabled':''}>${uic('glue')}${uic('crack')}0% <small>×${aidN('glue')}</small></button>`);
  } else if(it.st==='busy'){hint=`${it.job&&it.job.kind==='tech'?'技師正在處理':'處理中'}，還要 <span class="num" id="infoBusy"></span>。`;}
  else{
    acts.push(`<button class="btn primary" type="button" data-act="show">展示</button>`);
    if(it.cert===null){const c=apCost(d);acts.push(`<button class="btn" type="button" data-act="appraise">送鑑定 <small>${nt(c)}</small></button>`);if(aidN('cert'))acts.push(`<button class="btn" type="button" data-act="certuse" aria-label="用鑑定卡，剩 ${aidN('cert')}">${uic('cert')} <small>×${aidN('cert')}</small></button>`);}
    if(!d.res) acts.push(`<button class="btn" type="button" data-act="sell">賣給標本商 <small>${nt(offer(it))}</small></button>`);
    if(it.st==='frag'){
      const pj=S.grid.findIndex((o,j)=>j!==sel&&canMerge(it,o)&&it.pair&&o.pair===it.pair);
      const cj=S.grid.findIndex((o,j)=>j!==sel&&canMerge(it,o)&&!(it.pair&&o.pair===it.pair));
      if(pj>=0)acts.unshift(`<button class="btn primary" type="button" data-act="glue" data-j="${pj}">${uic('puz')}拼起來</button>`);
      if(it.pz)acts.unshift(`<button class="btn primary" type="button" data-act="puzzle">${uic('puz')}拼起來</button>`);
      if(cj>=0)acts.push(`<button class="btn" type="button" data-act="glue" data-j="${cj}">拼上別件的碎片</button>`);
      const inBox=S.box.some(o=>o.st==='frag'&&o.pair&&o.pair===it.pair),inCase=S.cases.some(o=>o&&o.st==='frag'&&o.pair&&o.pair===it.pair);
      hint=it.pz||pj>=0?'':inBox?'另一半在標本箱裡，先「全部取出」才能黏回去。':inCase?'另一半在展示櫃裡，撤展後就能黏回去。':'這是碎片，找不到它的另一半。';
      if(cj>=0)hint+='拼上別件的碎片會變漂亮，但會變成組合化石。';
    }
    else if(it.cert===null) hint='沒鑑定過的標本也能展示，但如果是假的，遲早會被懂的人認出來。';
    else if(it.cert==='fake') hint='已經確認是假的。還是可以展示當作「仿品教材」，但吸引力很低。';
  }
  if(it.st==='ok'){(S.comm||[]).filter(c=>c.kind==='deliver'&&commMatch(c,it)).forEach(c=>acts.unshift(`<button class="btn primary" type="button" data-act="comm" data-c="${c.id}">交給${NPC[c.who].name}（委託）</button>`));
    {const dn=collFor(it);if(dn)acts.push(`<button class="btn" type="button" data-act="donate">捐進館藏 <small>${dn.b.name}</small></button>`);}
    if(isUnk(it)){acts.unshift('<button class="btn primary" type="button" data-act="novsend">寄給大學的研究室</button>');hint='這件跟圖鑑上的標本都對不起來。寄給大學的研究室，也許會是新種。寄出去之後，要等研究結果出來才會回來。';}}
  if(unl('shop')&&it.st!=='busy'&&!d.res&&d.val>0)acts.push(`<button class="btn" type="button" data-act="listopen"${S.shop.length>=shopCap()?' disabled':''}>上架網路商店${S.shop.length>=shopCap()?' <small>已滿</small>':''}</button>`);
  if(listMode===sel&&unl('shop')&&it.st!=='busy'){acts.length=0;const b=shopBase(it);
    TIERS.forEach((t,k)=>acts.push(`<button class="btn${k===1?' primary':''}" type="button" data-act="list" data-tier="${k}">${t.name} ${nt(shopPrice(b,t))} <small>每天約 ${Math.round(saleP(k)*100)}% 會賣出</small></button>`));
    acts.push('<button class="btn" type="button" data-act="listcancel">取消</button>');
    hint=`網路商店會抽 ${feeTxt()} 手續費。${it.cert==='real'?'有鑑定證明，價格比較好。':it.cert===null?'沒有鑑定過，價格會打折；如果賣出去的是假貨，買家可能會退貨。':''}`;}
  E.info.innerHTML=`<div class="sw">${tileHTML(it)}</div><div><button class="btn xclose" type="button" data-act="close" aria-label="取消選取">×</button><h3>${dispName(it)}${dxHid(it)&&!dxTold(it)?`<span class="cls">${d.cat}</span>`:catTag(d)}</h3>${dxHid(it)||!dxSci(it.id)?'':sciBlock(d,dxOn(it.id))}<p class="from">${originText(it)}</p>${dxInfo(it)}${jInfoExtra(it)}${it.st==='ok'||it.st==='frag'?`<p class="st">品相 <b class="num">${it.q}</b> · ${certText(it)}</p>`:''}${hint?`<p class="hint">${hint}</p>`:''}<div class="acts">${acts.join('')}</div></div>`;
  updateBusy(now());
}
function updateBusy(t){
  E.tray.querySelectorAll('.slot').forEach(el=>{const it=S.grid[+el.dataset.i];if(it&&it.st==='busy')paintBusy(el,it,t);});
  const it=sel!=null?S.grid[sel]:null;
  if(it&&it.st==='busy'){paintBusy(E.info,it,t);const ib=document.getElementById('infoBusy');if(ib)ib.textContent=Math.max(0,Math.ceil((it.job.until-t)/1000))+' 秒';}
}
function paintBusy(root,it,t){const tile=root.querySelector('.tile');if(!tile||!it.job)return;const left=Math.max(0,it.job.until-t);tile.style.setProperty('--k',(1-left/it.job.dur).toFixed(3));const ct=tile.querySelector('.ct');if(ct)ct.textContent=Math.ceil(left/1000)+'s';prepPaint(tile,it);}

function placeItem(it,prefer){
  if(prefer!=null&&!S.grid[prefer]){S.grid[prefer]=it;popSet.add(prefer);return true;}
  const e=S.grid.indexOf(null);if(e>=0){S.grid[e]=it;popSet.add(e);return true;}
  if(S.box.length<boxCap()){S.box.push(it);return true;}
  return false;
}
function checkDiscover(it){
  if(!isReal(it)||!(it.st==='ok'||it.st==='frag')||SPEC[it.id].nodex)return;
  dxStudy(it);if(S.dex[it.id])return;
  S.dex[it.id]=1;if(SPEC[it.id].ln&&dxOn(it.id))narrateOnce('ln_'+it.id,SPEC[it.id].ln);toast(`新發現：<b>${SPEC[it.id].name}</b>　圖鑑 ${dexCount()}/${DEX.length}`);
  E.dexCount.textContent=dexCount();
}
// 野外挖到的品相：極品只有 0.5%，其他最多 94（Wei 2026/12/31）
const fieldQ=b=>rnd()<.005?rint(TOPQ,99):clamp(rint(35,92)+b,10,TOPQ-1);
function resolveSplit(i){
  const it=S.grid[i];if(!it||it.t!=='rock')return null;
  const hid=it.hid;
  S.stats.splits++;
  const res={rk:it.rk,rich:it.rich||null,hid,tier:tierOf(hid),src:it.src};
  if(hid){const d=SPEC[hid];if(/^unk_/.test(hid))narrateOnce('unk','這件……好像跟圖鑑上的都不一樣。處理好之後，可以寄給大學的研究室看看。');S.grid[i]={t:'spec',id:hid,st:'raw',q:fieldQ(it.qb||0),cert:'self',fake:false,comp:false,src:it.src};popSet.add(i);skXP('field',[1,1,1.5,3,6][tierOf(hid)]||1);narrateOnce('firstFind',LINES.firstFind);if(d.ln&&!dxHid(S.grid[i]))narrateOnce('ln_'+hid,d.ln);}
  else{const pz=S.grid[i]=pzRoll(it);if(pz){res.pz=true;popSet.add(i);}else narrateOnce('firstEmpty',LINES.firstEmpty);}
  return res;
}
function splitShow(i){if(ovBusy)return;const r=resolveSplit(i);if(!r)return;sel=S.grid[i]?i:null;renderGrid();renderInfo();save();playSplit(r);}
function splitAll(){
  const idx=[];S.grid.forEach((it,i)=>{if(it&&it.t==='rock')idx.push(i);});if(!idx.length)return;
  const got=[];let bits=0;
  idx.forEach(i=>{const el=slotEl(i),r=resolveSplit(i);if(r.hid){got.push(r);floatAt(el,'+'+dxN({id:r.hid,src:r.src}),'bonus');}else floatAt(el,r.pz?'碎片':'只是石頭',r.pz?'bonus':'miss');if(r.pz)bits++;});
  sel=null;renderGrid();renderInfo();save();
  if(!got.length){toast(bits?`${uic('puz','碎片')}+${bits}`:`剖開 ${idx.length} 塊，什麼都沒有`);sfx.brk();return;}
  if(ovBusy){toast(`剖開 ${idx.length} 塊，找到 <b>${got.length}</b> 件標本`);sfx.find();return;}
  const best=got.reduce((a,b)=>b.tier>a.tier?b:a),cnt={};
  got.forEach(r=>{if(r===best)return;const n=dxN({id:r.hid,src:r.src});cnt[n]=(cnt[n]||0)+1;});
  best.batch={n:idx.length,others:Object.entries(cnt).map(([n,c])=>c>1?`${n} ×${c}`:n)};
  playSplit(best);
}
function startJob(i,kind,safe){
  if(safe&&aidN('glue')<1)return;
  const it=S.grid[i];if(!it||it.t!=='spec'||it.st!=='raw')return;const d=SPEC[it.id];let cost=0,dur=0;
  if(kind==='diy'||kind==='clean'){if(diyBusy()){toast('你手上正在處理另一件，等它好了再開始下一件。');return;}dur=Math.round((kind==='clean'?15000:S.upg.kit?15000:25000)*modM('diyTime'));}
  else if(kind==='pro'){cost=d.size==='l'?2500:800;dur=15000;}
  else if(kind==='cut'){cost=cutCost(d);dur=20000;}
  else if(kind==='proclean'){cost=500;dur=10000;}
  else if(kind==='jade'){cost=800;dur=10000;}
  if(S.money<cost){sfx.deny();toast(`經費不夠，需要 ${nt(cost)}。`);return;}
  S.money-=cost;it.st='busy';it.job={kind,until:now()+dur,dur};if(safe){it.job.safe=1;aidAdd('glue',-1);}sfx.take();
  renderGrid();renderInfo();hud(now());save();
}
function finishJob(i){
  const it=S.grid[i],d=SPEC[it.id],k=it.job.kind,safe=it.job.safe?0:1;delete it.job;S.stats.prepped++;
  if(d.proc==='clean'&&(k==='tech'||k==='clean'||k==='proclean')){it.st='ok';
    if(k==='proclean')it.q=qUp(it.q,rint(1,4));
    else if(rnd()<(k==='tech'?.05*modM('techRisk'):.15*modM('diyRisk'))*dxRisk(it.id)*safe){const n=rint(10,20);it.q=Math.max(5,it.q-n);sfx.bad();floatAt(slotEl(i),'晶體尖端斷了','miss');toast(`清修${d.name}時碰斷了晶體尖端（品相 -${n}）。`);}
  }
  else if(k==='diy'||k==='tech'){
    const risk=(k==='tech'?TECH_RISK*modM('techRisk'):(d.size==='l'?.45:.3)*(S.upg.kit?.5:1)*modM('diyRisk'))*dxRisk(it.id)*safe;
    if(rnd()<risk){
      it.st='frag';it.q=Math.max(15,it.q-rint(5,15));it.pair=++S.pairN;
      const twin=Object.assign({},it,{dx:2});   // 另一半不重複算進圖鑑研究
      if(!placeItem(twin,null)) toast('另一半碎片沒地方放，只好先丟掉了。');
      sfx.bad();narrateOnce('prepBreak',LINES.prepBreak);if(S.seen.prepBreak)floatAt(slotEl(i),'裂開了','miss');
    } else {it.st='ok';it.q=qUp(it.q,rint(-5,3)+(k==='diy'?modA('diyQ'):0));}
  } else if(k==='pro'){it.st='ok';it.q=qUp(it.q,rint(2,8));}
  else if(k==='cut'){it.st='ok';if(it.cert==='self')it.q=qUp(it.q,rint(-10,10));}
  else if(k==='jade'){
    const fakeWin=it.fake;it.id='jadeite';it.st='ok';it.cert='self';it.fake=false;it.treat=null;
    if(fakeWin){it.q=rint(3,8);narrate(LINES.jadeFake);sfx.bad();}
    else{const x=rnd();if(x<.55){it.q=rint(5,15);narrate(LINES.jadeWaste);sfx.bad();}else if(x<.87){it.q=rint(40,60);narrate(LINES.jadeMid);}else if(x<.98){it.q=rint(75,88);narrate(LINES.jadeGood);sfx.find();}else{it.q=rint(95,99);narrate(LINES.jadeGood);sfx.find();}}
  }
  if(k!=='jade'&&it.st==='ok')sfx.find();
  if(k==='diy')skXP('prep',it.st==='ok'?(d.size==='l'?3:1.5):1);else if(k==='clean')skXP('prep',1);
  popSet.add(i);checkDiscover(it);
}
// 同一件的兩半打開沙盤拼（57-拼化石），別件的碎片照舊直接拼上
const joinFrag=(i,j)=>{const a=S.grid[i],b=S.grid[j];if(a.pair&&a.pair===b.pair)openPz(a,b);else mergeFrag(i,j);};
function mergeFrag(from,to){
  const a=S.grid[from],b=S.grid[to],honest=!!a.pair&&a.pair===b.pair;S.grid[from]=null;
  const it=Object.assign({},b,{st:'ok'});delete it.pair;
  {const x=a.dx===2?b.dx:b.dx===2?a.dx:(a.dx||b.dx);if(x)it.dx=x;else delete it.dx;}
  if(honest){it.q=clamp(Math.round((a.q+b.q)/2)-6,5,99);it.glued=true;skXP('prep',3);narrateOnce('pairOk',LINES.pairOk);}
  else{it.comp=true;it.q=clamp(Math.max(a.q,b.q)+12,5,99);if(a.cert==='fake'||b.cert==='fake')it.cert='fake';else if(a.cert===null||b.cert===null)it.cert=null;narrateOnce('composite',LINES.composite);}
  it.fake=!!(a.fake||b.fake);S.grid[to]=it;sel=to;popSet.add(to);sfx.find();checkDiscover(it);
}
const canMerge=(a,b)=>a&&b&&!a.pz&&!b.pz&&a.t==='spec'&&b.t==='spec'&&a.st==='frag'&&b.st==='frag'&&a.id===b.id;
function tapSlot(i,kb){
  const it=S.grid[i];
  if(bulk){if(bulkOK(it)){bulk.has(it)?bulk.delete(it):bulk.add(it);sfx.take();renderGrid(true);renderBulk();}return;}
  let hold=true;
  if(sel!=null&&sel!==i&&S.grid[sel]){
    const a=S.grid[sel];
    if(!it){manualMove();S.grid[i]=a;S.grid[sel]=null;sel=i;sfx.take();}
    else if(canMerge(a,it)){joinFrag(sel,i);hold=false;}
    else sel=i;
  } else sel=(sel===i||!it)?null:i;
  renderGrid(hold);renderInfo();save();
  if(kb){const el=slotEl(sel!=null?sel:i);if(el)el.focus();}
}
function dropSlot(from,to){
  const a=S.grid[from],b=S.grid[to];
  if(from===to||!a){renderGrid(true);return;}
  if(!b){manualMove();S.grid[to]=a;S.grid[from]=null;sel=to;sfx.take();}
  else if(canMerge(a,b)) joinFrag(from,to);
  else{manualMove();S.grid[to]=a;S.grid[from]=b;sel=to;}
  renderGrid();renderInfo();save();
}
function take(){
  let n=0;
  while(S.box.length){const e=S.grid.indexOf(null);if(e<0)break;S.grid[e]=S.box.shift();popSet.add(e);n++;}
  if(!n&&S.box.length)toast('工作台滿了。剖開岩塊、展示或賣掉一些標本來騰出空間。');
  else if(S.box.length)toast(`工作台滿了，還有 ${S.box.length} 件留在標本箱。`);
  if(n){S.seen.firstTake=1;sfx.take();}
  renderGrid();renderInfo();renderBox();save();
}
function renderBox(){
  const s=`${S.box.length}/${boxCap()}`;E.boxCount.textContent=s;E.boxCountF.textContent=s;
  E.badge.textContent=S.box.length;E.badge.hidden=!S.box.length;E.badge.classList.toggle('pulse',S.box.length>0&&!S.seen.firstTake);
  E.takeAll.disabled=!S.box.length;
  if(E.boxList){const cnt={};S.box.forEach(it=>{const n=shortOf(it);cnt[n]=(cnt[n]||0)+1;});const parts=Object.entries(cnt).map(([n,c])=>c>1?`${n} ×${c}`:n);
    E.boxList.innerHTML=parts.length?`<b>標本箱裡還有：</b>${parts.join('、')}。按「全部取出」放到工作台上。`:'標本箱是空的。野外敲下來的岩塊會先放在這裡。';}
}
function appraiseItem(it,free){
  if(!it||it.t!=='spec'||it.cert!==null)return false;const c=free?0:apCost(SPEC[it.id]);if(free){if(aidN('cert')<1)return false;aidAdd('cert',-1);}
  if(S.money<c){sfx.deny();toast(`經費不夠，需要 ${nt(c)}。`);return false;}
  S.money-=c;S.stats.appraised++;skXP('eye',it.fake||it.comp?6:3);if(it.fake||it.comp)S.stats.fakeHit=(S.stats.fakeHit||0)+1;
  if(it.fake||it.comp){it.cert='fake';sfx.bad();toast(`鑑定結果：<b>${fakeLabel(it)}</b>`);narrateOnce('appraiseFake',LINES.appraiseFake);}
  else{it.cert='real';sfx.find();toast('鑑定結果：<b>真品</b>');checkDiscover(it);}
  hud(now());save();return true;
}
function appraise(i,free){if(appraiseItem(S.grid[i],free)){renderGrid();renderInfo();}}
function sell(i){
  const it=S.grid[i];if(!it||it.t!=='spec'||SPEC[it.id].res)return;
  if((it.fake||it.comp)&&it.cert!=='fake'&&rnd()<.5){it.cert='fake';sfx.bad();narrate(LINES.dealerCaught);toast(`標本商認出這是<b>${fakeLabel(it)}</b>。`);renderGrid();renderInfo();save();return;}
  const v=offer(it);S.grid[i]=null;sel=null;S.money+=v;sfx.coin();toast(`賣掉${dxN(it)}，收到 <span class="g">${nt(v)}</span>`);
  renderGrid();renderInfo();hud(now());save();
}

