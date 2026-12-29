/* ================= 人物（訪客、固定角色）的點陣圖 ================= */
// 大人 12 格寬：頭 10 列、身體 6 列、腳 5 列；小孩 10 格寬：頭 7 列、身體 4 列、腳 4 列。外圈自動描一格深色輪廓。
// 字母：H 頭髮 s 皮膚 E 眼睛 b 腮紅 t 上衣 T 袖子 h 手 p 褲子 f 鞋 C/K 帽子與帽簷 A/B 漁夫帽 F/G 紳士帽與帽帶
//       V 背心 J 西裝 w 白襯衫 r 領帶 L 白袍 Q 花 Y 金色 D 裙子 X 皮帶 M 鬍子
const PPL_HEAD={
  short:["....HHHH....","..HHHHHHHH..",".HHHHHHHHHH.",".HHHHHHHsHH.",".HHssssssHH.",".HsEssssEsH.",".HsEssssEsH.",".HsbssssbsH.","..ssssssss..","...ssssss..."],
  long: ["....HHHH....","..HHHHHHHH..",".HHHHHHHHHH.",".HHHsHHHHHH.",".HHssssssHH.",".HsEssssEsH.",".HsEssssEsH.",".HsbssssbsH.",".HHssssssHH.",".HH.ssss.HH."],
  bun:  ["....HHH.....","...HHHHH....","..HHHHHHHH..",".HHHHHHHHHH.",".HHssssssHH.",".HsEssssEsH.",".HsEssssEsH.",".HsbssssbsH.","..ssssssss..","...ssssss..."],
  bob:  ["...HHHHHH...","..HHHHHHHH..",".HHHHHHHHHH.",".HHHHHHHHHH.",".HHssssssHH.",".HsEssssEsH.",".HsEssssEsH.",".HsbssssbsH.",".HHssssssHH.",".HH.ssss.HH."],
  slick:["...HHHHH....","..HHHHHHHH..",".HHHHHHHHHH.",".HHsssssssH.",".HssssssssH.",".HsEssssEsH.",".HsEssssEsH.",".HsbssssbsH.","..ssssssss..","...ssssss..."],
  bald: ["............","....ssss....","..ssssssss..",".ssssssssss.",".HssssssssH.",".HsEssssEsH.",".HsEssssEsH.",".HsbssssbsH.","..ssssssss..","...ssssss..."],
  cap:  ["...CCCCCC...","..CCCCCCCC..",".CCCCCCCCCC.","KKKKKKKKKKKK",".HHssssssHH.",".HsEssssEsH.",".HsEssssEsH.",".HsbssssbsH.","..ssssssss..","...ssssss..."],
  bucket:["...AAAAAA...","..AAAAAAAA..","..AAAAAAAA..","BBBBBBBBBBBB",".HHssssssHH.",".HsEssssEsH.",".HsEssssEsH.",".HsbssssbsH.","..ssssssss..","...ssssss..."],
  fedora:["....FFFF....","...FFFFFF...","...GGGGGG...","FFFFFFFFFFFF",".HHssssssHH.",".HsEssssEsH.",".HsEssssEsH.",".HsbssssbsH.","..sMMMMMMs..","...ssssss..."]
};
const PPL_KHEAD={
  short:["...HHHH...","..HHHHHH..",".HHHHHHHH.",".HHssssHH.",".HsEssEsH.",".HsbssbsH.","..ssssss.."],
  bob:  ["...HHHH...","..HHHHHH..",".HHHHHHHH.",".HHHHHHHH.",".HsEssEsH.",".HsbssbsH.",".HHssssHH."],
  cap:  ["..CCCCCC..",".CCCCCCCC.","KKKKKKKKKK",".HHssssHH.",".HsEssEsH.",".HsbssbsH.","..ssssss.."],
  tails:["...HHHH...","..HHHHHH..",".HHHHHHHH.","YHHssssHHY","HHsEssEsHH","HHsbssbsHH","..ssssss.."]
};
const PPL_BODY={
  tee:  ["....tttt....","..tttttttt..",".TttttttttT.",".TttttttttT.",".TttttttttT.",".h.tttttt.h."],
  vest: ["....tttt....","..VVttttVV..",".TVVttttVVT.",".TVVttttVVT.",".TVVVVVVVVT.",".h.VVVVVV.h."],
  suit: ["....wwww....","..JJwrrwJJ..",".TJJwrrwJJT.",".TJJJrrJJJT.",".TJJJJJJJJT.",".h.JJJJJJ.h."],
  coat: ["....tttt....","..LLttttLL..",".LLLLttLLLL.",".LLLLLLLLLL.",".LLLLLLLLLL.",".hLLLLLLLLh."],
  aloha:["...YttttY...","..ttQtttQt..",".TtttQttttT.",".TQtttttQtT.",".TttQttQttT.",".h.tttttt.h."],
  guard:["....tttt....","..tttttttt..",".TtttttYttT.",".TttttttttT.",".TXXXXXXXXT.",".h.tttttt.h."]
};
const PPL_KBODY={tee:["...tttt...","..tttttt..",".TttttttT.",".h.tttt.h."],dress:["...tttt...","..tttttt..",".TttttttT.",".h.tttt.h."]};
const PPL_LEGS={
  pants:[["...pppppp...","...pp..pp...","...pp..pp...","...ff..pp...",".......ff..."],["...pppppp...","...pp..pp...","...pp..pp...","...pp..pp...","...ff..ff..."],["...pppppp...","...pp..pp...","...pp..pp...","...pp..ff...","...ff......."]],
  coat: [["..LLLLLLLL..","...pp..pp...","...pp..pp...","...ff..pp...",".......ff..."],["..LLLLLLLL..","...pp..pp...","...pp..pp...","...pp..pp...","...ff..ff..."],["..LLLLLLLL..","...pp..pp...","...pp..pp...","...pp..ff...","...ff......."]],
  skirt:[["..DDDDDDDD..",".DDDDDDDDDD.","...ss..ss...","...ff..ss...",".......ff..."],["..DDDDDDDD..",".DDDDDDDDDD.","...ss..ss...","...ss..ss...","...ff..ff..."],["..DDDDDDDD..",".DDDDDDDDDD.","...ss..ss...","...ss..ff...","...ff......."]]
};
const PPL_KLEGS={
  pants:[["...pppp...","...p..p...","...f..p...","......f..."],["...pppp...","...p..p...","...p..p...","...f..f..."],["...pppp...","...p..p...","...p..f...","...f......"]],
  dress:[["..DDDDDD..",".DDDDDDDD.","...f..s...","......f..."],["..DDDDDD..",".DDDDDDDD.","...s..s...","...f..f..."],["..DDDDDD..",".DDDDDDDD.","...s..f...","...f......"]]
};
const PPL_OUT='#2B2420';
// 眼睛往左右看：大人兩眼之間保持 4–5 格、眼睛和頭髮之間一定隔一格皮膚，才不會看起來只有一隻眼
function pplEyes(rows,dir,kid){
  if(!dir||kid)return rows;
  return rows.map(r=>{const i=r.indexOf('E');if(i<0)return r;const j=r.lastIndexOf('E');const a=r.split('');a[i]='s';a[j]='s';
    if(dir>0){a[i+1]='E';a[j]='E';}else{a[i]='E';a[j-1]='E';}return a.join('');});
}
function pplBack(rows,bald){
  const n=rows.length,w=rows[0].length,st=Math.floor((w-6)/2),neck='.'.repeat(st)+'ssssss'+'.'.repeat(w-st-6);
  return rows.map((r,y)=>y===n-1?neck:bald?r.replace(/[EbM]/g,'s'):r.replace(/[EbsM]/g,'H'));
}
const pplBackBody=(rows,main)=>rows.map(r=>r.replace(/[wrYQl]/g,main));
// pplSprite：V80 改成兩倍解析度，放在 V80 共用模組（mod_ppl2）
const PPL_HAIR=['#2B2420','#3A2A20','#5A3A26','#7A4B2C','#1E1E28','#8C5A34','#4A3020'],PPL_GRAY=['#B9B2A6','#D5D0C6','#9A948C','#C8C2B6'],
  PPL_SKIN=['#F3CBA5','#E8B48A','#D29B70','#B9805A','#F0C4A4'],
  PPL_SHIRT=['#4F86C6','#D9884A','#6E8B5A','#C2453A','#8E6BB0','#E8C547','#3E9C8F','#E7E2D6','#D96C8E','#5B6E8C','#A3542E','#2F6E5A','#F2EEE2'],
  PPL_PANTS=['#3B4458','#5B6E8C','#8C7A5E','#2E2E33','#6B5A48','#44505E','#2F4A7A'],PPL_CAP=['#C2453A','#2F6E5A','#2F5D7C','#E8C547','#3B4458'];
