/* ================= 館藏計畫：外公的平面圖上畫了七間展廳 ================= */
// 標本捐進館藏後，固定展在那間展廳，不能再賣。一間展廳的計畫全部完成，就正式開放：
// 開放的展廳每天會吸引訪客、提高口碑，也算進博物館評鑑。
// 一般的格子要「處理好、確認是真品」（自己採集或鑑定為真）；特別計畫各有條件。
const WINGS=[
  {id:'tw',name:'台灣地質廳',short:'台灣',room:'外公的書房',col:{wall:'#4F6B52',wallP:'#5A785D',ban:'#2F5D3A'},plan:()=>v80Book(),hint:'找到外公的筆記之後',
    b:[{id:'tw_dahan',name:'大漢溪的淺海',d:'大溪內柵的桂竹林層，是幾百萬年前的淺海。顆粒靜蟹、餅乾海膽和螺貝，都埋在同一片砂岩裡。',s:['sanddollar','crab','snail','oyster'],r:{m:3000,perk:'boots'}},
       {id:'tw_shuinan',name:'水湳洞的海膽',d:'瑞芳水湳洞的南港層，大約一千五百萬年前。不同的海膽住在不同的海底，留在不同的地層裡。',s:['star_urchin','heart_urchin','cid_spine','trace'],r:{m:5000,perk:'lens'}},
       {id:'tw_cailiao',name:'菜寮溪的貝殼和牙齒',pl:'菜寮溪',d:'左鎮的崎頂層是更新世的淺海。貝殼、心形海膽和鯊魚牙，常常一起被溪水沖出來。',s:['shell','urchin_tw','sharktooth','sharktooth'],r:{m:5000,perk:'probe'}},
       {id:'tw_zuojhen',name:'左鎮的更新世動物',pl:'左鎮的動物',d:'四不像鹿、古菱齒象和鯨，都是從菜寮溪的含骨砂礫和泥岩裡挖出來的。',s:['deer','eleph','whale'],r:{m:15000,perk:'compass'}}]},
  {id:'gem',name:'礦物寶石廳',short:'礦物寶石',room:'舊客廳',col:{wall:'#2E3A5C',wallP:'#36446A',ban:'#4A2E6A'},plan:()=>unl('east'),hint:'東部的產地開放之後',
    b:[{id:'gem_east',name:'東部的石頭',d:'花蓮三棧溪的河床轉石，和台東都蘭山的熱液脈。',s:['rosestone','garnet','quartz_tw','bluechal','chalcedony'],r:{m:8000,perk:'saw'}},
       {id:'gem_jade',name:'玉市的櫃子',d:'建國假日玉市裡，有台灣自己的閃玉和文石，也有從國外來的琥珀和紫水晶。都要確認是真的。',s:['jade_tw','wenshi','amber','amethyst'],r:{m:8000,perk:'loupe'}},
       {id:'gem_ark',name:'阿肯色的水晶',pl:'阿肯色',d:'阿肯色州 Mount Ida 一帶的石英脈，出產又大又透明的石英晶體。',s:['ark_quartz','ark_cluster'],r:{m:10000}},
       {id:'gem_mm',name:'緬甸的寶石',d:'曼德勒玉石市場的翡翠、紅寶石和尖晶石。翡翠要冰地以上的。',s:[{s:'jadeite',ice:true,l:'冰地以上的翡翠'},'ruby','spinel'],r:{m:30000}}]},
  {id:'paleo',name:'古生代廳',short:'古生代',room:'二樓東邊的小房間',col:{wall:'#5A5850',wallP:'#64625A',ban:'#5A4A2A'},plan:()=>unl('abroad'),hint:'可以出國之後',
    b:[{id:'pal_cam',name:'寒武紀的海底',pl:'寒武紀',d:'猶他州的 Wheeler 頁岩，大約五億年前的海底，三葉蟲多得數不清。',s:['elrathia','peronopsis','asaphiscus'],r:{m:10000}},
       {id:'pal_ma',name:'撒哈拉邊緣的化石店',pl:'摩洛哥',d:'摩洛哥 Erfoud 的三葉蟲和直角石。修補、拼湊、翻模的很多，三葉蟲一定要是真的。',s:['tri_ma','orth'],r:{m:6000}}]},
  {id:'meso',name:'中生代海洋廳',short:'中生代',room:'二樓中間的房間',col:{wall:'#2E5560',wallP:'#355E6A',ban:'#1E4A5A'},plan:()=>unl('abroad'),hint:'可以出國之後',
    b:[{id:'mes_char',name:'侏羅紀海岸',d:'英國 Charmouth 的懸崖，是侏羅紀早期的海底。暴風雨過後，海灘上會多出新的化石。',s:['promicro','asteroc','belem','pentac','ichthyo'],r:{m:15000}},
       {id:'mes_soln',name:'石板裡的海',d:'德國 Eichstätt 的 Solnhofen 板狀石灰岩，是侏羅紀晚期的潟湖。樹枝石不是化石，是礦物長出來的花紋。',s:['saccoc','leptol','solnammo','dendrite'],r:{m:12000}},
       {id:'mes_ceph',name:'菊石和牠的親戚',pl:'頭足類',d:'菊石、箭石、直角石，都是烏賊和章魚的遠親。',s:['ammonite','belem','orth'],r:{m:8000}}]},
  {id:'ceno',name:'新生代廳',short:'新生代',room:'二樓西邊的房間',col:{wall:'#685C3E',wallP:'#726646',ban:'#6A4A1E'},plan:()=>unl('abroad'),hint:'可以出國之後',
    b:[{id:'cen_gr',name:'始新世的湖',d:'懷俄明州的 Green River 層，五千多萬年前的湖底，魚和昆蟲一層層被保存下來。',s:['knightia','diplomystus','mioplosus','gr_insect'],r:{m:20000}},
       {id:'cen_sth',name:'加州外海',d:'Sharktooth Hill 的骨層，大約一千五百萬年前的海底，鯊魚和鯨留下了牙齒和骨頭。',s:['planus','aulo_tooth','bulla'],r:{m:12000}}]},
  {id:'dino',name:'恐龍與巨獸廳',short:'恐龍巨獸',room:'後院的倉庫',col:{wall:'#74503A',wallP:'#7E5A42',ban:'#7A1E1E'},plan:()=>unl('abroad'),hint:'可以出國之後',
    b:[{id:'din_hc',name:'白堊紀最後的河岸',pl:'白堊紀的河岸',d:'蒙大拿州的 Hell Creek 層，白堊紀最末期的河流沉積。',s:['gar','turtle','hadro','cera'],r:{m:15000}},
       {id:'din_big',name:'大型骨架',d:'三角龍和抹香鯨類的骨架。倉庫的屋頂夠高，兩副都擺得下。捐進來以後，要等這間展廳開放，才算在評鑑的「展出的大型化石」裡。',s:[{s:'big_trike',big:true},{s:'big_whale',big:true}],r:{m:60000}}]},
  {id:'top',name:'鎮館之寶',short:'鎮館之寶',room:'樓梯間的小房間',col:{wall:'#4A2430',wallP:'#552B39',ban:'#5A1A26'},plan:()=>unl('abroad'),hint:'可以出國之後',
    b:[{id:'top_rare',name:'千中選一',d:'每一件都是很多人一輩子也挖不到、買不到的。',s:['cidaroid','megalodon','mesolim','rhino','trex'],r:{m:50000}},
       {id:'top_nov',name:'新種',d:'你的博物館發現、林博士發表的新種。',s:[{s:'nov_dahan',nov:true,l:'大漢溪的新種'},{s:'nov_shuinan',nov:true,l:'水湳洞的新種'}],r:{m:0,rep:10}}]}
];
// 特別計畫：不屬於任何一間展廳，捐進來的標本收在館藏庫房
const SPECIAL={id:'sp',name:'特別計畫',short:'特別計畫',room:'館藏庫房',plan:()=>v80Book(),
  b:[{id:'sp_hc',name:'恆春的潟湖',d:'恆春西台地的四溝層，大約十萬年前是一座潟湖。頭溝、三溝、四溝各撿一點，就拼得出當時的樣子。',s:['tegil','murex','charyb','macroph','clio'],r:{m:10000}},
     {id:'sp_hcs',name:'四溝層的螺和貝',d:'四溝層的貝類超過 250 種。這幾種在論文或《台灣貝類化石誌》裡，都有四溝層的紀錄。',s:['turfil','tusk','bonnet','morum','murexl','pinna','pecten'],r:{m:15000}},
     {id:'sp_hcw',name:'頭溝的鬚鯨',d:'整副鬚鯨骨架。捐進來以後固定收在館藏庫房。',s:[{s:'big_hcwhale',big:true}],r:{m:30000,rep:5}},
     {id:'sp_fake',name:'仿品教材',d:'三件不同種類、已經確認是假的標本。拿來教訪客認識假貨長什麼樣子。',s:[{t:'fake',l:'確認過的仿品'},{t:'fake',l:'確認過的仿品'},{t:'fake',l:'確認過的仿品'}],dist:'id',r:{m:3000,rep:3}},
     {id:'sp_self',name:'親手挖的',d:'五件自己採集的標本，來自五個不同的產地。',s:[{t:'self',l:'自己採集'},{t:'self',l:'自己採集'},{t:'self',l:'自己採集'},{t:'self',l:'自己採集'},{t:'self',l:'自己採集'}],dist:'src',r:{m:8000}},
     {id:'sp_q90',name:'完美品相',d:'三件品相 90 以上的真品。',s:[{t:'q90',l:'品相 90 以上'},{t:'q90',l:'品相 90 以上'},{t:'q90',l:'品相 90 以上'}],r:{m:10000}},
     {id:'sp_glue',name:'修復師的驕傲',d:'一件清修時裂開、再用它自己的另一半黏回去的標本。修復痕跡看得出來，但這是誠實的修復。',s:[{t:'glued',l:'誠實黏回去的標本'}],r:{m:5000,xp:['prep',40]}}]};
