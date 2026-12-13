// The illustrated journey is generated once per route state. DOM controls
// above the drawing keep every kingdom accessible by touch or keyboard.
(() => {
'use strict';
const stops=[[158,546],[488,534],[826,555],[834,339],[506,318],[166,336],[164,118],[485,128],[823,124]];
const shades=[
 ['#80df33','#3fbb45','#1e866c','#ffe287','#2169d3','#55fe8d'],
 ['#feffff','#b2eeff','#588edb','#85dcf6','#2ba4da','#56e6ff'],
 ['#785c70','#573d58','#281f41','#fe762c','#f04922','#ff7849'],
 ['#ffdd73','#fcaa48','#ce6229','#ffd79b','#bf4130','#ffbe36'],
 ['#ffb4ce','#e86eba','#7c4880','#ffd897','#c92f5c','#ff8cc3'],
 ['#a2d92f','#39995a','#14685b','#acd5ae','#f99817','#b9f656'],
 ['#9466c1','#6845a6','#343476','#73afb7','#76377d','#c99afe'],
 ['#e8bc69','#b27150','#834a45','#ffc463','#b45333','#ffe774'],
 ['#78438d','#472455','#241433','#fc3a99','#4f225e','#ff60ae']
];
let mapArt,oldState='';
function illustrate(canvas,states) {
 const state=states.join('');
 const c=canvas.getContext('2d');
 if(mapArt&&oldState===state){c.drawImage(mapArt,0,0);return}
 let seed=778;
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 c.scale(2,2);
 const pt=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)};
 const line=(a,col,w=3)=>{c.beginPath();a.forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](x,y));c.strokeStyle=col;c.lineWidth=w;c.stroke()};
 const poly=(a,col)=>{c.beginPath();a.forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](x,y));c.fillStyle=col;c.fill()};
 const dot=(x,y,z,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,z,0,Math.PI*2);c.fill()};
 const glow=(x,y,z,col)=>{let g=c.createRadialGradient(x,y,0,x,y,z);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');pt(x-z,y-z,2*z,2*z,g)};
 const ink='#232046',gold='#ffce45',white='#fffde3';
 let sea=c.createLinearGradient(0,0,0,690);
 ['#194889','#177bae','#0b95c6','#06aebf','#097fb4'].forEach((v,i)=>sea.addColorStop(i*.25,v));
 pt(0,0,1000,690,sea);
 for(let j=0;j<380;j++){
  const x=r()*1000,y=r()*690;
  for(let v=-2;v<=2;v++)pt(x-15+r()*10+v*v*4,y+v*5,26+r()*26,5,r()>.5?'#064c9a14':'#aafaff0e');
 }
 for(let [i,[x,y]] of stops.entries()){
  c.save();c.translate(x,y);c.scale(1,.68);glow(0,0,200,i===8?'#3e1363f0':'#4cfbdddf');c.restore()
 }
 for(let i=0;i<470;i++){
  const x=r()*1000,y=r()*690;
  if(r()>.74)line([[x-9,y+2],[x-4,y-1],[x,y+2],[x+4,y-1],[x+9,y+2]],'#b7fbffa6',2.5);
  else pt(x,y,4+r()*16,2+r(),r()>.5?'#c4ffff4d':'#1964bc47')
 }
 function sail(x,y,k,red){
  c.save();c.translate(x,y);c.scale(k,k);
  pt(-19,1,41,4,'#83ffec');pt(-13,6,31,4,'#007ca9');pt(-8,10,15,2,'#a0fff2');
  poly([[-17,-4],[18,-4],[10,5],[-11,5]],'#763b2a');pt(-17,-4,35,3,'#f9b353');pt(-3,-30,3,27,'#572832');
  poly([[0,-26],[15,-7],[0,-7]],white);poly([[-5,-22],[-5,-7],[-15,-7]],'#ffe08e');pt(-3,-33,12,5,red);
  c.restore()
 }
 sail(328,145,1.1,'#ff4865');sail(640,611,.85,'#71f5ff');sail(64,439,.7,'#ffbb11');sail(921,240,.82,'#fa788d');
 for(const [x,y] of [[51,225],[71,214],[604,216],[626,228],[933,445],[914,453],[342,378],[359,365],[379,374]])line([[x-8,y-3],[x-3,y-3],[x,y],[x+4,y-3],[x+8,y-3]],'#e0ffffdf',2.4);
 // Curved trails disappear under the islands at either end.
 for(let i=1;i<stops.length;i++){
  const [x,y]=stops[i-1],[u,v]=stops[i],k=states[i],offset=i%2?1:-1;
  for(let j=0;j<=20;j++){
   let t=j/20,b=Math.sin(t*Math.PI)*32*offset,px=x+(u-x)*t+(v-y)/220*b,py=y+(v-y)*t-(u-x)/310*b;
   if(Math.abs(u-x)<100&&j%3===1)continue;
   dot(px,py+2,6,'#11568e');dot(px,py,5,k?'#ffb01f':'#72c5e9');dot(px,py-1,3,k?'#fffcc1':'#bce2ff')
  }
 }
 // Solid, stepped coastlines with tide lines, a cliff and blocky vegetation.
 function island(i,x,y) {
  let [grass,leaf,shade,sand,roof,gem]=shades[i],ice=i===1,night=i>=6&&i!==7;
  c.save();c.translate(x,y);
  const strips=[];
  for(let j=-11;j<=11;j++){
    let h=Math.round(Math.sqrt(1-(j/11.7)**2)*10);
    strips.push([j*11-5,-h*6+Math.round(r()*4-2)*6,h*6+Math.round(r()*3-1)*6]);
  }
  for(let [grow,shift,col] of [[20,19,'#1763a449'],[13,14,i===8?'#9770d8':'#69ffea'],[8,13,i===8?'#d09ce8':'#eaffdb'],[4,14,shade],[1,1,sand]]) {
    for(const [j,a,b] of strips)pt(j-grow,a+shift-grow,11+grow*2,b-a+grow*2,col)
  }
  for(const [j,a,b] of strips){
   pt(j,b+3,11,10,r()>.6?'#090e3830':'#fff4b21e');
   pt(j,a,11,b-a,sand); pt(j,a+4,11,b-a-12,leaf);
   pt(j,a+4,11,b-a-21,grass);
   if(r()>.5)pt(j,b-18,4,5,leaf)
  }
  for(let t=0;t<60;t++)pt(r()*194-97,r()*62-33,4+r()*7,3,r()>.4?'#ffffff35':'#161b4036');
  function box(x,y,w,h,face,edge=shade,top=white){
   pt(x,y-h,w,h,face);pt(x,y-h,w*.21,h,edge);pt(x,y-h,w,3,top);pt(x,y-2,w,2,'#17133344')
  }
  function pine(x,y,k){
   c.save();c.translate(x,y);c.scale(k,k);
   const a=ice?'#1192b4':night?'#5b2e86':'#188348',b=ice?'#bbf8ff':night?'#b578f3':'#66d739',d=ice?'#ffffff':night?'#f4b5f4':'#c1fb4d';
   pt(-13,-2,28,6,'#11143538');pt(-4,-16,8,17,'#7c3e34');
   for(let j=0;j<3;j++)box(-15+3*j,-6-j*10,30-j*6,12,b,a,d);
   box(-5,-36,10,7,b,a,d);c.restore()
  }
  function blossom(x,y,k){
   c.save();c.translate(x,y);c.scale(k,k);
   pt(-14,-1,34,5,'#53247644');box(-4,0,8,29,'#983443','#6a234a','#fdbdab');
   for(let [xx,yy] of [[-22,-14],[1,-13],[-11,-17],[-8,-29]])box(xx,yy,22,16,'#ff72ac','#c03076','#ffdded');
   c.restore()
  }
  function cactus(x,y,k){
   c.save();c.translate(x,y);c.scale(k,k);pt(-12,-1,28,4,'#71253648');
   box(-5,0,10,36,'#1eb576','#197054','#65f076');box(-13,-10,24,6,'#16945b','#226650','#73db72');
   box(-15,-12,7,12,'#23b274','#1e774e','#baf668');box(9,-11,7,16,'#17ac68','#1e774e','#95ef69');pt(-5,-41,10,6,'#fb4671');c.restore()
  }
  function peak(x,y,k){
   c.save();c.translate(x,y);c.scale(k,k);
   for(let j=0;j<=4;j++)box(-33+j*6,-12*j,66-j*12,13,ice?(j>2?'#edffff':'#72b2df'):i===2?'#5d414e':'#74408a',ice?'#5682bd':'#392646',ice?'#ffffff':j===4?'#ff8847':'#9e6076');
   if(i===2){
    pt(-4,-62,14,49,'#ff4a1e');pt(4,-23,17,20,'#ff631d');pt(0,-62,6,37,'#ffcc34');
    for(let z=0;z<17;z++)pt(r()*35-17,-66-r()*30,3,4,r()>.5?'#ffbb23':'#ff5b27')
   }
   c.restore()
  }
  function gear(x,y,size){
   c.save();c.translate(x,y);c.scale(size,size);
   for(let j=0;j<8;j++){c.rotate(Math.PI/4);pt(-4,-22,8,10,'#86442d')}
   dot(0,0,18,'#693245');dot(0,0,15,'#ffb420');dot(0,-2,12,'#ffdc56');dot(0,0,9,'#753246');dot(0,0,5,'#fd9e1e');c.restore()
  }
  function flag(x,y,col){
   pt(x-1,y-24,3,25,ink);pt(x+1,y-23,22,11,col);pt(x+20,y-20,7,11,col);pt(x+8,y-21,5,6,white);dot(x,y-24,2.8,gold)
  }
  function roofTop(x,y,w,k=4){
   for(let j=0;j<k;j++){
    let z=Math.round(w*(1-j/k));
    box(x-z,y-j*7,z*2,8,roof,night?'#370e42':'#932744',j===k-1?gold:'#ffdea56b')
   }
  }
  function keep(){
   const face=i===8?'#583980':i===6?'#c095de':i===7?'#ca7538':i===3?'#de8641':i===2?'#866177':'#ffefc1',rim=night?'#26173f':ice?'#619cc6':'#b96649';
   box(-46,5,92,34,face,rim,white);
   for(const side of [-1,1]){
    let t=side*37;
    box(t-13,5,26,i===8?65:46,face,rim,night?'#c055bd':white);
    if(i===3){
     for(let j=0;j<=2;j++)box(t-13+j*10,-40,7,10,face,rim,sand)
    }else roofTop(t,i===8?-57:-39,17,i===8?6:3);
    pt(t-2,-31,6,13,ink);pt(t,-30,3,9,gold)
   }
   const h=i===8?76:55;
   box(-22,8,44,h,face,rim,night?'#e6b5fc':white);
   if(i===3){for(let j=0;j<=3;j++)box(-22+j*12,-46,8,10,face,rim,sand)}
   else roofTop(0,9-h,27,i===8?7:4);
   if(i!==8)flag(-2,i===3?-54:-72,states[i]===2?'#23ca63':'#fb3758');
   box(-12,9,24,24,ink,rim,'#ffe796');pt(-7,-11,15,20,i===8?'#ff3f89':'#802838');pt(-3,-11,4,20,'#27143170');
   if(i===8){
    glow(0,-39,44,'#ff2c8fa0');
    poly([[-17,-44],[-2,-38],[-4,-30],[-13,-32]],'#ffde42');poly([[17,-44],[2,-38],[4,-30],[13,-32]],'#ffde42')
   }else{dot(1,-32,9,rim);dot(1,-32,6,gem);pt(-2,-36,4,4,white)}
  }
  if(ice||i===2||i===8){peak(-67,-12,i===2?1.14:.82);peak(79,-12,.72)}
  if(i===6){dot(-71,-71,23,'#ffe9a9');dot(-60,-78,22,'#28598d');glow(-71,-71,46,'#fff2b457')}
  if(i===7){gear(-67,-21,1.45);gear(75,-29,1.15);gear(96,-12,.58)}
  if(i===3)for(const x of [-78,66]){
   box(x-22,-7,40,45,'#d5562e','#9a3534','#ffec8c');box(x-28,-39,52,12,'#ec8a35','#b44329','#ffcd6c')
  }
  for(let j=0;j<4;j++){
   const x=[-92,87,-65,63][j],y=[-2,-1,22,19][j],s=.65+r()*.43;
   if(i===0||ice||i===5||i===6)pine(x,y,s);
   if(i===4)blossom(x,y,s);
   if(i===3)cactus(x,y,s);
   if(i===2||i===8){
    box(x-9,y,19,12,leaf,shade,grass);box(x-5,y-10,11,8,grass,leaf,gem);
    if(i===8)poly([[x-5,y-18],[x+5,y-18],[x,y-52]],gem)
   }
  }
  pt(-55,3,114,9,'#32114b51');
  if(i===4){
   for(let j=0;j<3;j++){
    let z=41-9*j;
    box(-z,7-25*j,z*2,22,'#ffdda6','#91203e',white);pt(-z+5,-9-25*j,z*2-10,7,'#a63350');
    roofTop(0,-12-25*j,z+9,2)
   }
   flag(-2,-73,roof)
  }else if(i===5){
    for(let j=0;j<5;j++){
     let w=58-j*10;
     box(-w,10-j*13,w*2,15,'#adc451','#428546','#dcfa91');
     pt(-13,9-j*13,26,12,'#516737');pt(-10,0-j*13,20,5,'#ffd85a')
    }
    box(-16,-54,32,22,'#aba849','#44692c',gold);pt(-9,-70,19,16,ink);
    poly([[0,-90],[8,-79],[0,-68],[-8,-79]],'#99ffff')
  }else keep();
  if(i===7){gear(-58,15,.85);gear(51,11,.66)}
  if(i===8){for(let side of [-1,1])line([[67*side,-103],[45*side,-80],[58*side,-80],[51*side,-63]],'#ffc2fb',3)}
  if(!states[i]){c.globalCompositeOperation='source-atop';glow(0,-5,150,'#101a4155')}
  c.restore()
 }
 stops.forEach(([x,y],i)=>island(i,x,y));
 // Store a disconnected copy, as the dialog content changes between stops.
 c.setTransform(1,0,0,1,0,0);mapArt=canvas;oldState=state
}
const lock='<svg viewBox="0 0 22 24" aria-hidden="true"><path d="M5 11V8a6 6 0 0 1 12 0v3" stroke="#f2f7ff" stroke-width="3.5" fill="none"/><rect x="1" y="10" width="20" height="14" fill="#cae1f8" rx="3"/><path d="M9 14h4v6H9z" fill="#253553"/></svg>';
const gates=[0,0,0,0,3,4,6,7,8];
function clue(i,n){
 if(i===1)return 'Clear wave 20 in Emerald Bay to unlock Frostfall.';
 if(i===2)return 'Recover the Tide Crystal in Emerald Bay.';
 if(i===3)return 'Recover the Ice Crystal in Frostfall.';
 const need=gates[i]-n;
 return 'Collect '+need+' more crystal'+(need===1?'':'s')+' to open '+(i===8?'the fortress':realms[i])+'.'
}
globalThis.worldMap=function worldMap(index,t=0){
 if(!journeyOpen(t))t=0;
 viewTrial=t;
 const states=stops.map((_,i)=>storyWave(i,t)>=40?2:storyOpen(i,t)?1:0);
 const count=states.slice(0,8).filter(n=>n===2).length;
 const focus=states.indexOf(1);
 if(!Number.isInteger(index)||index<0||index>8)index=focus<0?8:focus;
 const glints=[[27,14],[65,20],[9,31],[44,35],[92,36],[30,58],[60,60],[77,68],[8,95],[30,87],[56,94],[94,97]].map(([x,y],j)=>'<i class="wmGlint" aria-hidden="true" style="top:'+y+'%;left:'+x+'%;animation-delay:-'+(j*.74)+'s"></i>').join('');
 const gems=Cinema.crystals.slice(0,8).map((name,i)=>'<canvas class="'+(states[i]===2?'found':'')+'" width="96" height="96" title="'+name+' Crystal" aria-hidden="true"></canvas>').join('');
 const markers=stops.map(([x,y],i)=>{
  let state=states[i];
  return '<button class="wmIsland wmState'+state+'" style="left:'+x/10+'%;top:'+y/6.9+'%" aria-label="'+(i+1)+'. '+realms[i]+(state===2?', cleared':state?', open':', locked')+'" data-realm="'+i+'"><span><b>'+(state===2?'✓':state?i+1:lock)+'</b>'+(i===8?'Fortress':realms[i])+'</span></button>'
 }).join('');
 show(journeys[t],'<div class="wmGems">'+gems+'<b>'+count+' / 8</b></div><div class="wmJourney stage'+t+'"><div class="wmSea"><canvas id="wmWater" width="2000" height="1380" aria-hidden="true"></canvas>'+glints+markers+'<canvas width="180" height="180" id="wmGuard" aria-hidden="true"></canvas></div><section id="wmCard" aria-live="polite"></section></div>','wide world');
 const panel=document.querySelector('#dialog #panel');
 const find=sel=>panel.querySelector(sel);
 const paint=(canvas,picture)=>canvas.getContext('2d').drawImage(picture,0,0,canvas.width,canvas.height);
 find('.modalhead').insertBefore(find('.wmGems'),find('.close'));
 find('.modalhead h2').insertAdjacentHTML('afterend',btn('journeys','Campaigns ▾','blue bookSwitch'));
 find('.close').setAttribute('aria-label','Close map');
 find('.wmGems').setAttribute('role','img');
 find('.wmGems').setAttribute('aria-label',count+' of 8 '+relics[t]+'s');
 panel.querySelectorAll('.wmGems canvas').forEach((el,i)=>paint(el,Cinema.gem(i)));
 illustrate(find('#wmWater'),states);
 const avatar=Number.isInteger(player.avatar)&&player.avatar>=0&&player.avatar<6?player.avatar:0;
 const hero=figure(avatar,0,'',0,player.xp?rank(player.xp[avatar]):0);
 const guard=find('#wmGuard');paint(guard,hero);
 const buttons=panel.querySelectorAll('.wmIsland');
 function select(i){
  const done=states[i]===2,open=!!states[i],fort=i===8;
  const best=Math.min(40,storyWave(i,t));
  const run=player.runs[storySlot(i,t)];
  const ongoing=run&&['build','wave'].includes(run.phase)&&(run.wave||run.towers?.length);
  const next=states.indexOf(0);
  const unlock=t?'Win wave 40 to open '+(next===8?'the fortress':realms[next])+'.':next===1?'Wave 20 opens Frostfall.':next===2?'Clear Emerald Bay to open Lava Reach.':next===3?'Clear Frostfall to open Cactus Canyon.':next>3?gates[next]+' crystals open '+(next===8?'the fortress':realms[next])+'.':'All eight crystals found!';
  const goal=fort?'Defeat the Shadow King and save all eight kingdoms.':'Defeat '+Cinema.names[i]+' on wave 40 to claim the '+Cinema.crystals[i]+' Crystal.';
  const message=t?(!open?'Finish '+realms[i-1]+' first.':done?(fort?trophies[t]+' cup earned!':(focus>=0?'Next stop · '+realms[focus]:'All nine battles won!')):Cinema.quests[t]):!open?clue(i,count):done?(fort?'Peace has returned to the Eight Kingdoms!':Cinema.crystals[i]+' Crystal found! '+(focus>=0?'Travel to '+realms[focus]+'.':'All kingdoms are safe.')):goal;
  const hint=t&&open?(t===3?'1 life':t===2?'10 lives':'18 lives')+' · '+xpRates[t]+'× XP':!open?'Locked':fort?'Final battle':'Kingdom '+(i+1);
  const back=t?focus:i<3?0:i===3?1:focus<0?8:focus;
  const label=!open?'Go to '+(back===8?'fortress':realms[back]):ongoing?'Continue':done?'Revisit':run?.phase==='lost'?'Try again':'Play';
  guard.style.left=(stops[i][0]-75)/10+'%';guard.style.top=(stops[i][1]-12)/6.9+'%';guard.hidden=!open;
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
  const card=find('#wmCard');
  card.style.setProperty('--wmTone',shades[i][5]);
  card.innerHTML='<div class="wmCaption"><small>'+hint+'</small><h3>'+realms[i]+'</h3></div>'+
   '<div class="wmShow"><canvas width="240" height="240" aria-hidden="true"></canvas><b>VS</b><canvas width="240" height="240" aria-hidden="true"></canvas></div>'+
   '<div class="wmTask">'+message+'</div>'+
   (open&&!done&&!fort?'<div class="wmUnlock">'+unlock+'</div>':'')+
   '<div class="wmTrack">'+(open?'<div><span>Best wave</span><span>'+best+' / 40</span></div><div class="bar"><i style="width:'+best*2.5+'%"></i></div>':'<div>'+lock+'<span>Choose a glowing path</span></div>')+'</div>'+
   '<div class="wmActions"><button class="blue" id="wmHome">Home</button><button class="green" id="wmPlay">'+label+(open?'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 1l12 7L2 15z" fill="white"/></svg>':'')+'</button></div>';
  const art=card.querySelectorAll('canvas');
  paint(art[0],hero);paint(art[1],Cinema.boss(i));
  find('#wmPlay').onclick=()=>open?storyPlay(i,false,t):select(back);
  find('#wmHome').onclick=()=>home()
 }
 buttons.forEach((b,i)=>b.onclick=()=>select(i));
 select(index)
}
})();
