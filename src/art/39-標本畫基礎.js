/* ================= 32×32 標本畫（兩倍解析度） =================
   每一種標本用「材質＋高度」畫：先畫出形狀，給每一格高度（圓的地方中間高、邊緣低，溝是凹下去的），
   再用左上方來的光算明暗，套到那個材質自己的色階（暗的地方偏冷、亮的地方偏暖）。
   描邊用旁邊那塊顏色壓暗（受光的左上邊淺一點），最後點上亮點和細節。 */
const A32_L=(()=>{const x=-.55,y=-.65,z=.52,n=Math.hypot(x,y,z);return[x/n,y/n,z/n];})();
function a32HSL(c){let [r,g,b]=hx(c).map(v=>v/255);const mx=Math.max(r,g,b),mn=Math.min(r,g,b);let h=0,s=0,l=(mx+mn)/2;if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h*=60;}return[h,s,l];}
function a32RGB(h,s,l){h/=360;const f=(p,q,t)=>{t=(t+1)%1;return t<1/6?p+(q-p)*6*t:t<.5?q:t<2/3?p+(q-p)*(2/3-t)*6:p;};let r,g,b;if(!s){r=g=b=l;}else{const q=l<.5?l*(1+s):l+s-l*s,p=2*l-q;r=f(p,q,h+1/3);g=f(p,q,h);b=f(p,q,h-1/3);}return '#'+[r,g,b].map(v=>Math.round(Math.max(0,Math.min(1,v))*255).toString(16).padStart(2,'0')).join('');}
// 色調：t<0 變暗（色相往藍紫偏一點、飽和度稍高），t>0 變亮（往暖黃偏、飽和度降低）
function a32Tone(c,t){let[h,s,l]=a32HSL(c);const sh=(tg,a)=>{const d=((tg-h+540)%360)-180;return(h+d*a+360)%360;};
  if(t<0){const a=-t;h=sh(250,a*.13);s=Math.min(1,s+a*.12*(1-s));l=l*(1-a*.82);}else{h=sh(55,t*.16);s=s*(1-t*.32);l=l+(1-l)*t*.82;}return a32RGB(h,s,l);}
