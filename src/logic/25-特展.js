/* ================= 特展：每一季的第 2、4 週（週一到週日），為期 7 天 ================= */
const EXT=[{name:'入門',reward:20000,rep:4,boost:1.5},{name:'進階',reward:50000,rep:6,boost:1.8},{name:'精選',reward:120000,rep:8,boost:2.2},{name:'大師',reward:300000,rep:12,boost:2.8}];
const EXH=[
  {id:'e_urchin',tier:0,name:'台灣海膽展',set:'urchin',n:3,sp:1,blurb:'台灣的中新世和更新世地層裡，有很多種海膽化石。'},
  {id:'e_twfossil',tier:0,name:'台灣化石入門',set:'twfossil',n:3,sp:2,blurb:'從大漢溪到菜寮溪，看看台灣的地層裡有什麼。'},
  {id:'e_mineral',tier:0,name:'礦物入門展',set:'mineral',n:3,sp:2,blurb:'石英、石榴子石、玫瑰石……礦物和寶石的第一堂課。'},
  {id:'e_trilo',tier:1,name:'三葉蟲特展',set:'trilo',n:3,sp:2,q:60,blurb:'寒武紀的海底，滿地都是三葉蟲。'},
  {id:'e_shark',tier:1,name:'鯊魚的牙齒',set:'shark',n:4,sp:2,blurb:'鯊魚的骨骼是軟骨，留下來的多半只有牙齒。'},
  {id:'e_twgem',tier:1,name:'台灣寶石展',set:'twgem',n:3,sp:2,q:60,blurb:'台灣藍寶、玫瑰石、閃玉，都是台灣自己的石頭。'},
  {id:'e_jade',tier:2,name:'翡翠與寶石',set:'gem',n:5,sp:3,ice:true,blurb:'從賭石到成品，冰地以上的翡翠才撐得起場面。'},
  {id:'e_cephalo',tier:1,name:'菊石和牠的親戚',set:'cephalo',n:3,sp:2,blurb:'菊石、箭石、直角石，都是烏賊和章魚的遠親。'},
  {id:'e_jurassic',tier:2,name:'侏羅紀的海',set:'jurassic',n:4,sp:3,blurb:'一億多年前的歐洲淺海：菊石、箭石、海百合和魚龍。'},
  {id:'e_eocene',tier:2,name:'始新世的湖',set:'eocene',n:4,sp:3,blurb:'五千多萬年前的湖底，魚和昆蟲一層層被保存下來。'},
  {id:'e_ice',tier:2,name:'左鎮的更新世動物',set:'pleisto',n:3,sp:3,blurb:'四不像鹿、古菱齒象、鯨……菜寮溪挖出來的動物。'},
  {id:'e_dino',tier:3,name:'恐龍時代',set:'hellcreek',n:4,sp:3,need:['big_trike','trex'],blurb:'白堊紀最後的日子：三角龍、暴龍和牠們的鄰居。'},
  {id:'e_sea',tier:3,name:'海洋巨獸',set:'sthset',n:4,sp:3,need:['big_whale','megalodon'],blurb:'一千五百萬年前的加州外海，鯨和巨齒鯊。'}];
