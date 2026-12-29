/* ================= 剖開岩塊的舞台：兩倍解析度 =================
   舞台還是 96×64 格，畫布改成兩倍大；岩塊、槌子、裂縫、碎屑、火花、光芒都用半格畫，
   動作和時間都不變（隨機數用的順序也和原本一樣）。 */
const pxH=(x,i,j,c)=>{x.fillStyle=c;x.fillRect(Math.round(i*2)/2,Math.round(j*2)/2,.5,.5);};
// 每種岩石長什麼樣子、怎麼裂：頁岩、泥灰岩、板狀石灰岩、片岩沿著層面（或葉理）裂開，上面那片掀開；其他的從敲的地方往下裂成兩半
const RK_CLASS={sand:'sand',hcsand:'sand',silt:'sand',shell:'shell',bonebed:'bone',hcbone:'bone',sthbone:'bone',mud:'mud',szsilt:'mud',szsand:'sand',hcmud:'mud',clay:'soil',prairie:'soil',
  gravel:'cobble',shingle:'cobble',marble:'xtal',qvein:'xtal',volc:'clast',mudflow:'clast',plscree:'clast',mn:'dark',cuvein:'vein',schist:'schist',
  shale:'lam',wheeler:'lam',green:'lam',platten:'lam',plthick:'lam',bvmarl:'lam',belmarl:'lam'};
