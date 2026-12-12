'use strict';
const assert=require('node:assert/strict');
require('../engine.js');
const paths=[[[-10,173],[210,173],[210,445],[446,445],[446,132],[720,132],[720,424],[898,424]], [[-10,430],[164,430],[164,135],[795,135],[795,420],[387,420],[387,281],[595,281]], [[-10,300],[172,300],[290,125],[448,125],[448,465],[640,465],[770,270],[900,270]]];
const spots=[
  [[350,240],[320,350],[535,218],[614,312],[280,240],[528,304]],
  [[280,230],[690,220],[495,360],[545,210],[620,350],[390,210]],
  [[360,230],[545,354],[390,362],[625,366],[350,299],[540,265]]
];

function simulate(map, difficulty, order, focus=true, useAbility=false, rank=0) {
  const s=TD.create(paths[map],difficulty,Array(6).fill(rank));
  const report=[];
  while(s.phase==='build' && s.wave<40){
    while(s.towers.length<order.length){
      const i=s.towers.length, [x,y]=spots[map][i];
      assert(TD.canPlace(s,x,y));
      if(!TD.place(s,order[i],x,y))break;
    }
    if(s.towers.length===order.length) {
      const schedule=[];
      for(let i=0;i<order.length;i++){
        for(const k of 'aababababb')schedule.push([s.towers[i],k]);
      }
      for(let i=0;i<schedule.length;i++){
        const index=focus?i:(i%order.length)*10+Math.floor(i/order.length);
        const [t,k]=schedule[index];
        const prior=focus?index%10:Math.floor(i/order.length);
        if(prior<t.a+t.b)continue;
        if(!TD.upgrade(s,t,k))break;
      }
    }
    assert(TD.start(s));
    while(s.phase==='wave'){
      TD.step(s,0.33333333333333);
      if(useAbility && s.enemies.length>4 && s.enemies.some(e=>e.dist>800))TD.ability(s);
    }
    if(s.wave%5===0||s.phase==='lost')report.push([s.wave,s.lives,s.coins,Math.round(s.time)].join('/'));
  }
  return {s,report};
}

if(process.argv.includes('--balance')){
  for(let d=0;d<3;d++)for(let map=0;map<3;map++){
    for(const [order,focus,useAbility,rank] of [
      [[0,1,2,3,4,5],false,false,0],
      [[0,1,2,3,4,5],true,false,0],
      [[2,1,3,5],true,false,0],
      [[5,1,3,2],true,true,0],
      [[1,2,5,0,3],true,true,30],
      [[3,1,0,4],true,true,30],
      [[0,0,0,0,0,0],false,false,0],
      [[5,1,4,2],true,true,30],
      [[3,4,1,2],true,true,30],
      [[2,4,1,3],true,true,30],
      [[5,4,1,3],true,true,0],
    ]){
      const {s,report}=simulate(map,d,order,focus,useAbility,rank);
      console.log('map',map,'diff',d,order.join(''),focus?'focus':'equal',rank,report.join(' '));
    }
  }
}

// Boundaries and economics
{
  const s=TD.create(paths[0]);
  for(const [x,y] of [[39,200],[40,59],[921,540],[920,541],[209,280],[120,222],[446,216],[720,400]])assert(!TD.canPlace(s,x,y));
  assert(TD.canPlace(s,120,223));
  assert(TD.canPlace(s,920,540));
  const t=TD.place(s,0,350,240);
  assert.equal(s.coins,240-TD.types[0].cost);
  assert(!TD.canPlace(s,415,240));
  assert(TD.canPlace(s,350,306));
  assert(!TD.place(s,4,320,350));
  assert(TD.upgrade(s,t,'a'));
  const refund=TD.refund(t);
  const before=s.coins;
  assert(TD.sell(s,t));
  assert.equal(s.coins,before+refund);
  assert(!TD.sell(s,t));
  assert(!TD.upgrade(s,t,'a'));
  assert(TD.start(s));
  assert(!TD.start(s));
  TD.step(s,90);
  assert.equal(s.lives,15);
  TD.start(s); TD.step(s,90);
  TD.start(s); TD.step(s,90);
  assert.equal(s.phase,'lost');
  assert(!TD.start(s));
  assert(!TD.place(s,0,350,240));
}
for(let i=0;i<6;i++){
  const s=TD.create(paths[0],0,Array(6).fill(30));
  s.coins=10000;
  const t=TD.place(s,i,350,240);
  assert(Math.abs(TD.stats(t).damage/TD.types[i].damage-1.3)<0.01);
  for(const track of ['a','b']){
    for(let j=0;j<5;j++){
      const def=TD.next(t,track);
      const before=s.coins;
      assert(def.desc && def.name && def.cost>0);
      assert(TD.upgrade(s,t,track));
      assert.equal(s.coins,before-def.cost);
    }
    assert.equal(TD.next(t,track),null);
    assert(!TD.upgrade(s,t,track));
  }
  assert(TD.start(s));
  TD.step(s,60);
  assert.equal(s.phase,'build');
  assert.equal(s.kills,TD.preview(1).count);
  assert.equal(s.xp[i],s.kills+5);
}
// Save and restore mid-wave, including status timers and a charged ability.
{
  const s=TD.create(paths[0]);
  TD.place(s,5,125,245);
  TD.start(s);
  TD.step(s,4.3);
  assert(s.enemies.some(e=>e.poison>0));
  const copy=JSON.parse(JSON.stringify(s));
  for(const game of [s,copy]){
    assert(TD.ability(game));
    assert.equal(game.cooldown,45);
    assert(!TD.ability(game));
    TD.step(game,60);
    assert.equal(game.phase,'build');
  }
  assert.deepEqual(s,copy);
}
// Verify a beginner strategy and a specialised hard strategy on all maps.
for(let map=0;map<3;map++)for(let difficulty=0;difficulty<3;difficulty++){
  const {s}=difficulty===0?simulate(map,0,[0,1,2,3,4,5],false):simulate(map,difficulty,[5,4,1,3],true,true);
  assert.equal(s.phase,'won','map '+map+', difficulty '+difficulty);
  assert.equal(s.wave,40);
  assert(s.lives>0);
  assert(s.score>0);
  assert(TD.start(s));
  assert.equal(s.wave,41);
  assert.equal(s.phase,'wave');
  TD.step(s,0.2);
  assert.equal(s.enemies[0].kind,TD.preview(41).kinds[0]);
}
console.log('All simulation checks passed, including 9 campaign wins and entry to endless mode.');
