'use strict';
const assert=require('node:assert/strict');
for(const file of ['atlas','engine','fortress','expedition','squad'])require('../'+file+'.js');
const clone=s=>JSON.parse(JSON.stringify(s));
const fresh=(tier,seed=42)=>TD.applyTrial(TD.create(paths[8],0,[],8),tier,seed);
const begin=(tier,seed=42)=>{
 const s=fresh(tier,seed);
 s.wave=5;
 const forecast=TD.fortress(s,6),preview=TD.preview(6,s);
 assert.ok(Fortress.hint(s));
 assert(TD.start(s));
 assert.equal(preview.count,s.queue.length);
 assert.equal(s.raid.kind,forecast.kind);
 assert.equal(s.raid.bend,forecast.bend);
 return s;
};
for(let tier=0;tier<4;tier++){
 const s=fresh(tier);
 for(let wave=1;wave<=41;wave++){
  if(!tier||wave<6||wave===41)assert.equal(TD.fortress(s,wave),null);
  if(tier&&wave>=6&&(wave===6||wave%5===0))
    assert.equal(TD.fortress(s,wave).kind,['','mirror','storm','bats'][tier]);
  assert.deepEqual(TD.fortress(s,wave),TD.fortress(clone(s),wave));
  assert.equal(TD.fortress({...s,map:7},wave),null);
  assert.equal(TD.fortress({...s,chapter:4},wave),null);
 }
}
// The build warning and the real spawn agree for each gate location.
// No side entry can begin beyond the inner loop.
for(const tier of [1,3]){
 const bends=new Set();
 for(let seed=0;seed<80;seed++){
  const s=begin(tier,seed),index=s.raid.bend;
  bends.add(index);
  assert(s.lengths.at(-1)-s.lengths[index]>1500);
  assert(s.spawnGap*s.raid.sentries[0]>3);
  const control=clone(s);delete control.raid;
  TD.step(s,s.spawnGap*8.5);TD.step(control,s.spawnGap*8.5);
  assert.equal(s.enemies.length,9);
  assert.deepEqual(s.enemies,control.enemies);
  const copy=clone(s);
  TD.step(s,s.spawnGap*.8);TD.step(copy,s.spawnGap*.8);
  assert.deepEqual(s,copy);

  const rider=s.enemies[9];
  assert.equal(rider.segment,index+1);
  assert(rider.dist>=s.lengths[index]&&rider.dist<s.lengths[index]+160);
  TD.step(s,s.spawnGap);
  assert.equal(s.enemies.filter(e=>e.bat).length,tier===3?2:0);
  if(tier===3){
   assert.match(Fortress.hint(s),/5s/);
   for(const e of s.enemies)if(e.bat)e.hp=1;
   assert(TD.ability(s));
   assert.equal(s.cooldown,TD.cooldown-10);
  }
  assert.equal(Fortress.hint(s),'');
 }
 assert.equal(bends.size,tier===3?5:3);
}
// Lightning only accelerates ordinary monsters travelling along a marked
// strip. Burst suppresses both strips and reloading preserves the countdown.
{
 const s=begin(2);
 TD.step(s,.1);
 const e=s.enemies[0];
 e.dist=s.raid.strips[0][0]+1;
 const before=e.dist,royal=clone(s);
 royal.enemies[0].kind='boss';
 TD.step(s,.1);TD.step(royal,.1);
 assert(Math.abs(e.dist-before-e.speed*.15)<1e-6);
 assert(Math.abs(royal.enemies[0].dist-before-e.speed*.10)<1e-6);
 assert(TD.ability(s));
 assert.equal(s.raid.calm,8);
 assert.match(Fortress.hint(s),/quiet/);
 e.stun=0;
 const safe=e.dist;TD.step(s,.1);
 assert(Math.abs(e.dist-safe-e.speed*.1)<1e-6);
 const copy=clone(s);
 TD.step(copy,8);TD.step(s,8);
 assert.equal(s.raid.calm,0);assert.deepEqual(s,copy);
}
// A co-op room and a rejoining browser see the same enemy positions.
for(const tier of [1,2,3]){
 const r=Squad.create('campaign',8,1);
 r.players=[0,1,2].map(id=>({id,online:true,ready:true}));
 r.team={tier,waves:360*tier,bits:0};
 assert(!Squad.act(r,0,{op:'start'}));
 r.s.wave=5;
 assert(TD.start(r.s));Squad.step(r,5);
 const restored=clone(r);
 Squad.step(r,4);Squad.step(restored,4);
 assert.deepEqual(r,restored);
}
// In-flight games from before the update keep their old wave until it is
// finished. No retroactive fast-forward through a gate on restore.
{
 const s=begin(1);
 delete s.raid;
 TD.step(s,9);
 assert(s.enemies[9].dist<150);
 assert.doesNotThrow(()=>Fortress.hint(s));
}
console.log('Fortress forecasts, side entrances, shields, storm, Bat Flights and saved team snapshots passed.');
