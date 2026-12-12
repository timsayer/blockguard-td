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
