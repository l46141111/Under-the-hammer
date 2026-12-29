/* ---------- 對話：逐字出現、頭像會眨眼和說話、每個人的聲音高低不同 ---------- */
// lines：字串（說話的是 who），或 {who,t}（換人說；who 是 'me' 就是館長自己，null 是旁白）
const VOICE={zhou:150,kun:215,you:520,lin:330,me:270,fan:190};
const DLG={on:false,who:null,lines:[],k:0,shown:0,anim:0,blink:0,mouth:0,first:false,pics:{}};
function dlgWho(l,def){return typeof l==='string'?def:(l.who===undefined?def:l.who);}
function dlgText(l){return typeof l==='string'?l:l.t;}
function dlgName(w,first){if(w==='me')return '館長（你）';if(!w)return '';const N=NPC[w];return first?N.first:N.name;}
// 頭像：正面站姿放大，另外做眨眼、張嘴兩張
function dlgPics(w){
  if(DLG.pics[w])return DLG.pics[w];
  if(w==='me')return DLG.pics.me=dlgPicsMe();
  const P=w==='me'?pplMakeMe():pplMake(null,w),base=P.fr[0][1],k=4/(base.__u||1);
  const head=P.kid?(PPL_KHEAD[P.hs]||PPL_KHEAD.short):(PPL_HEAD[P.hs]||PPL_HEAD.short),F=pplFaceGeo(head);
  const skin=P.pal.s,shades=P.acc.includes('shades');
  // 眨眼：眼睛那塊塗成皮膚，下面留一條眼皮線；說話：嘴巴張開（上排深、下排紅）
  const mk=(eye,mouth)=>{const c=cvs(base.width,base.height),x=c.getContext('2d');x.drawImage(base,0,0,base.width,base.height);
    if(eye&&!shades)F.eyes.forEach(([ex,ey,h])=>{x.fillStyle=skin;x.fillRect(ex,ey,2,h);x.fillStyle=shade(skin,-.5);x.fillRect(ex,ey+h-2,2,1);});
    if(mouth&&F.mouth){x.fillStyle='#5A1E22';x.fillRect(F.mouth.x-1,F.mouth.y,2,1);x.fillStyle='#A8484A';x.fillRect(F.mouth.x-1,F.mouth.y+1,2,1);}
    const o=cvs(c.width*k,c.height*k),g=o.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(c,0,0,o.width,o.height);return o;};
  return DLG.pics[w]={n:mk(false,false),b:mk(true,false),m:mk(false,true),bm:mk(true,true)};
}
// 館長（新圖比較高，只取上半身，跟其他人的頭像一樣高，換人說話時對話框才不會跳）
function dlgPicsMe(){
  const P=pplMakeMe(),b=P.fr[0][0],y0=1,h=P.face.top,W=30,x0=Math.round((b.width-W)/2);
  const mk=(eye,mouth)=>{const o=cvs(W*2,h*2),g=o.getContext('2d');g.imageSmoothingEnabled=false;g.setTransform(2,0,0,2,-x0*2,-y0*2);g.drawImage(b,0,0,b.width,b.height,0,0,b.width,b.height);
    const r=(c,x,y,w,q)=>{g.fillStyle=c;g.fillRect(x,y,w,q);};
    if(eye)P.face.eyes.forEach(([x,y])=>{r(P.pal.s,x,y,1,2);r('#6A3E34',x-(x<18?1:0),y+1,2,1);});
    if(mouth){const[x,y]=P.face.mouth;r('#5A1E22',x,y,2,1);r('#A8484A',x,y+1,2,1);}
    return o;};
  return{n:mk(false,false),b:mk(true,false),m:mk(false,true),bm:mk(true,true)};
}
function dlgDraw(){
  const w=DLG.cur,pic=E.npcPic;if(!pic)return;
  if(!w){pic.hidden=true;return;}pic.hidden=false;
  const P=dlgPics(w),im=DLG.blink>0?(DLG.mouth?P.bm:P.b):(DLG.mouth?P.m:P.n);
  if(pic.width!==im.width||pic.height!==im.height){pic.width=im.width;pic.height=im.height;}
  const x=pic.getContext('2d');x.imageSmoothingEnabled=false;x.clearRect(0,0,pic.width,pic.height);x.drawImage(im,0,0);
}
function dlgHead(){
  const w=DLG.cur,first=DLG.first&&w===DLG.who&&w&&w!=='me';
  E.npcH.textContent=w?dlgName(w,first):'';
  E.npcT.textContent=w==='me'?'':w?(first?`${NPC[w].name} · ${NPC[w].title}`:NPC[w].title):'';
}
function dlgLoop(ts){
  if(!DLG.on)return;
  const dt=Math.min(.1,(ts-(DLG.last||ts))/1000);DLG.last=ts;
  DLG.blinkT=(DLG.blinkT==null?2:DLG.blinkT)-dt;if(DLG.blinkT<0){DLG.blink=.13;DLG.blinkT=2+rnd()*3.5;}
  if(DLG.blink>0)DLG.blink-=dt;
  const typing=DLG.shown<DLG.full.length;
  DLG.mT=(DLG.mT||0)+dt;if(DLG.mT>.09){DLG.mT=0;DLG.mouth=typing?(DLG.mouth?0:1):0;}
  if(typing){DLG.acc=(DLG.acc||0)+dt*34;let n=Math.floor(DLG.acc);if(n>0){DLG.acc-=n;const before=DLG.shown;DLG.shown=Math.min(DLG.full.length,DLG.shown+n);dlgPaint();
      for(let i=before;i<DLG.shown;i++){const ch=DLG.full[i];if(i%2===0&&!/[\s，。、「」！？：；…—（）]/.test(ch)){dlgBlip();break;}}
      if(DLG.shown>=DLG.full.length)dlgLineDone();}}
  dlgDraw();
  DLG.anim=requestAnimationFrame(dlgLoop);
}
function dlgBlip(){if(!S.sound||!DLG.cur)return;const f=VOICE[DLG.cur]||260;tone(f*(.94+rnd()*.12),.045,'square',.018);}
// 文字裡可能有 <b>、<i>：逐字顯示時跳過標籤
function dlgPlain(html){return html.replace(/<[^>]+>/g,'');}
function dlgSlice(html,n){let out='',k=0,i=0;while(i<html.length&&k<n){if(html[i]==='<'){const j=html.indexOf('>',i);out+=html.slice(i,j+1);i=j+1;continue;}out+=html[i];i++;k++;}
  const open=(out.match(/<(b|i)>/g)||[]).length-(out.match(/<\/(b|i)>/g)||[]).length;if(open>0){const tags=[...out.matchAll(/<(\/?)(b|i)>/g)];const st=[];tags.forEach(t=>{if(t[1])st.pop();else st.push(t[2]);});out+=st.reverse().map(t=>`</${t}>`).join('');}return out;}
