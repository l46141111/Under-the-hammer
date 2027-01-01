// 小拍賣的檢查：node tools/test-auction.cjs（要有 playwright；截圖在 .shots/）
const {chromium}=require('playwright'),fs=require('fs');
let h=fs.readFileSync('index.html','utf8');const i=h.lastIndexOf('boot({});');h=h.slice(0,i)+'boot({});window.__e=s=>eval(s);'+h.slice(i+9);
let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:(bad++,console.log('✗',n,x===undefined?'':JSON.stringify(x)));};
(async()=>{const b=await chromium.launch();
await Promise.all([[390,844],[360,640]].map(async([w,hh])=>{
const c=await b.newContext({viewport:{width:w,height:hh},deviceScaleFactor:2,isMobile:true,hasTouch:true});await c.route('**/*',r=>r.request().url()==='http://game.test/'?r.fulfill({body:h,contentType:'text/html; charset=utf-8'}):r.abort());
const p=await c.newPage(),errs=[];p.setDefaultTimeout(4000);p.on('pageerror',e=>errs.push(e.message));await p.goto('http://game.test/');await p.waitForTimeout(900);
const e=s=>p.evaluate(s=>{const r=__e(s);return r===undefined?null:JSON.parse(JSON.stringify(r));},s);const shot=n=>p.screenshot({path:`.shots/拍-${n}-${w}.png`});
await e(`{const g=document.getElementById('dayGo');g&&g.click();S.dayMin=6;DAY=36e7;S.dayStart=now();0}`);
T('玉市開放前看不到',await e(`renderMarket();aucMorning();!S.auc`));
await e(`S.unl.travel=S.unl.market=true;S.npcMet.kun=1;S.money=60000;S.day=2;aucMorning();S.npcQ=[];renderGates();0`);
T('第一場在週三，至少隔兩天',await e(`S.auc.day===10&&(S.auc.day-1)%7===2`)||await e(`S.auc.day`)>=4&&(await e(`(S.auc.day-1)%7`))===2,await e('S.auc.day'));
T('最後一件是極品',await e(`S.auc.lots[2].q>=95&&S.auc.lots[2].q<=100&&S.auc.lots[0].q<95&&S.auc.lots[1].q<95`));
await e(`setView('market');renderMarket();0`);await p.waitForTimeout(100);T('還沒到不能進場',await e(`!E.aucBox.hidden&&E.aucBox.querySelector('[data-auc=go]').disabled`));
await e(`S.grid.fill(null);S.grid[0]={t:'spec',id:'crab',st:'ok',q:88,cert:'self',fake:false,comp:false,src:'dahan'};S.grid[1]={t:'spec',id:'crab',st:'raw',q:88,cert:'self',src:'dahan'};S.grid[2]={t:'spec',id:'amber',st:'ok',q:60,cert:null,fake:true,src:'mk:tw'};S.dex.crab=1;renderAuc();0`);
await p.click('[data-auc=pick]');T('只能送真的、處理好的',await e(`E.aucBox.querySelectorAll('[data-auc=send]').length`)===1);await p.evaluate(()=>__e('E.aucBox').scrollIntoView({block:'center'}));await shot('1-選');
await p.click('[data-auc=send]');T('送出去了',await e(`!S.grid[0]&&S.auc.mine.id==='crab'`));await p.click('[data-auc=back]');T('拿得回來',await e(`S.grid.filter(x=>x&&x.id==='crab').length===2&&!S.auc.mine`));
await p.click('[data-auc=pick]');await p.click('[data-auc=send]');
await e(`S.day=S.auc.day;S.region='tw';S.mk=null;renderMarket();0`);await p.waitForTimeout(100);await p.evaluate(()=>__e('E.aucBox').scrollIntoView({block:'center'}));await shot('2-今天');
await p.click('[data-auc=go]');await p.waitForTimeout(200);await shot('3-看拍品');T('觀眾坐滿、椅子同一種',await e(`AU.seat.filter(s=>s[2]).length>=14&&Object.keys(GART.auc.im).filter(k=>/^ch/.test(k)).join()==='chair'`));
T('不管誰來競標都排得出觀眾',await e(`(()=>{const b=S.day,W=AUC_WHO;let m=99;W.forEach(a=>W.forEach(c=>W.forEach(d=>{if(a===c||c===d||a===d)return;S.day++;const t=W.find(w=>![a,c,d].includes(w)&&w!=='tourist'),s=auCrowd({A:{who:[a,c,d]},telWho:t,hostV:S.day%3}).filter(x=>x[2]).length;m=Math.min(m,s);})));S.day=b;return m;})()`)>=14);T('按鈕看得到',await e(`E.auActs.getBoundingClientRect().bottom<=innerHeight`),await e(`E.auActs.getBoundingClientRect().bottom`));T('左右沒撐開',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
// 第一件：一直舉到贏
await e(`S.stats.x=S.money;0`);await p.click('[data-au=go]');await p.waitForTimeout(700);
T('舉牌鈕沒超出框',await e(`[...E.auActs.children].every(b=>b.getBoundingClientRect().right<=E.auCv.getBoundingClientRect().right+1&&b.scrollWidth<=b.clientWidth+1)`));let guard=0,shotd=0;while(await e(`AU.ph==='run'`)&&guard++<200){if(guard===6||guard===2)await shot('4-舉牌'+guard);await e(`AU.lead!==3&&aucMe(guardJ=${guard}%5===0);0`.replace('guardJ=',''));if(!shotd&&await e('AU.wet>=0')){shotd=1;await shot('5-猶豫');}await e('AU.t+=.35;0');await p.waitForTimeout(40);}
T('舉到底會得標、扣剛好的錢、收進工坊',await e(`AU.ph==='sold'&&AU.lead===3&&S.stats.x-S.money===AU.P&&S.grid.concat(S.box).some(x=>x&&x.src==='auc'&&x.q===AU.A.lots[0].q&&x.cert==='real')&&S.auc.k===1`),await e('[AU.ph,AU.lead,AU.P,S.stats.x-S.money,S.auc.k]'));await p.waitForTimeout(300);T('得標的錢沒被切到',await e(`E.auActs.children[0].getBoundingClientRect().right<=E.auActs.children[1].getBoundingClientRect().left`));await shot('6-得標');
// 中途關掉再進來，接著第二件
await p.click('#auModal [data-close]');await p.waitForTimeout(100);T('關掉還留著',await e(`!AU&&S.auc.k===1`));await e(`save();S=JSON.parse(localStorage.getItem(KEY));normalize();sanitize();renderMarket();0`);await p.waitForTimeout(60);await p.click('[data-auc=go]');T('接到第二件',await e(`AU.k===1&&AU.L.length===4`));
const fin=async()=>{let g=0;while(await e(`AU.ph==='run'`)&&g++<400){await e('AU.t+=.5;0');await p.waitForTimeout(18);}};
await p.click('[data-au=go]');const m1=await e('S.money');await fin();T('不出手就是別人買走',await e(`AU.lead>=0&&AU.lead<3&&S.auc.k===2`)&&await e('S.money')===m1);
await p.click('[data-au=go]');T('第三件是自己的',await e(`AU.own&&!E.auActs.querySelector('[data-au=bid]')`));await p.click('[data-au=go]');await p.waitForTimeout(500);await shot('7-自己的');T('看得到現在的價錢',await e(`AU.lead<0||AU.ph!=='run'||E.auCv.getAttribute('aria-label').includes('NT')`));await fin();
T('賣掉收九成',await e(`!S.auc.mine&&S.auc.k===2`)&&await e('S.money')-m1===await e('Math.round(AU.P*.9/10)*10'),[await e('S.money')-m1,await e('AU.P')]);await shot('8-賣掉');
await p.click('[data-au=go]');await p.waitForTimeout(150);T('壓軸是極品',await e(`aucIt(AU.l).q>=95`));await shot('9-極品');
// 錢不夠不能舉
await e(`S.stats.x=S.money;S.money=10;0`);await p.click('[data-au=go]');T('錢不夠不能舉',await e(`E.auActs.querySelector('[data-au=bid]').disabled`)&&await e(`(aucMe(false),AU.lead!==3)`));await e(`S.money=5e6;aucUI();0`);
g=0;while(await e(`AU.ph==='run'`)&&g++<300){await e(`AU.lead!==3&&aucMe(false);AU.t+=.35;0`);await p.waitForTimeout(20);}await p.waitForTimeout(400);T('買到極品有金框',await e(`(()=>{const t=S.grid.concat(S.box).find(x=>x&&x.src==='auc'&&x.q>=95);return !!t&&isTop(t)&&tileHTML(t).includes(' top')&&originText(t)==='拍賣會'&&!!S.dex[t.id];})()`));
await p.click('[data-au=go]');await p.waitForTimeout(150);T('結束後排下一場',await e(`E.auModal.hidden&&!AU&&S.auc.k===0&&S.auc.day===S.day+7`),await e('[S.auc.day,S.day]'));
// 沒到場：送拍的自動賣掉
await e(`S.auc.mine={t:'spec',id:'crab',st:'ok',q:80,cert:'self',src:'dahan'};S.day=S.auc.day;S.cardNotes=[];S.stats.x=aucVal({it:S.auc.mine});0`);const top=await e('S.stats.x*1.4*.9+20'),m2=await e('S.money');await e('aucEvening();0');const gain=await e('S.money')-m2;T('沒到場自動賣掉',gain>800&&gain<top&&await e(`!S.auc.mine&&S.auc.day===S.day+7&&S.cardNotes.length===1`),gain);
await e(`S.day=S.auc.day;S.wxHome='typhoon';aucMorning();0`);T('颱風天延一天',await e('S.auc.day===S.day+1'));await e(`S.wxHome='sun';S.day+=30;S.auc.mine={t:'spec',id:'crab',st:'ok',q:80,cert:'self',src:'dahan'};aucMorning();0`);T('隔很多天標本不會不見',await e(`S.auc.day>=S.day&&S.auc.mine.id==='crab'`));
await e(`S.auc.lots='x';normalize();0`);T('壞掉的欄位修好、標本留著',await e(`S.auc.lots.length===3&&S.auc.mine.id==='crab'`));
// 現場遇到換日
await e(`S.day=S.auc.day;S.region='tw';renderMarket();aucOpen();S.day++;aucEvening();0`);T('拍到一半換日不會壞',await e(`!!AU&&S.auc===AU.A`));await p.click('#auModal [data-close]');await p.waitForTimeout(100);T('關掉後排新的、自己的賣掉',await e(`!AU&&!S.auc.mine&&S.auc.day>=S.day`));
// 數字
const sim=await e(`(()=>{const N=40000;let a=0,o=0,s=0,s0=0;for(let k=0;k<N;k++){let q=fieldQ(0),z=clamp(rint(35,95),10,99);s+=q;s0+=z;if(q>=95)a++;if(q<95&&qUp(q,8)>=95)o++;}return{top:a/N,over:o,avg:s/N,avg0:s0/N,old:qUp(97,8)};})()`);T('野外極品約 0.5%，處理也補不上去',sim.top>.003&&sim.top<.007&&sim.over===0&&sim.old===99,sim);
const pr=await e(`(()=>{const r=[];for(let k=0;k<3000;k++){const L=aucLim().sort((a,b)=>b-a);r.push(L[1]);}r.sort((a,b)=>a-b);const V=(id,q)=>Math.round(valOf({t:'spec',id,q,st:'ok',cert:'real'}));return{mid:r[1500],sell:+(r[1500]*.9).toFixed(2),crab85:V('crab',85),crab97:V('crab',97)};})()`);if(w===390)console.log(sim,pr);
T('自己送拍比標本商好、不會賺翻',pr.sell>.75&&pr.sell<1.05,pr);
T('每個進度都排得出來',await e(`(()=>{const u=S.unl,m=S.money;for(const M of [0,5000,1e6])for(const a of [{market:true},{market:true,travel:true,east:true},{market:true,travel:true,east:true,abroad:true,jade:true}]){S.unl=a;S.money=M;for(let k=0;k<60;k++){aucNew(S.day);if(new Set(S.auc.lots.map(l=>l.id)).size!==3)return false;}}S.unl=u;S.money=m;return true;})()`));
T('沒有程式錯誤',!errs.length,errs);await c.close();}));
console.log('通過',ok,'失敗',bad);await b.close();process.exitCode=bad?1:0;})();
