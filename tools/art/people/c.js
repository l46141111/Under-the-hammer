const P=require('./p.js'),fs=require('fs');const{Fig,CX}=P,GY=51;
const HF=[
"........HHH.HH......",
".....HHHHHHHHHHH....",
"...HHhhhHHHHHHHHH...",
"..HhhhhhhHHHHHHHHG..",
".HhhhhHHHHHHHHHHHGG.",
".HhhHHHHHHHHHHHHHGG.",
"HhhHHHHHHHHHHHHHHHGG",
"HHHHHHhhHHHHHHGHHHGG",
"HHHHHhHHHHGHHHGHHHGG",
"HHHGHHsGHHssHHsGHHGG",
"HHHsGssssssssssssHGG",
".HHsEEEssssssEEESGG.",
".SssEWEssssssEWEsSS.",
".SssEEEssssssEEEsSS.",
"..ssEE2ssssssEE2sS..",
"..s11sss3ss3ss11sS..",
"...ssssss33sssssS...",
"....SsssssssssSS....",
"......SSSSSSSS......"];
const HS=[
"......HHH.HH........",
"....HHHHHHHHHHH.....",
"..HHhhhhHHHHHHHHH...",
".HHhhhhHHHHHHHHHHH..",
".HhhhhHHHHHHHHHHHHH.",
"HHhhhHHHHHHHHHHHHHH.",
"HHhhHHHHHHHHHHHHHHHG",
"HHHHHHHHHHHHHhhHHHHG",
"HHHHHHHHHHHHHHHHHHHG",
"GHHHHHHHHHGHHsGsHHsG",
"GHHHHHHHGHGsssssssss",
"GGHHHHHGSSSssssEEEss",
".GGHHHHGSDSssssEWEss",
"..GHHHGGSSSssssEEEss",
"..GGHGGSSSssss2EEss",
"...GGGSSSSsss11sssS.",
".....SSSSSsssss33S..",
"......SSSSSsssssS...",
"......SSSSSSS......."];
const HB=[
"........HHH.HH......",
".....HHHHHHHHHHH....",
"...HHhhhHHHHHHHHH...",
"..HhhhhhhHHHHHHHHG..",
".HhhhhHHHHHHHHHHHGG.",
".HhhHHHHHHHHHHHHHGG.",
"HhhHHHHHHHHHHHHHHHGG",
"HhHHHHHHHHHHHHHHHHGG",
"HHHHHHHHHHHHHHHHHHGG",
"HHHHHHHHHHHHHHHHHHGG",
"HHHHHHHHHHHHHHHHHGGG",
".HHHHHHHHHHHHHHHHGG.",
".SHHHHHHHHHHHHHHGGS.",
".SHHHHHHHHHHHHHHGGS.",
"..HHHGHHHHGHHHHGGG..",
"..GHHGHHHHGHHHGGG...",
"...GHHGHHGHHHGGG....",
"....GGSGGSSGGSG.....",
"......SSSSSSSS......"];
const HT=[
".......hHHHHG.......",
"11....hhHHHHHG......",
".TxxxxhHHHHHHGxxj...",
"......HHHHHHHG......",
"....HHHGGGGGGHHH....",
"..HhhhhHHHHHHHHHHG..",
".HhhhhHHHHHHHHHHHHG.",
".HhhHHHHHHHHHHHHHGG.",
"HhhHHHHHHHHHHHHHHHGG",
"HHHHHHHHssHHHHHHHHGG",
"HHHHHHsssssssHHHHHGG",
"HHHHssssssssssssHHGG",
".HssnnnnssssnnnnsGG.",
".SsnEWEsnnnnsEWEnSS.",
".SsnEEEsnssnsEEEnSS.",
"..snEE2snssnsEE2nS..",
"..s1nnnn3ss3nnnn1S..",
"...ssssss33sssssS...",
"....SsssssssssSS....",
"......SSSSSSSS......"];
const A_BODY=[
"....rrRRRRTT....",
"..cvvrRRRRTVUQ..",
".ccvvvcRTcVVUQQ.",
".cCvvVcCCcVVUQQ.",
".cCvLLcCCcLLUQQ.",
".ssvvVcCCcVVUSD.",
".ssvVVcCCcVVUSD.",
"..vVVVcCCcVVUU..",
"..JJJJJmMJJJJJ.."],A_LEG=[
"..pPPPPPPPPPPO..",
"..pPPPPOOPPPPO..",
"..pPPPO..pPPPO..",
"..bBBBN..bBBBN..",
".bbBBBN..bbBBBN.",
".bBBBBN..bBBBBN.",
".NNNNNN..NNNNNN."],A_BACK=[
"......RRRRTT....",
"...lvkkKKKKVJ...",
".ccLkkKKKKKKJQQ.",
".cCkkKKKKKKKZQQ.",
".cCkLLLLLLLLZQQ.",
".ssKKKkkkkKKZSD.",
".ssKKKkKKZKKZSD.",
"...KKKZZZZKKZ...",
"...ZZZZZZZZZZ..."],A_TECH=[
"....ccaSSaFQ....",
"..cccaaSSaFCCQ..",
".cccCaaAAAFCCQQ.",
".ccCCaAAAAFCCQQ.",
".ccCQaAAAAFCCQQ.",
".ssCQaFFFFFCCSD.",
".ssCQaaAAAFCCSD.",
"..cCQaAAAAFCCQ..",
"..cCQaAAAAFCCQ..",
"..cCQFFFFFFCCQ..",
"...PPPO..PPPO...",
"..bBBBN..bBBBN..",
".bbBBBN..bbBBBN.",
".NNNNNN..NNNNNN."];
const A_BS=[
"...rrRRRT.",
"..vvVRRRTC",
".vvVVVVVVC",
".vVVVVVVUC",
"vvVVVVVLLQ",
"vVVVVVVVUC",
"vVVVVVVVUC",
"vVVVVVVVUC",
"JJJJJJJJLm"],A_PK=["..kkKK.",".kkKKKZ","kkKKKKZ","kLLLLLJ","kKkkKKZ","kKKKKKZ","KKZZKZZ",".ZZZZZ."];
const B_LEG=["pPPPPPPPPPPO","pPPPPOOPPPPO","pPPPPOOPPPPO","pPPPO..pPPPO","pPPPO..pPPPO","pPPPO..pPPPO","pPPPO..pPPPO","pPPPO..pPPPO","bBBBN..bBBBN","bBBBN..bBBBN"],B_SH=[".bbBBBN..bbBBBN.",".bBBBBN..bBBBBN.",".NNNNNN..NNNNNN."];
/* 走路 */
const TH=[26,19,4,-10,-23,-13,14,29],KN=[4,18,8,4,14,46,58,26],FT=[1,0,0,0,2,3,3,1];
const SHOE=[["bbBBN..","bBBBBN.","BBBBBBN","NNNNNNN"],["....bB.","bbBBBBN","bBBBBNN","BBNNN.."],["bb.....","bBBB...","BBBBBN.","NNBBBBN","...NNNN"],["bbB....","BBBB...","NBBBB..",".NNBBN."]],SAX=[[3,0],[2,1],[2,0],[2,0]],LV={b:0,B:1,N:2};
const SP={A:{hh:19,ov:1,body:A_BS,pk:A_PK,bh:9,t:3.6,s:2.4,w:[3,2.9,2.7],amp:1.4,arm:[2.9,2.4]},B:{hh:19,ov:1,body:P.BODY_S.slice(0,1).concat(P.BODY_S.slice(2)),pk:P.PACK_S,bh:14,t:5.8,s:5,w:[3.1,2.8,2.5],amp:1,arm:[5.6,5]}};
function leg(f,z,k,x0,hy,dk){const a=TH[k]*z.amp*Math.PI/180,b=(TH[k]*z.amp-KN[k])*Math.PI/180,kx=x0+Math.sin(a)*z.t,ky=hy+Math.cos(a)*z.t,ax=kx+Math.sin(b)*z.s,ay=ky+Math.cos(b)*z.s;if(f)f.limb([[x0,hy],[kx,ky],[ax,ay]],z.w,'pants',dk);const s=SHOE[FT[k]],o=SAX[FT[k]],x=Math.round(ax)-o[0],y=Math.round(ay)-o[1]+1;if(f)s.forEach((r,j)=>[...r].forEach((c,i)=>{if(c!=='.')f.set(x+i,y+j,'boot',Math.min(2,LV[c]+(dk?1:0)));}));return y+s.length-1;}
function arm(f,z,sx,sy,sw,dk,bend){const a=sw*Math.PI/180,b=(sw+bend)*Math.PI/180,ex=sx+Math.sin(a)*z.arm[0],ey=sy+Math.cos(a)*z.arm[0];f.limb([[ex,ey],[ex+Math.sin(b)*z.arm[1],ey+Math.cos(b)*z.arm[1]]],[1.8,2],'skin',false);f.limb([[sx,sy],[ex,ey]],[2.4,2.3],'shirt',dk);}
function side(pal,v,k){const z=SP[v],f=new Fig(pal),X=CX-1,st=k<0;let hy;
 if(st)hy=v==='A'?45:39;else{const q=(k+4)%8;hy=GY-Math.max(leg(null,z,k,X,0),leg(null,z,q,X,0));}
 const top=Math.round(hy)-z.bh,sw=st?0:-30*Math.cos(k/4*Math.PI);arm(f,z,X+1,top+3,-sw,true,st?4:20);
 if(st)for(const d of[1,0]){f.limb([[X+d,hy],[X+d,GY-4]],z.w,'pants',!!d);SHOE[0].forEach((r,j)=>[...r].forEach((c,i)=>{if(c!=='.')f.set(X-3+d*2+i,GY-3+j,'boot',Math.min(2,LV[c]+d));}));}
 else{leg(f,z,(k+4)%8,X+.5,hy,true);leg(f,z,k,X-.5,hy,false);}
 f.map(z.pk,X-10,top+2);f.map(z.body,X-5,top);f.map(HS,X-9,top-z.hh+z.ov);arm(f,z,X-.5,top+3.5,st?0:sw,false,st?4:20);return f;}