function buildRock(rk){
  const R=ROCK[rk]||ROCK.sand,cls=RK_CLASS[rk]||'sand',bed=cls==='lam'||cls==='schist',rng=Math.random;
  // 外形（格子單位）：石板扁扁的、礫石圓圓的、角礫有稜角，其他是不規則的石塊
  const SP=rockArt(rk,cls,rng),W=SP?SP.W:bed?46:cls==='cobble'?40:42,H=SP?SP.H:bed?20:cls==='cobble'?26:30,pts=[];   // SP：有新圖的時候，外形和表面都用圖
  if(bed){const c=[[0,2],[2,0],[W-3,.5],[W,3],[W-.5,H-2],[W-3,H],[2,H],[0,H-3]];c.forEach(([a,b2])=>pts.push([a+(rng()-.5)*1.4,b2+(rng()-.5)*1.2]));}
  else{const n=cls==='clast'?8:cls==='cobble'?14:14,va=cls==='clast'?.26:cls==='cobble'?.04:cls==='soil'?.2:.15;
    for(let k=0;k<n;k++){const a=k/n*Math.PI*2-Math.PI/2+(rng()-.5)*(cls==='clast'?.35:.12),r=1-va*rng();pts.push([W/2+Math.cos(a)*(W/2-.5)*r,H/2+1+Math.sin(a)*(H/2-.5)*r]);}
    pts.forEach(q=>{if(q[1]>H-3)q[1]=H-.5;});}
  const W2=W*2,H2=H*2,P2=PX(W2,H2).poly(pts.map(([a,b2])=>[a*2,b2*2])),m2=SP?SP.on:(i,j)=>P2.get(i,j)!=null;
  // 裂縫（兩倍的像素）：葳選的 B ——從敲的地方往下（頁岩是沿著層面往左）一段一段折線，越走越細，
  // 走到一半多分成三叉；中間那一叉一路裂到底，是兩半分開的地方；兩邊的叉比較短，有時再分一小段
  const dir=a=>bed?[-Math.cos(a),Math.sin(a)]:[Math.sin(a),Math.cos(a)];
  const zig=(x,y,base,len,seg,lim,toEnd)=>{const pts=[[x,y]];let left=len,tilt=rng()<.5?1:-1;
    for(let n=0;n<40&&(toEnd||left>0);n++){const L=seg[0]+rng()*(seg[1]-seg[0]);tilt=-tilt;const a=base+tilt*Math.min(lim,.18+rng()*.32);
      const[dx,dy]=dir(a),nx=x+dx*L,ny=y+dy*L;if(!m2(Math.round(nx),Math.round(ny))){let k=0;while(k<L&&m2(Math.round(x+dx),Math.round(y+dy))){x+=dx;y+=dy;k++;}pts.push([x,y]);break;}
      pts.push([nx,ny]);x=nx;y=ny;left-=L;}return pts;};
  let sx0,sy0;if(bed){sy0=Math.round(H2*(.44+rng()*.12));sx0=W2-1;while(sx0>0&&!m2(sx0,sy0))sx0--;}else{sx0=Math.round(W2*(.44+rng()*.12));sy0=0;while(sy0<H2&&!m2(sx0,sy0))sy0++;}
  const trunk=zig(sx0,sy0,(rng()-.5)*.2,(bed?W2*(.36+rng()*.1):H2*(.28+rng()*.1)),[5,9],.45,false);
  const fk=trunk[trunk.length-1],midA=(rng()-.5)*.2;
  const midP=zig(fk[0],fk[1],midA,bed?W2:H2,[6,9],bed?.22:.4,true);
  const sideP=[-1,1].map(sd=>zig(fk[0],fk[1],sd*(.62+rng()*.2),(bed?W2:H2),[5,8],.4,true));
  const subP=[];sideP.forEach((pp,k)=>{if(pp.length>2&&rng()<.75){const q=pp[Math.floor(pp.length/2)];subP.push(zig(q[0],q[1],(k?1:-1)*(1.2+rng()*.25),7+rng()*7,[3,5],.3,false));}});
  // 主線（樹幹＋中間那一叉）逐像素連起來，決定兩半從哪裡分開
  const spine=trunk.concat(midP.slice(1)),main=[],cut={};
  for(let k=1;k<spine.length;k++){const[a,b2]=spine[k-1],[c,e]=spine[k],n=Math.max(1,Math.ceil(Math.hypot(c-a,e-b2)*2));for(let t=0;t<=n;t++){const X=Math.round(a+(c-a)*t/n),Y=Math.round(b2+(e-b2)*t/n);const last=main[main.length-1];if(!last||last[0]!==X||last[1]!==Y){main.push([X,Y]);if(bed){if(cut[X]==null)cut[X]=Y;}else if(cut[Y]==null)cut[Y]=X;}}}
  const cutAt=k=>{if(cut[k]!=null)return cut[k];let a=k,b2=k;while(a>=0&&cut[a]==null)a--;while(b2<(bed?W2:H2)&&cut[b2]==null)b2++;return cut[a]!=null?cut[a]:cut[b2]!=null?cut[b2]:(bed?H2/2:W2/2);};
  // 表面：依岩石種類上紋理；外圈是風化的表皮（稍暗偏褐），剖開的那一面是新鮮的顏色
  const base=R.color,tx=genTex(R.pat,base),hh=(i,j)=>hHash(i*31+j*7,j*13+i*3),ph=rng()*6.28;
  // 平滑的雜訊（雙線性內插），用在土塊、結核、礫石的明暗
  const vn=(i,j,s)=>{const a=i/s,b2=j/s,i0=Math.floor(a),j0=Math.floor(b2),fa=a-i0,fb=b2-j0,v=(p,q)=>hHash(p*17+q*5,q*11+p*3+7);return v(i0,j0)*(1-fa)*(1-fb)+v(i0+1,j0)*fa*(1-fb)+v(i0,j0+1)*(1-fa)*fb+v(i0+1,j0+1)*fa*fb;};
  const feat=[];const addF=(n,f)=>{for(let k=0;k<n;k++)feat.push(f(rng()*W2,rng()*H2));};
  if(cls==='shell')addF(W2*H2/90,(x,y)=>({x,y,t:'shell',up:rng()<.5}));
  if(cls==='bone')addF(W2*H2/260,(x,y)=>({x,y,t:'bone',l:3+rng()*4,a:(rng()-.5)*1.2}));
  if(cls==='clast')addF(16,(x,y)=>({x,y,t:'cell',s:(rng()-.5)*.3}));
  if(cls==='soil'&&rk==='prairie')addF(W2*H2/300,(x,y)=>({x,y,t:'root',a:rng()*6.28}));
  const cellAt=(i,j)=>{let best=null,bd=1e9,sec=1e9;feat.forEach(f=>{if(f.t!=='cell')return;const d=(f.x-i)**2+(f.y-j)**2;if(d<bd){sec=bd;bd=d;best=f;}else if(d<sec)sec=d;});return best?{f:best,edge:Math.sqrt(sec)-Math.sqrt(bd)<1.2}:null;};
  const texAt=SP?SP.col:(i,j)=>{let c=tx[(((j>>1)%16+16)%16)*16+(((i>>1)%16+16)%16)];const h=hh(i,j);
    switch(cls){
      case 'sand':c=shade(c,(h-.5)*.12);if(h>.95)c=shade(c,.22);else if(h<.05)c=shade(c,-.28);break;
      case 'mud':c=shade(base,(h-.5)*.06);if(h<.015)c=shade(base,-.3);break;
      case 'shell':c=shade(c,(h-.5)*.1);break;
      case 'bone':c=shade(c,(h-.5)*.12);if(h<.04)c=shade(c,-.25);break;
      case 'soil':{const m=vn(i,j,7);c=shade(base,(m-.5)*.2+(h-.5)*.06);if(rk==='clay'&&m>.7)c=mix(c,'#D8B890',.35);if(h<.03)c=shade(base,-.4);break;}
      case 'cobble':c=shade(base,(vn(i,j,9)-.5)*.1+(h-.5)*.03);if(h>.992)c=shade(base,.3);break;
      case 'xtal':c=shade(base,(hh(i>>1,j>>1)-.5)*.1);if(h>.985)c='#FFFFFF';if(Math.abs(((i*.6+j)%23)-11)<.5)c=shade(base,-.12);break;
      case 'clast':{const q=cellAt(i,j);c=shade(base,(q?q.f.s:0)+(h-.5)*.07);if(q&&q.edge)c=shade(base,-.16);break;}
      case 'dark':{const m=vn(i,j,5);c=shade(base,(m-.5)*.3+(h-.5)*.05);if(m>.72&&h>.6)c=shade(base,.28);if(h>.988)c='#8E8E96';break;}
      case 'vein':{c=shade(base,(h-.5)*.08);const v=Math.abs(j-(H2*.5+(i-W2/2)*.35+Math.sin(i*.2)*3));if(v<3){c=shade('#E9E6DF',(h-.5)*.08);if(h>.9)c='#3E9C6A';else if(h<.05)c='#3E6EB0';}break;}
      case 'schist':{const band=Math.floor((j+i*.25+Math.sin(i*.15)*2)/2.5);c=shade(base,(band%3===0?-.12:band%3===1?.06:0)+(h-.5)*.05);if(h>.98)c='#E8ECEE';break;}
      case 'lam':{const yy=j+Math.round(Math.sin(i*.035+ph)*1.4);let y0=0,k=0,t=3;while(y0+t<=yy){y0+=t;k++;t=2+Math.floor(hHash(k,41)*4);}const lh=hHash(k,7);c=shade(base,(lh-.5)*.16+(h-.5)*.03);if(yy===y0)c=shade(base,-.14-lh*.06);break;}
    }return c;};
  // 碎塊：塊狀的岩石沿著主裂縫和兩邊的叉碎成四塊（左上、左下、右下、右上）；頁岩沿層面裂開，上面那片再被往上的叉分成兩塊
  const rast=pp=>{const m={};for(let k=1;k<pp.length;k++){const[a,b2]=pp[k-1],[c,e]=pp[k],n=Math.max(1,Math.ceil(Math.hypot(c-a,e-b2)*2));for(let t=0;t<=n;t++){const X=Math.round(a+(c-a)*t/n),Y=Math.round(b2+(e-b2)*t/n);if(bed){if(m[X]==null)m[X]=Y;}else if(m[Y]==null)m[Y]=X;}}return m;};
  const fX=Math.round(fk[0]),fY=Math.round(fk[1]),lc=rast(sideP[0]),rc=rast(sideP[1]);
  const lEnd=Math.max(...Object.keys(lc).map(Number)),rEnd=bed?0:Math.max(...Object.keys(rc).map(Number)),uEnd=bed?Math.min(...Object.keys(lc).map(Number)):0;
  const pieceOf=(i,j)=>{if(bed){if(j>=cutAt(i))return 0;if(i>fX)return 1;if(i>=uEnd&&lc[i]!=null&&j<lc[i])return 1;return 2;}
    if(i<=cutAt(j)){if(j<fY)return 0;if(j<=lEnd&&lc[j]!=null&&i<lc[j])return 0;return 1;}
    if(j<fY)return 3;if(j<=rEnd&&rc[j]!=null&&i>rc[j])return 3;return 2;};
  const NP=bed?3:4,PC=[...Array(NP)].map(()=>cvs((W+2)*2,(H+2)*2)),PF=[...Array(NP)].map(()=>cvs((W+2)*2,(H+2)*2)),pcx=PC.map(c=>c.getContext('2d')),pfx=PF.map(c=>c.getContext('2d'));
  const pBot=Array(NP).fill(-1);
  const put=(c,i,j,col)=>{c.fillStyle=col;c.fillRect(i,j,1,1);};
  // 先畫骨頭、貝殼這些小東西的位置（之後上色時查表）
  const deco={};feat.forEach(f=>{if(f.t==='shell'){[[0,0],[1,f.up?1:-1],[2,f.up?1:-1],[3,0]].forEach(([a,b2])=>{deco[(Math.round(f.y)+b2)*W2+Math.round(f.x)+a]='#F2EEE2';});}
    else if(f.t==='bone'){for(let s=0;s<f.l;s++){const X=Math.round(f.x+Math.cos(f.a)*s),Y=Math.round(f.y+Math.sin(f.a)*s);deco[Y*W2+X]='#E8DCC0';deco[(Y+1)*W2+X]='#C8B898';}}
    else if(f.t==='root'){let X=f.x,Y=f.y,a=f.a;for(let s=0;s<6;s++){deco[Math.round(Y)*W2+Math.round(X)]=shade(base,-.4);a+=(hHash(s,Math.round(X))-.5)*1.2;X+=Math.cos(a);Y+=Math.sin(a);}}});
  for(let j=-2;j<H2+2;j++)for(let i=-2;i<W2+2;i++){
    const pk=m2(i,j)?pieceOf(i,j):pieceOf(Math.max(0,Math.min(W2-1,i)),Math.max(0,Math.min(H2-1,j))),ctx=pcx[pk];
    if(m2(i,j)){let c=deco[j*W2+i]||texAt(i,j);
      const o1=!m2(i-1,j)||!m2(i,j-1),o2=!m2(i-2,j)||!m2(i,j-2),d1=!m2(i+1,j)||!m2(i,j+1),d2=!m2(i+2,j)||!m2(i,j+2),d3=!m2(i+3,j)||!m2(i,j+3);
      if(!SP){if(cls!=='cobble')c=mix(c,'#6A5640',(o1||d1)?.12:(o2||d2)?.08:0);
      if(o1)c=shade(c,cls==='cobble'?.3:.24);else if(d1)c=shade(c,-.32);else if(o2)c=shade(c,.1);else if(d2)c=shade(c,-.16);else if(d3)c=shade(c,-.06);else c=shade(c,.06-.16*(j/H2));
      if(cls==='cobble'&&(i-W2*.3)**2/(W2*W2*.02)+(j-H2*.25)**2/(H2*H2*.02)<1)c=shade(c,.12);}
      put(ctx,i+2,j+2,c);pBot[pk]=Math.max(pBot[pk],j);
      // 碎開之後看得到的新鮮斷面：靠著別的碎塊的那一圈，顏色淺一點
      let edge=0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1],[2,0],[-2,0],[0,2],[0,-2]]){if(m2(i+dx,j+dy)&&pieceOf(i+dx,j+dy)!==pk){edge=Math.abs(dx)+Math.abs(dy);break;}}
      if(edge)put(pfx[pk],i+2,j+2,shade(texAt(i,j),edge===1?.22:.12));}
    else if(m2(i-1,j)||m2(i+1,j)||m2(i,j-1)||m2(i,j+1))put(ctx,i+2,j+2,'#1A140E');
  }
  // 給 playSplit 的裂縫點（格子單位，可以是半格）：主裂縫從敲的地方開始
  const crack=main.map(([a,b2])=>[a/2,b2/2]);
  // 裂縫畫成一條一條有寬度的折線：樹幹最粗、三叉變細；b 是從敲的地方沿著裂縫走了多遠，動畫照這個一點一點長出來
  const net=new Map(),stamp=(x,y,w,b2,tr)=>{const r=w/2,R0=Math.ceil(r);for(let dy=-R0;dy<=R0;dy++)for(let dx=-R0;dx<=R0;dx++){if(dx*dx+dy*dy>r*r+.3)continue;const X=Math.round(x+dx),Y=Math.round(y+dy);if(!m2(X,Y))continue;const k=Y*W2+X,o=net.get(k);if(!o||o.b>b2)net.set(k,{X,Y,b:b2,tr:tr||!!(o&&o.tr)});else if(tr)o.tr=true;}};
  const draw=(pts,w0,w1,b0,tr)=>{let tot=0;for(let k=1;k<pts.length;k++)tot+=Math.hypot(pts[k][0]-pts[k-1][0],pts[k][1]-pts[k-1][1]);let d=0;
    for(let k=1;k<pts.length;k++){const[a,b2]=pts[k-1],[c,e]=pts[k],L=Math.hypot(c-a,e-b2),n=Math.max(1,Math.ceil(L*2));for(let t=0;t<=n;t++){const f=(d+L*t/n)/(tot||1);stamp(a+(c-a)*t/n,b2+(e-b2)*t/n,w0+(w1-w0)*f,b0+d+L*t/n,tr);}d+=L;}return b0+tot;};
  const bT=draw(trunk,4,2.8,0,true);draw(midP,2.8,2,bT,true);
  const bS=sideP.map((pp,k)=>draw(pp,2.6,1.6,bT,!(bed&&k===1)));subP.forEach((pp,k)=>draw(pp,1.4,1,bS[k]?bS[k]*.8:bT,false));
  [bed?-1.2:-1.6,bed?1.2:1.6,bed?-.55:-2.35,bed?.55:2.35].forEach(a=>{const pp=zig(sx0,sy0,a,4+rng()*3,[2,3],3.2,false);draw(pp,1.6,1,0,false);});
  // 每一點的顏色：裂縫本身很暗；左上那一邊的壁在陰影裡（暗），右下那一邊的壁朝著光（亮）；分開以後屬於哪一半
  const netL=[];let maxB=1;
  net.forEach(o=>{maxB=Math.max(maxB,o.b);const side=pieceOf(o.X,o.Y);netL.push({x:o.X,y:o.Y,b:o.b,t:0,tr:o.tr,s:side,c:o.tr?'#120C08':'#1E1610'});
    [[-1,0,2],[0,-1,2],[1,0,1],[0,1,1]].forEach(([dx,dy,t])=>{const X=o.X+dx,Y=o.Y+dy;if(net.has(Y*W2+X)||!m2(X,Y))return;netL.push({x:X,y:Y,b:o.b+.5,t,tr:o.tr,s:pieceOf(X,Y),c:shade(texAt(X,Y),t===1?.34:-.38)});});});
  netL.sort((a,b2)=>a.b-b2.b);
  // 每一塊碎開後要飛去哪裡（格子單位）：往外推、拋起來、掉到桌上
  const rb=Math.max(...pBot),TX=bed?[-4,30,-24]:[-26,-9,9,26],ARC=bed?[0,8,8]:[6,2.5,2.5,6],GAP=bed?[[0,0],[.3,-.7],[-.3,-.7]]:[[-.7,0],[-.3,.1],[.3,.1],[.7,0]];
  const pieces=PC.map((c,k)=>({c:arCv(c),f:arCv(PF[k]),tx:TX[k],arc:ARC[k],drop:pBot[k]<0?0:(rb-pBot[k])/2,gap:GAP[k],empty:pBot[k]<0}));
  return{pieces,crack,net:netL,maxB,bed,W:W+2,H:H+2,geo:{trunk,midP,sideP,subP,m2,texAt,pieceOf,W2,H2,bed}};
}
// 工作台：桌面、木紋、接縫、前緣的陰影
function drawBench(x){
  if(splitArtOn())return drawBench2(x);
  hQ(x,'#8A6440',0,GROUND,ST_W,1);hQ(x,'#A47A50',0,GROUND,ST_W,.5);hQ(x,'#6B4A2E',0,GROUND+1,ST_W,1);hQ(x,'#5A3E26',0,GROUND+2,ST_W,1);hQ(x,'#3D2A1A',0,GROUND+3,ST_W,1);
  for(let i=0;i<ST_W;i+=3){const h=hHash(i,5);if(h<.5)hQ(x,'#7A5636',i,GROUND+.5,1.5+h*5,.5);if(h>.7)hQ(x,'#5E4228',i,GROUND+1.5,1+h*3,.5);}
  for(let i=7;i<ST_W;i+=31){hQ(x,'#3D2A1A',i,GROUND+1,.5,2);hQ(x,'#7A5636',i+.5,GROUND+1,.5,2);}
  hQ(x,'#2A1C12',0,GROUND+3.5,ST_W,.5);
  if(!A.opened&&A.offL.y>-2){x.globalAlpha=.35;hQ(x,'#000',A.rx+4,GROUND,A.rock.W-8,.5);x.globalAlpha=.2;hQ(x,'#000',A.rx+2,GROUND,A.rock.W-4,.5);x.globalAlpha=1;}
}
// 地質鎚：木柄（握把纏著黑色的膠帶）、鋼頭（一邊方頭、一邊尖嘴），亮面在上
function drawHammer(x,th){
  if(splitArtOn())return drawHammer2(x,th);
  const [hx0,hy0]=A.hand,ux=Math.cos(th),uy=Math.sin(th),vx=-uy,vy=ux,ex=hx0+ux*A.hL,ey=hy0+uy*A.hL;
  // 逐格判斷每個半格在不在柄或鎚頭裡（不會有斷掉的縫）
  const pts=[[hx0-ux*3,hy0-uy*3],[ex,ey],[ex+vx*5,ey+vy*5],[ex-vx*5,ey-vy*5]];
  const x0=Math.floor(Math.min(...pts.map(q=>q[0]))-2),x1=Math.ceil(Math.max(...pts.map(q=>q[0]))+2),y0=Math.floor(Math.min(...pts.map(q=>q[1]))-2),y1=Math.ceil(Math.max(...pts.map(q=>q[1]))+2);
  for(let Y=y0;Y<y1;Y+=.5)for(let X=x0;X<x1;X+=.5){const px=X+.25,py=Y+.25;
    // 鎚頭：沿著 v 方向 -5 到 4.5，沿著柄的方向 -1.4 到 1.4；尖嘴那頭變細
    let dx=px-ex,dy=py-ey,sv=dx*vx+dy*vy,du=dx*ux+dy*uy;
    const half=sv<-2.5?Math.max(.15,.75-(-2.5-sv)*.3):1.4;
    if(sv>=-5.2&&sv<=4.6&&Math.abs(du)<=half){let c=du<-half+.55?'#E8EEF1':du<0?'#BCC4C8':du<half-.55?'#9AA4A9':'#5F676C';if(sv>3.9)c=du<0?'#808A90':'#525A5E';if(sv<-4.3)c='#D0D8DC';x.fillStyle=c;x.fillRect(X,Y,.5,.5);continue;}
    dx=px-hx0;dy=py-hy0;const t=dx*ux+dy*uy,w=dx*vx+dy*vy;
    if(t>=-3&&t<=A.hL-1.2&&w>=-.6&&w<=.75){let c;if(t<5)c=w<-.2?'#6A5A4A':(Math.floor((t+3)*1.4)%2?'#4A3C30':'#33291F');else c=w<-.15?'#C8925A':w<.35?'#9A6A38':'#6B4423';x.fillStyle=c;x.fillRect(X,Y,.5,.5);}}
}
// 碎塊各自的位移（A.po）；整顆一起掉到桌上的時候用 offL
const pcPos=k=>{const r2=v=>Math.round(v*2)/2,p=(A.po&&A.po[k])||{x:0,y:0};return[r2(A.rx+A.offL.x+p.x),r2(A.ry+A.offL.y+p.y)];};
function drawPieces(x){
  const P=A.rock.pieces;
  if(!P){const lX=Math.round((A.rx+A.offL.x)*2)/2,lY=Math.round((A.ry+A.offL.y)*2)/2,rX=Math.round((A.rx+A.offR.x)*2)/2,rY=Math.round((A.ry+A.offR.y)*2)/2;x.drawImage(A.rock.L,lX,lY);x.drawImage(A.rock.R,rX,rY);return;}
  P.forEach((p,k)=>{if(p.empty)return;const[X,Y]=pcPos(k);x.drawImage(p.c,X,Y);if(A.opened)x.drawImage(p.f,X,Y);});
  if(A.opened)drawNetOpen(x);
}
// 裂縫：照「離敲擊點多遠」一點一點長出去；提示色出現時，所有的裂縫一起發光
// 發光的做法：
// 1. 光暈：把發光的裂縫點畫到兩張很小的畫布（1/4、1/8 大小），平滑放大後蓋回岩石上，就是一圈往外漸淡的光；
//    用「染色」的方式蓋（不是加亮），同一格只畫一次，淺色的岩石、裂縫交叉的地方都不會被洗白
// 2. 裂縫本身是飽和的提示色；裂縫兩邊原本亮的那一排也被光染成提示色，暗的那一排只染一點，留一點深度
// 3. 亮度跟著脈動，越接近裂開越亮；彩虹的話每一段顏色不一樣、會流動
const crackBloom={};
function bloomCv(k,w,h){let c=crackBloom[k];if(!c||c.width!==w||c.height!==h)c=crackBloom[k]=cvs(w,h);const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);return[c,g];}
function drawCrackGlow(x){
  if(CRACK_STYLE!=='A')return drawCrackNew(x);
  const net=A.rock.net;if(!net)return;const n=A.crackPts.length||1,thr=A.rock.maxB*Math.min(1,A.crackN/n)+.01,NP=A.rock.pieces?A.rock.pieces.length:2;
  // 灰色的提示是「一道細細的裂縫」：沒有光，裂縫就是暗的；藍、綠、紅、彩虹才發光
  const lit=A.cue&&A.cue!=='gray',pul=.5+.5*Math.sin(A.f/11),rb=A.cue==='rainbow',cue=lit&&!rb?CUE_HEX[A.cue]:null,pos=[...Array(NP)].map((_,k)=>pcPos(k));
  const glowC=q=>rb?`hsl(${(q.b*5+A.f*6)%360},95%,58%)`:cue,lv=(.35+.65*Math.max(A.glow,.3))*(.7+.3*pul);
  if(lit){
    const W=x.canvas.width,H=x.canvas.height,T=x.getTransform?x.getTransform():{a:AR,d:AR,e:0,f:0},L=[4,8].map(d=>[d,...bloomCv(d,Math.ceil(W/d),Math.ceil(H/d))]);
    for(const q of net){if(q.b>thr)break;if(q.t)continue;const[X,Y]=pos[q.s],px=(X+1+q.x/2+.25)*T.a+T.e,py=(Y+1+q.y/2+.25)*T.d+T.f,c=glowC(q);
      for(const[d,,g]of L){g.fillStyle=c;g.fillRect(Math.floor(px/d),Math.floor(py/d),1,1);}}
    x.save();x.setTransform(1,0,0,1,0,0);x.imageSmoothingEnabled=true;if('imageSmoothingQuality'in x)x.imageSmoothingQuality='high';
    [[8,.5],[4,.55]].forEach(([d,a])=>{const c=crackBloom[d];x.globalAlpha=a*lv;x.drawImage(c,0,0,c.width*d,c.height*d);});
    x.restore();}
  for(const q of net){if(q.b>thr)break;const[X,Y]=pos[q.s],px=X+1+q.x/2,py=Y+1+q.y/2;
    if(q.t===0&&lit){x.fillStyle=glowC(q);x.fillRect(px,py,.5,.5);continue;}
    x.fillStyle=q.c;x.fillRect(px,py,.5,.5);
    if(lit){x.globalAlpha=(q.t===1?.6:.22)*Math.min(1,lv+.15);x.fillStyle=glowC(q);x.fillRect(px,py,.5,.5);x.globalAlpha=1;}}
}
// 碎開以後：碎塊上還留著的小裂縫（變成碎塊邊界的那些就不畫了）
function drawNetOpen(x){const net=A.rock.net;if(!net||!A.rock.pieces)return;const pos=A.rock.pieces.map((_,k)=>pcPos(k));for(const q of net){if(q.tr)continue;x.fillStyle=q.c;const[X,Y]=pos[q.s];x.fillRect(X+1+q.x/2,Y+1+q.y/2,.5,.5);}}
// 快裂開：碎塊先撐開一點縫，縫裡掉出碎屑
function splitGap(g){const P=A.rock.pieces;if(!P)return;A.po=A.po||P.map(()=>({x:0,y:0}));P.forEach((p,k)=>{A.po[k].x=p.gap[0]*g;A.po[k].y=p.gap[1]*g;});
  if(Math.random()<.16&&A.crackPts.length){const q=A.crackPts[Math.random()*A.crackPts.length|0];A.parts.push({x:q[0],y:q[1],vx:(Math.random()-.5)*.5,vy:0,g:.1,c:shade(ROCK[A.rk].color,(Math.random()-.5)*.4),life:45,big:Math.random()<.25});}}
