/* ---------- 國外的化石礦物店 ---------- */
const STORE_FIT={
  de:{beam:'#5A3E28',wain:'#8A6A48',out:'quarry',plates:true},
  us:{beam:null,wain:'#7A5A3A',out:'desert',plates:false},
  uk:{beam:null,wain:'#3E5A6A',out:'sea',plates:true},
  ma:{beam:null,wain:'#A0502E',out:'desert',plates:false,tile:true}
};
function mkBgStore(o,b,f,r,open){
  const xa=xaGet(xaStoreCfg().k);if(xa){xaStore(o,b,f,r,open,xa);return;}
  const W=o.W,H=o.H,L=STORE_LOOK[mkKey()]||STORE_LOOK[S.region]||STORE_LOOK.us,M=MARKETS[mkKey()],FT=STORE_FIT[S.region]||STORE_FIT.us;
  const ids=M.pool.map(q=>q[0]).filter(id=>SPEC[id]&&!SPEC[id].big),pk=()=>ids[Math.floor(r()*ids.length)];
  const best=ids.slice().sort((a,c)=>(SPEC[c].val||0)-(SPEC[a].val||0));
  const fos=ids.filter(id=>SPEC[id].cat==='化石'),fpk=()=>(fos.length?fos:ids)[Math.floor(r()*(fos.length||ids.length))];
  // 牆：上面灰泥（有一點點質感）、下面木頭護牆板、踢腳板
  sQ(b,L.wall,0,0,W,84);for(let k=0;k<W*.9;k++){const a=hHash(k,71),bb=hHash(71,k);sQ(b,shade(L.wall,a<.5?.035:-.04),a*W,5+bb*52,1,.5);}
  sQ(b,FT.wain,0,60,W,18);sQ(b,shade(FT.wain,.25),0,60,W,.5);sQ(b,shade(FT.wain,-.3),0,61,W,.5);
  for(let x=4;x<W;x+=20){sQ(b,shade(FT.wain,-.18),x,63,17,.5);sQ(b,shade(FT.wain,-.18),x,63,.5,12);sQ(b,shade(FT.wain,.15),x+.5,75,16.5,.5);sQ(b,shade(FT.wain,.15),x+16.5,63.5,.5,12);}
  if(FT.tile){for(let x=0;x<W;x+=4){sQ(b,(x/4)%2?'#2F6E8A':'#E8D6B0',x,56,4,4);sQ(b,'#C2453A',x+1.5,57.5,1,1);}}
  sQ(b,L.trim,0,78,W,6);sQ(b,shade(L.trim,.3),0,78,W,.5);sQ(b,shade(L.trim,-.3),0,83.5,W,.5);
  // 天花板：德國店有木樑；軌道燈
  sQ(b,shade(L.wall,-.14),0,0,W,3);if(FT.beam){sQ(b,FT.beam,0,0,W,4);sQ(b,shade(FT.beam,.2),0,3.5,W,.5);for(let x=10;x<W;x+=48){sQ(b,shade(FT.beam,-.15),x,0,6,5);sQ(b,shade(FT.beam,.25),x,0,.5,5);}}
  sQ(b,'#2E2A28',0,FT.beam?4.5:3,W,.5);
  // 櫥窗（門）：外面的景色
  const wx=10,ww=32;sQ(b,L.trim,wx-2,16,ww+4,62);sQ(b,shade(L.trim,.25),wx-2,16,ww+4,.5);sQ(b,L.out[0],wx,18,ww,32);sQ(b,L.out[1],wx,50,ww,28);
  if(FT.out==='quarry'){for(let k=0;k<3;k++){const px=wx+2+k*10,py=50-3-k%2*2;for(let j=0;j<8;j++)sQ(b,j%2?'#E8DCC0':'#D2C4A2',px,py+j*.5+3,8-j%3*.5,.5);}sQ(b,'#7A9A5A',wx,48,ww,2);}
  else if(FT.out==='sea'){sQ(b,'#6E8A9A',wx,46,ww,5);sQ(b,'#E9E4D6',wx+8,47,6,.5);sQ(b,'#E9E4D6',wx+20,48,4,.5);}
  else{for(let k=0;k<4;k++)sQ(b,shade(L.out[1],.1+k*.03),wx+k*8,46-k%2*2,8,4+k%2*2);}
  if(S.region==='ma'){for(let k=0;k<ww;k+=4)sQ(b,shade(L.out[1],-.1),wx+k,53+(k%8?1:0),3,1);sQ(b,L.wall,wx,18,4,4);sQ(b,L.wall,wx+ww-4,18,4,4);sQ(b,L.wall,wx,18,2,7);sQ(b,L.wall,wx+ww-2,18,2,7);}
  sQ(b,shade(L.trim,-.2),wx+ww/2-.5,18,1.5,60);sQ(b,'#E6C46A',wx+ww/2+2,50,.5,6);sQ(b,'#E6C46A',wx+ww/2-3,50,.5,6);
  hQL(b,'rgba(255,255,255,.55)',wx+2,44,wx+10,20);hQL(b,'rgba(255,255,255,.3)',wx+5,44,wx+13,20);hQL(b,'rgba(255,255,255,.4)',wx+ww/2+3,44,wx+ww/2+10,22);
  sQ(b,'#F4F1EA',wx+ww/2+3,28,9,6);sQ(b,'#3E8C5A',wx+ww/2+4,29.5,7,1);sQ(b,'#2B2420',wx+ww/2+5,31.5,5,.5);sQ(b,'#5A524C',wx+ww/2+7,26,.5,2);
  // 門口：腳踏墊
  sQ(b,'#5A4A3A',wx-2,84,ww+4,2);for(let x=wx;x<wx+ww;x+=2)sQ(b,'#6E5E4C',x,84.5,1,1);
  // 摩洛哥：門邊掛一張地毯
  if(S.region==='ma'){const kx=50;sQ(b,'#8E2F2F',kx,16,18,40);sQ(b,'#B04A3A',kx+1,17,16,38);for(let y=20;y<54;y+=6){sQ(b,'#E0A23A',kx+4,y,10,1);sQ(b,'#2F4A6E',kx+7,y+2,4,2);}for(let x=kx;x<kx+18;x+=2)sQ(b,'#E8D6B0',x,56,1,3);}
  // 招牌
  const st=hallText(L.sign,'#F4F1EA',12),sx=Math.round(W*.42-st.width/2);sQ(b,shade(L.trim,-.15),sx-4,14,st.width+8,16);sQ(b,shade(L.trim,.2),sx-4,14,st.width+8,.5);sQ(b,shade(L.trim,-.45),sx-4,29.5,st.width+8,.5);b.drawImage(st,sx,15);
  sQ(b,'#3A3430',sx,11,.5,3);sQ(b,'#3A3430',sx+st.width,11,.5,3);
  // 層架：木框玻璃櫃，裡面有燈；下面是抽屜
  const cx0=Math.round(W*.6),units=Math.max(1,Math.min(4,Math.floor((cx0-(S.region==='ma'?78:56))/46)));
  let ux=cx0-8-units*46;const ux0=ux;
  for(let u=0;u<units;u++,ux+=46){
    const fr=shade(L.trim,-.1);sQ(b,'rgba(0,0,0,.18)',ux+1,33,42,46);
    sQ(b,shade(L.wall,-.18),ux,34,42,36);b.fillStyle='rgba(255,240,200,.18)';b.fillRect(ux+2,35,38,34);
    sQ(b,fr,ux,32,42,2.5);sQ(b,shade(fr,.3),ux,32,42,.5);sQ(b,fr,ux,33,2,46);sQ(b,fr,ux+40,33,2,46);sQ(b,shade(fr,.3),ux+.5,33,.5,45);sQ(b,shade(fr,-.3),ux+41.5,33,.5,45);
    for(const sy of[48,62]){sQ(b,'#DDEBEE',ux+2,sy,38,1);sQ(b,'rgba(0,0,0,.12)',ux+2,sy+1,38,1);
      for(let k=0;k<3;k++){if(r()<.85){const m=sprMini(pk());b.drawImage(m,ux+4+k*12,sy-8);sQ(b,'#F4F1EA',ux+6+k*12,sy-1.5,3,1);sQ(b,'#C2453A',ux+6.5+k*12,sy-1,1.5,.5);}}}
    for(let k=0;k<3;k++){if(r()<.85)b.drawImage(sprMini(pk()),ux+4+k*12,62);}
    sQ(b,fr,ux,70,42,9);sQ(b,shade(fr,.2),ux,70,42,.5);for(let k=0;k<2;k++){sQ(b,shade(fr,-.25),ux+2+k*19.5,71.5,18.5,6);sQ(b,shade(fr,.1),ux+2+k*19.5,71.5,18.5,.5);sQ(b,'#E6C46A',ux+10.5+k*19.5,74,1.5,1);}
    hQL(b,'rgba(255,255,255,.35)',ux+5,68,ux+15,36);hQL(b,'rgba(255,255,255,.2)',ux+9,68,ux+19,36);sQ(b,'rgba(255,255,255,.4)',ux+2,34,38,.5);
  }
  // 門和櫃子之間的牆：一格一格的索倫霍芬石灰岩板（化石都在石板上）、礦物直立櫃、海報
  const A0=S.region==='ma'?72:wx+ww+8,A1=ux0-6;let ax=A0;
  if(A1-ax>=26){const vx=ax;sQ(b,'rgba(0,0,0,.2)',vx+1,30,24,55);sQ(b,'#3A3430',vx,28,24,56);sQ(b,'#EEF2F2',vx+1.5,29.5,21,40);b.fillStyle='rgba(255,244,214,.25)';b.fillRect(vx+1.5,29.5,21,40);
    for(const sy of[39,49,59,69]){sQ(b,'#C8D4D6',vx+1.5,sy,21,.5);for(let k=0;k<2;k++)if(r()<.9)b.drawImage(sprMini(pk()),vx+2.5+k*10,sy-8);}
    sQ(b,'#2A2622',vx+1.5,70,21,13);for(let k=0;k<3;k++)sQ(b,'#4A4440',vx+3,72+k*4,18,3);hQL(b,'rgba(255,255,255,.45)',vx+4,66,vx+12,31);sQ(b,'#FFF4D0',vx+6,29,12,.5);ax+=30;}
  if(FT.plates){const cols=Math.floor((A1-ax)/24);for(let c=0;c<cols;c++)for(let rr=0;rr<2;rr++){const px=ax+c*24,py=22+rr*19;sQ(b,'rgba(0,0,0,.2)',px+1,py+1,21,17);
      const sl=S.region==='uk'?'#9A9EA0':'#E6DAC0';sQ(b,sl,px,py,21,17);sQ(b,shade(sl,.12),px,py,21,.5);sQ(b,shade(sl,-.18),px+20.5,py,.5,17);sQ(b,shade(sl,-.18),px,py+16.5,21,.5);
      for(let k=0;k<5;k++)sQ(b,shade(sl,-.05),px+1+hHash(px,k)*18,py+1+hHash(k,px)*15,1.5,.5);
      const id=fpk(),d=SPEC[id];b.drawImage(specArt(d.g,d.fg,d.hi),px+2.5,py+.5);sQ(b,'#F4F1EA',px+14,py+18,6,2);sQ(b,'#C2453A',px+15,py+18.5,3,.5);}
    ax+=cols*24;}
  else if(A1-ax>=22){const px=ax+2,py=24;sQ(b,'#2B2420',px,py,20,30);sQ(b,'#F4EEE2',px+1,py+1,18,28);[['#C7A060',3],['#9C8C76',2],['#D8C49A',3],['#8C7A62',2],['#C99A6A',3],['#7A6E60',3],['#D9C9A6',2]].reduce((yy,[c,h])=>{sQ(b,c,px+3,yy,14,h);return yy+h;},py+3);
    sQ(b,'#2B2420',px+3,py+24,10,.5);sQ(b,'#2B2420',px+3,py+25.5,7,.5);ax+=26;}
  // 明信片架（站在地上，靠牆）
  if(A1-ax>=12){const rx=ax+2;sQ(b,'#5A524C',rx+4.5,52,1,32);for(let k=0;k<3;k++){const yy=54+k*8;sQ(b,'#7A726A',rx,yy,10,.5);for(let q=0;q<3;q++)sQ(b,['#4F86C6','#E8C547','#7FB86A','#D96C8E','#E7E2D6'][Math.floor(hHash(k*3+q,rx)*5)],rx+.5+q*3.2,yy+.5,3,4.5);}sQ(b,'#5A524C',rx+1,84,8,.5);}
  // 櫃台：木頭底座、玻璃櫃、收銀機、讀卡機、小鈴、一疊紙袋；後面牆上是書架和時鐘
  const cw=W-14-cx0,TY=74;
  if(best[0]){const fx=cx0+Math.round((W-14-cx0)/2)-11;sQ(b,shade(L.trim,-.2),fx,30,22,22);sQ(b,shade(L.trim,.15),fx,30,22,.5);sQ(b,'#E9E2D0',fx+2,32,18,18);b.drawImage(specArt(SPEC[best[0]].g,SPEC[best[0]].fg,SPEC[best[0]].hi),fx+3,33);
    const bx0=cx0+4,bx1=fx-4;if(bx1-bx0>=14){sQ(b,shade(L.trim,-.1),bx0,46,bx1-bx0,1.5);sQ(b,shade(L.trim,.2),bx0,46,bx1-bx0,.5);let xx=bx0+1;while(xx<bx1-2){const w=1.5+hHash(xx,7)*1.5,h=6+hHash(7,xx)*3;sQ(b,['#8E2F2F','#2F4A6E','#3E6E4A','#C9952E','#5A4A3A','#E7E2D6'][Math.floor(hHash(xx,8)*6)],xx,46-h,w,h);sQ(b,'rgba(255,255,255,.25)',xx,46-h+1,.5,h-2);xx+=w+.5;}}
    const cx2=fx+30;if(cx2+8<W-14){mkE(b,cx2,38,5,5,'#F4F1EA');sQ(b,shade(L.trim,-.3),cx2-5,33,10,.5);hQL(b,'#2B2420',cx2,38,cx2,35);hQL(b,'#2B2420',cx2,38,cx2+2.5,38);sQ(b,'#C2453A',cx2,38,.5,.5);}}
  sWood(f,cx0,TY,cw,12,'#5A4434');sQ(f,shade('#5A4434',.3),cx0,TY,cw,.5);sQ(f,shade('#5A4434',-.35),cx0,TY+11.5,cw,.5);for(let x=cx0+4;x<cx0+cw-8;x+=18){sQ(f,shade('#5A4434',-.25),x,TY+3,14,.5);sQ(f,shade('#5A4434',-.25),x,TY+3,.5,6);sQ(f,shade('#5A4434',.15),x+.5,TY+9,13.5,.5);}
  sQ(f,'#CFE6F2',cx0,TY-11,cw,1);sQ(f,'#CFE6F2',cx0,TY-11,1,11);sQ(f,'#CFE6F2',cx0+cw-1,TY-11,1,11);f.fillStyle='rgba(207,230,242,.22)';f.fillRect(cx0+1,TY-10,cw-2,10);
  for(let x=cx0+4;x<cx0+cw-28;x+=11){f.drawImage(sprMini(pk()),x,TY-9);}
  sQ(f,'rgba(255,255,255,.6)',cx0+2,TY-10.5,cw-4,.5);for(let x=cx0+6;x<cx0+cw-6;x+=24)hQL(f,'rgba(255,255,255,.28)',x,TY-1,x+5,TY-10);
  const rx=cx0+cw-17;sQ(f,'#2B2420',rx,TY-18,13,7);sQ(f,'#4A4A52',rx+1,TY-17,11,2.5);sQ(f,'#9AE0A8',rx+2,TY-16.5,4,1);sQ(f,'#3A3A40',rx+1,TY-14,11,3);for(let k=0;k<4;k++)sQ(f,'#C9CDD2',rx+2+k*2.5,TY-13.5,1.5,.5);sQ(f,'#1E1A18',rx,TY-11.5,13,.5);
  sQ(f,'#3A3A40',rx-6,TY-15,4,4);sQ(f,'#6E9AC8',rx-5.5,TY-14.5,3,1.5);sQ(f,'#E6C46A',rx-9,TY-13,2,2);sQ(f,'#C9952E',rx-8.5,TY-11.5,1,.5);
  sQ(f,'#C9A46A',cx0+3,TY-14,8,3);sQ(f,'#B08A50',cx0+3,TY-13,8,.5);sQ(f,'#C9A46A',cx0+4,TY-16,7,2);
  // 地板（德、英、美：木地板；摩洛哥：磁磚）和一塊地毯
  sQ(b,L.floor,0,84,W,H-84);
  if(S.region==='ma'){for(let y=84,k=0;y<H;y+=8,k++)for(let x=(k%2)*8;x<W;x+=16){sQ(b,shade(L.floor,-.08),x,y,8,8);sQ(b,shade(L.floor,.1),x+3,y+3,2,2);sQ(b,shade(L.floor,.15),x,y,8,.5);}}
  else{for(let y=84,rw=0;y<H;y+=6,rw++){sQ(b,shade(L.floor,-.12),0,y+5.5,W,.5);sQ(b,shade(L.floor,.08),0,y,W,.5);for(let x=(rw%2)*14;x<W;x+=28)sQ(b,shade(L.floor,-.12),x,y,.5,6);for(let x=0;x<W;x+=3){const h=hHash(x,rw+60);if(h<.35)sQ(b,shade(L.floor,-.06),x,y+2+(h<.17?1.5:0),1.5+h*6,.5);}}}
  {const rw0=Math.round(W*.28),rw1=Math.min(ux0+units*46,Math.round(W*.72)),rc=S.region==='ma'?'#8E2F2F':'#6A2E2E';if(rw1-rw0>30){sQ(b,rc,rw0,90,rw1-rw0,10);sQ(b,'#C9A24A',rw0+1,91,rw1-rw0-2,.5);sQ(b,'#C9A24A',rw0+1,98.5,rw1-rw0-2,.5);for(let x=rw0+4;x<rw1-4;x+=8){mkE(b,x+2,95,2,1.5,'#B85A3A');sQ(b,'#E8D6B0',x+1.5,94.5,1,1);}for(const e of[rw0,rw1])for(let y=90;y<100;y+=1)sQ(b,'#E8D6B0',e-(e===rw0?1:0),y,1,.5);}}
  o.lay.stalls.push({x:cx0,w:cw,cx:cx0+cw/2,vx:cx0+cw-24,vy:TY+2});
  o.lay.shelf={x0:cx0-8-units*46+6,x1:cx0-14};o.lay.door=wx+ww/2;
  if(!open)mkStoreShut(o,b,f,wx,ww,Math.round(W*.42));
  o.outdoor=false;
}

