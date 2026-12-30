// 拼化石的檢查：node tools/test-puzzle.cjs（要有 playwright；截圖在 .shots/）
const {chromium}=require('playwright'),fs=require('fs');
let h=fs.readFileSync('index.html','utf8');const i=h.lastIndexOf('boot({});');h=h.slice(0,i)+'boot({});window.__e=s=>eval(s);'+h.slice(i+9);
let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:(bad++,console.log('✗',n,x===undefined?'':JSON.stringify(x)));};
(async()=>{const b=await chromium.launch();
await Promise.all([[390,844],[360,640]].map(async([w,hh])=>{
const c=await b.newContext({viewport:{width:w,height:hh},deviceScaleFactor:2,isMobile:true,hasTouch:true});await c.route('**/*',r=>r.request().url()==='http://game.test/'?r.fulfill({body:h,contentType:'text/html; charset=utf-8'}):r.abort());
const p=await c.newPage(),errs=[];p.setDefaultTimeout(4000);p.on('pageerror',e=>errs.push(e.message));await p.goto('http://game.test/');await p.waitForTimeout(900);
const e=s=>p.evaluate(s=>{const r=__e(s);return r===undefined?null:JSON.parse(JSON.stringify(r));},s);
const shot=n=>p.screenshot({path:`.shots/拼-${n}-${w}.png`});
await e(`{const g=document.getElementById('dayGo');g&&g.click();S.dayMin=6;DAY=36e7;S.dayStart=now();setView('lab');0}`);
const frag=(id,o)=>`Object.assign({t:'spec',id:'${id}',st:'frag',q:50,cert:'self',fake:false,comp:false,src:'dahan'},${o})`;
const box=()=>p.evaluate(()=>{const r=document.getElementById('pzCv').getBoundingClientRect(),c=document.getElementById('pzCv');return{x:r.left,y:r.top,k:r.width/c.width,b:r.bottom};});
// 用滑鼠真的拖：先點到轉正，再拖到位（差 off 格）
const solve=async off=>{const B=await box(),n=await e('PZ.ps.length-1'),ids=await e('PZ.ps.map((p,i)=>(p.tid=i))');
  for(const t of ids.slice(1))for(let g=0;g<6;g++){const q=await e(`{const p=PZ.ps.find(p=>p.tid===${t}),c=pzImg(p),D=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let L=[];for(let j=0;j<c.height;j++)for(let i=0;i<c.width;i++)if(D[(j*c.width+i)*4+3])L.push([i,j]);let best=L[0],bd=1e9;L.forEach(a=>{const d=Math.hypot(a[0]-c.width/2,a[1]-c.height/2);if(d<bd){bd=d;best=a;}});({r:p.r,x:p.x+best[0]+.5,y:p.y+best[1]+.5,dx:PZ.ox+p.l-p.x+${off},dy:PZ.oy+p.t-p.y})}`);
    const X=B.x+q.x*B.k,Y=B.y+q.y*B.k;
    await p.mouse.move(X,Y);await p.mouse.down();if(q.r){await p.mouse.up();continue;}
    await p.mouse.move(X+q.dx*B.k/2,Y+q.dy*B.k/2,{steps:3});await p.mouse.move(X+q.dx*B.k,Y+q.dy*B.k,{steps:3});await p.mouse.up();
    if(await e(`pzOff(PZ.ps.find(p=>p.tid===${t}))<=PZ_TOL`))break;}
  return n;};
// 兩半
const pair=async()=>{await e(`S.grid.fill(null);S.grid[0]=${frag('crab','{pair:9}')};S.grid[1]=${frag('crab','{pair:9,dx:2}')};sel=0;renderGrid();renderInfo();0`);};
await pair();await p.evaluate(()=>__e('E.info').scrollIntoView({block:'center'}));await shot('1-碎片');
await p.click('[data-act=glue]');await p.waitForTimeout(150);await shot('2-開始');
const B=await box();T('沙盤整個看得到',B.b<=hh,B);T('按鈕看得到',await e(`E.pzGlue.getBoundingClientRect().bottom<=innerHeight`));T('左右沒撐開',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
T('還沒拼不能黏',await e('E.pzGlue.disabled&&!E.pzSkip.disabled'));
await solve(0);await shot('3-拼好');T('拼滿 +16',await e(`!E.pzGlue.disabled&&pzScore()===1&&E.pzGlue.textContent.includes('60')`),await e('E.pzGlue.textContent'));
await p.click('#pzGlue');await p.waitForTimeout(350);await shot('4-黏好');await p.waitForTimeout(1500);
T('黏好了',await e(`E.pzModal.hidden&&!PZ&&S.grid.filter(Boolean).length===1&&S.grid.find(Boolean).st==='ok'&&S.grid.find(Boolean).q===60&&S.grid.find(Boolean).glued===true`),await e('S.grid.filter(Boolean)'));
await pair();await e(`joinFrag(0,1);0`);await solve(3);T('差三格分數比較低',await e(`pzReady()&&pzScore()<.5&&pzScore()>0`),await e('pzScore()'));
await p.click('#pzSkip');await p.waitForTimeout(100);T('直接黏跟以前一樣',await e(`E.pzModal.hidden&&S.grid.find(Boolean).q===44&&S.grid.find(Boolean).glued`),await e('S.grid.filter(Boolean)'));
await pair();await e(`joinFrag(0,1);0`);await p.click('#pzModal [data-close]');T('關掉什麼都沒變',await e(`S.grid[0].st==='frag'&&S.grid[1].st==='frag'`));
await e(`joinFrag(0,1);S.grid[1]=null;0`);await p.click('#pzSkip');T('另一半不見了不會壞',await e(`E.pzModal.hidden&&S.grid[0].st==='frag'&&!S.grid[1]`));
// 點工作台上的另一半也會打開
await pair();await e(`tapSlot(1);0`);T('點另一半打開沙盤',await e(`!E.pzModal.hidden`));await e(`closeModal(E.pzModal);0`);
// 別件的碎片照舊
await e(`S.grid[0]=${frag('crab','{pair:1}')};S.grid[1]=${frag('crab','{pair:2}')};joinFrag(0,1);0`);T('別件照舊變組合化石',await e(`E.pzModal.hidden&&S.grid[1].comp===true`));
// 碎化石
await e(`S.grid.fill(null);S.dex={};S.dxn={};S.grid[0]=${frag('sanddollar','{pz:5,q:88}')};S.grid[1]=${frag('sanddollar','{pair:3}')};sel=0;renderGrid();renderInfo();0`);await shot('5-碎化石');
T('碎化石不能拿去拼別件',await e(`!canMerge(S.grid[0],S.grid[1])`));T('名字還沒認出來',await e(`E.info.querySelector('h3').textContent.startsWith('？')`));
await p.click('[data-act=puzzle]');await p.waitForTimeout(100);await shot('6-五片');await solve(0);await p.click('#pzGlue');await p.waitForTimeout(1600);
T('碎化石拼好開圖鑑、不超過 90',await e(`S.grid[0].st==='ok'&&!('pz' in S.grid[0])&&S.grid[0].q===90&&S.dex.sanddollar===1&&S.dxn.sanddollar===1`),await e('S.grid[0]'));
// 每一種化石都切得開、像素一個不少
const cut=await e(`DEX.filter(id=>dxOn(id)&&SPEC[id].proc==='prep').map(id=>{const s=pzArt(id),D=s.getContext('2d').getImageData(0,0,s.width,s.height).data;let n=0;for(let i=3;i<D.length;i+=4)if(D[i]>40)n++;return[4,5].map(k=>{const P=pzCut(s,k);return[id,P.length,P.reduce((a,p)=>a+p.n,0)===n,Math.min(...P.map(p=>p.n))/n];});}).flat()`);
T('都切得開',cut.every(a=>a[1]>=3&&a[2]&&a[3]>.03),cut.filter(a=>!(a[1]>=3&&a[2]&&a[3]>.03)));
// 掉落
const drop=await e(`{S.stats.splits=50;S.stats.prepped=5;const o={};let n=0;for(const s of Object.keys(SITES))for(let r=0;r<5;r++)for(let k=0;k<400;k++){const x=pzRoll({src:s,row:r});if(x){n++;if(!okItem(x)||!SITES[s].rows[r].con.some(c=>c[0]===x.id))o.bad=1;}}S.stats.splits=2;let e0=0;for(let k=0;k<300;k++)if(pzRoll({src:'dahan',row:2}))e0++;({n,bad:o.bad||0,e0,none:pzRoll({src:'dahan'})})}`);T('掉落正確',drop.n>0&&!drop.bad&&drop.e0===0&&!drop.none,drop);
// 剖開演出
await e(`S.stats.splits=50;S.grid.fill(null);S.grid[0]={t:'rock',rk:'sand',hid:null,src:'dahan',row:2};const zz=Math.random;0`);
await e(`{const o=pzRoll;S.grid[0]={t:'rock',rk:'sand',hid:null,src:'dahan',row:2};let k=0;while(!(S.grid[0]&&S.grid[0].pz)&&k++<900){S.grid[0]={t:'rock',rk:'sand',hid:null,src:'dahan',row:2};var R=resolveSplit(0);}playSplit(R);0}`);await p.waitForTimeout(300);await e('ovFast=true;0');await p.waitForTimeout(5000);T('演出最後是碎片',(await e('E.ovMsg.textContent'))==='碎片',await e('E.ovMsg.textContent'));await shot('7-剖開');
await e(`ovClose();0`);await e(`save();normalize();sanitize();0`);T('存檔還在',await e(`S.grid[0].pz>=4`));
T('沒有程式錯誤',!errs.length,errs);await c.close();}));
console.log('通過',ok,'失敗',bad);await b.close();process.exitCode=bad?1:0;})();
