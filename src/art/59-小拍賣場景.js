/* ================= 小拍賣的現場 =================
   畫面 200×166 格，三層粗細照 art/scenes/README.md；圖是 Gemini 畫的（assets/59a，構圖見 art/scenes/auction/layout.md）。
   正中間是拍品和價格板，左邊拍賣官的講台，右邊電話委託桌，前面三排是坐著的買家，只看得到頭和肩膀；會舉牌的四位在最前面一排（最右邊藍牌子是館長），其他人只是來看的。 */
const AUW=200,AUH=166,AU_X=[30,76,124,170],AU_LX=100;
GART.auc={im:{},ok:false};GART.park={im:{},ok:false};gaLoad('auc',ART_AUC,()=>{});gaLoad('park',ART_PARK,()=>{});
E.auCv.width=AUW*AR3;E.auCv.height=AUH*AR3;arCtx(E.auCv,AR3);
const auPut=(x,k,cx,b)=>gaStand('auc',x,k,cx,b);
const auShade=(x,cx,b,w,h=2)=>{x.fillStyle='rgba(30,14,8,.32)';x.fillRect(cx-w/2,b-h/2,w,h);x.fillRect(cx-w/2+2,b-h/2-1,w-4,h+2);};
// 坐著的人：背影只畫到腰，椅背蓋住肩膀以下。top 是椅背上緣
const auTopC=new Map(),auTop=im=>{if(!auTopC.has(im)){const d=im.getContext('2d').getImageData(0,0,im.width,im.height).data;let j=0;while(j<im.height-1&&!d.subarray(j*im.width*4,(j+1)*im.width*4).some((v,i)=>i%4===3&&v>40))j++;auTopC.set(im,j*arH(im)/im.height);}return auTopC.get(im);};
const AU_HD=13,auHead=(im,top)=>top-AU_HD-auTop(im);   // 頭頂比椅背高 13 格，圖要從哪裡開始畫
function auSit(x,im,cx,y){const h=Math.min(arH(im),auTop(im)+AU_HD+4),k=im.height/arH(im);x.drawImage(im,0,0,im.width,h*k,hq(cx-arW(im)/2),hq(y),arW(im),h);}
const auChair=(x,cx,top)=>gaPut('auc',x,'chair',cx-arW(GART.auc.im.chair)/2,top);
// 來看熱鬧的人：大人都挑，同一個人換衣服顏色算不同人，前後左右不重複；每一場不一樣，留兩張空椅子
const AU_ROW=[[121,[7,30,53,76,124,147,170,193]],[136,[18.5,41.5,64.5,135.5,158.5,181.5]],[151,[7,53,147,193]]],AU_CAST=['girl22','coat','uncle','dress','hoodie','gramps','auntie','uk','granny','tourist','us','collector','reporter','de','prof'];
function auCrowd(A){
  const no=new Set([...A.A.who,A.telWho]),L=[];for(let v=0;v<4;v++)AU_CAST.forEach(w=>{const V=PPL_WHO[w].v;if(!no.has(w)&&!(w==='uncle'&&v===A.hostV)&&!(w==='coat'&&v>1)&&v<(V?V.length-1:1))L.push([w,v]);});
  const d=S.day|0,n=L.length,k=d*5%n,Q=[...L.slice(k),...L.slice(0,k)].sort((a,b)=>a[1]-b[1]),seat=[],used=[];   // 每種人先各來一位，不夠才換衣服再來，而且要坐得遠遠的
  AU_ROW.forEach(([top,X],r)=>X.forEach((cx,i)=>{const free=(r===0&&i===(d%2?2:5))||(r===1&&i===(d%3));if(free||!Q.length){seat.push([top,cx,null]);return;}const far=q=>Math.min(999,...used.filter(u=>u[0]===q[0]).map(u=>Math.abs(u[1]-cx)+Math.abs(u[2]-top))),q=Q.find(q=>far(q)>75)||Q.reduce((a,b)=>far(b)>far(a)?b:a);Q.splice(Q.indexOf(q),1);used.push([q[0],cx,top]);const[w,v]=q,c=pplRaw(w,2,v);pplLine(c,41);seat.push([top,cx,arCv(c)]);}));return seat;
}
function auRow(x,A,top){A.seat.filter(s=>s[0]===top).forEach(([t,cx,im])=>{if(im)auSit(x,im,cx,auHead(im,t));auChair(x,cx,t);});}
let auBgC=null;
function auBg(){
  if(auBgC||!GART.auc.ok)return auBgC;const c=cvs(AUW*AR3,AUH*AR3),x=arCtx(c,AR3),I=GART.auc.im;
  x.drawImage(I.room,0,0);auPut(x,'pic1',36,56);auPut(x,'pic2',164,61);
  // 燈照在拍品後面的牆上：一階一階的亮度，沒有光束
  [[46,.05],[36,.05],[25,.06]].forEach(([r,a])=>{x.fillStyle=`rgba(255,214,150,${a})`;for(let j=-r;j<=r;j+=2){const w=Math.round(Math.sqrt(r*r-j*j));if(66+j>27&&66+j<105)x.fillRect(AU_LX-w,66+j,w*2,2);}});
  auPut(x,'board',AU_LX,43);
  const L=I.spot,f=cvs(L.width,L.height),fx=f.getContext('2d');fx.translate(L.width,0);fx.scale(-1,1);fx.drawImage(L,0,0,L.width,L.height);arCv(f,L.__u);x.drawImage(f,58,31);x.drawImage(L,132,31);
  auShade(x,AU_LX,118,56);auPut(x,'plinth',AU_LX,119);[['#4A1712',93,100,14,6],['#C9A052',94,101,12,4],['#E8C987',94,101,12,1]].forEach(([k,a,b,w,h])=>{x.fillStyle=k;x.fillRect(a,b,w,h);});return auBgC=c;
}
const AU_NUM={3:['111','..1','111','..1','111'],7:['111','..1','.1.','.1.','.1.'],5:['111','1..','111','..1','111'],1:['.1.','11.','.1.','.1.','111']};
function auPaddle(x,X,Y,n,me){const R=(k,a,b,w,h)=>{x.fillStyle=k;x.fillRect(X+a,Y+b,w,h);};
  R('#2B1A12',4,11,4,11);R('#B87845',5,11,2,10);R('#2B1A12',0,0,12,12);R('#2B1A12',-1,1,14,10);R(me?'#2F63B8':'#F7F0DC',0,1,12,10);R(me?'#6E9BE6':'#FFFFFF',0,1,12,1);
  AU_NUM[n].forEach((r,j)=>[...r].forEach((c,i)=>{if(c==='1')R(me?'#FFFFFF':'#A8342A',4+i+(i>1?0:0),3+j,1,1);}));}
