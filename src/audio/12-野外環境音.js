/* ================= 野外環境音：天氣與地震（只在野外畫面播放） =================
   全部即時合成：濾波過的雜訊當雨聲和風聲、低通雜訊當雷聲與地鳴。
   所有聲音都接到同一條「野外音軌」，離開野外分頁就整條淡出。 */
const AMB={kind:null,master:null,bus:null,busT:null,srcs:[],timers:[],buf:null};
function ambBuf(a){
  if(!AMB.buf){const n=a.sampleRate*2,b=a.createBuffer(1,n,a.sampleRate),c=b.getChannelData(0);let l=0;
    for(let k=0;k<n;k++){const w=Math.random()*2-1;l=(l+.02*w)/1.02;c[k]=w*.55+l*3.2;}AMB.buf=b;}
  return AMB.buf;
}
function fieldBus(a){if(!AMB.bus){AMB.bus=a.createGain();AMB.bus.gain.value=0;AMB.bus.connect(a.destination);AMB.busT=0;}return AMB.bus;}
// 只有真的站在野外（有採集場）才放天氣的環境音；緬甸、摩洛哥只逛市集，看不到外面
const fieldOn=()=>!!(S&&S.sound&&S.view==='field'&&S.site&&!document.hidden&&!S.pausedAt&&!passive);
// 在博物館裡：聽得到台灣（博物館所在地）外面的天氣，隔著牆和屋頂，聲音悶悶的
const museumOn=()=>!!(S&&S.sound&&S.view==='museum'&&!document.hidden&&!S.pausedAt&&!passive);
const ambOn=()=>fieldOn()||museumOn();
const hallWet=()=>!!(S&&(['plum','rain','typhoon'].includes(S.wxHome)||(S.wxHome==='storm'&&dayProg()>=.5)));
function ambNoise(a,dest,type,freq,q,gain){
  const s=a.createBufferSource();s.buffer=ambBuf(a);s.loop=true;
  const f=a.createBiquadFilter();f.type=type;f.frequency.value=freq;f.Q.value=q;
  const g=a.createGain();g.gain.value=gain;s.connect(f);f.connect(g);g.connect(dest);
  s.start(a.currentTime,Math.random()*1.8);AMB.srcs.push(s);return{s,f,g};
}
function ambLfo(a,param,rate,depth,type){const o=a.createOscillator();o.type=type||'sine';o.frequency.value=rate;const g=a.createGain();g.gain.value=depth;o.connect(g);g.connect(param);o.start();AMB.srcs.push(o);}
function ambWant(){
  if(museumOn()){const w=S.wxHome;if(w==='typhoon')return 'in_typhoon';if(w==='storm'&&dayProg()>=.5)return 'in_storm';if(w==='plum'||w==='rain')return 'in_rain';return null;}
  if(!fieldOn())return null;
  const w=S.wx;
  if(w==='storm')return dayProg()>=.5?'storm':'breeze';
  return{typhoon:'typhoon',monsoon:'rain',plum:'rain',rain:'rain',dust:'wind',cold:'wind',gale:'wind',snow:'snow',cloud:'breeze',hot:S.region==='tw'?'cicada':null}[w]||null;
}
function thunder(a,m,soft){
  try{const t=a.currentTime,s=a.createBufferSource();s.buffer=ambBuf(a);
    const f=a.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(1100,t);f.frequency.exponentialRampToValueAtTime(80,t+2.6);
    const g=a.createGain(),v=soft?.2:.34;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.04+Math.random()*.2);
    g.gain.exponentialRampToValueAtTime(v*.45,t+.7);g.gain.exponentialRampToValueAtTime(.0001,t+3.4);
    s.connect(f);f.connect(g);g.connect(m);s.start(t,Math.random());s.stop(t+3.5);
    if(!soft&&E.outcrop&&S.view==='field'){E.outcrop.style.filter='brightness(1.7)';setTimeout(()=>{E.outcrop.style.filter='';},90);}
  }catch(e){}
}
// 隔著牆聽到的雷：只剩低沉的隆隆聲
function thunderIn(a,m){
  try{const t=a.currentTime,s=a.createBufferSource();s.buffer=ambBuf(a);
    const f=a.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(480,t);f.frequency.exponentialRampToValueAtTime(70,t+3.2);
    const g=a.createGain(),v=.24;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.25+Math.random()*.3);g.gain.exponentialRampToValueAtTime(v*.5,t+1.1);g.gain.exponentialRampToValueAtTime(.0001,t+4);
    s.connect(f);f.connect(g);g.connect(m);s.start(t,Math.random());s.stop(t+4.1);
  }catch(e){}
}
function thunderLoopIn(a,m){const go=()=>{if(AMB.master!==m)return;thunderIn(a,m);AMB.timers.push(setTimeout(go,7000+Math.random()*9000));};AMB.timers.push(setTimeout(go,2000+Math.random()*4000));}
function thunderLoop(a,m,soft){const go=()=>{if(AMB.master!==m)return;thunder(a,m,soft);AMB.timers.push(setTimeout(go,(soft?8000:4000)+Math.random()*7000));};AMB.timers.push(setTimeout(go,1200+Math.random()*3000));}
function ambStop(){
  const a=AC,m=AMB.master,srcs=AMB.srcs;AMB.timers.forEach(clearTimeout);AMB.timers=[];AMB.srcs=[];AMB.master=null;AMB.kind=null;
  if(a&&m){try{m.gain.cancelScheduledValues(a.currentTime);m.gain.setValueAtTime(m.gain.value,a.currentTime);m.gain.linearRampToValueAtTime(0,a.currentTime+.5);}catch(e){}
    setTimeout(()=>{srcs.forEach(x=>{try{x.stop();}catch(e){}});try{m.disconnect();}catch(e){}},650);}
}
function ambStart(kind){
  const a=ctx();if(!a)return;AMB.kind=kind;
  const m=a.createGain();m.gain.value=0;m.connect(fieldBus(a));AMB.master=m;m.gain.linearRampToValueAtTime(1,a.currentTime+1.5);
  if(kind==='rain'){ambNoise(a,m,'highpass',1000,.5,.05);ambNoise(a,m,'bandpass',3400,.8,.03);}
  else if(kind==='storm'){ambNoise(a,m,'bandpass',1400,.4,.1);ambNoise(a,m,'lowpass',380,.7,.05);thunderLoop(a,m,false);}
  else if(kind==='typhoon'){const w=ambNoise(a,m,'bandpass',520,2.4,.11);ambLfo(a,w.f.frequency,.13,260);ambLfo(a,w.g.gain,.21,.05);
    ambNoise(a,m,'bandpass',1800,.5,.08);thunderLoop(a,m,true);}
  else if(kind==='wind'){const w=ambNoise(a,m,'bandpass',420,3,.08);ambLfo(a,w.f.frequency,.09,180);ambLfo(a,w.g.gain,.15,.04);}
  else if(kind==='snow'){const w=ambNoise(a,m,'bandpass',300,2,.045);ambLfo(a,w.f.frequency,.06,90);}
  else if(kind==='breeze'){const w=ambNoise(a,m,'lowpass',650,.5,.035);ambLfo(a,w.g.gain,.1,.018);}
  // 室內：雨打在屋頂上的低沉沙沙聲，加一點點很遠的雨聲，音量慢慢起伏
  else if(kind==='in_rain'){const r=ambNoise(a,m,'bandpass',420,.6,.08);ambLfo(a,r.g.gain,.07,.02);ambNoise(a,m,'bandpass',900,.9,.014);ambNoise(a,m,'lowpass',150,.7,.02);}
  else if(kind==='in_storm'){const r=ambNoise(a,m,'bandpass',380,.6,.1);ambLfo(a,r.g.gain,.09,.028);ambNoise(a,m,'bandpass',850,.9,.018);ambNoise(a,m,'lowpass',140,.7,.03);thunderLoopIn(a,m);}
  else if(kind==='in_typhoon'){const w=ambNoise(a,m,'bandpass',300,2,.09);ambLfo(a,w.f.frequency,.11,110);ambLfo(a,w.g.gain,.17,.05);const r=ambNoise(a,m,'bandpass',450,.6,.08);ambLfo(a,r.g.gain,.13,.02);ambNoise(a,m,'bandpass',950,.9,.014);ambNoise(a,m,'lowpass',140,.7,.025);}
  else if(kind==='cicada'){const c=ambNoise(a,m,'bandpass',4800,6,.02);ambLfo(a,c.g.gain,38,.02,'square');ambLfo(a,c.g.gain,.07,.01);}
}
function ambUpdate(){
  const want=ambWant(),a=AC;
  if(a&&AMB.bus){const tgt=ambOn()?1:0;if(AMB.busT!==tgt){AMB.busT=tgt;try{AMB.bus.gain.cancelScheduledValues(a.currentTime);AMB.bus.gain.setTargetAtTime(tgt,a.currentTime,tgt?.25:.12);}catch(e){}}}
  if(want===AMB.kind)return;
  ambStop();if(want)ambStart(want);
  if(want&&AC&&AMB.bus){AMB.busT=null;ambUpdate();}
}
function quakeSound(){
  const a=ctx();if(!a||!ambOn())return;
  try{const bus=fieldBus(a);if(AMB.busT!==1){AMB.busT=1;bus.gain.setTargetAtTime(1,a.currentTime,.05);}
    const t=a.currentTime,s=a.createBufferSource();s.buffer=ambBuf(a);s.loop=true;
    const f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=120;const g=a.createGain();
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.55,t+.45);g.gain.setValueAtTime(.55,t+1.5);g.gain.exponentialRampToValueAtTime(.0001,t+3);
    s.connect(f);f.connect(g);g.connect(bus);s.start(t);s.stop(t+3.1);
    for(let k=0;k<8;k++){const tt=t+.25+k*.28+Math.random()*.12,r=a.createBufferSource();r.buffer=ambBuf(a);const bp=a.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1700+Math.random()*1600;bp.Q.value=2;
      const rg=a.createGain();rg.gain.setValueAtTime(.12,tt);rg.gain.exponentialRampToValueAtTime(.0001,tt+.06);r.connect(bp);bp.connect(rg);rg.connect(bus);r.start(tt,Math.random());r.stop(tt+.08);}
  }catch(e){}
}
document.addEventListener('visibilitychange',()=>{try{ambUpdate();}catch(e){}});

