/* ================= 展示廳：Gemini 重繪的圖 =================
   三、四星的綠色展廳換成點陣圖（圖在 assets/48a，原始流程在 art/scenes/hall/）。其他裝潢還是用程式畫的。
   由 hallBg、hallDrawCase、hallDrawVit、hallDrawPlat、hallDrawRope、hallDrawBench、hallDrawPlant 開頭的 hallArtOn() 切換。位置、走道、展示櫃的座標都不變，只換畫面；標本也是原本的畫法。圖的一個像素＝半格。
   分層由遠到近：第二展廳（拱門裡）→ 牆面 → 牆上的畫和壁燈 → 展示櫃 → 人、長椅、盆栽 → 光。 */
const HART={im:{},n:0,ok:false};
for(const k in ART_HALL){const i=new Image();i.onload=()=>{const c=cvs(i.width,i.height);c.getContext('2d').drawImage(i,0,0);HART.im[k]=arCv(c);if(++HART.n===Object.keys(ART_HALL).length){HART.ok=true;hallDirty();}};i.src=ART_HALL[k];}
const hallArtOn=()=>HART.ok&&hallTier()===2;
// 櫃子的玻璃是挖空的：算出玻璃的範圍，後面墊暗底、前面疊反光；標本放在櫃子裡墊子的高度（每個櫃子不一樣）
const haBoxC={};
function haBox(k){
  if(haBoxC[k])return haBoxC[k];const im=HART.im[k],w=im.width,h=im.height,d=im.getContext('2d').getImageData(0,0,w,h).data,on=(x,y)=>d[(y*w+x)*4+3]>0;
  const back=cvs(w,h),gl=cvs(w,h),b=back.getContext('2d'),g=gl.getContext('2d'),top=Array(w).fill(h),bot=Array(w).fill(-1);
  for(let x=0;x<w;x++)for(let y=0;y<h;y++)if(on(x,y)){if(y<top[x])top[x]=y;bot[x]=y;}
  for(let y=0;y<h;y++){let l=w,r=-1;for(let x=0;x<w;x++)if(on(x,y)){if(x<l)l=x;r=x;}
    if(r<w*.7||l>w*.3){l=2;r=w-3;}   // 沒有邊框的玻璃罩：只有上蓋和底座，中間整片都是玻璃
    const edge=x=>x===l+1||x===r-1;
    for(let x=l+1;x<r;x++){if(on(x,y)||y<top[x]||y>bot[x]||y>h*.76)continue;b.fillStyle='rgba(16,30,30,.55)';b.fillRect(x,y,1,1);
      const s=x+y*.6;g.fillStyle=edge(x)?'rgba(214,236,238,.4)':s%46<3?'rgba(255,255,255,.26)':s%46>5&&s%46<7?'rgba(255,255,255,.16)':'rgba(200,232,236,.06)';g.fillRect(x,y,1,1);}}
  let sit=Math.round(h*.45);const cx=w>>1;while(sit<h&&!on(cx,sit))sit++;
  return haBoxC[k]={back:arCv(back),gl:arCv(gl),sit:(h-sit)/2};
}
function haShow(c,k,cx,b,I){   // 一個櫃子：暗底 → 光 → 櫃子 → 標本 → 玻璃
  const o=haBox(k),im=HART.im[k],x=cx-arW(im)/2,y=b-arH(im);haPut2(c,o.back,x,y);haPool(c,cx,b-o.sit-7,8,10,'255,226,170',.1);haPut2(c,im,x,y);
  const sp=hallSpec(I);if(sp){c.save();if(I.st==='frag')c.globalAlpha=.75;c.drawImage(sp,cx-8,hq(b-o.sit-15));c.restore();if(I.st==='frag')hL(c,'#2B2420',cx-1,Math.round(b-o.sit-14),cx+1,Math.round(b-o.sit-4));}
  haPut2(c,o.gl,x,y);return o;
}
const haPut2=(c,i,x,y)=>c.drawImage(i,hq(x),hq(y));
const HA_CASES=['case','case_oak','case_shell','case_mahogany','case_black'];
// 主題展廳：壁紙換成那一廳的顏色，花紋的明暗照原圖
const haRoomC={};
function haRoom(){
  const w=HALL.room!=='main'&&WING_BY[HALL.room],R=HART.im.room;if(!w||!w.col)return R;const k=w.col.wall;if(haRoomC[k])return haRoomC[k];
  const c=cvs(R.width,R.height),x=c.getContext('2d');x.drawImage(R,0,0,R.width,R.height);const im=x.getImageData(0,0,R.width,R.height),d=im.data,[r,g,b]=hx(k);
  let s=0,n=0;const wall=i=>d[i+1]>d[i]+6&&d[i+1]>d[i+2];for(let i=0;i<d.length;i+=4){const y=i/4/R.width;if(y>58&&y<190&&wall(i)){s+=d[i]*.3+d[i+1]*.6+d[i+2]*.1;n++;}}
  s/=n||1;for(let i=0;i<d.length;i+=4){const y=i/4/R.width;if(y<40||y>190||!wall(i))continue;const l=(d[i]*.3+d[i+1]*.6+d[i+2]*.1)/s,m=.25+l*.75;d[i]=Math.min(255,r*m);d[i+1]=Math.min(255,g*m);d[i+2]=Math.min(255,b*m);}
  x.putImageData(im,0,0);return haRoomC[k]=arCv(c);
}
const haPut=(c,k,x,y)=>{const i=HART.im[k];c.drawImage(i,hq(x),hq(y));};                 // 左上角
const haStand=(c,k,cx,b)=>{const i=HART.im[k];haPut(c,k,cx-arW(i)/2,b-arH(i));};          // 底邊中間對齊
// 分階的光：一圈一圈的半透明橢圓，邊緣是硬的，像素才乾淨
function haPool(c,cx,cy,rx,ry,col,a){for(let k=0;k<4;k++){const t=1-k*.22;for(let y=-ry*t;y<=ry*t;y+=.5){const w=Math.sqrt(Math.max(0,1-(y/(ry*t))**2))*rx*t;c.fillStyle=`rgba(${col},${a})`;c.fillRect(hq(cx-w),hq(cy+y),hq(w*2),.5);}}}
function haCone(c,cx,y0,y1,w0,w1,col,a){for(let k=0;k<3;k++){const t=1-k*.28;for(let y=y0;y<y1;y+=.5){const p=(y-y0)/(y1-y0),w=(w0+(w1-w0)*p)*t;c.fillStyle=`rgba(${col},${(a*(1-p*.65)).toFixed(3)})`;c.fillRect(hq(cx-w),y,hq(w*2),.5);}}}
function haBg(L){
  const W=L.W,T=hallTheme(L),c=arCtx(HALL.bg),R=haRoom(),LIT='255,214,140';c.clearRect(0,0,W,HH);
  // 房間：天花板、牆、護牆板照原尺寸；牆少 5 格，地板拉到畫面底
  const put=(sy,sh,dy,dh)=>c.drawImage(R,0,sy,W*2,sh,0,dy,W,dh);put(0,108,0,55);put(118,110,55,55);put(228,R.height-228,110,HH-110);   // 圖已經接到最寬（640 格），不重複也不鏡射
  // 遠景：拱門後面的第二展廳，放在最右邊
  const ax=W-20,AW=arW(HART.im.arch);hR(c,'#141B26',ax-13,66,26,46);hR(c,'#2A2018',ax-13,102,26,10);haStand(c,'arch',ax,112);
  haPool(c,ax,114,12,2,'150,170,210',.05);
  // 門、星級牌
  haStand(c,'door',19,112);
  hallKeepsakes(c,T);hallStars(c,T,33,hallSrc().wing?27:40);
  // 牆上的畫：展示櫃上面的牆，位置照原本的規則
  const spots=[];for(let k=0;k<L.wall.length;k+=2){const a=L.wall[k],b=L.wall[k+1];spots.push(Math.round(b?(a.x+b.x+26)/2:a.x+13));}
  const ex=hallExOn(),pics=['pic_section','pic_crystal','pic_map'];
  const SRC0=hallSrc();if(SRC0.wing)hallWingDeco(c,T,L,SRC0);else spots.forEach((x,k)=>{if(ex&&Math.abs(x-W/2)<50||x>ax-AW)return;const p=pics[k%3],i=HART.im[p];x=Math.max(x,70+arW(i)/2);hR(c,'rgba(8,20,18,.35)',x-arW(i)/2+1,31,arW(i),arH(i));haPut(c,p,x-arW(i)/2,30);});
  if(ex)hallBanner(c,T,ex,Math.round(W/2));
  // 展示櫃之間的壁燈
  for(let k=0;k+1<L.wall.length;k++){const x=(L.wall[k].x+L.wall[k+1].x+26)/2;haWallLamp(c,x,64,LIT);}
  // 影子、光、展示櫃
  hR(c,'rgba(14,8,4,.38)',0,110,W,1.5);hR(c,'rgba(14,8,4,.18)',0,111.5,W,2.5);
  const lights=L.wall.map(o=>({x:o.x+13,y1:59,w:11})).concat(L.plats.map(p=>({x:p.x+PW/2,y1:HPLAT_B-4,w:42})));
  lights.forEach(l=>{haCone(c,l.x,16,l.y1,3,l.w+3,LIT,.17);haPool(c,l.x,l.w>20?HPLAT_B:HCASE_B+4,l.w+12,l.w>20?8:7,LIT,.11);haStand(c,'spot',l.x,17);});
  if(yrCny())hallCny(c);
  if(hallWet()){   // 下雨：濕腳印和傘桶
    [[24,113],[28,116],[23,119],[29,122],[25,125],[32,128],[27,131],[35,134]].forEach(([a,b],k)=>{c.fillStyle=`rgba(40,60,90,${.3-k*.03})`;c.fillRect(a,b,3,1.5);});
    haPool(c,40,114,7,1.5,'14,8,4',.12);haStand(c,'umbrella',40,115);}
  L.wall.forEach(o=>{const it=SRC0.cases[o.ci];haCase(c,T,o.x,it,hallInEx(it),HA_CASES[o.ci%HA_CASES.length]);if(!it&&SRC0.ghost)hallGhost(c,o.x,SRC0.ghost[o.ci]);});
}
function haWallLamp(c,x,y,col){haPool(c,x+1,y+12,13,15,col,.08);haPut(c,'walllamp',x-5,y);}
// 牆上的展示櫃：座標跟原本一樣（x 是左邊、底邊在 HCASE_B），玻璃高一點
function haCase(c,T,x,it,ex,kind){
  const B=HCASE_B,I=it&&(it.st==='ok'||it.st==='frag')?it:null,cx=x+13;
  haPool(c,cx,B,15,2,'14,8,4',.12);
  haShow(c,kind||'case',cx,B,I);
  if(I&&I.holo){hR(c,'#F2C94C',cx-1,B-58,2,2);hR(c,'#F2C94C',cx-2,B-57,4,1);}
  if(I&&I.cert==='fake')hR(c,'#B23A2E',cx+7,B-11,2,4);
  if(ex)for(const[a,b]of[[8,-49],[9,-50],[9,-49],[10,-49],[9,-48]])hR(c,'#F2C94C',cx+a,B+b,1,1);
}
function haBench(c,T,b){haPool(c,b.x+15,156,18,2,'14,8,4',.12);haStand(c,'bench',b.x+15,157);}
function haPlant(c,T,L){const e=L.wall.length?L.wall[L.wall.length-1].x+26:0,x=clamp(e+13,L.plant.x-12,L.plant.x+6);haPool(c,x,117,9,2,'14,8,4',.12);haStand(c,'palm',x,118);}
// 地板上的獨立展示櫃、大型展台、紅龍（四根柱子、三段繩子）
function haVit(c,T,x,it,ex){const I=it&&(it.st==='ok'||it.st==='frag')?it:null,B=HVIT_B;haPool(c,x+11,B,14,2,'14,8,4',.12);haShow(c,'vitrine',x+11,B,I);if(ex)hR(c,'#F2C94C',x+17,B-34,2,2);}
function haPlat(c,T,p){
  const it=hallSrc().plat[p.pi],x=p.x,B=HPLAT_B,im=HART.im.platform,top=B-arH(im);
  haPool(c,x+PW/2,B,PW/2+5,3,'14,8,4',.12);haStand(c,'platform',x+PW/2,B);
  if(it&&BIGART[it.id]){const a=bigArtCanvas(it.id);hR(c,'rgba(20,6,6,.3)',x+PW/2-arW(a)/2+4,top+1,arW(a)-8,1);c.drawImage(a,x+Math.round((PW-arW(a))/2),top+1.5-arH(a));}
  const sx=x+PW+4;hR(c,'#3A2E26',sx,B-10,1,10);hR(c,T.plate,sx-3,B-15,8,6);hQ(c,shade(T.plate,.25),sx-3,B-15,8,.5);[5,6,4].forEach((w,k)=>hQ(c,shade(T.plate,-.35),sx-2,B-13.5+k,w,.5));
}
function haRope(c,T,p){
  const x0=p.x-6,x1=p.x+PW+6,B=HROPE_B,n=3,im=HART.im.rope,PWX=9;   // 圖的左邊 9 像素是一根柱子
  for(let k=0;k<n;k++){const a=x0+(x1-x0)*k/n,b=x0+(x1-x0)*(k+1)/n;for(let t=0;t<=(b-a)*2;t++){const u=t/((b-a)*2),y=B-14+Math.sin(u*Math.PI)*5;hQ(c,'#C4504A',a+t/2,y,.5,.5);hQ(c,'#9E2F2F',a+t/2,y+.5,.5,1);hQ(c,'#5E1A1E',a+t/2,y+1.5,.5,.5);}}
  for(let k=0;k<=n;k++){const x=x0+(x1-x0)*k/n;haPool(c,x,B,4,1,'14,8,4',.12);c.drawImage(im,0,0,PWX,im.height,hq(x-PWX/4),B-im.height/2,PWX/2,im.height/2);}
}
