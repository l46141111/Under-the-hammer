/* ================= 野外：岩壁上面的風景和岩面（Gemini 重繪的圖） =================
   圖在 assets/48i，一個產地一份；設計和提示詞在 art/scenes/field/。沒有圖的產地、圖還沒載入時，都用原本的草皮和 48 的岩性花紋。
   風景寬 400、高 140 個圖的像素：手機 1 個像素＝1 點，寬螢幕放大兩倍，兩邊多的裁掉。地面在 y 132，接到第一排岩塊；132 以下垂到岩塊上。
   由遠到近：天空（照天氣換色）→ 雲 → at 清單照順序疊 → 會動的。只換畫面，敲石頭的規則不變。 */
const FA_W=400,FA_H=140,FA_G=132;
/* at：[部件, 左邊 x, 底邊 y]。water：水面的範圍 [x0,x1,y0,y1]，只在這裡閃亮點。
   anim：[格子清單, x, 底邊 y, 每格停幾拍]，一拍 1/6 秒。 */
const FA_SITES={
  dahan:{art:()=>typeof ART_F_DAHAN==='undefined'?null:ART_F_DAHAN,sky:1,
    at:[['far1',0,58],['far2',0,66],['terrace',0,78],['water',0,118],['bank',0,82],
      ['ledge2',222,92],['ledge1',128,97],['slab',300,96],['ledge1b',318,104],
      ['cobbles',0,194],['boulder2',88,112],['boulder1',262,116],['pile',196,120],['wood',148,124],
      ['bag',306,126],['bucket',284,128],['hammer',240,128],['map',212,130],
      ['lip',0,140],['grass2',330,136],['grass3',72,136]],
    water:[40,390,80,100],
    anim:[[['egret1','egret1','egret1','egret2','egret2','egret1','egret3','egret3','egret1','egret4'],176,102,5],[['sway1','sway2','sway3','sway2'],38,138,3]]}
};
const FA={im:{},st:{},rock:{},cv:null,site:null,bg:null,key:'',t:0};
const faNow=()=>S&&S.site&&FA_SITES[S.site]&&FA.st[S.site]===2?FA_SITES[S.site]:null;
// 第一次走到那個產地才解開圖檔
function faLoad(id){
  const F=FA_SITES[id],A=F&&F.art();if(!A||FA.st[id])return;FA.st[id]=1;
  const ks=Object.keys(A),im=FA.im[id]={};let n=0;
  ks.forEach(k=>{const i=new Image();i.onload=()=>{im[k]=i;if(++n===ks.length){FA.st[id]=2;faRocks(id);if(S&&S.site===id&&S.view==='field')renderField();}};i.src=A[k];});
}
// 岩面：貝殼和骨頭的記號不用 AI 圖，照 48 原本的花紋疊上去
function faRocks(id){
  const im=FA.im[id];
  for(const k in im)if(k.startsWith('rock_')){
    const rk=k.slice(5),i=im[k],W=i.width,H=i.height,c=cvs(W,H),x=c.getContext('2d'),b=ROCK[rk].color,rng=seedRng('fa'+rk),kind=LITH_KIND[rk];x.drawImage(i,0,0);
    const P=(a,d,col)=>{x.fillStyle=col;x.fillRect(a|0,d|0,1,1);},ink=shade(b,-.46),lite=shade(b,.3);
    if(kind==='shell')for(let n=0;n<W*H/170;n++){const a=rng()*(W-4),d=2+rng()*(H-4),u=rng()<.5?1:-1;P(a,d,ink);P(a+1,d+u,ink);P(a+2,d+u,ink);P(a+3,d,ink);P(a+1,d,lite);P(a+2,d,lite);}
    if(kind==='bone')for(let n=0;n<W*H/300;n++){const a=rng()*(W-6),d=2+rng()*(H-5);for(let q=1;q<4;q++){P(a+q,d,lite);P(a+q,d+1,ink);}P(a,d-1,lite);P(a,d+1,lite);P(a+4,d-1,lite);P(a+4,d+1,lite);}
    FA.rock[rk]={u:`url(${c.toDataURL()})`,w:W,h:H,site:id};
  }
}
const faRock=rk=>{const r=FA.rock[rk];return r&&faNow()&&r.site===S.site?r:null;};
const faScale=()=>E.ofwrap.clientWidth>=600?2:1;
// 岩面接起來：一排是同一張圖；下一排遇到同一種岩石，往旁邊錯開半張
function faAlign(){
  const F=faNow();E.outcrop.classList.toggle('fa',!!F);if(!F)return;
  const s=faScale(),rows=SITES[S.site].rows,x0=(E.outcrop.querySelector('.rock')||{}).offsetLeft||0;
  E.outcrop.querySelectorAll('.rock').forEach(el=>{
    const r=Math.floor(+el.dataset.i/6),R=faRock(rows[r].rk);if(!R)return;const again=rows.slice(0,r).filter(q=>q.rk===rows[r].rk).length;
    el.style.backgroundImage=R.u;el.style.backgroundSize=`${R.w*s}px ${Math.max(R.h*s,el.offsetHeight)}px`;el.style.backgroundPosition=`${-(el.offsetLeft-x0)-again*Math.round(R.w/2)*s}px 0px`;
  });
}
// 天空：由上到下一階一階的色塊
const FA_SKY={sun:['#5FA3CF','#7BB6D8','#9AC9DF','#BADBE4','#D8E9E4'],hot:['#6BA6C6','#8DBCCB','#B3D0CC','#D6DFC6','#F0E6BE'],cloud:['#8FA3AE','#9FB1B9','#B0BFC4','#C2CDCF','#D2D9D8'],
  rain:['#66757F','#75848D','#86949B','#98A4A9','#AAB4B7'],dust:['#B08A55','#BD9964','#C9A875','#D4B788','#DDC59B'],snow:['#A9B4BD','#B7C1C8','#C5CDD2','#D3D9DC','#E0E4E5']};
