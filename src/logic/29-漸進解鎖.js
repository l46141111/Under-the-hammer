/* ================= 漸進解鎖 ================= */
// 一開始只有大漢溪、標本工坊和博物館；其他系統隨著進度一個一個開放，每次都有人來說明
const firstShown=()=>{const it=shownAll()[0];return it?dispName(it):'那件標本';};
const UNL={
  travel:{ok:()=>S.stats.displayed>=1,who:'zhou',btn:'謝謝周伯',lines:()=>[
    '「你好，我姓周，以前在地調所做了三十幾年的野外調查，大家都叫我周伯。」',
    `「剛剛看到展示櫃裡的${firstShown()}，是你自己敲出來的吧？現在願意自己跑野外的年輕人不多了。」`,
    '「大漢溪之外，台灣還有很多好地方。瑞芳的水湳洞，南港層裡有好幾種海膽化石；台南左鎮的菜寮溪，運氣好的話挖得到鹿角、象的臼齒，甚至鯨魚的骨頭。」',
    '「這支鑿子跟了我很多年，送你。碰到表面有化石紋路的岩塊，改用鑿子慢慢敲，比較不會把裡面的東西敲壞。」'],
    done:'野外多了「移動」按鈕，可以去水湳洞和菜寮溪。敲岩石時也能換成鑿子。'},
  market:{ok:()=>S.bestDay>=3,who:'kun',btn:'週末去看看',lines:()=>[
    '「館長是吧？我叫阿坤，週末在建國假日玉市擺攤，賣礦物、化石，也賣一點玉。」',
    '「今天來看了一圈，你這間館有在用心。玉市每個禮拜六、禮拜天開，有空來逛逛，好東西不少。」',
    '他壓低聲音：「不過話先說在前面，玉市裡的東西不一定都是真的，買之前眼睛要放亮。連我的攤子也一樣，哈哈。」'],
    done:'上面多了「市集」分頁：建國假日玉市每個週六、週日開。'},
  shop:{ok:()=>S.stats.appraised>=1,who:'kun',btn:'好，放上去試試',lines:()=>[
    '阿坤打電話來：「聽說你開始送鑑定了？有鑑定過的標本，在網路上比較好賣，買家看到證明比較放心。」',
    '「我教你在拍賣網站開一個賣場。工作台上的東西都能上架，價錢開得越便宜賣得越快，平台會抽一成手續費。」',
    '「還沒鑑定過的也能賣，不過要是賣出去的是假貨，買家會退貨，口碑也會受影響。這個你自己拿捏。」'],
    done:'上面多了「網路商店」分頁。'},
  events:{ok:()=>S.rep>=20,who:'you',btn:'歡迎你們來',lines:()=>[
    '「館長好！我是小柚，三年級。我每個禮拜都會來看你的化石！」',
    `「我跟老師說這裡有${firstShown()}，老師說下次要帶全班來校外教學！」`,
    '「還有喔，我爸爸在地方報當記者，他說有空要來寫一篇報導。」她想了一下，「你要把東西擺漂亮一點喔。」'],
    done:'之後會有校外教學和記者採訪，時間都排在「行事曆」上，可以提前準備。'},
  east:{ok:()=>dexCount()>=10,who:'zhou',btn:'好，我去東部看看',lines:()=>[
    '「圖鑑已經收了十種，進步很快嘛。」',
    '「想不想試試礦物？花蓮的三棧溪，河床上有玫瑰石和石榴子石；台東的都蘭山，熱液石英脈裡有玉髓，運氣好的話還有台灣藍寶。」',
    '「化石也還有好地方。恆春西台地的頭溝、三溝、四溝，是十萬年前的潟湖。前幾年那副大鯨魚，就是從頭溝挖出來的。」',
    '「標本一多，一個人清修忙不過來吧？我有個學生在找工作，手很巧，日薪兩千。要的話，到標本工坊的「人手」那邊找他。」'],
    done:'「移動」裡多了恆春的頭溝、三溝、四溝，還有花蓮三棧溪和台東都蘭山；標本工坊可以雇用修復技師了。'},
  abroad:{ok:()=>S.star>=2,who:'lin',btn:'謝謝林博士',lines:()=>[
    (S.npcMet||{}).lin?'「館長，又見面了。上次那件化石的研究還在進行，今天是為了別的事來的。」':'「館長你好，我是林博士，在大學的古生物研究室工作。周伯是我以前的老師，他說你這裡值得來看看。」',
    '「恭喜拿到兩顆星。這個等級的博物館，可以開始報名特展了：每一季的第 2 週和第 4 週是檔期，展品湊齊就能開幕，辦完贊助單位會撥款。」',
    '「另外，你有沒有考慮出國？美國有不少付費採集場，像猶他州的三葉蟲、懷俄明州的魚化石，付了入場費就能合法地挖。英國的海灘和德國的開放採石場，也歡迎業餘採集者。」',
    '「機票不便宜，不過帶回來的東西，台灣的博物館很少有。要是挖到大型化石，記得先買一座大型展台。」'],
    done:'可以報名特展了；「移動・出國」裡開放了美國、英國、德國和摩洛哥；博物館可以買大型展台。'},
  jade:{ok:()=>S.star>=3,who:'kun',btn:'好，一起去',lines:()=>[
    '「館長，三顆星了，厲害喔！」',
    '「我下個月要去緬甸曼德勒進貨。那邊的玉石市場整條街都在賣賭石——外面包著一層皮，切開之前，沒人知道裡面是什麼。」',
    '「有人一刀切出整塊濃綠，也有人切開只是灰白的石頭。要不要一起去見識一下？機票自己出喔。」',
    '「去之前先買一支強光手電筒，打燈看得到裡面透不透光、有沒有裂。」'],
    done:'「移動・出國」裡開放了緬甸；市集的鑑別工具多了強光手電筒。'}
};
const UNL_ORDER=['travel','market','shop','events','east','abroad','jade'];
const unl=k=>!!(S&&S.unl&&S.unl[k]);
// staff、ex 跟著 east、abroad 一起開
const unlStaff=()=>unl('east'),unlEx=()=>unl('abroad');
function checkUnlocks(){
  if(!S||!S.unl)return;let ch=false;
  for(const k of UNL_ORDER){if(S.unl[k])continue;if(!UNL[k].ok())continue;S.unl[k]=true;ch=true;(S.npcQ=S.npcQ||[]).push({k});}
  if(ch){renderGates();save();}
}
// 舊存檔：條件已經達成、或已經用過的功能，直接開放，不跳對話
function unlMigrate(){
  const u={};UNL_ORDER.forEach(k=>{try{if(UNL[k].ok())u[k]=true;}catch(e){}});
  if(S.site&&S.site!=='dahan'||S.region!=='tw'||S.stats.abroad)u.travel=true;
  if(S.stats.bought||S.mk&&S.region==='tw'&&S.stats.bought)u.market=true;
  if((S.shop||[]).length||(S.sales||[]).length)u.shop=true;
  if((S.cal||[]).length||S.ev&&(S.ev.type==='school'||S.ev.type==='press'))u.events=true;
  if((S.techs||[]).length||S.techN||['sanzhan','dulan','toukou','sankou','szekou'].includes(S.site))u.east=true;
  if(S.stats.abroad||S.exDone||S.ex||(S.plat||[]).length||(S.bigs||[]).length||S.dig)u.abroad=true;
  if((S.jnote||[]).length||S.region==='mm')u.jade=true;
  if(u.abroad)u.travel=true;
  S.unl=u;S.npcQ=[];
  // 舊存檔：已經開放的系統，對應的人物當作認識了；周伯來打個招呼，順便送鑿子
  const met={};if(u.travel||u.east)met.zhou=1;if(u.market||u.shop||u.jade)met.kun=1;if(u.events)met.you=1;if(u.abroad)met.lin=1;S.npcMet=met;
  if(u.travel){S.tools=Object.assign({},S.tools||{},{chisel:true});
    S.npcQ.push({d:{who:'zhou',lines:['「館長，好久不見。我是周伯，以前在地調所做野外調查的那個老頭子。」','「聽說你的博物館最近整修過了，現在展示廳裡看得到訪客走來走去，還有人會來拜託你找標本。」','「這支鑿子送你。碰到表面有化石紋路的岩塊，改用鑿子慢慢敲，比較不會把裡面的東西敲壞。」'],btns:[{t:'謝謝周伯',primary:true}]}});}
}
const SITE_UNL={dahan:null,shuinan:'travel',cailiao:'travel',sanzhan:'east',dulan:'east',toukou:'east',sankou:'east',szekou:'east'};
function siteOpen(id){const s=SITES[id];if(!s)return false;if(s.region!=='tw')return unl('abroad');const k=SITE_UNL[id];return !k||unl(k);}
function regionOpen(r){if(r==='tw')return true;if(r==='mm')return unl('jade');return unl('abroad');}
const UNL_HINT={travel:'第一次放上展品之後開放',east:'圖鑑收集到 10 種之後開放',abroad:'博物館評鑑拿到 2 顆星之後開放',jade:'博物館評鑑拿到 3 顆星之後開放'};
function upgOpen(u){if(u.id==='plat')return unl('abroad')||(S.plat||[]).length>0;if(u.id==='uv')return unl('market');if(u.id==='torch')return unl('jade');return true;}
// 依解鎖狀態顯示或藏起分頁、按鈕和區塊
function renderGates(){
  if(!S)return;
  const tab=t=>document.querySelector(`.tab[data-tab="${t}"]`);
  const m=tab('market'),sh=tab('shop');if(m)m.hidden=!unl('market');if(sh)sh.hidden=!unl('shop');
  if((S.view==='market'&&!unl('market'))||(S.view==='shop'&&!unl('shop')))setView('field');
  E.travelBtn.hidden=!unl('travel');E.travelBtn.textContent=unl('abroad')?'移動・出國':'移動';
  const sv=(id,on)=>{const el=document.getElementById(id);if(el)el.hidden=!on;};
  sv('staffH',unlStaff()||S.techs.length>0);if(E.staff)E.staff.hidden=!(unlStaff()||S.techs.length>0);
  sv('exH',unlEx());if(E.exCard)E.exCard.hidden=!unlEx();
  const bigOn=unl('abroad')||(S.plat||[]).length>0;sv('platH',bigOn);if(E.plats)E.plats.hidden=!bigOn;
  renderShop();renderStaff();
}

