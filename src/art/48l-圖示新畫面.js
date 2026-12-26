/* ================= 圖示：Gemini 重繪的礦物、玉石、工具 =================
   圖在 assets/48k：ART_ICON[代號][大小]，p 是配色、r 是格子。礦物有 32 和 16（貨架），升級是 54，鎚子和鑿子另外有 32（工具列、展示廳），原始流程在 art/scenes/icons/。
   只換礦物、玉石和工具；化石還是 40-標本畫法 的圖。沒有新圖的就用原本的。
   畫的地方都是用「字形＋顏色」查圖，所以這裡先把每一種礦物的字形和顏色對到它的新圖。 */
const ICON_CH='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const ICON_KEY={};for(const id in SPEC){const d=SPEC[id];if(ART_ICON[id]&&d.cat!=='化石')ICON_KEY[d.g+d.fg+d.hi]=id;}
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
function iconPlus(c){const n=c.width,o=cvs(n,n),x=o.getContext('2d'),a=n-17;x.drawImage(c,0,0);const r=(col,i,j,w,h)=>{x.fillStyle=col;x.fillRect(a+i,a+j,w,h);};
  r('#173D22',0,5,17,7);r('#173D22',5,0,7,17);r('#4DB463',1,6,15,5);r('#4DB463',6,1,5,15);r('#9BE0A4',1,6,15,1);r('#9BE0A4',6,1,5,1);return o;}
// 修復技師：和遊戲裡的人物同一套畫法（26、41），白袍、綠圍裙、眼鏡，站在工作台後面清一塊紫水晶
function iconTech(){
  const body=['....tttt....','..LLttttLL..','.LLLAAAALLL.','.LLLAAAALLL.','.LLAAAAAALL.','.LLAAAAAALL.'];
  const pal={H:'#5A3A26',s:'#E8B48A',E:'#2B2420',b:'#EFA08A',t:'#5B6E8C',L:'#F4F4F0',A:'#3F7D5C'};
  const p=pplSprite([...PPL_HEAD.short,...body],pal,pplAcc({acc:['glasses']},{eyeRow:6,eyeCols:[4,9],bodyRow:11},false));
  const c=cvs(54,54),x=c.getContext('2d'),R=(i,j,w,h,o)=>{x.fillStyle=o;x.fillRect(i,j,w,h);};
  x.drawImage(p,0,0,28,34,13,1,28,34);
  R(23,24,1,3,'#2F6247');R(30,24,1,3,'#2F6247');                                                   // 圍裙的肩帶
  // 工作台：檯面、前緣、抽屜、桌腳
  R(1,37,52,8,'#2B2420');R(2,38,50,3,'#C08F5E');R(2,38,50,1,'#DDB183');R(2,41,50,3,'#8A5E3A');R(2,41,50,1,'#6B4528');
  R(3,45,48,8,'#2B2420');R(4,45,46,7,'#7A5233');R(4,45,46,1,'#4F331F');R(8,47,16,4,'#94683F');R(8,47,16,1,'#B08050');R(30,47,16,4,'#94683F');R(30,47,16,1,'#B08050');R(15,48,2,1,'#E6C46A');R(37,48,2,1,'#E6C46A');
  // 左邊是放刷子和探針的杯子，右邊是標本，手上拿刷子正在清
  R(4,31,7,7,'#2B2420');R(5,32,5,5,'#5F8FB0');R(5,32,1,5,'#8FBAD4');R(9,32,1,5,'#43698A');
  R(5,24,1,7,'#C99A5B');R(4,21,3,3,'#E9DDBF');R(4,23,3,1,'#6B4528');R(9,22,1,9,'#AEB6BD');R(9,21,1,2,'#E2E8EC');
  if(ART_ICON.amethyst)x.drawImage(iconCanvas('amethyst',16),38,23);
  R(31,32,5,4,'#2B2420');R(32,33,3,2,'#E8B48A');R(27,33,4,2,'#2B2420');R(27,33,4,1,'#C99A5B');R(36,32,3,3,'#2B2420');R(36,33,3,1,'#E9DDBF');
  return c;
}
const iconGrey=c=>{const o=cvs(c.width,c.height),x=o.getContext('2d');x.drawImage(c,0,0);const m=x.getImageData(0,0,o.width,o.height),d=m.data;
  for(let i=0;i<d.length;i+=4){const l=Math.round(70+(d[i]*.3+d[i+1]*.59+d[i+2]*.11)*.5);d[i]=l;d[i+1]=l-4;d[i+2]=l-10;}x.putImageData(m,0,0);return o;};
// 升級和工具的圖示：n 是 54（升級清單）或 32（工具列、展示廳）
function iconTool(id,n){
  const k='tool/'+id+n;if(iconCv[k])return iconCv[k];
  if(id==='tech'||id==='hire'){if(n!==54)return null;const t=iconTech();return iconCv[k]=id==='hire'?iconPlus(iconGrey(t)):t;}
  if(!ART_ICON[id]||!ART_ICON[id][n])return null;
  let c=iconCanvas(id,n);if(id==='bench'||id==='slots')c=iconPlus(c);
  return iconCv[k]=c;
}
