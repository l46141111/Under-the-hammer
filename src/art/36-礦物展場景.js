/* ---------- 礦物展的市集畫面 ----------
   慕尼黑：Messe München 的室內展館。挑高的鋼構屋頂和一排排燈、吊掛的布條；攤位是白色隔板，上面掛攤商的名牌，
     隔板上有打燈的玻璃櫃，桌上鋪桌布擺標本，角落立著玻璃展示塔；走道鋪地毯。畫面夠寬時，中間是當年的特展區。
   Tucson：城裡幾十個展場，很多是在旅館停車場搭的白色帳篷。帳篷底下一張張摺疊桌，標本一盤一盤擺；
     露天的空地上堆著原石和一人高的紫水晶晶洞（多半來自烏拉圭、巴西）；背後是沙漠、仙人掌和鋸齒狀的山。
   攤商的名牌都是虛構的。 */
const SHOW_SIGN={
  munich:['ACHAT','FOSSILIEN','QUARZ','TURMALIN','ALPIN','GEODEN','JURA','OPAL','PYRIT','SAPHIR'],
  tucson:['WHOLESALE','AMETHYST','FOSSILS','MINERALS','MOROCCO','BRAZIL','MEXICO','CRYSTALS','GEODES','INDIA']
};
function mkShowPk(r){const ids=MARKETS[mkKey()].pool.map(q=>q[0]).filter(id=>SPEC[id]&&!SPEC[id].big);return()=>ids[Math.floor(r()*ids.length)];}
function mkSign(c,t,col,bg,cx,y,maxW){const tx=hallText(t,col,12);if(tx.width>maxW)return;const x=Math.round(cx-tx.width/2);if(bg)hR(c,bg,x-3,y,tx.width+6,14);c.drawImage(tx,x,y-1);}
// 一人高的紫水晶晶洞：外面是灰褐色的玄武岩殼，裡面一整面紫色的晶體，立在鐵架上
function mkAmeth(c,x,yb,w,h,r){
  const sh='#6E655C';hR(c,sh,x+2,yb-h,w-4,1);hR(c,sh,x+1,yb-h+1,w-2,2);hR(c,sh,x,yb-h+3,w,h-3);hR(c,shade(sh,.18),x,yb-h+3,1,h-5);
  hR(c,'#4E2A6A',x+2,yb-h+3,w-4,h-5);hR(c,'#6A3A8E',x+3,yb-h+4,w-6,h-7);
  for(let k=0;k<(w-4)*(h-5)/2;k++)hR(c,r()<.55?'#8E5ABE':'#C2A0E8',x+2+Math.floor(r()*(w-4)),yb-h+3+Math.floor(r()*(h-5)),1,1);
  hR(c,'#2E2A28',x-1,yb-2,w+2,2);hR(c,'#2E2A28',x,yb,1,1);hR(c,'#2E2A28',x+w-1,yb,1,1);
}
function mkBgHall(o,b,f,r,open){
  const xa=xaGet('munich');if(xa){xaHall(o,b,f,r,open,xa);return;}
  const W=o.W,H=o.H,pk=mkShowPk(r),SG=SHOW_SIGN.munich,TY=64;
  // 屋頂：深色的鋼構桁架、一排排的燈
  hR(b,'#2C323C',0,0,W,24);hR(b,'#4E5868',0,3,W,1);hR(b,'#4E5868',0,13,W,1);
  for(let x=-7;x<W;x+=14){hL(b,'#465060',x,4,x+7,12);hL(b,'#465060',x+7,12,x+14,4);}
  for(let x=8;x<W;x+=22){hR(b,'#FFF4D0',x,16,3,1);b.fillStyle='rgba(255,244,208,.06)';b.fillRect(x-5,17,13,8);}
  // 遠處：展館的牆、別排攤位的名牌
  hR(b,'#AEB4BE',0,24,W,9);hR(b,'#98A0AC',0,24,W,1);
  for(let x=-Math.floor(r()*20);x<W;x+=22+Math.floor(r()*14)){const w=16+Math.floor(r()*10);hR(b,['#5A6E8E','#8E5A5A','#5A8070','#8A7A5A'][Math.floor(r()*4)],x,26,w,3);hR(b,'#C8CDD4',x,29,w,3);}
  // 吊在屋頂的布條
  const nb=Math.max(1,Math.round(W/220));
  for(let k=0;k<nb;k++){const t=['MINERALIEN','FOSSILIEN','EDELSTEINE'][(k+S.day)%3],tx=hallText(t,'#F4F1EA',12),cx=Math.round(W*(k+.5)/nb),x=cx-Math.floor(tx.width/2)-5,w=tx.width+10;
    hR(b,'#8A96A6',x+3,13,1,5);hR(b,'#8A96A6',x+w-4,13,1,5);hR(b,'#24466E',x,18,w,13);hR(b,'#C9A24A',x,30,w,2);hR(b,shade('#24466E',.2),x,18,w,1);b.drawImage(tx,x+5,17);}
  // 攤位
  const sw=66,gap=4,n=Math.max(2,Math.floor((W-6)/(sw+gap))),x0=Math.round((W-(n*sw+(n-1)*gap))/2),sp=n>=6?Math.floor(n/2)-1:-1;
  for(let i=0;i<n;i++){
    const x=x0+i*(sw+gap),cx=x+sw/2;
    if(i===sp){
      // 特展區：兩個攤位寬的深色島，聚光燈打在兩個大玻璃櫃上，前面圍紅龍
      const w=sw*2+gap,c2=x+w/2,best=MARKETS.munich.pool.map(q=>q[0]).filter(id=>SPEC[id]).sort((a,c)=>SPEC[c].val-SPEC[a].val);
      hR(b,'#1E2228',x,32,w,TY-32);hR(b,'#C9A24A',x,45,w,1);mkSign(b,'SONDERSCHAU','#E6C46A',null,c2,32,w-4);
      [x+18,x+w-54].forEach((gx,k)=>{hR(b,'#9AA2AC',gx,50,36,28);hR(b,'#F7F0DC',gx+1,51,34,26);b.fillStyle='rgba(255,246,214,.3)';b.fillRect(gx-3,47,42,32);
        const id=best[k];if(id)b.drawImage(specArt(SPEC[id].g,SPEC[id].fg,SPEC[id].hi),gx+10,55);hR(b,'#4A4A52',gx+7,71,22,4);hR(b,'#3A3E46',gx+17,46,2,3);});
      for(const px of[x+6,c2-1,x+w-8]){hR(f,'#C9A24A',px,70,2,11);hR(f,'#E6C46A',px-1,69,4,2);}
      for(const[a0,a1]of[[x+8,c2-1],[c2+1,x+w-8]])for(let k=a0;k<a1;k++)hR(f,'#8E2F2F',k,72+Math.round(Math.sin((k-a0)/(a1-a0)*Math.PI)*3),1,1);
      o.lay.stalls.push({x,w,cx:c2,vx:c2,vy:TY+2,noVendor:true});i++;continue;
    }
    const cl=['#2F4A6A','#6A2F3A','#2F5A4A','#4A3A6A','#7A5A2A'][Math.floor(r()*5)],cloth=['#1E2228','#F2F2EE','#24466E'][Math.floor(r()*3)];
    // 白色隔板、鋁框
    hR(b,'#ECEEF0',x,32,sw,TY-32);hR(b,'#B8BEC6',x,32,2,TY-32);hR(b,'#B8BEC6',x+sw-2,32,2,TY-32);hR(b,'#D2D6DC',x+26,45,1,TY-45);
    // 攤商的名牌
    hR(b,cl,x,32,sw,13);hR(b,shade(cl,.22),x,32,sw,1);hR(b,shade(cl,-.3),x,44,sw,1);mkSign(b,SG[(i*3+S.day)%SG.length],'#F4F1EA',null,cx,32,sw-4);
    // 隔板上打燈的玻璃櫃
    const gx=x+29;hR(b,'#9AA2AC',gx,47,23,14);hR(b,'#FBF4DE',gx+1,48,21,12);
    for(let k=0;k<2;k++)b.drawImage(sprMini(pk()),gx+2+k*10,48);hR(b,'#C8CED6',gx+1,56,21,1);
    for(let k=0;k<5;k++)hR(b,['#C2453A','#4F9AC0','#7FCB8A','#E0A23A','#8E5ABE'][Math.floor(r()*5)],gx+2+k*4,57,2,2);
    for(const lx of[x+12,gx+11]){hR(b,'#3A3E46',lx,45,1,1);hR(b,'#3A3E46',lx-1,46,3,1);b.fillStyle='rgba(255,236,170,.14)';b.fillRect(lx-8,47,17,TY-47);}
    // 角落的玻璃展示塔（站在地上，在攤商前面）
    const tx=x+sw-13;hR(f,'#9AA2AC',tx,40,11,41);hR(f,'#FBF4DE',tx+1,41,9,38);f.fillStyle='rgba(255,246,214,.22)';f.fillRect(tx-2,38,15,43);
    for(let k=0;k<3;k++){hR(f,'#C8CED6',tx+1,50+k*10,9,1);f.drawImage(sprMini(pk()),tx+1,42+k*10);}hR(f,'#3A3E46',tx,79,11,3);
    // 展示桌：桌布、小標本、玻璃盒、價錢牌
    const tw=sw-16;hR(f,'#3A3430',x,TY-2,tw,2);hR(f,cloth,x,TY,tw,17);hR(f,shade(cloth,cloth==='#F2F2EE'?-.08:.15),x,TY,tw,1);hR(f,'rgba(0,0,0,.25)',x+1,TY+17,tw-2,2);
    for(let k=3;k<tw;k+=10)hR(f,shade(cloth,-.1),x+k,TY+2,1,14);
    if(open){hR(f,'#CFE6F2',x+3,TY-11,20,1);hR(f,'#CFE6F2',x+3,TY-11,1,9);hR(f,'#CFE6F2',x+22,TY-11,1,9);f.fillStyle='rgba(207,230,242,.2)';f.fillRect(x+4,TY-10,18,8);
      f.drawImage(sprMini(pk()),x+5,TY-10);f.drawImage(sprMini(pk()),x+13,TY-10);
      hR(f,'#F4F1EA',x+27,TY-4,8,2);f.drawImage(sprMini(pk()),x+27,TY-12);
      hR(f,'#F4F1EA',x+tw-7,TY-6,5,4);hR(f,'#2B2420',x+tw-6,TY-4,3,1);}
    o.lay.stalls.push({x,w:tw,cx:x+tw/2,vx:Math.round(x+tw/2+(i%2?-5:5)),vy:TY+2});
  }
  // 走道：灰藍色的地毯
  hR(b,'#566276',0,81,W,H-81);hR(b,'#46526A',0,81,W,2);hR(b,'#6A768A',0,83,W,1);
  for(let k=0;k<W*.8;k++)hR(b,r()<.5?'#4E5A6E':'#5E6A7E',Math.floor(r()*W),84+Math.floor(r()*(H-84)),1,1);
  mkShowHallFine(o,b,f);
  o.outdoor=false;
}
function mkBgTent(o,b,f,r,open){
  const xa=xaGet('tucson');if(xa){xaTent(o,b,f,r,open,xa);return;}
  const W=o.W,H=o.H,pk=mkShowPk(r),SG=SHOW_SIGN.tucson,TY=66;
  // 沙漠的天空、鋸齒狀的山
  ['#5C9CD8','#6AA6DE','#7AB0E2','#8CBCE8','#9EC8EC','#B2D4F0','#C4DEF2'].forEach((c,k)=>hR(b,c,0,k*5,W,5));
  let y=24;for(let x=0;x<W;x++){y=clamp(y+Math.floor(r()*5)-2,14,30);hR(b,'#A08AA8',x,y,1,46-y);hR(b,'#B49CB8',x,y,1,1);}
  let y2=34;for(let x=0;x<W;x++){y2=clamp(y2+Math.floor(r()*3)-1,30,40);hR(b,'#8C6E66',x,y2,1,46-y2);}
  hR(b,'#CDAE80',0,44,W,40);for(let k=0;k<W*.5;k++)hR(b,r()<.5?'#BE9E72':'#D8BC90',Math.floor(r()*W),45+Math.floor(r()*36),1,1);
  // 仙人掌和棕櫚樹，在帳篷後面
  const tree=(x)=>{hR(b,'#7A5A3A',x,16,2,30);hR(b,'#6A4A2E',x+1,16,1,30);[[-8,-2],[-6,1],[2,1],[4,-2],[-3,-4],[1,-4]].forEach(([dx,dy])=>{hL(b,'#3E7A3A',x+1,16,x+1+dx,16+dy+4);});hR(b,'#4E8A44',x-1,15,4,2);};
  const cac=(x)=>{hR(b,'#3E6A3A',x,30,3,16);hR(b,'#4E7E46',x,30,1,16);hR(b,'#3E6A3A',x-3,34,2,6);hR(b,'#3E6A3A',x-3,39,4,2);hR(b,'#3E6A3A',x+4,32,2,6);hR(b,'#3E6A3A',x+3,37,3,2);};
  for(let x=10+Math.floor(r()*30);x<W;x+=70+Math.floor(r()*60))(r()<.5?tree:cac)(x);
  // 攤位：兩頂帳篷、一塊露天空地輪流
  const sw=74,gap=6,n=Math.max(2,Math.floor((W-6)/(sw+gap))),x0=Math.round((W-(n*sw+(n-1)*gap))/2);
  for(let i=0;i<n;i++){
    const x=x0+i*(sw+gap),cx=x+sw/2,tent=n<3||i%3!==2;
    if(tent){
      const top=17,eave=31;
      for(let k=0;k<sw+6;k++){const d=Math.abs(k-(sw+5)/2)/((sw+5)/2),ty=Math.round(top+d*(eave-top-5));hR(b,k%16===0?'#E2E2DC':'#F6F6F2',x-3+k,ty,1,eave-ty);hR(b,'#FFFFFF',x-3+k,ty,1,1);}
      hR(b,'#ECECE6',x-3,eave,sw+6,3);for(let k=0;k<sw+6;k+=6)hR(b,'#ECECE6',x-2+k,eave+3,4,1);
      hR(b,'#B8B8B4',x-2,eave,2,81-eave);hR(b,'#B8B8B4',x+sw,eave,2,81-eave);
      // 帳篷裡：陰影、背後的布牆、架子上的標本
      hR(b,'#D4CCBC',x,eave+3,sw,TY-eave-3);hR(b,'#C4BCAC',x,eave+3,sw,4);
      for(const sy of[46,56]){hR(b,'#8A6A4A',x+4,sy,sw-8,2);for(let k=0;k<5;k++)if(r()<.8)b.drawImage(sprMini(pk()),x+5+k*11,sy-8);}
      // 垂邊上掛的布條
      const bg=['#B0302A','#24466E','#2F6E4A','#2B2420'][Math.floor(r()*4)];mkSign(b,SG[(i*3+S.day)%SG.length],'#F4F1EA',bg,cx,eave,sw-2);
    }else{
      // 露天空地：一對一人高的紫水晶晶洞、木棧板上的原石
      mkAmeth(b,x+4,TY+4,12,28,r);mkAmeth(b,x+20,TY+4,10,22,r);
      hR(b,'#7A5A3A',x+54,46,2,TY-48);mkSign(b,'ROCKS','#2B2420','#E8D6B0',x+55,38,40);
      hR(b,'#9A7A52',x+36,TY-2,34,3);hR(b,'#7A5A3A',x+36,TY+1,34,1);for(let k=0;k<5;k++){const sk=['#8C7A6A','#A08A72','#6E6460'][Math.floor(r()*3)],sz=4+Math.floor(r()*5);hR(b,sk,x+37+k*7,TY-2-sz,6,sz);hR(b,shade(sk,.2),x+38+k*7,TY-2-sz,3,1);if(r()<.5)hR(b,'#8E5ABE',x+38+k*7,TY-sz,2,2);}
    }
    // 摺疊桌、桌上一盤一盤的標本
    const cloth=['#F2F2EE','#24466E','#7A2E2E','#2F5A4A'][Math.floor(r()*4)],tw=tent?sw:sw-34,tx0=tent?x:x+34;
    hR(f,'#5A5048',tx0,TY-2,tw,2);hR(f,cloth,tx0,TY,tw,15);hR(f,shade(cloth,cloth==='#F2F2EE'?-.08:.15),tx0,TY,tw,1);hR(f,'#5A5048',tx0+2,TY+15,2,4);hR(f,'#5A5048',tx0+tw-4,TY+15,2,4);
    if(open)for(let k=0;k+12<=tw;k+=13){hR(f,'#B08A5A',tx0+2+k,TY-4,12,3);hR(f,'#C8A06A',tx0+2+k,TY-4,12,1);f.drawImage(sprMini(pk()),tx0+4+k,TY-11);}
    // 帳篷前面偶爾也立一個大晶洞、或一片拋光的矽化木
    if(tent&&r()<.35){if(r()<.6)mkAmeth(f,x+sw-9,84,9,20,r);else{const wx=x+sw-8,wy=72;[['#7A4A2E',6],['#C26A3A',5],['#E0A23A',3],['#8C3A2A',2],['#D8B070',1]].forEach(([c,rr])=>{hR(f,c,wx-rr,wy-rr+1,rr*2,rr*2-2);hR(f,c,wx-rr+1,wy-rr,rr*2-2,rr*2);});hR(f,'#2E2A28',wx-1,wy+6,2,6);hR(f,'#2E2A28',wx-4,wy+12,8,1);}}
    o.lay.stalls.push({x:tx0,w:tw,cx:tx0+tw/2,vx:Math.round(tx0+tw/2+(i%2?-6:6)),vy:TY+2});
  }
  // 地面：旅館停車場的柏油，褪色的白線
  hR(b,'#77726A',0,81,W,H-81);hR(b,'#66625A',0,81,W,1);for(let k=0;k<W*.9;k++)hR(b,r()<.5?'#6E6A62':'#837E76',Math.floor(r()*W),82+Math.floor(r()*(H-82)),1,1);
  for(let x=20;x<W;x+=56)hL(b,'#B8B4A8',x,86,x-10,H-1);
  mkTentFine(o,b,f);
  o.outdoor=true;
}
// 早上：今天開始的活動
function yrMorning(){
  const Y=S.yr;if(Y.review!=null&&Y.review<S.day)yrReview();else if(dayInSeason(S.day)===1&&seasonOf(S.day)===0&&S.day>1)yrYearStart();
  yrToday().forEach(e=>{if(dayInSeason(S.day)===e.d){
    if(e.show){if(S.region===e.region)S.cardNotes.push({t:e.show==='munich'?'慕尼黑礦物展今天開展。從 Eichstätt 搭火車過去大約一個多小時，市集換成了礦物展的攤位，展期三天。':'Tucson 寶石礦物展今天開展。這幾天市集換成了礦物展的攤位，展期三天。',c:'good'});
      else if(unl('abroad'))S.cardNotes.push({t:`${e.name}今天開展，展期三天。${e.region==='de'?'人在德國':'人在美國'}的話，可以去逛逛。`});}
    else if(e.id!=='museum')S.cardNotes.push({t:e.note,c:e.vis?'good':''});}});
  YEV.forEach(e=>{if(e.noteEnd&&seasonOf(S.day)===e.se&&dayInSeason(S.day)===e.d+e.n)S.cardNotes.push({t:e.noteEnd});});
  if(dayInSeason(S.day)===1&&S.day>1&&pPerk('l5')){S.money+=20000;S.stats.earned+=20000;S.cardNotes.push({t:`林博士的研究室撥來這一季的合作經費 ${nt(20000)}。`,c:'good'});}
  if(yrIs('museum')&&Y.free!==S.day)Y.ask=S.day;
}
// 國際博物館日要不要免費開放：早上的卡片上決定
function yrAskHTML(){
  if(!yrIs('museum')||S.yr.ask!==S.day)return '';
  if(S.yr.free===S.day)return '<b>國際博物館日</b><span>今天免費開放。來的人會比平常多很多，門票收入是零，捐款箱照常。</span>';
  if(S.yr.nofree===S.day)return '<b>國際博物館日</b><span>今天照常收費。</span>';
  return `<b>國際博物館日</b><span>國際博物館協會從 1977 年開始推動 5 月 18 日的國際博物館日，很多博物館這天免費開放。要不要跟著免費一天？來的人大約是平常的兩倍半，閉館後依展出的真品多寡加口碑；不過今天就沒有門票收入了。</span><div class="acts"><button class="btn primary" type="button" data-yr="free">免費開放</button><button class="btn" type="button" data-yr="pay">照常收費</button></div>`;
}
function yrChoice(a){
  if(!yrIs('museum')||S.yr.ask!==S.day||S.yr.free===S.day||S.yr.nofree===S.day)return;
  if(a==='free'){S.yr.free=S.day;
    // 已經排好的訪客重新算：今天剩下的時間，照新的人數補進來
    const el=now()-S.dayStart,left=Math.max(0,1-el/DAY),add=poisson(lambda()*WX[S.wxHome].vis*left*(1-1/2.5));
    for(let k=0;k<add;k++)S.arr.push(el+rnd()*(DAY-el));S.arr.sort((a2,b2)=>a2-b2);sfx.coin();toast('今天免費開放。');}
  else{S.yr.nofree=S.day;toast('今天照常收費。');}
  const el=document.getElementById('dayYr');if(el){el.innerHTML=yrAskHTML();el.hidden=!el.innerHTML;}
  yrAskMuseum();renderOps();hud(now());save();
}
// 早上沒決定的話，博物館分頁上也可以決定
function yrAskMuseum(){const el=document.getElementById('yrAsk');if(!el)return;const h=S.yr.free===S.day||S.yr.nofree===S.day?'':yrAskHTML();if(el.innerHTML!==h)el.innerHTML=h;el.hidden=!h;}
function yrEvening(of){
  if(yrFree()&&of>=.6){const real=shownAll().filter(isReal).length+WINGS.filter(w=>wingOpen(w.id)).length*3,g=clamp(Math.round(real/3),1,6);S.rep=clamp(S.rep+g,0,100);
    S.cardNotes.push({t:`國際博物館日，昨天免費開放，來了 ${S.todayV} 位訪客。口碑 +${g}。`,c:'good'});}
  if(yrIs('review'))S.yr.review=S.day;
}
function yrYearStart(){S.yr.base={y:yearOf(S.day),v:S.stats.visitors,m:S.stats.earned,b:S.stats.broken,dex:dexCount(),don:S.stats.donated||0,ex:S.exDone||0,star:S.star,wings:wingsOpen(),ps:pstCount()};}
// 年度回顧：隔天早上（新的一年第一天）周伯來看看，說說這一年
function yrReview(){
  const B=S.yr.base||{y:yearOf(S.day)-1,v:0,m:0,b:0,dex:0,don:0,ex:0,star:1,wings:0};S.yr.review=null;
  const v=S.stats.visitors-B.v,dex=dexCount()-B.dex,don=(S.stats.donated||0)-B.don,ex=(S.exDone||0)-B.ex,wo=wingsOpen()-(B.wings||0),ps=pstCount()-(B.ps||0);
  let pt=0;pt+=v>=3000?3:v>=1500?2:v>=500?1:0;pt+=dex>=12?2:dex>=5?1:0;pt+=Math.min(3,wo*2);pt+=S.star>=4?2:S.star>=3?1:0;pt+=S.rep>=60?1:0;pt+=Math.min(2,Math.floor(ps/3));pt+=ex>=3?1:0;
  const y=B.y||yearOf(S.day)-1;
  S.yr.hist.push({y,v,m:Math.round(S.stats.earned-B.m),dex,don,ex,wo,pt,star:S.star});
  const sum=`第 ${y} 年：訪客 ${v.toLocaleString('zh-TW')} 人、收入 ${nt(Math.max(0,S.stats.earned-B.m))}、圖鑑多了 ${dex} 種、捐進館藏 ${don} 件、辦了 ${ex} 檔特展${wo?`、開放了 ${wo} 間展廳`:''}。`;
  S.cardNotes.push({t:sum,c:'good'});
  const who=(S.npcMet||{}).zhou?'zhou':'me';
  const say=pt>=9?'「老許要是看到現在的樣子，一定很驕傲。真的。」':pt>=6?'「很有樣子了。老許那張平面圖，你一間一間在把它變成真的。」':pt>=3?'「一年下來，有在進步。慢慢來，博物館不是一年蓋得起來的。」':'「第一年，能撐下來就很不容易了。明年再加油。」';
  storyQueue(who,who==='zhou'?['「館長，新年快樂。我順路來看看。」',`「去年一整年，來了 ${v.toLocaleString('zh-TW')} 個人，圖鑑多了 ${dex} 種。」`,say]:[{who:'me',t:'新的一年開始了。翻了翻去年的帳本和日誌。'},{who:'me',t:sum}],[{t:'謝謝',primary:true}]);
  yrYearStart();
}
// 行事曆上的年度活動
function yrCalHTML(){
  const se=seasonOf(S.day),di=dayInSeason(S.day),y=yearOf(S.day);
  const ups=[];for(let k=0;k<4;k++){const s=(se+k)%4;YEV.filter(e=>e.se===s&&(k>0||e.d+e.n-1>=di)).forEach(e=>ups.push({e,k}));}
  const lim=['春天：梅雨季前後，岩面被雨洗乾淨，化石的輪廓比較明顯。','夏天：颱風過後，大水沖刷河床，常常翻出新東西。','秋天：天氣最穩定，最適合出野外。','冬天：Charmouth 的懸崖冬天崩落得多，暴風雨過後海灘上的好東西也多（稀有標本 +25%）。德國的採石場冬天休息。'];
  return `<h3 class="jh">年度行事曆</h3><ul class="calup yev">${ups.slice(0,7).map(({e,k})=>{const d0=e.d,d1=e.d+e.n-1,on=k===0&&di>=d0&&di<=d1,dd=k*SEASON_DAYS+d0-di;
    return `<li${on?' class="on"':''}><b>${k>=1&&e.se<se?`第 ${y+1} 年`:''}${SEASONS[e.se]}天${d0===d1?`第 ${d0} 天`:`第 ${d0}–${d1} 天`}（${on?'進行中':`${dd} 天後`}）</b>${e.name}<span>${e.cal}（真實日期：${e.real}）</span></li>`;}).join('')}</ul>
    <h3 class="jh">季節</h3><p class="fine">${lim[se]}</p>`;
}
/* ---------- 市集沒開的畫面：不在畫面上蓋一行大字，看場景就知道 ----------
   建國假日玉市在建國南路高架橋下，只有週六、週日開市；平日這裡是停車場（市場處公告的開市時間：週六 9–20 時、週日 9–18 時）。
   國外的化石店公休時：燈關著，招牌下掛「休息」的牌子，店裡沒有人。 */
