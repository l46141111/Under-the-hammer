/* ================= 岩塊表面：半埋的化石、礦物，和天然的節理 =================
   Wei 2026/12/30：原本的小圖標很突兀、裂縫只有一種。改成用標本自己的圖，染上岩石的顏色、
   有一部分還埋在岩石裡；節理有四種走法。畫布一格＝畫面一點，跟岩面的顆粒一樣大。
   同一類的化石（例如各種牙齒）在岩塊上用同一張圖，提示跟以前一樣多，敲開才知道是哪一種。 */
const MOTW=44,MOTH=38,motifCache={},jointCache={};
const motMix=(a,b,k)=>a.map((v,i)=>Math.round(v+(b[i]-v)*k));
const motRgb=c=>`rgb(${c[0]},${c[1]},${c[2]})`;
// 從不變的底圖取出標本：回傳 [x][y] 的顏色，或 null。turn：轉幾個直角
function motifGrid(id,turn,flip){
  const d=SPEC[id],s=specArt(d.g,d.fg,d.hi),n=s.width,c=cvs(n,n),x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingEnabled=false;
  x.translate(n/2,n/2);x.rotate(turn*Math.PI/2);if(flip)x.scale(-1,1);x.drawImage(s,-n/2,-n/2,n,n);
  const D=x.getImageData(0,0,n,n).data,g=[];let x0=n,y0=n,x1=0,y1=0;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const q=(j*n+i)*4;if(D[q+3]>127){x0=Math.min(x0,i);y0=Math.min(y0,j);x1=Math.max(x1,i);y1=Math.max(y1,j);}}
  for(let j=y0;j<=y1;j++){const r=[];for(let i=x0;i<=x1;i++){const q=(j*n+i)*4;r.push(D[q+3]>127?[D[q],D[q+1],D[q+2]]:null);}g.push(r);}
  return g;
}
// 沒有現成圖可用的兩種：樹枝石只留黑色的枝；台灣藍寶在野外是岩石裡一條藍色的脈，不是磨好的戒面
function motifSpecial(id,rng){
  // 同一層有好幾種骨頭（鹿角、臼齒、犀牛骨）：只露出一截斷骨，敲開才知道是哪一種
  if(id==='_bone'){const W=32,H=24,g=Array.from({length:H},()=>Array(W).fill(null)),c=[176,150,112],up=rng()<.5?1:-1,put=(X,Y,q)=>{if(X>=0&&Y>=0&&X<W&&Y<H)g[Y][X]=q;};
    for(let i=2;i<30;i++){const f=(i-2)/27,y=12+up*(f-.5)*11,r=f<.28?6.2-Math.abs(f-.13)*18:3.4+f*.9,e=i>26?(rng()*4|0):0;for(let q=-Math.ceil(r);q<=Math.ceil(r);q++){if(Math.abs(q)>r-e)continue;const k=q/r;put(i,Math.round(y+q),k<-.5?[226,206,168]:k<.25?c:k<.7?[140,114,80]:[88,68,46]);}
      if(i>9&&i<25&&i%5<3)put(i,Math.round(y-1+(i%2)),[118,94,64]);}
    [[28,-1],[28,0],[27,1],[28,2]].forEach(([i,q])=>put(i,Math.round(12+up*((i-2)/27-.5)*11)+q,[70,50,34]));return g;}
  if(id==='dendrite'){const W=30,H=26,g=Array.from({length:H},()=>Array(W).fill(null)),K=[52,40,32];
    const go=(x,y,a,l)=>{for(let s=0;s<l;s++){x+=Math.cos(a);y+=Math.sin(a);a+=(rng()-.5)*.35;const X=Math.round(x),Y=Math.round(y);if(X<0||Y<0||X>=W||Y>=H)return;g[Y][X]=K;if(s>1&&s%4===0&&l>3.5){const m=(l-s)*.45;if(m>1.5)go(x,y,a+(s%8?-.9:.9),m);}}};
    go(5,25,-1.2,20);go(14,25,-1.55,24);go(24,25,-1.95,19);return g;}
  if(id==='bluechal'){const W=36,H=20,g=Array.from({length:H},()=>Array(W).fill(null)),c=[86,160,204];let y=13,t=3;
    for(let i=0;i<W;i++){y+=(rng()-.62)*1.1;t=Math.max(1,Math.min(5,t+(rng()-.5)*1.6));if(i<3||i>W-4)t=1;for(let q=-t;q<=t;q++){const Y=Math.round(y+q);if(Y<0||Y>=H)continue;const k=q/t;g[Y][i]=k<-.55?motMix(c,[214,238,244],.6):k<.2?motMix(c,[150,206,226],rng()*.5):motMix(c,[34,84,122],.35);}}
    return g;}
  return null;
}
function motifURL(L,base,seed,lure){
  let id=lure||richTop(L);const kind=SPEC[id].cat==='化石'?'f':'m';
  if(id.startsWith('big_'))id='_bone';   // 大型化石：外面只看得到一截骨頭
  else if(kind==='f'){const k=G2M[SPEC[id].g],same=L.con.map(e=>e[0]).filter(q=>SPEC[q].cat==='化石'&&G2M[SPEC[q].g]===k);if(same.length)id=k==='bone'&&same.length>1?'_bone':same[0];}
  const key=id+base+seed;if(motifCache[key])return motifCache[key];
  const rng=seedRng('mot'+seed),flat=id==='_bone'||['fish','insect','crab','star'].includes(G2M[SPEC[id].g]),grow=kind==='m',turn=grow?0:flat?0:rng()*4|0;
  const g=motifSpecial(id,rng)||motifGrid(id,turn,rng()<.5),gh=g.length,gw=g[0].length,rock=hx(base),c=cvs(MOTW,MOTH),x=c.getContext('2d');
  const ox=Math.round((MOTW-gw)*(.25+rng()*.5)),oy=Math.max(1,Math.min(MOTH-gh-1,Math.round((MOTH-gh)*(.2+rng()*.6)))),P=(i,j,col)=>{x.fillStyle=col;x.fillRect(ox+i,oy+j,1,1);};
  // 還埋著的部分：一條不規則的斜線，過線的就看不到。樹枝石和礦脈本來就在表面，不埋
  const open=id==='dendrite'||id==='bluechal',an=grow?Math.PI/2+(rng()-.5)*.5:rng()*Math.PI*2,cx=Math.cos(an),cy=Math.sin(an),lim=(Math.abs(cx)*gw+Math.abs(cy)*gh)/2*(grow?.62:.5),jag=Array.from({length:80},()=>rng()*3.4-1.7);
  const at=(i,j)=>{if(i<0||j<0||i>=gw||j>=gh||!g[j][i])return null;if(open)return g[j][i];const u=i-gw/2,v=j-gh/2;return u*cx+v*cy>lim+jag[Math.floor(-u*cy+v*cx+40)&~1]?null:g[j][i];};
  const lum=q=>(q[0]*.3+q[1]*.59+q[2]*.11)/255;let lo=1,hi=0;g.forEach(r=>r.forEach(q=>{if(q){const l=lum(q);lo=Math.min(lo,l);hi=Math.max(hi,l);}}));
  // 標本四周清出來的淺坑：左上是暗的內壁，右下是受光的邊
  if(!open)for(let j=-2;j<gh+2;j++)for(let i=-2;i<gw+2;i++){if(at(i,j))continue;const near=(a,b)=>at(i+a,j+b);
    if(near(1,0)||near(0,1)||near(1,1))P(i,j,'rgba(24,16,10,.5)');else if(near(-1,0)||near(0,-1)||near(-1,-1))P(i,j,'rgba(255,246,224,.34)');
    else if(near(2,0)||near(0,2)||near(2,1)||near(1,2)){if(rng()<.6)P(i,j,'rgba(24,16,10,.22)');}}
  for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){const q=at(i,j);if(!q)continue;let col;
    if(kind==='f'){const l=(lum(q)-lo)/Math.max(.12,hi-lo),dark=motMix(rock,[18,12,8],.66),lite=motMix(rock,[255,244,220],.36);col=motMix(motMix(dark,lite,l),q,.42);}
    else col=motMix(q,rock,id==='dendrite'?.12:.14);
    P(i,j,motRgb(col));}
  // 還沾在標本上的幾粒岩屑
  for(let k=0;k<(open?0:7);k++){const i=rng()*gw|0,j=rng()*gh|0;if(at(i,j)&&at(i+1,j)){P(i,j,motRgb(motMix(rock,[255,244,220],.12)));P(i+1,j,motRgb(motMix(rock,[20,14,10],.3)));}}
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
