/* ================= 市集：Gemini 重繪的圖 =================
   建國假日玉市和曼德勒玉石市場換成點陣圖（圖在 assets/48c，原始流程在 art/scenes/market-tw、market-mm）。
   由 mkBgTw、mkBgMm 開頭的 mkArtOn() 切換；圖還沒載入時用原本的畫法。
   分層由遠到近：空場地（含遠景）→ 遠處的攤子和人 → 橋墩 → 攤架、遮陽、攤位旁的東西 → 攤販 → 桌子和貨 → 凳子 → 客人 → 最前面角落的東西（o.near）。 */
const MKART={};
function mkArtLoad(key,src){
  const A=MKART[key]={im:{},ok:false},ks=Object.keys(src).filter(k=>k!=='_u');let n=0;
  ks.forEach(k=>{const i=new Image();i.onload=()=>{const c=cvs(i.width,i.height);c.getContext('2d').drawImage(i,0,0);A.im[k]=arCv(c,src._u[k]);if(++n===ks.length){A.ok=true;if(SC.market)SC.market.bgKey='';}};i.src=src[k];});
}
mkArtLoad('tw',ART_MKTW);mkArtLoad('mm',ART_MKMM);
const mkArtOn=k=>MKART[k].ok;
/* 像素分三層粗細（art/scenes/README.md「像素大小」，recipe 的 layer）：背景＝場地、遠處的攤位和人；中景＝橋墩、攤架、遮陽、桌子、車；前景＝凳子、攤位旁的東西、最前面角落的東西；貨品維持半格。
   畫布一格是 6 個像素，位置對齊到畫布的像素，每一塊才會一樣大 */
const maQ=v=>Math.round(v*AR3)/AR3;
const maStand=(c,i,cx,b)=>c.drawImage(i,maQ(cx-arW(i)/2),maQ(b-arH(i)));   // 底邊中間對齊
const maHang=(c,i,cx,y)=>c.drawImage(i,maQ(cx-arW(i)/2),maQ(y));             // 上邊中間對齊
// 空場地：兩張不同的底圖輪流接，接縫藏在柱子上（cut：第一張最右邊、第二張最左邊的柱子中心，離圖左邊幾格）；從第一張的正中央往兩邊鋪
const MA_CUT={tw:[268,21],mm:[260,29]};
function maPlate(c,key,W,H){
  const I=MKART[key].im,[r,l]=MA_CUT[key],seg=r-l,x0=Math.round((W-(r+l))/2),k0=-Math.ceil((x0+l)/seg);
  for(let k=k0,x=x0+k0*seg;x+l<W;x+=seg,k++){
    const i=k%2?I.room2:I.room,p=k%2?I.room:I.room2;c.drawImage(i,l,0,seg,H,x+l,0,seg,H);
    for(let y=88;y<H;y++){const n=Math.round(hHash(Math.floor(y/2),k+71)*10+hHash(y,k+72)*3);if(n)c.drawImage(p,r,y,n,1,x+l,y,n,1);}   // 地面的接縫錯開，看不出一條直線
  }
}
const maShadow=(c,cx,y,rx)=>haPool(c,cx,y,rx,2,'14,16,20',.1);
// 招牌字：量字真正有畫到的範圍，正中央對準 (cx, cy)。直接拿文字圖的寬高去算會偏，因為四周的空白不一樣寬
const maInkC=new Map();
function maInk(t){let k=maInkC.get(t);if(k)return k;const w=t.width,h=t.height,d=t.getContext('2d').getImageData(0,0,w,h).data;let x0=w,x1=0,y0=h,y1=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]){x0=Math.min(x0,x);x1=Math.max(x1,x+1);y0=Math.min(y0,y);y1=Math.max(y1,y+1);}
  k={x:(x0+x1)/2,y:(y0+y1)/2,w:x1-x0};maInkC.set(t,k);return k;}
// 字縮成 2/3（一筆是畫布的 4 個像素，仍然是整格），高 8 格，牌子高 14 格，上下左右才留得出邊；原本 12 格高，把牌子塞滿了
const MA_TX=2/3,maText=(c,t,cx,cy,z=MA_TX)=>{const k=maInk(t);c.drawImage(t,maQ(cx-k.x*z),maQ(cy-k.y*z),t.width*z,t.height*z);},maTextW=t=>maInk(t).w*MA_TX;
/* 攤子：桌子和貨是整攤一起畫的，照真的攤位各有各的陳列法（每一攤怎麼擺、為什麼，見兩個市集的 layout.md）。
   sg＝桌面以上（貨，半格），st＝桌子的前面（布、桌腳，中景的粗細），兩張同一個來源切開，直接上下接起來 */
