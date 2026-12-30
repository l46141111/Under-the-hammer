/* ================= 剖開岩塊的演出（2026/12/27 整段重做） =================
   Wei：「那個敲開的動畫你直接全部重做吧，現在這樣太可怕了。」
   分鏡（2026/12/28 第三次改）：Wei 說從撬開、碎裂到露出標本「怪怪的 不太合理」，一束束的光很醜。前兩次的規矩照舊：發光後石頭不動、不畫手。
         石塊：鑿子從上面敲三下，裂縫先往下、再往兩邊分岔，石頭前面裂成四塊 → 工具收走，光只在裂縫裡 → 前面四塊鬆開，一塊一塊往前倒，
         落在桌上、斷面朝上（上面留著標本的印子）→ 後半塊沒東西撐著，也往後倒在沙袋上，只有標本留在空中、升高一點，四周都不擋（Wei 2026/12/29）。
         石板（頁岩、片岩、板狀石灰岩）：從側面沿著層面敲開，上面那一片像翻書一樣掀起來，掀到直立以後往後翻倒；標本留在空中，下面那片留著印子。
         稀有度只用顏色表示：裂縫裡的光、標本外圍一圈會呼吸的亮邊、幾顆小星星。沒有光束。
   畫面 112×106，全部用同一種大小的像素，跟標本圖一樣；不旋轉圖片、不用模糊的光。
   敲擊時提示色一階一階往上跳，最後那一階才是真正的提示色；機率和規則都沒有變。 */
const SPW=112,SPH=96,SPT=10,SP_CX=56,SP_BASE=79;   // 石頭底部的高度；SPT：上面多留一段，舉起鎚子才不會撞到燈
const SPI={im:{},n:0};
for(const k in SPL_IMG){const i=new Image();i.onload=()=>{const c=cvs(i.width,i.height);c.getContext('2d').drawImage(i,0,0);SPI.im[k]=c;SPI.n++;};i.src=SPL_IMG[k];}
const SP_ROCK={sand:'sand',shell:'sand',bone:'sand',mud:'mud',soil:'soil',cobble:'cobble',xtal:'marble',clast:'breccia',dark:'mn',vein:'vein',schist:'schist',lam:'shale'},SP_PALE=['platten','plthick','bvmarl','belmarl'],
  SP_TINT=['sand','mud','soil','shale','platy'],SP_STEP={gray:['gray','gray','gray'],blue:['gray','gray','blue'],green:['gray','blue','green'],red:['blue','green','red'],rainbow:['green','red','rainbow']};
let SP=null;
const spR=(x,c,i,j,w,h)=>{x.fillStyle=c;x.fillRect(Math.round(i),Math.round(j),w||1,h||1);};
const spRGBA=(c,a)=>{const h=hx(c);return `rgba(${h[0]|0},${h[1]|0},${h[2]|0},${a})`;};
const spCue=(k,q)=>k==='rainbow'?['#FF4A3D','#FFB52E','#F2E94E','#3BD47A','#4FA3FF','#B34FFF'][((q%6)+6)%6]:k==='gray'?'#E8D9B0':CUE_HEX[k];

