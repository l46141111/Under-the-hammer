/* ================= 市集：Gemini 重繪的圖 =================
   建國假日玉市和曼德勒玉石市場換成點陣圖（圖在 assets/48c，原始流程在 art/scenes/market-tw、market-mm）。
   由 mkBgTw、mkBgMm 開頭的 mkArtOn() 切換；圖還沒載入時用原本的畫法。圖的一個像素＝半格。
   分層由遠到近：空場地（含遠景）→ 遠處的攤子和人 → 橋墩 → 攤架、遮陽、攤位旁的東西 → 攤販 → 桌子和貨 → 凳子 → 客人 → 最前面角落的東西（o.near）。 */
const MKART={};
function mkArtLoad(key,src){
  const A=MKART[key]={im:{},ok:false},ks=Object.keys(src);let n=0;
  ks.forEach(k=>{const i=new Image();i.onload=()=>{const c=cvs(i.width,i.height);c.getContext('2d').drawImage(i,0,0);A.im[k]=arCv(c);A.im[k].co=/^(room|table|pier|fr(?!_grid)|car_|truck|far|p\d|parasol|tarp|sh_|covered|n_)/.test(k);if(++n===ks.length){A.ok=true;if(SC.market)SC.market.bgKey='';}};i.src=src[k];});
}
mkArtLoad('tw',ART_MKTW);mkArtLoad('mm',ART_MKMM);
const mkArtOn=k=>MKART[k].ok;
/* 像素大小：背景、桌子、攤架、車子這些大的東西一塊＝1 格，跟人物一樣粗，所以位置要落在整數格（co，跟 recipe 的 px: 2 是同一批）；貨品、凳子、攤位旁的小東西維持半格 */
const maQ=(i,v)=>i.co?Math.round(v):hq(v);
const maStand=(c,i,cx,b)=>c.drawImage(i,maQ(i,cx-arW(i)/2),maQ(i,b-arH(i)));   // 底邊中間對齊
const maHang=(c,i,cx,y)=>c.drawImage(i,maQ(i,cx-arW(i)/2),maQ(i,y));             // 上邊中間對齊
// 空場地：兩張不同的底圖輪流接，接縫藏在柱子上（cut：第一張最右邊、第二張最左邊的柱子中心，離圖左邊幾格）；從第一張的正中央往兩邊鋪
const MA_CUT={tw:[268,22],mm:[260,29]};
function maPlate(c,key,W,H){
  const I=MKART[key].im,[r,l]=MA_CUT[key],seg=r-l,w=arW(I.room),x0=Math.round((W-(r+l))/2),k0=-Math.ceil((x0+l)/seg);
  for(let k=k0,x=x0+k0*seg;x+l<W;x+=seg,k++){
    const i=k%2?I.room2:I.room,p=k%2?I.room:I.room2;c.drawImage(i,l*2,0,seg*2,H*2,x+l,0,seg,H);
    for(let y=88;y<H;y++){const n=Math.round(hHash(Math.floor(y/2),k+71)*10+hHash(y,k+72)*3);if(n)c.drawImage(p,r*2,y*2,n*2,2,x+l,y,n,1);}   // 地面的接縫錯開，看不出一條直線
  }
}
const maShadow=(c,cx,y,rx)=>haPool(c,cx,y,rx,2,'14,16,20',.1);
// 招牌字：量字真正有畫到的範圍，正中央對準 (cx, cy)。直接拿文字圖的寬高去算會偏，因為四周的空白不一樣寬
const maInkC=new Map();
function maInk(t){let k=maInkC.get(t);if(k)return k;const w=t.width,h=t.height,d=t.getContext('2d').getImageData(0,0,w,h).data;let x0=w,x1=0,y0=h,y1=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]){x0=Math.min(x0,x);x1=Math.max(x1,x+1);y0=Math.min(y0,y);y1=Math.max(y1,y+1);}
  k={x:(x0+x1)/2,y:(y0+y1)/2,w:x1-x0};maInkC.set(t,k);return k;}
