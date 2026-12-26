/* ================= 市集：Gemini 重繪的圖 =================
   建國假日玉市和曼德勒玉石市場換成點陣圖（圖在 assets/48c，原始流程在 art/scenes/market-tw、market-mm）。
   由 mkBgTw、mkBgMm 開頭的 mkArtOn() 切換；圖還沒載入時用原本的畫法。攤位、走道、攤販的座標都不變，只換畫面。圖的一個像素＝半格。
   分層由遠到近：空場地（含遠景）→ 橋墩、柱子 → 攤架、遮陽 → 攤販 → 桌子和貨 → 凳子 → 客人。 */
const MKART={};
function mkArtLoad(key,src){
  const A=MKART[key]={im:{},ok:false},ks=Object.keys(src);let n=0;
  ks.forEach(k=>{const i=new Image();i.onload=()=>{const c=cvs(i.width,i.height);c.getContext('2d').drawImage(i,0,0);A.im[k]=arCv(c);if(++n===ks.length){A.ok=true;if(SC.market)SC.market.bgKey='';}};i.src=src[k];});
}
mkArtLoad('tw',ART_MKTW);mkArtLoad('mm',ART_MKMM);
const mkArtOn=k=>MKART[k].ok;
const maStand=(c,i,cx,b)=>c.drawImage(i,hq(cx-arW(i)/2),hq(b-arH(i)));   // 底邊中間對齊
const maHang=(c,i,cx,y)=>c.drawImage(i,hq(cx-arW(i)/2),hq(y));             // 上邊中間對齊
// 空場地：左右鏡射接下去；從畫面中間往兩邊鋪，窄的手機看到的是圖的正中央
function maPlate(c,R,W,H){
  const w=arW(R),x0=Math.round((W-w)/2),k0=-Math.ceil(x0/w);
  for(let k=k0,x=x0+k0*w;x<W;x+=w,k++){if(k%2){c.save();c.translate(x+w,0);c.scale(-1,1);c.drawImage(R,0,0,w,H);c.restore();}else c.drawImage(R,x,0,w,H);}
}
const maShadow=(c,cx,y,rx)=>haPool(c,cx,y,rx,2,'14,16,20',.1);
/* ---------- 建國假日玉市 ---------- */
const MA_SIGN=['玉','翡翠','手鐲','原石','玉石','藍玉髓'];
const MA_BAN=31;   // 布條上的字，上緣的高度
// 遠處的人：很小、比較淡，兩排錯開站在攤位後面；後排先畫
function maCrowd(c,key,W,y,al){const I=MKART[key].im,g=Object.keys(I).filter(k=>/^p\d/.test(k)).map(k=>I[k]);if(!g.length)return;
  for(let row=0;row<2;row++){c.save();c.globalAlpha=al-(1-row)*.2;for(let x=2-row*5,k=row*31;x<W;k++){const i=g[Math.floor(hHash(k,53+S.day)*g.length)];maStand(c,i,x+arW(i)/2,y-3+row*3+hHash(k,57));x+=arW(i)+1+(hHash(k,54)<.3?14:2)*hHash(k,58);}c.restore();}}