// 一個材質的色階：從最暗到最亮 7 階
function a32Ramp(base,o){o=o||{};const lo=o.lo??-.78,hi=o.hi??.62;return [lo,lo*.66,lo*.36,0,hi*.36,hi*.7,hi].map(t=>a32Tone(base,t));}
function A32(w,h){
  w=w||32;h=h||32;const N=w*h,mat=new Int16Array(N),ht=new Float32Array(N),dt=new Float32Array(N),fix=new Array(N).fill(null),noOut=new Uint8Array(N),adj=new Int8Array(N);
  const M=[null];   // 材質表：{ramp, shade, tex, gloss, flat}
  const id=(x,y)=>x>=0&&y>=0&&x<w&&y<h?y*w+x:-1;
  const inE=(x,y,cx,cy,rx,ry)=>((x+.5-cx)/rx)**2+((y+.5-cy)/ry)**2<=1;
  const inP=(x,y,pts)=>{const px=x+.5,py=y+.5;let ins=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const[xi,yi]=pts[i],[xj,yj]=pts[j];if(((yi>py)!==(yj>py))&&(px<(xj-xi)*(py-yi)/(yj-yi)+xi))ins=!ins;}return ins;};
  const A={w,h,ht,
    // 材質：base 顏色、shade 明暗強度（0 平、1 很立體）、tex 表面顆粒、gloss 亮面（礦物、牙齒）
    mat(base,o){o=o||{};M.push({ramp:o.ramp||a32Ramp(base,o),shade:o.shade??.9,tex:o.tex??.06,gloss:o.gloss??0,gp:o.gp,amb:o.amb??.42});return M.length-1;},
    fill(test,m,hgt){for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(test(x,y)){const i=y*w+x;mat[i]=m;ht[i]=hgt??0;fix[i]=null;}return A;},
    ell(cx,cy,rx,ry,m,hg){return A.fill((x,y)=>inE(x,y,cx,cy,rx,ry),m,hg);},
    disk(cx,cy,r,m,hg){return A.ell(cx,cy,r,r,m,hg);},
    poly(pts,m,hg){return A.fill((x,y)=>inP(x,y,pts),m,hg);},
    rect(x0,y0,ww,hh,m,hg){return A.fill((x,y)=>x>=x0&&x<x0+ww&&y>=y0&&y<y0+hh,m,hg);},
    clear(test){for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(test(x,y)){const i=y*w+x;mat[i]=0;ht[i]=0;fix[i]=null;adj[i]=0;}return A;},
    has(x,y){const i=id(Math.round(x),Math.round(y));return i>=0&&!!mat[i];},
    matAt(x,y){const i=id(Math.round(x),Math.round(y));return i>=0?mat[i]:0;},
    clearE(cx,cy,rx,ry){return A.clear((x,y)=>inE(x,y,cx,cy,rx,ry));},
    clearP(pts){return A.clear((x,y)=>inP(x,y,pts));},
    // 粗線：沿著線段塗材質，寬度 wd
    stroke(pts,wd,m,hg){for(let k=0;k<pts.length-1;k++){const[x0,y0]=pts[k],[x1,y1]=pts[k+1],L=Math.max(1,Math.hypot(x1-x0,y1-y0)*3);for(let t=0;t<=L;t++){const px=x0+(x1-x0)*t/L,py=y0+(y1-y0)*t/L;A.fill((x,y)=>Math.hypot(x+.5-px,y+.5-py)<=wd/2,m,hg);}}return A;},
    // 圓滾滾：照離邊緣的距離算高度（只算 mats 裡的材質；r 是「多遠才算到頂」）
    dome(r,mats,amt){A.dist(mats);for(let i=0;i<N;i++){if(!mat[i]||(mats&&!mats.includes(mat[i])))continue;const t=Math.min(1,dt[i]/r);ht[i]+=(amt??1)*Math.sqrt(1-(1-t)*(1-t))*r*.9;}return A;},
    dist(mats){const INF=1e9;for(let i=0;i<N;i++)dt[i]=mat[i]&&(!mats||mats.includes(mat[i]))?INF:0;
      for(let pass=0;pass<2;pass++){const rng=pass?[...Array(N).keys()].reverse():[...Array(N).keys()];for(const i of rng){if(!dt[i])continue;const x=i%w,y=(i/w)|0;let b=dt[i];for(const[dx,dy,c]of[[-1,0,1],[1,0,1],[0,-1,1],[0,1,1],[-1,-1,1.41],[1,-1,1.41],[-1,1,1.41],[1,1,1.41]]){const j=id(x+dx,y+dy);const v=j<0?0:dt[j];if(v+c<b)b=v+c;}dt[i]=b;}}return A;},
    // 加高或壓低：沿著線（溝、肋、縫）
    bump(pts,wd,amt,mats){for(let k=0;k<pts.length-1;k++){const[x0,y0]=pts[k],[x1,y1]=pts[k+1];for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!mat[i]||(mats&&!mats.includes(mat[i])))continue;const px=x+.5,py=y+.5,vx=x1-x0,vy=y1-y0,L2=vx*vx+vy*vy||1,t=Math.max(0,Math.min(1,((px-x0)*vx+(py-y0)*vy)/L2)),d=Math.hypot(px-(x0+vx*t),py-(y0+vy*t));if(d<wd)ht[i]+=amt*(1-d/wd);}}return A;},
    bumpE(cx,cy,rx,ry,amt,mats){for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!mat[i]||(mats&&!mats.includes(mat[i])))continue;const d=((x+.5-cx)/rx)**2+((y+.5-cy)/ry)**2;if(d<1)ht[i]+=amt*(1-d);}return A;},
    // 直接指定某一格用色階第幾階（0 最暗，6 最亮）或指定顏色
    px(x,y,v){const i=id(Math.round(x),Math.round(y));if(i>=0&&mat[i])fix[i]=v;return A;},
    pxs(list,v){list.forEach(([x,y])=>A.px(x,y,v));return A;},
    line(x0,y0,x1,y1,v){x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);let dx=Math.abs(x1-x0),sx=x0<x1?1:-1,dy=-Math.abs(y1-y0),sy=y0<y1?1:-1,e=dx+dy;for(let n=0;n<300;n++){A.px(x0,y0,v);if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx;}if(e2<=dx){e+=dx;y0+=sy;}}return A;},
    // 算好明暗以後再亮幾階／暗幾階（半透明的琥珀、玉的內部比較亮）
    lift(test,d,mats){for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(mat[i]&&(!mats||mats.includes(mat[i]))&&test(x,y))adj[i]+=d;}return A;},
    liftE(cx,cy,rx,ry,d,mats){return A.lift((x,y)=>inE(x,y,cx,cy,rx,ry),d,mats);},
    // 印章：rows 是字串陣列，字元查 map（數字＝色階、字串＝顏色）；'.' 不動；中心對在 (x,y)
    stamp(x,y,rows,map,m){const oy=Math.floor(rows.length/2),ox=Math.floor(rows[0].length/2);rows.forEach((r,j)=>[...r].forEach((ch,i)=>{if(ch==='.')return;const X=Math.round(x)-ox+i,Y=Math.round(y)-oy+j,k=id(X,Y);if(k<0)return;if(!mat[k]){if(!m)return;mat[k]=m;}fix[k]=map[ch];}));return A;},
    noOutline(m){for(let i=0;i<N;i++)if(mat[i]===m)noOut[i]=1;return A;},
    // 畫出來：回傳 32×32 的畫布
    render(o){o=o||{};const c=cvs(w,h),g=c.getContext('2d'),L=A32_L;
      const H=(x,y,i0)=>{const j=id(x,y);return j>=0&&mat[j]?ht[j]:ht[i0]-1.6;};
      const col=new Array(N).fill(null);
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,m=mat[i];if(!m)continue;const Mt=M[m],R=Mt.ramp;
        const f=fix[i];if(typeof f==='string'){col[i]=f;continue;}
        if(typeof f==='number'){col[i]=R[Math.max(0,Math.min(R.length-1,f))];continue;}
        const nx=(H(x-1,y,i)-H(x+1,y,i))*.5*Mt.shade,ny=(H(x,y-1,i)-H(x,y+1,i))*.5*Mt.shade,nz=1,nl=Math.hypot(nx,ny,nz);
        let v=Mt.amb+(1-Mt.amb)*Math.max(0,(nx*L[0]+ny*L[1]+nz*L[2])/nl)-.2;
        // 表面顆粒（固定的雜訊，不會每次重畫都不一樣）
        const n=((Math.sin(x*12.9898+y*78.233+m*3.7)*43758.5453)%1+1)%1;v+=(n-.5)*Mt.tex*2;
        if(Mt.gloss){const hz=L[2]+1,hn=Math.hypot(L[0],L[1],hz),sp=Math.max(0,(nx*L[0]+ny*L[1]+nz*hz)/(nl*hn));v+=Mt.gloss*Math.pow(sp,Mt.gp||18);}
        const k=Math.max(0,Math.min(R.length-1,Math.round(v*(R.length-1)+(o.bias||0))+adj[i]));col[i]=R[k];}
      // 描邊：外圈用旁邊那塊的最暗色；受光的左上邊淺一階
      const out=new Array(N).fill(null);
      if(o.outline!==false)for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(mat[i])continue;
        let best=null;for(const[dx,dy,lit]of[[1,0,1],[0,1,1],[-1,0,0],[0,-1,0]]){const j=id(x+dx,y+dy);if(j>=0&&mat[j]&&!noOut[j]){best={m:mat[j],lit};break;}}
        if(best){const R=M[best.m].ramp;out[i]=best.lit?a32Tone(R[0],-.15):a32Tone(R[0],-.4);}}
      for(let i=0;i<N;i++){const cc=col[i]||out[i];if(!cc)continue;g.fillStyle=cc;g.fillRect(i%w,(i/w)|0,1,1);}
      return c;}
  };return A;
}
/* ---------- 兩倍解析度的畫面 ----------
   場景（展示廳、市集、網路商店）的版面還是用原本的格數（單位），畫布本身是兩倍大：每一格單位＝2×2 個像素。
   舊的畫法照常畫（看起來一樣），新的細緻圖（32×32 標本、兩倍的人物）一個像素就是半格。
   有 __u 標記的畫布（細緻圖）用三個參數的 drawImage 畫時，自動縮成「單位」大小，對齊兩倍的畫布剛好一比一。 */
