// 圖的大小（單位）：兩倍解析度的畫布 __u=2
const arW=c=>c.width/(c.__u||1),arH=c=>c.height/(c.__u||1);
/* ================= 展示廳：看得見的博物館 ================= */
// 邏輯解析度：高 168、寬依畫面 220–640；整數倍放大保持像素清楚。
// y：0–12 天花板、12–96 牆、96–110 護牆板、110 以下是地板。
const HH=168,HCASE_B=114,HPLAT_B=136,HROPE_B=146,HVIT_B=160,PW=104;   // PW：大型展台寬度
const HALL={on:false,cv:null,cx:null,off:null,g:null,bg:null,key:'',W:0,s:1,lay:null,ppl:[],nav:null,raf:0,last:0,f:0,motes:[],tw:null,flash:[],capAt:0,capPri:0,bigC:{},txtC:{},lastKind:''};
const HT={ // 裝潢：1 = 一、二星；2 = 三、四星；3 = 五星
  1:{ceil:'#D9CDB4',ceilD:'#B9AC90',track:'#5E4E3E',wall:'#ECE3D0',wallP:'#E3D9C4',rail:'#C9B48C',railH:'#F7F0E2',wain:'#7B5B3F',wainH:'#9C7652',wainD:'#5A4130',fl:['#BC8F5F','#B38657'],flS:'#9A6F45',
     plinth:'#6A4C35',plinthH:'#8A6446',plinthD:'#553C2A',frame:'#3E3833',frameH:'#6A6158',inside:'#DED5C2',insideD:'#CFC5B0',riser:'#2E2A27',trim:null,
     dais:'#9A9285',daisH:'#B9B1A3',daisD:'#77705F',post:'#9AA4AA',postH:'#E2E6E8',rope:'#2F5D7C',ropeD:'#22465E',door:'#5E4532',lit:[255,244,214],litA:.06,plate:'#EFE7D3'},
  2:{ceil:'#1E2B2A',ceilD:'#131C1B',track:'#9C7A36',wall:'#2E4B48',wallP:'#36574F',rail:'#C9A24A',railH:'#F2D58A',crown:'#D9CBA8',wain:'#3E2A1E',wainH:'#5C4030',wainD:'#24180F',fl:['#BF9366','#AF8458'],flS:'#8C6440',
     plinth:'#2A2626',plinthH:'#433C3B',plinthD:'#191615',frame:'#B8913E',frameH:'#EBCB78',inside:'#3A302A',insideD:'#2C2420',riser:'#5A4C42',trim:'#C9A24A',
     dais:'#2F2D2E',daisH:'#4E4A4C',daisD:'#1C1B1C',post:'#B08A3A',postH:'#EBCB78',rope:'#9E2F2F',ropeD:'#721F1F',door:'#3A281C',lit:[255,232,180],litA:.15,plate:'#E9D9A8'},
  3:{ceil:'#2A1A1E',ceilD:'#1B1013',track:'#B0903E',wall:'#4A2430',wallP:'#552B39',rail:'#D4AE52',railH:'#F6DE98',crown:'#EFE3C6',wain:'#2E1E18',wainH:'#4C3428',wainD:'#1A110D',fl:['#ECE6DB','#E0D9CC'],flS:'#C9C0AF',
     plinth:'#1E1C1E',plinthH:'#38343A',plinthD:'#121012',frame:'#C9A24A',frameH:'#F2D58A',inside:'#382C2C',insideD:'#2A2020',riser:'#5A4848',trim:'#D4AE52',
     dais:'#EDE8DE',daisH:'#FFFFFF',daisD:'#C2BAAA',post:'#C9A24A',postH:'#F2D58A',rope:'#8E2430',ropeD:'#661821',door:'#2A1A14',lit:[255,232,180],litA:.16,plate:'#EAD9A6',marble:true}
};
const hallTier=()=>S.star>=5?3:S.star>=3?2:1;
function hR(c,col,x,y,w,h){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
function hL(c,col,x0,y0,x1,y1){c.fillStyle=col;let dx=Math.abs(x1-x0),sx=x0<x1?1:-1,dy=-Math.abs(y1-y0),sy=y0<y1?1:-1,e=dx+dy;for(let k=0;k<600;k++){c.fillRect(x0,y0,1,1);if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx;}if(e2<=dx){e+=dx;y0+=sy;}}}
function gridCanvas(g,pal){const h=g.length,w=g[0].length,c=cvs(w,h),x=c.getContext('2d');for(let y=0;y<h;y++)for(let i=0;i<w;i++){const v=g[y][i];if(v==null)continue;x.fillStyle=(pal&&pal[v])||v;x.fillRect(i,y,1,1);}return c;}
// bigArtCanvas：V80 改成兩倍（Scale2x），放在 V80 共用模組（mod_hall2）
function upiCanvas(id){const ic=iconTool(id,32);if(ic)return arCv(ic);const d=UPI[id];if(!d)return null;const pal={};d.p.forEach((c,k)=>pal['abcdefghijklmnopqrstuvwxyzABCDEFGHIJ'[k]]=c);return gridCanvas(d.r.map(r=>[...r].map(ch=>ch==='.'?null:ch)),pal);}
// 用遊戲的像素字型寫字，再把半透明的邊緣去掉，放大後才會清楚
function hallText(txt,col,size){
  const key=txt+col+size;if(HALL.txtC[key])return HALL.txtC[key];
  const f=`${size||12}px PixelTC`,m=cvs(1,1).getContext('2d');m.font=f;const w=Math.ceil(m.measureText(txt).width)+2,h=(size||12)+4;
  const c=cvs(w,h),x=c.getContext('2d');x.font=f;x.textBaseline='top';x.fillStyle='#000';x.fillText(txt,1,1);
  const im=x.getImageData(0,0,w,h),[r,g,b]=hx(col);for(let i=0;i<im.data.length;i+=4){if(im.data[i+3]>=120){im.data[i]=r;im.data[i+1]=g;im.data[i+2]=b;im.data[i+3]=255;}else im.data[i+3]=0;}
  x.putImageData(im,0,0);if(document.fonts&&document.fonts.check&&!document.fonts.check(f))return c;return HALL.txtC[key]=c;
}

