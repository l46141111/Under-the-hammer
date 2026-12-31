/* ================= 人物故事：周伯、阿坤、小柚、林博士各五段 ================= */
// 沒有好感數值。交委託的次數（npcLv）或博物館的進度到了，早上就會聽到下一段故事。
// 每個人照順序說；同一個人兩段之間至少隔 10 天，任何兩段之間至少隔 3 天，有主線章節的那天不說。
NPC.fan={name:'范經理',title:'拍賣公司的業務經理',first:'一位西裝筆挺的先生'};
const PST_CH={z:'zhou',k:'kun',y:'you',l:'lin'};
const pLv=w=>((S.npcLv||{})[w]||0);
const pSeen=(w,n)=>!!(S&&S.pst&&(S.pst.n[w]||0)>=n);
const pPerk=id=>pSeen(PST_CH[id[0]],+id[1]);
const pstCount=()=>S&&S.pst?PPL4.reduce((a,w)=>a+(S.pst.n[w]||0),0):0;
const twN=()=>{const w=WING_BY&&WING_BY.tw;return w?collCount(w).n:0;};
// 今天見得到誰：人要在台灣，颱風天大家都待在家裡；每個人有自己的作息
function pstHere(w){
  if(!(S.npcMet||{})[w]||S.region!=='tw'||S.wxHome==='typhoon')return false;
  const d=wd();
  if(w==='zhou')return d!==6;          // 週日周伯跟登山社去爬山
  if(w==='kun')return d>=5&&unl('market');   // 阿坤週末在建國玉市擺攤
  if(w==='you')return (d===2||d>=5)&&unl('events'); // 小柚週三下午和週末才有空
  if(w==='lin')return d<5&&unl('abroad');    // 林博士平日在研究室
  return false;
}
const PST_OPEN={
  zhou:['周伯一早就來館裡，自己泡了一壺茶。','周伯來館裡走走，在書房門口站了一會兒。','周伯散步經過，順路進來坐坐。'],
  kun:['週末一早，你到建國玉市逛逛。阿坤正在擺攤，看到你就招手。','週末的建國玉市，人還不多。阿坤一邊擦玉鐲，一邊跟你聊。'],
  you:()=>[wd()===2?'放學後，小柚背著書包跑進館裡。':'小柚跟媽媽一起來博物館。'],
  lin:['林博士打電話來。','林博士來館裡看標本，順便坐下來喝杯茶。']
};
const PST={
  zhou:[
    {ok:()=>S.story.ch>=3&&(pLv('zhou')>=1||dexCount()>=8),
     lines:['「館長，你知道我的第一支地質鎚是誰給的嗎？」','「我剛進地調所那年，什麼都不會。帶我出野外的前輩，把他的備用鎚子丟給我，說：『先學會敲，不要怕敲壞。』」','「那個人就是老許。」',
      {who:'me',t:'「外公以前是什麼樣的人？」'},'「話不多。在野外走得比誰都快，下了山就很安靜。每次採樣回來，第一件事是寫標籤，第二件事才是吃飯。」','「他常說：『沒有標籤的標本，只是一塊石頭。』」'],btn:'我會記得'},
    {ok:()=>pLv('zhou')>=2||twN()>=8,
     lines:['「整理舊東西，找到這張。」',{who:null,t:'一張褪色的照片：大漢溪的河床上，兩個穿雨鞋的人蹲在一塊大砂岩旁邊。'},'「左邊這個瘦瘦的是我，右邊是老許。大概是民國七十幾年吧，那時候內柵那一段還沒有這麼多路。」','「你看他的腳。我們那時候出野外都穿雨鞋。溪床的石頭滑，雨鞋最實在。」','「這張送你，掛在他的書房裡吧。」'],
     btn:'謝謝周伯',fn:()=>{S.perk.photo=1;hallDirty();toast('周伯的老照片掛在台灣地質廳了。');}},
    {ok:()=>pLv('zhou')>=4||wingOpen('tw'),
     lines:['「館長，這個給你。」',{who:null,t:'周伯從背包裡拿出一張摺得整整齊齊的紙，上面是手畫的地圖，用紅筆和藍筆標了很多記號。'},'「這是老許畫的路線圖。大漢溪、水湳洞、菜寮溪，哪一段地層露得好、下雨以後該去哪裡看，他都標起來了。」','「他退休的時候交給我，說以後有人要用，再給那個人。我想，就是你了。」'],
     btn:'收下路線圖',fn:()=>{toast('得到「老許的路線圖」：在台灣的產地，有紋路、閃光的岩塊多兩成五。');}},
    // 九二一在九月下旬；遊戲裡放在秋天。秋天一直沒碰到的話，隔久一點也會說
    {ok:()=>seasonOf(S.day)===2||S.day-(S.pst.d.zhou||0)>=56,
     lines:['「館長，你知道九二一地震嗎？」',{who:'me',t:'「知道。那時候我還很小。」'},'「地震過後，所裡馬上組了調查隊。車籠埔斷層錯開的地方，有的地面一下子高起好幾公尺，稻田中間多出一道坎。」','「我跟老許沿著斷層一段一段走，量錯動、拍照、記錄。走到後來，兩個人都不太講話。」','「那一次我才懂，我們做的事不只是收集石頭。了解這座島怎麼動，是為了讓人住得安全一點。」','「老許那陣子的記錄後來都交給所裡了。你那本筆記裡，應該還留著幾句。」'],
     btn:'我去翻翻看',fn:()=>noteCheck()},
    {ok:()=>pLv('zhou')>=5||S.star>=4,
     lines:['「我年紀大了，很少出野外了。」',{who:null,t:'周伯把一支鎚柄磨得發亮的地質鎚放在桌上。'},'「這支鎚子跟了我三十幾年，送你。」','「當年老許給了我第一支鎚子，現在換我把鎚子交給你。這樣剛好。」',{who:'me',t:'「謝謝周伯。」'},'「謝什麼。以後挖到好東西，記得拿來給我看。」'],
     btn:'收下地質鎚',fn:()=>{S.stam+=5;S.stamCap=(S.stamCap||stamMax())+5;toast('得到「周伯的地質鎚」：每天體力 +5。');hud(now());}}
  ],
  kun:[
    {ok:()=>S.stats.bought>=1,
     lines:['「館長，你知道玉市什麼時候最好買嗎？」','「一大早，攤商還在擺東西的時候。好貨常常一拿出來，就被熟客挑走了。」','「不過太早來的，也不一定是好人，哈哈。有些人專門來撿便宜，買回去加價再賣。」','「我是覺得，買石頭跟交朋友一樣，要慢慢看。」']},
    {ok:()=>pLv('kun')>=1||S.stats.bought>=6,
     lines:['「我爸以前在花蓮豐田做玉。」','「六、七〇年代的時候，那邊到處都是加工廠，台灣玉賣到國外去。我小時候放學就在工廠裡撿碎料玩。」','「後來礦挖得差不多了，便宜的玉又從國外進來，工廠一間一間關。我爸收了攤，跑來台北。」','「所以我攤子上的台灣玉，都是以前留下來的老料。現在要再挖到，很難囉。」']},
    {ok:()=>pLv('kun')>=2||S.stats.appraised>=6,
     lines:['「館長，以後我攤子上會有一件東西，掛一張小牌子。」','「有掛牌子的，我保證是真的，假的話我退你錢。其他的嘛……你自己看，哈哈。」'],
     btn:'一言為定',fn:()=>{toast('阿坤的攤位上，每個週末都會有一件保證是真的。');}},
    // 自己被假貨騙過一次以後，阿坤才說得出口
    {ok:()=>(S.stats.fakeHit||0)>=1||pLv('kun')>=4,
     lines:()=>[S.stats.fakeHit?'「聽說你上次買到假的？……跟你說一件丟臉的事。」':'「跟你說一件丟臉的事。」','「我剛擺攤那幾年，收過一批三葉蟲，說是摩洛哥來的。我看起來沒問題，就照真的賣。」','「結果有個老客人買回去給人看，才發現是翻模的。他來攤子找我，也沒罵我，只說：『阿坤，我以後不來了。』」','「錢我退給他了，他還是沒再來。」','「從那之後，我自己沒把握的東西，就老實跟客人講。生意也許少做一點，但是睡得比較好。」']},
    {ok:()=>pLv('kun')>=5||S.star>=4,
     lines:['「館長，這禮拜我進了一件好東西，沒有擺出來。」','「我想先問你要不要。價錢照行情，不會多算你。」','「以後有這種的，我都先留給你。誰叫你是我最好的客人。」'],
     btn:'謝謝阿坤',fn:()=>{toast('每個週六，阿坤會留一件稀有的好貨給你。');}}
  ],
  you:[
    {ok:()=>true,
     lines:['「館長！你看，我畫的！」',{who:null,t:'一張蠟筆畫：紙上是一隻很大的三葉蟲，旁邊寫著「館長的博物館」。'},'「這是三葉蟲！老師說三葉蟲比恐龍還要老，是真的嗎？」',{who:'me',t:'「是真的。三葉蟲出現的時間，比恐龍早了兩億多年。」'},'「哇……那牠們看過恐龍嗎？」',{who:'me',t:'「沒有。恐龍出現的時候，三葉蟲已經滅絕了。」'},'「好可惜喔。」']},
    {ok:()=>pLv('you')>=1||dexCount()>=15,
     lines:['「館長，化石是怎麼變成石頭的？」',{who:'me',t:'「生物死掉以後，很快被泥沙蓋住。上面的泥沙越堆越厚，慢慢變成岩石；骨頭和殼裡的空隙，也被礦物填滿。」'},'「那要多久？」',{who:'me',t:'「通常要上萬年，很多是好幾百萬年。」'},'「那我把雞腿骨埋起來，以後會變成化石嗎？」',{who:'me',t:'「要埋在對的地方，而且要等很久很久。」'},'「那我要寫在聯絡簿上，叫一百萬年以後的人來挖。」']},
    {ok:()=>pLv('you')>=2||S.rep>=40,
     lines:['「館長，我可以當小小導覽員嗎？」','「我已經背好了！這是餅乾海膽，牠是扁扁的海膽，住在海底的沙子裡！」','「週末我可以幫來看展的小朋友介紹。我媽媽說可以，我不會亂講的！」'],
     btn:'麻煩你了',fn:()=>{toast('週末小柚會在館裡幫忙導覽，口碑累積得比較好。');}},
    {ok:()=>pLv('you')>=3||wingsOpen()>=2,
     lines:['「館長！我們學校要辦科展，我想做化石！」','「我爸爸說週末可以帶我去大漢溪。館長可以教我們怎麼找嗎？」',{who:'me',t:'「好啊。要穿雨鞋，還有，每一件都要記下在哪裡找到的。」'},{who:null,t:'兩個禮拜後。'},'「館長！我們拿到第一名了！」','「評審老師說，我的海報上每一件化石都有寫在哪裡、哪一層找到的。是你教我的！」']},
    {ok:()=>pLv('you')>=4||S.star>=4,
     lines:['「館長，我長大以後想當林博士那樣的人。」','「研究化石，然後發現新種！」','「這張畫送給你。可以掛在博物館裡嗎？」',{who:null,t:'一張畫：博物館的門口站著很多人，最前面拿著地質鎚的，是館長。'}],
     btn:'一定掛起來',fn:()=>{S.perk.youart=1;hallDirty();toast('小柚的畫掛在主展示廳了。博物館的吸引力 +1。');}}
  ],
  lin:[
    {ok:()=>S.story.ch>=5,
     lines:['「館長，你覺得博物館最重要的東西放在哪裡？」','「很多人以為是展示廳。其實大部分的標本，都收在看不到的庫房和抽屜裡。」','「研究的人要的不一定是最漂亮的那件，而是記錄最完整的那件：在哪裡、哪一層、誰採的、哪一天。」','「所以你自己採集、記錄清楚的標本，對我們來說特別有用。」']},
    {ok:()=>pLv('lin')>=1||S.story.ch>=6,
     lines:['「我研究的是螃蟹化石。」','「螃蟹的身體很容易碎，留下來的常常只有螯。螯上顆粒的排法和大小，是分辨種類的重要線索。」','「標本看得越多，越會發現有些個體不太一樣。到底是個體差異，還是不同的種，要比對很多標本才知道。」']},
    {ok:()=>pLv('lin')>=2||S.story.ch>=7,
     lines:['「我跟研究室的同事說好了。以後你送鑑定的標本，我們用學術合作的價格幫你看。」','「條件是，有意思的標本要讓我們拍照、量測。」'],
     btn:'沒問題',fn:()=>{toast('林博士的研究室幫你鑑定：鑑定費 −30%。');}},
    // 拍賣公司來之前先聽到：正模標本為什麼重要
    {ok:()=>S.story.ch>=7,
     lines:['「館長，你知道為什麼正模標本這麼重要嗎？」','「每一個學名，背後都對應著一件標本。以後有人懷疑這個種是不是真的不一樣，就要回來看那一件。」','「國際動物命名規約建議，正模標本要存放在有研究典藏、讓研究者看得到的機構。不過那是建議，不是規定。」','「我聽過不少正模標本進了私人收藏，之後研究的人就很難再看到了。」']},
    {ok:()=>!!S.story.choice&&(pLv('lin')>=2||S.story.ch>=9||S.day>=(S.story.pubDay||0)+2*SEASON_DAYS),
     lines:()=>[S.story.choice==='sell'?'「那件正模標本的事，我到現在還是覺得可惜。不過我想了很久……博物館還在，以後還會有新的發現。」':'「館長，研究室想跟你的博物館正式合作。」','「你採集、記錄，我們研究；發表的時候，標本留在你的館裡。」','「每一季，研究計畫會撥一點經費給你，當作整理標本的費用。」'],
     btn:'一起努力',fn:()=>{toast('林博士的研究室每一季會撥 NT$20,000 的合作經費。');}}
  ]
};
// 故事給的幫忙（館長手冊的技能分頁最下面列出來）
const PST_HELP=[
  {id:'z3',name:'老許的路線圖',d:'在台灣的產地，有紋路、閃光的岩塊多兩成五'},
  {id:'z5',name:'周伯的地質鎚',d:'每天體力 +5'},
  {id:'k3',name:'阿坤的保證真品',d:'每個週末，阿坤的攤位上有一件保證是真的'},
  {id:'k5',name:'阿坤留的好貨',d:'每個週六，阿坤留一件稀有的好貨給你'},
  {id:'y3',name:'小小導覽員',d:'週末小柚幫忙導覽，口碑累積得比較好'},
  {id:'y5',name:'小柚的畫',d:'掛在主展示廳，吸引力 +1'},
  {id:'l3',name:'學術合作價',d:'鑑定費 −30%'},
  {id:'l5',name:'研究合作經費',d:'每一季 NT$20,000'}
];
function pstNext(w){const n=S.pst.n[w]||0,s=PST[w][n];return s&&s.ok()?s:null;}
// 早上：輪到誰、條件到了，就說下一段
function pstMorning(){
  const P=S.pst;if(!v80Book()||S.day-(P.any||0)<3)return false;
  const ready=PPL4.filter(w=>pstHere(w)&&S.day-(P.d[w]||0)>=10&&pstNext(w));if(!ready.length)return false;
  // 最久沒說故事的人先說
  ready.sort((a,b)=>(P.d[a]||0)-(P.d[b]||0));const w=ready[0],n=P.n[w]||0,s=PST[w][n];
  P.n[w]=n+1;P.d[w]=S.day;P.any=S.day;
  const L=typeof s.lines==='function'?s.lines():s.lines,O=PST_OPEN[w],first=n===0||rnd()<.5?[{who:null,t:pick(typeof O==='function'?O():O)}]:[];
  storyQueue(w,first.concat(L),[{t:s.btn||'好',primary:true,fn:()=>{if(s.fn)s.fn();noteCheck();renderBookBtn();}}]);
  return true;
}
// 手冊技能分頁最下面：外公的舊東西、大家給的幫忙
function pstHelpHTML(){
  const a=[];
  Object.keys(PERKS).forEach(k=>{if(S.perk[k])a.push(`<li><b>${PERKS[k].name}</b><span>${PERKS[k].d}</span></li>`);});
  PST_HELP.forEach(h=>{if(pPerk(h.id))a.push(`<li><b>${h.name}</b><span>${h.d}</span></li>`);});
  return a.length?`<h3 class="jh">收到的東西</h3><ul class="skgot">${a.join('')}</ul>`:'';
}
// 阿坤的攤位：保證真品、留給你的好貨
function kunLots(lots){
  if(S.region!=='tw'||mkKey()!=='tw')return;
  if(pPerk('k3')&&lots.length){const l=lots.find(x=>x.sp!=='mbox'&&x.sp!=='jade_rough');if(l){l.fake=false;l.treat=null;l.kun=1;l.pitch='阿坤在這件旁邊掛了一張小牌子：「保證真品，假的退錢。」';}}
  if(pPerk('k5')&&wd()===5){const sp=pick(['bluechal','jade_tw','rosestone','wenshi']),d=SPEC[sp],q=rint(82,96),e=MARKETS.tw.pool.find(p=>p[0]===sp);
    const pr=e?e[2]:[d.val*.5,d.val*1.5],price=Math.round((pr[0]+(pr[1]-pr[0])*(q-35)/55)*1.05/100)*100;
    lots.push({sp,q,fake:false,raw:!!(e&&e[4]),price,claim:d.from||'台灣',pitch:'阿坤從櫃子底下拿出來：「這件留給你的，照行情算。」',treat:null,uvr:1,eye:1,kun:2,sold:false});}
}

