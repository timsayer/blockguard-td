'use strict';
const assert=require('node:assert/strict');
require('../engine.js');
require('../atlas.js');
require('../terrain.js');
const spots=[[2,4,0,6],[6,3,5,4],[2,4,0,6],[2,7,6,1],[6,2,1,0],[8,9,5,2],[4,7,1,5],[4,7,6,2],[9,6,12,8]];
const Shorts=require('../shorts.js');
// No career mastery, unlimited funds or boosted damage.
function attempt(mode,m,d,order){
 const s=TD.create(paths[m],d,[],m);
 Shorts.configure(s,mode,d);
 let played=0;
 while(s.phase==='build'){
  while(s.towers.length<order.length){
   const i=s.towers.length;
   if(!TD.place(s,+order[i][0],...sites[m][spots[m][i]]))break;
  }
  for(const [i,t] of s.towers.entries()){
   if(s.wave===39&&m===8&&t.type===4)t.target='strong';
   const path='aababababb'+order[i][1].repeat(5);
   while(t.a+t.b+t.c+t.d<15&&TD.upgrade(s,t,path[t.a+t.b+t.c+t.d])){}
   if(t.a+t.b+t.c+t.d<15)break;
  }
  assert(TD.start(s));
  played++;
  assert.equal(s.wave,played*(mode==='skirmish'?1:5));
  if(mode==='skirmish'&&played===10)assert(s.queue.includes('titan'));
  while(s.phase==='wave'){
   TD.step(s,1/3);
   if(!s.cooldown&&s.enemies.some(e=>e.dist>850&&(e.kind==='boss'||e.kind==='titan'||s.enemies.length>5)))TD.ability(s);
  }
  if(s.phase==='build')Shorts.advance(s,mode);
 }
 if(s.phase==='won')assert.equal(played,mode==='skirmish'?10:8);
 return s;
}
const failed=[];
for(const mode of ['skirmish','bossRush'])for(let m=0;m<9;m++)for(let d=0;d<3;d++){
 let s;
 for(const order of [['5c','4c','1d','2d'],['4c','1d','5c'],['4c'],['5c','4c'],['4c','4c'],['0c','1d'],['4c','1d','4c'],['5d','4c','4c','4c']]){
  s=attempt(mode,m,d,order);
  if(s.phase==='won')break;
 }
 if(s.phase!=='won')failed.push([mode,m,d,s.wave]);
}
assert.deepEqual(failed,[]);
console.log('All 54 solo Skirmish and Boss Rush battles won with fresh heroes.');
