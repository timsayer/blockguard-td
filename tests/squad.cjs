const assert = require('node:assert/strict');
require('../atlas.js');require('../engine.js');require('../squad.js');
function match(kind,map=0,n=4) {
 const r=Squad.create(kind,map,2904);
 r.players=Array.from({length:n},(_,id)=>({id,online:true,ready:true,name:'Player'+id}));
 assert(!Squad.act(r,0,{op:'start'}));
 return r;
}
for(let map=0;map<9;map++){
 const r=match('sandbox',map);
 for(let y=70;y<=535;y+=10)for(let x=50;x<=910;x+=10)
  if(r.s.towers.length<32&&Squad.ground(r.s,x,y))
   assert(!Squad.act(r,r.s.towers.length%4,{op:'place',hero:1,x,y}));
 assert.equal(r.s.towers.length,32);
 assert(Squad.act(r,1,{op:'place',hero:1,x:80,y:80}));
 assert(Squad.act(r,1,{op:'sell',id:1}));
 assert(Squad.act(r,1,{op:'upgrade',id:1,track:'a'}));
 assert(!Squad.act(r,0,{op:'upgrade',id:1,track:'d'}));
 assert(Squad.act(r,0,{op:'upgrade',id:1,track:'c'}));
 assert(Squad.act(r,0,{op:'upgrade',id:1,track:'owner'}));
}
for(const kind of ['campaign','boss','survival','weekly','sandbox']){
 const r=match(kind,0,2);
 assert(!Squad.act(r,1,{op:'place',hero:0,x:120,y:100}));
 const original=r.s;
 for(let i=0;i<(kind==='weekly'?20:kind==='boss'?8:40);i++){
  assert(!Squad.act(r,0,{op:'go'}));
  if(kind==='boss')assert.equal(r.s.wave,5*(i+1));
  // Isolate wave transitions from the separate engine and browser combat tests.
  r.s.queue=[];r.s.enemies=[];
  Squad.step(r,.1);
 }
 assert.equal(r.s.phase,kind==='survival'?'build':'won');
 if(kind==='campaign'){
  assert(!Squad.act(r,0,{op:'again'}));assert.equal(r.map,1);assert.notEqual(r.s,original)
 }
 if(kind==='survival'){assert(!Squad.act(r,0,{op:'go'}));assert.equal(r.s.wave,41)}
}
console.log('32 owned towers on every map, ownership and all five team modes passed.');