SPECIAL.b=SPECIAL.b.map(b=>({...b,s:b.s.filter(x=>!HOLD.includes(x.s||x))})).filter(b=>b.s.length);
const PERKS={
  boots:{name:'外公的雨鞋',d:'在溪床上走得穩，每天體力 +2'},
  lens:{name:'外公的放大鏡',d:'在市集，比較有機會看出補過、拼過的地方'},
  probe:{name:'外公的牙科探針',d:'自己清修化石的損壞機率 −20%'},
  compass:{name:'外公的地質羅盤',d:'每天可以多換 1 片露頭'},
  saw:{name:'外公的切割機',d:'切磨費 −25%'},
  loupe:{name:'寶石放大鏡',d:'寶石的鑑定費 −25%'}
};
const BUNDLES=[];WINGS.concat([SPECIAL]).forEach(w=>w.b.forEach(b=>{b.w=w.id;b.s=b.s.map(x=>typeof x==='string'?{s:x}:x);BUNDLES.push(b);}));
const BUNDLE_BY=Object.fromEntries(BUNDLES.map(b=>[b.id,b])),WING_BY=Object.fromEntries(WINGS.concat([SPECIAL]).map(w=>[w.id,w]));

const collArr=b=>S.coll.b[b.id]||(S.coll.b[b.id]=Array(b.s.length).fill(null));
const collDoneB=b=>!!S.coll.done[b.id];
const wingOpen=id=>!!S.coll.open[id];
const wingsOpen=()=>WINGS.filter(w=>wingOpen(w.id)).length;
const wingPlanned=w=>{try{return !!w.plan();}catch(e){return false;}};
// 這件標本放得進這一格嗎（不看同一個計畫裡有沒有重複）
function slotFits(sl,it){
  if(!it||it.t!=='spec'||it.st!=='ok')return false;
  if(sl.t==='fake')return it.cert==='fake';
  if(sl.nov)return it.id===sl.s||it.id===sl.s+'_cast';
  if(!isReal(it))return false;
  if(sl.t==='self')return it.cert==='self'&&!!SITES[it.src]&&!SPEC[it.id].res;
  if(sl.t==='q90')return it.q>=90&&!SPEC[it.id].res;
  if(sl.t==='glued')return !!it.glued;
  if(sl.s&&it.id!==sl.s)return false;
  if(sl.ice)return Array.isArray(it.jd)&&it.jd[1]>=2;
  return true;
}
// 計畫裡要求「不同種類」或「不同產地」時，跟已經捐的比
function bundleFits(b,k,it){
  if(collArr(b)[k]||!slotFits(b.s[k],it))return false;
  if(b.dist){const have=collArr(b).filter(Boolean);if(have.some(x=>b.dist==='id'?x.id===it.id:x.src===it.src))return false;}
  return true;
}
// 工作台和標本箱裡找得到的候選（大型骨架另外看 S.bigs）
function collSources(){
  const out=[];S.grid.forEach(it=>{if(it)out.push({it,where:'grid',ref:it});});S.box.forEach(it=>{if(it)out.push({it,where:'box',ref:it});});
  (S.bigs||[]).forEach(b=>{if(b.st==='ok')out.push({it:bigItem(b),where:'big',ref:b});});
  return out;
}
// 某一格最適合捐的：品相最高的那件
function collBest(b,k,src){let best=null;(src||collSources()).forEach(o=>{if(bundleFits(b,k,o.it)&&(!best||o.it.q>best.it.q))best=o;});return best;}
const collCanB=(b,src)=>wingPlanned(WING_BY[b.w])&&!collDoneB(b)&&b.s.some((_,k)=>collBest(b,k,src));
// 市集上：這個種類，館藏計畫還有空格在等
const collNeedsId=id=>v80Book()&&BUNDLES.some(b=>wingPlanned(WING_BY[b.w])&&!collDoneB(b)&&b.s.some((sl,k)=>sl.s===id&&!collArr(b)[k]));
const collCanAny=()=>{if(!v80Book())return false;const src=collSources();return BUNDLES.some(b=>collCanB(b,src));};
// 工作台上這一件可以捐到哪裡（第一個空格）
function collFor(it){
  if(!v80Book()||!it||it.t!=='spec'||it.st!=='ok')return null;
  for(const b of BUNDLES){if(!wingPlanned(WING_BY[b.w])||collDoneB(b))continue;for(let k=0;k<b.s.length;k++)if(bundleFits(b,k,it))return{b,k};}
  return null;
}
// 用物件本身找位置：從按下到確認之間，工作台可能自動整理過
function collTake(o){
  const ref=o.ref||o.it;
  if(o.where==='grid'){const i=S.grid.indexOf(ref);if(i<0)return false;S.grid[i]=null;if(sel===i)sel=null;}
  else if(o.where==='box'){const i=S.box.indexOf(ref);if(i<0)return false;S.box.splice(i,1);}
  else if(o.where==='big'){const i=S.bigs.indexOf(ref);if(i<0)return false;S.bigs.splice(i,1);}
  else return false;
  return true;
}
function collDonate(bid,k,src){
  const b=BUNDLE_BY[bid];if(!b||collDoneB(b))return false;
  const o=src||collBest(b,k);if(!o||!bundleFits(b,k,o.it))return false;
  if(!collTake(o)){toast('那件標本已經不在原來的地方了。');renderColl();return false;}const it=Object.assign({},o.it,{dd:S.day});delete it.pair;collArr(b)[k]=it;
  S.stats.donated=(S.stats.donated||0)+1;sfx.take();
  toast(`「${dispName(it)}」捐進了「${b.name}」。`);
  narrateOnce('donate1','標本捐進館藏，就固定展在那間展廳了，不會再拿出來賣。外公的平面圖上，這間房間又多了一格。');
  if(collArr(b).every(Boolean))collBundleDone(b);
  hallDirty();HALL.wsrc=null;renderGrid();renderInfo();renderBox();renderBig();renderRooms();renderBookBtn();hud(now());save();
  if(!E.dexModal.hidden&&bookTab==='coll')renderColl();
  return true;
}
function collBundleDone(b){
  S.coll.done[b.id]=S.day;const r=b.r||{},bits=[];
  if(r.m){S.money+=r.m;S.stats.earned+=r.m;bits.push(nt(r.m));}
  if(r.rep){S.rep=clamp(S.rep+r.rep,0,100);bits.push(`口碑 +${r.rep}`);}
  if(r.perk){S.perk[r.perk]=1;bits.push(PERKS[r.perk].name);if(r.perk==='compass'){S.ocLeft++;renderOcBtn();}if(r.perk==='boots'){S.stam+=2;S.stamCap=(S.stamCap||stamMax())+2;}}
  if(r.xp)skXP(r.xp[0],r.xp[1]);
  fanfare(3);sfx.fever();
  toast(`館藏計畫「${b.name}」完成！${bits.join('、')}`);
  S.cardNotes.push({t:`館藏計畫「${b.name}」完成了。${bits.length?'獲得'+bits.join('、')+'。':''}`,c:'good'});
  if(r.perk)npcQueue('me',[{who:'me',t:`整理外公的東西時，在「${b.name}」那一格的抽屜裡，找到了${PERKS[r.perk].name}。`},{who:'me',t:`${PERKS[r.perk].d}。`}],[{t:'收下',primary:true}]);
  const w=WING_BY[b.w];if(w&&w.id!=='sp'&&w.b.every(collDoneB)&&!wingOpen(w.id))wingOpenNow(w);
}
function wingOpenNow(w){
  S.coll.open[w.id]=S.day;S.coll.cer[w.id]=1;S.rep=clamp(S.rep+5,0,100);skXP('biz',40);
  S.cardNotes.push({t:`「${w.name}」整修完成，正式開放了！口碑 +5，之後每天會多吸引一些訪客。`,c:'good'});
  const who=(S.npcMet||{}).zhou?'zhou':null;
  const L=who?[`「館長，恭喜！${w.name}，這是老許平面圖上的那一間吧？」`,'「他以前常說，標本放在抽屜裡是死的，擺出來給人看才是活的。」','「走，去剪綵吧。」']:[{who:'me',t:`「${w.name}」的最後一格也擺好了。外公的平面圖上，這間房間終於有了樣子。`}];
  npcQueue(who||'me',L,[{t:'去看看',primary:true,fn:()=>{HALL.room=w.id;renderRooms();setView('museum');}}]);
  starCheck();
}
// 開放的展廳：吸引力打 35% 計入訪客，口碑另外算
function wingAppeal(){let a=0;WINGS.forEach(w=>{if(!wingOpen(w.id))return;w.b.forEach(b=>collArr(b).forEach(it=>{if(it)a+=appealOf(it);}));});return a*.35+(S.perk&&S.perk.youart?1:0);}
const wingRep=()=>wingAppeal()*1.2+3*wingsOpen()+modA('rep');
const cerPending=()=>!!(S&&S.coll&&Object.keys(S.coll.cer).length);
const wingBigs=()=>{const a=S.coll.b.din_big;return wingOpen('dino')&&a?a.filter(Boolean).length:0;};
function collCount(w){let n=0,m=0;w.b.forEach(b=>{m+=b.s.length;n+=collArr(b).filter(Boolean).length;});return{n,m};}