function maStall(c,I,k,cx,F){const t=I['st'+k];maStand(c,t,cx,F);maStand(c,I['sg'+k],cx,maQ(F-arH(t)));}
/* ---------- 建國假日玉市 ---------- */
/* 構圖（每樣東西為什麼在那裡，見 art/scenes/market-tw、market-mm 的 layout.md）
   比例以客人（22 格高）為準：桌面到腰、攤架高過頭一點、貨品雙手拿得起來。攤位之間留走道，旁邊只放那一攤用得到的一樣東西。
   sg＝招牌字，fr＝攤架（掛項鍊的鐵網、紅布條架、木牌樓；hang＝招牌直接掛在橋下的日光燈下面，橋下不會淋雨，不用棚子），sd＝攤位旁的東西 */
// k＝哪一攤的圖，vx＝攤販站的位置（離攤子中心幾格，站在貨比較矮的那一邊，才不會被擋住），up＝階梯架比較高，攤販站高幾格
const MA_TW=[
  {k:1,sg:'玉',fr:'grid',sd:'s_chair',vx:0},{k:2,sg:'翡翠',fr:'frame',sd:'s_fan',vx:8},{k:3,sg:'手鐲',fr:'wood',sd:'s_shelf',vx:0,up:4},
  {k:4,sg:'原石',fr:'hang',col:['#6B4430','#8A5C3E','#4A2E22'],sd:'s_cart',vx:8},{k:5,sg:'玉石',fr:'hang',col:['#2F6148','#4C8463','#1E4433'],sd:'s_tubs',vx:0,up:4},{k:6,sg:'藍玉髓',fr:'frame',sd:'s_cooler',vx:0},
  {k:7,sg:'雅石',fr:'wood',sd:'s_chair',vx:9},{k:8,sg:'珠串',fr:'grid',sd:'s_shelf',vx:3}];
// 曼德勒：太陽從屋頂的透明浪板照下來，曬得到的攤子才撐傘或拉布，其他的敞開。sh＝遮陽
const MA_MM=[
  {k:1,sh:'parasol_red',sd:'s_rough',vx:0},{k:3,sd:'s_lathe',vx:0,up:3},{k:4,sh:'tarp_orange',sd:'s_tea',vx:0},{k:2,sh:'parasol_green',sd:'s_barrow',vx:0},
  {k:5,sd:'s_pots',vx:3},{k:6,sh:'sh_patch',sd:'s_bike',vx:-6},{k:7,sh:'sh_blue',sd:'sacks',vx:2},{k:8,sh:'tarp_blue',sd:'baskets',vx:9}];
const MA_VY=69;   // 攤販站在桌子後面
const maRow=(W,sw,gap)=>{const n=Math.max(2,Math.floor((W+gap-8)/(sw+gap)));return {n,x0:Math.round((W-n*sw-(n-1)*gap)/2)};};
// 最前面的東西：畫在走道和客人前面，只露上半截，放在左右兩個角落當前景
function maNear(o,L){const c=cvs(o.W*AR3,o.H*AR3),x=arCtx(c,AR3);L.forEach(([i,cx,y])=>maStand(x,i,cx,y));o.near=c;}
// 遠處的人：很小、比較淡，兩排錯開站在攤位後面；後排先畫
function maCrowd(c,key,W,y,al){const I=MKART[key].im,g=Object.keys(I).filter(k=>/^p\d/.test(k)).map(k=>I[k]);if(!g.length)return;
  for(let row=0;row<2;row++){c.save();c.globalAlpha=al-(1-row)*.2;for(let x=2-row*5,k=row*31;x<W;k++){const i=g[Math.floor(hHash(k,53+S.day)*g.length)];maStand(c,i,x+arW(i)/2,y-3+row*3+hHash(k,57));x+=arW(i)+1+(hHash(k,54)<.45?24:3)*hHash(k,58);}c.restore();}}
