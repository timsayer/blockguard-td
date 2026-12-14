// Story scenes are rendered locally. Choices only affect the conversation.
const Chronicle=(()=>{
 const levels=[0,20,40,50],kingGoals=[0,1,3,5,8,9,10,11];
 const names=[...heroes,'First Watch','Shadow King'];
 const actors={Ember:0,Frost:1,Boom:2,Volt:3,Ranger:4,Venom:5,'Shadow King':8,Orin:9,Kit:10,Pip:11,Nell:12,'The Whisper':9};
 function gate(i,k){
  if(i<6)return rank(player.xp[i])>=levels[k]?'':heroes[i]+' · Level '+levels[k];
  if(i===6)return crystalCount()>=k*2?'':(k*2)+' crystals';
  const need=kingGoals[k];
  return need<=8?(crystalCount()>=need?'':need+' / 8 crystals'):journeyWaves(need-9)===360?'':'Finish '+journeys[need-9]
 }
 const stamp=i=>(i===7?Cinema.boss(8):i===6?Cinema.gem(3):figure(i,1,'',0,rank(player.xp[i]))).toDataURL();
 function open(i=0){
  const book=Lore[i],ready=book.pages.filter((_,k)=>!gate(i,k)).length;
  show('Chronicles','<div class="cxTabs cxPeople">'+names.map((n,j)=>'<button data-book="'+j+'" aria-pressed="'+(i===j)+'"><img src="'+stamp(j)+'" alt="">'+n+'</button>').join('')+'</div>'+
   '<div class="cxCover" style="--paint:'+(tones[i]||'#bf98ff')+'"><img alt="" src="'+stamp(i)+'"><div><small>'+book.home+' · '+ready+' / '+book.pages.length+' chapters</small><h3>'+book.title+'</h3><p>Keepsake · '+book.keepsake+'<br>Fear · '+book.fear+'</p></div></div>'+
   '<div class="cxChapters">'+book.pages.map(([title,story],k)=>{
    const need=gate(i,k);
    return '<section class="cxBook">'+(need?'<div class="cxSeal">Chapter '+(k+1)+'<span>'+need+'</span></div>':'<button class="cxWatch" data-film="'+k+'">▶ Watch</button><details><summary>'+(k+1)+' · '+title+'</summary><p>'+story+'</p></details>')+'</section>'
   }).join('')+'</div>'+
   '<div class="flex">'+btn('theatre','Theatre')+'<button id="fullFilm" class="green" '+(ready===book.pages.length?'':'disabled')+'>'+(ready===book.pages.length?'▶ Full story':'Full story · '+gate(i,book.pages.length-1))+'</button>'+btn('kingdom','My Kingdom')+'</div>','wide chron');
  dlg.querySelectorAll('[data-book]').forEach(b=>b.onclick=()=>open(+b.dataset.book));
  const watch=k=>Cinema.play('archive',i,()=>open(i),0,storyCaptain(),film(i,k));
  dlg.querySelectorAll('[data-film]').forEach(b=>b.onclick=()=>watch(+b.dataset.film));
  $('fullFilm').onclick=()=>watch(-1)
 }
 function shot(action,speaker,text,hero=0,friend=1,world=0,extra={}){
  const id=actors[speaker]??hero;
  return ['stage',speaker,text,Math.max(6.9,1.9+text.length/13),Number(id===friend),{action,world,hero,friend,...extra}]
 }
 function film(i,k){
  const book=Lore[i],hero=i===7?9:i%6;
  return book.pages.flatMap(([title,story,...lines],part)=>{
   if((part!==k&&k!==-1)||gate(i,part))return [];
   return lines.map((line,n)=>{
    const [action,script]=line.split('|'),[who,text]=script.includes('>')?script.split('>'):[i<6?heroes[i]:'Keeper',script];
    let actor=actors[who]??hero;
    const sequence=4*part+n;
    const partner=i===0&&part===0?10:i===3&&part===1&&actor===3?11:i===6?(actor+1)%6:actor===hero?book.friend:hero;
    const clue=[[3,8],[1,14],[0,10],[2,8],[3,4],[1,7]][i]?.includes(sequence);
    return shot(clue?'clue':action,who,text,actor,partner,book.place,{chapter:title,sequence,subject:i})
   })
  })
 }
 function opening(captain){
  const hero=captain==='Captain'?'Captain':'Captain '+captain;
  return [
   shot('dawn','Keeper','The eight kingdoms gave Emerald Bay a crystal each. Together they wove moonlight into a shield.'),
   shot('river','Keeper','In Emerald Bay the last ferry waited for the eighth light before coming home.'),
   shot('dragon','Ember','Seven… eight! You can come in now! Mind the dragon. She likes to race the boats.'),
   shot('forge','Frost','Ember, look at the water. Something’s swallowing the moon!'),
   shot('night','Keeper','For four hundred years the shield held the Shadow King across the sea. Then came the Black Moon.',8,0,8),
   shot('eyes','Shadow King','At last! The shield is down!',8,1,8),
   shot('storm','Ranger','Run! The shadow is moving against the wind!',4,2,0),
   shot('flee','Boom','Get the children across! I’ll hold the gate!',2,4,0),
   shot('bridge','Ember','The bridge! Frost, there’s still a boat under there!'),
   shot('ice','Frost','Hold on! I can make a new crossing. Get them off the water!',1,0,1),
   shot('rift','Keeper','The sky split at the seam. And out of the crack came a hand as big as the harbour.',8,1,8),
   shot('theft','Shadow King','Eight little lights. Eight little locks. Let’s see what opens when I turn them.',8,1,8),
   shot('scatter','Venom','He’s bound a crystal to each guardian. They can’t hear us any more!',5,4,6),
   shot('march','Volt','Every road is full of shadows. Even if I ran all night, I couldn’t hold them alone.',3,1,3),
   shot('glass','Shadow King','I know the sound of every footstep in this room. Except one.',8,0,8),
   shot('table','Frost','Six of us. Eight kingdoms. We need someone who can see the whole field.',1,0),
   shot('call','Ember',hero+', they’re coming for the village. Where do we stand?',0,1,0,{
    answers:[['Guard the ferry','ice','Frost','I’ll hold the ice. Ember, guard the ferry!'],['Guard the road','flare','Ember','I’ll draw them to the bend. Frost, keep the road clear!']]}),
   shot('dawn','Ranger','The boat made it. The road is clear. They’re waiting for your signal at Emerald Bay.',4,1,0),
   shot('table','Ember','Take the chair, Captain. Welcome to the Blockguard.')
  ]
 }
 const changes=[
  'The tide is running in! There’s the last ferry. I can count every lantern.',
  'Listen. The river is singing again. My mother’s ferry can leave at dawn.',
  'The lava is sinking. Look! Somebody left flour on the door of the forge.',
  'My medal is pulling east. Pip’s out there. She can see the road again!',
  'The trees are in flower. Every petal carries a little piece of our map.',
  'Listen to those stone feet! The old giant remembers my tune.',
  'The lilies have opened. I can smell the garden all the way up here.',
  'The hands are moving! But the clock just struck thirteen.']
 const warnings=[
  'You brought back the tide. Good. Now I can see you in every drop.',
  'Do you hear the river singing, Frost? Who do you think taught it that song?',
  'Did you look for your brother in the fire, Ember? Try looking in the glass.',
  'Run as fast as you like. Your shadow will always get there first.',
  'Cut one black root. See how many grow in its place.',
  'You woke the giant. Now listen to what is waking beneath him.',
  'A thousand flowers on the water. I remember how this war begins.',
  'Count your crystals, Captain. Each one is a key. Bring them to my door.']
 function victory(i,captain){
  const a=[0,1,0,3,4,2,5,3][i],b=[1,4,1,2,5,3,4,0][i],gem=Cinema.crystals[i];
  return [
   shot('break',Cinema.names[i],'I can hear you again! Quick, before the shadow finds another way in!',a,b,i),
   shot('catch',heroes[b],(captain==='Captain'?'Captain':captain)+', the '+gem+' Crystal is yours. Where shall we send its light?',b,a,i,{
    answers:[['Light the sky','sky','Keeper','The signal leaps from tower to tower. Every lookout answers.'],['Wake the land','bloom','Keeper','A thousand sleeping seeds turn towards the light. The ground begins to glow.']]}),
   shot(['river','ice','forge','flash','bloom','flare','bloom','clock'][i],heroes[a],changes[i],a,b,i),
   shot('glass','Shadow King',warnings[i],8,a,8)]
 }
 function theatre(){
  const list=realms.slice(0,8).map((name,i)=>storyWave(i)>=40?btn('memory'+i,Cinema.crystals[i]+' · '+name):'').join('');
  return list?'<details class="cxBook"><summary>Recovered crystals · '+crystalCount()+' / 8</summary><div class="theatre">'+list+'</div></details>':''
 }
 return {open,gate,opening,victory,film,shot,theatre}
})();
