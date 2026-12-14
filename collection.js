function kingdomAwards(p,crest=icon("cup"),gem=icon("star")){
 return [
  ['Castle guard','Clear your first wave',p.waves,1,icon('flag')],
  ['Crystal keeper','Recover a crystal',p.crystals,1,gem],
  ['Rising star','Collect 30 stars',p.stars,30,icon('star')],
  ['Full squad','Train all heroes to level 5',p.levels.filter(x=>x>=5).length,6,icon('heart')],
  ['Monster tamer','Defeat 10,000 enemies',p.defeated,10000,icon('nova')],
  ['Armour expert','Reach level 30 with a hero',Math.max(...p.levels),30,crest],
  ['Weapon wizard','Master all 12 weapon paths',p.gear.filter(x=>x>=5).length,12,icon('nova')],
  ['Survival hero','Clear wave 60 in Survival',p.endless,60,icon('flag')],
  ['Story champion','Defeat the Shadow King',Number(p.won),1,crest],
  ['Master defender','Earn every Classic star',p.classicStars,72,icon('star')],
  ['Star collector','Find all 288 stars',p.stars,288,icon('cup')],
  ['Legendary defender','Beat the King, earn 288 stars and reach level 30 with all heroes and master all weapons',
   Number(p.won)+Number(p.stars===288)+p.levels.filter(x=>x>=30).length+p.gear.filter(x=>x===5).length,20,crest],
  ['Bronze cup','Finish Adventure',p.won?360:Math.min(360,p.campaign),360,icon('cup')],
  ['Silver cup','Finish Epic',Math.min(360,Math.max(0,p.campaign-360)),360,icon('cup')],
  ['Gold cup','Finish Legendary',Math.max(0,p.campaign-720),360,icon('cup')],
  ...(journeyOpen(3)&&p.campaign===1080?[['Midnight cup','Win every Nightmare map',p.nightmare,360,icon('cup')]]:[]),
  ['Aurora','Reach level 100 with a hero',Math.max(...p.levels),100,crest]
 ];
}
// Career stats are separate from the gold upgrades in a single battle.
function collection(profile=null){
 const visitor=profile!==null;
 function clean(data){
   const n=(v,max=999999999)=>Number.isSafeInteger(v)&&v>=0?Math.min(v,max):0;
   const series=(v,count,max)=>Array.from({length:count},(_,i)=>n(Array.isArray(v)?v[i]:0,max));
   return {
    name:typeof data?.name==='string'&&/^[a-zA-Z0-9]{1,10}$/.test(data.name)?data.name:visitor?'Player':'You',
    levels:series(data?.levels,6,100),kills:series(data?.kills,6),gear:series(data?.gear,12,5),
    look:data?.look,avatar:n(data?.avatar,5),stars:n(data?.stars,288),classicStars:n(data?.classicStars,72),
    campaign:Math.max(n(data?.campaign,1080),data?.won===1?360:n(data?.crystals,8)*40),nightmare:n(data?.nightmare,360),crystals:n(data?.crystals,8),won:data?.won===true||data?.won===1,
    defeated:n(data?.defeated),waves:n(data?.waves),endless:n(data?.endless,9999)
   }
 }
 const yours=clean(publicProfile()),p=visitor?clean(profile):yours;
 const fmt=v=>v.toLocaleString('en-GB');
 const stamp=(hero,level,extra='')=>'<canvas width="256" height="256" aria-hidden="true" class="kcPortrait '+extra+'" data-face="'+hero+'-'+level+'"></canvas>';
 const action=(id,text,cls='',opts='')=>'<button type="button" data-kc="'+id+'" class="'+cls+'" '+opts+'>'+text+'</button>';
 const crest='<svg aria-hidden="true" viewBox="0 0 32 32"><path fill="#b34b15" d="M1 7l8 6 7-11 7 11 8-6-4 21H5z"/><path fill="#ffc136" d="M1 5l8 6 7-11 7 11 8-6-4 20H5z"/><path fill="#fff3a3" d="M5 20h22v3H5zM1 5l8 6-4 4zM31 5l-8 6 4 4zM16 0l-1 7-6 4z"/><path fill="#ed3641" d="M16 7l-4 6 4 5 4-5z"/></svg>';
 const gem='<svg aria-hidden="true" viewBox="0 0 32 32"><path fill="#2884e8" d="M16 0L4 9v14l12 9 12-9V9z"/><path fill="#5eeeff" d="M16 0L4 9l6 1 6-3 6 3 6-1z"/><path fill="#83ffff" d="M10 10l6-3 6 3v11l-6 5-6-5z"/><path fill="#63c4ff" d="M4 9l6 1v11l-6 2z"/><path fill="white" d="M10 10l6-3 6 3-12 9z"/></svg>';
 const badges=kingdomAwards(p,crest,gem);
 const num=badges.filter(([, ,v,n])=>v>=n).length;
 let view='heroes',hero=p.avatar;
 function awards(){
  return '<div class="kcAwards">'+badges.map(([title,description,v,n,symbol],i)=>{
   const done=v>=n;
   return '<article class="kcAward '+(done?'earned':'')+'" style="--badge:'+tones[i%6]+'">'+
    '<div class="kcMedallion">'+symbol+'</div><div><h3>'+title+'</h3><span>'+description+'</span>'+
    '<small>'+(done?'✓ Earned':fmt(v)+' / '+fmt(n))+'</small></div></article>'
  }).join('')+'</div>'
 }
 function squad(){
  return '<div class="kcSquad">'+heroes.map((name,i)=>action('hero'+i,
    (p.avatar===i&&[i,i+18].includes(Captain.decode(p).face)?'<span class="kcCrown" aria-label="Avatar">'+crest+'</span>':'')+
    stamp(i,p.levels[i])+'<span>'+name+'<small>Lv '+p.levels[i]+'</small></span>',
    'kcTile','aria-pressed="'+(i===hero)+'" style="--hero:'+tones[i]+'"')).join('')+'</div>'
 }
 function podium(who,label){
  const level=who.levels[hero],suit=armourAt(level);
  return '<div class="kcPedestal '+(suit>=6?'kcMythic':'')+'"><span class="kcWho">'+label+'</span>'+
   '<div class="kcStand">'+stamp(hero,level)+(suit>=6?'<i>✦</i><i>✦</i><i>✦</i>':'')+'</div>'+
   '<small>'+armourNames[suit]+' armour</small></div>'
 }
 function header(){
  return '<div class="kcStats">'+
   '<span>'+gem+p.crystals+' / 8 <b>crystals</b></span>'+
   '<span>'+icon('star')+p.stars+' / 288 <b>stars</b></span>'+
   '<span>'+icon('flag')+fmt(p.waves)+' <b>waves</b></span>'+
   '<span>'+icon('nova')+fmt(p.defeated)+' <b>defeated</b></span></div>'
 }
 function comparison(){
   function row(title,theirs,mine){
    return '<div class="kcMeasure"><span>'+title+'</span><b>'+theirs+'</b><b>'+mine+'</b></div>'
   }
   return '<div class="kcComparison">'+row('Hero stats',p.name,'You')+
    row('Story Mode',campaignPct(p.campaign),campaignPct(yours.campaign))+
    row('Level',p.levels[hero],yours.levels[hero])+
    row('Prestige',Captain.decode(p).badges[hero],Captain.decode(yours).badges[hero])+
    row('Relic',Captain.weapon(hero,Captain.decode(p).gear[hero]),Captain.weapon(hero,Captain.decode(yours).gear[hero]))+
    row('Defeated',fmt(p.kills[hero]),fmt(yours.kills[hero]))+
    TD.weapons[hero].map((weapon,j)=>{
     const k=hero*2+j;
     return row(weapon,p.gear[k]+' / 5',yours.gear[k]+' / 5')
    }).join('')+'</div>'
 }
 function training(){
   const level=p.levels[hero],suit=armourAt(level),xp=Math.max(0,Number(player.xp[hero])||0),goal=threshold(level+1);
   const detail=level===100?(Captain.ribbon(xp)||'Master')+' · '+fmt(xp)+' XP':fmt(xp)+' / '+fmt(goal)+' XP · '+armourNames[suit+1]+' at level '+armourLevels[suit+1];
   return '<div class="kcXp"><span>Level '+level+' / 100</span><span>'+fmt(p.kills[hero])+' defeated</span></div>'+
   bar(level===100?1:(xp-threshold(level))/(goal-threshold(level)))+
   '<div class="kcNote">'+detail+'</div>'+
   '<div class="kcGear">'+TD.weapons[hero].map((weapon,j)=>{
    const value=p.gear[hero*2+j];
    return '<div><span>'+weapon+'</span><span class="kcPips">'+[1,2,3,4,5].map(k=>'<i class="'+(k<=value?'lit':'')+'"></i>').join('')+'</span><b>'+value+' / 5</b></div>'
   }).join('')+'</div>'+
   '<div class="kcEquip">'+action('avatar',([hero,hero+18].includes(Captain.decode(p).face))?crest+'My avatar':'Set as avatar',([hero,hero+18].includes(Captain.decode(p).face))?'kcChosen':'green',([hero,hero+18].includes(Captain.decode(p).face))?'disabled':'')+action('weapons','Weapons','blue')+'</div>'
 }
 function stats(){
  return '<div class="kcHeroView '+(visitor?'kcVisiting':'')+'" style="--hero:'+tones[hero]+'">'+
   '<div class="kcStage">'+podium(p,visitor?p.name:heroes[hero])+(visitor?podium(yours,'You'):'')+'</div>'+
   '<section class="kcAbout"><div class="kcHeroName"><h3>'+heroes[hero]+'</h3><span>'+powers[hero]+'</span></div>'+
   (visitor?comparison():training())+'</section></div>'
 }
 function outfits(){
  return '<div class="kcWardrobe">'+armourNames.map((a,i)=>{
   const unlocked=p.levels[hero]>=armourLevels[i];
   return '<article class="'+(unlocked?'earned':'')+'" style="--hero:'+tones[hero]+'">'+
    stamp(hero,armourLevels[i])+'<h3>'+a+'</h3><span>'+(unlocked?'✓ Level ':'Level ')+armourLevels[i]+'</span></article>'
  }).join('')+'</div><div class="kcTip">Use '+heroes[hero]+' in battle to earn XP. New armour unlocks all the way to level 100.</div>'
 }
 function render(focus=''){
   const body=document.querySelector('#kcRoot');
   body.innerHTML=(visitor?'<div class="cxProfile">'+Captain.picture(p)+'<div><h3>'+p.name+'</h3><small>Captain’s collection</small></div></div>':
   '<div class="cxLinks">'+action('studio',Captain.picture(p)+' Wardrobe','blue')+action('forge','Relic forge','blue')+action('archive','Chronicles','green')+'</div>')+header()+
   '<div class="choices kcTabs">'+[['heroes','Heroes'],['armour','Armour'],['awards','Awards '+num+'/'+badges.length]].map(([key,text])=>action(key,text,'tab '+(view===key?'current':''),'aria-pressed="'+(key===view)+'"')).join('')+'</div>'+
   (view==='awards'?awards():squad()+(view==='heroes'?stats():outfits()))+
   '<div class="kcFooter">'+(visitor?action('board','‹ Friends','blue')+action('visit','Visit village','green')+action('mine','My Kingdom','blue'):action('village','‹ Village','blue')+action('characters','Characters','green')+action('mastery','Hero mastery','blue'))+'</div>';
   // Copy cached artwork so that no live field sprite changes ownership.
   for(const thumbnail of body.querySelectorAll('canvas[data-face]')){
    const [id,level]=thumbnail.dataset.face.split('-').map(Number);
    thumbnail.getContext('2d').drawImage(figure(id,0,'',0,level),0,0)
   }
   if(focus)body.querySelector('[data-kc="'+focus+'"]')?.focus({preventScroll:true});
 }
 show(visitor?p.name+'’s kingdom':'My Kingdom'+(p.name!=='You'?' · '+p.name:''),'<section id="kcRoot"></section>','wide collection');
 render();
 document.querySelector('#kcRoot').onclick=e=>{
   const key=e.target.closest('button')?.dataset.kc;
   if(!key)return;
   sound();
   if(key==='studio')return Captain.studio();
   if(key==='forge')return Captain.forge(hero);
   if(key==='archive')return Chronicle.open(hero);
   if(/^hero[0-5]$/.test(key))hero=+key.at(-1);
   else if(['heroes','armour','awards'].includes(key))view=key;
   else if(key==='avatar'&&!visitor){
     p.avatar=player.avatar=player.face=hero;player.suit=0;p.look=Captain.look();
     save();scheduleCloud();if(Scores.room())shareProfile();
   }else if(key==='home')return home();
   else if(key==='board')return board(true);
   else if(key==='visit'&&visitor)return Village.open(p);
   else if(key==='mine'||key==='village')return Village.open();
   else if(key==='characters'&&!visitor)return showBestiary();
   else if(key==='mastery'&&!visitor)return mastery();
   else if(key==='weapons'&&!visitor)return weaponBook(hero,true);
   else return;
   render(e.detail===0?key:'')
 }
}
