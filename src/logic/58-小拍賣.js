
/* ================= 小拍賣（Wei 2026/12/31） =================
   每週三一場，玉市開放以後才有，不去也沒關係。三件拍品，最後一件一定是極品（品相 95～100）；玩家也能送一件自己的標本去拍，成交抽一成。
   現場：三位買家各有心裡的上限（開場就決定，重新進場也不會變）。快到上限時會猶豫、冒汗，出手變慢；跳價一次加三格，會讓對手縮手一點。
   三聲槌沒人再加價就成交。S.auc：day 哪一天、who 三位買家、lots 拍品（lim 每位買家願意出到行情的幾倍）、k 拍到第幾件、mine 送拍的標本。 */
const AUC_WD=2,AUC_FEE=.1,AUC_TICK=1.2;
const AUC_WHO=['granny','gramps','collector','prof','hoodie','girl22','auntie','dress','tourist'];
const aucNext=d=>{while((d-1)%7!==AUC_WD)d++;return d;};
const aucLim=()=>[0,1,2].map(()=>+(.7+rnd()*.65).toFixed(3));
const aucNice=v=>{const s=v>=2e4?500:v>=4000?100:v>=1000?50:10;return Math.max(s,Math.round(v/s)*s);};
function aucPool(){
  const ids=new Set();Object.keys(SITES).filter(siteOpen).forEach(s=>SITES[s].rows.forEach(r=>r.con.forEach(c=>ids.add(c[0]))));
  Object.keys(MARKETS).forEach(m=>{if(m==='tw'||(m==='mm'?unl('jade'):unl('abroad')))MARKETS[m].pool.forEach(p=>ids.add(p[0]));});
  return [...ids].filter(id=>{const d=SPEC[id];return d&&DEX.includes(id)&&d.val>0&&!d.res&&!d.cv&&!d.nodex&&!BIGART[id]&&d.proc!=='jade'&&!HOLD.includes(id);});
}
const aucIt=l=>l.it||{t:'spec',id:l.id,st:'ok',q:l.q,fake:false,comp:false,cert:'real',src:'auc'};
const aucVal=l=>Math.max(60,valOf(aucIt(l)));
function aucLot(q,cap,used){
  const P=aucPool().filter(id=>!used.includes(id)),v=id=>valOf({t:'spec',id,q,st:'ok',cert:'real'}),ok=P.filter(id=>v(id)*1.1<=cap&&v(id)>=400),L=ok.length?ok:P.slice().sort((a,b)=>v(a)-v(b)).slice(0,3);
  const W=L.map(id=>S.dex[id]?1:2);let x=rnd()*W.reduce((a,b)=>a+b,0),id=L[0];for(let k=0;k<L.length;k++)if((x-=W[k])<0){id=L[k];break;}   // 圖鑑還沒有的比較常出現
  used.push(id);return{id,q,lim:aucLim()};
}
function aucNew(from,mine){
  const cap=Math.max(4000,S.money*.8),u=[],w=AUC_WHO.slice(),who=[0,1,2].map(()=>w.splice(rint(0,w.length-1),1)[0]);
  S.auc={day:aucNext(from),who,k:0,mine:mine||null,mlim:aucLim(),lots:[aucLot(rint(78,92),cap*.6,u),aucLot(rint(82,94),cap,u),aucLot(rint(95,100),cap*1.3,u)]};
}
const aucSpec=it=>!!it&&it.t==='spec'&&it.st==='ok'&&isReal(it)&&!SPEC[it.id].res&&!it.holo&&!SPEC[it.id].nodex&&!BIGART[it.id]&&!isUnk(it)&&offer(it)>0;
const aucToday=()=>!!S.auc&&S.auc.day===S.day&&S.region==='tw'&&unl('market');
// 排好拍賣順序：自己的放在第二件後面，極品永遠壓軸
const aucList=()=>{const A=S.auc,m=A.mine?[{it:A.mine,lim:A.mlim}]:[];return[A.lots[0],A.lots[1],...m,A.lots[2]];};
// 沒到場：第二高的人出多少就賣多少
function aucAuto(){
  const A=S.auc,it=A.mine;if(!it)return;const l={it},v=aucVal(l),L=A.mlim.slice().sort((a,b)=>b-a),p=aucNice(v*(L[1]+.04)),g=Math.round(p*(1-AUC_FEE)/10)*10;
  A.mine=null;S.money+=g;S.stats.earned+=g;S.cardNotes.push({t:`${uic('gavel','拍賣會')} ${SPEC[it.id].name} ${uic('coin')}+${nt(g)}`,c:'good'});
}
function aucEvening(){if(!S.auc||AU||S.day<S.auc.day)return;aucAuto();aucNew(S.day+1);}
function aucMorning(){
  if(!unl('market')||AU)return;
  if(!S.auc){aucNew(S.day+2);if((S.npcMet||{}).kun)npcQueue('kun',['「館長，每個禮拜三有場小拍賣，極品都在那邊出現。」','「你有好東西，也可以拿去拍。」'],[{t:'去看看',primary:true}]);return;}
  if(S.auc.day<S.day)aucNew(S.day,S.auc.mine);
  if(S.auc.day===S.day&&S.wxHome==='typhoon')S.auc.day++;   // 颱風天延一天
}
function aucNorm(){
  const A=S.auc;if(!A)return;const bad=l=>!l||!SPEC[l.id]||!(l.q>0)||!Array.isArray(l.lim)||l.lim.length!==3;
  if(A.mine&&!okItem(A.mine))A.mine=null;
  if(typeof A.day!=='number'||!Array.isArray(A.lots)||A.lots.length!==3||A.lots.some(bad)||!Array.isArray(A.who)||A.who.length!==3||A.who.some(w=>!PPL_WHO[w])||!Array.isArray(A.mlim)||A.mlim.length!==3||!(A.k>=0))aucNew(S.day,A.mine);
  else if(A.k>=3)aucNew(Math.max(S.day,A.day)+1,A.mine);
}
/* ---------- 市集分頁最上面的一格：哪天開、拍什麼、送什麼去拍 ---------- */
let aucPick=false;
function renderAuc(){
  const el=E.aucBox;if(!el)return;const on=unl('market')&&!!S.auc&&S.region==='tw';el.hidden=!on;if(!on)return;
  const A=S.auc,td=aucToday(),n=A.day-S.day,cell=(it,c)=>`<div class="auci${c}"><div class="sw">${tileHTML(it)}</div><b class="num">${it.q}</b></div>`,done=k=>td&&k<A.k?' sold':'';
  const L=aucList(),mi=L.findIndex(l=>l.it);
  el.innerHTML=`<div class="aucb"><i class="uic big u-gavel" aria-hidden="true"></i><div><h3>拍賣會</h3><div class="aucw" role="img" aria-label="每週三，${n?`再 ${n} 天`:'今天'}">${'一二三四五六日'.split('').map((d,k)=>`<span class="${k===(A.day-1)%7?'on':''}${k===wd()?' now':''}">${d}</span>`).join('')}</div></div><button class="btn${td?' primary':''}" type="button" data-auc="go"${td?'':' disabled'}>${td?'進場':`${n} 天後`}</button></div>
<div class="aucl">${L.map((l,k)=>l.it?'':cell(aucIt(l),done(k))).join('')}${A.mine?`<button class="auci mine${done(mi)}" type="button" data-auc="back"${A.k?' disabled':''} aria-label="拿回送拍的${SPEC[A.mine.id].name}"><div class="sw">${tileHTML(A.mine)}</div><b class="num">${uic('coin')}</b></button>`:`<button class="auci add" type="button" data-auc="pick" aria-expanded="${aucPick}"${td&&A.k?' disabled':''} aria-label="送自己的標本去拍"><span class="sw">${uic('plus')}</span><b>${uic('coin')}</b></button>`}</div>
${aucPick&&!A.mine?`<div class="aucp">${S.grid.map((it,i)=>aucSpec(it)?`<button class="auci" type="button" data-auc="send" data-i="${i}" aria-label="送拍${SPEC[it.id].name}，品相 ${it.q}"><div class="sw">${tileHTML(it)}</div><b class="num">${it.q}</b></button>`:'').join('')||'<p class="meta">工作台上沒有處理好的標本。</p>'}</div>`:''}`;
  if(td)E.mkDot.hidden=false;
}
function aucAct(a,i){
  const A=S.auc;if(!A||AU)return;
  if(a==='go'){if(aucToday())aucOpen();return;}
  if(a==='pick'){aucPick=!aucPick;renderAuc();return;}
  if(A.k&&aucToday())return;
  if(a==='send'){const it=S.grid[i];if(!aucSpec(it)||A.mine)return;S.grid[i]=null;if(sel===i)sel=null;A.mine=it;aucPick=false;sfx.take();}
  else if(a==='back'){if(!A.mine)return;if(S.grid.indexOf(null)<0&&S.box.length>=boxCap()){sfx.deny();toast('工作台和標本箱都滿了，先清出一些空間。');return;}placeItem(A.mine,null);A.mine=null;sfx.take();}
  renderAuc();renderGrid();renderInfo();renderBox();save();
}
/* ---------- 現場 ---------- */
let AU=null;
function aucOpen(){
  AU={A:S.auc,L:aucList(),k:S.auc.k,ph:'show',last:0,pads:[0,0,0,0],P:0,ham:0,men:S.auc.who.map(w=>pplMake(null,w).back),me:pplMakeMe().back,host:pplMake(null,'uncle').fr[0][0],telWho:AUC_WHO.find(w=>!S.auc.who.includes(w)&&w!=='tourist')};AU.tel=pplMake(null,AU.telWho).fr[0][0];AU.hostV=pplVi.uncle;
  aucLotUp();openModal(E.auModal);requestAnimationFrame(aucLoop);
}
function aucLotUp(){
  const l=AU.L[AU.k],v=aucVal(l),st=aucNice(v*.06);
  Object.assign(AU,{l,v,step:st,P:aucNice(v*.5)-st,lead:-1,t:0,tick:0,nb:null,wet:-1,press:1,jump:0,ph:'show',pads:[0,0,0,0],own:!!l.it,out:[false,false,false],art:pzArt(aucIt(l).id)});aucUI();
}
const aucNextP=()=>AU.P+AU.step;
function aucPlan(){   // 下一個舉牌的人和他要想多久
  const nx=aucNextP(),can=[];AU.l.lim.forEach((m,i)=>{const top=m*AU.press*AU.v;if(top<nx&&i!==AU.lead)AU.out[i]=true;if(i!==AU.lead&&!AU.out[i])can.push([i,(top-nx)/AU.v]);});
  AU.wet=-1;if(!can.length){AU.nb=null;return;}
  const [i,r]=pick(can),d=r>.3?.45+rnd()*.45:r>.1?.8+rnd()*.8:1.9+rnd()*1.1;AU.nb={i,at:d,wet:r<=.1};
}
function aucBid(i,p){AU.P=p;AU.lead=i;AU.t=0;AU.tick=0;AU.pads[i]=1;AU.pads.forEach((_,k)=>{if(k!==i)AU.pads[k]=0;});if(i===3)sfx.coin();else sfx.take();aucPlan();aucUI();}
function aucMe(j){
  if(!AU||AU.ph!=='run'||AU.own||AU.lead===3)return;const p=AU.P+AU.step*(j?3:1);if(S.money<p){sfx.deny();return;}
  if(j&&AU.jump<3){AU.jump++;AU.press*=.95;}aucBid(3,p);
}
function aucGo(){
  if(!AU)return;
  if(AU.ph==='show'){if(!AU.own&&S.grid.indexOf(null)<0&&S.box.length>=boxCap()){sfx.deny();toast('工作台和標本箱都滿了，先清出一些空間。');return;}AU.ph='run';AU.t=0;sfx.thud();aucPlan();aucUI();}
  else if(AU.ph==='sold'){if(AU.k>=AU.L.length)closeModal(E.auModal);else aucLotUp();}
}
function aucSold(){
  const A=AU.A,it=aucIt(AU.l),w=AU.lead;AU.ph='sold';AU.ham=1;AU.nb=null;AU.wet=-1;sfx.thud();
  if(AU.own){A.mine=null;if(w<0)placeItem(it,null);else{const g=Math.round(AU.P*(1-AUC_FEE)/10)*10;S.money+=g;S.stats.earned+=g;AU.gain=g;skXP('biz',2);setTimeout(()=>sfx.coin(),200);}}
  else if(w===3){S.money-=AU.P;const got=Object.assign({},it);placeItem(got,null);skXP('eye',1);setTimeout(()=>{got.q>=TOPQ?sfx.fever():sfx.find();checkDiscover(got);save();},250);}
  AU.k++;if(!AU.own)A.k++;   // S.auc.k 只算館方的三件；自己的那件拍完 mine 就空了，重新進場剛好接到下一件
  if(AU.k>=AU.L.length)AU.end=true;
  aucUI();hud(now());renderGrid();renderInfo();renderBox();save();
}
function aucClose(){const a=AU;AU=null;if(!a)return;if(a.end)aucNew(Math.max(S.day,a.A.day)+1);else if(S.day>a.A.day){aucAuto();aucNew(S.day);}renderMarket();save();}
function aucUI(){
  const l=AU.l,it=aucIt(l),d=SPEC[it.id],run=AU.ph==='run',sold=AU.ph==='sold',me=AU.lead===3;
  E.auPips.innerHTML=AU.L.map((x,k)=>`<i class="${k<AU.k-(sold?1:0)?'on':k===AU.k-(sold?1:0)?'now':''}"></i>`).join('');
  E.auInfo.innerHTML=`<b>${d.name}</b><span class="num${it.q>=TOPQ?' top':''}">品相 ${it.q}</span><span class="num">行情 ${nt(aucNice(AU.v))}</span>`;
  E.auCv.setAttribute('aria-label',AU.lead<0?'拍賣會現場':`現在 ${nt(AU.P)}`);
  E.auActs.classList.toggle('sold',sold);
  const p=aucNextP(),j=AU.P+AU.step*3;
  E.auActs.innerHTML=AU.ph==='show'?'<button class="btn primary wide" type="button" data-au="go">開始</button>'
    :sold?`<div class="aur${me||AU.gain?' win':''}">${AU.own?(AU.gain?`${uic('coin')}+${nt(AU.gain)}`:'沒有賣出去'):me?`${uic('gavel')}得標 ${nt(AU.P)}`:`${uic('gavel')}${nt(AU.P)}`}</div><button class="btn primary" type="button" data-au="go">${AU.k>=AU.L.length?'離開':'下一件'}</button>`
    :AU.own?''
    :`<button class="btn" type="button" data-au="jump"${me||S.money<j?' disabled':''}>${uic('jump')}跳價 <small>${nt(j)}</small></button><button class="btn primary" type="button" data-au="bid"${me||S.money<p?' disabled':''}>${uic('paddle')}舉牌 <small>${nt(p)}</small></button>`;
  if(sold)AU.gain=0;
}
function aucLoop(t){
  if(!AU)return;if(E.auModal.hidden){aucClose();return;}
  const dt=Math.min(.1,AU.last?(t-AU.last)/1000:0);AU.last=t;
  if(!dayOpen&&!S.pausedAt){
    AU.ham=Math.max(0,AU.ham-dt*3);AU.clk=(AU.clk||0)+dt;
    if(AU.ph==='run'){
      AU.t+=dt;const n=AU.nb;if(n&&n.wet&&AU.t>.5)AU.wet=n.i;
      if(n&&AU.t>=n.at)aucBid(n.i,aucNextP());
      else{const k=Math.floor(AU.t/AUC_TICK);if(k>AU.tick){AU.tick=k;AU.ham=1;if(k>=3)aucSold();else sfx.hit();}}
    }
  }
  if(AU)aucDraw();requestAnimationFrame(aucLoop);
}
