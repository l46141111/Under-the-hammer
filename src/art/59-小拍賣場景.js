
/* ================= 小拍賣的現場 =================
   168×126 一格一像素：後面是牆和布幕，左邊拍賣官的講台，中間偏右是拍品，前面一排是買家的背影（最右邊藍牌子是館長）。 */
const AUW=168,AUH=126,AU_X=[25,64,103,143],AU_LX=104;let auBgC=null;
function auBg(){
  if(auBgC)return auBgC;const c=cvs(AUW,AUH),x=c.getContext('2d'),R=(k,a,b,w,h)=>{x.fillStyle=k;x.fillRect(a,b,w,h);};
  R('#2F4A44',0,0,AUW,70);for(let i=0;i<AUW;i+=12){R('#365550',i,0,6,70);R('#29423C',i,0,1,70);}
  R('#6E4A2C',0,0,AUW,3);R('#94683E',0,3,AUW,1);R('#3B2416',0,4,AUW,1);
  // 布幕：中間兩片往旁邊收，上面一條短幔
  const L=62,W=84;R('#4E1722',L,5,W,67);
  for(let i=0;i<W;i++){const s=Math.sin(i*.62);R(s>.55?'#A83A46':s>-.1?'#8C2B38':'#6B1F2B',L+i,5,1,67);}
  for(let i=0;i<W;i++){const h=9+Math.round(Math.abs(Math.sin(i/W*Math.PI*4))*4);R(Math.sin(i*.9)>0?'#B8444F':'#93303C',L+i,5,1,h);R('#E0B64A',L+i,5+h,1,1);}
  R('#3B2416',L-2,5,2,67);R('#8A5C36',L-3,5,1,67);R('#3B2416',L+W,5,2,67);R('#8A5C36',L+W+2,5,1,67);
  // 壁燈
  [10,156].forEach(a=>{R('#C99A3A',a-1,30,3,8);R('#F7D877',a-3,24,7,6);R('#FFF4CC',a-2,25,5,3);x.fillStyle='rgba(255,226,140,.12)';for(let r=14;r>4;r-=3)x.fillRect(a-r,27-r,r*2+1,r*2+1);});
  // 護牆板、台子
  R('#5A3A22',0,58,L-3,14);R('#5A3A22',L+W+3,58,AUW-L-W-3,14);R('#94683E',0,57,L-3,1);R('#94683E',L+W+3,57,AUW,1);for(let i=4;i<AUW;i+=18)if(i<L-14||i>L+W+3)R('#6E4A2C',i,61,13,8);
  R('#A87848',0,72,AUW,10);R('#C8955C',0,72,AUW,1);for(let i=9;i<AUW;i+=23)R('#8E6238',i,73,1,8);R('#5A3A22',0,81,AUW,2);
  R('#4A3528',0,83,AUW,43);for(let j=88;j<AUH;j+=9)R('#54402F',0,j,AUW,1);
  // 放拍品的台座：鋪絨布
  R('rgba(0,0,0,.28)',AU_LX-22,77,46,3);R('#2B1A12',AU_LX-19,64,38,15);R('#6E4A2C',AU_LX-18,65,36,13);R('#8A5C36',AU_LX-18,65,36,1);R('#4A2F1B',AU_LX+15,65,3,13);R('#E0B64A',AU_LX-7,69,14,5);R('#8A6420',AU_LX-7,73,14,1);
  R('#1E2F5C',AU_LX-21,60,42,5);R('#34509A',AU_LX-21,60,42,2);R('#E0B64A',AU_LX-21,65,42,1);
  return auBgC=c;
}
function auGavel(x,X,Y,up){const R=(k,a,b,w,h)=>{x.fillStyle=k;x.fillRect(X+a,Y+b,w,h);},y=up?-9:0;
  R('#2B1A12',-1,5,12,3);R('#7A4526',0,5,10,2);
  R('#2B1A12',1,y-5,9,10);R('#A9683A',2,y-4,7,8);R('#C98A52',2,y-4,2,8);R('#E0B64A',2,y-3,7,1);R('#E0B64A',2,y+2,7,1);R('#2B1A12',10,y-1,8,3);R('#B87845',10,y,7,1);}
const AU_NUM={3:['111','..1','111','..1','111'],7:['111','..1','.1.','.1.','.1.'],5:['111','1..','111','..1','111'],1:['.1.','11.','.1.','.1.','111']};
function auPaddle(x,X,Y,n,me){const R=(k,a,b,w,h)=>{x.fillStyle=k;x.fillRect(X+a,Y+b,w,h);};
  R('#2B1A12',4,11,4,11);R('#B87845',5,11,2,10);R('#2B1A12',0,0,12,12);R('#2B1A12',-1,1,14,10);R(me?'#2F63B8':'#F7F0DC',0,1,12,10);R(me?'#6E9BE6':'#FFFFFF',0,1,12,1);
  AU_NUM[n].forEach((r,j)=>[...r].forEach((c,i)=>{if(c==='1')R(me?'#FFFFFF':'#A8342A',4+i+(i>1?0:0),3+j,1,1);}));}
