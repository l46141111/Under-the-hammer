/* ================= 狀態 ================= */
let S=null, sel=null, selCase=null, casePop=null, lastT=0, lastSave=0, drag=null, inTick=false, overEl=null, resetArm=0, booted=false;
const popSet=new Set();
const E={};
['app','bagBtn','bagCount','bagModal','bagBody','aucBox','auModal','auCv','auPips','auInfo','auActs','pkModal','pkCv','pkPips','pkInfo','pkActs','pzModal','pzCv','pzSkip','pzGlue','column','fx','ghost','toasts','money','dayK','todayV','dayWx','dayClock','dayTime','rep','repBar','stam','stamBar','stamNext','stamStat','badge','mkDot','calBtn','log','logText','logMore','logSr','where','questText','questReward','siteName','siteMeta','travelBtn','fieldBody','mmNote','mmNoteText','goMarket','bugModal','bugBtn','pauseBug','bugMsg','bugContact','bugHp','bugSave','bugSend','bugStatus','outcrop','boxCountF','newOc','boxCount','takeAll','splitAll','tray','info','mkName','mkMeta','mkBody','boxList','benchCount','staff','wxBar','wxClosed','bulkBtn','staffWage','dayLen','dayLenTxt','eshopPick','eshopLog','shopDot','sortBar','eshop','eshopMeta','offer','musDot','dayov','dayDate','dayH','wxIcon','wxName','wxDesc','dayList','dayEv','dayGo','ops','cases','cinfo','ov','ovTitle','ovCues','ovArt','ovBig','ovMsg','ovBatch','shareBtn','shareModal','shareImg','shareTxt','shareDl','shareCopy','npcModal','npcH','npcT','npcPic','npcTx','npcActs','ovActs','ovSkip','feverTag','ofwrap','visitor','yday','shop','dexBtn','dexCount','setBtn','dexModal','dexBody','jnoteModal','jnoteBody','dayRem','digPanel','bigBox','plats','starCard','exCard','calModal','calBody','calDot','calStat','starK','pauseBtn','pauseov','pauseInfo','pauseGo','pauseSave','lockov','lockTake','slots','autoSaveTxt','expBtn','impBtn','xpanel','dexTitleCount','travelModal','travelBody','setModal','soundBtn','resetBtn'].forEach(id=>E[id]=document.getElementById(id));

function fresh(){const t=Date.now();return{v:2,money:5000,stam:20,ocLeft:OC_BASE,box:[],grid:Array(25).fill(null),cases:[null,null,null],
  upg:{hammer:0,case:0,box:0,map:0,kit:0,uv:0,torch:0,plat:0,quake:0,bench:0,slots:0,photo:0,seller:0},jnote:[],dex:{},seen:{},quest:0,region:'tw',site:'dahan',outcrop:null,ocNo:0,
  day:1,dayStart:t,arr:[],todayV:0,todayM:0,lastV:null,lastM:null,rep:8,bestDay:0,mk:null,pairN:0,
  fever:0,techs:[],techN:0,todayCost:0,lastC:null,wx:'sun',wxHome:'sun',wxPrev:null,wxPrevReg:null,bonus:1,quakeAt:null,ev:null,cardPending:false,cardNotes:[],rainDay:0,shop:[],claims:[],todayShop:0,lastShop:null,sales:[],shopNew:false,dayMin:4,
  stats:{broken:0,splits:0,prepped:0,displayed:0,bought:0,appraised:0,earned:0,visitors:0,playMs:0,abroad:0},
  sound:true,lastSeen:t,view:'field',lastLine:'',pausedAt:null,pauseTotal:0,wdv:2,dig:null,bigs:[],plat:[],star:1,exDone:0,ex:null,exHist:[],cal:[],calTo:0,pressBoost:0,unl:{},qdone:{},npcQ:[],npcMet:{},visited:{dahan:1},tools:{},comm:[],npcLv:{},nov:{},novPend:null,tool:'hammer'};}
