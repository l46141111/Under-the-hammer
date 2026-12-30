/* ================= 野外：岩壁上面的風景和岩面（Gemini 重繪的圖） =================
   圖在 assets/48i，一個產地一份；設計和提示詞在 art/scenes/field/。沒有圖的產地、圖還沒載入時，都用原本的草皮和 48 的岩性花紋。
   風景的座標寬 400、高 138：手機 1 格＝1 點，寬螢幕放大兩倍，兩邊多的裁掉。最下面是地面，直接接到第一排岩塊。
   由遠到近：天空（照天氣換色）→ 雲 → at 清單照順序疊 → 會動的。只換畫面，敲石頭的規則不變。 */
const FA_W=400,FA_H=138,FA_LIP=6,FA_K=4,FA_FAR=6,FA_MID=5,FA_NEAR=4;   // 畫布是座標的 4 倍大：遠景一格畫 6（1.5 點）、中景 5（1.25 點）、前景和小東西 4（1 點）
/* at：[部件, 左邊 x, 底邊 y]。water：水面的範圍 [x0,x1,y0,y1]，只在這裡閃亮點。
   anim：[格子清單, x, 底邊 y, 每格停幾拍]，一拍 1/6 秒。off：那一格往左右挪幾個像素，腳才會站在同一點。
   toe：站在地上的崖壁和土堆，數字是底邊往右下斜多少（愈近愈低）；底邊會切碎，前面散一些同色的碎石，不會像貼上去的。 */
