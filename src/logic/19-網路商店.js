/* ================= 網路商店 ================= */
const shopCap=()=>8+4*(S.upg.slots||0),fee=()=>S.upg.seller?.06:.1,feeTxt=()=>Math.round(fee()*100)+'%';
const saleP=k=>Math.min(.95,TIERS[k].p*(S.upg.photo?1.3:1)*modM('shop'));
const TIERS=[{name:'便宜賣',mul:.75,p:.7},{name:'行情價',mul:1,p:.35},{name:'高價',mul:1.4,p:.12}];
let listMode=null;
function shopBase(it){return valOf(it)*(it.cert==='real'?1.2:it.cert==='self'?1:it.cert==='fake'?.08:.8);}
const shopPrice=(b,t)=>Math.max(50,Math.round(b*t.mul/10)*10);
function rollSale(l,frac,elapsed){const p=1-Math.pow(1-saleP(l.tier),frac);l.at=rnd()<p?elapsed+rnd()*(DAY-elapsed):null;}
function listItem(i,k){
  if(!unl('shop'))return;
  const it=S.grid[i];if(!it||it.t!=='spec'||it.st==='busy')return;if(S.shop.length>=shopCap()){toast('網路商店的位置滿了。');return;}
  const t=TIERS[k],price=shopPrice(shopBase(it),t),el=clamp(now()-S.dayStart,0,DAY);
  const l={it,price,tier:k,day:S.day};rollSale(l,1-el/DAY,el);S.shop.push(l);
  S.grid[i]=null;sel=null;listMode=null;sfx.take();
  toast(`已上架：${dxN(it)}，${t.name} ${nt(price)}`);narrateOnce('eshop',LINES.eshop);
  renderGrid();renderInfo();renderShopAll();save();
}
function unlist(k){
  const l=S.shop[k];if(!l)return;
  if(!placeItem(l.it,null)){toast('工作台和標本箱都滿了，沒地方放。');return;}
  S.shop.splice(k,1);sfx.take();renderGrid();renderBox();renderShopAll();save();
}
function sellListing(l,quiet){
  const k=S.shop.indexOf(l);if(k<0)return;S.shop.splice(k,1);
  const net=Math.round(l.price*(1-fee())),d=SPEC[l.it.id];S.stats.eSold=(S.stats.eSold||0)+1;S.money+=net;S.todayShop+=net;S.stats.earned+=net;
  S.sales.push({name:dxN(l.it),net,day:S.day});if(S.sales.length>20)S.sales=S.sales.slice(-20);if(S.view!=='shop'){S.shopNew=true;}
  if((l.it.fake||l.it.comp)&&l.it.cert!=='fake')S.claims.push({it:l.it,price:l.price,name:dxN(l.it)});
  else if(l.it.cert==='real'&&rnd()<.3){S.rep=clamp(S.rep+1,0,100);S.cardNotes.push({t:`買走「${dxN(l.it)}」的人留了好評，口碑 +1。`,c:'good'});}
  if(quiet)S.cardNotes.push({t:`網路商店賣出了「${dxN(l.it)}」，入帳 ${nt(net)}（已扣手續費）。`,c:'good'});
  else{sfx.coin();toast(`叮！網路商店賣出了「${dxN(l.it)}」，入帳 <span class="g">${nt(net)}</span>（已扣 ${feeTxt()} 手續費）`);shopOrder(l);}
  renderShopAll();
}
function shopTick(t){const el=t-S.dayStart;S.shop.slice().forEach(l=>{if(l.at!=null&&el>=l.at)sellListing(l,false);});}
function processClaims(){
  const cl=S.claims;S.claims=[];
  cl.forEach(c=>{if(rnd()<.45){S.money-=c.price;S.sales.push({name:c.name,net:-c.price,day:S.day,ret:true});c.it.cert='fake';S.rep=Math.max(0,S.rep-6);
    S.cardNotes.push({t:`買家收到「${c.name}」後申請退貨：「這是${fakeLabel(c.it)}。」退款 ${nt(c.price)}，東西寄回來了，口碑下降了。`,c:'warn'});
    if(!placeItem(c.it,null))S.cardNotes.push({t:'退回的標本沒地方放，只好丟了。',c:'warn'});}});
}
function shopPickable(it){return it&&it.t==='spec'&&it.st!=='busy'&&!SPEC[it.id].res&&SPEC[it.id].val>0;}
function renderShopPick(){
  if(!E.eshopPick)return;const full=S.shop.length>=shopCap();
  const list=S.grid.map((it,i)=>({it,i})).filter(o=>shopPickable(o.it)).sort((a,b)=>shopBase(b.it)-shopBase(a.it));
  if(!list.length){E.eshopPick.innerHTML='<p class="eshop-empty">工作台上沒有可以上架的標本。</p>';return;}
  E.eshopPick.innerHTML=`<div class="lots">${list.map(({it,i})=>{const d=SPEC[it.id],b=shopBase(it);
    const st=it.st==='raw'?'還沒處理':it.st==='frag'?'碎片':it.cert==='real'?'鑑定為真品':it.cert==='fake'?'已知是仿品':it.cert==='self'?'自己採集':'未鑑定';
    return `<div class="lot pick"><div class="sw">${tileHTML(it)}</div><div><h4>${dxN(it)}</h4><div class="tierline">${st}${it.st==='ok'||it.st==='frag'?` · 品相 ${it.q}`:''}</div><div class="tierbtns">${TIERS.map((t,k)=>`<button class="btn${k===1?' primary':''}" type="button" data-pick="${i}" data-tier="${k}"${full?' disabled':''}>${t.name} ${nt(shopPrice(b,t))}</button>`).join('')}</div></div></div>`;}).join('')}</div>`;
}
function renderSales(){
  if(!E.eshopLog)return;const L=S.sales.slice(-8).reverse();
  E.eshopLog.innerHTML=L.length?`<ul class="slog">${L.map(x=>`<li><span>第 ${x.day} 天 · ${x.ret?'退貨':'賣出'}「${x.name}」</span><span class="${x.net<0?'minus':'plus'}">${x.net<0?'-':'+'}${nt(Math.abs(x.net))}</span></li>`).join('')}</ul>`:'<p class="eshop-empty">還沒有任何交易。</p>';
}
function renderShopAll(){renderShopList();renderShopPick();renderSales();E.shopDot.hidden=!S.shopNew;}
function renderShopList(){
  if(!E.eshop)return;
  E.eshopMeta.textContent=`上架 ${S.shop.length}/${shopCap()} 件 · 手續費 ${feeTxt()} · 可以在下面挑工作台上的標本上架。`;
  if(!S.shop.length){E.eshop.innerHTML='<p class="eshop-empty">還沒有上架任何東西。</p>';return;}
  E.eshop.innerHTML=`<div class="lots">${S.shop.map((l,k)=>{const d=SPEC[l.it.id],t=TIERS[l.tier],age=S.day-l.day;
    return `<div class="lot"><div class="sw">${tileHTML(l.it)}</div><div><h4>${dxN(l.it)}</h4><div class="tierline">${t.name} · 每天約 ${Math.round(saleP(l.tier)*100)}% 會賣出 · ${age?`上架 ${age} 天`:'今天上架'}</div><div class="buy"><span class="price">${nt(l.price)}</span><button class="btn" type="button" data-unlist="${k}">下架</button></div></div></div>`;}).join('')}</div>`;
}

