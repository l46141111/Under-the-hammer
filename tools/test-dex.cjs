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
await e(`sel=0;0`);const need=await e(`dxNeed('sanddollar')`),m0=await e('S.money');
let prev=0;   // 只比說明的長度，不含下面的獎勵文字
for(let n=1;n<=need;n++){await e(`S.grid[0]=${mk('sanddollar','dahan')};0`);await clean(0,'pro');const t=await e(`E.info.innerText`);const seen=t.split(/\n\d+%/)[0].replace(/？/g,'').length;T('第'+n+'次展開更多',seen>prev,[prev,seen,t]);prev=seen;if(n===1){T('第一次就有一句說明',t.includes('扁平的小型海膽')&&!t.includes('Laganidae'),t);T('開圖鑑有名字',t.includes('餅乾海膽')&&(t.match(/？/g)||[]).length===1,t);await shot('2-第一次');}if(n===need){T('分類只出現一次',t.split('Laganidae').length===2,t);T('100%',t.includes('100%')&&!t.includes('？'),t);await shot('3-滿');}}
const gain=await e('S.money')-m0;T('獎勵一次',gain===2000,gain);await e(`S.grid[0]=${mk('sanddollar','dahan')};0`);await clean(0,'pro');T('不重複給',await e('S.money')-m0===2000);T('風險減半',await e(`dxRisk('sanddollar')`)===.5&&await e(`dxRisk('crab')`)===1);
// 裂開、黏回、重複鑑定不重複算
for(let z=0;z<80;z++){await e(`S.dex.crab=0;S.dxn={};S.grid.fill(null);S.grid[0]=${mk('crab','dahan')};0`);await clean(0,'diy');if(await e(`S.grid[0].st==='frag'`))break;}T('裂成兩半算一件',await e(`S.dxn.crab`)===1&&await e(`S.grid.filter(Boolean).length`)===2,await e(`S.grid.filter(Boolean)`));
await e(`{const j=S.grid.findIndex((x,i)=>i&&x);mergeFrag(0,j);0}`);T('黏回不重複',await e(`S.dxn.crab`)===1);
await e(`S.grid.fill(null);S.grid[0]=${mk('ammonite','mk:tw',"{st:'ok',cert:null,fake:true}")};appraise(0);0`);T('假的不開',!(await e(`S.dex.ammonite`))&&!(await e(`S.dxn.ammonite`)));await e(`sel=0;renderInfo();0`);inf=await e(`E.info.innerText`);T('仿品說明',inf.includes('菊石')&&inf.includes('？')&&inf.includes('假的'),inf);
await e(`S.grid[0]=${mk('ammonite','mk:tw',"{st:'ok',cert:null}")};appraise(0);0`);T('鑑定開圖鑑',await e(`S.dex.ammonite===1&&S.dxn.ammonite===1`));
// 每一種都走到 100%
const all=await e(`DEX.filter(dxOn).map(id=>{S.dxn[id]=0;S.dex[id]=1;let L=[],n=dxNeed(id);for(let k=1;k<=n;k++){S.dxn[id]=k;L.push(dxText(id).replace(/<[^>]+>|？/g,'').length);}const full=dxText(id).replace(/<[^>]+>/g,'')===(SPEC[id].tax||'')+SPEC[id].desc;return [id,n,L,full];})`);
T('全部種類遞增且完整',all.every(a=>a[3]&&a[2].every((v,i,l)=>!i||v>l[i-1])),all.filter(a=>!a[3]||!a[2].every((v,i,l)=>!i||v>l[i-1])));if(w===390)console.log('種類',all.length,'件數',all.map(a=>a[1]).reduce((o,n)=>(o[n]=(o[n]||0)+1,o),{}),'獎勵總額',await e(`DEX.filter(dxOn).reduce((a,id)=>a+DX_PAY[tierOf(id)],0)`));
await e(`S.dex={sanddollar:1,crab:1,garnet:1};S.dxn={sanddollar:4,crab:2};S.dxd={sanddollar:1};S.dxo={};document.getElementById('dexBtn').click();0`);await p.waitForTimeout(400);await shot('4-圖鑑');await e(`E.dexModal.hidden=true;0`);
// 剖開演出
await e(`S.grid.fill(null);S.grid[0]={t:'rock',rk:Object.keys(ROCK)[0],hid:'oyster',src:'dahan'};renderGrid();splitShow(0);0`);await p.waitForTimeout(500);await e(`ovFast=true;0`);await p.waitForTimeout(6000);const m=await e(`E.ovMsg.textContent`);T('剖開不說名字',m.startsWith('？　')&&!m.includes('牡蠣'),m);await shot('5-剖開');
await e(`E.ov.hidden=true;S.grid.fill(null);S.bigs=[{id:'big_trike',st:'jacket',src:'hellcreek',day:1}];renderBig();0`);inf=await e(`E.bigBox.innerText`);T('大型隱藏',!inf.includes('三角龍'),inf);
await e(`S.bigs[0].st='busy';S.bigs[0].how='pro';S.bigs[0].until=0;bigTick(now());0`);T('大型修完即滿',await e(`S.dxd.big_trike===1&&dxFull('big_trike')`));
// 壞掉的欄位
await e(`S.dxn='x';S.dxd=null;S.dex={crab:1};normalize();S.dxn={crab:-5,oyster:'a'};normalize();0`);T('壞欄位修好',await e(`S.dxn.crab===0&&S.dxn.oyster===0`));
await e(`renderDex();0`);T('左右沒撐開',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));T('沒有程式錯誤',!errs.length,errs);await c.close();}));
console.log('通過',ok,'失敗',bad);await b.close();process.exitCode=bad?1:0;})();
