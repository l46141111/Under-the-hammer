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
// 置中一律照「看得到的部分」：標本和字在自己的圖裡常常偏一邊，用整張圖的框去算就會歪
const XINK=new WeakMap();
function xaInk(i){
  let q=XINK.get(i);if(q)return q;const w=i.width,h=i.height,d=i.getContext('2d').getImageData(0,0,w,h).data;let x0=w,x1=0,y0=h,y1=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>40){if(x<x0)x0=x;if(x>=x1)x1=x+1;if(y<y0)y0=y;if(y>=y1)y1=y+1;}
  if(x1<=x0){x0=0;x1=w;y0=0;y1=h;}const u=i.__u||1;q={x:(x0+x1)/2/u,y:(y0+y1)/2/u,b:y1/u,w:(x1-x0)/u};XINK.set(i,q);return q;
}
const xaMid=(c,i,cx,cy,k=1)=>{const q=xaInk(i);c.drawImage(i,hq(cx-q.x*k),hq(cy-q.y*k),arW(i)*k,arH(i)*k);};   // 圖案的正中央放在 cx, cy
const xaMini=(c,id,cx,y)=>{const i=sprMini(id),q=xaInk(i);c.drawImage(i,hq(cx-q.x),hq(y-q.b));};                    // 小標本：左右置中，底部貼著 y
const xaRow=(c,pk,a,z,y,n)=>{const st=(z-a)/n;for(let j=0;j<n;j++)xaMini(c,pk(),a+st*(j+.5),y);};                    // a 到 z 之間平均放 n 個
// 招牌、名牌：底色、上亮下暗、遊戲的字
function xaBoard(c,txt,col,cx,y){
  const tx=hallText(txt,'#F4F1EA',12),w=2*Math.ceil(xaInk(tx).w/2+5),x=hq(cx-w/2);
  hR(c,shade(col,-.45),x-.5,y-.5,w+1,14);hR(c,col,x,y,w,13);hR(c,shade(col,.25),x,y,w,.5);hR(c,shade(col,-.22),x,y+12,w,1);
  xaMid(c,tx,x+w/2,y+6.25);return[x,w];
}
/* ---------- 慕尼黑 ----------
   每個攤商的牆、櫃台、桌上的東西各畫各的，在這裡組起來；同一個畫面不會出現兩個一樣的攤位。
   w 牆、c 櫃台、t 招牌字、sy 招牌離牆頂多遠、b/k 招牌底色和字色、m 攤子的正中央在圖的哪裡（沒寫就是 .5，旗子和掛毯不算）；
   top 檯面離櫃台頂多遠（單位），put 檯面上固定擺的小東西 [圖, 位置 0–1]，slot 放遊戲標本的位置。 */
