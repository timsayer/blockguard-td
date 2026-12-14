// The character book reuses the exact figures, outfits and enemy stats seen in combat.
;(()=>{
 'use strict';
 // Each exchange goes both ways. Tap the speaker to visit their own page.
 const foes=[
  ['grunt',1,'#c888ff','Marches straight for the castle. Dangerous in a big crowd.',
   'One, two, one, two… Who put a bend in this road?',0,'That was me. I can reach both sides from here!'],
  ['swift',3,'#ff7083','Quick feet, very little health. Loves short, straight roads.',
   'Race you to the gate! Ready, set… bye!',1,'You forgot your skates. I’ll put ice on the first bend.'],
  ['tank',4,'#b4c5ec','Slow and tough. Takes two castle lives if it gets through.',
   'I ate three breakfasts. Good luck moving me!',4,'I’ve got a Giant slayer upgrade with your name on it.'],
  ['boss',5,'#ff718e','Tough to stun. A single Boss can take five castle lives.',
   'Get out of my way! I’m wearing the crown today.',4,'I’ll aim at the strongest. That crown makes you easy to spot.'],
  ['shield',7,'#52bfff','Blocks 32% of most hits. Ranger and Venom get through.',
   'My shield stops everything. Even sneezes!',5,'What about a tiny drop of poison?'],
  ['healer',9,'#59f4b6','Heals nearby friends every few seconds. Cannot heal itself.',
   'Queue up for plasters! One for every bump.',5,'My Spore bell stops healing. Keep those plasters handy!'],
  ['dasher',13,'#ff9c46','Sprints at over twice its normal speed in short bursts.',
   'Saving my best sprint for the finish line!',1,'I’ll wait just before the last bend. Enjoy the slide!'],
  ['ward',18,'#6efff9','Gives nearby friends a shield that blocks 28% of hero damage.',
   'Everybody under my shield! Squeeze in!',2,'Perfect! My blast hits the whole bunch.'],
  ['wisp',23,'#e298ff','Jumps down the road the first time it gets hurt.',
   'Blink and you’ll miss me. See? Over here!',3,'My lightning jumps too. I’ll guard the next bend.'],
  ['titan',30,'#ffa859','Blocks 15% of hero damage at first. Speeds up at half health.',
   'You think I’m slow? Wait until I’m halfway down my health bar!',4,'I’ll save Burst for that big sprint.']
 ].map(([id,wave,colour,tip,line,rival,reply])=>({id,name:id[0].toUpperCase()+id.slice(1),wave,colour,tip,line,rival,reply}));
 const guardians=[
  ['#45efb4','My vines can mend a whole army!',5,'Spore bell stops healing. How about growing strawberries instead?'],
  ['#78ecff','Stand together, little heroes. One big ice cube coming up!',0,'Spread out, team! You can’t freeze all of us.'],
  ['#ff8c50','My hooves go faster when they’re on fire!',1,'Let’s cool those toes before the next corner.'],
  ['#ffcc45','Hear that scritching? My Dashers are under your feet!',2,'I’ll keep a blast ready at the last bend.'],
  ['#ff94db','Petal shields up! Nobody gets a scratch.',3,'We’ve saved Burst for your flower show.'],
  ['#9bec5b','Drums, please! My guards are ready to march.',4,'Hawk eye lets me reach them before the drums get going.'],
  ['#bea4ff','I can vanish twice. Guess where I’ll pop up!',0,'Somewhere near the castle? That’s where I’ll be.'],
  ['#ffb05a','Tick, tock… time to mend my dents!',5,'One dose from my Spore bell and you’ll stay dented!'],
  ['#ed92ff','Eight crystals and all those heroes. Still think you can stop me?',1,'We’ve come this far together. Nobody gets past our gate!']
 ].map(([colour,line,rival,reply],i)=>({id:'guardian'+i,index:i,name:Cinema.names[i],colour,tip:TD.bossTips[i],line,rival,reply,wave:40}));
 const team=[
  ['grunt','I counted twelve Grunts. Wait… thirteen!','If we all march in time, you’ll lose count.','Put Ember near a bend. Fireflies lets each spark hit an extra target.'],
  ['swift','I make the fastest runners dance on ice.','Fine. But I get to pick the music!','Chill enemies early so your other heroes have longer to hit them.'],
  ['ward','Come on, gather round. I’ve got a big surprise!','Is the surprise another enormous bang?','Aim where paths cross. Try Aftershock to stun a crowd.'],
  ['wisp','I once lit up a whole kingdom with a single spark.','Show-off! I only wanted a night light.','Lightning jumps between enemies. Storm beacon speeds up nearby heroes.'],
  ['tank','That clanking gives you away every time.','I’m trying to tiptoe. These boots weigh a tonne!','Aim along a straight path to hit several monsters in a line.'],
  ['healer','I’ve planted my best spores right across the path.','My patients are sneezing again!','Poison keeps working after enemies run past. Spore bell blocks healing.']
 ].map(([rival,line,reply,tip],i)=>({id:'hero'+i,index:i,hero:true,name:heroes[i],colour:tones[i],rival,line,reply,tip}));
 const all=[...foes,...guardians,...team];
 const byId=id=>all.find(c=>c.id===id);
 const picture=c=>c.hero?figure(c.index,0,'',0,rank(player.xp[c.index])):c.index!=null?Cinema.boss(c.index):figure(c.id);
 function stamp(c){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=256;
  canvas.setAttribute('aria-hidden','true');
  canvas.getContext('2d').drawImage(picture(c),0,0);
  return canvas;
 }
 function scout(){
  const wave=Math.max(1,s.wave+Number(s.phase==='build'));
  const group=TD.preview(wave,s);
  const roster=foes.filter(c=>group.kinds.includes(c.id)&&!(c.id==='titan'&&group.sovereign!=null)).reverse();
  if(group.sovereign!=null)roster.unshift(guardians[group.sovereign]);
  else if(group.boss)roster.sort((a,b)=>Number(b.id==='boss'||b.id==='titan')-Number(a.id==='boss'||a.id==='titan'));
  return {wave,roster,count:group.count};
 }
 let stampKey='',featured;
 globalThis.updateScout=()=>{
  const key=[s.map,s.chapter,s.week,s.trial,s.skirmish,s.drill,s.journey21,s.bossRush,s.elite,s.wave+(s.phase==='build'?1:0)].join('/');
  const changed=stampKey!==key;
  if(changed){
   stampKey=key;
   featured=scout().roster[0];
   const button=document.querySelector('#stats [data-do=waveinfo]');
   button.querySelector('i').replaceChildren(stamp(featured));
   button.title='Meet '+featured.name+' · Wave guide';
  }
  const hint=$('hint');
  if(hint.textContent==='A boss is coming!'||changed&&hint.querySelector('.scoutCall')){
   const call=document.createElement('button');
   call.dataset.do='waveinfo';
   call.className='scoutCall';
   const boast=['Vines, wake up!','Freeze!','Hot hooves!','Dashers, go!','Shields up!','Beat the drums!','Catch me!','Tick, tock!','Bow to your king!'];
   const line=boast[featured.index]||(featured.id==='boss'?'Here I come!':'Try to stop me!');
   call.textContent=featured.name+' · “'+line+'”  ›';
   call.prepend(stamp(featured));
   hint.replaceChildren(call);
  }
 };
 function measurements(c,now){
  if(c.hero){
   const t=TD.types[c.index];
   return ['Starting stats · '+powers[c.index],['Damage',t.damage],['Range',t.range],['Hits/sec',t.rate],['Cost',TD.price(s,c.index)]];
  }
  const royal=c.index!=null,actual=now.roster.includes(c);
  // Outside this wave, use a labelled example from Easy campaign.
  const stage=royal?c.index:0,wave=actual?now.wave:c.wave;
  const run=actual?s:TD.create(paths[stage],0,[],stage,0);
  const e=TD.enemyStats(run,royal?'titan':c.id,wave);
  const context=actual?'Wave '+wave+' · '+realms[s.map]:'Wave '+wave+' · '+realms[stage]+' · Easy';
  const hp=e.maxHp>=1e6?new Intl.NumberFormat('en-GB',{notation:'compact',maximumFractionDigits:1}).format(e.maxHp):size(e.maxHp);
  return [context,['Health',hp],['Speed',Math.round(e.speed)],['Lives lost',e.leak===run.maxLives?'All':e.leak],['Gold',e.bounty]];
 }
 globalThis.showBestiary=(source='kingdom')=>{
  const battle=source==='wave',now=scout();
  const tabs=battle?{wave:'This wave'}:{};
  Object.assign(tabs,{foes:'Enemies',guardians:'Bosses',team:'Heroes'});
  const lists={wave:now.roster,foes,guardians,team};
  let tab=battle?'wave':'foes';
  const art=c=>'<canvas width="256" height="256" aria-hidden="true" data-art="'+c.id+'"></canvas>';
  show(battle?'Wave '+now.wave+' · '+now.count+' enemies':'Meet the characters','<section id="cast"></section>','wide characterBook');
  const root=$('cast');
  function display(c,focus=''){
   const entries=lists[tab],rival=c.hero?byId(c.rival):team[c.rival];
   const [caption,...numbers]=measurements(c,now);
   root.style.setProperty('--cast',c.colour);
   root.innerHTML='<div class="choices">'+Object.entries(tabs).map(([key,label])=>
    '<button class="tab '+(tab===key?'current':'')+'" data-page="'+key+'" aria-pressed="'+(tab===key)+'">'+label+'</button>').join('')+'</div>'+
    '<div class="castRow" style="--count:'+entries.length+'">'+entries.map(item=>
     '<button data-entry="'+item.id+'" aria-label="'+item.name+'" title="'+item.name+'" aria-pressed="'+(item===c)+'" style="--shade:'+item.colour+'">'+art(item)+'</button>').join('')+'</div>'+
    '<div class="castPage" aria-live="polite"><div class="castScene"><div class="castStand">'+art(c)+'</div>'+
    '<div class="castQuote">'+c.line+'</div></div>'+
    '<div class="castInfo"><h3>'+c.name+'</h3><span>'+caption+'</span>'+
    '<div class="castNums">'+numbers.map(([label,n])=>'<div><b>'+n+'</b>'+label+'</div>').join('')+'</div>'+
    '<div class="castTip">'+(battle&&globalThis.Fortress?.hint(s)?'<b>'+Fortress.hint(s)+'</b><br>':'')+(battle&&s.bossRush&&(c.index!=null&&!c.hero||c.id==='boss'||c.id==='titan')?'<b>Stop this boss or lose the castle! Use Burst to break gold shields.</b> '+(c.id==='boss'?'Aim Ranger at Strong.':c.tip):c.tip)+'</div>'+
    '<button class="castReply" data-rival="'+rival.id+'" style="--rival:'+rival.colour+'">'+art(rival)+'<span><b>'+rival.name+'</b>'+c.reply+'</span>›</button></div></div>'+
    '<div class="castActions">'+(battle?btn('close',atHome?'‹ Home':'Back to battle','green'):source==='training'?btn('trainingHub','‹ Training Ground','blue'):btn('kingdom','‹ My Kingdom','blue'))+
    '<button class="blue" data-next>Next character ›</button></div>';
   for(const canvas of root.querySelectorAll('canvas[data-art]'))canvas.getContext('2d').drawImage(picture(byId(canvas.dataset.art)),0,0);
   if(focus)root.querySelector(focus)?.focus({preventScroll:true});
   root.onclick=e=>{
    const button=e.target.closest('button');
    if(!button||button.dataset.do)return;
    const {page,entry,rival}=button.dataset;
    sound();
    let target,selector;
    if(page){tab=page;target=lists[tab][0];selector='[data-page="'+page+'"]'}
    else if(entry){target=byId(entry);selector='[data-entry="'+entry+'"]'}
    else if(rival){target=byId(rival);tab=target.hero?'team':'foes';selector='[data-rival]'}
    else if(entries.length===1){tab='foes';target=foes[(foes.indexOf(c)+1)%foes.length];selector='[data-next]'}
    else{target=entries[(entries.indexOf(c)+1)%entries.length];selector='[data-next]'}
    display(target,e.detail===0?selector:'');
   }
  }
  display(lists[tab][0]);
 };
})();