/* ---------- 石頭：外皮、裂縫、兩半、打開後的斷面 ---------- */
function spRock(rk){
  const cls=RK_CLASS[rk]||'sand',slab=cls==='lam'||cls==='schist',key=SP_PALE.includes(rk)?'platy':SP_ROCK[cls],src=SPI.im[key]||SPI.im.sand,W=src.width,H=src.height;
  const c=cvs(W,H),x=c.getContext('2d');x.drawImage(src,0,0);const im=x.getImageData(0,0,W,H),d=im.data,base=hx((ROCK[rk]||ROCK.sand).color),on=(i,j)=>i>=0&&j>=0&&i<W&&j<H&&d[(j*W+i)*4+3]>0;
  // 單一材質的岩石，染成跟野外那一層一樣的顏色，明暗照原圖
  if(SP_TINT.includes(key)){let s=0,n=0;const lum=k=>d[k]*.3+d[k+1]*.59+d[k+2]*.11;for(let k=0;k<d.length;k+=4)if(d[k+3]){s+=lum(k);n++;}s/=n;
    for(let k=0;k<d.length;k+=4)if(d[k+3]){const f=lum(k)/s;for(let q=0;q<3;q++)d[k+q]=clamp(d[k+q]*.3+base[q]*f*.7,0,255);}}
  x.putImageData(im,0,0);
  if(cls==='shell'||cls==='bone'){const R=seedRng('sp'+rk);for(let k=0;k<(cls==='shell'?11:6);k++){const i=6+(R()*(W-14)|0),j=8+(R()*(H-16)|0);if(!on(i,j)||!on(i+4,j+2))continue;
    if(cls==='shell'){spR(x,'#F0E6CE',i,j,3);spR(x,'#F0E6CE',i-1,j+1);spR(x,'#C9B68E',i+3,j+1);spR(x,'#8A6A42',i,j+1,3);}else{spR(x,'#EADFC4',i,j,4);spR(x,'#C2AE88',i,j+1,4);spR(x,'#EADFC4',i-1,j-1);spR(x,'#EADFC4',i+4,j-1);}}}
  // 三個代表色：斷面用，比外皮新鮮、淺一點
  const cols=[];for(let k=0;k<d.length;k+=4)if(d[k+3])cols.push([d[k]*.3+d[k+1]*.59+d[k+2]*.11,k]);cols.sort((a,b)=>a[0]-b[0]);
  const at=f=>{const k=cols[Math.floor((cols.length-1)*f)][1];return toHex([d[k],d[k+1],d[k+2]]);},dk=at(.12),md=at(.5),lt=at(.8);
  // 裂縫：直直往下（石板是沿著層面往左），只有小小的彎折
  const n=slab?W:H,path=[],mid=slab?Math.round(H*.55):Math.round(W/2);let p=slab?mid:mid+4;for(let k=0;k<n;k++){if(slab?k%3===0&&Math.random()<.6:k%3===0&&Math.random()<.9){const m=slab?mid:Math.round(mid+4-8*k/n);p+=p>m+1?-1:p<m-1?1:Math.random()<.5?-1:1;}path.push(p);}
  // 裂縫的每一格 [x,y,什麼時候裂到]。石塊的裂縫往下走完，再從中間往左右各分一條，前面就分成四塊
  const crk=[],side=(i,j)=>slab?(j<path[i]?0:1):(i<path[j]?0:2)+(j<(i<path[j]?bl:br)[i]?0:1),bl=[],br=[];
  if(slab)for(let k=W-1;k>=0;k--){crk.push([k,path[k],(W-1-k)/W]);const q=path[k-1];if(q!=null&&q!==path[k])crk.push([k,q,(W-1-k)/W]);}
  else{
    const y1=Math.round(H*.3),y2=Math.round(H*.58);let a=y1,b=y2;
    for(let i=mid+3;i>=0;i--){if(i%2===0)a+=Math.random()<.85?1:0;bl[i]=a;}for(let i=mid-3;i<W;i++){if(i%3===0)b+=Math.random()<.7?1:0;br[i]=b;}
    for(let j=0;j<H;j++){crk.push([path[j],j,j/H*.62]);if(j&&path[j]!==path[j-1])crk.push([path[j-1],j,j/H*.62]);}
    for(let i=path[y1]-1;i>=0;i--){const t=.62+(path[y1]-i)/mid*.38;crk.push([i,bl[i],t]);if(bl[i+1]!==bl[i])crk.push([i,bl[i+1],t]);}
    for(let i=path[y2]+1;i<W;i++){const t=.62+(i-path[y2])/mid*.38;crk.push([i,br[i],t]);if(br[i-1]!==br[i])crk.push([i,br[i-1],t]);}
  }
  const lines=crk.filter(q=>on(q[0],q[1])),dist=new Uint8Array(W*H).fill(99);lines.forEach(([a,b])=>{for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++)if(on(a+i,b+j)){const k=(b+j)*W+a+i;dist[k]=Math.min(dist[k],Math.round(Math.hypot(i,j)));}});
  const part=q=>{const h=cvs(W,H),y=h.getContext('2d');y.drawImage(c,0,0);for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(side(i,j)!==q)y.clearRect(i,j,1,1);return h;},parts=(slab?[0,1]:[0,1,2,3]).map(part);
    const lid=slab?path.map((q,i)=>{let t=0;while(t<q&&!on(i,t))t++;let b=q;while(b>t&&!on(i,b-1))b--;return b>t?[t,b]:null;}):null;   // 石板上面那片，每一直行的上下範圍
  return{lid,c,W,H,slab,path,on,lines,dist,parts,dk,md,lt,cls,key,col:ROCK[rk].color,x0:SP_CX-Math.round(W/2),y0:SP_BASE-H};
}
// 打開後的斷面：外形照石頭（石板是攤開的層面），外圈是舊的外皮，裡面是新鮮的顏色，有大片的起伏
function spFace(K,sprite){
  const W=K.W,H=K.slab?42:K.H,c=cvs(W,H),x=c.getContext('2d'),R=Math.random,cut=[0,1,2,3].map(()=>3+R()*11),wob=[...Array(20)].map(()=>R()*3);
  const ins=(i,j)=>K.slab?i>=wob[(j/3|0)%20]&&i<W-wob[(j/4|0)%20]&&j>=wob[(i/4|0)%20]&&j<H-wob[(i/5|0)%20]&&i+j>=cut[0]&&W-1-i+j>=cut[1]&&i+H-1-j>=cut[2]&&W-1-i+H-1-j>=cut[3]:K.on(i,j);
  const g=[...Array(80)].map(()=>R()),nz=(i,j,s)=>{const a=i/s,b=j/s,u=a|0,v=b|0,f=a-u,t=b-v,q=(m,o)=>g[(m*7+o*13)%80];return (q(u,v)*(1-f)+q(u+1,v)*f)*(1-t)+(q(u,v+1)*(1-f)+q(u+1,v+1)*f)*t;};
  const fr=mix(K.lt,'#FFFFFF',.12),m1=mix(K.md,K.lt,.55),m2=mix(K.md,K.lt,.1);
  const col=(i,j)=>{let v=nz(i+3,j+5,8);if(K.cls==='lam'||K.cls==='schist')v=v*.6+nz(i+1,j*2.5,11)*.4;let k=v>.62?fr:v>.38?m1:m2;const h=hHash(i*3+1,j*5+2);if(K.key==='sand'&&h>.9)k=shade(k,-.12);if(K.key==='schist'&&h>.93)k='#F2F6F2';if(K.key==='marble'&&h>.95)k='#FFFFFF';
    if(K.key==='breccia'){const q=nz(i+20,j+9,5);if(q>.72)k='#4A443E';else if(q>.67)k='#6A6058';}if(K.key==='vein'&&Math.abs(i-j*1.1-4)<1.6)k=h>.7?'#3E9C8A':'#EDEAE0';return k;};
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){if(!ins(i,j))continue;const e=(r)=>!ins(i-r,j)||!ins(i+r,j)||!ins(i,j-r)||!ins(i,j+r);
    spR(x,e(1)?shade(K.dk,-.35):e(2)?(K.slab&&hHash(i>>1,j>>1)>.45?m2:K.dk):!K.slab&&e(3)?(!ins(i-3,j)||!ins(i,j-3)?m2:mix(K.lt,'#FFFFFF',.35)):col(i,j),i,j);}
  const plain=cvs(W,H);plain.getContext('2d').drawImage(c,0,0);
  // 標本嵌在正中間：原圖不動，只在斷面上挖一圈凹下去的陰影
  let sx=0,sy=0,sp=null;const imp=cvs(W,H),z=imp.getContext('2d');z.drawImage(plain,0,0);
  if(sprite){sp=cvs(32,32);sp.getContext('2d').drawImage(sprite,0,0,sprite.width,sprite.height,0,0,32,32);const sd=sp.getContext('2d').getImageData(0,0,32,32).data,s=(i,j)=>i>=0&&j>=0&&i<32&&j<32&&sd[(j*32+i)*4+3]>40;
    let a0=32,a1=0,b0=32,b1=0;for(let j=0;j<32;j++)for(let i=0;i<32;i++)if(s(i,j)){a0=Math.min(a0,i);a1=Math.max(a1,i);b0=Math.min(b0,j);b1=Math.max(b1,j);}
    // 印子是凹下去的：標本凸的地方變暗、凹的地方變亮
    const lv=[];for(let k=0;k<4096;k+=4)if(sd[k+3]>40)lv.push(sd[k]*.3+sd[k+1]*.59+sd[k+2]*.11);lv.sort((a,b)=>a-b);const l1=lv[lv.length*.3|0],l2=lv[lv.length*.65|0];
    sx=Math.round(W/2-(a0+a1+1)/2);sy=Math.round(H/2-(b0+b1+1)/2);
    for(let j=-2;j<34;j++)for(let i=-2;i<34;i++){const X=sx+i,Y=sy+j;if(!ins(X,Y))continue;
      if(s(i,j)){const o=(j*32+i)*4,v=sd[o]*.3+sd[o+1]*.59+sd[o+2]*.11;spR(z,!s(i-1,j)||!s(i,j-1)||!s(i+1,j)||!s(i,j+1)?shade(m2,-.5):v<l1?fr:v<l2?m2:shade(m2,-.28),X,Y);continue;}
      if(s(i+1,j)||s(i,j+1))spR(x,shade(m2,-.42),X,Y);else if(s(i-1,j)||s(i,j-1))spR(x,mix(fr,'#FFFFFF',.3),X,Y);}
  }
  // 標本外圍兩圈亮邊的位置
  const ring=[];if(sp){const sd=sp.getContext('2d').getImageData(0,0,32,32).data,s=(i,j)=>i>=0&&j>=0&&i<32&&j<32&&sd[(j*32+i)*4+3]>40;for(let j=-2;j<34;j++)for(let i=-2;i<34;i++){if(s(i,j))continue;const n=(r)=>s(i-r,j)||s(i+r,j)||s(i,j-r)||s(i,j+r);if(n(1))ring.push([i,j,1]);else if(n(2)||s(i-1,j-1)||s(i+1,j-1)||s(i-1,j+1)||s(i+1,j+1))ring.push([i,j,2]);}}
  // 掉下來的碎塊：正面是原本的外皮，背面是上下翻過來的斷面，帶著標本的印子
  const flip=cvs(W,H),q=flip.getContext('2d');q.translate(0,H);q.scale(1,-1);q.drawImage(imp,0,0);
  const solid=(im,col)=>{const o=cvs(im.width,im.height),u=o.getContext('2d');u.drawImage(im,0,0);u.globalCompositeOperation='source-in';u.fillStyle=col;u.fillRect(0,0,o.width,o.height);return o;};
  const bits=K.slab?[]:K.parts.map((f,k)=>{const D=f.getContext('2d').getImageData(0,0,W,H).data;let a=W,b=0,t=H,e=0;for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(D[(j*W+i)*4+3]){a=Math.min(a,i);b=Math.max(b,i);t=Math.min(t,j);e=Math.max(e,j);}
    const w=b-a+1,h=e-t+1,A1=cvs(w,h),B=cvs(w,h),u=B.getContext('2d');A1.getContext('2d').drawImage(f,-a,-t);u.translate(0,h);u.scale(1,-1);u.drawImage(A1,0,0);u.setTransform(1,0,0,1,0,0);u.globalCompositeOperation='source-in';u.drawImage(flip,-a,-(H-1-e));
    return{a:A1,b:B,e:solid(A1,shade(K.dk,-.12)),e2:solid(B,shade(K.dk,-.12)),i:a,j:t,w,h,dx:[-15,-4,12,6][k],fl:[95,92,95,88][k],at:[.24,.04,.34,.12][k]};});
  // 標本停在倒下的石頭上面，底邊離石頭四格，整件都看得到
  let up=0;if(sp){let t=32,b=0;const sd=sp.getContext('2d').getImageData(0,0,32,32).data;for(let j=0;j<32;j++)for(let i=0;i<32;i++)if(sd[(j*32+i)*4+3]>40){t=Math.min(t,j);b=Math.max(b,j);}up=clamp(sy+b+1-(K.slab?36:H-Math.round(H*.42)-9),0,(K.slab?K.y0+K.path[K.W>>1]-7-H:K.y0)+sy+t-1);}
  const top=Array.from({length:W},(_,i)=>{for(let j=0;j<H;j++)if(ins(i,j))return j;return -1;});
  return{top,up,c,imp,flip,bits,ring,W,H,sp,sx,sy,x0:K.x0,y0:K.slab?K.y0+3-H:K.y0};
}