// 碎開：碎屑往外噴，每一塊往外飛、拋起來、掉到桌上
async function splitOpen(){
  const P=A.rock.pieces;if(!P){await tween(460,t=>{A.offL.x=-25*t;A.offR.x=25*t;A.offL.y=A.offR.y=-3*Math.sin(Math.PI*t);},easeOut);return;}
  A.po=A.po||P.map(()=>({x:0,y:0}));const st=A.po.map(p=>({x:p.x,y:p.y})),col=ROCK[A.rk].color,cx=A.rx+A.rock.W/2,cy=A.ry+A.rock.H/2;
  for(let k=0;k<22;k++){const q=A.crackPts[Math.random()*A.crackPts.length|0]||[cx,cy],a=Math.atan2(q[1]-cy-4,q[0]-cx)+(Math.random()-.5)*1.2,v=1+Math.random()*1.8;
    A.parts.push({x:q[0],y:q[1],vx:Math.cos(a)*v,vy:Math.sin(a)*v-1.2,g:.13,c:shade(col,(Math.random()-.5)*.5),life:70+Math.random()*30|0,big:Math.random()<.4});}
  dust(cx,GROUND-2,10);
  await tween(A.rock.bed?780:640,t=>{const e=1-(1-t)*(1-t),land=Math.max(0,(t-.4)/.6);P.forEach((p,k)=>{A.po[k].x=st[k].x+(p.tx-st[k].x)*e;A.po[k].y=st[k].y*(1-t)-p.arc*Math.sin(Math.PI*Math.min(1,t*1.15))+p.drop*land*land;});});
}
function drawSpark(x){const s=A.spark;if(!s||s.f<=0)return;const r=Math.ceil(s.f/2);for(let q=0;q<=r;q+=.5){const c=q<1.5?'#FFFFFF':'#FFD45A';pxH(x,s.x+q,s.y,c);pxH(x,s.x-q,s.y,c);pxH(x,s.x,s.y-q,c);pxH(x,s.x,s.y+q,c);}
  for(let q=.5;q<=r*.7;q+=.5){pxH(x,s.x+q,s.y-q,'#FFD45A');pxH(x,s.x-q,s.y-q,'#FFD45A');}s.f--;}