const FA_SITES={
  dahan:{art:()=>typeof ART_F_DAHAN==='undefined'?null:ART_F_DAHAN,edge:'cobbles',
    far:['far1','far2','terrace','bank'],mid:['water','ledge','ledgeA','ledgeB','ledgeC'],
    at:[['far1',0,46],['far2',0,68],['terrace',154,76],['bank',-14,80],['water',0,114],
      ['ledgeC',238,88],['ledgeB',272,96],['ledge',306,106],['ledgeA',258,106],
      ['cobbles',0,144],['boulder2',122,110],['wood',146,116],['grass2',350,114],['boulder1',322,128],
      ['bag',196,130],['hammer',220,130]],
    shade:[[132,109,20],[159,114,26],[344,127,34],[210,129,28],[258,88,36],[282,96,24],[330,106,60],[274,106,28]],
    water:[60,390,78,100],
    anim:[[['egret1','egret1','egret1','egret2','egret2','egret1','egret3','egret3','egret1','egret4','egret4'],214,107,6],[['sway1','sway2','sway3','sway2'],30,140,4]],
    off:{egret3:-2,egret4:0,sway3:-2}},
  shuinan:{art:()=>typeof ART_F_SHUINAN==='undefined'?null:ART_F_SHUINAN,edge:'bench',
    far:['far1','hill'],mid:['water','stack','stack2','wave1','wave2','wave3'],
    at:[['far1',120,70],['water',0,108],['hill',-30,77],['stack2',222,100],['stack',290,110],['bench',0,144],['bag',196,130],['hammer',220,130]],
    shade:[[210,129,28],[241,99,36]],
    water:[10,390,72,98],
    anim:[[['wave1','wave2','wave1','wave3'],0,108,5],[['sway1','sway2','sway3','sway2'],24,139,4]],off:{}},
  cailiao:{art:()=>typeof ART_F_CAILIAO==='undefined'?null:ART_F_CAILIAO,edge:'mud',toe:{bank:0},
    far:['hills','bamboo1','bamboo2'],mid:['water'],
    at:[['hills',0,78],['bamboo2',240,78],['bamboo1',-14,79],['water',0,104],['mud',0,144],['bank',272,112],['clods',250,122],['bag',188,130],['hammer',212,130]],
    shade:[[200,129,28],[266,121,30]],
    water:[60,260,80,98],
    anim:[[['reed1','reed2','reed3','reed2'],22,140,4]],off:{}},
  sanzhan:{art:()=>typeof ART_F_SANZHAN==='undefined'?null:ART_F_SANZHAN,edge:'gravel',
    far:['peak','left','right','mist'],mid:['water','marble2'],
    at:[['peak',92,74],['mist',120,56],['left',-14,79],['right',214,79],['water',0,104],['marble2',150,103],['gravel',0,144],['schist',60,116],['wood',90,134],['bag',178,130],['hammer',202,130]],
    shade:[[192,129,28],[81,115,42],[118,133,46]],
    water:[30,380,80,98],anim:[],off:{}},
  dulan:{art:()=>typeof ART_F_DULAN==='undefined'?null:ART_F_DULAN,edge:'bed',
    far:['ridge','foot'],mid:['water','volc2','volc3'],
    at:[['ridge',-8,70],['foot',-8,79],['water',0,103],['volc3',176,94],['volc2',258,101],['bed',0,144],['bag',206,130],['hammer',230,130]],
    shade:[[188,93,22],[271,100,28],[220,129,28]],
    water:[20,390,80,94],
    anim:[[['fern1','fern2','fern3','fern2'],306,139,4]],off:{}},
  udig:{art:()=>typeof ART_F_UDIG==='undefined'?null:ART_F_UDIG,edge:'floor',toe:{step1:0,spoil:0},
    far:['range'],mid:['valley','digger'],
    at:[['range',-8,72],['valley',0,92],['digger',236,95],['floor',0,144],['step1',18,112],['spoil',276,116],['bag',222,131],['hammer',246,131]],
    shade:[[236,130,28],[320,115,88]],
    water:null,
    anim:[[['shrub1','shrub2','shrub3','shrub2'],312,140,5]],off:{}},
  kemmerer:{art:()=>typeof ART_F_KEMMERER==='undefined'?null:ART_F_KEMMERER,edge:'floor',toe:{face:8},
    far:['butte'],mid:['sage'],
    at:[['butte',-4,72],['sage',0,102],['floor',0,144],['face',228,112],['bag',190,131],['hammer',214,131]],
    shade:[[204,130,28]],
    water:null,
    anim:[[['sage1','sage2','sage3','sage2'],26,140,5]],off:{}},
  mtida:{art:()=>typeof ART_F_MTIDA==='undefined'?null:ART_F_MTIDA,edge:'soil',toe:{cut:0,heap1:0},
    far:['ridge','trees'],mid:[],
    at:[['ridge',-8,84],['trees',-6,97],['soil',0,144],['cut',14,110],['puddle',192,112],['heap1',274,118],['shovel',250,120],['bag',178,132],['hammer',202,132]],
    shade:[[192,131,28],[318,117,86]],
    water:null,anim:[],off:{}},
  sth:{art:()=>typeof ART_F_STH==='undefined'?null:ART_F_STH,edge:'floor',toe:{trench:14},
    far:['hills'],mid:['slope'],
    at:[['hills',-8,86],['slope',0,106],['floor',0,144],['trench',222,112],['bag',202,131],['hammer',226,131]],
    shade:[[216,130,28]],
    water:null,
    anim:[[['grass1','grass2','grass3','grass2'],24,140,4]],off:{}},
  hellcreek:{art:()=>typeof ART_F_HELLCREEK==='undefined'?null:ART_F_HELLCREEK,edge:'floor',toe:{sand:4},
    far:['prairie'],mid:['bad2','bad3','flat','juniper'],
    at:[['prairie',-8,82],['flat',0,108],['bad2',-10,84],['bad3',250,84],['juniper',196,98],['floor',0,144],['sand',252,116],['bag',180,131],['hammer',204,131]],
    shade:[[194,130,28],[306,115,96]],
    water:null,
    anim:[[['grass1','grass2','grass3','grass2'],26,140,4]],off:{}},
  charmouth:{art:()=>typeof ART_F_CHARMOUTH==='undefined'?null:ART_F_CHARMOUTH,edge:'shingle',
    far:['cape'],mid:['cliff','water','wet'],
    at:[['cape',84,72],['water',0,106],['wet',0,118],['cliff',132,90],['shingle',0,144],['drift',96,122],['bag',168,132],['hammer',192,132]],
    shade:[[182,131,28],[118,121,40]],
    water:[10,300,71,84],
    anim:[[['gull1','gull1','gull1','gull2','gull2','gull1','gull4','gull1','gull3','gull3'],58,118,6]],off:{}},
  blumenberg:{art:()=>typeof ART_F_BLUMENBERG==='undefined'?null:ART_F_BLUMENBERG,edge:'floor',toe:{wall:8,pile1:0},
    far:['trees'],mid:['terrace','dump'],
    at:[['trees',-8,64],['terrace',0,100],['dump',10,100],['floor',0,144],['wall',226,114],['pile1',66,122],['bag',196,131],['hammer',220,131]],
    shade:[[210,130,28],[99,121,66]],
    water:null,
    anim:[[['grass1','grass2','grass3','grass2'],322,140,4]],off:{}}
};
// 各產地共用的圖：雲、背包、鎚子和台灣常見的岩面在大溪那一份，其他岩面在 48i0
const FA_SHARE=/^(cloud\d|bag|hammer|rock_.*)$/;
function faArt(id){
  const own=FA_SITES[id].art();if(!own)return null;const A={},rk=new Set(SITES[id].rows.map(r=>r.rk)),pool=Object.assign({},typeof ART_F_DAHAN==='undefined'?{}:ART_F_DAHAN,typeof ART_F_ROCKS==='undefined'?{}:ART_F_ROCKS);
  for(const k in pool)if(FA_SHARE.test(k)&&(!k.startsWith('rock_')||rk.has(k.slice(5).replace(/2$/,''))))A[k]=pool[k];
  return Object.assign(A,own);
}
const FA={im:{},st:{},rock:{},cv:null,site:null,bg:null,key:'',t:0};
// 像素分三層粗細（Wei 2026/12/28 定的）：遠景 1.5、中景 1.25、前景 1。產地的 far、mid 清單以外都是前景。同一層的位置對齊同一套格子，才不會錯開。ox：整個場景往右挪多少（畫布的像素）
const faSnap=(v,k)=>Math.round(v*FA_K/k)*k;
const faPut=(x,F,im,n,a,b,ox=0)=>{const i=im[n];if(!i)return;const k=F.far.includes(n)?FA_FAR:F.mid.includes(n)?FA_MID:FA_NEAR;x.imageSmoothingEnabled=false;x.drawImage(i,ox+faSnap(a,k),faSnap(b,k)-i.height*k,i.width*k,i.height*k);};
// 坡腳：每一欄往下多拉一點，底邊咬成不規則，再撒一排同色的碎石和一道淡影
function faToe(x,F,im,n,a,b,fan){
  const i=im[n];if(!i)return;const k=F.far.includes(n)?FA_FAR:F.mid.includes(n)?FA_MID:FA_NEAR,W=i.width,H=i.height,ext=Math.round(fan*FA_K/k),pad=ext+8,c=cvs(W,H+pad),y=c.getContext('2d',{willReadFrequently:true}),o=cvs(W,H),oy=o.getContext('2d',{willReadFrequently:true}),r=seedRng('toe'+n);oy.drawImage(i,0,0);
  const D=oy.getImageData(0,0,W,H).data,al=(u,v)=>u>=0&&v>=0&&u<W&&v<H&&D[(v*W+u)*4+3]>0,px=(u,v)=>{const q=(v*W+u)*4;return`rgb(${D[q]},${D[q+1]},${D[q+2]})`;};let e=1;const bot=[];
  y.imageSmoothingEnabled=false;
  for(let u=0;u<W;u++){let v=H-1;while(v>=0&&!al(u,v))v--;if(v<0){bot.push(-1);continue;}
    if(r()<.45)e=Math.max(0,Math.min(3,e+(r()<.5?-1:1)));const add=Math.round(ext*u/W);let top=0;while(!al(u,top))top++;const cut=v>H-8?e:0,h=v+1-top;
    y.drawImage(o,u,top,1,h,u,top,1,h+add);y.clearRect(u,v+1+add-cut,1,cut);bot.push(v>H-8?v+1+add-cut:-1);}
  for(let u=0;u<W;u++){const v=bot[u];if(v<0)continue;y.fillStyle='rgba(40,32,26,.3)';y.fillRect(u,v,1,1+(r()<.5?1:0));
    if(r()<.24){const s=r()<.3?2:1,d=2+(r()*r()*6|0),src=px(u,Math.max(0,Math.min(H-1,H-4-(r()*6|0))));if(src!=='rgb(0,0,0)'){y.fillStyle='rgba(40,32,26,.35)';y.fillRect(u,v+d+1,s+1,1);y.fillStyle=src;y.fillRect(u,v+d,s+(r()*2|0),1);}}}
  x.imageSmoothingEnabled=false;x.drawImage(c,faSnap(a,k),faSnap(b,k)-H*k,W*k,(H+pad)*k);
}
const faNow=()=>S&&S.site&&FA_SITES[S.site]&&FA.st[S.site]===2?FA_SITES[S.site]:null;
// 第一次走到那個產地才解開圖檔
function faLoad(id){
  const A=FA_SITES[id]&&faArt(id);if(!A||FA.st[id])return;FA.st[id]=1;
  const ks=Object.keys(A),im=FA.im[id]={};let n=0;
  ks.forEach(k=>{const i=new Image();i.onload=()=>{im[k]=i;if(++n===ks.length){FA.st[id]=2;faRocks(id);if(S&&S.site===id&&S.view==='field')renderField();}};i.src=A[k];});
}
// 岩面：貝殼和骨頭的記號不用 AI 圖，照 48 原本的花紋疊上去
function faRocks(id){
  const im=FA.im[id],out=FA.rock[id]={};
  for(const k in im)if(k.startsWith('rock_')){
    const rn=k.slice(5),rk=rn.replace(/\d$/,''),i=im[k],W=i.width,H=i.height,c=cvs(W,H),x=c.getContext('2d'),b=ROCK[rk].color,rng=seedRng('fa'+rk),kind=LITH_KIND[rk];x.drawImage(i,0,0);
    const P=(a,d,col)=>{x.fillStyle=col;x.fillRect(a|0,d|0,1,1);},ink=shade(b,-.46),lite=shade(b,.3);
    if(kind==='shell')for(let n=0;n<W*H/170;n++){const a=rng()*(W-4),d=2+rng()*(H-4),u=rng()<.5?1:-1;P(a,d,ink);P(a+1,d+u,ink);P(a+2,d+u,ink);P(a+3,d,ink);P(a+1,d,lite);P(a+2,d,lite);}
    if(kind==='bone')for(let n=0;n<W*H/300;n++){const a=rng()*(W-6),d=2+rng()*(H-5);for(let q=1;q<4;q++){P(a+q,d,lite);P(a+q,d+1,ink);}P(a,d-1,lite);P(a,d+1,lite);P(a+4,d-1,lite);P(a+4,d+1,lite);}
    out[rn]={u:`url(${c.toDataURL()})`,w:W,h:H};
  }
}
// 岩面照產地分開存：好幾個產地有同一種岩石，換產地再回來才不會變回舊圖
const faRock=rk=>faNow()&&(FA.rock[S.site]||{})[rk]||null;
const faScale=()=>E.ofwrap.clientWidth>=600?2:1;
// 岩面接起來：一排是同一張圖；下一排遇到同一種岩石，有第二張（名字後面加 2）就換一張，沒有就往旁邊錯開半張
function faAlign(){
  const F=faNow();E.outcrop.classList.toggle('fa',!!F);if(!F)return;
  // 第一排往上多長一點，剛好補回被地面前緣蓋住的，看得到的跟其他排一樣高
  const s=faScale();E.outcrop.style.setProperty('--lip',FA_LIP*s+'px');E.outcrop.style.setProperty('--fs',s);E.outcrop.querySelectorAll('.rock').forEach(el=>el.classList.toggle('top',+el.dataset.i<6));
  const rows=SITES[S.site].rows,x0=(E.outcrop.querySelector('.rock')||{}).offsetLeft||0;
  E.outcrop.querySelectorAll('.rock').forEach(el=>{
    const r=Math.floor(+el.dataset.i/6),rk=rows[r].rk;let again=rows.slice(0,r).filter(q=>q.rk===rk).length,R=faRock(rk);const R2=again%2?faRock(rk+'2'):null;if(R2){R=R2;again>>=1;}if(!R)return;
    // 圖不夠寬的岩面：右邊的岩塊改用圖的下半截，才不會跟左邊一樣
    const cw=el.offsetWidth/s,ch=el.offsetHeight/s,c=Math.floor(R.w/cw),col=+el.dataset.i%6,low=!again&&col>=c&&R.h>ch*1.5,X=low?(col-c)*cw:(el.offsetLeft-x0)/s+again*Math.round(R.w/2);
    el.style.backgroundImage=R.u;el.style.backgroundSize=`${R.w*s}px ${R.h*s}px`;el.style.backgroundPosition=`${-Math.round(X)*s}px ${low?-Math.floor(R.h-ch)*s:0}px`;
    if(el.dataset.i%6==0){const l=el.previousElementSibling;if(l&&l.classList.contains('lyr')){if(!r)l.style.paddingTop=FA_LIP*s+2+'px';l.style.backgroundImage=`linear-gradient(rgba(30,25,20,.66),rgba(30,25,20,.66)),${R.u}`;l.style.backgroundSize=`auto,${R.w*s}px ${R.h*s}px`;l.style.backgroundPosition=`0 0,${-Math.round(R.w/2)*s}px 0`;}}
  });
}
// 天空：由上到下一階一階的色塊
const FA_SKY={sun:['#5FA3CF','#7BB6D8','#9AC9DF','#BADBE4','#D8E9E4'],hot:['#6BA6C6','#8DBCCB','#B3D0CC','#D6DFC6','#F0E6BE'],cloud:['#8FA3AE','#9FB1B9','#B0BFC4','#C2CDCF','#D2D9D8'],
  rain:['#66757F','#75848D','#86949B','#98A4A9','#AAB4B7'],dust:['#B08A55','#BD9964','#C9A875','#D4B788','#DDC59B'],snow:['#A9B4BD','#B7C1C8','#C5CDD2','#D3D9DC','#E0E4E5']};
