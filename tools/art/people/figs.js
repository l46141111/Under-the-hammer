module.exports=P=>{const{Fig,CX,GY}=P;
const ME={hair:'#4A2E22',skin:'#E2A377',shirt:'#D9CBA6',vest:'#A07A3C',pants:'#46536A',boot:'#7A4826',strap:'#5B3A22',scarf:'#B23A30',pack:'#5F6B3C',metal:'#9FB0B8'};
const TE={hair:'#7B4A34',skin:'#D99A6C',shirt:'#D8DCD2',apron:'#3E7052',pants:'#5A5650',boot:'#3A3230',strap:'#4A3A34',scarf:'#B23A30',metal:'#93A6AE'};
const TL=["pPPO.pPPO.","pPPO.pPPO.",".pPO.pPO..",".pPO.pPO..",".pPO.pPO..",".pPO.pPO..",".bBN.bBN..","bBBN.bBBN.","bBBBNbBBBN","NNNNNNNNNN"];
const tech=()=>{const f=new Fig(TE);f.map(TL,15,42);f.map(P.BODY_T,10,22);f.map(P.HEAD_T,12,3);return f;};
Object.assign(TE,{gem:'#8A55C4',stone:'#8C8078',wood:'#8A5A34',rim:'#C08A3E',pencil:'#E0AE3C'});
const bench=(up)=>{const f=new Fig(TE,54,54),x=27;
 f.map(P.BODY_T,x-10,21);f.map(P.HEAD_T,x-8,2);
 // 正面的手臂換成往前伸的：先蓋掉原本的袖子
 for(let j=23;j<41;j++)for(let i=0;i<54;i++)if(i<x-6||i>x+4+0)if(i<x-7||i>x+5)f.g[j*54+i]=null;
 const top=39;for(let j=top;j<52;j++)for(let i=2;i<52;i++){const e=j-top;f.set(i,j,'wood',e===0?0:e<3?1:e===3?2:(i<5||i>48)?(i===2||i===49?0:1):e<9?((i===26||i===27)?2:e===4||i===5||i===28?0:e===8?2:1):2);if(e>8&&i>4&&i<49)f.g[j*54+i]=null;}
 for(const i of[15,38]){f.set(i,top+6,'metal',0);f.set(i+1,top+6,'metal',1);}
 f.map(["....ooooee...","..oooyyYeee..",".ooyyYYYYieu.",".oyyYyYYiYeu.","ooyYYYiYYieu.","oeyYyYYiYYieu","eeYYiYYYYiieu","eeeYYiYiiieuu",".eeeiiiiieuu.","..eeeeeeuuu.."],x-7,29);
 const A=(a,b,c)=>{f.limb([a,b],[2.6,2.3],'shirt',c);f.limb([b,b[2]],[2.2,2],'shirt',c);};
 f.limb([[x-8,24.5],[x-11,30.5],[x-9.5,35]],[2.7,2.5,2.1],'shirt',0);f.limb([[x-9,35.5],[x-7,36]],[1.9,1.7],'skin',0);
 const hy=up?30:32;f.limb([[x+6.5,24.5],[x+11.5,30.5],[x+9.5,hy+1]],[2.7,2.5,2.1],'shirt',1);f.limb([[x+8.5,hy+1],[x+7.5,hy+1]],[2,1.8],'skin',0);
 for(let k=0;k<6;k++){f.set(x+7-k,hy+(k>>1)-1,'scarf',k>3?1:0);}for(let k=0;k<3;k++){f.set(x+1-k,hy+2+k,'shirt',k?0:2);f.set(x+1-k,hy+1+k,'shirt',0);}
 return f;};
const front=()=>{const f=new Fig(ME);f.map(P.HEAD_F,12,5);
 f.map(P.BODY_F,11,21);
 const L=["pPPPOPPPOO","pPPPOPPPOO","pPPPOPPPOO","pPPO.pPPOO","pPPO.pPPOO","pPPO.pPPO.","pPPO.pPPO.",".pPO.pPPO.",".pPO.pPO..",".pPO.pPO..",".pPO.pPO..","bbBN.bBBN.","bBBN.bBBN.","bBBBNbBBBN","BBBBNBBBBN","NNNNNNNNNN"];
 f.map(L,15,36);return f;};

 const LG=["pPPPOPPPOO","pPPPOPPPOO","pPPPOPPPOO","pPPO.pPPOO","pPPO.pPPOO","pPPO.pPPO.","pPPO.pPPO.",".pPO.pPPO.",".pPO.pPO..",".pPO.pPO..",".pPO.pPO..","bbBN.bBBN.","bBBN.bBBN.","bBBBNbBBBN","BBBBNBBBBN","NNNNNNNNNN"];
 const back=()=>{const f=new Fig(ME);f.map(LG,15,36);f.map(P.BODY_B,11,21);f.map(P.HEAD_B,12,5);return f;};
 module.exports.bench=bench;return[front(),P.sideWalk(ME,0,{stand:1}),back(),tech(),...[0,1,2,3,4,5,6,7].map(k=>P.sideWalk(ME,k))];};
