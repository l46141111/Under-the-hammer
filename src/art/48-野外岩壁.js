/* ================= 野外岩壁：照地質剖面圖的岩性花紋 =================
   參考美國地質調查所的地質圖符號標準（FGDC-STD-013-2006）的岩性花紋：
   607 塊狀砂岩（點）、609 交錯層砂岩（弧形排列的點）、616 粉砂岩（短線和點）、620 黏土或頁岩（交錯的短線）、
   623 泥灰岩（短線加小直槓）、624/625 碳質頁岩、油頁岩（細的平行紋層）、627 石灰岩（磚塊）、601 礫岩（小圓圈）、
   605/715 角礫岩、火山角礫岩（有角的碎塊）、652 含化石的岩石（貝殼的弧形）、705 片岩（斜的波浪線）、732 石英（短的曲線）、733 礦石（交叉線）。
   每一種花紋都可以無縫拼接，同一層的岩塊拼起來是連續的（像剖面圖一樣），基本色還是原本岩石的顏色。 */
const LITH_KIND={sand:'sand',hcsand:'xbed',silt:'silt',mud:'mud',hcmud:'mud',shale:'shale',wheeler:'shale',green:'oil',bvmarl:'marl',belmarl:'marl',
  platten:'lime',plthick:'limeT',marble:'marble',shell:'shell',gravel:'cgl',shingle:'cgl',bonebed:'bone',szsilt:'mud',szsand:'sand',hcbone:'bone',sthbone:'bone',schist:'schist',
  qvein:'quartz',volc:'vbx',cuvein:'ore',mn:'nod',clay:'clay',prairie:'soil',mudflow:'diam',plscree:'scree'};