const AR=2;
/* 三層粗細（Wei 2026/12/28：背景 1.5、中景 1.25、前景 1）：場景的畫布一格是 6×6，背景一個像素塊 6、中景 5、前景 4、原本半格的標本 3，全是整數，每一塊才會一樣大；最後再縮到螢幕的大小。
   圖存成「一個像素塊一個像素」，用 arCv(圖,1／1.2／1.5) 標記一格放幾塊，照單位座標 drawImage 就會是對的大小。 */
const AR3=6;
(()=>{const D=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(im,...a){if(a.length===2&&im&&im.__u>1)return D.call(this,im,a[0],a[1],im.width/im.__u,im.height/im.__u);return D.call(this,im,...a);};})();
const arCv=(c,u)=>{c.__u=u||AR;return c;};
// 標本的細緻圖（32×32），有快取
const specArtC={};
function specArt(g,fg,hi){const k=g+fg+hi;if(specArtC[k])return specArtC[k];const ic=iconOfSpec(g,fg,hi);if(ic)return specArtC[k]=arCv(iconCanvas(ic,32));let c=null;try{if(SPR32[g])c=SPR32[g](fg,hi);}catch(e){c=null;}
  if(!c){const s=spriteCanvas(g,fg,hi);c=cvs(32,32);const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(s,0,0,32,32);}return specArtC[k]=artPlace(arCv(c),true);}
