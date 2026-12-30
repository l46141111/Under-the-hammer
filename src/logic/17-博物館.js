/* ================= 博物館 ================= */
function display(i,ci){
  const it=S.grid[i];if(!it)return;
  if(it.t==='rock'){sfx.deny();narrate(LINES.refuseRock);renderGrid();return;}
  if(it.st==='raw'||it.st==='busy'){sfx.deny();narrate(LINES.refuseRaw);renderGrid();return;}
  if(ci==null)ci=S.cases.findIndex(c=>!c);
  if(ci<0){sfx.deny();toast('展示櫃都滿了。先撤下一件，或在博物館擴建展示櫃。');renderGrid();return;}
  const prev=S.cases[ci];S.cases[ci]=it;S.grid[i]=prev||null;S.stats.displayed++;
  sel=prev?i:null;selCase=null;casePop=ci;sfx.coin();
  narrateOnce('firstShow',LINES.firstShow);
  if(S.view!=='museum')toast(`${dxN(it)}已放進展示櫃。`);
  renderGrid();renderCases();renderInfo();hud(now());save();
}
function unexhibit(ci){
  const c=S.cases[ci];if(!c)return;
  if(!placeItem(c,null)){toast('工作台和標本箱都滿了，沒地方放。');return;}
  S.cases[ci]=null;selCase=null;renderCases();renderGrid();renderInfo();renderBox();hud(now());save();
}
function caseOrigin(it){if(it.src&&it.src.startsWith('mk:'))return '購自'+MARKETS[it.src.slice(3)].short;const s=SITES[it.src];return s?s.short:'';}
function renderCases(){
  E.cases.innerHTML=S.cases.map((c,ci)=>{
    if(!c)return `<div class="case empty" data-ci="${ci}" role="button" tabindex="0" aria-label="空展示櫃"><div class="glass"></div><div class="label"><b>空展示櫃</b><span class="e">從標本工坊放入</span></div></div>`;
    const d=SPEC[c.id];
    const tag=(c.st==='frag'?'<span class="w">只剩一半</span>':'')+(c.cert==='fake'?`<span class="w">${c.comp?'組合化石':'仿品'}</span>`:c.cert===null?'<span class="e">未鑑定</span>':`<span class="e">品相 ${c.q}</span>`);
    return `<div class="case${selCase===ci?' sel':''}${casePop===ci?' pop':''}" data-ci="${ci}" role="button" tabindex="0" aria-label="${dxN(c)}，點一下可以撤展"><div class="glass">${tileHTML(c)}</div><div class="label"><b>${dxN(c)}</b><span class="e">${caseOrigin(c)}</span>${tag}</div></div>`;
  }).join('');
  casePop=null;renderOps();renderCaseInfo();renderOffer();renderPlats();renderStar();renderExCard();hallDirty();renderComm();
}
function renderCaseInfo(){
  const c=selCase!=null?S.cases[selCase]:null;
  if(!c){selCase=null;E.cinfo.hidden=true;E.cinfo.innerHTML='';return;}
  const d=SPEC[c.id],acts=['<button class="btn" type="button" data-cact="unx">撤展</button>'];
  if(c.cert===null)acts.push(`<button class="btn" type="button" data-cact="appraise">送鑑定 <small>${nt(apCost(d))}</small></button>`);
  E.cinfo.hidden=false;
  E.cinfo.innerHTML=`<div class="sw">${tileHTML(c)}</div><div><button class="btn xclose" type="button" data-cact="close" aria-label="取消選取">×</button><h3>${dispName(c)}${catTag(d)}</h3>${dxHid(c)?'':sciBlock(d,!dxFull(c.id))}${exWarn(c)}<p class="meta">${originText(c)}</p><p>品相 <b class="num">${c.q}</b> · ${certText(c)} · 吸引力 <b class="num">${appealOf(c).toFixed(1)}</b></p><div class="acts">${acts.join('')}</div></div>`;
}
function renderOps(){
  E.ops.textContent=`門票 ${nt(ticketPrice())} · 依目前的展品和口碑，預估每日散客約 ${lambda().toFixed(1)} 人`+(S.ex&&S.ex.st==='on'?' · 特展期間':'')+(S.pressBoost>=S.day?' · 報導效應':'')+(S.ev&&S.ev.type==='school'?` · 今日另有校外教學 ${S.ev.n} 人`:'')+(yrFree()?' · 國際博物館日免費開放':'')+(wingsOpen()?` · 開放的常設展廳 ${wingsOpen()} 間`:'')+'';
  // 第一天還沒有「昨天」，不顯示
  E.yday.hidden=S.lastV==null;
  if(S.lastV!=null)E.yday.innerHTML=`<b>昨天</b><span>${S.lastV} 位訪客${S.lastGrp?`（含校外教學 ${S.lastGrp} 人）`:''}・${incTxt()}${S.lastC?`・支出 ${nt(S.lastC)}`:''}</span>`;
}
function visitorLine(){
  const shown=S.cases.filter(Boolean).concat(S.plat.filter(Boolean));
  if(!shown.length){E.visitor.textContent='展示廳空蕩蕩的，只有回音。';return;}
  if(S.region==='tw'&&((WX[S.wx].pm&&dayProg()>=.5)||S.wx==='plum'||S.wx==='rain')&&rnd()<.4){E.visitor.textContent='外面下著大雷雨，一群人跑進來躲雨，順便把展覽看完了。';return;}
  const c=pick(shown);let pool=VISIT._;
  if(c.cert==='fake')pool=VISIT.fake;else if(SPEC[c.id].vk&&rnd()<.6)pool=VISIT[SPEC[c.id].vk];
  E.visitor.textContent=pick(pool);
}
function renderShop(){
  document.querySelectorAll('[data-upg]').forEach(el=>{el.innerHTML=UPG.filter(u=>u.tab===el.dataset.upg&&upgOpen(u)).map(u=>{
    const lv=S.upg[u.id],maxed=lv>=u.max;
    const pips=u.max>1?`<span class="lv" aria-label="等級 ${lv}/${u.max}">${Array.from({length:u.max},(_,k)=>`<i class="${k<lv?'on':''}"></i>`).join('')}</span>`:'';
    return `<div class="up">${upIcon(u.id)}<div><b>${u.name}</b>${pips}<div class="d">${u.id==='slots'&&!maxed?`上架上限 ${shopCap()} → ${shopCap()+4} 件`:u.desc}</div></div><button class="btn" type="button" data-buy="${u.id}"${maxed?' disabled':''}>${maxed?'已購買':nt(upCost(u))}</button></div>`;
  }).join('');});shopState();
}
function shopState(){document.querySelectorAll('[data-upg] [data-buy]').forEach(b=>{const u=UPG.find(x=>x.id===b.dataset.buy);b.disabled=S.upg[u.id]>=u.max||S.money<upCost(u);});}
function buy(id){
  const u=UPG.find(x=>x.id===id);if(!u||S.upg[id]>=u.max)return;const c=upCost(u);
  if(S.money<c){sfx.deny();return;}
  S.money-=c;S.upg[id]++;sfx.coin();
  if(id==='case'){S.cases.push(null);renderCases();}
  if(id==='plat'){S.plat.push(null);renderCases();renderBig();}
  if(id==='bench'){for(let k=0;k<5;k++)S.grid.push(null);renderGrid();}
  if(id==='hammer'){S.stam+=5;S.stamCap=(S.stamCap||stamMax()-5)+5;}
  if(id==='map'){S.ocLeft++;renderOcBtn();}
  if(id==='uv'||id==='torch')renderMarket();
  if(id==='slots'||id==='photo'||id==='seller')renderShopAll();
  toast(`${u.name}升級完成`);renderShop();renderBox();renderInfo();hud(now());save();
}

