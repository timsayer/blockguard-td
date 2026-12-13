'use strict';
const assert=require('node:assert/strict');
require('../engine.js');
require('../atlas.js');
require('../terrain.js');
const spots=[[2,4,0,6],[6,3,5,4],[2,4,0,6],[2,7,6,1],[6,2,1,0],[8,9,5,2],[4,7,1,5],[4,7,6,2],[9,6,12,8]];
const Shorts=require('../shorts.js');
// Try fresh heroes first and then higher ranks for tougher fights.
function attempt(mode,m,d,order,rank=0){
 const s=TD.create(paths[m],Math.min(2,d),Array(6).fill(rank),m);
 Shorts.configure(s,mode,d);
 let played=0;
 while(s.phase==='build'){
  while(s.towers.length<order.length){
   const i=s.towers.length;
   if(!TD.place(s,+order[i][0],...sites[m][spots[m][i]]))break;
  }
  for(const [i,t] of s.towers.entries()){
   if(s.wave===39&&t.type===4)t.target='strong';
   if(t.c||t.d)t.gearBonus=Math.floor(rank/20);
   const path='aababababb'+order[i][1].repeat(5);
   while(t.a+t.b+t.c+t.d<15&&TD.upgrade(s,t,path[t.a+t.b+t.c+t.d])){}
   if(t.a+t.b+t.c+t.d<15)break;
  }
  assert(TD.start(s));
  played++;
  assert.equal(s.wave,played*(mode==='bossRush'?5:1));
  if(mode==='skirmish'&&played===10)assert(s.queue.includes('titan'));
  while(s.phase==='wave'){
   TD.step(s,1/3);
   if(!s.cooldown&&s.enemies.some(e=>e.shell>0||e.dist>850&&(e.kind==='boss'||e.kind==='titan'||s.enemies.length>5)))TD.ability(s);
  }
  if(s.phase==='build')Shorts.advance(s,mode);
 }
 if(s.phase==='won')assert.equal(played,mode==='skirmish'?10:mode==='pickPlay'?40:8);
 return s;
}
const plans=[['5c','4c','1d','2d'],['4c','1d','5c'],['4c'],['5c','4c'],['4c','4c'],['0c','1d'],['4c','1d','4c'],['5d','4c','4c','4c'],['4c','4c','1d'],['4c','4c','4c']];
// Verify the Elite shield counter, last stand and castle loss rule.
const showdown=TD.create(paths[0],2,[],0);
Shorts.configure(showdown,'bossRush',3);
showdown.wave=39;
assert(TD.start(showdown));
showdown.queue=['titan'];TD.step(showdown,.05);
const finalBoss=showdown.enemies[0];
assert.equal(finalBoss.rushTier,5);
assert.equal(finalBoss.leak,showdown.maxLives);
finalBoss.hp=finalBoss.maxHp*.5;
TD.step(showdown,.05);
assert(finalBoss.shell>0&&showdown.enemies.some(e=>e.kind==='dasher'));
assert(TD.ability(showdown));
assert.equal(finalBoss.shell,0);
finalBoss.hp=finalBoss.maxHp*.24;
TD.step(showdown,1);
assert(finalBoss.lastStand&&showdown.enemies.filter(e=>e.kind==='wisp').length===2);
finalBoss.dist=showdown.lengths.at(-1);
TD.step(showdown,.1);
assert.equal(showdown.phase,'lost');
assert.equal(showdown.lives,0);
const failed=[];
for(const mode of ['skirmish','bossRush','pickPlay'])for(let m=0;m<9;m++)for(let d=0;d<(mode==='bossRush'?4:3);d++){
 let s;
 for(const rank of [0,40,80,100]){
  for(const order of plans){
   s=attempt(mode,m,d,order,rank);
   if(s.phase==='won')break;
  }
  if(s.phase==='won'){if(rank||d===3)console.log('cleared',mode,m,d,rank);break}
 }
 if(s.phase!=='won')failed.push([mode,m,d,s.wave]);
}
assert.deepEqual(failed,[]);
console.log('90 single-session battles cleared.');
