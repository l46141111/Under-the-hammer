/* ================= 國外的展和店：Gemini 重繪的圖 =================
   慕尼黑、Tucson、四種化石礦物店（圖在 assets/48e，原始流程在 art/scenes/）。
   mkBgHall、mkBgTent、mkBgStore 開頭用 xaGet() 切換；圖還沒載入時先畫舊的，載入後自動重畫。
   架上和桌上的標本都是遊戲原本的畫法，圖裡只有空的家具；招牌的字由遊戲寫。圖的一個像素＝半格。 */
const XART={};
function xaGet(k){
  const s=XART[k];if(s)return s.ok?s.im:null;
  const src=ART_ABROAD[k];if(!src)return null;
  const t=XART[k]={im:{},ok:false},ks=Object.keys(src);let n=0;
  ks.forEach(p=>{const i=new Image();i.onload=()=>{const c=cvs(i.width,i.height);c.getContext('2d').drawImage(i,0,0);t.im[p]=arCv(c);if(++n===ks.length){t.ok=true;if(SC.market)SC.market.bgKey='';}};i.src=src[p];});
  return null;
}
const xaStand=(c,i,cx,b)=>c.drawImage(i,hq(cx-arW(i)/2),hq(b-arH(i)));   // 底邊中間對齊
const xaAt=(c,i,x,y)=>c.drawImage(i,hq(x),hq(y));                        // 左上角
const xaShadow=(c,cx,b,w)=>haPool(c,cx,b,w/2+2,2,'12,10,16',.12);
const XA_LIT='255,214,140';
// 空場地：一段一段貼（來源列、列數、畫面 y、高），左右用鏡射接
function xaRoom(c,R,W,rows){
  const RW=R.width,D=(sx,sw,dx)=>rows.forEach(([sy,sh,dy,dh])=>c.drawImage(R,sx,sy,sw,sh,dx,dy,sw/2,dh));
  for(let x=0,k=0;x<W;x+=RW/2,k++){const w=Math.min(RW/2,W-x);if(k%2){c.save();c.translate(x+w,0);c.scale(-1,1);D(RW-w*2,w*2,0);c.restore();}else D(0,w*2,x);}
}
// 招牌、名牌：底色、上亮下暗、遊戲的字
function xaBoard(c,txt,col,cx,y,w,maxW){
  const tx=hallText(txt,'#F4F1EA',12);w=Math.max(w,tx.width+8);if(maxW&&w>maxW)w=maxW;const x=Math.round(cx-w/2);
  hR(c,shade(col,-.45),x-.5,y-.5,w+1,14);hR(c,col,x,y,w,13);hR(c,shade(col,.25),x,y,w,.5);hR(c,shade(col,-.22),x,y+11.5,w,1.5);
  if(tx.width<=w-2)c.drawImage(tx,Math.round(cx-tx.width/2),y-1);return[x,w];
}
/* ---------- 慕尼黑 ----------
   每個攤商的牆、櫃台、桌上的東西各畫各的，在這裡組起來；同一個畫面不會出現兩個一樣的攤位。
   w 牆、c 櫃台、t 招牌字、sy 招牌離牆頂多遠、b/k 招牌底色和字色；
   top 檯面離櫃台頂多遠（單位），put 檯面上固定擺的小東西 [圖, 位置 0–1]，slot 放遊戲標本的位置。 */
