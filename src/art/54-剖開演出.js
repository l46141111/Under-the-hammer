/* ================= 剖開岩塊的演出（2026/12/27 整段重做） =================
   Wei：「那個敲開的動畫你直接全部重做吧，現在這樣太可怕了。」
   分鏡：石頭放上沙袋 → 左手扶鑿子、右手揮鎚敲三下，裂縫每敲一下長一段 → 石頭鬆開一條縫，光從縫裡透出來 →
         像書一樣打開，標本嵌在正中間的新鮮斷面上，表面的碎屑一片片掉下來 → 左邊是另一半，留著標本壓出來的印子。
   石板（頁岩、板狀石灰岩、片岩）沿著層面剖：鑿子從右邊平平地進去，上面那層掀開。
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
  const n=slab?W:H,path=[],mid=slab?Math.round(H*.55):Math.round(W/2);let p=mid;for(let k=0;k<n;k++){if(k%3===0&&Math.random()<.6)p+=p>mid+1?-1:p<mid-1?1:Math.random()<.5?-1:1;path.push(p);}
  const half=q=>{const h=cvs(W,H),y=h.getContext('2d');y.drawImage(c,0,0);for(let k=0;k<n;k++){if(slab)q?y.clearRect(k,0,1,path[k]):y.clearRect(k,path[k],1,H);else q?y.clearRect(0,k,path[k],1):y.clearRect(path[k],k,W,1);}
    // 斷口：貼著裂縫的那一排是新鮮的淺色
    for(let k=0;k<n;k++){const e=path[k]+(q?0:-1);if(slab?on(k,e):on(e,k))spR(y,mix(lt,'#FFFFFF',.25),slab?k:e,slab?e:k);}return h;};
  return{c,W,H,slab,path,on,a:half(0),b:half(1),dk,md,lt,cls,key,col:ROCK[rk].color,x0:SP_CX-Math.round(W/2),y0:SP_BASE-H};
}
// 打開後的斷面：外形照石頭（石板是攤開的層面），外圈是舊的外皮，裡面是新鮮的顏色，有大片的起伏
function spFace(K,sprite){
  const W=K.slab?54:K.W,H=K.slab?42:Math.max(K.H,40),c=cvs(W,H),x=c.getContext('2d'),R=Math.random,cut=[0,1,2,3].map(()=>3+R()*11),wob=[...Array(20)].map(()=>R()*3);
  const ins=(i,j)=>K.slab?i>=wob[(j/3|0)%20]&&i<W-wob[(j/4|0)%20]&&j>=wob[(i/4|0)%20]&&j<H-wob[(i/5|0)%20]&&i+j>=cut[0]&&W-1-i+j>=cut[1]&&i+H-1-j>=cut[2]&&W-1-i+H-1-j>=cut[3]:K.on(i,Math.floor(j*K.H/H));
  const g=[...Array(80)].map(()=>R()),nz=(i,j,s)=>{const a=i/s,b=j/s,u=a|0,v=b|0,f=a-u,t=b-v,q=(m,o)=>g[(m*7+o*13)%80];return (q(u,v)*(1-f)+q(u+1,v)*f)*(1-t)+(q(u,v+1)*(1-f)+q(u+1,v+1)*f)*t;};
  const fr=mix(K.lt,'#FFFFFF',.12),m1=mix(K.md,K.lt,.55),m2=mix(K.md,K.lt,.1);
  const col=(i,j)=>{let v=nz(i+3,j+5,8);if(K.cls==='lam'||K.cls==='schist')v=v*.6+nz(i+1,j*2.5,11)*.4;let k=v>.62?fr:v>.38?m1:m2;const h=hHash(i*3+1,j*5+2);if(K.key==='sand'&&h>.9)k=shade(k,-.12);if(K.key==='schist'&&h>.93)k='#F2F6F2';if(K.key==='marble'&&h>.95)k='#FFFFFF';
    if(K.key==='breccia'){const q=nz(i+20,j+9,5);if(q>.72)k='#4A443E';else if(q>.67)k='#6A6058';}if(K.key==='vein'&&Math.abs(i-j*1.1-4)<1.6)k=h>.7?'#3E9C8A':'#EDEAE0';return k;};
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){if(!ins(i,j))continue;const e=(r)=>!ins(i-r,j)||!ins(i+r,j)||!ins(i,j-r)||!ins(i,j+r);
    spR(x,e(1)?shade(K.dk,-.35):e(2)?(K.slab&&hHash(i>>1,j>>1)>.45?m2:K.dk):!K.slab&&e(3)?(!ins(i-3,j)||!ins(i,j-3)?m2:mix(K.lt,'#FFFFFF',.35)):col(i,j),i,j);}
  const plain=cvs(W,H);plain.getContext('2d').drawImage(c,0,0);
  const back=cvs(W,H),y=back.getContext('2d');for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(ins(i,j))spR(y,!ins(i,j+1)||!ins(i+1,j)?shade(K.dk,-.5):shade(K.dk,-.15),i,j);
  // 標本嵌在正中間：原圖不動，只在斷面上挖一圈凹下去的陰影
  let sx=0,sy=0,cover=[],sp=null;const imp=cvs(W,H),z=imp.getContext('2d');z.drawImage(plain,0,0);
  if(sprite){sp=cvs(32,32);sp.getContext('2d').drawImage(sprite,0,0,sprite.width,sprite.height,0,0,32,32);const sd=sp.getContext('2d').getImageData(0,0,32,32).data,s=(i,j)=>i>=0&&j>=0&&i<32&&j<32&&sd[(j*32+i)*4+3]>40;
    let a0=32,a1=0,b0=32,b1=0;for(let j=0;j<32;j++)for(let i=0;i<32;i++)if(s(i,j)){a0=Math.min(a0,i);a1=Math.max(a1,i);b0=Math.min(b0,j);b1=Math.max(b1,j);}
    // 印子是凹下去的：標本凸的地方變暗、凹的地方變亮，左右相反
    const lv=[];for(let k=0;k<4096;k+=4)if(sd[k+3]>40)lv.push(sd[k]*.3+sd[k+1]*.59+sd[k+2]*.11);lv.sort((a,b)=>a-b);const l1=lv[lv.length*.3|0],l2=lv[lv.length*.65|0];
    sx=Math.round(W/2-(a0+a1+1)/2);sy=Math.round(H/2-(b0+b1+1)/2);
    for(let j=-2;j<34;j++)for(let i=-2;i<34;i++){const X=sx+i,Y=sy+j;if(!ins(X,Y))continue;
      if(s(i,j)){const ii=W-1-X;const o=(j*32+i)*4,v=sd[o]*.3+sd[o+1]*.59+sd[o+2]*.11;spR(z,!s(i-1,j)||!s(i,j-1)||!s(i+1,j)||!s(i,j+1)?shade(m2,-.5):v<l1?fr:v<l2?m2:shade(m2,-.28),ii,Y);continue;}
      if(s(i+1,j)||s(i,j+1))spR(x,shade(m2,-.42),X,Y);else if(s(i-1,j)||s(i,j-1))spR(x,mix(fr,'#FFFFFF',.3),X,Y);}
    // 蓋在標本上的碎屑，3×3 一片
    for(let j=-1;j<33;j+=3)for(let i=-1;i<33;i+=3){let q=0;for(let b=0;b<3;b++)for(let a=0;a<3;a++)if(s(i+a,j+b))q++;if(q)cover.push({x:sx+i,y:sy+j,r:Math.hypot(i-15,j-15)/22*.6+R()*.4,c:pick([m1,m1,m1,m2])});}
  }
  return{c,back,imp,W,H,sp,sx,sy,cover,x0:SP_CX-Math.round(W/2),y0:SP_BASE-H+1};
}

/* ---------- 工具和手 ---------- */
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
const SP_FIST=["..oooooo..",".oaaaaaao.","oabbbbbbco","oacccccbco","oabbbbbbco","oacccccbco",".obbbbbco.","..oooooo.."],SP_FP={o:'#2A1C12',a:'#E2BC7E',b:'#C99A58',c:'#99703A'};   // 工作手套
function spArm(x,hx0,hy0,ex,ey){   // 袖子：從手到畫面外面，三階明暗，外面一圈深色
  const L=Math.hypot(ex-hx0,ey-hy0),ux=(ex-hx0)/L,uy=(ey-hy0)/L,sg=ux<0?-1:1;
  for(let j=Math.floor(Math.min(hy0,ey)-9);j<Math.max(hy0,ey)+9;j++)for(let i=Math.floor(Math.min(hx0,ex)-7);i<Math.max(hx0,ex)+7;i++){if(i<0||j<-SPT||i>=SPW||j>=SPH)continue;const dx=i+.5-hx0,dy=j+.5-hy0,a=dx*ux+dy*uy,b=(-dx*uy+dy*ux)*sg,w=3+Math.min(1.2,a*.04);if(a<4||a>L||Math.abs(b)>w+.9)continue;
    spR(x,Math.abs(b)>w?'#2A2420':a<6.5?(b<0?'#8F7B50':'#76643E'):b<-w*.35?'#C4B99E':b<w*.35?'#A3987F':((a|0)%7===3?'#6F6654':'#7E7461'),i,j);}
}
const spFist=(x,i,j)=>SP_FIST.forEach((r,b)=>[...r].forEach((ch,a)=>{if(ch!=='.')spR(x,SP_FP[ch],Math.round(i)-5+a,Math.round(j)-4+b);}));
// 鑿子：直的（尖端朝下）或平的（尖端朝左）。tx,ty 是尖端
function spChisel(x,tx,ty,flat){
  const L=14;for(let k=0;k<L;k++){const w=k<2?1:k<4?2:3,rows=k>L-3?['#8C969C','#C9D1D5','#6E797F','#59636A']:['#EEF3F5','#A3AEB4','#6E797F'],ww=k>L-3?5:w;
    for(let a=-1;a<=ww;a++){const o=a<0||a===ww,c=o?'#1A1512':rows[Math.min(rows.length-1,ww===1?0:Math.floor(a*rows.length/ww))],q=a-Math.floor(ww/2);flat?spR(x,c,tx+k,ty+q):spR(x,c,tx+q,ty-k);}}
  flat?spR(x,'#1A1512',tx+L,ty-2,1,5):spR(x,'#1A1512',tx-2,ty-L,5,1);
}

