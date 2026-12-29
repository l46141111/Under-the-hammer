/* ---------- 市集 ---------- */
function mkSceneKey(){const o=SC.market;return [o.W,S.region,mkOpen()?1:0,S.day,S.npcMet&&S.npcMet.kun?1:0].join('|');}
function mkKind(){const sh=yrShow();if(sh)return sh==='munich'?'hall':'tent';return S.region==='tw'?'tw':S.region==='mm'?'mm':'store';}
function mkBuild(o){
  const r=scRng(S.day*131+(S.region.charCodeAt(0)<<3)),open=mkOpen(),k=mkKind();
  o.outdoor=k!=='store'&&k!=='hall';o.lay={k,open,stalls:[]};
  const b=o.bg.getContext('2d'),f=o.fg.getContext('2d');b.clearRect(0,0,o.W,o.H);f.clearRect(0,0,o.W,o.H);o.near=null;
  if(k==='hall')mkBgHall(o,b,f,r,open);else if(k==='tent')mkBgTent(o,b,f,r,open);else if(k==='tw')mkBgTw(o,b,f,r,open);else if(k==='mm')mkBgMm(o,b,f,r,open);else mkBgStore(o,b,f,r,open);
  // 攤販、店員
  o.ppl=o.ppl.filter(p=>!p.staff);
  if(open)o.lay.stalls.forEach((st,i)=>{if(st.noVendor)return;
    const npc=k==='tw'&&i===1&&S.npcMet&&S.npcMet.kun?'kun':null;
    const p=scPerson(o,k==='mm'?'adult':pick(['adult','adult','old']),{npc,staff:true,behind:true,x:st.vx,y:st.vy,st:'idle',dir:0,tx:st.vx});
    if(k==='mm')mmLongyi(p);st.vendor=p;});
  o.spawnT=.6;o.meDone=false;
  if(open){const n=k==='store'?2:Math.min(6,2+Math.floor(o.lay.stalls.length/2)+(wd()>=5?2:0));for(let q=0;q<n;q++)mkShopper(o,false,true);}
  scCap(o,mkCapLine(o),true);
}
// 緬甸男生穿的籠基（長裙），用裙子的腳加上格子色
function mmLongyi(p){
  const L=p.P;if(L.kid)return;const pal=Object.assign({},L.pal,{D:pick(['#4A6A4A','#5A4A3A','#3E5A7A','#6A3A3A'])});
  const head=PPL_HEAD[L.hs]||PPL_HEAD.short,body=PPL_BODY[['suit','coat'].includes(L.body)?'tee':L.body]||PPL_BODY.tee,legs=PPL_LEGS.skirt,fr={};
  const lg2=legs.map(l=>l.map((row,y)=>y<2?row:row));
  for(const d of[-1,0,1]){const hd=pplEyes(head,d,false),er=hd.findIndex(r=>r.includes('E')),ec=[];[...hd[er]].forEach((ch,i)=>{if(ch==='E')ec.push(i+1);});
    fr[d]=lg2.map(lg=>pplSprite([...hd,...body,...lg],pal,pplAcc(L,{eyeRow:er+1,eyeCols:ec,bodyRow:head.length+1},false)));}
  const back=pplSprite([...pplBack(head,L.hs==='bald'),...pplBackBody(body,'t'),...lg2[1]],pal,pplAcc(L,{eyeRow:0,eyeCols:[],bodyRow:head.length+1},true));
  p.P=Object.assign({},L,{pal,fr,back});
}
const MK_TW_GOODS=[['bangle','#5FA86E'],['bangle','#8FCB9A'],['pend','#4E9A5E'],['pend','#E9E4D6'],['stone','#7A8A6A'],['stone','#8C7A5E'],['amber','#E0A23A'],['rose','#E39AA6'],['bead','#3E7A5A'],['blue','#4F9AC0']];
// mkGood：V80 改成半格重畫，放在 V80 共用模組（mod_mk2）
function mkText(c,txt,col,bg,x,y,size){const t=hallText(txt,col,size||12);if(bg){hR(c,bg,x-2,y-1,t.width+3,t.height);}c.drawImage(t,x,y);return t.width;}
/* 建國假日玉市：高架橋下面，一排攤位、日光燈 */
function mkBgTw(o,b,f,r,open){
  if(mkArtOn('tw')){mkTwArt(o,b,f,r,open);return;}
  const W=o.W,H=o.H;
  // 高架橋底面和樑
  hR(b,'#7A7D7A',0,0,W,12);hR(b,'#6A6D6A',0,4,W,1);hR(b,'#5E615E',0,11,W,2);hR(b,'#8C8F8B',0,0,W,1);
  // 後面暗暗的空間
  hR(b,'#3C4146',0,13,W,52);hR(b,'#353A3F',0,13,W,3);
  // 橋墩
  const pil=[Math.round(W*.04),Math.round(W*.5)-7,Math.round(W*.96)-14];
  pil.forEach(x=>{hR(b,'#9A9C98',x,10,14,76);hR(b,'#B5B7B2',x,10,2,76);hR(b,'#777A76',x+12,10,2,76);hR(b,'#8A8C88',x-2,10,18,3);});
  // 掛著的布條招牌
  const signs=['玉','翡翠','手鐲','原石','玉石','藍玉髓'];
  if(!open){mkTwLot(o,b,f,r);return;}
  // 攤位
  const sw=58,n=Math.max(2,Math.floor((W-8)/(sw+6))),x0=Math.round((W-(n*sw+(n-1)*6))/2),TY=64;
  for(let i=0;i<n;i++){
    const x=x0+i*(sw+6),cl=['#2F5D4A','#8E2F2F','#2F4A6E','#5A3A5E'][i%4];
    if(open){const t=signs[(i+S.day)%signs.length],tw=hallText(t,'#F2D58A',12).width;hR(b,'#B0302A',x+sw/2-tw/2-3,18,tw+6,15);hR(b,'#8A2420',x+sw/2-tw/2-3,32,tw+6,1);hR(b,'#E8C860',x+sw/2-tw/2-3,18,tw+6,1);mkText(b,t,'#F2D58A',null,Math.round(x+sw/2-tw/2),19);}
    // 日光燈
    hR(b,'#F4F6F0',x+sw/2-8,15,16,1);b.fillStyle='rgba(240,250,255,.06)';b.fillRect(x+4,16,sw-8,46);
    // 桌子：桌面＋前面的布
    hR(f,'#4A3A2E',x,TY-2,sw,2);hR(f,open?cl:'#4E6E9A',x,TY,sw,17);hR(f,shade(open?cl:'#4E6E9A',.18),x,TY,sw,1);hR(f,shade(open?cl:'#4E6E9A',-.25),x,TY+16,sw,1);
    hR(f,'rgba(0,0,0,.25)',x+1,TY+17,sw-2,2);
    for(let k=4;k<sw;k+=9)hR(f,shade(open?cl:'#4E6E9A',-.12),x+k,TY+2,1,14);
    if(open){
      // 玻璃展示盒＋貨
      hR(f,'#CFE6F2',x+3,TY-9,22,1);hR(f,'#CFE6F2',x+3,TY-9,1,7);hR(f,'#CFE6F2',x+24,TY-9,1,7);f.fillStyle='rgba(207,230,242,.18)';f.fillRect(x+4,TY-8,20,6);
      for(let k=0;k<6;k++){const gd=MK_TW_GOODS[Math.floor(r()*MK_TW_GOODS.length)];mkGood(f,gd[0],gd[1],x+5+(k%3)*6,TY-8+Math.floor(k/3)*3);}
      for(let k=0;k<4;k++){const gd=MK_TW_GOODS[Math.floor(r()*MK_TW_GOODS.length)];mkGood(f,gd[0],gd[1],x+29+k*7,TY-5);}
      hR(f,'#F4F1EA',x+sw-12,TY-7,8,5);hR(f,'#2B2420',x+sw-11,TY-5,6,1);   // 價錢牌
    }else{
      // 沒開：蓋著藍色帆布
      hR(f,'#4E6E9A',x-1,TY-8,sw+2,8);hR(f,'#6A8AB6',x,TY-8,sw,1);for(let k=6;k<sw;k+=12)hR(f,'#3E5A80',x+k,TY-7,1,7);
    }
    o.lay.stalls.push({x,w:sw,cx:x+sw/2,vx:Math.round(x+sw/2+(i%2?-6:6)),vy:TY+2});
  }
  // 地板：水泥地
  hR(b,'#8E8B82',0,81,W,H-81);hR(b,'#7A776F',0,81,W,1);for(let x=0;x<W;x+=40)hR(b,'#817E76',x,82,1,H-82);hR(b,'#817E76',0,104,W,1);
  mkTwFine(o,b,f);
}
/* 曼德勒玉石市場：露天、鐵皮棚、遮陽傘、地上和矮桌上的玉石原石 */
// mkBgMm：V80 重畫，放在 V80 共用模組（mod_scn2）
/* 化石礦物店：櫥窗、層架上的標本、展示台、玻璃櫃台 */
const STORE_LOOK={
  us:{wall:'#D9C7A8',trim:'#7A5A3A',out:['#9CC8E8','#D8B48A'],sign:'ROCKS & FOSSILS',floor:'#9A7A5A'},
  uk:{wall:'#C9D2D4',trim:'#3E5A6A',out:['#C8D0D4','#8FA2AC'],sign:'FOSSIL SHOP',floor:'#8E7A62'},
  de:{wall:'#E4DDCC',trim:'#4A5A3A',out:['#BFD8E8','#7A9A5A'],sign:'FOSSILIEN',floor:'#9A7A5A'},
  ma:{wall:'#E8CFA0',trim:'#A0502E',out:['#8CC4E8','#E8C890'],sign:'FOSSILES',floor:'#C8A274'}
};
const sprMiniC={};
function sprMini(id){if(sprMiniC[id])return sprMiniC[id];const d=SPEC[id],big=spriteCanvas(d.g,d.fg,d.hi),c=cvs(16,16);c.getContext('2d').drawImage(big,0,0);return sprMiniC[id]=arCv(c);}
// mkBgStore：V80 重畫，放在 V80 共用模組（mod_scn2）
function mkCapLine(o){
  const k=o.lay.k,M=MARKETS[mkKey()];
  if(k==='hall')return pick(['展館裡一排排的攤位，走到底要好一陣子。','玻璃櫃裡的燈打在晶體上，閃閃發亮。','各國來的標本商，用好幾種語言在討價還價。','有人推著推車，上面堆滿了剛買的礦物。'].concat(o.lay.stalls.some(st=>st.noVendor)?['今年的特展區前面，圍了一圈人。']:[]));
  if(k==='tent')return pick(['停車場上搭起一頂頂白色帳篷，每一頂底下都擺滿了石頭。','一對紫水晶晶洞比人還高，攤商說是從烏拉圭來的。','很多攤位掛著 WHOLESALE 的牌子，只做批發。','桌上的小標本一盤一盤擺，整盤一起賣。','沙漠的太陽很大，逛展的人都戴著帽子。']);
  if(!o.lay.open)return k==='tw'?(WX[S.wx]&&WX[S.wx].mkClosed?`颱風天，${M.name}沒有開。高架橋下只停著幾輛車。`:'平日的高架橋下是停車場，要到週末才會擺滿玉市的攤位。'):k==='mm'?'今天市場沒有開。':`${M.name}今天沒有營業，店裡的燈關著。`;
  const we=wd()>=5;
  if(k==='tw')return pick([we?'週末的玉市人擠人，攤商一邊招呼客人一邊擦玉。':'今天的玉市人不多，老闆們泡著茶聊天。','日光燈底下，每只手鐲看起來都很綠。','有人拿著手電筒對著一塊原石照了很久。']);
  if(k==='mm')return pick(['原石一塊一塊擺在矮桌上，買家拿著手電筒照皮殼。','鐵皮棚底下很熱，到處都在討價還價。','有人蹲在地上，用手電筒貼著一塊大原石的開窗看。']);
  return pick([`${M.name}的架子上擺滿了化石和礦物。`,'店員在櫃台後面整理標價牌。','有客人拿起一塊標本，翻過來看底下的標籤。']);
}
const MK_LINES={
  show:['{who}拿著放大鏡，看一塊晶體看了很久。','{who}把標本翻過來，看底下的產地標籤。','{who}跟攤商用英文比價錢。','{who}把一盒小標本放進推車。','{who}問攤商這件是哪個礦坑出的。'],
  haggle:['{who}拿起一只手鐲對著燈看，跟老闆殺價。','{who}指著一塊原石問價錢，老闆比了個數字。','{who}跟老闆說：「再算便宜一點啦。」'],
  look:['{who}彎腰看玻璃盒裡的墜子。','{who}拿起一塊石頭在手上掂了掂。','{who}對著日光燈看了很久，又放回去。'],
  mm:['{who}拿手電筒貼著皮殼照，想看裡面透不透。','{who}跟賣家用計算機比價錢。','{who}蹲下來看地上的大塊原石。'],
  store:['{who}拿起一塊菊石，翻過來看底下的標籤。','{who}在櫃台前問店員這塊是哪裡挖的。','{who}看著架上的晶洞看了很久。']
};
function mkWho(p){return p.P.me?'館長':p.npc==='kun'?'阿坤':p.P.kid?'一個小朋友':p.kind==='old'?'一位阿伯':pick(['一位客人','一位太太','一位先生','一個年輕人']);}
function mkUpdate(o,dt){
  const L=o.lay;if(!L)return;
  o.ppl.forEach(p=>scStep(o,p,dt));
  o.ppl=o.ppl.filter(p=>!(p.leave&&(p.x<-14||p.x>o.W+14)));
  o.fx.forEach(f=>f.t-=dt);
  // 館長進場逛一圈
  if(L.open&&!o.meDone&&o.ppl.length>=0){o.meDone=true;mkShopper(o,true);}
  o.spawnT-=dt;
  const busy=L.open?(L.k==='store'?6:L.k==='hall'||L.k==='tent'?1.5:wd()>=5?1.8:3.2):14,cap=L.open?(L.k==='store'?4:Math.min(9,2+L.stalls.length*2)):(L.k==='store'?0:2);
  if(o.spawnT<=0){o.spawnT=busy*(.6+rnd()*.8);if(o.ppl.filter(p=>!p.staff).length<cap)mkShopper(o,false);}
  // 攤販偶爾整理東西、招呼人
  o.ppl.filter(p=>p.staff).forEach(p=>{if(!p.bub&&rnd()<dt*.04)scSay(p,pick(['dots','note']));});
}
function mkShopper(o,me,pre){
  const L=o.lay,k=L.k,fromL=rnd()<.5,W=o.W;
  const kind=me?'adult':pick(k==='mm'?['adult','adult','adult','old']:['adult','adult','old','kid','tourist']);
  const p=scPerson(o,kind,me?{P:pplMakeMe()}:{});
  if(k==='mm'&&!me)mmLongyi(p);
  const lane=k==='store'?100+rnd()*10:96+rnd()*16;
  p.x=k==='store'?L.door:(fromL?-10:W+10);p.y=lane;p.speed=me?18:14+rnd()*8;
  if(pre)p.x=k==='store'?L.shelf.x0+rnd()*(L.shelf.x1-L.shelf.x0):12+rnd()*(W-24);
  if(!L.open){scGo(p,fromL?W+12:-12,lane);p.leave=true;return p;}
  const stops=k==='store'?[{shelf:true},{shelf:true},{counter:true}].slice(rnd()<.4?1:0):Array.from({length:me?3:1+Math.floor(rnd()*2)},()=>pick(L.stalls));
  const go=()=>{
    const st=stops.shift();
    if(!st){p.leave=true;scGo(p,k==='store'?L.door:(rnd()<.5?-12:W+12),lane,k==='store'?(q=>{q.x=-20;}):null);return;}
    let tx,ty;
    if(st.shelf){tx=L.shelf.x0+rnd()*(L.shelf.x1-L.shelf.x0);ty=88;}
    else if(st.counter){const c=L.stalls[0];tx=c.x+10+rnd()*(c.w-40);ty=90;}
    else{tx=st.cx+(rnd()*2-1)*(st.w/2-10);ty=k==='mm'?86:88;}
    scGo(p,tx,ty,q=>{
      const dur=2+rnd()*3;scWait(q,dur,()=>{q.st='idle';go();},true);
      const r=rnd(),who=mkWho(q);
      if(st.counter||(!st.shelf&&r<.4)){setTimeout(()=>{if(q.st==='look'){scSay(q,'coin');if(st.vendor)setTimeout(()=>scSay(st.vendor,pick(['dots','bang','coin'])),700);}},600);
        if(me||rnd()<.5)scCap(o,pick(k==='mm'?MK_LINES.mm:k==='store'?MK_LINES.store:k==='hall'||k==='tent'?MK_LINES.show:MK_LINES.haggle).replace('{who}',who),me);}
      else if(r<.7){if(k==='mm'){o.fx.push({t:dur,d:(g,f)=>{const x=Math.round(q.x)+3,y=Math.round(q.y)-11;g.fillStyle='rgba(255,236,150,.55)';g.fillRect(x,y,1,1);g.fillRect(x+1,y-1,2,1);g.fillRect(x+3,y-2,2,1);g.fillStyle='rgba(255,236,150,.25)';g.fillRect(x+1,y-2,4,3);}});}
        if(rnd()<.4)scCap(o,pick(k==='mm'?MK_LINES.mm:k==='store'?MK_LINES.store:k==='hall'||k==='tent'?MK_LINES.show:MK_LINES.look).replace('{who}',who));}
      else scSay(q,pick(['q','star','dots']));
    });
  };
  go();return p;
}

