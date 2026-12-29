/* ================= 岩塊表面：露出一點點的化石、礦物，和天然的節理 =================
   Wei 2026/12/30：小圖標「跟之前一樣小」，像德國的小魚那樣，「不是讓化石本身直接露出來，就算要露也不會這麼大塊」。
   程式畫的不好看，改用 Gemini 畫（art/scenes/field/marks/），10 到 20 格寬；鱟用 Wei 放行的化石圖縮小，魚用小魚化石 Leptolepides 的圖。
   顏色跟著岩石，有一部分還埋著。畫布一格＝畫面一點，跟岩面的顆粒一樣大。
   同一層同一大類的化石長得一樣，提示跟以前一樣多，敲開才知道是哪一種。 */
const MOTW=44,MOTH=38,motifCache={},jointCache={};
const motMix=(a,b,k)=>a.map((v,i)=>Math.round(v+(b[i]-v)*k));
const motRgb=c=>`rgb(${c[0]},${c[1]},${c[2]})`;
// 每一種小樣子：[寬, 高, (x,y,亂數)=>明暗 0 到 1，或 null（沒有東西）]。x、y 從中心算起
const motDisc=(x,y,rx,ry)=>x*x/(rx*rx)+y*y/(ry*ry);
const MOT={   // 其他的是 Gemini 畫的，在 assets/48o 的 MOT_ART；樹枝石太細，用程式畫
  // 鴨嘴龍、角龍的牙齒：菱形，中間一條直稜
  lozenge:[9,13,(x,y)=>{const q=Math.abs(x)/4.4+Math.abs(y)/6.6;if(q>1)return null;if(q>.8)return .16;return Math.abs(x)<.6?1:x<0?.74:.5;}],
  leaf:[13,10,(x,y)=>{const X=Math.round(x),Y=Math.round(y);if(X===0&&Y>-4)return .1;if(Math.abs(X)<=5&&(Y+Math.abs(X)===2||Y+Math.abs(X)===-1||(X>0&&Y+X===4)))return (X*7+Y*3)%4?.1:null;return null;}]
};
// 標本對到哪一種小樣子：先看代號，再看大類
const MOT_ID={turritella:'cone',turfil:'cone',murexl:'cone',clio:'tusk',murex:'cone',belem:'belem',tusk:'tusk',crassostrea:'oyster',garscale:'scales',trionyx:'plate',prionospine:'spine',mesolim:'rim',cluster:'cluster',garnet:'garnet',rose:'rose',dendrite:'leaf',itagnostus:'agno',saccoc:'star',pentac:'crinoid',ichthyo:'disc',whalevert:'vert',bulla:'ear',elaphurus:'antler',trexT:'fang',hadrot:'lozenge',ceratot:'lozenge',bonnet:'cone',morum:'cone',aulotooth:'fang',deertooth:'molar'};
const MOT_G={shell:'shell',urchin:'urchin',spiral:'ammo',tooth:'tooth',bone:'bone',crab:'crab',trilo:'trilo',star:'star',insect:'insect',burrow:'burrow',leaf:'leaf',crystal:'crystal',cluster:'cluster',blob:'nodule'};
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
  const fish=k==='fish',nm=id==='bluechal'?'vein':(id&&!id.startsWith('big_')&&MOT_ID[SPEC[id].g])||MOT_G[k]||'nodule',key=nm+(f?'':id)+(fish?'魚':'')+base+seed;if(motifCache[key])return motifCache[key];
  const rng=seedRng('mot'+seed),flip=rng()<.5,up=!f||fish||['star','insect','leaf','rim','crinoid'].includes(nm),turn=up?0:rng()*4|0;
  // 先畫出整個小樣子，再翻面、轉向
  let g;if(fish)g=motFishGrid();else if(MOT_ART[nm])g=MOT_ART[nm].split('/').map(r=>[...r].map(c=>c==='.'?null:c/9));else{const[w,h,fn]=MOT[nm];g=Array.from({length:h},(_,j)=>Array.from({length:w},(_,i)=>fn(i-(w-1)/2,j-(h-1)/2,rng)));}
  if(flip)g=g.map(r=>r.slice().reverse());for(let q=0;q<turn;q++)g=g[0].map((_,i)=>g.map(r=>r[i]).reverse());
  const gh=g.length,gw=g[0].length,rock=hx(base),c=cvs(MOTW,MOTH),x=c.getContext('2d'),ox=Math.round(4+(MOTW-gw-8)*rng()),oy=Math.round(4+(MOTH-gh-8)*rng()),P=(i,j,col)=>{x.fillStyle=col;x.fillRect(ox+i,oy+j,1,1);};
  // 還埋著的部分：過了這條不規則的線就看不到。礦物從下面埋，化石從任一邊；小魚、樹枝石和礦脈在層面上，整個看得到
  const all=fish||nm==='leaf'||nm==='vein'||nm==='insect'||nm==='star'||nm==='rim',an=f?rng()*Math.PI*2:Math.PI/2+(rng()-.5)*.6,cx=Math.cos(an),cy=Math.sin(an),lim0=(Math.abs(cx)*gw+Math.abs(cy)*gh)/2*(.3+rng()*.2),jag=Array.from({length:60},()=>rng()*2-1);
  let lim=lim0;const tot=g.flat().filter(v=>v!=null).length,seen=()=>{let n=0;for(let j=0;j<gh;j++)for(let i=0;i<gw;i++)if(at(i,j)!=null)n++;return n;};
  const at=(i,j)=>{if(i<0||j<0||i>=gw||j>=gh||g[j][i]==null)return null;if(all)return g[j][i];const u=i-(gw-1)/2,v=j-(gh-1)/2;return u*cx+v*cy>lim+jag[Math.floor(-u*cy+v*cx+30)]?null:g[j][i];};
  while(!all&&seen()<tot*.86)lim+=.7;   // 只埋住一點點邊，不然這麼小看不出是什麼
  const flat=nm==='leaf'||nm==='vein',dark=motMix(rock,[18,12,8],.72),lite=motMix(rock,[255,244,220],fish?.36:.52),own=f?null:hx(id==='dendrite'?'#34281F':id==='bluechal'?'#56A0CC':SPEC[id].fg);
  // 旁邊一圈暗的輪廓，跟小魚化石一樣清楚；露出來的那一側才有，埋著的那一側慢慢沒入岩石
  if(!flat&&!fish)for(let j=-1;j<=gh;j++)for(let i=-1;i<=gw;i++){if(at(i,j)!=null)continue;const n=(a,b)=>at(i+a,j+b)!=null;if(n(1,0)||n(0,1)||n(-1,0)||n(0,-1)){const cut=i>=0&&j>=0&&i<gw&&j<gh&&g[j][i]!=null;if(cut||!MOT_ART[nm])P(i,j,cut?'rgba(24,16,10,.22)':'rgba(24,16,10,.6)');}else if(n(-1,-1))P(i,j,'rgba(255,246,224,.22)');}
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
