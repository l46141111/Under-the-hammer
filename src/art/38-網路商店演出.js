/* ================= 網路商店：館長的工作室（V80 改寫） ================= */
// 有人下單：螢幕閃 → 館長從書桌後面繞出來 → 走到層架前，把賣掉的那件拿下來（架上那一格空出來，手上拿著那件）
// → 繞到打包桌後面：放上桌、包氣泡紙、裝箱、封膠帶、貼宅配單 → 抱著紙箱走到門邊放下 → 繞回書桌後面。
// 宅配司機推門進來，把門邊的紙箱全部搬走。沒在看網路商店的時候賣掉的，館長已經打包好放在門邊了。
// 走路只走三條線：書桌和打包桌後面（y 76）、層架前（y 82）、桌子前面的走道（y 94）；上下換線都在桌子旁邊的空地，不會穿過桌子。
const SHOP_F=94;
function shopSceneKey(){const o=SC.shop;return [o.W,S.upg.slots||0].join('|');}
// 架上的格子：每件上架的東西有固定的位置；賣掉的那件留在原位，等館長拿下來才空出來
function shopSync(o,hold){
  const big=shopCap()<=9,n=big?9:18;
  if(!o.shelf||o.shelf.big!==big){const old=o.shelf?o.shelf.sl.filter(Boolean):[];o.shelf={big,n,sl:Array(n).fill(null)};old.forEach(e=>{const k=o.shelf.sl.indexOf(null);if(k>=0)o.shelf.sl[k]=e;});}
  const sl=o.shelf.sl;
  if(hold){const e=sl.find(x=>x&&x.l===hold);if(e)e.held=true;else{const k=sl.indexOf(null);if(k>=0)sl[k]={l:hold,held:true};}}
  for(let k=0;k<n;k++){const e=sl[k];if(e&&!e.held&&!S.shop.includes(e.l))sl[k]=null;}
  S.shop.forEach(l=>{if(sl.some(e=>e&&e.l===l))return;const k=sl.indexOf(null);if(k>=0)sl[k]={l,held:false};});
}
function shopRelease(o,l){if(!o.shelf)return;const k=o.shelf.sl.findIndex(e=>e&&e.l===l);if(k>=0)o.shelf.sl[k]=null;}
function shopSlotX(o,l){const L=o.lay,sh=o.shelf,k=sh?sh.sl.findIndex(e=>e&&e.l===l):-1;if(k<0)return Math.round(L.sx+L.sw/2);return sh.big?L.sx+12+(k%3)*19:L.sx+9+(k%6)*9;}
function shopBuild(o){
  const W=o.W,H=o.H,b=o.bg.getContext('2d'),f=o.fg.getContext('2d');b.clearRect(0,0,W,H);f.clearRect(0,0,W,H);o.outdoor=false;
  // 家具的位置：書桌在左、打包桌在中間、層架在右、門在最右邊，門左邊留一塊放待寄的包裹
  const cmp=W<300,tx=cmp?8:56,dR=tx+46,dx=W-28,sw=62,sx=Math.min(dx-sw-24,Math.round(W*.62)),px=Math.round((dR+12+sx-44)/2),pR=px+30;
  // 畫面：V80 重畫，放在 mod_scn2 的 shopBg
  shopBg(o,b,f,{cmp,tx,dR,dx,sw,sx,px,pR});
  o.lay={tx,dR,px,pR,sx,sw,dx,hx:tx+32,deskX:dR+7,tExit:pR+7,pile:dx-10,flash:0};
  o.draw2=shopDraw2;o.homeX=tx+32;o.door=0;o.pack=null;if(!o.orders)o.orders=[];
  // 館長：在書桌後面；正在出貨中換了畫面大小的話，直接當作已經打包好放到門邊
  let me=o.ppl.find(p=>p.P.me);
  if(!me)me=scPerson(o,'adult',{P:pplMakeMe(),x:tx+32,y:76,st:'idle',dir:0,tx:tx+32,behind:true,staff:true,keep:true,speed:17});
  else{if(me.job&&me.job.l){shopRelease(o,me.job.l);o.parcels=(o.parcels||0)+1;o.pDay=S.day;}Object.assign(me,{x:tx+32,y:76,tx:tx+32,ty:76,st:'idle',dir:0,job:null,carry:false,carryIt:null,atDoor:false,arrive:null,wait:null,next:null,behind:true});}
  o.me=me;shopSync(o);
  scCap(o,shopCapLine(),true);
}
// 前景的人什麼時候畫在桌子後面：站在書桌或打包桌的範圍裡、又比桌腳靠牆
function shopDepth(o,p){const L=o.lay,near=(a,b2)=>Math.abs(p.x-clamp(p.x,a,b2))<5;p.behind=(p.y<86&&near(L.tx,L.dR))||(p.y<89&&near(L.px,L.pR));}
function shopRoute(p,pts,done){let i=0;const nx=()=>{if(i>=pts.length){if(done)done(p);return;}const t=pts[i++];scGo(p,t[0],t[1],nx);};nx();}
// 從現在的位置走到前面的走道
function shopOut(o,p){const L=o.lay;if(p.y<86&&Math.abs(p.x-clamp(p.x,L.tx,L.dR))<8)return[[L.deskX,76],[L.deskX,SHOP_F]];if(p.y<89&&Math.abs(p.x-clamp(p.x,L.px,L.pR))<8)return[[L.tExit,76],[L.tExit,SHOP_F]];return[[Math.round(p.x),SHOP_F]];}
function shopJob(o){
  const L=o.lay,me=o.me,od=o.orders.shift();if(!od)return;
  me.job=od;L.flash=2.5;scSay(me,'bang');scCap(o,`叮！有人買了「${od.name}」。`,true);
  const sx=shopSlotX(o,od.l),id=od.l.it.id;
  shopRoute(me,shopOut(o,me).concat([[sx,SHOP_F],[sx,82]]),()=>{
    scWait(me,.8,()=>{
      shopRelease(o,od.l);me.carryIt=sprMini(id);scCap(o,`館長從架上拿下「${od.name}」。`,true);
      shopRoute(me,[[sx,SHOP_F],[L.tExit,SHOP_F],[L.tExit,76],[L.px+14,76]],()=>{
        me.dir=0;me.carryIt=null;o.pack={it:sprMini(id),t:0};scSay(me,'dots');scCap(o,'用氣泡紙包好，裝進紙箱、封膠帶，貼上宅配單。',true);
        scWait(me,4.2,()=>{
          o.pack=null;me.carry=true;
          shopRoute(me,[[L.tExit,76],[L.tExit,SHOP_F],[L.pile,SHOP_F],[L.pile,89]],()=>{
            me.atDoor=true;
            scWait(me,.6,()=>{
              me.carry=false;me.atDoor=false;o.parcels=(o.parcels||0)+1;o.pDay=S.day;me.job=null;
              if(o.orders.length){shopJob(o);return;}
              scCap(o,'包裹放在門邊，等宅配來收。',true);me.job={walk:true};
              shopRoute(me,[[L.pile,SHOP_F],[L.deskX,SHOP_F],[L.deskX,76],[L.hx,76]],()=>{me.job=null;me.dir=0;me.st='idle';});
            },true);
          });
        });
      });
    },true);
  });
}
// 宅配司機：推門進來，把門邊的紙箱全部搬走，再從門出去
function shopCourier(o){
  const L=o.lay,c=scPerson(o,'adult',{P:shopCourierLook(),courier:true,x:L.dx+11,y:79,tx:L.dx+11,st:'idle',dir:0,speed:18});
  o.door=1;scCap(o,'宅配司機推門進來收件。',true);
  shopRoute(c,[[L.dx+11,88],[L.pile+2,88]],()=>{
    scWait(c,1,()=>{c.carry=true;c.carryN=Math.min(3,o.parcels||1);o.parcels=0;scSay(c,'note');scCap(o,`宅配司機把紙箱搬上車${c.carryN>1?`，一次搬了 ${c.carryN} 箱`:''}。`,true);
      shopRoute(c,[[L.dx+11,88],[L.dx+11,79]],()=>{c.gone=true;o.door=0;});},true);
  });
}
function shopDraw2(o,g){
  const L=o.lay;if(!L)return;
  // 架上的標本
  const art=shopArtOn(),row=(k,n,y)=>art?Math.floor(k/n)*95/6+y+4:Math.floor(k/n)*18+y;   // 新的層架矮一點，層距 19 個中景像素塊
  const sh=o.shelf;if(sh)sh.sl.forEach((e,k)=>{if(!e)return;const d=SPEC[e.l.it.id];if(!d)return;
    // 照格子縮到放得下，左右置中，底部站在層板上
    const q=sh.big?specFit(e.l.it.id,17,13,.06):specFit(e.l.it.id,8,8,.06);g.drawImage(q,hq((sh.big?L.sx+12+(k%3)*19:L.sx+(art?8:9)+(k%6)*9)-arW(q)/2),hq(row(k,sh.big?3:6,39))-arH(q));});
  // 螢幕：平常是網頁、有訂單就閃
  const mx=L.tx+4,my=57;if(art)shopScreen2(o,g);else if(L.flash>0&&Math.floor(L.flash*4)%2===0){hR(g,'#F4F1EA',mx,my,20,12);hQ(g,'#4F86C6',mx,my,20,1.5);mkE(g,mx+10,my+6.5,4,4,'#E0505A');hQ(g,'#FFFFFF',mx+9.5,my+4,1,3);hQ(g,'#FFFFFF',mx+9.5,my+7.5,1,1);}
  else{hR(g,'#EEF2F6',mx,my,20,12);hQ(g,'#4F86C6',mx,my,20,1.5);hQ(g,'#FFFFFF',mx+1,my+.5,3,.5);hQ(g,'#9FC4EE',mx+15,my+.5,4,.5);
    const sh2=o.shelf,its=sh2?sh2.sl.filter(Boolean):[];
    for(let k=0;k<8;k++){const cx=mx+1+(k%4)*4.5,cy=my+2.5+Math.floor(k/4)*4.5,e=its[k];hQ(g,'#DCE2E8',cx,cy,4,3);
      if(e){const d=SPEC[e.l.it.id];if(d){hQ(g,d.bg||'#C8BCA8',cx,cy,4,3);mkE(g,cx+2,cy+1.5,1.4,1,d.fg);hQ(g,shade(d.fg,.4),cx+1,cy+1,.5,.5);}}
      hQ(g,'#C2453A',cx,cy+3.25,2,.5);}
    hQ(g,'#C8D0D8',mx+19.5,my+2,.5,9.5);hQ(g,'#8A96A2',mx+19.5,my+3,.5,2.5);}
  // 打包：放上桌 → 包氣泡紙 → 旁邊打開一個紙箱 → 放進去 → 闔上封膠帶 → 貼宅配單
  if(art&&o.pack)shopPack2(o,g);
  const P=o.pack;if(P&&!art){const t=P.t,ix=L.px+2,bx=L.px+12;
    if(t<2.3){g.drawImage(P.it,ix,68);if(t>.8){g.fillStyle='rgba(226,242,250,.8)';g.fillRect(ix-1,67,10,9);for(let k=0;k<4;k++)hR(g,'#FFFFFF',ix+1+(k%2)*4,69+Math.floor(k/2)*3,1,1);}}
    if(t>=1.5){hR(g,'#C9A46A',bx,69,12,7);hR(g,'#A88450',bx,75,12,1);hR(g,'#B8935E',bx,69,12,1);
      if(t<2.9){hR(g,'#B8935E',bx-3,67,3,2);hR(g,'#B8935E',bx+12,67,3,2);hR(g,'#8C6A48',bx+1,70,10,2);}
      else{hR(g,'#E6D6B0',bx+5,69,2,7);if(t>=3.5){hR(g,'#F4F1EA',bx+8,71,3,3);hR(g,'#2B2420',bx+8,72,3,1);}}}}
  // 門邊待寄的包裹
  if(art)shopParcels(o,g);else for(let k=0;k<Math.min(o.parcels||0,6);k++){const x=L.pile-10+(k%2)*10,y=83-Math.floor(k/2)*7;hR(g,'#C9A46A',x,y-7,9,7);hQ(g,'#D8B47A',x,y-7,9,.5);hQ(g,'#B8935E',x,y-6.5,9,.5);hQ(g,'#A88450',x,y-1,9,1);hQ(g,'#9C7A48',x+8.5,y-6.5,.5,6);hQ(g,'#E6D6B0',x+4,y-7,1,7);hQ(g,'#F2E6C6',x+4,y-7,.5,7);hQ(g,'#F4F1EA',x+5.5,y-5.5,3,3);hQ(g,'#C2453A',x+6,y-5,2,.5);hQ(g,'#2B2420',x+6,y-4,2,.5);hQ(g,'#2B2420',x+6,y-3.25,1.5,.5);}
  // 門開著：外面的光
  if(o.door&&art)stu(g,'door_open',L.dx+11,78);
  else if(o.door){hR(g,'#E8E4D2',L.dx+2,28,18,50);hR(g,'#B8C8A8',L.dx+2,60,18,18);hR(g,'#9AA88A',L.dx+2,72,18,6);hR(g,'#7A5A3A',L.dx+2,28,3,50);g.fillStyle='rgba(255,246,214,.18)';g.fillRect(L.dx-2,78,26,8);}
}
function shopCapLine(){
  const n=S.shop.length;
  if(!n)return '網路商店還沒有上架的東西。館長坐在電腦前，想著要先賣哪一件。';
  return pick([`架上有 ${n} 件等著出貨。館長一邊回買家的訊息，一邊整理照片。`,`商店頁面上有 ${n} 件標本，館長在看今天有幾個人來逛。`,'館長把要寄的紙箱、氣泡紙和膠帶準備好放在打包桌上。']);
}
function shopUpdate(o,dt){
  const L=o.lay;if(!L)return;
  if(o.pDay!==S.day){o.pDay=S.day;o.parcels=0;}
  shopSync(o);if(shopArtOn())shopSkyTick(o);
  o.ppl.forEach(p=>{scStep(o,p,dt);shopDepth(o,p);});
  o.ppl=o.ppl.filter(p=>!p.gone);
  if(L.flash>0)L.flash-=dt;
  if(o.pack)o.pack.t+=dt;
  const me=o.me;
  if(me&&me.job==null&&o.orders.length)shopJob(o);
  // 門邊有包裹：過幾秒宅配來收（館長正在放包裹的時候不來）
  if((o.parcels||0)>0&&!o.ppl.some(p=>p.courier)&&!(me&&me.atDoor)){o.courierT=(o.courierT==null?3+rnd()*3:o.courierT)-dt;if(o.courierT<=0){o.courierT=null;shopCourier(o);}}
  if(me&&!me.bub&&me.job==null&&rnd()<dt*.05)scSay(me,pick(['dots','note']));
}
function shopCourierLook(){
  const L=pplLook('adult');Object.assign(L,{hs:'cap',body:'tee',legs:'pants',acc:[]});Object.assign(L.pal,{t:'#2F6E5A',C:'#2F6E5A',K:'#1F4A3C',p:'#3B4458'});L.pal.T=shade(L.pal.t,-.15);
  const head=PPL_HEAD.cap,body=PPL_BODY.tee,legs=PPL_LEGS.pants,fr={};
  for(const d of[-1,0,1]){const hd=pplEyes(head,d,false);fr[d]=legs.map(lg=>pplSprite([...hd,...body,...lg],L.pal,null));}
  const back=pplSprite([...pplBack(head,false),...pplBackBody(body,'t'),...legs[1]],L.pal,null);
  return Object.assign(L,{fr,back,w:arW(fr[0][1]),h:arH(fr[0][1])});
}
// 賣出一件：在看的話排進出貨的動畫；沒在看的話，當作已經打包好放在門邊
function shopOrder(l){
  const o=SC.shop||scMake('shop');if(!o||!l||!l.it||!SPEC[l.it.id])return;if(!o.orders)o.orders=[];
  shopSync(o,l);
  const watch=o.on&&o.lay&&S.view==='shop'&&!document.hidden;
  if(!watch){shopRelease(o,l);o.parcels=(o.parcels||0)+1;o.pDay=S.day;return;}
  o.orders.push({l,name:SPEC[l.it.id].name});
  while(o.orders.length>4){const x=o.orders.shift();shopRelease(o,x.l);o.parcels=(o.parcels||0)+1;}
}