const stamMax=()=>20+5*S.upg.hammer+modA('stam');
const ocMax=()=>OC_BASE+S.upg.map+modA('oc');
const canRest=()=>!!S&&!ovBusy&&!dayOpen;
const dayProg=()=>clamp((now()-S.dayStart)/DAY,0,1);
const boxCap=()=>24+12*S.upg.box;
const gridSize=()=>25+5*S.upg.bench;
const caseN=()=>3+S.upg.case;
const upCost=u=>Math.round(u.base*Math.pow(u.mul,S.upg[u.id])/100)*100;
const wd=()=>(S.day-1)%7;
const dexCount=()=>DEX.filter(k=>S.dex[k]).length;
const wide=()=>!!(window.matchMedia&&matchMedia('(min-width: 980px)').matches);
const isReal=it=>it&&it.t==='spec'&&!it.fake&&!it.comp&&(it.cert==='self'||it.cert==='real');
const dispName=it=>dxHid(it)?dxN(it):it.id==='jadeite'&&Array.isArray(it.jd)?jadeLabel(it.jd):it.id==='jade_rough'&&it.jk?`翡翠賭石・${JK[it.jk]}`:SPEC[it.id].name;
const nameOf=it=>it.t==='rock'?ROCK[it.rk].name:dispName(it);
const shortOf=it=>it.t==='rock'?(ROCK[it.rk].sn||ROCK[it.rk].name):dxN(it,1);

// 極品：品相 95 以上的真品（大型骨架、翡翠另外算）。吸引力 1.5 倍、行情 1.6 倍
const TOPQ=95,isTop=it=>isReal(it)&&it.st==='ok'&&it.q>=TOPQ&&!SPEC[it.id].cv&&!SPEC[it.id].res&&SPEC[it.id].proc!=='big';
// 處理時加的品相：原本不是極品的，最多到 94
const qUp=(q,n)=>clamp(q+n,5,q>=TOPQ?99:TOPQ-1);
function appealOf(it){if(!it||it.t!=='spec'||!(it.st==='ok'||it.st==='frag'))return 0;const d=SPEC[it.id];let a=d.ap*(0.4+0.6*it.q/100);if(isTop(it))a*=1.5;if(it.st==='frag')a*=.35;if(it.cert==='fake')a*=.2;return a;}
const appealSum=()=>S.cases.reduce((a,c)=>a+appealOf(c),0)+(S.plat||[]).reduce((a,c)=>a+appealOf(c),0);
const speciesShown=()=>new Set(S.cases.concat(S.plat||[]).filter(c=>c&&c.cert!=='fake').map(c=>c.id)).size;
function lambda(){const A=appealSum()+wingAppeal();return(A>0?0.6+0.5*A:0.15)*(0.5+S.rep/20)*exBoost()*(S.pressBoost>=S.day?1.25:1)*modM('vis')*yrVis();}
function valOf(it){const d=SPEC[it.id];if(!d.val)return 0;let v=d.cv?d.val*Math.pow(it.q/100,d.cv):d.val*(0.3+0.7*it.q/100)*(isTop(it)?1.6:1);if(it.st==='frag')v*=.3;if(it.st==='raw'||it.st==='busy')v*=.6;return v;}
function offer(it){if(SPEC[it.id].res)return 0;const v=valOf(it);if(it.cert==='fake')return Math.max(10,Math.round(v*.05/10)*10);if(it.cert===null)return Math.round(v*.4/10)*10;return Math.round(v*.7/10)*10;}
function fakeLabel(it){if(it.comp)return '組合化石';if(it.id==='jadeite'&&it.treat)return it.treat==='B'?'B 貨（酸洗注膠）':'C 貨（染色）';return SPEC[it.id].fl||'仿品';}

