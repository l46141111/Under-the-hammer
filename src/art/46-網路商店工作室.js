/* ---------- 網路商店：館長家裡的工作室 ----------
   書桌和電腦、打包桌、上架中的層架、門的位置都不變。空著的牆和地板補上：
   台灣公寓的鐵窗和窗簾、窗外屋頂上的水塔、冷氣、書櫃、軟木板、標本抽屜櫃和實體顯微鏡、
   掛著田野背心和帽子的衣帽架、雨傘、地毯、電子秤、膠帶台、氣泡紙。 */
function shopBg(o,b,f,P){
  if(shopArtOn())return shopBg2(o,b,f,P);
  const W=o.W,H=o.H,{cmp,tx,dR,dx,sw,sx,px,pR}=P;
  // 牆：淡淡的直條壁紙、上緣的線板、踢腳板
  sQ(b,'#E4DACA',0,0,W,78);for(let x=0;x<W;x+=6){sQ(b,'#E8DFD0',x,3,1.5,71);sQ(b,'#DDD2C0',x+3,3,.5,71);}
  sQ(b,'#D6CBB8',0,0,W,3);sQ(b,'#F0E8DA',0,3,W,.5);sQ(b,'#C8BBA4',0,3.5,W,.5);
  sQ(b,'#B9A88E',0,74,W,4);sQ(b,'#D6C8B0',0,74,W,.5);sQ(b,'#9C8C72',0,77.5,W,.5);
  // 木地板：木紋、接縫；書桌前一塊地毯
  sQ(b,'#A88A62',0,78,W,H-78);for(let y=78,r=0;y<H;y+=7,r++){sQ(b,'#987A54',0,y+6.5,W,.5);sQ(b,'#B8966A',0,y,W,.5);for(let x=(r%2)*20;x<W;x+=40)sQ(b,'#987A54',x,y,.5,7);
    for(let x=0;x<W;x+=3){const h=hHash(x,r+40);if(h<.4)sQ(b,'#9C7E58',x,y+2.5+(h<.2?2:0),1.5+h*6,.5);}}
  {const r0=tx-6,r1=dR+10;sQ(b,'#5E7A8C',r0,80,r1-r0,9);sQ(b,'#7A96A6',r0+1,81,r1-r0-2,.5);sQ(b,'#7A96A6',r0+1,87.5,r1-r0-2,.5);for(let x=r0+3;x<r1-3;x+=5)sQ(b,'#4E6878',x,83,2,3);}
  // 窗：鐵窗、窗簾、窗外的公寓屋頂和水塔、窗台的盆栽
  const wx=cmp?tx+18:12,ww=cmp?26:36;
  sQ(b,'#8A6A4A',wx-2,14,ww+4,36);sQ(b,'#A8C8DE',wx,16,ww,32);sQ(b,'#C8E2F0',wx,16,ww,14);
  for(let k=0;k<4;k++){const bx=wx+k*ww/4,bh=8+hHash(k,81)*8;sQ(b,['#C8C2B6','#B8B2A6','#D2CCC0','#A8A296'][k],bx,48-bh,ww/4+.5,bh);for(let j=0;j<3;j++)sQ(b,'#8C8A86',bx+1.5+j*2.5,48-bh+2,1,1);}
  {const tx2=wx+ww*.62,ty2=48-8-hHash(2,81)*8;sQ(b,'#5A7A9A',tx2,ty2-6,6,5);sQ(b,'#7A9ABA',tx2,ty2-6,6,.5);sQ(b,'#4A4A4A',tx2+1,ty2-1,.5,1);sQ(b,'#4A4A4A',tx2+4.5,ty2-1,.5,1);}
  sQ(b,'#E6F4FA',wx+3,18,8,.5);for(let x=wx+3;x<wx+ww;x+=4)sQ(b,'#5A5A5E',x,16,.5,32);sQ(b,'#5A5A5E',wx,28,ww,.5);sQ(b,'#5A5A5E',wx,39,ww,.5);
  sQ(b,'#8A6A4A',wx+ww/2-1,16,2,32);sQ(b,'#8A6A4A',wx,31,ww,2);sQ(b,'#A88462',wx-2,14,ww+4,.5);
  for(const[cx0,d] of[[wx-5,1],[wx+ww+1,-1]]){sQ(b,'#C2453A',cx0,12,4,40);for(let y=12;y<52;y+=1)sQ(b,'#9E2F2F',cx0+(d>0?3:.5),y,.5,1);sQ(b,'#D9604E',cx0+1.5,12,.5,40);}
  sQ(b,'#6A4A2E',wx-6,11,ww+12,1);sQ(b,'#A88A62',wx-4,49,ww+8,3);sQ(b,'#C8AA80',wx-4,49,ww+8,.5);
  b.fillStyle='rgba(255,250,220,.10)';b.fillRect(wx-2,52,ww+4,22);
  mkE(b,wx+ww-4.5,46,3.5,3,'#A65E3A');sQ(b,'#C27A50',wx+ww-8,43,7,.5);mkE(b,wx+ww-7,40,2,2,'#5E8A3A');mkE(b,wx+ww-3,39,2,2.4,'#7FA862');mkE(b,wx+ww-5,37,1.6,1.8,'#6E9A52');sQ(b,'#46702C',wx+ww-5,40,.5,3);
  // 冷氣（窗戶上方的牆）
  if(!cmp){sQ(b,'#F4F2EC',wx-2,2.5,30,7);sQ(b,'#FFFFFF',wx-2,2.5,30,.5);sQ(b,'#D8D4CC',wx-2,7.5,30,2);for(let x=wx;x<wx+26;x+=2)sQ(b,'#B8B4AC',x,8,1,.5);sQ(b,'#7FCB8A',wx+24,4.5,1,.5);}
  // 月曆、吊燈
  if(!cmp){const cx=wx+42;sQ(b,'#F4F1EA',cx,30,12,14);sQ(b,'#C2453A',cx,30,12,3);sQ(b,'#E0605A',cx,30,12,.5);for(let k=0;k<4;k++)for(let q=0;q<4;q++)sQ(b,k===2&&q===1?'#C2453A':'#B9B2A6',cx+1+q*2.8,34.5+k*2.2,2,1);sQ(b,'#5A524C',cx+5.5,28,1,2);
    sQ(b,'#3A3430',tx+20,0,.5,10);b.beginPath();b.moveTo(tx+15.5,14);b.lineTo(tx+17.5,10);b.lineTo(tx+23.5,10);b.lineTo(tx+25.5,14);b.closePath();b.fillStyle='#2F4A3E';b.fill();sQ(b,'#4A6A5A',tx+17.5,10,6,.5);sQ(b,'#FFF2C8',tx+18,14,5,.5);sQ(b,'#FFFFFF',tx+19.5,14,2,.5);b.fillStyle='rgba(255,236,190,.10)';b.fillRect(tx+6,15,30,56);}
  // 書桌和打包桌之間：書櫃，上面是軟木板
  const g0=dR+6,g1=px-16;
  if(g1-g0>=26){const bx=Math.round((g0+g1)/2-13);sQ(b,'rgba(0,0,0,.15)',bx+1,36,26,43);sWood(b,bx,34,26,44,'#7A5A3A','v');sQ(b,'#9C7652',bx,34,26,.5);sQ(b,'#5A3E26',bx+25.5,34,.5,44);
    for(let s=0;s<3;s++){const y0=36+s*13;sQ(b,'#4A3420',bx+1.5,y0,23,11);let xx=bx+2;while(xx<bx+23.5){const w=1+hHash(xx,s)*2,h=7+hHash(s,xx)*3.5,c=['#8E2F2F','#2F4A6E','#3E6E4A','#C9952E','#5A4A3A','#E7E2D6','#4F86C6'][Math.floor(hHash(xx*3,s)*7)];
        if(hHash(xx,s+9)<.12&&xx<bx+18){mkE(b,xx+2,y0+9.5,2,1.5,'#9C9488');xx+=4.5;continue;}sQ(b,c,xx,y0+11-h,w,h);sQ(b,shade(c,.25),xx,y0+11-h,.5,h);sQ(b,shade(c,-.3),xx,y0+11-h+1.5,w,.5);xx+=w+.25;}
      sQ(b,'#9C7652',bx+1,y0+11,24,1.5);sQ(b,'#B8966A',bx+1,y0+11,24,.5);}
    sQ(b,'#E8C547',bx+7,29,12,5);mkE(b,bx+13,29.5,6,2,'#F2D058');sQ(b,'#C9A030',bx+6,33,14,.5);
    const cb=Math.round((g0+g1)/2-14);if(cb>g0-2){sQ(b,'#8A6A4A',cb,10,28,18);sQ(b,'#C8A070',cb+1,11,26,16);for(let k=0;k<20;k++)sQ(b,'#B08A5A',cb+1.5+hHash(k,91)*25,11.5+hHash(91,k)*15,.5,.5);
      [[3,13,8,6,'#F4F1EA'],[12,12,6,8,'#FFF4B0'],[19,14,6,5,'#BFE0F2'],[5,20,9,6,'#E8DCC8']].forEach(([a,c,w,h,col],k)=>{sQ(b,col,cb+a,c,w,h);sQ(b,'#C2453A',cb+a+w/2-.5,c-.5,1,1);for(let j=1;j<h-1;j+=1.5)sQ(b,'#9C948A',cb+a+1,c+j,w-2-hHash(k,j)*2,.5);});
      sQ(b,'#4F86C6',cb+16,21,8,5);sQ(b,'#7FB86A',cb+16,24,8,2);sQ(b,'#E8E4D8',cb+16,21,8,.5);}}
  // 打包桌上方的牆：地質圖（有圖例和斷層線），旁邊掛氣泡紙捲
  {const mx=px-2;sQ(b,'rgba(0,0,0,.2)',mx+1,15,34,26);sQ(b,'#6A4A2E',mx,14,34,26);sQ(b,'#8A6A4A',mx,14,34,.5);sQ(b,'#F2EEE2',mx+2,16,30,22);
    [['#E8C547',0,0,30,6],['#7FB86A',0,6,12,8],['#D96C8E',12,5,10,7],['#4F86C6',22,4,8,9],['#A3542E',0,14,18,8],['#8E6BB0',18,13,12,9]].forEach(([c,x,y,w,h])=>{sQ(b,c,mx+2+x,16+y,w,h);sQ(b,shade(c,.15),mx+2+x,16+y,w,.5);});
    hQL(b,'#2B2420',mx+4,22,mx+22,24.5);hQL(b,'#2B2420',mx+20,26,mx+21,34);for(let k=0;k<4;k++)sQ(b,'#2B2420',mx+6+k*4,23+k*.6,.5,.5);sQ(b,'#F2EEE2',mx+24,31,7,6);for(let k=0;k<3;k++){sQ(b,['#E8C547','#7FB86A','#A3542E'][k],mx+25,32+k*1.6,1.5,1);sQ(b,'#8C8478',mx+27,32.25+k*1.6,3,.5);}}
  if(px-14>dR+16){sQ(b,'#6A5A4C',px-13,62,9,.5);sQ(b,'#CFE6F2',px-12,63,7,15);mkE(b,px-8.5,63,3.5,1,'#E6F4FA');for(let y=65;y<78;y+=2)for(let x=px-11;x<px-6;x+=2)sQ(b,'#FFFFFF',x+(y%4?1:0),y,.5,.5);sQ(b,'#A8C8D8',px-6,63,.5,15);}
  // 打包桌和層架之間：標本抽屜櫃、上面放實體顯微鏡；牆上一張野外的照片
  const h0=pR+8,h1=sx-6;
  if(h1-h0>=28){const cx=Math.round((h0+h1)/2-14);sQ(b,'rgba(0,0,0,.15)',cx+1,48,28,31);sWood(b,cx,46,28,32,'#6A4A2E');sQ(b,'#8A6A4A',cx,46,28,.5);
    for(let j=0;j<6;j++)for(let i=0;i<2;i++){const dx2=cx+1.5+i*13,dy2=47.5+j*5;sQ(b,'#7A5A3A',dx2,dy2,12,4.5);sQ(b,'#9C7652',dx2,dy2,12,.5);sQ(b,'#4A3420',dx2,dy2+4,12,.5);sQ(b,'#F4F1EA',dx2+4,dy2+1,4,1.5);sQ(b,'#C9A24A',dx2+5,dy2+3,2,.5);}
    const mx=cx+5;sQ(b,'#C8C4BC',mx,44,11,2);sQ(b,'#E8E4DC',mx,44,11,.5);mkE(b,mx+4,44.5,2.2,.6,'#9EA4A8');sQ(b,'#D8D4CC',mx+8,32,2,12);sQ(b,'#F0ECE4',mx+8,32,.5,12);sQ(b,'#A8A49C',mx+9.5,32,.5,12);sQ(b,'#E8E4DC',mx+1.5,34,8,4);sQ(b,'#FFFFFF',mx+1.5,34,8,.5);sQ(b,'#B8B4AC',mx+1.5,37.5,8,.5);sQ(b,'#2B2B30',mx+3,38,2.5,2.5);sQ(b,'#5A5A62',mx+3,38,.5,2.5);hQL(b,'#2B2B30',mx+2,33.5,mx+3.5,30.5);hQL(b,'#2B2B30',mx+2.5,33.5,mx+4,30.5);hQL(b,'#2B2B30',mx+4.5,33.5,mx+6,30.5);hQL(b,'#2B2B30',mx+5,33.5,mx+6.5,30.5);mkE(b,mx+10.5,40,1,1,'#3A3A40');
    sQ(b,'#C9A46A',cx+19,40,7,6);sQ(b,'#E6D6B0',cx+19,40,7,.5);mkE(b,cx+22.5,39.5,1.6,1,'#9C9488');
    const fx=cx+3;sQ(b,'#2B2420',fx,14,22,16);sQ(b,'#9CC8E8',fx+1,15,20,7);sQ(b,'#7A8A6A',fx+1,22,20,7);b.beginPath();b.moveTo(fx+1,22);b.lineTo(fx+8,16.5);b.lineTo(fx+13,20);b.lineTo(fx+17,17);b.lineTo(fx+21,22);b.closePath();b.fillStyle='#8E8A80';b.fill();sQ(b,'#C8D8E0',fx+3,26,16,1);sQ(b,'#F4F1EA',fx+1,29,20,.5);}
  else if(px+60<sx-2){const bx=px+44;sQ(b,'#C9A46A',bx,66,12,12);sQ(b,'#A88450',bx,77,12,1);sQ(b,'#C9A46A',bx+2,58,9,8);sQ(b,'#A88450',bx+2,65,9,1);sQ(b,'#E6D6B0',bx+6,58,1,8);}
  // 門：木門、門框、門把、貓眼；旁邊掛鑰匙
  sQ(b,'#7A5A3A',dx,26,22,52);sQ(b,'#9C7652',dx,26,22,.5);sWood(b,dx+2,28,18,50,'#8C6A48','v');
  for(const[yy,hh] of[[32,16],[52,22]]){sQ(b,'#7A5A3A',dx+5,yy,12,.5);sQ(b,'#7A5A3A',dx+5,yy,.5,hh);sQ(b,'#A88458',dx+16.5,yy+.5,.5,hh);sQ(b,'#A88458',dx+5.5,yy+hh,11.5,.5);}
  sQ(b,'#E6C46A',dx+16,52,2,1);sQ(b,'#C9952E',dx+16,53,2,.5);sQ(b,'#FFF0B8',dx+16,52,.5,.5);mkE(b,dx+11,30,.6,.6,'#2B2420');sQ(b,'#5A524C',dx-4,40,.5,3);sQ(b,'#C9A24A',dx-4.5,43,1.5,2);
  // 層架：木紋、背板、標籤條；上方的「上架中」
  sQ(b,'#D6CBB8',sx+2,22,sw-4,56);for(let x=sx+2;x<sx+sw-2;x+=6)sQ(b,'#CFC3AE',x,22,.5,56);
  sQ(b,'#6A4A2E',sx,20,sw,2);sQ(b,'#8A6A4A',sx,20,sw,.5);sQ(b,'#6A4A2E',sx,20,2,58);sQ(b,'#6A4A2E',sx+sw-2,20,2,58);sQ(b,'#8A6A4A',sx,20,.5,58);sQ(b,'#4A3420',sx+sw-.5,20,.5,58);
  for(const y of[39,57,75]){sQ(b,'#7A5A3A',sx,y,sw,2);sQ(b,'#9C7652',sx+2,y,sw-4,.5);sQ(b,'#5A3E26',sx,y+1.5,sw,.5);sQ(b,'rgba(0,0,0,.1)',sx+2,y+2,sw-4,1.5);for(let x=sx+5;x<sx+sw-6;x+=9)sQ(b,'#F4F1EA',x,y+.5,4,1);}
  mkText(b,'上架中','#6A4A2E',null,sx+sw/2-17,7,12);
  // 層架和門之間：衣帽架（田野背心、帽子、地質鎚）、雨傘桶、雨鞋
  const k0=sx+sw+6,k1=dx-24;
  if(k1-k0>=14){const kx=Math.round((k0+k1)/2);sQ(b,'#5A3E26',kx,30,1.5,48);sQ(b,'#7A5A3A',kx,30,.5,48);sQ(b,'#5A3E26',kx-4,77,9.5,1);sQ(b,'#5A3E26',kx-3,31,7.5,.5);
    sQ(b,'#9C8458',kx-6,33,8,14);sQ(b,'#B8A070',kx-6,33,8,.5);sQ(b,'#7A6A44',kx-2.5,33,1,14);for(let k=0;k<2;k++){sQ(b,'#7A6A44',kx-5.5,38+k*5,3,2.5);sQ(b,'#7A6A44',kx-1.5+0,38+k*5,3,2.5);}
    mkE(b,kx+4,30.5,3.5,1.2,'#C8B890');sQ(b,'#B8A880',kx+2,28,4,2.5);sQ(b,'#E0D2A8',kx+2,28,4,.5);
    sQ(b,'#6B4A2E',kx+3.5,34,.5,10);sQ(b,'#8A8A90',kx+2,33,4,1.5);sQ(b,'#B8BCC0',kx+2,33,4,.5);
    sQ(b,'#3E5A6A',kx+5,64,5,14);sQ(b,'#5A7A8A',kx+5,64,5,.5);sQ(b,'#2F4A6E',kx+6,52,1,12);sQ(b,'#2F4A6E',kx+7,50,1,4);sQ(b,'#C2453A',kx+8,54,.5,10);
    sQ(b,'#2B3A2E',kx-9,70,4,8);sQ(b,'#2B3A2E',kx-5,74,3,4);sQ(b,'#3E4E40',kx-9,70,4,.5);sQ(b,'#2B3A2E',kx-4,70,4,8);sQ(b,'#2B3A2E',kx,74,3,4);sQ(b,'#3E4E40',kx-4,70,4,.5);}
  // 牆上的插座、時鐘
  sQ(b,'#F4F1EA',dR+2,66,3,4);sQ(b,'#9C948A',dR+3,67.5,.5,1);sQ(b,'#9C948A',dR+4,67.5,.5,1);hQL(b,'#3A3A40',dR+3.5,70,dR-4,72);
  if(!cmp){const ck=Math.round((sx+sw+dx)/2);mkE(b,ck,14,4,4,'#F4F1EA');sQ(b,'#5A3E26',ck-4,10,8,.5);hQL(b,'#2B2420',ck,14,ck,11);hQL(b,'#2B2420',ck,14,ck+2,15);}
  // 書桌（前景）：桌面、抽屜、螢幕、鍵盤、滑鼠、檯燈、馬克杯、標籤機、筆筒
  sQ(f,'#7A5A3A',tx,70,46,3);sQ(f,'#9C7652',tx,70,46,.5);sQ(f,'#6A4A2E',tx,73,46,1);sQ(f,'#6A4A2E',tx+2,74,2,12);sQ(f,'#6A4A2E',tx+42,74,2,12);
  sWood(f,tx+30,74,12,9,'#7A5A3A');sQ(f,'#5A3E26',tx+30,78.5,12,.5);sQ(f,'#C9A24A',tx+35,76,2,.5);sQ(f,'#C9A24A',tx+35,80.5,2,.5);
  sQ(f,'#2B2420',tx+3,56,22,14);sQ(f,'#3A3A44',tx+4,57,20,12);sQ(f,'#4A4A52',tx+3,56,22,.5);sQ(f,'#2B2420',tx+12,70,4,1);sQ(f,'#2B2420',tx+10,69,8,1);sQ(f,'#1E1A18',tx+12.5,69,3,.5);
  sQ(f,'#D8D4CC',tx+26,67.5,10,2.5);sQ(f,'#F4F1EA',tx+26,67.5,10,.5);for(let k=0;k<4;k++)sQ(f,'#B8B4AC',tx+27+k*2.2,68.5,1.5,.5);sQ(f,'#B8B4AC',tx+27,69.2,8,.5);mkE(f,tx+37.5,68.6,1,.8,'#E8E4DC');
  sQ(f,'#F4F1EA',tx+39,65.5,4,4.5);sQ(f,'#7A5A3A',tx+43,66.5,1,2);sQ(f,'#5A3A2A',tx+39.5,66,3,.5);sQ(f,'#E6E0D4',tx+39,65.5,4,.5);
  sQ(f,'#3A3A40',tx+1,68.5,3,1.5);sQ(f,'#3A3A40',tx+2,61,.5,7.5);hQL(f,'#3A3A40',tx+2,61,tx+5,58);sQ(f,'#2F4A3E',tx+4.5,57,3,2);sQ(f,'#FFF4D0',tx+5,59,2,.5);
  sQ(f,'#E8E4DC',tx+31,66,5,1.5);sQ(f,'#C9CDD2',tx+31,66,5,.5);sQ(f,'#2B2420',tx+35,66.5,.5,.5);
  // 打包桌（前景）：桌面、膠帶台、電子秤、剪刀、麥克筆；桌下攤平的紙箱、一箱保麗龍顆粒
  sQ(f,'#8C6A48',px,76,30,3);sQ(f,'#A88458',px,76,30,.5);sQ(f,'#6A4A2E',px,78.5,30,.5);sQ(f,'#6A4A2E',px+1,79,2,10);sQ(f,'#6A4A2E',px+27,79,2,10);
  sQ(f,'#B7B7B7',px+25,72,5,4);sQ(f,'#D2D2D2',px+25,72,5,.5);sQ(f,'#6E6E6E',px+26,73,3,1);mkE(f,px+27.5,72,1.3,1.3,'#C9A46A');sQ(f,'#E6E2D6',px+26.5,71,2,.5);
  sQ(f,'#3A3A40',px-1,73,7,3);sQ(f,'#C9CDD2',px-.5,72.5,6,.5);sQ(f,'#1E2A1E',px+.5,74,4,1);sQ(f,'#7FCB8A',px+1,74.25,2.5,.5);
  sQ(f,'#C2453A',px+19,75,3,.5);sQ(f,'#C9CDD2',px+20,74.5,2,.5);sQ(f,'#2B2420',px+15,75.25,3,.5);sQ(f,'#E8E4D8',px+17.5,75.25,.5,.5);
  sQ(f,'#C9A46A',px+5,85,20,3);sQ(f,'#A88450',px+5,87,20,1);sQ(f,'#B8935E',px+6,84,18,1);sQ(f,'#E6D6B0',px+5,85,20,.5);
  if(!cmp){sQ(f,'#C9A46A',px+31,82,9,7);sQ(f,'#A88450',px+31,88.5,9,.5);sQ(f,'#F4F1EA',px+31.5,80.5,8,2);for(let k=0;k<5;k++)mkE(f,px+32.5+k*1.6,81+(k%2)*.5,.7,.5,'#FFFFFF');}
}

