/* ================= 國外的展和店：Gemini 重繪的圖 =================
   慕尼黑、Tucson、四種化石礦物店（圖在 assets/48e，原始流程在 art/scenes/）。
   mkBgHall、mkBgTent、mkBgStore 開頭用 xaGet() 切換；圖還沒載入時先畫舊的，載入後自動重畫。
   架上和桌上的標本都是遊戲原本的畫法，圖裡只有空的家具；招牌的字由遊戲寫。 */
const XART={};
function xaGet(k){
  const s=XART[k];if(s)return s.ok?s.im:null;
  const src=ART_ABROAD[k];if(!src)return null;
  const t=XART[k]={im:{},ok:false},{_u:u={},...pic}=src,ks=Object.keys(pic);let n=0;
  ks.forEach(p=>{const i=new Image();i.onload=()=>{t.im[p]=xaCv(i,u[p]||AR);if(++n===ks.length){t.ok=true;if(SC.market)SC.market.bgKey='';}};i.src=pic[p];});
  return null;
}
// 像素分三層（Wei 2026/12/28），粗細照 art/scenes/README.md 的共用規格：房子和遠景 1 格、攤位和櫃子 5/6 格、走道和最前面的東西 2/3 格，貨品維持半格。
// 圖一塊存一個像素，u 是一格放幾塊；畫布一格 6 像素（AR3），三層都放得整齊。
const xaCv=(i,u)=>{const c=cvs(i.width,i.height);c.getContext('2d').drawImage(i,0,0);return arCv(c,u);};
const xaStand=(c,i,cx,b)=>c.drawImage(i,hq(cx-arW(i)/2),hq(b-arH(i)));   // 底邊中間對齊
const xaAt=(c,i,x,y)=>c.drawImage(i,hq(x),hq(y));                        // 左上角
const xaShadow=(c,cx,b,w)=>haPool(c,cx,b,w/2+2,2,'12,10,16',.12);
const XA_LIT='255,214,140';
// 大小照大人（22 單位）來定：門 48、櫃子 40–46、攤位 45 左右、櫃台和桌子到腰（16–20）、地上的東西照實物。改大小要改 recipe.json 重新縮圖，不要在這裡縮放。
// 置中一律照「看得到的部分」：標本和字在自己的圖裡常常偏一邊，用整張圖的框去算就會歪
const XINK=new WeakMap();
function xaInk(i){
  let q=XINK.get(i);if(q)return q;const w=i.width,h=i.height,d=i.getContext('2d').getImageData(0,0,w,h).data;let x0=w,x1=0,y0=h,y1=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>40){if(x<x0)x0=x;if(x>=x1)x1=x+1;if(y<y0)y0=y;if(y>=y1)y1=y+1;}
  if(x1<=x0){x0=0;x1=w;y0=0;y1=h;}const u=i.__u||1;q={x:(x0+x1)/2/u,y:(y0+y1)/2/u,b:y1/u,w:(x1-x0)/u};XINK.set(i,q);return q;
}
const xaMid=(c,i,cx,cy,k=1)=>{const q=xaInk(i);c.drawImage(i,hq(cx-q.x*k),hq(cy-q.y*k),arW(i)*k,arH(i)*k);};   // 圖案的正中央放在 cx, cy
// 小標本：左右置中，底部貼著 y，最大 w×h；腳下一道影子，才像放在板子上
const xaMini=(c,id,cx,y,w=7,h=7,dim=0)=>{const i=specFit(id,w,h,dim),iw=arW(i),x=hq(cx-iw/2),b=hq(y);c.fillStyle='rgba(12,8,6,.34)';c.fillRect(x,b-.5,iw,1);c.drawImage(i,x,b-arH(i));};
const xaRow=(c,pk,a,z,y,n,h,dim)=>{const st=(z-a)/n;for(let j=0;j<n;j++)xaMini(c,pk(),a+st*(j+.5),y,st-1,h,dim);};   // a 到 z 之間平均放 n 個，彼此至少隔一單位
// 櫃子的一格：[左, 右, 頂, 站的線] 是櫃子圖上的像素。上面留半單位，寬的格子照高度決定放幾個
const xaCell=(c,pk,X,Y,u,[a,z,t,b],dim,cap=9)=>{const w=(z-a)/u,h=Math.min(cap,(b-t)/u-.5);xaRow(c,pk,X+a/u,X+z/u,Y+b/u,Math.max(1,Math.floor(w/(h*1.12+1))),h,dim);};
// 攤位桌上：彼此至少隔一單位；q.gh 是玻璃櫃裡的高度，沒有玻璃就到 7
const xaSlots=(c,pk,q,x0,cw,y)=>{const g=Math.min(...q.slot.slice(1).map((s,i)=>s-q.slot[i]),1)*cw-1;q.slot.forEach(s=>xaMini(c,pk(),x0+s*cw,y,Math.min(8,g),q.gh||7));};
// 玻璃門中間的細直條會壓在標本上，拿掉：那一排像素換成旁邊的玻璃。bar：[直條, 頂, 底]
const xaClear=(I,k,bars)=>{const n=k+'/clear';if(I[n])return I[n];const i=I[k],c=cvs(i.width,i.height),g=c.getContext('2d');g.drawImage(i,0,0,i.width,i.height);for(const[x,t,b]of bars)g.drawImage(i,x+1,t,1,b-t,x,t,1,b-t);return I[n]=arCv(c,i.__u);};
// 玻璃櫃台：原圖的玻璃太矮，標本會高出來。玻璃加高、木頭減掉一樣多，整座的大小不變。glass：[玻璃頂, 玻璃底, 加幾排]
const xaCase=(I,[t,b,n])=>{if(I.cnt)return I.cnt;const i=I.counter,w=i.width,h=i.height,c=cvs(w,h),g=c.getContext('2d'),put=(sy,dy)=>g.drawImage(i,0,sy,w,1,0,dy,w,1);
  for(let y=0;y<h;y++)put(y<t?y:y<b+n?t+Math.floor((y-t)*(b-t)/(b-t+n)):y<b+n+3?y-n:y<b+3+n+n?y:y,y);return I.cnt=arCv(c,i.__u);};