const ME={hair:'#6A4030',skin:'#F0BC92',shirt:'#EADFC0',vest:'#B98D48',pants:'#50617E',boot:'#8A5230',strap:'#6A4428',scarf:'#D0453A',pack:'#6F8046',metal:'#C8D2D4',blush:'#EE8F78',iris:'#7A4A34',mouth:'#A8544A'};
const TE={...ME,hair:'#A05E3C',skin:'#EDB58A',shirt:'#E4E7DE',apron:'#4A8A64',pants:'#6A655E',boot:'#4A3E3A',rim:'#DDA550',pencil:'#EDB93E',gem:'#9A66D4',stone:'#9A8F86',wood:'#9A673E'};
const og=Fig.prototype.map;Fig.prototype.map=function(rows,x,y,fl){og.call(this,rows,x,y,fl);rows.forEach((r,j)=>[...r].forEach((c,i)=>{const m={1:'blush',2:'iris',3:'mouth'}[c];if(m)this.set(x+i,y+j,m,1);}));};
const H0=CX-10;   // 頭 20 寬
function front(pal,v,hd,bk){const f=new Fig(pal);const tech=pal===TE;let top;
 if(v==='A'){if(tech){top=GY-13;f.map(A_TECH,CX-8,top);}else{top=GY-15;f.map(A_LEG,CX-8,GY-6);f.map(bk?A_BACK:A_BODY,CX-8,top);}}
 else{if(tech){top=GY-28;f.map(["pPPPO..pPPPO","pPPPO..pPPPO","pPPPO..pPPPO","pPPPO..pPPPO","pPPPO..pPPPO"],CX-6,GY-7);f.map(B_SH,CX-8,GY-2);f.map(P.BODY_T,CX-10,top+1);}else{top=GY-26;f.map(B_LEG,CX-6,GY-12);f.map(B_SH,CX-8,GY-2);f.map(bk?P.BODY_B:P.BODY_F,CX-9,top);}}
 f.map(hd,H0,top-hd.length+1);return f;}
