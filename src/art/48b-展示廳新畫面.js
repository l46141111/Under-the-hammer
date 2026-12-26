/* ================= 展示廳：Gemini 重繪的圖 =================
   三、四星的綠色展廳換成點陣圖（圖在 assets/48a，原始流程在 art/scenes/hall/）。其他裝潢還是用程式畫的。
   由 hallBg、hallDrawCase、hallDrawBench、hallDrawPlant 開頭的 hallArtOn() 切換。位置、走道、展示櫃的座標都不變，只換畫面；標本也是原本的畫法。圖的一個像素＝半格。
   分層由遠到近：第二展廳（拱門裡）→ 牆面 → 牆上的畫和壁燈 → 展示櫃 → 人、長椅、盆栽 → 光。 */
const HART={im:{},n:0,ok:false};
for(const k in ART_HALL){const i=new Image();i.onload=()=>{const c=cvs(i.width,i.height);c.getContext('2d').drawImage(i,0,0);HART.im[k]=arCv(c);if(++HART.n===Object.keys(ART_HALL).length){HART.ok=true;hallDirty();}};i.src=ART_HALL[k];}
const hallArtOn=()=>HART.ok&&HALL.room==='main'&&hallTier()===2;
const haPut=(c,k,x,y)=>{const i=HART.im[k];c.drawImage(i,hq(x),hq(y));};                 // 左上角
const haStand=(c,k,cx,b)=>{const i=HART.im[k];haPut(c,k,cx-arW(i)/2,b-arH(i));};          // 底邊中間對齊
// 分階的光：一圈一圈的半透明橢圓，邊緣是硬的，像素才乾淨
function haPool(c,cx,cy,rx,ry,col,a){for(let k=0;k<4;k++){const t=1-k*.22;for(let y=-ry*t;y<=ry*t;y+=.5){const w=Math.sqrt(Math.max(0,1-(y/(ry*t))**2))*rx*t;c.fillStyle=`rgba(${col},${a})`;c.fillRect(hq(cx-w),hq(cy+y),hq(w*2),.5);}}}
function haCone(c,cx,y0,y1,w0,w1,col,a){for(let k=0;k<3;k++){const t=1-k*.28;for(let y=y0;y<y1;y+=.5){const p=(y-y0)/(y1-y0),w=(w0+(w1-w0)*p)*t;c.fillStyle=`rgba(${col},${(a*(1-p*.65)).toFixed(3)})`;c.fillRect(hq(cx-w),y,hq(w*2),.5);}}}
function haBg(L){
  const W=L.W,T=hallTheme(L),c=arCtx(HALL.bg),R=HART.im.room,RW=R.width,LIT='255,214,140';c.clearRect(0,0,W,HH);
  // 房間：天花板、牆、護牆板照原尺寸；牆少 5 格，地板拉到畫面底
  const D=(sx,sw,dx)=>{const put=(sy,sh,dy,dh)=>c.drawImage(R,sx,sy,sw,sh,dx,dy,sw/2,dh);put(0,108,0,55);put(118,110,55,55);put(228,R.height-228,110,HH-110);};
  for(let x=0,k=0;x<W;x+=RW/2,k++){const w=Math.min(RW/2,W-x);if(k%2){c.save();c.translate(x+w,0);c.scale(-1,1);D(RW-w*2,w*2,0);c.restore();}else D(0,w*2,x);}
  // 遠景：拱門後面的第二展廳，放在最右邊
  const ax=W-20,AW=arW(HART.im.arch);hR(c,'#141B26',ax-13,66,26,46);hR(c,'#2A2018',ax-13,102,26,10);haStand(c,'arch',ax,112);
  haPool(c,ax,114,12,2,'150,170,210',.05);
  // 門、星級牌
  haStand(c,'door',19,112);
  hallKeepsakes(c,T);hallStars(c,T,33,40);
  // 牆上的畫：展示櫃上面的牆，位置照原本的規則
  const spots=[];for(let k=0;k<L.wall.length;k+=2){const a=L.wall[k],b=L.wall[k+1];spots.push(Math.round(b?(a.x+b.x+26)/2:a.x+13));}
  const ex=hallExOn(),pics=['pic_section','pic_crystal','pic_map'];
  spots.forEach((x,k)=>{if(ex&&Math.abs(x-W/2)<50||x>ax-AW)return;const p=pics[k%3],i=HART.im[p];hR(c,'rgba(8,20,18,.35)',x-arW(i)/2+1,31,arW(i),arH(i));haPut(c,p,x-arW(i)/2,30);});
  if(ex)hallBanner(c,T,ex,Math.round(W/2));
  // 展示櫃之間的壁燈
  for(let k=0;k+1<L.wall.length;k++){const x=(L.wall[k].x+L.wall[k+1].x+26)/2;haWallLamp(c,x,64,LIT);}
  // 影子、光、展示櫃
  hR(c,'rgba(14,8,4,.38)',0,110,W,1.5);hR(c,'rgba(14,8,4,.18)',0,111.5,W,2.5);
  const lights=L.wall.map(o=>({x:o.x+13,y1:59,w:11})).concat(L.plats.map(p=>({x:p.x+PW/2,y1:HPLAT_B-4,w:42})));
  lights.forEach(l=>{haCone(c,l.x,16,l.y1,3,l.w+3,LIT,.17);haPool(c,l.x,l.w>20?HPLAT_B:HCASE_B+4,l.w+12,l.w>20?8:7,LIT,.11);haStand(c,'spot',l.x,17);});
  if(yrCny())hallCny(c);
  const SRC0=hallSrc();L.wall.forEach(o=>{const it=SRC0.cases[o.ci];hallDrawCase(c,T,o.x,it,hallInEx(it));});
}
function haWallLamp(c,x,y,col){haPool(c,x+1,y+12,13,15,col,.08);haPut(c,'walllamp',x-5,y);}
// 牆上的展示櫃：座標跟原本一樣（x 是左邊、底邊在 HCASE_B），玻璃高一點
function haCase(c,T,x,it,ex){
  const B=HCASE_B,I=it&&(it.st==='ok'||it.st==='frag')?it:null,cx=x+13;
  haPool(c,cx,B,15,2,'14,8,4',.12);
  hR(c,'rgba(16,30,30,.5)',cx-11,B-51,22,35);haPool(c,cx,B-31,10,14,'255,226,170',.12);
  haStand(c,'case',cx,B);
  const sp=hallSpec(I);if(sp){c.save();if(I.st==='frag')c.globalAlpha=.75;c.drawImage(sp,cx-8,B-37.5);c.restore();if(I.st==='frag')hL(c,'#2B2420',cx-1,B-37,cx+1,B-26);}
  // 玻璃：很淡的一層，加兩道斜的反光
  hR(c,'rgba(200,232,236,.07)',cx-11,B-51,22,35);hQL(c,'rgba(255,255,255,.34)',cx-9,B-30,cx+1,B-50);hQL(c,'rgba(255,255,255,.2)',cx-8,B-29,cx+2,B-49);hQL(c,'rgba(255,255,255,.14)',cx-3,B-29,cx+7,B-49);
  if(I&&I.holo){hR(c,'#F2C94C',cx-1,B-58,2,2);hR(c,'#F2C94C',cx-2,B-57,4,1);}
  if(I&&I.cert==='fake')hR(c,'#B23A2E',cx+7,B-11,2,4);
  if(ex)for(const[a,b]of[[8,-49],[9,-50],[9,-49],[10,-49],[9,-48]])hR(c,'#F2C94C',cx+a,B+b,1,1);
}
function haBench(c,T,b){haPool(c,b.x+15,156,18,2,'14,8,4',.12);haStand(c,'bench',b.x+15,157);}
function haPlant(c,T,L){const x=L.plant.x-12;haPool(c,x,117,9,2,'14,8,4',.12);haStand(c,'palm',x,118);}
