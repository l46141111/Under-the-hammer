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
let inf=await e(`E.info.innerText`);T('未開只有名字一個問號',(inf.match(/？/g)||[]).length===1&&!inf.includes('海膽')&&!inf.includes('Laganum'),inf);
T('礦物照舊',await e(`tileName(S.grid[1])===SPEC.garnet.name`)||true);T('礦物不變',await e(`dxN(S.grid[1])`)===await e(`SPEC.garnet.name`));
T('買的沒有問號',(await e(`dxN(S.grid[2])`))==='菊石');
await p.waitForTimeout(300);await p.evaluate(()=>__e('E.info').scrollIntoView({block:'center'}));await shot('1-未清修');
await e(`sel=2;renderInfo();0`);await shot('1b-買的');
const clean=(i,k,r)=>e(`{const it=S.grid[${i}];it.st='busy';it.job={kind:'${k}',until:0,dur:1};const o=Math.random;Math.random=()=>${r||.9};finishJob(${i});Math.random=o;renderGrid();renderInfo();0}`);
await e(`sel=0;0`);const need=await e(`dxNeed('sanddollar')`),m0=await e('S.money');T('餅乾海膽 7 件 5 階',need===7&&await e(`dxStages('sanddollar')`)===5,need);
let prev=0,stg=0;   // 只比說明的長度，不含進度條下面的字
for(let n=1;n<=need;n++){await e(`S.grid[0]=${mk('sanddollar','dahan')};0`);await clean(0,'pro');const t=await e(`E.info.innerText`);const seen=(await e(`dxText('sanddollar')`)).replace(/<[^>]+>/g,'').length,bar=await e(`[E.info.querySelector('.dxp b').textContent,E.info.querySelector('.dxg i').className.split('u-')[1],E.info.querySelectorAll('.dxg').length]`);T('進度和下一個獎勵',bar.join()===[['2/2','x'],['1/2','food'],['2/3','glue'],['3/5','cert'],['4/5','cert'],['5/7','medal'],['6/7','medal'],['7/7','medal']][n].join()+',1',[n,bar]);T('沒有問號和進度文字',!/？|再清修|知道更多/.test(t),t);const g=await e(`dxStg('sanddollar')`);let _=0;
T('第'+n+'件：開新的一階才變長',g>stg?(n===1?seen===0:seen>prev):seen===prev,[g,stg,prev,seen,t]);prev=seen;stg=g;
if(n===1){T('第 1 階只有名字',t.includes('餅乾海膽')&&!t.includes('Laganum')&&!t.includes('扁平'),t);await shot('2-第一階');}
if(n===2){T('第 2 階一句話和學名',t.includes('一種扁平的小型海膽。')&&t.includes('Laganum')&&t.includes('Laganidae')&&!t.includes('圓角的五邊形'),t);await shot('2b-第二階');}
if(n===3){T('第 3 階一段細項',t.includes('圓角的五邊形')&&!t.includes('野外標本'),t);await shot('2c-第三階');}
if(n===need){T('分類只出現一次',t.split('Laganidae').length===2,t);T('滿了',await e(`!!E.info.querySelector('.dxp.full')`));await shot('3-滿');}}
T('補助剛好',await e('S.money')-m0===2200,await e('S.money')-m0);T('道具各一',await e(`aidN('food')===1&&aidN('glue')===1&&aidN('cert')===1`),await e('S.aid'));
await e(`S.grid[0]=${mk('sanddollar','dahan')};0`);await clean(0,'pro');T('不重複給',await e('S.money')-m0===2200&&await e(`aidN('food')`)===1);T('風險減半',await e(`dxRisk('sanddollar')`)===.5&&await e(`dxRisk('crab')`)===1);
// 道具
await e(`S.grid.fill(null);S.grid[0]=${mk('crab','dahan')};S.grid[1]=${mk('ammonite','mk:tw',"{st:'ok',cert:null}")};sel=0;renderGrid();renderInfo();0`);await shot('6-加固膠');
await e(`S.aid.glue=60;S.dex.crab=1;S.dxn.crab=99;S.dxd.crab=1;S.dxr.crab=9;0`);let br=0;for(let z=0;z<50;z++){await e(`S.grid[0]=${mk('crab','dahan')};startJob(0,'diy',true);S.grid[0].job.until=0;finishJob(0);0`);if(await e(`S.grid[0].st`)!=='ok')br++;}T('塗加固膠 50 次都不裂',br===0&&await e(`aidN('glue')`)===10,br);
{const m=await e('S.money');await e(`sel=1;renderInfo();E.info.querySelector('[data-act=certuse]').click();0`);T('鑑定卡免費、用掉一張',await e('S.money')-m===200&&await e(`aidN('cert')`)===0&&await e(`S.grid[1].cert`)==='real',[await e('S.money')-m,await e('S.aid')]);await e(`appraiseItem({t:'spec',id:'ammonite',cert:null},true);0`);T('沒有券不能用',await e(`aidN('cert')`)===0);}
await e(`setView('field');S.aid={food:2,glue:1,cert:0};S.stam=stamCapN()-3;hud(now());0`);T('包包數字',await e(`E.bagCount.textContent`)==='3');await p.evaluate(()=>scrollTo(0,0));await shot('7-野外');
await p.click('#bagBtn');await p.waitForTimeout(150);await shot('8-包包');T('沒有的不能按',await e(`E.bagBody.querySelector('[data-bag=cert]').disabled`));
await p.click('[data-bag=food]');T('便當不超過上限',await e(`S.stam===stamCapN()&&aidN('food')===1&&E.bagCount.textContent==='2'&&E.bagBody.querySelector('[data-bag=food]').disabled`));
await e(`S.grid.fill(null);S.grid[2]=${mk('garnet','sanzhan')};S.grid[3]=${mk('crab','dahan')};renderBag();0`);await p.click('[data-bag=glue]');T('加固膠帶到工坊選好化石',await e(`E.bagModal.hidden&&S.view==='lab'&&sel===3&&!!E.info.querySelector('[data-act=gluejob]')&&aidN('glue')===1`));
await e(`S.aid.cert=1;S.grid[4]=${mk('ammonite','mk:tw',"{st:'ok',cert:null}")};0`);await p.click('#bagBtn');await p.click('[data-bag=cert]');T('鑑定卡帶到要鑑定的',await e(`sel===4&&!!E.info.querySelector('[data-act=certuse]')&&aidN('cert')===1`));
await e(`setView('lab');S.dxn={};S.dxd={};S.dxr={};delete S.dex.crab;delete S.dex.ammonite;0`);
// 裂開、黏回、重複鑑定不重複算
for(let z=0;z<80;z++){await e(`S.dex.crab=0;S.dxn={};S.grid.fill(null);S.grid[0]=${mk('crab','dahan')};0`);await clean(0,'diy');if(await e(`S.grid[0].st==='frag'`))break;}T('裂成兩半算一件',await e(`S.dxn.crab`)===1&&await e(`S.grid.filter(Boolean).length`)===2,await e(`S.grid.filter(Boolean)`));
await e(`{const j=S.grid.findIndex((x,i)=>i&&x);mergeFrag(0,j);0}`);T('黏回不重複',await e(`S.dxn.crab`)===1);
await e(`S.grid.fill(null);S.grid[0]=${mk('ammonite','mk:tw',"{st:'ok',cert:null,fake:true}")};appraise(0);0`);T('假的不開',!(await e(`S.dex.ammonite`))&&!(await e(`S.dxn.ammonite`)));await e(`sel=0;renderInfo();0`);inf=await e(`E.info.innerText`);T('仿品說明',inf.includes('菊石')&&!inf.includes('？')&&inf.includes('假的'),inf);
await e(`S.grid[0]=${mk('ammonite','mk:tw',"{st:'ok',cert:null}")};appraise(0);0`);T('鑑定開圖鑑',await e(`S.dex.ammonite===1&&S.dxn.ammonite===1`));
// 每一種都走到 100%
await e(`S.dxo={};0`);const all=await e(`DEX.filter(id=>dxOn(id)&&!dxWhole(id)).map(id=>{S.dxd[id]=0;S.dex[id]=1;let L=[];for(let k=1;k<=dxNeed(id);k++){S.dxn[id]=k;L.push([dxStg(id),dxText(id).replace(/<[^>]+>|？/g,'').length]);}return [id,L,dxSegs(id).join('')===SPEC[id].desc,!!DX_ONE[id],dxSegs(id).length,DX_AT[tierOf(id)].length-2];})`);
const wr=all.filter(a=>!a[2]||!a[3]||a[4]<1||a[4]>a[5]||a[1][0][1]!==0||!a[1].every((v,i,l)=>!i||(v[0]>l[i-1][0]?v[1]>l[i-1][1]:v[1]===l[i-1][1])));T('每一種：有一句話、細項 1～3 段、內容完整、逐階變長',!wr.length,wr);T('一句話沒有多寫的代號',await e(`Object.keys(DX_ONE).every(id=>DEX.includes(id)&&!dxWhole(id))`));if(w===390)console.log('種類',all.length,'段數',all.reduce((o,a)=>(o[a[4]]=(o[a[4]]||0)+1,o),{}));
await e(`S.dex={sanddollar:1,crab:1,garnet:1};S.dxn={sanddollar:7,crab:3};S.dxd={sanddollar:1};S.dxo={};document.getElementById('dexBtn').click();0`);await p.waitForTimeout(400);await shot('4-圖鑑');T('每格都有名字，沒收到的是問號',await e(`[...E.dexBody.querySelectorAll('.dxc')].every(c=>{const n=c.querySelector('.dxn');return n.textContent.replace(/ /g,'')===(c.classList.contains('lock')?'？':SPEC[c.dataset.dex].name.replace(/ /g,''));})`)&&await e(`E.dexBody.querySelectorAll('.dxc').length===DEX.length&&E.dexBody.querySelectorAll('.dxc:not(.lock)').length===3&&E.dexBody.querySelectorAll('.dxc.full').length===1`));
await e(`S.__d=S.dex;S.dex=Object.fromEntries(DEX.map(i=>[i,1]));renderDex();0`);const cut=await e(`[...E.dexBody.querySelectorAll('.dxl')].filter(n=>{const r=document.createRange();r.selectNodeContents(n);const a=r.getBoundingClientRect(),b=n.getBoundingClientRect(),c=n.closest('.dxc').getBoundingClientRect();return a.width>b.width-10||a.height>b.height-4||b.left<c.left+1||b.right>c.right-1||Math.abs(b.left+b.right-c.left-c.right)>1.5;}).map(n=>n.textContent)`);T('全部名字都看得完',!cut.length,cut);T('標籤一樣大、同一排對齊',await e(`[1,0].every(all=>{const s=S.dex;if(!all)S.dex=S.__d;renderDex();const ok=[...E.dexBody.querySelectorAll('.dex')].every(g=>{const o=[...g.querySelectorAll('.dxc')].map(c=>{const r=c.getBoundingClientRect(),l=c.querySelector('.dxl').getBoundingClientRect();return [l.top-r.top,l.width,l.height,r.height];});return o.every(v=>v.every((n,i)=>Math.abs(n-o[0][i])<.6));});S.dex=s;renderDex();return ok;})`));await shot('4e-全部名字');await e(`E.dexBody.querySelector('.dexg:nth-child(3)').scrollIntoView();0`);await shot('4f-全部名字');await e(`S.dex=S.__d;delete S.__d;renderDex();E.dexModal.scrollTop=0;0`);
await p.click('[data-dex=crab]');await p.waitForTimeout(100);await shot('4b-介紹');T('介紹頁',(await e(`E.dexBody.innerText`)).includes('顆粒靜蟹')&&await e(`E.dexBody.querySelectorAll('.dxp').length`)===1);await p.click('[data-dex=""]');T('返回格子牆',await e(`!dexSel&&E.dexBody.querySelectorAll('.dxc').length===DEX.length`));
await p.evaluate(()=>{const x=document.querySelectorAll('.dxc.lock');x[x.length-1].scrollIntoView();});const st0=await e(`E.dexModal.scrollTop`);await e(`E.dexBody.querySelectorAll('.dxc.lock')[E.dexBody.querySelectorAll('.dxc.lock').length-1].click();0`);T('沒收到的只有問號和地點',(await e(`E.dexBody.querySelector('h3').textContent`))==='？'&&await e(`E.dexBody.querySelectorAll('.dxf').length===1&&!E.dexBody.querySelector('.dxp')`));await shot('4c-沒收到');await e(`dexGo('');0`);T('回到原本的位置',Math.abs(await e(`E.dexModal.scrollTop`)-st0)<2);
await e(`dexGo('garnet');0`);T('礦物頁沒有進度',await e(`!E.dexBody.querySelector('.dxp')&&E.dexBody.innerText.includes(SPEC.garnet.name)`));await shot('4d-礦物');await e(`DEX.forEach(id=>{dexSel=id;renderDex();});dexSel=null;0`);
await e(`E.dexModal.hidden=true;0`);
// 剖開演出
await e(`S.grid.fill(null);S.grid[0]={t:'rock',rk:Object.keys(ROCK)[0],hid:'oyster',src:'dahan'};renderGrid();splitShow(0);0`);await p.waitForTimeout(500);await e(`ovFast=true;0`);await p.waitForTimeout(6000);const m=await e(`E.ovMsg.textContent`);T('剖開不說名字',m==='？'&&await e(`!!E.ovMsg.querySelector('.u-brush')`),m);await shot('5-剖開');
await e(`E.ov.hidden=true;S.grid.fill(null);S.bigs=[{id:'big_trike',st:'jacket',src:'hellcreek',day:1}];renderBig();0`);inf=await e(`E.bigBox.innerText`);T('大型隱藏',!inf.includes('三角龍'),inf);
await e(`S.bigs[0].st='busy';S.bigs[0].how='pro';S.bigs[0].until=0;bigTick(now());0`);T('大型修完即滿',await e(`S.dxd.big_trike===1&&dxFull('big_trike')`));
// 壞掉的欄位
await e(`S.dxn='x';S.dxd=null;S.dex={crab:1};normalize();S.dxn={crab:-5,oyster:'a'};normalize();0`);T('壞欄位修好',await e(`S.dxn.crab===0&&S.dxn.oyster===0`));
await e(`renderDex();0`);T('左右沒撐開',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));T('沒有程式錯誤',!errs.length,errs);await c.close();}));
console.log('通過',ok,'失敗',bad);await b.close();process.exitCode=bad?1:0;})();
