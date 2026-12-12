// Shared campaign catalogue. Only the Worker records results for saved teams.
(()=>{
 'use strict';
 const banners=['Tide','Frost','Ember','Sun','Rose','Jade','Moon','Amber'];
 const mascots=['Dragons','Wolves','Falcons','Foxes','Badgers','Tigers','Lions','Owls'];
 const title=n=>banners[n>>3]+' '+mascots[n%8];
 const awards=[
  ['First stand','Clear the first wave.'],
  ['Side by side','Everyone places a hero in the same battle.'],
  ['Helping hand','Give a teammate 50 gold.'],
  ['Full house','Field all six hero types at once.'],
  ['Flawless ten','Finish wave 10 with full lives.'],
  ['Master smith','Upgrade a weapon to tier five.'],
  ['Crystal keepers','Save your first kingdom.'],
  ['Halfway heroes','Save four kingdoms.'],
  ['Open the gates','Collect all eight crystals.'],
  ['Crown breakers','Defeat the Shadow King.']
 ];
 const online=r=>r.players.filter(p=>p.online).length;
 function progress(r,op){
  const s=r.s,t=r.team;
  if(!s||!t)return false;
  const completed=s.phase==='won'?40:s.phase==='build'?s.wave:Math.max(0,s.wave-1);
  const waves=Math.max(t.waves,40*r.map+completed);
  const unlocked=[waves>0,r.players.every(p=>s.towers.some(h=>h.owner===p.id)),op==='gift',
   new Set(s.towers.map(h=>h.type)).size===6,completed===10&&s.lives===s.maxLives&&s.phase==='build',
   s.towers.some(h=>h.c===5||h.d===5),waves>=40,waves>=160,waves>=320,waves===360];
  const bits=unlocked.reduce((mask,on,i)=>on?mask|(1<<i):mask,t.bits);
  const changed=waves!==t.waves||bits!==t.bits;
  Object.assign(t,{waves,bits});
  return changed
 }
 function gate(r,op){
  if(!r.team||!r.s)return;
  if(op==='again'&&r.s.phase==='won'&&r.map===8)return 'You saved all nine realms!';
  if(online(r)<2&&['go','again'].includes(op))return 'Wait for one more teammate to return.'
 }
 const count=bits=>awards.filter((a,i)=>bits&(1<<i)).length;
 const scoreOrder=(a,b)=>b.waves-a.waves||count(b.bits)-count(a.bits)||a.id.localeCompare(b.id);
 globalThis.Expedition={title,awards,progress,gate,online,count,scoreOrder,banners,mascots}
})();