const faSkyKey=()=>{const w=S.wx,pm=dayProg()>=.5;return w==='storm'?(pm?'rain':'sun'):['typhoon','monsoon','plum','rain','gale'].includes(w)?'rain':w==='cold'?'cloud':FA_SKY[w]?w:'sun';};
function faBuild(){
  const F=faNow(),im=FA.im[S.site],k=faSkyKey(),key=S.site+k;if(FA.key===key)return;FA.key=key;
  const g=cvs(FA_W*FA_K,(FA_H+FA_LIP)*FA_K),x=g.getContext('2d');
  // shade：貼著地面的影子 [中心 x, y, 寬]，水裡的（y 不到 100）在 water 之後畫，岸上的在 edge 之後
  F.at.forEach(([n,a,b])=>{
    // edge：腳下的地，前緣是一顆顆石頭，蓋在第一排岩塊上面，底下壓一道影子，風景和剖面才像同一塊地切開來的
    if(n===F.edge&&im[n]){const i=im[n],c=cvs(i.width,i.height),y=c.getContext('2d');y.drawImage(i,0,0);y.globalCompositeOperation='source-in';y.fillStyle='rgba(22,17,12,.5)';y.fillRect(0,0,c.width,c.height);x.imageSmoothingEnabled=false;[2].forEach(q=>x.drawImage(c,a*FA_K,faSnap(b+q,FA_NEAR)-c.height*FA_NEAR,c.width*FA_NEAR,c.height*FA_NEAR));}
    if(F.toe&&n in F.toe)faToe(x,F,im,n,a,b,F.toe[n]);else faPut(x,F,im,n,a,b);if(n==='water'||n===F.edge)F.shade.forEach(([c,d,w])=>{if((d<100)!==(n==='water'))return;x.fillStyle='rgba(38,42,48,.42)';const k=n==='water'?FA_MID:FA_NEAR,X=faSnap(c-w/2,k),Y=faSnap(d,k),L=faSnap(w,k);x.fillRect(X,Y,L,k);x.fillRect(X+k*2,Y+k,L-k*3,k);});});
  // 陰雨、沙塵：整片風景蓋一層同色的薄霧，愈遠愈淡已經畫在圖裡
  const veil={rain:'rgba(70,86,98,.34)',cloud:'rgba(120,136,146,.14)',dust:'rgba(176,138,85,.42)',snow:'rgba(214,222,228,.4)'}[k];
  if(veil){x.globalCompositeOperation='source-atop';x.fillStyle=veil;x.fillRect(0,0,FA_W*FA_K,FA_H*FA_K);}
  FA.bg=g;
}
function faDraw(){
  const F=faNow(),cv=FA.cv;if(!F||!cv||!cv.width)return;const x=cv.getContext('2d'),im=FA.im[S.site],k=faSkyKey(),W=cv.width,ox=Math.round((W-FA_W*FA_K)/2),t=FA.t;faBuild();
  x.clearRect(0,0,W,(FA_H+FA_LIP)*FA_K);
  const sk=FA_SKY[k];sk.forEach((c,i)=>{x.fillStyle=c;x.fillRect(0,i*42,W,i===4?FA_H*FA_K-168:42);});
  if(k==='sun'||k==='cloud'||k==='hot'){const n=k==='cloud'?6:k==='hot'?2:4;for(let i=0;i<n;i++){const c=im['cloud'+(i%6+1)];if(!c)continue;const w=c.width*FA_FAR,L=W+w+80,p=((i*388+t*(.2+i*.048))%L+L)%L;x.imageSmoothingEnabled=false;x.drawImage(c,Math.round((p-w-ox)/FA_FAR)*FA_FAR+ox,faSnap(2+(i*8)%16*2-(i%2)*8,FA_FAR),w,c.height*FA_FAR);}}
  x.drawImage(FA.bg,ox,0);
  if(F.water&&k!=='dust'){const[a,b,c,d]=F.water,r=seedRng('w'+(t>>2));x.fillStyle='rgba(232,244,236,.55)';for(let i=0;i<7;i++){const px=a+r()*(b-a)|0,py=c+r()*(d-c)|0;if(faOnWater(px,py))x.fillRect(ox+faSnap(px,FA_MID),faSnap(py,FA_MID),(1+(r()*3|0))*FA_MID,FA_MID);}}
  F.anim.forEach(([fr,a,b,n])=>{const f=fr[Math.floor(t/n)%fr.length];faPut(x,F,im,f,a+((F.off||{})[f]||0),b,ox);});
}
// 亮點只畫在露出來的水面：遮住水面的部件先記成一張遮罩
let faMask=null,faMaskOf='';
function faOnWater(px,py){
  if(faMaskOf!==S.site){
    faMaskOf=S.site;const F=faNow(),im=FA.im[S.site],g=cvs(FA_W*FA_K,FA_H*FA_K),x=g.getContext('2d',{willReadFrequently:true});let on=false;
    F.at.forEach(([n,a,b])=>{if(n==='water')on=true;else if(on)faPut(x,F,im,n,a,b);});
    faMask=x.getImageData(0,0,FA_W*FA_K,FA_H*FA_K).data;
  }
  return !faMask[(py*FA_K*FA_W*FA_K+px*FA_K)*4+3];
}
// 每次畫岩壁之後叫一次：放好畫布、量大小
function faMount(){
  faLoad(S.site);const F=faNow();
  if(!F){if(FA.cv)FA.cv.hidden=true;E.outcrop.classList.remove('fa');return;}
  if(!FA.cv){FA.cv=cvs(1,(FA_H+FA_LIP)*FA_K);FA.cv.className='fascene';FA.cv.setAttribute('aria-hidden','true');E.ofwrap.insertBefore(FA.cv,E.outcrop);setInterval(()=>{if(RM||document.hidden||S.view!=='field'||!faNow()||S.pausedAt)return;FA.t++;faDraw();},166);}
  FA.cv.hidden=false;const s=faScale(),w=Math.min(FA_W,Math.ceil(E.ofwrap.clientWidth/s))*FA_K;if(w>0&&FA.cv.width!==w)FA.cv.width=w;FA.cv.style.height=(FA_H+FA_LIP)*s+'px';FA.cv.style.marginBottom=-FA_LIP*s+'px';
  faDraw();
}