/* ---------- 網路商店：館長的工作室 ---------- */
// 網路商店的畫面：V80 改寫，放在 V80 共用模組（mod_shop）

/* ================= V80 共用：狀態、加成、館長手冊、對話 ================= */
// 這一版加了四個互相接在一起的系統：館藏計畫（新展廳）、年度行事曆、人物故事和主線、館長技能。
// 每個系統的加成都集中在 modM（乘）和 modA（加），原本的程式只在需要的地方呼叫它們。
const PPL4=['zhou','kun','you','lin'];
function v80Norm(){
  const o=(v)=>v&&typeof v==='object'&&!Array.isArray(v);
  if(!o(S.coll))S.coll={};['b','done','open','cer'].forEach(k=>{if(!o(S.coll[k]))S.coll[k]={};});
  Object.keys(S.coll.b).forEach(id=>{const B=BUNDLE_BY[id];if(!B||!Array.isArray(S.coll.b[id])){delete S.coll.b[id];return;}const a=S.coll.b[id];while(a.length<B.s.length)a.push(null);a.length=B.s.length;for(let k=0;k<a.length;k++)if(a[k]&&!(a[k].t==='spec'&&SPEC[a[k].id]))a[k]=null;});
  // 舊存檔：技能照過去的紀錄換算（最多 6 級），不跳升級提示；人物故事照交過的委託，之後每天早上一段一段補上
  const old=S.day>1;
  if(!o(S.sk)&&old){const st=S.stats||{},init={field:(st.broken||0)*.25+dexCount()*2,prep:(st.prepped||0)*.8,eye:(st.appraised||0)*3+(st.bought||0),biz:(st.visitors||0)/5};S.sk={};SK_ORDER.forEach(k=>{S.sk[k]={xp:Math.min(SK_XP[6],Math.round(init[k])),p:{}};});}
  if(!o(S.pst)){S.pst={n:{},d:{},any:0};const hv=o(S.affD)&&o(S.affD.hev)?S.affD.hev:null;if(hv)PPL4.forEach(w=>{const n=Math.floor((+hv[w]||0)/2);if(n>0)S.pst.n[w]=Math.min(5,n);});}
  delete S.aff;delete S.affD;const P=S.pst;if(!o(P.n))P.n={};if(!o(P.d))P.d={};if(typeof P.any!=='number'||!isFinite(P.any))P.any=0;
  PPL4.forEach(w=>{const n=P.n[w];P.n[w]=typeof n==='number'&&isFinite(n)?clamp(Math.floor(n),0,5):0;if(typeof P.d[w]!=='number'||!isFinite(P.d[w]))P.d[w]=0;});
  if(!o(S.sk))S.sk={};SK_ORDER.forEach(k=>{if(!o(S.sk[k]))S.sk[k]={};const s=S.sk[k];if(typeof s.xp!=='number'||!isFinite(s.xp))s.xp=0;if(!o(s.p))s.p={};if(typeof s.seen!=='number')s.seen=skLv(k);});
  if(!o(S.story))S.story={};const st=S.story;if(typeof st.ch!=='number')st.ch=S.day>1?1:0;if(!o(st.pg))st.pg={};if(!o(st.read))st.read={};if(typeof st.nb!=='number')st.nb=0;
  if(!o(S.perk))S.perk={};
  if(!o(S.yr))S.yr={};if(!o(S.yr.stat))S.yr.stat={};if(!Array.isArray(S.yr.hist))S.yr.hist=[];if(!o(S.yr.base))yrYearStart();
}
const v80Book=()=>S.story.ch>=2;   // 第 2 天找到外公的筆記之後，圖鑑變成館長手冊