/* ================= 館長日誌 ================= */
const logQ=[]; let typeTimer=null, waitTimer=null, typeFull='';
function showLine(line){
  clearInterval(typeTimer);typeTimer=null;clearTimeout(waitTimer);waitTimer=null;
  typeFull=line;S.lastLine=line;E.logSr.textContent=line;
  if(RM){E.logText.textContent=line;afterLine();return;}
  let k=0;E.logText.textContent='';
  typeTimer=setInterval(()=>{k++;E.logText.textContent=typeFull.slice(0,k);if(k>=typeFull.length){clearInterval(typeTimer);typeTimer=null;afterLine();}},30);
}
function afterLine(){E.logMore.hidden=!logQ.length;if(logQ.length)waitTimer=setTimeout(()=>{waitTimer=null;showLine(logQ.shift());},1500+typeFull.length*40);}
function narrate(lines){logQ.push(...[].concat(lines));if(!typeTimer&&!waitTimer)showLine(logQ.shift());else E.logMore.hidden=false;}
function narrateOnce(key,lines){if(S.seen[key])return;S.seen[key]=1;narrate(lines);}
function advanceLog(){if(typeTimer){clearInterval(typeTimer);typeTimer=null;E.logText.textContent=typeFull;afterLine();}else if(waitTimer){clearTimeout(waitTimer);waitTimer=null;showLine(logQ.shift());}}

