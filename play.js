'use strict';
const scenes=[];
function terrain(i){
 if(!scenes[i]){
 scenes.length=0;
 let b=document.createElement('canvas');b.width=1920;b.height=1200;
 let c=b.getContext('2d');c.scale(2,2);drawTerrain(c,i,paths[i]);scenes[i]=b
 }return scenes[i]
}
function point(e){
 const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*960/r.width,y=(e.clientY-r.top)*600/r.height;
 return sites[map].find(([a,b])=>Math.hypot(x-a,y-b)<30&&allowed(a,b))||[Math.round(x),Math.round(y)]
}
canvas.onpointermove=e=>{mouse=point(e)};
canvas.onpointerleave=()=>mouse=null;
canvas.oncontextmenu=e=>{e.preventDefault();act('back')};
function tap(e){
 if(s.phase==='lost')return endPanel();
 let [x,y]=point(e),t=s.towers.find(t=>Math.hypot(x-t.x,y-t.y+12)<35);
 if(t&&(!allowed(x,y)||pick<0)){pick=-1;spot=null;selected=selected===t?null:t;shop();sound();return}
 if(pick>=0)return place(pick,x,y);
 if(selected||spot){clearSelection();shop();return}
 if(allowed(x,y)){spot=[x,y];sound(440);hud()}else toast('Tap a clearing beside the path')
}
canvas.onpointerdown=e=>{if(!e.button)tap(e)};
let drag;
document.addEventListener('pointerdown',e=>{
 let card=e.target.closest('.card');
 if(card)drag={i:+card.dataset.do.at(-1),x:e.clientX,y:e.clientY}
});
document.addEventListener('pointermove',e=>{
 if(drag&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>12&&TD.types[drag.i].cost<=s.coins){
  if(!drag.started){drag.started=true;pick=drag.i;selected=spot=null;shop()}
  mouse=point(e)
 }
});
document.addEventListener('pointerup',e=>{
 if(drag?.started&&e.target===canvas)place(drag.i,...point(e));
 else if(drag?.started&&document.elementFromPoint(e.clientX,e.clientY)===canvas)place(drag.i,...point(e));
 drag=null
});
document.addEventListener('pointercancel',()=>drag=null);
ctx.scale(2,2);
function oval(x,y,r,h,fill,stroke,lw=2){
 ctx.beginPath();ctx.ellipse(x,y,r,h,0,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();
 if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}
}
function line(x,y,a,b,col,w){
 ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=col;ctx.lineWidth=w;ctx.lineCap='round';ctx.stroke()
}
function range(x,y,r,ok){
 ctx.save();ctx.setLineDash([8,6]);oval(x,y,r,r,ok?'#39b9fe33':'#ff254246',ok?'#f9ffff':'#ff6049',3);ctx.restore()
}
function sprite(id,x,y,w,flip,rank=0,k='',tier=0,mastery=0){
 ctx.save();ctx.translate(x,y);if(flip)ctx.scale(-1,1);ctx.drawImage(figure(id,rank,k,tier,mastery),-w/2,-w*.89,w,w);ctx.restore()
}
function draw(now){
 const time=now*.001;
 ctx.drawImage(terrain(map),0,0,960,600);
 // Floating motes around the trees.
 for(let i=0;i<28;i++){
  const x=(i*241.3+time*(5+i%5))%960,y=300+Math.sin(i*11+time*.2)*280;
  let r=1.5+Math.sin(i*7+time*2)*1.4;
  oval(x,y,r,r,map===2?'#ffcf62b5':'#fffccfbb')
 }
 if(s.phase==='build'||s.phase==='won'){
  // Follow the ordered route, including the second pass through each crossing.
  const start=paths[map][0];
  for(let i=0;i<3;i++){
    let x=start[0]+43+i*16+(time*18)%16;
    ctx.globalAlpha=.62+.2*Math.sin(time*5-i);
    for(let j of [-1,1])line(x,start[1]+j*9,x+8,start[1],'#ac5725',4)
  }
  if(map>=3){
   const distance=s.lengths.at(-1),phase=(time*105)%distance;
   for(let j=0;j<6;j++){
    const progress=(phase-j*18+distance)%distance;
    const index=s.lengths.findIndex(n=>n>progress);
    if(index<1)continue;
    const [ax,ay]=s.path[index-1],[bx,by]=s.path[index];
    const t=(progress-s.lengths[index-1])/(s.lengths[index]-s.lengths[index-1]);
    ctx.globalAlpha=.9-j*.13;
    const x=ax+(bx-ax)*t,y=ay+(by-ay)*t;
    oval(x,y,6,6,'#fffa9e','#af6319',1.6);
   }
  }
  ctx.globalAlpha=1
 }
 if(!selected&&s.phase!=='lost'&&(pick>=0||s.phase!=='wave'||spot)){
  for(let [x,y] of sites[map]){
   if(!allowed(x,y))continue;
   const lit=spot?.[0]===x&&spot?.[1]===y||pick>=0;
   oval(x,y+4,21,19,'#112d3752');
   oval(x,y,20,19,lit?'#4a9522':'#223c4285',lit?'#fffe91':'#fffff0da',2.8);
   line(x-8,y,x+8,y,'#fff',5);line(x,y-8,x,y+8,'#fff',5)
  }
 }
 if(spot)range(...spot,36,true);
 if(selected){
  range(selected.x,selected.y,TD.stats(selected).range,true);
  if(selected.type===3&&selected.d){
    const {x,y}=selected,r=TD.beaconReach(selected);
    oval(x,y,r,r,'#ffdc3824','#ffe364',3);
    for(const t of s.towers)if(t!==selected&&Math.hypot(t.x-x,t.y-y)<=r)oval(t.x,t.y,32,17,'#ffe65288','#fff07c',4)
  }
 }
 for(const e of s.enemies){
  let w=e.sovereign!=null?116:e.kind==='titan'?102:e.kind==='ward'?66:e.kind==='boss'?88:e.kind==='tank'?62:e.kind==='swift'?44:52;
  let y=e.y+13;
  oval(e.x,y-4,w*.33,w*.11,'#2711254d');
  if(e.poison>0||e.slow>0)oval(e.x,y-6,w*.36,w*.13,e.poison?'#9aec3ab3':'#25d2fcaa');
  if(e.sovereign!=null)ctx.drawImage(Cinema.boss(e.sovereign),e.x-w/2,y-w*.87+3*Math.sin(time*4),w,w);
  else sprite(e.kind,e.x,y-3*Math.abs(Math.sin(e.dist*.105)),w,Math.cos(e.angle)<-.01);
  if(e.ward>0)oval(e.x,y-w*.36,w*.44,w*.46,'#68eeff22','#9fffff',2);
  if(e.stun>0)oval(e.x,y-w*.71,w*.25,4,'transparent','#ffeb50',3);
  if(e.hp<e.maxHp||e.kind==='boss'||e.kind==='titan'){
   const l=w*.68,x=e.x-l/2,Y=y-w*.84;
   ctx.fillStyle='#23213c';ctx.fillRect(x-1,Y-1,l+2,7);ctx.fillStyle=(e.kind==='boss'||e.kind==='titan')?'#ff5271':'#6ee33a';ctx.fillRect(x,Y,l*e.hp/e.maxHp,5)
  }
 }
 for(const t of s.towers){
  let {x,y,a,b,type}=t,w=72+Math.max(a,b)*1.8;
  oval(x,y+6,28,12,'#1d273954');
  oval(x,y+2,26,12,'#384263','#1b2435',2);
  oval(x,y-2,26,11,'#6c7995',selected===t?'#fffa71':tones[type],3);
  sprite(type,x,y+2+1.1*Math.sin(time*3+t.id),w,Math.cos(t.angle)<0,Math.floor((a+b)/4),t.c?'c':t.d?'d':'',t.c||t.d||0,t.mastery);
  if(t.mastery>=30)drawMythic(ctx,x,y,w,time);
  const total=a+b+(t.c||t.d||0);if(total){oval(x+20,y,10,10,'#172849','#faca41');ctx.font='14px Lilita';ctx.textAlign='center';ctx.fillStyle='#fff';ctx.fillText(total,x+20,y+5)}
 }
 for(const f of s.effects){
  const p=f.age/f.life,col=tones[f.type]||'#fee15e',x=f.x,y=f.y;
  ctx.globalAlpha=1-p;
  if(f.kind==='shot'){
   let a=x,b=y-27;
   const n=f.type===3?6:1;
   for(let j=1;j<=n;j++){
     let tx=x+(f.tx-x)*j/n,ty=y-27+(f.ty-y+17)*j/n+(j<n?Math.sin(j*47+now/60)*11:0);
     line(a,b,tx,ty,col,7);line(a,b,tx,ty,'#fff9de',2.5);a=tx;b=ty
   }
   oval(a,b,9,9,col)
  }else if(f.kind==='pop'||f.kind==='leak'){
   for(let j=0;j<9;j++){ctx.fillStyle=f.kind==='leak'?'#ff2435':j%2?col:'#fffdab';ctx.fillRect(x+Math.cos(j*7)*f.r*p,y-12+Math.sin(j*7)*f.r*p-14*p,6,6)}
  }else{
   let color=f.kind==='nova'?'#b174ff':f.kind==='heal'?'#00e98e':col;
   oval(x,y-9,(f.r||30)*p,(f.r||30)*p,color+'44',color,5)
  }
 }ctx.globalAlpha=1;
 if(pick>=0&&mouse){
  let [x,y]=mouse;if(x>=0&&x<=960&&y>=0&&y<=600){let ok=allowed(x,y);range(x,y,TD.types[pick].range,ok);ctx.globalAlpha=ok?.85:.48;sprite(pick,x,y,75,false);ctx.globalAlpha=1}
 }
}
let last=0,elapsed=0,hudTime=0;
function loop(now){
 const dt=Math.min(.1,(now-last)/1000);last=now;
 if(!dlg.open&&!paused&&!globalThis.inCinema){
   const phase=s.phase,oldKills=s.kills,hp=s.lives;
   TD.step(s,dt*speed);credit();if(mode==='training')trainingTick();if(mode==='sandbox')s.coins=999999;
   if(s.kills!==oldKills&&now-lastAudio>70){sound(550+Math.random()*250,.07,.025,'triangle');lastAudio=now}
   if(s.lives<hp)sound(85,.23,.095,'sawtooth');
   if(phase==='wave'&&s.phase!=='wave'){
    const permanent=!transient()&&chapter!==4;
    const unlock=s.phase==='lost'||!permanent?[]:train();
    const previous=bestWave(slotNow());
    if(permanent){
     if(s.phase!=='lost')player.waves++;
     if(s.phase!=='lost')for(const t of s.towers)if(t.c||t.d)t.gearBonus=gearInfo(t.type,t.c?'c':'d').rank;
     if(s.phase==='won')player.wins++;
     submitScore()
    }else if(chapter===4)weeklyScore();
    save();hud();if(!transient())scheduleCloud(20);
    if(s.phase==='build'){
     const star=permanent&&[10,25].includes(s.wave)&&previous<s.wave;
     toast(unlock.length?unlock[0]+' unlocked!':(star?'Star earned!  ':'')+'Wave '+s.wave+' clear!  +'+(45+2*s.wave)+' gold');sound(680,.28);if(auto)autoTime=3;
     if(star&&mode==='story')Cinema.play('milestone',s.wave);
     if(mode==='story'&&map===0&&s.wave===20&&previous<20)toast('Frostfall unlocked! Visit the world map.')
    }else{
     clearSelection();shop();endPanel();
     if(!transient()&&s.phase==='won'){
      const savedKingdom=chapter===0&&level===0;
      Cinema.play(savedKingdom?(map===8?'ending':'crystal'):'victory',map);
     }
    }
   }else if(autoTime){autoTime=Math.max(0,autoTime-dt);if(autoTime===0)go()}
   elapsed+=dt;hudTime+=dt;
   if(elapsed>1.5){if(s.phase==='wave')save();elapsed=0}
   if(hudTime>.12){hud();hudTime=0}
 }
 if(!globalThis.inCinema&&!dlg.open)draw(now);requestAnimationFrame(loop)
}
if(!db.active&&db.guest)player=db.guest;
resumeProfile();draw(performance.now());home();onLink();checkCloud();requestAnimationFrame(loop);