const EXH_BY=Object.fromEntries(EXH.map(e=>[e.id,e]));
const EX_PERIOD=14,EX_START=8,EX_LEN=7;
const exSlotOf=d=>{const k=Math.floor((d-1)/EX_PERIOD),s=k*EX_PERIOD+EX_START;return{k,start:s,end:s+EX_LEN-1};};
const exSlotK=k=>{const s=k*EX_PERIOD+EX_START;return{k,start:s,end:s+EX_LEN-1};};
function exUpcoming(){const c=exSlotOf(S.day);return S.day<c.start?c:exSlotK(c.k+1);}
function exOptions(k){
  const T=Math.max(0,Math.min(3,S.star-1)),L=t=>EXH.filter(e=>e.tier===t),a=L(T)[(k*5+1)%L(T).length];
  const lo=L(Math.max(0,T-1)).filter(e=>e.id!==a.id),b=lo.length?lo[(k*3+2)%lo.length]:null;return[a,b].filter(Boolean);
}
function exReq(e){
  const items=setItems(e.set),sp=new Set(items.map(it=>it.id)).size,out=[];
  out.push({t:`展出 ${e.n} 件${SETS[e.set].name}（確認過的真品）`,s:`${SETS[e.set].name} ${e.n} 件`,v:items.length,n:e.n});
  if(e.sp>1)out.push({t:`至少 ${e.sp} 種不同的標本`,s:`${e.sp} 種不同的標本`,v:sp,n:e.sp});
  if(e.q){const avg=items.length?Math.round(items.reduce((a,it)=>a+it.q,0)/items.length):0;out.push({t:`這些展品的平均品相 ${e.q} 以上`,s:`平均品相 ${e.q}`,v:avg,n:e.q,raw:true});}
  if(e.ice){const ok=shownAll().some(it=>isReal(it)&&it.id==='jadeite'&&Array.isArray(it.jd)&&it.jd[1]>=2);out.push({t:'其中一件是冰地以上的翡翠',s:'一件冰地以上的翡翠',v:ok?1:0,n:1,bool:true});}
  (e.need||[]).forEach(id=>{const ok=shownAll().some(it=>isReal(it)&&it.id===id);out.push({t:`展出${SPEC[id].name}`,s:SPEC[id].name,v:ok?1:0,n:1,bool:true});});
  return out;
}
const exMet=e=>exReq(e).every(r=>r.v>=r.n);
const exBoost=()=>S.ex&&S.ex.st==='on'?EXT[EXH_BY[S.ex.id].tier].boost:1;
function exReqHTML(e){return `<ul class="req">${exReq(e).map(r=>{const ok=r.v>=r.n;return `<li class="${ok?'ok':''}"><span>${ok?'✓':'・'}</span>${r.t}${r.bool?'':` <b class="num">${r.raw?r.v:Math.min(r.v,r.n)}${r.raw?'':'/'+r.n}</b>`}</li>`;}).join('')}</ul>`;}
function exCardOne(e,slot,mode){
  const T=EXT[e.tier];
  return `<div class="exo${mode==='mine'?' mine':''}"><div class="exh"><b>${e.name}</b><span class="tier t${e.tier}">${T.name}</span></div><p class="meta">${e.blurb}</p>${exReqHTML(e)}<p class="meta">獎勵：贊助金 <b class="g">${nt(T.reward)}</b> · 口碑 +${T.rep} · 展期訪客增加</p>${mode==='pick'?`<button class="btn primary" type="button" data-ex="sign:${e.id}:${slot.k}">報名這一檔</button>`:mode==='mine'&&S.ex.st==='signed'?`<button class="btn" type="button" data-ex="cancel">取消報名</button>`:''}</div>`;
}
function exHTML(compact){
  let h='';
  if(S.ex&&S.ex.st==='on'){const e=EXH_BY[S.ex.id];h+=`<p class="exnow">特展正在展出（${dayName(S.ex.start)}到${dayName(S.ex.end)}，今天是第 ${S.day-S.ex.start+1} 天）。</p>`+exCardOne(e,S.ex,'on');}
  if(S.ex&&S.ex.st==='fail'&&EXH_BY[S.ex.id]&&S.day-S.ex.end<=10)h+=`<p class="exfail">上一檔「${EXH_BY[S.ex.id].name}」沒有辦成。${S.ex.why||'開幕那天展品沒有到齊，或展期中展品被撤下。'}</p>`;
  const up=exUpcoming(),mine=S.ex&&S.ex.k===up.k&&S.ex.st==='signed';
  const opts=exOptions(up.k);
  h+=`<p class="exnext">下一檔特展檔期是<b>${dayName(up.start)}到${dayName(up.end)}</b>，再 ${up.start-S.day} 天開幕。每一季的第 2 週和第 4 週（週一到週日）是特展檔期。</p>`;
  if(mine)h+=exCardOne(EXH_BY[S.ex.id],up,'mine');
  else h+=`<div class="exopts">${opts.map(e=>exCardOne(e,up,S.ex&&S.ex.st==='on'?'view':'pick')).join('')}</div>`;
  if(!compact)h+=`<p class="fine">到目前為止辦過 ${S.exDone||0} 檔特展。博物館的星星越多，接得到的特展越大，贊助也越多。</p>`;
  return h;
}
function exAct(a){
  const[act,id,k]=a.split(':');if(!unlEx())return;
  if(act==='sign'){const up=exUpcoming();if(+k!==up.k||S.day>=up.start)return;if(S.ex&&S.ex.st==='on'){toast('這一檔還在展，等展完再報名下一檔吧。');return;}S.ex={k:up.k,id,st:'signed',start:up.start,end:up.end};sfx.take();toast(`報名了「${EXH_BY[id].name}」，${dayName(up.start)}開幕。`);narrateOnce('exSign',LINES.exSign);}
  else if(act==='cancel'){if(S.ex&&S.ex.st==='signed'){S.ex=null;toast('取消報名了。');}}
  renderExCard();if(!E.calModal.hidden)renderCal();save();
}
function renderExCard(){const el=E.exCard;if(el)el.innerHTML=exHTML(false);}
function exWarn(c){const x=S.ex;if(!x||x.st!=='on'||!isReal(c))return '';const e=EXH_BY[x.id];if(!(SETS[e.set].ok(c.id)||(e.need||[]).includes(c.id)))return '';return `<p class="hint">這件正在特展「${e.name}」裡展出。</p>`;}
/* 早上：開幕；晚上：檢查展品還在不在、最後一天發獎勵 */
function exMorning(){
  const x=S.ex;if(!x)return;
  if(x.st==='signed'&&S.day===x.start){if(exMet(EXH_BY[x.id])){x.st='on';S.cardNotes.push({t:`特展「${EXH_BY[x.id].name}」今天開幕！展期 ${EX_LEN} 天。`,c:'good'});}
    else S.cardNotes.push({t:`特展「${EXH_BY[x.id].name}」今天開幕，可是展品還沒到齊。趕在今天閉館前補上，還來得及。`,c:'warn'});}
  else if(x.st==='signed'&&S.day>x.start){x.st='fail';x.why='開幕日已經過了，這一檔沒有開幕。';S.cardNotes.push({t:`特展「${EXH_BY[x.id].name}」的開幕日已經過了，這一檔沒有辦成。`,c:'warn'});}
}
function exEvening(){
  const x=S.ex;if(!x)return;const e=EXH_BY[x.id],T=EXT[e.tier];
  if(x.st==='signed'&&S.day===x.start){if(exMet(e)){x.st='on';S.cardNotes.push({t:`特展「${e.name}」補齊展品，順利開幕了。`,c:'good'});}else{x.st='fail';x.why=`開幕那天展品沒有到齊：${exReq(e).filter(r=>r.v<r.n).map(r=>r.s).join('、')}。`;S.rep=clamp(S.rep-2,0,100);S.cardNotes.push({t:`特展「${e.name}」的展品沒有到齊，這一檔只好取消，口碑受了點影響。`,c:'warn'});return;}}
  if(x.st!=='on')return;
  if(!exMet(e)){x.st='fail';x.why=`展期中展品被撤下，少了：${exReq(e).filter(r=>r.v<r.n).map(r=>r.s).join('、')}。`;S.rep=clamp(S.rep-3,0,100);S.cardNotes.push({t:`特展「${e.name}」的展品被撤下，展覽提前結束，贊助也落空了。`,c:'warn'});return;}
  if(S.day>=x.end){x.st='done';S.exDone=(S.exDone||0)+1;const rw=Math.round(T.reward*modM('exBonus')/100)*100;S.money+=rw;S.stats.earned+=rw;S.rep=clamp(S.rep+T.rep,0,100);skXP('biz',25);
    (S.exHist=S.exHist||[]).push({id:x.id,day:S.day});
    S.cardNotes.push({t:`特展「${e.name}」圓滿結束！贊助單位撥下 ${nt(rw)}，口碑 +${T.rep}。`,c:'good'});}
}