/* ================= 主線：外公的筆記 ================= */
// 館長的外公「老許」是退休的地調所地質師。外公過世後，館長把他在大溪的老房子改成小小的地質博物館。
// 第 2 天在書房找到外公的野外記錄和一張博物館平面圖；筆記最後一頁沒寫完，是一隻不一樣的靜蟹。
// 人物、許氏靜蟹都是遊戲虛構的；地點、地層、年代和命名規約的內容是真的。
const NOTE=[
  {id:'plan',t:'平面圖',d:'夾在筆記本裡',ok:()=>S.story.ch>=2,
    tx:['退休以後想做的事：把這間房子改成小小的地質館。','一樓書房：台灣的化石。客廳：礦物和寶石。二樓三間：古生代、中生代、新生代。後院倉庫：大的骨頭。樓梯下的小房間：最好的幾件。','錢不夠，標本也不夠。慢慢來。']},
  {id:'dahan',t:'大溪內柵',d:'第一頁',ok:()=>S.story.ch>=2,
    tx:['大溪內柵，大漢溪河床。桂竹林層，砂岩。','結核敲開，常常是一隻蟹。蟹分成兩半：一半是化石，一半是印模。兩半都要留，都要寫標籤。','餅乾海膽很薄，一碰就碎。裝袋前先用衛生紙包起來。']},
  {id:'shuinan',t:'瑞芳水湳洞',d:'去過水湳洞之後看得懂',ok:()=>S.story.ch>=2&&!!S.visited.shuinan,
    tx:['瑞芳水湳洞，南港層。','海膽一層一層：頭帕海膽、心形海膽、星盾海膽，各有各的層。完整的頭帕海膽很難得，多半只剩棘刺。','海邊風大，記錄本要用夾子夾住。']},
  {id:'cailiao',t:'左鎮菜寮溪',d:'去過菜寮溪之後看得懂',ok:()=>S.story.ch>=2&&!!S.visited.cailiao,
    tx:['左鎮菜寮溪，崎頂層。','大雨過後去看。溪水會把含骨砂礫沖開，鹿角、象的臼齒、鯨骨都出來過。','骨頭濕的時候不要刷，等它慢慢陰乾。']},
  {id:'zhou',t:'小周',d:'周伯拿來一張老照片之後',ok:()=>pSeen('zhou',2),
    tx:['小周今天第一次自己敲出一隻蟹，高興得像小孩，標籤寫錯了三次。','這孩子會是好的地質人。']},
  {id:'east',t:'花蓮三棧溪',d:'東部的產地開放之後',ok:()=>S.story.ch>=4||(S.story.ch>=2&&!!S.visited.sanzhan),
    tx:['花蓮三棧溪。河床上的石頭，都是從中央山脈沖下來的變質岩。','黑黑的那種，切開才知道是不是玫瑰石。不要每塊都切，先看重量、看斷面。','回程經過豐田，玉的加工廠一間接著一間，機器聲很吵。']},
  {id:'dulan',t:'台東都蘭山',d:'東部的產地開放之後',ok:()=>S.story.ch>=4||(S.story.ch>=2&&!!S.visited.dulan),
    tx:['台東都蘭山。熱液石英脈，玉髓。','藍色的那種帶銅，顏色越藍越少。','不要貪心，留一點給以後的人。']},
  {id:'gear',t:'野外裝備',d:'完成第一個館藏計畫之後',ok:()=>S.story.ch>=2&&Object.keys(S.coll.done).length>0,
    tx:['出野外要帶的：地質鎚、鑿子、放大鏡、羅盤、記錄本、標籤、舊報紙、雨鞋。','雨鞋最重要。']},
  {id:'921',t:'1999.9.21',d:'周伯說起九二一之後',ok:()=>pSeen('zhou',4),
    tx:['地震後第三天。沿車籠埔斷層往北走。','稻田中間突然高起一道坎，像有人把地面掀起來。','小周一路都沒說話。我也是。','我們研究的這座島，是活的。']},
  {id:'abroad',t:'出國',d:'可以出國之後',ok:()=>S.story.ch>=5,
    tx:['有一年到美國開會，同事說猶他州有地方，付錢就能挖三葉蟲。','這次沒時間去。','下次。']},
  {id:'last',t:'最後一頁',d:'沒寫完',ok:()=>S.story.ch>=2,
    tx:['內柵，含化石砂岩，靜蟹。','螯上的顆粒排法跟 <i>granulifera</i> 不一樣？','要再找一隻。']},
  {id:'letter',t:'夾在封底的信',d:'最後才找到',ok:()=>S.story.ch>=9,
    tx:['給以後住在這間房子裡的人：','我沒能把這間房子變成地質館。平面圖畫了好幾年，標本只收了幾個抽屜。','如果你在讀這本筆記，大概是房子交給你了。不用照我的計畫做，做你自己想做的就好。','只拜託你一件事：每一件標本，都要寫好標籤。','——許']}
];
function noteCheck(quiet){
  if(!S||!S.story)return;let n=0;NOTE.forEach(p=>{if(!S.story.pg[p.id]&&p.ok()){S.story.pg[p.id]=S.day;n++;}});
  if(n&&!quiet&&S.story.ch>=2){toast(`外公的筆記又看懂了 ${n} 頁。`);renderBookBtn();}
}
function lastNote(){
  const ch=S.story.ch;if(ch>=7)return S.story.choice==='sell'?'（找到了。外公這一頁的問題有了答案；只是那件正模標本，已經不在這裡了。）':'（找到了。外公這一頁的問題，現在有答案了：許氏靜蟹。）';
  if(ch>=5)return '（林博士說：如果螯上的顆粒排法真的不一樣，可能是另一種靜蟹。去內柵含化石砂岩那幾層，仔細找找。）';
  return '（看不太懂外公在寫什麼。也許該問問懂螃蟹的人。）';
}
function storyGoal(){
  const ch=S.story.ch;
  if(ch>=9)return '故事告一段落了。博物館會繼續開著，外公的平面圖上還有沒擺滿的房間。';
  if(ch===8)return `外公的平面圖上有七間展廳。等開放到三間（現在 ${wingsOpen()} 間），也許該請大家來看看。`;
  if(ch===7)return '許氏靜蟹發表了。報紙登出來以後，好像有人在打聽這件正模標本。';
  if(ch===6)return S.novPend?'林博士正在研究你寄去的螃蟹，結果出來前，可以在博物館的「委託」區看進度。':'找到一隻不一樣的螃蟹。清修好以後，寄給林博士的研究室。';
  if(ch===5)return '林博士說最後一頁寫的可能是新種。到大溪內柵含化石砂岩、泥質砂岩那幾層，仔細找找。';
  if(ch>=3)return '周伯認識外公。幫他找標本、把台灣地質廳整理起來，他會慢慢說起外公的事。博物館拿到兩顆星之後，可以出國，也會認識研究螃蟹的人。';
  if(ch===2)return '外公的平面圖上畫了七間展廳。先從書房開始：台灣地質廳。周伯好像也認識外公。';
  return '';
}
function renderNote(){
  const el=document.getElementById('noteBody');if(!el)return;noteCheck(true);
  const g=storyGoal();
  el.innerHTML=(g?`<p class="goal"><b>接下來</b>${g}</p>`:'')+`<div class="notes">${NOTE.map(p=>{const on=S.story.pg[p.id],unread=on&&!S.story.read[p.id];
    if(!on)return `<div class="notep off">${uic('loupe')}<span>${p.d}</span></div>`;
    return `<div class="notep"><h4>${p.t}${unread?'<i class="bdot" aria-label="新的一頁"></i>':''}</h4>${p.tx.map(t=>`<p>${t}</p>`).join('')}${p.id==='last'?`<p class="ann">${lastNote()}</p>`:''}</div>`;}).join('')}</div>`;
  NOTE.forEach(p=>{if(S.story.pg[p.id])S.story.read[p.id]=1;});renderBookBtn();
}