const XA_BOOTH=[
  {w:'w_alp',c:'c_alp',t:'ALPIN',sy:12.5,b:'#4A3020',k:'#F0DCA8',top:3,put:[['quartz',.13]],slot:[.3,.46]},
  {w:'w_agate',c:'c_glass',t:'ACHAT',sy:-5,b:'#1E2228',k:'#F2F2EE',top:11.5,put:[],slot:[.14,.31,.48,.65,.82]},
  {w:'w_mine',c:'c_barrel',t:'BERGBAU',sy:1,b:'#3A2A1C',k:'#E6C46A',top:3.5,put:[['pyrite',.3]],slot:[.5,.68,.86]},
  {w:'w_gem',c:'c_gem',t:'EDELSTEINE',sy:4,b:'#5A2A22',k:'#F4E6C8',top:3,put:[['tourmaline',.1],['fluorite',.9]],slot:[]},
  {w:'w_rough',c:'c_rough',t:'BRASIL',sy:-4,b:'#2F5A3E',k:'#F4E6C8',top:2,put:[],slot:[]},
  {w:'w_oak',c:'c_cloth',t:'FOSSILIEN',sy:-6,b:'#24466E',k:'#F4F1EA',top:6,put:[],slot:[.27,.42,.58,.73]},
  {w:'w_book',c:'c_file',t:'GEOLOGIE',sy:-6,b:'#2F4A3A',k:'#F0DCA8',top:3,put:[['scope',.2],['mug',.86]],slot:[.42,.6]},
  {w:'w_bead',c:'c_flats',t:'SCHMUCK',sy:-6,b:'#7A2E3A',k:'#F8ECD8',top:2,put:[],slot:[]}
];
// 小招牌：字用半格畫，比整格的字細，不會蓋掉攤位
function xaPlate(c,txt,bg,col,cx,y){
  const t=hallText(txt,col,12),w=hq(t.width/2+5),x=hq(cx-w/2);
  hR(c,shade(bg,-.5),x-.5,y-.5,w+1,9);hR(c,bg,x,y,w,8);hR(c,shade(bg,.3),x,y,w,.5);hR(c,shade(bg,-.25),x,y+7,w,1);
  c.drawImage(t,hq(cx-t.width/4+.5),y,t.width/2,t.height/2);
}
function xaHall(o,b,f,r,open,I){
  const W=o.W,pk=mkShowPk(r),R=I.hall,RW=R.width/2,mini=(c,x,y)=>c.drawImage(sprMini(pk()),hq(x),hq(y));
  // 遠景：一張到底，不鏡射；畫面窄的時候每天看到的那一段不一樣
  const off=Math.round(r()*Math.max(0,RW-W));if(W<=RW)b.drawImage(R,off*2,0,W*2,R.height,0,0,W,o.H);else b.drawImage(R,0,0,W,o.H);
  // 今天來的攤商：洗牌，挑幾攤
  const all=XA_BOOTH.filter(q=>I[q.w]&&I[q.c]);for(let i=all.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[all[i],all[j]]=[all[j],all[i]];}
  const n=Math.max(2,Math.min(all.length,Math.round(W/100))),L=all.slice(0,n),ws=L.map(q=>arW(I[q.w])),free=W-ws.reduce((a,c)=>a+c,0);
  // 攤位之間留寬窄不一的走道，看得到後面
  const g=Array.from({length:n+1},(_,i)=>(i===0||i===n?.35:.8)+r()*.5),gs=g.reduce((a,c)=>a+c,0);let x=0;const gaps=[];
  L.forEach((q,i)=>{
    const gw=free*g[i]/gs;gaps.push([x,gw]);x+=gw;
    const w=I[q.w],ww=ws[i],cx=x+ww/2,back=i%2,FB=back?78:81,top=FB-arH(w);
    haPool(b,cx,FB,ww/2+4,3,'12,16,24',.22);xaAt(b,w,x,top);
    if(q.w==='w_oak')XA_OAK.forEach(([fx,fy])=>mini(b,x+fx*ww-4,top+fy*arH(w)-7.5));
    if(q.sy<0)for(const d of[-9,9])hR(b,'#4A525E',hq(cx+d),top+q.sy-5,.5,6);   // 高過牆的招牌從屋頂吊下來
    xaPlate(b,q.t,q.b,q.k,cx,top+q.sy);
    haPool(b,cx,FB+5,ww/2,6,XA_LIT,.08);
    const c=I[q.c],cw=arW(c),k=(ww-cw)/2*(r()<.5?-.6:.6),x0=hq(cx-cw/2+k),CB=FB+4,cy=CB-arH(c);
    haPool(f,x0+cw/2,CB,cw/2+3,2.5,'12,16,24',.3);
    if(q.c==='c_glass'){xaAt(f,c,x0,cy);if(open)q.slot.forEach(s=>mini(f,x0+s*cw-4,cy+q.top-7.5));f.fillStyle='rgba(214,236,240,.18)';f.fillRect(hq(x0+2),hq(cy+4),hq(cw-4),8);hQL(f,'rgba(255,255,255,.5)',x0+cw*.3,cy+11,x0+cw*.36,cy+4);}
    else{xaAt(f,c,x0,cy);if(open){q.slot.forEach(s=>mini(f,x0+s*cw-4,cy+q.top-7.5));q.put.forEach(([p,s])=>{const i2=I[p];if(i2)xaStand(f,i2,x0+s*cw,cy+q.top+.5);});}}
    o.lay.stalls.push({x:x0,w:cw,cx:x0+cw/2,vx:Math.round(cx+(k>0?-8:8)),vy:back?66:68});
    x+=ww;
  });
  gaps.push([x,W-x]);
  // 走道：放得下的才放，一樣東西只出現一次
  const things=XA_AISLE.filter(k=>I[k]);for(let i=things.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[things[i],things[j]]=[things[j],things[i]];}
  gaps.forEach(([gx,gw],i)=>{const j=things.findIndex(k=>arW(I[k])<=gw+7);if(j<0)return;const k=things.splice(j,1)[0],q=I[k],w=arW(q),cx=Math.max(w/2+1,Math.min(W-w/2-1,gx+gw/2)),y=i%2?86:83;
    haPool(f,cx,y,w/2+2,2,'12,16,24',.3);xaStand(f,q,cx,y+1);
    if(k==='tower')for(const p of[.235,.4,.565,.73,.9])mini(f,cx-4,y+1-arH(q)+arH(q)*p-7.5);});
  // 最前面：靠觀眾這邊的擺設，人從後面走過
  const fr=XA_FRONT.filter(k=>I[k]);if(fr.length){const c=o.lay.front=cvs(W*AR,o.H*AR);arCtx(c);const x2=c.getContext('2d'),a=fr[Math.floor(r()*fr.length)],l=r()<.5,w=arW(I[a]);
    haPool(x2,l?w/2+4:W-w/2-4,122,w/2+2,2,'12,16,24',.35);xaStand(x2,I[a],l?w/2+4:W-w/2-4,123);}
  o.outdoor=false;
}
const XA_OAK=[];
const XA_AISLE=['geode','tower','cart','citrine','dome','sluice','info','agate'],XA_FRONT=['olive','bench','rope'];
/* ---------- Tucson ---------- */
function xaTent(o,b,f,r,open,I){
  const W=o.W,pk=mkShowPk(r),SG=SHOW_SIGN.tucson,FB=82;
  xaRoom(b,I.room,W,XA_ROWS.tucson);xaRoom(b,I.lot,W,[[0,86,81,43]]);   // 柏油分開接，停車線才不會在接縫撞成一個 V
  const pitch=82,n=Math.max(2,Math.floor((W+2)/pitch)),x0=Math.round((W-n*pitch)/2),tabs=[I.table_blue,I.table_red,I.table_cream],flats=[I.flat_crystal,I.flat_copper];
  const table=(cx,TB)=>{const T=tabs[Math.floor(r()*3)],tw=arW(T),x=cx-tw/2,TY=TB-arH(T)+3.5;xaShadow(f,cx,TB,tw);xaStand(f,T,cx,TB);
    if(open){const F=flats[Math.floor(r()*2)],w=arW(F);xaAt(f,F,x+4,TY-arH(F)+1.5);let q=x+5+w;for(;q+9<=x+tw-3;q+=9.5){hR(f,'#8A6238',q-.5,TY-1,9,2.5);hR(f,'#B8864E',q-.5,TY-1,9,.5);f.drawImage(sprMini(pk()),q,TY-8);}}
    return{x,w:tw,cx};};
  for(let i=0;i<n;i++){
    const x=x0+i*pitch,cx=x+pitch/2,tent=n<3||i%3!==2;let st;
    if(tent){
      const T=I.tent,ty=FB-arH(T);xaStand(b,T,cx,FB);
      for(let k=0;k<6;k++)if(r()<.85)b.drawImage(sprMini(pk()),hq(cx-31+k*10.5),hq(ty+arH(T)*.51-8));
      xaBoard(b,SG[(i*3+S.day)%SG.length],['#A8382E','#24466E','#2F6E5A','#6A3E6E'][Math.floor(r()*4)],cx,Math.round(ty+arH(T)*.13),0,76);
      st=table(cx+(i%2?5:-5),85);
      // 帳篷腳邊：木箱、晶洞
      const q=i%2?x+9:x+pitch-9,p=[I.crates,I.geode2,I.crates,I.geode1][Math.floor(r()*4)];xaShadow(f,q,86,arW(p));xaStand(f,p,q,87);
    }else{
      // 露天空地：一對一人高的晶洞、木牌、棧板上的原石
      xaStand(b,I.sign,x+58,76);const t=hallText('ROCKS','#3A2616',12);b.drawImage(t,Math.round(x+58-t.width/2),hq(76-arH(I.sign)+7));
      st=table(x+56,85);xaShadow(f,x+12,86,28);xaStand(f,I.geode1,x+6,86);xaStand(f,I.geode2,x+21,86);
    }
    o.lay.stalls.push({x:st.x,w:st.w,cx:st.cx,vx:Math.round(st.cx+(i%2?-6:6)),vy:67});
  }
  if(x0>=20){xaShadow(f,x0-9,86,24);xaStand(f,I.pallet,x0-12,88);xaStand(b,I.cactus,W-x0+10,80);}
  o.outdoor=true;
}
/* ---------- 四種店 ----------
   rows 空房間怎麼切；cab、tall 是展示櫃：d 每扇門的玻璃左右、s 每層層板（都是佔整張圖的比例）；glass 櫃台玻璃的上下。 */
