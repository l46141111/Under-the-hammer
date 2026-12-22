/* ---------- 和遊戲接起來 ---------- */
function hallGuard(){
  HALL.ppl=HALL.ppl.filter(p=>!p.staff);
  if(S.star<2||!HALL.nav)return;
  const P=pplMake('guard');HALL.ppl.push({P,kind:'guard',staff:true,x:46,y:117,dir:0,st:'idle',t:0,turn:3,anim:0,delay:0});
}
function hallShow(on){
  HALL.on=on;
  if(on){if(!HALL.raf){HALL.last=0;if(hallFit()){hallRebuild();hallFill();}HALL.raf=requestAnimationFrame(hallLoop);}}
  else if(HALL.raf){cancelAnimationFrame(HALL.raf);HALL.raf=0;}
}
// 打開博物館時，館裡已經有一些人在看展
function hallFill(){
  if(!HALL.nav||HALL.ppl.some(p=>!p.staff)||hallShut())return;
  const pr=dayProg(),n=Math.min(6,Math.round(lambda()*.12*(pr<1?1:0)+(S.todayV>0&&rnd()<.6?1:0)));
  for(let k=0;k<n;k++){const p=hallSpawn(pick(hallKinds()));if(!p)break;const t=p.todo.shift();if(!t){p.gone=true;continue;}
    const sp=navNear(HALL.nav,t.spot().x,t.spot().y);p.x=sp.x;p.y=sp.y;p.path=[];p.goal=Object.assign(sp,{t});p.st='look';p.t=rnd()*2;p.look=2+rnd()*3;p.react=hallReact(p,t);}
  HALL.ppl=HALL.ppl.filter(p=>!p.gone);
}
function hallKinds(){const k=hallKinds0();return yrKids()?k.concat(['kid','kid','kid']):k;}
function hallKinds0(){const we=wd()>=5,wet=['plum','rain','storm'].includes(S.wxHome);return we?['adult','adult','kid','kid','old','tourist','adult','kid']:wet?['adult','adult','old','kid','adult','tourist']:['adult','adult','old','old','adult','tourist','kid'];}
function hallVisitor(){
  if(!HALL.on||!HALL.nav)return;
  if(hallShut())return;
  if(S.ev&&S.ev.type==='school'&&S.ev.at!=null&&!S.ev.hallDone&&now()-S.dayStart>=S.ev.at-1){S.ev.hallDone=true;hallSchool(S.ev.n);return;}
  if(S.ev&&S.ev.type==='school'&&S.ev.hallDone&&now()-S.dayStart<S.ev.at+DAY*.05)return;
  if(HALL.ppl.filter(p=>!p.staff).length>=16)return;
  if(!hallExhibits().length){hallCaption(pick(['一位路人探頭進來看了看，又走了。','有人走進來繞了一圈，展示櫃都是空的。','一位阿伯走進來，看了看空空的展示櫃，問館長什麼時候開始展。']),0);hallSpawn(pick(hallKinds()));return;}
  if(unl('events')&&wd()>=5&&rnd()<.1&&!HALL.ppl.some(p=>p.npc==='you')){hallNpc('you');return;}
  if(unl('travel')&&rnd()<.03&&!HALL.ppl.some(p=>p.npc==='zhou')){hallNpc('zhou');return;}
  if(HALL.room==='main'&&pstHere('you')&&wd()===2&&rnd()<.05&&!HALL.ppl.some(p=>p.npc==='you')){hallNpc('you');return;}
  // 偶爾是懂行的人：展出來路不明的假貨時，白髮的先生會在它前面皺眉
  const sus=S.cases.some(c=>c&&c.fake&&c.cert!=='fake');
  hallSpawn(sus&&rnd()<.18?'prof':pick(hallKinds()));
}
function hallSchool(n){
  const lead=hallSpawn('teacher');if(!lead)return;const todo=lead.todo.length?lead.todo:hallPlan('kid',3);lead.todo=todo.slice();lead.slot=null;
  const m=Math.min(n,10);for(let k=0;k<m;k++)hallSpawn('student',{todo:todo.slice(),delay:.6+k*.45,slot:k});
  hallCaption(`一位老師舉著小旗子，帶著 ${n} 位小學生走進來。`,4);
}
function hallCaption(t,pri){const n=performance.now();if((pri||0)<HALL.capPri&&n-HALL.capAt<6000)return;HALL.capAt=n;HALL.capPri=pri||0;E.visitor.innerHTML=t;}
function hallReset(){HALL.ppl=HALL.ppl.filter(p=>p.staff);}
function hallCollector(){
  if(!HALL.on||!HALL.nav||!offerPending()||HALL.room!=='main')return;if(HALL.ppl.some(p=>p.kind==='collector'))return;
  const ex=hallExhibits().find(e=>e.type!=='big'&&e.ci===S.ev.ci);if(!ex)return;
  hallSpawn('collector',{todo:[ex],wait:true,side:-12});
}
function hallPress(){if(!HALL.on||!HALL.nav||HALL.ppl.some(p=>p.kind==='reporter'))return;const p=hallSpawn('reporter');if(p&&p.todo.length<3)p.todo=hallPlan('reporter',3);hallCaption('地方報的記者來了，拿著相機一件一件拍。',3);}
function hallNpc(npc){if(!HALL.on||!HALL.nav||HALL.ppl.some(p=>p.npc===npc))return;hallSpawn(npc==='you'?'kid':'adult',{npc,todo:hallPlan(npc==='you'?'kid':'adult',2)});}
function hallClick(e){
  if(!HALL.lay)return;const r=HALL.cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*HALL.W,y=(e.clientY-r.top)/r.height*HH;
  const h=HALL.lay.hits.find(o=>x>=o.x0&&x<=o.x1&&y>=o.y0&&y<=o.y1);if(!h)return;
  if(HALL.room!=='main'){wingClick(h.ci);return;}
  if(S.cases[h.ci]){selCase=selCase===h.ci?null:h.ci;renderCases();if(selCase!=null&&E.cinfo&&!wide())E.cinfo.scrollIntoView({block:'nearest',behavior:'smooth'});}
  else{toast('這個展示櫃是空的。從標本工坊把處理好的標本放進來吧。');}
}
function hallMove(e){if(!HALL.lay)return;const r=HALL.cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*HALL.W,y=(e.clientY-r.top)/r.height*HH;HALL.cv.style.cursor=HALL.lay.hits.some(o=>x>=o.x0&&x<=o.x1&&y>=o.y0&&y<=o.y1)?'pointer':'';}
function hallMount(){
  HALL.wrap=document.getElementById('hallW');HALL.cv=document.getElementById('hallCv');HALL.nEl=document.getElementById('hallN');if(!HALL.cv)return;
  HALL.cx=HALL.cv.getContext('2d');HALL.off=cvs(10,10);HALL.g=HALL.off.getContext('2d');HALL.bg=cvs(10,10);
  HALL.cv.addEventListener('click',hallClick);HALL.cv.addEventListener('pointermove',hallMove);
  addEventListener('resize',()=>{if(HALL.on){hallFit();}});
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{HALL.txtC={};hallDirty();});
}

