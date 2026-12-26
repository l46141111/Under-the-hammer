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
// 空場地：兩張不同的底圖輪流接，接縫藏在柱子上（cut：第一張最右邊、第二張最左邊的柱子中心，離圖左邊幾格）；從第一張的正中央往兩邊鋪
const MA_CUT={tw:[267.5,22],mm:[260,29]};
function maPlate(c,key,W,H){
  const I=MKART[key].im,[r,l]=MA_CUT[key],seg=r-l,w=arW(I.room),x0=Math.round((W-(r+l))/2),k0=-Math.ceil((x0+l)/seg);
  for(let k=k0,x=x0+k0*seg;x+l<W;x+=seg,k++){
    const i=k%2?I.room2:I.room,p=k%2?I.room:I.room2;c.drawImage(i,l*2,0,seg*2,H*2,x+l,0,seg,H);
    for(let y=88;y<H;y+=.5){const n=.5*Math.round(hHash(Math.floor(y/1.5),k+71)*20+hHash(y*2,k+72)*4);c.drawImage(p,r*2,y*2,n*2,1,x+l,y,n,.5);}   // 地面的接縫錯開，看不出一條直線
  }
}
const maShadow=(c,cx,y,rx)=>haPool(c,cx,y,rx,2,'14,16,20',.1);
/* 桌上的貨：一件一件擺，每一攤的貨跟招牌對得上。每一筆是 [部件, 離桌子中間幾格, 第幾排（0 後排、1 前排）]，後排先畫，前排會擋到後排一點點 */
const MA_SET={
  tw:{
    '玉':{v:3,g:[['h_lamp',-22,0],['g_bust',20,0],['h_gourd',10,0],['g_case',-10,1],['h_card',7,1],['g_amber',19,1]]},
    '翡翠':{v:-9,g:[['g_rack',7,0],['g_slab',21,0],['g_glass',-17,1],['h_loupe',0,1],['h_scale',16,1]]},
    '手鐲':{v:4,g:[['h_mirror',-22,0],['g_peg',18,0],['h_rings',-17,1],['h_beads',0,1],['h_gift',21,1]]},
    '原石':{v:0,g:[['g_boulder',-20,0],['h_flask',22,0],['h_cord',-19,1],['g_bin',-2,1],['h_news',17,1]]},
    '玉石':{v:-3,g:[['g_arag',-21,0],['g_rose',17,0],['g_seal',-9,1],['g_amber',11,1]]},
    '藍玉髓':{v:2,g:[['h_chest',-20,0],['g_tea',18,0],['g_blue',-8,1],['h_card',9,1]]}
  },
  mm:[
    {v:0,g:[['g_yellow',-19,0],['g_red',18,0],['g_torch',-20,1],['h_green',-9,1],['g_bowl',4,1],['h_spray',18,1]]},
    {v:4,g:[['g_kettle',-20,0],['g_lav',19,0],['g_cab',-16,1],['h_discs',0,1],['g_slices',16,1]]},
    {v:-6,g:[['g_scale',10,0],['h_flask',23,0],['g_bangle',-18,1],['h_blank',-3,1],['g_packet',17,1]]},
    {v:3,g:[['g_pile',-19,0],['g_black',20,0],['h_betel',-16,1],['h_long',1,1],['h_cash',17,1]]},
    {v:-7,g:[['h_books',10,0],['h_tiffin',23,0],['h_white',-18,1],['g_bowl',0,1],['g_ledger',18,1]]},
    {v:2,g:[['g_yellow',-20,0],['g_kettle',20,0],['h_parcels',-17,1],['h_chips',0,1],['h_green',16,1]]}
  ]
};
// 桌子的高度不一樣：桌面後緣就是圖的上緣，兩排貨的底邊各在往下 back、front 格。有階梯架的桌子（藍布那張）後排放在架子上
function maDress(c,I,set,cx,F,tb,back,front){const top=F-arH(tb);for(let row=0;row<2;row++)set.g.forEach(([k,dx,q])=>{if(q!==row||!I[k])return;const y=top+(row?front:back);haPool(c,cx+dx,y,arW(I[k])*.45,1,'10,12,18',.09);maStand(c,I[k],cx+dx,y);});}
/* ---------- 建國假日玉市 ---------- */
const MA_SIGN=['玉','翡翠','手鐲','原石','玉石','藍玉髓'];
/* 五種攤架輪流用：[部件, 招牌字的上緣離攤架頂端幾格, 字的顏色]。藍白條紋棚沒有招牌，另外掛一塊木牌 */
const MA_FR=[['fr_green',7.5,'#5A2E1C'],['fr_grid',3.5,'#7A2A1E'],['frame',4,'#F6DC98'],['fr_wood',6,'#F6DC98'],['fr_stripe',25,'#F6DC98']];
// 攤位後面、旁邊的東西：[部件, 離攤位左緣幾格]
const MA_SIDE_TW=['s_shelf','s_fan','s_cart','s_tubs','s_chair','boxes','s_cooler'],MA_SIDE_MM=['s_pots','sacks','s_bike','s_rough','s_lathe','baskets','s_mats'];
// 遠處的人：很小、比較淡，兩排錯開站在攤位後面；後排先畫
function maCrowd(c,key,W,y,al){const I=MKART[key].im,g=Object.keys(I).filter(k=>/^p\d/.test(k)).map(k=>I[k]);if(!g.length)return;
  for(let row=0;row<2;row++){c.save();c.globalAlpha=al-(1-row)*.2;for(let x=2-row*5,k=row*31;x<W;k++){const i=g[Math.floor(hHash(k,53+S.day)*g.length)];maStand(c,i,x+arW(i)/2,y-3+row*3+hHash(k,57));x+=arW(i)+1+(hHash(k,54)<.3?14:2)*hHash(k,58);}c.restore();}}
