/* ================= 圖示：Gemini 重繪的礦物、玉石、工具 =================
   圖在 assets/48k（32×32 的文字格子，p 是配色、r 是格子、s 是 16×16 的小圖），原始流程在 art/scenes/icons/。
   只換礦物、玉石和工具；化石還是 40-標本畫法 的圖。沒有新圖的就用原本的。
   畫的地方都是用「字形＋顏色」查圖，所以這裡先把每一種礦物的字形和顏色對到它的新圖。 */
const ICON_CH='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const ICON_KEY={};for(const id in SPEC){const d=SPEC[id];if(ART_ICON[id]&&d.cat!=='化石')ICON_KEY[d.g+d.fg+d.hi]=id;}
const iconCv={};
// 圖示的畫布；mini 是貨架上用的 16×16。grey：還沒收到的標本，只看得出形狀
function iconCanvas(id,mini,grey){
  const k=id+(mini?'/s':'')+(grey?'/g':'');if(iconCv[k])return iconCv[k];
  const d=mini?ART_ICON[id].s:ART_ICON[id],n=mini?16:32,c=cvs(n,n),x=c.getContext('2d');
  for(let i=0;i<n*n;i++){const ch=d.r[i];if(ch==='.')continue;const o=ICON_CH.indexOf(ch)*6;let col='#'+d.p.slice(o,o+6);
    if(grey){const[r,g,b]=hx(col),l=Math.round(70+(r*.3+g*.59+b*.11)*.5);col=`rgb(${l},${l-4},${l-10})`;}
    x.fillStyle=col;x.fillRect(i%n,(i/n)|0,1,1);}
  return iconCv[k]=c;
}
const iconOfSpec=(g,fg,hi)=>ICON_KEY[g+fg+hi];
// 「雇用」和「擴充」：同一張圖加上綠色的加號
function iconPlus(c){const o=cvs(32,32),x=o.getContext('2d');x.drawImage(c,0,0);const r=(col,a,b,w,h)=>{x.fillStyle=col;x.fillRect(a,b,w,h);};
  r('#173D22',20,24,12,6);r('#173D22',23,21,6,11);r('#4DB463',21,25,10,4);r('#4DB463',24,22,4,9);r('#9BE0A4',21,25,10,1);r('#9BE0A4',24,22,4,1);return o;}
// 升級和工具的圖示
function iconTool(id){
  const k='tool/'+id;if(iconCv[k])return iconCv[k];
  const src=id==='hire'?'tech':id;if(!ART_ICON[src])return null;
  let c=iconCanvas(src,false,id==='hire');if(id==='hire'||id==='bench'||id==='slots')c=iconPlus(c);
  return iconCv[k]=c;
}