/* ================= 人物對話 ================= */
let npcOpen=false;
function npcShowNext(){
  if(npcOpen||!S||!S.npcQ||!S.npcQ.length||dayOpen||!E.ov.hidden||S.pausedAt||passive)return;
  if(document.querySelector('.modal:not([hidden])'))return;
  const q=S.npcQ[0];
  if(q.k&&UNL[q.k]){const U=UNL[q.k];npcDialog(U.who,U.lines(),[{t:U.btn,primary:true,fn:()=>{toast(U.done);if(q.k==='travel'){S.tools=S.tools||{};S.tools.chisel=true;renderField();}}}],!(S.npcMet||{})[U.who]);}
  else if(q.d){npcDialog(q.d.who,q.d.lines,q.d.btns||[{t:'好',primary:true}],!(S.npcMet||{})[q.d.who]);}
  else S.npcQ.shift();
}
// npcDialog：V80 改成逐字出現、頭像會眨眼說話的版本，放在 V80 共用模組裡
function npcQueue(who,lines,btns){(S.npcQ=S.npcQ||[]).push({d:{who,lines,btns}});}

/* ================= 任務 ================= */
const QUESTS=[
  {id:'break3',t:'敲開 3 塊岩石',r:300,ok:()=>S.stats.broken>=3,p:()=>`${Math.min(3,S.stats.broken)}/3`},
  {id:'split',t:'到標本工坊剖開岩塊',r:200,ok:()=>S.stats.splits>=1},
  {id:'prep',t:'清修或處理好第一件標本',r:500,ok:()=>S.stats.prepped>=1},
  {id:'show',t:'放上第一件展品',r:1000,ok:()=>S.stats.displayed>=1},
  {id:'site2',t:'去水湳洞或菜寮溪採集',r:800,ok:()=>!!(S.visited&&(S.visited.shuinan||S.visited.cailiao))},
  {id:'v3',t:'一天內有 3 位訪客',r:1500,ok:()=>S.bestDay>=3,p:()=>`最多 ${S.bestDay}/3`},
  {id:'market',t:'週末到建國假日玉市買一件標本',r:500,ok:()=>S.stats.bought>=1},
  {id:'appraise',t:'送一件標本去鑑定',r:500,ok:()=>S.stats.appraised>=1},
  {id:'esell',t:'在網路商店賣出一件標本',r:800,ok:()=>(S.stats.eSold||0)>=1||(S.sales||[]).some(x=>!x.ret)},
  {id:'rep20',t:'口碑達到 20',r:3000,ok:()=>S.rep>=20,p:()=>`${Math.floor(S.rep)}/20`},
  {id:'dex10',t:'收集 10 種真品標本',r:5000,ok:()=>dexCount()>=10,p:()=>`${dexCount()}/10`},
  {id:'star2',t:'博物館評鑑拿到 2 顆星',rt:'評鑑獎金 NT$10,000',ok:()=>S.star>=2},
  {id:'ex1',t:'辦完第一檔特展',r:8000,ok:()=>(S.exDone||0)>=1},
  {id:'abroad',t:'第一次出國採集',r:5000,ok:()=>S.stats.abroad>=1},
  {id:'v20',t:'一天內有 20 位訪客',r:10000,ok:()=>S.bestDay>=20,p:()=>`最多 ${S.bestDay}/20`},
  {id:'star3',t:'博物館評鑑拿到 3 顆星',rt:'評鑑獎金 NT$30,000',ok:()=>S.star>=3},
  {id:'jade',t:'到緬甸切開一顆賭石',r:5000,ok:()=>(S.jnote||[]).length>=1},
  {id:'dex30',t:'收集 30 種真品標本',r:20000,ok:()=>dexCount()>=30,p:()=>`${dexCount()}/30`},
  {id:'big',t:'在大型展台展出一件大型化石',r:20000,ok:()=>(S.plat||[]).some(Boolean)},
  {id:'star5',t:'博物館評鑑拿到 5 顆星',rt:'評鑑獎金 NT$200,000',ok:()=>S.star>=5}
];
const OLDQ=['break3','split','prep','show','v3','market','appraise','rep20','dex10','abroad','v20','dex30'];
const curQuest=()=>QUESTS.find(q=>!S.qdone[q.id]);
function questMigrate(){
  S.qdone={};const n=typeof S.quest==='number'?S.quest:0;OLDQ.slice(0,n).forEach(id=>{S.qdone[id]=1;});
  // 舊進度裡已經達成的新任務，直接記為完成（不另外發補助）
  for(const q of QUESTS){if(S.qdone[q.id])continue;try{if(q.ok())S.qdone[q.id]=1;else break;}catch(e){break;}}
}

