/* 新人物：字母圖＋四肢。light 小寫、中間大寫、暗另一個字母 */
const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),toHex=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join(''),mix=(a,b,t)=>{a=hx(a);b=hx(b);return toHex(a.map((v,i)=>v+(b[i]-v)*t));};
const lit=(c,k)=>{const a=hx(c);return toHex([a[0]*(1+k)+16*k*2,a[1]*(1+k)+10*k*2,a[2]*(1+k*.6)+6*k]);};
const ramp=(c,k)=>[lit(c,k||.24),c,mix(c,'#2C2348',.32),mix(c,'#1C1424',.7)];
const LEG={h:['hair',0],H:['hair',1],G:['hair',2],s:['skin',0],S:['skin',1],D:['skin',2],c:['shirt',0],C:['shirt',1],Q:['shirt',2],v:['vest',0],V:['vest',1],U:['vest',2],p:['pants',0],P:['pants',1],O:['pants',2],b:['boot',0],B:['boot',1],N:['boot',2],l:['strap',0],L:['strap',1],J:['strap',2],r:['scarf',0],R:['scarf',1],T:['scarf',2],k:['pack',0],K:['pack',1],Z:['pack',2],a:['apron',0],A:['apron',1],F:['apron',2],m:['metal',0],M:['metal',1],X:['metal',2],n:['rim',2],x:['pencil',0],j:['pencil',2],y:['gem',0],Y:['gem',1],i:['gem',2],o:['stone',0],O_:0,e:['stone',1],u:['stone',2],w:['wood',0],q:['wood',1],z:['wood',2]};
class Fig{constructor(pal,W=40,H=56){this.W=W;this.H=H;this.g=Array(W*H).fill(null);this.r={};for(const k in pal)this.r[k]=ramp(pal[k],k==='skin'?.13:0);}
 set(x,y,m,t){x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=this.W||y>=this.H)return;this.g[y*this.W+x]=[m,t];}
 map(rows,x,y,flip){rows.forEach((r,j)=>[...r].forEach((ch,i)=>{if(ch==='.'||ch===' ')return;const X=flip?x+r.length-1-i:x+i;if(ch==='E')this.set(X,y+j,'#2A1B1E',0);else if(ch==='W')this.set(X,y+j,'#F6EEDF',0);else if(ch==='_')this.g[(y+j)*this.W+X]=null;else if(LEG[ch])this.set(X,y+j,...LEG[ch]);}));}
 limb(pts,ws,m,dark){ // 一段一段的粗線；左上亮、右下暗
  const n=pts.length-1;for(let j=0;j<this.H;j++)for(let i=0;i<this.W;i++){let best=null;for(let k=0;k<n;k++){const[ax,ay]=pts[k],[bx,by]=pts[k+1],dx=bx-ax,dy=by-ay,L=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((i-ax)*dx+(j-ay)*dy)/L)),px=i-ax-dx*t,py=j-ay-dy*t,d=Math.hypot(px,py),w=ws[k]+(ws[k+1]-ws[k])*t;if(d<=w&&(!best||d-w<best.q))best={q:d-w,s:(px*.9+py*.25)/w};}
   if(best){const t=best.s<-.45?0:best.s>.4?2:1;this.set(i,j,m,Math.min(2,t+(dark?1:0)));}}}
 out(){const o=Array(this.W*this.H).fill(null),c=v=>v&&(v[0][0]==='#'?v[0]:this.r[v[0]][v[1]]);for(let j=0;j<this.H;j++)for(let i=0;i<this.W;i++){const v=this.g[j*this.W+i];if(v){o[j*this.W+i]=c(v);continue;}
   for(const[a,b]of[[0,1],[0,-1],[1,0],[-1,0]]){const x=i+a,y=j+b;if(x<0||y<0||x>=this.W||y>=this.H)continue;const n=this.g[y*this.W+x];if(n){o[j*this.W+i]=n[0][0]==='#'?'#1C1424':this.r[n[0]][3];break;}}}return o;}}