function drawRays(x){
  const t=A.tier;if(t<2)return;const cx=48,cy=Math.round(A.sprite.y)+16,n=t>=4?12:t>=3?10:8;
  for(let k=0;k<n;k++){const a=k/n*Math.PI*2+A.f*.012,col=t>=4?`hsl(${(k*360/n+A.f*3)%360},100%,62%)`:t>=3?(k%2?'#FF6A4A':'#FFC24A'):'#5BE08F';
    for(let r=18;r<=24.5;r+=.5){if(((Math.floor(r*2)+(A.f>>2))%5)<2)continue;x.globalAlpha=.75-(r-18)*.08;pxH(x,cx+Math.cos(a)*r,cy+Math.sin(a)*r,col);pxH(x,cx+Math.cos(a+.03)*r,cy+Math.sin(a+.03)*r,col);}}
  x.globalAlpha=1;
}
function drawSparkles(x){A.spk.forEach(s=>{const ph=(A.f+s.ph)%48;if(ph>24)return;const big=ph>6&&ph<18,c=s.c||'#FFFFFF',L=big?2:1;
  pxH(x,s.x,s.y,'#FFFFFF');pxH(x,s.x+.5,s.y,'#FFFFFF');for(let q=.5;q<=L;q+=.5){pxH(x,s.x-q,s.y,c);pxH(x,s.x+.5+q,s.y,c);pxH(x,s.x+.25,s.y-q,c);pxH(x,s.x+.25,s.y+q,c);}});}
