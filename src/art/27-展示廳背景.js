/* ---------- 背景（靜態的牆、地板、牆上的展示櫃） ---------- */
const hallSpecC={};   // 櫃子裡的標本：底部貼齊展示台
function hallSpec(it){if(!it||it.t!=='spec')return null;const d=SPEC[it.id];if(!d)return null;const k=d.g+d.fg+d.hi;return hallSpecC[k]||(hallSpecC[k]=artPlace(specArt(d.g,d.fg,d.hi),false));}
function hallDrawCase(c,T,x,it,ex){
  if(hallArtOn())return haCase(c,T,x,it,ex);
  const B=HCASE_B,I=it&&(it.st==='ok'||it.st==='frag')?it:null;
  hR(c,'rgba(0,0,0,.22)',x-1,B,28,2);
  // 底座
  hR(c,T.plinth,x,B-16,26,16);hR(c,T.plinthH,x,B-16,26,1);hR(c,T.plinthH,x,B-15,1,15);hR(c,T.plinthD,x+25,B-15,1,15);hR(c,T.plinthD,x,B-1,26,1);
  if(T.trim){hR(c,T.trim,x,B-16,26,1);hR(c,T.trim,x,B-3,26,1);}
  const pl=I&&I.holo?'#E6C46A':T.plate;hR(c,T.plinthD,x+3,B-12,20,1);hR(c,pl,x+8,B-10,10,4);hR(c,shade(pl,-.3),x+9,B-9,6,1);hR(c,shade(pl,-.3),x+9,B-8,4,1);
  if(I&&I.holo){hR(c,'#F2C94C',x+12,B-48,2,2);hR(c,'#F2C94C',x+11,B-47,4,1);hR(c,'#C9952E',x+12,B-46,2,1);}
  if(I&&I.cert==='fake')hR(c,'#B23A2E',x+19,B-10,2,4);
  // 玻璃櫃內部
  hR(c,T.inside,x+1,B-42,24,26);if(L2D(T))hallGlow(c,x+13,B-30,10,8);hR(c,T.insideD,x+1,B-20,24,4);hR(c,'rgba(255,240,200,.18)',x+1,B-42,24,3);
  hR(c,T.riser,x+9,B-21,8,4);hR(c,shade(T.riser,.2),x+9,B-21,8,1);
  const sp=hallSpec(I);if(sp){c.save();if(I.st==='frag')c.globalAlpha=.75;c.drawImage(sp,x+5,B-38);c.restore();if(I.st==='frag')hL(c,'#2B2420',x+12,B-37,x+14,B-24);}
  if(ex)for(const[a,b]of[[x+21,B-40],[x+22,B-41],[x+22,B-40],[x+23,B-40],[x+22,B-39]])hR(c,'#F2C94C',a,b,1,1);
  hR(c,L2D(T)?'rgba(210,236,242,.07)':'rgba(210,236,242,.16)',x+1,B-42,24,26);
  // 框
  hR(c,T.frame,x,B-45,26,3);hR(c,T.frameH,x,B-45,26,1);hR(c,T.frame,x,B-42,1,26);hR(c,T.frame,x+25,B-42,1,26);
  hallCaseFine(c,T,x,I);
}
function hallDrawVit(c,T,x,it,ex){ // 地板上的獨立展示櫃
  if(hallArtOn())return haVit(c,T,x,it,ex);
  const B=HVIT_B,I=it&&(it.st==='ok'||it.st==='frag')?it:null;
  c.fillStyle='rgba(0,0,0,.22)';c.beginPath();c.ellipse(x+11,B,13,2,0,0,6.283);c.fill();
  hR(c,T.plinth,x+2,B-15,18,15);hR(c,T.plinthH,x+2,B-15,18,1);hR(c,T.plinthH,x+2,B-14,1,14);hR(c,T.plinthD,x+19,B-14,1,14);if(T.trim){hR(c,T.trim,x+2,B-15,18,1);hR(c,T.trim,x+2,B-2,18,1);}
  hR(c,T.plate,x+7,B-10,8,3);
  hR(c,T.inside,x+1,B-36,20,21);if(L2D(T))hallGlow(c,x+11,B-27,8,7);hR(c,T.riser,x+7,B-19,8,4);
  const sp=hallSpec(I);if(sp){c.save();if(I.st==='frag')c.globalAlpha=.75;c.drawImage(sp,x+3,B-35);c.restore();}
  if(ex)hR(c,'#F2C94C',x+18,B-34,2,2);
  hR(c,'rgba(210,236,242,.2)',x+1,B-36,20,21);
  hR(c,T.frame,x,B-38,22,2);hR(c,T.frameH,x,B-38,22,1);hR(c,T.frame,x,B-36,1,21);hR(c,T.frame,x+21,B-36,1,21);hallVitFine(c,T,x);
}
function hallExOn(){return HALL.room==='main'&&S.ex&&S.ex.st==='on'&&EXH_BY[S.ex.id]?EXH_BY[S.ex.id]:null;}
function hallInEx(it){const e=hallExOn();return !!(e&&it&&isReal(it)&&(SETS[e.set].ok(it.id)||(e.need||[]).includes(it.id)));}
function hallBg(L){
  if(hallArtOn())return haBg(L);
  const W=L.W,T=hallTheme(L),c=arCtx(HALL.bg,AR3);c.clearRect(0,0,W,HH);
  // 天花板
  hR(c,T.ceil,0,0,W,12);hR(c,T.ceilD,0,11,W,1);hR(c,T.track,0,8,W,1);
  if(T.crown){hR(c,T.crown,0,12,W,3);hR(c,shade(T.crown,-.25),0,14,W,1);hR(c,'rgba(0,0,0,.25)',0,15,W,1);}
  // 牆
  const wy=T.crown?15:12;hR(c,T.wall,0,wy,W,96-wy);
  if(L.T===1){for(let x=2;x<W;x+=6)hR(c,T.wallP,x,28,1,68);}
  else{for(let y=34;y<94;y+=8)for(let x=(y/8%2)*4;x<W;x+=8){hR(c,T.wallP,x+3,y,2,1);hR(c,T.wallP,x+2,y+1,4,1);hR(c,T.wallP,x+3,y+2,2,1);}}
  hR(c,T.rail,0,26,W,2);hR(c,T.railH,0,26,W,1);hR(c,'rgba(0,0,0,.2)',0,28,W,1);
  // 護牆板
  hR(c,T.wain,0,96,W,14);hR(c,T.wainH,0,96,W,2);hR(c,T.wainD,0,108,W,2);
  for(let x=4;x<W-8;x+=22){hR(c,T.wainD,x,99,18,1);hR(c,T.wainD,x,99,1,7);hR(c,T.wainH,x+1,106,17,1);hR(c,T.wainH,x+17,100,1,7);}
  // 地板
  const FY=110;
  if(T.marble){for(let j=0;j<(HH-FY)/8;j++)for(let i=-1;i<W/16+1;i++){const x=i*16+(j%2)*8,y=FY+j*8;hR(c,(i+j)%2?T.fl[0]:T.fl[1],x,y,16,8);hR(c,T.flS,x,y,16,1);hR(c,T.flS,x,y,1,8);if((i*7+j*3)%5===0)hL(c,shade(T.fl[1],-.08),x+3,y+2,x+11,y+6);}
    hR(c,'#2B2526',0,FY+2,W,1);hR(c,T.rail,0,FY+3,W,1);}
  else if(L.T===2){for(let j=0;j<(HH-FY)/4+1;j++)for(let i=-2;i<W/8+2;i++){const x=i*8+(j%2)*4,y=FY+j*4;const a=(i+j)%2;hR(c,T.fl[a],x,y,8,4);hR(c,T.flS,x,y,1,4);if(a)hR(c,T.flS,x,y+3,8,1);else hR(c,shade(T.fl[0],.08),x+1,y,7,1);}}
  else{for(let r=0,y=FY;y<HH;r++,y+=5){hR(c,r%2?T.fl[1]:T.fl[0],0,y,W,5);hR(c,T.flS,0,y,W,1);const o=(r*13)%30;for(let x=o;x<W;x+=30)hR(c,T.flS,x,y+1,1,4);}}
  hallFine(c,L,T);
  hR(c,'rgba(20,12,6,.32)',0,FY,W,2);hR(c,'rgba(20,12,6,.14)',0,FY+2,W,3);
  // 入口
  hR(c,T.door,5,46,24,64);hR(c,shade(T.door,.2),5,46,24,2);hR(c,'#17110D',8,50,18,60);
  for(let k=0;k<6;k++)hR(c,`rgba(255,236,200,${.03+k*.025})`,8,80+k*5,18,5);
  hallDoorFine(c,T);
  if(yrCny())hallCny(c);
  if(hallWet()){
    // 濕腳印從門口往裡面走，傘都插在門邊的傘桶裡
    [[14,112],[18,115],[13,118],[19,121],[15,124],[22,127],[17,130],[25,133]].forEach(([a,b],k)=>{c.fillStyle=`rgba(40,60,80,${.22-k*.022})`;c.fillRect(a,b,3,2);});
    hR(c,'rgba(40,60,80,.12)',6,110,22,3);
    const ux=31,uy=116;[['#C2453A',1,-14],['#2F5D7C',4,-16],['#3E8C5A',6,-13]].forEach(([col,dx,h])=>{hR(c,'#2B2420',ux+dx,uy+h,1,2);hR(c,'#2B2420',ux+dx+1,uy+h-1,1,1);hR(c,col,ux+dx-1,uy+h+2,3,-h-6);hR(c,shade(col,-.25),ux+dx+1,uy+h+2,1,-h-6);});
    hR(c,'rgba(0,0,0,.25)',ux-1,uy,10,2);hR(c,L.T===1?'#7A6A58':T.post,ux,uy-9,8,9);hR(c,L.T===1?'#9A8A74':T.postH,ux,uy-9,8,1);hR(c,shade(L.T===1?'#7A6A58':T.post,-.25),ux+7,uy-8,1,8);hR(c,'rgba(120,160,200,.35)',ux+1,uy-1,6,1);
  }
  if(L.T===1){hR(c,'#3C8C5A',11,38,12,6);hR(c,'#F4EEE2',13,40,6,1);hR(c,'#F4EEE2',18,39,1,3);}
  else{hR(c,T.rail,9,37,16,7);hR(c,T.railH,9,37,16,1);hR(c,shade(T.rail,-.35),11,40,12,1);}
  // 星級牌
  const sx=33,sy=40;hR(c,shade(T.rail,-.3),sx,sy,5*6+3,9);hR(c,T.plate,sx+1,sy+1,5*6+1,7);
  hallKeepsakes(c,T);
  hallStars(c,T,sx,sy);
  // 牆上的裝飾：每兩個展示櫃上面掛一件；特展期間中間掛布條
  const ex=hallExOn(),decoT=['strata','map','print','logo'];let dk=0;
  const spots=[];for(let k=0;k<L.wall.length;k+=2){const a=L.wall[k],b=L.wall[k+1];spots.push(Math.round(b?(a.x+b.x+26)/2:a.x+13));}
  if(!spots.length)spots.push(Math.round(W/2));
  const bannerX=ex?Math.round(W/2):-999;
  const SRC0=hallSrc();if(SRC0.wing)hallWingDeco(c,T,L,SRC0);else spots.forEach(cx=>{if(Math.abs(cx-bannerX)<50)return;const t=decoT[dk++%decoT.length];hallDeco(c,T,L,t,cx);hallDecoFine(c,T,L,t,cx);});
  if(ex)hallBanner(c,T,ex,bannerX);
  // 投射燈、光束、地上的光
  const lights=L.wall.map(o=>({x:o.x+13,y1:HCASE_B,w:13})).concat(L.plats.map(p=>({x:p.x+PW/2,y1:HPLAT_B-4,w:44})));
  c.save();c.globalCompositeOperation='lighter';
  lights.forEach(l=>{const[r,g,b]=T.lit;const gr=c.createLinearGradient(0,12,0,l.y1);gr.addColorStop(0,`rgba(${r},${g},${b},${T.litA*1.6})`);gr.addColorStop(1,`rgba(${r},${g},${b},${T.litA*.5})`);
    c.fillStyle=gr;c.beginPath();c.moveTo(l.x-2,12);c.lineTo(l.x+2,12);c.lineTo(l.x+l.w,l.y1);c.lineTo(l.x-l.w,l.y1);c.closePath();c.fill();
    c.fillStyle=`rgba(${r},${g},${b},${T.litA*1.3})`;c.beginPath();c.ellipse(l.x,l.y1+3,l.w+2,3,0,0,6.283);c.fill();});
  c.restore();
  lights.forEach(l=>hallLamp(c,T,l.x));
  // 牆上的展示櫃
  L.wall.forEach(o=>{const it=SRC0.cases[o.ci];hallDrawCase(c,T,o.x,it,hallInEx(it));if(!it&&SRC0.ghost)hallGhost(c,o.x,SRC0.ghost[o.ci]);});
}
function hallDeco(c,T,L,t,cx){
  const fr=L.T===1?'#4A3A2C':T.frame,frH=L.T===1?'#6A5642':T.frameH;
  if(t==='strata'){const x=cx-9,y=34;hR(c,'rgba(0,0,0,.25)',x+1,y+1,18,28);hR(c,fr,x,y,18,28);hR(c,frH,x,y,18,1);hR(c,'#F4EEE2',x+1,y+1,16,26);
    [['#9C9486',3],['#C7A060',4],['#8D8272',3],['#D9D3C0',4],['#A08C6A',3],['#6E6A60',4],['#C7A060',3]].reduce((yy,[col,h])=>{hR(c,col,x+3,yy,12,h);return yy+h;},y+3);hR(c,'#CFC3AB',x+3,y+24,8,1);}
  else if(t==='map'){const x=cx-14,y=36;hR(c,'rgba(0,0,0,.25)',x+1,y+1,28,20);hR(c,fr,x,y,28,20);hR(c,frH,x,y,28,1);hR(c,'#F4EEE2',x+1,y+1,26,18);
    const P=[['#E8C76A',3,3,7,5],['#D98E5A',9,3,6,8],['#9CC07A',15,3,8,6],['#7FB0C8',4,8,5,7],['#B48AC8',15,9,8,6],['#A96E46',9,11,6,5],['#79955F',3,14,5,3]];P.forEach(([col,a,b,w,h])=>hR(c,col,x+a,y+b,w,h));hL(c,'#2B2420',x+3,y+12,x+22,y+6);}
  else if(t==='print'){const x=cx-11,y=34;hR(c,'rgba(0,0,0,.25)',x+1,y+1,22,24);hR(c,fr,x,y,22,24);hR(c,frH,x,y,22,1);hR(c,L.T===1?'#EDE5D2':'#1F1A18',x+1,y+1,20,22);const d=SPEC.ammonite;c.drawImage(specArt(d.g,d.fg,d.hi),x+3,y+3);hR(c,L.T===1?'#B9AC92':'#8C7A5A',x+5,y+20,12,1);}
  else if(t==='logo'){const x=cx-12,y=30;hR(c,T.rail,x-1,y-1,26,1);const cl=L.T===1?'#2F5D7C':L.T===2?'#7A1E1E':'#1E3A52';hR(c,cl,x,y,24,30);hR(c,shade(cl,.15),x,y,24,1);hR(c,shade(cl,-.2),x+23,y+1,1,29);
    for(let k=0;k<24;k+=2)hR(c,cl,x+k,y+30,1,2);if(L.T>1)hR(c,T.rail,x,y+28,24,1);const h=upiCanvas('hammer');if(h)c.drawImage(h,x+4,y+5);}
}
function hallBanner(c,T,e,cx){
  const tx=hallText(e.name,L2C(T),12),w=Math.max(tx.width+14,60),x=hq(cx-w/2),y=14;
  hR(c,shade(T.rail,-.3),x-2,y,w+4,1);hR(c,'#7A1E1E',x,y+1,w,22);hR(c,'#9E2F2F',x,y+1,w,1);hR(c,'#5A1515',x,y+22,w,1);
  hR(c,T.rail||'#C9A24A',x+2,y+3,w-4,1);hR(c,T.rail||'#C9A24A',x+2,y+20,w-4,1);
  const sub=hallText('特展',L2C(T),12);c.drawImage(tx,hq(cx-tx.width/2),y+5.5);
  for(let k=0;k<w;k+=3)hR(c,'#7A1E1E',x+k,y+23,2,2);
  hR(c,'#F2C94C',x+3,y+10,2,2);hR(c,'#F2C94C',x+w-5,y+10,2,2);void sub;
}
const L2C=T=>'#F6E7B4',L2D=T=>!!T.trim;
function hallGlow(c,cx,cy,rx,ry){[[1,'rgba(255,226,170,.14)'],[.75,'rgba(255,226,170,.16)'],[.5,'rgba(255,236,200,.18)']].forEach(([k,col])=>{const w=Math.round(rx*k),h=Math.round(ry*k);hR(c,col,cx-w,cy-h+1,w*2,h*2-2);hR(c,col,cx-w+1,cy-h,w*2-2,h*2);});}

