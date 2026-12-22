/* ================= 委託：固定人物來拜託你找東西、展東西 ================= */
// deliver：交出符合條件的標本（真品、處理好、品相夠）；show：某個主題展出 n 件、放滿 days 天
const COMM_MAX=()=>S.star>=3?3:2;
const commOk=it=>it&&it.t==='spec'&&it.st==='ok'&&isReal(it);
function commMatch(c,it){return commOk(it)&&it.id===c.sp&&it.q>=c.q;}
function commHave(c){return S.grid.filter(it=>commMatch(c,it)).length;}
const commWho=()=>['zhou','kun','you','lin'].filter(w=>(S.npcMet||{})[w]&&(w!=='kun'||unl('market'))&&(w!=='you'||unl('events'))&&(w!=='lin'||unl('abroad')));
function commSpecies(who){
  const sites=Object.keys(SITES).filter(id=>siteOpen(id)&&(who==='lin'?SITES[id].region!=='tw'||id==='cailiao':SITES[id].region==='tw'));
  let ids=[...new Set(sites.flatMap(id=>SITES[id].rows.flatMap(L=>L.con.map(c=>c[0]))))].filter(id=>SPEC[id]&&!SPEC[id].res&&SPEC[id].val>0&&tierOf(id)<=2);
  if(who==='kun'){const gem=['rosestone','garnet','quartz_tw','bluechal','chalcedony'].filter(id=>ids.includes(id));ids=gem.length&&rnd()<.6?gem:ids.filter(id=>SPEC[id].val>=800);}
  if(who==='zhou')ids=ids.filter(id=>SPEC[id].val>=400);
  ids=ids.filter(id=>!(S.comm||[]).some(c=>c.sp===id));
  if(!ids.length)return null;const id=pick(ids),site=sites.find(s=>SITES[s].rows.some(L=>L.con.some(c=>c[0]===id)));return{id,site};
}
function commMake(who){
  const id='c'+(S.commN=(S.commN||0)+1);
  if(who==='you'){
    const sets=schoolThemes().filter(k=>!(S.comm||[]).some(c=>c.set===k));if(!sets.length)return null;const k=pick(sets),nm=SETS[k].name;
    return{c:{id,who,kind:'show',set:k,n:2,days:3,prog:0,due:S.day+12,rep:4,m:0,t:`展出 2 件${nm}，放滿 3 天`},lines:[
      `「館長！我們班下個月要做一份報告，題目是${nm}！」`,
      `「你可以在展示櫃放兩件${nm}嗎？放三天就好，我會帶同學來看！」`,
      '她想了想，又補一句：「真的喔，不可以是假的喔。」']};
  }
  const sp=commSpecies(who);if(!sp)return null;const d=SPEC[sp.id],s=SITES[sp.site];
  if(who==='zhou'){const q=rint(5,12)*5,m=Math.max(1500,Math.round(valOf({id:sp.id,q:q+15,st:'ok'})*1.6/100)*100);
    return{c:{id,who,kind:'deliver',sp:sp.id,n:1,q,due:S.day+14,m,rep:2,t:`交一件${d.name}（品相 ${q} 以上）`},lines:[
      '「館長，又來打擾了。」',
      `「學會下個月要辦一場小展覽，想找一件${s.short}的${d.name}。品相好一點的，${q} 以上。」`,
      `「說是借，其實是想跟你買，學會的經費可以付你 ${nt(m)}。兩個禮拜內有的話，交給我就好。」`]};}
  if(who==='kun'){const q=rint(4,10)*5,m=Math.max(1000,Math.round(valOf({id:sp.id,q:q+10,st:'ok'})*1.4/100)*100);
    return{c:{id,who,kind:'deliver',sp:sp.id,n:1,q,due:S.day+10,m,rep:0,t:`交一件${d.name}（品相 ${q} 以上）`},lines:[
      '「館長，有生意上門。」',
      `「有個客人在找${d.name}，指定要真品，品相 ${q} 以上。你手上有的話，我用行情價的一點四倍收，${nt(m)}。」`,
      '「十天內喔，客人等不了太久。」']};}
  if(who==='lin'){const q=rint(8,12)*5,m=Math.round(valOf({id:sp.id,q:75,st:'ok'})*2*2/100)*100+5000;
    return{c:{id,who,kind:'deliver',sp:sp.id,n:2,q,due:S.day+21,m,rep:4,t:`交兩件${d.name}（品相 ${q} 以上）`},lines:[
      `「研究室最近在比對${s.name}的標本，需要兩件${d.name}，品相 ${q} 以上。」`,
      `「研究經費可以付你 ${nt(m)}。論文發表的時候，也會在致謝裡寫上你的博物館。」`,
      '「三個禮拜內交給我就可以，不急。」']};}
  return null;
}
// 每天早上：有空位、而且有熟識的人，偶爾會有人來拜託
function commMorning(){
  if(!S.comm)S.comm=[];
  S.comm.forEach(c=>{if(S.day>c.due&&!c.gone){c.gone=true;S.cardNotes.push({t:`${NPC[c.who].name}的委託（${c.t}）到期了。${c.who==='you'?'小柚說沒關係，下次再拜託你。':c.who==='lin'?'她說沒關係，下次再麻煩你。':'他說沒關係，下次再麻煩你。'}`});}});
  S.comm=S.comm.filter(c=>!c.gone);
  if(S.day<4||S.comm.length>=COMM_MAX()||(S.npcQ||[]).length||rnd()>.3)return;
  const who=commWho().filter(w=>!S.comm.some(c=>c.who===w));if(!who.length)return;
  const o=commMake(pick(who));if(!o)return;
  npcQueue(o.c.who,o.lines,[{t:'好，我試試看',primary:true,fn:()=>{S.comm.push(o.c);renderComm();toast(`接下委託：${o.c.t}`);}},{t:'這次先不要',fn:()=>{}}]);
}
function commEvening(){
  (S.comm||[]).forEach(c=>{if(c.kind!=='show'||c.done)return;if(themeCount(c.set)>=c.n){c.prog++;if(c.prog>=c.days)commFinish(c,true);}});
  S.comm=(S.comm||[]).filter(c=>!c.done);
}
function commFinish(c,quiet){
  c.done=true;skXP('biz',8);S.money+=c.m;S.stats.earned+=c.m;S.rep=clamp(S.rep+c.rep,0,100);S.npcLv=S.npcLv||{};S.npcLv[c.who]=(S.npcLv[c.who]||0)+1;
  const rw=[c.m?`${nt(c.m)}`:'',c.rep?`口碑 +${c.rep}`:''].filter(Boolean).join('、');
  const msg=c.who==='you'?`小柚帶著同學來看了${SETS[c.set].name}，大家都說好好看。${rw}。隔天，她的同學又帶了家人來。`:c.who==='lin'?`林博士收下了標本：「謝謝，幫了大忙。」${rw}。`:c.who==='kun'?`阿坤點點頭：「爽快！」${rw}。`:`周伯小心地把標本包好：「學會那邊會很高興。」${rw}。`;
  if(c.who==='you')S.bonusV=S.day+1;
  if(quiet)S.cardNotes.push({t:msg,c:'good'});else{toast(msg);sfx.coin();}
  commPerk(c.who);
}
// 交情夠了，會回送一點東西
function commPerk(who){
  const lv=(S.npcLv||{})[who];if(lv!==3)return;
  if(who==='zhou'){const u=UPG.find(x=>x.id==='map');const gift=S.upg.map<u.max;if(gift)S.upg.map++;else{S.money+=8000;}
    npcQueue('zhou',['「這陣子麻煩你很多次了。」',gift?'他從背包拿出一張摺得整整齊齊的舊地質圖：「這是我以前用的，上面有我畫的記號。拿去，換露頭的時候用得上。」':'「這是一點心意，拿去買工具吧。」'],[{t:'謝謝周伯',primary:true,fn:()=>{renderShop();renderOcBtn();}}]);}
  else if(who==='kun')npcQueue('kun',['「館長，你是我的老客戶了。」','「以後在建國玉市跟我買東西，我都算你九折。不過，真的假的你還是自己看喔，哈哈。」'],[{t:'謝謝阿坤',primary:true}]);
  else if(who==='you')npcQueue('you',['「館長！老師說我們班的報告是全年級寫得最好的！」','「她說以後每個學期都要帶學弟妹來你這裡校外教學！」'],[{t:'太好了',primary:true}]);
  else if(who==='lin')npcQueue('lin',['「我們合作得很順利。」','「以後你挖到看不懂的東西，直接寄來研究室，我們優先幫你看。」'],[{t:'謝謝林博士',primary:true}]);
}
function commDeliver(id){
  const c=(S.comm||[]).find(x=>x.id===id);if(!c||c.kind!=='deliver')return;
  const ok=S.grid.map((it,i)=>({it,i})).filter(o=>commMatch(c,o.it)).sort((a,b)=>a.it.q-b.it.q);
  if(ok.length<c.n){sfx.deny();toast(`工作台上要有 ${c.n} 件符合條件的${SPEC[c.sp].name}。展示櫃裡的要先撤下來。`);return;}
  ok.slice(0,c.n).forEach(o=>{S.grid[o.i]=null;});sel=null;
  commFinish(c,false);S.comm=S.comm.filter(x=>!x.done);
  if(S.view==='museum')hallNpc(c.who);
  renderGrid();renderInfo();renderComm();hud(now());save();
}
function renderComm(){
  const el=document.getElementById('commBox');if(!el)return;const L=S.comm||[],N=S.novPend;
  if(!L.length&&!N){el.hidden=true;el.innerHTML='';if(E.musDot&&!offerPending())E.musDot.hidden=!cerPending();return;}
  el.hidden=false;
  el.innerHTML=`<h3 class="sh top">委託</h3><div class="comms">${L.map(c=>{const left=c.due-S.day,nm=NPC[c.who].name;
    const prog=c.kind==='show'?`目前展出 ${Math.min(themeCount(c.set),c.n)}/${c.n} 件 · 已經放了 ${c.prog}/${c.days} 天`:`工作台上符合的：${commHave(c)}/${c.n} 件`;
    const btn=c.kind==='deliver'?`<button class="btn${commHave(c)>=c.n?' primary':''}" type="button" data-comm="${c.id}"${commHave(c)>=c.n?'':' disabled'}>交給${nm}</button>`:'';
    return `<div class="comm"><canvas class="cpic" data-npc="${c.who}" width="14" height="23" aria-hidden="true"></canvas><div><b>${nm}：${c.t}</b><p class="meta">${prog} · ${left>0?`還有 ${left} 天`:'今天到期'} · 報酬：${[c.m?nt(c.m):'',c.rep?`口碑 +${c.rep}`:''].filter(Boolean).join('、')}</p></div>${btn}</div>`;}).join('')}${N?`<div class="comm"><canvas class="cpic" data-npc="lin" width="14" height="23" aria-hidden="true"></canvas><div><b>林博士：研究你寄去的化石</b><p class="meta">${N.due-S.day>0?`論文大約還要 ${N.due-S.day} 天`:'快要有結果了'}</p></div></div>`:''}</div>`;
  if(E.musDot&&!offerPending())E.musDot.hidden=!(commReady()||cerPending());
  el.querySelectorAll('canvas[data-npc]').forEach(cv=>{const P=commPic(cv.dataset.npc);cv.width=P.width;cv.height=P.height;cv.getContext('2d').drawImage(P,0,0,P.width,P.height);});
}
const commReady=()=>(S.comm||[]).some(c=>c.kind==='deliver'&&commHave(c)>=c.n);
const commPicC={};function commPic(w){return commPicC[w]||(commPicC[w]=pplMake(null,w).fr[0][1]);}