/* ---------- 館長手冊：館藏計畫分頁 ---------- */
let collWing=null;
function slotLabel(sl){return sl.l||(sl.s?SPEC[sl.s].name:'');}
function slotHint(sl){
  if(sl.t==='fake')return '鑑定出是假的標本（買到的仿品、組合化石都算）';
  if(sl.t==='self')return '自己在野外採集、處理好的標本';
  if(sl.t==='q90')return '品相 90 以上、確認是真品';
  if(sl.t==='glued')return '清修裂開後，把同一件的兩半黏回去';
  if(sl.nov)return sl.s==='nov_dahan'?'大漢溪，也許跟外公筆記的最後一頁有關':'水湳洞的南港層';
  const d=SPEC[sl.s];return d?d.find:'';
}
function renderColl(){
  const el=document.getElementById('collBody');if(!el)return;
  const list=WINGS.concat([SPECIAL]),avail=list.filter(wingPlanned);
  if(!collWing||!avail.includes(WING_BY[collWing]))collWing=(avail.find(w=>w.id!=='sp'&&!w.b.every(collDoneB))||avail[0]||WINGS[0]).id;
  const W=WING_BY[collWing];
  let h=`<p class="fine" style="margin-top:0">外公的平面圖上畫了七間展廳。每個格子放一件處理好、確認是真品的標本；捐進館藏後不能再賣，會固定展在那間展廳。一間展廳的計畫全部完成，就會正式開放。</p>`;
  h+=`<div class="wchips">${list.map(w=>{const pl=wingPlanned(w),c=collCount(w),op=wingOpen(w.id),dn=w.id==='sp'?w.b.every(collDoneB):op;
    return `<button class="btn wchip${w.id===collWing?' on':''}" type="button" data-wing="${w.id}"${pl?'':' disabled'} aria-pressed="${w.id===collWing}">${w.short}<small class="num">${pl?(dn?'✓':`${c.n}/${c.m}`):'未開放'}</small>${pl&&w.b.some(b=>collCanB(b))?'<i class="bdot" aria-label="有標本可以捐"></i>':''}</button>`;}).join('')}</div>`;
  const locked=list.filter(w=>!wingPlanned(w));if(locked.length)h+=`<p class="meta">還沒開放的：${locked.map(w=>`${w.name}（${w.hint}）`).join('、')}</p>`;
  const c=collCount(W),op=wingOpen(W.id);
  h+=`<div class="wingc"><div class="wingh"><div><b>${W.name}</b><p class="meta">${W.room}${W.id==='sp'?' · 不另外開展廳':''}</p></div><span class="wst${op?' on':''}">${W.id==='sp'?`${W.b.filter(collDoneB).length}/${W.b.length} 個計畫`:op?`已開放（${dayName(S.coll.open[W.id])}）`:`整修中 · ${c.n}/${c.m} 件`}</span></div>`;
  if(W.id!=='sp')h+=`<div class="meter wmeter" role="img" aria-label="${c.n}/${c.m}"><i style="width:${Math.round(c.n/c.m*100)}%"></i></div>`;
  h+=W.b.map(b=>{const a=collArr(b),dn=collDoneB(b),r=b.r||{};
    const rw=[r.m?nt(r.m):'',r.rep?`口碑 +${r.rep}`:'',r.perk?PERKS[r.perk].name:'',r.xp?`${SK[r.xp[0]].name}經驗 +${r.xp[1]}`:''].filter(Boolean).join('、');
    return `<div class="bund${dn?' done':''}"><div class="bundh"><b>${b.name}</b><span class="num">${dn?'完成 ✓':`${a.filter(Boolean).length}/${b.s.length}`}</span></div><p class="meta">${b.d}</p><p class="meta brw">獎勵：${rw}${r.perk?`（${PERKS[r.perk].d}）`:''}</p>
      <div class="bslots">${b.s.map((sl,k)=>{const it=a[k];
        if(it)return `<div class="bslot full"><div class="sw">${tileHTML(it)}</div><div><b>${dispName(it)}</b><small>品相 ${it.q}${it.dd?` · ${dayName(it.dd)}捐贈`:''}</small></div></div>`;
        const best=dn?null:collBest(b,k),known=sl.s&&S.dex[sl.s],inCase=!best&&S.cases.some(x=>x&&bundleFits(b,k,x));
        const sw=sl.s&&SPEC[sl.s]&&(known||sl.nov)?`<div class="sw faint">${tileHTML({t:'spec',id:sl.s,st:'ok',q:80,cert:'real'})}</div>`:sl.s&&SPEC[sl.s]?dxSil(sl.s):'<div class="sw faint"><span class="unk"></span></div>';
        return `<div class="bslot">${sw}<div><b>${slotLabel(sl)}</b><small>${slotHint(sl)}</small>${best?`<button class="btn primary" type="button" data-don="${b.id}:${k}">捐出${best.where==='box'?'標本箱裡':best.where==='big'?'修好的':''}品相 ${best.it.q} 的那件</button>`:inCase?'<small class="w">展示櫃裡有一件，撤展後才能捐</small>':''}</div></div>`;}).join('')}</div></div>`;}).join('');
  h+='</div>';
  el.innerHTML=h;
}

