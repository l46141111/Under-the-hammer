/* ================= 岩塊表面：露出一點點的化石、礦物，和天然的節理 =================
   Wei 2026/12/30：小圖標「跟之前一樣小」，像德國的小魚那樣（約 22×10 格），「不是讓化石本身直接露出來，就算要露也不會這麼大塊」。
   所以每一類另外畫一個 8 到 16 格寬的小樣子，顏色跟著岩石，有一部分還埋著。魚用小魚化石 Leptolepides 的圖。
   畫布一格＝畫面一點，跟岩面的顆粒一樣大。同一類在岩塊上長得一樣，提示跟以前一樣多，敲開才知道是哪一種。 */
const MOTW=44,MOTH=38,motifCache={},jointCache={};
const motMix=(a,b,k)=>a.map((v,i)=>Math.round(v+(b[i]-v)*k));
const motRgb=c=>`rgb(${c[0]},${c[1]},${c[2]})`;
// 每一種小樣子：[寬, 高, (x,y,亂數)=>明暗 0 到 1，或 null（沒有東西）]。x、y 從中心算起
const motDisc=(x,y,rx,ry)=>x*x/(rx*rx)+y*y/(ry*ry);
const MOT={
  shell:[13,9,(x,y)=>{const Y=y-4,d=motDisc(x,Y,6.6,8.4);if(d>1||Y>.6)return null;const an=Math.atan2(-Y+1.5,x);return d>.8?.25:Math.floor(an*5.2+99)%2?.86:.42;}],
  scales:[12,9,(x,y)=>{let v=null;[[-3,-2],[2,-1],[-1,2.4]].forEach(([a,b],n)=>{const q=Math.abs(x-a)/3+Math.abs(y-b)/2.4;if(q<=1)v=q>.72?.12:y<b?.9-n*.08:.55;});return v;}],
  urchin:[13,12,(x,y)=>{const d=motDisc(x,y,6.4,5.9);if(d>1)return null;if(d>.8)return y<0?.5:.22;const an=(Math.atan2(y,x)+Math.PI*2.5)%(Math.PI*.4);return d>.05&&d<.5&&Math.abs(an-Math.PI*.2)<.24?.24:.76-.18*d;}],
  ammo:[13,12,(x,y)=>{const r=Math.hypot(x,y*1.06);if(r>6.3)return null;const s=(r/2.35-Math.atan2(y,x)/(Math.PI*2)+9)%1;return s<.3?.14:s<.62?.88:.55;}],
  cone:[15,6,(x,y)=>{const h=.6+(x+7)*.17;if(Math.abs(y)>h)return null;return (Math.floor(x+20)%3)===0?.2:y<-h*.3?.92:y>h*.45?.36:.68;}],
  tooth:[9,11,(x,y)=>{if(y<-3){const w=4.3;if(Math.abs(x)>w||y<-5.2+(Math.abs(x)<1.2?1.2:0))return null;return y<-4?.5:.34;}const h=(5.4-y)/8.4*4;if(Math.abs(x)>h)return null;return x<-h*.45?.96:x<h*.35?.78:.4;}],
  belem:[15,4,(x,y)=>{const h=x>3?1.7*(1-(x-3)/5):1.7;if(Math.abs(y)>h)return null;return y<-.6?.94:y<.6?.7:.32;}],
  tusk:[16,6,(x,y)=>{const c=(x*x)*.055-1.6,h=.5+(x+8)*.07;if(Math.abs(y-c)>h)return null;return y<c?.9:.46;}],
  bone:[15,7,(x,y)=>{const e=x<-4.5?2.9-Math.abs(x+6)*.5:1.7;if(Math.abs(y)>e||(x<-6.4&&Math.abs(y)<.6))return null;if(x>6)return .12;return y<-e*.4?.92:y<e*.35?.68:.34;}],
  // 魚龍脊椎骨：圓盤，中間往內凹
  disc:[11,11,(x,y)=>{const r=Math.hypot(x,y);if(r>5.3)return null;return r>4.2?.9:r>3?(x+y<0?.3:.62):r>1.2?(x+y<0?.16:.46):.08;}],
  // 鯨的脊椎骨：圓的椎體，上面一根棘突，兩邊各一根橫突
  vert:[17,13,(x,y)=>{const r=Math.hypot(x,y-2.4);if(r<=4.1)return r>3?.86:x+y<2?.42:.64;if(y<-1&&Math.abs(x)<=1.2)return x<0?.92:.5;if(Math.abs(y-1.6)<=1.1&&Math.abs(x)<=8)return y<1.4?.88:.42;return null;}],
  // 鯨的耳骨：像捲起來的小貝殼，一側有開口
  ear:[12,8,(x,y)=>{const d=motDisc(x,y,5.7,3.8);if(d>1)return null;if(y>.2&&y<1.6&&x>-3.2)return .08;return d>.72?(y<0?.7:.3):y<0?.95:.56;}],
  // 四不像的鹿角：主枝加兩個分岔
  antler:[17,13,(x,y)=>{const s=(ax,ay,bx,by,w)=>{const dx=bx-ax,dy=by-ay,k=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)));return Math.hypot(x-ax-dx*k,y-ay-dy*k)<=w;};if(!(s(-7,5,-2,2,1.3)||s(-2,2,6,4,.95)||s(-2,2,1,-3,1.1)||s(1,-3,0,-6,.8)||s(1,-3,6,-5,.8)))return null;return (Math.round(x)+Math.round(y)*2)%5===0?.45:.86;}],
  plate:[11,8,(x,y)=>{const d=motDisc(x,y,5.4,4);if(d>1)return null;return d>.76?.24:(Math.floor(x+20)%3===0&&Math.floor(y+20)%2===0)?.24:.7;}],
  spine:[15,3,(x,y)=>Math.abs(y)>(x<-5?1.4:1)?null:x<-6?.3:y<0?.94:y<1?.7:.36],
  crab:[11,8,(x,y)=>{if(x>1.5){return Math.abs(y-.8)<=1.2&&x<5.5?(y<.8?.62:.26):null;}const d=motDisc(x+1.8,y,3.9,3.7);if(d>1||(x<-2&&Math.abs(y+.6-(x+2)*.15)<.75))return null;return d>.68?.24:y<-.5?.78:.5;}],
  rim:[14,7,(x,y)=>{const d=motDisc(x,y-3.4,6.9,6.4);if(d>1||y>3)return null;return d>.72?.2:Math.abs(x)<.6?.28:d>.5?.72:.52;}],
  trilo:[9,12,(x,y)=>{const d=motDisc(x,y,4.3,5.8);if(d>1)return null;if(Math.abs(Math.abs(x)-1.4)<.45)return .14;if(y<-2.6)return d>.72?.34:.72;return Math.floor(y+20)%2?.26:Math.abs(x)<1.4?.88:.62;}],
  star:[13,11,(x,y)=>{const r=Math.hypot(x,y*1.12);if(r>6)return null;if(r<1.7)return .3;const an=(Math.atan2(y,x)+7+Math.sin(r)*.14)%(Math.PI*.4);return Math.abs(an-Math.PI*.2)<1/r?.28:null;}],
  insect:[13,9,(x,y)=>{if(Math.abs(x)<.6)return .16;const Y=y+1.8;if(y<1&&Math.abs(Math.abs(Y)-.9-Math.abs(x)*.12)<.6&&Math.abs(x)<6)return .38;return null;}],
  burrow:[15,7,(x,y)=>{const c=Math.sin(x*.42)*1.7;if(Math.abs(y-c)>1.5)return null;return y<c-.6?.86:y>c+.6?.22:Math.floor(x+20)%3===0?.38:.62;}],
  crystal:[7,10,(x,y)=>{const w=y<-2?2.9*(y+5.2)/3.2:2.9;if(w<.2||Math.abs(x)>w)return null;return x<-1?.98:x<1?.74:.42;}],
  cluster:[13,8,(x,y)=>{let v=null;[[-3.6,-1],[3.4,-.4],[0,-4]].forEach(([a,b])=>{const w=y<b+2?1.9*(y-b+.6)/2.6:1.9;if(w>.2&&y>=b&&Math.abs(x-a)<=w)v=x-a<-.5?.98:x-a<.6?.74:.38;});return v;}],
  garnet:[7,7,(x,y)=>{if(Math.abs(x)+Math.abs(y)*.9>4.1||Math.abs(x)>3||Math.abs(y)>3)return null;return y<-1&&x<1?.95:x>1?.32:.62;}],
  patch:[14,6,(x,y,r)=>{const d=motDisc(x,y+Math.sin(x*.9)*.8,6.8,2.7);if(d>.7+r()*.4)return null;return d>.62?.34:y<-.4?.9:.62;}],
  vein:[17,6,(x,y)=>{const c=-x*.16+Math.sin(x*1.1)*.6,h=1.5*(1-Math.abs(x)/9.4)+.35;if(Math.abs(y-c)>h)return null;return y<c-.4?.92:y>c+.5?.34:.66;}],
  leaf:[13,10,(x,y)=>{const X=Math.round(x),Y=Math.round(y);if(X===0&&Y>-4)return .1;if(Math.abs(X)<=5&&(Y+Math.abs(X)===2||Y+Math.abs(X)===-1||(X>0&&Y+X===4)))return (X*7+Y*3)%4?.1:null;return null;}]
};
// 標本對到哪一種小樣子：先看代號，再看大類
const MOT_ID={turritella:'cone',turfil:'cone',murexl:'cone',clio:'cone',murex:'cone',belem:'belem',tusk:'tusk',garscale:'scales',trionyx:'plate',prionospine:'spine',ichthyo:'disc',whalevert:'vert',bulla:'ear',elaphurus:'antler',mesolim:'rim',cluster:'cluster',garnet:'garnet',dendrite:'leaf'};
const MOT_G={shell:'shell',urchin:'urchin',spiral:'ammo',tooth:'tooth',bone:'bone',crab:'crab',trilo:'trilo',star:'star',insect:'insect',burrow:'burrow',leaf:'leaf',crystal:'crystal',cluster:'cluster',blob:'patch'};
// 小魚：直接取標本的圖，裁到有東西的範圍
let motFish=null;
function motFishGrid(){
  if(motFish)return motFish;const d=SPEC.leptol,s=specArt(d.g,d.fg,d.hi),n=s.width,D=s.getContext('2d').getImageData(0,0,n,n).data,g=[];let x0=n,y0=n,x1=0,y1=0,lo=1,hi=0;
  const L=q=>(D[q]*.3+D[q+1]*.59+D[q+2]*.11)/255;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const q=(j*n+i)*4;if(D[q+3]>127){x0=Math.min(x0,i);y0=Math.min(y0,j);x1=Math.max(x1,i);y1=Math.max(y1,j);lo=Math.min(lo,L(q));hi=Math.max(hi,L(q));}}
  for(let j=y0;j<=y1;j++){const r=[];for(let i=x0;i<=x1;i++){const q=(j*n+i)*4;r.push(D[q+3]>127?(L(q)-lo)/Math.max(.12,hi-lo):null);}g.push(r);}
  return motFish=g;
}
function motifURL(L,base,seed,lure){
  let id=lure||richTop(L);const f=SPEC[id].cat==='化石';let k=G2M[SPEC[id].g];
  if(id.startsWith('big_'))k='bone';   // 大型化石：外面只看得到一截骨頭
  else if(f){const same=L.con.map(e=>e[0]).filter(q=>SPEC[q].cat==='化石'&&G2M[SPEC[q].g]===k);if(same.length)id=same[0];if(k==='bone'&&same.length>1)id='';}   // 同一層有好幾種骨頭：只畫一截斷骨
  const fish=k==='fish',nm=id==='bluechal'?'vein':(id&&!id.startsWith('big_')&&MOT_ID[SPEC[id].g])||MOT_G[k]||'patch',key=nm+(f?'':id)+(fish?'魚':'')+base+seed;if(motifCache[key])return motifCache[key];
  const rng=seedRng('mot'+seed),flip=rng()<.5,up=!f||fish||['star','insect','leaf','rim'].includes(nm),turn=up?0:rng()*4|0;
  // 先畫出整個小樣子，再翻面、轉向
  let g;if(fish)g=motFishGrid();else{const[w,h,fn]=MOT[nm];g=Array.from({length:h},(_,j)=>Array.from({length:w},(_,i)=>fn(i-(w-1)/2,j-(h-1)/2,rng)));}
  if(flip)g=g.map(r=>r.slice().reverse());for(let q=0;q<turn;q++)g=g[0].map((_,i)=>g.map(r=>r[i]).reverse());
  const gh=g.length,gw=g[0].length,rock=hx(base),c=cvs(MOTW,MOTH),x=c.getContext('2d'),ox=Math.round(4+(MOTW-gw-8)*rng()),oy=Math.round(4+(MOTH-gh-8)*rng()),P=(i,j,col)=>{x.fillStyle=col;x.fillRect(ox+i,oy+j,1,1);};
  // 還埋著的部分：過了這條不規則的線就看不到。礦物從下面埋，化石從任一邊；小魚、樹枝石和礦脈在層面上，整個看得到
  const all=fish||nm==='leaf'||nm==='vein'||nm==='patch'||nm==='insect',an=f?rng()*Math.PI*2:Math.PI/2+(rng()-.5)*.6,cx=Math.cos(an),cy=Math.sin(an),lim0=(Math.abs(cx)*gw+Math.abs(cy)*gh)/2*(.3+rng()*.2),jag=Array.from({length:60},()=>rng()*2-1);
  let lim=lim0;const tot=g.flat().filter(v=>v!=null).length,seen=()=>{let n=0;for(let j=0;j<gh;j++)for(let i=0;i<gw;i++)if(at(i,j)!=null)n++;return n;};
  const at=(i,j)=>{if(i<0||j<0||i>=gw||j>=gh||g[j][i]==null)return null;if(all)return g[j][i];const u=i-(gw-1)/2,v=j-(gh-1)/2;return u*cx+v*cy>lim+jag[Math.floor(-u*cy+v*cx+30)]?null:g[j][i];};
  while(!all&&seen()<tot*.6)lim+=.7;   // 至少露出六成，不然看不出是什麼
  const flat=nm==='leaf'||nm==='vein',dark=motMix(rock,[18,12,8],.6),lite=motMix(rock,[255,244,220],fish?.36:.52),own=f?null:hx(id==='dendrite'?'#34281F':id==='bluechal'?'#56A0CC':SPEC[id].fg);
  // 旁邊一圈暗的輪廓，跟小魚化石一樣清楚；露出來的那一側才有，埋著的那一側慢慢沒入岩石
  if(!flat&&!fish)for(let j=-1;j<=gh;j++)for(let i=-1;i<=gw;i++){if(at(i,j)!=null)continue;const n=(a,b)=>at(i+a,j+b)!=null;if(n(1,0)||n(0,1)||n(-1,0)||n(0,-1)){const cut=i>=0&&j>=0&&i<gw&&j<gh&&g[j][i]!=null;P(i,j,cut?'rgba(24,16,10,.22)':'rgba(24,16,10,.6)');}else if(n(-1,-1))P(i,j,'rgba(255,246,224,.22)');}
  for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){const v=at(i,j);if(v==null)continue;
    P(i,j,motRgb(own?motMix(id==='dendrite'?own:motMix(motMix(own,[20,14,18],.5),motMix(own,[255,255,255],.45),v),rock,.14):motMix(dark,lite,v)));}
  return motifCache[key]=c.toDataURL();
}
// 節理：天然的裂縫，貫穿整塊岩石。四種：斜一條、反方向帶分岔、兩條錯開的平行縫、順著層理一階一階往下
const JOINTS=[
  [[[12,56],[20,40],[25,30],[29,20],[37,10],[44,-2]],[[25,30],[33,33],[37,32]]],
  [[[14,-2],[20,10],[24,20],[33,30],[38,40],[49,56]],[[24,20],[25,31],[21,42],[22,56]],[[33,30],[41,29]]],
  [[[8,56],[14,42],[19,32],[24,20],[26,14]],[[33,42],[36,32],[42,20],[46,8],[52,-2]],[[21,27],[28,29],[35,34]]],
  [[[4,56],[9,44],[12,39],[25,37],[29,27],[43,24],[47,13],[56,10],[62,-2]],[[25,37],[27,46]],[[43,24],[52,27]]]
];
function jointURL(seed){
  seed=seed||0;const k=seed%4,v=(seed>>3)%3,key=k+'/'+v;if(jointCache[key])return jointCache[key];
  const W=60,H=54,c=cvs(W,H),x=c.getContext('2d'),r=seedRng('joint'+key),on={};
  JOINTS[k].forEach((pts,n)=>{let[a,b]=pts[0];const N=pts.length;for(let m=1;m<N;m++){const e=pts[m],tx=e[0]+(m<N-1?(r()-.5)*4:0),ty=e[1]+(m<N-1?(r()-.5)*3:0),L=Math.max(Math.abs(tx-a),Math.abs(ty-b)),mid=(r()-.5)*2.4;
    for(let s=0;s<=L;s++){const f=s/L,X=Math.round(a+(tx-a)*f+Math.sin(f*Math.PI)*mid),Y=Math.round(b+(ty-b)*f);on[X+','+Y]=1;if(n===0&&r()<.3)on[(X+1)+','+Y]=1;}[a,b]=[tx,ty];}});
  for(const q in on){const[X,Y]=q.split(',').map(Number);if(!on[(X+1)+','+Y]){x.fillStyle='rgba(255,246,224,.38)';x.fillRect(X+1,Y,1,1);}if(!on[(X-1)+','+Y]&&r()<.5){x.fillStyle='rgba(20,13,8,.28)';x.fillRect(X-1,Y,1,1);}}
  x.fillStyle='rgba(26,17,10,.88)';for(const q in on){const[X,Y]=q.split(',').map(Number);x.clearRect(X,Y,1,1);x.fillRect(X,Y,1,1);}
  return jointCache[key]=c.toDataURL();
}
