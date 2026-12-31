/* ================= 寶石公園（Wei 2026/12/31） =================
   照日本的挖寶設施做（SAGASO 的沙漠、河川、遺跡、暗洞，Stone Hunter 的黑暗礦坑，博石館的鑰匙換獎）：付門票挑一區挖，挖到的都能帶走。
   東部開放以後從「移動」去，當天來回，不去也沒關係。機票一天付一次，一天最多挖三場。每一區的找法不一樣：
     河川：挖過的地方水會混濁，等清了才看得到、撿得起來；砂被水沖回來得快。偶爾有閃光。
     沙漠：只能鏟 Z.shov 下。每隔幾秒吹一陣風，埋著的東西會露出一角，記住位置再下鏟。
     遺跡：不限時間，但只能掀 PK_LIFT 塊石板。掀開的空格寫數字，就是旁邊八塊裡有幾枚金幣（跟踩地雷一樣，沒有就空白）。
     洞窟：只看得到燈照的地方。螢石被燈照過，暗下來還會亮一下子，記住位置再去挖。
   砂是一張高低圖 h：手指拖過去把砂撥開。東西埋在 l 這麼高的地方，砂比它低就露出來，露出七成才撿得起來。
   石頭的用途（Wei：「石頭可以幹嘛」）：收進標本盒，一格收滿就換一塊那種礦物的標本。
   金幣拿去轉珠（pkSpin），獎全是礦物，沒有保底；鑽石很難抽（Wei：「大獎有這麼好抽嗎」）。鑰匙很少見，直接換一支大水晶。
   S.pk：day 哪一天去的、n 那天挖了幾場、c 還沒用的金幣、g 標本盒六格各收了幾顆。 */
const PK_AIR=7000,PK_FEE=170,PK_MAX=3,PK_LIFT=8,PKW=200,PKH=170,PK_TOP=52,PK_Y0=66,PK_Y1=143,PK_SY=56;   // 砂從 PK_TOP 往下；前景的石頭會蓋住最下面，東西只埋在 Y0 到 Y1；石板從 SY 開始排
// 標本盒的六格：哪一種標本、要幾顆才換一塊、砂裡出現的比例（螢石只在洞窟）
const PK_ST=[['rose_qz',8,.27],['agate',8,.27],['aventurine',8,.22],['amethyst',12,.14],['aquamarine',12,.1],['fluorite',10,0]];
// t 幾秒、shov 幾鏟、coin 金幣幾枚、key 鑰匙的機會、big／sm 大小顆幾顆（大顆算兩顆）、junk 普通石頭、l 埋多深（越小越深）、dig 挖得多快、fill 砂回填多快
const PK_Z=[
  {k:'river',t:45,coin:[0,2],key:.07,big:3,sm:8,junk:13,l:[3,8],dig:.75,fill:.09},
  {k:'desert',t:40,shov:10,coin:[1,2],key:.07,big:4,sm:8,junk:11,l:[2,6],dig:.62,fill:.03},
  {k:'ruin',coin:[3,3],key:.06,big:3,sm:5,junk:0},
  {k:'cave',t:45,coin:[0,1],key:.08,big:2,sm:4,glow:4,junk:10,l:[2.5,7],dig:.6,fill:.03}];