const XA_BOOTH=[
  {w:'w_alp',c:'c_alp',t:'ALPIN',sy:12.5,b:'#4A3020',k:'#F0DCA8',top:3,put:[['smoky',.13],['mug',.93]],slot:[.3,.46]},
  {w:'w_agate',c:'c_glass',t:'ACHAT',sy:-5,b:'#1E2228',k:'#F2F2EE',top:11.5,put:[],slot:[.16,.33,.5,.67,.84]},
  {w:'w_mine',c:'c_barrel',t:'BERGBAU',sy:1,b:'#3A2A1C',k:'#E6C46A',top:3.5,put:[['pyrite',.14],['desk',.86]],slot:[.38,.62]},
  {w:'w_gem',c:'c_gem',t:'EDELSTEINE',sy:4,b:'#5A2A22',k:'#F4E6C8',top:3,put:[['azurite',.09],['desk',.91]],slot:[]},
  {w:'w_rough',c:'c_rough',t:'BRASIL',sy:-4,m:.485,b:'#2F5A3E',k:'#F4E6C8',top:2,put:[],slot:[]},
  {w:'w_oak',c:'c_cloth',t:'FOSSILIEN',sy:-6,b:'#24466E',k:'#F4F1EA',top:6,put:[],slot:[.27,.42,.58,.73]},
  {w:'w_book',c:'c_file',t:'GEOLOGIE',sy:-6,b:'#2F4A3A',k:'#F0DCA8',top:3,put:[['scope',.12],['tray',.35],['malachite',.88]],slot:[.56,.72]},
  {w:'w_bead',c:'c_flats',t:'SCHMUCK',sy:-6,b:'#7A2E3A',k:'#F8ECD8',top:2,put:[],slot:[]}
];
// 小招牌：字用半格畫，比整格的字細，不會蓋掉攤位
function xaPlate(c,txt,bg,col,cx,y){
  const t=hallText(txt,col,12),w=2*hq(xaInk(t).w/4+3.5),x=hq(cx-w/2);
  hR(c,shade(bg,-.5),x-.5,y-.5,w+1,9);hR(c,bg,x,y,w,8);hR(c,shade(bg,.3),x,y,w,.5);hR(c,shade(bg,-.25),x,y+7.5,w,.5);
  xaMid(c,t,x+w/2,y+4,.5);
}
function xaHall(o,b,f,r,open,I){
  const W=o.W,pk=mkShowPk(r),R=I.hall,RW=R.width/2;
  // 遠景：一張到底，不鏡射；畫面窄的時候每天看到的那一段不一樣
  const off=Math.round(r()*Math.max(0,RW-W));if(W<=RW)b.drawImage(R,off*2,0,W*2,R.height,0,0,W,o.H);else b.drawImage(R,0,0,W,o.H);
  // 今天來的攤商：洗牌，挑幾攤
  const all=XA_BOOTH.filter(q=>I[q.w]&&I[q.c]);for(let i=all.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[all[i],all[j]]=[all[j],all[i]];}
  const n=Math.max(2,Math.min(all.length,Math.round(W/100))),L=all.slice(0,n),ws=L.map(q=>arW(I[q.w])),free=W-ws.reduce((a,c)=>a+c,0);
  // 攤位之間留寬窄不一的走道，看得到後面
  const g=Array.from({length:n+1},(_,i)=>(i===0||i===n?.35:.8)+r()*.5),gs=g.reduce((a,c)=>a+c,0);let x=0;const gaps=[];
  L.forEach((q,i)=>{
    const gw=free*g[i]/gs;gaps.push([x,gw]);x+=gw;
    const w=I[q.w],ww=ws[i],cx=x+ww*(q.m||.5),back=i%2,FB=back?78:81,top=FB-arH(w);
    haPool(b,x+ww/2,FB,ww/2+4,3,'12,16,24',.22);xaAt(b,w,x,top);
    if(q.w==='w_oak')XA_OAK.forEach(([fx,fy])=>xaMini(b,pk(),x+fx*ww,top+fy*arH(w)+.5));
    if(q.sy<0)for(const d of[-9,9])hR(b,'#4A525E',hq(cx+d-.25),top+q.sy-5,.5,6);   // 高過牆的招牌從屋頂吊下來
    xaPlate(b,q.t,q.b,q.k,cx,top+q.sy);
    haPool(b,cx,FB+5,ww/2,6,XA_LIT,.08);
    const c=I[q.c],cw=arW(c),x0=hq(cx-cw/2),CB=FB+4,cy=CB-arH(c);
    haPool(f,x0+cw/2,CB,cw/2+3,2.5,'12,16,24',.3);
    if(q.c==='c_glass'){xaAt(f,c,x0,cy);if(open)q.slot.forEach(s=>xaMini(f,pk(),x0+s*cw,cy+q.top+.5));f.fillStyle='rgba(214,236,240,.18)';f.fillRect(hq(x0+2),hq(cy+4),hq(cw-4),8);hQL(f,'rgba(255,255,255,.5)',x0+cw*.3,cy+11,x0+cw*.36,cy+4);}
    else{xaAt(f,c,x0,cy);if(open){q.slot.forEach(s=>xaMini(f,pk(),x0+s*cw,cy+q.top+.5));q.put.forEach(([p,s])=>{const i2=I[p];if(i2)xaStand(f,i2,x0+s*cw,cy+q.top+.5);});}}
    o.lay.stalls.push({x:x0,w:cw,cx:x0+cw/2,vx:Math.round(cx),vy:back?66:68});
    x+=ww;
  });
  gaps.push([x,W-x]);
  // 走道：放得下的才放，一樣東西只出現一次
  const things=XA_AISLE.filter(k=>I[k]);for(let i=things.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[things[i],things[j]]=[things[j],things[i]];}
  gaps.forEach(([gx,gw],i)=>{const j=things.findIndex(k=>arW(I[k])<=gw+7);if(j<0)return;const k=things.splice(j,1)[0],q=I[k],w=arW(q),cx=Math.max(w/2+1,Math.min(W-w/2-1,gx+gw/2)),y=i%2?86:83;
    haPool(f,cx,y,w/2+2,2,'12,16,24',.3);xaStand(f,q,cx,y+1);});
  // 最前面：靠觀眾這邊的擺設，人從後面走過
  const fr=XA_FRONT.filter(k=>I[k]);if(fr.length){const c=o.lay.front=cvs(W*AR,o.H*AR);arCtx(c);const x2=c.getContext('2d'),a=fr[Math.floor(r()*fr.length)],l=r()<.5,w=arW(I[a]);
    haPool(x2,l?w/2+4:W-w/2-4,122,w/2+2,2,'12,16,24',.35);xaStand(x2,I[a],l?w/2+4:W-w/2-4,123);}
  o.outdoor=false;
}
const XA_OAK=[[.16,.37],[.28,.37],[.4,.37],[.71,.43],[.84,.43],[.41,.55],[.55,.55],[.16,.74],[.28,.74],[.4,.74]];   // 橡木牆的層板：擺遊戲的標本
const XA_AISLE=['geode','tower','pretzel','cart','citrine','dome','sluice','info','agate'],XA_FRONT=['olive','bench','rope'];
/* ---------- Tucson ----------
   旅館停車場的露天展：帳篷、露營車、貨卡、帆布棚各一種，桌子和擺設也都不同款。欄位意思同 XA_BOOTH。 */