const maText=(c,t,cx,cy)=>{const k=maInk(t);c.drawImage(t,hq(cx-k.x),hq(cy-k.y));};
/* 桌上的貨：每一攤的貨跟招牌對得上。l、r＝後排左右兩邊（中間留給攤販），f＝前排，由左到右。位置由 maDress 算：左右對稱、間隔一樣寬，整排置中 */
const MA_SET={
  tw:{
    '玉':{l:['h_lamp'],r:['h_gourd','g_bust'],f:['g_case','h_card','g_amber']},
    '翡翠':{l:['g_rack'],r:['g_slab'],f:['g_glass','h_loupe','h_scale']},
    '手鐲':{l:['h_mirror'],r:['g_peg'],f:['h_rings','h_beads','h_gift']},
    '原石':{l:['g_boulder'],r:['h_flask'],f:['h_cord','g_bin','h_news']},
    '玉石':{l:['g_arag'],r:['g_rose'],f:['g_seal','g_amber']},
    '藍玉髓':{l:['h_chest'],r:['g_tea'],f:['h_beads','g_blue','h_card']}
  },
  mm:[
    {l:['g_yellow'],r:['g_red'],f:['g_torch','h_green','g_bowl','h_spray']},
    {l:['g_kettle'],r:['g_lav'],f:['g_cab','h_discs','g_slices']},
    {l:['g_scale'],r:['h_flask'],f:['g_bangle','h_blank','g_packet']},
    {l:['g_pile'],r:['g_black'],f:['h_betel','h_long','h_cash']},
    {l:['h_books'],r:['h_tiffin'],f:['h_white','g_bowl','g_ledger']},
    {l:['g_yellow'],r:['g_kettle'],f:['h_parcels','h_chips','h_green']}
  ]
};
// 桌子的高度不一樣：桌面後緣就是圖的上緣，兩排貨的底邊各在往下 back、front 格。有階梯架的桌子（藍布那張）後排放在架子上
function maDress(c,I,set,cx,F,tb,back,front){
  const top=F-arH(tb),put=(ks,mid,span,y)=>{const w=ks.map(k=>arW(I[k])),sum=w.reduce((a,v)=>a+v,0),gap=span?(span-sum)/(ks.length+1):1;let x=mid-(sum+(ks.length-1)*gap)/2;
    ks.forEach((k,i)=>{const m=x+w[i]/2;haPool(c,m,y,w[i]*.45,1,'10,12,18',.09);maStand(c,I[k],m,y);x+=w[i]+gap;});};
  put(set.l,cx-14.5,0,top+back);put(set.r,cx+14.5,0,top+back);put(set.f,cx,46,top+front);
}
/* ---------- 建國假日玉市 ---------- */
/* 構圖（每樣東西為什麼在那裡，見 art/scenes/market-tw、market-mm 的 layout.md）
   比例以客人（22 格高）為準：桌面到腰、攤架高過頭一點、貨品雙手拿得起來。攤位之間留走道，旁邊只放那一攤用得到的一樣東西。
   sg＝招牌字，fr＝攤架（掛項鍊的鐵網、紅布條架、木牌樓；hang＝招牌直接掛在橋下的日光燈下面，橋下不會淋雨，不用棚子），sd＝攤位旁的東西 */
const MA_TW=[
  {sg:'玉',fr:'grid',sd:'s_chair'},{sg:'翡翠',fr:'frame',sd:'s_fan'},{sg:'手鐲',fr:'wood',sd:'s_shelf'},
  {sg:'原石',fr:'hang',col:['#6B4430','#8A5C3E','#4A2E22'],sd:'s_cart'},{sg:'玉石',fr:'hang',col:['#2F6148','#4C8463','#1E4433'],sd:'s_tubs'},{sg:'藍玉髓',fr:'frame',sd:'s_cooler'}];