// 視覺置中：外框的中心和重心各算一半（一邊尖一邊重的石頭，只看外框會覺得偏）。回傳要往右移的比例，% 是圖的寬度
const artOxC={};
function artOx(g,fg,hi){
  const k=g+fg+hi;if(k in artOxC)return artOxC[k];
  const ic=iconOfSpec(g,fg,hi),c=ic&&ART_ICON[ic][48]?iconCanvas(ic,48):specArt(g,fg,hi),w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data;let l=w,r=0,s=0,n=0;
  for(let i=0;i<w*h;i++)if(d[i*4+3]>40){const x=i%w;if(x<l)l=x;if(x>r)r=x;s+=x+.5;n++;}
  return artOxC[k]=n?+((w/2-((l+r+1)/2+s/n)/2)/w*100).toFixed(1):0;
}
// 置中：量出真正有畫東西的範圍，再擺到畫布正中間。mid 是 false 時左右置中、底部貼齊（放在展示台、桌上用，才不會浮著）
function artPlace(c,mid){
  const w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data;let l=w,t=h,r=-1,b=-1;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>40){if(x<l)l=x;if(x>r)r=x;if(y<t)t=y;b=y;}
  if(r<0)return c;
  const dx=Math.floor((w-(r-l+1))/2)-l,dy=(mid?Math.floor((h-(b-t+1))/2)-t:h-1-b);if(!dx&&!dy)return c;
  const o=cvs(w,h);o.getContext('2d').drawImage(c,dx,dy,w,h);if(c.__u)o.__u=c.__u;return o;
}
/* 標本放進櫃子、層架用的尺寸（Wei 2026/12/29：「放進櫃子這種地方的時候 尺寸要調整 不會遮擋 不會突兀」）。
   w、h 是可以放的寬高（單位）。先量真正有畫的範圍，超過才等比例縮小，原本就放得下的不動；有 48 格的圖就從 48 格縮，細節比較清楚。
   回傳剛好裁到邊的圖：左右置中用 arW(圖)/2，底部就是圖的底。顏色只用原圖有的。dim 讓櫃子裡的標本暗一點（0 到 1），grey 是還沒收集到的剪影。 */
