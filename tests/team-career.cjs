// A full, reproducible playthrough. Only the random seed is fixed. Every
// placement, gift and upgrade must pass the shared rules and cost real gold.
'use strict';
const assert=require('node:assert/strict');
for(const file of ['engine','atlas','terrain','squad','expedition'])require('../'+file+'.js');
const spots=[[2,4,0,6],[6,3,5,4],[2,4,0,6],[2,7,6,1],[6,2,1,0],[8,9,5,2],[4,7,1,5],[4,7,6,2],[9,6,12,8]];
function play(players){
 const r=Squad.create('campaign',0,1);
 r.team={waves:0,bits:0};
 r.players=Array.from({length:players},(_,id)=>({id,ready:true,online:true}));
 const act=(id,op,more={})=>{
  if(Squad.act(r,id,{op,...more}))return false;
  Expedition.progress(r,op);
  return true
 };
 for(let i=0;i<36;i++){
  const map=i%9,tier=Math.floor(i/9),night=tier===3;
  assert(act(0,i===0?'start':map?'again':'advance'));
  const s=r.s;
  assert.equal(s.map,map);
  assert.equal(s.trial||0,tier);
  if(tier)assert.equal(s.trialSeed,43);
  const order=night?['4c','1d','5c','2d']:['5c','4c','1d','2d'];
  // Give Ranger an early lead. Each member still has to fund their own heroes.
  if(night)act(1,'gift',{to:0});
  while(s.phase==='build'){
   if(night&&s.wave&&s.wave<16)for(let j=1;j<players;j++)act(j,'gift',{to:0});
   for(let j=0;j<players;j++){
    const unfinished=t=>t.owner===j&&t.a+t.b+t.c+t.d<15;
    const t=s.towers.find(unfinished);
    if(t){
     const path='aababababb'+order.find(o=>+o[0]===t.type)[1].repeat(5);
     while(unfinished(t)&&act(j,'upgrade',{id:t.id,track:path[t.a+t.b+t.c+t.d]})){}
    }
    if(s.towers.length>=4&&!s.towers.some(unfinished)){
     const pair=sites[map].find(([x,y])=>Squad.ground(s,x,y));
     if(pair)act(j,'place',{hero:4,x:pair[0],y:pair[1]})
    }
    for(let q=j;q<4;q+=players){
     if(s.towers.some(t=>t.type===+order[q][0]))continue;
     const [x,y]=sites[map][spots[map][q]];
     if(!act(j,'place',{hero:+order[q][0],x,y}))break;
    }
   }
   // Focus on the toughest enemy in Cactus Canyon and the final fortress.
   // A duo also needs Frost slowing the King while newer Rangers cover bats.
   if(night&&(map===8&&s.wave===39||map===3&&s.wave===14)){
    for(const t of s.towers){
     const focus=players===2&&map===8?(t.type===4&&t.c===5||t.type===1):t.type===4;
     if(focus)assert(act(t.owner,'target',{id:t.id}));
    }
   }
   assert(act(0,'go'));
   while(s.phase==='wave'){
    Squad.step(r,1/3);
    if(!s.cooldown&&s.enemies.some(e=>e.dist>850&&(e.kind==='boss'||e.kind==='titan'||s.enemies.length>5)))act(0,'burst');
   }
   Expedition.progress(r,'wave');
  }
  assert.equal(s.phase,'won',players+' players, '+Expedition.tiers[tier]+' '+realms[map]+' wave '+s.wave);
 }
 assert.equal(r.team.waves,1080);
 assert.equal(r.team.nightmare,360);
 console.log(players+' players cleared Adventure, Epic, Legendary and Nightmare on seed 43.');
}
const random=Math.random;
try{
 Math.random=()=>42/0x7fffffff;
 for(const players of [2,3,4])play(players)
}finally{Math.random=random}
