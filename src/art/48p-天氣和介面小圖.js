/* ================= 天氣、行事曆、懷錶、燈泡 =================
   雲、太陽、沙塵、溫度計這些圖在 assets/48k（ART_ICON 的 wx_、ui_），Gemini 畫的，流程在 art/scenes/icons/。
   閃電、大浪、雨、雪、飛沙是照真實照片一格一格畫的，颱風是真的衛星照片轉的（Wei 2026/12/30 退掉 Gemini 畫的那幾種：太 AI、不連續、不符合現實、前後不對），開場那張天氣大圖才會動。整張是 40×40。
   一律由後往前畫：太陽最後面、雲蓋住太陽和閃電的頭、近的浪蓋住遠的浪。 */
const WXN=40;
// 把 40 格的圖放到畫布上，dx、dy 是離正中間幾格
function wxPut(x,id,dx=0,dy=0){x.drawImage(iconCanvas('wx_'+id,WXN),Math.round(dx),Math.round(dy));}
// 同一張圖換個樣子再放：lean 是上半部往右倒幾格（被風吹），tone 是每個顏色乘上去的 [紅,綠,藍]
function wxPut2(x,id,dx,dy,lean,tone){
  const c=iconCanvas('wx_'+id,WXN),d=c.getContext('2d').getImageData(0,0,WXN,WXN).data;let t=WXN,b=0;for(let k=3;k<d.length;k+=4)if(d[k]){const j=(k>>2)/WXN|0;t=Math.min(t,j);b=Math.max(b,j);}
  for(let j=t;j<=b;j++)for(let i=0;i<WXN;i++){const k=(j*WXN+i)*4;if(!d[k+3])continue;x.fillStyle=`rgb(${d[k]*tone[0]|0},${d[k+1]*tone[1]|0},${d[k+2]*tone[2]|0})`;x.fillRect(i+dx+Math.round(lean*(b-j)/(b-t)),j+dy,1,1);}
}
const WX_RAIN={rain:[9,6,3],plum:[12,9,2],storm:[10,3,4],monsoon:[15,2,5]};   // 幾滴、幾個畫格落一格（越大越慢）、雨滴長度
function drawWx(x,id,f){
  const N=WXN;x.clearRect(0,0,N,N);const P=(i,j,c,w=1,h=1)=>{x.fillStyle=c;x.fillRect(Math.round(i),Math.round(j),w,h);};
  // 太陽：光芒一伸一縮（離中心 9 格以外的往外推一格）
  const sun=()=>{if(!((f>>5)%2)){wxPut(x,'sun');return;}const c=iconCanvas('wx_sun',N),d=c.getContext('2d').getImageData(0,0,N,N).data;
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=(j*N+i)*4;if(!d[k+3])continue;const u=i+.5-N/2,v=j+.5-N/2,far=Math.hypot(u,v)>8.6;P(i+(far&&Math.abs(u)>4?Math.sign(u):0),j+(far&&Math.abs(v)>4?Math.sign(v):0),`rgb(${d[k]},${d[k+1]},${d[k+2]})`);}};
  // 陰天和酷熱的太陽：Wei 選的最原本那顆，實心圓、左上一點亮、短短的光芒
  const disk=(cx,cy,c1,c2,c3,noDown)=>{const pl=(f>>5)%2;for(let k=0;k<8;k++){if(noDown&&k===2)continue;const a=k*Math.PI/4,L=(k%2?3:4)+pl;for(let q=0;q<L;q++)P(cx+Math.cos(a)*(10+q),cy+Math.sin(a)*(10+q),c2);}
    for(let j=-8;j<9;j++)for(let i=-8;i<9;i++)if(i*i+j*j<=69)P(cx+i,cy+j,c1);P(cx-3,cy-5,c3,2);P(cx-4,cy-4,c3,2);P(cx-5,cy-3,c3,1,2);};
  const drops=(top,n,div,len)=>{const st=Math.floor(f/div),H=N-top,cols=[7,13,19,25,31,10,22,28,16,34,5,35,12,24,30],row=[2,9,0,12,5,15,7,16,14,10,8,1,4,11,17];
    for(let k=0;k<n;k++){const y0=(st+row[k%15])%H;for(let j=0;j<len;j++){const y=(y0+j)%H;P(cols[k%15],top+y,j?'#3F86DE':'#8CBCF5');}}};
  if(id==='sun')sun();
  else if(id==='hot'){
    // 酷熱：熱氣在前面，蓋住太陽的下緣
    disk(20,16,'#FF8A3D','#FF5A2E','#FFE0A0',true);const T=f/9;
    for(const[y,h]of[[24,14],[32,17]])for(let i=20-h;i<20+h;i++){const Y=y+Math.round(Math.sin(i/2.5+y+T)*1.4);P(i,Y,'#FFB070',1,2);P(i,Y+2,'#C9531F');}
  }
  else if(id==='cloud'){
    // 陰天：太陽在最後面，灰雲蓋住它，白雲再蓋在灰雲前面
    const s=Math.round(Math.sin(f/40));disk(23,14,'#FFD23D','#FFB52E','#FFF4B0');wxPut2(x,'rain',6-s,2,0,[1,1,1]);wxPut(x,'cloud',-5+s,8);
  }
  else if(id==='typhoon'){
    // 颱風：NASA 的尼伯特颱風衛星照片（assets/48q），一格取四點的平均亮度再換成六種顏色。北半球逆時針轉
    const a=f*.02,C=Math.cos(a),D=Math.sin(a),CO=['#FFFFFF','#EDF3F7','#D3DFE8','#B3C5D3','#8FA6B8','#6C8598'];
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){let t=0;for(const[p,q]of[[.25,.25],[.75,.25],[.25,.75],[.75,.75]]){const u=(i+p-N/2)*2,v=(j+q-N/2)*2,X=Math.floor(u*C-v*D+40),Y=Math.floor(u*D+v*C+40);if(X>=0&&Y>=0&&X<80&&Y<80)t+=parseInt(TYPHOON_LUM[Y*80+X],16)/4;}
      if(Math.hypot(i+.5-N/2,j+.5-N/2)<2){P(i,j,'#1F3A52');continue;}if(t>=6.6)P(i,j,CO[t>14.4?0:t>13.2?1:t>11.9?2:t>10.4?3:t>8.6?4:5]);}
  }
  else if(id==='dust'){const s=Math.round(Math.sin(f/30));for(let j=-7;j<7;j++)for(let i=-7;i<7;i++){const r=Math.hypot(i+.5,j+.5);if(r<7)P(14+i,10+j,r>5.8?'#C99A5C':'#EBCB8C');}const D=iconCanvas('wx_dust',N);for(const[i,y]of[[-2,14],[7,17],[0,22],[7,24]])x.drawImage(D,7,14,12,16,i+s,y,12,16);wxPut(x,'dust',7,10);P(0,37,'#C08F5A',15,3);for(let k=0;k<12;k++){const r=(k*13+Math.floor(f/3))%N;P(r,3+(k*7)%14,k%3?'#C9A26A':'#A8804E',2);}}
  else if(id==='gale'){
    // 強風大浪：風從左往右吹。由後到前是灰雲、斜雨、遠浪、近浪；浪連成一片，背風面比較陡，浪頭的水沫被風吹走
    wxPut2(x,'rain',4,-13,4,[.62,.68,.77]);
    const st=Math.floor(f/2);for(let k=0;k<11;k++){const y0=(st+k*5)%22;for(let j=0;j<4;j++)P((k*9+4+y0+j)%N,9+y0+j,j>1?'#9FBFDC':'#6F93B5');}
    wxPut2(x,'rain',-7,-9,5,[.86,.92,.98]);
    const sea=(base,amp,len,ph,co)=>{const up=.7,h=i=>{const p=(((i+ph)/len)%1+1)%1;return Math.pow((1-Math.cos(Math.PI*2*(p<up?p/up*.5:.5+(p-up)/(1-up)*.5)))/2,1.3);};
      for(let i=0;i<N;i++){const a=h(i),y=Math.round(base-amp*a),p=(((i+ph)/len)%1+1)%1;for(let j=y;j<N;j++){const d=j-y;P(i,j,d===0&&a>.3?'#FFFFFF':d<2+(p>up?3:0)*((i*5+j)%4>0)&&a>.55?'#DCEBF4':d<2?co[0]:d<5+a*3?co[1]:co[2]);}
        if(p>=up&&p<up+1/len)for(let q=1;q<6;q++)if((q+st)%4)P(i+q,y-1-(q>3?1:0),'#EAF4FA');}
    };
    sea(28,6,21,-f/7,['#7C9DB2','#5F8399','#4C6F87']);sea(37,8,27,15-f/5,['#4E94BC','#2B6C9A','#1D4F7A']);
  }
  else if(id==='cold'){
    // 寒流：水銀很低的溫度計，旁邊一個往下的箭頭（氣溫下降）
    wxPut(x,'thermo',-7,0);const y=10+[0,1,2,1][Math.floor(f/10)%4];
    P(26,y-1,'#1F4E8C',5,11);P(27,y,'#5FA8FF',3,11);[11,9,7,5,3].forEach((w,k)=>P(28-(w>>1),y+10+k,'#1F4E8C',w,1));P(28,y+15,'#1F4E8C');[9,7,5,3,1].forEach((w,k)=>P(28-(w>>1),y+10+k,k?'#5FA8FF':'#5FA8FF',w,1));P(27,y,'#B9DCFF',1,10);
  }
  else if(id==='snow'){const st=Math.floor(f/10),H=17;for(let k=0;k<7;k++){const X=[8,20,32,14,26,5,35][k],y=23+(st+k*5)%H;P(X-1,y,'#8FA9D6',3,1);P(X,y-1,'#8FA9D6',1,3);P(X,y,'#FFFFFF');}wxPut(x,'snow',0,-9);}
  else{const r=WX_RAIN[id]||WX_RAIN.rain,dy={rain:-10,plum:-9,storm:-9,monsoon:-9}[id]||-9,low={rain:21,plum:20,storm:22,monsoon:22}[id]||21;
    drops(low,r[0],r[1],r[2]);
    if(id==='storm'&&f%150<95&&(f%150<70||f%6<3)){   // 閃電先畫、雲再蓋上去，看起來才像從雲底打下來：細、會轉折、有分岔
      const bolt=(p,w)=>{for(let k=1;k<p.length;k++){const[a,b]=p[k-1],[c,d]=p[k],n=Math.max(Math.abs(c-a),Math.abs(d-b));for(let q=0;q<=n;q++){const X=a+(c-a)*q/n,Y=b+(d-b)*q/n;if(w)P(X+1,Y,'#E8921C');P(X,Y,w?'#FFE76A':'#F5B02E');}}};
bolt([[18,25],[13,29],[12,33],[10,35]]);bolt([[22,28],[27,31],[28,35],[30,37]]);bolt([[22,18],[18,24],[22,28],[18,33],[19,35],[17,39]],1);}
    wxPut(x,WX_RAIN[id]?id:'rain',0,dy);}
}
const wxIconCache={};
// tight：裁掉四周空白的正方形，給上方數值列那個很小的圖用
function wxIconURL(id,tight){
  const k=id+(tight?'/t':'');if(wxIconCache[k])return wxIconCache[k];const N=WXN,c=cvs(N,N),x=c.getContext('2d');drawWx(x,id,0);if(!tight)return wxIconCache[k]=c.toDataURL();
  const d=x.getImageData(0,0,N,N).data;let l=N,t=N,r=0,b=0;for(let j=0;j<N;j++)for(let i=0;i<N;i++)if(d[(j*N+i)*4+3]){l=Math.min(l,i);r=Math.max(r,i+1);t=Math.min(t,j);b=Math.max(b,j+1);}
  const n=Math.max(r-l,b-t),o=cvs(n,n);o.getContext('2d').drawImage(c,l,t,r-l,b-t,(n-r+l)>>1,(n-b+t)>>1,r-l,b-t);return wxIconCache[k]=o.toDataURL();
}
/* 上方的懷錶：金色扇形是今天已經過去的時間（早上 8 點到傍晚 6 點）。畫布 20×26，錶面中心在 (10,16)、半徑 6 */
function drawWatch(x,mins){
  const TAU=Math.PI*2,CX=10,CY=16;x.clearRect(0,0,20,26);x.drawImage(iconCanvas('ui_watch',28),-4,-1);
  const th=h=>((h%12)/12)*TAU,cw=(a,b)=>((b-a)%TAU+TAU)%TAU,a8=th(8),span=cw(a8,th(mins/60)),d=x.getImageData(0,0,20,26).data;
  if(mins>480)for(let j=9;j<23;j++)for(let i=3;i<17;i++){const u=i+.5-CX,v=j+.5-CY,k=(j*20+i)*4;if(Math.hypot(u,v)>6.3||d[k]+d[k+1]+d[k+2]<600)continue;if(cw(a8,(Math.atan2(u,-v)+TAU)%TAU)<=span){x.fillStyle='#F2B63E';x.fillRect(i,j,1,1);}}
  const hand=(a,len,col)=>{x.fillStyle=col;for(let r=0;r<=len;r+=.25)x.fillRect(Math.floor(CX+Math.sin(a)*r-(Math.sin(a)<-.01?.01:0)),Math.floor(CY-Math.cos(a)*r-(Math.cos(a)>.01?.01:0)),1,1);};
  hand((mins%60)/60*TAU,5.4,'#B0392B');hand(th(mins/60),3.6,'#2B2420');x.fillStyle='#2B2420';x.fillRect(CX-1,CY-1,2,2);
}
// 行事曆按鈕和提示的燈泡：樣式表裡用變數取圖
{const cut=(id,n,l,t,w,h)=>{const c=cvs(w,h);c.getContext('2d').drawImage(iconCanvas(id,n),-l,-t);return`url(${c.toDataURL()})`;},st=document.documentElement.style;
 st.setProperty('--calImg',cut('ui_cal',28,3,3,22,22));st.setProperty('--bulbImg',cut('ui_bulb',30,5,0,20,30));}
