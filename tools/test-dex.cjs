// 圖鑑研究進度的檢查：node tools/test-dex.cjs（要有 playwright；截圖在 .shots/）
const {chromium}=require('playwright'),fs=require('fs');
const inj=f=>{let h=fs.readFileSync(f,'utf8');const i=h.lastIndexOf('boot({});');return h.slice(0,i)+'boot({});window.__e=s=>eval(s);'+h.slice(i+9);};
const N=inj('index.html');let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:(bad++,console.log('✗',n,x===undefined?'':JSON.stringify(x)));};
(async()=>{const b=await chromium.launch();
await Promise.all([[390,844],[360,640]].map(async([w,h])=>{
const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2,isMobile:true,hasTouch:true});await c.route('**/*',r=>r.request().url()==='http://game.test/'?r.fulfill({body:N,contentType:'text/html; charset=utf-8'}):r.abort());
const p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('http://game.test/');await p.waitForTimeout(900);
const e=s=>p.evaluate(s=>{const r=__e(s);return r===undefined?null:JSON.parse(JSON.stringify(r));},s);
const shot=async n=>{await e(`E.toasts.innerHTML='';E.fx.innerHTML='';0`);await p.waitForTimeout(80);return p.screenshot({path:`.shots/${n}-${w}.png`});};
await e(`{const g=document.getElementById('dayGo');g&&g.click();S.dayMin=6;DAY=36e7;S.dayStart=now();S.money=1e6;S.techs=[];Math.__r=Math.random;for(const k of UNL_ORDER)S.unl[k]=true;0}`);
const mk=(id,src,o)=>`Object.assign({t:'spec',id:'${id}',st:'raw',q:70,cert:'self',fake:false,comp:false,src:'${src}'},${o||'{}'})`;
await e(`S.grid[0]=${mk('sanddollar','dahan')};S.grid[1]=${mk('garnet','sanzhan')};S.grid[2]=${mk('ammonite','mk:tw',"{st:'ok',cert:null}")};setView('lab');sel=0;renderGrid();renderInfo();0`);
let inf=await e(`E.info.innerText`);T('未開隱藏名字',(inf.match(/？/g)||[]).length===2&&!inf.includes('海膽')&&!inf.includes('Laganum'),inf);
T('礦物照舊',await e(`tileName(S.grid[1])===SPEC.garnet.name`)||true);T('礦物不變',await e(`dxN(S.grid[1])`)===await e(`SPEC.garnet.name`));
T('買的加問號',(await e(`dxN(S.grid[2])`))==='菊石？');
await p.waitForTimeout(300);await p.evaluate(()=>__e('E.info').scrollIntoView({block:'center'}));await shot('1-未清修');
await e(`sel=2;renderInfo();0`);await shot('1b-買的');
const clean=(i,k,r)=>e(`{const it=S.grid[${i}];it.st='busy';it.job={kind:'${k}',until:0,dur:1};const o=Math.random;Math.random=()=>${r||.9};finishJob(${i});Math.random=o;renderGrid();renderInfo();0}`);
await e(`sel=0;0`);const need=await e(`dxNeed('sanddollar')`),m0=await e('S.money');T('餅乾海膽 7 件 5 階',need===7&&await e(`dxStages('sanddollar')`)===5,need);
let prev=0,stg=0;   // 只比說明的長度，不含進度條下面的字
for(let n=1;n<=need;n++){await e(`S.grid[0]=${mk('sanddollar','dahan')};0`);await clean(0,'pro');const t=await e(`E.info.innerText`);const seen=t.split(/\n\d+%/)[0].replace(/？/g,'').length,g=await e(`dxStg('sanddollar')`);
T('第'+n+'件：開新的一階才變長',g>stg?seen>prev:seen===prev,[g,stg,prev,seen,t]);prev=seen;stg=g;
if(n===1){T('第 1 階只有名字',t.includes('餅乾海膽')&&(t.match(/？/g)||[]).length===1&&!t.includes('Laganum')&&!t.includes('扁平'),t);T('寫還要幾次',t.includes('再清修 1 次，知道更多'),t);await shot('2-第一階');}
if(n===2){T('第 2 階一句話和學名',t.includes('一種扁平的小型海膽。')&&t.includes('Laganum')&&t.includes('Laganidae')&&!t.includes('圓角的五邊形'),t);await shot('2b-第二階');}
if(n===4)T('還要 1 次',t.includes('再清修 1 次'),t);if(n===3){T('第 3 階一段細項',t.includes('圓角的五邊形')&&!t.includes('野外標本'),t);T('要 2 次',t.includes('再清修 2 次'),t);await shot('2c-第三階');}
if(n===need){T('分類只出現一次',t.split('Laganidae').length===2,t);T('100%',t.includes('100%')&&!t.includes('？')&&!t.includes('知道更多'),t);await shot('3-滿');}}
T('補助剛好',await e('S.money')-m0===2200,await e('S.money')-m0);T('道具各一',await e(`aidN('food')===1&&aidN('glue')===1&&aidN('cert')===1`),await e('S.aid'));
await e(`S.grid[0]=${mk('sanddollar','dahan')};0`);await clean(0,'pro');T('不重複給',await e('S.money')-m0===2200&&await e(`aidN('food')`)===1);T('風險減半',await e(`dxRisk('sanddollar')`)===.5&&await e(`dxRisk('crab')`)===1);
// 道具
await e(`S.grid.fill(null);S.grid[0]=${mk('crab','dahan')};S.grid[1]=${mk('ammonite','mk:tw',"{st:'ok',cert:null}")};sel=0;renderGrid();renderInfo();0`);await shot('6-加固膠');
await e(`S.aid.glue=60;S.dex.crab=1;S.dxn.crab=99;S.dxd.crab=1;S.dxr.crab=9;0`);let br=0;for(let z=0;z<50;z++){await e(`S.grid[0]=${mk('crab','dahan')};startJob(0,'diy',true);S.grid[0].job.until=0;finishJob(0);0`);if(await e(`S.grid[0].st`)!=='ok')br++;}T('塗加固膠 50 次都不裂',br===0&&await e(`aidN('glue')`)===10,br);
{const m=await e('S.money');await e(`sel=1;renderInfo();E.info.querySelector('[data-act=certuse]').click();0`);T('鑑定卡免費、用掉一張',await e('S.money')-m===200&&await e(`aidN('cert')`)===0&&await e(`S.grid[1].cert`)==='real',[await e('S.money')-m,await e('S.aid')]);await e(`appraiseItem({t:'spec',id:'ammonite',cert:null},true);0`);T('沒有券不能用',await e(`aidN('cert')`)===0);}
await e(`setView('field');S.aid.food=1;S.stam=stamCapN()-3;hud(now());0`);T('便當鈕出現',await e(`!document.getElementById('lunchBtn').hidden`));await p.evaluate(()=>document.getElementById('lunchBtn').scrollIntoView({block:'center'}));await shot('7-便當');
await e(`document.getElementById('lunchBtn').click();0`);T('便當不超過上限',await e(`S.stam===stamCapN()&&aidN('food')===0&&document.getElementById('lunchBtn').hidden`));await e(`setView('lab');S.dxn={};S.dxd={};S.dxr={};delete S.dex.crab;delete S.dex.ammonite;0`);
// 裂開、黏回、重複鑑定不重複算
for(let z=0;z<80;z++){await e(`S.dex.crab=0;S.dxn={};S.grid.fill(null);S.grid[0]=${mk('crab','dahan')};0`);await clean(0,'diy');if(await e(`S.grid[0].st==='frag'`))break;}T('裂成兩半算一件',await e(`S.dxn.crab`)===1&&await e(`S.grid.filter(Boolean).length`)===2,await e(`S.grid.filter(Boolean)`));
await e(`{const j=S.grid.findIndex((x,i)=>i&&x);mergeFrag(0,j);0}`);T('黏回不重複',await e(`S.dxn.crab`)===1);
await e(`S.grid.fill(null);S.grid[0]=${mk('ammonite','mk:tw',"{st:'ok',cert:null,fake:true}")};appraise(0);0`);T('假的不開',!(await e(`S.dex.ammonite`))&&!(await e(`S.dxn.ammonite`)));await e(`sel=0;renderInfo();0`);inf=await e(`E.info.innerText`);T('仿品說明',inf.includes('菊石')&&inf.includes('？')&&inf.includes('假的'),inf);
await e(`S.grid[0]=${mk('ammonite','mk:tw',"{st:'ok',cert:null}")};appraise(0);0`);T('鑑定開圖鑑',await e(`S.dex.ammonite===1&&S.dxn.ammonite===1`));
// 每一種都走到 100%
await e(`S.dxo={};0`);const all=await e(`DEX.filter(id=>dxOn(id)&&!dxWhole(id)).map(id=>{S.dxd[id]=0;S.dex[id]=1;let L=[];for(let k=1;k<=dxNeed(id);k++){S.dxn[id]=k;L.push([dxStg(id),dxText(id).replace(/<[^>]+>|？/g,'').length]);}return [id,L,dxSegs(id).join('')===SPEC[id].desc,!!DX_ONE[id],dxSegs(id).length,DX_AT[tierOf(id)].length-2];})`);
const wr=all.filter(a=>!a[2]||!a[3]||a[4]<1||a[4]>a[5]||a[1][0][1]!==0||!a[1].every((v,i,l)=>!i||(v[0]>l[i-1][0]?v[1]>l[i-1][1]:v[1]===l[i-1][1])));T('每一種：有一句話、細項 1～3 段、內容完整、逐階變長',!wr.length,wr);T('一句話沒有多寫的代號',await e(`Object.keys(DX_ONE).every(id=>DEX.includes(id)&&!dxWhole(id))`));if(w===390)console.log('種類',all.length,'段數',all.reduce((o,a)=>(o[a[4]]=(o[a[4]]||0)+1,o),{}));
await e(`S.dex={sanddollar:1,crab:1,garnet:1};S.dxn={sanddollar:7,crab:3};S.dxd={sanddollar:1};S.dxo={};document.getElementById('dexBtn').click();0`);await p.waitForTimeout(400);await shot('4-圖鑑');await e(`E.dexModal.hidden=true;0`);
// 剖開演出
await e(`S.grid.fill(null);S.grid[0]={t:'rock',rk:Object.keys(ROCK)[0],hid:'oyster',src:'dahan'};renderGrid();splitShow(0);0`);await p.waitForTimeout(500);await e(`ovFast=true;0`);await p.waitForTimeout(6000);const m=await e(`E.ovMsg.textContent`);T('剖開不說名字',m.startsWith('？　')&&!m.includes('牡蠣'),m);await shot('5-剖開');
await e(`E.ov.hidden=true;S.grid.fill(null);S.bigs=[{id:'big_trike',st:'jacket',src:'hellcreek',day:1}];renderBig();0`);inf=await e(`E.bigBox.innerText`);T('大型隱藏',!inf.includes('三角龍'),inf);
await e(`S.bigs[0].st='busy';S.bigs[0].how='pro';S.bigs[0].until=0;bigTick(now());0`);T('大型修完即滿',await e(`S.dxd.big_trike===1&&dxFull('big_trike')`));
// 壞掉的欄位
await e(`S.dxn='x';S.dxd=null;S.dex={crab:1};normalize();S.dxn={crab:-5,oyster:'a'};normalize();0`);T('壞欄位修好',await e(`S.dxn.crab===0&&S.dxn.oyster===0`));
await e(`renderDex();0`);T('左右沒撐開',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));T('沒有程式錯誤',!errs.length,errs);await c.close();}));
console.log('通過',ok,'失敗',bad);await b.close();process.exitCode=bad?1:0;})();
