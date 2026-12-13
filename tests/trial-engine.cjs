'use strict';
const assert=require('node:assert/strict');
require('../engine.js');
require('../atlas.js');
require('../terrain.js');
const board=(map,tier,mastery=[],seed=42)=>TD.applyTrial(TD.create(paths[map],0,mastery,map),tier,seed);

// An old Adventure board must not receive any new field or modifier.
assert.deepEqual(board(0,0),TD.create(paths[0]));
assert.deepEqual(board(0,1,[12,80,105]).mastery,[12,80,100,0,0,0]);
for(let tier=1;tier<=3;tier++){
  const s=board(0,tier);
  assert.equal(s.coins,[0,228,216,204][tier]);
  assert.equal(s.lives,[0,18,10,1][tier]);
  const t=TD.place(s,0,125,245);
  const gold=s.coins;
  TD.applyTrial(s,1,99);
  assert.equal(s.coins,gold);assert.equal(s.trial,tier);assert.equal(s.trialSeed,42);
  // Fractions of small coin drops survive tick boundaries and a reload.
  t.a=5;t.b=5;
  TD.start(s);TD.step(s,3);
  const copy=JSON.parse(JSON.stringify(s));
  TD.step(copy,120);TD.step(s,120);
  assert.deepEqual(copy,s);
  assert.equal(s.kills,10);
  assert.equal(s.coins-gold,Math.floor((10*4+47)*[0,.95,.9,.85][tier]));
  assert.equal(s.trialChange,(10*4+47)*[0,95,90,85][tier]%100);
}
const signs=seed=>Array.from({length:35},(_,i)=>TD.modifier(board(3,3,[],seed),i+6));
assert.equal(new Set(signs(42)).size,5);
assert.deepEqual(signs(42),signs(42));
assert.notDeepEqual(signs(42),signs(43));
for(let tier=1;tier<=3;tier++){
  const s=board(8,tier);
  s.wave=39;
  const info=TD.preview(40,s);
  TD.start(s);
  assert.equal(s.queue.length,info.count);
  assert.equal(s.queue.filter(k=>k==='titan').length,1);
  assert.equal(s.queue.filter(k=>k==='boss').length,tier===3?2:1);
  // Force a low-health spell phase. The king must not conjure his
  // emergency guard twice when a player resumes a mid-wave save.
  s.queue=['titan'];TD.step(s,.1);
  const king=s.enemies[0];
  king.hp=king.maxHp*.15;
  TD.step(s,.2);
  assert.equal(king.stage,tier===1?2:3);
  assert.equal(s.enemies.filter(e=>e.kind==='wisp').length,tier===1?0:2);
  const copy=JSON.parse(JSON.stringify(s));
  TD.step(s,5);TD.step(copy,5);
  assert.deepEqual(copy,s);
}

// Play one continuous career with no cheats or retries, including one
// Nightmare seed. Prioritise sites overlooking bends and crossings.
const spots=[[2,4,0,6],[6,3,5,4],[2,4,0,6],[2,7,6,1],[6,2,1,0],[8,9,5,2],[4,7,1,5],[4,7,6,2],[9,6,12,8]];
const xp=Array(6).fill(0),weapons={};
const rank=x=>{let n=0;while(n<100&&x>=40*(n+1)+5*(n+1)**2)n++;return n};
const gear=key=>[10,35,80,150,250].filter(n=>weapons[key]>=n).length;
for(let tier=0;tier<4;tier++)for(let map=0;map<9;map++){
  const s=board(map,tier,xp.map(rank));
  const focus=tier===3&&map===2;
  const order=focus?['4c','4c']:tier===3&&[1,3].includes(map)?['4c','1d','5d','2c']:['5c','4c','1d','2d'];
  while(s.phase==='build'){
    while(s.towers.length<order.length){
      const i=s.towers.length;
      if(focus&&i&&s.towers[0].c<5)break;
      if(!TD.place(s,+order[i][0],...sites[map][spots[map][i]]))break;
    }
    if(focus||s.towers.length===order.length)for(const [i,t] of s.towers.entries()){
      const path='aababababb'+order[i][1].repeat(5);
      while(t.a+t.b+t.c+t.d<15){
        if(!TD.upgrade(s,t,path[t.a+t.b+t.c+t.d]))break;
        if(t.c||t.d)t.gearBonus=gear(order[i]);
      }
      if(t.a+t.b+t.c+t.d<15)break;
    }
    TD.start(s);
    while(s.phase==='wave'){
      TD.step(s,1/3);
      if(!s.cooldown&&s.enemies.some(e=>e.dist>850&&(e.kind==='boss'||e.kind==='titan'||s.enemies.length>5)))TD.ability(s);
    }
    const trained=new Set();
    for(const [i,t] of s.towers.entries())if(t.c||t.d){
      const id=order[i];
      if(!trained.has(id))weapons[id]=(weapons[id]||0)+1;
      trained.add(id);t.gearBonus=gear(id);
    }
  }
  assert.equal(s.phase,'won',`Tier ${tier}, ${realms[map]}, wave ${s.wave}, ranks ${s.mastery}`);
  s.xp.forEach((v,i)=>xp[i]+=Math.floor(v*[1,1.5,2.25,2.25][tier]));
}
console.log('All 36 routes cleared with earned gold and XP, including Nightmare seed 42.');
