/* ================= 寶石公園（Wei 2026/12/31） =================
   照日本的挖寶設施做（SAGASO 的沙漠、河川、遺跡、暗洞，Stone Hunter 的黑暗礦坑，博石館的鑰匙換獎）：付門票挑一區挖，挖到的都能帶走。
   東部開放以後從「移動」去，當天來回，不去也沒關係。機票一天付一次，一天最多挖三場。
   Wei 說石頭太好找、區域太少，所以每一區的找法不一樣：
     河川：挖過的地方水會混濁，等清了才看得到、撿得起來；砂被水沖回來得快。偶爾有閃光。
     沙漠：沒有閃光。每隔幾秒吹一陣風，埋著的東西會露出一角，坑也會被填掉。
     遺跡：不限時間，但只能掀 PK_LIFT 塊石板。掀開會亮燈，燈數是旁邊八塊裡有幾枚金幣。
     洞窟：只看得到燈照的地方。會發光的寶石被燈照過，暗下來還會亮一下子，記住位置再去挖。
   砂是一張高低圖 h：手指拖過去把砂撥開。東西埋在 l 這麼高的地方，砂比它低就露出來，露出七成才撿得起來。
   金幣拿去轉珠（pkSpin），每種顏色的球一種獎，沒有槓龜；鑰匙很少見，直接換一支大水晶。
   S.pk：day 哪一天去的、n 那天挖了幾場、c 還沒用的金幣。 */
const PK_AIR=7000,PK_FEE=170,PK_MAX=3,PK_T=45,PK_PAY=35,PK_LIFT=10,PKW=200,PKH=150,PK_TOP=8,PK_BOT=142,PK_Y0=38,PK_Y1=114;   // 上下的岸會蓋住一點砂，東西只埋在 Y0 到 Y1
// coin 金幣幾枚、key 鑰匙的機會、big／sm 大小寶石幾顆、junk 普通石頭幾顆、l 埋多深（越小越深）、dig 挖得多快、fill 砂回填多快、at 地圖上的範圍
const PK_Z=[
  {k:'river',coin:[1,2],key:.12,big:3,sm:9,junk:13,l:[3,8],dig:.75,fill:.09,at:[4,3,92,69]},
  {k:'desert',coin:[1,2],key:.14,big:5,sm:7,junk:12,l:[2,6],dig:.62,fill:.03,at:[108,3,92,69]},
  {k:'ruin',coin:[4,4],key:.1,big:3,sm:5,junk:0,at:[4,80,92,67]},
  {k:'cave',coin:[1,1],key:.16,big:3,sm:4,glow:4,junk:10,l:[2.5,7],dig:.6,fill:.03,at:[108,78,92,69]}];