// 轉珠：球的顏色、機會、獎。每次分開算
const PK_BALL=[['#F6F4EC','#C9C4B4',.59,'ore'],['#5C9BE0','#2C5C9C',.25,'hand'],['#62B36A','#2F7440',.13,'amethyst'],['#E0584C','#96281F',.025,'ruby'],['#F2B93B','#8A5A10',.005,'diamond']];
const PK_ORE=['rose_qz','agate','aventurine','garnet'];
const pkToday=()=>!!S.pk&&S.pk.day===S.day,pkLeft=()=>pkToday()?PK_MAX-S.pk.n:PK_MAX,pkCoin=()=>S.pk&&S.pk.c||0;
const pkCost=()=>PK_FEE+(pkToday()?0:PK_AIR);
const pkFull=()=>S.grid.indexOf(null)<0&&S.box.length>=boxCap();
const pkPic={};const pkArt=(k,al='')=>`<img src="${pkPic[k]||(pkPic[k]=GART.park.im[k]?GART.park.im[k].toDataURL():'')}" alt="${al}" class="pk-${k}">`;
function pkRow(){
  const n=pkLeft(),c=pkCost(),home=S.region==='tw',go=n||pkCoin()&&pkToday();
  return `<div class="region"><h3>日本<small>當天來回</small></h3><div class="dest"><div><b>寶石公園</b><p class="pkic">${['b0','b1','b4','b5','skoban','mini'].map(k=>pkArt(k)).join('')}</p></div><button class="btn primary" type="button" data-pk${!home||!go||n&&S.money<c?' disabled':''}>${n?nt(c):pkCoin()?'進場':'明天再來'}</button></div></div>`;
}
function pkMorning(){if(!unl('east')||S.pk||!(S.npcMet||{}).you)return;S.pk={day:0,n:0,c:0};pkNorm();npcQueue('you',['「館長！我去了日本的寶石公園，有河川、沙漠，還有黑黑的山洞可以挖！」','「挖到金幣可以抽獎喔！」'],[{t:'下次也去看看',primary:true}]);}
const pkInt=(v,m)=>Number.isInteger(v)&&v>0?Math.min(m,v):0;
function pkNorm(){const P=S.pk;if(!P)return;const ok=typeof P.day==='number'&&P.n>=0&&P.n<=PK_MAX,g=Array.isArray(P.g)?P.g:[];S.grid.concat(S.box).forEach(t=>{if(t&&t.src==='pk'&&t.st==='ok'&&SPEC[t.id]&&!S.dex[t.id])S.dex[t.id]=1;});S.pk={day:ok?P.day:S.day,n:ok?P.n:0,c:pkInt(P.c,99),g:PK_ST.map((_,k)=>pkInt(g[k],99))};}
const pkGem=(k,big)=>GART.park.im[(big?'b':'g')+k],pkKey=()=>GART.park.im.key,pkKoban=()=>GART.park.im.koban;
const pkStoneC=[];
function pkStone(k){   // 普通石頭，撿不起來
  if(pkStoneC[k])return pkStoneC[k];const w=[9,11,8,12][k],h=[7,8,7,9][k],c=cvs(w,h),x=c.getContext('2d'),[a,b,d]=[['#B5AC9C','#8E8576','#5C5548'],['#A7A7A2','#7E7F7C','#4E504F'],['#B79C7C','#8E7355','#5B4732'],['#9C9A94','#75736E','#494843']][k];
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const f=(p,q)=>((p-(w-1)/2)/(w/2))**2+((q-(h-1)/2)/(h/2))**2*(1+.25*Math.sin(p+k));if(f(i,j)>1)continue;const e=f(i+1,j)>1||f(i-1,j)>1||f(i,j+1)>1||f(i,j-1)>1;x.fillStyle=e?d:j<h*.4&&i<w*.65?a:b;x.fillRect(i,j,1,1);}
  return pkStoneC[k]=c;
}
/* ---------- 一場 ---------- */
let PK=null;
function pkOpen(){
  if(!unl('east')||S.region!=='tw'||!GART.park.ok||!pkLeft()&&!(pkToday()&&pkCoin())||pkLeft()&&S.money<pkCost()){sfx.deny();return;}
  if(!pkToday()){S.money-=PK_AIR;S.pk=Object.assign({},S.pk,{day:S.day,n:0});}pkNorm();
  closeModal(E.travelModal);PK={ph:'map',z:0,clk:0,last:0,disc:[]};pkUI();openModal(E.pkModal);hud(now());save();requestAnimationFrame(pkLoop);
}
const pkZ=()=>PK_Z[PK.z];
const pkKind=()=>{let r=rnd();for(let k=0;k<5;k++)if((r-=PK_ST[k][2])<0)return k;return 0;};
function pkBed(){
  const Z=pkZ(),n=PKW*PKH,h=new Float32Array(n),tx=new Float32Array(n),a=rnd()*9,b=rnd()*9,cave=Z.k==='cave',des=Z.k==='desert';
  for(let y=PK_TOP;y<PKH;y++)for(let x=0;x<PKW;x++){const i=y*PKW+x;tx[i]=cave?(rnd()<.14?(rnd()<.5?-12:10):0):rnd()<.09?(rnd()<.5?-12:10):0;h[i]=16+(des?1.7*Math.sin(y/3.4+Math.sin(x/17+a)*2.2+x/40):1.1*Math.sin(x/9+a+Math.sin(y/14)*1.6)+.8*Math.sin(y/7+x/23+b));}
  const it=[],data=im=>im.getContext('2d').getImageData(0,0,im.width,im.height).data,sl=[];
  Object.assign(PK,{h,tx,it,sl,t:Z.t||0,shov:Z.shov||0,sc:null,lift:PK_LIFT,g0:S.pk.g.slice(),cnt:PK_ST.map(()=>0),sum:0,key:0,coin:0,got:null,win:[],ft:0,fly:[],pop:[],gl:null,glT:1.5,pt:null,dn:false,end:0,sim:0,img:null,mud:new Float32Array(n),gust:0,gustT:1.2,lamp:[PKW/2,105]});
  const all=[];for(let k=rint(...Z.coin);k>0;k--)all.push([pkKoban(),{coin:1}]);if(rnd()<Z.key)all.push([pkKey(),{key:1}]);
  for(let k=0;k<Z.big+Z.sm;k++){const c=pkKind(),B=k<Z.big;all.push([pkGem(c,B),{c,v:B?2:1}]);}for(let k=0;k<(Z.glow||0);k++)all.push([pkGem(5,k<2),{c:5,v:k<2?2:1,glow:0}]);
  for(let k=0;k<Z.junk;k++)all.push([pkStone(k%4),{junk:1}]);
  if(Z.k==='ruin'){
    for(let r=0;r<3;r++)for(let c=0;c<8;c++)sl.push({x:c*25,y:PK_SY+r*26,hp:2,im:rint(0,2),q:null,n:0,lit:0});
    const free=sl.map((_,k)=>k);all.forEach(([im,o])=>{const k=free.splice(rint(0,free.length-1),1)[0],s=sl[k];it.push(s.q=Object.assign({im,d:data(im),w:im.width,h:im.height,x:s.x+(25-im.width>>1),y:s.y+(26-im.height>>1),l:0,got:0},o));});
    sl.forEach(s=>s.n=pkNear(s).filter(o=>o.q&&o.q.coin).length);return;
  }
  all.forEach(([im,o])=>{for(let t=0;t<200;t++){const x=rint(6,PKW-im.width-6),y=rint(PK_Y0,PK_Y1-im.height);if(it.some(q=>Math.abs(q.x+q.w/2-x-im.width/2)<(q.w+im.width)/2+2&&Math.abs(q.y+q.h/2-y-im.height/2)<(q.h+im.height)/2+2))continue;
    it.push(Object.assign({im,d:data(im),x,y,w:im.width,h:im.height,l:Z.l[0]+rnd()*(Z.l[1]-Z.l[0]),got:0,tip:0},o));return;}});
}
const pkNear=s=>PK.sl.filter(o=>o!==s&&Math.abs(o.x-s.x)<=25&&Math.abs(o.y-s.y)<=26);
function pkGo(){
  if(!PK||PK.ph!=='map'||!pkLeft())return;
  if(pkFull()){sfx.deny();toast('工作台和標本箱都滿了，先清出一些空間。');return;}
  if(S.money<PK_FEE){sfx.deny();return;}
  pkBed();S.money-=PK_FEE;S.pk.n++;PK.ph='dig';sfx.take();pkUI();hud(now());save();
}
const pkRuin=()=>pkZ().k==='ruin';
function pkGet(q){
  q.got=1;PK.fly.push({q,t:0});if(q.key){PK.key=1;sfx.fever();}else if(q.coin){PK.coin++;S.pk.c=Math.min(99,pkCoin()+1);sfx.coin();}else{PK.cnt[q.c]+=q.v;PK.sum+=q.v;S.pk.g[q.c]=Math.min(99,S.pk.g[q.c]+q.v);sfx.ding();}pkUI();
}
// 手指碰到、露出七成、水是清的，才撿得起來
function pkGrab(x,y){
  const h=PK.h;PK.it.forEach(q=>{if(q.got||q.junk||Math.abs(q.x+q.w/2-x)>q.w/2+5||Math.abs(q.y+q.h/2-y)>q.h/2+5||PK.mud[(q.y+(q.h>>1))*PKW+q.x+(q.w>>1)]>.45)return;let n=0,o=0;
    for(let j=0;j<q.h;j++)for(let i=0;i<q.w;i++)if(q.d[(j*q.w+i)*4+3]){n++;if(h[(q.y+j)*PKW+q.x+i]<q.l)o++;}if(o>=n*.7)pkGet(q);});
}
function pkDig(x,y,p){
  const R=9.5,h=PK.h,Z=pkZ(),wet=Z.k==='river';p*=Z.dig/.75;pkGrab(x,y);
  for(let j=Math.max(PK_TOP,y-R-3|0);j<=Math.min(PKH-1,y+R+3|0);j++)for(let i=Math.max(0,x-R-3|0);i<=Math.min(PKW-1,x+R+3|0);i++){const r=(i-x)**2+(j-y)**2,d=r/(R*R),k=j*PKW+i;if(d<1)h[k]=Math.max(0,h[k]-p*(1-d*d));if(wet&&r<156)PK.mud[k]=Math.min(1,PK.mud[k]+.34*(1-r/160));}
}
function pkStroke(x,y){const a=PK.pt;if(a){const d=Math.hypot(x-a[0],y-a[1]),n=Math.min(12,Math.floor(d/4));for(let k=1;k<=n;k++)pkDig(a[0]+(x-a[0])*k/n,a[1]+(y-a[1])*k/n,.75);if(!n)return;}PK.pt=PK.lamp=[x,y];}
// 沙漠：一鏟挖一個坑，坑裡的東西直接撿起來
function pkScoop(x,y){
  if(!PK.shov||PK.sc||PK.end||y<PK_TOP)return;PK.shov--;PK.sc={x,y:Math.max(PK_Y0-4,Math.min(PK_Y1+4,y)),t:0,ok:0};sfx.hit();pkUI();
}
function pkScooped(){
  const{x,y}=PK.sc,h=PK.h,R=12;PK.sc.ok=1;for(let j=Math.max(PK_TOP,y-R|0);j<=Math.min(PKH-1,y+R|0);j++)for(let i=Math.max(0,x-R|0);i<=Math.min(PKW-1,x+R|0);i++){const d=((i-x)**2+(j-y)**2*1.25)/(R*R),k=j*PKW+i;if(d<1)h[k]=Math.min(h[k],16*d*d);else if(d<1.4)h[k]=Math.min(19,h[k]+2.4);}
  PK.it.forEach(q=>{if(!q.got&&!q.junk&&Math.hypot(q.x+q.w/2-x,q.y+q.h/2-y)<R)q.wait=.18;});noise(.12,.16,900);if(!PK.shov)PK.end=1.5;
}
// 遺跡：敲兩下掀開一塊
function pkSlab(x,y){
  const s=PK.sl.find(s=>s.hp>0&&x>=s.x&&x<s.x+25&&y>=s.y&&y<s.y+26);if(!s||!PK.lift||PK.end)return;
  if(--s.hp){sfx.hit();return;}
  sfx.brk();PK.lift--;PK.pop.push({x:s.x,y:s.y,t:0});if(s.q)s.q.wait=.35;if(s.n&&!(s.q&&s.q.coin))pkNear(s).forEach(o=>o.lit=.9);if(!PK.lift)PK.end=1.4;pkUI();
}
// 結束：標本盒裡收滿的那一格換成標本；有鑰匙就當場換一支水晶。金幣留著轉珠
const pkGift=(id,a,b,st='ok')=>{const it={t:'spec',id,st,q:rint(a,b),fake:false,comp:false,cert:'real',src:'pk'};if(placeItem(it,null)){PK.disc.push(it);return it;}const g=offer(Object.assign({},it,{st:'ok'}));S.money+=g;return it;};
// 「新發現」等畫面演到那裡才跳出來，不然會先洩漏抽到什麼
function pkShow(){const L=PK.disc;PK.disc=[];L.forEach(checkDiscover);if(L.length)save();}
function pkTrade(){const w=[];PK_ST.forEach(([id,n],k)=>{while(S.pk.g[k]>=n&&!pkFull()){S.pk.g[k]-=n;w.push({k,id,q:pkGift(id,68,92).q});}});return w;}
function pkEnd(){
  PK.it.forEach(q=>{if(q.wait&&!q.got)pkGet(q);});PK.ph='done';PK.end=0;PK.ft=0;PK.dn=false;PK.sc=null;PK.win=pkTrade();
  if(PK.key){PK.got=pkGift('qz_jp',80,94);skXP('eye',1);}
  pkUI();pkAfter();
}
function pkAfter(){hud(now());renderGrid();renderInfo();renderBox();save();}
function pkClose(){if(PK&&PK.ph==='dig')pkEnd();if(PK)pkShow();PK=null;hud(now());save();}
/* ---------- 轉珠 ----------  投一枚金幣就先抽好、給好獎，畫面慢慢演；中途關掉也不會少 */
function pkSpin(){
  if(!PK||PK.ph==='dig'||PK.ph==='gara'&&PK.g&&PK.g.st!=='open'||pkCoin()<1)return;
  if(pkFull()){sfx.deny();toast('工作台和標本箱都滿了，先清出一些空間。');return;}
  S.pk.c--;let r=rnd(),b=0;while(b<PK_BALL.length-1&&(r-=PK_BALL[b][2])>=0)b++;const k=PK_BALL[b][3],g={st:'turn',b,k,a:PK.g?PK.g.a:0,turn:0,auto:0,t:0,id:k,q:0,hs:null,win:[]};
  if(k==='hand'){g.id=null;g.hs=Array.from({length:6},pkKind);g.hs.forEach(c=>S.pk.g[c]=Math.min(99,S.pk.g[c]+1));g.win=pkTrade();}
  else{if(k==='ore')g.id=pick(PK_ORE);g.q=pkGift(g.id,...({ore:[40,75,'raw'],amethyst:[80,94],ruby:[80,94],diamond:[TOPQ,100]})[k]).q;}
  PK.ph='gara';PK.g=g;PK.pt=null;PK.dn=false;sfx.take();pkUI();pkAfter();
}
// 順著時針轉兩圈，球就掉出來
function pkCrank(d){const g=PK.g;if(!g||g.st!=='turn'||d<=0)return;const o=Math.floor(g.a*6/Math.PI);g.a+=d;g.turn+=d;if(Math.floor(g.a*6/Math.PI)!==o)noise(.03,.12,3200);if(g.turn>=Math.PI*4){g.st='drop';g.t=0;pkUI();}}
/* ---------- 介面 ---------- */
const pkIc=id=>ART_ICON[id]?iconCanvas(id,ART_ICON[id][48]?48:32):specArt(SPEC[id].g,SPEC[id].fg,SPEC[id].hi);
// 標本盒：六種石頭各一格，長條滿了就換一塊標本
const pkBoxBar=()=>`<span class="pkbx">${PK_ST.map(([id,n],k)=>`<span role="img" aria-label="${SPEC[id].name} ${S.pk.g[k]}/${n}">${pkArt('b'+k)}<i><b style="width:${Math.min(100,S.pk.g[k]/n*100)}%"></b></i></span>`).join('')}</span>`;
const pkPips=(n,m,al,c='')=>`<span class="pklift${c}" role="img" aria-label="${al}">${Array.from({length:m},(_,k)=>`<i class="${k<n?'on':''}"></i>`).join('')}</span>`;
function pkUI(){
  const ph=PK.ph,d=ph==='dig',o=ph==='done',n=pkLeft(),c=pkCoin(),Z=pkZ(),used=PK_MAX-n-(d||o?1:0),g=PK.g;
  E.pkPips.innerHTML=Array.from({length:PK_MAX},(_,k)=>`<i class="${k<used?'on':k===used?'now':''}"></i>`).join('');
  const coins=`<span class="aur${c?'':' off'}">${pkArt('skoban','金幣')}${c}</span>`,mx=PK.it?PK.it.filter(q=>q.coin).length:0;
  E.pkInfo.innerHTML=ph==='gara'&&g.st==='open'&&g.id?`<b>${SPEC[g.id].name}</b><span class="num${g.q>=TOPQ?' top':''}">品相 ${g.q}</span>`:
    !d?pkBoxBar()+coins:
    pkRuin()?`${pkPips(PK.lift,PK_LIFT,`還能掀 ${PK.lift} 塊`)}<span class="pkco" role="img" aria-label="金幣 ${PK.coin}/${mx}">${Array.from({length:mx},(_,k)=>`<i class="${k<PK.coin?'':'off'}">${pkArt('skoban')}</i>`).join('')}</span>`:
    `<span class="pkt"><i></i></span>${Z.shov?pkPips(PK.shov,Z.shov,`還能鏟 ${PK.shov} 下`,' sv'):''}<span class="aur">${pkArt('b0')}${PK.sum}</span>${coins}`;
  if(d&&PK.key)E.pkInfo.insertAdjacentHTML('beforeend',`<span class="aur">${uic('key','鑰匙')}</span>`);
  const spin=c&&!d?`<button class="btn wide pkspin" type="button" data-pkspin aria-label="轉珠，還有 ${c} 枚">${pkArt('mini')}<b>抽獎</b><small>${pkArt('skoban')}×${c}</small></button>`:'';
  E.pkActs.innerHTML=d?'':ph==='gara'?(g.st==='open'?`<button class="btn wide" type="button" data-pkmap>${n?'回園區':'離開'}</button>${spin.replace('btn wide','btn primary wide')}`:`<button class="btn primary wide" type="button" data-pkturn${g.st==='turn'&&!g.auto?'':' disabled'}>${uic('turn')} 轉</button>`):
    `${spin}<button class="btn primary wide" type="button"${o?(n?' data-pkmap>回園區':' data-close>離開'):n?`${S.money<PK_FEE?' disabled':''} data-pkgo>開始 <small>${nt(PK_FEE)}</small>`:' data-close>離開'}</button>`;
}
function pkMap(){if(!PK||PK.ph==='dig')return;pkShow();if(!pkLeft()&&PK.ph==='gara'&&!pkCoin()){closeModal(E.pkModal);return;}PK.ph='map';PK.g=null;pkUI();}
function pkLoop(t){
  if(!PK)return;if(E.pkModal.hidden){pkClose();return;}
  const dt=Math.min(.1,PK.last?(t-PK.last)/1000:0);PK.last=t;
  if(!dayOpen&&!S.pausedAt){PK.clk+=dt;pkStep(dt);}
  if(PK)pkDraw();requestAnimationFrame(pkLoop);
}
function pkStep(dt){
  if(PK.ph==='gara'){const g=PK.g;if(g.st==='turn'&&g.auto)pkCrank(dt*7);else if(g.st==='drop'&&(g.t+=dt)>1.05){g.st='open';g.t=0;(g.b>2?sfx.fever:sfx.find)();pkShow();pkUI();}else if(g.st==='open')g.t+=dt;return;}
  if(PK.fly)PK.fly=PK.fly.filter(f=>(f.t+=dt*2.2)<1);if(PK.ph==='done'){const o=PK.ft;PK.ft+=dt;const N=PK.sum/12;if(PK.ft<N&&Math.floor(o*6)!==Math.floor(PK.ft*6))sfx.take();if(o<N+.3&&PK.ft>=N+.3){if(PK.win.length)sfx.find();pkShow();}return;}if(PK.ph!=='dig')return;
  PK.pop=PK.pop.filter(p=>(p.t+=dt*2.4)<1);PK.sl.forEach(s=>{if(s.lit>0)s.lit-=dt;});
  PK.it.forEach(q=>{if(q.wait&&!q.got&&(q.wait-=dt)<=0){q.wait=0;pkGet(q);}});if(PK.end&&(PK.end-=dt)<=0){pkEnd();return;}if(pkRuin())return;
  const Z=pkZ(),h=PK.h,mud=PK.mud;if(PK.sc){PK.sc.t+=dt*3;if(PK.sc.t>.45&&!PK.sc.ok)pkScooped();if(PK.sc.t>=1)PK.sc=null;}
  if(!PK.end)PK.t-=dt;if(PK.dn&&PK.pt&&!Z.shov)pkDig(PK.pt[0],PK.pt[1],dt*9);
  PK.sim+=dt;if(PK.sim>.12&&!Z.shov){PK.sim=0;const wet=Z.k==='river';for(let y=PK_TOP+1;y<PKH-1;y++)for(let x=1;x<PKW-1;x++){const i=y*PKW+x,m=(h[i-1]*1.6+h[i+1]*.8+h[i-PKW]*.8+h[i+PKW]*.8)/4;if(m>h[i])h[i]+=(m-h[i])*Z.fill;if(wet&&mud[i]>0)mud[i]=Math.max(0,mud[i]-.09);}}
  if(Z.k==='river'){if((PK.glT-=dt)<0){const L=PK.it.filter(q=>!q.got&&!q.junk);PK.glT=1.6+rnd()*1.4;if(L.length)PK.gl={q:pick(L),t:.5};}if(PK.gl&&(PK.gl.t-=dt)<0)PK.gl=null;}
  if(Z.k==='desert'){
    PK.it.forEach(q=>{if(q.tip>0)q.tip-=dt;});
    if(PK.gust>0){const a=PK.gust;PK.gust-=dt/1.3;const x0=(1-a)*PKW*1.1,x1=(1-PK.gust)*PKW*1.1;PK.it.forEach(q=>{if(!q.got&&q.x>=x0&&q.x<x1&&rnd()<.4)q.tip=1.3;});}
    else if((PK.gustT-=dt)<0){PK.gustT=3;PK.gust=1;noise(.9,.1,700);}
  }
  if(Z.k==='cave'){const[a,b]=PK.lamp;PK.it.forEach(q=>{if(q.glow===undefined||q.got)return;const d=Math.hypot(q.x+q.w/2-a,q.y+q.h/2-b);if(d<20)q.glow=3;else q.glow=Math.max(0,q.glow-dt);});}
  const b=E.pkInfo.querySelector('.pkt i');if(b){b.style.width=Math.max(0,PK.t/Z.t*100)+'%';b.classList.toggle('lo',PK.t<8);}
  if(PK.t<=0&&!PK.end)pkEnd();
}
