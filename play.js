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
 const r=canvas.getBoundingClientRect();
 return [Math.round((e.clientX-r.left)*960/r.width),Math.round((e.clientY-r.top)*600/r.height)]
}
canvas.onpointermove=e=>{if(!drag&&e.isPrimary)mouse=point(e)};
canvas.onpointerleave=()=>{if(!drag)mouse=null};
canvas.oncontextmenu=e=>{e.preventDefault();if(e.pointerType!=='touch'){cancelDrag();act('back')}};
function tap(e){
 if(s.phase==='lost')return endPanel();
 let [x,y]=point(e),t=s.towers.find(t=>Math.hypot(x-t.x,y-t.y+12)<35);
 if(t&&(!allowed(x,y)||pick<0)){pick=-1;spot=null;selected=selected===t?null:t;shop();sound();return}
 if(pick>=0)return place(pick,x,y);
 if(selected||spot){clearSelection();shop();return}
 if(allowed(x,y)){spot=[x,y];sound(440);hud()}else toast('Pick a hero to see where you can build')
}
// Hold anywhere on the map to aim. A tap still places in one step, but moving
// a finger first lets a tablet player preview several positions before buying.
let drag;
function cancelDrag(){drag=null;mouse=null}
canvas.onpointerdown=e=>{
 if(e.button||!e.isPrimary||drag)return;
 if(pick<0||s.phase==='lost')return tap(e);
 drag={id:e.pointerId,i:pick,board:true,x:e.clientX,y:e.clientY};
 mouse=point(e);
 canvas.setPointerCapture(e.pointerId)
};
document.addEventListener('pointerdown',e=>{
 const card=e.target.closest('#shop .card');
 if(card&&!e.button&&e.isPrimary&&!drag)drag={id:e.pointerId,i:+card.dataset.do.at(-1),x:e.clientX,y:e.clientY}
});
document.addEventListener('pointermove',e=>{
 if(drag?.id!==e.pointerId)return;
 if(!drag.started&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>9){
  if(!drag.board){
   if(TD.price(s,drag.i)>s.coins||s.phase==='lost')return;
   pick=drag.i;selected=spot=null;
   // Keep capture on the stable container as the shop redraws the hero cards.
   $('shop').setPointerCapture(e.pointerId);shop()
  }
  drag.started=true
 }
 if(drag.board||drag.started)mouse=point(e)
});
document.addEventListener('pointerup',e=>{
 if(drag?.id!==e.pointerId)return;
 const {board,started,i}=drag;
 cancelDrag();
 if((!board&&!started)||pick!==i||dlg.open||globalThis.inCinema)return;
 if(document.elementFromPoint(e.clientX,e.clientY)!==canvas)return;
 if(!started)return tap(e);
 const [x,y]=point(e);
 if(allowed(x,y))place(i,x,y);else toast('Move onto the glowing ground')
});
document.addEventListener('pointercancel',e=>{if(drag?.id===e.pointerId)cancelDrag()});
window.addEventListener('blur',cancelDrag);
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
// Sample the same rules used for the purchase, including occupied space.
// Reuse this small raster until a hero moves, joins or leaves the battlefield.
let groundKey='',ground;
function buildGround(){
 const key=map+'|'+s.towers.map(t=>t.x+','+t.y).join('|');
 if(key===groundKey)return ground;
 const w=320,h=200,b=document.createElement('canvas');
 b.width=w;b.height=h;
 const c=b.getContext('2d'),mask=new Uint8Array(w*h),image=c.createImageData(w,h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)mask[y*w+x]=allowed(x*3+1,y*3+1);
 const pixels=image.data,rim=[195,255,246,250],glow=[0,255,220,98],shade=[12,18,53,104];
 for(let i=0;i<mask.length;i++){
  const border=mask[i]&&(!mask[i-1]||!mask[i+1]||!mask[i-w]||!mask[i+w]);
  pixels.set(border?rim:mask[i]?glow:shade,4*i)
 }
 c.putImageData(image,0,0);
 groundKey=key;ground=b;return b
}
function aimHero(x,y){
 const ok=allowed(x,y);
 range(x,y,TD.types[pick].range,ok);
 const col=ok?'#0cb47b':'#ed374d';
 oval(x,y,28,12,col,'#fff',2.5);
 ctx.globalAlpha=ok?.92:.54;sprite(pick,x,y,75,false);ctx.globalAlpha=1;
 // A tick or cross sits above the finger, including for colour-blind players.
 const a=x>870?x-37:x+37,b=y-37;
 oval(a,b,15,15,'#11253a','#11253a',4);
 oval(a,b,14,14,col,'#fff',2);
 if(ok){
  line(a-7,b,a-2,b+5,'#fff',4);line(a-2,b+5,a+7,b-6,'#fff',4)
 }else{
  line(a-5,b-5,a+5,b+5,'#fff',4);line(a-5,b+5,a+5,b-5,'#fff',4)
 }
}
function draw(now){
 const time=now*.001;
 ctx.drawImage(terrain(map),0,0,960,600);
 globalThis.Fortress?.ground(ctx,s,time);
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
 if(pick>=0&&s.phase!=='lost'){
  ctx.drawImage(buildGround(),0,0,960,600);
  if(mode==='training'){
   const [x,y]=sites[0][0];
   oval(x,y,21,20,'#43891f','#ffffce',3);
   line(x-8,y,x+8,y,'#fff',5);line(x,y-8,x,y+8,'#fff',5)
  }
 }
 if(s.drill!=null)Lab.marks(s);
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
  if(e.rushTier)w+=e.rushTier*3+(s.elite?14:0);
  let y=e.y+13;
  if(e.rushTier&&s.elite){
   ctx.save();ctx.translate(e.x,y-7);ctx.scale(1,.38);
   const radius=w*.52;
   oval(0,0,radius,radius,'#d3104d66','#ff2f65',6);
   ctx.rotate(time*.64);
   for(let j=0;j<8;j++){
    ctx.rotate(Math.PI/4);
    ctx.fillStyle='#ffe6a3';ctx.fillRect(-4,radius-4,8,8)
   }
   ctx.restore()
  }
  oval(e.x,y-4,w*.33,w*.11,'#2711254d');
  if(e.poison>0||e.slow>0)oval(e.x,y-6,w*.36,w*.13,e.poison?'#9aec3ab3':'#25d2fcaa');
  if(e.bat)globalThis.Fortress?.wings(ctx,e,time);
  if(e.sovereign!=null)ctx.drawImage(Cinema.boss(e.sovereign),e.x-w/2,y-w*.87+3*Math.sin(time*4),w,w);
  else sprite(e.kind,e.x,y-3*Math.abs(Math.sin(e.dist*.105)),w,Math.cos(e.angle)<-.01);
  if(e.shell>0)oval(e.x,y-w*.36,w*.48,w*.5,'#ffcf423a','#ffe250',6);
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
  if(mode==='team')Team.mark(t);
  if(t.mastery>=30)drawMythic(ctx,x,y,w,time);
  const total=a+b+(t.c||t.d||0);if(total){oval(x+20,y,10,10,'#172849','#faca41');ctx.font='14px Lilita';ctx.textAlign='center';ctx.fillStyle='#fff';ctx.fillText(total,x+20,y+5)}
 }
 for(const f of s.effects){
  const p=f.age/f.life,col=tones[f.type]||'#fee15e',x=f.x,y=f.y;
  ctx.globalAlpha=1-p;
  if(f.kind==='snowball'||f.kind==='bolt'){
   oval(x+p*(f.tx-x),y-28+p*(f.ty-y+16)-Math.sin(p*Math.PI)*38,f.r,f.r,f.kind==='snowball'?'white':'#ffe16e',col,3)
  }else if(f.kind==='shot'){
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
 if(s.winter!=null)Winter.snow(ctx,time);
 globalThis.Fortress?.draw(ctx,s,time);
 if(pick>=0&&mouse){
  const [x,y]=mouse;if(x>=0&&x<=960&&y>=0&&y<=600)aimHero(x,y)
 }
}
let last=0,elapsed=0,hudTime=0,watchRun=null,watchWave=0,beforeXP=[];
function loop(now){
 const dt=Math.min(.1,(now-last)/1000);last=now;
 if(mode==='team')Team.frame(dt,now);
 else if(!dlg.open&&!paused&&!globalThis.inCinema){
   const phase=s.phase,oldKills=s.kills,hp=s.lives;
   if(phase==='wave'&&(watchRun!==s||watchWave!==s.wave)){
    watchRun=s;watchWave=s.wave;beforeXP=player.xp.slice()
   }
   TD.step(s,dt*speed);credit();if(mode==='training')trainingTick();if(mode==='sandbox')s.coins=999999;
   if(s.kills!==oldKills&&now-lastAudio>70){sound(550+Math.random()*250,.07,.025,'triangle');lastAudio=now}
   if(s.lives<hp)sound(85,.23,.095,'sawtooth');
   if(phase==='wave'&&s.phase!=='wave'){
    if(shortGame())Shorts.afterWave(s);
    const permanent=!transient()&&chapter!==4;
    const unlock=s.phase==='lost'||!permanent?[]:train();
    const previous=bestWave(slotNow());
    if(permanent){
     if(s.phase!=='lost')player.waves++;
     if(s.phase!=='lost')for(const t of s.towers)if(t.c||t.d)t.gearBonus=gearInfo(t.type,t.c?'c':'d').rank;
     if(s.phase==='won')player.wins++;
     unlock.unshift(...Captain.rewards(beforeXP));
     if(s.phase!=='lost'&&[50,60,75,100].includes(s.wave)&&publicProfile().endless<s.wave)
       unlock.unshift(({50:'Night wolf',60:'Storm hat',75:'Golden lynx',100:'Ember drake'})[s.wave]);
     submitScore()
    }else if(chapter===4)weeklyScore();
    save();hud();if(!transient())scheduleCloud(20);
    if(s.phase==='build'){
     const star=permanent&&[10,25].includes(s.wave)&&previous<s.wave;
     toast(mode==='bossRush'?'Next · '+(s.elite?'Elite ':'')+'T'+TD.rushTier(s.wave+1)+' · Fight '+(s.wave+1)/5+' of 8':unlock.length?unlock[0]+' unlocked!':(trial===3?'Next · '+TD.modifier(s,s.wave+1):trial?'Wave '+s.wave+' clear!  '+xpRates[trial]+'× XP':(star&&mode==='free'?'Star earned!  ':'')+'Wave '+s.wave+' clear!  +'+(45+2*s.wave)+' gold'));sound(680,.28);if(auto)autoTime=3;
     if(star&&mode==='story')Cinema.play('milestone',s.wave,undefined,trial);
     if(mode==='story'&&!trial&&map===0&&s.wave===20&&previous<20)toast('Frostfall unlocked! Visit the world map.')
    }else{
     clearSelection();shop();endPanel();
     if(!transient()&&s.phase==='won'){
      const savedKingdom=mode==='story';
      Cinema.play(savedKingdom?(map===8?'ending':'crystal'):'victory',map,undefined,trial);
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
resumeProfile();draw(performance.now());home();if(db.rename)UserName.resume();else{onLink();checkCloud()}requestAnimationFrame(loop);