function bench(up){const f=new Fig(TE,54,54),x=27;f.map(A_TECH.slice(0,9),x-8,22);for(let j=23;j<40;j++)for(let i=0;i<54;i++)if(i<x-6||i>x+5)f.g[j*54+i]=null;f.map(HT,x-10,3);const top=39;
 for(let j=top;j<52;j++)for(let i=3;i<51;i++){const e=j-top;if(e>8&&i>5&&i<48)continue;f.set(i,j,'wood',e===0?0:e<3?1:e===3?2:(i<6||i>47)?(i===3||i===48?0:1):(i===26||i===27)?2:e===4||i===6||i===28?0:e===8?2:1);}
 for(const i of[15,37]){f.set(i,top+6,'metal',0);f.set(i+1,top+6,'metal',1);}
 f.map(["...ooooee...","..ooyyYYee..",".ooyyYYYYeu.",".oyyYyYYiYu.","ooyYYYiYYieu","oeyYyYYiYieu","eeYYiYYYiieu",".eeYiYiiieu.","..eeeeeeuu.."],x-6,30);
 f.limb([[x-7,25],[x-10,31],[x-8.5,35]],[2.7,2.6,2.3],'shirt',0);f.limb([[x-7.5,35.5],[x-6.5,36]],[2,1.9],'skin',0);
 const hy=up?31:33;f.limb([[x+6,25],[x+10.5,30.5],[x+9,hy+1]],[2.7,2.6,2.3],'shirt',1);f.limb([[x+7.5,hy+1],[x+7,hy+1]],[2,1.9],'skin',0);
 for(let k=0;k<5;k++)f.set(x+6-k,hy+(k>>1)-1,'scarf',k>3?1:0);for(let k=0;k<2;k++){f.set(x+1-k,hy+1+k,'shirt',0);f.set(x+1-k,hy+2+k,'shirt',1);}return f;}
const o=[];for(const v of['A','B'])o.push(front(ME,v,HF),side(ME,v,-1),front(ME,v,HB,1),front(TE,v,HT),...[0,1,2,3,4,5,6,7].map(k=>side(ME,v,k)));
const J=a=>JSON.stringify(a.map(f=>({W:f.W,H:f.H,o:f.out()})));fs.writeFileSync('o.json',J(o));fs.writeFileSync('b.json',J([bench(0),bench(1)]));