/* ---------- 鎚子和鑿子 ---------- */
// 鎚子：逐格畫（不旋轉圖片）。deg 是從手指向鎚頭的方向，鎚面朝那個方向的左手邊
const spHamC={},SP_HL=21;
function spHam(deg){
  if(spHamC[deg])return spHamC[deg];const N=72,c=cvs(N,N),x=c.getContext('2d'),th=deg*Math.PI/180,ux=Math.cos(th),uy=Math.sin(th),fx=uy,fy=-ux,g=new Map();
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const dx=i+.5-N/2,dy=j+.5-N/2,a=dx*ux+dy*uy,b=dx*fx+dy*fy;let col=null;const half=b<-2?Math.max(.5,2.6-(-2-b)*.38):b>4?3.1:2.6;
    if(b>=-8&&b<=6.6&&Math.abs(a)<=half)col=b>5.4?'#59636A':b>4&&b<=4.8?'#7C878D':a>half-1.4?'#EEF3F5':a>-half+1.4?'#AAB5BB':'#6E797F';
    else if(a<0&&a>=-SP_HL-5&&Math.abs(b)<=1.6)col=a<-SP_HL+7?(Math.floor(-a)%3?'#2F4A7A':'#22365C'):b<-.5?'#D69C60':b<.6?'#A87240':'#74491F';if(col)g.set(j*N+i,col);}
  g.forEach((_,k)=>[1,-1,N,-N].forEach(d=>{if(!g.has(k+d))spR(x,'#1A1512',(k+d)%N,Math.floor((k+d)/N));}));g.forEach((col,k)=>spR(x,col,k%N,Math.floor(k/N)));
  return spHamC[deg]={c,ux,uy,fx:fx*7.2,fy:fy*7.2,N};
}
// 鑿子：直的（尖端朝下）或平的（尖端朝左）。tx,ty 是尖端
function spChisel(x,tx,ty,flat){
  const L=14;for(let k=0;k<L;k++){const w=k<2?1:k<4?2:3,rows=k>L-3?['#8C969C','#C9D1D5','#6E797F','#59636A']:['#EEF3F5','#A3AEB4','#6E797F'],ww=k>L-3?5:w;
    for(let a=-1;a<=ww;a++){const o=a<0||a===ww,c=o?'#1A1512':rows[Math.min(rows.length-1,ww===1?0:Math.floor(a*rows.length/ww))],q=a-Math.floor(ww/2);flat?spR(x,c,tx+k,ty+q):spR(x,c,tx+q,ty-k);}}
  flat?spR(x,'#1A1512',tx+L,ty-2,1,5):spR(x,'#1A1512',tx-2,ty-L,5,1);
}