function dlgPaint(){
  const cur=E.npcTx.querySelector('.cur');if(!cur)return;
  cur.innerHTML=dlgSlice(DLG.html,DLG.shown);
}
function dlgShowLine(){
  const l=DLG.lines[DLG.k],w=dlgWho(l,DLG.who);
  E.npcTx.querySelectorAll('p.cur').forEach(p=>p.classList.remove('cur'));
  const p=document.createElement('p');p.className='cur'+(w==='me'?' me':!w?' nar':'');E.npcTx.appendChild(p);
  if(w!==DLG.cur){DLG.cur=w;DLG.blinkT=1.5;dlgHead();}
  DLG.html=dlgText(l);DLG.full=dlgPlain(DLG.html);DLG.shown=RM?DLG.full.length:0;DLG.acc=0;
  dlgPaint();E.npcMore.hidden=true;E.npcActs.hidden=true;if(E.npcSkip)E.npcSkip.hidden=DLG.k>=DLG.lines.length-1;if(E.npcSr)E.npcSr.textContent=(w&&w!=='me'?NPC[w].name+'：':'')+DLG.full;
  if(RM)dlgLineDone();
  const tx=E.npcTx;tx.scrollTop=tx.scrollHeight;
}
function dlgLineDone(){
  DLG.mouth=0;const last=DLG.k>=DLG.lines.length-1;
  E.npcMore.hidden=last;E.npcActs.hidden=!last;if(E.npcSkip)E.npcSkip.hidden=last;
  if(last){const b=E.npcActs.querySelector('.btn.primary')||E.npcActs.querySelector('.btn');if(b&&!RM)setTimeout(()=>{if(DLG.on&&!E.npcActs.hidden)b.focus();},60);}
}
function dlgAdvance(){
  if(!DLG.on)return;
  if(DLG.shown<DLG.full.length){DLG.shown=DLG.full.length;dlgPaint();dlgLineDone();return;}
  if(DLG.k<DLG.lines.length-1){DLG.k++;dlgShowLine();}
}
function dlgSkip(){if(!DLG.on)return;while(DLG.k<DLG.lines.length-1){DLG.shown=DLG.full.length;dlgPaint();DLG.k++;dlgShowLine();}DLG.shown=DLG.full.length;dlgPaint();dlgLineDone();}
// 取代原本的 npcDialog：同樣的參數，所有人物對話都走這裡
function npcDialog(who,lines,btns,first){
  npcOpen=true;S.npcMet=S.npcMet||{};
  Object.assign(DLG,{on:true,who,lines:lines.length?lines:[''],k:0,cur:undefined,first:!!first,last:0});
  E.npcTx.innerHTML='';E.npcActs.innerHTML='';
  (btns||[]).forEach(b=>{const el=document.createElement('button');el.type='button';el.className='btn'+(b.primary?' primary':'');el.textContent=b.t;
    el.addEventListener('click',e=>{e.stopPropagation();if(who&&NPC[who])S.npcMet[who]=1;S.npcQ.shift();npcOpen=false;DLG.on=false;cancelAnimationFrame(DLG.anim);closeModal(E.npcModal);if(b.fn)b.fn();renderGates();renderBookBtn();save();setTimeout(npcShowNext,400);});E.npcActs.appendChild(el);});
  openModal(E.npcModal);
  dlgShowLine();cancelAnimationFrame(DLG.anim);DLG.anim=requestAnimationFrame(dlgLoop);
  if(S.view==='museum'&&who&&NPC[who]&&who!=='fan')hallNpc(who);
}
// 佇列：館長自己的獨白、或旁白（who 為 'me'）
function storyQueue(who,lines,btns,front){const q={d:{who,lines,btns:btns||[{t:'好',primary:true}]}};S.npcQ=S.npcQ||[];if(front)S.npcQ.unshift(q);else S.npcQ.push(q);}

