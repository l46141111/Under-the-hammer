/* ================= 博物館評鑑（星級） ================= */
const STAR=[null,{t:50},
  {t:80,bonus:10000,req:[['real',5],['rep',20],['dex',8]]},
  {t:120,bonus:30000,req:[['real',8],['cats',2],['rep',40],['dex',15],['ex',1]]},
  {t:160,bonus:80000,req:[['rep',60],['dex',22],['ex',3],['big',1],['wing',1]]},
  {t:220,bonus:200000,req:[['rep',80],['dex',30],['ex',6],['big',2],['wing',3],['allreal',1]]}];
const STARL={real:'展出的真品',cats:'展品類別（化石、礦物、寶石）',rep:'口碑',dex:'圖鑑',ex:'完成的特展',big:'展出的大型化石',wing:'開放的常設展廳',allreal:'展出的全是確認過的真品'};
const shownAll=()=>S.cases.filter(Boolean).concat((S.plat||[]).filter(Boolean));
function starMetric(k){const sh=shownAll(),real=sh.filter(isReal);
  switch(k){case'real':return real.length;case'cats':return new Set(real.map(it=>SPEC[it.id].cat)).size;case'rep':return Math.floor(S.rep);case'dex':return dexCount();case'ex':return S.exDone||0;case'big':return(S.plat||[]).filter(Boolean).length+wingBigs();case'wing':return wingsOpen();case'allreal':return sh.length&&sh.every(isReal)?1:0;}return 0;}