// 招牌、名牌：底色、上亮下暗、遊戲的字
function xaBoard(c,txt,col,cx,y){
  const tx=hallText(txt,'#F4F1EA',12),w=2*Math.ceil(xaInk(tx).w/2+5),x=hq(cx-w/2);
  hR(c,shade(col,-.45),x-.5,y-.5,w+1,14);hR(c,col,x,y,w,13);hR(c,shade(col,.25),x,y,w,.5);hR(c,shade(col,-.22),x,y+12,w,1);
  xaMid(c,tx,x+w/2,y+6.25);return[x,w];
}
/* ---------- 慕尼黑 ----------
   每個攤商的牆、櫃台、桌上的東西各畫各的，在這裡組起來；同一個畫面不會出現兩個一樣的攤位。
   w 牆、c 櫃台、t 招牌字、sy 招牌離牆頂多遠、b/k 招牌底色和字色、by 站在攤位旁邊、跟這一攤有關的東西（巴西攤的紫晶洞、瑪瑙攤的瑪瑙片…）、m 攤子的正中央在圖的哪裡（沒寫就是 .5，旗子和掛毯不算）；
   top 檯面離櫃台頂多遠（單位），put 檯面上固定擺的小東西 [圖, 位置 0–1]，slot 放遊戲標本的位置。 */