/* ================= 展示廳的訪客文字 ================= */
// {who} 是訪客、{n} 是展品名稱、{e} 是特展名稱。寫的多半是訪客的反應；講到知識的地方只寫確定的事。
const HL_GEN={
  kid:['{who}把臉貼在{n}的玻璃上，留下一個鼻子印。','{who}在{n}前面大喊：「好酷喔！」','{who}拉著大人的袖子，一直指著{n}。','{who}蹲下來，從下面往上看{n}。',
    '{who}問{n}是不是真的，大人說是真的，他又問了一次。','{who}在{n}前面數了好久，不知道在數什麼。','{who}踮起腳尖，想看清楚{n}的背面。','{who}說長大要去挖{n}。',
    '{who}把手比成相機的樣子，對著{n}「喀擦」一聲。','{who}在{n}前面學恐龍叫，被媽媽拉走了。','{who}問：「{n}會不會動？」','{who}在{n}的說明牌前面，一個字一個字唸出來。'],
  adult:['{who}在{n}前面站了很久。','{who}拿出手機拍了{n}，又放大看了一下。','{who}小聲唸出說明牌上的學名，唸了兩次。','{who}看完{n}，又走回來再看一次。',
    '{who}把{n}的說明牌從頭讀到尾。','{who}對同行的人說：「你看這個。」','{who}彎下腰，從側面看{n}。','{who}在{n}前面查了一下手機，好像在比對什麼。',
    '{who}問志工{n}是怎麼從石頭裡弄出來的。','{who}說原來{n}長這個樣子，跟課本上的不太一樣。','{who}在{n}前面拍了一張自拍。','{who}看著{n}，說這比想像中小很多。'],
  old:['{who}戴上老花眼鏡，仔細看{n}的說明牌。','{who}說年輕時在溪邊撿過類似的石頭，可惜沒留下來。','{who}在{n}前面站了很久，慢慢點了點頭。','{who}跟旁邊的人說起以前上山工作的事。',
    '{who}問志工，{n}在哪裡找到的、那地方現在還能不能去。','{who}把{n}的產地抄在一張小紙條上。','{who}說：「這個要是放在我們那個年代，沒人會當寶。」'],
  teacher:['老師指著{n}，問小朋友這是什麼，大家搶著回答。','老師說：「{n}比你們的阿公阿嬤還要老很多很多。」','老師請小朋友把{n}畫在學習單上。'],
  tourist:['{who}對著{n}拍了好幾張照片。','{who}問志工哪裡還看得到{n}這種化石。','{who}說這是這趟旅行最意外的一站。','{who}在{n}前面打卡，說要傳給家裡的人看。'],
  press:['記者在{n}前面拍了好幾張照片。','記者問：「{n}是館長自己挖到的嗎？」','記者在筆記本上寫了很久，抬頭又看了一眼{n}。'],
  collector:['{who}在{n}前面看得很仔細，好像在估價。','{who}拿出放大鏡看{n}。']
};
const HL_VK={
  urchin:['{who}問海膽的刺去哪裡了。志工說，刺多半在海膽死後就掉光了。','{who}問海膽活著的時候是什麼顏色。','{who}說海膽原來也會變成化石。'],
  crab:['{who}說{n}看起來很生氣。','{who}在{n}前面比了一個剪刀手。','{who}數了數{n}的腳，數到一半就放棄了。'],
  sharktooth:['{who}拿自己的手指比了比{n}，說沒有想像中大。','志工說鯊魚一輩子會一直換牙，所以鯊魚牙齒是很常見的化石。{who}聽了很驚訝。','{who}問{n}咬人會不會痛。'],
  tri:['{who}聽志工說，三葉蟲出現的時間比恐龍早了兩億多年。','{who}說{n}看起來像一隻大號的潮蟲。','{who}在{n}身上找眼睛，找到了。'],
  fish:['{who}說{n}看起來像小魚乾，旁邊的人說他餓了。','{who}數著{n}的骨頭，一根一根數。','{who}問這條魚是不是被石頭壓扁的。'],
  rosestone:['{who}說她小時候，家附近的溪也撿得到玫瑰石。','{who}在{n}前面看了很久，說花紋像一幅山水畫。'],
  jade:['{who}盯著{n}看了很久，說年輕時也有一只手鐲。','{who}在{n}前面小聲問旁邊的人：「這個很貴吧？」','{who}說看玉要看水頭，講了半天，旁邊的人都沒聽懂。'],
  amber:['{who}問琥珀裡面是不是有蚊子。','{who}說琥珀是樹脂變成的，旁邊的小朋友聽了說：「所以是樹的眼淚。」'],
  ruby:['一對情侶在{n}前面停了很久，男生看起來很緊張。','{who}說紅寶石的紅色好像會發光。'],
  rhino:['一位研究生在{n}前面站了很久，什麼也沒說。','{who}不敢相信台灣以前有犀牛。'],
  deer:['{who}問鹿角是不是每年都會換。志工說，大部分的鹿是。','{who}比了比自己的頭，說這個角好大。'],
  dino:['{who}問三角龍的角是不是用來打架的。','{who}在恐龍化石前面拍了好多張照片。','{who}說他最喜歡的恐龍就是這一隻。'],
  whale:['{who}站在鯨魚化石旁邊，比了比自己的身高。','{who}問鯨魚為什麼不是魚。'],
  ammo:['{who}問菊石是不是蝸牛。志工說，菊石和烏賊、章魚的關係還比較近。','{who}用手指在空中畫著{n}的螺旋。'],
  crinoid:['{who}說海百合看起來像植物。志工說，牠其實是海星和海膽的親戚。'],
  reptile:['{who}問魚龍是不是恐龍。志工說不是，牠是生活在海裡的另一群爬行動物。']
};
const HL_BIG=['{who}站在{n}前面，張大了嘴巴。','{who}繞著紅龍走了一圈，從每個角度都看了一次{n}。','{who}說：「這要怎麼從地底下挖出來啊？」','{who}在{n}前面拍了一張全景照片。',
  '{who}問志工，{n}要花幾天才挖得出來。','{who}在{n}前面待了好久，同行的人只好先去看別的。','{who}想伸手摸{n}，被警衛客氣地請回紅龍後面。','{who}說光是為了{n}，這趟就值得了。'];