/* ---------- 會動的東西：大型展台、紅龍、獨立展示櫃、長椅、盆栽、人 ---------- */
function hallDrawPlat(c,T,p){
  if(hallArtOn())return haPlat(c,T,p);
  const it=hallSrc().plat[p.pi],x=p.x,B=HPLAT_B;
  c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(x+PW/2,B,PW/2+4,3,0,0,6.283);c.fill();
  hR(c,T.dais,x,B-7,PW,7);hR(c,T.daisH,x,B-7,PW,1);hR(c,T.daisD,x,B-1,PW,1);hR(c,shade(T.dais,-.12),x,B-5,PW,4);if(T.trim)hR(c,T.trim,x,B-6,PW,1);
  hQ(c,shade(T.daisH,.2),x,B-7,PW,.5);hQ(c,shade(T.dais,-.25),x,B-2,PW,.5);hQ(c,shade(T.daisH,.1),x,B-7,.5,6);hQ(c,shade(T.daisD,-.2),x+PW-.5,B-7,.5,6);if(T.trim)hQ(c,shade(T.trim,.35),x,B-6,PW,.5);
  if(it&&BIGART[it.id]){const a=bigArtCanvas(it.id);c.drawImage(a,x+Math.round((PW-arW(a))/2),B-7-arH(a));}
  else if(!it){hR(c,shade(T.dais,.1),x+PW/2-8,B-9,16,2);}
  // 說明牌
  hR(c,'#3A2E26',x+PW+4,B-10,1,10);hR(c,T.plate,x+PW+1,B-15,8,6);hQ(c,shade(T.plate,.25),x+PW+1,B-15,8,.5);hQ(c,shade(T.plate,-.42),x+PW+2,B-13.5,5,.5);hQ(c,shade(T.plate,-.25),x+PW+2,B-12.5,6,.5);hQ(c,shade(T.plate,-.25),x+PW+2,B-11.5,4,.5);
}
// 紅龍、長椅、盆栽：V80 改成半格的細節，放在 V80 共用模組（mod_hall2）

