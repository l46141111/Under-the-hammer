/* ================= 分享卡 ================= */
// 把展示廳畫面和博物館的數字做成一張圖，方便貼到社群
function shareCardCanvas(){
  const W=1200,H=630,c=cvs(W,H),x=c.getContext('2d');x.imageSmoothingEnabled=false;
  x.fillStyle='#1E2930';x.fillRect(0,0,W,H);
  if(!HALL.lay||!HALL.off){const sv=HALL.on;HALL.on=true;if(hallFit()){hallRebuild();hallDraw();}HALL.on=sv;}
  const src=HALL.off,sw=HALL.W,sh=HH,k=Math.max(1,Math.min(Math.floor(W/sw),Math.floor(470/sh)));
  const dw=sw*k,dh=sh*k,dx=Math.round((W-dw)/2),dy=24;
  x.fillStyle='#17110D';x.fillRect(0,dy-4,W,dh+8);x.drawImage(src,0,0,sw*AR3,sh*AR3,dx,dy,dw,dh);
  const f=(sz)=>`${sz}px PixelTC, "Noto Sans TC", sans-serif`;
  x.fillStyle='#F2BE62';x.font=f(40);x.textBaseline='top';x.fillText('我的地質博物館',40,dy+dh+22);const tw=x.measureText('我的地質博物館').width;
  const st='★'.repeat(S.star)+'☆'.repeat(5-S.star);x.fillStyle='#F2C94C';x.font=f(34);x.fillText(st,40+tw+24,dy+dh+26);
  x.fillStyle='#E2E7E3';x.font=f(26);
  const shown=shownAll().filter(Boolean).length,nv=novList().length;
  x.fillText(`展出 ${shown} 件 · 圖鑑 ${dexCount()}/${DEX.length}${nv?` · 發表新種 ${nv} 種`:''} · ${dateTxt(S.day)}`,40,dy+dh+76);
  const best=shownAll().filter(Boolean).sort((a,b)=>appealOf(b)-appealOf(a))[0];
  if(best){const d=SPEC[best.id],sp=BIGART[best.id]?bigArtCanvas(best.id):specArt(d.g,d.fg,d.hi),k2=BIGART[best.id]?1:2,bw=sp.width*k2,bh=sp.height*k2,bx=40,by=H-36-bh;
    x.fillStyle='#98A5A4';x.font=f(20);x.fillText('鎮館之寶',bx,by-30);x.drawImage(sp,bx,by,bw,bh);x.fillStyle='#E2E7E3';x.font=f(26);x.fillText(dispName(best),bx+bw+16,by+bh/2-28);if(d.sci){x.fillStyle='#98A5A4';x.font='italic 20px "Noto Sans TC", serif';x.fillText(d.sci,bx+bw+16,by+bh/2+6);}}
  x.fillStyle='#98A5A4';x.font=f(22);const u='Under the Hammer · l46141111.github.io/Under-the-hammer';x.fillText(u,W-40-x.measureText(u).width,H-40);
  return c;
}
let lastFind=null;
function shareFindCanvas(f){
  const W=1200,H=630,c=cvs(W,H),x=c.getContext('2d');x.imageSmoothingEnabled=false;const d=SPEC[f.id],s=SITES[f.src];
  x.fillStyle='#0B0E10';x.fillRect(0,0,W,H);
  const col=['#A3AAAD','#A3AAAD','#4FA3FF','#3BD47A','#FFC24A'][f.tier]||'#FFC24A',cx=270,cy=300;
  for(let k=0;k<16;k++){const a=k/16*Math.PI*2;x.fillStyle=k%2?'rgba(255,255,255,.03)':`${col}22`;x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(a)*420,cy+Math.sin(a)*420);x.lineTo(cx+Math.cos(a+.2)*420,cy+Math.sin(a+.2)*420);x.closePath();x.fill();}
  const sp=specArt(d.g,d.fg,d.hi),k=16;x.drawImage(sp,cx-8*k,cy-8*k,16*k,16*k);
  const f2=sz=>`${sz}px PixelTC, "Noto Sans TC", sans-serif`;x.textBaseline='top';let y=110;const X=520;
  x.fillStyle='#98A5A4';x.font=f2(26);x.fillText('今天的大發現',X,y);y+=50;
  x.fillStyle=col;x.font=f2(64);x.fillText(TNAME[f.tier]+'！',X,y);y+=92;
  x.fillStyle='#F2F1EC';x.font=f2(44);x.fillText(dxN(f),X,y);y+=60;
  if(d.sci&&!dxHid(f)&&dxSci(f.id)){x.fillStyle='#C9CDD2';x.font='italic 28px "Noto Sans TC", serif';x.fillText(d.sci+(d.auth?' '+d.auth:''),X,y);y+=50;}
  if(s){x.fillStyle='#98A5A4';x.font=f2(24);x.fillText(s.name,X,y);y+=36;x.fillText(s.age,X,y);}
  x.fillStyle='#98A5A4';x.font=f2(22);const u='Under the Hammer · l46141111.github.io/Under-the-hammer';x.fillText(u,W-40-x.measureText(u).width,H-40);
  return c;
}
async function shareFind(f){
  let c;try{c=shareFindCanvas(f);}catch(e){toast('分享圖做不出來。');return;}
  shareShow(c,`我在 Under the Hammer 剖出了${TNAME[f.tier]}的${dxHid(f)?'化石':SPEC[f.id].name}！${SITE_URL}`,'分享這個發現',`find-${f.id}.png`);
}
async function shareCard(){
  let c;try{c=shareCardCanvas();}catch(e){toast('分享圖做不出來。');return;}
  shareShow(c,`我的地質博物館 ${'★'.repeat(S.star)}，展出 ${shownAll().filter(Boolean).length} 件。來玩 Under the Hammer：${SITE_URL}`,'分享我的博物館',`my-museum-day${S.day}.png`);
}
async function shareShow(c,text,title,name){
  const blob=await new Promise(r=>c.toBlob(r,'image/png'));if(!blob){toast('分享圖做不出來。');return;}
  const file=new File([blob],name,{type:'image/png'});const h=document.getElementById('shareH');if(h)h.textContent=title;
  try{if(TOP&&navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],text});return;}}catch(e){if(e&&e.name==='AbortError')return;}
  const url=URL.createObjectURL(blob);
  E.shareImg.src=url;E.shareTxt.value=text;E.shareDl.hidden=!TOP;E.shareDl.onclick=()=>{const a=document.createElement('a');a.href=url;a.download=file.name;document.body.appendChild(a);a.click();a.remove();};
  openModal(E.shareModal);
}