// 曼德勒：太陽從屋頂的透明浪板照下來，曬得到的攤子才撐傘或拉布，其他的敞開。sh＝遮陽
const MA_MM=[{sh:'parasol_red',sd:'s_rough'},{sd:'s_lathe'},{sh:'tarp_orange',sd:'s_tea'},{sh:'parasol_green',sd:'s_barrow'},{sd:'s_pots'},{sh:'sh_patch',sd:'s_bike'},{sh:'sh_blue',sd:'sacks'},{sh:'tarp_blue',sd:'baskets'}];
const maRow=(W,sw,gap)=>{const n=Math.max(2,Math.floor((W+gap-8)/(sw+gap)));return {n,x0:Math.round((W-n*sw-(n-1)*gap)/2)};};
// 最前面的東西：畫在走道和客人前面，只露上半截，放在左右兩個角落當前景
function maNear(o,L){const c=cvs(o.W*2,o.H*2),x=c.getContext('2d');x.scale(2,2);x.imageSmoothingEnabled=false;L.forEach(([i,cx,y])=>maStand(x,i,cx,y));o.near=c;}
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
    const x=x0+i*st,cx=x+sw/2,q=i+S.day,T=MA_TW[q%6],set=MA_SET.tw[T.sg];
    const plaque=(cy,w,[c0,hi,lo])=>{const l=Math.round(cx-w/2),y=Math.round(cy-7);w=Math.round(cx+w/2)-l;hR(b,lo,l,y,w,14);hR(b,c0,l+1,y+1,w-2,12);hR(b,hi,l+1,y+1,w-2,1);};
    maHang(b,I.tube,cx+.75,0);const ty=arH(I.tube);
    haCone(b,cx,ty,60,9,22,'240,246,220',.13);haPool(b,cx,F+4,26,6,'240,236,200',.03);
    if(i<n-1){const s=I[T.sd];maShadow(b,x+sw+gap/2,F-2,arW(s)*.5);maStand(b,s,x+sw+gap/2,F-2);}
    if(T.fr==='grid'){const top=F-3-arH(I.fr_grid),gx=Math.round(cx-18),gy=Math.round(top+13),gh=F-9-gy;
      hQ(b,'rgba(24,30,36,.8)',gx,gy,36,gh);for(let u=0;u<36;u+=4)hQ(b,'#48525A',gx+u,gy,1,gh);for(let v=0;v<gh;v+=4)hQ(b,'#48525A',gx,gy+v,36,1);
      maStand(b,I.fr_grid,cx,F-3);plaque(top+7.25,37,['#E8B64A','#F6D27A','#8A5A22']);maText(b,hallText(T.sg,'#7A2A1E',12),cx,top+7.25);
    }else if(T.fr==='frame'){const i2=I.frame,l=maQ(i2,cx-arW(i2)/2);maStand(b,i2,cx,F-9);b.drawImage(i2,0,i2.height-14,i2.width,14,l,F-10,arW(i2),7);plaque(F-arH(i2),46,['#A83230','#D0564A','#5E1A1E']);maText(b,hallText(T.sg,'#F6DC98',12),cx,F-arH(i2));
    }else{const t=hallText(T.sg,'#F6DC98',12),w=maInk(t).w+9;
      if(T.fr==='wood'){const top=F-3-arH(I.fr_wood);maStand(b,I.fr_wood,cx,F-3);plaque(top+10,w,['#6B4430','#8A5C3E','#3A241A']);maText(b,t,cx,top+10);}
      else{const cl=Math.round(cx-w/2)+3,cr=Math.round(cx+w/2)-4;hR(b,'#5E686F',cl,ty,1,8);hR(b,'#5E686F',cr,ty,1,8);plaque(ty+13.5,w,T.col);maText(b,t,cx,ty+13.5);}}
    const tk='table'+(q*5%6+1),tb=I[tk],up=tk==='table3';
    maShadow(f,cx,F,24);maStand(f,tb,cx,F);maDress(f,I,set,cx,F,tb,up?5:4,up?13:9);
    if(q%2)maStand(f,q%4===1?I.stool:I.stool2,cx+(q%4===1?-17:17),F+3);   // 客人坐下來慢慢看的凳子，在桌子前面
    o.lay.stalls.push({x,w:sw+6,cx,vx:cx,vy:72});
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
  const px=Math.round(W*.5);hR(b,'#2F5EA8',px-6,26,12,14);hQ(b,'#6E96CE',px-6,26,12,.5);hQ(b,'#1E3E74',px-6,39.5,12,.5);maText(b,hallText('P','#F4F1EA',12),px,33);
  const t=hallText('停車場','#2B2420',12),w=maInk(t).w+8,l=px-w/2;hQ(b,'#D9D3C2',l,42,w,14);hQ(b,'#F0EBDD',l,42,w,.5);hQ(b,'#8C8674',l,55.5,w,.5);maText(b,t,px,49);
}
/* ---------- 曼德勒玉石市場 ---------- */
function mkMmArt(o,b,f,r,open){
  const W=o.W,H=o.H,I=MKART.mm.im,F=86,sw=47,gap=23,{n,x0}=maRow(W,sw,gap),L=MA_MM.length;
  maPlate(b,'mm',W,H);
  if(open)maCrowd(b,'mm',W,75,.8);
  for(let i=0;i<n;i++){
    const x=x0+i*(sw+gap),cx=x+sw/2,q=i+S.day,M=MA_MM[q%L],set=MA_SET.mm[q%6],tb=I['table'+(q*5%6+1)],gx=x+sw+gap/2;
    maShadow(f,cx,F,24);
    if(open){
      if(M.sh)maStand(b,I[M.sh],cx,F-4-(M.sh[0]==='p'||M.sh==='sh_blue'?0:3));
      if(i<n-1){maShadow(b,gx,F-2,arW(I[M.sd])*.5);maStand(b,I[M.sd],gx,F-2);}
      maStand(f,tb,cx,F);maDress(f,I,set,cx,F,tb,4.5,9.5);
      if(q%2)maStand(f,I[q%4===1?'stool_red':'stool_blue'],cx+(q%4===1?-17:17),F+3);
    }else if(q%3===0)maStand(f,I.covered,cx,F);   // 收攤：有的蓋起來綁好，有的只剩空桌
    else{maStand(f,tb,cx,F);if(i<n-1)maStand(b,I[q%2?'s_mats':'baskets'],gx,F-2);}
    o.lay.stalls.push({x,w:sw+6,cx,vx:cx,vy:72});
  }
  if(open){
    // 兩邊空得下的話：左邊是現場切磨的磨玉機，右邊是談價錢喝茶的矮桌
    if(x0>30){maShadow(f,x0/2,F,10);maStand(f,I.grinder,x0/2,F);maShadow(f,W-x0/2,F,8);maStand(f,I.s_tea,W-x0/2,F);}
    maNear(o,[[I.n_sacks,8,H+8],[I.n_boulder,W-8,H+5],[I.n_rough,W-25,H+7]]);
  }else hR(b,'rgba(30,44,62,.3)',0,0,W,H);
  o.outdoor=false;
}