function normalize(){
  const f=fresh();
  if(S.unl===undefined){if(!Array.isArray(S.cases))S.cases=[];if(!Array.isArray(S.plat))S.plat=[];if(!S.stats)S.stats=f.stats;S.stats=Object.assign({},f.stats,S.stats);if(typeof S.star!=='number')S.star=1;unlMigrate();}
  if(S.qdone===undefined){S.stats=Object.assign({},f.stats,S.stats);questMigrate();}
  if(!S.visited)S.visited={dahan:1};if(S.site)S.visited[S.site]=1;
  for(const k of Object.keys(f)) if(S[k]===undefined) S[k]=f[k];
  S.upg=Object.assign(f.upg,S.upg); S.stats=Object.assign(f.stats,S.stats);
  ['bigs','plat','cal','exHist'].forEach(k=>{if(!Array.isArray(S[k]))S[k]=[];});if(S.wdv!==2){S.cal=[];S.calTo=0;S.wdv=2;}if(S.sdv!==2){if(S.ex&&S.ex.st==='signed'){S.ex={k:-1,id:S.ex.id,st:'fail',start:S.day,end:S.day,why:'一季改成四週，特展檔期跟著調整，原本的報名被取消了。'};if(Array.isArray(S.cardNotes))S.cardNotes.push({t:'一季改成四週，特展檔期也跟著調整了，原本的報名已經取消，可以重新報名。',c:'warn'});}S.sdv=2;}if(typeof S.star!=='number'||S.star<1)S.star=1;if(S.dig&&!SITES[S.dig.site])S.dig=null;
  ['grid','cases','box','arr'].forEach(k=>{if(!Array.isArray(S[k]))S[k]=[];});
  while(S.grid.length<gridSize()) S.grid.push(null);
  while(S.cases.length<caseN()) S.cases.push(null);
  if(!REG[S.region]){S.region='tw';S.site='dahan';}
  if(REG[S.region].mk) S.site=null;
  else if(!S.site||!SITES[S.site]||SITES[S.site].region!==S.region){S.region='tw';S.site='dahan';}
  if(S.site&&(!S.outcrop||S.outcrop.site!==S.site)) S.outcrop=newOutcrop(S.site);
  if(!S.site) S.outcrop=null;
  if(!(S.unl&&S.unl.shop)&&Array.isArray(S.shop)&&S.shop.length)S.shop=S.shop.filter(l=>!placeItem(l.it,null));
  v80Norm();dxNorm();aucNorm();pkNorm();
}
function okItem(it){if(!it||typeof it!=='object')return false;if(it.t==='rock')return !!ROCK[it.rk];return it.t==='spec'&&!!SPEC[it.id]&&['raw','busy','ok','frag'].includes(it.st);}
function sanitize(){
  S.grid=S.grid.map(it=>okItem(it)?it:null);
  S.cases=S.cases.map(it=>okItem(it)&&(it.st==='ok'||it.st==='frag')?it:null);
  S.box=S.box.filter(okItem);
  if(!Array.isArray(S.techs))S.techs=[];
  if(!Array.isArray(S.cardNotes))S.cardNotes=[];if(!WX[S.wx])S.wx='sun';if(!WX[S.wxHome])S.wxHome=S.region==='tw'?S.wx:'sun';if(typeof S.stamCap!=='number')S.stamCap=stamMax();
  S.grid.forEach(it=>{if(it&&it.st==='busy'&&(!(it.job&&it.job.until&&it.job.dur)||(it.job.kind==='tech'&&!it.job.last&&!S.techs.some(tc=>tc.id===it.job.tech)))){it.st='raw';delete it.job;}});
  if(typeof S.money!=='number'||!isFinite(S.money))S.money=0;
  if(typeof S.rep!=='number'||!isFinite(S.rep))S.rep=8;
  if(!S.mk||!Array.isArray(S.mk.lots))S.mk=null;
  S.grid.forEach(jMigrate);S.box.forEach(jMigrate);if(!Array.isArray(S.jnote))S.jnote=[];
  if(S.mk&&S.mk.lots.some(l=>l&&l.sp==='jade_rough'&&!l.jk))S.mk=null;
  if(![3,4,6].includes(S.dayMin))S.dayMin=4;DAY=S.dayMin*60000;if(!Array.isArray(S.sales))S.sales=[];if(typeof S.todayGrp!=='number')S.todayGrp=0;if(typeof S.lastGrp!=='number')S.lastGrp=0;
  S.shop=Array.isArray(S.shop)?S.shop.filter(l=>l&&okItem(l.it)&&l.it.st!=='busy'&&typeof l.price==='number'):[];
  S.claims=Array.isArray(S.claims)?S.claims.filter(c=>c&&okItem(c.it)):[];
}
function save(){if(!S||passive)return;if(lockBusy()){goPassive();return;}S.lastSeen=now();S.savedReal=Date.now();lastSave=now();try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}

