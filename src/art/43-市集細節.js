/* ================= 市集：兩倍解析度的細節 =================
   和展示廳一樣用「半格」補細節（hQ、hQL 在 mod_hall2）。
   攤位上的貨（手鐲、墜子、原石、琥珀…）整個用半格重畫；建國玉市的高架橋、橋墩、布條、日光燈、桌布、價錢牌、水泥地加上細節。 */
// 半格的橢圓：左上受光、右下暗；hole 是中間挖空（手鐲）
function mkE(c,cx,cy,rx,ry,col,o){o=o||{};const hole=o.hole||0;
  for(let y=Math.floor((cy-ry)*2)/2;y<cy+ry;y+=.5)for(let x=Math.floor((cx-rx)*2)/2;x<cx+rx;x+=.5){
    const nx=(x+.25-cx)/rx,ny=(y+.25-cy)/ry,d=nx*nx+ny*ny;if(d>1||d<hole)continue;
    let L=-nx*.55-ny*.75;if(hole&&d<(1+hole)/2)L=-L*.8;
    const t=L>.55?.38:L>.2?.18:L>-.25?0:L>-.6?-.18:-.32;c.fillStyle=shade(col,t+(o.dk||0));c.fillRect(x,y,.5,.5);}
}
function mkGood(c,kind,col,x,y){
  if(kind==='bangle'){mkE(c,x+2,y+2,3,2,col,{hole:.3});hQ(c,shade(col,.6),x,y+.5,1,.5);hQ(c,'rgba(255,255,255,.7)',x+.5,y+.5,.5,.5);}
  else if(kind==='pend'){hQ(c,'#C9A24A',x+1,y,1,1);hQ(c,'#F2D58A',x+1,y,.5,.5);hQ(c,'#7A5A1E',x+1.5,y+.5,.5,.5);mkE(c,x+1.5,y+2.6,1.5,1.5,col);hQ(c,'rgba(255,255,255,.75)',x+.5,y+1.5,.5,.5);}
  else if(kind==='stone'){mkE(c,x+2.5,y+2.1,2.6,1.95,col);hQ(c,shade(col,-.12),x+1,y+2.5,.5,.5);hQ(c,shade(col,-.12),x+2,y+3,.5,.5);hQ(c,shade(col,.12),x+.5,y+2,.5,.5);
    mkE(c,x+3.4,y+1.6,.9,.75,'#6FC48A');hQ(c,'#C8F2D2',x+3,y+1,.5,.5);}
  else if(kind==='amber'){mkE(c,x+1.5,y+2,1.6,1.1,col);hQ(c,shade(col,.55),x+1,y+1.5,1,.5);hQ(c,'#FFF6D8',x+.5,y+1.5,.5,.5);hQ(c,shade(col,-.45),x+2,y+2.5,.5,.5);}
  else if(kind==='rose'){mkE(c,x+2,y+2,2.1,1.1,col);hQ(c,shade(col,.35),x+.5,y+1.5,1.5,.5);hQL(c,'#2B2420',x+2,y+2,x+3,y+2.5);hQ(c,'#2B2420',x+2.5,y+1.5,.5,.5);}
  else if(kind==='bead'){hQL(c,shade(col,-.5),x,y+2,x+5,y+2.5);for(let i=0;i<5;i++){const yy=y+1.6+(i===2?.8:i===1||i===3?.4:0);mkE(c,x+.5+i,yy+.5,.55,.55,i%2?col:shade(col,.25));hQ(c,'rgba(255,255,255,.6)',x+.5+i-.5+.5*(i%2),yy,.5,.5);}}
  else if(kind==='blue'){mkE(c,x+1.5,y+2.5,1.6,1.5,col);hQ(c,shade(col,.55),x+.5,y+1.5,1,.5);hQ(c,'#FFFFFF',x+.5,y+1.5,.5,.5);hQ(c,'#E9E4D6',x+1.5,y+2.5,.5,.5);}
  else if(kind==='geode'){mkE(c,x+3,y+2.5,3,2.5,'#8C8478');mkE(c,x+3,y+2.5,2.1,1.6,col,{dk:-.05});
    for(let k=0;k<5;k++)hQ(c,shade(col,.45),x+1.5+k*.6,y+1.5+(k%2)*.5,.5,.5);hQ(c,'#FFFFFF',x+2,y+1.5,.5,.5);}
  else if(kind==='ammo'){mkE(c,x+3,y+2.5,3,2.5,col);for(let t=0;t<9.5;t+=.25){const r=.35*Math.exp(.19*t);if(r>2.4)break;hQ(c,shade(col,-.32),x+2.75+Math.cos(t)*r,y+2.25+Math.sin(t)*r,.5,.5);}hQ(c,shade(col,.4),x+1,y+1,1,.5);}
  else if(kind==='tri'){hQ(c,'#C9B898',x,y,7,5);hQ(c,shade('#C9B898',.15),x,y,7,.5);hQ(c,shade('#C9B898',-.18),x,y+4.5,7,.5);
    mkE(c,x+3.5,y+1.4,1.5,.9,col);hQ(c,col,x+2.5,y+2,2,2.5);for(let k=0;k<4;k++)hQ(c,shade(col,-.3),x+2.5,y+2.5+k*.5,2,.25+.25);hQ(c,shade(col,.35),x+2.5,y+1,.5,.5);hQ(c,shade(col,-.35),x+3.25,y+1.5,.5,3);}
  else if(kind==='plate'){hQ(c,'#D8C9A2',x,y,8,6);hQ(c,shade('#D8C9A2',.15),x,y,8,.5);hQ(c,shade('#D8C9A2',-.15),x,y+5.5,8,.5);hQ(c,shade('#D8C9A2',-.1),x+7.5,y,.5,6);
    hQ(c,col,x+2,y+2,4,1);hQ(c,col,x+3,y+1,2,3);hQ(c,shade(col,.3),x+3,y+1,.5,1);hQ(c,shade(col,-.3),x+4.5,y+2.5,.5,1.5);hQ(c,shade(col,-.3),x+5.5,y+2.5,.5,.5);}
  else if(kind==='ortho'){hQ(c,'#2E2A28',x,y,8,5);hQ(c,'#3E3A38',x,y,8,.5);for(let i=0;i<3;i++){hQ(c,col,x+1+i*2.2,y+1+(i%2),2,.5);hQ(c,shade(col,.35),x+1+i*2.2,y+1+(i%2),.5,.5);}hQ(c,col,x+1,y+3,6,.5);hQ(c,shade(col,.3),x+1,y+3,6,.25+.25);}
}
// 建國玉市（開市）：高架橋、橋墩、布條、日光燈、桌布的褶子、玻璃盒的反光、價錢牌、水泥地
function mkTwFine(o,b,f){
  const W=o.W,H=o.H,TY=64;
  hQ(b,'#A2A5A0',0,.5,W,.5);hQ(b,'#5A5D5A',0,12.5,W,.5);for(let x=20;x<W;x+=40){hQ(b,'#66696A',x,1,.5,10);hQ(b,'#8E918C',x+.5,1,.5,10);}
  for(let x=3;x<W;x+=7){const h=hHash(x,7);if(h<.5)hQ(b,'rgba(0,0,0,.12)',x,13,.5,2+h*14);}
  const pil=[Math.round(W*.04),Math.round(W*.5)-7,Math.round(W*.96)-14];
  pil.forEach(x=>{hQ(b,'#CDCFCA',x+.5,13,.5,68);hQ(b,'#6A6D69',x+12.5,13,.5,68);for(let y=22;y<80;y+=12)hQ(b,'#8E908C',x+2,y,10,.5);
    for(let k=0;k<26;k++){const a=hHash(x,k),bb=hHash(k,x);hQ(b,a<.5?'#A8AAA6':'#8A8C88',x+2+a*10,14+bb*66,.5,.5);}hQ(b,'rgba(0,0,0,.18)',x-1,81,16,1);});
  o.lay.stalls.forEach(st=>{const x=st.x,sw=st.w,cl=['#2F5D4A','#8E2F2F','#2F4A6E','#5A3A5E'][o.lay.stalls.indexOf(st)%4];
    // 日光燈：燈管中間最亮、兩端燈座、吊鍊
    hQ(b,'#FFFFFF',x+sw/2-7,15,14,.5);hQ(b,'#9EA29E',x+sw/2-8.5,15,1,1);hQ(b,'#9EA29E',x+sw/2+7.5,15,1,1);hQ(b,'#4A4D4A',x+sw/2-6,12.5,.5,2.5);hQ(b,'#4A4D4A',x+sw/2+5.5,12.5,.5,2.5);
    // 桌子
    hQ(f,'#6A5A4A',x,TY-2,sw,.5);hQ(f,'#2E241C',x,TY-.5,sw,.5);
    for(let k=4;k<sw;k+=9){hQ(f,shade(cl,.1),x+k+1,TY+2,.5,14);}
    hQ(f,shade(cl,-.35),x,TY+16.5,sw,.5);
    // 玻璃盒的反光、價錢牌的字
    hQ(f,'rgba(255,255,255,.55)',x+5,TY-8.5,7,.5);hQ(f,'rgba(255,255,255,.3)',x+4.5,TY-8,.5,5);
    hQ(f,'#F4F1EA',x+sw-12,TY-7,8,5);hQ(f,'#D8D2C2',x+sw-12,TY-2.5,8,.5);hQ(f,'#C2453A',x+sw-11,TY-6,3,.5);hQ(f,'#2B2420',x+sw-11,TY-5,6,.5);hQ(f,'#2B2420',x+sw-11,TY-4,4,.5);hQ(f,'#8C8478',x+sw-5.5,TY-6.5,.5,.5);
  });
  // 水泥地：小石子、伸縮縫的亮邊、一點水漬
  hQ(b,'#9E9B92',0,81.5,W,.5);for(let x=0;x<W;x+=40)hQ(b,'#9A978E',x+1,82,.5,H-82);hQ(b,'#9A978E',0,105,W,.5);
  for(let k=0;k<W*1.4;k++){const a=hHash(k,3),bb=hHash(3,k);hQ(b,a<.5?'#97948B':'#858279',a*W,82+bb*(H-82),.5,.5);}
  for(let k=0;k<3;k++){const a=hHash(k,11);b.fillStyle='rgba(60,58,52,.08)';b.beginPath();b.ellipse(a*W,90+k*7,6+a*6,1.5,0,0,6.283);b.fill();}
}
// 原石：圓圓的一塊，左上亮、右下暗，表面有斑點；綠色的開窗
function mkRock(c,col,x,y,w,h){mkE(c,x+w/2,y+h/2+.25,w/2,h/2+.25,col);hQ(c,shade(col,-.35),x+.5,y+h-.5,w-1,.5);
  for(let k=0;k<Math.round(w*h/4);k++){const a=hHash(x*7+k,y),bb=hHash(y,x*7+k);hQ(c,shade(col,a<.5?.14:-.16),x+1+a*(w-2),y+1+bb*(h-2),.5,.5);}}
