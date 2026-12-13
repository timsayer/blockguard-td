// Shared campaign catalogue. Only the Worker records results for saved teams.
(()=>{
 'use strict';
 const banners=['Tide','Frost','Ember','Sun','Rose','Jade','Moon','Amber'];
 const mascots=['Dragons','Wolves','Falcons','Foxes','Badgers','Tigers','Lions','Owls'];
 const title=n=>banners[n>>3]+' '+mascots[n%8];
 // The same allow-list protects the lobby, saves and the public group board.
 const codeOK=v=>typeof v==='string'&&/^[A-HJ-NP-Z2-9]{6}(?:[A-HJ-NP-Z2-9]{2})?$/.test(v);
 const nameOK=v=>typeof v==='string'&&v.length<=18&&/^[A-Za-z0-9]+(?: [A-Za-z0-9]+)*$/.test(v)&&/[A-Za-z]/.test(v)&&!/[0-9]{5}/.test(v.replaceAll(' ',''));
 const tiers=['Adventure','Epic','Legendary','Nightmare'];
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
  ['Bronze cup','Defeat the Shadow King in Adventure.'],
  ['Silver cup','Free the guardians in Epic.'],
  ['Gold cup','Bring back the sun in Legendary.'],
  ['Midnight cup','Beat all nine Nightmare maps.']
 ];
 const online=r=>r.players.filter(p=>p.online).length;
 const thresholds=[0,10,35,80,150,250];
 function gearInfo(t,id){
  const waves=t?.training?.[id]||0;
  const rank=thresholds.filter(n=>waves>=n).length-1;
  return {rank,waves,goal:thresholds[rank+1]}
 }
 function rank(xp){
  let n=0;
  while(n<100&&xp>=40*(n+1)+5*(n+1)**2)n++;
  return n
 }
 // Previous releases only stored XP for the current kingdom. Give each hero
 // the five wave XP for every prior map, then credit the actual XP on this map.
 function train(r,op){
  const t=r.team,s=r.s;
  t.tier??=0;
  t.xp??=TD.types.map(()=>r.map*40*5);
  t.training??={};
  if(!s)return;
  if(s.phase!=='wave'){
   const boost=[1,1.5,2.25,2.25][t.tier];
   s.xp.forEach((value,i)=>{
    t.xp[i]+=Math.floor(value*boost)-Math.floor((s.teamCredit?.[i]||0)*boost)
   });
   s.teamCredit=s.xp.slice();
   s.mastery=t.xp.map(rank)
  }
  if(op==='wave'&&['build','won'].includes(s.phase)&&s.teamTrained!==s.wave){
   s.teamTrained=s.wave;
   const armed=new Set(s.towers.filter(h=>h.c||h.d).map(h=>h.type+(h.c?'c':'d')));
   for(const id of armed)t.training[id]=(t.training[id]||0)+1
  }
  for(const h of s.towers){
   h.mastery=s.mastery[h.type];
   if(h.c||h.d)h.gearBonus=gearInfo(t,h.type+(h.c?'c':'d')).rank
  }
 }
 function progress(r,op){
  const s=r.s,t=r.team;
  if(!s||!t)return false;
  train(r,op);
  const completed=s.phase==='won'?40:s.phase==='build'?s.wave:Math.max(0,s.wave-1);
  const stage=40*r.map+completed;
  const waves=Math.max(t.waves,Math.min(1080,t.tier*360+stage));
  // Nightmare progress stays in the private save. It can earn a trophy but
  // cannot lower or inflate the ranked campaign completion percentage.
  if(t.tier===3)t.nightmare=Math.max(t.nightmare||0,stage);
  const unlocked=[waves>0,r.players.every(p=>s.towers.some(h=>h.owner===p.id)),op==='gift',
   new Set(s.towers.map(h=>h.type)).size===6,completed===10&&s.lives===s.maxLives&&s.phase==='build',
   s.towers.some(h=>h.c===5||h.d===5),waves>=40,waves>=160,waves>=320,waves>=360,
   waves>=720,waves>=1080,t.nightmare===360];
  const bits=unlocked.reduce((mask,on,i)=>on?mask|(1<<i):mask,t.bits);
  const changed=waves!==t.waves||bits!==t.bits;
  Object.assign(t,{waves,bits});
  return changed
 }
 function gate(r,op){
  if(!r.team||!r.s)return;
  if(online(r)<2&&['go','auto','again','advance'].includes(op))return 'Wait for one more teammate to return.';
  const finale=r.s.phase==='won'&&r.map===8;
  if(op==='again'&&finale)return 'Choose the next adventure.';
  if(op==='advance'&&(!finale||r.team.waves<Math.min(1080,360*((r.team.tier||0)+1))))
   return 'Finish all nine kingdoms first.'
 }
 const count=bits=>awards.filter((a,i)=>bits&(1<<i)).length;
 const scoreOrder=(a,b)=>b.waves-a.waves||count(b.bits)-count(a.bits)||a.id.localeCompare(b.id);
 globalThis.Expedition={title,codeOK,nameOK,tiers,awards,progress,gate,online,count,scoreOrder,banners,mascots,train,rank,gearInfo}
})();
