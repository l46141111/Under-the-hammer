/* ================= 展示廳：Gemini 重繪的圖 =================
   三種裝潢各一套點陣圖：一、二星老房子（48a2）、三、四星綠色展廳（48a）、五星大理石廳（48a3）。原始流程在 art/scenes/ 的 hall、hall-old、hall-grand。
   由 hallBg、hallDrawCase、hallDrawVit、hallDrawPlat、hallDrawRope、hallDrawBench、hallDrawPlant 開頭的 hallArtOn() 切換。位置、走道、展示櫃的座標都不變，只換畫面；標本也是原本的畫法。畫面分三層粗細（Wei 2026/12/28）：背景（牆、地板、門、窗、門洞）一格 1 個像素塊、中景（靠牆的櫃子、家具、掛畫、燈）1.2 個、前景（展台、紅龍、獨立櫃、長椅、最前面的葉子）1.5 個，手機上約 1.5、1.25、1 點。
   分層由遠到近：第二個房間（拱門、廚房門裡）→ 牆面 → 牆上的畫、窗、燈 → 靠牆的家具和展示櫃 → 人、長椅、盆栽 → 光。 */
// 每種裝潢：pics 牆上的東西（輪流掛）、box 牆櫃（同一間展廳只用一種，Wei 2026/12/27 問「為甚麼每一個櫃子都長得不一樣」）、lamp 櫃子上面的燈和高度、sconce 櫃子之間的壁燈、fill 櫃子之間空位夠大時靠牆放的家具、lit 光的顏色、cone 光的濃度、wall 壁紙的範圍（圖的第幾列）、plat 骨架站在展台圖上緣往下幾格、rope 圖裡一根柱子的寬、cord 繩子的顏色、star 星級牌的高度
const HKIT={
  1:{src:ART_HALL_OLD,pics:['pic_column','win','pic_photo','hat','clock','calendar'],box:'case_teak',lamp:18,sconce:null,fill:['desk','chair','stool'],back:'rgba(46,34,24,.72)',lit:'255,226,160',cone:.09,wall:[27,85],plat:4},
  2:{src:ART_HALL,pics:['pic_section','pic_crystal','pic_map'],box:'case',lamp:17,sconce:'walllamp',fill:[],lit:'255,214,140',cone:.17,wall:[24,96],green:true,plat:1.5,rope:3.5,cord:['#C4504A','#9E2F2F','#5E1A1E']},
  3:{src:ART_HALL_GRAND,pics:['pic_map','pic_crystal','pic_coast','barometer','pic_badlands'],box:'case_marble',lamp:23,sconce:'sconce',fill:['vase','vase'],lit:'255,222,160',cone:.15,wall:[28,85],plat:5,rope:3.5,cord:['#B8485A','#8A2438','#4E1220']}};
const HART={};
for(const t in HKIT){const K=HKIT[t],ks=Object.keys(K.src).filter(k=>k!=='_u'),A=HART[t]={im:{},ok:false,box:{},room:{}};let n=0;
  for(const k of ks){const i=new Image();i.onload=()=>{const c=cvs(i.width,i.height);c.getContext('2d').drawImage(i,0,0);A.im[k]=arCv(c,K.src._u[k]);if(++n===ks.length){A.ok=true;hallDirty();}};i.src=K.src[k];}}
