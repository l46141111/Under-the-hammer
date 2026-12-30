/* ================= 岩塊表面：露出一點點的化石、礦物，和天然的節理 =================
   Wei 2026/12/30：小圖標「跟之前一樣小」，像德國的小魚那樣，「不是讓化石本身直接露出來，就算要露也不會這麼大塊」。
   程式畫的不好看，改用 Gemini 畫（art/scenes/field/marks/，對照標本照片的表在那裡的 prompts.md），10 到 24 格寬；有 Wei 放行的化石圖的（鱟、鹿角、鯊魚牙、恆春的貝）直接縮小，魚用小魚化石 Leptolepides 的圖。
   顏色跟著岩石，有一部分還埋著。畫布一格＝畫面一點，跟岩面的顆粒一樣大。
   同一層同一大類的化石長得一樣，提示跟以前一樣多，敲開才知道是哪一種。 */
const MOTW=44,MOTH=38,motifCache={},jointCache={};
const motMix=(a,b,k)=>a.map((v,i)=>Math.round(v+(b[i]-v)*k));
const motRgb=c=>`rgb(${c[0]},${c[1]},${c[2]})`;
// 標本對到哪一種小樣子：先看代號，再看大類
const MOT_ID={turritella:'turfil',turfil:'turfil',murexl:'murexl',murex:'murex',bonnet:'bonnet',morum:'morum',clio:'tusk',belem:'belem',tusk:'tusk',crassostrea:'oyster',pecten:'pecten',pinna:'pinna',tegil:'tegil',shellhash:'tegil',garscale:'scales',trionyx:'plate',laganum:'urchin',astriclypeus:'lunule',moira:'heart',echinocardium:'heart',prionocidaris:'cidaris',prionospine:'spine',mesolim:'rim',cluster:'cluster',garnet:'garnet',rose:'rose',dendrite:'leaf',itagnostus:'agno',saccoc:'star',pentac:'crinoid',ichthyo:'disc',whalevert:'vert',bulla:'ear',elaphurus:'antler',hadrot:'lozenge',ceratot:'cera',deertooth:'molar'};
const MOT_G={shell:'shell',urchin:'urchin',spiral:'ammo',tooth:'tooth',bone:'bone',crab:'crab',trilo:'trilo',star:'star',insect:'insect',burrow:'burrow',leaf:'leaf',crystal:'crystal',cluster:'cluster',blob:'nodule'};
// 露出來多少；埋著的是哪一側（圖還沒轉之前的方向，x 往右、y 往下）。沒寫的隨便哪一側都認得出來
const MOT_SHOW=.4,MOT_MORE={tooth:.62,fish:.58,trilo:.5,antler:.55,murex:.7,murexl:.7},MOT_MID=['ammo','trilo','urchin','lunule','cidaris','star','cera','vert','rose','garnet','leaf'];   // 中間最好認的，洞開在中間偏一點；其他的露出一頭
const MOT_BURY={tooth:[0,1],belem:[-1,0],turfil:[1,1],bone:[1,0],antler:[-.5,1],crinoid:[0,1],crystal:[0,1],cluster:[0,1],crab:[0,1],spine:[1,-1],vert:[1,1],ear:[0,1],lozenge:[0,1],cera:[0,1],molar:[0,1],insect:[.6,.8],fish:[1,.15],rim:[0,1],trilo:[.6,.8],scales:[1,1],pecten:[0,1],tegil:[0,1],pinna:[0,1],oyster:[1,-1],cone:[1,0],heart:[0,1],murex:[0,1],murexl:[0,1],bonnet:[0,1],morum:[0,1]};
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
  const fish=k==='fish',nm=fish?'fish':id==='bluechal'?'vein':(id&&!id.startsWith('big_')&&MOT_ID[SPEC[id].g])||MOT_G[k]||'nodule',key=nm+(f?'':id)+(fish?'魚':'')+base+seed;if(motifCache[key])return motifCache[key];
  const rng=seedRng('mot'+seed),flip=rng()<.5,up=!f||fish||['star','insect','leaf','rim','crinoid','trilo'].includes(nm),turn=up?0:rng()*4|0;
  // 先畫出整個小樣子，再翻面、轉向
  let g=fish?motFishGrid():MOT_ART[nm].split('/').map(r=>[...r].map(c=>c==='.'?null:c/9));
  // 小魚縮這麼小，眼睛和鰓蓋會糊掉，照原圖的位置（頭在左邊）點出來
  if(fish){g=g.map(r=>r.slice());const h=g.length,W=g[0].length,mid=h/2,inn=(j,i)=>!!g[j]&&g[j][i]!=null;let ey=0,ex=W;for(let i=0;i<W&&ex===W;i++)for(let j=0;j<h;j++)if(inn(j,i)){ex=i;ey=j-1;break;}
    for(let j=0;j<h;j++)for(let i=ex;i<W;i++)if(inn(j,i)&&inn(j-1,i)&&inn(j+1,i)){const a=i-ex-6+Math.abs(j-mid)*.4;g[j][i]=Math.abs(a)<.55?.08:a<0?.72-(j>mid?.16:0):Math.abs(j-ey-1)<.5?.2:(Math.round(a+Math.abs(j-ey-1)*.6)%3===0?.36:j<ey+1?.86:.66);}   // 頭、鰓蓋、脊椎、往後斜的肋骨
    for(const[a,b]of[[2,0],[3,0],[2,1],[3,1]])if(inn(ey+b,ex+a))g[ey+b][ex+a]=0;}
  // 大半埋在岩石裡（Wei 2026/12/30：「掩埋的感覺做得不夠好，太多部分露在外面」）：只露出 MOT_SHOW 那麼多。
  // 先決定哪一側埋著（留下最認得出來的那一側），再翻面、轉向
  const flat=nm==='leaf',H0=g.length,W0=g[0].length,bd=MOT_BURY[nm]||(a=>[Math.cos(a),Math.sin(a)])(rng()*Math.PI*2),L0=Math.hypot(bd[0],bd[1]),bx=bd[0]/L0,by=bd[1]/L0;
  // 岩石上敲開的洞：七八個角的多邊形，標本四邊都被岩石壓著，只從洞裡看到一部分
  const N=7+(rng()*2|0),sh=MOT_MID.includes(nm)?.12:.34,cx=(W0-1)/2-bx*W0*sh,cy=(H0-1)/2-by*H0*sh,vs=Array.from({length:N},(_,q)=>{const a=(q+(rng()-.5)*.55)/N*Math.PI*2,r=.74+rng()*.5;return[Math.cos(a)*r,Math.sin(a)*r];});
  const dep=(i,j)=>{let b=0;const x=i-cx,y=j-cy;for(let q=0;q<N;q++){const[a0,b0]=vs[q],[a1,b1]=vs[(q+1)%N],nx=b1-b0,ny=a0-a1,e=nx*a0+ny*b0;b=Math.max(b,(x*nx+y*ny)/e);}return b;};
  let ds=[];g.forEach((r,j)=>r.forEach((v,i)=>{if(v!=null)ds.push(dep(i,j));}));ds.sort((a,b)=>a-b);const lim=flat?1e3:Math.min(nm==='tooth'?12:9,ds[Math.floor(ds.length*(MOT_MORE[nm]||MOT_SHOW))]);
  // 每一格：v 標本的明暗；d 離斷口多遠（小於 0 是被岩石蓋住）。四周多留 4 格畫碎開的凹洞
  const PAD=4;let m=Array.from({length:H0+PAD*2},(_,j)=>Array.from({length:W0+PAD*2},(_,i)=>{const a=i-PAD,b=j-PAD;return{v:b>=0&&a>=0&&b<H0&&a<W0?g[b][a]:null,d:lim-dep(a,b)};}));
  if(flip)m=m.map(r=>r.slice().reverse());for(let q=0;q<turn;q++)m=m[0].map((_,i)=>m.map(r=>r[i]).reverse());
  const gh=m.length,gw=m[0].length,rock=hx(base),c=cvs(MOTW,MOTH),x=c.getContext('2d'),ox=Math.round(1+(MOTW-gw-2)*rng()),oy=Math.round(1+(MOTH-gh-2)*rng()),P=(i,j,col)=>{x.fillStyle=col;x.fillRect(ox+i,oy+j,1,1);};
  const M=(i,j)=>i<0||j<0||i>=gw||j>=gh?null:m[j][i],see=(i,j)=>{const q=M(i,j);return!!q&&q.v!=null&&q.d>=0;};
  const dark=motMix(rock,[18,12,8],.72),lite=motMix(rock,[255,244,220],.56),own=f?null:hx(id==='dendrite'?'#34281F':id==='bluechal'?'#2E90AC':SPEC[id].fg);
  // 凹洞：露出來的標本四周敲掉一圈岩石，寬窄不一
  const hole=m.map((r,j)=>r.map((q,i)=>{if(flat||q.d<0)return 0;let b=9;for(let y=-3;y<=3;y++)for(let z=-3;z<=3;z++)if(see(i+z,j+y))b=Math.min(b,Math.hypot(z,y));return b<=1.5?1:0;}));
  const HO=(i,j)=>i>=0&&j>=0&&i<gw&&j<gh&&hole[j][i];
  for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){const q=m[j][i],s=see(i,j);
    if(!s&&!HO(i,j)){   // 還在的岩石：洞口的邊受光，往右下的邊亮，蓋在標本上的那一道最亮
      if(flat)continue;const lip=q.d<0&&(HO(i-1,j)||HO(i+1,j)||HO(i,j-1)||HO(i,j+1));if(lip)P(i,j,'rgba(255,244,216,.42)');else if(HO(i-1,j)||HO(i,j-1))P(i,j,'rgba(255,244,216,.3)');continue;}
    if(s)P(i,j,motRgb(own?motMix(id==='dendrite'?own:motMix(motMix(own,[20,14,18],nm==='rose'?.85:.5),motMix(own,[255,255,255],.45),q.v),rock,.14):motMix(dark,lite,q.v)));
    else P(i,j,!HO(i-1,j)&&!see(i-1,j)||!HO(i,j-1)&&!see(i,j-1)?'rgba(18,11,7,.78)':'rgba(18,11,7,.6)');   // 洞的左上邊背光
    if(flat)continue;
    // 岩石蓋在上面：光從左上來，左上邊的岩石把影子落在標本上；右下邊的只留一道接縫
    if(s){const cv=(a,b)=>{const z=M(i+a,j+b);return!!z&&z.v!=null&&z.d<0;},near=cv(-1,0)||cv(0,-1)||cv(-1,-1),far=cv(-2,-1)||cv(-1,-2)||cv(-2,-2);const sh=near?.62:far?.32:cv(1,0)||cv(0,1)?.26:0;if(sh)P(i,j,`rgba(16,10,6,${sh})`);}
  }
  // 從洞口裂出去的一條細縫
  if(!flat){const E=[];for(let j=0;j<gh;j++)for(let i=0;i<gw;i++)if(HO(i,j)&&(!HO(i-1,j)||!HO(i+1,j)))E.push([i,j]);if(E.length){let[i,j]=E[rng()*E.length|0];const sx=i<gw/2?-1:1,n=5+(rng()*5|0);for(let k=0;k<n;k++){i+=sx;if(rng()<.55)j+=rng()<.6?1:-1;if(HO(i,j)||see(i,j))continue;P(i,j,`rgba(20,13,8,${(.6-.05*k).toFixed(2)})`);}}}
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