/* ---------- 加成 ---------- */
function modM(k,x){
  let m=1;const L=skLv,P=skP,pk=S.perk||{};
  switch(k){
    case 'rich':if(P('f5a'))m*=1.3;if(x&&SITES[x]&&SITES[x].region==='tw'&&pPerk('z3'))m*=1.25;break;
    case 'rare':if(P('f10b'))m*=1.2;if(x==='charmouth'&&seasonOf(S.day)===3)m*=1.25;break;
    case 'diyRisk':m*=1-.04*L('prep');if(P('p10a'))m*=.5;if(pk.probe)m*=.8;break;
    case 'techRisk':if(P('p10b'))m*=.5;break;
    case 'techTime':if(P('p10b'))m*=.77;break;
    case 'diyTime':if(P('p5b'))m*=.65;break;
    case 'apCost':m*=1-.03*L('eye');if(pPerk('l3'))m*=.7;if(x==='寶石'&&pk.loupe)m*=.75;break;
    case 'cut':if(pk.saw)m*=.75;break;
    case 'buyPx':if(P('e5b'))m*=.92;break;
    case 'shop':if(P('e10b'))m*=1.25;break;
    case 'vis':m*=1+.015*L('biz');break;
    case 'repRate':if(P('b5a'))m*=1.25;break;
    case 'don':if(P('b5b'))m*=1.6;break;
    case 'exBonus':if(P('b5b'))m*=1.15;if(P('b10a'))m*=1.3;break;
    case 'bonus':if(P('b10a'))m*=1.3;break;
    case 'school':if(P('b10b'))m*=1.5;break;
  }
  return m;
}
function modA(k){
  let a=0;const pk=S.perk||{};
  switch(k){
    case 'stam':a+=skLv('field');if(pk.boots)a+=2;if(pPerk('z5'))a+=5;break;
    case 'oc':if(skP('f5b'))a+=1;if(pk.compass)a+=1;break;
    case 'diyQ':if(skP('p5a'))a+=4;break;
    case 'spot':if(skP('e10a'))a=.7;else if(skP('e5a'))a=.35;if(pk.lens)a+=.15;break;
    case 'rep':if(skP('b5a'))a+=5;if(pPerk('y3')&&wd()>=5)a+=4;break;
  }
  return a;
}
// 每一天的稀有加成：只對三、四級的標本
function rareM(id,site){if(!id)return 1;const t=tierOf(id);return t>=3?modM('rare',site):1;}