/* ================= 格式 ================= */
function sciHTML(d){if(!d.sci)return '';const n=d.sciUp?d.sci:d.sci.split(' ').map(w=>/^(sp\.|indet\.|cf\.|aff\.)$/.test(w)?w:`<i>${w}</i>`).join(' ');return `<span class="sci">${n}${d.auth?` <span class="au">${d.auth}</span>`:''}</span>`;}
const sciText=d=>d.sci?d.sci+(d.auth?' '+d.auth:''):'';
const sciBlock=(d,noTax)=>d.sci?`<p class="sciline">${sciHTML(d)}</p>${d.tax&&!noTax?`<p class="tax">${d.tax}</p>`:''}`:'';
const catTag=d=>d.name.endsWith(d.cat)?'':`<span class="cls">${d.cat}</span>`;
const nt=n=>'NT$'+Math.floor(n).toLocaleString('zh-TW');

/* ================= 音效 ================= */
let AC=null, NB=null;
function ctx(){if(!S||!S.sound)return null;try{if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();return AC;}catch(e){return null;}}
function tone(f,d,type,v,w,f2){const a=ctx();if(!a)return;try{const t=a.currentTime+(w||0);const o=a.createOscillator(),g=a.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v||.1,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+.05);}catch(e){}}
function noise(d,v,f){const a=ctx();if(!a)return;try{if(!NB){NB=a.createBuffer(1,Math.floor(a.sampleRate*.3),a.sampleRate);const ch=NB.getChannelData(0);for(let k=0;k<ch.length;k++)ch[k]=Math.random()*2-1;}const s=a.createBufferSource();s.buffer=NB;const bp=a.createBiquadFilter();bp.type='bandpass';bp.frequency.value=f;bp.Q.value=1.2;const g=a.createGain();const t=a.currentTime;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(bp);bp.connect(g);g.connect(a.destination);s.start(t);s.stop(t+d+.02);}catch(e){}}
const sfx={
  hit(){noise(.06,.35,2200);tone(150,.07,'triangle',.12,0,80);},
  brk(){noise(.16,.4,1100);tone(200,.12,'triangle',.1,0,70);},
  find(){tone(523,.1,'sine',.1);tone(784,.18,'sine',.09,.08);},
  coin(){tone(988,.07,'square',.04);tone(1319,.12,'square',.04,.06);},
  deny(){tone(170,.14,'sawtooth',.05,0,110);},
  take(){tone(520,.05,'triangle',.06);},
  bad(){tone(330,.2,'triangle',.08,0,220);tone(220,.3,'triangle',.07,.15,160);},
  thud(){tone(90,.3,'triangle',.18,0,55);},
  sweep(){tone(180,.9,'sawtooth',.035,0,900);},
  saw(){noise(.45,.25,2600);noise(.3,.15,900);},
  fever(){[523,659,784,1047,784,1047,1319].forEach((f,k)=>tone(f,.16,'square',.035,k*.07));},
  ding(){tone(1568,.08,'sine',.05);}
};

