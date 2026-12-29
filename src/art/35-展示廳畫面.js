/* ---------- 展示廳：切換房間、畫展廳 ---------- */
HALL.room='main';
function roomList(){return WINGS.filter(w=>wingPlanned(w)&&(wingOpen(w.id)||w.b.some(b=>collArr(b).some(Boolean))));}
function renderRooms(){
  const el=document.getElementById('roomBar');if(!el)return;const L=roomList();
  if(HALL.room!=='main'&&!L.some(w=>w.id===HALL.room))HALL.room='main';
  el.hidden=!L.length;
  el.innerHTML=L.length?[`<button class="btn room${HALL.room==='main'?' on':''}" type="button" data-room="main" aria-pressed="${HALL.room==='main'}">主展示廳</button>`].concat(L.map(w=>`<button class="btn room${HALL.room===w.id?' on':''}" type="button" data-room="${w.id}" aria-pressed="${HALL.room===w.id}">${w.short}${wingOpen(w.id)?'':'<small>整修中</small>'}</button>`)).join(''):'';
  renderWingInfo();
}
function setRoom(id){
  if(id!=='main'&&!WING_BY[id])return;if(HALL.room===id)return;
  HALL.room=id;HALL.wsrc=null;hallReset();hallDirty();HALL.capPri=0;HALL.capAt=-1e9;
  renderRooms();if(HALL.on){HALL.key='';if(hallFit()){hallRebuild();hallFill();}}
  const w=WING_BY[id];E.visitor.innerHTML=id==='main'?'回到主展示廳。':wingOpen(id)?`走進「${w.name}」（${w.room}）。`:`「${w.name}」還在整修，${collCount(w).n} 件標本已經就位。`;
  sfx.take();
}
function renderWingInfo(){
  const el=document.getElementById('wingInfo');if(!el)return;const w=WING_BY[HALL.room];
  if(!w||HALL.room==='main'){el.hidden=true;el.innerHTML='';return;}
  const c=collCount(w),op=wingOpen(w.id);let a=0;w.b.forEach(b=>collArr(b).forEach(it=>{if(it)a+=appealOf(it);}));
  el.hidden=false;
  el.innerHTML=`<b>${w.name}</b><span>${w.room} · ${op?`已開放 · 為博物館增加吸引力 ${(a*.35).toFixed(1)}`:`整修中 · ${c.n}/${c.m} 件就位，全部到齊就開放`}</span><button class="btn" type="button" data-book="coll">館藏計畫</button>`;
}
// 展廳裡的展示櫃：照計畫的順序排；空格畫成淡淡的輪廓
function wingKey(w){return w.id+':'+w.b.map(b=>collArr(b).map(it=>it?it.id+it.q:'-').join(',')).join('|')+(wingOpen(w.id)?'o':'');}
function wingSrc(w){
  const cases=[],plat=[],ghost=[],groups=[];
  w.b.forEach(b=>{const a=collArr(b),g={b,start:cases.length,n:0};
    b.s.forEach((sl,k)=>{if(sl.big){plat.push(a[k]||null);return;}cases.push(a[k]||null);ghost.push(a[k]?null:(sl.s&&(S.dex[sl.s]||sl.nov)?sl.s:'?'));g.n++;});
    if(g.n)groups.push(g);});
  return{key:wingKey(w),cases,plat,ghost,groups,wing:w};
}
function hallSrc(){
  const w=HALL.room&&HALL.room!=='main'?WING_BY[HALL.room]:null;
  if(!w)return{cases:S.cases,plat:S.plat||[],ghost:null,groups:null,wing:null};
  if(!HALL.wsrc||HALL.wsrc.key!==wingKey(w))HALL.wsrc=wingSrc(w);
  return HALL.wsrc;
}
function hallTheme(L){const T=HT[L.T],w=HALL.room!=='main'&&WING_BY[HALL.room];if(!w||!w.col)return T;return Object.assign({},T,{wall:w.col.wall,wallP:w.col.wallP});}
function hallGhost(c,x,id){
  const B=HCASE_B;
  if(id&&id!=='?'&&SPEC[id]){const d=SPEC[id],ic=iconOfSpec(d.g,d.fg,d.hi),sp=ic?arCv(iconCanvas(ic,32,true)):specArt(d.g,'#9C9488','#B9B2A6');c.save();c.globalAlpha=.28;c.drawImage(sp,x+5,B-38);c.restore();}
  else{hR(c,'rgba(255,255,255,.18)',x+11,B-34,4,1);hR(c,'rgba(255,255,255,.18)',x+14,B-33,1,3);hR(c,'rgba(255,255,255,.18)',x+12,B-30,2,1);hR(c,'rgba(255,255,255,.18)',x+12,B-28,2,1);}
  hR(c,'#F4EEE2',x+7,B-12,12,6);hR(c,'#B9AC92',x+9,B-10,8,1);hR(c,'#B9AC92',x+9,B-8,5,1);
}
// 牆上：展廳名稱的布條、每個計畫一塊小牌子；還沒開放的話，門口擺「整修中」
function hallWingDeco(c,T,L,src){
  const w=src.wing,col=w.col.ban;
  const tx=hallText(w.name,'#F6E7B4',12),bw=Math.max(tx.width+16,64),bx=hq(L.W/2-bw/2),by=14;
  hR(c,shade(T.rail,-.3),bx-2,by,bw+4,1);hR(c,col,bx,by+1,bw,20);hR(c,shade(col,.2),bx,by+1,bw,1);hR(c,shade(col,-.3),bx,by+20,bw,1);
  hR(c,'#C9A24A',bx+2,by+3,bw-4,1);hR(c,'#C9A24A',bx+2,by+18,bw-4,1);c.drawImage(tx,hq(L.W/2-tx.width/2),by+4.5);
  for(let k=0;k<bw;k+=3)hR(c,col,bx+k,by+21,2,2);
  src.groups.forEach(g=>{const a=L.wall.filter(o=>o.ci>=g.start&&o.ci<g.start+g.n);if(!a.length)return;
    const x0=a[0].x,x1=a[a.length-1].x+26,cx=(x0+x1)/2,pitch=L.wall.length>1?L.wall[1].x-L.wall[0].x:30,room=x1-x0+Math.max(8,pitch-30);
    let t=hallText(g.b.name,'#2B2420',12);if(t.width+6>room&&g.b.pl)t=hallText(g.b.pl,'#2B2420',12);const wd=t.width+6;
    if(!hallArtOn())hR(c,'rgba(0,0,0,.18)',x0,63,x1-x0,1);
    if(wd<=room){const px=hq(cx-wd/2),py=hallArtOn()?43:48;hR(c,'rgba(0,0,0,.25)',px+1,py+1,wd,14);hR(c,collDoneB(g.b)?'#EAD9A6':'#E4DDD0',px,py,wd,14);hR(c,shade(T.rail,-.2),px,py,wd,1);c.drawImage(t,px+3,py+1);}
  });
  if(!wingOpen(w.id)){
    // 整修中：門口兩支三角錐和一塊牌子
    const t=hallText('整修中','#2B2420',12),pw=t.width+6,sx=Math.max(0,(hallArtOn()?19:17)-Math.floor(pw/2)),sy=88;
    [sx+3,sx+pw-4].forEach(x=>{hR(c,'#6B4A2E',x,sy+14,1,16);hR(c,'rgba(0,0,0,.2)',x-1,sy+30,3,1);});
    hR(c,'#2B2420',sx,sy,pw,15);hR(c,'#E8C547',sx+1,sy+1,pw-2,13);c.drawImage(t,sx+3,sy);
    for(let x=sx;x<sx+pw;x+=4){hR(c,'#2B2420',x,sy+15,2,2);hR(c,'#E8C547',x+2,sy+15,2,2);}
    [[1,118],[sx+pw+2,118]].forEach(([x,y])=>{hR(c,'rgba(0,0,0,.2)',x-1,y,8,2);hR(c,'#E0782E',x+2,y-9,2,9);hR(c,'#E0782E',x+1,y-5,4,5);hR(c,'#F4EEE2',x+1,y-5,4,1);hR(c,'#E0782E',x,y-2,6,2);});
  }
}
// 展廳還在整修、或還沒剪綵（剪刀還沒剪下去）：除了剪綵的人，誰都不會走進來
function hallShut(){const r=HALL.room;return !!r&&r!=='main'&&(!wingOpen(r)||!!(S&&S.coll&&S.coll.cer[r])||!!(HALL.cer&&HALL.cer.w===r&&!HALL.cer.cut));}
// 開幕剪綵：館長和認識的人站在門口，剪斷紅布條、撒彩紙，訪客跟著湧進來
function hallCerStart(id){
  const w=WING_BY[id];if(!w||!HALL.nav)return;delete S.coll.cer[id];renderOffer();save();
  HALL.ppl=HALL.ppl.filter(p=>p.staff);
  const who=['me'].concat(PPL4.filter(k=>(S.npcMet||{})[k]));
  HALL.cer={w:id,t:0,cut:false,ppl:who.map((k,i)=>({P:k==='me'?pplMakeMe():pplMake(null,k),x:40+i*13,y:118})),conf:[]};
  hallCaption(`「${w.name}」開幕儀式：館長拿起剪刀，大家圍在門口。`,6);
}
function hallCerStep(dt){
  const C=HALL.cer;if(!C)return;C.t+=dt;
  if(!C.cut&&C.t>2.6){C.cut=true;fanfare(4);sfx.fever();hallCaption(`剪綵！「${WING_BY[C.w].name}」正式開放了。`,6);
    for(let k=0;k<70;k++)C.conf.push({x:17+rnd()*30-15,y:60+rnd()*20,vx:(rnd()*2-1)*30,vy:-20-rnd()*40,c:pick(['#E0505A','#E8B83A','#4F86C6','#5E8A3A','#F4EEE2']),t:0});
    for(let k=0;k<6;k++){const p=hallSpawn(pick(hallKinds()));if(p)p.delay=1.2+k*.7;}}
  C.conf.forEach(f=>{f.t+=dt;f.vy+=60*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;});C.conf=C.conf.filter(f=>f.y<HH&&f.t<4);
  if(C.t>9){HALL.cer=null;}
}
function hallCerDraw(g){
  const C=HALL.cer;if(!C)return;
  C.ppl.forEach(p=>{const im=p.P.fr[0][1],iw=arW(im),ih=arH(im),x=Math.round(p.x),y=p.y;g.fillStyle='rgba(0,0,0,.22)';g.fillRect(x-Math.floor(iw/2)+2,y,iw-4,1);g.drawImage(im,x-Math.floor(iw/2),y-ih+1);});
  if(!C.cut){hR(g,'#C2453A',6,82,22,2);hR(g,'#9E2F2F',6,84,22,1);hR(g,'#E0505A',14,79,6,6);hR(g,'#9E2F2F',16,81,2,2);hR(g,'#C2453A',13,85,2,5);hR(g,'#C2453A',19,85,2,5);}
  else if(C.t<4){const d=Math.min(1,(C.t-2.6)*1.5);hR(g,'#C2453A',6,82+Math.round(d*14),7,2);hR(g,'#C2453A',21,82+Math.round(d*14),7,2);}
  C.conf.forEach(f=>{g.fillStyle=f.c;g.fillRect(Math.round(f.x),Math.round(f.y),1,f.t%0.3<.15?2:1);});
}
// 在展廳裡點展示櫃：說明這件標本屬於哪個計畫
function wingClick(ci){
  const src=hallSrc(),it=src.cases[ci];let b=null,sl=null;src.groups.forEach(g=>{if(ci>=g.start&&ci<g.start+g.n){b=g.b;sl=g.b.s.filter(x=>!x.big)[ci-g.start];}});
  if(!it){toast(`這一格要放「${b?b.name:''}」的${sl?slotLabel(sl):'標本'}，還空著。`);return;}
  toast(`${dispName(it)} · 品相 ${it.q} · 「${b?b.name:''}」${it.dd?` · ${dayName(it.dd)}捐贈`:''}`);
}