/* ================= 新種：極少見的發現 → 寄給研究室 → 論文發表 → 鎮館之寶 ================= */
// 機率很低、沒有保底。每個產地最多發現一次。新種的學名是遊戲虛構的，說明裡會寫清楚。
const NOV={
  dahan:{rows:[2,3,4],p:.004,unk:'unk_dahan',nov:'nov_dahan',days:28},
  shuinan:{rows:[2,4],p:.004,unk:'unk_shuinan',nov:'nov_shuinan',days:28}
};
Object.assign(SPEC,{
  unk_dahan:{name:'看不出是什麼的螃蟹化石',sn:'不明螃蟹',cat:'化石',proc:'prep',size:'s',ap:3,val:0,res:true,nodex:true,g:'galene',bg:'#A8916A',fg:'#5E4A30',hi:'#C9B07A',vk:'crab',mp:'sandstone',
    desc:'外形像靜蟹，可是甲殼邊緣的棘刺和表面的顆粒，跟圖鑑上的顆粒靜蟹都對不起來。也許是一種還沒有人描述過的螃蟹，該請專家看看。',find:'大漢溪。'},
  nov_dahan:{name:'許氏靜蟹',sn:'許氏靜蟹',sci:'Galene hsui',auth:'（遊戲虛構）',tax:'節肢動物門 · 軟甲綱 · 十足目 Decapoda · 靜蟹科 Galenidae',cat:'化石',proc:'prep',size:'s',ap:9,val:0,res:true,nodex:true,g:'galene',bg:'#A8916A',fg:'#5E4A30',hi:'#E3C98A',vk:'crab',mp:'sandstone',
    desc:'外公筆記最後一頁寫的那種靜蟹：你的博物館在大漢溪找到、由林博士發表的新種。種小名 hsui 取自外公的姓，因為最早注意到牠的是他。這件是正模標本，也就是命名時依據的那一件。（這是遊戲虛構的物種，學名不是真的。）',find:'大漢溪。'},
  unk_shuinan:{name:'看不出是什麼的海膽化石',sn:'不明海膽',cat:'化石',proc:'prep',size:'s',ap:3,val:0,res:true,nodex:true,g:'astriclypeus',bg:'#B7A27A',fg:'#E6D6AE',hi:'#9C8458',vk:'urchin',mp:'sandstone',
    desc:'扁平的盾形海膽，殼上的花瓣紋路和缺刻的位置，跟圖鑑上的高雅孔盾海膽不太一樣。也許是一種還沒有人描述過的海膽，該請專家看看。',find:'水湳洞。'},
  nov_shuinan:{name:'水湳洞孔盾海膽',sn:'水湳洞孔盾海膽',sci:'Astriclypeus shuinanensis',auth:'（遊戲虛構）',tax:'棘皮動物門 · 海膽綱 · 盾形目 Clypeasteroida · 星盾海膽科 Astriclypeidae',cat:'化石',proc:'prep',size:'s',ap:8,val:0,res:true,nodex:true,g:'astriclypeus',bg:'#B7A27A',fg:'#EFE0B8',hi:'#C9A24A',vk:'urchin',mp:'sandstone',
    desc:'你的博物館在水湳洞發現、由林博士發表的新種，種名取自發現地。這件是正模標本，也就是命名這個物種時依據的那一件，所以不能賣。（這是遊戲虛構的物種，學名不是真的。）',find:'水湳洞。'}
});
TIER4.push('unk_dahan','unk_shuinan');
// 敲下岩塊的時候決定：符合產地和層位、這個產地還沒發現過，才有很小的機會
function novRoll(site,row,hid){
  const N=NOV[site];if(!N||!hid||!N.rows.includes(row))return hid;
  S.nov=S.nov||{};if(S.nov[site])return hid;
  const p=novP(site,N.p);if(rnd()<p){S.nov[site]='found';S.story.nb=0;return N.unk;}if(p!==N.p)S.story.nb++;return hid;
}
const isUnk=it=>it&&it.t==='spec'&&/^unk_/.test(it.id);
function novSend(i){
  const it=S.grid[i];if(!isUnk(it)||it.st!=='ok')return;
  const site=it.id.slice(4),N=NOV[site];
  S.grid[i]=null;sel=null;S.novPend={site,due:S.day+N.days-(((S.npcLv||{}).lin||0)>=3?7:0),q:it.q};sfx.take();
  const met=(S.npcMet||{}).lin;
  npcQueue('lin',met?['「收到了！這件真的很特別。」','「我會跟研究室的同事一起比對文獻和其他標本。如果真的是新種，大概一季左右，論文就能投出去。」','「有結果我第一個通知你。」']:
    ['你把化石寄到周伯介紹的大學古生物研究室。幾天後，一位研究員打電話來。',
     '「館長你好，我是林博士，周伯是我以前的老師。你寄來的化石我們看過了，」她的聲音聽得出有點興奮，「跟目前發表過的物種都對不起來。」',
     '「我們會好好比對文獻和其他標本。如果真的是新種，大概一季左右就能發表，正模標本會還給你的博物館保存。」'],[{t:'麻煩你了',primary:true}]);
  toast('寄出去了。結果出來之前，可以在博物館的「委託」區看進度。');
  renderGrid();renderInfo();renderComm();save();
}
function novMorning(){
  const P=S.novPend;if(!P||S.day<P.due)return;
  const N=NOV[P.site],d=SPEC[N.nov];S.novPend=null;S.nov[P.site]='pub';
  const it={t:'spec',id:N.nov,st:'ok',q:clamp(P.q+rint(0,6),40,99),cert:'real',fake:false,comp:false,src:P.site,holo:true};
  const placed=placeItem(it,null);
  S.rep=clamp(S.rep+15,0,100);S.money+=30000;S.stats.earned+=30000;S.pressBoost=S.day+7;
  S.cardNotes.push({t:`論文刊出來了！新種「${d.name}」（${d.sci}）正式發表，口碑 +15，研究獎助 ${nt(30000)}。${placed?'正模標本已經送回標本工坊。':'正模標本送回來了，可是工作台和標本箱都滿了，先清出空間吧。'}`,c:'good'});
  npcQueue('lin',[`「館長，論文刊出來了！」`,P.site==='dahan'?`「新種命名為 <i>${d.sci}</i>，許氏靜蟹。種小名 hsui 是用你外公的姓取的——最早注意到牠的，是他。」`:`「新種命名為 <i>${d.sci}</i>，種名取自發現地${SITES[P.site].short}。」`,'「正模標本，也就是命名時依據的那一件，會保存在你的博物館。」',
    '「這件是你們館的鎮館之寶了。報紙那邊應該也會來採訪喔。」'],[{t:'太好了',primary:true,fn:()=>{fanfare(4);}}]);
  if(!placed)S.novWait=it;
}
function novRetry(){if(S.novWait&&placeItem(S.novWait,null)){S.novWait=null;toast('正模標本送到標本工坊了。');renderGrid();}}
const novList=()=>Object.keys(NOV).filter(k=>(S.nov||{})[k]==='pub').map(k=>NOV[k].nov);

