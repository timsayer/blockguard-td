// One clock per captain. Only the finish time and the three training seals
// enter a save. There are no background jobs, daily resets or paid skips.
const Lab=(()=>{
 const drills=[
  ['Fire & ice','Place Frost near the first bend and Ember just behind. Let Frost slow an enemy before Ember hits it.','Hit a chilled foe with Ember.'],
  ['Thunder drums','Place Volt beside Boom. Tap Volt, then Weapons and equip Storm beacon. Keep Boom close enough to fire inside the ring.','Fire Boom next to Volt’s Storm beacon.'],
  ['Green arrow','Put Venom by the entrance. Place Ranger a little further down the path so the poison lands first.','Hit a poisoned foe with Ranger.']
 ];
 // Title, skill, gold, minutes, hero, level, crystals, page of the field notebook.
 const tree=[
  ['Quick spark','Ember fires 5% faster.',50,1,0,0,0,'Ember practised by sending sparks between the drops of a waterfall.'],
  ['Deep freeze','Frost slows enemies for 0.3s longer.',125,15,1,5,1,'Frost still keeps a chip of river ice from the night of the crossing.'],
  ['Steam burst','Ember deals 15% more damage to chilled foes.',300,60,0,15,3,'The first steam burst took the roof off the ferry. The crew helped put it back.'],
  ['Long fuse','Boom gains 12 range.',50,3,2,0,0,'Boom marks every safe landing with a tiny yellow flag.'],
  ['Bright wire','Volt fires 5% faster.',160,20,3,8,1,'Volt strung a silver wire from the storm clouds to the old watchtower.'],
  ['Thunder clap','A Storm beacon gives Boom 12% more damage.',400,90,2,20,4,'At dawn the villagers heard the first thunder clap three valleys away.'],
  ['Hawk eyes','Ranger gains 12 range.',50,5,4,0,0,'Ranger knows every path by the sound of boots on its stones.'],
  ['Wild roots','Venom’s poison deals 10% more damage.',200,30,5,10,2,'The oldest seed in Venom’s pouch was a gift from the river keeper.'],
  ['Marked prey','Ranger deals 15% more damage to poisoned foes.',500,120,4,25,5,'Venom taught Ranger to spot the green shimmer even in moonlight.'],
  ['Second bell','Burst recharges in 40s instead of 45s.',900,240,0,0,8,'One bell means wait. Two means come home. All six hands pulled the rope together.']
 ];
 const learned=i=>!!(player.drills&(1<<i));
 const end=i=>Number(player.studies?.[i])||0;
 const done=i=>end(i)>0&&end(i)<=Date.now();
 const working=()=>tree.findIndex((_,i)=>end(i)>Date.now());
 const mask=()=>tree.reduce((n,_,i)=>n|(done(i)?1<<i:0),0);
 function gold(){
  return 5*(player.waves||0)+50*drills.filter((_,i)=>learned(i)).length-tree.reduce((n,v,i)=>n+(end(i)?v[2]:0),0)
 }
 function fit(run){
  if(mode!=='story'&&mode!=='free'||run.chapter===4)return;
  const skills=mask();
  if(!skills&&!run.studies)return;
  run.studies=skills;
  for(const t of run.towers)t.studies=skills
 }
 function leave(){
  if(shortGame()){resetPractice();atHome=true}
 }
 function marks(run){
  if(run.phase!=='build'||run.practised)return;
  ctx.save();
  const pair=[[1,0],[3,2],[5,4]][run.drill];
  for(const [i,id] of pair.entries()){
   if(run.towers.some(t=>t.type===id))continue;
   const x=i?302:296,y=i?300:194;
   if(!TD.canPlace(run,x,y))continue;
   ctx.setLineDash([8,6]);oval(x,y,31,31,'#0d2847bc','#fff999',4);ctx.setLineDash([]);
   ctx.drawImage(figure(id),x-26,y-27,52,52);
   ctx.textAlign='center';ctx.font='900 18px system-ui';ctx.lineWidth=5;
   ctx.strokeStyle='#10254d';ctx.fillStyle='#fff8cb';
   ctx.strokeText(heroes[id],x,y+43);ctx.fillText(heroes[id],x,y+43)
  }
  ctx.restore()
 }
 function start(i){
  if(!transient())save();
  mode='skirmish';enterGame();load(0,0,true,0);
  Object.assign(s,{drill:i,skirmish:true,coins:640,mastery:Array(6).fill(0),lives:8,maxLives:8});
  $('mission').textContent=drills[i][0];shop();hud();toast(drills[i][2])
 }
 function complete(){
  const i=s.drill;
  if(s.phase==='won'&&s.practised&&!learned(i)){
   player.drills=(player.drills||0)|(1<<i);s.firstSeal=true;
   persist();scheduleCloud(50,true)
  }
 }
 function result(){
  const i=s.drill,won=s.phase==='won'&&s.practised;
  show(won?'Team move mastered!':s.phase==='won'?'Safe, but one thing left…':'Try again, Captain',
   '<h3>'+drills[i][0]+'</h3><p>'+(won?(s.firstSeal?'You earned 50 research gold! ':'')+'You can study '+tree[i*3][0]+' in Research.':drills[i][1])+'</p><div class="flex">'+
   (won?btn('lab','Research','green'):btn('redoShort','Try again','green'))+btn('arenaLab','Arena')+btn('home','Home')+'</div>')
 }
 function pause(){
  show(drills[s.drill][0],'<p>'+drills[s.drill][1]+'</p><div class="flex">'+btn('close','Keep playing','green')+btn('redoShort','Restart')+btn('arenaLab','Leave arena')+'</div>')
 }
 const pair=i=>'<div class="alPair"><img alt="" src="'+portraits[i*2]+'"><img alt="" src="'+portraits[i*2+1]+'"></div>';
 function arena(){
  leave();
  show('Training arena','<p>Do the team move and win all three waves. Follow the dotted circles. Try two Power upgrades and one Skill upgrade on your second hero. Each first win earns 50 research gold.</p><div class="alGrid">'+
   drills.map(([title,advice],i)=>'<article>'+pair(i)+'<h3>'+title+'</h3><p>'+advice+'</p><button data-drill="'+i+'" class="'+(learned(i)?'blue':'green')+'">'+(learned(i)?'✓ Practise again':'Train')+'</button></article>').join('')+
   '</div><div class="flex">'+btn('trainingHub','‹ Training Ground')+btn('lab','Research','green')+'</div>','wide al');
  for(const b of dlg.querySelectorAll('[data-drill]'))b.onclick=()=>requirePlayer(()=>start(+b.dataset.drill))
 }
 function reason(i){
  if(i===9){
   if(![2,5,8].every(done))return 'Finish all three branches';
   if(storyWave(8)<40)return 'Win Adventure';
  }else if(i%3&&!done(i-1))return 'Learn '+tree[i-1][0];
  else if(!learned(Math.floor(i/3)))return 'Train in '+drills[Math.floor(i/3)][0];
  const [,,cost,,h,l,c]=tree[i];
  if(crystalCount()<c)return 'Find '+c+' crystal'+(c===1?'':'s')+' · '+crystalCount()+'/'+c;
  if(rank(player.xp[h])<l)return heroes[h]+' level '+l+' · '+rank(player.xp[h])+'/'+l;
  if(working()>=0)return 'Research desk busy';
  if(gold()<cost)return 'Earn '+(cost-gold())+' more gold';
  return ''
 }
 function begin(i){
  if(!tree[i]||end(i)||reason(i))return;
  player.studies??={};player.studies[i]=Date.now()+tree[i][3]*60000;
  persist();scheduleCloud(50,true);sound(880,.35)
 }
 function duration(ms){
  const s=Math.ceil(Math.max(ms,0)/1000);
  return s>=3600?Math.floor(s/3600)+'h '+Math.floor(s%3600/60)+'m':Math.floor(s/60)+'m '+String(s%60).padStart(2,'0')+'s'
 }
 function status(){
  const i=working();
  return i<0?tree.filter((_,j)=>done(j)).length+' / 10 skills':tree[i][0]+' · '+duration(end(i)-Date.now())
 }
 function open(){
  leave();
  show(crystalCount()>=3?'Wizard’s tower':'Research desk','<div class="row alHead"><strong id="alWallet"></strong>'+btn('arenaLab','Training arena','green')+'</div>'+
   '<p class="small">Earn 5 research gold per Story, Map Challenge or Survival wave. Your battle gold stays yours. Study one skill at a time, even while away. Skills switch on at the next wave in these three solo modes.</p>'+
   '<div id="alBook"></div><div class="flex">'+btn('trainingHub','Training Ground')+btn('kingdom','My Kingdom')+'</div>','wide al');
  const book=$('alBook');
  function node(i){
   const [title,desc,cost,mins,h,l,c,note]=tree[i],ready=done(i),busy=end(i)&&!ready,lock=reason(i);
   return '<section class="'+(ready?'alDone':busy?'alBusy':'')+'"><b>'+(ready?'✓ ':'')+title+'</b><small>'+desc+'</small>'+
    (ready?'<details><summary>Field note</summary>'+note+'</details>':busy?'<div id="alClock"></div>':
    '<small class="gold">'+cost+' gold · '+(mins<60?mins+' min':mins/60+' hr')+'</small>'+
    (lock?'<small>'+lock+'</small>':'<button data-study="'+i+'" class="green">Start · '+cash(cost)+'</button>'))+'</section>'
  }
  let last;
  function refresh(){
   const state=[mask(),working(),gold()].join('-');
   if(state!==last){
    const y=dlg.scrollTop;
    last=state;
    $('alWallet').innerHTML=cash(gold())+' research gold';
    book.innerHTML='<div class="alGrid">'+drills.map(([key],i)=>'<article>'+pair(i)+'<h3>'+key+'</h3>'+[0,1,2].map(j=>node(3*i+j)).join('')+'</article>').join('')+'</div>'+node(9);
    dlg.scrollTop=y
   }
   const i=working();
   if(i>=0&&$('alClock')){
    const left=end(i)-Date.now();
    $('alClock').innerHTML=bar(1-left/(tree[i][3]*60000))+'<small>'+duration(left)+' left</small>'
   }
  }
  book.onclick=e=>{
   const b=e.target.closest('[data-study]');if(!b)return;
   requirePlayer(()=>{begin(Number(b.dataset.study));refresh()})
  };
  (function tick(){if(!dlg.open||!book.isConnected)return;refresh();setTimeout(tick,1000)})()
 }
 return {marks,fit,complete,start,pause,result,drills,open,arena,status,gold}
})();