/* ================= 年度行事曆：節日、假期、國外的大型礦物展 ================= */
// 遊戲裡一年 112 天、一季 28 天；真實日期照月份換算到季內（春＝3–5 月、夏＝6–8 月、秋＝9–11 月、冬＝12–2 月）。
const YEV=[
  {id:'earth',cc:'地球日',se:0,d:16,n:1,name:'世界地球日',real:'4 月 22 日',vis:1.3,cal:'學校和社區辦活動，來博物館的人多三成。',
    note:'今天是世界地球日。學校和社區都在辦活動，來博物館的人會多一些。'},
  {id:'museum',cc:'博物館日',se:0,d:24,n:1,name:'國際博物館日',real:'5 月 18 日',vis:2.5,choice:true,cal:'可以選擇免費開放一天：來的人多很多，閉館後加口碑，但沒有門票收入。',
    note:'今天是國際博物館日（國際博物館協會從 1977 年開始推動）。很多博物館這天免費開放。'},
  {id:'summer',cc:'暑假',se:1,d:10,n:19,name:'暑假',real:'7、8 月',vis:1.25,kids:true,noSchool:true,cal:'沒有校外教學；帶小孩來的家庭變多，訪客多兩成五。',
    note:'暑假開始了。學校放假，沒有校外教學，不過帶小孩來的家庭會變多。',noteEnd:'暑假結束，學校開學了。'},
  {id:'munich',cc:'慕尼黑展',se:2,d:16,n:3,name:'慕尼黑礦物展',real:'每年秋天',show:'munich',region:'de',cal:'人在德國的話，市集換成礦物展：攤位多、貨源廣，專業標本商多，價錢也高一點。',
    note:'慕尼黑礦物展這三天開展。人在德國的話，市集會換成礦物展的攤位。'},
  {id:'cny',cc:'寒假',se:3,d:16,n:9,name:'寒假和春節',real:'1、2 月',vis:1.35,noSchool:true,deco:'cny',cal:'沒有校外教學；返鄉、出遊的人多，訪客多三成五。門口會貼春聯。',
    note:'寒假開始，也快過年了。門口貼上了春聯，返鄉和出遊的人會順路來看看。',noteEnd:'寒假結束，學校開學了。'},
  {id:'tucson',cc:'Tucson',se:3,d:22,n:3,name:'Tucson 寶石礦物展',real:'每年 2 月',show:'tucson',region:'us',cal:'人在美國的話，市集換成礦物展：攤位多、貨源廣，專業標本商多，價錢也高一點。',
    note:'Tucson 寶石礦物展這三天開展。人在美國的話，市集會換成礦物展的攤位。'},
  {id:'review',cc:'回顧',se:3,d:28,n:1,name:'年度回顧',real:'年底',cal:'閉館後回顧這一年，隔天早上就是新的一年。',
    note:'今天是這一年的最後一天。閉館之後，來回顧一下這一年吧。'}
];
const yevOn=(e,d)=>seasonOf(d)===e.se&&dayInSeason(d)>=e.d&&dayInSeason(d)<e.d+e.n;
const yrToday=d=>YEV.filter(e=>yevOn(e,d==null?S.day:d));
const yrIs=id=>yrToday().some(e=>e.id===id);
function yrVis(){let m=1;yrToday().forEach(e=>{if(e.vis&&(!e.choice||S.yr.free===S.day))m*=e.vis;});return m;}
const yrFree=()=>S&&S.yr&&S.yr.free===S.day&&yrIs('museum');
const yrNoSchool=d=>yrToday(d).some(e=>e.noSchool);
const yrKids=()=>yrIs('summer');
const yrCny=()=>yrIs('cny');
const winterNow=()=>!!S&&seasonOf(S.day)===3;
function yrShow(){if(!S)return null;const e=yrToday().find(x=>x.show&&x.region===S.region);return e?e.show:null;}
const mkKey=()=>yrShow()||S.region;
// 國外大型礦物展的攤位：貨源比較廣，專業標本商多，價錢高一點
Object.assign(MARKETS,{
  munich:{name:'慕尼黑礦物展',short:'慕尼黑礦物展',where:'德國 慕尼黑',days:null,show:true,pool:[
    ['amethyst',3,[2000,6500],.06],['dendrite',2,[300,900],0],['solnammo',2,[1200,3500],.03],['leptol',2,[1500,4000],.04],['mesolim',1,[25000,70000],.08],
    ['ark_cluster',2,[3000,7000],.04],['ammonite',2,[1200,3500],.05],['tri_ma',2,[1500,4500],.3],['asteroc',2,[3000,8000],.04],['pentac',1,[6000,16000],.05],
    ['spinel',1,[6000,24000],.12,true],['ruby',1,[9000,45000],.18,true],['amber',2,[1500,5000],.2]]},
  tucson:{name:'Tucson 寶石礦物展',short:'Tucson 礦物展',where:'美國 亞利桑那州 Tucson',days:null,show:true,pool:[
    ['amethyst',3,[2000,6500],.06],['ark_cluster',3,[2500,6500],.04],['knightia',3,[2500,6000],.04],['diplomystus',2,[8000,20000],.08],['mioplosus',1,[12000,30000],.08],
    ['megalodon',2,[12000,40000],.25],['trex',1,[70000,160000],.4],['tri_ma',2,[1500,4500],.3],['elrathia',2,[1000,2500],.03],['asaphiscus',1,[4000,9000],.05],
    ['ammonite',2,[1000,3000],.05],['ruby',1,[9000,45000],.2,true],['spinel',1,[6000,24000],.12,true],['jadeite',1,[8000,40000],.3]]}
});