/* ---------- 章節：每天早上最多推進一段；找到不明螃蟹時立刻 ---------- */
const met=w=>!!(S.npcMet||{})[w];
const CH={
  2:{ok:()=>S.day>=2,run:()=>storyQueue('me',[
      {who:'me',t:'早上把外公的書房整理了一下。書桌最下面的抽屜卡住了，用力一拉，掉出一本舊筆記本。'},
      {who:'me',t:'封面寫著「野外記錄」，裡面夾著一張手畫的平面圖，畫的就是這間房子：書房、客廳、二樓三個房間、後院的倉庫……每一間都寫了名字。'},
      {who:'me',t:'書房那一格寫著「台灣的化石」，客廳寫著「礦物和寶石」。外公想把這裡變成一間地質館。'},
      {who:'me',t:'筆記的最後一頁，沒有寫完。'},
      {who:'me',t:'好吧，外公。那就照你的平面圖，一間一間來。'}],
      [{t:'打開館長手冊',primary:true,fn:()=>{toast('圖鑑變成了「館長手冊」：多了館藏計畫和外公的筆記。');renderBookBtn();renderRooms();openBook('coll');}}])},
  3:{ok:()=>met('zhou'),run:()=>storyQueue('zhou',[
      '「館長，有件事上次忘了問。你這間房子，以前是不是住著一位姓許的先生？」',{who:'me',t:'「是我外公。」'},
      '「果然！門口那棵樹我認得。老許是我在地調所的前輩，我剛進所裡的時候，就是他帶我出野外的。」',{who:'me',t:'「我在書房找到他的野外記錄。」'},
      {who:null,t:'周伯接過筆記本，戴上老花眼鏡，一頁一頁翻。'},
      '「……這是老許的字沒錯。他寫字很小，可是很整齊。」','「他退休以後一直說要開一間地質館，平面圖畫了好幾年。沒想到，是你幫他開起來了。」','「有什麼不懂的，儘管來問我。」'],
      [{t:'謝謝周伯',primary:true}])},
  4:{ok:()=>met('zhou')&&unl('east'),run:()=>storyQueue('zhou',[
      '「館長，老許那本筆記，後面是不是有寫到花蓮？」',{who:'me',t:'「有，三棧溪，還有都蘭山。」'},
      '「他以前每年都要去東部好幾趟。三棧溪河床上的石頭，全是從中央山脈沖下來的變質岩，他說那是『整座山脈的樣品櫃』。」',
      '「你現在也可以去了。玫瑰石、石榴子石、台灣藍寶……他平面圖上的客廳，應該就是要放這些。」'],
      [{t:'我去東部看看',primary:true,fn:()=>{noteCheck();renderRooms();}}])},
  5:{ok:()=>met('lin')&&unl('abroad'),run:()=>storyQueue('lin',[
      '「館長，周伯說你外公留下一本野外記錄，可以讓我看看嗎？」',{who:null,t:'你把筆記遞給她。她翻到最後一頁，停了很久。'},
      '「『螯上的顆粒排法跟 <i>granulifera</i> 不一樣』……<i>granulifera</i> 是顆粒靜蟹的種小名。」',
      '「你外公的意思是：他在內柵找到一隻靜蟹，螯上的顆粒跟顆粒靜蟹的不一樣。」','「如果他沒看錯，大漢溪可能還有一種沒有人描述過的靜蟹。他寫『要再找一隻』，大概是覺得一件標本，也可能只是個體差異。」',
      '「下次去內柵，含化石砂岩、泥質砂岩那幾層，仔細找找。找到了，寄來研究室。」'],
      [{t:'我去找找看',primary:true,fn:()=>{noteCheck();renderRooms();}}])},
  6:{ok:()=>!!(S.nov||{}).dahan,now:true,run:()=>storyQueue('me',S.novPend&&S.novPend.site==='dahan'||(S.nov||{}).dahan==='pub'?[
      {who:'me',t:'寄給林博士的那隻螃蟹……會不會就是外公最後一頁寫的那一種？'}]:[
      {who:'me',t:'這隻螃蟹的螯……上面的顆粒，跟圖鑑上的顆粒靜蟹不一樣。'},{who:'me',t:'外公最後一頁寫的，會不會就是這個？'},{who:'me',t:'先把它清修好，再寄給林博士。'}],[{t:'好',primary:true}])},
  7:{ok:()=>(S.nov||{}).dahan==='pub',run:()=>{S.story.pubDay=S.day;storyQueue(met('zhou')?'zhou':'me',met('zhou')?[
      '「館長，報紙我看到了！許氏靜蟹！」','「用老許的姓取名……那一頁，終於有答案了。」','「他要是知道，第一句一定是問你：標籤寫好了沒有。」']:[{who:'me',t:'外公最後一頁的問題，終於有答案了。'}],[{t:'寫好了',primary:true,fn:()=>noteCheck()}]);}},
  8:{ok:()=>S.day>=(S.story.pubDay||S.day)+SEASON_DAYS,run:()=>brokerVisit()},
  9:{ok:()=>wingsOpen()>=3&&!!S.story.choice,run:()=>finale()}
};
function storyStep(morning){
  if(!S||!S.story)return;if(S.story.ch<1)S.story.ch=1;
  const nx=S.story.ch+1,C=CH[nx];if(!C)return;
  if(!morning&&!C.now)return;
  if(!C.ok())return;
  S.story.ch=nx;C.run();noteCheck();renderBookBtn();save();return true;
}
// 新種的機率：林博士說了之後，在內柵越找越有機會（第 5 章以後）；許氏靜蟹發表後，水湳洞也是
function novP(site,base){
  const st=S.story;if(site==='dahan')return st.ch>=5?Math.min(.15,.012+st.nb*.002):0;
  if(site==='shuinan'&&st.ch>=7)return Math.min(.08,.006+st.nb*.001);return base;
}