/* 一個人的外觀：kind 決定年齡層和服裝；npc 是固定角色 */
function pplLook(kind,npc){
  const kid=['kid','student','you'].includes(kind)||npc==='you';
  let hs,body='tee',legs='pants',acc=[],pal;
  const base={E:'#2B2420',b:'#EFA08A',f:'#2B2420',h:null,Y:'#E6C46A',M:null,w:'#F4F1EA',r:'#9E2F2F',X:'#2B2420'};
  const P=(o)=>Object.assign({},base,{H:pick(PPL_HAIR),s:pick(PPL_SKIN),t:pick(PPL_SHIRT),p:pick(PPL_PANTS),C:pick(PPL_CAP),D:pick(['#C2453A','#8E6BB0','#4F86C6','#D96C8E','#E8C547'])},o);
  if(npc==='zhou'){hs='bucket';body='vest';pal=P({H:'#C8C2B6',s:'#E8B48A',t:'#E7E2D6',V:'#9C8458',p:'#6B5A48',A:'#B7A57A',B:'#9C8A60'});acc=['glasses'];}
  else if(npc==='kun'){hs='slick';body='aloha';pal=P({H:'#1E1E28',s:'#D29B70',t:'#2F8C8C',Q:'#F2E2A0',p:'#2E2E33'});acc=['shades','chain'];}
  else if(npc==='lin'){hs='bob';body='coat';legs='coat';pal=P({H:'#2B2420',s:'#F3CBA5',t:'#5B6E8C',L:'#F4F4F0',p:'#3B4458'});acc=['glasses','clip'];}
  else if(npc==='you'){hs='tails';body='dress';legs='dress';pal=P({H:'#3A2A20',s:'#F3CBA5',t:'#E86A3A',D:'#E86A3A',Y:'#F2C94C'});}
  else if(npc==='fan'){hs='slick';body='suit';pal=P({H:'#1E1E28',s:'#E8B48A',J:'#2E2E36',p:'#2E2E33'});}
  else if(kind==='guard'){hs='cap';body='guard';pal=P({t:'#2F3E5C',C:'#2F3E5C',K:'#1E2838',p:'#2A3346'});acc=['badge'];}
  else if(kind==='teacher'){hs=pick(['short','bob','bun']);pal=P({t:pick(['#7A5C8C','#5B6E8C','#2F6E5A'])});acc=['flag'];}
  else if(kind==='student'){hs='cap';pal=P({t:'#F4F1EA',C:'#F2C94C',K:'#D9A92E',p:'#2F4A7A'});acc=rnd()<.5?['pack']:[];}
  else if(kind==='reporter'){hs=pick(['short','bob','slick']);body='vest';pal=P({t:'#E7E2D6',V:'#5E6B4A'});acc=['camera'];}
  else if(kind==='collector'){hs='fedora';body='suit';pal=P({H:pick(PPL_GRAY),F:'#3A3530',G:'#9E2F2F',J:'#3A3A44',M:'#8C857A'});}
  else if(kind==='prof'){hs='bald';body='vest';pal=P({H:pick(PPL_GRAY),t:'#E7E2D6',V:'#6B5A48'});acc=['glasses'];}
  else if(kind==='old'){hs=pick(['bald','short','bob']);body=pick(['tee','vest']);pal=P({H:pick(PPL_GRAY),V:'#6B5A48'});if(rnd()<.35)acc.push('glasses');if(rnd()<.3)acc.push('cane');}
  else if(kind==='tourist'){hs=pick(['cap','short','bob','long']);pal=P({});acc=['camera'];if(rnd()<.5)acc.push('pack');}
  else if(kid){hs=pick(['short','bob','cap','tails']);body=rnd()<.35?'dress':'tee';legs=body==='dress'?'dress':'pants';pal=P({});if(rnd()<.25)acc.push('pack');}
  else{hs=pick(['short','short','long','bun','bob','slick','cap']);
    const r=rnd();if(r<.12){body='suit';pal=P({J:pick(['#3A3A44','#2F3E5C','#4A3A30'])});}else if(r<.2){body='vest';pal=P({V:pick(['#6B5A48','#5E6B4A','#3B4458'])});}else pal=P({});
    if(rnd()<.18&&body==='tee'){legs='skirt';}
    if(rnd()<.2)acc.push('glasses');if(rnd()<.15)acc.push('camera');else if(rnd()<.15)acc.push('pack');}
  if(!npc&&winterNow()&&S.region!=='mm'&&!['guard','teacher','reporter','collector','student'].includes(kind)&&rnd()<.6){if(kid){if(!acc.includes('scarf'))acc.push('scarf');}else if(body!=='suit'){body='coat';legs='coat';pal.L=pick(['#3B4458','#6B4A3A','#2F4A3A','#7A2E2E','#5A5A62','#8C6A4A']);}}
  if(!pal.K)pal.K=shade(pal.C,-.28);
  pal.h=pal.s;pal.T=pal.T||shade(body==='suit'?pal.J:body==='coat'?pal.L:pal.t,-.15);if(body==='coat')pal.T=shade(pal.L,-.08);
  if(!pal.M)pal.M=pal.H;
  return{kid,hs,body,legs,acc,pal,npc:npc||null,kind};
}
// pplAcc：V80 改成兩倍解析度，放在 V80 共用模組（mod_ppl2）
/* 產生一個人的所有畫格：dir -1/0/1 各三格走路，加上背影 */
function pplMake(kind,npc){
  const L=pplLook(kind,npc),kid=L.kid;
  const head=kid?PPL_KHEAD[L.hs]||PPL_KHEAD.short:PPL_HEAD[L.hs]||PPL_HEAD.short;
  const body=kid?PPL_KBODY[L.body]||PPL_KBODY.tee:PPL_BODY[L.body]||PPL_BODY.tee;
  const legs=kid?PPL_KLEGS[L.legs]||PPL_KLEGS.pants:PPL_LEGS[L.legs]||PPL_LEGS.pants;
  const fr={};
  for(const d of[-1,0,1]){
    const hd=pplEyes(head,d,kid),er=hd.findIndex(r=>r.includes('E')),row=hd[er]||'',ec=[];[...row].forEach((ch,i)=>{if(ch==='E')ec.push(i+1);});
    const geo={eyeRow:er+1,eyeCols:ec,bodyRow:head.length+1};
    fr[d]=legs.map(lg=>pplSprite([...hd,...body,...lg],L.pal,pplAcc(L,geo,false)));
  }
  const mainCh=L.body==='suit'?'J':L.body==='coat'?'L':L.body==='vest'?'V':'t';
  const back=pplSprite([...pplBack(head,L.hs==='bald'),...pplBackBody(body,mainCh),...legs[1]],L.pal,pplAcc(L,{eyeRow:0,eyeCols:[],bodyRow:head.length+1},true));
  return Object.assign(L,{fr,back,w:arW(fr[0][1]),h:arH(fr[0][1])});
}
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

