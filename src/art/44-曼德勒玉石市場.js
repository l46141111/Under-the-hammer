/* ---------- 曼德勒玉石市場 ---------- */
function mkBgMm(o,b,f,r,open){
  if(mkArtOn('mm')){mkMmArt(o,b,f,r,open);return;}
  const W=o.W,H=o.H;
  // 鐵皮屋頂的底面：波浪板、鋼樑、生鏽、幾片透光的採光板和斜斜的光
  sQ(b,'#57524A',0,0,W,17);for(let x=0;x<W;x+=2){sQ(b,'#68635A',x,0,.5,16);sQ(b,'#47433C',x+1,0,.5,16);}
  for(let k=0;k<W/14;k++){const a=hHash(k,31);b.fillStyle='rgba(122,78,50,.35)';b.fillRect(a*W,1+hHash(31,k)*10,3+a*6,1+hHash(k,7)*3);}
  for(const y of[5,12]){sQ(b,'#2E2A26',0,y,W,1.5);sQ(b,'#5E5850',0,y,W,.5);}
  const sky=[];for(let x=40+Math.floor(r()*30);x<W-20;x+=110+Math.floor(r()*40))sky.push(x);
  sky.forEach(x=>{sQ(b,'#EDE2C2',x,0,12,16.5);for(let k=0;k<12;k+=2)sQ(b,'#D8CCAA',x+k+1,0,.5,16.5);sQ(b,'#2E2A26',x,5,12,1.5);sQ(b,'#2E2A26',x,12,12,1.5);});
  sQ(b,'#2A2622',0,16.5,W,1);
  // 後面：一排店屋（拉下一半的鐵捲門、招牌）
  for(let x=-8,k=0;x<W;x+=44,k++){const col=['#B8A88A','#A89A80','#C2B494','#9E9078'][k%4];sQ(b,col,x,17.5,44,24);sQ(b,shade(col,-.2),x+43.5,17.5,.5,24);
    const sg=['#2F6E5A','#8E2F2F','#2F4A6E','#C9952E'][Math.floor(hHash(k,41)*4)];sQ(b,sg,x+4,19,36,6);sQ(b,shade(sg,.25),x+4,19,36,.5);mkE(b,x+9,22,2,2,'#7FCB8A');sQ(b,'#F4EEE2',x+14,21,18,.5);sQ(b,'#F4EEE2',x+14,22.5,14,.5);
    sQ(b,'#2A2420',x+5,27,34,14.5);for(let y=27;y<(open?27+6+hHash(k,43)*5:41.5);y+=1)sQ(b,y%2?'#8E8E88':'#A4A49E',x+5,y,34,1);}
  // 遠處擠滿的人和白布桌
  if(open)for(let x=-2,k=0;x<W;x+=3.2+hHash(k,51)*2.5,k++)mmTiny(b,x,35+hHash(k,52)*4,k);
  sQ(b,'#E8E4D8',0,44.5,W,3);sQ(b,'#C8C2B2',0,47,W,.5);for(let x=0;x<W;x+=7)sQ(b,'#D8D2C2',x,45,.5,2.5);
  sQ(b,'#6A5642',0,47.5,W,20);sQ(b,'#5A4836',0,47.5,W,1.5);
  // 吊在樑上的燈泡
  for(let x=24;x<W;x+=58){sQ(b,'#2A2622',x,17,.5,10);sQ(b,'#3A3632',x-.5,27,1.5,1);mkE(b,x+.25,29,1,1,'#FFF0B0');b.fillStyle='rgba(255,240,176,.10)';b.beginPath();b.ellipse(x+.25,30,7,4,0,0,6.283);b.fill();}
  const sw=60,n=Math.max(2,Math.floor((W-8)/(sw+6))),x0=Math.round((W-(n*sw+(n-1)*6))/2),TY=68;
  // 攤位之間的竹竿
  for(let i=0;i<=n;i++){const px=x0+i*(sw+6)-4;sQ(b,'#B89A5A',px,17,2,62);sQ(b,'#D2B676',px,17,.5,62);sQ(b,'#8C7040',px+1.5,17,.5,62);for(let y=24;y<78;y+=9)sQ(b,'#8C7040',px,y,2,.5);}
  for(let i=0;i<n;i++){
    const x=x0+i*(sw+6),cx=Math.round(x+sw/2);
    // 遮陽：雙數攤是大陽傘，單數攤是拉起來的帆布
    if(i%2===0&&!open){const uc=['#C2453A','#3E6E9A','#E0A23A','#3E8C5A'][(i/2+S.day)%4|0];sQ(b,'#4A3A2A',cx,30,1,48);sQ(b,uc,cx-1.5,22,4,14);sQ(b,shade(uc,.25),cx-1.5,22,1,14);sQ(b,shade(uc,-.3),cx+2,22,.5,14);sQ(b,'#E6C46A',cx-.5,20.5,1.5,1.5);sQ(b,'#C8B890',cx-1.5,28,4,.5);}
    else if(i%2===0){const uc=['#C2453A','#3E6E9A','#E0A23A','#3E8C5A'][(i/2+S.day)%4|0],R=27,base=44;
      sQ(b,'#4A3A2A',cx,base-6,1,34);sQ(b,'#6A5A48',cx,base-6,.5,34);
      for(let k=-R;k<=R;k+=.5){const top=base-Math.sqrt(Math.max(0,1-(k/R)**2))*9,seg=Math.floor((k+R)/9)%2,c1=seg?uc:shade(uc,.25);sQ(b,c1,cx+k,top,.5,base-top+1);sQ(b,shade(c1,.3),cx+k,top,.5,.5);}
      for(let k=-R;k<=R;k+=9)hQL(b,shade(uc,-.35),cx,base-9,cx+k,base);
      for(let k=-R;k<R;k+=3){sQ(b,shade(uc,-.2),cx+k,base+1,3,1);sQ(b,shade(uc,-.35),cx+k+1,base+2,1,.5);}sQ(b,'#E6C46A',cx-.5,base-10.5,1.5,1);}
    else{const tc=['#2F6EA8','#E07A2E','#4A8A5A'][(i+S.day)%3];b.beginPath();b.moveTo(x-2,30);b.lineTo(x+sw+2,30);b.lineTo(x+sw-2,37);b.lineTo(x+2,37);b.closePath();b.fillStyle=tc;b.fill();
      for(let k=0;k<sw;k+=6)sQ(b,shade(tc,-.15),x+k+1,30.5,.5,6);sQ(b,shade(tc,.3),x-1,30,sw+2,.5);[x,x+sw-1].forEach(e=>{sQ(b,'#3A3632',e,37,.5,4);});}
    // 攤商後面：疊起來的塑膠籃、麻布袋、保溫瓶
    const cr=['#C2453A','#2F6EA8','#E8C547'][i%3];for(let k=0;k<2+(i%2);k++){const yy=60-k*5;sQ(b,cr,x+sw-14,yy,10,5);sQ(b,shade(cr,.25),x+sw-14,yy,10,.5);for(let q=1;q<10;q+=2)sQ(b,shade(cr,-.3),x+sw-14+q,yy+1.5,.5,2.5);}
    mkE(b,x+8,62,4,4.5,'#B89A6A');sQ(b,'#8C7048',x+6,58,4,.5);hQL(b,'#7A5E3A',x+5,63,x+11,61);
    sQ(b,'#3E6E9A',x+15,58,2.5,6);sQ(b,'#E8E4D8',x+15,57.5,2.5,1);sQ(b,'#6E9ABE',x+15,58.5,.5,5);
    // 桌子：木箱上鋪白布（原石就擺在布上）
    const crate='#B8925E';sWood(f,x+4,TY+1,sw-8,11,crate,'v');for(let k=x+4;k<x+sw-4;k+=6.5)sQ(f,shade(crate,-.25),k,TY+1,.5,11);sQ(f,shade(crate,-.35),x+4,TY+11.5,sw-8,.5);sQ(f,shade(crate,.2),x+4,TY+6,sw-8,.5);
    sQ(f,'#7A4A2E',x+10,TY+6.5,7,.5);sQ(f,'#7A4A2E',x+10,TY+8,4,.5);
    sQ(f,'#F2F0E8',x+2,TY-2,sw-4,3.5);sQ(f,'#FFFFFF',x+2,TY-2,sw-4,.5);for(let k=x+5;k<x+sw-4;k+=8){sQ(f,'#DCD8CC',k,TY,.5,2.5);sQ(f,'#F2F0E8',k-1,TY+1.5,3,1.5);}sQ(f,'#CFCABC',x+2,TY+1,sw-4,.5);
    if(open){
      // 原石：皮殼上磨出一扇窗；切開的薄片；一排手鐲；手電筒；一碗水
      for(let k=0;k<5;k++){const sx=x+6+k*10,sz=3+Math.floor(r()*3),skin=pick(['#8C7A5A','#A08A62','#6E6650','#7A6A4A']);
        mkRock(f,skin,sx,TY-sz-1,sz+3,sz+1);if(r()<.6)mkJadeWin(f,sx+1,TY-sz);}
      sQ(f,'#2B2420',x+sw-10,TY-2.5,5,1.5);sQ(f,'#4A4A52',x+sw-10,TY-2.5,5,.5);sQ(f,'#FFF4B0',x+sw-5.5,TY-2.5,.5,1.5);
      mkE(f,x+sw-14,TY-1.2,2,.8,'#9EC8D8');sQ(f,'#E8F4F8',x+sw-15,TY-1.5,1,.5);
      const bx=x+sw-14;mkRock(f,'#7A6A4A',bx,TY+3,12,9);mkJadeWin(f,bx+3,TY+6,4,3);
      // 地上：塑膠凳
      const st=['#C2453A','#2F6EA8','#3E8C5A'][(i+1)%3],ex=x+2;sQ(f,st,ex,TY+15,7,1.5);sQ(f,shade(st,.3),ex,TY+15,7,.5);sQ(f,shade(st,-.25),ex+.5,TY+16.5,1,4);sQ(f,shade(st,-.25),ex+5.5,TY+16.5,1,4);sQ(f,shade(st,-.4),ex+1,TY+18,5,.5);
    }else{
      // 沒開：桌上蓋著帆布，用繩子綁著
      sQ(f,'#4E6E9A',x+1,TY-7,sw-2,8);mkE(f,x+16,TY-6,10,2.5,'#5A7AA6');mkE(f,x+40,TY-6,9,2.2,'#5A7AA6');sQ(f,'#6A8AB6',x+1,TY-7,sw-2,.5);
      for(let k=10;k<sw;k+=16)sQ(f,'#C8B890',x+k,TY-7,.5,8);
    }
    o.lay.stalls.push({x,w:sw,cx:x+sw/2,vx:Math.round(x+sw/2+(i%2?-8:8)),vy:TY+4});
  }
  // 地面：壓實的泥土、檳榔汁的紅痕、龍眼殼、菸蒂、一灘水
  sQ(b,'#B89A72',0,79,W,H-79);sQ(b,'#A88A62',0,79,W,1);sQ(b,'#C8AE86',0,80,W,.5);
  for(let k=0;k<W*1.6;k++){const a=hHash(k,61),bb=hHash(61,k);sQ(b,a<.5?'#A88C66':'#C8AE86',a*W,80.5+bb*(H-81),.5,.5);}
  for(let k=0;k<W/40;k++){const a=hHash(k,62)*W,bb=84+hHash(62,k)*(H-90);mkE(b,a,bb,1.4+hHash(k,63),.7,'#8A3A30',{dk:-.05});sQ(b,'#7A2A2A',a+1,bb+.5,.5,.5);}
  for(let k=0;k<W/12;k++){const a=hHash(k,64)*W,bb=82+hHash(64,k)*(H-84);sQ(b,'#D8B070',a,bb,.5,.5);sQ(b,'#A07840',a+.5,bb,.5,.5);}
  for(let k=0;k<W/30;k++){const a=hHash(k,65)*W,bb=84+hHash(65,k)*(H-86);sQ(b,'#F2EEE2',a,bb,1,.5);sQ(b,'#D9884A',a+1,bb,.5,.5);}
  {const a=W*.35+hHash(3,66)*W*.3;b.fillStyle='rgba(90,110,120,.35)';b.beginPath();b.ellipse(a,H-12,14,2.5,0,0,6.283);b.fill();sQ(b,'rgba(220,235,240,.5)',a-6,H-13,4,.5);}
  // 採光板透下來的光
  if(!open){b.fillStyle='rgba(40,56,72,.22)';b.fillRect(0,0,W,H);for(let k=0;k<4;k++){const a=hHash(k,67)*W;b.fillStyle='rgba(90,110,130,.35)';b.beginPath();b.ellipse(a,88+k*7,10+hHash(67,k)*12,2,0,0,6.283);b.fill();}}
  if(open){b.save();b.globalCompositeOperation='lighter';sky.forEach(x=>{b.fillStyle='rgba(255,236,190,.06)';b.beginPath();b.moveTo(x,17);b.lineTo(x+12,17);b.lineTo(x+34,H);b.lineTo(x+18,H);b.closePath();b.fill();});b.restore();}
  o.outdoor=false;
}