/* ---------- 館長手冊（原本的圖鑑視窗加上分頁） ---------- */
const BOOK_TABS=[{id:'dex',name:'圖鑑'},{id:'coll',name:'館藏<span class="xs-hide2">計畫</span>'},{id:'sk',name:'技能'},{id:'note',name:'<span class="xs-hide2">外公的</span>筆記'}];
let bookTab='dex';
function bookTabOn(id){if(id==='dex')return true;if(!v80Book())return false;return true;}
function bookDot(id){
  if(id==='coll')return collCanAny();
  if(id==='sk')return SK_ORDER.some(k=>skPending(k));
  if(id==='note')return NOTE.some(p=>S.story.pg[p.id]&&!S.story.read[p.id]);
  return false;
}
function openBook(tab){
  if(tab&&bookTabOn(tab))bookTab=tab;else if(!bookTabOn(bookTab))bookTab='dex';
  renderBook();openModal(E.dexModal);
}
function renderBook(){
  const on=v80Book(),tabs=document.getElementById('bookTabs');
  const h=document.getElementById('dexH');if(h)h.firstChild.textContent=on?'館長手冊':'標本圖鑑';
  if(tabs){tabs.hidden=!on;tabs.innerHTML=BOOK_TABS.filter(t=>bookTabOn(t.id)).map(t=>`<button class="btab" type="button" role="tab" data-bt="${t.id}" aria-selected="${t.id===bookTab}">${t.name}${t.id==='dex'?` <small class="num xs-hide2">${dexCount()}/${DEX.length}</small>`:''}${bookDot(t.id)?'<i class="bdot" aria-label="有新的進度"></i>':''}</button>`).join('');}
  document.querySelectorAll('[data-bp]').forEach(p=>{p.hidden=p.dataset.bp!==bookTab;});
  if(bookTab==='dex')renderDex();else if(bookTab==='coll')renderColl();else if(bookTab==='sk')renderSk();else if(bookTab==='note')renderNote();
}
function renderBookBtn(){
  const b=E.dexBtn;if(!b)return;const on=v80Book();
  const lab=b.querySelector('.bkl');if(lab)lab.textContent=on?'手冊':'圖鑑';
  if(E.dexCount)E.dexCount.hidden=on;
  const dot=b.querySelector('.bkdot');if(dot)dot.hidden=!(on&&BOOK_TABS.some(t=>bookTabOn(t.id)&&bookDot(t.id)));
}