// 攤販站的位置照桌上的東西錯開，臉不會被檯燈、秤、大石頭擋住
function mkTwArt(o,b,f,r,open){
  const W=o.W,H=o.H,I=MKART.tw.im,F=85,pil=[Math.round(W*.04)+7,Math.round(W*.5),Math.round(W*.96)-7];
  maPlate(b,'tw',W,H);
  if(open){
    // 遠處的攤位和人
    const far=[I.far1,I.far2].filter(Boolean);if(far.length)for(let x=-6,k=0;x<W;k++){const i=far[k%far.length];b.drawImage(i,hq(x),hq(74-arH(i)));x+=arW(i)+3;}
    for(let x=0;x<W;x+=.5){const y=47+Math.sin((x%36)/36*Math.PI)*3;hQ(b,'rgba(24,32,38,.8)',x,hq(y),.5,.5);if(x%6===3){haPool(b,x,y+1,2.5,2.5,'255,206,120',.1);hQ(b,'#FFE2A0',x-.5,hq(y)+.5,1,1);}}   // 一串小燈泡
    maCrowd(b,'tw',W,77,.9);}
  pil.forEach(x=>{maShadow(b,x,83,11);maStand(b,I.pier,x,83);});
  if(!open){mkTwLotArt(o,b,f,r,pil);return;}
  const sw=58,n=Math.max(2,Math.floor((W-8)/(sw+6))),x0=Math.round((W-(n*sw+(n-1)*6))/2);
  for(let i=0;i<n;i++){
    const x=x0+i*(sw+6),cx=x+sw/2,q=i+S.day;
    maHang(b,I.tube,cx,0);const ty=arH(I.tube);
    haCone(b,cx,ty,66,9,26,'240,246,220',.13);haPool(b,cx,F+4,30,6,'240,236,200',.03);
    const sd=I[MA_SIDE_TW[q%MA_SIDE_TW.length]];maStand(b,sd,x+sw+2,F-6);
    const [fk,fy,fc]=MA_FR[q%MA_FR.length],top=F-3-arH(I[fk]);
    if(fk==='fr_grid'){const gx=x+4.5,gy=top+17,gw=49,gh=F-10-gy;hQ(b,'rgba(24,30,36,.72)',gx,hq(gy),gw,hq(gh));for(let u=0;u<=gw;u+=3.5)hQ(b,'#56616A',gx+u,hq(gy),.5,hq(gh));for(let v=0;v<gh;v+=3.5)hQ(b,'#56616A',gx,hq(gy+v),gw,.5);}   // 鐵網
    maStand(b,I[fk],cx,F-3);
    const sg=MA_SIGN[q%MA_SIGN.length],set=MA_SET.tw[sg],t=hallText(sg,fc,12);
    if(fk==='fr_green'){const w=t.width+10,l=Math.round(cx-w/2),y=Math.round(top+fy);hR(b,'#8C7A58',l,y,w,14);hQ(b,'#F3E6C4',l+.5,y+.5,w-1,13);hQ(b,'#D9C69C',l+.5,y+13,w-1,.5);}   // 招牌要放得下字，蓋過圖上那塊空白的
    if(fk==='fr_stripe'){const w=t.width+8,l=Math.round(cx-w/2),y=top+fy-1;hQ(b,'#3A2A22',l+3,y-3,.5,3);hQ(b,'#3A2A22',l+w-3.5,y-3,.5,3);hR(b,'#4A2E22',l,Math.round(y),w,14);hQ(b,'#8A5C3E',l+.5,Math.round(y)+.5,w-1,.5);hQ(b,'#6B4430',l+.5,Math.round(y)+1,w-1,12);}
    b.drawImage(t,Math.round(cx-t.width/2),Math.round(top+fy));
    const tk='table'+(q*5%6+1),tb=I[tk];
    maShadow(f,cx,F,29);maStand(f,tb,cx,F);maDress(f,I,set,cx,F,tb,tk==='table3'?6:5,tk==='table3'?16:11);
    if(i%3===2)maStand(f,I.stool,x-3,F+2);else if(i%3===0)maStand(f,I.stool2,x+sw+3,F+2);
    o.lay.stalls.push({x,w:sw,cx,vx:cx+set.v,vy:66});
  }
}
// 平日：停車場。車停在格子裡，颱風天車少；橋墩前面不停車
function mkTwLotArt(o,b,f,r,pil){
  const W=o.W,I=MKART.tw.im,wet=WX[S.wx]&&WX[S.wx].mkClosed,cars=['car_white','car_silver','car_navy','car_red','truck'],sw=36,n=Math.floor((W-6)/sw),x0=(W-n*sw)/2;
  // 停車格的白線：越前面越散開，有點磨掉
  for(let i=0;i<=n;i++)for(let y=76;y<90;y+=.5){const x=x0+i*sw;if(hHash(i*7+y,3)>.12)hQ(b,'rgba(222,224,214,.5)',hq(x+(x-W/2)*(y-76)*.004),y,1,.5);}
  for(let x=0;x<W;x+=1)if(hHash(x,5)>.1)hQ(b,'rgba(222,224,214,.5)',x,90,1,1);
  let last=0;   // 旁邊不停同一款車
  for(let i=0;i<n;i++){const cx=x0+i*sw+sw/2;if(pil.some(x=>Math.abs(cx-x)<24)){if(!wet&&r()<.5){const q=cx<W/2?cx-4:cx+4;maShadow(f,q,85,6);maStand(f,I.cone,q,86);}continue;}
    if(r()<(wet?.25:.75)){last=(last+1+Math.floor(r()*(cars.length-1)))%cars.length;const c=I[cars[last]];maShadow(f,cx,84,15);maStand(f,c,cx,85);}}
  // 橋墩上的停車場標誌
  const px=Math.round(W*.5);hR(b,'#2F5EA8',px-6,26,12,14);hQ(b,'#6E96CE',px-6,26,12,.5);hQ(b,'#1E3E74',px-6,39.5,12,.5);b.drawImage(hallText('P','#F4F1EA',12),px-4,25);
  const t=hallText('停車場','#2B2420',12),l=Math.round(px-t.width/2);hR(b,'#D9D3C2',l-2,42,t.width+3,13);hQ(b,'#F0EBDD',l-2,42,t.width+3,.5);hQ(b,'#8C8674',l-2,54.5,t.width+3,.5);b.drawImage(t,l,41);
}
/* ---------- 曼德勒玉石市場 ---------- */
function mkMmArt(o,b,f,r,open){
  const W=o.W,H=o.H,I=MKART.mm.im,F=86,sw=60,n=Math.max(2,Math.floor((W-8)/(sw+6))),x0=Math.round((W-(n*sw+(n-1)*6))/2);
  maPlate(b,'mm',W,H);
  if(open)maCrowd(b,'mm',W,75,.95);
  for(let i=0;i<n;i++){
    const x=x0+i*(sw+6),cx=Math.round(x+sw/2),set=MA_SET.mm[(i+S.day)%6];
    // 遮陽：八種輪流，傘和棚子交錯；收攤時都收掉
    const q=i+S.day;
    if(open)maStand(b,I[['parasol_red','sh_iron','tarp_blue','sh_palm','parasol_green','sh_patch','sh_blue','tarp_orange'][q%8]],cx,F-4);
    maShadow(f,cx,F,29);
    if(open){
      const sd=I[MA_SIDE_MM[q%MA_SIDE_MM.length]],tb=I['table'+(q*5%6+1)];
      maStand(b,sd,x+sw+2,F-6);
      maStand(f,tb,cx,F);maDress(f,I,set,cx,F,tb,5.5,11.5);
      if(i%3!==2)maStand(f,I[i%3?'stool_red':'stool_blue'],x-3,F+3);
    }else if(q%3===0)maStand(f,I.covered,cx,F);   // 收攤：有的蓋起來綁好，有的只剩空桌
    else{maStand(f,I['table'+(q*5%6+1)],cx,F);if(q%3===1)maStand(f,I.stool_red,cx-8,F-arH(I['table'+(q*5%6+1)])+11);maStand(b,I[q%2?'s_mats':'baskets'],x+sw+2,F-6);}
    o.lay.stalls.push({x,w:sw,cx,vx:cx+set.v,vy:65});
  }
  if(open){const px=x0+sw+3;/* 磨玉機放在畫面左邊的空位 */if(x0>26)maStand(f,I.grinder,x0-14,F+1);else if(W>420)maStand(f,I.boulder,px,F+3);}
  else hR(b,'rgba(30,44,62,.3)',0,0,W,H);
  o.outdoor=false;
}