function mkTwArt(o,b,f,r,open){
  const W=o.W,H=o.H,I=MKART.tw.im,F=85,sw=47,gap=17,{n,x0}=maRow(W,sw,gap),mid=W/2;
  maPlate(b,'tw',W,H);
  if(!open){const pil=[Math.round(W*.04)+7,Math.round(W*.5),Math.round(W*.96)-7];pil.forEach(x=>{maShadow(b,x,83,11);maStand(b,I.pier,x,83);});mkTwLotArt(o,b,f,r,pil);return;}
  // 遠處的攤位和人
  const far=[I.far1,I.far2];for(let x=-6,k=0;x<W;k++){const i=far[k%2];b.drawImage(i,Math.round(x),74-arH(i));x+=arW(i)+3;}
  maCrowd(b,'tw',W,77,.9);
  // 橋墩站在兩攤中間的走道後面，左右對稱，不會從攤子正中央冒出來
  const st=sw+gap,pil=[];for(let d=n%2?st*1.5:0;d<mid+16;d+=st*2){pil.push(mid+d);if(d)pil.push(mid-d);}
  pil.forEach(x=>{maShadow(b,x,81,11);maStand(b,I.pier,x,81);});
  for(let i=0;i<n;i++){
    const x=x0+i*st,cx=x+sw/2,q=i+S.day,T=MA_TW[q%MA_TW.length];
    const plaque=(cy,w,[c0,hi,lo])=>{w=Math.round(w);const l=maQ(cx-w/2),y=maQ(cy-7);hR(b,lo,l,y,w,14);hR(b,c0,l+1,y+1,w-2,12);hR(b,hi,l+1,y+1,w-2,1);};
    maHang(b,I.tube,cx+.75,0);const ty=arH(I.tube);
    haCone(b,cx,ty,60,9,22,'240,246,220',.13);haPool(b,cx,F+4,26,6,'240,236,200',.03);
    if(i<n-1){const s=I[T.sd];maShadow(b,x+sw+gap/2,F-2,arW(s)*.5);maStand(b,s,x+sw+gap/2,F-2);}
    if(T.fr==='grid'){const top=F-3-arH(I.fr_grid),gx=Math.round(cx-18),gy=Math.round(top+13),gh=F-9-gy;
      hQ(b,'rgba(24,30,36,.8)',gx,gy,36,gh);for(let u=0;u<36;u+=4)hQ(b,'#48525A',gx+u,gy,1,gh);for(let v=0;v<gh;v+=4)hQ(b,'#48525A',gx,gy+v,36,1);
      maStand(b,I.fr_grid,cx,F-3);plaque(top+7.25,37,['#E8B64A','#F6D27A','#8A5A22']);maText(b,hallText(T.sg,'#7A2A1E',12),cx,top+7.25);
    }else if(T.fr==='frame'){const top=F-3-arH(I.fr_steel);maStand(b,I.fr_steel,cx,F-3);maText(b,hallText(T.sg,'#F6DC98',12),cx,top+10);   // 字直接寫在紅布條上
    }else{const t=hallText(T.sg,'#F6DC98',12),w=maTextW(t)+11;
      if(T.fr==='wood'){const top=F-3-arH(I.fr_wood);maStand(b,I.fr_wood,cx,F-3);plaque(top+11,w,['#6B4430','#8A5C3E','#3A241A']);maText(b,t,cx,top+11);}
      else{const cl=Math.round(cx-w/2)+3,cr=Math.round(cx+w/2)-4;hR(b,'#5E686F',cl,ty,1,8);hR(b,'#5E686F',cr,ty,1,8);plaque(ty+13.5,w,T.col);maText(b,t,cx,ty+13.5);}}
    maShadow(f,cx,F,24);maStall(f,I,T.k,cx,F);
    if(q%2)maStand(f,q%4===1?I.stool:I.stool2,cx+(q%4===1?-12:12),F+3);   // 客人坐下來慢慢看的凳子，在桌子前面
    o.lay.stalls.push({x,w:sw+6,cx,vx:cx+T.vx,vy:MA_VY-(T.up||0)});
  }
  maNear(o,[[I.n_scooter,16,H+4],[I.n_boxes,W-9,H+8]]);
}
// 平日：停車場。車停在格子裡，颱風天車少；橋墩前面不停車
function mkTwLotArt(o,b,f,r,pil){
  const W=o.W,I=MKART.tw.im,wet=WX[S.wx]&&WX[S.wx].mkClosed,cars=['car_white','car_silver','car_navy','car_red','truck'],sw=36,n=Math.floor((W-6)/sw),x0=(W-n*sw)/2;
  // 停車格的白線：越前面越散開，有點磨掉
  for(let i=0;i<=n;i++)for(let y=76;y<90;y+=.5){const x=x0+i*sw;if(hHash(i*7+y,3)>.12)hQ(b,'rgba(222,224,214,.5)',hq(x+(x-W/2)*(y-76)*.004),y,1,.5);}
  for(let x=0;x<W;x+=1)if(hHash(x,5)>.1)hQ(b,'rgba(222,224,214,.5)',x,90,1,1);
  let last=0;   // 旁邊不停同一款車
  for(let i=0;i<n;i++){const cx=x0+i*sw+sw/2;if(pil.some(x=>Math.abs(cx-x)<24)){if(!wet&&r()<.5){const q=cx<W/2?cx-4:cx+4,v=r()<.4&&Math.abs(cx-W/2)<40?I.scooter:I.cone;maShadow(f,q,85,arW(v)*.45);maStand(f,v,q,86);}continue;}
    if(r()<(wet?.25:.75)){last=(last+1+Math.floor(r()*(cars.length-1)))%cars.length;const c=I[cars[last]];maShadow(f,cx,84,15);maStand(f,c,cx,85);}}
  // 橋墩上的停車場標誌
  const px=Math.round(W*.5);hR(b,'#2F5EA8',px-6,26,12,14);hQ(b,'#6E96CE',px-6,26,12,.5);hQ(b,'#1E3E74',px-6,39.5,12,.5);maText(b,hallText('P','#F4F1EA',12),px,33,1);
  const t=hallText('停車場','#2B2420',12),w=maTextW(t)+10,l=px-w/2;hQ(b,'#D9D3C2',l,42,w,14);hQ(b,'#F0EBDD',l,42,w,.5);hQ(b,'#8C8674',l,55.5,w,.5);maText(b,t,px,49);
}
/* ---------- 曼德勒玉石市場 ---------- */
function mkMmArt(o,b,f,r,open){
  const W=o.W,H=o.H,I=MKART.mm.im,F=86,sw=47,gap=23,{n,x0}=maRow(W,sw,gap),L=MA_MM.length;
  maPlate(b,'mm',W,H);
  if(open)maCrowd(b,'mm',W,75,.8);
  for(let i=0;i<n;i++){
    const x=x0+i*(sw+gap),cx=x+sw/2,q=i+S.day,M=MA_MM[q%L],gx=x+sw+gap/2;
    maShadow(f,cx,F,24);
    if(open){
      if(M.sh)maStand(b,I[M.sh],cx,F-4-(M.sh[0]==='p'||M.sh==='sh_blue'?0:3));
      if(i<n-1){maShadow(b,gx,F-2,arW(I[M.sd])*.5);maStand(b,I[M.sd],gx,F-2);}
      maStall(f,I,M.k,cx,F);
      if(q%2)maStand(f,I[q%4===1?'stool_red':'stool_blue'],cx+(q%4===1?-12:12),F+3);
    }else if(q%3===0)maStand(f,I.covered,cx,F);   // 收攤：有的蓋起來綁好，有的只剩空桌
    else{maStand(f,I['table'+(q*5%6+1)],cx,F);if(i<n-1)maStand(b,I[q%2?'s_mats':'baskets'],gx,F-2);}
    o.lay.stalls.push({x,w:sw+6,cx,vx:cx+(open?M.vx:0),vy:MA_VY-(open&&M.up||0)});
  }
  if(open){
    // 兩邊空得下的話：左邊是現場切磨的磨玉機，右邊是談價錢喝茶的矮桌
    if(x0>30){maShadow(f,x0/2,F,10);maStand(f,I.grinder,x0/2,F);maShadow(f,W-x0/2,F,8);maStand(f,I.s_tea,W-x0/2,F);}
    maNear(o,[[I.n_sacks,8,H+8],[I.n_boulder,W-8,H+5],[I.n_rough,W-25,H+7]]);
  }else hR(b,'rgba(30,44,62,.3)',0,0,W,H);
  o.outdoor=false;
}