/* ---------- 尺寸 ---------- */
function hallNeedW(){const SRC=hallSrc(),n=SRC.wing?Math.min(7,SRC.cases.length):SRC.cases.length,np=SRC.plat.length;return clamp(Math.max(70+n*30,np?96+np*(PW+34):0),220,640);}
function hallFit(){
  const w=HALL.wrap;if(!w)return false;const cw=w.clientWidth;if(!cw)return false;const dpr=window.devicePixelRatio||1,dev=cw*dpr;
  const maxCssH=Math.min(innerHeight*.5,460);let s=Math.max(1,Math.floor(dev/220));
  while(s>1&&HH*s/dpr>maxCssH)s--;s=arFixS(s,dpr);
  let W=Math.min(640,Math.floor(dev/s)),fill=false;const need=hallNeedW();
  // 放不下全部展品時，改用比較小的整數倍數把畫面變寬；一定要整數倍，不然像素會一格寬一格窄（人會大小眼）
  if(W<need){const s2=arFixS(Math.floor(dev/need),dpr);if(s2>=1){s=s2;W=Math.floor(dev/s);}else{W=need;s=1;fill=true;}}
  if(W!==HALL.W||s!==HALL.s||fill!==HALL.fill){HALL.W=W;HALL.s=s;HALL.fill=fill;HALL.cv.width=W*s;HALL.cv.height=HH*s;
    if(fill){HALL.cv.style.width='100%';HALL.cv.style.height='auto';HALL.cv.style.imageRendering='auto';}else{HALL.cv.style.width=(W*s/dpr)+'px';HALL.cv.style.height=(HH*s/dpr)+'px';HALL.cv.style.imageRendering='';}
    HALL.off.width=W*AR3;HALL.off.height=HH*AR3;HALL.bg.width=W*AR3;HALL.bg.height=HH*AR3;HALL.g=arCtx(HALL.off,AR3);HALL.key='';HALL.cx.imageSmoothingEnabled=s%AR3>0;HALL.cx.imageSmoothingQuality='medium';}
  return true;
}
function hallKey(){return [HALL.room,hallRoomKey(),HALL.W,S.star,hallWet(),S.cases.map(c=>c?c.id+c.st+c.cert:'-').join(','),(S.plat||[]).map(p=>p?p.id:'-').join(','),S.ex&&S.ex.st==='on'?S.ex.id:'',document.fonts&&document.fonts.status].join('|');}
function hallRebuild(){
  const k=hallKey();if(k===HALL.key&&HALL.lay)return;
  const keepW=HALL.lay&&HALL.lay.W===HALL.W;HALL.key=k;HALL.lay=hallLayout(HALL.W);HALL.nav=hallNav(HALL.lay);hallBg(HALL.lay);
  if(!keepW)HALL.ppl=HALL.ppl.filter(p=>p.staff);
  HALL.ppl.forEach(p=>{if(p.staff)return;if(p.goal){p.path=navPath(HALL.nav,{x:p.x,y:p.y},p.goal);} });
  HALL.motes=[];HALL.lay.wall.concat(HALL.lay.plats.map(p=>({x:p.x+PW/2-13,big:true}))).forEach(o=>{for(let k=0;k<2;k++)HALL.motes.push({cx:o.x+13,w:o.big?24:10,x:o.x+13+(rnd()*2-1)*6,y:20+rnd()*70,v:2+rnd()*2.5,ph:rnd()*6});});
  hallGuard();
}
const hallDirty=()=>{HALL.key='';};

