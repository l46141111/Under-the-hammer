"""檢查圖示和旁邊的字有沒有在同一條水平線上（量看得到的圖和字，不是量外框）。
用法：python tools/art/align.py [index.html] [--all]"""
import sys, os, tempfile
from pathlib import Path
from concurrent.futures import ProcessPoolExecutor
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[2]; CHROME = '/opt/pw-browsers/chromium'; TOL = .8   # 大圖示旁邊有好幾行字的，放寬到 2
# 字的中線：中文用「國」、純數字用「0」的實際高度；圖的中線：不透明部分的上下中點
MEASURE = r"""async()=>{const out=[],bx=window.__bx||(window.__bx={}),cv=document.createElement('canvas').getContext('2d');
  const box=async u=>{if(bx[u])return bx[u];const i=new Image();i.src=u;await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d');x.drawImage(i,0,0);const d=x.getImageData(0,0,i.width,i.height).data;let t=i.height,b=0;for(let y=0;y<i.height;y++)for(let q=0;q<i.width;q++)if(d[(y*i.width+q)*4+3]>40){t=Math.min(t,y);b=y+1;}return bx[u]=[(t+b)/2/i.height-.5,i.height/i.width];};
  const mid=(n,r)=>{const cs=getComputedStyle(n.parentElement);cv.font=`${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;const m=cv.measureText(/[\u4e00-\u9fff]/.test(n.data)?'國':'0');return (r.top+r.bottom)/2+(m.fontBoundingBoxAscent-m.fontBoundingBoxDescent)/2-(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;};
  const vis=e=>{const r=e.getBoundingClientRect();return r.width&&r.height&&getComputedStyle(e).visibility!=='hidden';};
  for(const e of document.querySelectorAll('.uic,.dexc i,.dwx,.hico,.wxi,.tico,.upi,.logo')){if(!vis(e)||e.matches('.big')||e.closest('.dxg'))continue;const R=e.getBoundingClientRect(),cs=getComputedStyle(e),m=/url\("(data:image[^"]+)"\)/.exec(cs.backgroundImage);let off=0;
    if(m){const[o,ra]=await box(m[1]);const z=cs.backgroundSize.split(' ')[0],w=z.endsWith('px')?parseFloat(z):R.width;off=o*w*ra;}const y=R.top+R.height/2+off;
    let p=e.parentElement,best=null;for(let k=0;k<3&&p&&!best;k++,p=p.parentElement){const w=document.createTreeWalker(p,4);const L=[];while(w.nextNode()){const n=w.currentNode;if(!n.data.trim()||!vis(n.parentElement))continue;const g=document.createRange();g.selectNodeContents(n);const rs=[...g.getClientRects()].filter(r=>r.width>1);if(!rs.length)continue;for(const r of rs)L.push({n,r,y:mid(n,r),d:Math.min(Math.abs(r.left-R.right),Math.abs(R.left-r.right))});}
      const near=L.filter(a=>a.r.right<=R.left+3||a.r.left>=R.right-3);const same=near.filter(a=>a.r.top<R.bottom&&a.r.bottom>R.top).sort((a,b)=>a.d-b.d);if(!same.length)continue;const f=same[0],side=f.r.left>=R.right-3;
      const col=same.filter(a=>(a.r.left>=R.right-3)===side&&Math.abs(a.r.left-f.r.left)<4);best={n:f.n,y:col.length>1&&R.height>=30?(Math.min(...col.map(a=>a.y))+Math.max(...col.map(a=>a.y)))/2:f.y,k:col.length};}
    if(best&&best.n.parentElement)out.push([(e.className||'i')+(e.parentElement.className?' in .'+String(e.parentElement.className).split(' ')[0]:' in '+e.parentElement.tagName),best.n.data.trim().slice(0,10),+(y-best.y).toFixed(2),best.k]);}
  for(const h of document.querySelectorAll('.dexg h3,.modal h2')){if(!vis(h)||!h.querySelector('small,.num'))continue;const T=[...h.childNodes].map(c=>c.nodeType===3?c:c.firstChild).filter(c=>c&&c.data&&c.data.trim());const Y=T.map(n=>{const g=document.createRange();g.selectNodeContents(n);return mid(n,g.getBoundingClientRect());});if(Y.length>1)out.push(['標題和數字',T[0].data,+(Y[1]-Y[0]).toFixed(2),1]);}
  return out;}"""