const litCache={};
function litURI(rk){
  const R=ROCK[rk]||ROCK.sand,b=R.color,key=rk+b;if(litCache[key])return litCache[key];
  const N=32,c=cvs(N,N),x=c.getContext('2d'),dark=isDark(b),ink=dark?shade(b,.42):shade(b,-.46),soft=dark?shade(b,.2):shade(b,-.24),lite=dark?shade(b,.3):shade(b,.2);
  const rng=seedRng('lith'+rk),R2=()=>rng(),P=(i,j,col)=>{x.fillStyle=col;x.fillRect(((Math.round(i)%N)+N)%N,((Math.round(j)%N)+N)%N,1,1);};
  const H=(i,j,len,col)=>{for(let k=0;k<len;k++)P(i+k,j,col);},V=(i,j,len,col)=>{for(let k=0;k<len;k++)P(i,j+k,col);};
  x.fillStyle=b;x.fillRect(0,0,N,N);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const r=R2();if(r<.07)P(i,j,shade(b,-.05));else if(r<.12)P(i,j,shade(b,.05));}
  const dots=(n,col,step)=>{const s=step||4;for(let j=0;j<N;j+=s)for(let i=0;i<N;i+=s){if(R2()<n)P(i+(R2()*s|0),j+(R2()*s|0),col);}};
  const RINGS=[['.##.','#..#','#..#','.##.'],['.###.','#...#','#...#','.###.'],['..##..','.#..#.','#....#','.#..#.','..##..']];
  const circ=(cx,cy,r,col)=>{const st=RINGS[r<1.9?0:r<2.4?1:2];st.forEach((row,j)=>[...row].forEach((ch,i)=>{if(ch==='#')P(cx+i,cy+j,col);}));};
  const poly=(pts,col)=>{for(let k=0;k<pts.length;k++){const[a,bb]=pts[k],[c2,d]=pts[(k+1)%pts.length],n=Math.max(Math.abs(c2-a),Math.abs(d-bb))||1;for(let s=0;s<=n;s++)P(a+(c2-a)*s/n,bb+(d-bb)*s/n,col);}};
  const bricks=(rowH,brW,col)=>{for(let j=0;j<N;j+=rowH){H(0,j,N,col);const off=((j/rowH)%2)*(brW/2);for(let i=off;i<N+brW;i+=brW)V(i,j+1,rowH-1,col);}};
  switch(LITH_KIND[rk]||'sand'){
    case 'sand':dots(.95,ink,4);dots(.35,lite,4);break;                                   // 607 塊狀砂岩
    case 'xbed':for(let r=0;r<2;r++)for(let k=0;k<4;k++){for(let i=0;i<N;i+=2){const t=i/N,y=r*16+3+k*3.5+Math.round(Math.pow(t,1.6)*5);if(y<r*16+16)P(i+(k%2),y,ink);}}H(0,15,N,soft);H(0,31,N,soft);break; // 609 交錯層
    case 'silt':for(let j=1;j<N;j+=4){const o=(j>>2)%2*4;for(let i=o;i<N+16;i+=16){H(i,j,6,ink);P(i+9,j,ink);P(i+12,j,ink);}}break;   // 616 粉砂岩
    case 'mud':for(let j=2;j<N;j+=4){const o=((j>>2)*3)%8;for(let i=o;i<N+8;i+=8)H(i,j,3,ink);}dots(.25,soft,8);break;                     // 泥岩（620 的短線、比較疏）
    case 'shale':for(let j=1;j<N;j+=4){const o=((j>>2)%2)*4;for(let i=o;i<N+8;i+=8)H(i,j,5,ink);}break;                                // 620 頁岩
    case 'oil':{let y=1;while(y<N){H(0,y,N,R2()<.2?ink:soft);y+=2+(R2()*3|0);}H(0,9,N,ink);H(0,10,N,ink);H(0,24,N,ink);break;}            // 624/625 紋層很細的油頁岩
    case 'marl':for(let j=1;j<N;j+=4){const o=((j>>2)%2)*4;for(let i=o;i<N+8;i+=8){H(i,j,5,ink);if(((i+j)>>2)%2)P(i+2,j-1,ink);}}break;   // 623 泥灰岩
    case 'lime':bricks(4,8,ink);break;                                                         // 627 薄層石灰岩（板狀）
    case 'limeT':bricks(8,16,ink);for(let j=4;j<N;j+=8)H(0,j,N,shade(b,-.1));break;           // 627 厚一點的石灰岩
    case 'marble':bricks(8,16,soft);for(let k=0;k<N;k++)P(k,(k*.6+3)|0,shade(b,-.14));for(let k=0;k<N;k++)P(k,(k*.3+18)|0,shade(b,-.1));break; // 大理岩：石灰岩的磚塊淡一點，加上紋路
    case 'shell':dots(.5,soft,5);for(let k=0;k<8;k++){const i=(k%4)*8+(R2()*4|0),j=(k>>2)*16+(R2()*12|0),up=R2()<.5;P(i,j,ink);P(i+1,j+(up?1:-1),ink);P(i+2,j+(up?1:-1),ink);P(i+3,j,ink);}break; // 652 含化石
    case 'cgl':dots(.55,ink,4);for(let gy=0;gy<4;gy++)for(let gx=0;gx<4;gx++)if(R2()<.5)circ(gx*8+(R2()*3|0),gy*8+(R2()*3|0),1.4+R2()*1.3,ink);break;   // 601 礫石
    case 'bone':dots(.7,ink,4);for(let k=0;k<4;k++){const i=(k%2)*16+(R2()*9|0),j=(k>>1)*16+2+(R2()*10|0);H(i+1,j,3,lite);P(i,j-1,lite);P(i,j+1,lite);P(i+4,j-1,lite);P(i+4,j+1,lite);H(i+1,j+1,3,ink);}break; // 含骨的砂礫
    case 'schist':for(let k=0;k<N;k+=8){for(let t=0;t<N;t++){const i=k+Math.round(t*.75+Math.sin(t*Math.PI/8+k)*1.1),j=N-1-t;if(((t+k*2)%16)<13)P(i,j,ink);}}break; // 705 片岩：斜的波浪線（間距和斜率都讓花紋能無縫接起來）
    case 'quartz':for(let k=0;k<10;k++){let i=R2()*N,j=R2()*N,a=R2()*6.28;for(let s=0;s<5;s++){P(i,j,soft);a+=(R2()-.5)*1.6;i+=Math.cos(a);j+=Math.sin(a);}}break; // 732 石英
    case 'vbx':dots(.45,ink,4);for(let k=0;k<6;k++){const i=R2()*N,j=R2()*N,s=2+R2()*2.5;poly([[i,j],[i+s,j+s*.3],[i+s*.4,j+s]],ink);}for(let k=0;k<3;k++){const i=R2()*N|0,j=R2()*N|0;P(i,j,ink);P(i+1,j+1,ink);P(i+2,j,ink);}break; // 715 火山角礫岩
    case 'ore':for(let k=-N;k<N*2;k+=3){for(let t=0;t<N;t++){const j=t,yb=Math.sin((k+t)*.15)*4;if(Math.abs(t-16-yb)<7){P(k+t,j,soft);P(k-t+N,j,soft);}}}for(let k=0;k<6;k++)P(R2()*N,R2()*N,'#7FD3A0');for(let k=0;k<3;k++)P(R2()*N,R2()*N,'#6FA8E0');break; // 733 礦石＋孔雀石
    case 'nod':for(let k=0;k<5;k++){const i=R2()*N,j=R2()*N,rx=2+R2()*1.5;for(let a=-rx;a<=rx;a++)for(let bq=-2;bq<=2;bq++)if((a*a)/(rx*rx)+(bq*bq)/4<=1)P(i+a,j+bq,shade(b,-.35));P(i-1,j-1,shade(b,.35));}break; // 錳結核
    case 'clay':for(let j=2;j<N;j+=4){const o=((j>>2)%2)*4;for(let i=o;i<N+8;i+=8)H(i,j,4,ink);}dots(.2,lite,8);break; // 620 黏土（紅土）
    case 'soil':dots(.55,ink,4);for(let k=0;k<5;k++){const i=R2()*N|0,j=R2()*N|0;for(let s=0;s<4;s++)P(i+((s%2)?1:0),j+s,soft);}dots(.3,shade(b,-.3),8);break; // 表土：點和根痕
    case 'diam':for(let j=2;j<N;j+=4){const o=((j>>2)*5)%8;for(let i=o;i<N+8;i+=8)H(i,j,3,soft);}for(let k=0;k<5;k++){const i=R2()*N,j=R2()*N,s=2+R2()*3;poly([[i,j],[i+s,j+s*.4],[i+s*.3,j+s*.9]],ink);}break; // 泥流：泥裡夾角礫
    case 'scree':for(let k=0;k<9;k++){const i=R2()*N,j=R2()*N,l=4+R2()*4,a=(R2()-.5)*.8;for(let t=0;t<l;t++){P(i+t*Math.cos(a),j+t*Math.sin(a),ink);P(i+t*Math.cos(a),j+t*Math.sin(a)+1.5,soft);}}break; // 碎石板
  }
  return litCache[key]=`url(${c.toDataURL()})`;
}
// 同一層的岩塊花紋接起來：每一塊的背景往回推它自己的位置
function litAlign(){const oc=E.outcrop;if(!oc)return;oc.querySelectorAll('.rock').forEach(el=>{el.style.backgroundPosition=`${-el.offsetLeft}px ${-el.offsetTop}px`;});faMount();faAlign();}   // faMount、faAlign：48j 的新畫面，沒有圖的產地什麼都不做
let litRO=null;function litWatch(){if(litRO||!E.outcrop||typeof ResizeObserver==='undefined')return;litRO=new ResizeObserver(()=>litAlign());litRO.observe(E.outcrop);}


