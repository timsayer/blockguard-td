// The academy uses the actual shop, heroes, waves and prices in a disposable game.
(() => {
 'use strict';
 let active=false, lesson='', coach, marker, focus, label, line, exit, spark, weaponNote;
 let controller;
 const lessons={
  hero:[1,'hero0','I’m Frost! Stop the monsters before they reach the castle. Tap <b>Ember</b> to hire a hero.'],
  place:[2,'spot','Tap this <b>+</b> to guard the bend. After training, try anywhere that glows!'],
  start:[3,'go','Monsters follow the path. Heroes fire on their own. Tap <b>Start wave</b>!'],
  incoming:[4,'','Here they come! Watch Ember fire when they get close.'],
  burst:[4,'nova','I’ve paused the battle. Tap <b>Burst</b> to hurt and stun every monster on the path.'],
  watching:[4,'','Great timing! Burst takes <b>45 seconds</b> to recharge. Watch your gold grow.'],
  select:[5,'spot','Wave one cleared! Tap <b>Ember</b> on the map to spend your gold.'],
  power:[6,'upa','The circle shows how far Ember can reach. Tap <b>Power</b> to hit harder.'],
  weapon:[7,'weapons','Each hero can carry one weapon. Tap <b>Choose weapon</b> to see both paths.'],
  equip:[8,'gear','Pick Sun lance for one strong hit or Fireflies to hit a crowd. Tap <b>Equip</b>.'],
  skill:[9,'upb','Great choice! Tap <b>Skill</b> to increase Ember’s range. Each upgrade path has five tiers.'],
  launch:[10,'go','Time to test those upgrades. Tap <b>Start wave</b> for one last training battle.'],
  last:[10,'','Look at Ember go! Each monster that gets through costs you lives. Keep those hearts safe.'],
  finish:[10,'','Two waves cleared! You’re ready for <b>Emerald Bay</b>. Stop all 40 waves there to win your first crystal.']
 };
 function advance(key){
  lesson=key;
  const [number,target,words]=lessons[key];
  const done=key==='finish';
  if(focus)focus.classList.remove('lesson-focus');
  if(weaponNote)weaponNote.remove();
  label.textContent=done?'Training complete!':'Frost  ·  '+number+' / 10';
  line.innerHTML=words;
  exit.textContent=done&& !player.intro?'Start adventure':done?'Finish':'Skip';
  exit.ariaLabel=done?'Finish training':'Skip training';
  coach.dataset.lesson=key;
  coach.style.setProperty('--done',number*10+'%');
  coach.classList.toggle('lesson-win',done);
  document.body.classList.toggle('academy-done',done);
  marker.hidden=target!=='spot';
  if(target==='spot'){
   const [x,y]=sites[0][0];
   marker.style.left=x/9.6+'%';
   marker.style.top=(y-(key==='select'?24:0))/6+'%';
   marker.ariaLabel=key==='select'?'Select Ember':'Place Ember beside the bend';
  }
  focus=target==='spot'?marker:target&&target!=='gear'?document.querySelector('#game [data-do="'+target+'"]'):null;
  if(focus)focus.classList.add('lesson-focus');
  if(key==='equip'){
   const box=dlg.querySelector('.armoury');
   if(box){
    weaponNote=document.createElement('div');
    weaponNote.className='lesson-note';
    weaponNote.innerHTML='<img alt="" src="'+portraits[1]+'"><div><b>Frost · 8 / 10</b><br>'+words+'</div>';
    box.prepend(weaponNote);
    dlg.scrollTop=0;
   }
  }
  if(done){
   spark.hidden=false;
   sound(920,.42);
  }
 }
 function useMarker(){
  if(lesson==='place'){
   place(0,...sites[0][0]);
   if(s.towers.length)advance('start');
  }else if(lesson==='select'){
   const [x,y]=sites[0][0],r=canvas.getBoundingClientRect();
   tap({clientX:r.left+x*r.width/960,clientY:r.top+y*r.height/600});
   if(selected)advance('power');
  }
 }
 function leave(){
  const done=lesson==='finish';
  stopTraining();
  exitPractice();
  if(done){
   db.trained=true;persist();
   if(!player.intro&&!campaignWaves())startStory();
   else Hub.training()
  }
 }
 // Let the normal button handlers do the work. Reading the state afterwards
 // also handles a closed weapon book and a lesson resumed after a tab switch.
 function check(){
  if(!active)return;
  if(mode!=='training'){stopTraining();return}
  switch(lesson){
   case 'hero':if(pick===0)advance('place');break;
   case 'start':if(s.phase==='wave')advance('incoming');break;
   case 'incoming':
    if(s.enemies.length>=3){
     paused=true;hud();advance('burst');
    }
    break;
   case 'burst':
    if(s.cooldown>0){
     paused=false;speed=1.5;hud();advance('watching');
    }
    break;
   case 'watching':if(s.phase==='build')advance('select');break;
   case 'power':if(selected?.a)advance('weapon');break;
   case 'weapon':if(dlg.open&&dlg.querySelector('.armoury'))advance('equip');break;
   case 'equip':if(!dlg.open)advance(selected?.c||selected?.d?'skill':'weapon');break;
   case 'skill':if(selected?.b)advance('launch');break;
   case 'launch':if(s.phase==='wave'){speed=2;advance('last')}break;
   case 'last':if(s.phase==='build')advance('finish');break;
  }
 }
 function allow(e){
  if(!active)return;
  const control=e.target.closest?.('button');
  const target=lessons[lesson][1];
  const action=control?.dataset.do;
  if(control===exit||control===marker||action==='audio')return;
  // Stops dragging over the board and replacing a hero mid-lesson.
  if(e.type==='pointerdown'&&action==='hero0'){e.stopImmediatePropagation();return}
  if(e.type!=='contextmenu'&&control&&((target&&action===target)||(target==='gear'&&['gearc','geard','close'].includes(action)))){
   return;
  }
  e.stopImmediatePropagation();
  e.preventDefault();
 }
 function keys(e){
  if(!active||e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.key==='Escape'){
   if(dlg.open)return;
   e.preventDefault();e.stopImmediatePropagation();leave();return;
  }
  if(e.key==='Tab')return;
  if(e.key==='Enter'||e.code==='Space'){
   e.preventDefault();e.stopImmediatePropagation();
   if(e.repeat)return;
   if(dlg.open||e.target===exit||e.target.id==='sound')e.target.closest?.('button')?.click();
   else if(focus)focus.click();
   else if(lesson==='finish')exit.click();
   return;
  }
  if((e.key==='1'&&lesson==='hero')||(e.key.toLowerCase()==='b'&&lesson==='burst')){
   if(!e.repeat)focus?.click();
  }
  e.stopImmediatePropagation();
 }
 function stopTraining(){
  if(!active)return;
  active=false;
  controller.abort();
  document.body.classList.remove('academy','academy-done');
  focus?.classList.remove('lesson-focus');
  for(const item of [coach,marker,spark,weaponNote])item?.remove();
  if(dlg.open&&lesson==='equip')closePanel();
  speed=1;paused=false;lesson='';
 }
 function startTraining(){
  stopTraining();
  beginPractice('training',0);
  active=true;
  controller=new AbortController();
  const {signal}=controller;
  const field=$('field');
  document.body.classList.add('academy');
  coach=document.createElement('div');
  coach.className='lesson-coach';
  coach.innerHTML='<div class="lesson-guide"><img alt="" src="'+figure(1,2,'c',4).toDataURL()+'"></div>'+
   '<div class="lesson-speech"><div class="lesson-top"><b></b><i></i><button type="button"></button></div><div class="lesson-line" role="status" aria-live="polite"></div></div>';
  label=coach.querySelector('.lesson-top b');
  exit=coach.querySelector('button');
  line=coach.querySelector('.lesson-line');
  exit.onclick=leave;
  marker=document.createElement('button');
  marker.className='lesson-marker';marker.type='button';marker.onclick=useMarker;
  spark=document.createElement('div');spark.className='lesson-stars';spark.hidden=true;
  spark.innerHTML=Array.from({length:24},(_,i)=>'<i style="left:'+((i*37)%100)+'%;animation-delay:-'+(i*53%100)/40+'s">'+icon('star')+'</i>').join('');
  field.append(marker,coach,spark);
  advance('hero');
  for(const type of ['pointerdown','click','contextmenu'])window.addEventListener(type,allow,{capture:true,signal});
  window.addEventListener('click',check,{signal});
  window.addEventListener('keydown',keys,{capture:true,signal});
  dlg.addEventListener('close',check,{signal});
  document.addEventListener('visibilitychange',()=>{
   if(!document.hidden&&s.phase==='wave'&&lesson!=='burst'){paused=false;hud()}
  },{signal});
 }
 globalThis.startTraining=startTraining;
 globalThis.stopTraining=stopTraining;
 globalThis.trainingTick=check;
})();
