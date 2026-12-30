/* ================= 介面 ================= */
function setView(v){
  if(bulk&&v!=='lab'){bulk=null;E.bulkBtn.setAttribute('aria-pressed','false');}
  E.app.dataset.view=v;S.view=v;
  document.querySelectorAll('.tab').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.tab===v)));
  if(v==='shop'){S.shopNew=false;renderShopAll();}
  if(v==='lab'&&S.sortMode){renderGrid();renderInfo();}
  if(v==='market'){renderMarket();if(mkOpen())narrateOnce('firstMarket',LINES.firstMarket);}
  if(v==='museum')renderRooms();
  hallShow(v==='museum');if(v==='museum')setTimeout(hallCollector,600);
  scShow('market',v==='market');scShow('shop',v==='shop');
  ambUpdate();
}
function renderAll(){
  renderStaff();renderShopAll();renderDayLen();renderSortBar();renderBig();renderField();renderOcBtn();renderGrid();renderInfo();renderCases();renderShop();renderBox();renderQuest();renderMarket();
  E.dexCount.textContent=dexCount();
  E.soundBtn.textContent=S.sound?'開':'關';E.soundBtn.setAttribute('aria-pressed',String(!!S.sound));
  hud(now());visitorLine();renderGates();hallDirty();hallReset();renderComm();renderTools();renderRooms();renderBookBtn();
}
function startGhost(i){const el=slotEl(i);if(!el)return;const r=el.getBoundingClientRect();E.ghost.style.width=r.width+'px';E.ghost.style.height=r.width+'px';E.ghost.innerHTML=tileHTML(S.grid[i]);E.ghost.hidden=false;el.classList.add('lift');}
function moveGhost(x,y){E.ghost.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%)`;}
function hl(x,y){const t=document.elementFromPoint(x,y);const el=t&&(t.closest('#tray .slot')||t.closest('#cases .case'));if(el!==overEl){if(overEl)overEl.classList.remove('over');overEl=el;if(overEl)overEl.classList.add('over');}}
function clearOver(){if(overEl)overEl.classList.remove('over');overEl=null;}

let ghostT=-1e9;
function bind(){
  E.tray.addEventListener('touchend',e=>{if(performance.now()-ghostT<80&&e.cancelable)e.preventDefault();},{passive:false});
  document.addEventListener('click',e=>{if(performance.now()-ghostT<120&&!e.target.closest('#tray')){e.stopPropagation();e.preventDefault();}},true);
  document.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>{setView(b.dataset.tab);save();}));
  E.log.addEventListener('click',advanceLog);
  E.log.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();advanceLog();}});
  E.outcrop.addEventListener('click',e=>{const b=e.target.closest('.rock');if(!b||b.disabled)return;ctx();strike(+b.dataset.i);});
  E.newOc.addEventListener('click',()=>{if(!S.site)return;if(S.ocLeft<=0){sfx.deny();toast('今天不能再換露頭了。');return;}S.ocLeft--;S.outcrop=newOutcrop(S.site);renderField();renderOcBtn();sfx.take();save();});
  E.bagBtn.addEventListener('click',()=>{renderBag();openModal(E.bagModal);});
  E.bagBody.addEventListener('click',e=>{const b=e.target.closest('[data-bag]');if(b&&!b.disabled)bagUse(b.dataset.bag);});
  document.addEventListener('click',e=>{const b=e.target.closest('[data-rest]');if(b&&!b.disabled)rest();});
  E.travelBtn.addEventListener('click',()=>{renderTravel();openModal(E.travelModal);});
  E.goMarket.addEventListener('click',()=>setView('market'));
  E.travelBody.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(!b||b.disabled)return;const[r,s]=b.dataset.go.split(':');travel(r,s||null);});
  E.takeAll.addEventListener('click',take);
  E.splitAll.addEventListener('click',splitAll);
  E.sortBar.addEventListener('click',e=>{const b=e.target.closest('[data-sort]');if(b)sortBench(b.dataset.sort);});
  E.bulkBtn.addEventListener('click',()=>{bulk?bulkEnd():bulkStart();});
  E.info.addEventListener('click',e=>{const b=e.target.closest('[data-bulk]');if(!b||b.disabled||!bulk)return;const a=b.dataset.bulk;if(a==='cancel')bulkEnd();else if(a==='go')bulkSell();else bulkPick(a);});
  E.eshopPick.addEventListener('click',e=>{const b=e.target.closest('[data-pick]');if(b&&!b.disabled)listItem(+b.dataset.pick,+b.dataset.tier);});
  E.eshop.addEventListener('click',e=>{const b=e.target.closest('[data-unlist]');if(b)unlist(+b.dataset.unlist);});
  E.offer.addEventListener('click',e=>{const b=e.target.closest('[data-ev]');if(b)evChoice(b.dataset.ev);});
  E.mkBody.addEventListener('click',e=>{
    const h=e.target.closest('[data-hagopen]');if(h){const l=S.mk.lots[+h.dataset.hagopen];if(l){l.hgOpen=true;renderMarket();}return;}
    const g=e.target.closest('[data-hag]');if(g){const[k,m]=g.dataset.hag.split(':');haggle(+k,+m);return;}
    if(e.target.closest('[data-jnote]')){openJnote();return;}
    const b=e.target.closest('[data-lot]');if(b&&!b.disabled)buyLot(+b.dataset.lot);});

  E.tray.addEventListener('pointerdown',e=>{if(e.button>0)return;const el=e.target.closest('.slot');if(!el)return;ctx();const i=+el.dataset.i;drag={i,x:e.clientX,y:e.clientY,moved:false,has:!!S.grid[i],touch:e.pointerType==='touch'};});
  window.addEventListener('pointermove',e=>{
    if(!drag||!drag.has||drag.touch||bulk)return;
    if(!drag.moved){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return;drag.moved=true;startGhost(drag.i);}
    moveGhost(e.clientX,e.clientY);hl(e.clientX,e.clientY);
  });
  window.addEventListener('pointerup',e=>{
    if(!drag)return;const d=drag;drag=null;
    if(!d.moved){if(d.touch&&Math.hypot(e.clientX-d.x,e.clientY-d.y)>10)return;if(d.touch)ghostT=performance.now();tapSlot(d.i);return;}
    E.ghost.hidden=true;const tgt=overEl;clearOver();
    if(tgt&&tgt.classList.contains('slot'))dropSlot(d.i,+tgt.dataset.i);
    else if(tgt&&tgt.classList.contains('case'))display(d.i,+tgt.dataset.ci);
    else renderGrid();
  });
  window.addEventListener('pointercancel',()=>{if(drag&&drag.moved){E.ghost.hidden=true;clearOver();renderGrid();}drag=null;});
  E.tray.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const el=e.target.closest('.slot');if(!el)return;e.preventDefault();tapSlot(+el.dataset.i,true);});

  E.dayGo.addEventListener('click',closeDayCard);
  E.dayEv.addEventListener('click',e=>{const b=e.target.closest('[data-ev]');if(b)evChoice(b.dataset.ev);});
  E.ov.addEventListener('click',e=>{
    const b=e.target.closest('[data-ov]');
    if(b){const a=b.dataset.ov;
      if(a==='close')ovClose();
      else if(a==='next'){const n=S.grid.findIndex(it=>it&&it.t==='rock');if(n>=0)splitShow(n);else ovClose();}
      else if(a==='jcut')jadeCut();
      else if(a==='jsell')jadeSell();
      else if(a==='jnote')openJnote();
      else if(a==='share'&&lastFind){ovClose();shareFind(lastFind);}
      else if(a==='jstart'){const i=+b.dataset.i;if(A)A.alive=false;ovBusy=false;jadeShow(i);}
      return;}
    if(ovBusy)ovSkipAll();
  });
  E.info.addEventListener('click',e=>{
    const b=e.target.closest('[data-act]');if(!b||b.disabled||sel==null)return;const a=b.dataset.act;
    if(a==='close'){sel=null;listMode=null;renderGrid(true);renderInfo();return;}
    if(a==='glue'){const j=+b.dataset.j;if(canMerge(S.grid[sel],S.grid[j])){joinFrag(sel,j);renderGrid();renderInfo();save();}return;}
    if(a==='puzzle'){const it=S.grid[sel];if(it&&it.pz)openPz(it);return;}
    if(a==='listopen'){if(!unl('shop'))return;listMode=sel;renderInfo();return;}
    if(a==='listcancel'){listMode=null;renderInfo();return;}
    if(a==='list'){listItem(sel,+b.dataset.tier);return;}
    if(a==='comm'){commDeliver(b.dataset.c);return;}
    if(a==='novsend'){novSend(sel);return;}
    if(a==='donate'){const it=S.grid[sel],i=sel,dn=collFor(it);if(dn)armBtn(b,'再按一次確認捐出（之後不能賣）',()=>collDonate(dn.b.id,dn.k,{it,where:'grid',i}));return;}
    if(a==='split'){splitShow(sel);}
    else if(a==='gamble'){jadeShow(sel);}
    else if(a==='show')display(sel,null);
    else if(a==='appraise')appraise(sel);
    else if(a==='certuse')appraise(sel,true);
    else if(a==='gluejob')startJob(sel,b.dataset.k,true);
    else if(a==='sell')sell(sel);
    else if(a==='totech'){const it=S.grid[sel];if(it){it.toTech=true;jobs(now());renderInfo();save();}}
    else startJob(sel,a);
  });
  E.cases.addEventListener('click',e=>{
    const u=e.target.closest('[data-unx]');if(u){unexhibit(+u.dataset.unx);return;}
    const c=e.target.closest('.case');if(!c)return;const ci=+c.dataset.ci;
    if(!S.cases[ci]){if(sel!=null&&S.grid[sel])display(sel,ci);else if(S.view==='museum')setView('lab');return;}
    selCase=selCase===ci?null:ci;renderCases();
  });
  E.cinfo.addEventListener('click',e=>{
    const b=e.target.closest('[data-cact]');if(!b||b.disabled||selCase==null)return;const a=b.dataset.cact;
    if(a==='close'){selCase=null;renderCases();}
    else if(a==='unx')unexhibit(selCase);
    else if(a==='appraise'){if(appraiseItem(S.cases[selCase]))renderCases();}
  });
  E.cases.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const c=e.target.closest('.case');if(!c||e.target.closest('[data-unx]'))return;e.preventDefault();c.click();});
  E.staff.addEventListener('click',e=>{const h=e.target.closest('[data-hire]');if(h&&!h.disabled){hireTech();return;}const f=e.target.closest('[data-fire]');if(f)fireTech(+f.dataset.fire);});
  document.querySelectorAll('[data-upg]').forEach(el=>el.addEventListener('click',e=>{const b=e.target.closest('[data-buy]');if(b&&!b.disabled)buy(b.dataset.buy);}));

  E.dexBtn.addEventListener('click',()=>openBook());v80Bind();
  E.shareBtn.addEventListener('click',shareCard);
  E.shareCopy.addEventListener('click',async()=>{if(await copyText(E.shareTxt.value))toast('文字已經複製。');else{copyFail(E.shareTxt);toast('這個瀏覽器不讓網頁直接複製，文字已經選好了。');}});
  document.getElementById('toolBar').addEventListener('click',e=>{const b=e.target.closest('[data-tool]');if(b)setTool(b.dataset.tool);});
  document.getElementById('commBox').addEventListener('click',e=>{const b=e.target.closest('[data-comm]');if(b&&!b.disabled)commDeliver(b.dataset.comm);});
  E.setBtn.addEventListener('click',()=>openModal(E.setModal));
  document.querySelectorAll('.modal').forEach(m=>m.addEventListener('click',e=>{if(e.target===m||e.target.closest('[data-close]'))closeModal(m);}));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&dayOpen){closeDayCard();return;}if(e.key==='Escape'&&!E.ov.hidden){if(ovBusy)ovSkipAll();else ovClose();return;}if(e.key==='Escape')document.querySelectorAll('.modal').forEach(m=>{if(!m.hidden)closeModal(m);});});
  E.dayLen.addEventListener('click',e=>{const b=e.target.closest('[data-min]');if(b)setDayLen(+b.dataset.min);});
  E.soundBtn.addEventListener('click',()=>{S.sound=!S.sound;E.soundBtn.textContent=S.sound?'開':'關';E.soundBtn.setAttribute('aria-pressed',String(S.sound));if(S.sound)sfx.coin();save();});
  E.resetBtn.addEventListener('click',()=>{
    if(Date.now()-resetArm>4000){resetArm=Date.now();E.resetBtn.textContent='再按一次確認';E.resetBtn.classList.add('danger');setTimeout(()=>{if(resetArm&&Date.now()-resetArm>=4000){resetArm=0;E.resetBtn.textContent='重新開始';E.resetBtn.classList.remove('danger');}},4100);return;}
    resetArm=0;E.resetBtn.textContent='重新開始';E.resetBtn.classList.remove('danger');
    clearInterval(typeTimer);typeTimer=null;clearTimeout(waitTimer);waitTimer=null;logQ.length=0;
    S=fresh();normalize();startDay();sel=null;selCase=null;S.seen.intro=1;lastT=now();
    setView('field');renderAll();renderPause();narrate(LINES.intro);save();closeModal(E.setModal);
  });
  if(window.matchMedia){const mq=matchMedia('(min-width: 980px)');const onMq=()=>{};if(mq.addEventListener)mq.addEventListener('change',onMq);else if(mq.addListener)mq.addListener(onMq);}
  document.addEventListener('visibilitychange',()=>{if(document.hidden){autoPause();save();}else autoResume();});
  window.addEventListener('pageshow',()=>{if(!document.hidden)autoResume();});
  window.addEventListener('pagehide',()=>{autoPause();save();lockRelease();});
  window.addEventListener('storage',e=>{if(e.key!==LKEY||!e.newValue)return;try{const L=JSON.parse(e.newValue);if(L&&L.sid!==SID)goPassive();}catch(_){}});
  E.pauseBtn.addEventListener('click',()=>setPaused(!(S&&S.pausedAt)));
  E.bugBtn.addEventListener('click',openBug);E.pauseBug.addEventListener('click',openBug);E.bugSend.addEventListener('click',bugSend);
  E.bugStatus.addEventListener('click',async e=>{if(!e.target.closest('#bugCopyBtn'))return;const t=document.getElementById('bugCopy');if(await copyText(t.value))toast('已經複製。');else{copyFail(t);toast('這個瀏覽器不讓網頁直接複製。文字已經選好，請按 Ctrl+C，手機請長按後選「拷貝」。');}});
  E.digPanel.addEventListener('click',e=>{const b=e.target.closest('[data-dig]');if(!b||b.disabled)return;const a=b.dataset.dig;if(a==='one')digWork(false);else if(a==='all')digWork(true);else if(a==='ship')digShip();else if(a==='quit')armBtn(b,'再按一次放棄',()=>{S.dig=null;toast('放棄了這個發掘。');renderDig();save();});});
  E.bigBox.addEventListener('click',e=>{const b=e.target.closest('[data-big]');if(!b||b.disabled)return;const[a,k]=b.dataset.big.split(':');if(a==='don'){armBtn(b,'再按一次確認捐出',()=>bigAct(a,+k));return;}bigAct(a,+k);});
  E.plats.addEventListener('click',e=>{const b=e.target.closest('[data-plat]');if(b)platDown(+b.dataset.plat);});
  [E.exCard,E.calBody].forEach(el=>el.addEventListener('click',e=>{const b=e.target.closest('[data-ex]');if(b&&!b.disabled)exAct(b.dataset.ex);}));
  E.calStat.addEventListener('click',openCal);E.calBtn.addEventListener('click',openCal);E.calStat.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openCal();}});
  E.pauseGo.addEventListener('click',()=>setPaused(false));
  E.pauseSave.addEventListener('click',()=>{renderSaveUI();openModal(E.setModal);});
  E.lockTake.addEventListener('click',takeOver);
  E.setBtn.addEventListener('click',renderSaveUI);
  E.slots.addEventListener('click',e=>{const a=e.target.closest('[data-ssave]'),b=e.target.closest('[data-sload]');
    if(a){const k=+a.dataset.ssave;if(slotMeta(k))armBtn(a,'再按一次覆蓋',()=>saveSlot(k));else saveSlot(k);}
    else if(b&&!b.disabled){const k=+b.dataset.sload;armBtn(b,'再按一次讀取',()=>loadSlot(k));}});
  E.expBtn.addEventListener('click',showExport);E.impBtn.addEventListener('click',showImport);
  E.xpanel.addEventListener('click',e=>{const b=e.target.closest('[data-x]');if(b)xAction(b.dataset.x,b);});
  E.xpanel.addEventListener('change',async e=>{if(e.target.id!=='xfile'||!e.target.files||!e.target.files[0])return;try{const txt=await e.target.files[0].text();const o=await parseSave(txt);loadState(o.s,o.game);}catch(_){toast('這個檔案讀不出來。');}e.target.value='';});
  document.addEventListener('keydown',e=>{if((e.key==='p'||e.key==='P')&&!e.target.closest('input,textarea,select')&&!e.metaKey&&!e.ctrlKey&&!e.altKey){setPaused(!(S&&S.pausedAt));}});
}
function decorate(){
  // 標題左邊的地質鎚（和工具列同一個圖示）
  E.column.style.backgroundImage=`url(${toolIco('hammer')})`;
}

