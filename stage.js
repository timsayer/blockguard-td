// Articulated cast on three scenery planes. All geometry is in stage coordinates.
const Stage=(()=>{
 const {sin,cos,PI}=Math;
 const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
 const midnight=new Set(['night','eyes','king','rift','glass','whisper','storm','theft','scatter','march','flee','bridge']);
 function paint(c,shot,p,t,tools){
  const {action:a,hero:h,friend:b,world:m,sequence:q=0}=shot[5];
  const {rect,poly,oval,glint,halo,portal,jewel,block,burst,bat,scenery,light}=tools;
  const [sky,land,front]=scenery(m);
  const col=light[m],dark=midnight.has(a),w=ease(p),beat=sin(t*3);
  const moving=(x,y,r,fn)=>{c.save();c.translate(x,y);c.rotate(r);fn();c.restore()};
  function actor(id,x,y,size,turn=false,run=0,reach=0){
   const colour=tones[id]||['#4592bc','#ffb644','#b33a75','#439ab5'][id-9]||'#533985';
   const step=sin(t*11+id),up=run*Math.abs(step)*.055;
   oval(x,y,size*.27,size*.046,'#0a113b66');
   if(id===8){c.drawImage(Cinema.boss(8),x-size*.5,y-size*.98+beat*3,size,size);return}
   c.save();c.translate(x,y);c.scale((turn?-1:1)*size/100,size/100);
   c.translate(0,-up*100);
   for(const d of [-1,1])moving(8*d,-20,-d*step*run*.78,()=>{
    block(-6,0,12,19,'#233057',4);block(-6,14,16,7,'#362541',3);rect(-5,15,14,2,colour)
   });
   c.rotate(.13*run);poly([-16,-46,-19-run*23,-16+beat*3,7,-13,12,-45],'#4a214c');
   block(-16,-45,34,27,colour,7);block(-17,-24,36,6,'#422743',5);
   rect(2,-24,8,6,'#ffc537');rect(5,-42,5,13,'#ffffffaf');
   for(const d of [-1,1])moving(d*18,-39,d*step*run*.94-(d>0?reach:0),()=>{
    block(-5,0,11,15,colour,3);block(-5,14,12,9,'#273050',4);rect(-5,13,12,3,'#ffcc56')
   });
   moving(0,-41,run*step*.065+beat*.025,()=>{
    if(id<6)c.drawImage(figure(id),0,0,256,163,-51,-63,100,64);
    else{
     block(-22,-38,47,37,colour,13);rect(-18,-30,41,26,'#ec9c67');
     block(-23,-40,48,12,id===10?'#ab3d1e':'#302c49',10);rect(-16,-32,12,9,'#392738');
     for(const j of [-7,14]){rect(j,-22,6,9,'#1b1d31');rect(j,-22,3,3,'white')}
     rect(1,-10,9,2,'#813931');
     if(id===9)block(-23,-46,49,7,'#ffcb5c',11)
    }
   });
   c.restore()
  }
  // A storybook close-up. The lit side of the mask and each fold of the
  // mantle move independently from the crown, which lifts in the last scene.
  function king(x,y,scale,lift=0){
   moving(x,y+beat*3,0,()=>{
    c.scale(scale,scale);
    const both=draw=>{for(const d of [-1,1]){c.save();c.scale(d,1);draw(d);c.restore()}};
    halo(0,-43,286,'#c03ddf','ad');
    both(d=>{
     for(let j=0;j<7;j++){
      const f=sin(2*t+j*.9+d),v=47+j*15;
      poly([20,48,112,60,v*2+48+f*21,-51+23*j,179+f*17,127,240+f*26,238,0,221],j%2?'#451c71':'#2b1559')
     }
     poly([0,117,85,17,193,-16,159,60,227,166,160,138,200,233,0,245],'#120f30',5);
     poly([4,105,90,44,174,7,109,96,175,170,67,126,131,205,8,157],d>0?'#421771':'#7732a6');
     poly([0,110,134,37,115,62,0,118],'#ffb345')
    });
    moving(0,0,.044*sin(t*.82),()=>{
     poly([-93,-65,0,-133,93,-65,107,42,0,117,-107,42],'#140e32',6);
     both(d=>{
      poly([0,-100,86,-67,96,25,65,66,0,109,0,18],d>0?'#21123f':'#341a5b');
      poly([14,35,84,4,73,43,38,76,8,88,37,55],d>0?'#472271':'#6e3696');
      poly([0,88,82,26,75,53,0,110],'#0e0926');
      poly([0,-7,94,-45,83,-1,26,24,0,24],'#070525');
      halo(41,-3,66+beat*9,'#f20d98','9f');
      poly([13,3,76,-21,57,6,19,14],'#fa297e');
      poly([18,5,65,-12,51,5,22,10],'#fff7da');rect(38,-4,5,12,'#431047');
      poly([0,-45,103,-84,94,-43,0,0],d>0?'#653768':'#a16780');
      poly([0,-15,96,-53,87,-41,0,0],'#ffbc51')
     });
     poly([0,-21,13,7,0,39,-13,7],'#b160ab');poly([0,-21,0,39,-13,7],'#f3aaf5')
    });
    jewel(6,0,144,73+beat*4);
    moving(0,-lift*247,-lift*.43,()=>{
     both(d=>{
      poly([0,-186,38,-101,75,-143,80,-87,129,-129,96,-55,0,-10],d>0?'#ce6b37':'#ffb337',5);
      poly([0,-184,0,-10,33,-62,23,-108],'#ffe272');
      poly([0,-37,95,-74,100,-54,0,-12],'#ffda52');
      poly([6,-40,99,-75,94,-65,6,-30],'#fff6ad');
      poly([76,-140,76,-83,50,-68],'#ffdf66')
     });
     jewel(6,0,-69,76+beat*3);glint(-16,-81,9+beat*5,'white')
    })
   })
  }
  function bolts(x,y,dx,dy,k){
   c.beginPath();c.moveTo(x,y);
   for(let j=1;j<14;j++)c.lineTo(x+(dx-x)*j/14+17*sin(j*321+t*5),y+(dy-y)*j/14+10*cos(t*5+j*4));
   c.lineTo(dx,dy);c.lineJoin='round';c.strokeStyle=k;c.lineWidth=12;c.stroke();c.strokeStyle='white';c.lineWidth=3;c.stroke()
  }
  function boat(x,y){
   moving(x,y,.045*sin(t*2),()=>{
    block(-83,-21,166,21,'#814333',9);block(-65,-1,132,9,'#53234b');
    block(1,-119,6,102,'#a45231',3);poly([11,-115,65,-33,11,-33],'#fff4cd',3);
    poly([-6,-104,-12,-33,-70,-33],'#e74349',3);
    rect(-48,-58,32,5,'#ffcd55');halo(-68,-34,39,'#ffcf38');rect(-74,-44,12,17,'#fffec1')
   })
  }
  function river(){
   rect(-55,318,1080,160,'#155c96');rect(-55,318,1080,15,'#3ebcd7');
   for(let j=0;j<92;j++)rect((j*181+t*(10+j%19))%1090-67,337+j*31%110+4*sin(t+j),18+j%70,3+j%4,j%2?'#4fddff80':'#10328266')
  }
  function dragon(x,y){
   moving(x,y,.13*sin(t*2),()=>{
    for(let j=0;j<18;j++)block(-j*13,13*sin(j*.4+t*3),20,34-j*1.65,j%2?'#076c83':'#18a692',6);
    moving(-68,9,.9*sin(t*4),()=>{
     poly([0,0,-40,-106,-155,-150,-112,-76,-106,-34,-40,-23],'#0a4c70',4);
     poly([-6,-7,-53,-91,-137,-134,-72,-46],'#48dec4');poly([-21,-21,-117,-72,-100,-41],'#2986b0')
    });
    block(-12,-32,65,51,'#46daba',24);block(24,-6,48,28,'#8befc2',12);
    block(-15,-54,14,26,'#ffce55',8);rect(20,-22,14,13,'#142448');rect(21,-21,6,6,'white');rect(57,0,8,6,'#123652')
   })
  }
  // The six objects from the archive return as clues in the films.
  function clue(k){
   actor(h,204,405,267,false,0,1.32);
   halo(573,240,214,tones[k]);sparks(573,240,tones[k],165);
   moving(573,232+beat*9,.08*sin(t)+.2*(w-.5),()=>{
    if(k===0){
     c.rotate(.53);block(-12,-15,24,155,'#d57642',7);
     oval(0,-60,50,73,'#df7a43');oval(0,-64,46,69,'#ffca74');oval(0,-65,36,55,'#a4482c');
     halo(0,-73,82,'#ff9e2a');poly([-27,-56,-28,-93,-10,-80,8,-137,30,-70,8,-41,-16,-42],'#ffda46');oval(0,-67,13,23,'#ffffcb')
    }else if(k===1){
     for(let j=0;j<(q===14?1:2);j++)moving(q===14?0:160*j-80,0,j?.22:-.19,()=>{
      block(-44,-63,88,125,'#ca173c',14);block(-65,-18,48,59,'#fa3454',9);
      block(-46,51,95,36,'#fffbe4',14);rect(-44,32,88,9,'#ff9494');
      for(let i=0;i<4;i++)rect(-27+i*18,-28+10*(i%2),9,13,'#ffe4a6')
     })
    }else if(k===2){
     for(const d of [-1,1]){
      moving(59*d,0,.038*sin(41*t),()=>block(-14,-128,28,157,'#b8eafa',12));
      for(let j=0;j<3;j++){c.strokeStyle='#ffeea0';c.lineWidth=6;c.beginPath();c.arc(0,-75,85+j*26+beat*10,Math.PI*(d<0?.91:-.09),Math.PI*(d<0?1.09:.09));c.stroke()}
     }
     block(-73,0,146,31,'#77c6e1',12);block(-16,30,32,112,'#f39837',12);poly([27,-72,73,-84,47,-65,67,-66,48,-49],'#220e46')
    }else if(k===3){
     const gap=16+56*(1-w);
     for(const d of [-1,1]){
      c.save();c.scale(d,1);c.translate(gap,0);
      poly([2,0,81,-128,122,-115,70,38],'#ca2154',4);
      poly([0,-68,61,-50,96,6,86,71,54,105,0,126,11,78,-7,59,12,4,-8,-15],'#87bfd6',5);
      poly([0,-68,61,-50,96,6,70,0,49,-38,5,-47],'#fff8c9');c.restore()
     }
     bolts(-30,-141,18,128,'#ffab26')
    }else if(k===4){
     block(-146,-103,292,209,'#ffdaa0',10);
     for(const d of [-1,1])block(d*142-12,-114,25,227,'#be8042',9);
     for(let j=0;j<24*w;j++)rect(-121+j*10,54*sin(j*.31),8,8,'#a95139');
     for(let j=0;j<7;j++){let x=j*37-105;rect(x,-24+54*sin(j*1.15),6,23,'#91422e');poly([x-12,0,x+4,-30,x+17,0].map((v,k)=>k%2?v-16+54*sin(j*1.15):v),'#157a53')}
    }else{
     poly([-34,-112,34,-112,34,-52,82,-11,82,105,60,124,-60,124,-82,105,-82,-11,-34,-52],'#72dacf83',7);
     block(-42,-130,84,28,'#92f8e3',11);rect(-71,2,142,101,'#452753');rect(-65,-4,128,10,'#eb60b4');
     for(let j=0;j<11;j++){const u=(p+j*.19)%1;glint(sin(t*2+j)*39,86-u*196,11*(1-u),j%2?'#ffe35b':'#ff58ce')}
     rect(-59,15,11,73,'#ffffff9d')
    }
   })
  }
  function clock(){
   moving(515,201,0,()=>{
    for(const [r,k] of [[133,'#382651'],[121,'#fba939'],[112,'#fff2aa'],[103,'#1d204e']])oval(0,0,r,r,k);
    for(let i=0;i<12;i++)moving(0,0,i*PI/6,()=>rect(-4,-94,8,16,'#ffcc45'));
    for(const i of [1,5])moving(0,0,p*i*PI,()=>rect(-5,-46-i*8,10,53+i*8,'#85fdff'));
    jewel(7,0,0,42)
   })
  }
  function sparks(x,y,k,dist){
   for(let j=0;j<52;j++){
    const v=(j*.713+p*2)%1;
    glint(x+dist*cos(j*9)*v,y+dist*sin(j*9)*v+v*v*50,9*(1-v),j%3?k:'white')
   }
  }
  c.save();
  const zoom=1+(.04+.08*w)*(q%2?-1:1)+.13*(q%2);
  c.translate(480,225);c.scale(zoom,zoom);c.translate(-480,-225);
  c.drawImage(sky,-75+24*w,0);c.drawImage(land,-100+80*w,0);
  if(dark)rect(-40,0,1040,460,'#110e3b9a');
  if(['river','dragon','bridge','ice','dawn'].includes(a))river();
  else c.drawImage(front,-112+107*w,0);
  if(dark)rect(0,0,960,460,'#15052866');
  switch(a){
   case 'whisper':{
    // Orin sees a single eye in the glass. Only the hand reaches through.
    const touch=q===10?ease(p*1.8):q===12?1:0,x=601,y=158+beat*4;
    rect(0,0,960,460,'#1a052685');
    halo(591,209,293,'#bd46ff','7d');
    const rim=[433,78,600,21,766,78,766,392,433,392];
    poly(rim,'#f8b555',5);
    poly([444,86,600,34,755,86,755,380,444,380],'#140b32');
    for(const d of [-1,1]){
     for(let j=0;j<38;j++){
      const a=j/37,r=12-a*7;
      oval(x+d*(63+37*sin(7*a+t*1.9)),351-256*a,r,r,'#6f43ad')
     }
     for(let j=0;j<7;j++)oval(x+162*d,93+j*46,4,5,'#50ffef')
    }
    halo(x,y,125,'#1cffe1','85');
    for(const [r,col] of [[106,'#80ffe1'],[98,'#131135']]){
     c.fillStyle=col;c.beginPath();c.moveTo(x-r,y);
     for(const d of [1,-1])c.quadraticCurveTo(x,y-d*r*.81,x+r*d,y);
     c.fill()
    }
    oval(x-22+beat*6,y,23,34,'#36f4da');
    oval(x-22+beat*6,y,7,32,'#0b0832');
    oval(x-30+beat*6,y-14,6,7,'#ffffff');
    const palm=542-75*touch;
    if(q===10||q===12){
     halo(palm,281,83,'#62ffeb');
     rect(palm-19,261,43,44,'#54e4f6');
     for(let j=0;j<4;j++)rect(palm-19+j*11,227+Math.abs(j-1)*6,9,38,'#9dfff7');
     poly([palm-14,280,palm-39,260,palm-44,269,palm-16,301],'#99fff3')
    }
    actor(9,285+66*touch,402,294,false,0,.4+1.36*touch);
    if(touch>.83)halo(456,275,68+beat*12,'#d0fff9');
    if(q===12)poly([273,149,252,80,316,119,351,50,386,119,450,80,429,149],'#ffbc45',4);
    break
   }
   case 'clue':clue(shot[5].subject);break;
   case 'dawn':case 'sky':case 'scatter':case 'theft':{
    const take=a==='theft',drop=a==='scatter',sun=a==='sky';
    if(take||drop){
     portal(480,177,131+beat*8);
     king(480,258,take?.6+.46*w:.68)
    }else{boat(110+680*p,372+4*beat);halo(500,245,244,'#ffdb74','8f')}
    for(let j=0;j<8;j++){
     const x=143+j*96,y=202-104*sin(j*PI/7)+12*sin(t+j);
     const n=ease((p-.05*j)*1.65),r=take?n:drop?1-n:0;
     const X=x*(1-r)+r*480,Y=y*(1-r)+r*170+(drop?260*n:0);
     if(sun||drop)poly([X-8,Y,X+9,Y,X+38,438,X-36,438],light[j]+'59');
     jewel(j,X,Y,65-39*r)
    }
    if(!take&&!drop){actor(h,153,426,163);actor(b,815,426,159,true)}
    break
   }
   case 'dragon':
    boat(100+694*p,374+beat*5);dragon(-55+1210*p,172+36*sin(t*2));actor(0,153,426,157);break;
   case 'river':
    boat(210+560*p,387+6*beat);
    block(0,383,204,90,'#4b3057');actor(h,139,383,204,false,0,1+beat*.4);
    for(let j=0;j<9;j++)halo(233+j*64,338+7*sin(j+t),24,light[j]);break;
   case 'night':case 'eyes':case 'king':{
    rect(-25,0,1020,460,'#080925ed');
    for(let j=0;j<35;j++)block(10+(j*109)%970,j%2?0:355+j%66,51,j%2?j%140:132,'#1d1739');
    const r=ease(p*2.6);
    if(a==='night'){
     moving(480,59,.29*sin(t*2),()=>{
      block(-15,-40,30,115,'#7a4562');block(-73,55,146,117,'#b56631');block(-104,143,208,38,'#eead48');
      block(-14,177,32,32,'#ffce47');halo(0,199,119,'#ffae22')
     });
     actor(h,233,435,258,false,0,.56)
    }else if(a==='eyes'){
     for(const d of [-1,1]){
      const x=480+d*122;halo(x,222,158*r+2,'#e11777','9a');
      moving(x,218,-d*.23,()=>{rect(-80,-23*r,160,46*r,'#fb1664');rect(-43,-15*r,86,30*r,'#fff2a1');rect(-8,-15*r,16,30*r,'#260637')})
     }
     jewel(6,480,95,62+beat*6)
    }else{portal(480,228,201);king(480,230,.85+.32*w,q===31?ease(p*1.5):0)}
    break
   }
   case 'rift':case 'storm':case 'flash':{
    const crack=a==='rift';
    for(let j=0;j<64;j++)rect((j*177-t*80)%1100,((j*129+t*324)%520)-30,3,22,'#ffffff4a');
    if(crack){
     portal(492,183,30+172*w);
     const y=300-158*w;
     block(392,y,203,225,'#412360',40);
     for(let j=0;j<4;j++)block(379+57*j,y-40-49*sin(j),51,145,'#27133f',18);
     block(557,y+44,85,53,'#7540ab');jewel(6,478,y+87,67)
    }else{
     const x=a==='flash'?182+604*w:664;
     actor(h,a==='flash'?x:250,400,211,false,a==='flash'?1:0,1.25);
     bolts(x,0,x+52,300,'#b662e1');sparks(x+52,300,'#ffe265',125)
    }
    break
   }
   case 'bridge':case 'ice':{
    boat(678-340*p,403+beat*4);
    for(let j=0;j<18;j++){
     const x=57*j-18,breaks=j>=5&&j<=13,fall=ease((p-.033*j)*2);
     const y=270+(a==='ice'?200*(1-ease((p-.028*j)*3)):breaks?fall*252:0);
     moving(x,y,breaks&&a==='bridge'?fall*j:0,()=>block(0,0,54,24,a==='ice'?'#78edff':'#8e494b',10));
     if(a==='ice')glint(x,y-8,7+4*sin(t*4+j))
    }
    actor(h,167,260,157,false,0,1.4);actor(b,806,260,136,true);
    if(a==='ice')bolts(211,184,240+w*580,253,'#31bfff');
    break
   }
   case 'march':case 'flee':{
    for(let j=0;j<14;j++){
     const x=1000-((j*123+t*97)%1450);
     c.drawImage(figure(j%3?'grunt':'tank'),x,(j%2?220:186)+9*sin(8*t+j),152,152)
    }
    actor(h,835-655*p,421,213,true,1);
    actor(b,1012-681*p,406,194,true,1);
    break
   }
   case 'glass':{
    portal(520,206,164);
    c.save();c.translate(520,212);c.rotate(-.075);
    poly([-123,-142,62,-167,141,-70,120,136,-59,174,-138,94],'#260e49',6);
    const v=h===8?8:shot[5].subject===0||shot[5].subject===6&&q===8?10:shot[5].subject===7&&q===7?12:8;
    if(v===8)king(0,4,.61+.07*w);else actor(v,0,140,259+22*w);poly([-114,-135,50,-153,-112,41],'#fff7ff47');c.restore();
    for(let j=0;j<9;j++)bat((120*j+t*53)%1080-60,123+109*sin(j+t),.4,j);
    actor(h===8?b:h,198,430,268);break
   }
   case 'forge':{
    rect(0,0,960,460,'#240c2c9c');block(337,287,285,117,'#233452',25);
    block(318,263,316,37,'#626a95',22);
    actor(h,225,403,265,false,0,.93);
    const thud=Math.abs(sin(3*t)),y=231-105*thud;
    moving(568,y,.38*thud,()=>{block(-51,-22,94,46,'#b0b7c9');block(43,-13,151,17,'#bd593d')});
    halo(472,251,143,'#ff7026');rect(395,245,165,13,'#ffed7a');sparks(466,230,'#ffba4d',164);break
   }
   case 'meet':actor(h,270+90*w,423,303,false,0,.6+.3*beat);actor(b,700,421,274,true);break;
   case 'table':case 'call':{
    if(shot[5].subject===7){actor(9,480,382,291,false,0,1);for(let j=0;j<8;j++)jewel(j,143+j*96,185-89*sin(j*PI/7),59);break}
    for(let k=0;k<6;k++)actor(k,145+132*k,315+35*Math.abs(k-2.5),k===h?195:157,k>2,0,k===h?.8:0);
    poly([201,303,749,303,922,468,32,468],'#704035',7);
    poly([302,313,672,313,772,420,182,420],'#ffcf8d',4);
    for(let j=0;j<8;j++)jewel(j,472+164*cos(j*PI/4),362+31*sin(j*PI/4),38);
    block(403,358,164,106,'#482c57',12);block(392,354,188,14,'#ffe265');
    c.drawImage(Captain.portrait({look:Captain.look(),levels:player.xp.map(rank)}),437,345,92,92);break
   }
   case 'break':{
    const scale=291-130*w;
    c.save();c.globalAlpha=1-.95*w;c.drawImage(Cinema.boss(m),480-scale/2,217-scale/2,scale,scale);c.restore();
    for(let j=0;j<50;j++){
     const d=ease((p-j*.005)*1.45);
     block(460+cos(j)*d*341,174+sin(j)*d*200+210*d*d,19,19,col,5)
    }
    actor(h,210,405,184);actor(b,765,405,183,true);jewel(m,480,218,10+145*w);break
   }
   case 'clock':clock();actor(h,179,395,234);actor(b,780,395,230,true);break;
   case 'bloom':{
    for(let j=0;j<28;j++){
     const x=(j*83)%970,y=412-((j*153)%79)-ease(p*2-j%5*.16)*(j%6*23+27);
     rect(x-4,y,8,424-y,'#138068');
     for(let k=0;k<5;k++)oval(x+14*cos(k*1.257),y+14*sin(k*1.257),12,12,j%2?'#ff96ba':'#ffdd8e');
     oval(x,y,9,9,'#ffffe9')
    }
    actor(h,488,411,268);break
   }
   default:{
    actor(h,220,414,232,false,0,1);actor(b,748,410,206,true);
    const X=a==='catch'?480:312+358*w,Y=229-83*sin(PI*w);
    burst(X,Y,col);sparks(X,Y,col,174);jewel(m,X,Y,a==='catch'?149+15*beat:100)
   }
  }
  for(let j=0;j<34;j++)glint((j*137+t*12)%970,423-(j*113+t*24)%387,1.5+2*Math.abs(sin(t+j)),j%2?'#fff5b5':'#ffffff89');
  c.restore();
  const edge=c.createRadialGradient(480,210,152,480,210,541);
  edge.addColorStop(0,'#08113100');edge.addColorStop(1,'#07051e9c');rect(0,0,960,460,edge)
 }
 return {paint,midnight}
})();