const XA_LOT=[
  {w:'s_canopy',c:'t_door',t:'MINERALS',m:.483,sy:13.5,b:'#2F6E5A',k:'#F4F1EA',top:4,slot:[.12,.27,.42]},
  {w:'s_van',c:'t_cloth',t:'CRYSTALS',m:.583,sy:1,b:'#24466E',k:'#F8ECD8',top:3.5,slot:[]},
  {w:'s_truck',c:'t_drum',t:'ROUGH ROCK',m:.237,sy:37,b:'#6A3E22',k:'#F4E6C8',top:4,slot:[]},
  {w:'s_canvas',c:'t_glass',t:'GEODES',sy:14,b:'#5A3E78',k:'#F4F1EA',top:12,slot:[.14,.32,.5,.68,.86]},
  {w:null,c:'t_crate',t:'FOSSILS',b:'#7A5230',k:'#F4E6C8',top:4,slot:[.42,.58],side:'hats'},
  {w:null,c:'t_rug',t:'AGATE',b:'#A8382E',k:'#F8ECD8',top:0,slot:[],side:'chair'}
];
function xaTent(o,b,f,r,open,I){
  const W=o.W,pk=mkShowPk(r),R=I.lot,RW=R.width/2,sun='40,26,40';
  const off=Math.round(r()*Math.max(0,RW-W));if(W<=RW)b.drawImage(R,off*2,0,W*2,R.height,0,0,W,o.H);else b.drawImage(R,0,0,W,o.H);
  const mix=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  // 有棚子的攤位，寬的畫面中間夾一攤露天的
  const big=mix(XA_LOT.filter(q=>q.w)),small=mix(XA_LOT.filter(q=>!q.w)),wOf=q=>q.w?arW(I[q.w]):arW(I[q.c]),L=[];let sum=0;
  for(const q of W<420?[big[0],small[0],big[1]]:[big[0],small[0],big[1],big[2],small[1],big[3]]){if(sum+wOf(q)+10*(L.length+1)>W+16)break;L.push(q);sum+=wOf(q);}
  if(L.length<2){L.length=0;L.push(big[0],big[1]);sum=wOf(big[0])+wOf(big[1]);}
  const n=L.length,g=Array.from({length:n+1},(_,i)=>(i===0||i===n?.4:.8)+r()*.5),gs=g.reduce((a,c)=>a+c,0),gaps=[];let x=0;
  L.forEach((q,i)=>{
    const gw=(W-sum)*g[i]/gs;gaps.push([x,gw]);x+=gw;const ww=wOf(q),cx=x+ww*(q.w&&q.m||.5),back=i%2,FB=back?79:82;
    const c=I[q.c],cw=arW(c),CB=FB+(q.w?5:3),x0=hq(q.w?cx-cw/2:x),cy=CB-arH(c);
    if(q.w){const w=I[q.w],top=FB-arH(w);haPool(b,x+ww/2,FB,ww/2+5,3.5,sun,.3);xaAt(b,w,x,top);xaPlate(b,q.t,q.b,q.k,cx,top+q.sy);}
    else{ // 露天的攤位：後面立一塊木牌
      const s=I.sign,sx=x+cw*.12,y=70;xaStand(b,s,sx,y);const t=hallText(q.t,'#3A2616',12);xaMid(b,t,sx,y-arH(s)+7.5,.5);
      const d=I[q.side],dx=x+cw*.88;haPool(b,dx,76,arW(d)/2+2,2,sun,.28);xaStand(b,d,dx,77);
    }
    haPool(f,x0+cw/2,CB,cw/2+3,2.5,sun,.32);xaAt(f,c,x0,cy);
    if(open)q.slot.forEach(s=>xaMini(f,pk(),x0+s*cw,cy+q.top+.5));
    if(q.c==='t_glass'){f.fillStyle='rgba(226,240,240,.16)';f.fillRect(hq(x0+2),hq(cy+4),hq(cw-4),8);hQL(f,'rgba(255,255,255,.5)',x0+cw*.3,cy+11,x0+cw*.37,cy+4);}
    o.lay.stalls.push({x:x0,w:cw,cx:x0+cw/2,vx:Math.round(x0+cw/2),vy:q.c==='t_rug'?73:back?67:70});
    x+=ww;
  });
  gaps.push([x,W-x]);
  const things=mix(['geode','split','pallet','saw','copper','barrow','cactus'].filter(k=>I[k]));
  gaps.forEach(([gx,gw],i)=>{const j=things.findIndex(k=>arW(I[k])<=gw+8);if(j<0)return;const q=I[things.splice(j,1)[0]],w=arW(q),cx=Math.max(w/2+1,Math.min(W-w/2-1,gx+gw/2)),y=i%2?88:84;haPool(f,cx,y,w/2+2,2,sun,.32);xaStand(f,q,cx,y+1);});
  // 最前面：靠觀眾這邊的擺設
  const fr=['cactus','barrow'].filter(k=>things.includes(k));if(fr.length){const c=o.lay.front=cvs(W*AR,o.H*AR);arCtx(c);const x2=c.getContext('2d'),q=I[fr[Math.floor(r()*fr.length)]],w=arW(q),l=r()<.5;haPool(x2,l?w/2+3:W-w/2-3,122,w/2+2,2,sun,.35);xaStand(x2,q,l?w/2+3:W-w/2-3,123);}
  o.outdoor=true;
}
/* ---------- 四種店 ----------
   每家店四座不同的櫃子（a–d），一座只出現一次；地上和牆上的東西也各畫各的。
   shelf：放遊戲標本的層板 [離頂多高, 左, 右]，都是佔整張圖的比例；沒寫的櫃子，圖裡已經有礦物。
   sight 窗在背景的左右（單位）；win 門的玻璃，關店時只有這裡是亮的；pipe 爐子的煙囪接到天花板。 */
