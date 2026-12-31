/* ================= 寶石公園（Wei 2026/12/31） =================
   照日本那須的寶石公園：付門票，限時在河裡挖砂，挖到的都能帶走；河裡藏著小鑰匙，拿去櫃檯換一支大水晶。
   東部開放以後從「移動」去，當天來回，不去也沒關係。機票一天付一次，一天最多挖三場。
   河床是一張高低圖 h：手指拖過去把砂撥開，砂會慢慢滑回來。東西埋在 l 這麼高的地方，砂比它低就露出來；露出八成就撿得起來。
   S.pk：day 哪一天去的、n 那天挖了幾場、hi 小柚說過了沒。 */
const PK_AIR=7000,PK_FEE=170,PK_MAX=3,PK_T=40,PK_KEY=.35,PK_PAY=35,PKW=168,PKH=126,PK_TOP=12,PK_BOT=114;
const PK_COL=[['#F4F8FA','#C2D4DE','#7C95A5'],['#C79AE8','#8C5CB8','#4F2F72'],['#F8C2CE','#DC8A9E','#93506A'],['#F4B26A','#CB7430','#7A3C18'],['#A8DDAE','#5BA56C','#2C623F'],['#A9DCEB','#569FBC','#28596F']];
const pkToday=()=>!!S.pk&&S.pk.day===S.day,pkLeft=()=>pkToday()?PK_MAX-S.pk.n:PK_MAX;
const pkCost=()=>PK_FEE+(pkToday()?0:PK_AIR);
const pkFull=()=>S.grid.indexOf(null)<0&&S.box.length>=boxCap();
function pkRow(){
  const n=pkLeft(),c=pkCost(),home=S.region==='tw';
  return `<div class="region"><h3>日本<small>當天來回</small></h3><div class="dest"><div><b>那須 寶石公園</b><p class="pkic">${[1,2,5].map(pkImg).join('')}${uic('key','鑰匙')}${uic('qz','水晶')}</p></div><button class="btn primary" type="button" data-pk${!home||!n||S.money<c?' disabled':''}>${n?nt(c):'明天再來'}</button></div></div>`;
}
function pkMorning(){if(!unl('east')||S.pk||!(S.npcMet||{}).you)return;S.pk={day:0,n:0};npcQueue('you',['「館長！我去了日本的寶石公園，在河裡挖到好多寶石！」','「聽說河裡還有小鑰匙，可以換大水晶喔！」'],[{t:'下次也去看看',primary:true}]);}
function pkNorm(){const P=S.pk;if(P&&!(typeof P.day==='number'&&P.n>=0&&P.n<=PK_MAX))S.pk={day:S.day,n:0};}
/* ---------- 碎寶石和鑰匙的小圖 ---------- */
const pkGemC={};
function pkGem(k,big){
  const id=k+(big?'b':'');if(pkGemC[id])return pkGemC[id];const w=big?13:9,h=big?11:8,c=cvs(w,h),x=c.getContext('2d'),[a,b,d]=PK_COL[k],cx=(w-1)/2,cy=(h-1)/2;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const u=(i-cx)/(w/2),v=(j-cy)/(h/2),r=u*u+v*v;if(r>1)continue;const e=((i+1-cx)/(w/2))**2+v*v>1||((i-1-cx)/(w/2))**2+v*v>1||u*u+((j+1-cy)/(h/2))**2>1||u*u+((j-1-cy)/(h/2))**2>1;
    const s=-u*.6-v;x.fillStyle=e?d:k===3&&Math.round(r*7+u)%2?(s>0?'#FBE0B8':'#A4541F'):s>.35?a:s>-.45?b:d;x.fillRect(i,j,1,1);}
  x.fillStyle='#FFFFFF';x.fillRect(Math.round(cx-w*.2),2,big?2:1,1);return pkGemC[id]=c;
}
const pkImgC=[];const pkImg=k=>`<img src="${pkImgC[k]||(pkImgC[k]=pkGem(k).toDataURL())}" alt="">`;
let pkKeyC=null;
function pkKey(){
  if(pkKeyC)return pkKeyC;const c=cvs(21,11),x=c.getContext('2d'),R=(k,a,b,w,h)=>{x.fillStyle=k;x.fillRect(a,b,w,h);},D='#5A3A0C',G='#F2B93B';
  R(D,1,0,7,10);R(D,0,1,9,8);R(G,1,1,7,8);R('#FFE9A0',2,1,4,1);R('#C4861E',1,7,7,2);R(D,3,3,3,4);x.clearRect(4,4,1,2);R(D,9,3,12,4);R(G,8,4,12,2);R('#FFE9A0',9,4,10,1);R(D,12,6,4,5);R(G,13,6,2,4);R(D,17,6,4,4);R(G,18,6,2,3);return pkKeyC=c;
}
/* ---------- 一場 ---------- */
let PK=null;
function pkOpen(){
  if(!unl('east')||S.region!=='tw'||!pkLeft()||S.money<pkCost()){sfx.deny();return;}
  if(!pkToday()){S.money-=PK_AIR;S.pk={day:S.day,n:0};}
  closeModal(E.travelModal);PK={ph:'show',clk:0,last:0,cost:0};pkBed();pkUI();openModal(E.pkModal);hud(now());save();requestAnimationFrame(pkLoop);
}
function pkBed(){
  const n=PKW*PKH,h=new Float32Array(n),tx=new Float32Array(n),a=rnd()*9,b=rnd()*9;
  for(let y=0;y<PKH;y++)for(let x=0;x<PKW;x++){const i=y*PKW+x;tx[i]=rnd()<.12?(rnd()<.5?-14:12):rnd()*8-4;h[i]=16+1.1*Math.sin(x/9+a+Math.sin(y/14)*1.6)+.8*Math.sin(y/7+x/23+b);}
  const it=[],put=(im,l,o)=>{for(let t=0;t<200;t++){const x=rint(5,PKW-im.width-5),y=rint(PK_TOP+4,PK_BOT-im.height-4);if(it.some(q=>Math.abs(q.x+q.w/2-x-im.width/2)<(q.w+im.width)/2+2&&Math.abs(q.y+q.h/2-y-im.height/2)<(q.h+im.height)/2+2))continue;
    const d=im.getContext('2d').getImageData(0,0,im.width,im.height).data;it.push(Object.assign({im,d,x,y,w:im.width,h:im.height,l,got:0},o));return;}};
  if(rnd()<PK_KEY)put(pkKey(),2.5+rnd()*2.5,{key:1});
  for(let k=0;k<4;k++){const c=rint(0,5);put(pkGem(c,1),2.5+rnd()*3,{c,v:3});}for(let k=0;k<30;k++){const c=rint(0,5);put(pkGem(c),5+rnd()*7,{c,v:1});}
  Object.assign(PK,{h,tx,it,t:PK_T,cnt:[0,0,0,0,0,0],sum:0,key:0,fly:[],gl:null,glT:.4,pt:null,dn:false,sim:0,img:null});
}
function pkGo(){
  if(!PK)return;
  if(PK.ph==='done'){if(!pkLeft()){closeModal(E.pkModal);return;}pkBed();}
  if(pkFull()){sfx.deny();toast('工作台和標本箱都滿了，先清出一些空間。');PK.ph='show';pkUI();return;}
  if(S.money<PK_FEE){sfx.deny();return;}
  S.money-=PK_FEE;S.pk.n++;PK.ph='dig';sfx.take();pkUI();hud(now());save();
}
function pkDig(x,y,p){
  const R=9,h=PK.h;for(let j=Math.max(PK_TOP,y-R|0);j<=Math.min(PK_BOT-1,y+R|0);j++)for(let i=Math.max(0,x-R|0);i<=Math.min(PKW-1,x+R|0);i++){const d=((i-x)**2+(j-y)**2)/(R*R);if(d<1)h[j*PKW+i]=Math.max(0,h[j*PKW+i]-p*(1-d*d));}
  PK.it.forEach(q=>{if(q.got||Math.abs(q.x+q.w/2-x)>q.w/2+6||Math.abs(q.y+q.h/2-y)>q.h/2+6)return;let n=0,o=0;for(let j=0;j<q.h;j++)for(let i=0;i<q.w;i++)if(q.d[(j*q.w+i)*4+3]){n++;if(h[(q.y+j)*PKW+q.x+i]<q.l)o++;}
    if(o<n*.8)return;q.got=1;PK.fly.push({q,t:0});if(q.key){PK.key=1;sfx.fever();}else{PK.cnt[q.c]+=q.v;PK.sum+=q.v;sfx.ding();}pkUI();});
}
function pkStroke(x,y){const a=PK.pt;if(a){const d=Math.hypot(x-a[0],y-a[1]),n=Math.min(12,Math.floor(d/4));for(let k=1;k<=n;k++)pkDig(a[0]+(x-a[0])*k/n,a[1]+(y-a[1])*k/n,.75);if(!n)return;}PK.pt=[x,y];}
// 結束：碎寶石換成經費；有鑰匙就當場換一支水晶
function pkEnd(){
  PK.ph='done';PK.dn=false;PK.gain=PK.sum*PK_PAY;S.money+=PK.gain;S.stats.earned+=PK.gain;PK.got=null;
  if(PK.key){const it={t:'spec',id:'qz_jp',st:'ok',q:rint(80,94),fake:false,comp:false,cert:'real',src:'pk'};if(placeItem(it,null)){PK.got=it;checkDiscover(it);}else{const g=offer(it);S.money+=g;PK.gain+=g;}skXP('eye',1);}
  if(PK.gain)sfx.coin();pkUI();hud(now());renderGrid();renderInfo();renderBox();save();
}
function pkClose(){if(PK&&PK.ph==='dig')pkEnd();PK=null;hud(now());save();}
function pkUI(){
  const d=PK.ph==='dig',o=PK.ph==='done',n=pkLeft();
  E.pkPips.innerHTML=Array.from({length:PK_MAX},(_,k)=>`<i class="${k<PK_MAX-n-(d||o?1:0)?'on':k===PK_MAX-n-(d||o?1:0)?'now':''}"></i>`).join('');
  E.pkInfo.innerHTML=o?`<span class="aur${PK.gain?' win':''}">${uic('coin')}+${nt(PK.gain)}</span>${PK.got?`<span class="aur win">${uic('key')}${uic('move')}${uic('qz')}</span>`:''}`:d?`<span class="pkt"><i></i></span><span class="aur">${pkImg(1)}${PK.sum}</span><span class="aur${PK.key?'':' off'}">${uic('key','鑰匙')}</span>`:`${PK_COL.map((_,k)=>pkImg(k)).join('')}${uic('key','鑰匙')}`;
  E.pkInfo.querySelectorAll('.u-move').forEach(e=>{e.className='pkar';e.textContent='→';});
  E.pkActs.innerHTML=d?'':`<button class="btn primary wide" type="button"${!n||S.money<PK_FEE?' data-close>離開':` data-pkgo>${o?'再挖一次':'開始'} <small>${nt(PK_FEE)}</small>`}</button>`;
}
function pkLoop(t){
  if(!PK)return;if(E.pkModal.hidden){pkClose();return;}
  const dt=Math.min(.1,PK.last?(t-PK.last)/1000:0);PK.last=t;
  if(!dayOpen&&!S.pausedAt){PK.clk+=dt;pkStep(dt);}
  if(PK)pkDraw();requestAnimationFrame(pkLoop);
}
function pkStep(dt){
  PK.fly=PK.fly.filter(f=>(f.t+=dt*2.2)<1);if(PK.ph!=='dig')return;
  PK.t-=dt;if(PK.dn&&PK.pt)pkDig(PK.pt[0],PK.pt[1],dt*9);
  PK.sim+=dt;if(PK.sim>.12){PK.sim=0;const h=PK.h;for(let y=PK_TOP+1;y<PK_BOT-1;y++)for(let x=1;x<PKW-1;x++){const i=y*PKW+x,m=(h[i-1]*1.6+h[i+1]*.8+h[i-PKW]*.8+h[i+PKW]*.8)/4;if(m>h[i])h[i]+=(m-h[i])*.05;}}
  // 埋著的東西偶爾閃一下
  if((PK.glT-=dt)<0){const L=PK.it.filter(q=>!q.got);PK.glT=.55+rnd()*.5;if(L.length){const q=pick(L);PK.gl={q,t:.5};}}if(PK.gl&&(PK.gl.t-=dt)<0)PK.gl=null;
  const b=E.pkInfo.querySelector('.pkt i');if(b){b.style.width=Math.max(0,PK.t/PK_T*100)+'%';b.classList.toggle('lo',PK.t<8);}
  if(PK.t<=0)pkEnd();
}