const hallArtOn=()=>HART[hallTier()].ok;
const haIm=k=>HART[hallTier()].im[k],haK=()=>HKIT[hallTier()];
// 量圖真正有畫的範圍：中心和底邊。標本、骨架的畫布四周留白不一樣，用畫布的寬度去置中會歪
const haMidC=new WeakMap();
function haMid(i){
  if(haMidC.has(i))return haMidC.get(i);const w=i.width,h=i.height,u=i.__u||1,d=i.getContext('2d').getImageData(0,0,w,h).data;let a=w,z=-1,b=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>20){if(x<a)a=x;if(x>z)z=x;b=y+1;}
  const o={x:(z<0?w:a+z+1)/2/u,b:(z<0?h:b)/u};haMidC.set(i,o);return o;
}
// 櫃子的玻璃是挖空的：算出玻璃的範圍，後面墊暗底、前面疊反光；標本放在櫃子裡墊子的高度（每個櫃子不一樣）
function haBox(k){   // 圖一格放 u 個像素
  const C=HART[hallTier()].box;if(C[k])return C[k];const im=haIm(k),u=im.__u,w=im.width,h=im.height,d=im.getContext('2d').getImageData(0,0,w,h).data,on=(x,y)=>d[(y*w+x)*4+3]>0;
  const back=cvs(w,h),gl=cvs(w,h),b=back.getContext('2d'),g=gl.getContext('2d'),top=Array(w).fill(h),bot=Array(w).fill(-1);
  for(let x=0;x<w;x++)for(let y=0;y<h;y++)if(on(x,y)){if(y<top[x])top[x]=y;bot[x]=y;}
  const span=y=>{let l=w,r=-1;for(let x=0;x<w;x++)if(on(x,y)){if(x<l)l=x;r=x;}return[l,r];},my=Math.round(h*.3),bare=span(my)[1]<0;   // 沒有邊框的玻璃罩：圖裡只有上蓋和底座，玻璃要自己畫
  let y0=0,y1=h;if(bare){y0=my;while(span(y0-1)[1]<0)y0--;y1=my;while(y1<h&&span(y1)[1]-span(y1)[0]<w*.85)y1++;}   // 從上蓋一路接到底座的檯面，墊子也罩在裡面
  for(let y=0;y<h;y++){let[l,r]=span(y);
    if(bare&&y>=y0&&y<y1){for(let x=1;x<w-1;x++){if(!on(x,y)){b.fillStyle=haK().back||'rgba(16,30,30,.55)';b.fillRect(x,y,1,1);}
      const s=(x+y*.6)*2/u,e=x===1||x===w-2;g.fillStyle=e?((y+x)%11<4?'#A7B5B0':'#87948F'):s%46<3?'rgba(255,255,255,.26)':s%46>5&&s%46<7?'rgba(255,255,255,.16)':'rgba(200,232,236,.06)';g.fillRect(x,y,1,1);}continue;}
    const edge=x=>x===l+1||x===r-1;
    for(let x=l+1;x<r;x++){if(on(x,y)||y<top[x]||y>bot[x]||y>h*.76)continue;b.fillStyle=haK().back||'rgba(16,30,30,.55)';b.fillRect(x,y,1,1);
      const s=(x+y*.6)*2/u;g.fillStyle=edge(x)?'rgba(214,236,238,.4)':s%46<3?'rgba(255,255,255,.26)':s%46>5&&s%46<7?'rgba(255,255,255,.16)':'rgba(200,232,236,.06)';g.fillRect(x,y,1,1);}}
  let sit=Math.round(h*.45);const cx=w>>1;while(sit<h&&!on(cx,sit))sit++;
  let gt=my,gl0=cx,gr=cx;while(gt>0&&!on(cx,gt-1))gt--;while(gl0>0&&!on(gl0-1,my))gl0--;while(gr<w-1&&!on(gr+1,my))gr++;   // 玻璃裡面的空間：標本左右、上面都要留空
  let l=cx,r=cx;const cy=Math.min(h-1,sit+2);while(l>0&&on(l-1,cy))l--;while(r<w-1&&on(r+1,cy))r++;   // 墊子的左右邊，標本要對準墊子中間
  return C[k]={mx:(r-l<w*.8?(l+r+1)/2:w/2)/u,back:arCv(back,u),gl:arCv(gl,u),sit:(h-sit)/u,fw:(gr-gl0+1)/u*.74,fh:(sit-gt)/u*.76};
}
function haShow(c,k,cx,b,I){   // 一個櫃子：暗底 → 光 → 櫃子 → 標本 → 玻璃
  const o=haBox(k),im=haIm(k),x=cx-arW(im)/2,y=b-arH(im);haPut2(c,o.back,x,y);haPool(c,cx,b-o.sit-7,8,10,'255,226,170',.1);haPut2(c,im,x,y);
  const sp=I&&I.t==='spec'&&specFit(I.id,o.fw,o.fh);if(sp){c.save();if(I.st==='frag')c.globalAlpha=.75;c.drawImage(sp,hq(x+o.mx-arW(sp)/2),hq(b-o.sit+1-arH(sp)));c.restore();if(I.st==='frag')hL(c,'#2B2420',cx-1,Math.round(b-o.sit-14),cx+1,Math.round(b-o.sit-4));}
  haPut2(c,o.gl,x,y);return o;
}
const haPut2=(c,i,x,y)=>c.drawImage(i,hq(x),hq(y));
// 主題展廳：壁紙換成那一廳的顏色，花紋的明暗照原圖
function haRoom(){
  const w=HALL.room!=='main'&&WING_BY[HALL.room],R=haIm('room'),K=haK(),C=HART[hallTier()].room;if(!w||!w.col)return R;const k=w.col.wall;if(C[k])return C[k];
  const c=cvs(R.width,R.height),x=c.getContext('2d');x.drawImage(R,0,0,R.width,R.height);const im=x.getImageData(0,0,R.width,R.height),d=im.data,[r,g,b]=hx(k),lum=i=>d[i]*.3+d[i+1]*.6+d[i+2]*.1;
  const wall=K.green?i=>d[i+1]>d[i]+6&&d[i+1]>d[i+2]:()=>true,a=K.wall[0]*R.width*4,z=K.wall[1]*R.width*4;let s=0,n=0;
  for(let i=a;i<z;i+=4)if(wall(i)){s+=lum(i);n++;}
  s/=n||1;for(let i=a;i<z;i+=4){if(!wall(i))continue;const m=.25+lum(i)/s*.75;d[i]=Math.min(255,r*m);d[i+1]=Math.min(255,g*m);d[i+2]=Math.min(255,b*m);}
  x.putImageData(im,0,0);return C[k]=arCv(c,R.__u);
}
const haPut=(c,k,x,y)=>{const i=haIm(k);c.drawImage(i,hq(x),hq(y));};                 // 左上角
const haStand=(c,k,cx,b)=>{const i=haIm(k);haPut(c,k,cx-arW(i)/2,b-arH(i));};          // 底邊中間對齊
// 分階的光：一圈一圈的半透明橢圓，邊緣是硬的，像素才乾淨
function haPool(c,cx,cy,rx,ry,col,a){for(let k=0;k<4;k++){const t=1-k*.22;for(let y=-ry*t;y<=ry*t;y+=.5){const w=Math.sqrt(Math.max(0,1-(y/(ry*t))**2))*rx*t;c.fillStyle=`rgba(${col},${a})`;c.fillRect(hq(cx-w),hq(cy+y),hq(w*2),.5);}}}
function haCone(c,cx,y0,y1,w0,w1,col,a){for(let k=0;k<3;k++){const t=1-k*.28;for(let y=y0;y<y1;y+=.5){const p=(y-y0)/(y1-y0),w=(w0+(w1-w0)*p)*t;c.fillStyle=`rgba(${col},${(a*(1-p*.65)).toFixed(3)})`;c.fillRect(hq(cx-w),y,hq(w*2),.5);}}}
function haBg(L){
  const W=L.W,T=hallTheme(L),K=haK(),c=arCtx(HALL.bg,AR3),R=haRoom(),LIT=K.lit;c.clearRect(0,0,W,HH);
  // 房間：天花板、牆、護牆板照原尺寸。圖已經接到最寬（640 格），不重複也不鏡射；有透視的地板要對準中間
  c.drawImage(R,K.green?0:Math.round((R.width-W)/2),0,W,HH,0,0,W,HH);
  // 遠景：右邊門洞後面的第二個房間
  const ax=W-20,AW=arW(haIm('arch'));if(K.green){hR(c,'#141B26',ax-12,74,24,38);hR(c,'#2A2018',ax-12,102,24,10);}haStand(c,'arch',ax,112);
  haPool(c,ax,114,12,2,K.green?'150,170,210':'255,214,150',.05);
  // 門、星級牌
  const dh=arH(haIm('door'));haStand(c,'door',19,112);
  if(yrCny()){c.save();c.translate(1.5,108-dh-46);hallCny(c);c.restore();}   // 春聯對齊這扇門的高度
  c.save();c.translate(-30,112-dh-14-(yrCny()?4:0)-14.5-56);hallKeepsakes(c,T);c.restore();hallStars(c,T,2.5,112-dh-(yrCny()?17:13));   // 星級牌和紀念品掛在門的正上方，跟門對齊
  // 牆上掛的東西：展示櫃上面的牆，位置照原本的規則；水平中線對齊
  const spots=[];for(let k=0;k<L.wall.length;k+=2){const a=L.wall[k],b=L.wall[k+1];spots.push(Math.round(b?(a.x+b.x+26)/2:a.x+13));}
  const ex=hallExOn(),SRC0=hallSrc(),hung=[];
  const backs=L.wallGap||[],pool=backs.length?K.pics.slice(1):K.pics;
  if(!SRC0.wing)backs.forEach(x=>{if(ex)return;const i=haIm('pic_big'),w=arW(i),h=arH(i);hR(c,'rgba(20,12,8,.3)',hq(x-w/2+1),33,w,h);c.drawImage(i,hq(x-w/2),32);hung.push([x-w/2,x+w/2]);});
  if(!SRC0.wing)spots.forEach((x,k)=>{if(backs.some(q=>Math.abs(q-x)<PW/2))return;if(ex&&Math.abs(x-W/2)<50||x>ax-AW)return;const p=pool[k%pool.length],i=haIm(p),w=arW(i),h=arH(i);const y=Math.max(K.green?26:29,(K.green?42:43)-h/2);
    if(p==='hat'){haPut(c,p,x-w/2,y);}else{hR(c,`rgba(20,12,8,${K.green||K.sconce?.3:.14})`,x-w/2+1,y+1,w,h);haPut(c,p,x-w/2,y);}hung.push([x-w/2,x+w/2]);
    if(p==='win'){c.save();c.globalCompositeOperation='lighter';for(let q=0;q<26;q+=.5){c.fillStyle=`rgba(255,236,190,${(.1*(1-q/40)).toFixed(3)})`;c.fillRect(hq(x-w/2+6+q*.5),116+q,w,.5);}c.restore();}});
  const banner=()=>{if(SRC0.wing)hallWingDeco(c,T,L,SRC0);if(ex)hallBanner(c,T,ex,Math.round(W/2));};if(K.green)banner();   // 另外兩種裝潢的燈比較低，布條要蓋在燈前面
  // 水晶吊燈：只掛在正中間；中間已經有畫就不掛
  if(haIm('chandelier')&&!ex&&!SRC0.wing){const w=arW(haIm('chandelier'))/2+2;let bx=null;for(let q=0;q<=4&&bx===null;q+=2)for(const x of[W/2+q,W/2-q])if(bx===null&&x-w>40&&x+w<ax-AW/2&&hung.every(([a,b])=>x+w<a||x-w>b))bx=x;
    if(bx!==null){haPool(c,bx,34,30,22,LIT,.05);haPut(c,'chandelier',bx-w+2,12);}}
  // 展示櫃之間：空位夠大就靠牆放一件家具，不夠就一盞壁燈
  const gaps=[];for(let k=0;k+1<L.wall.length;k++){const a=L.wall[k].x+26,b=L.wall[k+1].x;if(!L.plats.some(p=>p.x<b&&p.x+PW>a))gaps.push([a,b]);}   // 大型骨架後面不放家具和壁燈，會糊在一起
  const put1={},left=[...K.fill],m=Math.min(left.length,gaps.length);   // 每件家具只放一次，平均分散
  for(let q=0;q<m;q++){const g=Math.floor((q+.5)*gaps.length/m),f=left.findIndex(t=>arW(haIm(t))+5<=gaps[g][1]-gaps[g][0]);if(f>=0)put1[g]=left.splice(f,1)[0];}
  gaps.forEach(([a,b],k)=>{const x=(a+b)/2,f=put1[k];if(f){haPool(c,x,113,arW(haIm(f))/2+2,2,'14,8,4',.12);haStand(c,f,x,113.5);}
    if(K.sconce&&b-a>=12&&b-a<PW*.7&&!(K.green&&hung.some(([l,r])=>x>l&&x<r)))haWallLamp(c,x,64,LIT,K.sconce);});
  // 影子、光、展示櫃
  hR(c,'rgba(14,8,4,.38)',0,110,W,1.5);hR(c,'rgba(14,8,4,.18)',0,111.5,W,2.5);
  const lights=L.wall.map(o=>({x:o.x+13,y1:114-arH(haIm(K.box)),w:11})).concat(L.plats.map(p=>({x:p.x+PW/2,y1:HPLAT_B-4,w:42})));
  lights.forEach(l=>{haCone(c,l.x,K.lamp-1,l.y1,3,l.w+3,LIT,K.cone);haPool(c,l.x,l.w>20?HPLAT_B:HCASE_B+4,l.w+12,l.w>20?8:7,LIT,K.cone*.65);haStand(c,'spot',l.x,K.lamp+(K.green?0:arH(haIm('spot'))-3));});
  if(!K.green)banner();
  if(hallWet()){   // 下雨：濕腳印和傘桶
    [[24,113],[28,116],[23,119],[29,122],[25,125],[32,128],[27,131],[35,134]].forEach(([a,b],k)=>{c.fillStyle=`rgba(40,60,90,${.3-k*.03})`;c.fillRect(a,b,3,1.5);});
    haPool(c,40,114,7,1.5,'14,8,4',.12);haStand(c,'umbrella',40,115);}
  L.wall.forEach(o=>{const it=SRC0.cases[o.ci];haCase(c,T,o.x,it,hallInEx(it));if(!it&&SRC0.ghost)hallGhost(c,o.x,SRC0.ghost[o.ci]);});
}
function haWallLamp(c,x,y,col,k){haPool(c,x+1,y+(k==='sconce'?4:12),13,15,col,.08);haPut(c,k,k==='sconce'?x-arW(haIm(k))/2:x-5,y);}
// 牆上的展示櫃：座標跟原本一樣（x 是左邊、底邊在 HCASE_B），玻璃高一點
function haCase(c,T,x,it,ex){
  const B=HCASE_B,I=it&&(it.st==='ok'||it.st==='frag')?it:null,cx=x+13;
  haPool(c,cx,B,15,2,'14,8,4',.12);
  haShow(c,haK().box,cx,B,I);
  if(I&&I.holo){hR(c,'#F2C94C',cx-1,B-58,2,2);hR(c,'#F2C94C',cx-2,B-57,4,1);}
  if(I&&I.cert==='fake')hR(c,'#B23A2E',cx+7,B-11,2,4);
  if(ex)for(const[a,b]of[[8,-49],[9,-50],[9,-49],[10,-49],[9,-48]])hR(c,'#F2C94C',cx+a,B+b,1,1);
}
function haBench(c,T,b){haPool(c,b.x+15,156,18,2,'14,8,4',.12);haStand(c,'bench',b.x+15,157);}
function haPlant(c,T,L){const e=L.wall.length?L.wall[L.wall.length-1].x+26:0,x=clamp(e+13,L.plant.x-12,L.plant.x+6);haPool(c,x,117,9,2,'14,8,4',.12);haStand(c,'palm',x,118);}
// 地板上的獨立展示櫃、大型展台、紅龍（四根柱子、三段繩子）
function haVit(c,T,x,it,ex){const I=it&&(it.st==='ok'||it.st==='frag')?it:null,B=HVIT_B;haPool(c,x+11,B,14,2,'14,8,4',.12);haShow(c,'vitrine',x+11,B,I);if(ex)hR(c,'#F2C94C',x+17,B-34,2,2);}
function haPlat(c,T,p){
  const it=hallSrc().plat[p.pi],x=p.x,B=HPLAT_B,im=haIm('platform'),top=B-arH(im)+haK().plat;
  haPool(c,x+PW/2,B,PW/2+5,3,'14,8,4',.12);haStand(c,'platform',x+PW/2,B);
  if(it&&BIGART[it.id]){const a=bigArtCanvas(it.id);hR(c,'rgba(20,6,6,.3)',x+PW/2-arW(a)/2+4,top-.5,arW(a)-8,1);c.drawImage(a,hq(x+PW/2-haMid(a).x),top-haMid(a).b);}
  const sx=x+PW+4;hR(c,'#3A2E26',sx,B-10,1,10);hR(c,T.plate,sx-3,B-15,8,6);hQ(c,shade(T.plate,.25),sx-3,B-15,8,.5);[5,6,4].forEach((w,k)=>hQ(c,shade(T.plate,-.35),sx-2,B-13.5+k,w,.5));
}
function haRope(c,T,p){
  const x0=p.x-6,x1=p.x+PW+6,B=HROPE_B,n=3,im=haIm('rope'),PWX=haK().rope,cd=haK().cord;if(!im)return haCord(c,x0,x1,B);   // 圖的左邊 9 像素是一根柱子
  const q=2/3,r=v=>Math.round(v/q)*q,w=Math.round(PWX*im.__u);   // 繩子跟前景一樣粗
  for(let k=0;k<n;k++){const a=x0+(x1-x0)*k/n,b=x0+(x1-x0)*(k+1)/n;for(let t=0;t<=(b-a)/q;t++){const y=r(B-14+Math.sin(t*q/(b-a)*Math.PI)*5);cd.forEach((l,i)=>{c.fillStyle=l;c.fillRect(r(a)+t*q,y+i*q,q,q);});}}
  for(let k=0;k<=n;k++){const x=x0+(x1-x0)*k/n;haPool(c,x,B,4,1,'14,8,4',.12);c.drawImage(im,0,0,w,im.height,hq(x-w/im.__u/2),B-arH(im),w/im.__u,arH(im));}
}
// 老房子沒有紅龍：木樁拉一條麻繩
function haCord(c,x0,x1,B){
  const n=4;for(let k=0;k<n;k++){const a=x0+(x1-x0)*k/n,b=x0+(x1-x0)*(k+1)/n;for(let t=0;t<=(b-a)*2;t++){const y=B-9+Math.sin(t/((b-a)*2)*Math.PI)*2.5;hQ(c,t%3?'#C9B088':'#8E7650',a+t/2,y,.5,.5);hQ(c,'#7A6442',a+t/2,y+.5,.5,.5);}}
  for(let k=0;k<=n;k++){const x=hq(x0+(x1-x0)*k/n);haPool(c,x,B,3,1,'14,8,4',.12);hQ(c,'#6B4A2E',x-1,B-11,2,11);hQ(c,'#8E6640',x-1,B-11,.5,11);hQ(c,'#4A3220',x+.5,B-11,.5,11);hQ(c,'#A87C50',x-1,B-11.5,2,.5);hQ(c,'#C9B088',x-1,B-9.5,2,1);}
}
// 前景：畫面最前面兩個角落探進來的葉子，壓暗，跟後面拉開距離。只佔角落，不擋走道和展示櫃
let haFrontC=null;
function haFront(c,L){
  if(hallTier()!==2)return;
  if(!haFrontC){const p=haIm('leaf'),w=p.width,h=Math.round(p.height*.6),q=cvs(w,h),x=q.getContext('2d');x.drawImage(p,0,0,w,h,0,0,w,h);x.globalCompositeOperation='source-atop';x.fillStyle='rgba(10,20,20,.62)';x.fillRect(0,0,w,h);haFrontC=arCv(q,p.__u);}
  const q=haFrontC,w=arW(q),h=arH(q);
  c.drawImage(q,hq(-w*.55),HH-h*.72,w,h);c.save();c.translate(L.W,0);c.scale(-1,1);c.drawImage(q,hq(-w*.62),HH-h*.6,w,h);c.restore();
}
