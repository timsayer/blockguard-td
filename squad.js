// Match rules shared by the Cloudflare room and one-screen play.
// Never accept a balance, owner, simulation or time delta from a player.
(() => {
 'use strict';
 function create(kind,map,week){
  return {kind,map:kind==='weekly'?week%8:map,week,players:[],host:0,s:null,speed:1,paused:false,round:0};
 }
 function ground(s,x,y){
  const [ex,ey]=s.path.at(-1);
  return TD.canPlace(s,x,y)&&!(Math.abs(x-ex)<55&&y>ey-127&&y<ey+22)&&!(x<235&&y<69)&&!(x<103&&y>486)&&!(x>766&&y>515)
 }
 function stopAuto(r){r.auto=false;r.wait=0}
 function start(r){
  const n=r.players.length;
  const tier=r.team?.tier||0;
  const levels=r.team?.xp?.map(Expedition.rank)||[];
  const s=r.s=TD.create(paths[r.map],0,levels,r.map,r.kind==='weekly'?4:0);
  if(tier)TD.applyTrial(s,tier,Math.floor(Math.random()*0x7fffffff)+1);
  stopAuto(r);r.paused=false;r.speed=1;r.round++;r.pool=0;
  s.teamScale=1+.38*(n-1);
  if(r.kind==='weekly')s.week=r.week;
  if(r.kind==='skirmish'){
   // Same ten-wave arc as solo. A quick match has its own wallets and
   // never borrows anyone’s solo hero levels or saved-team progress.
   s.skirmish=true;
   s.lives=s.maxLives=15
  }
  if(r.kind==='boss'||r.kind==='elite'){s.wave=4;s.bossRush=true;s.elite=r.kind==='elite'}
  for(const p of r.players){
   p.gold=r.kind==='sandbox'?999999:s.bossRush?550:r.kind==='skirmish'?250:[200,190,180,170][tier];
   p.ready=false
  }
  s.coins=0;
 }
 function act(r,id,m){
  const p=r.players.find(x=>x.id===id),s=r.s,host=id===r.host;
  if(!p?.online||!m)return 'Join the team first';
  if(!s){
   if(m.op==='ready'){p.ready=!p.ready;return}
   if(m.op!=='start'||!host)return 'Wait for the host';
   if(r.players.length<2||r.players.length>4||!r.players.every(x=>x.online&&(x.id===id||x.ready)))return 'Wait for everyone to get ready';
   return start(r);
  }
  if(r.team&&m.op==='advance'&&host){
   const error=Expedition.gate(r,m.op);
   if(error)return error;
   Expedition.train(r);
   r.team.tier=Math.min(3,r.team.tier+1);
   r.map=0;
   return start(r)
  }
  if(m.op==='again'&&host&&['won','lost'].includes(s.phase)){
   if(r.team){
    const error=Expedition.gate(r,m.op);
    if(error)return error;
    Expedition.train(r)
   }
   if(r.kind==='campaign'&&s.phase==='won'&&r.map<8)r.map++;
   return start(r)
  }
  if(m.op==='jump'&&host&&r.kind==='sandbox'&&Number.isInteger(m.wave)&&m.wave>=1&&m.wave<=100){
   stopAuto(r);TD.sandboxWave(s,m.wave);s.coins=0;r.paused=false;return
  }
  if(['won','lost'].includes(s.phase))return 'Match finished';
  if(!host&&['go','speed','auto'].includes(m.op))return 'Only the host controls waves, Auto and speed';
  if(m.op==='speed'){r.speed=r.speed%3+1;return}
  if(m.op==='auto'){
   if(r.auto)stopAuto(r);
   else r.auto=true; // As in solo, the host starts the first wave.
   return
  }
  if(m.op==='go'&&host){
   if(r.wait)return stopAuto(r);
   if(s.phase==='wave'){r.paused=!r.paused;return}
   if(!s.towers.length)return 'Place a hero first';
   TD.start(s);r.paused=false;return
  }
  if(m.op==='gift'){
   const friend=r.players.find(x=>x.id===m.to&&x.online&&x!==p);
   if(!friend||p.gold<50||r.kind==='sandbox')return 'Cannot send gold';
   p.gold-=50;friend.gold+=50;return
  }
  // TD operates on one wallet at a time. Simulation income goes into the pool.
  s.coins=p.gold;
  try{
   if(m.op==='burst')return TD.ability(s)?null:'Burst is not ready';
   if(m.op==='place'){
    if(s.towers.filter(t=>t.owner===id).length>=8)return 'Eight heroes each. Upgrade or sell one first.';
    if(!Number.isInteger(m.x)||!Number.isInteger(m.y)||!ground(s,m.x,m.y))return 'Find a clear spot';
    const tower=TD.place(s,m.hero,m.x,m.y);
    if(!tower)return 'Check your gold and try again';
    tower.owner=id;return
   }
   const t=s.towers.find(t=>t.id===m.id);
   if(!t||t.owner!==id)return 'Only the owner can change this hero';
   if(m.op==='sell'){TD.sell(s,t);return}
   if(m.op==='target'){
    const choices=['first','strong','last','near'];
    t.target=choices[(choices.indexOf(t.target)+1)%4];return
   }
   if(m.op==='upgrade'&&['a','b','c','d'].includes(m.track)&&TD.upgrade(s,t,m.track))return;
   return 'Upgrade unavailable';
  }finally{p.gold=r.kind==='sandbox'?999999:s.coins;s.coins=0}
 }
 function step(r,dt){
  const s=r.s;
  if(!s||r.paused)return;
  if(s.phase==='build'&&r.wait>0){
   if(!r.auto||!s.towers.length||r.team&&Expedition.online(r)<2)return stopAuto(r);
   // Three real seconds to upgrade, independent of the speed multiplier.
   r.wait=Math.max(0,r.wait-dt);
   if(r.wait<1e-6){r.wait=0;if(!TD.start(s))stopAuto(r)}
   return
  }
  if(s.phase!=='wave')return;
  s.coins=0;
  TD.step(s,dt*r.speed);
  // Set the next wave's strength early so the wave guide is accurate.
  if(r.kind==='skirmish'&&s.phase==='build')
   s.teamScale=(1+.38*(r.players.length-1))*(1+.14*Math.max(0,s.wave-4));
  if(r.kind==='survival'&&s.phase==='won')s.phase='build';
  if(s.bossRush&&s.phase==='build'){s.wave+=4;s.coins+=550+30*s.wave}
  if(s.phase==='build'&&r.auto&&s.towers.length)r.wait=3;
  else if(s.phase!=='wave')stopAuto(r);
  // Divide scaled income equally. Carry the fractional remainder in hundredths.
  const n=r.players.length;
  r.pool+=s.coins*(100+55*(n-1));s.coins=0;
  const share=Math.floor(r.pool/(100*n));r.pool-=share*100*n;
  for(const p of r.players)p.gold=r.kind==='sandbox'?999999:p.gold+share
 }
 globalThis.Squad={create,act,step,ground,stopAuto}
})();
