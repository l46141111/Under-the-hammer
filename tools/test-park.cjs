// 寶石公園的檢查：node tools/test-park.cjs（要有 playwright；截圖在 .shots/）
const {chromium}=require('playwright'),fs=require('fs');
let h=fs.readFileSync('index.html','utf8');const i=h.lastIndexOf('boot({});');h=h.slice(0,i)+'boot({});window.__e=s=>eval(s);'+h.slice(i+9);
let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:(bad++,console.log('✗',n,x===undefined?'':JSON.stringify(x)));};
(async()=>{const b=await chromium.launch();
await Promise.all([[390,844],[360,640]].map(async([w,hh])=>{
const c=await b.newContext({viewport:{width:w,height:hh},deviceScaleFactor:2,isMobile:true,hasTouch:true});await c.route('**/*',r=>r.request().url()==='http://game.test/'?r.fulfill({body:h,contentType:'text/html; charset=utf-8'}):r.abort());
const p=await c.newPage(),errs=[];p.setDefaultTimeout(4000);p.on('pageerror',e=>errs.push(e.message));await p.goto('http://game.test/');await p.waitForTimeout(900);
const e=s=>p.evaluate(s=>{const r=__e(s);return r===undefined?null:JSON.parse(JSON.stringify(r));},s);const shot=n=>p.screenshot({path:`.shots/園-${n}-${w}.png`});
await e(`{const g=document.getElementById('dayGo');g&&g.click();DAY=36e7;S.dayStart=now();S.stats.x=0;}`);
T('東部開放前看不到',await e(`renderTravel();!E.travelBody.querySelector('[data-pk]')`));
await e(`S.unl.travel=S.unl.market=S.unl.east=true;S.npcMet.you=1;S.npcQ=[];pkMorning();0`);T('小柚會來說',await e(`S.npcQ.length===1&&S.pk.n===0`));
await e(`S.npcQ=[];S.money=5000;S.grid.fill(null);S.box=[];renderTravel();0`);T('錢不夠不能去',await e(`E.travelBody.querySelector('[data-pk]').disabled`));
await e(`S.money=20000;renderTravel();openModal(E.travelModal);0`);await p.evaluate(()=>__e(`E.travelBody.querySelector('[data-pk]')`).scrollIntoView({block:'center'}));await shot('1-移動');
await p.click('[data-pk]');await p.waitForTimeout(200);T('付機票',await e('S.money')===13000);await shot('2-開始');
T('按鈕看得到、沒撐開',await e(`E.pkActs.getBoundingClientRect().bottom<=innerHeight&&document.documentElement.scrollWidth<=innerWidth`));
await e(`(()=>{PK.it=PK.it.filter(q=>!q.key);const im=pkKey();PK.it.push({im,d:im.getContext('2d').getImageData(0,0,im.width,im.height).data,x:80,y:60,w:im.width,h:im.height,l:4,got:0,key:1});})()`);
await p.click('[data-pkgo]');T('付門票',await e('S.money')===12830&&await e('S.pk.n')===1);
const B=await e(`(()=>{const r=E.pkCv.getBoundingClientRect();return[r.left+2,r.top+2,(r.width-4)/200];})()`),at=(x,y)=>[B[0]+x*B[2],B[1]+y*B[2]];
await p.mouse.move(...at(75,65));await p.mouse.down();for(let k=0;k<4;k++){for(let a=0;a<=30;a+=5)await p.mouse.move(...at(75+a,62+(k%2)*6));if(k===2)await shot('3-挖');}
let g=0;while(!await e('PK.key')&&g++<40){for(let a=0;a<=30;a+=6)await p.mouse.move(...at(76+(g%2?a:30-a),62+(g%3)*4));}await p.waitForTimeout(120);await shot('4-鑰匙');T('真的拖曳挖得到鑰匙',await e('PK.key===1'),g);
for(let y=40;y<112;y+=13)for(let a=8;a<192;a+=9)await p.mouse.move(...at(a,y));await p.mouse.up();await shot('5-挖開');
await e('PK.t=.05;0');await p.waitForTimeout(400);const st=await e(`[PK.ph,S.grid.filter(x=>x&&x.id==='qz_jp').length,S.dex.qz_jp,S.money-12830,PK.sum]`);T('換到水晶、進圖鑑、碎寶石換錢',st[0]==='done'&&st[1]===1&&st[2]===1&&st[3]>=st[4]*35,st);await shot('6-水晶');
T('水晶是真品，品相不到 95',await e(`(()=>{const t=S.grid.find(x=>x&&x.id==='qz_jp');return isReal(t)&&t.q<95&&originText(t).includes('那須');})()`));
await p.click('[data-pkgo]');T('第二場只付門票',await e(`S.pk.n===2&&PK.ph==='dig'`));await e(`PK.it=PK.it.filter(q=>!q.key);PK.cnt=[3,2,1,0,2,1];PK.sum=9;0`);const m=await e('S.money');
await p.click('#pkModal [data-close]');await p.waitForTimeout(100);T('中途關掉，挖到的照算',await e(`!PK`)&&await e('S.money')===m+315);
await e(`save();S=JSON.parse(localStorage.getItem(KEY));normalize();sanitize();0`);T('存檔還在',await e(`S.pk.n===2&&S.grid.some(x=>x&&x.id==='qz_jp')`));
const m3=await e('S.money');await e('pkOpen();0');T('同一天再去不用再買機票',await e('S.money')===m3);
await e(`S.box=Array.from({length:boxCap()},()=>({t:'spec',id:'crab',st:'ok',q:50,cert:'self',src:'dahan'}));S.grid=S.grid.map(x=>x||{t:'spec',id:'crab',st:'ok',q:50,cert:'self',src:'dahan'});pkGo();0`);T('放不下就不能開始、不扣錢',await e(`PK.ph==='show'&&S.pk.n===2`)&&await e('S.money')===m3);
await e(`S.box=[];S.grid[3]=null;pkGo();S.day++;PK.t=.01;0`);await p.waitForTimeout(300);T('挖到一半換日不會壞',await e(`PK.ph==='done'`));await shot('7-寶石');await p.click('#pkModal .mhead [data-close]');await p.waitForTimeout(100);
await e(`S.pk={day:S.day,n:3};renderTravel();0`);T('一天三場',await e(`E.travelBody.querySelector('[data-pk]').disabled`));await e(`S.pk={day:'x'};normalize();S.region='us';renderTravel();0`);T('壞掉的欄位修好、人在國外不能去',await e(`S.pk.n===0&&E.travelBody.querySelector('[data-pk]').disabled`));
// 用兩種挖法模擬：整片慢慢刷，跟看到閃光才挖
if(w===390){const r=await e(`(()=>{S.region='tw';const D=pkDraw,F=pkUI;const run=sm=>{let s=0,k=0,h=0;for(let r=0;r<14;r++){PK={clk:0};pkBed();PK.ph='dig';if(PK.it.some(q=>q.key))h++;let x=12,y=42,dir=1;PK.dn=true;PK.pt=[x,y];const it0=PK.it;let tg=null,hold=0;
 while(PK.ph==='dig'&&PK.t>.05){if(sm){if(!tg||tg.got||(hold+=.05)>2.2){tg=PK.gl&&!PK.gl.q.got?PK.gl.q:null;hold=0;}if(tg){pkStroke(tg.x+tg.w/2+Math.sin(PK.t*9)*tg.w*.4,tg.y+tg.h/2+Math.cos(PK.t*7)*3);}else PK.pt=null;}else{x+=dir*3.2;if(x>190||x<10){dir=-dir;y+=11;if(y>110)y=42;}pkStroke(x,y);}PK.t>.1?pkStep(.05):PK.t=0;}
 s+=PK.sum;k+=PK.key;}return[s/14,k,h];};const a=run(0),b=run(1);PK=null;return{掃:a,看閃光:b};})()`);console.log(JSON.stringify(r));}
T('沒有程式錯誤',!errs.length,errs);await c.close();}));
console.log('通過',ok,'失敗',bad);await b.close();process.exitCode=bad?1:0;})();