const auSweatPx=[[1,0,'#1E3A5C'],[0,1,'#1E3A5C'],[1,1,'#6EC1F2'],[2,1,'#1E3A5C'],[0,2,'#1E3A5C'],[1,2,'#E4F6FF'],[2,2,'#1E3A5C'],[1,3,'#1E3A5C']];
const auSweat=(x,X,Y,t)=>{const o=Math.floor(t*3)%3;auSweatPx.forEach(([a,b,k])=>{x.fillStyle=k;x.fillRect(X+a,Y+b+o,1,1);});};
function aucDraw(){
  const x=E.auCv.getContext('2d'),A=AU,t=A.clk||0,sold=A.ph==='sold',bg=auBg();if(!bg)return;x.drawImage(bg,0,0,AUW,AUH);
  // 拍品：站在絨布上，照看得到的範圍置中；極品有一點一點的閃光
  const a=A.art,n=a.width,top=aucIt(A.l).q>=TOPQ,D=A.box&&A.boxA===a?A.box:(A.boxA=a,A.box=(()=>{const d=a.getContext('2d').getImageData(0,0,n,a.height).data;let l=n,r=0,b=0,u=n;for(let i=0;i<n*a.height;i++)if(d[i*4+3]>40){const X=i%n,Y=i/n|0;l=Math.min(l,X);r=Math.max(r,X);b=Math.max(b,Y);u=Math.min(u,Y);}return[l,r,b,u];})());
  const LX=AU_LX-(D[0]+D[1]+1)/2,LY=91-D[2];x.fillStyle='rgba(8,14,40,.45)';const sw=(D[1]-D[0])*.3;x.fillRect(AU_LX-sw,90,sw*2,2);x.fillRect(AU_LX-sw-2,91,sw*2+4,1);
  x.drawImage(a,LX,LY,n,a.height);   // 寫明大小：標本圖不寫會被縮成一半
  if(top)for(let k=0;k<4;k++){const f=(t*.7+k*.27)%1;if(f>.4)continue;const X=LX+D[0]+Math.round((D[1]-D[0])*[.12,.85,.45,.7][k]),Y=LY+D[3]+Math.round((D[2]-D[3])*[.25,.2,.05,.7][k]),s=f>.12&&f<.28?2:1;x.fillStyle='#FFE58A';x.fillRect(X-s,Y,s*2+1,1);x.fillRect(X,Y-s,1,s*2+1);x.fillStyle='#FFFFFF';x.fillRect(X,Y,1,1);}
  // 價格板：現在的價錢；自己領先是金色
  if(A.lead>=0){x.fillStyle=A.lead===3?'#FFD36A':'#F4EEDC';x.font='9px "PixelTC",monospace';x.textAlign='center';x.textBaseline='middle';x.fillText(nt(A.P),AU_LX,36);}
  // 電話委託桌和接電話的人
  auShade(x,164,118,44);x.drawImage(A.tel,164-arW(A.tel)/2,112-arH(A.tel));auPut(x,'desk',164,119);
  // 拍賣官站在講台後面，快敲下去才舉起槌子
  auShade(x,36,122,46);x.drawImage(A.host,36-arW(A.host)/2,95-arH(A.host));auPut(x,'rostrum',36,123);
  const up=A.ph==='run'&&A.t%AUC_TICK>AUC_TICK-.35;gaPut('auc',x,'block',46,79);gaPut('auc',x,'gavel',44,up?67:74);
  for(let k=0;k<3;k++){const on=A.ph==='run'?k<A.tick:sold;x.fillStyle='#3A2010';x.fillRect(27.5+k*6,101,5,5);x.fillStyle=on?'#F2B93B':'#6B4222';x.fillRect(28.5+k*6,102,3,3);if(on){x.fillStyle='#FFE9A8';x.fillRect(28.5+k*6,102,3,1);}}
  // 後面兩排和最前面一排的觀眾，不會動，先畫好存起來
  if(!A.seat){A.seat=auCrowd(A);A.crowd=cvs(AUW*AR3,AUH*AR3);const g=arCtx(A.crowd,AR3);AU_ROW.forEach(r=>auRow(g,A,r[0]));}
  x.drawImage(A.crowd,0,0,AUW,AUH);
  // 會舉牌的四位
  const TOP=AU_ROW[2][0];
  [0,1,2,3].forEach(i=>{const cx=AU_X[i];if(i===3&&A.own){auChair(x,cx,TOP);return;}const im=i===3?A.me:A.men[i],up=A.pads[i]&&(A.ph==='run'||sold),out=i<3&&A.out[i]&&A.lead!==i&&A.ph!=='show',Y=auHead(im,TOP)-(up?1:0)+(out?2:0),H=Y+auTop(im);
    if(up)auPaddle(x,cx+(i===3?-20:8),H-5,[3,7,5,1][i],i===3);
    auSit(x,im,cx,Y);if(out){x.globalAlpha=.45;auSit(x,auDim(im),cx,Y);x.globalAlpha=1;}
    if(A.lead===i&&A.ph!=='show'){const b=Math.floor(t*4)%2;[['#2B1A12',-5,-9,11,3],['#2B1A12',-4,-6,9,1],['#2B1A12',-3,-5,7,1],['#2B1A12',-2,-4,5,1],['#F2B93B',-4,-8,9,1],['#F2B93B',-3,-7,7,1],['#F2B93B',-2,-6,5,1],['#F2B93B',-1,-5,3,1]].forEach(([k,p,q,m,h])=>{x.fillStyle=k;x.fillRect(cx+p-.5,H+q-b,m,h);});}
    if(A.wet===i)auSweat(x,cx-11,H+4,t);
    auChair(x,cx,TOP);});
}
const auDimC=new Map();function auDim(im){if(auDimC.has(im))return auDimC.get(im);const c=arCv(cvs(im.width,im.height),im.__u||1),x=c.getContext('2d');x.drawImage(im,0,0,im.width,im.height);x.globalCompositeOperation='source-in';x.fillStyle='#2B2420';x.fillRect(0,0,c.width,c.height);auDimC.set(im,c);return c;}
{
  E.auActs.addEventListener('click',e=>{const b=e.target.closest('[data-au]');if(!b||b.disabled)return;const a=b.dataset.au;if(a==='go')aucGo();else aucMe(a==='jump');});
  E.aucBox.addEventListener('click',e=>{const b=e.target.closest('[data-auc]');if(b&&!b.disabled)aucAct(b.dataset.auc,+b.dataset.i);});
}