IT = "{t:'spec',id:'%s',st:'%s',q:88,cert:%s,src:'dahan'%s}"
def it(i, st='ok', cert="'self'", x=''): return IT % (i, st, cert, x)
SCENES = [(v, f"setView('{v}');renderAll()") for v in ('field', 'lab', 'museum', 'market', 'shop')]
SCENES += [('工坊', f"setView('lab');S.grid.fill(null);S.grid[0]={a};sel=0;renderAll();renderInfo()") for a in
           (it('crab', 'raw', 'null'), it('crab'), it('crab', 'frag', 'null'), it('crab', 'frag', 'null', ',pz:1'), it('ammonite', 'ok', 'null'), "{t:'rock',rk:Object.keys(ROCK)[0],hid:'oyster',src:'dahan'}")]
SCENES += [('圖鑑', "sel=null;dexSel=null;renderDex();E.dexModal.hidden=false"), ('圖鑑介紹', "dexGo('crab')"), ('圖鑑沒收到', "dexGo('oyster')"), ('通知', "E.dexModal.hidden=true;dexSel=null;Object.keys(ART_ICON).filter(k=>k.startsWith('u_')).slice(0,3).forEach(k=>toast(uic(k.slice(2),'')+'測試文字'))"),
           ('包包', "E.bagBtn.click()"), ('拍賣', "E.bagModal.hidden=true;setView('market');aucNew(S.day);renderAll();renderAuc()")]

def check(job):
    f, w, hh = job; seen = {}
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME if os.path.exists(CHROME) else None)
        g = b.new_page(viewport={'width': w, 'height': hh}, reduced_motion='reduce'); g.goto(f); g.wait_for_timeout(900)
        g.add_style_tag(content='*,*::before,*::after{animation:none!important;transition:none!important}')
        g.evaluate("()=>__ev(`S.tools={chisel:1};S.money=99999;S.star=3;S.dex={sanddollar:1,crab:1,garnet:1};S.dxn={sanddollar:7,crab:3};S.aid={lunch:2,glue:1,card:1};0`)")
        for name, js in SCENES:
            try: g.evaluate("s=>{__ev(s);return 0}", js)
            except Exception as e: seen[(name, '開不起來', str(e)[:150], 0)] = 99; continue
            for c, t, d, k in g.evaluate(MEASURE): seen[(name, c, t, k)] = d
        b.close()
    return w, seen
def main():
    a = [x for x in sys.argv[1:] if x != '--all']; h = Path(a[0] if a else ROOT / 'index.html').read_text('utf8')
    i = h.index('const UPI='); f = Path(tempfile.mkdtemp()) / 't.html'; f.write_text(h[:i] + 'window.__ev=s=>eval(s);\n' + h[i:], 'utf8'); bad = 0
    with ProcessPoolExecutor(2) as ex:
        for w, seen in ex.map(check, [(f.as_uri(), 390, 844), (f.as_uri(), 360, 640), (f.as_uri(), 1240, 900)]):
            off = {k: d for k, d in seen.items() if abs(d) > (2 if k[3] > 1 else TOL)}; bad += len(off); print(f'{w}：量了 {len(seen)} 處，{len(off)} 處沒對齊（正數＝圖示偏低）')
            for k, d in (seen if '--all' in sys.argv else off).items(): print('  ', d, *k)
    sys.exit(1 if bad else 0)
if __name__ == '__main__': main()