function auSweat(x,X,Y,t){const o=Math.floor(t*3)%3;x.fillStyle='#1E3A5C';x.fillRect(X,Y+o,3,1);x.fillRect(X-1,Y+1+o,5,4);x.fillRect(X,Y+5+o,3,1);x.fillStyle='#6EC1F2';x.fillRect(X,Y+1+o,3,4);x.fillStyle='#E4F6FF';x.fillRect(X,Y+2+o,1,2);}
function aucDraw(){
  const x=E.auCv.getContext('2d'),A=AU,t=A.clk||0,sold=A.ph==='sold';x.drawImage(auBg(),0,0);
  // 拍品：極品有一點一點的閃光
  const a=A.art,n=a.width,top=aucIt(A.l).q>=TOPQ,D=A.box&&A.boxA===a?A.box:(A.boxA=a,A.box=(()=>{const d=a.getContext('2d').getImageData(0,0,n,a.height).data;let l=n,r=0,b=0,u=n;for(let i=0;i<n*a.height;i++)if(d[i*4+3]>40){const X=i%n,Y=i/n|0;l=Math.min(l,X);r=Math.max(r,X);b=Math.max(b,Y);u=Math.min(u,Y);}return[l,r,b,u];})());
  const LX=AU_LX-Math.round((D[0]+D[1])/2),LY=60-D[2];x.fillStyle='rgba(255,236,180,.13)';for(let j=0;j<52;j++){const w=8+Math.round(j*.42);x.fillRect(AU_LX-w,9+j,w*2,1);}
  x.drawImage(a,LX,LY,n,a.height);   // 寫明大小：標本圖不寫會被縮成一半
  if(top)for(let k=0;k<4;k++){const f=(t*.7+k*.27)%1;if(f>.4)continue;const X=LX+D[0]+Math.round((D[1]-D[0])*[.12,.85,.45,.7][k]),Y=LY+D[3]+Math.round((D[2]-D[3])*[.25,.2,.05,.7][k]),s=f>.12&&f<.28?2:1;x.fillStyle='#FFE58A';x.fillRect(X-s,Y,s*2+1,1);x.fillRect(X,Y-s,1,s*2+1);x.fillStyle='#FFFFFF';x.fillRect(X,Y,1,1);}
  // 拍賣官站在講台後面
  x.drawImage(A.host,13,26);x.fillStyle='#2B1A12';x.fillRect(9,52,48,28);x.fillStyle='#7A4F2E';x.fillRect(10,53,46,26);x.fillStyle='#9A6A3E';x.fillRect(10,53,46,2);x.fillStyle='#5A3A22';x.fillRect(14,59,38,17);x.fillStyle='#8A5C36';x.fillRect(15,60,36,15);
  auGavel(x,40,46,A.ph==='run'&&A.t%AUC_TICK>AUC_TICK-.35);   // 快敲下去才舉起來
  for(let k=0;k<3;k++){const on=A.ph==='run'?k<A.tick:sold;x.fillStyle='#2B1A12';x.fillRect(19+k*10,63,8,8);x.fillStyle=on?'#F2B93B':'#4A2F1B';x.fillRect(20+k*10,64,6,6);if(on){x.fillStyle='#FFE9A8';x.fillRect(20+k*10,64,6,1);}}
  // 買家背影
  [0,1,2,3].forEach(i=>{const im=i===3?A.me:A.men[i],w=im.width,X=AU_X[i]-(w>>1),up=A.pads[i]&&(A.ph==='run'||sold),out=i<3&&A.out[i]&&A.lead!==i&&A.ph!=='show',Y=AUH-42-(up?1:0)+(out?2:0);
    if(i===3&&A.own)return;
    if(up)auPaddle(x,AU_X[i]+(i===3?-22:8),Y-8,[3,7,5,1][i],i===3);
    x.drawImage(im,X,Y);if(out){x.globalAlpha=.45;x.drawImage(auDim(im),X,Y);x.globalAlpha=1;}
    if(A.lead===i&&A.ph!=='show'){const b=Math.floor(t*4)%2,cx=AU_X[i];x.fillStyle='#2B1A12';x.fillRect(cx-5,Y-9-b,11,3);x.fillRect(cx-4,Y-6-b,9,1);x.fillRect(cx-3,Y-5-b,7,1);x.fillRect(cx-2,Y-4-b,5,1);x.fillStyle='#F2B93B';x.fillRect(cx-4,Y-8-b,9,1);x.fillRect(cx-3,Y-7-b,7,1);x.fillRect(cx-2,Y-6-b,5,1);x.fillRect(cx-1,Y-5-b,3,1);}
    if(A.wet===i)auSweat(x,AU_X[i]+12,Y+3,t);
    // 椅背
    x.fillStyle='#2B1A12';x.fillRect(AU_X[i]-15,AUH-13,30,13);x.fillStyle='#8C2B38';x.fillRect(AU_X[i]-14,AUH-12,28,12);x.fillStyle='#B8444F';x.fillRect(AU_X[i]-14,AUH-12,28,1);x.fillStyle='#E0B64A';x.fillRect(AU_X[i]-15,AUH-13,2,2);x.fillRect(AU_X[i]+13,AUH-13,2,2);});
}
const auDimC=new Map();function auDim(im){if(auDimC.has(im))return auDimC.get(im);const c=cvs(im.width,im.height),x=c.getContext('2d');x.drawImage(im,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#2B2420';x.fillRect(0,0,c.width,c.height);auDimC.set(im,c);return c;}
{
  E.auActs.addEventListener('click',e=>{const b=e.target.closest('[data-au]');if(!b||b.disabled)return;const a=b.dataset.au;if(a==='go')aucGo();else aucMe(a==='jump');});
  E.aucBox.addEventListener('click',e=>{const b=e.target.closest('[data-auc]');if(b&&!b.disabled)aucAct(b.dataset.auc,+b.dataset.i);});
}
