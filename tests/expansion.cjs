const assert=require('node:assert/strict');
require('../engine.js');
require('../atlas.js');
require('../terrain.js');
// Original saves have no chapter, map, weapon levels or extra status timers.
{
  const s=TD.create(paths[0]);
  const t=TD.place(s,5,125,245);
  delete t.c;delete t.d;
  delete s.map;delete s.chapter;
  assert(TD.start(s));TD.step(s,4.3);
  for(const e of s.enemies){delete e.age;delete e.ward}
  assert(TD.upgrade(s,t,'c'));
  assert.equal(t.c,1);
  assert.equal(TD.next(t,'d'),null);
  TD.step(s,100);
  assert.equal(s.phase,'build');
  assert(TD.start(s));TD.step(s,100);
  assert(s.enemies.every(e=>Number.isFinite(e.dist)));
}
// Verify the actual choice and all 60 weapon upgrades, including two
// different copies of one hero on the same battlefield.
{
  const names=new Set();
  for(let type=0;type<6;type++){
    const s=TD.create(paths[0]);
    s.coins=30000;
    for(const key of ['c','d']){
      const opposite=key==='c'?'d':'c';
      const t=TD.place(s,type,key==='c'?130:300,250);
      assert(t);
      assert.equal(TD.next(t,key).name,TD.weapons[type][key==='c'?0:1]);
      for(let tier=1;tier<=5;tier++){
        const choice=TD.next(t,key),gold=s.coins;
        assert(choice.name&&choice.desc&&choice.cost>0);
        names.add(choice.name);
        assert(TD.upgrade(s,t,key));
        assert.equal(t[key],tier);
        assert.equal(s.coins,gold-choice.cost);
        assert.equal(TD.next(t,opposite),null);
        assert(!TD.upgrade(s,t,opposite));
      }
      assert(!TD.upgrade(s,t,key));
      assert(TD.upgrade(s,t,'a')&&TD.upgrade(s,t,'b'));
      const damage=TD.stats(t).damage;
      t.gearBonus=5;
      assert(Math.abs(TD.stats(t).damage-damage*1.1)<.01);
    }
    assert(TD.start(s));TD.step(s,120);
    assert(s.towers.every(t=>Number.isFinite(t.damage)&&Number.isFinite(t.timer)));
    assert.equal(s.lives,s.maxLives);
  }
  assert.equal(names.size,60);
}
// Elite formations and status effects remain reproducible after a reload.
{
  const s=TD.create(paths[7],2,[],7,3);
  s.wave=39;
  const wave=TD.preview(40,s);
  assert(wave.boss&&wave.kinds.includes('titan'));
  assert(TD.start(s));
  assert.equal(s.queue.filter(k=>k==='titan').length,2);
  assert(wave.count===s.queue.length);
  for(const kind of ['wisp','dasher','ward'])assert(wave.kinds.includes(kind));
  TD.step(s,20);
  assert(s.enemies.some(e=>e.ward>0));
  assert(TD.ability(s));
  TD.step(s,2.5);
  assert(s.enemies.some(e=>e.kind==='wisp'&&e.blinked));
  const copy=JSON.parse(JSON.stringify(s));
  TD.step(s,6);
  TD.step(copy,6);
  assert.deepEqual(copy,s);
}
console.log('Weapon upgrades, classic save compatibility and elite encounters passed.');