const CX=20,GY=51;   // 身體中線、腳底
/* ---- 頭 ---- */
const HEAD_F=[
"......HHHH..H...",
"...HhhhHHHHHH...",
"..HhhhhHHHHHHG..",
".HhhhHHHHHHHHGG.",
".HhhHHHHHHHHHGG.",
".HhHHHHhhHHHHGG.",
".HHHHhHHHGHHHGG.",
".HHssssSHSSGHGG.",
".HHsGGsssSGGSGG.",
".DsssssssSSSSDD.",
".SssEEsssSEESSD.",
"..ssEEsssSEESD..",
"..ssssssDSSSSD..",
"..SssssDSSSDD..",
"...SssGGGSSDD...",
"....SSSSSDDD....",
"......DDDD......"];
const HEAD_S=[
"....HHHHH..H....",
"...HhhhhHHHHH...",
"..HhhhhHHHHHHH..",
".HhhhHHHHHHHHHH.",
".HhhHHHHHHHHHHH.",
".HHHHHHHHHHhHGG.",
".HHHHHHHHHSsGGs.",
".GHHHHHHHSssssS.",
".GHHHHGSSssGGGs.",
".GGHHGDSSssssss.",
"..GGHGDDSssEEsS.",
"...GGSDSSssEEsss",
"....GSSSSsssssSD",
".....DSSSSssssS.",
".....DDSSSSsGG..",
"......DDDSSSS...",
"......DDDD......"];
const HEAD_B=[
"......HHHH..H...",
"...HhhhHHHHHH...",
"..HhhhhHHHHHHG..",
".HhhhHHHHHHHHGG.",
".HhhHHHHHHHHHGG.",
".HhHHHHHHHHHHGG.",
".HhHHHHHHHHHHGG.",
".HHHHHHHHHHHHGG.",
".HHHHHHHHHHHGGG.",
".SHHHHHHHHHHGGD.",
".SHHHHGHHHGHGGD.",
"..HHHHGHHGHHGG..",
"..GHHGHHHGHGGG..",
"...GGHGHGHGGG...",
"....GSGSGSGG....",
".....SSSSDD.....",
"......DDDD......"];
/* ---- 身體（站著，正面 20 寬） ---- */
const BODY_F=[
"......rRRRRT........",
".....vrrRRRTV.......",
"...cvvcrRRTCVVU.....",
"..ccvvvcRTCQVVUQ....",
"..cCvvVcCJCQVVUQ....",
"..cCvVVcCJCQVVUQ....",
"..cCvVVcCJCQVVUQ....",
"..cQvJJJCmMQJJJQ....",
"..sSvVVVCXCQVVUD....",
"..sSvVVVcCCQVVUD....",
"..sSvVVVcCCQVVUD....",
"..sSvJJJJcCJJJJD....",
"..sSvVVVJCCUVVUD....",
"..ssvVVVJQQUVVUD....",
"..sSUUUULmMLUUUD...."];
const PACK_S=["..kkKK.",".kkKKKZ","kkKKKKZ","kKKKKKZ","lLLLLLJ","kKKKKKZ","kKkkKKZ","kKKKKKZ","kKZZKKZ","KKKKKZZ",".ZZZZZ."];
const BODY_S=[
"..rrRRRT..",
".vvVRRRTC.",
".vVVVVVVcC",
"vvVVVVVVUC",
"vVVVVVVVUC",
"vVVVVVVVUC",
"vVVVVVVVUC",
"vVVVVVJJJQ",
"vVVVVVVVUC",
"vVVVVVVVUC",
"vVVVVVVVUC",
"vVVVVVJJJQ",
"vVVVVVVVUC",
"vVVVVVVVUC",
"UUUUUUUULm"];
const BODY_B=[
"......RRRRRT........",
".....lVVVVVVJ.......",
"...cVLkkKKKKJVQ.....",
"..cCVkkKKKKKZVQQ....",
"..cCkkKKKKKKKZQQ....",
"..cCkKKKKKKKKZQQ....",
"..cCkLLLLLLLLZQQ....",
"..cQkKKKKKKKKZQQ....",
"..sSkKkkkkKKKZSD....",
"..sSkKkKKKZKKZSD....",
"..sSkKkKKKZKKZSD....",
"..sSkKZZZZZKKZSD....",
"..sSKKKKKKKKZZSD....",
"..ssVZZZZZZZZVSD....",
"..sSUUUUUUUUUUSD...."];
/* ---- 走路：八格，大腿和小腿的角度（往前是正的） ---- */
const TH=[26,19,4,-10,-23,-13,14,29],KN=[4,18,8,4,14,46,58,26],FT=[1,0,0,0,2,3,3,1];
const SHOE=[["bbBBN..","bBBBBN.","BBBBBBN","NNNNNNN"],["....bB.","bbBBBBN","bBBBBNN","BBNNN..","NN....."],["bb.....","bBBB...","BBBBBN.","NNBBBBN","...NNNN"],["bbB....","BBBB...","NBBBB..",".NNBBN.","...NNN."]];
const SAX=[[3,0],[2,1],[2,0],[2,0]];
function leg(f,k,hx0,hy,dark){const a=TH[k]*Math.PI/180,b=(TH[k]-KN[k])*Math.PI/180,kx=hx0+Math.sin(a)*7.4,ky=hy+Math.cos(a)*7.4,ax=kx+Math.sin(b)*6.4,ay=ky+Math.cos(b)*6.4;if(f)f.limb([[hx0,hy],[kx,ky],[ax,ay]],[2.9,2.5,2.1],'pants',dark);
 const s=SHOE[FT[k]],o=SAX[FT[k]],x=Math.round(ax)-o[0],y=Math.round(ay)-o[1]+1;if(f)s.forEach((r,j)=>[...r].forEach((ch,i)=>{if(ch!=='.'){const t=LEG[ch][1];f.set(x+i,y+j,'boot',Math.min(2,t+(dark?1:0)));}}));return y+s.length-1;}