/* ================= 回饋效果 ================= */
function toast(html){const t=document.createElement('div');t.className='toast';t.innerHTML=html;E.toasts.appendChild(t);while(E.toasts.children.length>3)E.toasts.firstChild.remove();setTimeout(()=>{t.classList.add('out');setTimeout(()=>t.remove(),320);},2800);}
function floatAt(el,text,cls){if(!el)return;const r=el.getBoundingClientRect();if(!r.width)return;const s=document.createElement('span');s.className='float '+(cls||'');s.textContent=text;s.style.left=(r.left+r.width/2)+'px';s.style.top=r.top+'px';E.fx.appendChild(s);setTimeout(()=>s.remove(),1150);}
function chips(el,color){if(RM||!el)return;const r=el.getBoundingClientRect();for(let k=0;k<7;k++){const c=document.createElement('i');c.className='chip';c.style.left=(r.left+r.width/2)+'px';c.style.top=(r.top+r.height/2)+'px';c.style.background=color;c.style.setProperty('--dx',(rnd()*80-40)+'px');c.style.setProperty('--dy',(-15-rnd()*50)+'px');c.style.setProperty('--rot',(rnd()*360)+'deg');E.fx.appendChild(c);setTimeout(()=>c.remove(),650);}}

/* ================= 方塊 ================= */
const tileName=it=>it.t==='rock'?(ROCK[it.rk]?shortOf(it):''):SPEC[it.id]?shortOf(it):'';   // 格子下面的名字
function tileHTML(it){
  if(!it||(it.t==='rock'?!ROCK[it.rk]:!SPEC[it.id]))return '<div class="tile" style="--c:#777"><span class="unk"></span></div>';
  if(it.id==='mbox'){const d=SPEC.mbox;return `<div class="tile dk" style="--c:${d.bg};--p:${texURI('velvet',d.bg)}">${glyph(d.g,d.fg,d.hi)}<span class="chipb">封箱</span></div>`;}
  if(it.t==='rock'){const r=ROCK[it.rk],dk=isDark(r.color);return `<div class="tile lith${dk?' dk':''}" style="--c:${r.color};--p:${litURI(it.rk)}">${it.rich?`<span class="chipb o">${it.rich==='m'?'晶光':'化石紋'}</span>`:''}</div>`;}
  const d=SPEC[it.id], dk=isDark(d.bg);
  let cls='tile'+(dk?' dk':'')+(it.st==='raw'?' raw':'')+(it.st==='frag'?' frag'+(it.pz?' pz':''):'')+(isTop(it)?' top':'');
  let over='', chip='', q='';
  if(it.st==='raw'){
    if(d.proc==='prep') over=`<span class="matrix" style="background-image:${texURI(d.mp||'mud',d.bg)}"></span>`;
    chip=`<span class="chipb">${d.proc==='prep'?'未清修':d.proc==='clean'?'未清修':d.proc==='jade'?jStageLabel(it):'原石'}</span>`;
  } else if(it.st==='busy'){over='<span class="prog"></span><span class="ct"></span>';chip=`<span class="chipb">${it.job&&it.job.kind==='tech'?'技師':'處理中'}</span>`;}
  else{
    if(it.cert==='fake') chip=`<span class="chipb w">${it.comp?'組合':'仿品'}</span>`;
    else if(it.cert===null) chip='<span class="chipb u">未鑑定</span>';
    else if(it.st==='frag') chip='<span class="chipb">碎片</span>';
    const n=clamp(Math.round(it.q/20),1,5);
    q=`<span class="qd" aria-hidden="true">${Array.from({length:5},(_,k)=>`<i class="${k<n?'on':''}"></i>`).join('')}</span>`;
  }
  return `<div class="${cls}" style="--c:${d.bg};--p:${texURI(isDark(d.bg)&&!d.mp?'velvet':(d.mp||'sandstone'),d.bg)}">${glyph(d.g,d.fg,d.hi)}${over}${chip}${q}</div>`;
}