const XA_BOOTH=[
  {w:'w_alp',by:'dome',c:'c_alp',t:'ALPIN',sy:11,b:'#4A3020',k:'#F0DCA8',top:3,put:[['smoky',.12],['mug',.93]],slot:[.29,.47]},
  {w:'w_agate',by:'agate',c:'c_glass',t:'ACHAT',sy:-5,b:'#1E2228',k:'#F2F2EE',top:9.5,put:[],slot:[.16,.33,.5,.67,.84],gh:6},
  {w:'w_mine',by:'cart',c:'c_barrel',t:'BERGBAU',sy:.5,b:'#3A2A1C',k:'#E6C46A',top:2.8,put:[['pyrite',.14],['desk',.86]],slot:[.38,.62]},
  {w:'w_gem',by:'tower',c:'c_gem',t:'EDELSTEINE',sy:3,b:'#5A2A22',k:'#F4E6C8',top:3,put:[['azurite',.09],['desk',.91]],slot:[]},
  {w:'w_rough',by:'geode',c:'c_rough',t:'BRASIL',sy:-4,m:.485,b:'#2F5A3E',k:'#F4E6C8',top:2,put:[],slot:[]},
  {w:'w_oak',by:'sluice',c:'c_cloth',t:'FOSSILIEN',sy:-6,b:'#24466E',k:'#F4F1EA',top:4.6,put:[],slot:[.27,.42,.58,.73]},
  {w:'w_book',by:'sluice',c:'c_file',t:'GEOLOGIE',sy:-6,b:'#2F4A3A',k:'#F0DCA8',top:3,put:[['scope',.12],['tray',.35],['malachite',.88]],slot:[.56,.72]},
  {w:'w_bead',by:'citrine',c:'c_flats',t:'SCHMUCK',sy:-6,b:'#7A2E3A',k:'#F8ECD8',top:2,put:[],slot:[]}
];
// 小招牌：字用半格畫，比整格的字細，不會蓋掉攤位
function xaPlate(c,txt,bg,col,cx,y){
  const t=hallText(txt,col,12),w=2*hq(xaInk(t).w/4+3.5),x=hq(cx-w/2);
  hR(c,shade(bg,-.5),x-.5,y-.5,w+1,9);hR(c,bg,x,y,w,8);hR(c,shade(bg,.3),x,y,w,.5);hR(c,shade(bg,-.25),x,y+7.5,w,.5);
  xaMid(c,t,x+w/2,y+4,.5);
}
// 背景一張到底、不鏡射。牆照 off 移到要看的那一段；地板（fy 以下）和天花板的樑（cy 以上）有透視，一律取原圖正中間，
// 消失點才會在畫面正中間（Wei 2026/12/29：「透視點不是應該放在中間嗎」）
function xaPlateBg(c,R,W,H,off,fy,cy=0){
  const u=R.__u,RW=arW(R),mid=Math.round((RW-W)/2);
  const cut=(x,y0,y1)=>{if(y1>y0)c.drawImage(R,x*u,y0*u,W*u,(y1-y0)*u,0,y0,W,y1-y0);};
  if(W>RW){c.drawImage(R,0,0,R.width,H*u,0,0,W,H);return;}
  cut(mid,0,cy);cut(off,cy,fy);cut(mid,fy,H);
}
function xaHall(o,b,f,r,open,I){
  const W=o.W,pk=mkShowPk(r),R=I.hall,RW=arW(R);
  // 遠景：一張到底，不鏡射；畫面窄的時候每天看到的那一段不一樣
  const off=Math.round(r()*Math.max(0,RW-W));xaPlateBg(b,R,W,o.H,off,74);
  // 今天來的攤商：洗牌，挑幾攤
  const all=XA_BOOTH.filter(q=>I[q.w]&&I[q.c]);for(let i=all.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[all[i],all[j]]=[all[j],all[i]];}
  const n=Math.max(2,Math.min(all.length,Math.round(W/100))),L=all.slice(0,n),used=new Set(),info=I.info;
  // 每一攤帶一件自己的東西站在旁邊；放不下的先拿掉
  const bl=L.map(q=>{const p=I[q.by]&&!used.has(q.by)?q.by:null;if(p)used.add(p);return{q,p,w:arW(I[q.w])};});
  const need=()=>bl.reduce((a,c)=>a+c.w+(c.p?arW(I[c.p])+2:0),0)+(info?arW(info)+4:0)+6*n;
  for(let i=n-1;i>=0&&need()>W;i--)bl[i].p=null;
  const FB=80,CB=84,gap=(W-need()+6*n)/(n+1);let x=0;
  // 入口在左邊：進門先看到場地圖
  if(info){const w=arW(info);haPool(b,3+w/2,FB+3,w/2+2,2,'12,16,24',.3);xaStand(b,info,3+w/2,FB+4);x=w+4;}
  bl.forEach(({q,p,w:ww},i)=>{
    x+=gap*(info&&i===0?.7:1);
    const w=I[q.w],cx=x+ww*(q.m||.5),top=FB-arH(w);
    haPool(b,x+ww/2,FB,ww/2+4,3,'12,16,24',.26);xaAt(b,w,x,top);
    if(q.w==='w_oak')XA_OAK.forEach(([fx,fy])=>xaMini(b,pk(),x+fx*ww,top+fy*arH(w)+.5,Math.min(7,.12*ww-1),6,.12));
    if(q.sy<0)for(const d of[-9,9])hR(b,'#4A525E',hq(cx+d-.25),top+q.sy-5,.5,6);   // 高過牆的招牌從屋頂吊下來
    xaPlate(b,q.t,q.b,q.k,cx,top+q.sy);
    haPool(b,cx,FB+5,ww/2,6,XA_LIT,.08);
    const c=I[q.c],cw=arW(c),x0=hq(cx-cw/2),cy=CB-arH(c);
    haPool(f,x0+cw/2,CB,cw/2+3,2.5,'12,16,24',.3);xaAt(f,c,x0,cy);
    if(open){xaSlots(f,pk,q,x0,cw,cy+q.top+.5);if(q.c!=='c_glass')q.put.forEach(([k,s])=>{if(I[k])xaStand(f,I[k],x0+s*cw,cy+q.top+.5);});}
    if(q.c==='c_glass'){f.fillStyle='rgba(214,236,240,.18)';f.fillRect(hq(x0+2),hq(cy+3),hq(cw-4),6);hQL(f,'rgba(255,255,255,.5)',x0+cw*.3,cy+9,x0+cw*.36,cy+3);}
    o.lay.stalls.push({x:x0,w:cw,cx:x0+cw/2,vx:Math.round(cx),vy:Math.round(cy+6)});
    x+=ww;
    if(p){const im=I[p],w2=arW(im);haPool(f,x+2+w2/2,CB+1,w2/2+2,2,'12,16,24',.3);xaStand(f,im,x+2+w2/2,CB+2);x+=w2+2;}
  });
  // 最前面：靠觀眾這邊的休息區，橄欖樹旁邊一張長椅
  if(I.bench&&I.olive){const c=o.lay.front=cvs(W*AR3,o.H*AR3);arCtx(c,AR3);const x2=c.getContext('2d'),w=arW(I.olive),bw=arW(I.bench),tx=W-w/2-2,bx=W-w-bw/2+1;
    haPool(x2,tx,122,w/2,2,'12,16,24',.35);haPool(x2,bx,122,bw/2+1,2,'12,16,24',.35);xaStand(x2,I.olive,tx,122.5);xaStand(x2,I.bench,bx,123);}
  o.outdoor=false;
}
const XA_OAK=[[.16,.37],[.28,.37],[.4,.37],[.71,.43],[.84,.43],[.41,.55],[.55,.55],[.16,.74],[.28,.74],[.4,.74]];   // 橡木牆的層板：擺遊戲的標本
/* ---------- Tucson ----------
   旅館停車場的露天展：帳篷、露營車、貨卡、帆布棚各一種，桌子和擺設也都不同款。欄位意思同 XA_BOOTH。 */
