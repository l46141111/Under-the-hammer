/* ================= 人物：館長、技師的圖示、其他所有人 ================= */
// 2026/12/30 Wei 放行：繪本感加一格深色邊框；走路六格，手幾乎不擺、步伐短（「走路感覺太用力了 特別是手部」）。
// 館長和技師的圖在 assets/55a（tools/art/people_pack.py）；其他人在 assets/55b（tools/art/people_all.py），只存正面、側面、背面，走路和邊框在這裡做。
const pplImgC={};
function pplImg(who,n){
  const k=who+'/'+n;if(pplImgC[k])return pplImgC[k];
  const D=PPL_IMG[who],c=cvs(D.w,D.h),x=c.getContext('2d'),im=x.createImageData(D.w,D.h),r=D.r[n],CH='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!#$%&()*+,-/:;<=>?@[]^_{|}~';
  for(let i=0;i<r.length;i++){if(r[i]==='.')continue;const q=CH.indexOf(r[i])*6;for(let j=0;j<3;j++)im.data[i*4+j]=parseInt(D.p.substr(q+j*2,2),16);im.data[i*4+3]=255;}
  x.putImageData(im,0,0);return pplImgC[k]=who==='tech'?c:arCv(c);
}
function pplFlip(im){const c=cvs(im.width,im.height),x=c.getContext('2d');x.translate(im.width,0);x.scale(-1,1);x.drawImage(im,0,0,im.width,im.height,0,0,im.width,im.height);return arCv(c,im.__u);}
function pplMakeMe(){
  if(SC.me)return SC.me;
  const I=n=>pplImg(n[0]==='f'?'me':n[0]==='b'?'meback':'meside',n),six=v=>[0,0,1,2,2,1].map(k=>I(v+k)),R=[1,2,3,4,5,6].map(k=>I('side'+k)),front=I('front'),side=I('side0');
  const wk={1:R,'-1':R.map(pplFlip),f:six('front'),b:six('back')},fr={0:[front,front,front],1:[side,side,side],'-1':[0,0,0].fill(pplFlip(side))};
  return SC.me={me:true,acc:[],pal:{s:'#EEBB99'},cyc:11,hand:19,fr,back:I('back'),wk,w:arW(front),h:arH(front),
    face:{top:46,eyes:[[15,14],[22,14]],mouth:[18,18]}};
}
/* ---------- 其他人 ----------
   z：從腳底往上幾列是會動的腳（褲子從胯下、裙子和長外套從下襬算）；d：側面一步的長度（格）；age：kid 小孩
   n：說明文字怎麼稱呼；v：衣服可以換的顏色 [原本的色相範圍, 換成 [色相, 飽和度倍數, 亮度倍數]…]，同一個人才不會一直撞衫 */
