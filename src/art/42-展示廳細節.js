/* ================= 展示廳：兩倍解析度的細節 =================
   畫布是兩倍大，原本的畫法一格＝2×2 像素。這裡用「半格」補上細節：木紋、地板縫、壁紙花紋、
   護牆板的倒角、展示櫃的玻璃反光和框的立體感、說明牌上的字行、投射燈、紅龍的繩子、長椅、盆栽。 */
const hq=v=>Math.round(v*2)/2;
function hQ(c,col,x,y,w,h){c.fillStyle=col;c.fillRect(hq(x),hq(y),hq(w),hq(h));}
function hQL(c,col,x0,y0,x1,y1){c.fillStyle=col;let a=Math.round(x0*2),b=Math.round(y0*2);const e1=Math.round(x1*2),f1=Math.round(y1*2);
  const dx=Math.abs(e1-a),sx=a<e1?1:-1,dy=-Math.abs(f1-b),sy=b<f1?1:-1;let e=dx+dy;
  for(let k=0;k<1200;k++){c.fillRect(a/2,b/2,.5,.5);if(a===e1&&b===f1)break;const e2=2*e;if(e2>=dy){e+=dy;a+=sx;}if(e2<=dx){e+=dx;b+=sy;}}}
const hHash=(i,j)=>{let h=Math.imul(i|0,374761393)+Math.imul(j|0,668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296;};

// 牆、護牆板、地板、門（在展示櫃、裝飾之前畫）
function hallFine(c,L,T){
  const W=L.W,FY=110;
  // 天花板：軌道的亮邊、天花板分格
  hQ(c,shade(T.track,.35),0,8,W,.5);hQ(c,'rgba(0,0,0,.18)',0,9,W,.5);
  for(let x=12;x<W;x+=24)hQ(c,'rgba(0,0,0,.12)',x,0,.5,8);
  if(T.crown){for(let x=0;x<W;x+=3)hQ(c,shade(T.crown,-.12),x+1.5,12.5,1,1.5);hQ(c,shade(T.crown,.25),0,12,W,.5);}
  // 腰線：細一點的亮邊和陰影
  hQ(c,T.rail,0,26.5,W,.5);hQ(c,shade(T.rail,-.25),0,27.5,W,.5);
  // 壁紙
  const wy=T.crown?15:12;
  if(L.T===1){for(let x=2;x<W;x+=6){hQ(c,shade(T.wallP,.05),x,28,.5,68);hQ(c,mix(T.wall,T.wallP,.45),x+3,28,.5,68);}
    for(let y=wy;y<96;y+=1.5)for(let x=0;x<W;x+=2)if(hHash(x*2,y*2)<.05)hQ(c,shade(T.wall,-.05),x+hHash(x,y)*2,y,.5,.5);}
  else{for(let y=34;y<94;y+=8)for(let x=(y/8%2)*4;x<W;x+=8){hQ(c,shade(T.wallP,.12),x+3,y,1,.5);hQ(c,shade(T.wall,-.06),x+3,y+2.5,1,.5);hQ(c,T.wallP,x+7.5,y+1,.5,.5);hQ(c,T.wallP,x+7,y+1.5,1.5,.5);hQ(c,T.wallP,x+7.5,y+2,.5,.5);}}
  hQ(c,'rgba(0,0,0,.08)',0,wy,W,1.5);hQ(c,'rgba(0,0,0,.06)',0,92,W,4);
  // 護牆板：上緣的線腳、板子的倒角、木紋
  hQ(c,shade(T.wainH,.2),0,96,W,.5);hQ(c,T.wainD,0,97.5,W,.5);hQ(c,shade(T.wainH,.15),0,108,W,.5);
  for(let x=4;x<W-8;x+=22){hQ(c,shade(T.wainD,-.2),x+.5,99.5,17,.5);hQ(c,shade(T.wainD,-.2),x+.5,99.5,.5,6.5);
    for(let k=0;k<3;k++){const yy=101+k*1.5,a=hHash(x,k)*6,b=6+hHash(k,x)*8;hQ(c,shade(T.wain,-.1),x+1.5+a,yy,b,.5);}
    hQ(c,shade(T.wainH,.15),x+1,106,16.5,.5);}
  // 地板
  if(T.marble){for(let j=0;j<(HH-FY)/8;j++)for(let i=-1;i<W/16+1;i++){const x=i*16+(j%2)*8,y=FY+j*8,r=hHash(i,j);
      hQ(c,shade(T.flS,.1),x+.5,y+.5,15.5,.5);
      if(r<.55){let px=x+2+r*6,py=y+1.5+r*3;for(let s=0;s<5;s++){const nx=px+2+hHash(i+s,j)*2,ny=py+(hHash(j,i+s)-.4)*2.4;hQL(c,shade(T.fl[1],-.14),px,py,nx,Math.min(y+7.5,Math.max(y+1,ny)));px=nx;py=Math.min(y+7.5,Math.max(y+1,ny));if(px>x+15)break;}}
      if(r>.8)hQ(c,'rgba(255,255,255,.5)',x+10,y+2,1.5,.5);}}
  else if(L.T===2){for(let j=0;j<(HH-FY)/4+1;j++)for(let i=-2;i<W/8+2;i++){const x=i*8+(j%2)*4,y=FY+j*4,a=Math.abs((i+j)%2),r=hHash(i,j);
      if(!a)hQ(c,T.fl[0],x+1,y+.5,7,.5);hQ(c,shade(T.fl[a],.1),x+.5,y+(a?0:.5),.5,a?3:3);
      hQ(c,shade(T.fl[a],-.07),x+1+r*2,y+1.5,3+r*3,.5);hQ(c,shade(T.fl[a],-.05),x+2+r,y+2.5,2+r*4,.5);}}
  else{for(let r=0,y=FY;y<HH;r++,y+=5){hQ(c,shade(r%2?T.fl[1]:T.fl[0],.1),0,y+1,W,.5);
      for(let x=0;x<W;x+=3){const h=hHash(x,r);if(h<.45)hQ(c,shade(r%2?T.fl[1]:T.fl[0],-.07),x,y+2+(h<.2?1.5:0),1.5+h*6,.5);if(h>.985){hQ(c,shade(T.flS,-.1),x,y+2.5,1,1);hQ(c,shade(T.flS,.15),x,y+2.5,.5,.5);}}
      const o=(r*13)%30;for(let x=o;x<W;x+=30)hQ(c,shade(r%2?T.fl[1]:T.fl[0],.12),x+1,y+1,.5,4);}}
}
// 入口：門框的倒角、門檻、鉸鍊
function hallDoorFine(c,T){
  hQ(c,shade(T.door,.35),5,46,24,.5);hQ(c,shade(T.door,.15),5.5,48,.5,62);hQ(c,shade(T.door,-.35),28,48,.5,62);
  hQ(c,shade(T.door,-.3),7.5,49.5,19,.5);hQ(c,shade(T.door,-.3),7.5,49.5,.5,60.5);hQ(c,shade(T.door,.1),26,50,.5,60);
  hQ(c,'#2A2018',7,109,20,1);hQ(c,shade(T.door,.25),7,109,20,.5);[60,92].forEach(y=>hQ(c,'#8C7A5A',7.5,y,.5,2));
}
// 星級牌：半格畫的星星（10×9 像素）
const HSTAR=["....##....","....##....","...####...","##########",".########.","..######..","..######..",".###..###.",".##....##."];
function hallStars(c,T,sx,sy){
  hQ(c,T.plate,sx+1,sy+1,31,7);hQ(c,shade(T.plate,.2),sx+1,sy+1,31,.5);hQ(c,shade(T.plate,-.2),sx+1,sy+7.5,31,.5);
  for(let k=0;k<5;k++){const on=k<S.star,x0=sx+2+k*6,y0=sy+2.5,base=on?'#C9952E':'#C9C1AE',hi=on?'#F2D06A':'#DDD6C6',lo=on?'#9A6E1E':'#ADA592';
    HSTAR.forEach((r,j)=>[...r].forEach((ch,i)=>{if(ch!=='#')return;const up=j===0||HSTAR[j-1][i]!=='#',rt=i===9||r[i+1]!=='#',dn=j===8||HSTAR[j+1][i]!=='#';
      hQ(c,up&&i<6?hi:dn||rt?lo:base,x0+i/2,y0+j/2,.5,.5);}));}
}
// 牆上的展示櫃：框的立體感、玻璃反光、底座的嵌板、說明牌的字行
function hallCaseFine(c,T,x,I){
  const B=HCASE_B;
  hQ(c,T.frame,x,B-44.5,26,.5);hQ(c,shade(T.frame,.15),x,B-44,26,.5);hQ(c,shade(T.frame,-.3),x,B-42.5,26,.5);hQ(c,T.frameH,x,B-42,.5,26);hQ(c,shade(T.frame,-.35),x+25.5,B-42,.5,26);
  hQ(c,'rgba(255,255,255,.22)',x+1,B-42,.5,26);hQ(c,'rgba(255,255,255,.12)',x+1.5,B-42,23,.5);
  hQL(c,'rgba(255,255,255,.5)',x+3,B-19,x+11,B-39);hQL(c,'rgba(255,255,255,.3)',x+4,B-19,x+12,B-39);hQL(c,'rgba(255,255,255,.22)',x+8,B-19,x+16,B-39);
  hQ(c,shade(T.riser,.35),x+9,B-21,8,.5);hQ(c,shade(T.riser,-.25),x+16.5,B-20.5,.5,3.5);
  // 底座的嵌板
  hQ(c,shade(T.plinth,-.25),x+2.5,B-13.5,21,.5);hQ(c,shade(T.plinth,-.25),x+2.5,B-13.5,.5,10);hQ(c,shade(T.plinthH,.1),x+3,B-4,20.5,.5);hQ(c,shade(T.plinthH,.1),x+23,B-13,.5,9.5);
  // 說明牌
  const pl=I&&I.holo?'#E6C46A':T.plate;hQ(c,pl,x+8,B-10,10,4);hQ(c,shade(pl,.25),x+8,B-10,10,.5);hQ(c,shade(pl,-.35),x+8,B-6.5,10,.5);
  const d=shade(pl,-.42);hQ(c,d,x+9,B-9,6,.5);hQ(c,shade(pl,-.25),x+9,B-8,7.5,.5);hQ(c,shade(pl,-.25),x+9,B-7.5+.5,5,.5);
  if(T.trim){hQ(c,shade(T.trim,.35),x,B-16,26,.5);hQ(c,shade(T.trim,.35),x,B-3,26,.5);}
}
function hallVitFine(c,T,x){
  const B=HVIT_B;
  hQ(c,T.frame,x,B-37.5,22,.5);hQ(c,shade(T.frame,-.3),x,B-36.5,22,.5);hQ(c,T.frameH,x,B-36,.5,21);hQ(c,shade(T.frame,-.35),x+21.5,B-36,.5,21);
  hQL(c,'rgba(255,255,255,.35)',x+4,B-17,x+10,B-34);hQL(c,'rgba(255,255,255,.2)',x+7,B-17,x+13,B-34);hQ(c,'rgba(255,255,255,.2)',x+1,B-36,.5,21);
  hQ(c,shade(T.plinth,-.25),x+3.5,B-13.5,15,.5);hQ(c,shade(T.plinthH,.1),x+3.5,B-3,15,.5);
  hQ(c,shade(T.plate,.25),x+7,B-10,8,.5);hQ(c,shade(T.plate,-.4),x+8,B-9,5,.5);hQ(c,shade(T.plate,-.25),x+8,B-8,6,.5);
}
// 投射燈：燈罩是圓筒、燈口有亮光
function hallLamp(c,T,x){
  hQ(c,'#2A2420',x-2,8,4,3);hQ(c,T.track,x-2,8,4,.5);hQ(c,'#4E4440',x-1.5,8.5,1,2);hQ(c,'#1A1612',x+1.5,8.5,.5,2.5);
  hQ(c,'#3A322C',x-.5,7,1,1);hQ(c,'#FFF4D6',x-1.5,11,3,.5);hQ(c,'#FFFFFF',x-.5,11,1,.5);hQ(c,'rgba(255,244,214,.45)',x-2,11.5,4,.5);
}
// 牆上的畫框：框的倒角、畫裡的細節
function hallDecoFine(c,T,L,t,cx){
  const fr=L.T===1?'#4A3A2C':T.frame,frH=L.T===1?'#6A5642':T.frameH;
  const box=t==='strata'?[cx-9,34,18,28]:t==='map'?[cx-14,36,28,20]:t==='print'?[cx-11,34,22,24]:null;
  if(box){const[x,y,w,h]=box;hQ(c,frH,x,y+.5,.5,h-.5);hQ(c,shade(fr,-.35),x+w-.5,y+.5,.5,h-.5);hQ(c,shade(fr,-.35),x,y+h-.5,w,.5);hQ(c,'rgba(0,0,0,.18)',x+1,y+1,w-2,.5);hQ(c,'rgba(0,0,0,.12)',x+1,y+1,.5,h-2);}
  if(t==='strata'){const x=cx-9,y=34;let yy=y+3;[3,4,3,4,3,4,3].forEach((h,k)=>{yy+=h;if(k<6)hQ(c,'rgba(0,0,0,.18)',x+3,yy-.5,12,.5);});
    [[5,8],[11,15],[7,22]].forEach(([a,b])=>{hQ(c,'#F4EEE2',x+a,y+b,1,.5);hQ(c,'rgba(0,0,0,.25)',x+a+.5,y+b+.5,.5,.5);});hQ(c,'#CFC3AB',x+3,y+25,6,.5);}
  else if(t==='map'){const x=cx-14,y=36;[[8.5,3,.5,8],[14.5,3,.5,12],[3,7.5,6,.5],[15,8.5,8,.5],[9,10.5,6,.5]].forEach(([a,b,w,h])=>hQ(c,'rgba(43,36,32,.35)',x+a,y+b,w,h));
    hQ(c,'#C2453A',x+12,y+8,1,1);hQ(c,'#F4EEE2',x+12,y+8,.5,.5);}
}
// 紅龍：柱子有亮邊和圓頭，繩子半格粗、有一節一節的光
function hallDrawRope(c,T,p){
  if(hallArtOn())return haRope(c,T,p);
  const x0=p.x-6,x1=p.x+PW+5,B=HROPE_B;
  [x0,x1].forEach(x=>{hQ(c,'rgba(0,0,0,.22)',x-1.5,B,5,1);hQ(c,shade(T.post,-.3),x-1,B-1,4,1);hQ(c,shade(T.post,.15),x-1,B-1,4,.5);
    hQ(c,T.post,x,B-10,2,9);hQ(c,T.postH,x,B-10,.5,9);hQ(c,shade(T.post,-.3),x+1.5,B-10,.5,9);
    hQ(c,T.post,x-.5,B-12,3,2);hQ(c,T.postH,x,B-12,1,.5);hQ(c,T.postH,x-.5,B-11.5,.5,1);hQ(c,shade(T.post,-.3),x-.5,B-10.5,3,.5);});
  const n=(x1-x0-2)*2;for(let k=0;k<=n;k++){const x=x0+2+k/2,t=k/n,y=B-9+Math.sin(t*Math.PI)*4;
    hQ(c,T.rope,x,y,.5,1);hQ(c,T.ropeD,x,y+1,.5,.5);if(k%3===0)hQ(c,shade(T.rope,.35),x,y,.5,.5);}
}
function hallDrawBench(c,T,b){
  if(hallArtOn())return haBench(c,T,b);
  const x=b.x,B=156,leg=T.post||'#B08A3A',lth=L2D(T)?'#6A3A2E':'#5A3A2A';
  hQ(c,'rgba(0,0,0,.22)',x,B,30,2);
  [x+2,x+27].forEach(lx=>{hQ(c,leg,lx,B-5,1,5);hQ(c,shade(leg,.3),lx,B-5,.5,5);hQ(c,shade(leg,-.2),lx-.5,B-.5,2,.5);});
  hQ(c,shade(lth,-.25),x,B-6,30,2);hQ(c,lth,x,B-9,30,4);hQ(c,shade(lth,.3),x,B-9,30,.5);hQ(c,shade(lth,.12),x,B-8.5,30,.5);
  for(let k=3;k<29;k+=4.5){hQ(c,shade(lth,-.4),x+k,B-7.5,.5,.5);hQ(c,shade(lth,-.15),x+k-.5,B-7,1.5,.5);}
  hQ(c,shade(lth,-.4),x+29.5,B-9,.5,5);hQ(c,leg,x,B-5,30,1);hQ(c,shade(leg,.3),x,B-5,30,.5);
}
function hallDrawPlant(c,T,L){
  if(hallArtOn())return haPlant(c,T,L);
  const x=L.plant.x,B=117;hQ(c,'rgba(0,0,0,.2)',x-1,B,16,2);const pot=L.T===1?'#A65E3A':T.post;
  hQ(c,pot,x,B-9,14,9);hQ(c,shade(pot,.2),x-1,B-10,16,2);hQ(c,shade(pot,.4),x-1,B-10,16,.5);hQ(c,shade(pot,-.25),x+13.5,B-8,.5,8);hQ(c,shade(pot,.15),x+.5,B-8,.5,7);hQ(c,shade(pot,-.15),x,B-8,14,.5);
  const lv=L.T===1?['#5E8A3A','#7FA862','#46702C']:['#4E7A3A','#6E9A52','#3A5E2A'];
  hQ(c,lv[2],x+7,B-22,1,13);hQ(c,shade(lv[2],.2),x+7,B-22,.5,13);
  [[7,-28],[3,-24],[11,-24],[5,-19],[10,-18],[2,-14],[12,-13],[7,-15]].forEach(([a,b],k)=>{const X=x+a-2,Y=B+b,m=lv[k%2];
    hQ(c,m,X+.5,Y,4,4);hQ(c,m,X,Y+1,5,2);hQ(c,lv[2],X+1,Y+3,3,2);hQ(c,shade(m,.3),X+.5,Y+.5,1.5,.5);hQL(c,shade(m,-.2),X+1,Y+3,X+3.5,Y+1);});
}
// 大型展台的骨架：原本的格子用 Scale2x 放大兩倍，斜的骨頭邊緣變平順（畫布標 __u=2，大小不變）
function bigArtCanvas(id){
  if(HALL.bigC[id])return HALL.bigC[id];const d=SPEC[id],fg=d.fg,hi=d.hi;
  const pal={o:shade(fg,-.62),d:shade(fg,-.28),m:fg,l:shade(fg,.22),h:shade(fg,.5),a:hi,b:shade(hi,-.35),c:shade(hi,.3),w:'#ffffff',k:'#15110d',s:'#2A2D31',t:'#5A6068'};
  if(bigFine(id))return HALL.bigC[id]=arCv(gridCanvas(BIGART[id].map(r=>[...r].map(ch=>ch==='.'?null:ch)),pal));
  const g=BIGART[id],h=g.length,w=g[0].length,G=(x,y)=>(g[y]&&g[y][x])||'.',q=Array.from({length:h*2},()=>Array(w*2).fill('.'));
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const P=G(x,y),A=G(x,y-1),B=G(x+1,y),C=G(x-1,y),D=G(x,y+1);let e0=P,e1=P,e2=P,e3=P;
    if(C!==B&&A!==D){if(C===A)e0=A;if(A===B)e1=B;if(C===D)e2=C;if(D===B)e3=D;}
    q[y*2][x*2]=e0;q[y*2][x*2+1]=e1;q[y*2+1][x*2]=e2;q[y*2+1][x*2+1]=e3;}
  return HALL.bigC[id]=arCv(gridCanvas(q.map(r=>r.map(ch=>ch==='.'?null:ch)),pal));
}