/* ================= 館長技能：野外、修復、鑑定、經營 ================= */
// 做什麼就熟練什麼。每條 10 級；5 級和 10 級各選一項專精（二選一，選了就不能換）。
const SK_ORDER=['field','prep','eye','biz'];
const SK_XP=[0,40,110,230,410,660,990,1420,1960,2620,3400];
const SK={
  field:{name:'野外',ico:'hammer',how:'敲開岩石、剖出標本。越稀有的標本經驗越多。',lv:L=>`每天體力 +${L}`,
    p5:[{id:'f5a',name:'眼力',d:'露頭上有化石紋路、礦物閃光的岩塊多三成'},{id:'f5b',name:'腳力',d:'每天可以多換 1 片露頭'}],
    p10:[{id:'f10a',name:'老練',d:'用地質鎚敲有紋路的岩塊，不會再敲得太用力'},{id:'f10b',name:'好運',d:'稀有標本出現的機率多兩成'}]},
  prep:{name:'修復',ico:'kit',how:'自己清修化石、清洗礦物、把碎片黏回去。交給技師或專業修復室的不算。',lv:L=>`自己處理標本的損壞機率 −${4*L}%`,
    p5:[{id:'p5a',name:'精修',d:'自己清修成功時，品相多 4'},{id:'p5b',name:'快手',d:'自己清修、清洗的時間少 35%'}],
    p10:[{id:'p10a',name:'大師',d:'自己處理標本的損壞機率再減半'},{id:'p10b',name:'帶徒弟',d:'技師的損壞機率減半，速度快三成'}]},
  eye:{name:'鑑定',ico:'uv',how:'送鑑定、在市集買東西、切賭石。買到假貨、鑑定出假貨，學到的更多。',lv:L=>`鑑定費 −${3*L}%`,
    p5:[{id:'e5a',name:'眼尖',d:'在市集，大約三分之一的假貨會讓你覺得不對勁'},{id:'e5b',name:'議價',d:'市集和化石店的價錢便宜 8%'}],
    p10:[{id:'e10a',name:'行家',d:'覺得不對勁的機率提高到七成'},{id:'e10b',name:'名聲',d:'網路商店每天賣出的機率多 25%'}]},
  biz:{name:'經營',ico:'case',how:'每天的訪客、校外教學、採訪、特展和新展廳開幕。',lv:L=>`訪客 +${(1.5*L).toFixed(1).replace(/\.0$/,'')}%`,
    p5:[{id:'b5a',name:'導覽',d:'口碑累積得比較快，評估的目標也高一點'},{id:'b5b',name:'募款',d:'捐款箱的錢多六成，特展贊助多 15%'}],
    p10:[{id:'b10a',name:'名館',d:'評鑑獎金和特展贊助多三成'},{id:'b10b',name:'親子',d:'校外教學多五成'}]}
};
function skLv(k){const s=S&&S.sk&&S.sk[k];if(!s)return 0;let L=0;while(L<10&&s.xp>=SK_XP[L+1])L++;return L;}
function skP(id){const k=id[0]==='f'?'field':id[0]==='p'?'prep':id[0]==='e'?'eye':'biz';const s=S&&S.sk&&S.sk[k];return !!(s&&s.p&&(s.p[5]===id||s.p[10]===id));}
// 到了 5 級或 10 級、還沒選專精
function skPending(k){const L=skLv(k),p=S.sk[k].p;return (L>=5&&!p[5])||(L>=10&&!p[10]);}
function skXP(k,n){
  if(!S||!S.sk||!S.sk[k]||!(n>0))return;const s=S.sk[k],L0=skLv(k);s.xp+=n;const L1=skLv(k);
  if(L1>L0){const K=SK[k];
    if(k==='field'){S.stam+=L1-L0;S.stamCap=(S.stamCap||stamMax())+(L1-L0);}
    toast(`${K.name}升到 <b>${L1} 級</b>：${K.lv(L1)}${L1===5||L1===10?'。可以到館長手冊選一項專精':''}`);sfx.fever();
    S.cardNotes.push({t:`${K.name}升到 ${L1} 級（${K.lv(L1)}）。`,c:'good'});
    renderBookBtn();save();
  }
}
function skPick(k,lv,id){
  const s=S.sk[k],K=SK[k],opt=(lv===5?K.p5:K.p10).find(o=>o.id===id);if(!opt||skLv(k)<lv||s.p[lv])return;
  s.p[lv]=id;sfx.find();toast(`選了「${opt.name}」：${opt.d}`);
  if(id==='f5b'){S.ocLeft++;renderOcBtn();}
  renderSk();renderBook();renderBookBtn();renderInfo();renderMarket();save();
}
function renderSk(){
  const el=document.getElementById('skBody');if(!el)return;
  el.innerHTML=`<p class="fine" style="margin-top:0">做什麼就熟練什麼。每條技能 10 級，5 級和 10 級各選一項專精，選了就不能換。</p><div class="sks">${SK_ORDER.map(k=>{
    const K=SK[k],s=S.sk[k],L=skLv(k),cur=SK_XP[L],nx=SK_XP[L+1],pct=nx?Math.floor((s.xp-cur)/(nx-cur)*100):100;
    const pk=lv=>{const ch=s.p[lv],opts=lv===5?K.p5:K.p10;
      if(ch){const o=opts.find(x=>x.id===ch);return `<li class="on"><b>${lv} 級專精：${o.name}</b><span>${o.d}</span></li>`;}
      if(L>=lv)return `<li class="pick"><b>${lv} 級專精：選一項</b>${opts.map(o=>`<button class="btn" type="button" data-skp="${k}:${lv}:${o.id}"><b>${o.name}</b><small>${o.d}</small></button>`).join('')}</li>`;
      return `<li><b>${lv} 級專精</b><span>${opts.map(o=>o.name).join('或')}</span></li>`;};
    return `<div class="skc"><div class="skh">${upIcon(K.ico)}<div><b>${K.name}</b> <span class="num sklv">${L} 級</span><p class="meta">${K.how}</p></div></div>
      <div class="meter skm" role="img" aria-label="${nx?`到下一級 ${pct}%`:'已滿級'}"><i style="width:${pct}%"></i></div><p class="meta num">${nx?`${Math.floor(s.xp)} / ${nx}`:`${Math.floor(s.xp)} · 已滿級`}</p>
      <p class="skeff">${L?K.lv(L):'還沒有加成'}</p><ul class="skp">${pk(5)}${pk(10)}</ul></div>`;}).join('')}</div>${pstHelpHTML()}`;
}