const PPL_WHO={
  zhou:{z:17},kun:{z:17},lin:{z:9},you:{z:6,d:4,kid:1},fan:{z:17},
  guard:{z:17},teacher:{z:6,d:4,n:['帶隊的老師']},courier:{z:17},reporter:{z:17,acc:['camera']},collector:{z:17,d:4},prof:{z:17,d:4},
  student:{z:11,d:4,kid:1},student2:{z:8,d:4,kid:1,n:['一個綁辮子的小學生','校外教學的小朋友','一個戴黃帽子的小學生']},
  girl22:{z:10,n:['一位小姐','一位大學生','一位背著帆布袋的小姐'],v:[190,225,[0,.75,.9],[150,.6,.85],[275,.6,1]]},
  hoodie:{z:17,n:['一位先生','一位大學生','一位年輕人'],v:[80,160,[215,2.2,.72],[2,2.4,.78],[42,3,.95],[260,.4,.75]]},
  dress:{z:6,d:4,n:['一位小姐','一位阿姨','一位媽媽']},
  granny:{z:15,d:3,n:['一位阿嬤','一位奶奶'],v:[265,315,[190,1.1,.85],[345,1.1,1]]},gramps:{z:17,d:3,cane:1,n:['一位阿伯','一位阿公','一位老先生']},
  tourist:{z:13,acc:['camera'],n:['一位背著背包的遊客','一位觀光客','一位外地來的遊客'],v:[-10,7,[205,.7,.85],[38,.95,.85],[268,.45,.85]]},
  boy2:{z:11,d:4,kid:1,n:['一個小男生','一個小朋友'],v:[85,165,[2,1.6,1],[212,1.5,1],[35,2,1]]},
  bob:{z:7,d:3,kid:1,n:['一個小女生','一個小朋友'],v:[190,225,[345,1.1,1.1],[130,.6,.95]]},cap:{z:9,d:3,kid:1,n:['一個小男生','一個小弟弟','一個小朋友'],v:[-12,5,[210,.8,.85],[135,.5,.7]]},
  uk:{z:9,n:['一位先生','一位穿大衣的客人']},coat:{z:9,n:['一位小姐','一位戴毛帽的客人'],v:[300,340,[215,1,.95],[150,.9,.85],[18,1.1,1]]},
  mm1:{z:5,d:3,n:['一位客人','一位先生'],v:[130,185,[215,1.3,1.1],[268,.9,1.1],[8,1.2,1.1]]},mm2:{z:5,d:3,n:['一位客人','一位太太']},mm3:{z:5,d:3,n:['一位阿伯','一位先生']},
  de:{z:17,n:['一位先生','一位礦物迷']},us:{z:17,n:['一位小姐','一位礦物迷']},
  auntie:{z:17,n:['一位阿姨','一位太太'],v:[165,200,[350,1.1,.95],[265,.8,1]]},uncle:{z:17,n:['一位先生','一位大叔'],v:[205,230,[0,.9,.9],[150,.7,.85]]}
};
const PPL_KIND={guard:['guard'],teacher:['teacher'],student:['student','student2'],reporter:['reporter'],collector:['collector'],prof:['prof'],old:['granny','gramps','granny','gramps'],
  tourist:['tourist'],kid:['bob','cap','boy2'],courier:['courier']};