/* ---------- 版面：展示櫃、大型展台、獨立展示櫃、長椅、盆栽 ---------- */
function hallLayout(W){
  const SRC=hallSrc(),n=SRC.cases.length,np=SRC.plat.length,T=hallTier(),L={W,T,wall:[],vit:[],plats:[],obs:[],deco:[],hits:[],bench:null,plant:{x:W-20}};
  const x0=35,x1=W-35,span=x1-x0,nw=Math.max(1,Math.floor(span/30));
  // 一座大型展台而且兩邊放得下：展台正後方的牆不放展示櫃，骨架才不會跟後面的標本疊在一起；放不下的改成兩側地板上的獨立展示櫃
  const side=Math.floor((span-PW-10)/2/30),floorN=2*Math.max(0,Math.floor((W/2-PW/2-56)/30)+1),split=np===1&&side>0&&n-side*2<=floorN;
  const nWall=split?Math.min(n,side*2):Math.min(n,nw),pitch=Math.min(110,span/Math.max(1,nWall));
  if(split){const nl=Math.ceil(nWall/2),sw=(span-PW-10)/2;L.wallGap=[W/2];
    for(let k=0;k<nWall;k++){const l=k<nl,m=l?nl:nWall-nl,p2=Math.min(60,sw/m),q=l?k:k-nl,x=Math.round((l?x0:x1-sw)+(sw-p2*m)/2+q*p2+(p2-26)/2);L.wall.push({ci:k,x});L.hits.push({ci:k,x0:x,y0:68,x1:x+26,y1:HCASE_B});}}
  else{const st=x0+(span-pitch*nWall)/2+(pitch-26)/2;
    for(let k=0;k<nWall;k++){const x=Math.round(st+k*pitch);L.wall.push({ci:k,x});L.hits.push({ci:k,x0:x,y0:68,x1:x+26,y1:HCASE_B});}}
  // 大型展台：一座放中間，兩座分在左右
  const gap=PW+24;
  if(np===1)L.plats.push({pi:0,x:Math.round(W/2-PW/2)});
  else if(np>=2){let a=Math.round(W*.3-PW/2),b=Math.round(W*.7-PW/2);if(b-a<gap){const m=(a+b)/2;a=Math.round(m-gap/2);b=Math.round(m+gap/2);}L.plats.push({pi:0,x:Math.max(26,a)},{pi:1,x:Math.min(W-PW-30,b)});}
  L.plats.forEach(p=>L.obs.push({x0:p.x-8,y0:124,x1:p.x+PW+8,y1:HROPE_B+2}));
  // 牆上放不下的展示櫃，改成地板上的獨立展示櫃（避開大型展台的前面）
  const extra=n-nWall;
  if(extra>0){
    const free=[];for(let x=22;x<=W-44;x+=2){if(!L.plats.some(p=>x+22>p.x-12&&x<p.x+PW+12))free.push(x);}
    const pos=[];let lastX=-99;for(const x of free){if(x-lastX>=30){pos.push(x);lastX=x;}}
    const pickN=[];if(pos.length>=extra){const step=pos.length/extra;for(let k=0;k<extra;k++)pickN.push(pos[Math.floor(k*step+step/2)]);}
    else{for(let k=0;k<extra;k++)pickN.push(pos.length?pos[k%pos.length]+(k>=pos.length?14:0):30+k*26);}
    pickN.forEach((x,k)=>{const ci=nWall+k;L.vit.push({ci,x});L.obs.push({x0:x-2,y0:HVIT_B-16,x1:x+22,y1:HVIT_B+1});L.hits.push({ci,x0:x,y0:HVIT_B-38,x1:x+22,y1:HVIT_B});});
  }
  // 長椅（三星以上）：找地板前排最大的空位
  if(T>=2){
    const occ=L.obs.map(o=>[o.x0,o.x1]).sort((a,b)=>a[0]-b[0]);let best=null,cur=40;
    for(const[a,b]of occ.concat([[W-40,W]])){if(a-cur>=40&&(!best||a-cur>best[1]-best[0]))best=[cur,a];cur=Math.max(cur,b);}
    if(best){const x=Math.round((best[0]+best[1])/2-15);L.bench={x};L.obs.push({x0:x-1,y0:150,x1:x+29,y1:157});}
  }
  L.obs.push({x0:W-24,y0:108,x1:W-6,y1:118});
  return L;
}