/* ---------- 展品清單和看展的位置 ---------- */
function hallExhibits(){
  const L=HALL.lay,out=[],SRC=hallSrc();if(!L)return out;
  L.wall.forEach(o=>{const it=SRC.cases[o.ci];if(it&&(it.st==='ok'||it.st==='frag'))out.push({type:'case',ci:o.ci,it,x:o.x+13,spot:()=>({x:o.x+13+rint(-7,7),y:rint(117,124)})});});
  L.vit.forEach(o=>{const it=SRC.cases[o.ci];if(it&&(it.st==='ok'||it.st==='frag'))out.push({type:'vit',ci:o.ci,it,x:o.x+11,spot:()=>({x:o.x+11+rint(-6,6),y:rint(162,165)})});});
  L.plats.forEach(p=>{const it=SRC.plat[p.pi];if(it)out.push({type:'big',pi:p.pi,it,x:p.x+PW/2,spot:()=>({x:p.x+PW/2+rint(-PW/2+4,PW/2-4),y:rint(150,160)})});});
  return out;
}
function hallWeight(e,kind){
  let w=Math.max(.3,appealOf(e.it));const d=SPEC[e.it.id],vk=d.vk;
  if(e.type==='big')w*=1.6;
  if(['kid','student','you'].includes(kind)&&(e.type==='big'||['dino','sharktooth','crab','tri','fish'].includes(vk)))w*=2;
  if(kind==='old'&&(d.cat!=='化石'||['jade','rosestone'].includes(vk)))w*=1.8;
  if(kind==='prof'&&e.it.fake&&e.it.cert!=='fake')w*=6;
  if(kind==='collector')w*=1+(d.val||0)/20000;
  return w;
}
function hallPlan(kind,n){
  const ex=hallExhibits();if(!ex.length)return[];const out=[],pool=ex.slice();
  for(let k=0;k<n&&pool.length;k++){const ws=pool.map(e=>hallWeight(e,kind)),tot=ws.reduce((a,b)=>a+b,0);let r=rnd()*tot,i=0;for(;i<pool.length-1;i++){r-=ws[i];if(r<0)break;}out.push(pool.splice(i,1)[0]);}
  return out.sort((a,b)=>a.x-b.x);
}

