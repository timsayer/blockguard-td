// Portraits, medals and relics are derived from the player's existing record.
// Keep avatar (favourite hero 0..5) separate for older clients and hero cards.
const Captain=(()=>{
 'use strict';
 const milestones=[54000,64000,79000,99000,124000,154000];
 const ranks=['Master','Elite','Champion','Legendary','Mythical','Immortal'];
 const prestige=x=>milestones.slice(1).filter(n=>x>=n).length;
 const ribbon=(x)=>prestige(x)?'P'+prestige(x)+' · '+ranks[prestige(x)]:'';
 const relics=[['Sunhammer','Ice flute','Copper drum','Storm fork','Briar bow','Nettle wand'],
 ['Dragon bell','Glacier staff','Quake horn','Sky harp','Wind blade','Thorn whip']];
 const weapon=(i,j)=>j===0?'Standard':j===3?'Snowball sling':relics[j-1][i];
 const requirements=['Always available','Level 10','Level 25 + Flame Crystal','Christmas battle 4'];
 const effects=['Original attacks','Every 5th attack fires a bonus bolt for 45% damage.','Every 8th attack sends a shockwave through up to 4 enemies for 25% damage.','Every 6th attack throws a snowball that slows a foe for 1 second.'];
 function ready(i,j){
  const lv=rank(player.xp[i]);
  return [true,lv>=10,lv>=25&&storyWave(2)>=40,Winter.won(3)][j]===true
 }
 function armed(i){
  const j=player.relics?.[i];
  return Number.isInteger(j)&&ready(i,j)?j:0
 }
 function fit(t){
  t.relic=s.drill==null&&(t.c||t.d)&&mode!=='team'&&chapter!==4&&(!transient()||shortGame())?armed(t.type):0
 }
 const valid=(n,end,f=0)=>Number.isInteger(n)&&n>=0&&n<=end?n:f;
 function look(){
  return [valid(player.face,29,player.avatar||0),valid(player.frame,11),valid(player.hat,5),valid(player.suit,11),
    ...player.xp.map(prestige),...heroes.map((_,i)=>armed(i))]
 }
 function decode(p){
  const a=p?.look||[],face=valid(a[0],29,valid(p?.avatar,5));
  return {face,frame:valid(a[1],11),hat:valid(a[2],5),suit:valid(a[3],11),
   badges:heroes.map((_,i)=>valid(a[4+i],5)),gear:heroes.map((_,i)=>valid(a[10+i],3))}
 }
 function rewards(before){
  const out=[];
  player.xp.forEach((xp,i)=>{
   if(xp===before[i])return;
   const at=n=>before[i]<threshold(n)&&xp>=threshold(n),name=heroes[i];
   if(prestige(xp)>prestige(before[i]))out.push(name+' · Prestige '+prestige(xp));
   if(at(50))out.push(name+' · Full story');
   else if(at(40)||at(20))out.push(name+' · New chapter');
   if(at(10))out.push(weapon(i,1));
   if(at(25)&&storyWave(2)>=40)out.push(weapon(i,2));
   if(at(30))out.push(name+' Prime');
   if(armourAt(rank(xp))>armourAt(rank(before[i])))out.push(name+' · '+armourNames[armourAt(rank(xp))]+' armour')
  });
  return out
 }
 function notify(){
  save();persist();scheduleCloud(100);if(Scores.room())shareProfile()
 }
 const pets=['Copper fox','Snow owl','Sky drake','Night wolf','Golden lynx','Ember drake','Snow cub','Holly owl','Star drake'];
 const faces=[...heroes,...pets.slice(0,3),...Cinema.names,...heroes.map(h=>h+' Prime'),...pets.slice(3)];
 const frames=['Plain','Tide','Starlight','Sunset','Moon','Dragon','Frosted pine',...ranks.slice(1)];
 const hats=['None','Captain','Bloom','Storm','Holly hat','Star crown'];
 const colours=['#486aaa','#23efdb','#ffce49','#ff854e','#c18bff','#ff558a','#96f9f7','#93f789','#3cdeff','#ffa135','#f07aff','#fff3b5'];
 function animal(i){
  const can=document.createElement('canvas');can.width=can.height=256;
  const c=can.getContext('2d');c.scale(8,8);
  const fur=['#ff762c','#b9edff','#42decb','#7774bc','#ffb027','#fa453e','#e9faff','#54ce89','#f0c354'][i],
   ink='#101732',cream='#fff1cd',eye=['#98fff1','#ff9334','#c8ff7a'][i%3],owl=i%3===1&&i!==4,dragon=i%3===2;
  function box(x,y,w,h,k){c.fillStyle=k;c.fillRect(x,y,w,h)}
  box(7,20,18,11,ink);box(8,21,16,9,fur);box(12,21,8,9,cream);
  for(let j of [0,1]){
   c.save();if(j){c.translate(32,0);c.scale(-1,1)}
   box(4,3,4,9,ink);box(7,6,4,6,ink);box(5,5,2,6,dragon?cream:'#ff9395');box(7,8,2,3,fur);
   if(dragon){box(0,16,5,10,ink);box(1,18,3,6,fur);box(2,22,7,4,ink);box(2,23,7,2,fur)}
   c.restore()
  }
  box(4,10,24,12,ink);box(7,8,18,17,ink);box(5,11,22,10,fur);box(8,9,16,14,fur);
  box(6,11,20,1,'#ffffff75');box(5,19,22,3,'#19143735');
  for(let x of [8,19]){
   if(owl)box(x-2,12,9,10,cream);
   box(x,14,5,6,ink);box(x+1,15,3,4,eye);box(x+2,15,2,3,ink);box(x+1,15,1,1,'white');
   if(!owl)box(x-1,20,7,2,cream)
  }
  box(12,19,8,5,cream);box(14,19,4,2,owl?'#fa9632':ink);box(15,21,2,1,ink);
  box(10,25,12,2,'#c62d47');box(14,25,4,3,'#ffd355');box(15,25,2,2,'#ffffdf');
  return can
 }
 const artCache=new Map();
 function portrait(p){
  const {face:f,frame,hat,suit}=decode(p),id=f%6,lv=p.levels?.[id]||0;
  const stage=suit?Math.min(armourAt(lv),suit-1):armourAt(lv);
  const key=[f,frame,hat,stage].join('.');
  if(artCache.has(key))return artCache.get(key);
  const c=document.createElement('canvas');c.width=c.height=256;
  const g=c.getContext('2d'),tone=colours[frame],image=f<6||f>=18&&f<24?
    figure(id,f<6?0:2,f>=18?'d':'',f>=18?5:0,armourLevels[stage]):f>=9&&f<18?Cinema.boss(f-9):animal(f<9?f-6:f-21);
  function rect(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
  g.save();g.beginPath();g.roundRect(3,3,250,250,46);g.clip();
  const bg=g.createRadialGradient(120,95,2,124,120,156);
  bg.addColorStop(0,tone);bg.addColorStop(1,'#0d153a');rect(0,0,256,256,bg);
  for(let k=0;k<17;k++)rect(k*97%235,k*73%225,7,7,'#ffffff58');
  const d=hat?210:247;g.drawImage(image,128-d/2,254-d,d,d);
  if(hat){
   if(hat===4){rect(61,53,134,25,'#971732');rect(78,34,105,31,'#ee2c43');rect(99,23,98,28,'#ff4851');rect(178,38,31,20,'#c51537');rect(189,50,27,27,'#fffdec')}
   else for(let i=0;i<5;i++){let h=[37,19,55,19,37][i];rect(66+25*i,77-h,26,h,['','#ffbb25','#ff5998','#945afa','','#ffdf4b'][hat]);rect(71+25*i,77-h,14,10,'#fffcc5')}
   rect(54,67,148,19,hat===4?'white':'#ffda58');rect(57,83,142,5,'#56204066')
  }
  g.restore();g.lineWidth=frame?14:6;g.strokeStyle=tone;g.stroke();
  if(frame)for(let x of [20,209])for(let y of [20,209]){
   rect(x-4,y-4,35,35,'#172442');rect(x,y,27,27,tone);rect(x+4,y+4,12,11,'white')
  }
  if(frame>=7){rect(86,213,84,42,'#161b45');g.font='bold 37px sans-serif';g.textAlign='center';g.fillStyle=tone;g.fillText('P'+(frame-6),128,247)}
  if(artCache.size>=90)artCache.clear();artCache.set(key,c);return c
 }
 const picture=p=>'<img alt="" src="'+portrait(p).toDataURL()+'">';
 function goals(p,face){
  const target=(yes,tip)=>yes?'':tip;
  const actor=face%6;
  return [faces.map((name,k)=>k<9?'':k<=17?target(storyWave(k-9)>=40,'Win '+realms[k-9]):
    k<24?target(p.levels[k-18]>=30,'Lv 30 · '+heroes[k-18]):k<27?target(p.endless>=[50,75,100][k-24],'Survival '+[50,75,100][k-24]):
    target(Winter.won([0,2,4][k-27]),'Christmas '+[1,3,5][k-27])),
   ['',target(p.crystals,'1 crystal'),target(p.stars>=30,'30 stars'),target(p.won,'Adventure'),target(p.campaign>=720,'Epic'),target(p.campaign>=1080,'Legendary'),target(Winter.won(2),'Christmas 3'),
    ...ranks.slice(1).map((_,i)=>target(p.look.slice(4,10).some(k=>k>i),'Prestige '+(i+1)))],
   ['',target(p.waves>=1,'Win a wave'),target(storyWave(4)>=40,'Win Blossom Bend'),target(p.endless>=60,'Survival 60'),target(Winter.won(1),'Christmas 2'),target(Winter.won(4),'Christmas 5')],
   ['',...armourLevels.map(n=>target(p.levels[actor]>=n,heroes[actor]+' Lv '+n))]]
 }
 function studio(tab=0,draft=look(),note=''){
  const p=publicProfile(),f=draft[0],goalsBy=goals(p,f);
  const options=[faces,frames,hats,['Auto',...armourNames]],labels=['Portraits','Frames','Hats','Armour'];
  const isHero=f<6||f>=18&&f<24;
  const cards=options[tab].map((label,i)=>{
   const a=draft.slice();a[tab]=i;if(!tab&&f!==i)a[3]=0;
   const tip=goalsBy[tab][i];
   return '<button class="cxTile" data-pick="'+i+'" aria-pressed="'+(draft[tab]===i)+'" '+(tip?'disabled':'')+'>'+picture({...p,look:a})+label+'<small>'+(tip||'✓ Open')+'</small></button>'
  });
  show('Captain’s wardrobe','<div id="wardrobe"><div class="cxProfile">'+picture({...p,look:draft})+'<div><h3>'+faces[f]+'</h3><small>'+goalsBy[0].filter(t=>!t).length+' / 30 portraits · '+(note||'Preview a look')+'</small></div><button class="green" id="wearLook">Wear</button></div>'+
   '<div class="cxTabs">'+labels.map((title,j)=>'<button data-page="'+j+'" aria-pressed="'+(j===tab)+'">'+title+'</button>').join('')+'</div>'+
   (tab===3&&!isHero?'<p>Pick a hero portrait first. Armour styles are for heroes.</p>':'<div class="cxGallery">'+cards.join('')+'</div>')+
   '<div class="flex">'+btn('kingdom','My Kingdom')+btn('winter','Christmas trail')+btn('home','Home')+'</div></div>','wide chron');
  const root=$('wardrobe'),grid=root.querySelector('.cxGallery');
  root.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.dataset.page!==undefined)return studio(+b.dataset.page,draft);
   if(b.dataset.pick!==undefined){
    const k=+b.dataset.pick;if(goalsBy[tab][k])return;
    draft[tab]=k;if(!tab)draft[3]=0;
    const top=grid.scrollTop;studio(tab,draft);$('wardrobe').querySelector('.cxGallery').scrollTop=top
   }
   if(b.id==='wearLook'){
    if(!db.active)return nameBox(()=>studio());
    if(vaultFor()?.conflict)return saveCard();
    [player.face,player.frame,player.hat,player.suit]=draft;
    if(isHero)player.avatar=f%6;
    notify();studio(tab,look(),'✓ Saved')
   }
  }
 }
 function forge(i){
  const xp=player.xp[i],lv=rank(xp),tier=prestige(xp),goal=milestones[tier+1],current=armed(i);
  show('Relic forge','<div class="cxProfile">'+picture({avatar:i,levels:player.xp.map(rank)})+'<div><h3>'+heroes[i]+' · Lv '+lv+'</h3><small>'+size(xp)+' XP · '+(ribbon(xp)||'Prestige starts after level 100')+'</small></div></div>'+
  '<div class="cxTabs">'+heroes.map((h,j)=>'<button data-forge="'+j+'" aria-pressed="'+(i===j)+'">'+h+'</button>').join('')+'</div>'+
  '<p>Choose one extra weapon per hero. Buy either normal weapon in battle to activate it. Solo only, except Weekly and training.</p>'+
  '<div class="cxList">'+effects.map((desc,j)=>'<button data-equip="'+j+'" '+(ready(i,j)?'':'disabled')+' aria-pressed="'+(current===j)+'"><b>'+weapon(i,j)+'</b><small>'+desc+'</small><strong>'+(ready(i,j)?current===j?'✓ Equipped':'Equip':requirements[j])+'</strong></button>').join('')+'</div>'+
  '<details class="cxBook" '+(lv===100?'open':'')+'><summary>Prestige · '+tier+' / 5</summary><p>After level 100, keep earning XP. Each medal unlocks a frame for your Captain. No reset or extra damage.</p>'+
  milestones.slice(1).map((v,j)=>'<p>'+(xp>=v?'✓ ':'')+'P'+(j+1)+' · '+ranks[j+1]+' · '+size(v)+' XP</p>').join('')+(goal?bar(Math.max(0,(xp-milestones[tier])/(goal-milestones[tier]))):'')+'</details>'+
  '<div class="flex">'+btn('kingdom','My Kingdom')+btn('pickAvatar','Wardrobe')+btn('winter','Christmas trail')+'</div>','wide chron');
  dlg.querySelectorAll('[data-forge]').forEach(b=>b.onclick=()=>forge(+b.dataset.forge));
  dlg.querySelectorAll('[data-equip]').forEach(b=>b.onclick=()=>requirePlayer(()=>{
   const k=+b.dataset.equip;if(!ready(i,k))return;
   player.relics??={};player.relics[i]=k;
   if(mode!=='team')s.towers.forEach(fit);
   notify();forge(i)
  }))
 }
 return {look,portrait,decode,picture,studio,forge,prestige,ribbon,milestones,ranks,weapon,fit,armed,notify,rewards}
})();