function mkJadeWin(c,x,y,w,h){w=w||2;h=h||2;mkE(c,x+w/2,y+h/2,w/2,h/2,'#5FBF7A');hQ(c,'#C8F2D2',x+.5,y+.5,.5,.5);}
// 慕尼黑礦物展：鋼構桁架的細線、燈、攤位隔板的鋁框、桌布的褶子、玻璃盒、價錢牌、地毯的毛
function mkShowHallFine(o,b,f){
  const W=o.W,H=o.H,TY=64;
  for(let x=-7;x<W;x+=14){hQL(b,'#6A7686',x,4,x+7,12);hQL(b,'#6A7686',x+7,12,x+14,4);}hQ(b,'#6E7A8C',0,3,W,.5);hQ(b,'#6E7A8C',0,13,W,.5);
  for(let x=8;x<W;x+=22){hQ(b,'#FFFFFF',x+.5,16,2,.5);hQ(b,'#5A6270',x,15,3,1);}
  o.lay.stalls.forEach(st=>{if(st.noVendor)return;const x=st.x,tw=st.w,sw=tw+16;
    hQ(b,'#DCE0E6',x+.5,32,.5,TY-32);hQ(b,'#8E96A0',x+sw-1,32,.5,TY-32);
    for(let k=3;k<tw;k+=10)hQ(f,'rgba(255,255,255,.12)',x+k+1,TY+2,.5,14);
    hQ(f,'rgba(255,255,255,.5)',x+4,TY-10.5,7,.5);hQ(f,'#C2453A',x+tw-6,TY-5,2,.5);hQ(f,'#2B2420',x+tw-6,TY-4,3,.5);});
  for(let k=0;k<W*1.6;k++){const a=hHash(k,13),bb=hHash(13,k);hQ(b,a<.5?'#4E5A6E':'#66728A',a*W,84+bb*(H-84),.5,.5);}
}
// Tucson 帳篷：帳篷布的接縫、柱子的亮邊、柏油的小石子
function mkTentFine(o,b,f){
  const W=o.W,H=o.H;
  for(let k=0;k<W*1.6;k++){const a=hHash(k,17),bb=hHash(17,k);hQ(b,a<.5?'#66625A':'#8A857C',a*W,82+bb*(H-82),.5,.5);}
  for(let k=0;k<W*.8;k++){const a=hHash(k,19),bb=hHash(19,k);hQ(b,a<.5?'#C2A276':'#DCC296',a*W,45+bb*36,.5,.5);}
}