/* ---------- 背景：牆、燈、工作台、沙袋（之後換圖，改這一個函式就好） ---------- */
function spBg(){
  if(spBg.c)return spBg.c;const c=cvs(SPW,SPH+SPT),x=c.getContext('2d');spR(x,'#1C2422',0,0,SPW,SPH+SPT);if(SPI.im.wall){x.drawImage(SPI.im.wall,0,0,SPW,SPT,0,SPT,SPW,-SPT);x.drawImage(SPI.im.wall,0,SPT);}x.translate(0,SPT);
  // 工作台：上面一條看得到桌面，前面是厚木板
  spR(x,'#3A281A',0,75,SPW,1);spR(x,'#8A6238',0,76,SPW,1);spR(x,'#7A5530',0,77,SPW,3);spR(x,'#6B4827',0,80,SPW,3);spR(x,'#9C7142',0,83,SPW,1);spR(x,'#5C3D22',0,84,SPW,9);spR(x,'#3A2616',0,93,SPW,3);
  for(let i=0;i<SPW;i++){const h=hHash(i,3);if(h>.72)spR(x,'#694825',i,77+(h*50|0)%5,3+(h*30|0)%5);if(h<.2)spR(x,'#4E331C',i,86+(h*60|0)%6,4+(h*40|0)%6);}
  for(const i of[18,64,97]){spR(x,'#3A2616',i,84,1,9);spR(x,'#6E4A2A',i+1,84,1,9);}
  // 沙袋：正中間，中央被壓下去一點
  for(let i=0;i<60;i++){const u=(i-29.5)/30,t=SP_BASE-4+Math.round(1.6*(1-Math.min(1,u*u*2.4)))+(Math.abs(u)>.9?2:0),b=SP_BASE+6-(Math.abs(u)>.93?2:0);for(let j=t;j<=b;j++)spR(x,j===t?'#D8C79A':j===b?'#5A4A30':j>b-3?'#8C7850':(i*3+j*2)%7===0?'#A38E62':'#B7A273',26+i,j);spR(x,'#4A3C26',26+i,b+1);}
  for(const i of[27,83])spR(x,'#6B5A38',i,SP_BASE,1,4);
  // 燈罩
  x.translate(0,-SPT);spR(x,'#15191A',55,0,2,2);for(let j=0;j<5;j++){const w=5+j*2;spR(x,'#1A1512',SP_CX-w-1,2+j,w*2+2);spR(x,j===4?'#5E7F6E':'#2F5A4A',SP_CX-w,2+j,w*2);spR(x,'#4F8A74',SP_CX-w,2+j,2);}spR(x,'#FFF3C4',SP_CX-7,7,14);
  return SPI.im.wall?spBg.c=c:c;
}
// 光：一階一階的梯形，邊緣是硬的
function spCone(x,col,a,y0,y1,w0,w1){for(let k=0;k<3;k++){x.fillStyle=spRGBA(col,a);const t=1-k*.27;for(let j=y0;j<y1;j++){const w=Math.round((w0+(w1-w0)*(j-y0)/(y1-y0))*t);x.fillRect(SP_CX-w,j,w*2,1);}}}