const HL_FRAG=['{who}發現{n}裂成了兩半，問是不是摔壞的。','{who}說裂開的{n}看起來更像真的挖出來的東西。'];
const HL_FINE=['{who}說{n}保存得好完整。','{who}說{n}的細節清楚到看得見紋路。','{who}問{n}是不是複製品，聽到是真的嚇了一跳。'];
const HL_HOLO=['{who}看到說明牌上寫著「正模標本」，問那是什麼意思。志工說，這件就是命名這個物種時依據的那一件。','{who}聽說{n}是這間館發現的新種，很驚訝。','{who}在{n}前面拍了好多張照片，說要拿回學校給同學看。'];
const HL_EX=['{who}說是看到「{e}」的海報才來的。','{who}拿著「{e}」的導覽單，一件一件對照著看。','{who}說「{e}」比他想像中豐富。'];
const HL_RAIN=['{who}甩了甩身上的雨水，才走到{n}前面。','外面的雨下個不停，{who}乾脆在{n}前面多待了一會兒。','{who}說是進來躲雨的，結果看得比誰都認真。','{who}把濕掉的外套搭在手上，彎腰看{n}。','屋頂上的雨聲一陣一陣的，{who}在{n}前面站了很久。'];
const HL_FAKE=['{who}看了{n}旁邊「仿品」的說明牌，說：「原來假的長這樣。」','{who}拿手機把{n}和網路上的照片比了半天。'];
const HL_SUS=['{who}在{n}前面皺著眉頭看了很久，又看了看說明牌。','{who}在{n}前面搖了搖頭，什麼也沒說就走了。','{who}拿出放大鏡，仔細看{n}的邊緣。'];
const NPC_HALL={
  zhou:['周伯在{n}前面看了很久，說：「整理得不錯。」','周伯指著{n}，說他年輕時在野外也挖過一件。','周伯戴上老花眼鏡，把{n}的說明牌讀了一遍，點點頭。'],
  kun:['阿坤在{n}前面吹了一聲口哨：「這個在玉市可以喊到不錯的價錢喔。」','阿坤推了推墨鏡，看了{n}好一陣子。'],
  you:['小柚把臉貼在{n}的玻璃上：「館長，這個好漂亮！」','小柚在{n}前面，把說明牌唸給旁邊的小朋友聽。','小柚問：「{n}現在還活著嗎？」'],
  lin:['林博士在{n}前面拿出筆記本，記了幾行字。','林博士說：「{n}的保存狀況很好，很有研究價值。」']
};

/* ================= 固定人物 ================= */
const NPC={
  zhou:{name:'周伯',title:'退休的地調所技正',first:'一位戴漁夫帽的老先生'},
  kun:{name:'阿坤',title:'建國假日玉市的攤商',first:'一位穿花襯衫、戴墨鏡的先生'},
  you:{name:'小柚',title:'附近國小三年級，常來看化石',first:'一個綁雙馬尾的小女生'},
  lin:{name:'林博士',title:'大學古生物研究室的研究員',first:'一位穿白袍、戴眼鏡的女士'}
};

