/* ================= 暫停、存檔、只讓一個視窗寫入 ================= */
const OFFLINE_MAX=180;
let passive=false,storageOK=true,DL=null,lastBeat=0;
/* iPhone、iPad 和 Safari（WebKit）會把嵌在別的網站裡的頁面的儲存空間設成暫時的：關掉瀏覽器或 App 就清掉 */
const EPH=(()=>{try{const ua=navigator.userAgent||'',inFrame=window.top!==window,ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1),safari=/AppleWebKit/.test(ua)&&/Safari\//.test(ua)&&!/Chrome|Chromium|CriOS|Edg|OPR|Firefox|FxiOS|Android/.test(ua);return inFrame&&(ios||safari);}catch(e){return false;}})();
const TOP=(()=>{try{return window.top===window;}catch(e){return false;}})();
const SITE_URL='https://l46141111.github.io/Under-the-hammer/',SITE_TXT='l46141111.github.io/Under-the-hammer';
const EPH_TXT='在 iPhone、iPad 和 Safari 上，關掉瀏覽器或 App 之後，進度和存檔欄位都會被清掉。';
const SID=Math.random().toString(36).slice(2),LKEY=KEY+':lock',slotKey=k=>KEY+':slot'+k;
try{localStorage.setItem(KEY+':t','1');storageOK=localStorage.getItem(KEY+':t')==='1';localStorage.removeItem(KEY+':t');}catch(e){storageOK=false;}
const lockRead=()=>{try{return JSON.parse(localStorage.getItem(LKEY)||'null');}catch(e){return null;}};
const lockWrite=()=>{try{localStorage.setItem(LKEY,JSON.stringify({sid:SID,t:Date.now()}));}catch(e){}};
const lockBusy=()=>{if(!storageOK)return false;const L=lockRead();return !!(L&&L.sid!==SID&&Date.now()-L.t<6000);};
function lockRelease(){try{const L=lockRead();if(L&&L.sid===SID)localStorage.removeItem(LKEY);}catch(e){}}
function goPassive(){if(passive)return;passive=true;E.lockov.hidden=false;try{ambUpdate();}catch(e){}}
function readSaved(){try{const raw=localStorage.getItem(KEY);const s=raw?JSON.parse(raw):null;return s&&s.v===2?s:null;}catch(e){return null;}}
function resetUI(){npcOpen=false;if(E.npcModal)E.npcModal.hidden=true;clearInterval(typeTimer);typeTimer=null;clearTimeout(waitTimer);waitTimer=null;logQ.length=0;sel=null;selCase=null;bulk=null;listMode=null;jadeI=null;ovBusy=false;if(A)A.alive=false;E.ov.hidden=true;dayOpen=false;E.dayov.hidden=true;}
function useState(s){resetUI();S=s;normalize();sanitize();freezeAway();lastT=now();lastSave=now();setView(S.view||'field');renderAll();renderPause();E.logText.textContent=S.lastLine||'歡迎回來，館長。';}
function takeOver(){const s=readSaved();passive=false;lockWrite();lastBeat=Date.now();E.lockov.hidden=true;if(s)useState(s);toast('改在這個視窗繼續玩。');}
/* 每 2 秒報到一次；別的視窗剛報到過，就換這裡停下來 */
function lockTick(){
  if(!storageOK)return false;
  if(passive){const L=lockRead();if(!L||Date.now()-L.t>=6000)takeOver();return passive;}
  if(Date.now()-lastBeat>=2000){if(lockBusy()){goPassive();return true;}lockWrite();lastBeat=Date.now();}
  return false;
}
/* 暫停：遊戲時鐘停住；關掉頁面也一樣，回來時接著玩 */
function setPaused(on){
  if(!S||passive)return;
  if(on&&!S.pausedAt){S.pausedAt=Date.now();S.autoPause=false;save();}
  else if(on&&S.pausedAt)S.autoPause=false;
  else if(!on&&S.pausedAt){S.pauseTotal=(S.pauseTotal||0)+(Date.now()-S.pausedAt);S.pausedAt=null;S.autoPause=false;lastT=now();save();}
  renderPause();
}
/* 離開就自動暫停：切到別的分頁、關掉頁面時時間停住，回來從離開的地方接著玩。
   自己按的暫停不會被自動解除。 */
function autoPause(){if(!S||passive||S.pausedAt)return;S.pausedAt=Date.now();S.autoPause=true;save();}
function autoResume(){
  if(!S||passive||!S.pausedAt||!S.autoPause)return;
  const away=Date.now()-S.pausedAt;S.pauseTotal=(S.pauseTotal||0)+away;S.pausedAt=null;S.autoPause=false;lastT=now();save();renderPause();
  if(away>60000)toast('歡迎回來，從離開的地方接著玩。');
}
/* 讀進存檔時，時間接在上次存檔那一刻（就算頁面沒來得及自動暫停，例如手機直接關掉） */
function freezeAway(){
  if(!S)return;
  if(S.pausedAt&&S.autoPause){S.pauseTotal=(S.pauseTotal||0)+(Date.now()-S.pausedAt);S.pausedAt=null;S.autoPause=false;}
  if(!S.pausedAt&&typeof S.lastSeen==='number'&&isFinite(S.lastSeen)){const pt=Date.now()-S.lastSeen;if(pt>(S.pauseTotal||0))S.pauseTotal=pt;}
}
function renderPause(){
  const p=!!(S&&S.pausedAt),h=document.getElementById('pauseH');if(h)h.textContent=p&&S.autoPause?'歡迎回來':'暫停中';E.pauseov.hidden=!p;E.pauseBtn.innerHTML=`<i class="hico ${p?'i-play':'i-pause'}" aria-hidden="true"></i>${p?'繼續':'暫停'}`;E.pauseBtn.setAttribute('aria-pressed',String(p));
  if(p){E.pauseInfo.textContent=`${dateTxt(S.day)} · ${E.dayTime.textContent||''} · 經費 ${nt(S.money)}`;}
  try{ambUpdate();}catch(e){}
}
/* 存檔欄位、匯出匯入 */
const realTxt=t=>{const d=new Date(t),p=n=>String(n).padStart(2,'0');return `${d.getMonth()+1}/${d.getDate()} ${p(d.getHours())}:${p(d.getMinutes())}`;};
function slotMeta(k){try{const o=JSON.parse(localStorage.getItem(slotKey(k))||'null');return o&&o.s?o:null;}catch(e){return null;}}
function armBtn(b,label,fn){if(b.dataset.arm&&Date.now()-b.dataset.arm<4000){delete b.dataset.arm;b.classList.remove('danger');fn();return;}const old=b.textContent;b.dataset.arm=Date.now();b.textContent=label;b.classList.add('danger');setTimeout(()=>{if(b.dataset.arm&&Date.now()-b.dataset.arm>=3900){delete b.dataset.arm;b.textContent=old;b.classList.remove('danger');}},4000);}
function renderSaveUI(){
  if(!E.slots)return;
  E.autoSaveTxt.innerHTML=storageOK&&EPH?`<b class="warn">${EPH_TXT}</b>改到遊戲網站 <a href="${SITE_URL}" target="_blank" rel="noopener">${SITE_TXT}</a> 玩，存檔就會保留。想把現在的進度帶過去，先用下面的「匯出」複製代碼，到網站上再「匯入」。`:storageOK?`進度每 5 秒自動存在這個瀏覽器裡。${lastSave?`上次自動存檔：${realTxt(Date.now()-(now()-lastSave))}。`:''}`:'<b class="warn">這個瀏覽器不能自動存檔，關掉頁面進度就會不見。</b>記得用下面的「匯出」把代碼存起來。';
  E.slots.innerHTML=[1,2,3].map(k=>{const m=storageOK?slotMeta(k):null;
    return `<div class="slotrow"><div><b>存檔 ${k}</b><p>${m?`${dateTxt(m.day)} · ${nt(m.money)} · 存於 ${realTxt(m.real)}`:'（空的）'}</p></div><div class="xbtns"><button class="btn" type="button" data-ssave="${k}"${storageOK?'':' disabled'}>存到這裡</button><button class="btn" type="button" data-sload="${k}"${m?'':' disabled'}>讀取</button></div></div>`;}).join('');
}
function saveSlot(k){try{localStorage.setItem(slotKey(k),JSON.stringify({real:Date.now(),game:now(),day:S.day,money:Math.floor(S.money),s:S}));toast(`已經存到「存檔 ${k}」。`);sfx.take();}catch(e){toast('存檔失敗：瀏覽器的儲存空間可能滿了。');}renderSaveUI();}
/* 讀進來的進度從存檔當下的時間接著算（先暫停，按繼續才開始） */
function loadState(s,game){
  if(!s||s.v!==2){toast('這份存檔讀不出來。');return false;}
  s.pausedAt=Date.now();s.pauseTotal=Date.now()-(game||s.lastSeen||Date.now());
  useState(s);save();closeModal(E.setModal);toast(`讀取完成：${dateTxt(S.day)}。按「繼續」開始。`);return true;
}
function loadSlot(k){const m=slotMeta(k);if(!m){toast('這一格是空的。');return;}loadState(m.s,m.game);}
const b64=buf=>{const u=buf instanceof Uint8Array?buf:new Uint8Array(buf);let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s);};
const unb64=t=>{const s=atob(t.replace(/\s+/g,''));const u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u;};
const exportJSON=()=>JSON.stringify({game:'Under the Hammer',v:1,saved:new Date().toISOString(),time:now(),s:S});
async function exportCode(){
  const json=exportJSON();
  if(window.CompressionStream){try{const buf=await new Response(new Blob([json]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();return 'UTH1.'+b64(buf);}catch(e){}}
  return 'UTH0.'+b64(new TextEncoder().encode(json));
}
async function parseSave(txt){
  txt=(txt||'').trim();let json;
  if(txt.startsWith('{'))json=txt;
  else if(txt.startsWith('UTH1.'))json=await new Response(new Blob([unb64(txt.slice(5))]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
  else if(txt.startsWith('UTH0.'))json=new TextDecoder().decode(unb64(txt.slice(5)));
  else throw new Error('bad');
  const o=JSON.parse(json),s=o.s||o;return{s,game:o.time||s.lastSeen};
}
async function showExport(){
  E.xpanel.hidden=false;E.xpanel.innerHTML='<p class="fine">產生代碼中……</p>';
  const code=await exportCode();
  E.xpanel.innerHTML=`<p class="fine">這段代碼就是你目前的進度（${dateTxt(S.day)}）。複製起來存好，在別的瀏覽器或裝置按「匯入」貼上，就能接著玩。</p><textarea class="xcode" id="xcode" rows="4" readonly>${code}</textarea><div class="xbtns"><button class="btn primary" type="button" data-x="copy">複製代碼</button>${DL||TOP?'<button class="btn" type="button" data-x="file">下載存檔檔案</button>':''}</div>`;
}
function showImport(){
  E.xpanel.hidden=false;
  E.xpanel.innerHTML=`<p class="fine">貼上匯出的代碼，或選擇下載的存檔檔案。讀取後，目前的進度會被取代。</p><textarea class="xcode" id="xin" rows="4" placeholder="把存檔代碼貼在這裡"></textarea><div class="xbtns"><button class="btn primary" type="button" data-x="load">讀取這段代碼</button><button class="btn" type="button" data-x="pick">選擇存檔檔案</button></div><input type="file" id="xfile" accept=".json,.txt,application/json,text/plain" hidden>`;
}
async function xAction(a,b){
  if(a==='copy'){const t=document.getElementById('xcode');if(await copyText(t.value))toast('代碼已經複製。');else{copyFail(t);toast('這個瀏覽器不讓網頁直接複製。代碼已經選好，請按 Ctrl+C，手機請長按後選「拷貝」。');}}
  else if(a==='file'&&!DL&&TOP){const u=URL.createObjectURL(new Blob([exportJSON()],{type:'application/json'})),l=document.createElement('a');l.href=u;l.download=`under-the-hammer-day${S.day}.json`;document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),3000);toast('存檔檔案已經下載。');}
  else if(a==='file'){if(!DL)return;try{await DL.save({filename:`under-the-hammer-day${S.day}.json`,data:exportJSON()});toast('存檔檔案已經下載。');}catch(e){if(e&&e.code!=='declined')toast('沒辦法下載檔案，請改用複製代碼。');}}
  else if(a==='load'){const t=document.getElementById('xin');if(!t.value.trim()){toast('先把代碼貼進來。');return;}
    armBtn(b,'再按一次確定讀取',async()=>{try{const o=await parseSave(t.value);loadState(o.s,o.game);}catch(e){toast('這段代碼讀不出來，請確認有完整貼上。');}});}
  else if(a==='pick'){document.getElementById('xfile').click();}
}

/* ================= 開館 ================= */
function boot(data){
  if(booted)return;booted=true;
  let saved=data&&data.save?data.save:null;
  const local=readSaved();if(!saved||saved.v!==2)saved=local;else if(local&&(local.savedReal||local.lastSeen||0)>(saved.savedReal||saved.lastSeen||0))saved=local;
  if(saved&&saved.v!==2)saved=null;
  if(lockBusy())passive=true;else lockWrite();lastBeat=Date.now();
  S=saved||fresh();normalize();sanitize();if(saved)freezeAway();
  if(!saved)startDay();
  pixOverlays();decorate();bind();hallMount();lastT=now();lastSave=now();
  setView(S.view||'field');renderAll();
  if(!saved){S.seen.intro=1;narrate(LINES.intro);}
  else{E.logText.textContent=S.lastLine||'歡迎回來，館長。';}
  renderPause();if(passive)E.lockov.hidden=false;
  if(!storageOK)narrate('這個瀏覽器不能自動存檔，關掉頁面進度就會不見。記得到「設定」把進度匯出成代碼。');
  else if(EPH)narrate('提醒：'+EPH_TXT+'改到遊戲網站 '+SITE_TXT+' 玩，存檔就會保留。網址在「設定」的存檔區。');
  try{if(window.claude&&typeof window.claude.use==='function')window.claude.use('downloads').then(d=>{DL=d||null;}).catch(()=>{});}catch(e){}
  setInterval(tick,100);
}
boot({});
})();