/* ================= 複製文字 ================= */
async function copyText(text){
  try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(text);return true;}}catch(_){}
  try{
    const ta=document.createElement('textarea');ta.value=text;ta.readOnly=false;
    ta.style.cssText='position:fixed;top:0;left:0;width:2px;height:2px;padding:0;border:0;opacity:0;font-size:16px';
    document.body.appendChild(ta);ta.focus();ta.select();ta.setSelectionRange(0,text.length);
    const ok=document.execCommand('copy');ta.remove();if(ok)return true;
  }catch(_){}
  return false;
}
const copyFail=t=>{try{t.focus();t.select();t.setSelectionRange(0,t.value.length);}catch(_){}};

/* ================= 回報問題 ================= */
// REPORT_URL：Google Apps Script 網頁應用程式的網址（https://script.google.com/macros/s/…/exec）。空白時只提供複製內容。
const BUILD='V76',REPORT_URL='https://script.google.com/macros/s/AKfycbxFVOMiA3bLtkb5SNUE9DlogNs9cd1ZMoxg1axkRSrF2WLpyMoYxS25zt4m3Y3xvPTC/exec';
let bugLast=0;
function openBug(){E.bugStatus.textContent='';E.bugSend.disabled=false;openModal(E.bugModal);setTimeout(()=>{try{E.bugMsg.focus();}catch(_){}},60);}
const bugWhere=()=>S.site?SITES[S.site].short:((REG[S.region]||{}).mk||REG.mm.mk).title;
async function bugPayload(withState){
  const t=(document.querySelector('input[name="bugt"]:checked')||{}).value||'其他';
  const p={game:'under-the-hammer',ver:BUILD,src:TOP?'網站':'claude.ai',type:t,msg:E.bugMsg.value.trim().slice(0,2000),contact:E.bugContact.value.trim().slice(0,100),hp:E.bugHp.value};
  if(withState){
    Object.assign(p,{date:dateTxt(S.day),where:bugWhere(),view:S.view,money:Math.floor(S.money),star:S.star,ua:navigator.userAgent,scr:`${innerWidth}×${innerHeight} @${window.devicePixelRatio||1}x`,lang:navigator.language||'',errors:ERRLOG.slice()});
    try{p.save=await exportCode();}catch(_){p.save='';}
  }
  return p;
}
const bugText=p=>`【Under the Hammer 回報】\n類型：${p.type}\n內容：${p.msg}\n版本：${p.ver}（${p.src}）`+(p.date?`\n遊戲日期：${p.date}・${p.where}\n裝置：${p.ua}\n螢幕：${p.scr}`+(p.errors&&p.errors.length?`\n錯誤紀錄：\n${p.errors.join('\n')}`:''):'')+(p.contact?`\n聯絡方式：${p.contact}`:'');
async function bugSend(){
  const msg=E.bugMsg.value.trim();
  if(msg.length<2){E.bugStatus.textContent='先寫一下發生了什麼事。';E.bugMsg.focus();return;}
  if(Date.now()-bugLast<30000){E.bugStatus.textContent='剛剛已經送出一則了，過半分鐘再送下一則吧。';return;}
  E.bugSend.disabled=true;E.bugStatus.textContent='送出中……';
  const p=await bugPayload(E.bugSave.checked);
  let ok=false;
  if(REPORT_URL){try{const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),12000);
    await fetch(REPORT_URL,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(p),signal:ac.signal});clearTimeout(tm);ok=true;}catch(_){ok=false;}}
  if(ok){bugLast=Date.now();E.bugMsg.value='';E.bugStatus.textContent='已經送出，謝謝你的回報！';sfx.take();setTimeout(()=>{if(!E.bugModal.hidden)closeModal(E.bugModal);},1800);return;}
  E.bugSend.disabled=false;
  const txt=bugText(p),gh=`https://github.com/l46141111/Under-the-hammer/issues/new?title=${encodeURIComponent(`[${p.type}] ${p.msg.slice(0,40)}`)}&body=${encodeURIComponent(txt.slice(0,1800))}`;
  E.bugStatus.innerHTML=`沒辦法直接送出${REPORT_URL?(TOP?'，可能是網路不穩':'，claude.ai 版擋住了對外連線'):''}。可以複製下面的內容，貼到 FB 貼文留言或私訊給我們；有 GitHub 帳號的話，也可以<a href="${gh}" target="_blank" rel="noopener">在 GitHub 回報</a>。<textarea class="bugtx" id="bugCopy" rows="5" readonly></textarea><div class="xbtns"><button class="btn" type="button" id="bugCopyBtn">複製內容</button></div>`;
  document.getElementById('bugCopy').value=txt;
}

