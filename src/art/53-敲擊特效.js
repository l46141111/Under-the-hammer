/* ================= 敲擊特效：鎚子揮下、火花、碎屑、灰塵、岩塊崩落 =================
   一張蓋在露頭上的畫布，和岩塊的圖一樣大的像素；座標是「離露頭左上角幾格」，捲動畫面也會跟著走。
   點下去那一刻就是鎚子碰到石頭的那一格，後面才是彈回來，所以不會覺得慢半拍。 */
const HFX={cv:null,x:null,u:1,ps:[],ham:null,t0:0,raf:0,acc:0,mx:0,my:0},HFX_M=26,HFX_L=22;
const hfxRnd=(a,b)=>a+Math.random()*(b-a);
// 鎚子：逐格判斷在柄還是鎚頭（不旋轉圖片），th 是柄的方向；外面描一圈深色。回傳畫布和鎚面的位置
const hamC={};
function hamCel(deg){
  if(hamC[deg])return hamC[deg];
  const N=64,c=cvs(N,N),x=c.getContext('2d'),th=deg*Math.PI/180,ux=Math.cos(th),uy=Math.sin(th),fx=uy,fy=-ux,g=new Map();   // f：鎚面朝的方向
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const dx=i+.5-N/2,dy=j+.5-N/2,a=dx*ux+dy*uy,b=dx*fx+dy*fy;let col=null;   // 原點是鎚頭中心
    const half=b<-3?Math.max(.6,2.6-(-3-b)*.42):2.6;
    if(b>=-8.5&&b<=6.5&&Math.abs(a)<=half)col=b>5.2?'#6B747A':a>half-1.3?'#E8EEF1':a>-half+1.3?'#AEB8BD':'#737D83';
    else if(a<0&&a>=-HFX_L&&Math.abs(b)<=1.45)col=a<-HFX_L+9?(Math.floor(-a)%3?'#3A4A6A':'#24304A'):b<-.4?'#C8925A':b<.6?'#9A6A38':'#6B4423';
    if(col)g.set(j*N+i,col);}
  g.forEach((_,k)=>[1,-1,N,-N].forEach(d=>{if(!g.has(k+d)){x.fillStyle='#1D1712';x.fillRect((k+d)%N,Math.floor((k+d)/N),1,1);}}));
  g.forEach((col,k)=>{x.fillStyle=col;x.fillRect(k%N,Math.floor(k/N),1,1);});
  return hamC[deg]={c,ux,uy,fx:fx*7.2,fy:fy*7.2,N};
}
const HAM_HIT=-146,HAM_SEQ=[[0,-146],[95,-134],[150,-118],[215,-104],[290,null]];   // 停在石頭上一下，再彈回來
let chisCv=null;
function chisCel(){   // 直接用鑿子的圖示：刃口在左下，木柄在右上
  if(chisCv)return chisCv;const c=cvs(16,16),x=c.getContext('2d'),I=CHISEL_ICO;
  I.r.forEach((r,j)=>[...r].forEach((ch,i)=>{if(ch!=='.'){x.fillStyle=I.p['abcdefghijklmnop'.indexOf(ch)];x.fillRect(i,j,1,1);}}));return chisCv=c;
}
function hfxFit(){
  const r=E.outcrop.getBoundingClientRect(),rk=E.outcrop.querySelector('.rock');if(!r.width||!rk)return null;
  const dpr=window.devicePixelRatio||1,u=Math.max(1,Math.round(rk.clientWidth/32*dpr))/dpr;
  if(!HFX.cv){HFX.cv=cvs(1,1);HFX.cv.style.cssText='position:absolute;image-rendering:pixelated';E.fx.appendChild(HFX.cv);HFX.x=HFX.cv.getContext('2d');}
  const W=Math.ceil(r.width/u)+HFX_M*2,H=Math.ceil(r.height/u)+HFX_M*2,s=HFX.cv.style;
  if(HFX.cv.width!==W||HFX.cv.height!==H||HFX.u!==u){HFX.cv.width=W;HFX.cv.height=H;HFX.u=u;s.width=W*u+'px';s.height=H*u+'px';}
  s.left=Math.round((r.left-HFX_M*u)*dpr)/dpr+'px';s.top=Math.round((r.top-HFX_M*u)*dpr)/dpr+'px';return r;
}
// 掉下來的大塊：不規則的形狀，左上亮、右下暗、表面有幾點深色；一共轉四個方向
function hfxChunk(col){
  const w=6+(Math.random()*4|0),h=5+(Math.random()*3|0),m=(i,j)=>{const a=(i+.5-w/2)/(w/2),b=(j+.5-h/2)/(h/2);return i>=0&&j>=0&&i<w&&j<h&&Math.abs(a)+Math.abs(b)<1.42-((i*7+j*13+w)%5)*.05;};
  const mk=(fx,fy)=>{const c=cvs(w,h),x=c.getContext('2d');for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=fx?w-1-i:i,b=fy?h-1-j:j;if(!m(a,b))continue;
      const M=(p,q)=>m(fx?w-1-p:p,fy?h-1-q:q);x.fillStyle=!M(i,j-1)?shade(col,.34):!M(i-1,j)?shade(col,.16):!M(i,j+1)||!M(i+1,j)?shade(col,-.5):(a*5+b*11)%7===0?shade(col,-.3):col;x.fillRect(i,j,1,1);}return c;};
  return[mk(0,0),mk(1,0),mk(1,1),mk(0,1)];
}
function chips(el,color,o){
  if(RM||!el)return;const r=hfxFit();if(!r)return;o=o||{};
  const b=el.getBoundingClientRect(),u=HFX.u,x0=(b.left-r.left)/u+HFX_M,y0=(b.top-r.top)/u+HFX_M,w=b.width/u,h=b.height/u;
  const cx=x0+w*.5+hfxRnd(-3,3),cy=y0+h*.45+hfxRnd(-2,2),P=HFX.ps,add=p=>P.push(Object.assign({t:0,vx:0,vy:0,g:0},p));
  if(o.brk){
    add({k:'flash',x:x0,y:y0,w,h,life:3});
    for(let k=0;k<7;k++)add({k:'chunk',im:hfxChunk(shade(color,hfxRnd(-.12,.1))),x:x0+w*(.12+.76*((k%4)/3))-3,y:y0+h*(k<4?.18:.6)-3,vx:((k%4)-1.5)*.42+hfxRnd(-.2,.2),vy:hfxRnd(-1.7,-.5),g:.13,life:hfxRnd(38,54)|0,spin:hfxRnd(5,9)|0});
    if(o.rich)for(let k=0;k<4;k++)add({k:'star',x:x0+w*hfxRnd(.15,.85),y:y0+h*hfxRnd(.1,.8),life:26+k*7,wait:8+k*6});
  }
  const n=o.brk?16:9;
  for(let k=0;k<n;k++){const a=-Math.PI*hfxRnd(.08,.92),v=hfxRnd(.8,o.brk?2.6:2.1);add({k:'bit',x:cx,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:.12,s:Math.random()<.3?3:Math.random()<.6?2:1,c:shade(color,pick([-.45,-.25,0,.2,.35])),life:hfxRnd(24,44)|0});}
  for(let k=0;k<(o.brk?9:4);k++)add({k:'dust',x:o.brk?x0+w*Math.random():cx+hfxRnd(-3,3),y:o.brk?y0+h*hfxRnd(.5,1):cy+hfxRnd(-1,3),vx:hfxRnd(-.6,.6),vy:hfxRnd(-.35,-.05),r:hfxRnd(1.6,o.brk?4.2:2.8),c:mix(color,'#F2EBDD',hfxRnd(.4,.6)),life:hfxRnd(20,36)|0});
  if(!o.noTool){add({k:'spark',x:Math.round(cx),y:Math.round(cy),life:9});HFX.ham={x:Math.round(cx),y:Math.round(cy),ch:o.tool==='chisel'};HFX.t0=performance.now();}
  if(!HFX.raf){HFX.last=performance.now();HFX.acc=0;HFX.raf=requestAnimationFrame(hfxLoop);}
}
function hfxLoop(){
  HFX.raf=0;const now_=performance.now();HFX.acc=Math.min(5,HFX.acc+(now_-HFX.last)/16.67);HFX.last=now_;
  if(S.view!=='field'||!hfxFit()){HFX.ps=[];HFX.ham=null;if(HFX.x)HFX.x.clearRect(0,0,HFX.cv.width,HFX.cv.height);return;}
  while(HFX.acc>=1){HFX.acc--;HFX.ps.forEach(p=>{if(p.wait>0){p.wait--;return;}p.t++;p.vy+=p.g;p.x+=p.vx;p.y+=p.vy;if(p.k==='dust'){p.vx*=.93;p.vy*=.95;}});HFX.ps=HFX.ps.filter(p=>p.t<p.life);}
  hfxDraw(now_-HFX.t0);
  if(HFX.ps.length||HFX.ham)HFX.raf=requestAnimationFrame(hfxLoop);
}
function hfxDraw(ms){
  const x=HFX.x,R=(c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(Math.round(a),Math.round(b),w,h);};x.clearRect(0,0,HFX.cv.width,HFX.cv.height);
  const by=k=>HFX.ps.filter(p=>p.k===k&&!(p.wait>0));
  by('flash').forEach(p=>{x.globalAlpha=.55;R('#FFF8E4',p.x,p.y,Math.round(p.w),Math.round(p.h));x.globalAlpha=1;});
  by('dust').forEach(p=>{const r=p.r*(1-Math.pow(p.t/p.life,1.6)),X=Math.round(p.x),Y=Math.round(p.y),n=Math.ceil(r);
    for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++)if(i*i+j*j<=r*r)R(j<-r*.3?shade(p.c,.25):j>r*.5?shade(p.c,-.12):p.c,X+i,Y+j,1,1);});
  const gone=p=>p.life-p.t<9&&(p.t>>1)%2;   // 快消失的時候閃爍，不用半透明
  by('chunk').forEach(p=>{if(!gone(p))x.drawImage(p.im[Math.floor(p.t/p.spin)%4],Math.round(p.x),Math.round(p.y));});
  by('bit').forEach(p=>{if(gone(p))return;R(p.c,p.x,p.y,p.s,p.s>2?2:p.s);if(p.s>1)R(shade(p.c,.3),p.x,p.y,p.s-1,1);});
  // 鎚子：第一格帶著揮下來的弧線
  const H=HFX.ham;
  if(H){let deg=HAM_HIT;for(const[t,d]of HAM_SEQ)if(ms>=t)deg=d;
    if(deg==null)HFX.ham=null;
    else{let hx=H.x,hy=H.y;if(H.ch){x.drawImage(chisCel(),H.x,H.y-15);hx+=13;hy-=13;}
      const h0=hamCel(HAM_HIT),h=hamCel(deg),cx0=hx-h0.fx,cy0=hy-h0.fy,px=cx0-h0.ux*HFX_L,py=cy0-h0.uy*HFX_L;   // 手的位置固定
      if(ms<55)for(let k=0;k<20;k++){const f=k/19,a=(HAM_HIT+6+f*44)*Math.PI/180,wd=Math.round((1-f)*5);for(let q=-wd;q<=wd;q++)R(Math.abs(q)<wd*.5?'#FFFFFF':'#DCE6EA',px+Math.cos(a)*(HFX_L+q),py+Math.sin(a)*(HFX_L+q),1,1);}
      x.drawImage(h.c,Math.round(px+h.ux*HFX_L-h.N/2),Math.round(py+h.uy*HFX_L-h.N/2));}}
  by('spark').forEach(p=>{const L=[3,7,5][Math.floor(p.t/3)]||3,s0=p.t<6?0:3;
    for(let q=s0;q<=L;q++){const c=q<2?'#FFFFFF':q<L-1?'#FFE89A':'#F2A83A';[[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,b])=>R(c,p.x+a*q,p.y+b*q,1,1));if(q<=L*.6)[[1,1],[-1,1],[1,-1],[-1,-1]].forEach(([a,b])=>R(c,p.x+a*q,p.y+b*q,1,1));}
    if(p.t<3)R('#FFFFFF',p.x-1,p.y-1,3,3);});
  by('star').forEach(p=>{const k=p.t/p.life,L=k<.25?1:k<.7?3:1;R('#FFFFFF',p.x,p.y,1,1);for(let q=1;q<=L;q++)[[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,b])=>R(q<L?'#FFFFFF':'#FFE08A',p.x+a*q,p.y+b*q,1,1));});
}