const faSkyKey=()=>{const w=S.wx,pm=dayProg()>=.5;return w==='storm'?(pm?'rain':'sun'):['typhoon','monsoon','plum','rain','gale'].includes(w)?'rain':w==='cold'?'cloud':FA_SKY[w]?w:'sun';};
function faBuild(){
  const F=faNow(),im=FA.im[S.site],k=faSkyKey(),key=S.site+k;if(FA.key===key)return;FA.key=key;
  const g=cvs(FA_W,FA_H),x=g.getContext('2d');
  F.at.forEach(([n,a,b])=>{const i=im[n]||im[n.replace(/b$/,'')];if(i)x.drawImage(i,a,b-i.height);});
  // 陰雨、沙塵：整片風景蓋一層同色的薄霧，愈遠愈淡已經畫在圖裡
  const veil={rain:'rgba(70,86,98,.34)',cloud:'rgba(120,136,146,.14)',dust:'rgba(176,138,85,.42)',snow:'rgba(214,222,228,.4)'}[k];
  if(veil){x.globalCompositeOperation='source-atop';x.fillStyle=veil;x.fillRect(0,0,FA_W,FA_H);}
  FA.bg=g;
}
function faDraw(){
  const F=faNow(),cv=FA.cv;if(!F||!cv||!cv.width)return;const x=cv.getContext('2d'),im=FA.im[S.site],k=faSkyKey(),W=cv.width,ox=Math.round((W-FA_W)/2),t=FA.t;faBuild();
  x.clearRect(0,0,W,FA_H);
  const sk=FA_SKY[k];sk.forEach((c,i)=>{x.fillStyle=c;x.fillRect(0,i*18,W,i===4?FA_G-72:18);});
  if(k==='sun'||k==='cloud'||k==='hot'){const n=k==='cloud'?6:k==='hot'?2:4;for(let i=0;i<n;i++){const c=im['cloud'+(i%6+1)];if(!c)continue;const L=W+c.width+20,p=((i*97+t*(.05+i*.012))%L+L)%L;x.drawImage(c,Math.round(p-c.width),2+(i*17)%30);}}
  x.drawImage(FA.bg,ox,0);
  if(F.water&&k!=='dust'){const[a,b,c,d]=F.water,r=seedRng('w'+(t>>2));x.fillStyle='rgba(232,244,236,.55)';for(let i=0;i<12;i++){const px=a+r()*(b-a)|0,py=c+r()*(d-c)|0;if(faOnWater(px,py))x.fillRect(ox+px,py,2+(r()*4|0),1);}}
  F.anim.forEach(([fr,a,b,n])=>{const i=im[fr[Math.floor(t/n)%fr.length]];if(i)x.drawImage(i,ox+a,b-i.height);});
  const r0=E.outcrop.querySelector('.rock');if(r0)x.clearRect(0,FA_G,Math.floor(r0.offsetLeft/faScale()),FA_H-FA_G);   // 左邊是岩層的名字，不要垂下來蓋到
}
// 亮點只畫在露出來的水面：遮住水面的部件先記成一張遮罩
let faMask=null,faMaskOf='';
function faOnWater(px,py){
  if(faMaskOf!==S.site){
    faMaskOf=S.site;const F=faNow(),im=FA.im[S.site],g=cvs(FA_W,FA_H),x=g.getContext('2d',{willReadFrequently:true});let on=false;
    F.at.forEach(([n,a,b])=>{const i=im[n]||im[n.replace(/b$/,'')];if(!i)return;if(n==='water')on=true;else if(on)x.drawImage(i,a,b-i.height);});
    faMask=x.getImageData(0,0,FA_W,FA_H).data;
  }
  return !faMask[(py*FA_W+px)*4+3];
}
// 每次畫岩壁之後叫一次：放好畫布、量大小
function faMount(){
  faLoad(S.site);const F=faNow();
  if(!F){if(FA.cv)FA.cv.hidden=true;E.outcrop.classList.remove('fa');return;}
  if(!FA.cv){FA.cv=cvs(1,FA_H);FA.cv.className='fascene';FA.cv.setAttribute('aria-hidden','true');E.ofwrap.insertBefore(FA.cv,E.outcrop);setInterval(()=>{if(RM||document.hidden||S.view!=='field'||!faNow()||S.pausedAt)return;FA.t++;faDraw();},166);}
  FA.cv.hidden=false;const s=faScale(),w=Math.min(FA_W,Math.ceil(E.ofwrap.clientWidth/s));if(w>0&&FA.cv.width!==w)FA.cv.width=w;FA.cv.style.height=FA_H*s+'px';FA.cv.style.marginBottom=-(FA_H-FA_G)*s+'px';
  faDraw();
}