/* ================= 曼德勒、國外化石店：重畫 =================
   原本的畫面太空、太陽春，照真實的樣子重畫（位置、攤位、走道都和原本一樣，只換畫面）。
   曼德勒玉石市場（參考 Taipei Times 2016、Fodor's、ruby-sapphire.com 的描述）：
   一排一排的桌子擠在一起，原石擺在鋪白布的木箱上；買家拿手電筒照裂紋、潑水看顏色；穿籠基；
   地上有菸蒂、龍眼殼、檳榔汁的紅色痕跡；後面是磨玉的工作區，工人坐在塑膠凳上。
   化石店（Museum Bergér：化石都是自家採石場挖的，有蜻蜓等昆蟲化石，也賣礦物、寶石）：
   牆上掛索倫霍芬石灰岩板、木頭玻璃櫃、礦物抽屜櫃、書和明信片、櫃台上的收銀機；德國店門外看得到採石場一疊疊的石板。 */
const sQ=hQ;
function sWood(c,x,y,w,h,col,dir){sQ(c,col,x,y,w,h);for(let k=0;k<Math.max(2,w*h/18);k++){const a=hHash(x*3+k,y),bb=hHash(y,x*3+k);
  if(dir==='v')sQ(c,shade(col,-.08),x+.5+a*(w-1),y+bb*(h-2),.5,1+bb*3);else sQ(c,shade(col,-.08),x+a*(w-3),y+.5+bb*(h-1),1+a*4,.5);}}
// 一個很小的遠景人：頭、上衣、籠基
function mmTiny(c,x,y,seed){const sk=['#C8946A','#B07C56','#D8A880','#9C6A48'][Math.floor(hHash(seed,1)*4)],sh=['#F2EEE2','#4F86C6','#C2453A','#E8C547','#6E8B5A','#2F3E5C','#D9884A'][Math.floor(hHash(seed,2)*7)],lg=['#4A6A4A','#5A4A3A','#3E5A7A','#6A3A3A','#2E2E33'][Math.floor(hHash(seed,3)*5)];
  sQ(c,'#2B2420',x+.5,y,2,1);sQ(c,sk,x+.5,y+1,2,1.5);sQ(c,sh,x,y+2.5,3,3);sQ(c,lg,x+.25,y+5.5,2.5,2.5);sQ(c,shade(lg,.2),x+.5,y+6,.5,2);}