const ticketPrice=()=>yrFree()?0:(STAR[S.star]||STAR[1]).t;
const starTxt=n=>'★'.repeat(n)+'☆'.repeat(5-n);
function starCheck(){
  const nx=STAR[S.star+1];if(!nx||!nx.req.every(([k,n])=>starMetric(k)>=n))return;
  const bn=Math.round(nx.bonus*modM('bonus')/100)*100;S.star++;S.money+=bn;S.stats.earned+=bn;
  S.cardNotes.push({t:`博物館評鑑升到 ${starTxt(S.star)}！評鑑獎金 ${nt(bn)}，門票調整為 ${nt(nx.t)}。`,c:'good'});
  toast(`博物館升到 <b>${S.star} 星</b>！評鑑獎金 <span class="g">${nt(bn)}</span>`);fanfare(3);narrate(LINES.starUp);
  renderCases();hud(now());save();
}
const ICN={"star_on":{"r":["................",".......aa.......",".......ab.......","......abbb......","......abbb......","aaaaaaabbbbbbbbb","abbbbbbbbbbbbbbc","..abbbbbbbbbbc..","...abbbbbbbbc...","....abbbbbbc....","....abbbbbbc....","...abbbbccbbc...","...abbcc..cbbc..","..abcc......cbc.","..ac..........c.","................"],"p":["#7A4E0A","#F2C14E","#C9952E"]},"star_off":{"r":["................",".......aa.......",".......ab.......","......abbb......","......abbb......","aaaaaaabbbbbbbbb","abbbbbbbbbbbbbbc","..abbbbbbbbbbc..","...abbbbbbbbc...","....abbbbbbc....","....abbbbbbc....","...abbbbccbbc...","...abbcc..cbbc..","..abcc......cbc.","..ac..........c.","................"],"p":["#A79E8C","#E6E0D2","#C9C1AE"]},"r_real":{"r":["................",".aaaaaaaaaaaaaa.",".abbbbbbbbbbbba.",".ab..........ba.",".ab....cc....ba.",".ab...cddc...ba.",".ab...cddc...ba.",".ab....cc....ba.",".ab...eeee...ba.",".abbbbbbbbbbbba.",".aaaaaaaaaaaaaa.",".affffffffffffa.",".afggggggggggfa.","..aa........aa..","................","................"],"p":["#2a211a","#BFD8E2","#8C6A44","#C9A97E","#6E5038","#7A5C3E","#5A4430"]},"r_cats":{"r":["................","....aaaaaaaa....","...abbcbbcbba...","..abbcbbbbcbba..",".aaaaaaaaaaaaaa.",".acbbbcbbcbbbca.","..acbbbcbcbbca..","...acbbbcbbca...","....acbbcbca....",".....acbbca.....","......acca......",".......aa.......","................","................","................","................"],"p":["#1E3A52","#5FA8C8","#BFE3F0"]},"r_rep":{"r":["................","..aaaaaaaaaaaa..",".abbbbbbbbbbbba.",".abbccbbbccbbba.",".abcccccccccbba.",".abcccccccccbba.",".abbcccccccbbba.",".abbbcccccbbbba.",".abbbbcccbbbbba.",".abbbbbcbbbbbba.","..aaaaabbaaaaa..","......abba......","......aba.......","......aa........","................","................"],"p":["#2a211a","#F2EEE2","#D9534F"]},"r_dex":{"r":["................","..aaaaaaaaaaaa..","..abbbbbbbbbbca.","..abbbbbbbbbbca.","..abddddddddbca.","..abdeeeeeedbca.","..abdeffffedbca.","..abdeeeeeedbca.","..abddddddddbca.","..abbbbbbbbbbca.","..abbbbbbbbbbca.","..abbbbbbbbbbca.","..aggggggggggga.","..aaaaaaaaaaaa..","................","................"],"p":["#2a211a","#3F6E9A","#264A6A","#D8C9A0","#B79B6A","#7A5C3E","#E8E2D2"]},"r_ex":{"r":["................",".....aaaaaa.....","....abbbbbba....","...abbccccbba...","...abccddccba...","...abcdddccba...","...abccddccba...","...abbccccbba...","....abbbbbba....",".....aaeeaa.....","....aeea.aeea...","....aeea.aeea...","...aeea...aeea..","...aaa.....aaa..","................","................"],"p":["#5A3A00","#E2AA4C","#F6D88A","#FFF4C4","#B5452F"]},"r_big":{"r":["................","................","................","..aa........aa..",".acca......acca.",".acbbaaaaaabbca.","..abccccccccba..","..abbbbbbbbbba..",".abbbaaaaaabbba.",".abba......abba.","..aa........aa..","................","................","................","................","................"],"p":["#4A3826","#C9A97E","#E8D6B4"]},"r_allreal":{"r":["................",".aaaaaaaaaaaaa..",".abbbbbbbbbbba..",".abccccccccbba..",".abbbbbbbbbbba..",".abcccccccbbba..",".abbbbbbbbbbba..",".abccccbbbbbba..",".abbbbbbbbddda..",".abbbbbbbddeeda.",".abbbbbbbdeeeed.",".aaaaaaaaadeeed.","..........deed..","..........d..d..","................","................"],"p":["#2a211a","#F2EEE2","#A79E8C","#7A1E1E","#C9443A"]}},icnCache={};
function icn(id,cls){if(!icnCache[id]){const d=ICN[id],pal={};d.p.forEach((c,k)=>pal['abcdefghij'[k]]=c);icnCache[id]=gridURL(d.r.map(r=>[...r].map(ch=>ch==='.'?null:ch)),pal);}return `<i class="${cls||'icn'}" aria-hidden="true" style="background-image:url(${icnCache[id]})"></i>`;}
const STARI={real:'r_real',cats:'r_cats',rep:'r_rep',dex:'r_dex',ex:'r_ex',big:'r_big',wing:'r_wing',allreal:'r_allreal'};
ICN.r_wing={r:["................",".......aa.......",".....aabbaa.....","...aabbbbbbaa...",".aabbbbbbbbbbaa.",".aaaaaaaaaaaaaa.","..cc.cc..cc.cc..","..cc.cc..cc.cc..","..cc.cc..cc.cc..","..cc.cc..cc.cc..","..cc.cc..cc.cc..",".aaaaaaaaaaaaaa.","aaaaaaaaaaaaaaaa","................","................","................"],p:["#2a211a","#C9A24A","#E6E0D2"]};
function renderStar(){
  const el=E.starCard;if(!el)return;const nx=STAR[S.star+1];
  el.innerHTML=`<div class="sth2"><b>博物館評鑑</b><span class="pstars" role="img" aria-label="${S.star} 星">${[1,2,3,4,5].map(i=>icn(i<=S.star?'star_on':'star_off','pst')).join('')}</span></div><p class="meta">門票 ${nt(ticketPrice())}${unlEx()?` · 接得到「${EXT[Math.min(3,S.star-1)].name}」等級的特展`:''}</p>`+
    (nx?`<p class="meta">再拿一顆星，評鑑獎金 <b class="g">${nt(nx.bonus)}</b>，門票也能調到 ${nt(nx.t)}。</p><ul class="sreq">${nx.req.map(([k,n])=>{const v=starMetric(k),ok=v>=n;return `<li class="${ok?'ok':''}">${icn(STARI[k],'rqi')}<span class="sl">${STARL[k]}</span>${k==='allreal'?'':`<b class="num">${Math.min(v,n)}/${n}</b>`}<span class="ck" aria-label="${ok?'已達成':'未達成'}">${ok?'✓':''}</span></li>`;}).join('')}</ul>`:'<p class="meta">五顆星都到齊了，這已經是最好的博物館。</p>');
}

