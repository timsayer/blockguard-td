// A view of the current profile. Visitors get only the same public details
// as their friends board. Village landmarks have no effect on save slots.
const Village=(()=>{
 const stops=[[204,179,'Forge','forge'],[480,144,'Hero Hall','hall'],[740,174,'Theatre','archive'],
  [235,362,'Arena','arena'],[484,393,'Wardrobe','studio'],[718,358,'Research','lab']];
 function open(guest=null){
  const p=guest||publicProfile(),n=p.crystals,tall=n>=3,win=!!p.won;
  const places=stops.map(a=>a.slice());
  if(tall)places[5][2]='Wizard’s tower';
  const next=n===0?'Win a crystal to bring the lights home.':n<3?'The wizard returns at 3 crystals.':n<5?'At 5 crystals the castle grows.':n<8?'All eight lights will wake the harbour.':win?'Your banner flies over the castle.':'The Shadow King is waiting.';
  const links=places.map(([x,y,label,key])=>'<button class="vSign" style="left:'+x/9.6+'%;top:'+(y+5)/4.8+'%" data-walk="'+key+'">'+label+'</button>').join('');
  show(guest?p.name+'’s village':'My Kingdom','<div class="vPanel">'+
    '<div class="vScene"><canvas id="vTown" width="1536" height="768" tabindex="0" aria-label="Village. Tap the ground to walk or a building to enter. Use arrow keys to move."></canvas>'+(guest?'':links)+'</div>'+
    '<div class="vInfo"><b>✦ '+n+' / 8</b> '+(guest?'A visit to '+p.name+'’s village':next)+'</div>'+
    (guest?'<div class="flex"><button data-kc="hall" class="green">View heroes</button>'+btn('kingdom','My Kingdom')+'</div>':
     '<p class="small">Tap a place to walk in, or use a shortcut. <span id="vStatus"></span></p><div class="vFast">'+places.map(([,,name,key])=>'<button data-kc="'+key+'" class="blue">'+(key==='hall'?'Heroes & awards':key==='lab'?'Research':key==='archive'?'Chronicles':name)+'</button>').join('')+'</div><div class="row">'+btn('home','‹ Home')+btn('story','Story Mode','green')+'</div>')+'</div>','wide village');
  const root=dlg.querySelector('.vPanel'),c=$('vTown'),g=c.getContext('2d'),base=document.createElement('canvas');
  base.width=c.width;base.height=c.height;
  let a=base.getContext('2d');a.scale(1.6,1.6);a.lineJoin=a.lineCap='round';
  const rect=(x,y,w,h,k)=>{a.fillStyle=k;a.fillRect(x,y,w,h)};
  function dot(x,y,w,h,k){a.fillStyle=k;a.beginPath();a.ellipse(x,y,w,h,0,0,7);a.fill()}
  function poly(points,k,stroke,l=2){
   a.beginPath();for(const [x,y] of points)a.lineTo(x,y);a.closePath();
   a.fillStyle=k;a.fill();if(stroke){a.strokeStyle=stroke;a.lineWidth=l;a.stroke()}
  }
  function path(list,k,width){
   a.beginPath();for(const [x,y] of list)a.lineTo(x,y);
   a.strokeStyle=k;a.lineWidth=width;a.stroke()
  }
  function wash(top,bottom,y,h){
   const grad=a.createLinearGradient(0,y,0,y+h);grad.addColorStop(0,top);grad.addColorStop(1,bottom);return grad
  }
  let seed=1627;
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
  const ink='#352843',night='#243760',sand='#ffda86';
  rect(0,0,960,480,wash('#75defe','#0c69ad',0,480));
  for(let j=0;j<20;j++){
   const x=j*62-95,y=-48+rnd()*112,h=90,w=59+rnd()*80;
   poly([[x-w,y+h],[x-10,y],[x,y-2],[x+w,y+h]],'#5ba9bb');
   poly([[x-w,y+h],[x-10,y],[x,y-2],[x+7,y+47]],'#bbecdd');
   poly([[x-44,y+23],[x-10,y],[x,y-2],[x+39,y+25],[x+5,y+14],[x-5,y+29],[x-17,y+17]],'#f8ffed');
   dot(x,y+h,w,9,'#98f9ea')
  }
  for(let i=0;i<380;i++)rect(rnd()*960,rnd()*480,4+rnd()*40,2,'#bbfcff69');
  const isle=[[45,194],[103,152],[109,110],[245,62],[349,77],[435,43],[535,47],[610,77],[702,61],[845,90],[887,162],[869,207],[924,254],[910,311],[818,347],[804,394],[636,414],[589,443],[427,447],[354,419],[216,431],[102,377],[95,324],[37,286]];
  for(const [off,k,w] of [[27,'#9affeb',22],[24,'#ffeda2',14],[21,'#553e50',5],[14,'#9e5d4f',5],[6,'#de9957',6],[0,'#5b903e',5],[-5,'#c1ee62',6]]){
   poly(isle.map(([x,y])=>[x,y+off]),k,k,w)
  }
  poly(isle.map(([x,y])=>[480+(x-480)*.98,240+(y-240)*.97]),wash('#61bf54','#a7d745',40,350));
  for(let i=0;i<720;i++){
   const x=rnd()*840+60,y=rnd()*360+60;
   if(((x-480)/403)**2+((y-245)/171)**2>1)continue;
   dot(x,y,rnd()*11+3,3,i%2?'#558f463f':'#eff8694f');
   if(i%5===0){rect(x,y,2,6,'#458344');dot(x+1,y,3,3,['#fff7ce','#ffa84f','#ffe15f'][i%3])}
  }
  function tree(x,y,d,autumn=false){
   a.save();a.translate(x,y);a.scale(d,d);
   dot(1,0,22,7,'#25513f80');rect(-5,-27,10,26,'#693b36');
   for(let i=0;i<3;i++){
    const w=27-i*6,b=-11-i*15;
    poly([[-w,b],[0,b-37],[w,b],[5,b+4]],autumn?'#b65431':'#126748','#265547',2);
    poly([[-w,b],[-1,b-37],[w,b],[3,b-8]],autumn?'#ffb53d':'#2b9d52');
    poly([[-w,b],[-1,b-37],[-6,b-11]],autumn?'#ffe475':'#77d452')
   }
   a.restore()
  }
  for(let j=0;j<70;j++){
   const u=j/70*Math.PI*2,x=480+Math.cos(u)*393,y=241+Math.sin(u)*158;
   if(y<161||x<129||x>810&&y<288)tree(x,y,.48+rnd()*.9,j%4===0)
  }
  const roads=[[[115,255],[273,247],[398,258],[533,251],[619,235],[812,249]],...places.map(([x,y],i)=>[[x,y-8],[x+(i%2?-17:17),y<230?205:299],[x,250]])];
  for(const [w,k] of [[46,'#a8873c'],[42,'#f1bc63'],[33,sand]])
   for(const road of roads)path(road,k,w);
  for(const r of roads)for(let j=0;j<r.length-1;j++)for(let i=0;i<17;i++){
   const t=rnd(),x=r[j][0]*(1-t)+r[j+1][0]*t,y=r[j][1]*(1-t)+r[j+1][1]*t;
   dot(x+14-rnd()*28,y+12-rnd()*24,rnd()*7+3,3,i%2?'#fff5b297':'#bb7c464f')
  }
  for(let i=0;i<13;i++){
   rect(809+i*9,234,8,34,'#5c373a');rect(809+i*9,231,8,31,'#cf8245');rect(809+i*9,231,8,3,'#ffd482')
  }
  for(const x of [825,893])for(const y of [232,265]){rect(x,y-18,8,22,ink);dot(x+4,y-18,5,3,sand)}
  for(const [x,y] of [[124,322],[355,155],[595,156],[833,357],[352,390],[595,374]]){tree(x,y,.96);tree(x+28,y+13,.66,true)}
  function tower(x,y,w,h,light,shade,cap=true){
   const l=x-w/2,r=x+w/2,t=y-h;
   rect(l-3,t,w+6,h+2,ink);rect(l,t,w,h,'#f3d594');rect(x+6,t,w/2-6,h,'#bb8862');
   for(let i=0;i<h-10;i+=14)rect(l+3,t+i,9,5,'#ffffcb');
   rect(l-5,y-11,w+10,10,'#76514b');rect(l-5,y-11,w+10,3,'#fff6c7');
   if(cap){
    poly([[l-9,t+5],[x,t-w*.86],[r+9,t+5]],shade,ink,4);
    poly([[l-8,t+1],[x,t-w*.86],[x+6,t-5]],light);
    path([[l-7,t+3],[r+7,t+3]],'#ffd262',4);
    dot(x,t-w*.86,5,5,'#ffef79')
   }
   rect(x-6,t+12,12,19,night);dot(x,t+12,6,6,night);rect(x-3,t+12,6,14,'#ffc644')
  }
  function door(x,y,w,h){
   rect(x-w,y-h,w*2,h,ink);dot(x,y-h,w,w,ink);
   for(let j=1-w;j<w-3;j+=5)rect(x+j,y-h,4,h,'#ae5433');
   rect(x-w,y-h,w*2,4,'#fec756');dot(x+5,y-6,2,2,'#ffe47d')
  }
  function house(x,y,light,shade){
   rect(x-54,y-68,108,68,ink);rect(x-50,y-55,100,50,'#f5c27c');
   for(const j of [-48,-25,23,43])rect(x+j,y-54,6,53,'#8c463a');
   for(const j of [-40,30]){rect(x+j,y-37,10,17,ink);rect(x+j+2,y-35,6,12,'#ffde6a')}
   poly([[x-68,y-50],[x-40,y-93],[x+40,y-93],[x+68,y-50]],shade,ink,4);
   for(let j=0;j<3;j++){const z=x-39-j*8,t=y-91+j*12;poly([[z,t],[2*x-z,t],[2*x-z+7,t+9],[z-7,t+9]],light)}
   path([[x-40,y-94],[x+40,y-94]],'#ffe089',5);
   door(x,y-3,14,22)
  }
  for(const [x,y] of places)dot(x,y-3,84,19,'#16453072');
  // Ember's forge, the hall and the open-air playhouse.
  tower(245,125,25,58,'','',false);house(204,179,'#ff8743','#bb392e');
  dot(204,158,14,15,'#e1371e');rect(191,158,26,14,'#f64412');
  rect(139,161,24,17,'#725343');path([[130,154],[166,154]],night,11);
  for(let j of [-1,1])tower(480+58*j,142,36,win?75:56,'#3181e0','#2e399f');
  if(n>=5)for(let j of [-1,1])tower(480+28*j,100,30,54,'#55beff','#2651bf');
  tower(480,138,79,80,'#519efa','#29369e',false);
  for(let j=0;j<5;j++)rect(438+j*18,47,13,19,'#ffeacc');
  rect(441,66,78,6,'#805745');door(480,137,20,25);
  for(let j of [-1,1])rect(476+27*j,75,9,26,'#18428b');
  house(740,174,'#f53672','#941766');rect(695,125,90,43,'#351c47');
  for(let j of [1,-1])poly([[740+44*j,125],[740+1*j,125],[740+33*j,151],[740+23*j,166],[740+44*j,166]],'#e93051');
  poly([[740,130],[747,140],[758,141],[750,151],[750,161],[740,155],[730,161],[730,151],[722,141],[733,140]],'#ffdf58');
  // A ring of targets, a tailor's pavilion, then the travelling desk.
  dot(235,343,73,29,'#ad6238');dot(235,339,73,26,'#ffce88');
  for(const x of [178,203,268,293]){rect(x-4,303,8,31,'#823d37');dot(x,303,6,5,sand)}
  for(const x of [211,257]){
   rect(x-4,300,8,41,ink);
   for(let j=0;j<4;j++)dot(x,306,23-j*6,23-j*6,[ink,'#f14449','#fff1c6','#f14449'][j])
  }
  house(484,393,'#25c7b7','#117480');
  for(let j=0;j<7;j++)dot(430+18*j,343,10,12,j%2?'#fff5c6':'#1ec6c4');
  for(let j=0;j<5;j++)rect(428,361+j*6,22,6,['#ff7881','#fff3af','#38bfeb','#67378b','#dc4a87'][j]);
  if(tall){
   tower(718,358,64,66,'#b484f9','#6731b4');door(718,357,13,16);
   for(const x of [672,764])tower(x,358,26,31,'#eb9fff','#7346d8')
  }else{
   poly([[641,352],[712,267],[793,352]],'#6c4bb3',ink,4);
   poly([[642,350],[712,268],[687,347]],'#bd96ff');
   poly([[690,348],[712,280],[750,349]],ink)
  }
  rect(649,331,60,22,'#723b38');rect(646,329,66,7,'#ed9d51');
  for(let j=0;j<2;j++)poly([[678,328],[678,309],[654+48*j,304],[654+48*j,324]],'#fff9d5','#b78341',2);
  for(let j=0;j<8;j++){let x=333+j*42;rect(x-6,199,12,13,'#845b4a');dot(x,198,10,4,ink)}
  a=g;g.scale(1.6,1.6);
  const gems=Array.from({length:n},(_,i)=>Cinema.gem(i));
  const hero=Captain.portrait(p),small=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let x=476,y=266,tx=x,ty=y,key='',last=0,prev=-1,face=1;
  function visit(id){
   if(guest||id==='hall')return collection(guest);
   if(id==='forge')Captain.forge(p.avatar);
   if(id==='lab')Lab.open();
   if(id==='studio')Captain.studio();
   if(id==='archive')Chronicle.open(p.avatar);
   if(id==='arena')Lab.arena()
  }
  function goTo(X,Y,id=''){
   tx=Math.max(95,Math.min(815,X));ty=Math.max(137,Math.min(396,Y));key=id;
   if(small){x=tx;y=ty}
  }
  root.onclick=e=>{
   const b=e.target.closest('button');
   if(b?.dataset.kc)return visit(b.dataset.kc);
   const box=c.getBoundingClientRect(),mx=(e.clientX-box.left)*960/box.width,my=(e.clientY-box.top)*480/box.height;
   if(!b?.dataset.walk&&e.target!==c)return;
   const stop=places.find(([X,Y,,id])=>b?.dataset.walk===id||e.target===c&&Math.abs(X-mx)<76&&my>=Y-100&&my<Y+19);
   if(stop&&!guest)goTo(stop[0],stop[1]+5,stop[3]);else goTo(mx,my)
  };
  c.onkeydown=e=>{
   if(e.key==='Enter'&&!guest){
    const site=places.find(([X,Y])=>Math.hypot(X-x,Y-y)<95);
    if(site)visit(site[3])
   }
   if(!e.key.startsWith('Arrow'))return;
   e.preventDefault();
   goTo(tx+({ArrowLeft:-31,ArrowRight:31}[e.key]||0),ty+({ArrowUp:-31,ArrowDown:31}[e.key]||0))
  };
  function draw(time){
   if(!root.isConnected||!dlg.open)return;
   requestAnimationFrame(draw);
   if(time-last<33)return;
   const dt=Math.min(.1,(time-last)/1000);last=time;
   const t=small?0:time/1000,sin=Math.sin;
   if(!guest&&Math.floor(time/1000)!==prev){prev=Math.floor(time/1000);$('vStatus').textContent=Lab.status()}
   g.drawImage(base,0,0,960,480);
   if(n<8)rect(0,0,960,480,'rgba(26,23,90,'+(.11*(1-n/8))+')');
   for(let i=0;i<8;i++){
    const dx=333+42*i,dy=182+sin(t*2+i)*4;
    dot(dx,dy,11,13,i<n?'#fff3919c':'#13294d73');
    if(i<n)g.drawImage(gems[i],dx-16,dy-17,32,32)
   }
   for(let i=0;i<5;i++)dot(244+sin(t+i)*6,55-((t*17+i*9)%46),6+i,7+i,'#fff2de77');
   for(let i=0;i<5;i++)dot(197+i*3,164,5,8+sin(10*t+i)*4,i%2?'#ffbe13':'#fff775');
   const sail=guest?0:player.signal;
   const yy=227+3*sin(2*t);
   poly([[882,yy],[950,yy],[934,yy+14],[893,yy+14]],'#794037',ink);
   rect(915,yy-59,4,59,ink);
   poly([[913,yy-54],[883,yy-6],[913,yy-6]],sail===1?'#ff5674':'#fff8df');
   poly([[920,yy-47],[920,yy-6],[949,yy-6]],'#ffd463');
   if(sail===2||n===8)for(const dx of [134,387,585,816]){
    rect(dx-3,209,6,21,'#724034');dot(dx,209,15,15,'#fff67052');dot(dx,209,6,8+sin(6*t),'#ffed67')
   }
   rect(478,13,4,42,ink);
   poly([[481,14],[511,12+3*sin(3*t)],[501,23],[512,33+3*sin(3*t)],[481,33]],win?'#ffb422':'#e42e4a',ink);
   if(win)dot(493,23,5,5,'#fffcd5');
   for(let j=0;j<6;j++){
    const cx=places[j][0]+(j%2?78:-78)+sin(t*.8+j)*13,cy=places[j][1]-6;
    dot(cx,cy,17,6,'#27334270');g.drawImage(figure(j),cx-23,cy-41+sin(4*t+j)*2,46,46)
   }
   const dist=Math.hypot(tx-x,ty-y),speed=Math.min(dist,dt*660);
   if(dist>1){
    if(tx!==x)face=Math.sign(tx-x);
    x+=(tx-x)*speed/dist;y+=(ty-y)*speed/dist;
    dot(tx,ty,12,6,'#ffffff94')
   }else if(key){const stop=key;key='';sound(580,.17);return visit(stop)}
   const step=dist>1?sin(24*t):0;
   dot(x,y,23,7,'#192c5477');
   g.save();g.translate(x,y);g.scale(face,1);
   for(let dir of [1,-1])rect(dir*8-4,-13+dir*4*step,9,13,ink);
   rect(-14,-26,28,17,'#184594');rect(-14,-13,28,5,'#ffcd44');
   g.drawImage(hero,-23,-68-Math.abs(step)*3,46,46);
   poly([[-9,-82],[9,-82],[0,-72]],'#ffeb52',ink,2);g.restore()
  }
  requestAnimationFrame(draw)
 }
 return {open}
})();
