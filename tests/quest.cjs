'use strict';
const assert=require('node:assert/strict');
require('../atlas.js');
require('../terrain.js');
require('../engine.js');

// Suggested sites on the new playfield remain usable together and do not
// collide with the exit castle, controls or one another.
{
  const s=TD.create(paths[8],0,[],8);
  assert(s.lengths.at(-1)>3800);
  s.coins=5000;
  const [cx,cy]=s.path.at(-1);
  for(const [x,y] of sites[8]){
    assert(!(Math.abs(x-cx)<55&&y>cy-127&&y<cy+22));
    assert(!(x<235&&y<69||x<103&&y>486||x>766&&y>515));
    assert(TD.place(s,0,x,y));
  }
}

for(let m=0;m<9;m++){
  const s=TD.create(paths[m],0,[],m);
  assert.equal(TD.preview(40,s).sovereign,m);
  assert.equal(TD.preview(35,s).sovereign,null);
  assert.equal(TD.preview(40,{chapter:1,map:m}).sovereign,null);
  assert(TD.bossTips[m]);
  s.wave=39;
  assert(TD.start(s));
  while(!s.enemies.some(e=>e.sovereign===m)&&s.time<30)TD.step(s,.1);
  const crown=s.enemies.find(e=>e.sovereign===m);
  assert(crown);
  assert.equal(crown.leak,m===8?s.maxLives:6);
  // Stress every spell and phase transition across mid-boss restores.
  crown.hp*=.27;
  const copy=JSON.parse(JSON.stringify(s));
  TD.step(s,2.5);TD.step(copy,2.5);
  assert.deepEqual(s,copy);
  if(m===6||m===8)assert.equal(crown.stage,2);
  if(m===7)assert(crown.hp/crown.maxHp>=.42);
  if(m===8)assert(s.enemies.some(e=>e.kind==='ward'));
}

// Jump between test waves in the same sandbox without changing the roster.
{
  const s=TD.create(paths[0]);
  assert(TD.sandboxWave(s,1));
  const tower=TD.place(s,0,125,245);
  for(const k of 'aaaaabbbbbddddd')assert(TD.upgrade(s,tower,k));
  assert(TD.start(s));
  TD.step(s,90);
  assert(tower.kills>0);
  assert(s.xp.every(v=>v===0));
  assert(TD.sandboxWave(s,100));
  assert.equal(s.towers[0],tower);
  assert.equal(tower.d,5);
  assert.equal(s.wave,99);
  assert(!TD.sandboxWave(s,101));
  assert(TD.start(s));TD.step(s,3);
  assert(s.enemies.length);
  assert(TD.sandboxWave(s,5));
  assert(!s.enemies.length&&!s.queue.length);
  assert.equal(s.phase,'build');
  assert.equal(s.wave,4);
}

// The week number determines the formations. Progress on the regular
// campaign cannot grant an extra advantage here.
{
  function seed(week){
    const s=TD.create(paths[3],2,[30,30,30,30,30,30],3,4);
    s.week=week;
    assert.equal(s.difficulty,1);
    assert(!TD.sandboxWave(s,10));
    const t=TD.place(s,0,...sites[3][0]);
    t.gearBonus=5;
    assert.equal(TD.stats(t).damage,TD.types[0].damage);
    s.wave=19;
    TD.start(s);
    return s.queue;
  }
  assert.deepEqual(seed(99),seed(99));
  assert.notDeepEqual(seed(99),seed(100));
  assert(seed(99).includes('titan'));
}

// Spend only earned gold on a realistic four-hero team.
function play(map,chapter,spots){
  const s=TD.create(paths[map],0,[],map,chapter);
  s.week=3000;
  const order=[5,4,1,2];
  const weapons=['c','c','d','d'];
  while(s.phase==='build'){
    while(s.towers.length<4){
      const i=s.towers.length;
      if(!TD.place(s,order[i],...sites[map][spots[i]]))break;
    }
    if(s.towers.length===4)for(const [i,t] of s.towers.entries()){
      const path='aababababb'+weapons[i].repeat(5);
      while(t.a+t.b+t.c+t.d<15){
        if(!TD.upgrade(s,t,path[t.a+t.b+t.c+t.d]))break;
      }
      if(t.a+t.b+t.c+t.d<15)break;
    }
    assert(TD.start(s));
    while(s.phase==='wave'){
      TD.step(s,1/3);
      if(!s.cooldown&&s.enemies.some(e=>e.dist>850&&(e.kind==='boss'||e.kind==='titan'||s.enemies.length>5)))TD.ability(s);
    }
  }
  assert.equal(s.phase,'won');
  return s;
}
const weekly=play(7,4,[4,7,6,2]);
assert.equal(weekly.wave,20);
assert(weekly.xp.every(v=>v===0));
assert(!TD.start(weekly));
const fortress=play(8,0,[9,6,12,8]);
assert.equal(fortress.wave,40);
assert(TD.start(fortress));
assert.equal(fortress.wave,41);
console.log('Fortress, nine sovereigns, sandbox and seeded weekly challenge passed.');