/* ---------- 背景：牆、燈、工作台、沙袋（之後換圖，改這一個函式就好） ---------- */
function spBg(){
  if(spBg.c)return spBg.c;const c=cvs(SPW,SPH+SPT),x=c.getContext('2d');spR(x,'#1C2422',0,0,SPW,SPH+SPT);if(SPI.im.wall){x.drawImage(SPI.im.wall,0,0,SPW,SPT,0,SPT,SPW,-SPT);x.drawImage(SPI.im.wall,0,SPT);}x.translate(0,SPT);
  // 工作台：從稍微高一點的地方往下看，桌面有深度，碎塊才有地方落；最下面是桌子的前緣
  spR(x,'#3A281A',0,71,SPW,1);spR(x,'#6B4827',0,72,SPW,6);spR(x,'#7A5530',0,78,SPW,8);spR(x,'#87602F',0,86,SPW,6);spR(x,'#A87C48',0,92,SPW,1);spR(x,'#4E331C',0,93,SPW,3);
  for(const j of[77,85])spR(x,'#54381F',0,j,SPW,1);
  for(let i=0;i<SPW;i++){const h=hHash(i,3);if(h>.7)spR(x,'#5F4122',i,73+(h*90|0)%4,3+(h*30|0)%5);if(h<.25)spR(x,'#694825',i,79+(h*60|0)%5,4+(h*40|0)%6);if(h>.4&&h<.6)spR(x,'#765229',i,87+(h*80|0)%4,4+(h*30|0)%6);}
  // 沙袋：正中間，中央被壓下去一點
  for(let i=0;i<60;i++){const u=(i-29.5)/30,t=SP_BASE-4+Math.round(1.6*(1-Math.min(1,u*u*2.4)))+(Math.abs(u)>.9?2:0),b=SP_BASE+6-(Math.abs(u)>.93?2:0);for(let j=t;j<=b;j++)spR(x,j===t?'#D8C79A':j===b?'#5A4A30':j>b-3?'#8C7850':(i*3+j*2)%7===0?'#A38E62':'#B7A273',26+i,j);spR(x,'#4A3320',26+i,b+1);}
  for(const i of[27,83])spR(x,'#6B5A38',i,SP_BASE,1,4);
  // 燈罩
  x.translate(0,-SPT);spR(x,'#15191A',55,0,2,2);for(let j=0;j<5;j++){const w=5+j*2;spR(x,'#1A1512',SP_CX-w-1,2+j,w*2+2);spR(x,j===4?'#5E7F6E':'#2F5A4A',SP_CX-w,2+j,w*2);spR(x,'#4F8A74',SP_CX-w,2+j,2);}spR(x,'#FFF3C4',SP_CX-7,7,14);
  return SPI.im.wall?spBg.c=c:c;
}
// 前面的碎塊往前倒：u=0 還在原位，u=1 平躺在桌上、斷面朝上。只縮放高度，不旋轉圖片
function spFall(x,b,u,K,loose){
  const v0=Math.cos(25*Math.PI/180),a=u*90*Math.PI/180+25*Math.PI/180,v=Math.cos(a)/v0,T=Math.round(5*Math.sin(a)*(u>0?1:0)),h=Math.max(1,Math.round(b.h*Math.abs(v))),lie=Math.round(b.h*.466);
  const X=Math.round(K.x0+b.i+b.dx*u+(b.dx<0?-1:1)*loose),y0=K.y0+b.j+b.h,y1=b.fl-lie+T,hy=Math.round(y0+(y1-y0)*u*u)+(u===0&&b.at<.2?loose:0);
  if(v>0){for(let q=T;q>0;q--)x.drawImage(b.e,0,0,b.w,b.h,X,hy-h-q,b.w,h);x.drawImage(b.a,0,0,b.w,b.h,X,hy-h,b.w,h);}
  else{for(let q=0;q<T;q++)x.drawImage(b.e2,0,0,b.w,b.h,X,hy-q,b.w,h);x.drawImage(b.b,0,0,b.w,b.h,X,hy-T,b.w,h);}
}

