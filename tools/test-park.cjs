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
for(const [z,x,y] of [[1,157,120],[2,43,60],[3,157,60],[0,43,120]]){await p.mouse.click(...await at(x,y));T('點地圖選區 '+z,await e('PK.z')===z);}
// 河川：真的拖曳
await p.click('[data-pkgo]');T('付門票',await e('S.money')===12830&&await e('S.pk.n')===1);
const put=(k,x,y,o,l=4)=>e(`(()=>{const im=${k};PK.it=PK.it.filter(q=>q.x+q.w<${x}-3||q.x>${x}+im.width+3||q.y+q.h<${y}-3||q.y>${y}+im.height+3);PK.it.push(Object.assign({im,d:im.getContext('2d').getImageData(0,0,im.width,im.height).data,x:${x},y:${y},w:im.width,h:im.height,l:${l},got:0},${o}));})()`);
await e('PK.it=PK.it.filter(q=>!q.key&&!q.coin);0');await put('pkKoban()',90,94,'{coin:1}',5);
await p.mouse.move(...await at(80,101));await p.mouse.down();for(let k=0;k<6;k++)for(let a=0;a<=28;a+=4)await p.mouse.move(...await at(80+(k%2?28-a:a),101));await shot('3-河川混濁');
T('水還濁的時候撿不起來',await e('PK.coin===0'));await p.mouse.up();await p.waitForTimeout(1500);await p.mouse.move(...await at(94,101));await p.mouse.down();await p.mouse.up();
let g=0;while(!await e('PK.coin')&&g++<6){await p.mouse.down();for(let a=0;a<=20;a+=5)await p.mouse.move(...await at(84+a,101));await p.mouse.up();await p.waitForTimeout(1300);await p.mouse.move(...await at(94,101));await p.mouse.down();await p.mouse.up();}
T('水清了撿得到金幣',await e('PK.coin===1&&S.pk.c===1'),g);await fit('挖掘');
// 結算：石頭進標本盒，滿一格換一塊標本；鑰匙換水晶
await e(`PK.key=1;PK.cnt.fill(0);PK.cnt[1]=5;PK.sum=5;PK.g0=[0,4,0,0,0,0];S.pk.g=[0,9,0,0,0,0];PK.t=.05;0`);await p.waitForTimeout(400);
const st=await e(`[PK.ph,S.grid.filter(x=>x&&x.id==='qz_jp').length,S.grid.filter(x=>x&&x.id==='agate').length,S.pk.g[1],S.pk.c,S.money]`);T('收滿八顆換一塊瑪瑙、多的留著、鑰匙換水晶、金幣留著',st[0]==='done'&&st[1]===1&&st[2]===1&&st[3]===1&&st[4]===1&&st[5]===12830,st);await p.waitForTimeout(800);await shot('4-標本盒');await fit('結算');await p.waitForTimeout(1600);await shot('4-水晶');
T('換到的是真品，品相不到 95',await e(`S.grid.filter(x=>x&&(x.id==='qz_jp'||x.id==='agate')).every(t=>isReal(t)&&t.q<95&&originText(t).includes('寶石公園'))`));
// 轉珠：用手指轉兩圈
await p.click('[data-pkspin]');T('投一枚金幣',await e(`PK.ph==='gara'&&S.pk.c===0`));T('球還沒掉出來，不會先說抽到什麼',await e(`!PK.g.id||PK_ORE.includes(PK.g.id)||PK.disc.length===1&&!S.dex[PK.g.id]`));await fit('轉珠');
const cr=k=>at(100+22*Math.sin(k*.3),103-22*Math.cos(k*.3));await p.mouse.move(...await cr(0));await p.mouse.down();for(let k=0;k<4;k++)await p.mouse.move(...await cr(-k));T('倒著轉沒有用',await e('PK.g.turn===0'));
for(let k=0;k<52&&await e(`PK.g.st==='turn'`);k++)await p.mouse.move(...await cr(k));await p.mouse.up();T('轉兩圈掉一顆球',await e(`PK.g.st!=='turn'`));await p.waitForTimeout(500);await shot('5-掉球');await p.waitForTimeout(1200);T('開獎',await e(`PK.g.st==='open'`));await shot('6-開獎');await fit('開獎');
// 每種獎都給對
for(let k=0;k<5;k++){const r=await e(`(()=>{const old=PK_BALL.map(b=>b[2]);PK_BALL.forEach((b,i)=>b[2]=i===${k}?1:0);const m=S.money,a=S.grid.filter(Boolean).length,s0=S.pk.g.reduce((x,y)=>x+y,0);S.pk.g=[0,0,0,0,0,0];PK.g=null;PK.ph='map';S.pk.c=1;pkSpin();PK_BALL.forEach((b,i)=>b[2]=old[i]);PK.g.st='open';pkShow();PK.g.t=1;const g=PK.g;pkUI();return[g.b,S.grid.filter(Boolean).length-a,S.pk.g.reduce((x,y)=>x+y,0),S.pk.c,S.money-m,g.id,g.q];})()`);
 const Q=[[40,75],[0,0],[80,94],[80,94],[95,100]][k];T('第 '+k+' 種球',r[0]===k&&r[1]===(k===1?0:1)&&r[2]===(k===1?6:0)&&r[3]===0&&r[4]===0&&r[6]>=Q[0]&&r[6]<=Q[1]&&(k<2||r[5]===['amethyst','ruby','diamond'][k-2]),r);await p.waitForTimeout(110);await shot('7-獎'+k);await fit('獎 '+k);await e('S.grid.fill(null);0');}
