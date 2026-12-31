// 寶石公園的檢查：node tools/test-park.cjs（要有 playwright；截圖在 .shots/）
const {chromium}=require('playwright'),fs=require('fs');
let h=fs.readFileSync('index.html','utf8');const i=h.lastIndexOf('boot({});');h=h.slice(0,i)+'boot({});window.__e=s=>eval(s);'+h.slice(i+9);
let ok=0,bad=0;const T=(n,c,x)=>{c?ok++:(bad++,console.log('✗',n,x===undefined?'':JSON.stringify(x)));};
(async()=>{const b=await chromium.launch();
await Promise.all([[390,844],[360,640]].map(async([w,hh])=>{
const c=await b.newContext({viewport:{width:w,height:hh},deviceScaleFactor:2,isMobile:true,hasTouch:true});await c.route('**/*',r=>r.request().url()==='http://game.test/'?r.fulfill({body:h,contentType:'text/html; charset=utf-8'}):r.abort());
const p=await c.newPage(),errs=[];p.setDefaultTimeout(4000);p.on('pageerror',e=>errs.push(e.message));await p.goto('http://game.test/');await p.waitForTimeout(900);
const e=s=>p.evaluate(s=>{const r=__e(s);return r===undefined?null:JSON.parse(JSON.stringify(r));},s);const shot=n=>p.screenshot({path:`.shots/園-${n}-${w}.png`});
const fit=async n=>T(n+'：按鈕看得到、沒撐開',await e(`(E.pkActs.lastElementChild||E.pkInfo).getBoundingClientRect().bottom<=innerHeight&&document.documentElement.scrollWidth<=innerWidth&&E.pkInfo.scrollWidth<=E.pkInfo.clientWidth+1`));
await e(`{const g=document.getElementById('dayGo');g&&g.click();DAY=36e7;S.dayStart=now();S.stats.x=0;}`);
T('東部開放前看不到',await e(`renderTravel();!E.travelBody.querySelector('[data-pk]')`));
await e(`S.unl.travel=S.unl.market=S.unl.east=true;S.npcMet.you=1;S.npcQ=[];pkMorning();0`);T('小柚會來說',await e(`S.npcQ.length===1&&S.pk.n===0&&S.pk.c===0`));
await e(`S.npcQ=[];S.money=5000;S.grid.fill(null);S.box=[];renderTravel();0`);T('錢不夠不能去',await e(`E.travelBody.querySelector('[data-pk]').disabled`));
await e(`S.money=20000;renderTravel();openModal(E.travelModal);0`);await p.evaluate(()=>__e(`E.travelBody.querySelector('[data-pk]')`).scrollIntoView({block:'center'}));await shot('1-移動');
await p.click('[data-pk]');await p.waitForTimeout(200);T('付機票',await e('S.money')===13000);await shot('2-地圖');await fit('地圖');
const at=async(x,y)=>{const B=await e(`(()=>{const r=E.pkCv.getBoundingClientRect();return[r.left+2,r.top+2,(r.width-4)/200];})()`);return[B[0]+x*B[2],B[1]+y*B[2]];};
for(const [z,x,y] of [[1,150,35],[2,45,115],[3,150,115],[0,45,35]]){await p.mouse.click(...await at(x,y));T('點地圖選區 '+z,await e('PK.z')===z);}
// 河川：真的拖曳
await p.click('[data-pkgo]');T('付門票',await e('S.money')===12830&&await e('S.pk.n')===1);
const put=(k,x,y,o,l=4)=>e(`(()=>{const im=${k};PK.it=PK.it.filter(q=>q.x+q.w<${x}-3||q.x>${x}+im.width+3||q.y+q.h<${y}-3||q.y>${y}+im.height+3);PK.it.push(Object.assign({im,d:im.getContext('2d').getImageData(0,0,im.width,im.height).data,x:${x},y:${y},w:im.width,h:im.height,l:${l},got:0},${o}));})()`);
await e('PK.it=PK.it.filter(q=>!q.key&&!q.coin)');await put('pkKoban()',90,60,'{coin:1}',5);
await p.mouse.move(...await at(80,67));await p.mouse.down();for(let k=0;k<6;k++)for(let a=0;a<=28;a+=4)await p.mouse.move(...await at(80+(k%2?28-a:a),67));await shot('3-河川混濁');
T('水還濁的時候撿不起來',await e('PK.coin===0'));await p.mouse.up();await p.waitForTimeout(1500);await p.mouse.move(...await at(94,67));await p.mouse.down();await p.mouse.up();
let g=0;while(!await e('PK.coin')&&g++<6){await p.mouse.down();for(let a=0;a<=20;a+=5)await p.mouse.move(...await at(84+a,67));await p.mouse.up();await p.waitForTimeout(1300);await p.mouse.move(...await at(94,67));await p.mouse.down();await p.mouse.up();}
T('水清了撿得到金幣',await e('PK.coin===1&&S.pk.c===1'),g);await fit('挖掘');
await e('PK.key=1;PK.sum=5;PK.cnt[1]=5;PK.t=.05;0');await p.waitForTimeout(400);const st=await e(`[PK.ph,S.grid.filter(x=>x&&x.id==='qz_jp').length,S.dex.qz_jp,S.money-12830,S.pk.c]`);T('鑰匙換水晶、碎寶石換錢、金幣留著',st[0]==='done'&&st[1]===1&&st[2]===1&&st[3]===175&&st[4]===1,st);await shot('4-水晶');await fit('結算');
T('水晶是真品，品相不到 95',await e(`(()=>{const t=S.grid.find(x=>x&&x.id==='qz_jp');return isReal(t)&&t.q<95&&originText(t).includes('寶石公園');})()`));
// 轉珠：用手指轉兩圈
await p.click('[data-pkspin]');T('投一枚金幣',await e(`PK.ph==='gara'&&S.pk.c===0`));await fit('轉珠');
await p.mouse.move(...await at(100,60));await p.mouse.down();for(let k=0;k<4;k++)await p.mouse.move(...await at(100+22*Math.sin(-k*.3),82-22*Math.cos(-k*.3)));T('倒著轉沒有用',await e('PK.g.turn===0'));
for(let k=0;k<52&&await e(`PK.g.st==='turn'`);k++)await p.mouse.move(...await at(100+22*Math.sin(k*.3),82-22*Math.cos(k*.3)));await p.mouse.up();T('轉兩圈掉一顆球',await e(`PK.g.st!=='turn'`));await p.waitForTimeout(500);await shot('5-掉球');await p.waitForTimeout(1200);T('開獎',await e(`PK.g.st==='open'`));await shot('6-開獎');await fit('開獎');
// 每種獎都給對
for(let k=0;k<7;k++){const r=await e(`(()=>{const R=Math.random,P=PK_BALL.map(b=>b[2]);const old=PK_BALL.map(b=>b[2]);PK_BALL.forEach((b,i)=>b[2]=i===${k}?1:0);S.pressBoost=0;const a=[S.grid.filter(Boolean).length,aidN('food'),aidN('glue'),aidN('cert'),S.pressBoost];PK.g=null;PK.ph='map';S.pk.c=1;pkSpin();PK_BALL.forEach((b,i)=>b[2]=old[i]);PK.g.st='open';PK.g.t=1;const z=[S.grid.filter(Boolean).length,aidN('food'),aidN('glue'),aidN('cert'),S.pressBoost];return[PK.g.b,z.map((v,i)=>v-a[i]),S.pk.c];})()`);
 const at={0:0,1:1,2:2,3:3,4:4,5:0,6:0}[k];T('第 '+k+' 種球',r[0]===k&&r[1].every((v,i)=>i===at?v>0:v===0)&&r[2]===0,r);await p.waitForTimeout(90);if(k===4||k===0||k===5)await shot('7-獎'+k);}
await e(`pkMap();0`);T('沒有金幣不能抽',await e(`!E.pkActs.querySelector('[data-pkspin]')&&(pkSpin(),PK.ph==='map')`));
// 遺跡
await e(`PK.z=2;S.grid.fill(null);pkUI();0`);await p.click('[data-pkgo]');T('第二場只付門票',await e(`S.pk.n===2&&PK.ph==='dig'&&PK.sl.length===24&&PK.it.filter(q=>q.coin).length===4`));
T('燈數等於旁邊的金幣',await e(`PK.sl.every((s,k)=>s.n===PK.sl.filter((o,j)=>j!==k&&o.q&&o.q.coin&&Math.abs(o.x-s.x)<=25&&Math.abs(o.y-s.y)<=26).length)`));
for(let k=0;k<5;k++){const[x,y]=await e(`[PK.sl[${k*4+1}].x+12,PK.sl[${k*4+1}].y+13]`),q=await at(x,y);await p.mouse.click(...q);await p.mouse.click(...q);}await p.waitForTimeout(700);await shot('8-遺跡');T('敲兩下掀一塊',await e('PK.lift===5'));
await e(`PK.sl.filter(s=>s.hp).slice(0,5).forEach(s=>{pkSlab(s.x+3,s.y+3);pkSlab(s.x+3,s.y+3);});pkSlab(...(s=>[s.x+3,s.y+3])(PK.sl.find(s=>s.hp)));0`);T('掀完就不能再掀',await e('PK.lift===0&&PK.sl.filter(s=>s.hp).length===14'));await p.waitForTimeout(1900);T('掀完會結算，露出來的都有拿到',await e(`PK.ph==='done'&&PK.sl.filter(s=>!s.hp).every(s=>!s.q||s.q.got)&&S.pk.c===PK.coin`));await shot('9-遺跡結算');
// 沙漠、洞窟
await e(`S.pk.n=1;pkMap();PK.z=1;pkGo();PK.gust=1;0`);await p.waitForTimeout(700);await shot('a-沙漠');T('風吹過會露一角',await e('PK.it.some(q=>q.tip>0)'));const m=await e('PK.sum=9;S.money');
await p.click('#pkModal [data-close]');await p.waitForTimeout(100);T('中途關掉，挖到的照算',await e(`!PK`)&&await e('S.money')===m+315);
await e(`S.pk.c=3;save();S=JSON.parse(localStorage.getItem(KEY));normalize();sanitize();0`);T('存檔還在，金幣也在',await e(`S.pk.n===2&&S.pk.c===3`));
const m3=await e('S.money');await e('pkOpen();0');T('同一天再去不用再買機票',await e('S.money')===m3);
await e(`PK.z=3;pkGo();PK.it.forEach(q=>{if(q.glow!==undefined)q.glow=3;});0`);await p.waitForTimeout(150);await shot('b-洞窟');T('燈照過的寶石會發光',await e('PK.it.filter(q=>q.glow>2).length===4'));await e('PK.t=.01;0');await p.waitForTimeout(200);
await e(`pkMap();0`);T('三場挖完還能抽獎',await e(`pkLeft()===0&&!!E.pkActs.querySelector('[data-pkspin]')&&!E.pkActs.querySelector('[data-pkgo]')`));await fit('挖完');
await e(`S.box=Array.from({length:boxCap()},()=>({t:'spec',id:'crab',st:'ok',q:50,cert:'self',src:'dahan'}));S.grid=S.grid.map(x=>x||{t:'spec',id:'crab',st:'ok',q:50,cert:'self',src:'dahan'});S.pk.n=1;const mm=S.money,cc=S.pk.c;pkGo();pkSpin();window.__r=PK.ph==='map'&&S.pk.n===1&&S.pk.c===cc&&S.money===mm;0`);T('放不下就不能開始、不扣錢也不扣金幣',await p.evaluate(()=>window.__r));
await e(`S.box=[];S.grid[3]=null;pkGo();S.day++;PK.t=.01;0`);await p.waitForTimeout(300);T('挖到一半換日不會壞',await e(`PK.ph==='done'`));await p.click('#pkModal .mhead [data-close]');await p.waitForTimeout(100);
await e(`S.pk={day:S.day,n:3,c:0};renderTravel();0`);T('一天三場',await e(`E.travelBody.querySelector('[data-pk]').disabled`));await e(`S.pk={day:'x',c:-4};normalize();S.region='us';renderTravel();0`);T('壞掉的欄位修好、人在國外不能去',await e(`S.pk.n===0&&S.pk.c===0&&E.travelBody.querySelector('[data-pk]').disabled`));
// 模擬：看線索挖，跟整片亂刷。燈數那一區比照看燈和亂掀
if(w===390){const r=await e(`(()=>{S.region='tw';const N=8,R={};const run=(z,sm)=>{let s=0,k=0,c=0;for(let r=0;r<N;r++){PK={clk:0,z,ph:'map'};S.pk={day:S.day,n:0,c:0};pkBed();PK.ph='dig';
 if(z===2){while(PK.lift){const L=PK.sl.filter(s=>s.hp);let b=pick(L);if(sm){const sc=t=>{let v=0,m=0;PK.sl.forEach(o=>{if(o.hp||Math.abs(o.x-t.x)>25||Math.abs(o.y-t.y)>26)return;m++;const f=o.n-PK.sl.filter(u=>!u.hp&&u.q&&u.q.coin&&u!==o&&Math.abs(o.x-u.x)<=25&&Math.abs(o.y-u.y)<=26).length;v+=f>0?f:-9;});return m?v/m:.4;};b=L.map(t=>[sc(t)+rnd()*.1,t]).sort((a,b)=>b[0]-a[0])[0][1];}pkSlab(b.x+3,b.y+3);pkSlab(b.x+3,b.y+3);}PK.it.forEach(q=>{if(q.wait)pkGet(q);});}
 else{let x=12,y=44,dir=1,tg=null,hold=0,see=[];PK.dn=true;PK.pt=[x,y];while(PK.t>.06){
  if(sm){if(PK.gl&&!see.includes(PK.gl.q))see.push(PK.gl.q);PK.it.forEach(q=>{if((q.tip>0&&!q.junk||q.glow>0&&q.glow<2.4)&&!see.includes(q))see.push(q);});}
  if(tg&&(tg.got||(hold+=.05)>4)){tg=null;hold=0;}if(!tg)tg=see.find(q=>!q.got&&rnd()<.6)||null;
  if(tg){const wait=z===0&&hold%1.9>.9;PK.dn=!wait;if(wait)PK.pt=null;else{if(!PK.pt)pkGrab(tg.x+tg.w/2,tg.y+tg.h/2);pkStroke(tg.x+tg.w/2+Math.sin(PK.t*9)*tg.w*.4,tg.y+tg.h/2+Math.cos(PK.t*7)*3);}}
  else{PK.dn=true;x+=dir*(sm&&z===3?5:3.2);if(x>190||x<10){dir=-dir;y+=11;if(y>110)y=44;}pkStroke(x,y);}
  pkStep(.05);if(PK.ph!=='dig')break;}}
 s+=PK.sum;k+=PK.key;c+=PK.coin;}return[+(s/N).toFixed(1),+(c/N).toFixed(2),k];};
 for(let z=0;z<4;z++)R[PK_Z[z].k]={亂挖:run(z,0),看線索:run(z,1)};PK=null;return R;})()`);console.log('平均寶石分、金幣、鑰匙',JSON.stringify(r));
 for(const k in r)T(k+' 看線索比亂挖好',r[k].看線索[0]*1+r[k].看線索[1]*6>r[k].亂挖[0]+r[k].亂挖[1]*6,r[k]);}
T('沒有程式錯誤',!errs.length,errs);await c.close();}));
console.log('通過',ok,'失敗',bad);await b.close();process.exitCode=bad?1:0;})();