/* ---------- 訪客 ---------- */
// 逛的速度（每秒幾個單位）：慢慢逛，每個人的步調都不同（Wei 2026/12/30：「走路還需要放慢」「每一個人逛的速度都不一樣」）
const PPACE={me:11,adult:12.5,tourist:11.5,kid:16,student:14.5,you:16,old:8.5,prof:9,teacher:12.5,collector:10.5,reporter:13.5};
const pplPace=(kind,cane)=>(cane?6.5:PPACE[kind]||12)*(.72+rnd()*.56);
function hallSpawn(kind,o){
  if(!HALL.lay||!HALL.nav||hallShut())return null;
  const P=pplMake(kind,o&&o.npc),p=Object.assign({P,kind,x:17,y:110,dir:0,st:'walk',t:0,anim:0,path:[],goal:null,todo:[],bub:null,bt:0,delay:0,id:rnd()},o||{});
  p.speed=pplPace(o&&o.npc==='you'?'you':kind,P.acc.includes('cane'));
  if(!p.todo.length&&!p.wait)p.todo=hallPlan(kind,['kid','student'].includes(kind)?rint(2,4):rint(1,3));
  p.path=[{x:17,y:116}];p.goal={x:17,y:116,enter:true};
  HALL.ppl.push(p);return p;
}
function hallNext(p){
  if(p.wait&&!p.done){const t=p.todo[0];if(t){const sp=navNear(HALL.nav,t.x+(p.side||-10),t.type==='case'?120:t.type==='vit'?164:154);p.goal=Object.assign(sp,{t,stay:true});p.path=navPath(HALL.nav,{x:p.x,y:p.y},p.goal);p.st='walk';return;}}
  const t=p.todo.shift();
  if(!t){const ex={x:HALL.W+14,y:rint(118,126),exit:true};p.goal=ex;p.path=navPath(HALL.nav,{x:p.x,y:p.y},{x:HALL.W-3,y:ex.y}).concat([ex]);p.st='walk';return;}
  let sp=t.spot();if(p.slot!=null){sp.x=t.x+((p.slot%6)-2.5)*7;sp.y=(t.type==='case'?118:t.type==='vit'?163:151)+Math.floor(p.slot/6)*5;}
  sp=navNear(HALL.nav,clamp(sp.x,4,HALL.W-4),sp.y);p.goal=Object.assign(sp,{t});p.path=navPath(HALL.nav,{x:p.x,y:p.y},p.goal);p.st='walk';
}
function hallReact(p,t){
  const it=t.it,d=SPEC[it.id],tier=tierOf(it.id),kid=['kid','student','you'].includes(p.kind);
  if(it.cert==='fake')return pick(['q','dots']);
  if(it.fake&&it.cert!=='fake'&&(p.kind==='prof'||p.kind==='collector'))return 'q';
  if(t.type==='big'||tier>=4||appealOf(it)>=5)return pick(kid?['bang','star','heart','bang']:['star','heart','bang']);
  if(kid)return pick(['bang','heart','star','q','bang']);
  if(p.kind==='old')return pick(['heart','dots','note','heart']);
  if(d.cat!=='化石')return pick(['heart','star','note','dots']);
  return pick(['bang','heart','q','dots','note']);
}
function hallUpdate(dt){
  const N=HALL.nav;if(!N)return;
  if(!HALL.cer&&HALL.room!=='main'&&S.coll&&S.coll.cer[HALL.room]&&!dayOpen)hallCerStart(HALL.room);hallCerStep(dt);
  for(const p of HALL.ppl){
    if(p.staff){p.t+=dt;if(p.t>p.turn){p.t=0;p.turn=3+rnd()*5;p.dir=pick([-1,0,0,1]);}continue;}
    if(p.delay>0){p.delay-=dt;continue;}
    p.t+=dt;
    if(p.st==='walk'){
      const g=p.path[0];if(!g){p.st='idle';continue;}
      const dx=g.x-p.x,dy=g.y-p.y,d=Math.hypot(dx,dy),v=p.speed*dt;
      if(d<=v){p.x=g.x;p.y=g.y;p.path.shift();
        if(!p.path.length){
          if(p.goal&&p.goal.exit){p.gone=true;continue;}
          if(p.goal&&p.goal.enter){hallNext(p);continue;}
          if(p.goal&&p.goal.t){p.st='look';p.t=0;p.look=(p.goal.t.type==='big'?3.5:2)+rnd()*2.5+(p.goal.stay?999:0);p.react=hallReact(p,p.goal.t);p.bub=null;p.shot=false;continue;}
          p.st='idle';continue;}
      }else{p.x+=dx/d*v;p.y+=dy/d*v;}
      p.dir=Math.abs(dx)>1.5?Math.sign(dx):0;p.anim+=dt;
    }else if(p.st==='look'){
      if(!p.bub&&p.t>.5){p.bub=p.react;p.bt=0;hallSay(p,p.goal.t);}
      if(p.bub&&p.bub!=='done'){p.bt+=dt;if(p.bt>1.8)p.bub='done';}
      if(!p.shot&&p.P.acc.includes('camera')&&p.t>1.1){p.shot=true;HALL.flash.push({x:Math.round(p.x),y:Math.round(p.y)-p.P.h+12,t:.18});}
      if(p.wait){if(!p.done&&p.t>2.5&&!offerPending()){p.done=true;p.look=0;p.todo=[];p.carry=!!(S.ev&&S.ev.sold);}else if(!p.done){if(p.bt>1.8){p.bub='dots';p.bt=0;}continue;}}
      if(p.t>p.look){p.bub=null;hallNext(p);}
    }else if(p.st==='idle'){if(p.t>1){p.t=0;hallNext(p);}}
  }
  HALL.ppl=HALL.ppl.filter(p=>!p.gone);
  HALL.flash=HALL.flash.filter(f=>(f.t-=dt)>0);
  HALL.motes.forEach(m=>{m.y-=m.v*dt;m.ph+=dt*2;m.x+=Math.sin(m.ph*.7)*dt*1.5;if(m.y<16){m.y=104;m.x=m.cx+(rnd()*2-1)*m.w*.5;}});
  if(HALL.tw&&(HALL.tw.t-=dt)<-2.5-rnd()*4){const o=HALL.lay.wall.length?pick(HALL.lay.wall):null;HALL.tw=o?{t:.45,x:o.x+rint(4,21),y:rint(76,94)}:{t:-1};}
  if(!HALL.tw)HALL.tw={t:-1};
}