/* ---------- 走路：4px 格子的 A*，避開展台、紅龍、獨立展示櫃 ---------- */
function hallNav(L){
  const cw=4,y0=113,gx=Math.ceil(L.W/cw),gy=Math.floor((HH-3-y0)/cw),blk=new Uint8Array(gx*gy);
  for(let j=0;j<gy;j++)for(let i=0;i<gx;i++){const cx=i*cw+2,cy=y0+j*cw+2;if(L.obs.some(o=>cx>=o.x0-3&&cx<=o.x1+3&&cy>=o.y0-1&&cy<=o.y1+1))blk[j*gx+i]=1;}
  return{cw,y0,gx,gy,blk};
}
function navCell(N,x,y){return[clamp(Math.floor(x/N.cw),0,N.gx-1),clamp(Math.floor((y-N.y0)/N.cw),0,N.gy-1)];}
function navFree(N,x,y){const[i,j]=navCell(N,x,y);return !N.blk[j*N.gx+i];}
function navNear(N,x,y){if(navFree(N,x,y))return{x,y};for(let r=1;r<20;r++)for(let a=0;a<16;a++){const tx=x+Math.cos(a/16*6.283)*r*3,ty=clamp(y+Math.sin(a/16*6.283)*r*3,N.y0+1,HH-4);if(tx>2&&tx<HALL.W-2&&navFree(N,tx,ty))return{x:Math.round(tx),y:Math.round(ty)};}return{x,y};}
function navLos(N,a,b){const d=Math.hypot(b.x-a.x,b.y-a.y),n=Math.ceil(d/2);for(let k=1;k<n;k++){const t=k/n;if(!navFree(N,a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t))return false;}return true;}
function navPath(N,a,b){
  if(navLos(N,a,b))return[b];
  const[si,sj]=navCell(N,a.x,a.y),[ti,tj]=navCell(N,b.x,b.y),gx=N.gx,n=gx*N.gy,G=new Float32Array(n).fill(1e9),from=new Int32Array(n).fill(-1),closed=new Uint8Array(n);
  const s=sj*gx+si,t=tj*gx+ti,h=(i,j)=>{const dx=Math.abs(i-ti),dy=Math.abs(j-tj);return Math.max(dx,dy)+.41*Math.min(dx,dy);};
  const open=[s];G[s]=0;let found=false;
  for(let guard=0;guard<6000&&open.length;guard++){
    let bi=0,bf=1e9;for(let k=0;k<open.length;k++){const v=open[k],f=G[v]+h(v%gx,(v/gx)|0);if(f<bf){bf=f;bi=k;}}
    const v=open.splice(bi,1)[0];if(v===t){found=true;break;}closed[v]=1;const vi=v%gx,vj=(v/gx)|0;
    for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const ni=vi+di,nj=vj+dj;if(ni<0||nj<0||ni>=gx||nj>=N.gy)continue;const u=nj*gx+ni;if(closed[u]||(N.blk[u]&&u!==t))continue;
      if(di&&dj&&(N.blk[vj*gx+ni]||N.blk[nj*gx+vi]))continue;const c=G[v]+(di&&dj?1.41:1);if(c<G[u]){G[u]=c;from[u]=v;if(!open.includes(u))open.push(u);}}
  }
  if(!found)return[b];
  const pts=[];for(let v=t;v!==-1&&v!==s;v=from[v])pts.unshift({x:(v%gx)*N.cw+2,y:N.y0+((v/gx)|0)*N.cw+2});pts.push(b);
  // 拉直：看得到的點就直接走過去
  const out=[];let cur=a,k=0;while(k<pts.length){let j=pts.length-1;while(j>k&&!navLos(N,cur,pts[j]))j--;out.push(pts[j]);cur=pts[j];k=j+1;}
  return out;
}