const XA_LOT=[
  {w:'s_canopy',c:'t_door',by:'barrow',t:'MINERALS',m:.483,sy:11,b:'#2F6E5A',k:'#F4F1EA',top:2.6,slot:[.14,.34]},
  {w:'s_van',c:'t_cloth',by:'hats',t:'CRYSTALS',m:.583,sy:.5,b:'#24466E',k:'#F8ECD8',top:2.2,slot:[]},
  {w:'s_truck',c:'t_drum',by:'pallet',t:'ROUGH ROCK',m:.237,sy:1.5,b:'#6A3E22',k:'#F4E6C8',top:2.5,slot:[]},
  {w:'s_canvas',c:'t_glass',by:'geode',t:'GEODES',sy:8,b:'#5A3E78',k:'#F4F1EA',top:8,slot:[.16,.39,.61,.84],gh:5.5},
  {w:null,c:'t_crate',by:'chair',t:'FOSSILS',top:2.6,slot:[.4,.6]},
  {w:null,c:'t_rug',by:'saw',t:'AGATE',top:0,slot:[]}
];
function xaTent(o,b,f,r,open,I){
  const W=o.W,pk=mkShowPk(r),R=I.lot,RW=arW(R),sun='40,26,40';
  const off=Math.round(r()*Math.max(0,RW-W));xaPlateBg(b,R,W,o.H,off,75);
  const mix=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  // 有棚子的攤位，中間夾一攤露天的；每一攤帶一件自己的東西（賣晶洞的放晶洞、切瑪瑙的放切石機、貨卡旁邊是剛卸下來的原石）
  const big=mix(XA_LOT.filter(q=>q.w)),small=mix(XA_LOT.filter(q=>!q.w)),wOf=q=>(q.w?arW(I[q.w]):arW(I[q.c])+arW(I.sign)+1)+arW(I[q.by])+2,L=[];let sum=0;
  for(const q of[big[0],small[0],big[1],big[2],small[1],big[3]]){if(sum+wOf(q)+5*(L.length+2)>W)continue;L.push(q);sum+=wOf(q);}
  const n=L.length,gap=(W-sum)/(n+1),FB=81,CB=85;let x=0;
  L.forEach(q=>{
    x+=gap;const c=I[q.c],cw=arW(c),cy=CB-arH(c);let x0,ww;
    if(q.w){const w=I[q.w];ww=arW(w);const cx=x+ww*(q.m||.5),top=FB-arH(w);x0=hq(cx-cw/2);haPool(b,x+ww/2,FB,ww/2+5,3.5,sun,.3);xaAt(b,w,x,top);xaPlate(b,q.t,q.b,q.k,cx,top+q.sy);}
    else{const g=I.sign,sw=arW(g);ww=cw+sw+1;x0=hq(x+sw+1);haPool(b,x+sw/2,FB,5,1.5,sun,.28);xaStand(b,g,x+sw/2,FB);xaMid(b,hallText(q.t,'#3A2616',12),x+sw/2,FB-arH(g)+12,.5);}
    haPool(f,x0+cw/2,CB,cw/2+3,2.5,sun,.32);xaAt(f,c,x0,cy);
    if(open)xaSlots(f,pk,q,x0,cw,cy+q.top+.5);
    if(q.c==='t_glass'){f.fillStyle='rgba(226,240,240,.16)';f.fillRect(hq(x0+2),hq(cy+3),hq(cw-4),5);hQL(f,'rgba(255,255,255,.5)',x0+cw*.3,cy+8,x0+cw*.37,cy+3);}
    o.lay.stalls.push({x:x0,w:cw,cx:x0+cw/2,vx:Math.round(x0+cw/2),vy:q.c==='t_rug'?75:Math.round(cy+6),floor:q.c==='t_rug'});
    x+=ww;const p=I[q.by],pw=arW(p);haPool(f,x+2+pw/2,CB+1,pw/2+2,2,sun,.32);xaStand(f,p,x+2+pw/2,CB+2);x+=pw+2;
  });
  // 最前面：停車場邊的仙人掌盆
  {const c=o.lay.front=cvs(W*AR3,o.H*AR3);arCtx(c,AR3);const x2=c.getContext('2d'),q=I.cactus,w=arW(q);haPool(x2,W-w/2-4,122,w/2+2,2,sun,.35);xaStand(x2,q,W-w/2-4,123);}
  o.outdoor=true;
}
/* ---------- 四種店 ----------
   店裡分三區：門口（順手拿的、進門放的）、陳列（一對同款的主櫃，旁邊是各有用途的單件）、櫃台（結帳、窗光、收銀機）。
   row：陳列區由左到右 [圖, 優先順序]，數字小的先放，寬度不夠就不放後面的；順序固定，相關的東西排在一起（壁爐旁是小圓桌、石板架旁是劈石台）。
   above：矮的東西上面的牆掛什麼。最值錢的標本裝框掛在櫃台旁邊，老闆看得到的地方。
   cell：放遊戲標本的格子 [左, 右, 頂, 站的線]，是圖上的像素，標本照格子縮（xaCell）；沒寫的櫃子，圖裡已經有礦物。
   sight 窗在背景的左右（單位）；win 門的玻璃，關店時只有這裡是亮的；pipe 爐子的煙囪接到天花板；mat 放在櫃台左邊地上的明信片架。 */