/* ---------- 每一格 ---------- */
function spBits(px,py,n,o){o=o||{};for(let k=0;k<n;k++){const a=o.a==null?-Math.PI*(.1+Math.random()*.8):o.a+(Math.random()-.5)*(o.s||1),v=(o.v||1)*(.5+Math.random());SP.ps.push({x:px+(Math.random()-.5)*(o.w||2),y:py,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:.09,s:Math.random()<.35?2:1,c:o.c||pick([SP.K.dk,SP.K.md,SP.K.lt]),t:0,fy:85+Math.random()*7|0,life:40+Math.random()*50|0,rest:Math.random()<.5});}}
function spDust(px,py,n,w){for(let k=0;k<n;k++)SP.ps.push({dust:1,x:px+(Math.random()-.5)*w,y:py,vx:(Math.random()-.5)*.9,vy:-Math.random()*.25,g:0,r:1+Math.random()*1.5,c:mix(SP.K.lt,'#EDE6D6',.3),t:0,life:22+Math.random()*18|0});}
function spStep(){
  const P=SP;P.f++;if(P.shake>0)P.shake--;if(P.hit>0)P.hit--;
  P.ps.forEach(p=>{p.t++;if(p.still)return;p.vy+=p.g;p.x+=p.vx;p.y+=p.vy;if(p.dust)p.vx*=.94;else if(p.y>=p.fy){p.y=p.fy;if(p.vy>.7){p.vy*=-.3;p.vx*=.5;}else if(p.rest&&p.x>1&&p.x<SPW-2){p.still=1;p.life=1e9;}else p.vx*=.8;}});P.ps=P.ps.filter(p=>p.t<p.life);
}
function spDraw(){
  const P=SP,x=P.x,K=P.K,F=P.F;x.setTransform(1,0,0,1,0,SPT);x.imageSmoothingEnabled=false;x.drawImage(spBg(),0,-SPT);
  const cue=P.cue,rb=cue==='rainbow',cc=rb?'#FFE9B0':cue?spCue(cue):'#FFE2A0';
  if(P.dim>0){x.fillStyle=`rgba(5,9,16,${(Math.round(P.dim*4)/4*.72).toFixed(2)})`;x.fillRect(0,-SPT,SPW,71+SPT);x.fillStyle=`rgba(5,9,16,${(Math.round(P.dim*4)/4*.5).toFixed(2)})`;x.fillRect(0,71,SPW,25);}
  x.save();if(P.shake>0&&!RM)x.translate(P.shake%4<2?1:-1,P.shake%6<3?1:0);
  const o=P.open,ry=K.y0+Math.round(P.dy),glow=mix(cc,'#FFFFFF',.72),tint=(im,a,X,Y,w,h)=>{x.globalAlpha=a;x.drawImage(im,0,0,im.width,im.height,X,Y,w,h);x.globalAlpha=1;},wh=Math.ceil(P.white*4)/4;
  if(!o){
    x.drawImage(K.c,K.x0,ry);
    // 光只在裂縫裡：旁邊的石頭被照亮，越遠越淡，三階
    if(P.flow>0){const g=P.glow;for(let j=0;j<K.H;j++)for(let i=0;i<K.W;i++){const r=K.dist[j*K.W+i];if(r<1||r>5)continue;const t=K.slab?(K.W-1-i)/K.W:j/K.H*.62+Math.abs(i-K.path[j])/K.W*.76;if(t>P.flow)continue;spR(x,spRGBA(rb?spCue('rainbow',((i+j)/9)|0):cc,(r<2?.62:r<4?.34:.15)*g),K.x0+i,ry+j);}}
    // 裂縫：一格寬的暗線，右下邊一條亮邊；發光以後從鑿子那一頭開始變亮
    K.lines.forEach(([i,j,t])=>{if(t>P.crack)return;const lit=t<=P.flow&&P.flow>0;if(!lit&&K.on(i+1,j+1)&&K.dist[(j+1)*K.W+i+1])spR(x,mix(K.lt,'#FFFFFF',.3),K.x0+i+1,ry+j+1);});
    K.lines.forEach(([i,j,t])=>{if(t>P.crack)return;spR(x,t<=P.flow&&P.flow>0?glow:P.hit>0&&cue&&cue!=='gray'?mix('#1A110A',cc,Math.min(1,P.hit/8)):'#1A110A',K.x0+i,ry+j);});
  }else{
    if(K.slab){
      // 下面那片不動，露出來的層面看得到一點；上面那片以後緣為軸掀起來
      const hy=K.y0+K.path[K.W>>1]-8,th=(4+o*91+P.drop*85)*Math.PI/180,D=F.H,h=Math.round(D*(Math.sin(th)*.98-Math.cos(th)*.19));
      // 翻過去以後落到後面的桌上，被下面那片擋住一半
      const ly=hy+1+Math.round(P.drop*P.drop*9),lid=()=>{if(h>0){x.drawImage(P.drop>0?F.imp:F.c,0,0,F.W,F.H,K.x0,ly-h,F.W,h);if(F.sp&&!P.set)x.drawImage(F.sp,0,0,32,32,K.x0+F.sx,ly-h+Math.round(F.sy*h/F.H),32,Math.max(1,Math.round(32*h/F.H)));if(wh>0)tint(P.wf,wh,K.x0,ly-h,F.W,h);}};
      if(P.drop>0)lid();
      for(let k=0;k<9;k++){const w=K.W-2*Math.max(0,3-(k>>1));x.drawImage(F.flip,(K.W-w)/2,Math.floor(k*F.H/9),w,1,K.x0+(K.W-w)/2,hy+k,w,1);}
      if(wh>0)tint(P.wf,wh*.8,K.x0+2,hy,K.W-4,9);
      x.drawImage(K.parts[1],K.x0,ry);
      if(!P.drop)lid();
      // 石板的厚度：一直行一直行貼著掀起來那片的上緣，才不會像另外飛出一塊（Wei 2026/12/29：「會多一塊不知道甚麼東西」）
      const cs=Math.cos(th);if(cs>.16)for(let i=0;i<K.W;i++){const e=K.lid[i];if(!e||(h>5&&(F.top[i]<0||F.top[i]>F.H*.3)))continue;const d=Math.max(1,e[1]-e[0]-(h>5?2:0)),n=Math.round(d*cs),t=(h>5?1:0)+ly-Math.max(0,h)+(h>0&&F.top[i]>0?Math.floor(F.top[i]*h/F.H):0);if(n>(h>5?1:0))x.drawImage(K.parts[0],i,e[0],1,d,K.x0+i,t-n,1,n);}
      F.y0=hy+1-D;if(F.sp&&P.set&&!P.rise)x.drawImage(F.sp,K.x0+F.sx,F.y0+F.sy);
    }else{
      // 後半塊就是原來的石頭，完全不動；標本本來就在它的斷面上
      if(P.drop>0){const a=P.drop*Math.PI/2,h=Math.round(F.H*(Math.cos(a)+Math.sin(a)*.42)),T=Math.round(5*Math.sin(a)),b=F.y0+F.H;for(let q=0;q<T;q++)x.drawImage(F.edge,0,0,F.W,F.H,F.x0,b-h-q,F.W,h);x.drawImage(F.imp,0,0,F.W,F.H,F.x0,b-h-T,F.W,h);}
      else x.drawImage(F.c,F.x0,F.y0);if(F.sp&&!P.rise)x.drawImage(F.sp,F.x0+F.sx,F.y0+F.sy);if(wh>0)tint(P.wf,wh,F.x0,F.y0,F.W,F.H);
    }
    const sy=F.y0+F.sy-Math.round(P.rise*F.up);
    if(P.rise>0)x.drawImage(F.sp,F.x0+F.sx,sy);
    // 稀有的：標本外圍一圈亮邊，三階慢慢呼吸
    if(F.sp&&P.halo>0){const pul=RM?1:[.7,.85,1,.85][(P.f>>4)&3]*P.halo;F.ring.forEach(([i,j,r])=>spR(x,spRGBA(P.tier>=4?spCue('rainbow',Math.floor((i+j+(RM?0:P.f>>2))/7)):P.tier>=3?'#FFC24A':'#7BE0A0',(r===1?.95:.4)*pul),F.x0+F.sx+i,sy+j));}
    if(!K.slab)[...F.bits].sort((a,b)=>a.fl-b.fl).forEach(b=>{const u=clamp((o-.14-b.at)/.42,0,1);spFall(x,b,u*u*(1.6-.6*u),K,o>.04?1:0);if(u>=1&&!b.down){b.down=1;spDust(K.x0+b.i+b.dx+b.w/2,b.fl,6,b.w);spBits(K.x0+b.i+b.dx+b.w/2,b.fl-3,4,{v:.9,w:b.w});if(!ovFast)sfx.thud();}});
    // 標本上掃過一道反光、角落的星星
    if(F.sp&&P.shine>0&&P.shine<1){const q=P.shine*70-6;for(let j=0;j<32;j++)for(let i=0;i<32;i++){const s=i+j*.5;if(s>=q&&s<q+3&&P.sm[j*32+i]){x.fillStyle='rgba(255,255,255,.6)';x.fillRect(F.x0+F.sx+i,sy+j,1,1);}}}
    P.stars.forEach(s=>{const k=(P.f+s.ph)%60;if(k>20)return;const L=k<4||k>16?0:k<7||k>13?1:2;spR(x,'#FFFFFF',s.x,s.y);for(let q=1;q<=L;q++)[[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,b])=>spR(x,q===2?s.c:'#FFFFFF',s.x+a*q,s.y+b*q));});
  }
  // 灰塵、碎屑
  P.ps.forEach(p=>{if(p.dust){const r=p.r*(1-(p.t/p.life)**2),X=Math.round(p.x),Y=Math.round(p.y),n=Math.ceil(r);for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++)if(i*i+j*j<=r*r)spR(x,j<0?shade(p.c,.2):p.c,X+i,Y+j);}
    else if(p.still||p.life-p.t>8||p.t%4<2){spR(x,p.c,p.x,p.y-p.s+1,p.s,p.s);if(p.s>1)spR(x,shade(p.c,.3),p.x,p.y-1);}});
  // 鑿子、鎚子
  const C=P.chis;if(C.show)spChisel(x,C.x+(K.slab?Math.round(C.off*46):0),C.y-(K.slab?0:Math.round(C.off*60)),C.flat);
  if(P.ham>0){const off=Math.round((1-P.ham)*46),h=spHam(P.deg),h0=spHam(P.deg0),top=K.slab?[C.x+15,C.y]:[C.x,C.y-15],qx=top[0]-h0.fx-h0.ux*SP_HL+P.hx+(K.slab?0:off),qy=top[1]-h0.fy-h0.uy*SP_HL+P.hy+(K.slab?off:0);
    if(P.smear){const r=SP_HL;for(let k=0;k<16;k++){const f=k/15,a=(P.deg0+(3+f*24))*Math.PI/180,w=Math.round((1-f)*4);for(let q=-w;q<=w;q++)spR(x,Math.abs(q)<w*.5?'#FFFFFF':'#BFD0D6',qx+Math.cos(a)*(r+q),qy+Math.sin(a)*(r+q));}}
    x.drawImage(h.c,Math.round(qx+h.ux*SP_HL-h.N/2),Math.round(qy+h.uy*SP_HL-h.N/2));
    if(P.hit>5){const s=top,L=P.hit>8?4:6;[[1,0],[-1,0],[0,-1],[0,1]].forEach(([a,b])=>{for(let q=P.hit>8?0:3;q<=L;q++)spR(x,q<3?'#FFFFFF':'#FFE08A',s[0]+a*q,s[1]+b*q);});for(let q=1;q<=L-2;q++)[[1,1],[-1,1],[1,-1],[-1,-1]].forEach(([a,b])=>spR(x,'#FFE08A',s[0]+a*q,s[1]+b*q));}}
  x.restore();
}
function spLoop(ts){
  if(!SP||!SP.alive||!A||A!==SP)return;SP.acc=Math.min(4,SP.acc+(ts-(SP.last||ts))/16.67);SP.last=ts;let n=0;while(SP.acc>=1){SP.acc--;spStep();n++;}if(n||SP.f===0)spDraw();requestAnimationFrame(spLoop);
}

