/* ================= 人物：兩倍解析度 =================
   沿用原本的部件格子（頭、身體、腳），畫的時候放大成兩倍：輪廓用 Scale2x 修圓，
   再補上兩倍才畫得出來的細節：眼睛（有亮點）、嘴巴、臉頰、頭髮的亮面和髮絲、瀏海下的陰影、衣服的明暗、鞋面的反光。
   配件（眼鏡、墨鏡、相機、背包、金項鍊、警徽、夾板）直接用兩倍的格子重畫。
   畫出來的畫布是 2 倍大（__u=2），在場景裡用「單位」畫，位置和大小都和原本一樣。 */
const pplFeat=ch=>ch==='E'||ch==='b'||ch==='w'||ch==='M';
function pplSprite(rows,pal,acc,opt){   // opt：動作用的（52-人物動作.js），mod 改手腳的格子、blink 閉眼
  const h=rows.length,w=rows[0].length,Wd=w+2,Hd=h+2;
  const g=Array.from({length:Hd},()=>Array(Wd).fill('.'));
  rows.forEach((r,y)=>[...r].forEach((ch,x)=>{g[y+1][x+1]=ch;}));
  const G=(x,y)=>(g[y]&&g[y][x])||'.';
  const W2=Wd*2,H2=Hd*2,q=Array.from({length:H2},()=>Array(W2).fill('.'));
  // Scale2x：斜的邊修圓（五官不動）
  for(let y=0;y<Hd;y++)for(let x=0;x<Wd;x++){const P=G(x,y),A=G(x,y-1),B=G(x+1,y),C=G(x-1,y),D=G(x,y+1);let e0=P,e1=P,e2=P,e3=P;
    if(C!==B&&A!==D&&!pplFeat(P)){if(C===A&&!pplFeat(A))e0=A;if(A===B&&!pplFeat(B))e1=B;if(C===D&&!pplFeat(C))e2=C;if(D===B&&!pplFeat(D))e3=D;}
    q[y*2][x*2]=e0;q[y*2][x*2+1]=e1;q[y*2+1][x*2]=e2;q[y*2+1][x*2+1]=e3;}
  if(opt&&opt.mod)opt.mod(q);
  const Q=(x,y)=>(q[y]&&q[y][x])||'.';
  if(opt)pal=Object.assign({},pal,{k:a32Tone(pal.p||'#444444',-.36),n:a32Tone(pal.s,-.2),j:a32Tone(pal.f,-.15),m:a32Tone(pal.T||pal.t,-.26)});
  const c=cvs(W2,H2),X=c.getContext('2d'),col=Array.from({length:H2},()=>Array(W2).fill(null));
  const cloth='HtTpCKABFJVLDXQ',hat='HCKABFG';
  for(let y=0;y<H2;y++)for(let x=0;x<W2;x++){const ch=q[y][x];if(ch==='.')continue;let cc=pal[ch]||'#f0f';
    const rt=Q(x+1,y),up=Q(x,y-1),lf=Q(x-1,y),dn=Q(x,y+1);
    if(cloth.includes(ch)){
      if(rt==='.')cc=a32Tone(cc,-.24);else if(up==='.')cc=a32Tone(cc,.18);else if(lf==='.')cc=a32Tone(cc,.08);
      if(ch==='H'){ // 頭髮：左上的亮面、一條條髮絲
        let d=0;while(d<9&&Q(x,y-d-1)==='H')d++;
        if(up==='.'&&x<W2*.55)cc=a32Tone(pal.H,.32);
        else if((d===2||d===3)&&x>W2*.2&&x<W2*.48&&(x+d)%3)cc=a32Tone(pal.H,.2);   // 頭髮上的一道反光
        else if(d>=4&&rt!=='.'&&lf!=='.'&&dn!=='.'&&x%4===1)cc=a32Tone(pal.H,-.16);}  // 一條條往下的髮絲
      else if(rt!=='.'&&up!=='.'&&'tJLVDp'.includes(ch)&&x>W2*.62)cc=a32Tone(cc,-.1); // 衣服：右半邊稍暗
      if(ch==='T'&&dn==='h')cc=a32Tone(cc,-.12); // 袖口
    }
    if(ch==='s'){if(hat.includes(up))cc=a32Tone(cc,-.16);else if(rt==='.')cc=a32Tone(cc,-.12);}
    if(ch==='h'&&rt==='.')cc=a32Tone(cc,-.12);
    if(ch==='f'&&up!=='f')cc=a32Tone(cc,.22); // 鞋面反光
    col[y][x]=cc;}
  // 臉：眼睛是深色的長條（和原本一樣、沒有亮點，葳選的）；臉頰只畫下面一排；平常不畫嘴巴（說話時對話框的頭像才張嘴）
  const eyes=[];g.forEach((r,y)=>r.forEach((ch,x)=>{if(ch==='E'&&G(x,y-1)!=='E')eyes.push([x,y,G(x,y+1)==='E'?2:1]);}));
  const blush=[];g.forEach((r,y)=>r.forEach((ch,x)=>{if(ch==='b')blush.push([x,y]);}));
  const eyeC=pal.E||'#2B2420';
  eyes.forEach(([x,y,n])=>{const x0=x*2,y0=y*2;for(let j=0;j<n*2;j++)for(let i=0;i<2;i++)col[y0+j][x0+i]=opt&&opt.blink?(j===n*2-1?mix(pal.s,eyeC,.75):pal.s):eyeC;});
  blush.forEach(([x,y])=>{for(let i=0;i<2;i++){col[y*2][x*2+i]=pal.s;col[y*2+1][x*2+i]=mix(pal.s,pal.b||'#EFA08A',.75);}});
  // 描邊：用旁邊那塊的顏色壓暗（不是一律黑線），看起來比較柔和
  const ol=[];for(let y=0;y<H2;y++)for(let x=0;x<W2;x++){if(q[y][x]!=='.')continue;for(const[dx,dy]of[[0,1],[1,0],[-1,0],[0,-1]]){const yy=y+dy,xx=x+dx;if(q[yy]&&q[yy][xx]&&q[yy][xx]!=='.'){ol.push([x,y,mix(col[yy][xx],PPL_OUT,.8)]);break;}}}
  ol.forEach(([x,y,cc])=>{col[y][x]=cc;});
  for(let y=0;y<H2;y++)for(let x=0;x<W2;x++)if(col[y][x]){X.fillStyle=col[y][x];X.fillRect(x,y,1,1);}
  if(acc)acc(X,Wd,Hd);
  if(!opt)c.__src={rows,pal,acc};
  return arCv(c);
}
const arW=c=>c.width/(c.__u||1),arH=c=>c.height/(c.__u||1);
// 配件：x 是兩倍的畫布，w、h 是格子數（含外框）；geo 的座標是格子
function pplAcc(L,geo,back){
  return (x,w)=>{
    const R=(i,j,a,b,c)=>{x.fillStyle=c;x.fillRect(i,j,a,b);},P=(i,j,c)=>R(i,j,1,1,c);
    const ey=geo.eyeRow*2,ec=geo.eyeCols.map(i=>i*2),B=geo.bodyRow*2,m=Math.floor(w/2)*2,has=a=>L.acc.includes(a);
    if(!back&&has('glasses')&&ec.length===2){const F='#3A3A40',G='#D8EEF6';
      ec.forEach(e=>{R(e-1,ey,4,1,F);R(e-1,ey+4,4,1,F);R(e-2,ey+1,1,3,F);R(e+3,ey+1,1,3,F);P(e-1,ey+1,G);});
      R(ec[0]+4,ey+1,ec[1]-ec[0]-6,1,F);R(ec[0]-4,ey+1,2,1,F);R(ec[1]+4,ey+1,2,1,F);}
    if(!back&&has('shades')&&ec.length===2){const D='#1A1A20';
      R(ec[0]-2,ey,ec[1]-ec[0]+6,1,D);ec.forEach(e=>{R(e-2,ey+1,6,2,D);R(e-1,ey+3,4,1,D);P(e-1,ey+1,'#8A9CAE');P(e,ey+1,'#4E5A68');});
      R(ec[0]-4,ey,2,1,D);R(ec[1]+4,ey,2,1,D);}
    if(!back&&has('chain')){const Y='#E6C46A',y0=B+2;for(let k=0;k<4;k++){P(m-4+k,y0+k,k%2?'#B8913E':Y);P(m+3-k,y0+k,k%2?'#B8913E':Y);}R(m-1,y0+4,2,2,Y);P(m-1,y0+4,'#FFF0B8');}
    if(!back&&has('camera')){const K='#26262C';
      P(m-5,B+2,K);P(m-5,B+3,K);P(m-4,B+4,K);P(m+4,B+2,K);P(m+4,B+3,K);P(m+3,B+4,K);
      R(m-4,B+5,8,5,K);R(m-3,B+4,3,1,K);R(m-4,B+5,8,1,'#3A3A42');P(m+2,B+4,'#C9CDD2');
      R(m-2,B+5,4,4,'#55555C');R(m-1,B+6,2,2,'#4F6E9E');P(m-1,B+6,'#A8CCF2');P(m-4,B+5,'#55555C');P(m+3,B+6,'#F4F1EA');}
    if(has('scarf')){const C='#C2453A';R(m-4,B,8,2,C);R(m-4,B,3,1,'#D9604E');for(let i=m-3;i<m+4;i+=2)P(i,B+1,'#A83A30');R(m+2,B+2,2,3,C);R(m+2,B+5,2,1,'#9E2F2F');P(m+3,B+2,'#A83A30');}
    if(!back&&has('badge')){R(m+4,B+4,3,2,'#E6C46A');P(m+5,B+6,'#C9A24A');P(m+4,B+4,'#FFF0B8');}
    if(has('pack')){
      if(back){const C='#9C6A3E',D='#7A4B2C';R(m-5,B+2,10,1,C);R(m-6,B+3,12,7,C);R(m-6,B+3,12,3,D);R(m-5,B+6,10,1,D);
        P(m-1,B+5,'#E6C46A');P(m,B+5,'#E6C46A');R(m+5,B+3,1,7,'#5E3A20');R(m-6,B+7,1,3,'#B8875A');R(m-4,B+7,8,2,'#8A5C34');R(m-4,B+7,8,1,'#7A4B2C');}
      else{R(m-6,B+2,2,4,'#7A4B2C');P(m-6,B+2,'#9C6A3E');R(m+4,B+2,2,4,'#7A4B2C');P(m+4,B+2,'#9C6A3E');P(m-5,B+5,'#C9A24A');P(m+5,B+5,'#C9A24A');}}
    if(!back&&has('clip')){const hx=(w-4)*2,hy=B+6;R(hx,hy,6,8,'#8A6A48');R(hx+1,hy+1,4,6,'#F4F1EA');R(hx+2,hy,2,2,'#9AA4AA');R(hx+1,hy+3,3,1,'#B9C2C8');R(hx+1,hy+5,4,1,'#B9C2C8');R(hx+5,hy+1,1,7,'#6A4C32');}
  };
}
// 對話頭像：臉的位置（兩倍的座標），眨眼、說話用
function pplFaceGeo(rows){
  const eyes=[],blush=[];rows.forEach((r,y)=>[...r].forEach((ch,x)=>{if(ch==='E'&&(y===0||rows[y-1][x]!=='E'))eyes.push([(x+1)*2,(y+1)*2,y+1<rows.length&&rows[y+1][x]==='E'?4:2]);if(ch==='b')blush.push([x,y]);}));
  const mouth=eyes.length===2&&blush.length?{x:Math.round((eyes[0][0]+eyes[1][0])/2)+1,y:(blush[0][1]+2)*2}:null;
  return{eyes,mouth};
}

