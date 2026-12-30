/* ================= 野外 ================= */
function attitude(){const s=Math.floor(rnd()*180),st=s<=90?`N${s}°E`:`N${180-s}°W`;const dd=(s+(rnd()<.5?90:270))%360,q=dd<90?'NE':dd<180?'SE':dd<270?'SW':'NW';return `${st} / ${10+Math.floor(rnd()*50)}°${q}`;}
function newOutcrop(site){
  const rows=SITES[site].rows,cells=[];
  for(let r=0;r<5;r++)for(let c=0;c<6;c++){const L=rows[r],hp=L.hp,tot=L.con.reduce((a,e)=>a+e[1],0);
    cells.push({r,hp,max:hp,joint:rnd()<.18,broken:false,sh:(0.9+rnd()*0.16).toFixed(2),rich:tot>0&&rnd()<Math.min(.36,(.05+tot*.4)*modM('rich',site))?1:0,ms:rint(1,1e6)});
    const cl=cells[cells.length-1];if(cl.rich){cl.hid=roll(L.con.map(([id,q])=>[id,Math.min(.6,q*2.2*rareM(id,site))]));cl.lure=cl.hid||richTop(L);}}
  const B=SITES[site].big;if(B&&!S.dig&&!(B.once&&bigHad(B.id))&&rnd()<B.p){const cl=cells[pick(B.rows)*6+rint(0,5)];cl.big=B.id;cl.rich=1;cl.lure=B.id;cl.hid=null;}
  S.ocNo=(S.ocNo||0)+1; return {site,cells,no:S.ocNo,att:attitude()};
}
const rockEl=i=>E.outcrop.querySelector(`[data-i="${i}"]`);
function neighbors(i){const r=Math.floor(i/6),c=i%6,o=[];if(r>0)o.push(i-6);if(r<4)o.push(i+6);if(c>0)o.push(i-1);if(c<5)o.push(i+1);return o;}
function roll(list){let x=rnd();for(const[id,p]of list){if((x-=p)<0)return id;}return null;}
// 岩層名稱太長要換行時，只在詞和詞中間斷（Wei 2026/12/30：「崩落的 泥灰岩」這種形式）。五個字以上的都要列在這裡，每段最多四個字
const LYR_WORDS={};'含化石|砂岩 含結核|砂質|泥岩 含結核|粉砂岩 含貝殼|粉砂岩 含銅|熱液脈 大型|錳質|轉石 大理岩|卵石 局限|潟湖|泥質|粉砂岩 崩落的|泥灰岩 心形|海膽層 星盾|海膽層 頭帕|海膽層 板狀|石灰岩 泥質|粉砂岩 火山|角礫岩 熱液|石英脈 石英脈|深處 石英脈|轉石 砂頁岩|互層 箭石|泥灰岩|落石 貝殼|密集層 貝殼|碎屑層 貝類|碎屑層 較厚的|石板 較硬的|頁岩 開放|潟湖|粉砂岩'.split(' ').forEach(w=>{LYR_WORDS[w.replace(/\|/g,'')]=w.split('|');});
const lyrName=n=>(LYR_WORDS[n]||n.split(/(?<= )/)).map(w=>`<b>${w}</b>`).join('<wbr>');
function renderField(){
  if(!S.site){const K=(REG[S.region]&&REG[S.region].mk)||REG.mm.mk;E.siteName.textContent=K.title;E.siteMeta.textContent=K.meta;E.mmNoteText.textContent=K.note;E.fieldBody.hidden=true;E.mmNote.hidden=false;return;}
  E.fieldBody.hidden=false;E.mmNote.hidden=true;renderWx();
  const oc=S.outcrop,site=SITES[oc.site];
  E.siteName.textContent=site.name;
  E.siteMeta.innerHTML=`${site.strat} · ${site.age}<br><span class="num">露頭 #${oc.no} · 位態 ${oc.att}</span>`;
  let h='<div class="lyr hd">岩層</div><div class="surface" aria-hidden="true"></div>';
  site.rows.forEach((L,r)=>{
    const R=ROCK[L.rk];
    h+=`<div class="lyr"><span>${lyrName(L.name)}</span><small title="需要敲幾下">${'●'.repeat(L.hp)}</small></div>`;
    for(let c=0;c<6;c++){
      const i=r*6+c,cell=oc.cells[i];
      if(cell.broken){h+=`<button class="rock gone" type="button" data-i="${i}" disabled aria-label="已敲開" style="--c:${R.color};--p:${litURI(L.rk)}"></button>`;continue;}
      const hit=cell.max-cell.hp,lk=!exposed(i);
      const lu=cell.lure||richTop(L),mk=cell.rich&&lu?(SPEC[lu].cat==='化石'?'f':'m'):null,mo=mk?`<i class="motif${mk==='m'?' glint':''}" style="background-image:url(${motifURL(L,R.color,cell.ms,lu)})"></i>`:'';
      h+=`<button class="rock${cell.joint&&!lk?' joint':''}${hit?' hit'+Math.min(hit,2):''}${lk?' lock':''}${mk?' rich':''}${cell.big?' bigc':''}" type="button" data-i="${i}"${lk?' aria-disabled="true"':''} style="--c:${R.color};--p:${litURI(L.rk)};--sh:${cell.sh}${cell.joint?`;--jointImg:url(${jointURL(cell.ms)})`:''}" aria-label="${L.name}${lk?'，還埋在裡面':''}${cell.big?'，露出一大塊骨頭':mk?(mk==='m'?'，有礦物閃光':'，有化石紋路'):''}，還要敲 ${cell.hp} 下${cell.joint?'，有節理':''}">${mo}</button>`;
    }
  });
  E.outcrop.innerHTML=h;litAlign();litWatch();renderFever();renderDig();renderTools();const tt=document.getElementById('tipTool');if(tt)tt.hidden=!(S.tools&&S.tools.chisel);
}
let pend=[];
function breakCell(i,viaJoint){
  const oc=S.outcrop,cell=oc.cells[i];cell.broken=true;cell.hp=0;S.stats.broken++;skXP('field',.25);
  if(cell.big){const B=SITES[oc.site].big;if(!S.dig&&!(B.once&&bigHad(B.id))){S.dig={site:oc.site,id:cell.big,prog:0,need:B.need,ship:B.ship,d0:S.day};pend.push({i,t:'大型化石！',c:'bonus'});fanfare(3);narrate(LINES['find_'+cell.big]);}return;}
  const L=SITES[oc.site].rows[cell.r];
  const fv=S.fever>0;
  const bm=S.bonus||1;
  const rm=cell.rich?2.2:1;
  const ch=!viaJoint&&toolNow()==='chisel';
  if(rnd()>=((fv||cell.rich||ch)&&L.take>0?1:Math.min(1,L.take*bm))){pend.push({i,t:L.miss||'碎了，沒有可帶走的',c:'miss'});return;}
  if(S.box.length>=boxCap()){pend.push({i,t:'標本箱滿了',c:'miss'});return;}
  let hid=cell.rich&&('hid' in cell)?cell.hid:roll(fv?L.con.map(([id,p])=>[id,Math.min(.6,p*2.5*bm*(cell.rich?1.4:1)*rareM(id,oc.site))]):L.con.map(([id,p])=>[id,Math.min(.6,p*bm*rm*rareM(id,oc.site))]));
  hid=novRoll(oc.site,cell.r,hid);
  const qb=ch?8:(!viaJoint&&cell.rich&&!skP('f10a')&&rnd()<.3?-12:0);
  S.box.push({t:'rock',rk:L.rk,hid,src:oc.site,row:cell.r,qb,rich:cell.rich?((cell.lure&&SPEC[cell.lure].cat!=='化石')||(!cell.lure&&richKind(L)==='m')?'m':'f'):null});
  pend.push({i,t:(viaJoint?'節理！':'')+'+'+(ROCK[L.rk].sn||ROCK[L.rk].name)+(qb<0?'・敲得太用力':''),c:viaJoint?'bonus':qb<0?'miss':''});
}
function exposed(i){const oc=S.outcrop;return Math.floor(i/6)===0||neighbors(i).some(j=>oc.cells[j].broken);}
function strike(i){
  const oc=S.outcrop,cell=oc&&oc.cells[i];if(!cell||cell.broken)return;
  const blk=fieldBlocked();if(blk){sfx.deny();toast(blk);return;}
  if(!exposed(i)){sfx.deny();const el=rockEl(i);if(el){el.classList.remove('shake');void el.offsetWidth;el.classList.add('shake');}toast('這塊還埋在裡面。先挖開上面或旁邊的岩層，才敲得到它。');narrateOnce('dig',LINES.dig);return;}
  if(S.stam>0&&S.stam<2&&toolNow()==='chisel'){sfx.deny();toast('鑿子一下要 2 點體力。剩 1 點的話，換回地質鎚吧。');return;}
  if(S.stam<=0){sfx.deny();E.stamStat.classList.remove('nope');void E.stamStat.offsetWidth;E.stamStat.classList.add('nope');toast('今天的體力用完了。可以按「收工，休息到明天」。');narrateOnce('tired',LINES.tired);return;}
  if(S.box.length>=boxCap()){sfx.deny();toast('標本箱滿了，先去標本工坊取出來。');return;}
  S.stam-=toolNow()==='chisel'?2:1;cell.hp--;const fv=S.fever>0;
  const L=SITES[oc.site].rows[cell.r];
  chips(rockEl(i),ROCK[L.rk].color);
  if(cell.hp>0){sfx.hit();renderField();const el=rockEl(i);if(el)el.classList.add('shake');}
  else{
    sfx.brk();breakCell(i,false);
    if(cell.joint){const nb=neighbors(i).filter(j=>!oc.cells[j].broken);if(nb.length){const j=pick(nb);chips(rockEl(j),ROCK[SITES[oc.site].rows[oc.cells[j].r].rk].color);breakCell(j,true);}}
    renderField();
    pend.forEach((p,k)=>{const el=rockEl(p.i);setTimeout(()=>floatAt(el,p.t,p.c),k*110);});pend=[];
  }
  if(fv){S.fever--;sfx.ding();renderFever();}
  else if(cell.hp<=0&&rnd()<.05+(cell.r>=3?.03:0))startFever();
  if(oc.cells.every(c=>c.broken))toast(S.ocLeft>0?'這片露頭敲完了，可以換一片。':'這片露頭敲完了，今天不能再換了。');
  if(S.box.length>=3) narrateOnce('goLab',LINES.goLab);
  renderBox();hud(now());save();
}