// Attempt a campaign with an automated placement and upgrade strategy.
// Only the winning attempt contributes time and rank progress. No external
// storage, pause time, fast-forwarding or leaderboards are involved.
// Select strategic spots next to turns and crossings.
const corners=paths.map((path,map)=>{
  const s=TD.create(path);
  return sites[map].map(([x,y])=>{
    assert(TD.canPlace(s,x,y));
    let value=0;
    for(let i=1;i<path.length;i++){
      const [a,b]=path[i-1],[c,d]=path[i],L=Math.hypot(c-a,d-b);
      for(let j=0;j<L;j+=10){
        const r=Math.hypot(a+(c-a)*j/L-x,b+(d-b)*j/L-y);
        value+=+(r<145)+.5*(r<220);
      }
    }
    return {x,y,value};
  }).sort((a,b)=>b.value-a.value);
});
const history={};
const ranks=[10,35,80,150,250];
const plans=[
 [[5,4,1,2],['c','c','d','d']],
 [[5,1,4,3],['d','d','c','d']],
 [[2,4,1,5],['d','c','d','c']],
 [[4,1,5,2],['c','d','d','c']],
 [[0,1,4,3],['c','d','c','d']],
 [[5,4,1,2],['d','c','d','d']],
 [[2,4,1,2],['c','c','d','d']]
];
function trial(map,chapter,difficulty,strategy,rank){
  const s=TD.create(paths[map],difficulty,rank,map,chapter);
  const [order,branches]=plans[strategy];
  const practice={};
  const schedule='aababababbwwwww';
  while(s.phase==='build'){
    while(s.towers.length<order.length){
      const i=s.towers.length, {x,y}=corners[map][i];
      const t=TD.place(s,order[i],x,y);
      if(!t)break;
    }
    if(s.towers.length===order.length){
      for(const i of [0,1,2,3]){
        const t=s.towers[i];
        while(t.a+t.b+t.c+t.d<schedule.length){
          const key=schedule[t.a+t.b+t.c+t.d];
          if(!TD.upgrade(s,t,key==='w'?branches[i]:key))break;
          if(key==='w'){
            const id=t.type+branches[i];
            t.gearBonus=ranks.filter(n=>(history[id]||0)+(practice[id]||0)>=n).length;
          }
        }
        if(t.a+t.b+t.c+t.d<schedule.length)break;
      }
    }
    assert(TD.start(s));
    while(s.phase==='wave'){
      TD.step(s,1/3);
      if(!s.cooldown && s.enemies.some(e=>e.dist>850 && (e.kind==='titan'||e.kind==='boss'||s.enemies.length>5)))TD.ability(s);
    }
    if(s.phase!=='lost'){
      const weapons=new Set(s.towers.filter(t=>t.c||t.d).map(t=>t.type+(t.c?'c':'d')));
      for(const id of weapons)practice[id]=(practice[id]||0)+1;
      for(const t of s.towers)if(t.c||t.d){
        const id=t.type+(t.c?'c':'d');
        t.gearBonus=ranks.filter(n=>(history[id]||0)+practice[id]>=n).length;
      }
    }
  }
  if(s.phase==='won')for(const id in practice)history[id]=(history[id]||0)+practice[id];
  return s;
}
const xp=Array(6).fill(0);
function mastery(points){
  let n=0;
  while(n<30&&points>=40*(n+1)+5*(n+1)**2)n++;
  return n;
}
const minutes=[];
for(let difficulty=0;difficulty<3;difficulty++){
  for(let chapter=0;chapter<4;chapter++){
    for(let map=0;map<8;map++){
      let run;
      for(const plan of [0,3,5,2,6,1,4]){
        run=trial(map,chapter,difficulty,plan,xp.map(mastery));
        if(run.phase==='won')break;
      }
      assert.equal(run.phase,'won',realms[map]+' chapter '+chapter+' difficulty '+difficulty);
      assert.equal(run.wave,40);
      minutes.push(run.time/60);
      run.xp.forEach((v,i)=>xp[i]+=v);
      assert(TD.start(run));
      assert.equal(run.wave,41);
    }
  }
}
const hours=minutes.reduce((a,b)=>a+b,0)/60;
console.log('Completed '+minutes.length+' campaigns in '+hours.toFixed(2)+' active hours at 1×. Winning runs only. No build time or retries included.');
console.log('Per campaign: '+Math.min(...minutes).toFixed(1)+' to '+Math.max(...minutes).toFixed(1)+' minutes.');