/* ================= 野外工具：地質鎚和鑿子 ================= */
// 地質鎚：一下 1 體力；有化石紋路的岩塊，三成機會敲得太用力，裡面的標本品相 -12。
// 鑿子：一下 2 體力；敲下來的岩塊一定完整，標本品相 +8。
const toolNow=()=>S.tools&&S.tools.chisel&&S.tool==='chisel'?'chisel':'hammer';
// 鑿子圖示（16×16 木柄平鑿：木柄、黑色箍、鋼刃，刃口是斜磨面）
const CHISEL_ICO={r:["...........aaa..", "..........ahhha.", ".........ahhiiia", "........ahhiiija", "........ahiiijja", ".......aeeiijja.", "......abbffjja..", ".....abbcdfaa...", "....abbcdda.....", "...abbcdda......", "..abbcdda.......", ".abbcdda........", ".abbdda.........", ".abcda..........", ".agca...........", "..aa............"],p:["#1d1712", "#f2f4f6", "#c3cad1", "#8b949d", "#5d6670", "#272c32", "#ffffff", "#e3ad6e", "#b97a40", "#7f4c24"]};
const toolIcoC={};
function toolIco(id){
  if(toolIcoC[id])return toolIcoC[id];const ic=iconTool(id,32);if(ic)return toolIcoC[id]=ic.toDataURL();
  const d=id==='chisel'?CHISEL_ICO:UPI.hammer,pal={};d.p.forEach((c,k)=>pal['abcdefghijklmnopqrstuvwxyz'[k]]=c);
  return toolIcoC[id]=gridURL(d.r.map(r=>[...r].map(ch=>ch==='.'?null:ch)),pal);
}
function renderTools(){
  const el=document.getElementById('toolBar');if(!el)return;const on=!!(S.tools&&S.tools.chisel);el.hidden=!on;if(!on)return;
  const t=toolNow(),b=(id,name,sub)=>`<button class="tool${t===id?' on':''}" type="button" data-tool="${id}" aria-pressed="${t===id}"><i class="tico" aria-hidden="true" style="background-image:url(${toolIco(id)})"></i><span class="tt"><b>${name}</b><small>${sub}</small></span></button>`;
  el.setAttribute('role','group');el.setAttribute('aria-label','工具');
  el.innerHTML=b('hammer','地質鎚','1 體力')+b('chisel','鑿子','2 體力<i class="sep">・</i><i class="nl">不會敲壞</i>');
}
function setTool(t){if(!(S.tools&&S.tools.chisel))return;S.tool=t;renderTools();sfx.take();save();}