function drawFlash(x){const r=(8-A.flash)*4,cx=48,cy=A.ry+12;x.globalAlpha=A.flash/8;for(let k=0;k<80;k++){const a=k/80*Math.PI*2;pxH(x,cx+Math.cos(a)*r,cy+Math.sin(a)*r*.7,'#FFFFFF');}x.globalAlpha=1;A.flash--;}
// 碎屑：小顆的半格、大顆的一格（有亮面）；灰塵半格
function stepParts(x){
  A.parts=A.parts.filter(p=>p.life>0);
  A.parts.forEach(p=>{p.vy+=p.g;p.x+=p.vx;p.y+=p.vy;if(p.g>0&&p.y>=GROUND-1){p.y=GROUND-1;p.vy*=-.35;p.vx*=.6;}p.life--;x.globalAlpha=Math.min(1,p.life/18);
    const X=Math.round(p.x*2)/2,Y=Math.round(p.y*2)/2;if(p.big){x.fillStyle=p.c;x.fillRect(X,Y,1,1);pxH(x,X,Y,shade(p.c,.25));pxH(x,X+.5,Y+.5,shade(p.c,-.25));}else pxH(x,X,Y,p.c);});
  x.globalAlpha=1;
}

/* ---------- 野外岩壁：裂縫、節理、表面的化石紋路和礦物閃光，改成兩倍 ---------- */
// 岩塊被敲過一下、兩下的裂痕，和天然的節理：一像素寬的暗線，旁邊一道亮邊
function fieldHits2(st){
  const W=32,H=28,K='#24170D',LT='#D8CCB4';
  const mk=()=>Array.from({length:H},()=>Array(W).fill(null));
  const line=(g,pts,lit)=>{for(let k=0;k<pts.length-1;k++){let[a,b]=pts[k];const[c,d]=pts[k+1],n=Math.max(Math.abs(c-a),Math.abs(d-b))*2;for(let s=0;s<=n;s++){const X=Math.round(a+(c-a)*s/n),Y=Math.round(b+(d-b)*s/n);if(X>=0&&X<W&&Y>=0&&Y<H){g[Y][X]=K;if(lit&&X+1<W&&!g[Y][X+1])g[Y][X+1]=LT;}}}};
  const J=mk();line(J,[[7,27],[10,21],[13,16],[15,11],[19,6],[22,0]],true);line(J,[[13,16],[16,17]],false);
  const H1=mk();line(H1,[[16,0],[16,4],[14,8],[15,12],[13,16],[14,20],[12,24],[13,27]],true);line(H1,[[14,8],[11,10]],false);line(H1,[[15,12],[18,14]],false);
  [[15,1],[17,1],[16,2]].forEach(([a,b])=>{if(!H1[b][a])H1[b][a]='#F2EAD8';});
  const H2=H1.map(r=>r.slice());line(H2,[[13,16],[8,15],[4,17],[0,16]],true);line(H2,[[14,8],[19,7],[23,9],[27,7],[31,9]],true);line(H2,[[8,15],[7,19]],false);line(H2,[[23,9],[24,13]],false);
  st.setProperty('--jointImg',`url(${gridURL(J)})`);st.setProperty('--hit1Img',`url(${gridURL(H1)})`);st.setProperty('--hit2Img',`url(${gridURL(H2)})`);
}
// 富集層表面的化石紋路、礦物閃光：位置和原本一樣，形狀用 Scale2x 放大兩倍再上明暗
function motifURL(L,base,seed,lure){
  const id=lure||richTop(L),d=SPEC[id],kind=SPEC[id].cat==='化石'?'f':'m',key=id+base+seed;if(motifCache[key])return motifCache[key];
  const W=24,H=21,c=cvs(W*2,H*2),x=c.getContext('2d'),rng=seedRng(String(seed)),grid=MOTIF[G2M[d.g]||'blob'];
  const n=kind==='m'?2:1+(rng()<.35?1:0),used=[],P=(i,j,col)=>{x.fillStyle=col;x.fillRect(i,j,1,1);};
  for(let k=0;k<n;k++){
    const gh=grid.length,gw=grid[0].length;let ox,oy,tries=0;
    do{ox=2+(rng()*Math.max(1,W-gw-3)|0);oy=2+(rng()*Math.max(1,H-gh-3)|0);tries++;}while(tries<12&&used.some(([a,b])=>Math.abs(a-ox)<gw+2&&Math.abs(b-oy)<gh+2));
    used.push([ox,oy]);const flip=rng()<.5;
    const on=(i,j)=>i>=0&&j>=0&&j<gh&&i<gw&&grid[j][flip?gw-1-i:i]==='#';
    // Scale2x：斜的地方修圓
    const g2=Array.from({length:gh*2},()=>Array(gw*2).fill(false));
    for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){const p=on(i,j),A=on(i,j-1),B=on(i+1,j),C=on(i-1,j),D=on(i,j+1);let e0=p,e1=p,e2=p,e3=p;
      if(C!==B&&A!==D){if(C===A)e0=A;if(A===B)e1=B;if(C===D)e2=C;if(D===B)e3=D;}g2[j*2][i*2]=e0;g2[j*2][i*2+1]=e1;g2[j*2+1][i*2]=e2;g2[j*2+1][i*2+1]=e3;}
    const o=(i,j)=>i>=0&&j>=0&&j<gh*2&&i<gw*2&&g2[j][i];
    for(let j=-1;j<=gh*2;j++)for(let i=-1;i<=gw*2;i++){const X=ox*2+i,Y=oy*2+j;
      if(o(i,j)){const up=!o(i,j-1),lf=!o(i-1,j),dn=!o(i,j+1),rt=!o(i+1,j);
        if(kind==='f')P(X,Y,dn||rt?shade(base,-.62):up||lf?shade(base,-.32):shade(base,-.48));
        else{const col=d.fg;P(X,Y,up?shade(col,.45):lf?shade(col,.2):rt||dn?shade(col,-.3):col);}}
      else if(kind==='f'&&(o(i,j+1)||o(i+1,j)))P(X,Y,shade(base,.3));
      else if(kind==='m'&&(o(i-1,j)||o(i+1,j)||o(i,j-1)||o(i,j+1)))P(X,Y,shade(base,-.55));}
    if(kind==='m'){const sx=ox*2+gw,sy=oy*2-3;P(sx,sy,'#FFFFFF');P(sx-1,sy+1,'#FFFFFF');P(sx+1,sy+1,'#FFFFFF');P(sx,sy+2,'#FFFFFF');P(sx,sy+1,'#FFFFFF');P(sx-2,sy+1,'#E8F4FF');P(sx+2,sy+1,'#E8F4FF');P(sx,sy-1,'#E8F4FF');P(sx,sy+3,'#E8F4FF');}
  }
  return motifCache[key]=c.toDataURL();
}