/* ================= 主題（校外教學想看的、特展要的） ================= */
const SETS={
  twfossil:{name:'台灣的化石',ok:id=>DEXG[0].ids.includes(id)},
  urchin:{name:'海膽',ok:id=>['sanddollar','star_urchin','heart_urchin','cidaroid','cid_spine','urchin_tw'].includes(id)},
  mineral:{name:'礦物和寶石',ok:id=>['礦物','寶石'].includes(SPEC[id].cat)},
  trilo:{name:'三葉蟲',ok:id=>['elrathia','asaphiscus','tri_ma'].includes(id)},
  fish:{name:'魚化石',ok:id=>['knightia','diplomystus','mioplosus','leptol','pagrus'].includes(id)},
  shark:{name:'鯊魚牙齒',ok:id=>['sharktooth','planus','megalodon'].includes(id)},
  dino:{name:'恐龍',ok:id=>['trex','hadro','cera','big_trike'].includes(id)},
  beast:{name:'大型動物',ok:id=>['deer','eleph','whale','rhino','big_whale','big_trike','big_hcwhale'].includes(id)},
  twgem:{name:'台灣的寶石',ok:id=>['rosestone','bluechal','jade_tw','wenshi','chalcedony'].includes(id)},
  gem:{name:'寶石',ok:id=>SPEC[id].cat==='寶石'&&id!=='jade_rough'},
  eocene:{name:'Green River 層的化石',ok:id=>['knightia','diplomystus','mioplosus','gr_insect'].includes(id)},
  pleisto:{name:'左鎮的更新世動物',ok:id=>['deer','eleph','whale','rhino'].includes(id)},
  hellcreek:{name:'Hell Creek 層的化石',ok:id=>['gar','turtle','hadro','cera','trex','big_trike'].includes(id)},
  sthset:{name:'Sharktooth Hill 的化石',ok:id=>['planus','megalodon','aulo_tooth','bulla','big_whale'].includes(id)},
  cephalo:{name:'頭足類',ok:id=>['ammonite','promicro','asteroc','solnammo','belem','orth'].includes(id)},
  jurassic:{name:'侏羅紀的海',ok:id=>['promicro','asteroc','belem','pentac','ichthyo','saccoc','leptol','solnammo','mesolim'].includes(id)}
};
const setItems=k=>shownAll().filter(it=>isReal(it)&&SETS[k].ok(it.id));
const themeCount=k=>setItems(k).length;