const specFitC={};
function specFit(id,w,h,dim=0,grey=false){
  const k=[id,w.toFixed(1),h.toFixed(1),dim,grey?1:0].join();if(specFitC[k])return specFitC[k];const d=SPEC[id];if(!d)return null;
  const ic=iconOfSpec(d.g,d.fg,d.hi),box=c=>{const D=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let l=c.width,t=c.height,r=-1,b=-1;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(D[(y*c.width+x)*4+3]>40){if(x<l)l=x;if(x>r)r=x;if(y<t)t=y;b=y;}return{D,l,t,w:r-l+1,h:b-t+1};};
  const base=ic?iconCanvas(ic,32,grey):specArt(d.g,grey?'#9C9488':d.fg,grey?'#B9B2A6':d.hi),B0=box(base);if(B0.w<1)return null;
  const q=Math.min(1,w*AR/B0.w,h*AR/B0.h),fl=v=>Math.max(1,Math.floor(v+.001));let W=fl(B0.w*q),H=fl(B0.h*q),src=q<1&&ic&&ART_ICON[ic][48]?iconCanvas(ic,48,grey):base,B=src===base?B0:box(src);
  // 很小的格子（8 單位以下，國外的櫃子和玻璃櫃台）：從 16 格的圖縮，那張的線條本來就簡化過，縮了還認得出是什麼
  if(!grey&&q<1&&Math.max(W,H)<=16){const c=spriteCanvas(d.g,d.fg,d.hi),b=box(c),z=Math.min(w*AR/b.w,h*AR/b.h);if(b.w>0&&z<=1){src=c;B=b;W=fl(b.w*z);H=fl(b.h*z);}}
  const sw=src.width;
  const o=cvs(W,H),x=o.getContext('2d'),im=x.createImageData(W,H),F=new Float32Array(W*H*4);
  const pal=[...new Set(Array.from({length:B.D.length/4},(_,i)=>B.D[i*4+3]>200?B.D[i*4]<<16|B.D[i*4+1]<<8|B.D[i*4+2]:-1))].filter(v=>v>=0);
  // 面積平均縮小，再把明暗邊界拉回來，最後換成原圖裡最接近的顏色；輪廓維持硬邊
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x0=B.l+i*B.w/W,x1=B.l+(i+1)*B.w/W,y0=B.t+j*B.h/H,y1=B.t+(j+1)*B.h/H;let r=0,g=0,b=0,a=0;
    for(let v=Math.floor(y0);v<y1;v++)for(let u=Math.floor(x0);u<x1;u++){const s=(Math.min(u+1,x1)-Math.max(u,x0))*(Math.min(v+1,y1)-Math.max(v,y0)),p=(v*sw+u)*4,z=B.D[p+3]/255*s;if(z>0){r+=B.D[p]*z;g+=B.D[p+1]*z;b+=B.D[p+2]*z;a+=z;}}
    const p=(j*W+i)*4;if(a>0){F[p]=r/a;F[p+1]=g/a;F[p+2]=b/a;}F[p+3]=a/((x1-x0)*(y1-y0));}
  const on=(i,j)=>i>=0&&j>=0&&i<W&&j<H&&F[(j*W+i)*4+3]>=.42;
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const p=(j*W+i)*4;if(!on(i,j))continue;const v=[0,0,0];for(let c=0;c<3;c++){let s=0,n=0;for(let y=-1;y<2;y++)for(let u=-1;u<2;u++)if(on(i+u,j+y)){s+=F[((j+y)*W+i+u)*4+c];n++;}v[c]=q<1&&sw>16?F[p+c]+(F[p+c]-s/n)*.55:F[p+c];}
    let e=1e9,k=0;for(const a of pal){const z=((a>>16)-v[0])**2+((a>>8&255)-v[1])**2+((a&255)-v[2])**2;if(z<e){e=z;k=a;}}
    im.data[p]=(k>>16)*(1-dim);im.data[p+1]=(k>>8&255)*(1-dim);im.data[p+2]=(k&255)*(1-dim);im.data[p+3]=255;}
  x.putImageData(im,0,0);return specFitC[k]=arCv(o);
}
// 兩倍畫布的 context：之後一律用「單位」座標畫
function arCtx(c,k=AR){const x=c.getContext('2d');x.setTransform(k,0,0,k,0,0);x.imageSmoothingEnabled=false;return x;}
// 低解析度的螢幕（devicePixelRatio < 2）上，每一格單位要是偶數個裝置像素，細緻圖的像素才會一樣大
function arFixS(s,dpr){return dpr<2&&s>=2&&s%2?s-1:s;}