// Score follows the current shot rather than a wall clock. Resume, back,
// document visibility and Skip all stop the old voice and instrument bus.
const Soundtrack=(()=>{
 const speech=globalThis.speechSynthesis;
 const available=!!(globalThis.AudioContext||(speech&&globalThis.SpeechSynthesisUtterance));
 try{speech?.getVoices()}catch{}
 function create(button,captain){
  let voice=null,bus=null,fail=false,at=-1;
  const label=()=>{button.textContent=!available||fail?'Subtitles':db.voices===false?'Voice off':'Voice on';
   button.disabled=!available;button.title='Toggle narration';button.setAttribute('aria-pressed',String(available&&!fail&&db.voices!==false))};
  function stop(){
   at=-1;
   if(voice){const old=voice;voice=null;if(old.cancel)old.cancel();else try{speech.cancel()}catch{}}
   if(bus){bus.disconnect();bus=null}
  }
  function speak(shot){
   label();
   if(!available||db.voices===false)return;
   const bundle=Dialogue.play(shot[1],shot[2],captain,()=>{if(voice===bundle)voice=null},()=>{
    if(voice===bundle){voice=null;fallback(shot)}
   });
   if(bundle){fail=false;voice=bundle;label();return}
   fallback(shot)
  }
  function fallback(shot){
   try{
    const who=shot[1],guests=['Keeper','Shadow King','Dream King','Reflection','The Whisper'],list=speech.getVoices().filter(v=>v.localService&&/^en\b/i.test(v.lang)).sort((a,b)=>Number(b.lang==='en-GB')-Number(a.lang==='en-GB'));
    // Never read a child's chosen username or a private team name to a voice service.
    let line=shot[2];
    if(captain!=='Captain'&&/^[a-zA-Z0-9]{1,10}$/.test(captain))
     line=line.replace(new RegExp('\\b(?:Captain )?'+captain+'\\b(?=[,.!])','g'),'Captain');
    if(!list.length){fail=true;label();return}
    const u=new SpeechSynthesisUtterance(line);
    const n=Math.max(0,[...guests,...heroes].indexOf(who));
    if(list.length)u.voice=list[n%list.length];
    u.lang=u.voice?.lang||'en-GB';
    u.rate=who==='Shadow King'?.83:who==='Keeper'?.93:.99;
    u.pitch=[.92,.6,.65,.74,1.12,1.19,.87,1.23,.97,.85][n]||1;
    u.onend=()=>{if(voice===u)voice=null};
    u.onerror=()=>{if(voice!==u)return;voice=null;fail=true;label()};
    fail=false;voice=u;speech.speak(u);label()
   }catch{voice=null;fail=true;label()}
  }
  function note(freq,duration,gain,shape,end=freq){
   if(!ac||ac.state!=='running')return;
   if(!bus){bus=ac.createGain();bus.connect(ac.destination)}
   const osc=ac.createOscillator(),env=ac.createGain(),now=ac.currentTime;
   osc.type=shape;osc.frequency.setValueAtTime(freq,now);osc.frequency.exponentialRampToValueAtTime(end,now+duration);
   env.gain.setValueAtTime(.0001,now);env.gain.exponentialRampToValueAtTime(gain,now+.04);env.gain.exponentialRampToValueAtTime(.0001,now+duration);
   osc.connect(env);env.connect(bus);osc.start();osc.stop(now+duration+.01)
  }
  function tick(shot,time){
   if(!db.sound||!shot[5])return;
   const a=shot[5].action,i=Math.floor(time/.57);if(at===i)return;at=i;
   const danger=Stage.midnight.has(a),theme=danger?[110,0,116.54,0,164.81,146.83,116.54,0]:[293.66,440,587.33,659.25,587.33,440,369.99,440];
   if(i%4===0)note(danger?55:73.42,2.6,.047,'triangle');
   if(theme[i%8])note(theme[i%8],1.3,.026,'sine');
   if(danger&&i%4<2)note(105,.35,.075,'sine',35);
   if(['rift','storm','theft','bridge','break'].includes(a)&&i===4)note(156,1.7,.038,'sawtooth',24);
   if(a==='forge'&&i%2===0)note(880,.42,.028,'triangle',720);
   if(['catch','ice','bloom'].includes(a)&&i%3===1)note(880+i*26,.88,.023,'sine')
  }
  return {stop,speak,tick,label,speaking:()=>!!voice}
 }
 return {create}
})();