const XA_ROWS={tucson:[[0,20,0,12],[20,138,12,69]]};
const XA_STORE={
  de:{k:'store-de',col:'#3E5236',trim:'#4A5A3A',rows:[[0,24,0,12],[24,96,12,48],[135,36,60,18],[171,8,78,4],[179,68,82,42]],
    cab:{d:[[.106,.47],[.53,.9]],s:[.309,.509,.687]},tall:{d:[[.1,.45],[.54,.9]],s:[.225,.37,.5,.625]},glass:[.14,.36],win:[[.15,.085,.905,.195],[.144,.29,.44,.69],[.555,.29,.845,.69]],slab:true,floor:['plant','plates']},
  us:{k:'store-us',col:'#7A5230',trim:'#6A4628',rows:[[0,42,0,21],[42,78,21,39],[135,40,60,20],[175,6,80,3],[181,66,83,41]],
    cab:{d:[[.111,.46],[.545,.884]],s:[.256,.424,.588,.739]},tall:{d:[[.12,.46],[.55,.88]],s:[.256,.424,.588,.739]},glass:[.15,.31],win:[[.147,.134,.431,.695],[.56,.134,.85,.695]],pic:'map',floor:['barrel','bin']},
  uk:{k:'store-uk',col:'#2F5E68',trim:'#3E5A6A',rows:[[0,24,0,12],[24,96,12,48],[141,48,60,24],[189,58,84,40]],
    cab:{d:[[.14,.46],[.548,.874]],s:[.233,.379,.534,.667]},tall:{d:[[.2,.76]],s:[.233,.379,.534,.667]},glass:[.14,.39],win:[[.093,.083,.435,.7],[.56,.083,.9,.7]],slab:true,pic:'pic',floor:['basket']},
  ma:{k:'store-ma',col:'#8A4A2A',trim:'#7A4A2C',rows:[[0,37,0,18],[37,97,18,42],[135,40,60,20],[186,8,80,4],[194,53,84,40]],
    cab:{d:[[.12,.46],[.55,.88]],s:[.364,.548,.735]},tall:{d:[[.12,.45],[.56,.88]],s:[.356,.53,.707]},glass:[.15,.33],win:[[.13,.11,.87,.985]],pic:'carpet',floor:['stool','tea']}
};
const xaStoreCfg=()=>XA_STORE[S.region]||XA_STORE.us;
function xaStore(o,b,f,r,open,I){
  const W=o.W,H=o.H,C=xaStoreCfg(),M=MARKETS[mkKey()],L=STORE_LOOK[mkKey()]||STORE_LOOK[S.region]||STORE_LOOK.us,FB=85;
  const ids=M.pool.map(q=>q[0]).filter(id=>SPEC[id]&&!SPEC[id].big),pk=()=>ids[Math.floor(r()*ids.length)],best=ids.slice().sort((a,c)=>(SPEC[c].val||0)-(SPEC[a].val||0));
  const fos=ids.filter(id=>SPEC[id].cat==='化石'),fpk=()=>(fos.length?fos:ids)[Math.floor(r()*(fos.length||ids.length))];
  xaRoom(b,I.room,W,C.rows);
  // 門
  const dw=arW(I.door),dc=3+dw/2;xaStand(b,I.door,dc,FB-1);haPool(b,dc,FB+6,dw/2,6,'210,228,240',.05);
  // 櫃台佔右邊四成，剩下的牆放展示櫃
  const cw=arW(I.counter),cN=Math.max(1,Math.floor(W*.42/cw)),cx0=Math.round(W-5-cN*cw),cb=arW(I.cab)+2;
  const units=Math.max(1,Math.min(4,Math.floor((cx0-6-(dw+8))/cb))),ux0=Math.round(cx0-5-units*cb);
  const shelfCase=(i,g,x)=>{const w=arW(i),h=arH(i),y=FB-h;haPool(b,x+w/2,FB,w/2+3,2,'12,8,4',.12);xaAt(b,i,x,y);
    for(const s of g.s)for(const[a,z]of g.d){const dwid=(z-a)*w,n=Math.max(1,Math.round(dwid/8.5));for(let k=0;k<n;k++)if(r()<.88)b.drawImage(sprMini(pk()),hq(x+a*w+dwid*(k+.5)/n-4),hq(y+s*h-7.5));}
    for(const[a,z]of g.d)hQL(b,'rgba(255,255,255,.3)',x+a*w+1,y+h*.36,x+z*w-2,y+h*.16);
    haPool(b,x+w/2,FB+5,w/2,5,XA_LIT,.08);};
  for(let u=0;u<units;u++)shelfCase(I.cab,C.cab,ux0+u*cb);
  // 門和展示櫃中間：窄的玻璃櫃、石板（化石用原本的圖）、地上的擺設
  let ax=dw+6;const A1=ux0-2,tw=arW(I.tall);
  if(A1-ax>=tw+2){shelfCase(I.tall,C.tall,ax);ax+=tw+3;}
  const wallTop=30;
  if(C.slab)for(const sw=arW(I.slab),n=Math.floor((A1-ax)/(sw+2)),q0=ax;ax<q0+n*(sw+2);ax+=sw+2)for(let k=0;k<2;k++){const y=wallTop+k*(arH(I.slab)+4),id=fpk(),d=SPEC[id];hR(b,'rgba(20,16,12,.25)',ax+1.5,y+arH(I.slab)-1,sw-3,2);xaAt(b,I.slab,ax,y);b.drawImage(specArt(d.g,d.fg,d.hi),hq(ax+sw/2-8),hq(y+arH(I.slab)/2-8));}
  C.floor.forEach((k,j)=>{const i=I[k];if(j===0&&ux0-dw-6>=arW(i)*.7&&A1-(dw+6)<tw+2+arW(i)){xaShadow(b,dw+6+arW(i)/2,FB+1,arW(i));xaStand(b,i,dw+5+arW(i)/2,FB+2);}});
  // 招牌，吊在展示櫃上面
  const sx=Math.round((ux0+cx0)/2),[bx,bw]=xaBoard(b,L.sign,C.col,sx,17,0);
  for(const q of[bx+4,bx+bw-5])for(let y=5;y<17;y+=2)hR(b,y%4===1?'#4A4640':'#6A645C',q,y,1,1.5);
  // 櫃台後面的牆：書架、最值錢的標本、時鐘、燈
  const mid=(cx0+W-5)/2,fx=mid-11;
  sQ(b,shade(C.trim,-.45),fx-.5,29.5,23,23);sQ(b,C.trim,fx,30,22,22);sQ(b,shade(C.trim,.25),fx,30,22,.5);sQ(b,shade(C.trim,-.3),fx+2,32,18,18);sQ(b,'#E9E2D0',fx+2.5,32.5,17,17);
  if(best[0]){const d=SPEC[best[0]];b.drawImage(specArt(d.g,d.fg,d.hi),fx+3,33);}
  haPool(b,mid+20,38,12,14,XA_LIT,.07);xaStand(b,I.lamp,mid+20,48);
  let bL=mid-13;if(mid-34>=cx0-8){xaStand(b,I.books,mid-23,52);bL=mid-23-arW(I.books)/2;}
  if(mid+30+arW(I.clock)<=W-1)xaStand(b,I.clock,mid+31+arW(I.clock)/2,50);
  if(cN>1&&C.pic&&I[C.pic]){const w=arW(I[C.pic]),px=Math.min(cx0+16,bL-2-w/2);if(px-w/2>=cx0-6)xaStand(b,I[C.pic],px,50);}   // 不蓋到書架，放不下就不掛
  // 櫃台：玻璃檯面裡放標本，右邊收銀機、左邊明信片
  const ch=arH(I.counter),cy=87-ch,gT=cy+ch*C.glass[0],gB=cy+ch*C.glass[1];haPool(f,cx0+cN*cw/2,87,cN*cw/2,2,'12,8,4',.14);
  for(let k=0;k<cN;k++)xaAt(f,I.counter,cx0+k*cw,cy);
  for(let x=cx0+5;x<cx0+cN*cw-11;x+=9.5)f.drawImage(sprMini(pk()),hq(x),hq(gB-7.5));
  f.fillStyle='rgba(214,236,240,.16)';f.fillRect(cx0+3,hq(gT),cN*cw-6,hq(gB-gT));for(let x=cx0+8;x<cx0+cN*cw-10;x+=22)hQL(f,'rgba(255,255,255,.45)',x,gB-.5,x+5,gT+.5);
  const tx=cx0+cN*cw-4-arW(I.till)/2;xaStand(f,I.till,tx,cy+3);
  // 地毯、右下角的擺設
  const rg=I.rug,rx=(ux0+cx0)/2;hR(b,'rgba(12,8,4,.2)',rx-arW(rg)/2,94+arH(rg)-.5,arW(rg),1);xaAt(b,rg,rx-arW(rg)/2,94);
  if(C.floor[1]){const i=I[C.floor[1]];xaShadow(f,cx0+8,90,arW(i));xaStand(f,i,cx0+8,91);}
  o.lay.stalls.push({x:cx0,w:cN*cw,cx:cx0+cN*cw/2,vx:Math.round(tx-arW(I.till)/2-9),vy:72});
  o.lay.shelf={x0:ux0+6,x1:cx0-10};o.lay.door=dc;
  if(!open){
    // 燈關著：整間暗下來，只有門外是亮的；招牌下面掛休息的牌子
    f.fillStyle='rgba(16,20,28,.46)';f.fillRect(0,0,W,H);
    const dh=arH(I.door),dx=hq(dc-dw/2),dy=hq(FB-1-dh);for(const[a,t,z,u]of C.win){const x=hq(dx+a*dw),y=hq(dy+t*dh),w=hq((z-a)*dw),h=hq((u-t)*dh);f.drawImage(o.bg,x*AR,y*AR,w*AR,h*AR,x,y,w,h);}
    xaBoard(f,S.region==='de'?'GESCHLOSSEN':'CLOSED','#8E2F2F',sx,34,0);
  }
  o.outdoor=false;
}
