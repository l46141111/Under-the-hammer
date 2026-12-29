/* ================= 新的人物：玩家（館長）和技師的圖示 ================= */
// 2026/12/30 Wei 放行：繪本感加一格深色邊框；走路六格，手幾乎不擺、步伐短（「走路感覺太用力了 特別是手部」）。
// 圖在 assets/55a，由 tools/art/people_pack.py 產生。其他人（訪客、攤販、認識的人）還是 26、41 的舊畫法，等新圖再換。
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
  return SC.me={me:true,acc:[],pal:{s:'#EEBB99'},hs:'short',fr,back:I('back'),wk,w:arW(front),h:arH(front),
    face:{top:46,eyes:[[15,14],[22,14]],mouth:[18,18]}};
}
// 玩家現在該畫哪一格：走路照走過的距離換格（一圈 11 個單位），腳才不會在地上滑
function pplMeCel(p){
  const P=p.P;if(p.st==='look')return P.back;if(p.st!=='walk')return P.fr[0][0];
  const dx=(p.tx??p.x)-p.x,dy=(p.ty??p.y)-p.y,v=Math.abs(dx)>.3?Math.sign(dx):dy<0?'b':'f';
  return P.wk[v][Math.floor((p.anim||0)*(p.speed||16)*6/11)%6];
}
