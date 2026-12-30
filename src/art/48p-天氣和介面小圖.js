/* ================= 天氣、行事曆、懷錶、燈泡 =================
   雲、太陽、颱風、浪這些圖在 assets/48k（ART_ICON 的 wx_、ui_），Gemini 畫的，流程在 art/scenes/icons/。
   雨、雪、熱浪、飛沙是一格一格畫的，開場那張天氣大圖才會動。整張是 40×40。 */
const WXN=40;
// 把 40 格的圖放到畫布上，dx、dy 是離正中間幾格
function wxPut(x,id,dx=0,dy=0){x.drawImage(iconCanvas('wx_'+id,WXN),Math.round(dx),Math.round(dy));}
const WX_RAIN={rain:[9,6,3],plum:[12,9,2],storm:[10,3,4],monsoon:[15,2,5]};   // 幾滴、幾個畫格落一格（越大越慢）、雨滴長度
function drawWx(x,id,f){
  const N=WXN;x.clearRect(0,0,N,N);const P=(i,j,c,w=1,h=1)=>{x.fillStyle=c;x.fillRect(Math.round(i),Math.round(j),w,h);};
  // 太陽：光芒一伸一縮（離中心 9 格以外的往外推一格）
  const sun=(id,dx,dy)=>{if(!((f>>5)%2)){wxPut(x,id,dx,dy);return;}const c=iconCanvas('wx_'+id,N),d=c.getContext('2d').getImageData(0,0,N,N).data;
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=(j*N+i)*4;if(!d[k+3])continue;const u=i+.5-N/2,v=j+.5-N/2,far=id==='sun'&&Math.hypot(u,v)>8.6;P(i+dx+(far&&Math.abs(u)>4?Math.sign(u):0),j+dy+(far&&Math.abs(v)>4?Math.sign(v):0),`rgb(${d[k]},${d[k+1]},${d[k+2]})`);}};
  const drops=(top,n,div,len)=>{const st=Math.floor(f/div),H=N-top,cols=[7,13,19,25,31,10,22,28,16,34,5,35,12,24,30],row=[2,9,0,12,5,15,7,16,14,10,8,1,4,11,17];
    for(let k=0;k<n;k++){const y0=(st+row[k%15])%H;for(let j=0;j<len;j++){const y=(y0+j)%H;P(cols[k%15],top+y,j?'#3F86DE':'#8CBCF5');}}};
  if(id==='sun')sun('sun',0,0);
  else if(id==='hot'){for(const y of[32,37])for(let i=5;i<35;i++)P(i,y+Math.round(Math.sin((i+f/8)/2.4)),'#F0803C',1,2);sun('hot',0,-6);}
  else if(id==='cloud'){sun('sun',5,-5);wxPut(x,'cloud',-5+Math.round(Math.sin(f/40)),10);}
  else if(id==='typhoon'){
    // 北半球的颱風逆時針轉。颱風眼是海的顏色
    P(18,18,'#2F4555',4,4);const a=-Math.floor(f/6)*Math.PI/24;x.save();x.imageSmoothingEnabled=false;x.translate(N/2,N/2);x.rotate(a);x.drawImage(iconCanvas('wx_typhoon',N),-N/2,-N/2);x.restore();
  }
  else if(id==='dust'){const s=Math.round(Math.sin(f/30));for(let j=-7;j<7;j++)for(let i=-7;i<7;i++){const r=Math.hypot(i+.5,j+.5);if(r<7)P(14+i,10+j,r>5.8?'#C99A5C':'#EBCB8C');}const D=iconCanvas('wx_dust',N);for(const[i,y]of[[-2,14],[7,17],[0,22],[7,24]])x.drawImage(D,7,14,12,16,i+s,y,12,16);wxPut(x,'dust',7,10);P(0,37,'#C08F5A',15,3);for(let k=0;k<12;k++){const r=(k*13+Math.floor(f/3))%N;P(r,3+(k*7)%14,k%3?'#C9A26A':'#A8804E',2);}}
  else if(id==='gale'){
    // 強風大浪：被風吹散的雲，底下兩道浪
    const s=Math.round(Math.sin(f/18));wxPut(x,'gale',0,-9);wxPut(x,'wave',-14-s,13);wxPut(x,'wave',8+s,12);
  }
  else if(id==='cold'){
    // 寒流：水銀很低的溫度計，旁邊一個往下的箭頭（氣溫下降）
    wxPut(x,'thermo',-7,0);const y=10+[0,1,2,1][Math.floor(f/10)%4];
    P(26,y-1,'#1F4E8C',5,11);P(27,y,'#5FA8FF',3,11);[11,9,7,5,3].forEach((w,k)=>P(28-(w>>1),y+10+k,'#1F4E8C',w,1));P(28,y+15,'#1F4E8C');[9,7,5,3,1].forEach((w,k)=>P(28-(w>>1),y+10+k,k?'#5FA8FF':'#5FA8FF',w,1));P(27,y,'#B9DCFF',1,10);
  }
  else if(id==='snow'){const st=Math.floor(f/10),H=17;for(let k=0;k<7;k++){const X=[8,20,32,14,26,5,35][k],y=23+(st+k*5)%H;P(X-1,y,'#8FA9D6',3,1);P(X,y-1,'#8FA9D6',1,3);P(X,y,'#FFFFFF');}wxPut(x,'snow',0,-9);}
  else{const r=WX_RAIN[id]||WX_RAIN.rain,dy={rain:-10,plum:-9,storm:-9,monsoon:-9}[id]||-9,low={rain:21,plum:20,storm:22,monsoon:22}[id]||21;
    drops(low,r[0],r[1],r[2]);wxPut(x,WX_RAIN[id]?id:'rain',0,dy);if(id==='storm'&&f%150<110)wxPut(x,'bolt',1,8);}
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