function arm(f,sx,sy,sw,dark,bend){const a=sw*Math.PI/180,b=(sw+bend)*Math.PI/180,ex=sx+Math.sin(a)*6.4,ey=sy+Math.cos(a)*6.4,hx1=ex+Math.sin(b)*5,hy1=ey+Math.cos(b)*5;f.limb([[ex,ey],[hx1,hy1]],[1.6,1.7],'skin',dark);f.limb([[sx,sy],[ex,ey]],[2.3,2.1],'shirt',dark);}
function sideWalk(pal,k,o){o=o||{};const f=new Fig(pal),X=CX-1,q=(k+4)%8;let hy=36;const low=Math.max(leg(null,k,X,0),leg(null,q,X,0));hy=GY-low;const sw=o.stand?0:-24*Math.cos(k/8*Math.PI*2);
 if(o.stand){hy=36;}const ty=Math.round(hy)-16,top=ty;
 arm(f,X+1,top+4,o.stand?4:-sw,true,o.stand?6:18);
 if(o.stand){for(const d of[1,0]){f.limb([[X+d*1.5,hy],[X+d*1.5,hy+12]],[2.9,2.2],'pants',!!d);SHOE[0].forEach((r,j)=>[...r].forEach((ch,i)=>{if(ch!=='.')f.set(X-3+d*2+i,GY-3+j,'boot',Math.min(2,LEG[ch][1]+d));}));}}
 else{leg(f,q,X+.5,hy,true);leg(f,k,X-.5,hy,false);}
 f.map(PACK_S,X-11,top+3);f.map(BODY_S,X-5,top);f.map(HEAD_S,X-7,top-16);
 arm(f,X-.5,top+4.5,o.stand?-2:sw,false,o.stand?8:18);return f;}
/* ---- 修復技師 ---- */
const HEAD_T=[
"......hHHG......",
"TT...hHHHHG.....",
".TxxxhHHHHGj....",
".....GHHHGG.....",
"...HhhhGGHHHH...",
"..HhhhhHHHHHHG..",
".HhhhHHHHHHHHGG.",
".HhhHHHHHHHHHGG.",
".HhHHhssSSHHHGG.",
".HHHssssSSSSHGG.",
".HHssssssSSSSGD.",
".DnnnnnssnnnnnD.",
".SnsEEnnnnsEEnD.",
"..nsEEnssnsEEn..",
"..nnnnnDSnnnnn..",
"..SssssDDSSDD..",
"...SssGGGSSDD...",
"....SSSSSDDD....",
"......DDDD......"];
const BODY_T=[
"......aassFF........",
"....cccaDSFcCQ......",
"...ccccaDDFcCCQQ....",
"..cccCCaAAFCCCQQQ...",
"..ccCCaaAAAFCCQQQ...",
"..ccCQaAAAAFCCQQQ...",
"..ccCQaAAAAFCCQQQ...",
"..ccCQaAAAAFCCQQQ...",
"..ccCQaAAAAFCCQQQ...",
"..ccCQFFFFFFCCQQQ...",
"..ccCQaaAAAFCCQQQ...",
"..CCQQaAaAAFCCQQQ...",
"..sSCQaAAAAFCCQSD...",
"..sSCQaFFFFFCCQSD...",
"...SCQaAAAAFCCQD....",
"....CQaAAAAFCCQ.....",
"....CQaAAAAFCCQ.....",
"....CQaAAAFFCCQ.....",
"....CQFFFFFFCCQ.....",
"....QQQPPPPQQQQ....."];
module.exports={BODY_S,PACK_S,HEAD_T,BODY_T,arm,LG:0,BODY_B,sideWalk,Fig,ramp,CX,GY,HEAD_F,HEAD_S,HEAD_B,BODY_F,mix};