/* ---------- 每一格 ---------- */
function spBits(px,py,n,o){o=o||{};for(let k=0;k<n;k++){const a=o.a==null?-Math.PI*(.1+Math.random()*.8):o.a+(Math.random()-.5)*(o.s||1),v=(o.v||1)*(.5+Math.random());SP.ps.push({x:px+(Math.random()-.5)*(o.w||2),y:py,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:.09,s:Math.random()<.35?2:1,c:o.c||pick([SP.K.dk,SP.K.md,SP.K.lt]),t:0,life:40+Math.random()*50|0,rest:Math.random()<.5});}}
function spDust(px,py,n,w){for(let k=0;k<n;k++)SP.ps.push({dust:1,x:px+(Math.random()-.5)*w,y:py,vx:(Math.random()-.5)*.9,vy:-Math.random()*.25,g:0,r:1.4+Math.random()*2,c:mix(SP.K.lt,'#EDE6D6',.45),t:0,life:22+Math.random()*18|0});}
function spStep(){
  const P=SP;P.f++;if(P.shake>0)P.shake--;if(P.hit>0)P.hit--;
  P.ps.forEach(p=>{p.t++;if(p.still)return;p.vy+=p.g;p.x+=p.vx;p.y+=p.vy;if(p.dust)p.vx*=.94;else if(p.y>=85){p.y=85;if(p.vy>.7){p.vy*=-.3;p.vx*=.5;}else if(p.rest&&p.x>1&&p.x<SPW-2){p.still=1;p.life=1e9;}else p.vx*=.8;}});P.ps=P.ps.filter(p=>p.t<p.life);
}
function spDraw(){
  const P=SP,x=P.x,K=P.K,F=P.F;x.setTransform(1,0,0,1,0,SPT);x.imageSmoothingEnabled=false;x.drawImage(spBg(),0,-SPT);
  const cue=P.cue,rb=cue==='rainbow',cc=rb?'#FFE9B0':cue?spCue(cue):'#FFE2A0';
  if(P.dim>0){x.fillStyle=`rgba(5,9,16,${(Math.round(P.dim*4)/4*.72).toFixed(2)})`;x.fillRect(0,-SPT,SPW,76+SPT);x.fillStyle=`rgba(5,9,16,${(Math.round(P.dim*4)/4*.5).toFixed(2)})`;x.fillRect(0,76,SPW,20);}
  if(P.dim<.9)spCone(x,'#FFE2A0',.055*(1-P.dim),8-SPT,76,8,38);
  // 稀有的光芒：從標本後面放射出去，兩階亮度，一格一格轉
  if(P.rays>0){const n=P.tier>=4?14:P.tier>=3?12:8,rot=(P.f>>3)*.055,cy=F.y0+F.H/2,R1=P.rays*78;for(let j=-SPT;j<76;j++)for(let i=0;i<SPW;i++){const dx=i+.5-SP_CX,dy=j+.5-cy,r=Math.hypot(dx,dy);if(r>R1)continue;const u=((Math.atan2(dy,dx)+rot)/(Math.PI*2)*n%n+n)%n;if(u%1>.5)continue;
    x.fillStyle=spRGBA(P.tier>=4?spCue('rainbow',Math.floor(u)):P.tier>=3?'#FFB347':'#7BE0A0',(r<44?.2:.11)*(P.tier>=4?1.5:P.tier>=3?1.2:1));x.fillRect(i,j,1,1);}}
  // 裂開的一瞬間：石頭後面亮一團光，三階變暗
  if(P.flash>0){const q=Math.min(2,Math.floor((P.flash-1)/3)),cy=F.y0+F.H/2;[46,34].forEach(r0=>{const r=r0-q*4;x.fillStyle=spRGBA(mix(cc,'#FFFFFF',.35),[.12,.24,.42][q]);for(let j=-SPT;j<76;j++){const w=Math.round(Math.sqrt(Math.max(0,r*r-(j+.5-cy)**2)));if(w)x.fillRect(SP_CX-w,j,w*2,1);}});P.flash--;}
  x.save();if(P.shake>0&&!RM)x.translate(P.shake%4<2?1:-1,P.shake%6<3?1:0);
  const o=P.open,ry=K.y0+Math.round(P.dy);
  if(o<=0){
    // 還沒打開：整顆石頭，或中間鬆開 gap 格的兩半
    const g=P.gap,tr=P.tremble&&!RM?(P.f>>1)%2:0,g1=Math.ceil(g/2),g2=Math.floor(g/2);
    if(g>0){const D=(im,a,b)=>x.drawImage(im,K.x0+a,ry+b);
      // 縫裡的光：中間最亮，往上（石板是往右）透出去，一階一階變淡
      if(P.lit){const L=P.lit;if(K.slab){const yy=ry+K.path[K.W-1];for(let k=0;k<26;k++){const w=1+g/2+k*.32;x.fillStyle=spRGBA(cc,(k<9?.5:k<18?.3:.15)*L);x.fillRect(K.x0+K.W-2+k,Math.round(yy-w),1,Math.round(w*2));}for(let k=0;k<14;k++){const w=1+g/2+k*.3;x.fillStyle=spRGBA(cc,(k<7?.35:.18)*L);x.fillRect(K.x0-k,Math.round(yy-w),1,Math.round(w*2));}}
        else{const px=K.x0+K.path[3];for(let k=0;k<ry+4+SPT;k++){const w=1+g/2+k*.3;x.fillStyle=spRGBA(cc,(k<12?.5:k<26?.3:.15)*L);x.fillRect(Math.round(px-w),ry+3-k,Math.round(w*2),1);}}}
      for(let k=0;k<K.path.length;k++){const p=K.path[k],i=K.x0+(K.slab?k:p-g1),j=ry+(K.slab?p-g1:k);if(!(K.slab?K.on(k,p):K.on(p,k)))continue;const col=P.lit?(rb?mix(spCue('rainbow',((k+(P.f>>2))/8)|0),'#FFFFFF',.3):cc):'#140D08',m=g>3?g-2:1,q=g>3?1:g>>1;spR(x,col,i,j,K.slab?1:g,K.slab?g:1);if(P.lit&&g>1)spR(x,mix(cc,'#FFFFFF',.75),i+(K.slab?0:q),j+(K.slab?q:0),K.slab?1:m,K.slab?m:1);}
      if(K.slab){D(K.b,0,g2);D(K.a,tr,-g1);}else{D(K.a,-g1,tr);D(K.b,g2,1-tr&&0);}
    }else{
      x.drawImage(K.c,K.x0,ry);
      // 裂縫：一格寬的暗線，右下邊一條亮邊；剛敲下去那一瞬間透一下光
      const n=Math.round(K.path.length*P.crack);for(let q=0;q<n;q++){const k=K.slab?K.W-1-q:q,p=K.path[k],i=K.slab?k:p,j=K.slab?p:k;if(!K.on(i,j))continue;const pr=K.path[k+(K.slab?1:-1)],s=pr==null?0:pr-p;
        spR(x,P.hit>0&&cue?mix('#1A110A',cc,Math.min(1,P.hit/8)):'#1A110A',K.x0+i,ry+j);if(Math.abs(s)>=1)spR(x,'#1A110A',K.x0+(K.slab?i+1:i),ry+(K.slab?j:j-1));if(K.on(i+(K.slab?0:1),j+(K.slab?1:0)))spR(x,mix(K.lt,'#FFFFFF',.3),K.x0+i+(K.slab?0:1),ry+j+(K.slab?1:0));}
    }
  }else{
    // 打開：兩半的外皮往旁邊轉過去變窄，斷面從中間展開（一共八格）
    const t=Math.round(o*8)/8,fw=K.slab?F.W:Math.max(2,Math.round(F.W*t)),fh=K.slab?Math.max(2,Math.round(F.H*t)):F.H,cy=K.slab?Math.round((ry+K.H*.55)*(1-t)+(F.y0+F.H/2)*t):F.y0+F.H/2,fx=SP_CX-Math.round(fw/2),fy=Math.round(cy-fh/2),land=P.land;
    // 左邊那一半：外皮轉開以後，露出印子
    if(t>.4){const u=Math.min(1,(t-.4)/.6),w=Math.max(2,Math.round(F.W*.5*u)),h=Math.round(F.H*.5),px=Math.round(24-23*u),py=88-h-Math.round(Math.sin(u*Math.PI)*7);x.drawImage(F.back,0,0,F.W,F.H,px+1,py+2,w,h);x.drawImage(F.imp,0,0,F.W,F.H,px,py,w,h);x.fillStyle='rgba(10,8,6,.28)';x.fillRect(px+1,88,w,1);}
    x.drawImage(F.back,0,0,F.W,F.H,fx+(t>.6?1:0),fy+3+land,fw,fh);x.drawImage(F.c,0,0,F.W,F.H,fx,fy+land,fw,fh);
    if(F.sp){x.drawImage(F.sp,0,0,32,32,fx+Math.round(F.sx*fw/F.W),fy+Math.round(F.sy*fh/F.H)+land,Math.max(1,Math.round(32*fw/F.W)),Math.max(1,Math.round(32*fh/F.H)));
      F.cover.forEach(q=>{if(q.gone)return;spR(x,q.c,fx+Math.round(q.x*fw/F.W),fy+Math.round(q.y*fh/F.H)+land,Math.max(1,Math.ceil(3*fw/F.W)),Math.max(1,Math.ceil(3*fh/F.H)));const h=hHash(q.x,q.y);if(t===1&&h>.6)spR(x,shade(q.c,-.14),fx+q.x+(h*97|0)%3,fy+q.y+(h*31|0)%3+land,2);});}
    if(t<1){const s=1-t;if(K.slab){const h=Math.max(1,Math.round(K.H*s));x.drawImage(K.a,0,0,K.W,K.H,K.x0,fy-h+Math.round(h*.45),K.W,h);x.drawImage(K.b,0,0,K.W,K.H,K.x0,fy+fh-Math.round(h*.55),K.W,h);}
      else{const w=Math.max(1,Math.round(K.W*s));x.drawImage(K.a,0,0,K.W,K.H,fx-Math.round(w*.5),ry,w,K.H);x.drawImage(K.b,0,0,K.W,K.H,fx+fw-Math.round(w*.5),ry,w,K.H);}}
    // 標本上掃過一道反光、角落的星星
    if(F.sp&&P.shine>0&&P.shine<1){const q=P.shine*70-6;for(let j=0;j<32;j++)for(let i=0;i<32;i++){const s=i+j*.5;if(s>=q&&s<q+3&&P.sm[j*32+i]){x.fillStyle='rgba(255,255,255,.6)';x.fillRect(F.x0+F.sx+i,F.y0+F.sy+j+land,1,1);}}}
    P.stars.forEach(s=>{const k=(P.f+s.ph)%60;if(k>20)return;const L=k<4||k>16?0:k<7||k>13?1:2;spR(x,'#FFFFFF',s.x,s.y);for(let q=1;q<=L;q++)[[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,b])=>spR(x,q===2?s.c:'#FFFFFF',s.x+a*q,s.y+b*q));});
  }
  // 灰塵、碎屑
  P.ps.forEach(p=>{if(p.dust){const r=p.r*(1-(p.t/p.life)**2),X=Math.round(p.x),Y=Math.round(p.y),n=Math.ceil(r);for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++)if(i*i+j*j<=r*r)spR(x,j<0?shade(p.c,.2):p.c,X+i,Y+j);}
    else if(p.still||p.life-p.t>8||p.t%4<2){spR(x,p.c,p.x,p.y-p.s+1,p.s,p.s);if(p.s>1)spR(x,shade(p.c,.3),p.x,p.y-1);}});
  // 鑿子、鎚子、手
  const C=P.chis;if(C.show){spChisel(x,C.x,C.y,C.flat);}
  if(P.hands>0){const off=Math.round((1-P.hands)*46),h=spHam(P.deg),h0=spHam(P.deg0),top=K.slab?[C.x+15,C.y]:[C.x,C.y-15],px=top[0]-h0.fx-h0.ux*SP_HL+P.hx,py=top[1]-h0.fy-h0.uy*SP_HL+P.hy;
    if(K.slab){spArm(x,C.x+7,C.y+3+off,C.x-4,SPH+8);spFist(x,C.x+7,C.y+1+off);}else{spArm(x,C.x-1-off,C.y-7,-6,C.y+14);spFist(x,C.x-1-off,C.y-7);}
    const qx=px+(K.slab?off*.4:off),qy=py+(K.slab?off:0);
    if(P.smear){const r=SP_HL;for(let k=0;k<16;k++){const f=k/15,a=(P.deg0+(3+f*24))*Math.PI/180,w=Math.round((1-f)*4);for(let q=-w;q<=w;q++)spR(x,Math.abs(q)<w*.5?'#FFFFFF':'#BFD0D6',qx+Math.cos(a)*(r+q),qy+Math.sin(a)*(r+q));}}
    if(K.slab)spArm(x,qx,qy,SPW+6,SPH+4);else spArm(x,qx,qy,SPW+8,qy+16);
    x.drawImage(h.c,Math.round(qx+h.ux*SP_HL-h.N/2),Math.round(qy+h.uy*SP_HL-h.N/2));spFist(x,qx,qy);
    if(P.hit>5){const s=top,L=P.hit>8?4:6;[[1,0],[-1,0],[0,-1],[0,1]].forEach(([a,b])=>{for(let q=P.hit>8?0:3;q<=L;q++)spR(x,q<3?'#FFFFFF':'#FFE08A',s[0]+a*q,s[1]+b*q);});for(let q=1;q<=L-2;q++)[[1,1],[-1,1],[1,-1],[-1,-1]].forEach(([a,b])=>spR(x,'#FFE08A',s[0]+a*q,s[1]+b*q));}}
  x.restore();
}
function spLoop(ts){
  if(!SP||!SP.alive||!A||A!==SP)return;SP.acc=Math.min(4,SP.acc+(ts-(SP.last||ts))/16.67);SP.last=ts;let n=0;while(SP.acc>=1){SP.acc--;spStep();n++;}if(n||SP.f===0)spDraw();requestAnimationFrame(spLoop);
}