const XA_STORE={
  us:{k:'store-us',rug:'us',cy:13,col:'#7A5230',trim:'#6A4628',sight:[338,394],cell:{a:[[5,33,7,16],[5,33,18,27],[5,33,29,38],[5,33,40,48.5]],c:[[6,16,9,16],[21,31,9,16],[6,16,18,25],[21,31,18,25],[6,16,27,34],[21,31,27,34],[6,16,36,42.5],[21,31,36,42.5]]},
    glass:[4,8,3],win:[[.147,.134,.431,.695],[.56,.134,.85,.695]],row:[['gum',3],['d',5],['c',1],['c',1],['stove',4],['b',2],['barrel',2],['ladder',8],['a',6],['easel',7]],above:{easel:'map'},mat:'cards',front:'crates',pipe:'stove'},
  uk:{k:'store-uk',bar:{a:[[9,9,16],[9,17,24],[9,25,32],[9,33,40],[9,41,47],[21,9,16],[21,17,24],[21,25,32],[21,33,40],[21,41,47]]},rug:'uk',cy:13,col:'#2F5E68',trim:'#3E5A6A',sight:[306,365],cell:{a:[[6,14,9,16],[18,26,9,16],[6,14,17,24],[18,26,17,24],[6,14,25,32],[18,26,25,32],[6,14,33,40],[18,26,33,40],[6,14,41,47],[18,26,41,47]],b:[[7,17,10,19],[4,20,21,30],[3,20,32,40.5],[4,19,42,50.5]]},
    glass:[4,9,2],win:[[.093,.083,.435,.7],[.56,.083,.9,.7]],row:[['umb',1],['boots',4],['a',1],['a',1],['c',5],['table',4],['fire',2],['b',3],['pot',3],['d',7]],above:{umb:'mirror',fire:'pic'},front:null},
  de:{k:'store-de',rug:'de',cy:15,col:'#3E5236',trim:'#4A5A3A',sight:[279,366],cell:{a:[[8,17,10,17],[21,31,10,17],[8,17,19,27],[21,31,19,27],[8,17,30,38],[21,31,30,38],[8,17,40,46],[21,31,40,46]],b:[[4,30,8,14.5],[4,30,16,22.5],[4,30,24,30.5]]},
    glass:[4,9,2],win:[[.15,.085,.905,.195],[.144,.29,.44,.69],[.555,.29,.845,.69]],row:[['milk',3],['a',1],['a',1],['b',5],['stove',4],['c',2],['block',2],['barrow',6],['flower',6],['d',7]],above:{milk:'sticks',barrow:'pic'},mat:'cards',front:null,pipe:'stove'},
  ma:{k:'store-ma',rug:'ma',cy:13,col:'#8A4A2A',trim:'#7A4A2C',sight:[326,372],cell:{a:[[9,23,12,20],[8,24,22,30],[8,24,32,40],[8,24,42,50]],b:[[5,13,9,24],[16,21,7,14],[16,21,17,24],[5,21,28,35],[5,21,38,45]]},
    glass:[4,8,3],win:[[.13,.11,.87,.985]],row:[['jar',5],['d',7],['a',1],['a',1],['chest',2],['b',4],['c',3],['wheel',5],['bask',5],['carpets',6],['teat',1]],above:{chest:'carpet'},front:null,hang:'lant'}
};
const xaStoreCfg=()=>XA_STORE[S.region]||XA_STORE.us;
// 地毯：不是貼圖，照地板的透視一塊一塊畫（中景的粗細）。兩側的邊和地磚的縫收到同一個消失點 (vx, 20)，越靠近看越寬；
// 地磚量出來的比例：高度差 1/Y 每 .00123 是一塊磚深，寬 .27Y 是一塊磚寬。花紋用「地毯深度＝1」的座標算，寬窄螢幕花紋大小都一樣
const XA_RUG={
  us:{w:.4,y:[97,114],c:['#4B352A','#7E5340','#B79E78','#5F6B62','#94704E'],step:20,gap:1.4,f:(x,y,c)=>{const d=Math.abs(x)*.8+Math.abs(y);return d<.06?c[2]:d<.13?c[1]:d<.17?c[2]:d<.26?c[3]:d<.29?c[4]:null;},side:(x,y,c)=>{const d=x*.8+(.36-Math.abs(y));return d<.17?c[4]:d<.2?c[2]:null;}},
  uk:{w:.6,y:[94,119.5],c:['#3B3A45','#7D4A48','#C9B48C','#4C5F70','#A88A62'],step:40,gap:1.5,f:(x,y,c)=>{const d=Math.hypot(x*.7,y);return d<.05?c[2]:d<.12?c[1]:d<.15?c[2]:d<.24?(Math.cos(Math.atan2(y,x*.7)*8)>.1?c[4]:c[3]):d<.27?c[2]:null;},side:(x,y,c)=>{const d=Math.hypot(x*.7,.36-Math.abs(y));return d<.2?c[3]:d<.235?c[2]:null;}},
  de:{w:.4,y:[97,114],c:['#4E3B38','#7C5049','#BFA984','#5C5A50','#97705A'],step:32,gap:.62,f:(x,y,c)=>{const d=Math.abs(x)*.9+Math.abs(y);return d<.05?c[2]:d<.13?c[3]:d<.16?c[2]:d<.22?c[4]:null;},side:(x,y,c)=>{const d=Math.abs(x)*.9+Math.abs(Math.abs(y)-.25);return d<.06?c[4]:null;}},
  ma:{w:.4,y:[97,114],c:['#54352A','#8A5540','#C4A67C','#5F6E72','#A5734E'],step:24,gap:.8,f:(x,y,c)=>{const d=Math.abs(x)*.8+Math.abs(y);return d<.06?c[2]:d<.14?c[3]:d<.17?c[2]:d<.24?c[1]:d<.27?c[4]:null;},side:(x,y,c)=>{const d=Math.abs(x)*.8+Math.abs(Math.abs(y)-.24);return d<.05?c[3]:d<.08?c[2]:null;}}
};
function xaRug(c,key,cx,W,vx){
  const R=XA_RUG[key],w=Math.min(W*R.w,W>300?185*R.w/.6:999),[dk,red,cr,bl,or]=R.c,HZ=20,[y0,y1]=R.y,P=5/6,Y0=y0-HZ,Y1=y1-HZ,D=(1/Y0-1/Y1)/.00123,L=w/(Y1*.27)/D,m0=(cx-vx)/((Y0+Y1)/2)/.27/D;
  const src=c.getImageData(0,0,c.canvas.width,c.canvas.height),ar=c.getTransform().a,sw=c.canvas.width,sd=src.data;
  // 地板的明暗也落在地毯上（窗光照得到的地方亮一點）
  const lum=(x,y)=>{let t=0,n=0;for(const dx of[-4,0,4])for(const dy of[-1.5,1.5]){const X=Math.max(0,Math.min(sw-1,Math.round((x+dx)*ar))),i=(Math.round(Math.min(123,y+dy)*ar)*sw+X)*4;t+=sd[i]*.3+sd[i+1]*.59+sd[i+2]*.11;n++;}return t/n;};
  let avg=0,an=0;for(let x=4;x<sw/ar-4;x+=9)for(let y=y0+2;y<y1;y+=6){avg+=lum(x,y);an++;}avg/=an;
  const n=Math.max(1,Math.round((L-.34)/R.gap)),st=(L-.34)/n,q=v=>(Math.floor(v*R.step)+.5)/R.step;
  const col=(p,v)=>{   // p：-L/2 到 L/2，v：-.5（遠）到 .5（近）
    const a=L/2-Math.abs(p),b=.5-Math.abs(v),e=Math.min(a,b);
    if(a<0)return (Math.floor((v+.5)*28)&1)?null:cr;                                   // 兩頭的流蘇
    if(e<.03)return dk;if(e<.05)return cr;
    if(e<.14){const t=(b<=a?p:v)/.13,z=Math.abs(t-Math.round(t))*2,h=(e-.05)/.09;return h<1-z?or:bl;}   // 三角形花邊
    if(e<.16)return cr;
    const i=Math.max(0,Math.min(n-1,Math.floor((p+(L-.34)/2)/st))),x0=-(L-.34)/2+(i+.5)*st,x=p-x0;
    const g=R.f(q(x),q(v),R.c);if(g)return g;
    const xs=st/2-Math.abs(x);return R.side(q(xs),q(v),R.c)||red;};
  const X0=Math.floor((cx-w*.75-30)/P)*P,N=Math.ceil((w*1.5+60)/P),M=Math.ceil((y1-y0)/P),t=cvs(N,M+1),g=t.getContext('2d');   // 一塊先畫成一個像素，再跟其他中間層的東西一樣放大
  haPool(c,vx+m0*D*.27*Y1,y1+1,w/2+2,2,'12,8,4',.28);
  const put=(i,j,k)=>{g.fillStyle=k;g.fillRect(i,j,1,1);},at=(i,Y)=>(X0+(i+.5)*P-vx)/(.27*Y)/D-m0;
  for(let j=0;j<M;j++){const y=y0+(j+.5)*P,Y=Math.min(Y1,y-HZ),v=(1/Y0-1/Y)/(1/Y0-1/Y1)-.5;
    for(let i=0;i<N;i++){const p=at(i,Y);if(Math.abs(p)>L/2+.045)continue;const k=col(p,v);if(!k)continue;
      const l=lum(X0+i*P,y)/avg,q=l>1.22?.16:l>1.1?.08:l<.8?-.14:l<.92?-.07:0;put(i,j,q?shade(k,q):k);}}
  for(let i=0;i<N;i++)if(Math.abs(at(i,Y1))<=L/2)put(i,M,shade(dk,-.35));   // 毯子的厚度
  c.drawImage(arCv(t,1/P),X0,y0);
}
function xaStore(o,b,f,r,open,I){
  const W=o.W,H=o.H,C=xaStoreCfg(),M=MARKETS[mkKey()],L=STORE_LOOK[mkKey()]||STORE_LOOK[S.region]||STORE_LOOK.us,FB=85;
  const ids=M.pool.map(q=>q[0]).filter(id=>SPEC[id]&&!SPEC[id].big),pk=()=>ids[Math.floor(r()*ids.length)],best=ids.slice().sort((a,c)=>(SPEC[c].val||0)-(SPEC[a].val||0));
  const pool=(c,cx,y,w)=>haPool(c,cx,y,w/2+2,2,'12,8,4',.26);
  const cu=arW(I.counter),cN=Math.max(1,Math.min(3,Math.round(W*.268/cu))),cw=cu*cN-(cN-1),cx0=hq(W-5-cw),dw=arW(I.door),dc=3+dw/2;
  // 背景一張到底，不鏡射；移到窗戶剛好在櫃台上面的位置
  const RW=arW(I.room),k=Math.max(1,W/RW),sc=(C.sight[0]+C.sight[1])/2,off=Math.max(0,Math.min(RW-W/k,Math.round(sc-(W-5-cw/2)/k)));
  xaPlateBg(b,I.room,W,H,off,84,C.cy);
  const wl=(C.sight[0]-off)*k,wr=(C.sight[1]-off)*k;
  haPool(b,W*.5,40,W*.6,46,'40,32,28',.1);   // 牆往後退一點，櫃子才站得出來
  // 門
  pool(b,dc,FB,dw);xaStand(b,I.door,dc,FB-1);haPool(b,dc,FB+6,dw/2,6,'210,228,240',.05);
  // 陳列區：照優先順序挑放得下的，再照固定的順序排，間距一樣（同款的兩座主櫃靠在一起）
  const mat=C.mat&&I[C.mat],A0=dw+7,A1=cx0-(mat?arW(mat)+4:3),pick2=[];let left=A1-A0;
  C.row.map((q,i)=>[q[0],q[1],i]).sort((a,c)=>a[1]-c[1]||a[2]-c[2]).some(([q,,i])=>{const w=arW(I[q])+4;if(w>left)return true;pick2.push([i,q]);left-=w;return false;});
  const row=pick2.sort((a,c)=>a[0]-c[0]).map(q=>q[1]),pair=row.filter((q,i)=>i&&q===row[i-1]).length,gap=4+(left-4+pair*3)/Math.max(1,row.length+1-pair);let x=A0-2,tallR=A0;const ups=[];
  const frame=(c,y)=>{const fx=hq(c-11);sQ(b,shade(C.trim,-.45),fx-.5,y-11.5,23,23);sQ(b,C.trim,fx,y-11,22,22);sQ(b,shade(C.trim,.25),fx,y-11,22,.5);sQ(b,shade(C.trim,-.3),fx+2,y-9,18,18);sQ(b,'#E9E2D0',fx+2.5,y-8.5,17,17);xaMid(b,specFit(best[0],13,13),fx+11,y);};
  const sx=(A0+A1)/2,sw=xaInk(hallText(L.sign,'#F4F1EA',12)).w/2+8;
  row.forEach((q,i)=>{const im=C.bar&&C.bar[q]?xaClear(I,q,C.bar[q]):I[q],w=arW(im),h=arH(im),y=h>=34?FB:FB+2;x+=i&&q===row[i-1]?1:gap;const X=hq(x),Y=hq(y-h),c=X+w/2;
    if(C.pipe===q){const px=hq(c-1.5);hR(b,'#2E2E34',px,11,3,Y-10);hR(b,'#4A4A52',px+.5,11,.5,Y-10);}
    const up=C.above[q];if(up){const uh=arH(I[up]),uy=Math.max(Math.abs(c-sx)<sw+12?28+uh/2:0,Math.min(44,Y-4-uh/2));if(uy+uh/2<Y)ups.push([I[up],c,uy]);}
    pool(b,c,y,w);xaAt(b,im,X,Y);
    (C.cell[q]||[]).forEach(k=>xaCell(b,pk,X,Y,im.__u,k,C.dim||.12));
    if(h>=34)haPool(b,c,FB+5,w/2,5,XA_LIT,.08);
    x+=w;if(h>=34)tallR=x;});
  const fc=best[0]&&wl-2-tallR>=27?(tallR+wl-1)/2:null;if(fc!==null)frame(fc,44);
  ups.forEach(([i,c,y])=>{if(fc===null||Math.abs(c-fc)>13+arW(i)/2)xaMid(b,i,c,y);});   // 不跟裝框的標本擠在一起
  // 招牌，吊在陳列區正上方
  const [bx,bw]=xaBoard(b,L.sign,C.col,sx,13);
  for(const q of[bx+4,bx+bw-5])for(let y=3;y<13;y+=2)hR(b,y%4===1?'#4A4640':'#6A645C',q,y,1,1.5);
  // 窗和牆角的中間：燈
  {const q=I[C.hang||'lamp'],w=arW(q),lx=(wr+W)/2;if(W-wr>=w+1){haPool(b,lx,C.hang?30:38,14,14,XA_LIT,.1);if(C.hang)xaAt(b,q,lx-w/2,9);else xaMid(b,q,lx,41);}}
  // 櫃台：玻璃檯面裡放標本，右邊收銀機、左邊明信片
  const ch=arH(I.counter),cy=88-ch,cI=xaCase(I,C.glass),gu=cI.__u,gT=cy+C.glass[0]/gu,gB=cy+(C.glass[1]+C.glass[2])/gu;haPool(f,cx0+cw/2,88,cw/2+3,2.5,'12,8,4',.3);
  for(let q=0;q<cN;q++){const X=cx0+q*(cu-1),m=cI.width/2;xaAt(f,cI,X,cy);for(const[a,z]of[[3.5,m-1],[m+1,cI.width-3.5]])xaRow(f,pk,X+a/gu,X+z/gu,gB-.5,3,gB-gT-1,.06);}
  f.fillStyle='rgba(214,236,240,.16)';f.fillRect(cx0+3,hq(gT),cw-6,hq(gB-gT));for(let q=cx0+8;q<cx0+cw-10;q+=22)hQL(f,'rgba(255,255,255,.4)',q,gT+1.5,q+2,gT-.5);   // 反光只留在玻璃上緣，不劃過標本
 
  const tx=cx0+cw-4-arW(I.till)/2;xaStand(f,I.till,tx,cy+3);if(mat){pool(b,cx0-2-arW(mat)/2,87,arW(mat));xaStand(b,mat,cx0-2-arW(mat)/2,87);}else if(I.cards)xaStand(f,I.cards,cx0+3+arW(I.cards)/2,cy+2.5);
  // 地毯；最前面靠觀眾這邊的擺設
  xaRug(b,C.rug,W/2,W,W/2);   // 放在畫面正中間，左右對稱
  if(C.front&&I[C.front]&&open){const c=o.lay.front=cvs(W*AR3,H*AR3);arCtx(c,AR3);const x2=c.getContext('2d'),q=I[C.front],w=arW(q);haPool(x2,W-w/2-4,122,w/2+2,2,'12,8,4',.3);xaStand(x2,q,W-w/2-4,123);}
  o.lay.stalls.push({x:cx0,w:cw,cx:cx0+cw/2,vx:Math.round(cx0+cw/2),vy:Math.round(cy+6)});
  o.lay.shelf={x0:A0+4,x1:cx0-10};o.lay.door=dc;
  if(!open){
    // 燈關著：整間暗下來，只有門外是亮的；門上掛休息的牌子
    f.fillStyle='rgba(16,20,28,.46)';f.fillRect(0,0,W,H);
    const dh=arH(I.door),dx=hq(dc-dw/2),dy=hq(FB-1-dh);for(const[a,t,z,u]of C.win){const x=hq(dx+a*dw),y=hq(dy+t*dh),w=hq((z-a)*dw),h=hq((u-t)*dh);f.drawImage(o.bg,x*AR3,y*AR3,w*AR3,h*AR3,x,y,w,h);}
    xaPlate(f,{de:'GESCHLOSSEN',ma:'FERMÉ'}[S.region]||'CLOSED','#8E2F2F','#F4F1EA',dc,56);
  }
  o.outdoor=false;
}