const XA_STORE={
  us:{k:'store-us',col:'#7A5230',trim:'#6A4628',sight:[338,394],shelf:{a:[[.3,.12,.88],[.5,.12,.88],[.71,.12,.88],[.905,.12,.88]],c:[[.285,.14,.445],[.285,.55,.86],[.445,.14,.445],[.445,.55,.86],[.605,.14,.445],[.605,.55,.86],[.757,.14,.445],[.757,.55,.86]]},
    glass:[.15,.31],win:[[.147,.134,.431,.695],[.56,.134,.85,.695]],floor:['stove','barrel','easel','gum','ladder','crates'],front:['crates','barrel'],wall:['map','clock','books'],pipe:'stove'},
  uk:{k:'store-uk',col:'#2F5E68',trim:'#3E5A6A',sight:[306,365],shelf:{a:[[.295,.18,.445],[.295,.565,.82],[.44,.18,.445],[.44,.565,.82],[.58,.18,.445],[.58,.565,.82],[.726,.18,.445],[.726,.565,.82],[.872,.18,.445],[.872,.565,.82]],b:[[.37,.2,.8],[.565,.14,.86],[.765,.14,.86],[.955,.2,.8]]},
    glass:[.14,.39],win:[[.093,.083,.435,.7],[.56,.083,.9,.7]],floor:['fire','table','umb','boots','pot'],front:['pot','boots'],wall:['pic','mirror']},
  de:{k:'store-de',col:'#3E5236',trim:'#4A5A3A',sight:[279,366],shelf:{a:[[.325,.19,.445],[.325,.55,.805],[.497,.19,.445],[.497,.55,.805],[.7,.19,.445],[.7,.55,.805],[.855,.19,.445],[.855,.55,.805]],b:[[.277,.1,.9],[.433,.1,.9],[.575,.08,.92]]},
    glass:[.14,.36],win:[[.15,.085,.905,.195],[.144,.29,.44,.69],[.555,.29,.845,.69]],floor:['stove','block','flower','milk','barrow'],front:['barrow','flower'],wall:['pic','sticks','books'],pipe:'stove'},
  ma:{k:'store-ma',col:'#8A4A2A',trim:'#7A4A2C',sight:[326,372],shelf:{a:[[.36,.22,.78],[.53,.22,.78],[.71,.22,.78],[.885,.22,.78]],b:[[.275,.56,.78],[.47,.19,.47],[.47,.56,.78],[.68,.18,.77],[.895,.18,.77]]},
    glass:[.15,.33],win:[[.13,.11,.87,.985]],floor:['chest','carpets','teat','wheel','jar','bask'],front:['bask','jar'],wall:['carpet','clock'],hang:'lant'}
};
const xaStoreCfg=()=>XA_STORE[S.region]||XA_STORE.us;
function xaStore(o,b,f,r,open,I){
  const W=o.W,H=o.H,C=xaStoreCfg(),M=MARKETS[mkKey()],L=STORE_LOOK[mkKey()]||STORE_LOOK[S.region]||STORE_LOOK.us,FB=85;
  const ids=M.pool.map(q=>q[0]).filter(id=>SPEC[id]&&!SPEC[id].big),pk=()=>ids[Math.floor(r()*ids.length)],best=ids.slice().sort((a,c)=>(SPEC[c].val||0)-(SPEC[a].val||0));
  const mix=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  const pool=(c,cx,y,w)=>haPool(c,cx,y,w/2+2,2,'12,8,4',.26);
  const cw=arW(I.counter),cx0=W-5-cw,dw=arW(I.door),dc=3+dw/2;
  // 背景一張到底，不鏡射；移到窗戶剛好在櫃台上面的位置
  const RW=I.room.width/2,k=Math.max(1,W/RW),sc=(C.sight[0]+C.sight[1])/2,off=Math.max(0,Math.min(RW-W/k,Math.round(sc-(W-5-cw/2)/k)));
  b.drawImage(I.room,off*2,0,W/k*2,I.room.height,0,0,W,H);
  const wl=(C.sight[0]-off)*k,wr=(C.sight[1]-off)*k;
  // 門
  pool(b,dc,FB,dw);xaStand(b,I.door,dc,FB-1);haPool(b,dc,FB+6,dw/2,6,'210,228,240',.05);
  // 中間：先挑放得下的櫃子，再用地上的東西補，前後站的位置不一樣
  const A0=dw+8,A1=cx0-4,cases=[],stuff=[];let left=A1-A0;
  for(const q of mix(['a','b','c','d'])){const w=arW(I[q])+4;if(w<=left){cases.push(q);left-=w;}}
  for(const q of mix(C.floor)){const w=arW(I[q])+2;if(w<=left&&stuff.length<cases.length+1){stuff.push(q);left-=w;}}
  const row=[];cases.forEach((q,i)=>{if(stuff[i])row.push(stuff[i]);row.push(q);});if(stuff[cases.length])row.push(stuff[cases.length]);
  const gap=left/(row.length+1);let x=A0;
  row.forEach((q,i)=>{const im=I[q],w=arW(im),h=arH(im),big='abcd'.includes(q),y=big?FB:FB+2;x+=(big?2:1)+gap;const X=hq(x),Y=hq(y-h);
    if(C.pipe===q&&X+w/2+3>wl-4&&X+w/2-3<wr+4){x+=w+1;return;}   // 煙囪會擋到窗，今天不放爐子
    if(C.pipe===q){const px=hq(X+w/2-2);hR(b,'#2E2E34',px,11,4.5,Y-10);hR(b,'#4A4A52',px+.5,11,1,Y-10);}
    pool(b,x+w/2,y,w);xaAt(b,im,X,Y);
    (C.shelf[q]||[]).forEach(([sy,a,z])=>{const n=Math.max(1,Math.floor((z-a)*w/8.5));xaRow(b,pk,X+a*w,X+z*w,Y+sy*h+.5,n>1&&r()<.3?n-1:n);});
    if(big){haPool(b,x+w/2,FB+5,w/2,5,XA_LIT,.08);}
    x+=w+(big?2:1);});
  // 招牌，吊在櫃子上面
  const sx=(A0+A1)/2,[bx,bw]=xaBoard(b,L.sign,C.col,sx,13);
  for(const q of[bx+4,bx+bw-5])for(let y=3;y<13;y+=2)hR(b,y%4===1?'#4A4640':'#6A645C',q,y,1,1.5);
  // 最後一座櫃子和窗的中間：最值錢的標本和畫，整組置中；放不下就不掛
  const l0=x+1,l1=wl-2,hang=[];let hw=0;
  for(const q of['best',...mix(C.wall)]){const w=q==='best'?23:arW(I[q]);if((q!=='best'||best[0])&&hw+w+3<=l1-l0){hang.push([q,w]);hw+=w;}}
  let e=l0+(l1-l0-hw)/(hang.length+1);for(const[q,w]of hang){const c=e+w/2,y=42;
    if(q==='best'){const fx=hq(c-11),d=SPEC[best[0]];sQ(b,shade(C.trim,-.45),fx-.5,y-11.5,23,23);sQ(b,C.trim,fx,y-11,22,22);sQ(b,shade(C.trim,.25),fx,y-11,22,.5);sQ(b,shade(C.trim,-.3),fx+2,y-9,18,18);sQ(b,'#E9E2D0',fx+2.5,y-8.5,17,17);xaMid(b,specArt(d.g,d.fg,d.hi),fx+11,y);}
    else xaMid(b,I[q],c,y);
    e+=w+(l1-l0-hw)/(hang.length+1);}
  // 窗和牆角的中間：燈
  {const q=I[C.hang||'lamp'],w=arW(q),lx=(wr+W)/2;if(W-wr>=w+1){haPool(b,lx,C.hang?30:38,14,14,XA_LIT,.1);if(C.hang)xaAt(b,q,lx-w/2,9);else xaMid(b,q,lx,41);}}
  // 櫃台：玻璃檯面裡放標本，右邊收銀機、左邊明信片
  const ch=arH(I.counter),cy=88-ch,gT=cy+ch*C.glass[0],gB=cy+ch*C.glass[1];haPool(f,cx0+cw/2,88,cw/2+3,2.5,'12,8,4',.3);
  xaAt(f,I.counter,cx0,cy);
  xaRow(f,pk,cx0+4,cx0+cw-4,gB+.5,Math.floor((cw-8)/9.5));
  f.fillStyle='rgba(214,236,240,.16)';f.fillRect(cx0+3,hq(gT),cw-6,hq(gB-gT));for(let q=cx0+8;q<cx0+cw-10;q+=22)hQL(f,'rgba(255,255,255,.45)',q,gB-.5,q+5,gT+.5);
  const tx=cx0+cw-4-arW(I.till)/2;xaStand(f,I.till,tx,cy+3);if(I.cards)xaStand(f,I.cards,cx0+3+arW(I.cards)/2,cy+3);
  // 地毯；最前面靠觀眾這邊的擺設
  const rg=I.rug,rx=sx;hR(b,'rgba(12,8,4,.2)',rx-arW(rg)/2,97+arH(rg)-.5,arW(rg),1);xaAt(b,rg,rx-arW(rg)/2,97);
  const fr=C.front.filter(q=>!row.includes(q));if(fr.length&&open){const c=o.lay.front=cvs(W*AR,H*AR);arCtx(c);const x2=c.getContext('2d'),q=I[fr[0]],w=arW(q);haPool(x2,W-w/2-4,122,w/2+2,2,'12,8,4',.3);xaStand(x2,q,W-w/2-4,123);}
  o.lay.stalls.push({x:cx0,w:cw,cx:cx0+cw/2,vx:Math.round(cx0+cw/2),vy:72});
  o.lay.shelf={x0:A0+4,x1:cx0-10};o.lay.door=dc;
  if(!open){
    // 燈關著：整間暗下來，只有門外是亮的；門上掛休息的牌子
    f.fillStyle='rgba(16,20,28,.46)';f.fillRect(0,0,W,H);
    const dh=arH(I.door),dx=hq(dc-dw/2),dy=hq(FB-1-dh);for(const[a,t,z,u]of C.win){const x=hq(dx+a*dw),y=hq(dy+t*dh),w=hq((z-a)*dw),h=hq((u-t)*dh);f.drawImage(o.bg,x*AR,y*AR,w*AR,h*AR,x,y,w,h);}
    xaPlate(f,{de:'GESCHLOSSEN',ma:'FERMÉ'}[S.region]||'CLOSED','#8E2F2F','#F4F1EA',dc,50);
  }
  o.outdoor=false;
}