/* ---------- 整段演出 ---------- */
const SP_SLOW=1.6;   // 放慢（Wei 2026/12/29：「整個過程太快了」）；石塊掉落、倒下照自然的速度，不放慢（「掉下來的部分不需要減慢」）
const spTween=(ms,f,e)=>tween(ms*SP_SLOW,f,e),spWait=ms=>ovWait(ms*SP_SLOW);
async function playSplit(r){
  if(ovBusy)return;ovOpen('剖開岩塊');ovBusy=true;
  E.ovArt.className='ovart stage4';E.ovArt.innerHTML='';const cv=cvs(SPW,SPH+SPT);E.ovArt.appendChild(cv);
  const dpr=window.devicePixelRatio||1,k=Math.max(1,Math.floor(E.ovArt.clientWidth*dpr/SPW));cv.style.width=SPW*k/dpr+'px';cv.style.height=(SPH+SPT)*k/dpr+'px';   // 整數倍放大，像素才會一樣大
  const d=r.hid?SPEC[r.hid]:null,K=spRock(r.rk),F=spFace(K,d?specArt(d.g,d.fg,d.hi):null),deg0=K.slab?-90:-180;
  const seam=K.slab?K.W-1:0;let tip=K.slab?[K.x0+K.W-1,K.y0+K.path[seam]]:[K.x0+K.path[2],K.y0];if(K.slab){let i=K.W-1;while(i>0&&!K.on(i,K.path[i]))i--;tip=[K.x0+i,K.y0+K.path[i]];}else{let j=0;while(j<K.H-1&&!K.on(K.path[j],j))j++;tip=[K.x0+K.path[j],K.y0+j+1];}
  SP=A={alive:true,x:cv.getContext('2d'),f:0,acc:0,K,F,tier:r.tier,ps:[],stars:[],dy:-14,crack:0,open:0,flow:0,white:0,dim:0,glow:0,halo:0,rise:0,drop:0,set:false,cue:null,hit:0,shake:0,shine:0,smear:false,ham:0,hx:0,hy:0,deg:deg0,deg0,chis:{show:false,off:0,x:tip[0],y:tip[1],flat:K.slab}};
  if(F.sp){const q=F.sp.getContext('2d').getImageData(0,0,32,32).data;SP.sm=Array.from({length:1024},(_,k2)=>q[k2*4+3]>40);}
  const P=SP,name=ROCK[r.rk].name;spDraw();requestAnimationFrame(spLoop);
  E.ovMsg.textContent=r.rich?(r.rich==='m'?`${name}，表面閃著礦物的光。`:`${name}，表面看得到化石的紋路。`):name;
  // 放上沙袋
  await spTween(240,t=>{P.dy=-14*(1-t);},easeIn);spDust(SP_CX-22,SP_BASE,4,8);spDust(SP_CX+22,SP_BASE,4,8);sfx.thud();
  await spWait(160);P.chis.show=true;await spTween(260,t=>{P.ham=t;P.deg=deg0;P.chis[K.slab?'x':'y']=tip[K.slab?0:1]+(K.slab?1:-1)*Math.round(14*(1-t));},easeOut);
  // 敲三下：每一下先抬高、快速打下去、停一下；裂縫長一段，提示色往上跳一階
  const cue=pickW(CUE_TBL[r.tier]),steps=SP_STEP[cue],hot=cue==='red'||cue==='rainbow';
  for(let n=0;n<3;n++){
    const up=[15,18,24][n];await spTween([190,170,250][n],t=>{P.deg=deg0+Math.round(up*t/3)*3;P.hx=Math.round(t*(K.slab?3:2));P.hy=-Math.round(t*3);},easeOut);await spWait([40,40,130][n]);
    await spTween(55,t=>{P.deg=deg0+Math.round(up*(1-t)/3)*3;P.hx=Math.round((1-t)*2);P.hy=-Math.round((1-t)*3);},easeIn);
    P.deg=deg0;P.hx=P.hy=0;P.smear=true;P.hit=12;P.shake=[2,2,4][n];P.cue=steps[n];{const c0=P.crack,c1=[.3,.62,1][n];spTween(140,t=>{P.crack=c0+(c1-c0)*t;});}P.chis[K.slab?'x':'y']+=K.slab?-1:1;
    sfx.hit();tone([1250,1400,1600][n],.07,'square',.035);if(n===2)noise(.16,.32,900);spBits(P.chis.x,P.chis.y,[5,7,12][n],{v:1.3});
    if(n===0||steps[n]!==steps[n-1]){E.ovCues.innerHTML=`<span class="cue c-${steps[n]}"></span>`;E.ovMsg.textContent=CUE_MSG[steps[n]];if(n&&!ovFast)tone(440+n*220,.12,'triangle',.07);}
    await spWait(70);P.smear=false;await spTween(80,t=>{P.deg=deg0+Math.round(3*t)*3;});await spWait([60,60,20][n]);
  }
  P.cue=cue;E.ovMsg.textContent=CUE_MSG[cue];
  // 鎚子和鑿子收走，安靜下來。從這裡開始石頭完全不動，只有光在變
  P.shake=0;P.crack=1;const gray=P.gray=cue==='gray';await spTween(240,t=>{P.ham=1-t;P.chis.off=t;},easeIn);P.ham=0;P.chis.show=false;await spWait(120);
  if(!gray){
    if(!ovFast)tone(hot?66:98,hot?1.7:.9,'sine',.09);
    P.glow=.7;await spTween(hot?620:360,t=>{P.flow=t;P.dim=t;});P.flow=1.2;
    for(let n=0;n<(hot?2:0);n++){P.glow=1;if(!ovFast)tone(196+n*66,.16,'triangle',.08);await spWait(170);P.glow=.7;await spWait(150);}
    P.glow=1;await spWait(hot?260:120);
  }
  // 打開
  const tn=(im,col)=>{const c=cvs(im.width,im.height),y=c.getContext('2d');y.drawImage(im,0,0);y.globalCompositeOperation='source-in';y.fillStyle=col;y.fillRect(0,0,c.width,c.height);return c;},gl=mix(cue==='rainbow'?'#FFE9B0':spCue(cue),'#FFFFFF',.72);
  P.wf=tn(F.c,gl);F.edge=tn(F.c,shade(K.dk,-.35));P.white=gray?0:.75;sfx.brk();
  spBits(SP_CX,K.y0+K.H*.4,gray?6:9,{v:1,w:30});if(gray)spDust(SP_CX,SP_BASE-6,10,44);
  if(K.slab){await spTween(520,t=>{P.open=Math.max(.02,t);P.white=gray?0:.75*(1-t);},easeOut);P.set=true;await spWait(110);}
  else await tween(1200,t=>{P.open=Math.max(.02,t);P.white=gray?0:Math.max(0,.75-t*.9);},t=>t);
  P.open=1;P.white=0;await spWait(90);
  // 後面那一塊沒東西撐著，也往後倒下；標本留在空中、同時往上升一點
  const fall=tween(420,t=>{P.drop=Math.max(.001,t);},t=>t*t).then(()=>{P.drop=1;spDust(SP_CX,K.slab?K.y0+4:SP_BASE-4,9,46);spBits(SP_CX,SP_BASE-6,5,{v:.9,w:40});if(!ovFast)sfx.thud();});
  if(d)await spTween(460,t=>{P.rise=Math.max(.001,t);},t=>t*t*(3-2*t));
  await fall;if(d)P.rise=1;await spWait(60);
  if(d){
    const cy=F.y0+F.H/2-F.up;
    const sc=r.tier>=4?['#FFD23D','#4FA3FF','#FF4A3D','#3BD47A']:r.tier>=3?['#FFC24A','#FF8A4A']:r.tier>=2?['#9FF0C0']:['#FFF3C4'];
    for(let n=0;n<[0,2,4,7,10][r.tier];n++){const a=Math.random()*6.28;P.stars.push({x:Math.round(SP_CX+Math.cos(a)*(20+Math.random()*9)),y:Math.round(cy+Math.sin(a)*(16+Math.random()*7)),ph:Math.random()*60|0,c:pick(sc)});}
    fanfare(r.tier);E.ovBig.textContent=TNAME[r.tier]+'！';E.ovBig.className='ovbig t'+r.tier;
    const hid=dxHid({id:r.hid,src:r.src});
    E.ovMsg.textContent=hid?`${DXU}　還看不出是什麼化石，${d.proc==='clean'?'清洗':'清修'}完才知道。`:d.name+(d.sci?`（${sciText(d)}）`:'')+(d.proc==='prep'?'，還卡在岩石裡，要清修。':d.proc==='cut'?'的原石，要切磨。':'，要清洗。');
    if(r.tier>=2)spTween(320,t=>{P.halo=t;},easeOut);
    spTween(400,t=>{P.dim=Math.max(r.tier>=3?.5:0,P.dim*(1-t));});await spTween(520,t=>{P.shine=t;});P.shine=0;
  }else{spTween(400,t=>{P.dim*=1-t;});sfx.thud();E.ovBig.textContent='';E.ovMsg.textContent='只是石頭。';await spWait(200);}
  if(r.batch&&r.batch.others.length){E.ovBatch.innerHTML=`<div class="obh">這次剖開 ${r.batch.n} 塊，其他收穫</div><ul>${r.batch.others.map(n=>`<li>${n}</li>`).join('')}</ul>`;E.ovBatch.hidden=false;}
  await spWait(250);
  ovBusy=false;ovFast=false;E.ovSkip.hidden=true;
  const left=S.grid.filter(it=>it&&it.t==='rock').length;
  lastFind=r.hid&&r.tier>=3?{id:r.hid,tier:r.tier,src:r.src,day:S.day}:null;
  E.ovActs.innerHTML=(left?`<button class="btn primary" type="button" data-ov="next">剖開下一塊（還有 ${left} 塊）</button>`:'')+(lastFind?'<button class="btn" type="button" data-ov="share">分享這個發現</button>':'')+'<button class="btn" type="button" data-ov="close">關閉</button>';
  narrateOnce('cueHint',LINES.cueHint);
}