/* ---------- 整段演出 ---------- */
async function playSplit(r){
  if(ovBusy)return;ovOpen('剖開岩塊');ovBusy=true;
  E.ovArt.className='ovart stage4';E.ovArt.innerHTML='';const cv=cvs(SPW,SPH+SPT);E.ovArt.appendChild(cv);
  const dpr=window.devicePixelRatio||1,k=Math.max(1,Math.floor(E.ovArt.clientWidth*dpr/SPW));cv.style.width=SPW*k/dpr+'px';cv.style.height=(SPH+SPT)*k/dpr+'px';   // 整數倍放大，像素才會一樣大
  const d=r.hid?SPEC[r.hid]:null,K=spRock(r.rk),F=spFace(K,d?specArt(d.g,d.fg,d.hi):null),deg0=K.slab?-90:-180;
  const seam=K.slab?K.W-1:0;let tip=K.slab?[K.x0+K.W-1,K.y0+K.path[seam]]:[K.x0+K.path[2],K.y0];if(K.slab){let i=K.W-1;while(i>0&&!K.on(i,K.path[i]))i--;tip=[K.x0+i,K.y0+K.path[i]];}else{let j=0;while(j<K.H-1&&!K.on(K.path[j],j))j++;tip=[K.x0+K.path[j],K.y0+j+1];}
  SP=A={alive:true,x:cv.getContext('2d'),f:0,acc:0,K,F,tier:r.tier,ps:[],stars:[],dy:-14,crack:0,gap:0,open:0,land:0,dim:0,lit:0,cue:null,hit:0,flash:0,shake:0,rays:0,shine:0,tremble:false,smear:false,hands:0,hx:0,hy:0,deg:deg0,deg0,chis:{show:false,x:tip[0],y:tip[1],flat:K.slab}};
  if(F.sp){const q=F.sp.getContext('2d').getImageData(0,0,32,32).data;SP.sm=Array.from({length:1024},(_,k2)=>q[k2*4+3]>40);}
  const P=SP,name=ROCK[r.rk].name;spDraw();requestAnimationFrame(spLoop);
  E.ovMsg.textContent=r.rich?(r.rich==='m'?`${name}，表面閃著礦物的光。`:`${name}，表面看得到化石的紋路。`):name;
  // 放上沙袋
  await tween(240,t=>{P.dy=-14*(1-t);},easeIn);P.shake=3;spDust(SP_CX-22,SP_BASE,4,8);spDust(SP_CX+22,SP_BASE,4,8);sfx.thud();
  await ovWait(160);P.chis.show=true;await tween(260,t=>{P.hands=t;P.deg=deg0;P.chis[K.slab?'x':'y']=tip[K.slab?0:1]+(K.slab?1:-1)*Math.round(14*(1-t));},easeOut);
  // 敲三下：每一下先抬高、快速打下去、停一下；裂縫長一段，提示色往上跳一階
  const cue=pickW(CUE_TBL[r.tier]),steps=SP_STEP[cue],hot=cue==='red'||cue==='rainbow';
  for(let n=0;n<3;n++){
    const up=[15,18,24][n];await tween([190,170,250][n],t=>{P.deg=deg0+Math.round(up*t/3)*3;P.hx=Math.round(t*(K.slab?3:2));P.hy=-Math.round(t*3);},easeOut);await ovWait([40,40,130][n]);
    await tween(55,t=>{P.deg=deg0+Math.round(up*(1-t)/3)*3;P.hx=Math.round((1-t)*2);P.hy=-Math.round((1-t)*3);},easeIn);
    P.deg=deg0;P.hx=P.hy=0;P.smear=true;P.hit=12;P.shake=[4,5,8][n];P.cue=steps[n];P.crack=[.32,.66,1][n];P.chis[K.slab?'x':'y']+=K.slab?-1:1;
    sfx.hit();tone([1250,1400,1600][n],.07,'square',.035);if(n===2)noise(.16,.32,900);spBits(P.chis.x,P.chis.y,[5,7,12][n],{v:1.3});
    if(n===0||steps[n]!==steps[n-1]){E.ovCues.innerHTML=`<span class="cue c-${steps[n]}"></span>`;E.ovMsg.textContent=CUE_MSG[steps[n]];if(n&&!ovFast)tone(440+n*220,.12,'triangle',.07);}
    await ovWait(70);P.smear=false;await tween(80,t=>{P.deg=deg0+Math.round(3*t)*3;});await ovWait([60,60,20][n]);
  }
  P.cue=cue;E.ovMsg.textContent=CUE_MSG[cue];
  // 鬆開：手收回去，石頭顫一下，縫慢慢變寬，燈暗下來，光從縫裡透出來
  tween(200,t=>{P.hands=1-t;});
  if(hot&&!ovFast)tone(66,1.5,'sine',.09);P.lit=cue==='gray'?0:1;P.tremble=true;const G=hot?5:3;
  for(let g=1;g<=G;g++){P.gap=g;P.shake=2;if(cue!=='gray')P.dim=Math.min(1,g/3);spBits(SP_CX+(Math.random()-.5)*(K.slab?40:4),K.y0+K.H*.6,2,{v:.5});if(!ovFast)tone(80+g*14,.1,'triangle',.12,0,50);await ovWait(hot?270:150);}
  if(hot)await ovWait(260);
  // 打開
  P.tremble=false;P.chis.show=false;P.gap=0;P.flash=9;P.shake=6;sfx.brk();spBits(SP_CX,SP_BASE-20,18,{v:1.7,w:20});spDust(SP_CX,SP_BASE,8,50);
  await tween(430,t=>{P.open=Math.max(.05,t);},easeOut);P.open=1;P.land=1;P.shake=3;sfx.thud();spDust(SP_CX,SP_BASE+3,8,54);spDust(14,88,4,20);
  P.chis={show:true,x:89,y:88,flat:true};await ovWait(60);P.land=0;
  if(d){
    // 蓋在標本上的碎屑，從中間往外一片片掉下來
    const left=F.cover.sort((a,b)=>a.r-b.r);let q=0;await tween(560,t=>{const m=Math.ceil(left.length*t);for(;q<m;q++){const c=left[q];c.gone=true;if(q%2===0)SP.ps.push({x:F.x0+c.x,y:F.y0+c.y,vx:(Math.random()-.5)*.8,vy:-.3-Math.random()*.4,g:.1,s:2,c:c.c,t:0,life:46,rest:Math.random()<.25});if(q%9===0&&!ovFast)noise(.03,.08,3200);}});
    const sc=r.tier>=4?['#FFD23D','#4FA3FF','#FF4A3D','#3BD47A']:r.tier>=3?['#FFC24A','#FF8A4A']:r.tier>=2?['#9FF0C0']:['#FFF3C4'];
    for(let n=0;n<[0,2,4,7,10][r.tier];n++){const a=Math.random()*6.28;P.stars.push({x:Math.round(SP_CX+Math.cos(a)*(20+Math.random()*9)),y:Math.round(F.y0+F.H/2+Math.sin(a)*(16+Math.random()*7)),ph:Math.random()*60|0,c:pick(sc)});}
    fanfare(r.tier);E.ovBig.textContent=TNAME[r.tier]+'！';E.ovBig.className='ovbig t'+r.tier;
    E.ovMsg.textContent=d.name+(d.sci?`（${sciText(d)}）`:'')+(d.proc==='prep'?'，還卡在岩石裡，要清修。':d.proc==='cut'?'的原石，要切磨。':'，要清洗。');
    if(r.tier>=2)tween(320,t=>{P.rays=t;},easeOut);
    tween(400,t=>{P.dim=Math.max(r.tier>=3?.5:0,P.dim*(1-t));});await tween(520,t=>{P.shine=t;});P.shine=0;
  }else{tween(400,t=>{P.dim*=1-t;});sfx.thud();E.ovBig.textContent='';E.ovMsg.textContent='只是石頭。';await ovWait(200);}
  if(r.batch&&r.batch.others.length){E.ovBatch.innerHTML=`<div class="obh">這次剖開 ${r.batch.n} 塊，其他收穫</div><ul>${r.batch.others.map(n=>`<li>${n}</li>`).join('')}</ul>`;E.ovBatch.hidden=false;}
  await ovWait(250);
  ovBusy=false;ovFast=false;E.ovSkip.hidden=true;
  const left=S.grid.filter(it=>it&&it.t==='rock').length;
  lastFind=r.hid&&r.tier>=3?{id:r.hid,tier:r.tier,src:r.src,day:S.day}:null;
  E.ovActs.innerHTML=(left?`<button class="btn primary" type="button" data-ov="next">剖開下一塊（還有 ${left} 塊）</button>`:'')+(lastFind?'<button class="btn" type="button" data-ov="share">分享這個發現</button>':'')+'<button class="btn" type="button" data-ov="close">關閉</button>';
  narrateOnce('cueHint',LINES.cueHint);
}
