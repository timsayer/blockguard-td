// Deterministic comparison of representative solo strategies. This tests
// feasibility and pressure. A simulator is not a child play-testing a level.
const assert=require('node:assert/strict');
require('../engine.js');require('../atlas.js');require('../terrain.js');
const spots=[[2,4,0,6],[6,3,5,4],[2,4,0,6],[2,7,6,1],[6,2,1,0],[8,9,5,2],[4,7,1,5],[4,7,6,2],[9,6,12,8]];
const plans=['4c1d5c0d','4c','4c4c','5c4c1d2d','0d1d4c','5c4c','5d4c4c4c','4c1d4c','4c4c4c','1d4c4c','4c5c4c','0d0d4c','5c1d4c','3c1d4c','4c4c1d5d'];
function play(map,tier,plan,level,newRules=true,boost=0){
 const s=TD.create(paths[map],0,Array(6).fill(level),map);
 TD.applyTrial(s,tier,7331);s.journey21=newRules;s.studies=boost;
 const place=tier===3&&map===1?[0,3,2,4]:tier===3&&map===2?[0,2,4,6]:spots[map];
 const order=plan.match(/../g);
 let danger=0;
 while(s.phase==='build'){
  while(s.towers.length<order.length){
   const i=s.towers.length;
   if(!TD.place(s,+order[i][0],...sites[map][place[i]]))break
  }
  for(const [i,t] of s.towers.entries()){
   if(s.wave===39&&t.type===4)t.target='strong';
   if(t.c||t.d)t.gearBonus=Math.floor(level/20);
   const path='aababababb'+order[i][1].repeat(5);
   while(t.a+t.b+t.c+t.d<15&&TD.upgrade(s,t,path[t.a+t.b+t.c+t.d])){}
   if(t.a+t.b+t.c+t.d<15)break
  }
  TD.start(s);
  while(s.phase==='wave'){
   TD.step(s,.4);
   for(let e of s.enemies)danger=Math.max(danger,e.dist/s.lengths.at(-1));
   if(!s.cooldown&&s.enemies.some(e=>e.shell>0||e.dist>850&&(e.kind==='boss'||e.kind==='titan'||s.enemies.length>5)))TD.ability(s);
  }
 }
 return [s.phase==='won',s.wave,s.lives,Math.round(danger*100)]
}
module.exports={play,plans};
if(require.main===module)for(let tier of process.argv[2]?[+process.argv[2]]:[0,1,2,3]){
 const failed=[];
 for(let m=0;m<9;m++){
  let r,best=0;
  outer:for(const level of [...new Set([[Math.min(40,5*m),65,85,100],[45,65,85,100],[75,90,100],[100]][tier])])for(const plan of plans){
   const out=play(m,tier,plan,level);
   best=Math.max(best,out[1]);if(out[0]){r=[level,plan,...out.slice(2)];break outer}
  }
  if(!r)failed.push(m);
  console.log(tier,m,r||'failed at '+best)
 }
 assert.deepEqual(failed,[])
}