const PK_COL=[['#F4F8FA','#C2D4DE','#7C95A5'],['#C79AE8','#8C5CB8','#4F2F72'],['#F8C2CE','#DC8A9E','#93506A'],['#F4B26A','#CB7430','#7A3C18'],['#A8DDAE','#5BA56C','#2C623F'],['#A9DCEB','#569FBC','#28596F'],['#D9FFF4','#5FF0D0','#1E8C86']];   // 最後一種是洞窟裡會發光的
// 轉珠：球的顏色、機會、獎。白球最多
const PK_BALL=[['#F6F4EC','#C9C4B4',.46,'ore'],['#5C9BE0','#2C5C9C',.18,'food'],['#62B36A','#2F7440',.13,'glue'],['#F4CF4A','#B58A1C',.1,'cert'],['#A877D6','#66409A',.05,'vis'],['#E0584C','#96281F',.06,'geode'],['#F2B93B','#8A5A10',.02,'qz']];
const PK_ORE=['garnet','chalcedony','dendrite'];
const pkToday=()=>!!S.pk&&S.pk.day===S.day,pkLeft=()=>pkToday()?PK_MAX-S.pk.n:PK_MAX,pkCoin=()=>S.pk&&S.pk.c||0;
const pkCost=()=>PK_FEE+(pkToday()?0:PK_AIR);
const pkFull=()=>S.grid.indexOf(null)<0&&S.box.length>=boxCap();
const pkPic={};const pkArt=(k,al='')=>`<img src="${pkPic[k]||(pkPic[k]=GART.park.im[k]?GART.park.im[k].toDataURL():'')}" alt="${al}" class="pk-${k}">`;
function pkRow(){
  const n=pkLeft(),c=pkCost(),home=S.region==='tw',go=n||pkCoin()&&pkToday();
  return `<div class="region"><h3>日本<small>當天來回</small></h3><div class="dest"><div><b>寶石公園</b><p class="pkic">${[1,2,5].map(pkImg).join('')}${pkArt('skoban')}${pkArt('mini')}</p></div><button class="btn primary" type="button" data-pk${!home||!go||n&&S.money<c?' disabled':''}>${n?nt(c):pkCoin()?'進場':'明天再來'}</button></div></div>`;
}
function pkMorning(){if(!unl('east')||S.pk||!(S.npcMet||{}).you)return;S.pk={day:0,n:0,c:0};npcQueue('you',['「館長！我去了日本的寶石公園，有河川、沙漠，還有黑黑的山洞可以挖！」','「挖到金幣可以抽獎喔！」'],[{t:'下次也去看看',primary:true}]);}
function pkNorm(){const P=S.pk;if(!P)return;const c=Number.isInteger(P.c)&&P.c>0?Math.min(99,P.c):0;if(typeof P.day==='number'&&P.n>=0&&P.n<=PK_MAX)P.c=c;else S.pk={day:S.day,n:0,c};}
/* ---------- 碎寶石和鑰匙的小圖 ---------- */
const pkGemC={};
function pkGem(k,big){
  const id=k+(big?'b':'');if(pkGemC[id])return pkGemC[id];const w=big?13:9,h=big?11:8,c=cvs(w,h),x=c.getContext('2d'),[a,b,d]=PK_COL[k],cx=(w-1)/2,cy=(h-1)/2;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const u=(i-cx)/(w/2),v=(j-cy)/(h/2),r=u*u+v*v;if(r>1)continue;const e=((i+1-cx)/(w/2))**2+v*v>1||((i-1-cx)/(w/2))**2+v*v>1||u*u+((j+1-cy)/(h/2))**2>1||u*u+((j-1-cy)/(h/2))**2>1;
    const s=-u*.6-v;x.fillStyle=e?d:k===3&&Math.round(r*7+u)%2?(s>0?'#FBE0B8':'#A4541F'):s>.35?a:s>-.45?b:d;x.fillRect(i,j,1,1);}
  x.fillStyle='#FFFFFF';x.fillRect(Math.round(cx-w*.2),2,big?2:1,1);return pkGemC[id]=c;
}
const pkImgC=[];const pkImg=k=>`<img src="${pkImgC[k]||(pkImgC[k]=pkGem(k).toDataURL())}" alt="">`;
const pkKey=()=>GART.park.im.key,pkKoban=()=>GART.park.im.koban;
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
  if(!pkToday()){S.money-=PK_AIR;S.pk={day:S.day,n:0,c:pkCoin()};}
  closeModal(E.travelModal);PK={ph:'map',z:0,clk:0,last:0};pkUI();openModal(E.pkModal);hud(now());save();requestAnimationFrame(pkLoop);
}
const pkZ=()=>PK_Z[PK.z];
function pkBed(){
  const Z=pkZ(),n=PKW*PKH,h=new Float32Array(n),tx=new Float32Array(n),a=rnd()*9,b=rnd()*9,cave=Z.k==='cave',des=Z.k==='desert';
  for(let y=0;y<PKH;y++)for(let x=0;x<PKW;x++){const i=y*PKW+x;tx[i]=cave?(rnd()<.2?(rnd()<.5?-15:13):rnd()*10-5):rnd()<.12?(rnd()<.5?-14:12):rnd()*8-4;h[i]=16+(des?1.7*Math.sin(y/3.4+Math.sin(x/17+a)*2.2+x/40):1.1*Math.sin(x/9+a+Math.sin(y/14)*1.6)+.8*Math.sin(y/7+x/23+b));}
  const it=[],data=im=>im.getContext('2d').getImageData(0,0,im.width,im.height).data,sl=[];
  Object.assign(PK,{h,tx,it,sl,t:PK_T,lift:PK_LIFT,cnt:[0,0,0,0,0,0,0],sum:0,key:0,coin:0,got:null,fly:[],pop:[],gl:null,glT:1.5,pt:null,dn:false,sim:0,img:null,mud:new Float32Array(n),gust:0,gustT:4,lamp:[PKW/2,PKH/2]});
  const all=[];for(let k=rint(...Z.coin);k>0;k--)all.push([pkKoban(),{coin:1}]);if(rnd()<Z.key)all.push([pkKey(),{key:1}]);
  for(let k=0;k<Z.big;k++){const c=rint(0,5);all.push([pkGem(c,1),{c,v:3}]);}for(let k=0;k<(Z.glow||0);k++)all.push([pkGem(6,1),{c:6,v:4,glow:0}]);
  for(let k=0;k<Z.sm;k++){const c=rint(0,5);all.push([pkGem(c),{c,v:1}]);}for(let k=0;k<Z.junk;k++)all.push([pkStone(k%4),{junk:1}]);
  if(Z.k==='ruin'){
    for(let r=0;r<3;r++)for(let c=0;c<8;c++)sl.push({x:c*25,y:36+r*26,hp:2,im:rint(0,2),q:null,n:0});
    const free=sl.map((_,k)=>k);all.forEach(([im,o])=>{const k=free.splice(rint(0,free.length-1),1)[0],s=sl[k];it.push(s.q=Object.assign({im,d:data(im),w:im.width,h:im.height,x:s.x+(25-im.width>>1),y:s.y+(26-im.height>>1),l:0,got:0},o));});
    sl.forEach((s,k)=>{const c=k%8,r=k>>3;s.n=sl.filter((o,j)=>j!==k&&Math.abs(j%8-c)<2&&Math.abs((j>>3)-r)<2&&o.q&&o.q.coin).length;});return;
  }
  all.forEach(([im,o])=>{for(let t=0;t<200;t++){const x=rint(5,PKW-im.width-5),y=rint(PK_Y0,PK_Y1-im.height);if(it.some(q=>Math.abs(q.x+q.w/2-x-im.width/2)<(q.w+im.width)/2+2&&Math.abs(q.y+q.h/2-y-im.height/2)<(q.h+im.height)/2+2))continue;
    it.push(Object.assign({im,d:data(im),x,y,w:im.width,h:im.height,l:Z.l[0]+rnd()*(Z.l[1]-Z.l[0]),got:0,tip:0},o));return;}});
}
function pkGo(){
  if(!PK||PK.ph!=='map'||!pkLeft())return;
  if(pkFull()){sfx.deny();toast('工作台和標本箱都滿了，先清出一些空間。');return;}
  if(S.money<PK_FEE){sfx.deny();return;}
  pkBed();S.money-=PK_FEE;S.pk.n++;PK.ph='dig';sfx.take();pkUI();hud(now());save();
}
const pkRuin=()=>pkZ().k==='ruin';
function pkGet(q){
  q.got=1;PK.fly.push({q,t:0});if(q.key){PK.key=1;sfx.fever();}else if(q.coin){PK.coin++;S.pk.c=Math.min(99,pkCoin()+1);sfx.coin();}else{PK.cnt[q.c]+=q.v;PK.sum+=q.v;sfx.ding();}pkUI();
}
// 手指碰到、露出七成、水是清的，才撿得起來
function pkGrab(x,y){
  const h=PK.h;PK.it.forEach(q=>{if(q.got||q.junk||Math.abs(q.x+q.w/2-x)>q.w/2+5||Math.abs(q.y+q.h/2-y)>q.h/2+5||PK.mud[(q.y+(q.h>>1))*PKW+q.x+(q.w>>1)]>.45)return;let n=0,o=0;
    for(let j=0;j<q.h;j++)for(let i=0;i<q.w;i++)if(q.d[(j*q.w+i)*4+3]){n++;if(h[(q.y+j)*PKW+q.x+i]<q.l)o++;}if(o>=n*.7)pkGet(q);});
}
function pkDig(x,y,p){
  const R=9.5,h=PK.h,Z=pkZ(),wet=Z.k==='river';p*=Z.dig/.75;pkGrab(x,y);
  for(let j=Math.max(PK_TOP,y-R-3|0);j<=Math.min(PK_BOT-1,y+R+3|0);j++)for(let i=Math.max(0,x-R-3|0);i<=Math.min(PKW-1,x+R+3|0);i++){const r=(i-x)**2+(j-y)**2,d=r/(R*R),k=j*PKW+i;if(d<1)h[k]=Math.max(0,h[k]-p*(1-d*d));if(wet&&r<156)PK.mud[k]=Math.min(1,PK.mud[k]+.34*(1-r/160));}
}
function pkStroke(x,y){const a=PK.pt;if(a){const d=Math.hypot(x-a[0],y-a[1]),n=Math.min(12,Math.floor(d/4));for(let k=1;k<=n;k++)pkDig(a[0]+(x-a[0])*k/n,a[1]+(y-a[1])*k/n,.75);if(!n)return;}PK.pt=PK.lamp=[x,y];}
// 遺跡：敲兩下掀開一塊
function pkSlab(x,y){
  const s=PK.sl.find(s=>s.hp>0&&x>=s.x&&x<s.x+25&&y>=s.y&&y<s.y+26);if(!s||!PK.lift||PK.end)return;
  if(--s.hp){sfx.hit();return;}
  sfx.brk();PK.lift--;PK.pop.push({x:s.x,y:s.y,t:0});if(s.q)s.q.wait=.35;if(!PK.lift)PK.end=1.4;pkUI();
}
// 結束：碎寶石換成經費；有鑰匙就當場換一支水晶。金幣留著轉珠
const pkGift=(id,a,b)=>{const it={t:'spec',id,st:id==='qz_jp'||id==='amethyst'?'ok':'raw',q:rint(a,b),fake:false,comp:false,cert:'real',src:'pk'};if(placeItem(it,null)){checkDiscover(it);return it;}const g=offer(Object.assign({},it,{st:'ok'}));S.money+=g;return null;};
function pkEnd(){
  PK.it.forEach(q=>{if(q.wait&&!q.got)pkGet(q);});PK.ph='done';PK.end=0;PK.dn=false;PK.gain=PK.sum*PK_PAY;S.money+=PK.gain;S.stats.earned+=PK.gain;
  if(PK.key){PK.got=pkGift('qz_jp',80,94);skXP('eye',1);}
  if(PK.gain)sfx.coin();pkUI();pkAfter();
}
function pkAfter(){hud(now());renderGrid();renderInfo();renderBox();save();}
function pkClose(){if(PK&&PK.ph==='dig')pkEnd();PK=null;hud(now());save();}
/* ---------- 轉珠 ----------  投一枚金幣就先抽好、給好獎，畫面慢慢演；中途關掉也不會少 */
function pkSpin(){
  if(!PK||PK.ph==='dig'||PK.ph==='gara'&&PK.g&&PK.g.st!=='open'||pkCoin()<1)return;
  if(pkFull()){sfx.deny();toast('工作台和標本箱都滿了，先清出一些空間。');return;}
  S.pk.c--;let r=rnd(),b=0;while(b<PK_BALL.length-1&&(r-=PK_BALL[b][2])>=0)b++;const k=PK_BALL[b][3],g={st:'turn',b,k,a:PK.g?PK.g.a:0,turn:0,auto:0,t:0,id:null};
  if(k==='ore'){g.id=pick(PK_ORE);pkGift(g.id,45,82);}else if(k==='geode'){g.id='amethyst';pkGift(g.id,75,93);}else if(k==='qz'){g.id='qz_jp';pkGift(g.id,86,94);}else if(k==='vis')S.pressBoost=Math.max(S.pressBoost||0,S.day+3);else aidAdd(k,1);
  PK.ph='gara';PK.g=g;PK.pt=null;PK.dn=false;sfx.take();pkUI();pkAfter();
}
// 順著時針轉兩圈，球就掉出來
function pkCrank(d){const g=PK.g;if(!g||g.st!=='turn'||d<=0)return;const o=Math.floor(g.a*6/Math.PI);g.a+=d;g.turn+=d;if(Math.floor(g.a*6/Math.PI)!==o)noise(.03,.12,3200);if(g.turn>=Math.PI*4){g.st='drop';g.t=0;pkUI();}}
/* ---------- 介面 ---------- */
const pkBallC={};const pkBall=b=>{if(!pkBallC[b[3]]){const c=cvs(18,18),x=c.getContext('2d');x.scale(2,2);pkOrb(x,4.5,4.5,b,4);pkBallC[b[3]]=c.toDataURL();}return`<img class="pkb" src="${pkBallC[b[3]]}" alt="">`;};
const pkIc=id=>ART_ICON[id]&&ART_ICON[id][48]?iconCanvas(id,48):specArt(SPEC[id].g,SPEC[id].fg,SPEC[id].hi);
const PK_WIN={ore:()=>pkArt('pouch','礦石'),food:()=>uic('food','便當'),glue:()=>uic('glue','加固膠'),cert:()=>uic('cert','鑑定卡'),vis:()=>uic('vis','來館的人變多'),geode:()=>`<img src="${pkIc('amethyst').toDataURL()}" alt="紫水晶晶洞">`,qz:()=>uic('qz','大水晶柱')};
function pkUI(){
  const ph=PK.ph,d=ph==='dig',o=ph==='done',n=pkLeft(),c=pkCoin(),z=pkZ(),used=PK_MAX-n-(d||o?1:0);
  E.pkPips.innerHTML=Array.from({length:PK_MAX},(_,k)=>`<i class="${k<used?'on':k===used?'now':''}"></i>`).join('');
  const coins=`<span class="aur${c?'':' off'}">${pkArt('skoban','金幣')}${c}</span>`;
  E.pkInfo.innerHTML=ph==='gara'?PK_BALL.map((b,k)=>`<span class="pkw${PK.g&&PK.g.st==='open'&&PK.g.b===k?' hit':''}">${pkBall(b)}${PK_WIN[b[3]]()}</span>`).join(''):
    ph==='map'?`${pkImg(z.k==='cave'?6:1)}<span class="pkdots" role="img" aria-label="寶石多少">${[1,2,3].map(k=>`<i class="${k<=({river:2,desert:3,ruin:1,cave:3})[z.k]?'on':''}"></i>`).join('')}</span>${pkArt('skoban')}<span class="pkdots" role="img" aria-label="金幣多少">${[1,2,3].map(k=>`<i class="${k<=({river:2,desert:2,ruin:3,cave:1})[z.k]?'on':''}"></i>`).join('')}</span>${coins.replace('aur','aur pkhave')}`:
    o?`<span class="aur${PK.gain?' win':''}">${uic('coin')}+${nt(PK.gain)}</span>${PK.coin?`<span class="aur win">${pkArt('skoban')}+${PK.coin}</span>`:''}${PK.got?`<span class="aur win">${uic('key')}<i class="pkar">→</i>${uic('qz')}</span>`:''}`:
    `${pkRuin()?`<span class="pklift" role="img" aria-label="還能掀 ${PK.lift} 塊">${Array.from({length:PK_LIFT},(_,k)=>`<i class="${k<PK.lift?'on':''}"></i>`).join('')}</span>`:'<span class="pkt"><i></i></span>'}<span class="aur">${pkImg(1)}${PK.sum}</span>${coins}${PK.key?`<span class="aur">${uic('key','鑰匙')}</span>`:''}`;
  const spin=c&&!d?`<button class="btn wide pkspin" type="button" data-pkspin aria-label="轉珠，還有 ${c} 枚">${pkArt('mini')}<b>抽獎</b><small>${pkArt('skoban')}×${c}</small></button>`:'';
  const g=PK.g;
  E.pkActs.innerHTML=d?'':ph==='gara'?(g.st==='open'?`<button class="btn wide" type="button" data-pkmap>${n?'回園區':'離開'}</button>${spin.replace('btn wide','btn primary wide')}`:`<button class="btn primary wide" type="button" data-pkturn${g.st==='turn'&&!g.auto?'':' disabled'}>${uic('turn')} 轉</button>`):
    `${spin}<button class="btn primary wide" type="button"${o?(n?' data-pkmap>回園區':' data-close>離開'):n?`${S.money<PK_FEE?' disabled':''} data-pkgo>開始 <small>${nt(PK_FEE)}</small>`:' data-close>離開'}</button>`;
}
function pkMap(){if(!PK||PK.ph==='dig')return;if(!pkLeft()&&PK.ph==='gara'&&!pkCoin()){closeModal(E.pkModal);return;}PK.ph='map';PK.g=null;pkUI();}
function pkLoop(t){
  if(!PK)return;if(E.pkModal.hidden){pkClose();return;}
  const dt=Math.min(.1,PK.last?(t-PK.last)/1000:0);PK.last=t;
  if(!dayOpen&&!S.pausedAt){PK.clk+=dt;pkStep(dt);}
  if(PK)pkDraw();requestAnimationFrame(pkLoop);
}
function pkStep(dt){
  if(PK.ph==='gara'){const g=PK.g;if(g.st==='turn'&&g.auto)pkCrank(dt*7);else if(g.st==='drop'&&(g.t+=dt)>1.05){g.st='open';g.t=0;(PK_BALL[g.b][2]<.07?sfx.fever:sfx.find)();pkUI();}else if(g.st==='open')g.t+=dt;return;}
  if(PK.fly)PK.fly=PK.fly.filter(f=>(f.t+=dt*2.2)<1);if(PK.ph!=='dig')return;
  PK.pop=PK.pop.filter(p=>(p.t+=dt*2.4)<1);
  if(pkRuin()){PK.it.forEach(q=>{if(q.wait&&!q.got&&(q.wait-=dt)<=0){q.wait=0;pkGet(q);}});if(PK.end&&(PK.end-=dt)<=0)pkEnd();return;}
  const Z=pkZ(),h=PK.h,mud=PK.mud;PK.t-=dt;if(PK.dn&&PK.pt)pkDig(PK.pt[0],PK.pt[1],dt*9);
  PK.sim+=dt;if(PK.sim>.12){PK.sim=0;const wet=Z.k==='river';for(let y=PK_TOP+1;y<PK_BOT-1;y++)for(let x=1;x<PKW-1;x++){const i=y*PKW+x,m=(h[i-1]*1.6+h[i+1]*.8+h[i-PKW]*.8+h[i+PKW]*.8)/4;if(m>h[i])h[i]+=(m-h[i])*Z.fill;if(wet&&mud[i]>0)mud[i]=Math.max(0,mud[i]-.09);}}
  if(Z.k==='river'){if((PK.glT-=dt)<0){const L=PK.it.filter(q=>!q.got&&!q.junk);PK.glT=1.6+rnd()*1.4;if(L.length)PK.gl={q:pick(L),t:.5};}if(PK.gl&&(PK.gl.t-=dt)<0)PK.gl=null;}
  if(Z.k==='desert'){
    PK.it.forEach(q=>{if(q.tip>0)q.tip-=dt;});
    if(PK.gust>0){const a=PK.gust;PK.gust-=dt/1.5;const x0=(1-a)*PKW*1.1,x1=(1-PK.gust)*PKW*1.1;PK.it.forEach(q=>{if(!q.got&&q.x>=x0&&q.x<x1&&rnd()<.45)q.tip=1.5;});for(let y=PK_TOP;y<PK_BOT;y++)for(let x=x0|0;x<Math.min(PKW,x1|0);x++){const i=y*PKW+x;if(h[i]<15)h[i]+=(15-h[i])*.4;}}
    else if((PK.gustT-=dt)<0){PK.gustT=5.5;PK.gust=1;noise(.9,.1,700);}
  }
  if(Z.k==='cave'){const[a,b]=PK.lamp;PK.it.forEach(q=>{if(q.glow===undefined||q.got)return;const d=Math.hypot(q.x+q.w/2-a,q.y+q.h/2-b);if(d<20)q.glow=3;else q.glow=Math.max(0,q.glow-dt);});}
  const b=E.pkInfo.querySelector('.pkt i');if(b){b.style.width=Math.max(0,PK.t/PK_T*100)+'%';b.classList.toggle('lo',PK.t<8);}
  if(PK.t<=0)pkEnd();
}