// 攤販站的位置照桌上的東西錯開，臉不會被檯燈、秤、大石頭擋住
function mkTwArt(o,b,f,r,open){
  const W=o.W,H=o.H,I=MKART.tw.im,F=85,pil=[Math.round(W*.04)+7,Math.round(W*.5),Math.round(W*.96)-7];
  maPlate(b,I.room,W,H);
  if(open){
    // 遠處的攤位和人
    const far=[I.far1,I.far2].filter(Boolean);if(far.length)for(let x=-6,k=0;x<W;k++){const i=far[k%far.length];b.drawImage(i,hq(x),hq(74-arH(i)));x+=arW(i)+3;}
    for(let x=0;x<W;x+=.5){const y=47+Math.sin((x%36)/36*Math.PI)*3;hQ(b,'rgba(24,32,38,.8)',x,hq(y),.5,.5);if(x%6===3){haPool(b,x,y+1,2.5,2.5,'255,206,120',.1);hQ(b,'#FFE2A0',x-.5,hq(y)+.5,1,1);}}   // 一串小燈泡
    maCrowd(b,'tw',W,77,.9);}
  pil.forEach(x=>{maShadow(b,x,83,11);maStand(b,I.pier,x,83);});
  if(!open){mkTwLotArt(o,b,f,r,pil);return;}
  const sw=58,n=Math.max(2,Math.floor((W-8)/(sw+6))),x0=Math.round((W-(n*sw+(n-1)*6))/2);
  for(let i=0;i<n;i++){
    const x=x0+i*(sw+6),cx=x+sw/2;
    maHang(b,I.tube,cx,0);const ty=arH(I.tube);
    haCone(b,cx,ty,66,9,26,'240,246,220',.13);haPool(b,cx,F+4,30,6,'240,236,200',.03);
    maStand(b,I.frame,cx,F-3);
    const t=hallText(MA_SIGN[(i+S.day)%MA_SIGN.length],'#F6DC98',12);b.drawImage(t,Math.round(cx-t.width/2),MA_BAN);
    maShadow(f,cx,F,29);maStand(f,I['table'+(i%4+1)],cx,F);
    if(i%2)maStand(f,I.stool,x-3,F+2);else maStand(f,I.stool2,x+sw+3,F+2);
    o.lay.stalls.push({x,w:sw,cx,vx:Math.round(cx+[3,0,-13,5][i%4]),vy:66});
  }
}
// 平日：停車場。車停在格子裡，颱風天車少；橋墩前面不停車
function mkTwLotArt(o,b,f,r,pil){
  const W=o.W,I=MKART.tw.im,wet=WX[S.wx]&&WX[S.wx].mkClosed,cars=['car_white','car_silver','car_navy','car_red','truck'],sw=36,n=Math.floor((W-6)/sw),x0=(W-n*sw)/2;
  // 停車格的白線：越前面越散開，有點磨掉
  for(let i=0;i<=n;i++)for(let y=76;y<90;y+=.5){const x=x0+i*sw;if(hHash(i*7+y,3)>.12)hQ(b,'rgba(222,224,214,.5)',hq(x+(x-W/2)*(y-76)*.004),y,1,.5);}
  for(let x=0;x<W;x+=1)if(hHash(x,5)>.1)hQ(b,'rgba(222,224,214,.5)',x,90,1,1);
  for(let i=0;i<n;i++){const cx=x0+i*sw+sw/2;if(pil.some(x=>Math.abs(cx-x)<24)){if(!wet&&r()<.5){const q=cx<W/2?cx-4:cx+4;maShadow(f,q,85,6);maStand(f,I.cone,q,86);}continue;}
    if(r()<(wet?.25:.75)){const c=I[cars[Math.floor(r()*cars.length)]];maShadow(f,cx,84,15);maStand(f,c,cx,85);}}
  // 橋墩上的停車場標誌
  const px=Math.round(W*.5);hR(b,'#2F5EA8',px-6,26,12,14);hQ(b,'#6E96CE',px-6,26,12,.5);hQ(b,'#1E3E74',px-6,39.5,12,.5);b.drawImage(hallText('P','#F4F1EA',12),px-4,25);
  const t=hallText('停車場','#2B2420',12),l=Math.round(px-t.width/2);hR(b,'#D9D3C2',l-2,42,t.width+3,13);hQ(b,'#F0EBDD',l-2,42,t.width+3,.5);hQ(b,'#8C8674',l-2,54.5,t.width+3,.5);b.drawImage(t,l,41);
}
/* ---------- 曼德勒玉石市場 ---------- */
function mkMmArt(o,b,f,r,open){
  const W=o.W,H=o.H,I=MKART.mm.im,F=86,sw=60,n=Math.max(2,Math.floor((W-8)/(sw+6))),x0=Math.round((W-(n*sw+(n-1)*6))/2);
  maPlate(b,I.room,W,H);
  if(open)maCrowd(b,'mm',W,75,.95);
  for(let i=0;i<n;i++){
    const x=x0+i*(sw+6),cx=Math.round(x+sw/2);
    // 遮陽：雙數攤是大陽傘，單數攤是拉起來的帆布；收攤時都收掉
    if(open)maStand(b,i%2?I[['tarp_blue','tarp_orange'][(i>>1)%2]]:I[['parasol_red','parasol_green'][(i/2+S.day)%2]],cx,F-4);
    maShadow(f,cx,F,29);
    if(open){
      maStand(b,i%2?I.sacks:I.baskets,x+(i%2?6:sw-6),F-7);
      maStand(f,I['table'+(i%4+1)],cx,F);
      maStand(f,I[i%2?'stool_red':'stool_blue'],x-3,F+3);
    }else maStand(f,I.covered,cx,F);
    o.lay.stalls.push({x,w:sw,cx,vx:Math.round(cx+[-5,8,-8,-2][i%4]),vy:65});
  }
  if(open){const px=x0+sw+3;/* 磨玉機放在畫面左邊的空位 */if(x0>26)maStand(f,I.grinder,x0-14,F+1);else if(W>420)maStand(f,I.boulder,px,F+3);}
  else hR(b,'rgba(30,44,62,.3)',0,0,W,H);
  o.outdoor=false;
}
