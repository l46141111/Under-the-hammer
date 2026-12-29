/* ================= 32×32 標本：每一種的畫法 =================
   SPR32[字形](fg,hi) → 32×32 畫布。字形和顏色沿用 SPEC 的 g、fg、hi。依各物種的真實形態畫。 */
const a32Rnd=seed=>{let a=seed>>>0||1;return()=>{a^=a<<13;a>>>=0;a^=a>>17;a^=a<<5;a>>>=0;return a/4294967296;};};
const SPR32={
  // 餅乾海膽 Laganum：扁平、圓角五邊形，中間五片花瓣狀的步帶（兩排孔），中心是頂系
  laganum(fg,hi){const A=A32(),B=A.mat(fg,{tex:.07}),cx=16,cy=16.5,pts=[];
    for(let k=0;k<40;k++){const a=-Math.PI/2+k/40*Math.PI*2,r=13.4-1.1*Math.cos(5*(a+Math.PI/2));pts.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r]);}
    A.poly(pts,B).dome(4.2,[B],.7);A.bumpE(cx,cy,7.2,7.2,.9);
    for(let k=0;k<5;k++){const a=-Math.PI/2+k*Math.PI*2/5,ca=Math.cos(a),sa=Math.sin(a),px=-sa,py=ca;
      for(let t=2.4;t<8.6;t+=.75){const w=1.75*Math.sin((t-2.2)/6.6*Math.PI)+.6;A.px(cx-.5+ca*t+px*w,cy-.5+sa*t+py*w,1).px(cx-.5+ca*t-px*w,cy-.5+sa*t-py*w,1);}
      A.bump([[cx+ca*2.4,cy+sa*2.4],[cx+ca*8.4,cy+sa*8.4]],1.3,.35);}
    A.pxs([[15,16],[16,16],[15,15]],2).px(16,15,1).pxs([[8,9],[9,8]],6);return A.render();},
  // 靜蟹 Galene：殼橫向橢圓、表面一顆顆的顆粒，前面一對大螯，兩邊短短的步足
  galene(fg,hi){const A=A32(),B=A.mat(fg,{tex:.03,hi:.7}),C=A.mat(hi,{tex:.03,hi:.7}),Lg=A.mat(a32Tone(hi,-.15),{tex:.02}),R=a32Rnd(11);
    [[8,20,3,23],[8,22.5,4,27],[10,24,7,29],[24,20,29,23],[24,22.5,28,27],[22,24,25,29]].forEach(([x0,y0,x1,y1])=>A.stroke([[x0,y0],[x1,y1]],1.7,Lg,0));
    // 螯：從殼的前側伸出去（長節、腕節），掌節圓胖，兩根指頭夾成一個缺口
    [1,-1].forEach(s=>{const X=v=>16+s*v;A.stroke([[X(7),14],[X(10),10.5]],2.8,C,0).ell(X(10.2),7.6,3.4,3.6,C,0)
      .poly([[X(8.4),5],[X(8.8),1.6],[X(10.2),1.4],[X(10.6),4.6]],C,0).poly([[X(11.4),5.2],[X(12.6),2.2],[X(13.8),2.8],[X(13.2),6]],C,0);});
    A.dome(2.4,[C],.9).dome(1,[Lg],.6);
    A.ell(16,18,10.6,7.6,B,0).clearE(16,7.5,7,2.6).dome(6.5,[B],1);
    A.bump([[11.5,11.6],[20.5,11.6]],.9,.5,[B]).pxs([[12,11],[20,11]],1).pxs([[13,11],[19,11]],0);
    A.bump([[12.6,14.6],[14.6,19.4],[17.4,19.4],[19.4,14.6]],.9,-.8,[B]).bump([[13.4,21.6],[16,23.4],[18.6,21.6]],.8,-.6,[B]);
    for(let k=0;k<34;k++){const x=7+R()*18,y=12+R()*12;if(((x-16)/9.6)**2+((y-18)/6.8)**2<.85)A.bumpE(x,y,.8,.8,.7,[B]);}
    A.pxs([[10,13],[11,12]],6);return A.render();},
  // 三葉蟲 Elrathia kingii：半圓頭甲（錐形頭鞍、短頰刺）、13 節胸節、小尾甲；黑灰色的方解石
  elrathia(fg,hi){const A=A32(),B=A.mat(fg,{tex:.04,hi:.72,shade:1.1});
    A.ell(16,10.5,13.2,8.2,B,0).clear((x,y)=>y>=11);
    A.poly([[3.2,9],[6,11],[3,14.2]],B,0).poly([[28.8,9],[26,11],[29,14.2]],B,0);
    for(let k=0;k<13;k++){const y=11+k*1.42,hw=11.6-k*.55;A.rect(Math.round(16-hw),Math.floor(y),Math.round(hw*2),2,B,0);}
    A.ell(16,29.3,4.2,1.9,B,0);
    A.dome(3.5,[B],.8);
    // 頭甲的邊溝、頭鞍、眼脊
    A.bump([[4.5,10.5],[8,6],[16,4],[24,6],[27.5,10.5]],1,-.8).bumpE(16,7.4,3.2,4.6,1.6).bump([[10,9],[13.2,7.2]],.9,.7).bump([[22,9],[18.8,7.2]],.9,.7);
    A.bump([[13.4,5.6],[15,6.4]],.6,-.6).bump([[18.6,5.6],[17,6.4]],.6,-.6);
    // 軸葉凸起、兩側肋溝
    A.bump([[16,11],[16,29]],2.6,1.1);
    for(let k=0;k<13;k++){const y=Math.floor(11+k*1.42)+1;const hw=Math.round(11.6-k*.55);for(let x=16-hw;x<16+hw;x++)if(A.has(x,y))A.px(x,y,Math.abs(x-15.5)<2.5?2:1);}
    A.line(13,11,13,28,1).line(18,11,18,28,1);
    return A.render();},
  // 菊石 Aioloceras：內捲的殼、一圈圈的縫、細肋、拋光面上的縫合線
  aioloceras(fg,hi){const A=A32(),B=A.mat(fg,{tex:.02,gloss:.45,gp:12,hi:.72}),cx=16,cy=16,R0=14.3;
    A.disk(cx,cy,R0,B,0).dome(R0,[B],.85).bumpE(cx-.5,cy-.5,2.6,2.6,-2.6);
    // 一圈一圈的縫（對數螺旋）：縫是暗的，縫的外側亮一點
    const sp=t=>1.25*Math.exp(.162*t);
    for(let t=1.2;t<16;t+=.015){const r=sp(t);if(r>R0-.8)break;const x=cx-.5+Math.cos(t)*r,y=cy-.5+Math.sin(t)*r;A.px(x,y,1);const x2=cx-.5+Math.cos(t)*(r+1),y2=cy-.5+Math.sin(t)*(r+1);if(A.has(x2,y2))A.px(x2,y2,Math.cos(t+.8)<0?5:3);}
    // 最外圈的細肋：亮暗交替的短線，往殼口方向彎
    for(let t=10.2;t<16.4;t+=.24){const r0=sp(t-2*Math.PI)+1.6,r1=Math.min(R0-.6,sp(t));for(let r=r0;r<r1;r+=.5){const a=t+(r-r0)*.035;const x=cx-.5+Math.cos(a)*r,y=cy-.5+Math.sin(a)*r;if(A.has(x,y))A.px(x,y,((t*4)|0)%2?(Math.cos(a+.8)<0?5:4):2);}}
    // 縫合線：外圈上幾條白色鋸齒線
    for(const a0 of[.4,1.5,2.6,3.7,4.8,5.9]){const r0=sp(a0+2*Math.PI)+.6,r1=Math.min(R0-.8,sp(a0+4*Math.PI)-.4);for(let r=r0;r<r1;r+=.4){const a=a0+Math.sin(r*3.2)*.09;A.px(cx-.5+Math.cos(a)*r,cy-.5+Math.sin(a)*r,hi);}}
    A.pxs([[8,8],[9,7],[10,7]],'#FFF6E4');return A.render();},
  // 鯊魚牙：琺瑯質的三角形齒冠（邊緣細鋸齒、有光澤）、深色的齒頸帶、兩瓣的齒根
  carch(fg,hi){const A=A32(),E=A.mat(fg,{gloss:.9,gp:14,tex:.02,hi:.8}),Rt=A.mat(hi,{tex:.12}),N=A.mat(a32Tone(fg,-.3),{tex:.02});
    A.poly([[16,1.5],[18.5,8],[21.5,15],[26.5,21],[5.5,21],[10.5,15],[13.5,8]],E,0);
    A.poly([[5,21],[27,21],[28,25],[25,29.5],[19,28],[16,25.5],[13,28],[7,29.5],[4,25]],Rt,0);
    A.poly([[5,20],[27,20],[26.5,22.5],[16,21.5],[5.5,22.5]],N,0);
    A.dome(5,[E],.9).bump([[16,3],[16,19]],2.4,1.4,[E]).dome(3,[Rt],.7);
    for(let y=5;y<21;y+=2){[[-1],[1]].forEach(([s])=>{for(let x=16;x>=0&&x<32;x+=s){if(!A.has(x+s,y)){A.px(x,y,1);break;}}});}
    return A.render();},
  // 紫水晶晶洞：灰色玄武岩外殼、白色玉髓的邊、裡面一顆顆紫色晶尖
  geode(fg,hi){const A=A32(),Sh=A.mat(fg,{tex:.16}),Ch=A.mat('#D8D6E2',{tex:.02}),Q=A.mat(hi,{tex:0,hi:.8,lo:-.75}),R=a32Rnd(7),cx=16.6,cy=16.8;
    A.ell(16,16.5,14.4,12.6,Sh,0).dome(4,[Sh],.9);
    A.ell(16.4,16.6,10.8,9,Ch,0).ell(cx,cy,9.6,7.8,Q,0);A.dome(6,[Ch],-.5);
    // 晶洞裡：外圈亮、深處暗；一顆顆晶尖朝中間，尖端亮、背光那一面暗
    for(let y=0;y<32;y++)for(let x=0;x<32;x++){if(A.matAt(x,y)!==Q)continue;const d=((x+.5-cx)/9.6)**2+((y+.5-cy)/7.8)**2;A.px(x,y,d>.62?3:d>.25?2:1);}
    for(let k=0;k<70;k++){const a=R()*Math.PI*2,rr=.25+R()*.7,x=cx-.5+Math.cos(a)*9.6*rr,y=cy-.5+Math.sin(a)*7.8*rr;if(A.matAt(x,y)!==Q)continue;
      const tx=x-Math.cos(a)*1.2,ty=y-Math.sin(a)*1.2,lit=Math.cos(a)*-.55+Math.sin(a)*-.65<0;A.px(tx,ty,lit?6:4).px(x,y,lit?4:2);}
    A.pxs([[12,12],[18,11],[22,16]],'#F6EEFF');return A.render();},
  // 石榴子石：菱形十二面體，每個面的亮暗不同
  garnet(fg,hi){const A=A32(),G=A.mat(fg,{hi:.7,lo:-.8}),cx=16,cy=16,R0=14,v=[];
    for(let k=0;k<6;k++){const a=-Math.PI/2+k*Math.PI/3;v.push([cx+Math.cos(a)*R0,cy+Math.sin(a)*R0*.98]);}
    A.poly(v,G,0);const c=[cx,cy+.5];
    const tones=[5,6,3,1,2,4];
    for(let y=0;y<32;y++)for(let x=0;x<32;x++){if(!A.has(x,y))continue;const a=Math.atan2(y+.5-c[1],x+.5-c[0]);const k=((Math.floor((a+Math.PI/2+Math.PI*2)/(Math.PI/3))%6)+6)%6;A.px(x,y,tones[(k+5)%6]);}
    v.forEach(([x,y])=>A.line(c[0]-.5,c[1]-.5,x-.5+(x<cx?1:x>cx?-1:0),y-.5+(y<cy?1:-1),0));
    A.line(cx-.5,cy-.5,cx-.5,cy-.5,6).pxs([[11,7],[12,6],[10,8]],'#FFE0E6').px(20,9,6);return A.render();},
  // 玫瑰石：磨圓的卵石，粉紅色的薔薇輝石、黑色的錳氧化物紋路，拋光有光澤
  rose(fg,hi){const A=A32(),P=A.mat(fg,{gloss:.6,gp:12,tex:.04}),R=a32Rnd(23),pts=[];
    for(let k=0;k<28;k++){const a=k/28*Math.PI*2,r=1+.06*Math.sin(a*3+1)+.04*Math.cos(a*5);pts.push([16+Math.cos(a)*13.4*r,16.5+Math.sin(a)*10.6*r]);}
    A.poly(pts,P,0).dome(9,[P],.9);
    const vein=(x,y,a,n)=>{for(let k=0;k<n;k++){if(!A.has(x,y))break;A.px(x,y,hi);x+=Math.cos(a);y+=Math.sin(a);a+=(R()-.5)*.9;if(R()<.12&&n>6)vein(x,y,a+(R()<.5?.9:-.9),Math.floor(n/2));}};
    vein(5,20,-.3,26);vein(13,26,-1.2,12);vein(20,7,1.3,10);vein(24,22,-2.4,9);
    A.pxs([[9,10],[10,9],[11,9]],6);return A.render();},
  // Knightia：綠河頁岩的小鯡魚，頭朝左、尾鰭分叉；看得到脊椎、肋骨、背鰭和臀鰭
  knightia(fg,hi){const A=A32(),F=A.mat(fg,{tex:.04,shade:.55,lo:-.6});
    const top=t=>16-4.3*Math.sin(Math.PI*Math.min(1,t*1.05))*.92-(t<.18?.9:0),bot=t=>16+4.4*Math.sin(Math.PI*Math.min(1,t*1.05))+(t<.18?.6:0),body=[];
    for(let k=0;k<=26;k++){const t=k/26;body.push([3+t*22,top(t)]);}for(let k=26;k>=0;k--){const t=k/26;body.push([3+t*22,bot(t)]);}
    A.poly(body,F,0).poly([[24,15.2],[30.6,9.4],[28.6,15.6],[30.6,22.4],[24,17]],F,0)
     .poly([[12.6,12.2],[14.8,8.6],[17.6,11.6]],F,0).poly([[18.4,20],[21.8,22.6],[21.6,19.4]],F,0).poly([[9.4,19.8],[11.2,22.4],[12.4,20]],F,0);
    A.dome(2.4,[F],.55);
    // 脊椎一節一節、肋骨細細的、鰭條、鰓蓋
    for(let x=8;x<25;x++)A.px(x,15+(x>20?.5:0),x%2?5:1);
    for(let x=9;x<22;x+=2){A.line(x,14,x+1,top((x-3)/22)+1.2,4);A.line(x,16,x+1,bot((x-3)/22)-1.2,4);}
    A.line(25,15,29,10.4,5).line(25,16,29,21.4,5).line(26,15.5,29,15.6,2);
    A.line(13,12,15,9,5).line(15,11.5,16.4,9.6,5).line(19,20,21,22,5);
    A.line(8,12.4,8.6,15.2,1).line(8.6,15.6,8,18.6,1);A.pxs([[5,14],[5,15]],0).px(4,14,1).px(6,13,6).pxs([[3,16],[4,17]],2);
    return A.render();},
  // 石英：六角柱、上面是金字塔狀的尖頂；半透明，柱面有橫紋
  crystal(fg,hi){const A=A32(),Q=A.mat(fg,{hi:.5,lo:-.55,tex:.02});
    A.poly([[10,30],[10,10],[16,1.5],[22,10],[22,30]],Q,0).clear((x,y)=>y>=29&&(x<11||x>20));
    for(let y=0;y<32;y++)for(let x=0;x<32;x++){if(!A.has(x,y))continue;
      let k;if(y<10){k=x<14?6:x<18?5:3;}else{k=x<13?5:x<20?4:2;}if(y<10&&x>=14&&x<18&&y<5)k=6;A.px(x,y,k);}
    A.line(13,10,13,29,6).line(19,10,19,29,3).line(13,10,16,2,6).line(19,10,16,2,4).line(10,10,13,10,4).line(19,10,22,10,3);
    for(let y=13;y<29;y+=3)A.line(14,y,18,y,y%2?5:3);A.pxs([[11,13],[11,14],[11,16]],'#FFFFFF');return A.render();},
  // 琥珀：圓潤的一塊，半透明：邊緣深、裡面亮；裡面有一點黑色的雜質，表面有亮點
  amber(fg,hi){const A=A32(),Am=A.mat(fg,{gloss:.7,gp:10,tex:.03,lo:-.7}),pts=[];
    for(let k=0;k<26;k++){const a=k/26*Math.PI*2,r=1+.08*Math.sin(a*2+.6)+.05*Math.cos(a*5);pts.push([16+Math.cos(a)*12.6*r,17+Math.sin(a)*12*r*(a>Math.PI?1.05:1)]);}
    A.poly(pts,Am,0).dome(7,[Am],.8).liftE(17,18,8,7.5,1).liftE(18,19,4.5,4,1);
    A.pxs([[17,19],[18,19],[18,20],[16,18],[19,21]],hi).pxs([[15,20],[20,18]],a32Tone(hi,.2));
    A.pxs([[9,10],[10,9],[11,9],[9,11]],'#FFF2D0');return A.render();},
  // 翡翠手鐲：斜看的圓環，綠色和白色的色塊，拋光有光澤
  bangle(fg,hi){const A=A32(),J=A.mat(fg,{gloss:.7,gp:12,tex:.03}),W=A.mat(hi,{gloss:.7,gp:12,tex:.03}),R=a32Rnd(5);
    A.ell(16,16.5,14.4,10.2,J,0).clearE(16,15.4,8.6,4.6);
    for(let k=0;k<8;k++){const a=R()*Math.PI*2,x=16+Math.cos(a)*11.6,y=16+Math.sin(a)*7.5;A.fill((xx,yy)=>((xx+.5-x)/(2+R()*2))**2+((yy+.5-y)/(1.5+R()))**2<1&&A.matAt(xx,yy)===J,W,0);}
    A.dome(3.2,[J,W],1);A.pxs([[7,10],[8,9],[9,9]],'#F4FFF6').px(22,24,6);return A.render();},
  // 牡蠣：不規則的長形殼，一層一層的生長片層，頂端是殼頂
  crassostrea(fg,hi){const A=A32(),S=A.mat(fg,{tex:.06,lo:-.75}),R=a32Rnd(9),pts=[];
    for(let k=0;k<34;k++){const a=k/34*Math.PI*2,r=1+.13*Math.sin(a*3+.4)+.07*Math.sin(a*7)+(R()-.5)*.06;pts.push([16+Math.cos(a)*9.4*r,16.8+Math.sin(a)*13.6*r]);}
    A.poly(pts,S,0).dome(5,[S],.75);
    // 一層一層翹起來的生長片層：每一層的邊緣是亮線、下面一條暗線
    for(let k=1;k<8;k++){const f=1-k*.11,oy=-(1-f)*10;for(let a=0;a<Math.PI*2;a+=.03){const r=1+.13*Math.sin(a*3+.4)+.07*Math.sin(a*7);const x=16+Math.cos(a)*9.4*r*f,y=16.8+Math.sin(a)*13.6*r*f+oy;if(!A.has(x,y))continue;A.px(x,y,Math.sin(a)>0?5:4);if(A.has(x,y+1)&&Math.sin(a)>-.3)A.px(x,y+1,2);}}
    A.pxs([[15,3],[16,3],[16,4]],6);return A.render();},
  // 錐螺 Turritella：細長的高塔，一圈一圈的螺層和螺肋
  turritella(fg,hi){const A=A32(),S=A.mat(fg,{tex:.03,hi:.7});
    A.poly([[16,1],[23.4,29],[22,31],[10,31],[8.6,29]],S,0);
    // 每一圈螺層都鼓鼓的：中間高、兩端（縫合線）低
    let y=3;for(let k=0;y<30;k++){const h=1.6+k*.19,y2=y+h,ym=(y+y2)/2;A.bump([[8,ym+.3],[24,ym-.9]],h*.6,.9).bump([[8,y2+.35],[24,y2-.85]],.7,-.9);const hw=(y2-1)/28*7.4;A.line(16-hw,y2,16+hw,y2-1.2,1);if(h>2.4)A.line(16-hw*.7,ym+.2,16+hw*.7,ym-.7,5);y=y2;}
    A.dome(3,[S],.6);A.pxs([[13,10],[12,14],[11,19]],6);return A.render();},
  // 貝類碎屑：幾片扇形的雙殼貝和一個小螺，擠在一起
  shellhash(fg,hi){const A=A32(),S=A.mat(fg,{tex:.03,lo:-.8}),T=A.mat(a32Tone(hi,.15),{tex:.03,lo:-.8}),U=A.mat(a32Tone(fg,-.12),{tex:.03,lo:-.8});
    // 幾個小蛤蜊（一圈圈生長紋、殼頂在上）、一段小螺、碎殼片
    const clam=(cx,cy,rx,ry,rot,m)=>{const pts=[];for(let k=0;k<24;k++){const a=k/24*Math.PI*2,x=Math.cos(a)*rx,y=Math.sin(a)*ry*(a>Math.PI?1.18:1)+(a>Math.PI?-Math.abs(Math.cos(a))*0:0);pts.push([cx+x*Math.cos(rot)-y*Math.sin(rot),cy+x*Math.sin(rot)+y*Math.cos(rot)]);}A.poly(pts,m,0);return[cx,cy,rx,ry,rot];};
    const c=[clam(11,21,8,6.2,-.25,S),clam(22.5,13,6.6,5.2,.35,T),clam(23,26,5.4,4.2,-.5,U)];
    A.stroke([[4,8],[11,4.5]],3.4,U,0);A.dome(2.6,[S,T,U],.8);
    c.forEach(([cx,cy,rx,ry,rot])=>{for(let f=.3;f<.95;f+=.22){for(let a=.15;a<Math.PI-.15;a+=.05){const x=Math.cos(a)*rx*f,y=Math.sin(a)*ry*f-ry*(1-f)*.9;A.px(cx-.5+x*Math.cos(rot)-y*Math.sin(rot),cy-.5+x*Math.sin(rot)+y*Math.cos(rot),Math.cos(a)>.2?2:5);}}
      const ux=Math.sin(rot)*ry*1.05,uy=-Math.cos(rot)*ry*1.05;A.px(cx-.5+ux,cy-.5+uy,6).px(cx-.5+ux+.8,cy-.5+uy+.6,2);});
    for(let k=0;k<4;k++)A.px(5+k*1.8,7.6-k*.9,k%2?1:5);return A.render();},
  // 孔盾海膽 Astriclypeus：圓扁的殼，五片花瓣，邊緣附近五個長形的孔
  astriclypeus(fg,hi){const A=A32(),B=A.mat(fg,{tex:.06}),cx=16,cy=16;
    A.disk(cx,cy,14.4,B,0).dome(4.6,[B],.7).bumpE(cx,cy,8,8,.8);
    for(let k=0;k<5;k++){const a=-Math.PI/2+k*Math.PI*2/5,ca=Math.cos(a),sa=Math.sin(a);
      A.clear((x,y)=>{const u=(x+.5-cx)*ca+(y+.5-cy)*sa,v=-(x+.5-cx)*sa+(y+.5-cy)*ca;return u>8.8&&u<12.8&&Math.abs(v)<1.25;});
      for(let t=2;t<8;t+=.7){const w=1.6*Math.sin((t-1.8)/6.4*Math.PI)+.5;A.px(cx-.5+ca*t-sa*w,cy-.5+sa*t+ca*w,1).px(cx-.5+ca*t+sa*w,cy-.5+sa*t-ca*w,1);}}
    A.pxs([[15,15],[16,15],[15,16]],2).pxs([[7,8],[8,7]],6);return A.render();},
  // 女神海膽 Moira：心形，四條深深凹下去的步帶溝，前面一個缺口
  moira(fg,hi){const A=A32(),B=A.mat(fg,{tex:.05}),pts=[];
    for(let k=0;k<36;k++){const a=k/36*Math.PI*2,y=Math.sin(a),x=Math.cos(a);pts.push([16+x*(12.8-(y>0?y*2.4:0)),16.5+y*13.2]);}
    A.poly(pts,B,0).clearE(16,3.4,2.4,3).dome(8,[B],.9);
    [[16,6,16,14.4,1.7],[7.6,10,14,15,1.4],[24.4,10,18,15,1.4],[9.6,25,14.4,18.6,1.3],[22.4,25,17.6,18.6,1.3]].forEach(([x0,y0,x1,y1,w])=>{A.bump([[x0,y0],[x1,y1]],w*1.7,-2.6);A.line(x0,y0,x1,y1,1);});
    A.pxs([[9,10],[10,9]],6);return A.render();},
  // 頭帕海膽的棘刺：長長一根，兩邊一排小刺，底下是關節的圓頭
  prionospine(fg,hi){const A=A32(),S=A.mat(fg,{tex:.03,hi:.7});
    A.stroke([[7,25],[27.5,3.5]],3.8,S,0).disk(5,27.2,2.8,S,0).dome(2.2,[S],.9);
    // 兩邊一排排細刺：每隔兩格往外凸出一格，左上邊亮、右下邊暗
    for(let t=.1;t<.96;t+=.055){const x=7+(27.5-7)*t,y=25+(3.5-25)*t,w=2.3*(1-t*.4)+.6;
      A.stamp(x-w*.72,y-w*.72,["5"],{'5':5},S).stamp(x+w*.72,y+w*.72,["2"],{'2':2},S);}
    A.line(3,26,6,29,1).px(5,27,0).line(8,24,9,23,1);A.pxs([[10,20],[12,18],[14,16]],6);return A.render();},
  // 頭帕海膽 Prionocidaris：圓的殼，一排排大疣突（中間一顆凸起、外面一圈環）
  prionocidaris(fg,hi){const A=A32(),B=A.mat(fg,{tex:.04}),cx=16,cy=16;
    A.disk(cx,cy,14.2,B,0).dome(12,[B],.8);
    const T=[".1111.","123321","135532","135642","123321",".1111."],t=[".11.","1561","1441",".11."],M={'1':1,'2':2,'3':3,'4':4,'5':5,'6':6};
    for(let k=0;k<5;k++){const a=-Math.PI/2+k*Math.PI*2/5;for(let r=3.2;r<14;r+=1.6)A.px(cx-.5+Math.cos(a)*r,cy-.5+Math.sin(a)*r,2).px(cx-.5+Math.cos(a)*r+Math.cos(a+1.57)*.9,cy-.5+Math.sin(a)*r+Math.sin(a+1.57)*.9,2);
      const a2=a+Math.PI/5;A.stamp(cx+Math.cos(a2)*9.6,cy+Math.sin(a2)*9.6,T,M).stamp(cx+Math.cos(a2)*4.8,cy+Math.sin(a2)*4.8,t,M);}
    A.stamp(cx,cy,[".11.","1221","1221",".11."],M);A.pxs([[8,6],[9,6]],6);return A.render();},
  // 生痕化石 Thalassinoides：甲殼類挖的分岔管狀巢穴
  thalass(fg,hi){const A=A32(),T=A.mat(fg,{tex:.1});
    A.stroke([[3,28],[11,19],[16,13],[24,4]],4.2,T,0).stroke([[16,13],[27,23]],4,T,0).stroke([[11,19],[6,8]],3.6,T,0).disk(16,13,3,T,0).disk(27,24,2.4,T,0);
    A.dome(2.2,[T],1);A.pxs([[7,24],[13,16],[20,9]],6);return A.render();},
  // 心形海膽 Echinocardium：殼很薄、蛋形，前面一條溝，四片下凹的花瓣
  echinocardium(fg,hi){const A=A32(),B=A.mat(fg,{tex:.04});
    A.ell(16,16.5,12.4,14,B,0).dome(9,[B],.85);
    A.bump([[16,3],[16,13]],1.8,-1.4).bump([[9.5,9],[14.6,14.6]],1.6,-1.6).bump([[22.5,9],[17.4,14.6]],1.6,-1.6).bump([[11,23],[14.8,18]],1.4,-1.4).bump([[21,23],[17.2,18]],1.4,-1.4);
    const R=a32Rnd(3);for(let k=0;k<60;k++){const x=5+R()*22,y=4+R()*25;if(A.has(x,y)&&R()<.6)A.px(x,y,4);}
    A.pxs([[9,8],[10,7]],6);return A.render();},
  // 麋鹿（四不像）的角：主幹往後彎、分出幾支叉
  elaphurus(fg,hi){const A=A32(),T=A.mat(fg,{tex:.12,lo:-.7});
    A.stroke([[8,30],[11,22],[13,15],[18,8],[25,3]],3.6,T,0).stroke([[11,22],[4,15],[3,9]],2.8,T,0).stroke([[13,15],[9,7]],2.4,T,0).stroke([[18,8],[20,2]],2,T,0).stroke([[22,6],[29,7]],2,T,0);
    A.ell(8,29.6,3,2,T,0).dome(1.8,[T],1);
    for(let k=0;k<8;k++)A.px(9+k*.4,28-k*2,5);A.bump([[7,30.5],[10,30.5]],1,-.4);return A.render();},
  // 古菱齒象的臼齒：咬合面上一片片琺瑯質齒板（菱形的圈）
  palaeoloxodon(fg,hi){const A=A32(),D=A.mat(fg,{tex:.08}),En=A.mat(hi,{tex:.02,hi:.85}),Ce=A.mat(a32Tone(fg,.15),{tex:.1});
    A.poly([[2.5,12],[6,7.5],[24,6.5],[29.5,10],[29.5,22],[26,26.5],[6,27],[2.5,22]],Ce,0).dome(3,[Ce],.8);
    // 一片片齒板：外圈白色琺瑯質（菱形、中間鼓起），裡面是暗的象牙質
    for(let k=0;k<8;k++){const x=6.2+k*2.9,wv=k%2?.3:-.3;
      A.fill((xx,yy)=>{const dy=Math.abs(yy+.5-16.6)/9.4,dx=Math.abs(xx+.5-x-wv*Math.sin((yy+.5)*.5));return dy<1&&dx<1.35*(1-dy*dy*.6)+.25;},En,0);
      A.fill((xx,yy)=>{const dy=Math.abs(yy+.5-16.6)/8.4,dx=Math.abs(xx+.5-x-wv*Math.sin((yy+.5)*.5));return dy<1&&dx<.55*(1-dy*.5);},D,0);}
    A.dome(1.2,[En],.7);return A.render();},
  // 鯨魚的脊椎骨：圓形的椎體，上面是神經弓、兩邊是橫突
  whalevert(fg,hi){const A=A32(),Bn=A.mat(fg,{tex:.12}),C=A.mat(hi,{tex:.08});
    A.poly([[2,17],[8,15],[8,20.5],[2,19.6]],Bn,0).poly([[30,17],[24,15],[24,20.5],[30,19.6]],Bn,0).poly([[13,10],[16,2.5],[19,10]],Bn,0).ell(16,10.5,5.6,3,Bn,0);
    A.dome(1.6,[Bn],.9).disk(16,19,9.2,C,0).dome(4,[C],.6).bumpE(16,19,5.4,5.4,-.8,[C]);
    for(let a=0;a<6.28;a+=.06){A.px(16-.5+Math.cos(a)*6.6,19-.5+Math.sin(a)*6.6,a>3.4&&a<5.6?4:2);}A.pxs([[11,13],[12,12]],6);return A.render();},
  // 犀牛的骨頭：一段長骨，兩端是關節頭
  rhinobone(fg,hi){const A=A32(),Bn=A.mat(fg,{tex:.12});
    A.stroke([[8,24],[24,8]],5,Bn,0).ell(6,26,4.6,4,Bn,0).disk(9,29,2.4,Bn,0).ell(26,6,4.2,4.4,Bn,0).disk(28.6,9,2.6,Bn,0).dome(3,[Bn],1);
    A.bump([[7,26],[25,7]],1,.4).line(11,20,20,11,5);A.pxs([[4,23],[23,3]],6);return A.render();},
  // 弧面寶石（藍玉髓、白玉髓、台灣玉）：拋光的橢圓穹頂，有一道亮光
  cab(fg,hi){const A=A32(),C=A.mat(fg,{gloss:.8,gp:9,tex:.02,hi:.75});
    A.ell(16,17,13.6,10.4,C,0).dome(10,[C],1).liftE(17,19,8,5,1);
    A.pxs([[9,11],[10,10],[11,10],[12,10],[9,12]],a32Tone(hi,.5)).px(21,24,a32Tone(hi,.2));return A.render();},
  // 球接子 Peronopsis（Itagnostus）：很小的三葉蟲，頭甲和尾甲幾乎一樣大，中間只有兩節胸節
  itagnostus(fg,hi){const A=A32(),B=A.mat(fg,{tex:.04,hi:.72});
    A.ell(16,9.6,9.6,7.6,B,0).rect(8,15,16,3,B,0).ell(16,23.2,9.6,7.4,B,0).dome(3,[B],.8);
    A.bump([[16,4],[16,12.6]],2.2,1.4).bump([[16,19],[16,28]],2.4,1.4).bumpE(16,8,2.6,3,.6);
    A.line(8,15,24,15,1).line(8,17,24,17,1).line(13,16,19,16,5);
    for(let a=0;a<6.28;a+=.05){A.px(15.5+Math.cos(a)*8,9.1+Math.sin(a)*6,a>.6&&a<2.6?2:1);A.px(15.5+Math.cos(a)*8,22.7+Math.sin(a)*5.8,a>.6&&a<2.6?2:1);}
    A.line(14.6,7.8,14.6,12.4,1).line(17.4,19.6,17.4,25,1);A.pxs([[10,6],[11,5]],6);return A.render();},
  // Asaphiscus wheeleri：頭甲寬、頭鞍窄長，7 節胸節，尾甲大而光滑
  asaphiscus(fg,hi){const A=A32(),B=A.mat(fg,{tex:.04,hi:.72});
    A.ell(16,9,13,7.2,B,0).clear((x,y)=>y>=10).poly([[3.4,8],[6,10],[4,13.4]],B,0).poly([[28.6,8],[26,10],[28,13.4]],B,0);
    for(let k=0;k<7;k++)A.rect(Math.round(16-11+k*.4),10+k*2,Math.round((11-k*.4)*2),2,B,0);
    A.ell(16,26,9.4,4.8,B,0).dome(3,[B],.85);
    A.bumpE(16,6.6,2.4,4.2,1.4).bump([[16,10],[16,24]],2.4,1).bump([[5,9],[16,3.4],[27,9]],1,-.6);
    for(let k=0;k<7;k++){const y=11+k*2;for(let x=6;x<27;x++)if(A.has(x,y))A.px(x,y,Math.abs(x-15.5)<2.5?2:1);}
    A.line(13,10,13,23,1).line(18,10,18,23,1).line(16,24,16,28,2);A.pxs([[8,6],[9,5]],6);return A.render();},
  // Flexicalymene（摩洛哥三葉蟲）：頭鞍有一對對側葉、大眼睛，13 節胸節，尾甲小；常被翻模仿造
  flexicalymene(fg,hi){const A=A32(),B=A.mat(fg,{tex:.04,hi:.75});
    A.ell(16,9.4,12.4,7.6,B,0).clear((x,y)=>y>=11);
    for(let k=0;k<13;k++){const y=10.6+k*1.36,hw=10.4-k*.36;A.rect(Math.round(16-hw),Math.floor(y),Math.round(hw*2),2,B,0);}
    A.ell(16,28.4,5.6,2.6,B,0).dome(3,[B],.85);
    A.bumpE(16,6.6,3.6,4.4,1.9).bump([[12.6,6.4],[13.6,7]],.6,-1).bump([[19.4,6.4],[18.4,7]],.6,-1).bump([[12.8,8.6],[13.8,9]],.6,-1).bump([[19.2,8.6],[18.2,9]],.6,-1);
    A.bumpE(9.4,7.6,1.6,1.4,1.2).bumpE(22.6,7.6,1.6,1.4,1.2).bump([[16,11],[16,28]],2.3,1);
    for(let k=0;k<13;k++){const y=Math.floor(10.6+k*1.36)+1,hw=Math.round(10.4-k*.36);for(let x=16-hw;x<16+hw;x++)if(A.has(x,y))A.px(x,y,Math.abs(x-15.5)<2.5?2:1);}
    A.line(13,11,13,27,1).line(18,11,18,27,1).pxs([[9,7],[22,7]],6);return A.render();},
  // Diplomystus：身體高、嘴巴往上翹，背上一排骨質的鱗片（稜鱗）
  diplomystus(fg,hi){const A=A32(),F=A.mat(fg,{tex:.04,shade:.55,lo:-.6}),body=[];
    const top=t=>15-7.2*Math.sin(Math.PI*Math.pow(t,.75)),bot=t=>15+6.4*Math.sin(Math.PI*Math.pow(t,.8));
    for(let k=0;k<=26;k++){const t=k/26;body.push([3+t*21,top(t)]);}for(let k=26;k>=0;k--){const t=k/26;body.push([3+t*21,bot(t)]);}
    A.poly(body,F,0).poly([[23,14],[30.6,6.6],[28.4,14.6],[30.6,23],[23,16]],F,0).poly([[17,9],[20,6.4],[21,10]],F,0).poly([[16,20.6],[20,23.4],[20.6,19.6]],F,0).poly([[2,13],[4.6,11.6],[5,13.6]],F,0);
    A.dome(2.4,[F],.55);
    for(let x=7;x<24;x++)A.px(x,14.6,x%2?5:1);for(let x=8;x<21;x+=2){A.line(x,13.4,x+1,top((x-3)/21)+1.4,4);A.line(x,15.8,x+1,bot((x-3)/21)-1.4,4);}
    for(let x=8;x<17;x+=1.6)A.px(x,top((x-3)/21)+.4,6);
    A.line(24,14,29,8,5).line(24,16,29,22,5).line(8,10.4,9,14.4,1).line(9,15,8,19.2,1);A.pxs([[5,12],[5,13]],0).px(6,11,6);return A.render();},
  // Mioplosus：像鱸魚的掠食魚，身體長，兩個背鰭
  mioplosus(fg,hi){const A=A32(),F=A.mat(fg,{tex:.04,shade:.55,lo:-.6}),body=[];
    const top=t=>15.6-4.4*Math.sin(Math.PI*Math.pow(t,.85)),bot=t=>15.6+4*Math.sin(Math.PI*Math.pow(t,.85));
    for(let k=0;k<=26;k++){const t=k/26;body.push([2+t*23,top(t)]);}for(let k=26;k>=0;k--){const t=k/26;body.push([2+t*23,bot(t)]);}
    A.poly(body,F,0).poly([[24,15],[30.6,9.6],[29.4,15.6],[30.6,21.6],[24,16.4]],F,0).poly([[10,11.6],[12.4,7.4],[15,11.2]],F,0).poly([[16.4,11.4],[18.6,8.4],[21,12]],F,0).poly([[16,19.6],[19.6,22.4],[20.4,19]],F,0);
    A.dome(2.2,[F],.55);
    for(let x=7;x<25;x++)A.px(x,15.4,x%2?5:1);for(let x=8;x<22;x+=2){A.line(x,14.2,x+1,top((x-2)/23)+1.2,4);A.line(x,16.6,x+1,bot((x-2)/23)-1.2,4);}
    A.line(11,11,12.6,8,5).line(17,11,18.6,9,5).line(25,15,29.6,10.6,5).line(25,16,29.6,20.6,5).line(7.6,12.4,8.4,15.2,1).line(8.4,15.8,7.6,18.6,1);A.pxs([[4,14],[4,15]],0).px(5,13,6);return A.render();},
  // 豆娘：細長的腹部、四片窄窄的翅膀（有翅脈和翅痣），綠河頁岩
  damsel(fg,hi){const A=A32(),Bd=A.mat(fg,{tex:.04,lo:-.65}),W=A.mat(hi,{tex:.02,shade:.25,lo:-.4,hi:.5});
    // 四片細長的翅膀往兩側張開（前翅、後翅），翅脈是暗線，靠翅尖有一格翅痣
    const wing=(ang,len,s)=>{const ca=Math.cos(ang),sa=Math.sin(ang),pts=[];for(let t=0;t<=1.001;t+=.08){const w=1.7*Math.sin(Math.PI*Math.min(1,t*1.15))*(t<.12?.4:1);pts.push([16+s*ca*len*t-sa*w,9.6+sa*len*t+ca*w*s]);}for(let t=1;t>=0;t-=.08){const w=1.7*Math.sin(Math.PI*Math.min(1,t*1.15))*(t<.12?.4:1);pts.push([16+s*ca*len*t+sa*w,9.6+sa*len*t-ca*w*s]);}A.poly(pts,W,0);
      A.line(16,9.6,16+s*ca*len*.96,9.6+sa*len*.96,2);A.px(16+s*ca*len*.84,9.6+sa*len*.84,0).px(16+s*ca*len*.84+1*s,9.6+sa*len*.84,0);};
    [[-.12,14.4],[.22,13.4]].forEach(([a,l])=>{wing(a,l,1);wing(-a,l,-1);});
    A.disk(16,6.2,1.8,Bd,0).ell(16,9.6,1.6,2.6,Bd,0).stroke([[16,12],[16,30]],1.5,Bd,0).dome(1.2,[Bd],.8);
    for(let y=13;y<30;y+=2)A.px(16,y,5);A.pxs([[15,5],[17,5]],0);return A.render();},
  // 小魚 Leptolepides：Solnhofen 的小鯡魚形魚，身體細長
  leptol(fg,hi){const A=A32(),F=A.mat(fg,{tex:.04,shade:.5,lo:-.6}),body=[];
    const top=t=>15.8-3.2*Math.sin(Math.PI*Math.pow(t,.8)),bot=t=>15.8+3*Math.sin(Math.PI*Math.pow(t,.8));
    for(let k=0;k<=26;k++){const t=k/26;body.push([2.5+t*23,top(t)]);}for(let k=26;k>=0;k--){const t=k/26;body.push([2.5+t*23,bot(t)]);}
    A.poly(body,F,0).poly([[24.6,15.4],[30.4,11],[29,15.8],[30.4,20.6],[24.6,16.4]],F,0).poly([[13,12.8],[15,10.2],[16.6,12.6]],F,0).poly([[18,18.6],[20.6,20.6],[21,18.2]],F,0);
    A.dome(1.6,[F],.5);
    for(let x=7;x<25;x++)A.px(x,15.6,x%2?5:1);for(let x=8;x<23;x+=1.5){A.line(x,14.8,x+.8,top((x-2.5)/23)+.9,4);A.line(x,16.4,x+.8,bot((x-2.5)/23)-.9,4);}
    A.line(25,15,29.4,11.6,5).line(25,16,29.4,19.6,5).pxs([[4,15]],0).px(5,14,6);return A.render();},
  // 晶簇：一叢石英晶柱從底座長出來
  cluster(fg,hi){const A=A32(),Q=A.mat(fg,{hi:.5,lo:-.55,tex:.02}),Bs=A.mat(hi,{tex:.14,lo:-.7});
    const xtal=(x,y,w,h,tilt)=>{const c=Math.cos(tilt),s=Math.sin(tilt),P=(u,v)=>[x+u*c-v*s,y+u*s+v*c];A.poly([P(-w,0),P(-w,-h),P(0,-h-w*1.4),P(w,-h),P(w,0)],Q,0);return{P,w,h};};
    const X=[xtal(9,27,2.6,12,-.42),xtal(23,27,2.4,10,.4),xtal(13,28,2.4,16,-.14),xtal(19,28,2.8,18,.08),xtal(16,29,2,8,-.02)];
    A.poly([[2,26],[6,23],[26,23],[30,26.5],[29,30],[3,30]],Bs,0).dome(2,[Bs],.8);
    X.forEach(({P,w,h})=>{for(let v=0;v<h;v+=.5){A.px(...P(-w+.5,-v).map(n=>n-.5),6);A.px(...P(w-.6,-v).map(n=>n-.5),2);A.px(...P(0,-v).map(n=>n-.5),4);}for(let u=-w;u<=w;u+=.5)A.px(...P(u*(1-0),-h-.2).map(n=>n-.5),3);A.px(...P(-.4,-h-w*1.1).map(n=>n-.5),6);});
    return A.render();},
  // 澎湖文石（霰石）：拋光面上一圈一圈的同心色帶
  banded(fg,hi){const A=A32(),B=A.mat(fg,{gloss:.55,gp:10,tex:.02});
    A.ell(16,16.6,13.8,11.4,B,0).dome(9,[B],.8);
    for(let k=0;k<9;k++){const f=.92-k*.1;for(let a=0;a<6.28;a+=.03){const w=.05*Math.sin(a*5+k);const x=17-.5+Math.cos(a)*13.8*(f+w)-k*.3,y=17-.5+Math.sin(a)*11.4*(f+w);if(A.has(x,y))A.px(x,y,k%2?hi:a32Tone(fg,.3));}}
    A.pxs([[8,9],[9,8],[10,8]],'#FFF6E6');return A.render();},
  // 翡翠原石（賭石）：粗糙的褐色皮殼，開了一個窗口看得到綠色
  boulder(fg,hi){const A=A32(),Sk=A.mat(fg,{tex:.16,lo:-.75}),J=A.mat(hi,{gloss:.6,gp:10,tex:.03}),R=a32Rnd(31),pts=[];
    for(let k=0;k<22;k++){const a=k/22*Math.PI*2,r=1+(R()-.5)*.16;pts.push([16+Math.cos(a)*13.6*r,16.6+Math.sin(a)*12*r]);}
    A.poly(pts,Sk,0).dome(6,[Sk],.9).ell(18.6,12.6,5.4,4,J,0).bumpE(18.6,12.6,5.4,4,-.6,[J]).dome(2,[J],.5);
    for(let k=0;k<25;k++){const x=4+R()*24,y=5+R()*23;if(A.matAt(x,y)===Sk)A.bumpE(x,y,1,1,.8,[Sk]);}A.pxs([[15,10],[16,10]],'#E8FFF0');return A.render();},
  // 刻面寶石（紅寶石、尖晶石）：俯看的橢圓形切割，中間的桌面和一圈小刻面
  facet(fg,hi){const A=A32(),G=A.mat(fg,{hi:.72,lo:-.82}),cx=16,cy=16.4;
    A.ell(cx,cy,13.6,11.6,G,0);
    for(let y=0;y<32;y++)for(let x=0;x<32;x++){if(!A.has(x,y))continue;const dx=(x+.5-cx)/13.6,dy=(y+.5-cy)/11.6,r=Math.hypot(dx,dy),a=Math.atan2(dy,dx),seg=Math.floor((a+Math.PI)/(Math.PI/4));
      let k;if(r<.46)k=(dx+dy<0)?5:4;else if(r<.78)k=[2,3,5,6,5,3,2,1][seg];else k=[3,2,1,2,4,6,4,3][seg];A.px(x,y,k);}
    for(let a=0;a<6.28;a+=.785)A.line(cx-.5+Math.cos(a)*13.6*.46,cy-.5+Math.sin(a)*11.6*.46,cx-.5+Math.cos(a)*13.6*.97,cy-.5+Math.sin(a)*11.6*.97,1);
    for(let a=0;a<6.28;a+=.03)A.px(cx-.5+Math.cos(a)*13.6*.46,cy-.5+Math.sin(a)*11.6*.46,a>3.2&&a<5.8?6:2);
    A.pxs([[11,11],[12,10],[13,10]],'#FFF0F4').px(20,21,'#FFD8E2');return A.render();},
  // 一箱舊標本：木箱、釘子，蓋子掀開一點，裡面墊著舊報紙
  crate(fg,hi){const A=A32(),Wd=A.mat(fg,{tex:.12,lo:-.7}),Pp=A.mat('#D8D0BC',{tex:.06});
    A.poly([[3,12],[29,12],[29,29],[3,29]],Wd,0).poly([[4,9],[28,4],[29,8],[5,12.6]],Wd,0).dome(1.4,[Wd],.8);
    A.poly([[6,12],[26,12],[24,9.6],[8,10.8]],Pp,0);
    for(const y of[17,23])A.line(3,y,29,y,1);A.line(3,12,29,12,1);A.line(4,10.6,28,6,5);
    [[5,14],[27,14],[5,27],[27,27],[5,20],[27,20]].forEach(([x,y])=>A.px(x,y,0).px(x-1,y-1,5));A.line(6,13,26,28,2).line(7,13,27,28,5);
    A.pxs([[10,11],[14,11],[18,10]],'#7A7266');return A.render();},
  // 暴龍的牙：粗厚的圓錐，像一根香蕉往後彎（前緣圓凸、後緣幾乎直），兩條稜上有細鋸齒，琺瑯質有縱紋；底下接一段斷掉的牙根，顏色比較淺
  trexT(fg,hi){const A=A32(),T=A.mat(fg,{gloss:.75,gp:9,tex:.03,hi:.85}),Rt=A.mat(hi,{tex:.16}),Cv=A.mat(a32Tone(fg,-.25),{tex:.02});
    const C=t=>[14.8+t*5+Math.pow(t,2)*2.2,24-t*21.6],Wl=t=>8*Math.pow(1-t,.6)+.3,Wr=t=>5.4*Math.pow(1-t,1.05)+.25,pl=[],pr=[];
    for(let t=0;t<=1.001;t+=.04){const[x,y]=C(t);pl.push([x-Wl(t),y]);pr.unshift([x+Wr(t),y]);}
    A.poly([[7.4,23.4],[20.4,23.4],[21,26.6],[19.6,29.4],[17.4,28.6],[15.4,30.6],[12.8,29.2],[10.4,30.4],[8.6,29],[7,26.4]],Rt,0);
    A.poly(pl.concat(pr),T,0).poly([[7,23],[20.6,23],[20.4,24.4],[14,25],[7.4,24.4]],Cv,0);
    A.dome(6,[T],1.1).bump([[14,22],[17,8],[19.4,3]],2.4,1.4,[T]).dome(2.4,[Rt],.8);
    for(let t=.05;t<.93;t+=.032){const[x,y]=C(t),e=Math.round(t*31)%2;A.px(x+Wr(t)-.6,y,e?0:2);if(t>.35)A.px(x-Wl(t)+.4,y,e?2:6);}
    [[-.45,.08,.8],[.15,.1,.86],[.5,.06,.7]].forEach(([o,a,b])=>{for(let t=a;t<b;t+=.04){const[x,y]=C(t);A.px(x+o*Wl(t),y,(Math.round(t*25)%3)?3:2);}});
    A.pxs([[11,19],[11,16],[12,13],[13,10]],6).pxs([[10,27],[14,28],[19,27]],2);return A.render();},
  // 白鯊牙（Carcharodon planus）：寬三角形、微微斜，齒根兩瓣
  cplanus(fg,hi){const A=A32(),E=A.mat(fg,{gloss:.85,gp:14,tex:.02,hi:.8}),Rt=A.mat(hi,{tex:.12}),N=A.mat(a32Tone(fg,-.35),{tex:.02});
    A.poly([[17.5,2],[19.4,9],[22.6,15],[27.4,21],[4.6,21],[9.6,15],[13,9]],E,0).poly([[4,21],[28,21],[29,25.5],[25,29.5],[19,28],[16,25],[13,28],[7,29.5],[3,25.5]],Rt,0).poly([[4.6,20],[27.4,20],[27,22.5],[16,21.6],[5,22.5]],N,0);
    A.dome(5,[E],.9).bump([[17,3],[16,19]],2.6,1.3,[E]).dome(3,[Rt],.7);A.pxs([[13,10],[12,13],[11,15]],6);return A.render();},
  // 巨齒鯊牙：非常寬的三角形、邊緣鋸齒，琺瑯質下面有一道暗色的齒頸帶，齒根寬
  otodus(fg,hi){const A=A32(),E=A.mat(fg,{gloss:.85,gp:14,tex:.02,hi:.8}),Rt=A.mat(hi,{tex:.14}),N=A.mat(a32Tone(fg,-.4),{tex:.02});
    A.poly([[16,1.6],[20,8],[25,14],[30,20],[2,20],[7,14],[12,8]],E,0).poly([[1.6,20],[30.4,20],[30.4,24],[27,29],[19,27.4],[16,24.6],[13,27.4],[5,29],[1.6,24]],Rt,0).poly([[2.4,19],[29.6,19],[28,22.4],[16,24],[4,22.4]],N,0);
    A.dome(6,[E],.9).bump([[16,3],[16,18]],3,1.2,[E]).dome(3,[Rt],.7);
    for(let y=4;y<19;y+=2){[[-1],[1]].forEach(([s])=>{for(let x=16;x>=0&&x<32;x+=s){if(!A.has(x+s,y)){A.px(x,y,1);break;}}});}A.pxs([[12,9],[11,12],[10,14]],6);return A.render();},
  // 抹香鯨類 Aulophyseter 的牙：圓錐形、稍微彎，尖端顏色淺，表面有生長紋
  aulotooth(fg,hi){const A=A32(),T=A.mat(fg,{tex:.05,gloss:.3}),Tp=A.mat(hi,{tex:.03,gloss:.5});
    const C=t=>[11+t*7+Math.pow(t,2)*5,30.4-t*28],W=t=>4.6*Math.pow(1-t,.6)+.6,pl=[],pr=[];
    for(let t=0;t<=1.001;t+=.04){const[x,y]=C(t);pl.push([x-W(t),y]);pr.unshift([x+W(t),y]);}A.poly(pl.concat(pr),T,0);
    A.fill((x,y)=>y<10&&A.has(x,y),Tp,0).dome(4,[T,Tp],1);
    for(let t=.08;t<.66;t+=.08){const[x,y]=C(t);A.line(x-W(t)+.6,y+.4,x+W(t)-1,y-.4,2);}A.pxs([[9,24],[10,20],[12,15]],6);return A.render();},
  // 鯨魚的耳骨（鼓泡）：很緻密，像捲起來的貝殼，一邊有厚厚的捲唇
  bulla(fg,hi){const A=A32(),B=A.mat(fg,{tex:.04,gloss:.35}),L=A.mat(hi,{tex:.03,gloss:.45});
    // 鼓泡：像豆子、很重很緻密；一邊是厚厚往內捲的唇（內捲部），中間一道深溝
    const pts=[];for(let k=0;k<30;k++){const a=k/30*Math.PI*2;pts.push([16+Math.cos(a)*11*(1+.12*Math.cos(a)),16.6+Math.sin(a)*13.4]);}
    A.poly(pts,B,0).dome(8,[B],.9).ell(21,16.6,5,12,L,0).dome(4,[L],1).bump([[17,5],[16.4,16],[17,28]],1.6,-2.4);
    A.line(17,5,16.4,16,1).line(16.4,16,17,28,1);for(let y=8;y<26;y+=3)A.px(9,y,4).px(10,y+1,2);A.pxs([[22,8],[21,9],[8,10]],6);return A.render();},
  // 雀鱔的硬鱗：菱形、表面是亮亮的琺瑯質，一片片斜斜排著
  garscale(fg,hi){const A=A32(),Sc=A.mat(hi,{gloss:.9,gp:10,tex:.02,hi:.8});
    const rh=(cx,cy)=>A.poly([[cx-5.4,cy],[cx-1,cy-4],[cx+5.4,cy-1],[cx+1,cy+4]],Sc,0);
    [[9,8],[20,9.6],[7,18],[18,19.6],[28,21.2],[12,27.6],[23,28.6]].forEach(([x,y])=>rh(x,y));A.dome(2,[Sc],.9);
    [[9,8],[20,9.6],[7,18],[18,19.6],[28,21.2],[12,27.6],[23,28.6]].forEach(([x,y])=>{A.line(x-5,y,x-1,y-3.6,6).line(x+1,y+3.6,x+5,y-.8,1);});return A.render();},
  // 鱉的背甲：一塊板，表面是一個個小凹坑的蜂巢狀紋路，中間有肋板的接縫
  trionyx(fg,hi){const A=A32(),P=A.mat(fg,{tex:.04}),pts=[];
    for(let k=0;k<20;k++){const a=k/20*Math.PI*2,r=1+.08*Math.sin(a*3);pts.push([16+Math.cos(a)*14*r,16.4+Math.sin(a)*11.6*r]);}
    A.poly(pts,P,0).dome(6,[P],.8);
    // 表面一個個小凹坑（蜂巢狀紋路）；中間的椎板、兩邊一條條肋板的接縫
    for(let y=4;y<30;y+=2.2)for(let x=3;x<30;x+=2.4){const xx=x+((y/2.2|0)%2)*1.2;if(A.has(xx,y)&&A.has(xx+1,y+1)){A.px(xx,y,1).px(xx+1,y+1,4);}}
    A.line(16,5,16,28,5).line(15,5,15,28,1);for(const y of[10,15,20,25])A.line(4,y+1,15,y,1).line(17,y,28,y+1,1);return A.render();},
  // 鴨嘴龍的牙：菱形的齒冠、中間一條明顯的稜，一面有琺瑯質
  hadrot(fg,hi){const A=A32(),T=A.mat(fg,{gloss:.6,gp:12,tex:.03,hi:.78}),Rt=A.mat(hi,{tex:.12});
    A.poly([[16,2],[25,13],[17,29],[7,15]],T,0).poly([[12,23],[17,29],[20,24.6],[18,30.4],[14,30.4]],Rt,0).dome(5,[T],.9).bump([[16,3],[16.6,27]],2.2,1.6,[T]);
    A.line(16,3,16.6,27,6).line(17,4,17.6,26,3);for(let y=8;y<22;y+=3)A.px(10+y*.1,y,4).px(22-y*.1,y,2);return A.render();},
  // 角龍的牙：葉片狀的齒冠、中間一條稜，下面的齒根分成兩叉
  ceratot(fg,hi){const A=A32(),T=A.mat(fg,{gloss:.6,gp:12,tex:.03,hi:.78}),Rt=A.mat(hi,{tex:.12});
    A.poly([[16,2],[23.6,8],[24.6,15],[16,18.6],[7.4,15],[8.4,8]],T,0).poly([[9,16],[15,18],[13,29],[10,30]],Rt,0).poly([[23,16],[17,18],[19,29],[22,30]],Rt,0);
    A.dome(4,[T],.9).dome(2,[Rt],.8).bump([[16,3],[16,17]],2,1.6,[T]).line(16,3,16,17,6);
    for(let k=0;k<4;k++){A.px(9+k,6+k*2,5).px(23-k,6+k*2,2);}return A.render();},
  // 三角龍的頭骨（側面，臉朝左）：後面一大片實心的頸盾（邊緣一圈小骨突），眼睛上方兩支長角往前上方，鼻子上一支短角，最前面是鉤狀的喙
  trikeskull(fg,hi){const A=A32(),B=A.mat(fg,{tex:.09}),H=A.mat(a32Tone(fg,.32),{tex:.05,gloss:.3,gp:6}),H2=A.mat(a32Tone(fg,.05),{tex:.05}),K=A.mat(a32Tone(fg,-.3),{tex:.04});
    A.poly([[14.6,15],[16,7.4],[19.6,2.4],[25.6,1.2],[29.6,3.6],[30.6,11],[28.6,18],[24.6,22.4],[19.6,22]],B,0);
    for(let a=-1.75;a<1.2;a+=.29)A.disk(22.8+Math.cos(a)*8.6,11.6+Math.sin(a)*10.6,1.15,B,0);
    A.poly([[1.6,21.4],[3.6,18.6],[7.6,16.4],[12.6,14.4],[17.6,14],[21.4,16.4],[22.4,21],[20.4,25.4],[15,27.6],[9,27.6],[4.6,26],[2.4,24.2]],B,0);
    A.poly([[.8,21.6],[3.6,19.4],[4.6,23.6],[3.6,25.6],[1.6,24.6]],K,0);
    A.poly([[5.4,17.8],[6.8,12.8],[8.8,17]],H,0);
    const horn=(ox,oy,m)=>{const C=t=>[15.4+ox-t*10.4-Math.pow(t,2)*1.2,14.4+oy-t*8.4-Math.pow(t,2)*3.4],W=t=>1.9*(1-t)+.25,l=[],r=[];
      for(let t=0;t<=1.001;t+=.05){const[x,y]=C(t);l.push([x-W(t)*.62,y+W(t)*.78]);r.unshift([x+W(t)*.62,y-W(t)*.78]);}A.poly(l.concat(r),m,0);};
    horn(2.4,-1.2,H2);horn(0,0,H);
    A.dome(3.4,[B],.9).dome(1.6,[H,H2],1).bumpE(23,11,7,8,1.2,[B]).bumpE(18.6,22,3.4,3,1.1,[B]);
    for(let a=-1.6;a<1.1;a+=.29){const x=22.8+Math.cos(a)*7.4,y=11.6+Math.sin(a)*9.2;A.px(x,y,2);}
    [[-.9,4.4],[-.3,5],[.3,4.6]].forEach(([a,r])=>A.line(23+Math.cos(a)*2,11.6+Math.sin(a)*2,23+Math.cos(a)*(2+r),11.6+Math.sin(a)*(2+r),2));
    A.ell(16.2,17.6,1.6,1.4,B,0).px(15,17,0).px(16,17,0).px(17,17,0).px(15,18,0).px(16,18,0).px(17,18,1).px(16,16,5);
    A.ell(5.4,20.6,1.1,1.6,B,0).px(5,20,0).px(5,21,1);
    A.line(3,24,19,25,1).line(4,25,18,26,3);for(let x=6;x<18;x+=2)A.px(x,25,5);A.line(19,18,21,23,2);return A.render();},
  // 抹香鯨類的頭骨（側面）：前面是長長的吻部，後面是頭頂的凹盆
  auloskull(fg,hi){const A=A32(),B=A.mat(fg,{tex:.1}),J=A.mat(hi,{tex:.06});
    A.poly([[1.6,17],[12,13],[20,9],[28,8],[30.4,12],[30,20],[24,23],[14,21],[3,19]],B,0).poly([[2,19.6],[14,22],[23,24],[22,26],[12,24.6],[2.4,21]],J,0);
    A.dome(3,[B],.85).dome(1.4,[J],.8).bumpE(24,12.6,4.4,3.2,-1.6,[B]);
    for(let x=5;x<21;x+=2.4)A.px(x,22-x*.1,0).px(x+.8,22-x*.1,5);A.px(22,16,0).px(23,16,0).px(22,17,1);A.line(3,17.6,13,14,5);return A.render();},
  // Promicroceras：小小的外露式菊石，粗直的肋一條條，好幾圈都看得到
  promicro(fg,hi){const A=A32(),B=A.mat(fg,{tex:.03,gloss:.3}),cx=16,cy=16,R0=13.6;
    A.disk(cx,cy,R0,B,0).dome(R0,[B],.7).bumpE(cx,cy,3,3,-1.6);
    // 外露的螺層：每一圈寬度差不多，肋從內到外直直的
    for(let w=0;w<4;w++){const r0=2.6+w*2.8,r1=r0+2.8;for(let a=0;a<6.28;a+=.03)A.px(cx-.5+Math.cos(a)*r0,cy-.5+Math.sin(a)*r0,1);
      const n=8+w*6;for(let k=0;k<n;k++){const a=k/n*6.28;for(let r=r0+.6;r<Math.min(r1,R0)-.3;r+=.4){const x=cx-.5+Math.cos(a)*r,y=cy-.5+Math.sin(a)*r;A.px(x,y,Math.cos(a+.8)<0?6:4);const x2=cx-.5+Math.cos(a+.09)*r,y2=cy-.5+Math.sin(a+.09)*r;A.px(x2,y2,2);}}}
    return A.render();},
  // Asteroceras：外露的菊石，肋粗、外緣有一條稜兩邊是溝；住室裡長了白色的方解石
  asteroc(fg,hi){const A=A32(),B=A.mat(fg,{tex:.04,gloss:.2}),Cc=A.mat('#E6DCC4',{gloss:.7,gp:8,tex:.08}),cx=16,cy=16,R0=14.2;
    A.disk(cx,cy,R0,B,0).dome(R0,[B],.7).bumpE(cx,cy,3.2,3.2,-1.6);
    for(let w=0;w<4;w++){const r0=3+w*2.9,r1=r0+2.9;for(let a=0;a<6.28;a+=.03)A.px(cx-.5+Math.cos(a)*r0,cy-.5+Math.sin(a)*r0,1);
      const n=9+w*5;for(let k=0;k<n;k++){const a=k/n*6.28;for(let r=r0+.6;r<Math.min(r1,R0)-.5;r+=.4){A.px(cx-.5+Math.cos(a)*r,cy-.5+Math.sin(a)*r,Math.cos(a+.8)<0?5:4).px(cx-.5+Math.cos(a+.1)*r,cy-.5+Math.sin(a+.1)*r,2);}}}
    A.fill((x,y)=>{const a=Math.atan2(y+.5-cy,x+.5-cx),r=Math.hypot(x+.5-cx,y+.5-cy);return r>9&&r<12.6&&a>.2&&a<1.6;},Cc,0);
    const R=a32Rnd(6);for(let k=0;k<14;k++){const a=.25+R()*1.3,r=9.4+R()*3;A.px(cx-.5+Math.cos(a)*r,cy-.5+Math.sin(a)*r,R()<.5?6:2);}
    for(let a=0;a<6.28;a+=.03)A.px(cx-.5+Math.cos(a)*(R0-.8),cy-.5+Math.sin(a)*(R0-.8),a>3.4&&a<5.8?6:3);return A.render();},
  // 箭石的鞘：子彈形，半透明的褐色方解石，斷口上是放射狀的纖維和一個錐形的洞
  belem(fg,hi){const A=A32(),B=A.mat(fg,{gloss:.55,gp:10,tex:.03,hi:.7}),E=A.mat(hi,{tex:.05});
    A.poly([[11,3],[21,3],[21.6,20],[19,27],[16,30.5],[13,27],[10.4,20]],B,0).dome(5,[B],.9).liftE(16,14,3,9,1,[B]);
    A.ell(16,3.4,5,2.2,E,0);for(let a=0;a<6.28;a+=.5)A.line(16,3.4,16+Math.cos(a)*4.6,3.4+Math.sin(a)*1.9,a<3.14?4:2);A.px(16,3,0).px(15,3,1).px(17,3,1);
    A.line(13,7,13,24,6).line(14,8,14,22,5);return A.render();},
  // 五角海百合 Pentacrinites：星形的莖節一節節，頂上的冠有很多羽毛狀的腕
  pentac(fg,hi){const A=A32(),B=A.mat(fg,{tex:.04}),Ar=A.mat(hi,{tex:.03,lo:-.6});
    // 星形莖節一節節往左下；頂上是萼，向上散開很多細細的腕，腕的兩邊長滿羽枝
    A.stroke([[3,30],[8,23],[12,17.6]],2.6,B,0);for(let t=0;t<1;t+=.1){const x=3+9*t,y=30-12.4*t;A.px(x,y,5).px(x+.7,y+.7,1);}
    A.ell(13.4,16.4,2.4,2,B,0);
    for(let k=0;k<9;k++){const a=-2.7+k*.3,len=11+(k%3)*1.6,pts=[];for(let t=0;t<=1;t+=.08){const ang=a+Math.sin(t*2.4)*.18;pts.push([13.4+Math.cos(ang)*len*t,16.4+Math.sin(ang)*len*t]);}
      A.stroke(pts,1,Ar,0);pts.forEach(([x,y],j)=>{if(j<2||j%1)return;const ang=a+Math.sin(j/12*2.4)*.18;A.px(x+Math.cos(ang+1.3)*1.1,y+Math.sin(ang+1.3)*1.1,4).px(x+Math.cos(ang-1.3)*1.1,y+Math.sin(ang-1.3)*1.1,2);});}
    A.fill((x,y)=>A.px&&false,Ar,0);A.dome(1,[B],.7);return A.render();},
  // 魚龍的脊椎骨：兩面凹的圓盤，一圈圈生長紋，邊緣厚
  ichthyo(fg,hi){const A=A32(),B=A.mat(fg,{tex:.06}),cx=16,cy=16.4;
    A.ell(cx,cy,13.6,12.8,B,0).dome(3.4,[B],.9);
    for(let y=0;y<32;y++)for(let x=0;x<32;x++){if(!A.has(x,y))continue;const r=Math.hypot((x+.5-cx)/13.6,(y+.5-cy)/12.8);if(r<.8)A.ht[y*32+x]-=(.8-r)*8;}
    for(const f of[.3,.48,.64]){for(let a=0;a<6.28;a+=.04)A.px(cx-.5+Math.cos(a)*13.6*f,cy-.5+Math.sin(a)*12.8*f,a>.4&&a<2.6?5:2);}A.px(15,16,0).px(16,16,1);return A.render();},
  // Saccocoma：會漂浮的小海百合，圓杯子、五條分叉的腕，腕上有細細的羽枝
  saccoc(fg,hi){const A=A32(),B=A.mat(fg,{tex:.04,lo:-.7});
    A.disk(16,16,3.6,B,0);
    for(let k=0;k<5;k++){const a=-Math.PI/2+k*Math.PI*2/5;[-.32,.32].forEach(d=>{const pts=[];for(let t=0;t<=1;t+=.08){const ang=a+d*t+Math.sin(t*3)*.15*Math.sign(d);pts.push([16+Math.cos(ang)*(3+11*t),16+Math.sin(ang)*(3+11*t)]);}A.stroke(pts,1.3,B,0);
      pts.forEach(([x,y],j)=>{if(j%2||j<2)return;const ang=a+d;A.px(x+Math.cos(ang+1.57),y+Math.sin(ang+1.57),2);});});}
    A.dome(1.6,[B],.8);A.px(15,15,6).px(16,16,2);return A.render();},
  // Solnhofen 的菊石：被壓扁的印模，殼平平的，只看得到淡淡的螺層和肋
  solnammo(fg,hi){const A=A32(),B=A.mat(fg,{tex:.03,shade:.45}),cx=16,cy=16,R0=13.8;
    A.ell(cx,cy,R0,R0*.94,B,0).dome(4,[B],.6);
    for(let t=1;t<15.5;t+=.02){const r=1.4*Math.exp(.155*t);if(r>R0-.8)break;A.px(cx-.5+Math.cos(t)*r,cy-.5+Math.sin(t)*r*.94,2);const r2=r+1;A.px(cx-.5+Math.cos(t)*r2,cy-.5+Math.sin(t)*r2*.94,4);}
    for(let a=0;a<6.28;a+=.22){for(let r=R0*.62;r<R0-1;r+=.6)A.px(cx-.5+Math.cos(a+r*.02)*r,cy-.5+Math.sin(a+r*.02)*r*.94,a%(.44)<.22?4:3);}A.px(15,15,1);return A.render();},
  // 錳樹枝石：黑色的錳氧化物在石灰岩縫裡長成蕨葉狀的分枝（是礦物，不是植物化石）
  dendrite(fg,hi){const A=A32(),D=A.mat(fg,{tex:.02,shade:.15,lo:-.3,hi:.3}),R=a32Rnd(13);
    // 從岩縫往上長：主枝粗、越分越細，兩邊不斷長出小枝（碎形）
    const grow=(x,y,a,n,w)=>{for(let k=0;k<n;k++){if(x<.5||x>31.5||y<.5||y>31.5)return;A.fill((xx,yy)=>Math.hypot(xx+.5-x,yy+.5-y)<w,D,0);x+=Math.cos(a)*.7;y+=Math.sin(a)*.7;a+=(R()-.5)*.25;
      if(k>3&&k%4===0&&n>6){grow(x,y,a+(k%8?.9:-.9)+(R()-.5)*.3,Math.floor(n*.42),Math.max(.42,w*.55));}w=Math.max(.42,w*.96);}};
    grow(6,31,-1.3,32,1.1);grow(19,31.5,-1.7,28,1);grow(.6,12,-.2,14,.8);
    return A.render({outline:false});},
  // 中鱟 Mesolimulus：馬蹄形的頭胸甲、六角形的腹甲兩邊有刺、長長的尾劍
  mesolim(fg,hi){const A=A32(),B=A.mat(fg,{tex:.04}),T=A.mat(hi,{tex:.04});
    A.ell(16,10.6,13.6,8.6,B,0).clear((x,y)=>y>=12).poly([[2.4,10],[6,12],[3,15.6]],B,0).poly([[29.6,10],[26,12],[29,15.6]],B,0);
    A.poly([[8,12],[24,12],[22.6,20],[16,22],[9.4,20]],B,0);for(let k=0;k<5;k++){const y=13+k*1.6;A.poly([[8.4+k*.3,y],[6,y+.8],[8.6+k*.3,y+1.2]],B,0).poly([[23.6-k*.3,y],[26,y+.8],[23.4-k*.3,y+1.2]],B,0);}
    A.stroke([[16,21],[16,30.6]],1.8,T,0).dome(3,[B],.85).dome(1,[T],.7);
    A.bump([[10,9],[16,4.6],[22,9]],1,1).bumpE(11,8,1,1,1.2).bumpE(21,8,1,1,1.2).bump([[16,12],[16,21]],1.6,.8);A.line(8,12,24,12,1);A.pxs([[8,5],[9,4]],6);return A.render();},
  // 直角石（摩洛哥的黑色石灰岩拋光板）：兩支白色的直錐形殼，看得到一格格的隔壁和中間的體管
  orthop(fg,hi){const A=A32(),P=A.mat(fg,{gloss:.5,gp:8,tex:.03,shade:.3}),S=A.mat(hi,{gloss:.4,gp:8,tex:.02,shade:.4});
    A.rect(1,4,30,24,P,0).clear((x,y)=>(x<2||x>29)&&(y<5||y>26));
    const cone=(x0,y0,x1,y1,w0,w1)=>{const L=Math.hypot(x1-x0,y1-y0),ux=(x1-x0)/L,uy=(y1-y0)/L;A.fill((x,y)=>{const px=x+.5-x0,py=y+.5-y0,t=(px*ux+py*uy)/L,d=Math.abs(-px*uy+py*ux);return t>=0&&t<=1&&d<w0+(w1-w0)*t;},S,0);
      for(let t=.06;t<.95;t+=.08){const w=w0+(w1-w0)*t;for(let s=-w;s<=w;s+=.4){const c=1-(s/w)**2;A.px(x0+ux*L*(t+c*.03)-uy*s,y0+uy*L*(t+c*.03)+ux*s,2);}}
      A.line(x0,y0,x1,y1,4);};
    cone(3,8,29,14,.8,3.4);cone(4,24,28,19,.7,3);A.pxs([[4,6],[5,5]],6);return A.render();},
  // 短刺蟳 Charybdis：六角扇形的殼，前側緣一排尖齒，螯細長有刺，最後一對腳是扁扁的槳
  charybdis(fg,hi){const A=A32(),B=A.mat(fg,{tex:.03,hi:.7}),C=A.mat(hi,{tex:.03,hi:.7}),L=A.mat(a32Tone(hi,-.18),{tex:.02});
    [1,-1].forEach(s=>{const X=v=>16+s*v;
      A.stroke([[X(8),19],[X(12.6),18.6],[X(14.6),22.6]],1.5,L,0).stroke([[X(8),21],[X(11.6),22.4],[X(13),27]],1.5,L,0);
      A.stroke([[X(6),23],[X(9),25.6]],1.8,L,0).ell(X(10.4),28,2.4,1.9,L,0);
      A.stroke([[X(8),14],[X(12.4),11.4],[X(11.8),8]],2.4,C,0).poly([[X(13.6),9.2],[X(9.8),8.8],[X(8.6),4],[X(7),1.6],[X(10),2.6],[X(10.6),4.6],[X(10.8),1.4],[X(12.8),4]],C,0);});
    A.dome(1.6,[C],.8).dome(.9,[L],.6);
    const pts=[[11,11.6]];pts.push([21,11.6]);for(let k=0;k<5;k++){const x=21.6+k*1.15,y=12+k*1.25;pts.push([x+1.3,y-.3],[x+.6,y+1.1]);}pts.push([28.4,18.4],[25,20.6],[21,25],[11,25],[7,20.6],[3.6,18.4]);
    for(let k=4;k>=0;k--){const x=10.4-k*1.15,y=12+k*1.25;pts.push([x-.6,y+1.1],[x-1.3,y-.3]);}
    A.poly(pts,B,0).dome(5.5,[B],.9);
    A.bump([[10,17.4],[16,16.4],[22,17.4]],.9,.6,[B]).bump([[13,20],[14.6,22.6]],.8,-.7,[B]).bump([[19,20],[17.4,22.6]],.8,-.7,[B]);
    A.pxs([[12,11],[20,11]],0).pxs([[14,12],[16,12],[18,12]],5).pxs([[10,14],[11,13]],6);return A.render();},
  // 隆背大眼蟹 Macrophthalmus：又寬又扁的長方形殼，眼柄很長、貼著前緣，步足長
  macroph(fg,hi){const A=A32(),B=A.mat(fg,{tex:.05,hi:.7}),C=A.mat(hi,{tex:.03}),L=A.mat(a32Tone(hi,-.15),{tex:.02});
    [1,-1].forEach(s=>{const X=v=>16+s*v;
      A.stroke([[X(9),17],[X(13),14.6],[X(15),19]],1.7,L,0).stroke([[X(9),20],[X(13.4),19.6],[X(14.4),25]],1.7,L,0).stroke([[X(8),22.4],[X(11.4),24.4],[X(11.4),29]],1.6,L,0);
      A.stroke([[X(7),13.6],[X(9.4),9.6],[X(6.4),6.4]],2,C,0).stroke([[X(6.6),6.6],[X(3.2),5.2]],1.6,C,0).stroke([[X(6.4),8],[X(3.4),7.4]],1,C,0);
      A.stroke([[X(1.8),12.2],[X(9),11.4]],1.1,C,0).disk(X(9.8),11.2,1.1,C,0);});
    A.dome(1.2,[C],.7).dome(.9,[L],.6);
    A.poly([[5.6,13],[26.4,13],[27,15],[26,17],[25.4,22],[23,24],[9,24],[6.6,22],[6,17],[5,15]],B,0).dome(4.4,[B],.85);
    A.bump([[13,14.6],[13.6,22.6]],.9,-.7,[B]).bump([[19,14.6],[18.4,22.6]],.9,-.7,[B]).bump([[7,18.4],[12,18]],.8,-.6,[B]).bump([[25,18.4],[20,18]],.8,-.6,[B]);
    A.pxs([[6,11],[25,11]],0).pxs([[9,14],[10,14]],6);return A.render();},
  // 骨螺 Murex：胖胖的螺層、低螺塔，下面拉出細長的水管溝，三條縱脹肋上長刺
  murex(fg,hi){const A=A32(),S=A.mat(fg,{tex:.04,lo:-.75}),D=A.mat(a32Tone(hi,-.35),{tex:.02}),T=A.mat(a32Tone(fg,-.08),{tex:.02});
    [[10,8,5,4.6],[8.6,11,2.6,9],[9.4,14,4,14.4],[21.6,8,26.6,4.8],[23.2,11,29.4,9.4],[22.2,14,27.8,15],[14.6,19.6,9.4,18.6],[17.6,19.6,22.8,18.8],[14.8,22.8,10.6,22.4],[17.4,22.8,21.6,22.4],[15.2,26,12,26],[17,26,20,26]].forEach(([a,b,c,d])=>A.stroke([[a,b],[c,d]],1.1,T,0));
    A.poly([[14,16],[18.6,16],[17.4,24],[16.8,30.4],[15.4,30.4],[14.8,24]],S,0).ell(16,11.6,7.8,6,S,0).poly([[11.4,8],[16,1.4],[20.6,8]],S,0);
    A.dome(3.4,[S],.9);A.bump([[11.6,7.4],[20.4,6.8]],.8,-.9,[S]).bump([[13.4,4.8],[18.6,4.4]],.7,-.7,[S]);
    [9.4,11.6,13.8].forEach(y=>A.bump([[8.6,y+.5],[23.4,y-.3]],.7,.55,[S]));
    A.ell(18.4,12.8,2.5,3.7,D,0).line(17,17,16,29,1);A.pxs([[11,9],[12,8]],6);return A.render();},
  // 小錐螺 Turritella cingulifera：斜放的細長塔，螺層圓鼓、縫合線深，縫合線旁一條栗色帶；殼上有玉螺鑽的小圓孔
  turfil(fg,hi){const A=A32(),S=A.mat(fg,{tex:.02,hi:.7}),D=A.mat(a32Tone(hi,-.3),{tex:.02}),x0=3.6,y0=3.2,x1=25.6,y1=26.4,L=Math.hypot(x1-x0,y1-y0),ux=(x1-x0)/L,uy=(y1-y0)/L;
    const E=[0];for(let h=2.3;E[E.length-1]<L;h*=1.24)E.push(E[E.length-1]+h);
    const at=(x,y)=>{const px=x+.5-x0,py=y+.5-y0,d=-px*uy+py*ux,t=px*ux+py*uy-d*.16;let k=0;while(k<E.length-2&&t>=E[k+1])k++;return{t,d,k,f:(t-E[k])/(E[k+1]-E[k])};};
    A.fill((x,y)=>{const q=at(x,y);if(q.t<0||q.t>L)return false;const w=.7+q.t*.175+Math.sin(Math.PI*q.f)*(.3+q.t*.035);return Math.abs(q.d)<(q.t>L-4?w*Math.sqrt(1-((q.t-L+4)/4.2)**2):w);},S,0);
    A.dome(4,[S],.8);
    for(let y=0;y<32;y++)for(let x=0;x<32;x++){if(A.matAt(x,y)!==S)continue;const q=at(x,y),h=E[q.k+1]-E[q.k],s=q.f*h;if(q.k&&s<1)A.px(x,y,0);else if(h>3.4&&s>=1&&s<1.9)A.px(x,y,hi);else A.ht[y*32+x]+=Math.sin(Math.PI*q.f)*1.4;}
    A.ell(23.2,26,2.2,2.6,D,0);A.pxs([[22,25],[23,25],[22,26],[23,26],[23,27]],0);
    A.pxs([[15,16],[16,16],[15,17],[16,17]],0).pxs([[14,16],[15,15],[16,15]],6);return A.render();},
  // 大象牙貝 Pictodentalium vernedei：微彎的長管子，一頭粗一頭細、兩頭都開口，表面是細細的縱肋
  tusk(fg,hi){const A=A32(),S=A.mat(fg,{tex:.02,lo:-.7,hi:.75}),D=A.mat(a32Tone(hi,-.35),{tex:.03});
    const P=t=>[3.4+21.6*t,27.4-11.6*t-8.4*t*t],W=t=>.9+3.3*t;
    for(let t=0;t<=1;t+=.01){const[x,y]=P(t);A.disk(x,y,W(t),S,0);}A.dome(4,[S],.95);
    [-.55,0,.5].forEach((o,j)=>{for(let t=.12;t<.96;t+=.012){const[x,y]=P(t),[x2,y2]=P(t+.01),L=Math.hypot(x2-x,y2-y),nx=-(y2-y)/L,ny=(x2-x)/L,w=W(t)*o;A.px(x+nx*w-.5,y+ny*w-.5,[5,4,1][j]);}});
    [.42,.66].forEach(t=>{const[x,y]=P(t),w=W(t);A.line(x-w*.6,y-w*.75,x+w*.5,y+w*.7,2);});
    A.ell(25.6,6.4,2.7,3.2,D,0);A.pxs([[25,5],[26,5],[25,6],[26,6],[25,7]],0);return A.render();},
  // 日本鬘螺 Semicassis：圓鼓鼓的體層、低矮的尖螺塔，外唇厚厚翻出來、裡面有齒，體層上淡淡的方形色斑
  bonnet(fg,hi){const A=A32(),S=A.mat(fg,{tex:.02,gloss:.2,hi:.7}),L=A.mat(a32Tone(fg,.35),{tex:.02}),D=A.mat(a32Tone(hi,-.4),{tex:.02});
    A.poly([[8.4,10],[11.4,6.4],[15.4,1.6],[19.6,6.4],[23,10]],S,0).ell(15.4,17,10.6,10.6,S,0).poly([[8,22],[23,22],[20.6,29],[17.6,30.4],[13.4,28]],S,0);
    A.dome(7,[S],.85);A.bump([[10.4,8.6],[21,8]],.9,-1,[S]).bump([[12.6,5.6],[18.4,5.2]],.8,-.8,[S]);
    [[7,14],[11,13],[15,13],[6,19],[10,18.6],[14,18.6],[8,23.6],[12,23.8]].forEach(([x,y])=>A.pxs([[x,y],[x+1,y],[x,y+1],[x+1,y+1]],hi));
    A.poly([[20,11],[23.6,13],[24.4,19],[21.6,26],[18.6,28],[17.4,23],[18,16]],D,0);
    A.stroke([[20.6,10],[25,12.6],[26.4,18.6],[24.4,25],[20,29.4]],2.6,L,1).stroke([[18.2,17],[17.4,22],[17.6,28]],2,L,1).dome(1.2,[L],.8);
    [14,17,20,23].forEach(y=>A.px(y>21?22.6:24,y,6).px(y>21?21.6:23,y,5));
    A.pxs([[10,12],[11,11],[12,11]],6);return A.render();},
  // 麥氏楊桃螺 Morum：上寬下窄的倒錐形，低螺塔、肩部有短刺，縱肋和螺肋交叉成格子，殼口窄長、外唇厚
  morum(fg,hi){const A=A32(),S=A.mat(fg,{tex:.01,lo:-.75}),L=A.mat(a32Tone(fg,.4),{tex:.02}),D=A.mat(a32Tone(hi,-.45),{tex:.02});
    A.poly([[16,1.4],[18.6,4.4],[21.6,6.6],[25,8.6],[26,12],[24.4,19],[21,26],[18,30.6],[14.4,30.6],[11,26],[7.6,19],[6,12],[7,8.6],[10.4,6.6],[13.4,4.4]],S,0);
    [[7.4,9.4,5.6,7.4],[11,7.4,10.2,5.4]].forEach(([a,b,c,d])=>A.stroke([[a,b],[c,d]],1.2,S,0));A.stroke([[24.6,9.4],[26.4,7.4]],1.2,S,0);
    A.dome(6,[S],.75);A.bump([[10.4,8],[21.6,8]],.9,-.9,[S]).bump([[13,5],[19,5]],.7,-.7,[S]);
    // 縱肋往下收攏，螺肋一圈一圈，交叉的地方有小瘤
    for(let y=10;y<30;y++){const w=y<13?9.6:9.6-(y-13)*.4;for(let k=0;k<5;k++){const x=Math.round(16-w+1.2+k*w*.29);if(A.matAt(x,y)!==S)continue;const row=(y-10)%4;A.px(x,y,row===1?6:row===3?2:4);if(A.matAt(x+1,y)===S)A.px(x+1,y,row===1?4:1);}}
    A.poly([[20.4,10.4],[22.4,12],[21,20],[18.2,28],[17,27],[18.4,18]],D,0);
    A.stroke([[22.6,10],[24,13],[22.4,20.6],[18.9,28.6]],2.3,L,1).stroke([[18.8,12],[17.5,19],[16.5,27]],1.7,L,1).dome(1.1,[L],.8);
    [14,17,20].forEach(y=>A.px(22-(y-14)*.25,y,6));return A.render();},
  // 乳頭榧螺 Amalda：光滑的長卵形，螺塔被厚厚的滑層蓋住、頂端像乳頭，下面有一條斜的溝帶
  amalda(fg,hi){const A=A32(),S=A.mat(fg,{gloss:.55,gp:10,tex:.01,hi:.75}),C=A.mat(hi,{gloss:.4,gp:10,tex:.01}),D=A.mat(a32Tone(fg,-.55),{tex:.02});
    A.poly([[16,5],[20.6,10],[23.4,15],[23.6,21],[21.6,27],[18.6,30.4],[13.4,30.4],[9.8,27],[8.4,21],[8.8,15],[11.6,10]],S,0);
    A.poly([[11.2,11.6],[12.6,8.4],[14,6],[14.4,2.8],[16,1.4],[17.6,2.8],[18,6],[19.6,8.4],[21.4,11.6],[19,14],[14,14.4]],C,0);
    A.dome(6,[S],.85).dome(3,[C],.75);
    A.bump([[14,6],[18,6]],.8,-.9,[C]);A.line(11,13,14,14,1).line(14,14,20,13,1);
    A.poly([[18.8,16],[20.8,17],[21.4,22],[19.6,28],[17.6,30],[16.8,27],[17.6,21]],D,0);
    A.stroke([[17.4,17],[16.4,22],[15.6,28.6]],1.9,C,1);
    A.line(9,24,15,28,1).line(9,25,14,29,5);A.pxs([[12,17],[12,18],[12,19],[11,20]],6);return A.render();},
  // 泥蚶 Tegillarca：厚厚的殼、殼頂捲向中間，粗的放射肋上一顆顆突起
  tegil(fg,hi){const A=A32(),S=A.mat(fg,{tex:.03,lo:-.8}),ux=14.6,uy=6.2;
    A.poly([[5.4,9.4],[10,7],[13,4.2],[16.6,4.2],[20,7],[26.4,9],[28.6,14],[28,20],[24.4,25],[17.4,27.8],[10,26.4],[5,21.6],[3.4,15]],S,0).dome(7,[S],.9);
    for(let k=0;k<15;k++){const a=.08+k/14*2.98,c=Math.cos(a),s=Math.sin(a);for(let r=3;r<26;r+=.4){const x=ux+c*r*1.05,y=uy+s*r;if(!A.has(x,y))continue;A.px(x,y,1);}
      const a2=a+.106,c2=Math.cos(a2),s2=Math.sin(a2);if(k<14)for(let r=6;r<26;r+=2.3){const x=ux+c2*r*1.05,y=uy+s2*r;if(A.has(x,y))A.px(x,y,c2>.2?4:6);}}
    A.bump([[6,9.6],[26,9]],.8,-.8).pxs([[14,5],[15,5]],6);return A.render();},
  // 翼足螺 Clio pyramidata：薄薄的、壓扁的金字塔形殼，中間一條縱肋，兩側有稜，橫的生長紋
  clio(fg,hi){const A=A32(),S=A.mat(fg,{tex:.02,gloss:.35,hi:.8}),D=A.mat(a32Tone(hi,-.2),{tex:.03});
    A.poly([[16,30.4],[11.4,20],[5,8.6],[8.6,7],[13,3.4],[16,2.2],[19,3.4],[23.4,7],[27,8.6],[20.6,20]],S,0);
    A.poly([[7,8.6],[13,5.2],[16,4],[19,5.2],[25,8.6],[16,7.8]],D,0);
    A.dome(3.6,[S],.6).bump([[16,8],[16,29]],2,1.2,[S]).bump([[11.4,8.6],[15.4,26]],1,-.6,[S]).bump([[20.6,8.6],[16.6,26]],1,-.6,[S]);
    for(let y=11;y<26;y+=3){const w=(30-y)*.46;A.line(16-w,y-.8,16,y+.6,2).line(16,y+.6,16+w,y-.8,2);}
    A.line(16,9,16,27,6).pxs([[9,10],[10,12]],6);return A.render();},
  // 鹿的頰齒（側面）：月牙形的齒尖、白色琺瑯質，下面是兩支齒根
  deertooth(fg,hi){const A=A32(),E=A.mat(hi,{gloss:.6,gp:12,tex:.03,hi:.8}),R=A.mat(fg,{tex:.1});
    A.poly([[8,17],[14.8,17],[13.4,29.6],[10.6,29.6]],R,0).poly([[17.2,17],[24,17],[21.8,29.6],[19,29.6]],R,0).rect(8,16,16,4,R,0);
    A.poly([[6.4,18.4],[6,10],[10.6,3.4],[15.4,9.2],[16.4,9.2],[21.4,3.4],[26,10],[25.6,18.4],[16,19.8]],E,0);
    A.dome(3,[E],.8).dome(2,[R],.8).bump([[16,8],[16,19]],1.4,-1.6,[E]).bump([[10.6,4],[10.6,18]],2,.9,[E]).bump([[21.4,4],[21.4,18]],2,.9,[E]);
    A.line(8.6,8,10.6,5,0).line(10.6,5,13,8,0).line(19.2,8,21.4,5,0).line(21.4,5,23.6,8,0);
    A.line(7,18,25,18,1).pxs([[9,11],[9,12],[19,11]],6);return A.render();},
  // 真鯛的頭：結核剖面裡的上下顎，前面尖牙、後面圓圓的臼齒，還有眼眶和鱗片
  pagrus(fg,hi){const A=A32(),N=A.mat('#9A9C92',{tex:.12}),B=A.mat(fg,{tex:.05}),T=A.mat('#EFE6CE',{gloss:.5,hi:.8});
    A.ell(16,16,14.6,12.6,N,0).dome(4,[N],.6);
    A.poly([[4.4,17],[8,12],[13,7.6],[20,6],[26.6,8.6],[28.4,15],[26.6,22],[20,25.4],[13,24.8],[8,22.6],[5,20.4],[10,18.8]],B,0).dome(3.4,[B],.7);
    A.disk(16.4,12.2,2.7,N,0).bumpE(16.4,12.2,2.7,2.7,-1.4).bump([[20.4,8],[21.6,15],[20,23.4]],1,-1.2,[B]);
    A.line(5,18,14,18,0).line(5,19,14,19,0);
    A.pxs([[5,18],[6,18],[5,19],[7,19]],'#F6EED8');[8,10,12].forEach(x=>A.pxs([[x,18],[x+1,18]],'#EFE6CE').pxs([[x,19],[x+1,19]],'#CFC3A4'));
    for(let y=10;y<23;y+=2)for(let x=22+((y/2)%2);x<28;x+=2)if(A.matAt(x,y)===B)A.px(x,y,5).px(x+1,y+1,1);
    A.pxs([[12,9],[13,9],[9,13]],6);return A.render();},
  // 鬚鯨的頭（側面）：吻部窄長、往上拱，沒有牙齒；下頜骨是一根往下彎的長骨
  mystskull(fg,hi){const A=A32(),B=A.mat(fg,{tex:.1}),J=A.mat(hi,{tex:.07});
    A.poly([[1.4,19],[5,13.4],[11,9.4],[18,7.6],[24,6.8],[29,9],[30.6,14],[28.4,18.4],[23.6,18],[20,13.6],[14,12.6],[8,14.6],[3,19.6]],B,0);
    A.stroke([[1.8,21.6],[6,25],[12,26.8],[19,25.8],[24.6,22.4],[27.4,19.4]],2.8,J,0);
    A.dome(2.6,[B],.9).dome(1.3,[J],.8).bumpE(26,12,3,3,-1,[B]).pxs([[21,14],[22,14],[22,15]],0).line(4,16,17,9.4,5).line(8,14,18,11.4,1);return A.render();}
};

