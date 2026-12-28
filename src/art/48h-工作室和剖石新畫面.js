/* ================= 剖開岩塊：新的裂縫畫法（還沒啟用） =================
   CRACK_STYLE：'A' 現在的（47 的 drawCrackGlow）；'B' 透光：裂口有寬有窄，光從最深的地方透出來，一階一階照亮旁邊的岩石；
   'C' 深裂縫：先看到裂口的厚度和斷面，光只從最深處漏出來。Wei 選好之前一律是 'A'。
   裂縫的走向、分岔、碎成幾塊都跟原本一樣，只換畫法。 */
let CRACK_STYLE='A';
const hslHex=(h,s,l)=>{const f=n=>{const k=(n+h/30)%12;return Math.round(255*(l-s*Math.min(l,1-l)*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0');};return '#'+f(0)+f(8)+f(4);};
// 裂口的形狀：沿著原本的折線，寬度忽寬忽窄，轉彎的地方崩掉一小角
function crackShape(R){
  const G=R.geo,WK=CRACK_STYLE==='C'?1.45:1,{m2,W2}=G,set=new Map(),key=(x,y)=>y*W2+x;
  const add=(x,y,b)=>{x=Math.round(x);y=Math.round(y);if(!m2(x,y))return;const k=key(x,y),o=set.get(k);if(!o||o.b>b)set.set(k,{x,y,b});};
  const run=(pts,w0,w1,b0)=>{w0*=WK;w1*=WK>1?1.2:1;let tot=0,d=0;for(let k=1;k<pts.length;k++)tot+=Math.hypot(pts[k][0]-pts[k-1][0],pts[k][1]-pts[k-1][1]);
    for(let k=1;k<pts.length;k++){const[a,b]=pts[k-1],[c,e]=pts[k],L=Math.hypot(c-a,e-b)||1,nx=-(e-b)/L,ny=(c-a)/L;
      for(let t=0;t<=L;t+=.5){const f=(d+t)/(tot||1),q=Math.floor((d+t)/2),x=a+(c-a)*t/L,y=b+(e-b)*t/L,w=w0+(w1-w0)*f,l=w/2*(.6+hHash(q,k*7+3)*.8),r=w/2*(.6+hHash(k*5+1,q)*.8);
        for(let s=-l;s<=r;s+=.5)add(x+nx*s,y+ny*s,b0+d+t);}
      d+=L;
      if(k<pts.length-1&&w0>2.5){const sd=hHash(k,9)<.5?-1:1,n=2+Math.floor(hHash(9,k)*2),bx=c+nx*sd*w0*.4,by=e+ny*sd*w0*.4;for(let j=0;j<n;j++)for(let i=0;i<n-j;i++)add(bx+i*sd,by+j,b0+d);}}
    return b0+tot;};
  const bT=run(G.trunk,G.bed?6:7.5,G.bed?4.5:5,0);run(G.midP,G.bed?4.5:5,1.4,bT);G.sideP.forEach(p=>run(p,3.4,1,bT));G.subP.forEach(p=>run(p,1.6,1,bT*1.4));
  // 離裂口邊緣多深（1 是最外圈）
  let left=[...set.values()];for(let d=1;left.length;d++){const e=left.filter(o=>[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>{const q=set.get(key(o.x+a,o.y+b));return !q||(q.d&&q.d<d);}));if(!e.length){left.forEach(o=>o.d=d);break;}e.forEach(o=>o.d=d);left=left.filter(o=>!o.d);}
  // 外面的岩石：離裂口多遠、旁邊的裂口有多深（深的地方漏出來的光比較多）
  const rim=new Map(),RAD=7;for(const o of set.values())for(let j=-RAD;j<=RAD;j++)for(let i=-RAD;i<=RAD;i++){const x=o.x+i,y=o.y+j,k=key(x,y);if(!m2(x,y)||set.has(k))continue;const D=Math.hypot(i,j);if(D>RAD)continue;const s=D-Math.min(3,o.d)*1.1,q=rim.get(k);if(!q||s<q.s)rim.set(k,{x,y,s,D:Math.min(D,q?q.D:99),b:Math.max(o.b,0)+D*.5});else if(D<q.D)q.D=D;}
  // 裂口的左上緣在陰影裡，右下緣朝著光
  const inS=(x,y)=>set.has(key(x,y));
  const px=[];
  set.forEach(o=>{const lit=!inS(o.x+1,o.y)||!inS(o.x,o.y+1),dark=!inS(o.x-1,o.y)||!inS(o.x,o.y-1),wall=dark?0:lit?1:!inS(o.x+2,o.y)||!inS(o.x,o.y+2)?2:!inS(o.x+3,o.y)?3:0;px.push({x:o.x,y:o.y,b:o.b,d:o.d,wall,lit:lit&&!dark,dark,c:G.texAt(o.x,o.y),s:G.pieceOf(o.x,o.y)});});
  rim.forEach(o=>{const up=inS(o.x+1,o.y)||inS(o.x,o.y+1),dn=inS(o.x-1,o.y)||inS(o.x,o.y-1);px.push({x:o.x,y:o.y,b:o.b,d:0,D:o.D,q:o.s,up,dn,c:G.texAt(o.x,o.y),s:G.pieceOf(o.x,o.y)});});
  px.sort((a,b)=>a.b-b.b);return{px,maxB:px.length?px[px.length-1].b:1};
}
function drawCrackNew(x){
  const R=A.rock;if(!R.geo)return;const N=R.net2||(R.net2=crackShape(R)),n=A.crackPts.length||1,thr=N.maxB*Math.min(1,A.crackN/n)+.01,on=A.cue&&A.cue!=='gray',rb=A.cue==='rainbow',B=CRACK_STYLE==='B';
  // 亮度分三階，跟著脈動
  const lv=on?Math.round((.45+.55*Math.max(A.glow,.3))*(.85+.15*Math.sin(A.f/11))*6)/6:0,cue=on&&!rb?CUE_HEX[A.cue]:null,pos=R.pieces.map((_,k)=>pcPos(k));
  for(const q of N.px){if(q.b>thr)break;const C=rb&&on?hslHex((q.b*5+A.f*6)%360,.95,.58):cue;let c;
    if(!q.d){ // 裂口外面的岩石
      if(q.D<1.5)c=q.up?shade(q.c,-.34):q.dn?shade(q.c,.34):null;
      if(on){const a=B?(q.q<0?.62:q.q<1.5?.42:q.q<3?.24:q.q<4.6?.11:0):(q.q<-1.2?.34:q.q<.2?.16:0);if(a)c=mix(c||q.c,C,a*lv);}
      if(!c)continue;}
    else if(!on&&B)c=q.d>1||q.dark?'#140D08':q.lit?shade(q.c,-.3):'#22170F';
    else if(B)c=q.d===1?(q.dark?mix('#1A0F0A',C,.35*lv):mix('#2A1810',C,.8*lv)):q.d===2?mix(C,'#FFFFFF',.12*lv):mix(C,'#FFFFFF',.68*lv);
    else{ // 右下邊的斷面朝著光，看得到兩三階的岩壁；中間是黑的，最深的一線才有光
      c=q.wall===1?shade(q.c,.12):q.wall===2?shade(q.c,-.3):q.wall===3?shade(q.c,-.58):q.dark||q.d<3?'#120B07':'#1E120A';
      if(on)c=q.wall?mix(c,C,(q.wall===1?.18:q.wall===2?.38:.6)*lv):q.d>=4?mix(C,'#FFFFFF',.3*lv):q.d===3?mix(c,C,.85*lv):q.d===2?mix(c,C,.4*lv):mix(c,C,.08*lv);}
    const[X,Y]=pos[q.s];x.fillStyle=c;x.fillRect(X+1+q.x/2,Y+1+q.y/2,.5,.5);}
}

/* ================= Gemini 重繪的圖：載入 =================
   圖檔在 assets/48g（ART_STUDIO 工作室、ART_SPLIT 剖石舞台），圖還沒做好或還沒載入時一律用舊畫面。圖存成一個像素塊一個像素，_u 寫一格放幾塊（背景 1、中景 1.2、前景 1.5），沒寫的是半格。 */
const GART={shop:{im:{},ok:false},split:{im:{},ok:false}};
function gaLoad(k,src,done){const o=GART[k],ks=Object.keys(src).filter(q=>q!=='_u'),U=src._u||{};let n=0;ks.forEach(q=>{const i=new Image();i.onload=()=>{const c=cvs(i.width,i.height);c.getContext('2d').drawImage(i,0,0);o.im[q]=arCv(c,U[q]);if(++n===ks.length){o.ok=true;done();}};i.src=src[q];});}
if(typeof ART_STUDIO!=='undefined')gaLoad('shop',ART_STUDIO,()=>{if(SC.shop)SC.shop.bgKey='';});
if(typeof ART_SPLIT!=='undefined')gaLoad('split',ART_SPLIT,()=>{});
const gaHas=(s,k)=>!!GART[s].im[k];
const gaPut=(s,c,k,x,y)=>{const i=GART[s].im[k];if(i)c.drawImage(i,hq(x),hq(y));};
const gaStand=(s,c,k,cx,b)=>{const i=GART[s].im[k];if(i)c.drawImage(i,hq(cx-arW(i)/2),hq(b-arH(i)));};
const stu=(c,k,cx,b)=>gaStand('shop',c,k,cx,b);

/* ---------- 網路商店工作室 ----------
   書桌、打包桌、層架、門的位置跟原本一樣（o.lay 不變），走路的三條線不會撞到新的東西。
   由遠到近：窗外 → 牆 → 牆上的東西 → 靠牆的櫃子 → 書桌和打包桌 → 人 → 最前面的小東西 → 光。 */
const shopArtOn=()=>GART.shop.ok;
// 窗外：跟著台灣今天的天氣和時間換
function shopSky(){const w=S.wxHome,p=dayProg();if(['rain','plum','typhoon','monsoon'].includes(w)||(w==='storm'&&p>=.5))return 'sky_rain';if(p>.72)return 'sky_dusk';return ['cloud','cold','gale'].includes(w)?'sky_cloud':'sky_sun';}
function shShadow(c,cx,y,w){haPool(c,cx,y,w/2+2,1.8,'20,14,8',.13);}
function shStand(c,k,cx,b){const i=GART.shop.im[k];if(!i)return;shShadow(c,cx,b,arW(i));stu(c,k,cx,b);}
// 牆：左右接的時候翻面，超過一張寬的地方用不同的起點，看不出重複
function shopWall(b,o){const R=GART.shop.im.room,w=arW(R);for(let x=0,k=0;x<o.W;x+=w,k++){if(k%2){b.save();b.translate(x+w,0);b.scale(-1,1);b.drawImage(R,0,0);b.restore();}else b.drawImage(R,x,0);}}
function shopBg2(o,b,f,P){
  const W=o.W,{cmp,tx,dR,dx,sw,sx,px,pR}=P,im=GART.shop.im;o.shP=P;o.sky=shopSky();const day=o.sky==='sky_sun'||o.sky==='sky_cloud';
  shopWall(b,o);
  /* 大小以人為準（人高約 30 格＝165 公分，1 格約 5.5 公分）；標本和包裹為了看得清楚才放大。
     左：寫字的角落，書桌靠窗採光，剪報板在書桌正上方，書櫃在伸手拿得到的地方。
     中：打包的地方，吊燈正對打包桌，地圖在桌子正上方。
     右：庫存和出貨，標本櫃、層架，衣帽架和包裹靠門。 */
  // 窗和窗外：窗台離地約 110 公分
  const ww=arW(im.window),wh=arH(im.window),wx=cmp?tx+9:9,wy=25,sk=im[o.sky];
  b.save();b.beginPath();b.rect(wx+1,wy+1,ww-2,wh-2);b.clip();b.drawImage(sk,hq(wx+(ww-arW(sk))/2),hq(wy+(wh-arH(sk))/2));
  // 鐵窗花：直的鐵條加一道山形，跟窗框一樣粗（一格一個像素塊）
  for(const h of[wx+4,wx+ww/2+2])for(let k=0;k<13;k++){if(k%4===2)sQ(b,'#6E7873',h+k,wy+3,1,wh-7);sQ(b,'#56615C',h+k,wy+wh-9-Math.round(6-Math.abs(k-6)),1,1);}
  b.restore();
  gaPut('shop',b,'window',wx,wy);if(!cmp)gaPut('shop',b,'curtain',wx+ww-3,wy-3);
  const dk=tx+23,bn=px+15,bk=(dR+px-1)/2,rk=sx+sw/2,cb=(pR+1.5+sx)/2,dm=(sx+sw+dx+11-arW(im.door)/2)/2;   // 書桌、打包桌、書櫃、層架、標本櫃、層架和門之間的中心線
  // 牆上的東西：都對齊底下那件家具的中心
  if(!cmp)stu(b,'cork',dk,44);stu(b,'map',bn,46);stu(b,'wallshelf',cb,40);stu(b,'clock',dm,28);
  // 窗下靠牆：攤平的紙箱和氣泡紙，打包時順手拿得到；書桌下的地毯
  if(!cmp){shStand(b,'cartons',wx+9,79);shStand(b,'bubble',wx+26,79);}
  b.globalAlpha=.8;gaPut('shop',b,'rug',dk-arW(im.rug)/2,82);b.globalAlpha=1;
  // 靠牆的家具
  shStand(b,'door',dx+11,78);shStand(b,'bookcase',bk,78);stu(b,'trays',bk,78-arH(im.bookcase)+.5);
  shStand(b,'cabinet',cb,78);const ct=78-arH(im.cabinet)+.5;stu(b,'microscope',cb-4.5,ct);stu(b,'notebooks',cb+5,ct);
  if(cb-pR>48){const m=(pR+cb-10)/2;shStand(b,'plant',m,79);stu(b,'photo2',m,38);stu(b,'photo1',m-11,38);stu(b,'photo3',m+11,38);}
  shStand(b,'rack',rk,78);
  if(dx-sx-sw>=26)shStand(b,'coat',dm+2,79);   // 柱子不在圖的正中間，補 2 格，柱子才在中心線上
  {const t=hallText('上架中','#F0DDB0',12),p=t.getContext('2d').getImageData(0,0,t.width,t.height).data;let l=t.width,r=0,u=t.height,d=0;   // 照字真正的筆畫置中，不是照字框
    for(let y=0;y<t.height;y++)for(let x=0;x<t.width;x++)if(p[(y*t.width+x)*4+3]){l=Math.min(l,x);r=Math.max(r,x+1);u=Math.min(u,y);d=Math.max(d,y+1);}
    const w=r-l,h=d-u,X=rk-w/2,Y=8;for(const q of[X,X+w-1])sQ(b,'#4A3A2C',q,5,1,3);sQ(b,'#3E2817',X-4,Y,w+8,h+5);sQ(b,'#5A3E26',X-3.5,Y+.5,w+7,h+4);sQ(b,'#7A5636',X-3.5,Y+.5,w+7,.5);b.drawImage(t,hq(X-l),Y+2.5-u);}
  // 書桌和上面的東西：東西放在桌面的中間，不壓在桌緣上
  shShadow(f,dk,86,46);stu(f,'desk',dk,86);for(const y of[74,78,81])sQ(f,'#C9A052',dk+13,y,2,1);   // 抽屜的銅把手
  gaPut('shop',f,'monitor',tx+7,SHM_Y);stu(f,'lamp',tx+3,71);stu(f,'keyboard',tx+33,71.5);stu(f,'mug',tx+42,71);
  // 打包桌：秤在左、膠帶在右，中間留給正在包的東西
  shShadow(f,bn,89,32);stu(f,'bench',bn,89);stu(f,'scale',bn-11,76.5);stu(f,'tape',bn+12,76.5);
  // 光：窗的日光往屋裡斜，吊燈正對打包桌
  if(!cmp){haPool(b,wx+ww/2+8,92,ww/2+4,7,day?'255,240,200':'150,170,220',o.sky==='sky_sun'?.05:.02);}
  gaPut('shop',b,'pendant',bn-arW(im.pendant)/2,0);haCone(b,bn,arH(im.pendant)-1,76,5,18,'255,214,140',day?.06:.13);
  haPool(f,dk-14,72,12,2,'255,214,140',day?.05:.12);
  // 最前面的兩個角落：電風扇吹向書桌，野外的工具箱靠門；人只走到 y 94，不會撞到
  if(!cmp){shStand(f,'fan',15,107);shStand(f,'basket',dk-31,89);}
  shStand(f,'crate',W-20,109);
}
// 螢幕：網頁跟原本一樣是上架的東西，有訂單就閃；內容在螢幕正中間
const SHM_Y=57;
function shopScreen2(o,g){
  const L=o.lay,x=L.tx+7.5,y=SHM_Y+.5,W=16.5,H=10;
  if(L.flash>0&&Math.floor(L.flash*4)%2===0){hQ(g,'#F4F1EA',x,y,W,H);hQ(g,'#4F86C6',x,y,W,1.5);mkE(g,x+W/2,y+5.5,3,3,'#E0505A');hQ(g,'#FFFFFF',x+W/2-.5,y+3.5,1,2.5);hQ(g,'#FFFFFF',x+W/2-.5,y+6.5,1,1);return;}
  hQ(g,'#EEF2F6',x,y,W,H);hQ(g,'#4F86C6',x,y,W,1.5);const its=o.shelf?o.shelf.sl.filter(Boolean):[];
  for(let k=0;k<6;k++){const cx=x+1.25+(k%3)*5,cy=y+2.25+Math.floor(k/3)*4,e=its[k],d=e&&SPEC[e.l.it.id];hQ(g,d?d.bg||'#C8BCA8':'#DCE2E8',cx,cy,4,3);if(d)mkE(g,cx+2,cy+1.5,1.2,1,d.fg);}
}
// 天氣或時間變了：只重畫背景，不影響正在走的人
function shopSkyTick(o){if(!o.shP||o.sky===shopSky())return;const b=o.bg.getContext('2d'),f=o.fg.getContext('2d');b.clearRect(0,0,o.W,o.H);f.clearRect(0,0,o.W,o.H);shopBg2(o,b,f,o.shP);}
// 門邊的包裹：三種不同的箱子疊成兩疊，上面的箱子放在下面那個的頂面上
const SHPAR=[['parcel_flat','parcel_sq','parcel_tall'],['parcel_sq','parcel_tall','parcel_flat']];
function shopParcels(o,g){const n=Math.min(o.parcels||0,6),L=o.lay,y=[84,85];for(let k=0;k<n;k++){const c=k%2,q=SHPAR[c][k>>1],i=GART.shop.im[q];if(!i)continue;gaStand('shop',g,q,L.pile-7+c*11,y[c]);y[c]-=arH(i)*.78;}}
function shopPack2(o,g){const P=o.pack,t=P.t,L=o.lay;if(t<2.3){g.drawImage(P.it,L.px+5,68);if(t>.8){hR(g,'rgba(214,236,246,.55)',L.px+4,67,10,9);for(let k=0;k<6;k++)hQ(g,'rgba(255,255,255,.9)',L.px+5+(k%3)*3,68.5+Math.floor(k/3)*3.5,1,1);}}
  if(t>=1.5)stu(g,t<2.9?'box_open':'parcel_sq',L.px+18,76.5);}

/* ---------- 剖石舞台 ---------- */
const splitArtOn=()=>GART.split.ok;
function drawBench2(x){
  gaPut('split',x,'wall',0,0);gaStand('split',x,'rack',14,30);gaStand('split',x,'shelf',82,24);gaStand('split',x,'lamp',48,arH(GART.split.im.lamp));
  haCone(x,48,arH(GART.split.im.lamp)-1,GROUND,6,34,'255,214,140',.1);
  gaPut('split',x,'bench',48-arW(GART.split.im.bench)/2,GROUND-1);
  gaStand('split',x,'vise',8,GROUND+1);gaStand('split',x,'goggles',88,GROUND+1);
  haPool(x,48,GROUND+2,34,2.5,'255,214,140',.08);
  if(!A.opened&&A.offL.y>-2)haPool(x,A.rx+A.rock.W/2,GROUND,A.rock.W/2+1,1.2,'10,6,4',.2);
}
// 每種岩石用哪一張圖；顏色再往這種岩石原本的顏色靠（k：靠多少）
const RKART={sand:['r_sand',.8],shell:['r_sand',.95],bone:['r_sand',.85],mud:['r_mud',.75],soil:['r_soil',.75],cobble:['r_cobble',.5],xtal:['r_marble',.5],clast:['r_breccia',.45],dark:['r_mn',.5],vein:['r_vein',.3],schist:['r_schist',.6],lam:['r_shale',.85]};
const RKLIGHT=['green','platten','plthick'];
function rockArt(rk,cls,rng){
  if(!splitArtOn())return null;const d=RKART[cls]||RKART.sand,nm=RKLIGHT.includes(rk)?'r_lime':d[0],im=GART.split.im[nm];if(!im)return null;
  const W2=im.width&~1,H2=im.height&~1,p=im.getContext('2d').getImageData(0,0,im.width,im.height).data,flip=rng()<.5,m=[0,0,0];let n=0;
  for(let i=0;i<p.length;i+=4)if(p[i+3]>127){m[0]+=p[i];m[1]+=p[i+1];m[2]+=p[i+2];n++;}
  const B=hx((ROCK[rk]||ROCK.sand).color),g=m.map((v,q)=>1+(Math.max(.4,Math.min(2.2,B[q]/(v/n||1)))-1)*d[1]);
  const at=(i,j)=>((im.height-H2+j)*im.width+(flip?W2-1-i:i))*4,on=(i,j)=>i>=0&&j>=0&&i<W2&&j<H2&&p[at(i,j)+3]>127;
  return{W:W2/2,H:H2/2,on,col:(i,j)=>{i=Math.max(0,Math.min(W2-1,i));j=Math.max(0,Math.min(H2-1,j));const a=at(i,j);return p[a+3]>127?toHex([0,1,2].map(q=>Math.min(255,p[a+q]*g[q]))):(ROCK[rk]||ROCK.sand).color;}};
}
// 地質鎚：把圖裡的每一點照角度取樣到半格的格子上，轉動時像素大小不變
let hamPx=null;const HAM_C={x:8,y:null};   // 圖裡鎚頭中心的位置
function drawHammer2(x,th){
  const im=GART.split.im.hammer;if(!hamPx)hamPx=im.getContext('2d').getImageData(0,0,im.width,im.height).data;
  const W=im.width,H=im.height,HX=HAM_C.x,HY=HAM_C.y==null?H/2:HAM_C.y,[hx0,hy0]=A.hand,ux=Math.cos(th),uy=Math.sin(th),vx=-uy,vy=ux,R=A.hL+8;
  for(let Y=Math.floor(Math.min(hy0,hy0+uy*A.hL)-10);Y<Math.max(hy0,hy0+uy*A.hL)+10;Y+=.5)for(let X=Math.floor(Math.min(hx0,hx0+ux*A.hL)-10);X<Math.max(hx0,hx0+ux*A.hL)+10;X+=.5){
    const dx=X+.25-hx0,dy=Y+.25-hy0,t=dx*ux+dy*uy,w=dx*vx+dy*vy;if(t<-3.2||t>R)continue;
    const back=A.hL-t,sx=Math.floor(HX+(back<5?back*2:10+(back-5)*(W-HX-10)/(A.hL-2))),sy=Math.floor(HY-w*2);
    if(sx<0||sy<0||sx>=W||sy>=H)continue;const a=(sy*W+sx)*4;if(hamPx[a+3]<128)continue;x.fillStyle=`rgb(${hamPx[a]},${hamPx[a+1]},${hamPx[a+2]})`;x.fillRect(X,Y,.5,.5);}
}