if(w===390){const f=await e(`(()=>{const n=PK_BALL.map(()=>0),old=pkAfter;let g0=S.grid;for(let k=0;k<20000;k++){let r=rnd(),b=0;while(b<PK_BALL.length-1&&(r-=PK_BALL[b][2])>=0)b++;n[b]++;}return n.map(v=>v/200);})()`);console.log('兩萬次轉珠 %',JSON.stringify(f));T('機會加起來是 1、鑽石不到 1%',await e('Math.abs(PK_BALL.reduce((a,b)=>a+b[2],0)-1)<1e-9')&&f[4]<1&&f[4]>.2,f);}
await e(`pkMap();0`);T('沒有金幣不能抽',await e(`!E.pkActs.querySelector('[data-pkspin]')&&(pkSpin(),PK.ph==='map')`));
// 遺跡
await e(`PK.z=2;S.grid.fill(null);pkUI();0`);await p.click('[data-pkgo]');T('第二場只付門票',await e(`S.pk.n===2&&PK.ph==='dig'&&PK.sl.length===24&&PK.it.filter(q=>q.coin).length===3`));
T('數字等於旁邊的金幣',await e(`PK.sl.every((s,k)=>s.n===PK.sl.filter((o,j)=>j!==k&&o.q&&o.q.coin&&Math.abs(o.x-s.x)<=25&&Math.abs(o.y-s.y)<=26).length)`));
for(let k=0;k<4;k++){const[x,y]=await e(`[PK.sl[${k*5+1}].x+12,PK.sl[${k*5+1}].y+13]`),q=await at(x,y);await p.mouse.click(...q);await p.mouse.click(...q);}await p.waitForTimeout(700);await shot('8-遺跡');T('敲兩下掀一塊',await e('PK.lift===4'));await fit('遺跡');
await e(`{const s=PK.sl.find(s=>s.hp&&s.n&&!(s.q&&s.q.coin));if(s){PK.sl.forEach(o=>o.lit=0);pkSlab(s.x+3,s.y+3);pkSlab(s.x+3,s.y+3);window.__lit=PK.sl.filter(o=>o.lit>0).length===pkNear(s).length;}else window.__lit=true;}0`);T('掀到有數字的，旁邊的石板會亮一下',await p.evaluate(()=>window.__lit));
await e(`PK.sl.filter(s=>s.hp).slice(0,PK.lift).forEach(s=>{pkSlab(s.x+3,s.y+3);pkSlab(s.x+3,s.y+3);});pkSlab(...(s=>[s.x+3,s.y+3])(PK.sl.find(s=>s.hp)));0`);T('掀完就不能再掀',await e('PK.lift===0&&PK.sl.filter(s=>s.hp).length===16'));await p.waitForTimeout(1900);T('掀完會結算，露出來的都有拿到',await e(`PK.ph==='done'&&PK.sl.filter(s=>!s.hp).every(s=>!s.q||s.q.got)&&S.pk.c===PK.coin`));
// 沙漠：鏟子有限
await e(`S.pk.n=1;S.pk.c=0;pkMap();PK.z=1;pkGo();PK.gust=1;0`);await p.waitForTimeout(700);await shot('a-沙漠');T('風吹過會露一角',await e('PK.it.some(q=>q.tip>0)'));await fit('沙漠');
await e(`PK.it=PK.it.filter(q=>!q.coin);0`);await put('pkKoban()',60,90,'{coin:1}',5);await p.mouse.click(...await at(64,97));await p.waitForTimeout(120);await shot('a-沙漠下鏟');await p.waitForTimeout(600);T('一鏟挖到就撿起來、少一鏟',await e('PK.coin===1&&S.pk.c===1&&PK.shov===9'),await e('[PK.coin,PK.shov]'));
await e(`for(let k=0;k<12;k++){pkScoop(20+k*14,130);for(let q=0;q<8&&PK.ph==='dig';q++)pkStep(.05);}0`);T('鏟完十下就挖不動',await e('PK.shov===0'));await p.waitForTimeout(1900);T('鏟完會結算',await e(`PK.ph==='done'`));
await e(`S.pk.n=1;pkMap();PK.z=1;pkGo();S.pk.g=[0,0,0,0,0,0];const q=PK.it.find(q=>q.c!==undefined);pkGet(q);window.__v=q.v;0`);await p.click('#pkModal [data-close]');await p.waitForTimeout(100);
T('中途關掉，挖到的照算',await e(`!PK&&S.pk.g.reduce((a,b)=>a+b,0)`)===await p.evaluate(()=>window.__v));
await e(`S.pk.c=3;S.pk.g=[1,2,3,4,5,6];save();S=JSON.parse(localStorage.getItem(KEY));normalize();sanitize();0`);T('存檔還在，金幣和標本盒也在',await e(`S.pk.n===2&&S.pk.c===3&&S.pk.g.join()==='1,2,3,4,5,6'`));
const m3=await e('S.money');await e('pkOpen();0');T('同一天再去不用再買機票',await e('S.money')===m3);
await e(`PK.z=3;pkGo();PK.it.forEach(q=>{if(q.glow!==undefined)q.glow=3;});0`);await p.waitForTimeout(150);await shot('b-洞窟');T('燈照過的螢石會發光',await e('PK.it.filter(q=>q.glow>2).length===4&&PK.it.filter(q=>q.c===5).length===4'));await e('PK.t=.01;0');await p.waitForTimeout(200);
await e(`pkMap();0`);T('三場挖完還能抽獎',await e(`pkLeft()===0&&!!E.pkActs.querySelector('[data-pkspin]')&&!E.pkActs.querySelector('[data-pkgo]')`));await fit('挖完');
await e(`S.box=Array.from({length:boxCap()},()=>({t:'spec',id:'crab',st:'ok',q:50,cert:'self',src:'dahan'}));S.grid=S.grid.map(x=>x||{t:'spec',id:'crab',st:'ok',q:50,cert:'self',src:'dahan'});S.pk.n=1;const mm=S.money,cc=S.pk.c;pkGo();pkSpin();S.pk.g[0]=20;window.__r=PK.ph==='map'&&S.pk.n===1&&S.pk.c===cc&&S.money===mm&&pkTrade().length===0&&S.pk.g[0]===20;S.pk.g[0]=1;0`);T('放不下就不能開始、不扣錢也不扣金幣，標本盒先留著',await p.evaluate(()=>window.__r));
await e(`S.box=[];S.grid[3]=null;pkGo();S.day++;PK.t=.01;0`);await p.waitForTimeout(300);T('挖到一半換日不會壞',await e(`PK.ph==='done'`));await p.click('#pkModal .mhead [data-close]');await p.waitForTimeout(100);
await e(`S.pk={day:S.day,n:3,c:0};normalize();renderTravel();0`);T('一天三場',await e(`E.travelBody.querySelector('[data-pk]').disabled`));await e(`S.pk={day:'x',c:-4,g:[3,'a',-1,1.5]};normalize();S.region='us';renderTravel();0`);T('壞掉的欄位修好、人在國外不能去',await e(`S.pk.n===0&&S.pk.c===0&&S.pk.g.join()==='3,0,0,0,0,0'&&E.travelBody.querySelector('[data-pk]').disabled`));
// 模擬：看線索挖，跟亂挖。最後算一趟（機票＋三場）大概拿回多少
if(w===390){const r=await e(`(()=>{S.region='tw';S.box=[];const N=${process.env.N||10},R={};const run=(z,sm)=>{let s=0,k=0,c=0,G=[0,0,0,0,0,0];for(let r=0;r<N;r++){S.grid.fill(null);PK={clk:0,z,ph:'map',disc:[]};S.pk={day:S.day,n:0,c:0,g:[0,0,0,0,0,0]};pkBed();PK.ph='dig';
 if(z===2){while(PK.lift){const L=PK.sl.filter(s=>s.hp);let b=pick(L);if(sm){const sc=t=>{let v=0,m=0;pkNear(t).forEach(o=>{if(o.hp)return;m++;const f=o.n-pkNear(o).filter(u=>!u.hp&&u.q&&u.q.coin).length;v+=f>0?f:-9;});return m?v/m:.4;};b=L.map(t=>[sc(t)+rnd()*.1,t]).sort((a,b)=>b[0]-a[0])[0][1];}pkSlab(b.x+3,b.y+3);pkSlab(b.x+3,b.y+3);}PK.it.forEach(q=>{if(q.wait)pkGet(q);});}
 else if(z===1){let see=[];while(PK.ph==='dig'&&PK.shov){if(sm)PK.it.forEach(q=>{if(q.tip>0&&!q.junk&&!see.includes(q)&&rnd()<.03)see.push(q);});if(!PK.sc){if(!sm)pkScoop(rint(10,190),rint(68,140));else{const q=see.find(q=>!q.got&&!q.tr);if(q){q.tr=1;pkScoop(q.x+q.w/2+rnd()*8-4,q.y+q.h/2+rnd()*8-4);}}}pkStep(.05);}if(PK.ph==='dig')for(let k=0;k<12;k++)pkStep(.05);}
 else{let x=12,y=74,dir=1,tg=null,hold=0,see=[];PK.dn=true;PK.pt=[x,y];while(PK.t>.06){
  if(sm){if(PK.gl&&!see.includes(PK.gl.q))see.push(PK.gl.q);PK.it.forEach(q=>{if(q.glow>0&&q.glow<2.4&&!see.includes(q))see.push(q);});}
  if(tg&&(tg.got||(hold+=.05)>4)){tg=null;hold=0;}if(!tg)tg=see.find(q=>!q.got&&rnd()<.6)||null;
  if(tg){const wait=z===0&&hold%1.9>.9;PK.dn=!wait;if(wait)PK.pt=null;else{if(!PK.pt)pkGrab(tg.x+tg.w/2,tg.y+tg.h/2);pkStroke(tg.x+tg.w/2+Math.sin(PK.t*9)*tg.w*.4,tg.y+tg.h/2+Math.cos(PK.t*7)*3);}}
  else{PK.dn=true;x+=dir*(sm&&z===3?5:3.2);if(x>190||x<10){dir=-dir;y+=11;if(y>138)y=74;}pkStroke(x,y);}
  pkStep(.05);if(PK.ph!=='dig')break;}}
 s+=PK.sum;k+=PK.key;c+=PK.coin;PK.cnt.forEach((v,i)=>G[i]+=v);}return{石頭:+(s/N).toFixed(1),金幣:+(c/N).toFixed(2),鑰匙:k,各種:G.map(v=>+(v/N).toFixed(1))};};
 for(let z=0;z<4;z++)R[PK_Z[z].k]={亂挖:run(z,0),看線索:run(z,1)};
 const V=(id,q)=>valOf({t:'spec',id,st:'ok',q,fake:false,cert:'real'}),one=k=>V(PK_ST[k][0],80)/PK_ST[k][1],av=k=>{const L=Object.values(R).slice(0,4).map(r=>r[k]);return L.reduce((a,b)=>a+b,0)/4;};
 const st=sm=>Object.values(R).slice(0,4).map(r=>r[sm].各種.reduce((a,v,i)=>a+v*one(i),0)).reduce((a,b)=>a+b,0)/4,co=sm=>Object.values(R).slice(0,4).map(r=>r[sm].金幣).reduce((a,b)=>a+b,0)/4;
 const hand=6*[0,1,2,3,4].reduce((a,k)=>a+PK_ST[k][2]*one(k),0),ore=PK_ORE.reduce((a,i)=>a+V(i,57),0)/4,P=[ore,hand,V('amethyst',87),V('ruby',87),V('diamond',97)],ev=PK_BALL.reduce((a,b,i)=>a+b[2]*P[i],0),small=P.slice(0,3).reduce((a,v,i)=>a+v*PK_BALL[i][2],0);
 for(const sm of ['亂挖','看線索'])R['一趟回本（機票＋三場 '+(PK_AIR+PK_FEE*3)+'）'+sm]={石頭:Math.round(st(sm)*3),抽獎平均:Math.round(co(sm)*3*ev),沒中大獎:Math.round(co(sm)*3*small)};
 R.獎=P.map(Math.round);PK=null;return R;})()`);console.log(JSON.stringify(r,null,0).replace(/},"/g,'},\n"'));
 for(const k of ['river','desert','ruin','cave'])T(k+' 看線索比亂挖好',r[k].看線索.石頭+r[k].看線索.金幣*5>r[k].亂挖.石頭+r[k].亂挖.金幣*5,r[k]);}
T('沒有程式錯誤',!errs.length,errs);await c.close();}));
console.log('通過',ok,'失敗',bad);await b.close();process.exitCode=bad?1:0;})();
