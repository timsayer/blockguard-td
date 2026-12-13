const assert=require('node:assert/strict');
require('../atlas.js');require('../engine.js');require('../squad.js');require('../expedition.js');
const r=Squad.create('campaign',0,1);
r.team={bits:0,waves:0};
r.players=[0,1].map(id=>({id,online:true,ready:true}));
Squad.act(r,0,{op:'start'});
assert.equal(Expedition.progress(r,'start'),false);
const clear=()=>{
 assert(TD.start(r.s));
 r.s.queue=[];r.s.enemies=[];Squad.step(r,.1);
 Expedition.progress(r,'wave');
};
for(let i=0;i<10;i++)clear();
assert.equal(r.team.waves,10);
assert.ok(r.team.bits&16);
r.s.phase='lost';r.s.wave=11;Expedition.progress(r,'wave');
assert.equal(r.team.waves,10);
Squad.act(r,0,{op:'again'});clear();
assert.equal(r.team.waves,10);
for(let i=0;i<9;i++){
 while(r.s.phase==='build')clear();
 assert.equal(r.team.waves,(i+1)*40);
 assert.equal(r.s.phase,'won');
 if(i<8){assert(!Expedition.gate(r,'again'));Squad.act(r,0,{op:'again'})}
}
assert(Expedition.gate(r,'again'));assert.equal(r.team.waves,360);assert.ok(r.team.bits&512);
const example=[{waves:200,bits:3},{waves:200,bits:7},{waves:360,bits:1},{waves:199,bits:1023}];
example.sort(Expedition.scoreOrder);
assert.deepEqual(example.map(x=>x.bits),[1,7,3,1023]);
console.log('Campaign transitions, retry, victory, award gates and rankings passed.');

// No packet from either player sets the tier, seed, resources or mastery.
const next=()=>Squad.act(r,0,{op:'advance',tier:3,map:7,waves:5000,mastery:100,seed:0});
assert(Squad.act(r,1,{op:'advance'}));
r.players[1].online=false;assert(next());r.players[1].online=true;
for(const tier of [1,2,3]){
 const previousXP=r.team.xp.slice();
 assert(!next());
 Expedition.progress(r,'advance');
 assert.equal(r.team.tier,tier);
 assert.equal(r.s.trial,tier);
 assert.equal(r.map,0);
 assert.equal(r.s.maxLives,[25,18,10,1][tier]);
 assert.equal(r.players[0].gold,[200,190,180,170][tier]);
 assert.deepEqual(r.s.mastery,previousXP.map(Expedition.rank));
 assert.equal(r.s.towers.length,0);
 assert(next());
 assert(!Squad.act(r,0,{op:'place',hero:0,x:120,y:100}));
 assert(!Squad.act(r,0,{op:'upgrade',id:1,track:'c'}));
 const training=r.team.training['0c']||0;
 for(let i=0;i<9;i++){
  if(i===0){
   r.s.xp[0]=60;
   clear();
   const now=r.team.xp[0];
   assert.equal(now-previousXP[0],Math.floor(r.s.xp[0]*[1,1.5,2.25,2.25][tier]));
   Expedition.progress(r,'wave');
   assert.equal(r.team.xp[0],now);
   assert.equal(r.team.training['0c'],training+1);
   assert.equal(r.s.towers[0].mastery,Expedition.rank(now));
   for(let j=1;j<10;j++)clear();
   assert.equal(r.s.towers[0].gearBonus,Expedition.gearInfo(r.team,'0c').rank);
   assert.ok(r.s.towers[0].gearBonus>0);
   if(tier===3){
    const loaded=JSON.parse(JSON.stringify(r));
    assert(TD.modifier(loaded.s,11));
    assert.equal(TD.modifier(loaded.s,11),TD.modifier(r.s,11))
   }
  }
  while(r.s.phase==='build')clear();
  assert.equal(r.team.waves,Math.min(1080,tier*360+(i+1)*40));
  if(i!==8){
   assert(next());
   assert(!Squad.act(r,0,{op:'again'}));Expedition.progress(r,'again');
   assert.equal(r.map,i+1);
   assert.equal(r.s.trial,tier)
  }
 }
 assert.equal(r.s.phase,'won');
 assert(r.team.bits&(1<<(9+tier)));
 assert(Squad.act(r,0,{op:'again'}))
}
assert(!next());assert.equal(r.team.waves,1080);assert.equal(r.team.nightmare,360);
assert.equal(r.team.tier,3);assert.equal(r.map,0);
// Completion from a pre-upgrade Worker. Old team wins unlock Epic immediately.
r.team={bits:512,waves:360};r.map=8;r.s=TD.create(paths[8],0,[],8);
Object.assign(r.s,{wave:40,phase:'won',xp:[100,200,0,0,0,0]});
assert(!next());
assert.equal(r.team.tier,1);assert.equal(r.team.waves,360);
assert.deepEqual(r.team.xp,[1700,1800,1600,1600,1600,1600]);
assert.deepEqual(r.s.mastery,r.team.xp.map(Expedition.rank));
console.log('Team progression through 1,080 campaign and 360 Nightmare waves, mastery, trophies, host locks and legacy migration passed.');
