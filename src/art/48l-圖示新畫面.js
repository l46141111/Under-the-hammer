/* ================= 圖示：Gemini 重繪的礦物、玉石、工具 =================
   圖在 assets/48k：ART_ICON[代號][大小]，p 是配色、r 是格子。礦物有 32 和 16（貨架），升級是 54，鎚子和鑿子另外有 32（工具列、展示廳），原始流程在 art/scenes/icons/。
   恆春的螺和貝在 assets/48m（ART_HC），大小是 48、32、16，流程在 art/scenes/fossils-hengchun/；Gemini 重畫的 11 種化石在 assets/48n（ART_FOS），流程在 art/scenes/fossils/；其他化石還是 40-標本畫法 的圖。沒有新圖的就用原本的。
   畫的地方都是用「字形＋顏色」查圖，所以這裡先把每一種礦物的字形和顏色對到它的新圖。 */
const ICON_CH='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
Object.assign(ART_ICON,ART_HC,ART_FOS);
const ICON_KEY={};for(const id in SPEC){const d=SPEC[id];if(ART_ICON[id]&&(d.cat!=='化石'||ART_HC[id]||ART_FOS[id]))ICON_KEY[d.g+d.fg+d.hi]=id;}
const iconCv={};
// 圖示的畫布。grey：還沒收到的標本，只看得出形狀
function iconCanvas(id,n,grey){
  const k=id+'/'+n+(grey?'/g':'');if(iconCv[k])return iconCv[k];
  const d=ART_ICON[id][n],c=cvs(n,n),x=c.getContext('2d');
  for(let i=0;i<n*n;i++){const ch=d.r[i];if(ch==='.')continue;const o=ICON_CH.indexOf(ch)*6;let col='#'+d.p.slice(o,o+6);
    if(grey){const[r,g,b]=hx(col),l=Math.round(70+(r*.3+g*.59+b*.11)*.5);col=`rgb(${l},${l-4},${l-10})`;}
    x.fillStyle=col;x.fillRect(i%n,(i/n)|0,1,1);}
  return iconCv[k]=c;
}
const iconOfSpec=(g,fg,hi)=>ICON_KEY[g+fg+hi];
// 「雇用」和「擴充」：同一張圖加上綠色的加號
// dx：整組往左幾格，讓「圖＋加號」合起來在方框正中間
function iconPlus(c,dx=0){const n=c.width,o=cvs(n,n),x=o.getContext('2d'),a=n-17;x.translate(-dx,0);x.drawImage(c,0,0);const r=(col,i,j,w,h)=>{x.fillStyle=col;x.fillRect(a+i,a+j,w,h);};
  r('#173D22',0,5,17,7);r('#173D22',5,0,7,17);r('#4DB463',1,6,15,5);r('#4DB463',6,1,5,15);r('#9BE0A4',1,6,15,1);r('#9BE0A4',6,1,5,1);return o;}
// 升級和工具的圖示：n 是 54（升級清單）或 32（工具列、展示廳）
function iconTool(id,n){
  const k='tool/'+id+n;if(iconCv[k])return iconCv[k];
  if((id==='tech'||id==='hire')&&n===54){const c=pplImg('tech','icon');return iconCv[k]=id==='hire'?iconPlus(c,6):c;}   // 技師：新人物的上半身
  if(!ART_ICON[id]||!ART_ICON[id][n])return null;
  let c=iconCanvas(id,n);if(id==='bench'||id==='slots')c=iconPlus(c);
  return iconCv[k]=c;
}
// 介面小圖示（20×20，流程在 tools/art/ui_icons.py）：能用圖示講的就不寫字。圖放在樣式裡，存檔裡的通知才不會變大
{const st=document.createElement('style');st.textContent=Object.keys(ART_ICON).filter(k=>k.startsWith('u_')).map(k=>`.uic.u-${k.slice(2)}{background-image:url(${iconCanvas(k,20).toDataURL()})}`).join('');document.head.appendChild(st);}
// 圖鑑名稱後面的小標籤：左右兩端固定、中間接長；一行高 22、兩行高 34，釘子在正中間不變形
{const P=DX_PLATE,N=P.r[0].length,M=P.r.length,cut=(h,x0,w,off)=>{const c=cvs(w,h),g=c.getContext('2d'),e=h-M,u=e>>1;
    for(let j=0;j<h;j++){const y=j<5?j:j<5+u?5:j<15+u?j-u:j<15+e?14:j-e;for(let i=0;i<w;i++){const ch=P.r[y][x0+i];if(ch==='.')continue;let col='#'+P.p[parseInt(ch,36)];
      if(off){const[r,q,b]=hx(col),l=Math.round(130+(r*.3+q*.59+b*.11)*.45);col=`rgb(${l},${l+3},${l-1})`;}g.fillStyle=col;g.fillRect(i,j,1,1);}}return `url(${c.toDataURL()})`;};
  const st=document.createElement('style');st.textContent=[['',0],['.lock ',1]].map(([p,off])=>[['',22],['.two',34]].map(([t,h])=>`${p}.dxl${t}{height:${h}px;background:${cut(h,0,9,off)} left/9px ${h}px no-repeat border-box,${cut(h,N-9,9,off)} right/9px ${h}px no-repeat border-box,${cut(h,N>>1,1,off)} left/1px ${h}px repeat-x padding-box;image-rendering:pixelated}`).join('')).join('');document.head.appendChild(st);}