// 這個人是誰：認識的人固定，其他照身分、地方和季節挑，而且避開剛剛才出現過的
const pplLast=[],pplVi={};
function pplPick(kind,staff){
  const mm=S&&S.region==='mm',tw=!S||S.region==='tw'||S.view==='museum',win=typeof winterNow==='function'&&winterNow();
  let L=PPL_KIND[kind]&&PPL_KIND[kind].filter(w=>PPL_WHO[w]);
  if(mm&&(kind==='adult'||kind==='old'))L=['mm1','mm2','mm3'];
  else if(staff)L=tw?['auntie','uncle','granny','auntie','uncle','hoodie']:({de:['de','prof','coat'],us:['us','de','hoodie'],uk:['uk','prof','coat'],ma:['hoodie','girl22','dress']})[S.region]||['de','us','uk'];
  else if(!L)L=tw?(win?['uk','coat','hoodie','auntie','dress','coat']:['girl22','hoodie','dress','hoodie','girl22','auntie','uncle']):win?['uk','coat','de','us','coat','uk']:['de','us','uk','girl22','hoodie','dress'];
  const n=new Set(L).size,here=((S&&S.view==='market'?SC.market&&SC.market.ppl:S&&S.view==='museum'?HALL.ppl:null)||[]).map(p=>p.P.who),f=L.filter(w=>!pplLast.slice(-Math.min(3,n-1)).includes(w)||n===1),g=f.filter(w=>!here.includes(w)),w=pick(g.length&&kind!=='student'?g:f.length?f:L);pplLast.push(w);if(pplLast.length>6)pplLast.shift();return w;
}
const pplHsl=(r,g,b)=>{r/=255;g/=255;b/=255;const M=Math.max(r,g,b),m=Math.min(r,g,b),l=(M+m)/2,d=M-m;if(!d)return[0,0,l];const s=d/(1-Math.abs(2*l-1)),h=M===r?((g-b)/d+6)%6:M===g?(b-r)/d+2:(r-g)/d+4;return[h*60,s,l];};
const pplRgb=(h,s,l)=>{h=(h+360)%360;const c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs(h/60%2-1)),m=l-c/2,q=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];return q.map(v=>Math.round((v+m)*255));};
const PPL_CH='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!#$%&()*+,-/:;<=>?@[]^_{|}~';
// 40×60 一格的原圖（沒有邊框）；tone：遠的那隻腳要暗一點
function pplRaw(who,k,vi,tone){
  const D=PPL_ALL[who],[x0,y0,w,h,r]=D[k+1],V=PPL_WHO[who].v,c=cvs(40,60),x=c.getContext('2d'),im=x.createImageData(w,h),pal=[];
  for(let i=0;i<D[0].length;i+=6){let q=[0,2,4].map(j=>parseInt(D[0].substr(i+j,2),16));
    if(vi&&V){const[H,Q,l]=pplHsl(...q),hh=H>V[1]&&V[0]<0?H-360:H,t=V[1+vi];if(hh>=V[0]&&hh<=V[1]&&Q>.1&&l>.13&&!(V[0]<0&&Q<.5))q=pplRgb(t[0],Math.min(.85,Q*t[1]),Math.min(.94,l*t[2]));}
    pal.push(tone?q.map(v=>Math.round(v*tone)):q);}
  for(let i=0;i<r.length;i++){if(r[i]==='.')continue;const q=pal[PPL_CH.indexOf(r[i])];im.data.set([q[0],q[1],q[2],255],i*4);}
  x.putImageData(im,x0,y0);return c;
}
// 描一格深色邊框；legs 以下、兩腿中間不描
function pplLine(c,legs){
  const W=c.width,H=c.height,x=c.getContext('2d'),im=x.getImageData(0,0,W,H),d=im.data,on=(i,j)=>i>=0&&j>=0&&i<W&&j<H&&d[(j*W+i)*4+3]===255,out=[];
  for(let j=0;j<H;j++){let a=W,b=-1;for(let i=0;i<W;i++)if(on(i,j)){if(i<a)a=i;b=i;}
    for(let i=0;i<W;i++){if(on(i,j)||(j>legs&&i>a&&i<b))continue;if(on(i,j+1)||on(i,j-1)||on(i+1,j)||on(i-1,j))out.push(j*W+i);}}
  out.forEach(i=>d.set([38,24,26,255],i*4));x.putImageData(im,0,0);return c;
}
const PPL_FOOT=59,pplC={};   // 腳底在第 58 列，59 列是邊框
// 做出一個人的所有畫格。側面走路六格：近的腳往後踩三格、往前收三格，遠的腳差半圈；手和身體不動，踩下去時低一格
function pplBuild(who,vi){
  const key=who+(vi||0);if(pplC[key])return pplC[key];
  const O=PPL_WHO[who],z=O.z,d=O.d||5,y0=PPL_FOOT-z,top=PPL_ALL[who][1][1]-1,cut=Math.max(0,Math.min(top,PPL_ALL[who][2][1]-1,PPL_ALL[who][3][1]-1)-1)&~1,F=pplRaw(who,0,vi),D=pplRaw(who,1,vi),B=pplRaw(who,2,vi),far=pplRaw(who,1,vi,.72);
  const done=(c,legs)=>{const o=cvs(40,60-cut);pplLine(c,legs);o.getContext('2d').drawImage(c,0,-cut);return arCv(o);};
  const cane=(g,x,y,up)=>{g.fillStyle='#A36440';g.fillRect(x,y,2,PPL_FOOT-y-up);g.fillStyle='#864937';g.fillRect(x+1,y,1,PPL_FOOT-y-up);g.fillRect(x,PPL_FOOT-2-up,2,2);g.fillStyle='#A36440';g.fillRect(x-2,y,3,2);};
  const still=(im,k)=>{const c=cvs(40,60),g=c.getContext('2d');g.drawImage(im,0,0);if(O.cane&&k===2)cane(g,30,42,0);if(O.cane&&k===1)cane(g,20,42,0);return done(c,k===1?99:41);};
  // 正面、背面：兩隻腳輪流抬
  const step=(im,l,dy,k)=>{const c=cvs(40,60),g=c.getContext('2d'),q=Math.min(z,12),h=PPL_FOOT-q;
    [0,1].forEach(s=>{const up=l===s?2:0;g.drawImage(im,s*20,h,20,q,s*20,h-up,20,q);});g.drawImage(im,0,0,40,h,0,dy,40,h);if(O.cane&&k===2)cane(g,30,42+dy,l===1?2:0);return done(c,41);};
  const six=(im,k)=>{const a=[step(im,0,0,k),step(im,2,1,k),step(im,1,0,k)];return[0,0,1,2,2,1].map(i=>a[i]);};
  // 側面：腳每一列照高度往前後推，鞋子整塊推
  const OFF=[1,.36,-.36,-1,-.36,.36],UP=[0,0,0,0,2,1],HIP=Math.max(z,17);
  const leg=(g,im,f)=>{const D2=OFF[f]*d;for(let i=0;i<z;i++){const t=Math.min(1,(HIP-z+i+1)/(HIP-3));g.drawImage(im,0,y0+i,40,1,Math.round(D2*t),y0+i-UP[f],40,1);}};
  const walk=f=>{const c=cvs(40,60),g=c.getContext('2d'),dy=f%3===0?1:0;leg(g,far,(f+3)%6);leg(g,D,f);g.drawImage(D,0,0,40,y0,0,dy,40,y0);if(O.cane)cane(g,20+(f<3?1-f:f-4),42+dy,f>3?1:0);return done(c,99);};
  const front=still(F,0),side=still(D,1),R=[0,1,2,3,4,5].map(walk),sideL=pplFlip(side);
  return pplC[key]={who,kid:!!O.kid,acc:(O.acc||[]).concat(O.cane?['cane']:[]),names:O.n||null,cyc:d*2.2,hand:O.kid?arH(front)-13:19,
    fr:{0:[front,front,front],1:[side,side,side],'-1':[sideL,sideL,sideL]},back:still(B,2),wk:{1:R,'-1':R.map(pplFlip),f:six(F,0),b:six(B,2)},w:arW(front),h:arH(front),cut};
}
function pplMake(kind,npc,staff){
  const who=npc&&PPL_ALL[npc]?npc:pplPick(kind,staff),V=PPL_WHO[who].v;
  const n=V?V.length-1:1,vi=((pplVi[who]??Math.floor(rnd()*n))+1+Math.floor(rnd()*Math.max(1,n-1)))%n;pplVi[who]=vi;   // 同一個人接連出現時，衣服一定換顏色
  return Object.assign({},pplBuild(who,vi),{npc:npc||null,kind});
}
// 現在該畫哪一格：走路照走過的距離換格（一圈 cyc 個單位），腳才不會在地上滑
function pplCel(p){
  const P=p.P;if(p.st==='look')return P.back;if(p.st!=='walk')return P.fr[p.staff&&p.dir||0][0];
  const g=p.path&&p.path[0]||{x:p.tx??p.x,y:p.ty??p.y},dx=g.x-p.x,dy=g.y-p.y,v=Math.abs(dx)>Math.max(.3,Math.abs(dy)*.4)?Math.sign(dx):dy<0?'b':'f';
  return P.wk[v][Math.floor((p.anim||0)*(p.speed||12)*6/P.cyc)%6];
}