/* ---------- 拍賣公司來訪：正模標本要不要賣 ---------- */
const BROKER_PX=500000;
function holoFind(){
  const isH=it=>it&&it.id==='nov_dahan';
  let i=S.grid.findIndex(isH);if(i>=0)return{a:S.grid,i};i=S.box.findIndex(isH);if(i>=0)return{a:S.box,i};i=S.cases.findIndex(isH);if(i>=0)return{a:S.cases,i};
  const b=S.coll.b.top_nov;if(b&&isH(b[0]))return{a:b,i:0};if(isH(S.novWait))return{w:true};return null;
}
function brokerVisit(asked){
  const L=[{who:null,t:'一位西裝筆挺的先生走進博物館，遞上名片。'},'「館長你好，敝姓范，在一家拍賣公司負責自然史標本。」','「我有一位海外的客戶，對你們發表的許氏靜蟹非常有興趣。正模標本，全世界只有一件。」',
    `「他願意出 ${nt(BROKER_PX)}。」`,'「我知道國際動物命名規約建議，正模標本要放在研究機構。不過那是建議，不是規定。我的客戶會好好保存，研究人員想看，也可以預約。」','「不急，你考慮看看。」'];
  const btns=[{t:'不賣',primary:true,fn:()=>brokerPick('keep')},{t:'賣給他',fn:()=>brokerPick('sell')}];
  if(!asked&&met('lin'))btns.push({t:'先問問林博士',fn:()=>{storyQueue('lin',['「范經理來找你了？……我猜得到他想要什麼。」','「那是你的標本，要不要賣，你可以自己決定。法律上沒有問題。」','「我只想說：正模標本是以後所有人比對的依據。放在這裡，任何研究者都可以來看；進了私人收藏，就要看收藏家的意思了。」','「不管你怎麼決定，論文都已經發表了。這點不會變。」'],[{t:'我想想',primary:true,fn:()=>storyQueue('fan',['「館長，考慮得怎麼樣？」'],[{t:'不賣',primary:true,fn:()=>brokerPick('keep')},{t:'賣給他',fn:()=>brokerPick('sell')}],true)}],true);}});
  storyQueue('fan',asked?['「館長，考慮得怎麼樣？」']:L,btns);
}
function brokerPick(a){
  if(S.story.choice)return;S.story.choice=a;
  if(a==='keep'){S.rep=clamp(S.rep+10,0,100);
    S.cardNotes.push({t:'你婉拒了拍賣公司。許氏靜蟹的正模標本會一直留在這間博物館。口碑 +10。',c:'good'});
    storyQueue('fan',['「……我明白了。如果哪天改變主意，名片上有我的電話。」'],[{t:'送客',primary:true,fn:()=>{if(met('lin'))storyQueue('lin',['「我聽說了。謝謝你。」','「研究室可以幫忙翻模，做幾件複製品，送給學校當教材。正模標本，就好好留在你這裡。」'],[{t:'好',primary:true}]);}}]);}
  else{const h=holoFind();const cast={t:'spec',id:'nov_dahan_cast',st:'ok',q:85,cert:'cast',fake:false,comp:false,src:'dahan'};
    if(h&&h.a)h.a[h.i]=cast;else if(h&&h.w)S.novWait=cast;
    S.money+=BROKER_PX;S.stats.earned+=BROKER_PX;S.rep=clamp(S.rep-15,0,100);
    S.cardNotes.push({t:`許氏靜蟹的正模標本賣給了拍賣公司，收到 ${nt(BROKER_PX)}。研究室幫你做了一件複製品，放在原來的位置。學界有些人很失望，口碑 −15。`,c:'warn'});
    storyQueue('fan',['「謝謝館長，合作愉快。」','「我的客戶會很高興的。」'],[{t:'……',primary:true,fn:()=>{if(met('lin'))storyQueue('lin',['「……我聽說了。」','「那是你的決定，我尊重。複製品研究室會幫你做好。」','「只是以後有人想看正模標本，我就不知道該叫他去哪裡了。」'],[{t:'對不起',primary:true}]);}}]);}
  hallDirty();HALL.wsrc=null;renderGrid();renderCases();hud(now());save();
}