/* ================= 旅行 ================= */
function costTo(region,site){if(region!==S.region)return REG[region].fare;return site?SITES[site].fare:0;}
function renderTravel(){
  const lockRow=(name,hint)=>`<div class="dest locked"><div><b>${name}</b><p class="lk">${hint}</p></div><span class="lkt">未開放</span></div>`;
  const th=document.getElementById('travelH');if(th)th.textContent=unl('abroad')?'移動・出國':'移動';
  let abroadTeaser=false;
  E.travelBody.innerHTML=Object.keys(REG).map(r=>{
    if(!regionOpen(r)){if(r==='mm')return `<div class="region"><h3>${REG[r].name}<small>${REG[r].note}</small></h3>${lockRow(MARKETS.mm.name,UNL_HINT.jade)}</div>`;if(abroadTeaser)return '';abroadTeaser=true;return `<div class="region"><h3>國外<small>美國、英國、德國、摩洛哥</small></h3>${lockRow('出國採集',UNL_HINT.abroad)}</div>`;}
    const RG=REG[r];let items='';
    if(RG.mk){
      const here=S.region===r,c=costTo(r,null);
      items=`<div class="dest${here?' here':''}"><div><b>${MARKETS[r].name}</b><p>${RG.mk.dest}</p></div><button class="btn${here?'':' primary'}" type="button" data-go="${r}:"${here||S.money<c?' disabled':''}>${here?'目前在這裡':nt(c)}</button></div>`;
    } else {
      items=Object.keys(SITES).filter(id=>SITES[id].region===r).map(id=>{
        const s=SITES[id],here=S.site===id,c=costTo(r,id),shut=siteShut(id);
        if(!siteOpen(id))return lockRow(s.name,UNL_HINT[SITE_UNL[id]]||'');
        const finds=[...new Set(s.rows.flatMap(L=>L.con.map(x=>SPEC[x[0]].name)))].join('、');
        return `<div class="dest${here?' here':''}"><div><b>${s.name}</b><p>${s.strat} · ${s.age}</p><p>可能找到：${finds}</p>${s.big?`<p class="dhint">運氣好的話，可能挖到${SPEC[s.big.id].name}，不過要花好幾天。</p>`:''}${s.shut?`<p class="dhint">${shut?'現在是冬天，採石場休息中，':'冬天不開放，'}春天才會再開。</p>`:''}${s.warn?`<p class="dhint">${s.warn}</p>`:''}</div><button class="btn${here?'':' primary'}" type="button" data-go="${r}:${id}"${here||S.money<c||shut?' disabled':''}>${here?'目前在這裡':shut?'冬季休息':c?nt(c):'免費回台灣'}</button></div>`;
      }).join('');
    }
    const fare=r!==S.region&&RG.fare?`來回機票 ${nt(RG.fare)} · 住宿每天 ${nt(RG.stay)}`:r==='tw'&&S.region!=='tw'?'回程機票已經付過了，回台灣免費':r===S.region&&r!=='tw'&&!RG.mk?'境內移動只付車資':'';
    return `<div class="region"><h3>${RG.name}<small>${[RG.note,fare].filter(Boolean).join(' · ')}</small></h3>${items}</div>`+(r==='tw'&&unl('east')?pkRow():'');
  }).join('');
}
function travel(region,site){
  if(!regionOpen(region)||(site&&!siteOpen(site)))return;
  const c=costTo(region,site||null);if(S.money<c){sfx.deny();return;}
  const prev=S.region;S.money-=c;S.region=region;S.site=site||null;
  S.outcrop=site?newOutcrop(site):null;if(site)S.visited[site]=1;
  if(region!=='tw'&&prev!==region)S.stats.abroad++;
  refreshMarket();closeModal(E.travelModal);
  if(region!=='tw'&&LINES[region])narrateOnce(region,LINES[region]);
  if(site==='sth')narrateOnce('sth',LINES.sth);
  if(site==='hellcreek')narrateOnce('hellcreek',LINES.hellcreek);
  if(['toukou','sankou','szekou'].includes(site))narrateOnce(site,LINES[site]);
  if(region==='tw'&&prev!=='tw')narrate(LINES.home);
  setView(REG[region].mk?'market':'field');
  renderField();renderMarket();hud(now());save();
  if(c)toast(`出發了，花了 <span class="g">${nt(c)}</span>`);
}