/* ================= 行事曆：校外教學和採訪提前排定 ================= */
function schoolThemes(){const b=['twfossil','urchin','mineral'];if(S.star>=2)b.push('trilo','fish','shark','cephalo');if(S.star>=3)b.push('dino','beast');return b;}
function scheduleAhead(){
  if(!Array.isArray(S.cal))S.cal=[];const to=S.day+13;if(!unl('events')){S.calTo=Math.max(S.calTo||0,S.day);return;}
  for(let d=Math.max(S.calTo||0,S.day)+1;d<=to;d++){if(d<3)continue;const w=(d-1)%7;
    if(w<5&&!yrNoSchool(d)&&rnd()<(((S.npcLv||{}).you||0)>=3?.22:.16)*modM('school'))S.cal.push({d,type:'school',n:rint(8,14),want:pick(schoolThemes())});
    else if(rnd()<.06)S.cal.push({d,type:'press'});}
  S.calTo=Math.max(S.calTo||0,to);S.cal=S.cal.filter(e=>e.d>=S.day);
}
const calSoon=()=>(S.cal||[]).some(e=>e.d>=S.day&&e.d<=S.day+3)||(S.ex&&S.ex.st==='signed'&&S.ex.start-S.day<=3&&S.ex.start>=S.day);
const dayName=d=>`${yearOf(d)!==yearOf(S.day)?`第 ${yearOf(d)} 年`:''}${SEASONS[seasonOf(d)]}天第 ${dayInSeason(d)} 天`,wdOf=d=>(d-1)%7;
function calEvText(e,cell){return e.type==='school'?`校外教學 ${e.n} 人${cell&&e.want?`<br>想看${SETS[e.want].name}`:''}`:'記者採訪';}
function prepHint(e){
  if(e.type==='school'){const c=themeCount(e.want),nm=SETS[e.want].name;return c>=2?`老師說小朋友最想看${nm}。現在展出 ${c} 件，應該夠他們看了。`:c?`老師說小朋友最想看${nm}。現在只展出 1 件，再多一件會更好。`:`老師說小朋友最想看${nm}，可是現在一件都沒有展出。`;}
  const sus=shownAll().filter(c=>c.cert===null).length,real=shownAll().filter(isReal).length;
  return `地方報的記者會仔細看每一件展品。確認過的真品有五件以上、又沒有來路不明的東西，報導多半會很正面。現在確認過的真品有 ${real} 件${sus?`，另外有 ${sus} 件還沒鑑定`:''}。`;
}
function renderCal(){
  const el=E.calBody;if(!el)return;scheduleAhead();
  const mon=S.day-wdOf(S.day);let h=`<p class="calhd">第 ${yearOf(S.day)} 年 · ${SEASONS[seasonOf(S.day)]}天</p><div class="calg">${WD.map(w=>`<div class="calw">${w.slice(1)}</div>`).join('')}`;
  for(let d=mon;d<mon+14;d++){if(d<1){h+='<div class="cald past"></div>';continue;}
    const ev=(S.cal||[]).filter(e=>e.d===d),sl=exSlotOf(d),inEx=d>=sl.start&&d<=sl.end,w=wdOf(d),past=d<S.day;
    const chips=past?[]:ev.map(e=>`<span class="cc ${e.type}">${e.type==='school'?'校外教學':'採訪'}</span>`);
    if(inEx&&!past&&unlEx()){const mine=S.ex&&S.ex.k===sl.k&&(S.ex.st==='signed'||S.ex.st==='on'||S.ex.st==='done');chips.push(`<span class="cc ex${mine?' mine':''}">${d===sl.start?'特展開幕':'特展'}</span>`);}
    if(w>=5&&!past&&unl('market'))chips.push('<span class="cc wk">玉市</span>');
    if(!past)yrChips(d).forEach(c=>chips.push(c));
    h+=`<div class="cald${d===S.day?' today':''}${w>=5?' we':''}${past?' past':''}"><div class="cdh"><b>${d===S.day?'今天':dayInSeason(d)===1?SEASONS[seasonOf(d)]+'天':dayInSeason(d)}</b></div>${chips.join('')}</div>`;}
  h+='</div>';
  const up=(S.cal||[]).filter(e=>e.d>=S.day).sort((a,b)=>a.d-b.d);
  h+=`<h3 class="jh">接下來的活動</h3>${up.length?`<ul class="calup">${up.map(e=>`<li><b>${e.d===S.day?'今天':`${dayName(e.d)}（${WD[wdOf(e.d)]}，${e.d-S.day} 天後）`}</b>${calEvText(e)}<span>${prepHint(e)}</span></li>`).join('')}</ul>`:'<p class="fine">這兩週還沒有排校外教學或採訪。</p>'}`;
  if(unlEx())h+=`<h3 class="jh">特展</h3>${exHTML(true)}`;
  h+=yrCalHTML();
  el.innerHTML=h;
}
function openCal(){renderCal();openModal(E.calModal);}