/* ---------- 結局：外公的書房開放、正模標本的事有了決定 ---------- */
function finale(){
  const keep=S.story.choice==='keep',L=[{who:null,t:'早上一開門，門口站了好幾個人。'}];
  L.push({who:'zhou',t:'「館長，我們幾個約好了，今天一起來看看。」'});
  L.push({who:'zhou',t:`「${WINGS.filter(w=>wingOpen(w.id)).map(w=>w.name).join('、')}……老許那張平面圖，你已經完成快一半了。」`});
  if(met('you'))L.push({who:'you',t:'「館長！我做了一張卡片，上面畫了許氏靜蟹！」'});
  if(met('kun'))L.push({who:'kun',t:'「我帶了茶葉。周伯說老許以前最愛喝這種。」'});
  if(met('lin'))L.push({who:'lin',t:keep?'「研究室的同事託我帶話：謝謝你。正模標本留在這裡，以後全世界的研究者都會來看。」':'「……正模標本的事，我到現在還是覺得可惜。不過博物館還在，以後還會有新的發現。」'});
  L.push({who:'me',t:'「我在外公筆記的封底，找到一封信。」'});
  NOTE.find(p=>p.id==='letter').tx.forEach(t=>L.push({who:null,t:`<i>${t}</i>`}));
  L.push({who:'zhou',t:'「……老許就是這樣的人。」'});
  L.push({who:'zhou',t:'「來吧，泡茶。今天的展覽，我們幾個當第一批客人。」'});
  storyQueue('zhou',L,[{t:'開館',primary:true,fn:()=>{noteCheck();fanfare(4);setTimeout(showCredits,500);}}]);
}
function showCredits(){
  const el=document.getElementById('credBody');if(!el)return;S.story.end=S.day;save();
  const keep=S.story.choice==='keep';
  el.innerHTML=`<h2 class="credt">Under the Hammer</h2><p class="credsub">外公的博物館</p>
  <p>${keep?'許氏靜蟹的正模標本，一直留在大溪這間小小的博物館裡。':'許氏靜蟹的正模標本去了海外。博物館裡留著一件複製品，旁邊的說明牌寫著它的故事。'}</p>
  <p>外公的平面圖上，${7-wingsOpen()?`還有 ${7-wingsOpen()} 間展廳沒有開放`:'七間展廳都開放了'}。博物館會繼續開著。</p>
  <h3>真實的地方</h3><p>桃園大溪大漢溪、新北瑞芳水湳洞、台南左鎮菜寮溪、花蓮三棧溪、台東都蘭山、建國假日玉市；美國猶他州 Delta、懷俄明州 Kemmerer、阿肯色州 Mount Ida、加州 Sharktooth Hill、蒙大拿州 Hell Creek；英國 Charmouth；德國 Eichstätt；摩洛哥 Erfoud；緬甸曼德勒。</p>
  <h3>真實的事</h3><p>每一個產地的地層和年代、九二一地震的車籠埔斷層、國際博物館日（5 月 18 日）、國際動物命名規約對正模標本的建議（Recommendation 16C）。</p>
  <h3>虛構的</h3><p>館長、外公老許、周伯、阿坤、小柚、林博士、范經理，以及許氏靜蟹 <i>Galene hsui</i> 和水湳洞孔盾海膽 <i>Astriclypeus shuinanensis</i>。</p>
  <p class="credend">謝謝你玩到這裡。</p>`;
  openModal(document.getElementById('credModal'));
}

