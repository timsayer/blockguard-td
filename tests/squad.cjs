const assert = require('node:assert/strict');
require('../atlas.js');require('../terrain.js');require('../engine.js');require('../squad.js');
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
// Test all team sizes on every map without skipping waves or awarding gold.

const spots=[[2,4,0,6],[6,3,5,4],[2,4,0,6],[2,7,6,1],[6,2,1,0],[8,9,5,2],[4,7,1,5],[4,7,6,2],[9,6,12,8]];
for(const kind of ['skirmish','boss','elite'])for(const n of [2,3,4])for(let map=0;map<9;map++){
 const r=match(kind,map,n),s=r.s;
 if(kind==='skirmish'){
 assert(s.skirmish&&s.lives===15&&!r.team);
 assert(r.players.every(p=>p.gold===250));
 assert.equal(TD.preview(10,s).kinds.includes('titan'),true);
 }else assert(s.bossRush&&s.wave===4&&r.players.every(p=>p.gold===550));
 for(let i=0;i<n;i++){
  const [x,y]=sites[map][spots[map][i]];
  assert(!Squad.act(r,i,{op:'place',hero:[5,4,1,2][i],x,y}));
 }
 while(s.phase==='build'){
  for(const t of s.towers){
   const route='aababababbccccc';
   while(t.a+t.b+t.c<15&&!Squad.act(r,t.owner,{op:'upgrade',id:t.id,track:route[t.a+t.b+t.c]})){}
  }
  if(s.elite){
   for(let i=0;i<n;i++){
    const t=s.towers[i],pos=sites[map].find(([x,y])=>Squad.ground(s,x,y));
    if(t.a+t.b+t.c===15&&pos&&r.players[i].gold>=180)Squad.act(r,i,{op:'place',hero:4,x:pos[0],y:pos[1]});
   }
  }
  if(s.bossRush&&s.wave===39)for(const t of s.towers)if(t.type===4)Squad.act(r,t.owner,{op:'target',id:t.id});
  assert(!Squad.act(r,0,{op:'go'}));
  while(s.phase==='wave'){
   Squad.step(r,.2);
   if(!s.cooldown&&s.enemies.some(e=>e.shell>0||e.dist>800&&(e.kind==='boss'||e.kind==='titan')))Squad.act(r,0,{op:'burst'});
  }
 }
 if(kind==='skirmish')assert(Math.abs(s.teamScale-(1+.38*(n-1))*1.7)<1e-8);
 assert.equal(s.wave,kind==='skirmish'?10:40);assert.equal(s.phase,'won',kind+' map '+map+' team '+n);
 assert(Squad.act(r,0,{op:'go'}));
 assert(!Squad.act(r,0,{op:'again'}));
 assert(r.s!==s&&r.s.wave===(kind==='skirmish'?0:4)&&!r.s.towers.length&&r.map===map);
}
console.log('32 owned towers on every map, all team modes and 81 full Quick Battle and Boss Rush matches passed.');

// Real time spent in a build break must be independent of combat speed.
for(const kind of ['campaign','survival','weekly','skirmish','boss','elite','sandbox']){
 const r=match(kind,0,2),s=r.s;
 const act=op=>assert(!Squad.act(r,0,{op}));
 for(const op of ['auto','speed','go'])assert.match(Squad.act(r,1,{op}),/host/);
 for(const speed of [2,3,1,2,3]){act('speed');assert.equal(r.speed,speed)}
 assert(!Squad.act(r,1,{op:'place',hero:0,x:120,y:100}));
 act('auto');Squad.step(r,4);assert.equal(s.phase,'build');act('go');
 Squad.step(r,.1);assert(Math.abs(s.time-.3)<.0001);
 act('go');Squad.step(r,4);assert(r.paused&&s.phase==='wave');act('go');
 function finish(){s.queue=[];s.enemies=[];Squad.step(r,.1)}
 finish();assert.equal(r.wait,3);Squad.step(r,2.9);assert.equal(s.phase,'build');
 act('go');assert(!r.wait&&!r.auto);Squad.step(r,1);assert.equal(s.phase,'build');
 act('auto');act('go');
 const end=kind==='skirmish'?10:kind==='weekly'?20:40;
 while(s.wave<end){
  const n=s.wave;
  finish();assert.equal(r.wait,3);
  Squad.step(r,3);assert.equal(s.phase,'wave');assert.equal(s.wave,n+(s.bossRush?5:1))
 }
 finish();
 if(kind==='survival'){Squad.step(r,3);assert.equal(s.wave,41)}
 else assert(s.phase==='won'&&!r.auto&&!r.wait);
}
console.log('All seven modes, 3x speed, host controls, Auto breaks, cancellation and victory passed.');