/* ---------- 對話框和說明文字 ---------- */
const HICON={heart:[".rr.rr.","rrrrrrr","rrrrrrr",".rrrrr.","..rrr..","...r..."],bang:["...o...","...o...","...o...","...o...",".......","...o..."],
  star:["...y...","..yyy..","yyyyyyy",".yyyyy.",".yy.yy.","y.....y"],q:["..bbb..",".b...b.",".....b.","...bb..",".......","...b..."],
  note:["...ggg.","...g.g.","...g.g.",".ggg.g.","gggg...",".gg...."],dots:[".......",".......",".......","k.k.k..",".......","......."]};
const HICOL={r:'#E0505A',o:'#E0782E',y:'#E8B83A',b:'#4F86C6',g:'#5E8A3A',k:'#5C5650'},HBUB={};
function hallBubble(n){if(HBUB[n])return HBUB[n];const c=cvs(11,11),x=c.getContext('2d');
  hR(x,'#2B2420',1,0,9,1);hR(x,'#2B2420',1,8,9,1);hR(x,'#2B2420',0,1,1,7);hR(x,'#2B2420',10,1,1,7);hR(x,'#FFFFFF',1,1,9,7);hR(x,'#FFFFFF',3,8,2,1);hR(x,'#2B2420',2,9,1,1);hR(x,'#2B2420',3,10,1,1);hR(x,'#2B2420',4,9,1,1);
  HICON[n].forEach((r,y)=>[...r].forEach((ch,i)=>{if(ch!=='.')hR(x,HICOL[ch],2+i,1+y,1,1);}));return HBUB[n]=c;}
