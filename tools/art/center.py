#!/usr/bin/env python3
"""置中檢查：真的打開遊戲，量每個圖示「有畫東西的範圍」是不是在它那一格的正中間。需要 playwright。
用法：python tools/art/center.py [index.html]
標本的左右是外框中心和重心各算一半；算整個正方形的格子（上面有一排品相，所以固定往下 3px），升級、工具列、圖鑑、標題的鎚子算整個框；工坊格子下面的名字要完整。偏超過 1 格像素、離方框不到 4px，或名字、上方數值列的字被切掉就列出來，並以 1 結束。"""
import os, sys, tempfile
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
CHROME = '/opt/pw-browsers/chromium'
SETUP = """(()=>{const ids=Object.keys(SPEC).filter(k=>k!=='mbox');const up=n=>S.grid=ids.slice(n,n+25).map(id=>({t:'spec',id,st:'ok',q:88,cert:id.length%3?'self':null,src:'dig'}));
  S.tools={chisel:1};S.money=99999;S.star=3;S.techs=[];S.stam=0;ids.forEach(id=>{try{S.dex[id]=S.dex[id]||1;}catch(e){}});window.__up=up;up(0);renderAll();return ids.length})()"""
MEASURE = """async()=>{const out=[],seen={};const n={};
  const box=async(u,tl)=>{if(seen[u])return seen[u];const i=new Image();i.src=u;await i.decode();const w=i.width,h=i.height,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(i,0,0);const d=x.getImageData(0,0,w,h).data;
    let l=w,t=h,r=0,b=0,sx=0,sn=0;for(let y=0;y<h;y++)for(let q=0;q<w;q++)if(d[(y*w+q)*4+3]>40){sx+=q+.5;sn++;l=Math.min(l,q);r=Math.max(r,q+1);t=Math.min(t,y);b=Math.max(b,y+1);}return seen[u]=[((l+r)/2+(tl?sx/sn:(l+r)/2))/2-w/2,(t+b)/2-h/2,w,t,l,r,b,h];};
  for(const e of document.querySelectorAll('.stat .k,.stat .v,.stat .snx'))if(e.offsetParent&&e.scrollWidth>e.clientWidth+1)out.push('字被截掉：'+e.textContent);
  for(const e of document.querySelectorAll('.tile .g,.upi,.tico,.logo,.wxi,.dwx,.hico.i-cal')){const R=e.getBoundingClientRect();if(!R.width||!e.offsetParent&&getComputedStyle(e).position!=='fixed')continue;
    const cs=getComputedStyle(e),m=/url\\("(data:[^"]+)"\\)/.exec(cs.backgroundImage);if(!m)continue;const[dx,dy,w,t0,l0,r0,b0,h0]=await box(m[1],!!e.closest('.tile'));
    const sz=parseFloat(cs.backgroundSize),bw=cs.backgroundSize.includes('%')?R.width*sz/100:(sz||w),k=bw/w,tile=e.closest('.tile'),P=(tile||e).getBoundingClientRect(),slot=e.closest('.slot');
    const nm=slot&&slot.querySelector('.snm');if(nm&&nm.textContent){n['名字']=(n['名字']||0)+1;if(nm.scrollWidth>nm.clientWidth+1||nm.scrollHeight>nm.clientHeight+1)out.push('名字被切掉：'+nm.textContent);}
    const ox=R.left+R.width/2+dx*k-(P.left+P.right)/2,oy=R.top+R.height/2+dy*k-(P.top+P.bottom)/2-(tile&&!e.closest('.dxc,.dxv,.bslot')?3:0),c=e.classList[0];n[c]=(n[c]||0)+1;
    const bw2=parseFloat(getComputedStyle(tile||e).borderLeftWidth)||0,cx=R.left+R.width/2,cy=R.top+R.height/2,gap=Math.min(cx+(l0-w/2)*k-P.left,cy+(t0-h0/2)*k-P.top,P.right-cx-(r0-w/2)*k,P.bottom-cy-(b0-h0/2)*k)-bw2;if(gap<3.5&&!e.matches('.wxi,.dwx,.hico'))out.push(e.className+' 太靠近方框：只剩 '+gap.toFixed(1)+' px');
    if(Math.abs(ox)>(tile?.6:Math.max(1.6,k*1.01))||Math.abs(oy)>Math.max(1.6,k*1.01))out.push((e.className+' '+((nm&&nm.textContent)||(e.parentElement.textContent||'').trim().slice(0,8)))+'：左右 '+ox.toFixed(1)+'、上下 '+oy.toFixed(1)+' px');}
  for(const t of document.querySelectorAll('.slot .tile')){const q=t.querySelector('.qd'),h=t.querySelector('.chipb'),g=t.querySelector('.g');if(!g||!t.offsetParent)continue;n['遮擋']=(n['遮擋']||0)+1;const G=g.getBoundingClientRect(),[,,w,top]=await box(/url\\("(data:[^"]+)"\\)/.exec(getComputedStyle(g).backgroundImage)[1]),y=G.top+top*G.height/w;for(const[a,m]of[[q&&q.firstElementChild,'品相'],[h,'標籤']])if(a&&a.getBoundingClientRect().bottom>y+1.5)out.push(m+'蓋到圖 '+(a.getBoundingClientRect().bottom-y).toFixed(1));if(q&&h&&q.lastElementChild.getBoundingClientRect().right>h.getBoundingClientRect().left+.5)out.push('品相和標籤重疊');}
  return[n,[...new Set(out)]];}"""

def check(job):
    f, w, hh = job; seen, kinds = [], {}
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME if os.path.exists(CHROME) else None)
        g = b.new_page(viewport={'width': w, 'height': hh}, reduced_motion='reduce'); g.goto(f); g.wait_for_timeout(900)
        g.add_style_tag(content='*,*::before,*::after{animation:none!important;transition:none!important}')
        total = g.evaluate('s=>__ev(s)', SETUP)
        for v in ('field', 'lab', 'museum', 'market', 'shop'):
            g.evaluate("v=>__ev(`setView('${v}');renderAll()`)", v)
            for k in range(0, total, 25) if v == 'lab' else (0,):
                if v == 'lab': g.evaluate("k=>__ev(`__up(${k});renderAll()`)", k)
                kd, o = g.evaluate(MEASURE); seen += [f'{v} {t}' for t in o if f'{v} {t}' not in seen]
                for c, n in kd.items(): kinds[c] = kinds.get(c, 0) + n
        g.evaluate("()=>__ev('renderDex();E.dexModal.hidden=false')"); kd, o = g.evaluate(MEASURE); seen += [f'圖鑑 {t}' for t in o]; kinds['圖鑑'] = kd.get('g', 0)
        b.close()
    return w, hh, kinds, seen

def main():
    h = Path(sys.argv[1] if len(sys.argv) > 1 else ROOT / 'index.html').read_text('utf8')
    i = h.index('const UPI='); f = Path(tempfile.mkdtemp()) / 't.html'; f.write_text(h[:i] + 'window.__ev=s=>eval(s);\n' + h[i:], 'utf8'); bad = 0
    with ProcessPoolExecutor(2) as ex:
        for w, hh, kinds, seen in ex.map(check, [(f.as_uri(), *z) for z in ((390, 844), (375, 667), (360, 640), (1240, 900))]):
            print(f"{w}×{hh}：量了 {'、'.join(f'{c} {n}' for c, n in kinds.items())}；{len(seen)} 個偏掉"); [print('  ', t) for t in seen]; bad += len(seen)
    sys.exit(1 if bad else 0)

if __name__ == '__main__': main()