/* ================= V80 接線：事件、展示廳的小裝飾、行事曆的小標籤 ================= */
Object.assign(SPEC,{nov_dahan_cast:{name:'許氏靜蟹（複製品）',sn:'許氏靜蟹複製品',cat:'化石',proc:'prep',size:'s',ap:2.5,val:0,res:true,nodex:true,g:'galene',bg:'#B9A88A',fg:'#7A6A50',hi:'#C9B79A',vk:'crab',mp:'sandstone',
  desc:'許氏靜蟹正模標本的複製品。正模標本賣給了海外的收藏家，研究室依原件翻模，做了這一件。說明牌上寫著原件現在的去向。',find:'大漢溪。'}});
const bigItem=b=>({t:'spec',id:b.id,q:b.q,st:b.st,cert:'self',fake:false,comp:false,src:b.src});
function hallRoomKey(){const w=HALL.room!=='main'&&WING_BY[HALL.room];return [w?wingKey(w):'',yrCny()?1:0,S.perk&&S.perk.youart?1:0,S.perk&&S.perk.photo?1:0].join(':');}
// 春節：門框兩邊貼春聯、上面橫批，門上一個倒過來的「福」
function hallCny(c){
  const red='#C2453A',gold='#E8B83A';
  hR(c,red,2,52,3,40);hR(c,red,30,52,3,40);hR(c,red,9,47,16,3);
  for(let y=55;y<90;y+=6){hR(c,gold,3,y,1,2);hR(c,gold,31,y,1,2);}for(let x=11;x<24;x+=4)hR(c,gold,x,48,2,1);
  hR(c,red,14,60,7,7);hR(c,red,15,59,5,9);hR(c,red,13,61,9,5);hR(c,gold,16,62,3,1);hR(c,gold,17,61,1,4);hR(c,gold,16,64,3,1);
}
// 牆上的紀念品：主展示廳掛小柚的畫；台灣地質廳掛周伯給的老照片
function hallKeepsakes(c,T){
  if(HALL.room==='main'&&S.perk&&S.perk.youart){const x=40,y=56;hR(c,'rgba(0,0,0,.25)',x+1,y+1,18,13);hR(c,'#4A3A2C',x,y,18,13);hR(c,'#FBF7EC',x+1,y+1,16,11);
    hR(c,'#E0782E',x+5,y+4,8,4);hR(c,'#E0782E',x+4,y+5,10,2);hR(c,'#9C5A2E',x+6,y+5,1,2);hR(c,'#9C5A2E',x+9,y+5,1,2);hR(c,'#9C5A2E',x+12,y+5,1,2);hR(c,'#4F86C6',x+2,y+9,14,1);hR(c,'#E8B83A',x+14,y+2,2,2);}
  if(HALL.room==='tw'&&S.perk&&S.perk.photo){const x=40,y=56;hR(c,'rgba(0,0,0,.25)',x+1,y+1,18,14);hR(c,'#3E3833',x,y,18,14);hR(c,'#D8C9A8',x+1,y+1,16,12);
    hR(c,'#A8916A',x+1,y+9,16,4);hR(c,'#7A6A50',x+4,y+5,2,5);hR(c,'#7A6A50',x+11,y+5,2,5);hR(c,'#5A4A3A',x+4,y+4,2,1);hR(c,'#5A4A3A',x+11,y+4,2,1);hR(c,'#8C7A5E',x+7,y+8,4,2);}
}
// 行事曆格子裡的小標籤：節日、展覽
function yrChips(d){
  const out=[],di=dayInSeason(d),w=(d-1)%7;
  YEV.forEach(e=>{if(!yevOn(e,d))return;if(e.show&&!unl('abroad'))return;if(e.n>1&&di!==e.d&&w!==0)return;out.push(`<span class="cc yr">${e.cc}</span>`);});
  return out;
}
function v80Bind(){
  E.npcMore=document.getElementById('npcMore');E.npcSkip=document.getElementById('npcSkip');E.npcSr=document.getElementById('npcSr');
  // 對話：點文字或空白處 → 顯示整句／下一句；Esc → 跳到最後一句（選項要自己按）
  document.addEventListener('click',e=>{if(!DLG.on)return;if(e.target===E.npcModal){e.stopPropagation();e.preventDefault();dlgAdvance();}},true);
  E.npcModal.querySelector('.msheet').addEventListener('click',e=>{if(!DLG.on||e.target.closest('button'))return;dlgAdvance();});
  E.npcSkip.addEventListener('click',e=>{e.stopPropagation();dlgSkip();});
  window.addEventListener('keydown',e=>{if(!DLG.on)return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();dlgSkip();return;}
    if((e.key==='Enter'||e.key===' ')&&!e.target.closest('button')){e.preventDefault();dlgAdvance();}},true);
  // 館長手冊
  E.dexModal.addEventListener('click',e=>{
    const x=e.target.closest('[data-dex]');if(x){dexGo(x.dataset.dex);return;}
    const t=e.target.closest('[data-bt]');if(t){bookTab=t.dataset.bt;dexSel=null;renderBook();return;}
    const w=e.target.closest('[data-wing]');if(w&&!w.disabled){collWing=w.dataset.wing;renderColl();return;}
    const d=e.target.closest('[data-don]');if(d&&!d.disabled){const[bid,k]=d.dataset.don.split(':');armBtn(d,'再按一次確認捐出（之後不能賣）',()=>collDonate(bid,+k));return;}
    const sp=e.target.closest('[data-skp]');if(sp&&!sp.disabled){const[k,lv,id]=sp.dataset.skp.split(':');armBtn(sp,'再按一次確定（不能換）',()=>skPick(k,+lv,id));return;}
  });
  document.getElementById('roomBar').addEventListener('click',e=>{const b=e.target.closest('[data-room]');if(b)setRoom(b.dataset.room);});
  document.getElementById('wingInfo').addEventListener('click',e=>{if(e.target.closest('[data-book]')){collWing=HALL.room;openBook('coll');}});
  ['dayYr','yrAsk'].forEach(id=>document.getElementById(id).addEventListener('click',e=>{const b=e.target.closest('[data-yr]');if(b)yrChoice(b.dataset.yr);}));
}