function hallWho(p){
  const P=p.P;
  if(p.npc)return NPC[p.npc].name;
  if(p.kind==='student')return pick(['一個戴黃帽子的小學生','校外教學的小朋友','一個小學生']);
  if(p.kind==='teacher')return '帶隊的老師';
  if(p.kind==='reporter')return '地方報的記者';
  if(p.kind==='collector')return '那位收藏家';
  if(p.kind==='prof')return '一位白髮的先生';
  if(p.kind==='kid')return P.legs==='dress'||P.hs==='tails'?pick(['一個小女生','一個綁馬尾的小妹妹','一個小朋友']):pick(['一個小男生','一個小朋友','一個小弟弟']);
  if(p.kind==='old')return P.legs==='skirt'||P.hs==='bun'?pick(['一位阿嬤','一位奶奶']):pick(['一位阿伯','一位阿公','一位老先生']);
  if(p.kind==='tourist')return pick(['一位背著背包的遊客','一位觀光客','一位外地來的遊客']);
  if(P.body==='suit')return pick(['一位穿西裝的先生','一位上班族']);
  if(P.legs==='skirt'||P.hs==='bun'||P.hs==='long')return pick(['一位小姐','一位阿姨','一位媽媽','一位大學生']);
  return pick(['一位訪客','一位先生','一位大學生','一位爸爸','一位上班族']);
}
function hallSay(p,t){
  const it=t.it,d=SPEC[it.id],now_=performance.now();
  let pri=0,line=null;const n=`<b>${dispName(it)}</b>`,who=hallWho(p);
  if(p.npc&&NPC_HALL[p.npc]){line=pick(NPC_HALL[p.npc]).replace('{n}',n);pri=2;}
  else if(it.fake&&it.cert!=='fake'&&(p.kind==='prof'||p.kind==='collector')){line=pick(HL_SUS).replace('{who}',who).replace('{n}',n);pri=3;}
  else if(it.cert==='fake')line=pick(HL_FAKE).replace('{who}',who).replace('{n}',n);
  else{
    const k=['kid','student','you'].includes(p.kind)?'kid':p.kind==='old'||p.kind==='prof'?'old':p.kind==='teacher'?'teacher':p.kind==='reporter'?'press':p.kind==='collector'?'collector':p.kind==='tourist'?'tourist':'adult';
    const pools=[HL_GEN[k]||HL_GEN.adult];if(d.vk&&HL_VK[d.vk]&&rnd()<.6)pools.unshift(HL_VK[d.vk]);if(t.type==='big'&&rnd()<.7)pools.unshift(HL_BIG);
    if(it.st==='frag'&&rnd()<.5)pools.unshift(HL_FRAG);if(it.q>=90&&rnd()<.4)pools.unshift(HL_FINE);if(it.holo)pools.unshift(HL_HOLO);
    if(hallInEx(it)&&rnd()<.4)pools.unshift(HL_EX);
    if(hallWet()&&rnd()<.22)pools.unshift(HL_RAIN);
    line=pick(pools[0]).replace('{who}',who).replace('{n}',n).replace('{e}',hallExOn()?hallExOn().name:'');
    pri=t.type==='big'?1:0;
  }
  if(!line)return;
  if(pri<HALL.capPri&&now_-HALL.capAt<6000)return;
  if(now_-HALL.capAt<3200&&pri<=HALL.capPri)return;
  HALL.capAt=now_;HALL.capPri=pri;E.visitor.innerHTML=line;
}