// 車尾朝外停在格子裡的車
function mkCar(c,x,yb,col){
  const w=28,y=yb-18,d=shade(col,-.25);
  hR(c,'rgba(0,0,0,.28)',x+1,yb,w-2,2);
  hR(c,col,x+4,y+1,w-8,8);hR(c,col,x+5,y,w-10,1);hR(c,shade(col,.25),x+5,y,w-10,1);hR(c,'#2A3440',x+6,y+2,w-12,6);hR(c,'#4A5A6A',x+7,y+2,5,1);
  hR(c,col,x,y+9,w,8);hR(c,d,x,y+9,w,1);hR(c,'#C2302A',x+1,y+11,5,3);hR(c,'#E8A23A',x+1,y+14,5,1);hR(c,'#C2302A',x+w-6,y+11,5,3);hR(c,'#E8A23A',x+w-6,y+14,5,1);
  hR(c,'#F4F1EA',x+w/2-5,y+12,10,4);hR(c,'#2B2420',x+w/2-4,y+13,8,1);hR(c,'#2B2420',x+w/2-4,y+14,5,1);hR(c,shade(col,-.4),x,y+17,w,1);
  hR(c,'#1E1E22',x+2,yb-2,5,3);hR(c,'#1E1E22',x+w-7,yb-2,5,3);
}
function mkTwLot(o,b,f,r){
  const W=o.W,H=o.H,wet=WX[S.wx]&&WX[S.wx].mkClosed;
  // 水泥地、停車格的白線、停在格子裡的車（颱風天車少）
  hR(b,'#8E8B82',0,65,W,H-65);hR(b,'#7A776F',0,65,W,1);hR(b,'#817E76',0,81,W,1);for(let x=0;x<W;x+=40)hR(b,'#817E76',x,82,1,H-82);hR(b,'#817E76',0,104,W,1);
  const sw=34,n=Math.floor((W-6)/sw),x0=Math.round((W-n*sw)/2);
  for(let i=0;i<=n;i++){const x=x0+i*sw;hR(b,'#D8D6CC',x,68,1,17);}hR(b,'#D8D6CC',x0,85,n*sw+1,1);
  const cols=['#E8E8E4','#B8BCC0','#2B2D33','#8E2F2F','#2F4A6E','#C9C2B0','#5A6E5A','#E8E8E4','#B8BCC0'];
  // 橋墩站在地上（地板畫過去了，重畫一次）；橋墩前面那一格不停車
  const pil=[Math.round(W*.04),Math.round(W*.5)-7,Math.round(W*.96)-14];
  pil.forEach(x=>{hR(b,'#9A9C98',x,10,14,76);hR(b,'#B5B7B2',x,10,2,76);hR(b,'#777A76',x+12,10,2,76);hR(b,'#8A8C88',x-2,10,18,3);hR(b,'rgba(0,0,0,.2)',x-1,86,16,2);});
  for(let i=0;i<n;i++){const cx=x0+i*sw+3;if(pil.some(x=>cx<x+16&&cx+28>x-2))continue;if(r()<(wet?.25:.7))mkCar(f,cx,82,cols[Math.floor(r()*cols.length)]);}
  // 橋墩上的停車場標誌
  const px=Math.round(W*.5)-7;hR(b,'#2F5EA8',px+1,30,12,14);hR(b,'#E9E4D6',px+1,30,12,1);b.drawImage(hallText('P','#F4F1EA',12),px+3,29);
  const tt=hallText('停車場','#2B2420',12),tl=Math.round(px+7-tt.width/2);hR(b,'#E9E4D6',tl-2,46,tt.width+3,13);b.drawImage(tt,tl,45);
}
function mkStoreShut(o,b,f,wx,ww,cx){
  const W=o.W,H=o.H;
  // 燈關著：整間暗下來，只有門外是亮的
  f.fillStyle='rgba(16,20,28,.42)';f.fillRect(0,0,W,H);
  f.drawImage(o.bg,wx*o.ar,18*o.ar,ww*o.ar,60*o.ar,wx,18,ww,60);
  // 招牌下面掛著休息的牌子
  const t=S.region==='de'?'GESCHLOSSEN':'CLOSED',tx=hallText(t,'#F4F1EA',12),x=Math.round(cx-tx.width/2)-4,y=33;
  hR(f,'#3A3430',x+6,y-3,1,3);hR(f,'#3A3430',x+tx.width+1,y-3,1,3);hR(f,'#8E2F2F',x,y,tx.width+8,13);hR(f,'#B04A3A',x,y,tx.width+8,1);f.drawImage(tx,x+4,y-1);
}