/* ---------- 畫人 ---------- */
function hallDrawP(c,p){
  if(p.delay>0)return;
  const P=p.P,x=Math.round(p.x),y=Math.round(p.y),walk=p.st==='walk';
  const fi=walk?[0,1,2,1][Math.floor(p.anim*(p.speed||12)*4/9)%4]:1,im=P.me?pplMeCel(p):p.st==='look'?P.back:P.fr[walk?p.dir:(p.staff?p.dir:0)][fi];
  const iw=arW(im),ih=arH(im),bob=!P.me&&walk&&fi!==1?1:0,top=y-ih+1-bob,left=x-Math.floor(iw/2);
  c.fillStyle='rgba(0,0,0,.22)';c.fillRect(left+2,y,iw-4,1);c.fillRect(left+3,y+1,iw-6,1);
  c.drawImage(im,left,top);
  const hand=top+(P.me?19:P.kid?13:17),rx=left+iw-2,lx=left+1;
  if(P.acc.includes('cane')){hR(c,'#6B4A2E',lx-1,hand,1,y-hand+1);hR(c,'#6B4A2E',lx-1,hand,2,1);}
  if(P.acc.includes('flag')){hR(c,'#6A4C35',rx,top-6,1,hand-top+7);hR(c,'#E0505A',rx+1,top-6,6,3);hR(c,'#E0505A',rx+1,top-3,4,1);hR(c,'#F4EEE2',rx+3,top-5,1,1);}
  const hid=P.me&&im!==P.back&&P.wk.b.includes(im),fx=P.me&&P.wk[1].includes(im)?3:P.me&&P.wk[-1].includes(im)?-3:0;   // 館長背對著走：東西被身體擋住；側面走：東西在身體前面
  if(hid);else if(p.carryIt)c.drawImage(p.carryIt,x-4+fx,hand-4);
  else if(p.carry){const nb=Math.max(1,Math.min(3,p.carryN||1));for(let k=0;k<nb;k++){const yy=hand-1-k*5,bx=x-4+fx;if(P.me){c.fillStyle='#2B1A18';c.fillRect(bx-.5,yy-.5,9,7);}hR(c,'#9C7A4A',bx,yy,8,6);hR(c,'#B8935E',bx,yy,8,1);hR(c,'#6E5232',bx+4,yy+1,1,5);}}
  if(p.bub&&p.bub!=='done'){const k=hallBubble(p.bub),pop=p.bt<.12?1:0;c.drawImage(k,x-2,top-11+pop);}
}
function hallDraw(){
  const L=HALL.lay,g=HALL.g,T=hallTheme(L),SC2=hallSrc();g.setTransform(AR3,0,0,AR3,0,0);g.imageSmoothingEnabled=false;g.clearRect(0,0,HALL.W,HH);g.drawImage(HALL.bg,0,0,HALL.W,HH);
  HALL.motes.forEach(m=>{g.fillStyle=`rgba(255,246,222,${.3+.25*Math.sin(m.ph)})`;g.fillRect(Math.round(m.x),Math.round(m.y),1,1);});
  const tw=HALL.tw;if(tw&&tw.t>0){hR(g,'#FFFFFF',tw.x,tw.y,1,1);if(tw.t>.2){hR(g,'#FFFFFF',tw.x-1,tw.y,3,1);hR(g,'#FFFFFF',tw.x,tw.y-1,1,3);}}
  const items=[];
  L.plats.forEach(p=>{items.push({y:HPLAT_B,d:()=>hallDrawPlat(g,T,p)});items.push({y:HROPE_B,d:()=>hallDrawRope(g,T,p)});});
  L.vit.forEach(v=>items.push({y:HVIT_B,d:()=>{const it=SC2.cases[v.ci];hallDrawVit(g,T,v.x,it,hallInEx(it));}}));
  if(L.bench)items.push({y:156,d:()=>hallDrawBench(g,T,L.bench)});
  items.push({y:117,d:()=>hallDrawPlant(g,T,L)});
  HALL.ppl.forEach(p=>items.push({y:p.y+.5,d:()=>hallDrawP(g,p)}));
  items.sort((a,b)=>a.y-b.y).forEach(o=>o.d());
  HALL.flash.forEach(f=>{const r=f.t>.1?3:2;g.fillStyle=`rgba(255,255,255,${Math.min(1,f.t*6)})`;g.fillRect(f.x-r,f.y,r*2+1,1);g.fillRect(f.x,f.y-r,1,r*2+1);g.fillRect(f.x-1,f.y-1,3,3);});
  if(hallArtOn())haFront(g,L);
  hallCerDraw(g);
  // 傍晚的光線偏暖
  const pr=S?dayProg():0;if(pr>.75){g.fillStyle=`rgba(255,150,70,${Math.min(.12,(pr-.75)*.5)})`;g.fillRect(0,0,HALL.W,HH);}
  HALL.cx.clearRect(0,0,HALL.cv.width,HALL.cv.height);HALL.cx.drawImage(HALL.off,0,0,HALL.W*HALL.s,HH*HALL.s);
  const inside=HALL.ppl.filter(p=>!p.staff&&p.delay<=0).length;const tx=`館內 ${inside} 人 · 今天 ${S.todayV} 位訪客`;if(HALL.nEl&&HALL.nEl.textContent!==tx)HALL.nEl.textContent=tx;
}
function hallLoop(ts){
  HALL.raf=0;if(!HALL.on||!S)return;
  const dt=Math.min(.05,(ts-(HALL.last||ts))/1000);HALL.last=ts;
  if(hallFit()){hallRebuild();if(!S.pausedAt&&!dayOpen&&!document.hidden)hallUpdate(dt);hallDraw();}
  HALL.raf=requestAnimationFrame(hallLoop);
}

