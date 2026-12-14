// The guide reads the same best waves, saved records and unlocks as the game.
// It never starts a battle or replaces the player's current checkpoint.
const GameGuide=(()=>{
 'use strict';
 const picture=c=>'<img alt="" src="'+c.toDataURL()+'">';
 const check='<span class="ggDone">✓</span>';
 const score=(n,max)=>n>=max?check+' '+max:n+' / '+max;
 const section=(name,summary,detail)=>'<section class="ggBlock"><h3>'+name+'</h3><p>'+summary+'</p>'+detail+'</section>';
 function banner(image,name,value,caption,amount=0){
  return '<div class="ggBanner">'+picture(image)+'<div><div class="ggTitle"><h3>'+name+'</h3><strong>'+value+'</strong></div>'+
   bar(amount)+'<small>'+caption+'</small></div></div>'
 }
 function grid(labels,maps,cell){
  return '<table class="ggGrid"><thead><tr><th scope="col">Map</th>'+labels.map(v=>'<th scope="col">'+v+'</th>').join('')+'</tr></thead><tbody>'+
   maps.map((title,i)=>'<tr><th scope="row"><div><img alt="" src="'+miniature(i)+'">'+title+'</div></th>'+
    labels.map((_,j)=>'<td>'+cell(i,j)+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
 }
 function book(labels,selected,id){
  return '<div class="ggChoices">'+labels.map((v,i)=>'<button data-'+id+'="'+i+'" aria-pressed="'+(selected===i)+'">'+v+'</button>').join('')+'</div>'
 }
 function story(){
  const n=campaignWaves(),bonus=journeyOpen(3),total=journeys.slice(0,bonus?4:3);
  const t=frontier(),m=realms.findIndex((_,i)=>storyOpen(i,t)&&storyWave(i,t)<40);
  const goal=n===1080?'Gold cup earned!':journeys[t]+' · '+realms[m]+' · Wave '+(storyWave(m,t)+1);
  const cups=total.map((title,j)=>{
   const w=journeyWaves(j);
   return '<article><b>'+title+'</b><span>'+(w===360?check+' '+trophies[j]+' cup':journeyOpen(j)?w+' / 360 waves':'Finish '+journeys[j-1])+'</span>'+bar(w/360)+'</article>'
  }).join('');
  return banner(Cinema.gem(Math.min(7,crystalCount())),'Story Mode',campaignPct(n),size(n)+' / 1,080 waves · '+size(1080-n)+' left',n/1080)+
   '<div class="ggNext"><div><small>'+(n===1080?'Story complete':'Try next')+'</small><b>'+goal+'</b></div>'+btn('story','Story Mode ›','green')+'</div>'+
   '<p>Win 40 waves on all 9 maps in Adventure, Epic and Legendary. That’s 27 battles for <b>100% Story</b>. Your best wave on each map counts once. All other modes are extra.</p>'+
   '<div class="ggCups">'+cups+'</div>'+
   (bonus?'<p>Surprise! Nightmare is open. Its 360 waves earn a bonus cup. Your story score stays at 100%.</p>':'')+
   grid(total,realms,(i,j)=>storyOpen(i,j)?score(Math.min(40,storyWave(i,j)),40):'<span class="ggLock" aria-label="Locked">–</span>')+
   '<details><summary>How do I open the next map?</summary><p>A dash means locked. In Adventure, clear wave 20 in Emerald Bay for Frostfall. Finish Emerald Bay for Lava Reach, then finish Frostfall for Cactus Canyon. Get 3, 4, 6 and 7 crystals for the next four maps. Gather all 8 for the Fortress. In later stories, win each map in order.</p></details>'
 }
 function mapsPage(h){
  const p=progress(),names=realms.slice(0,8),wins=names.flatMap((_,i)=>modes.map((_,d)=>bestWave(slot(i,d,h)))).filter(w=>w>=40).length;
  return banner(Cinema.gem(4),'Map Challenges',Math.floor(p.cleared*100/96)+'%',p.cleared+' / 96 wins · '+p.stars+' / 288 stars',p.cleared/96)+
   '<p>Clear 8 maps on Easy, Normal and Hard in all 4 styles. Get a star at waves 10, 25 and 40. Win once for all three. Replays can improve your score. Open maps in Adventure.</p>'+
   book(chapters,h,'page')+'<div class="ggTip"><b>'+wins+' / 24 wins</b> · '+chapterTips[h]+'</div>'+
   grid(modes,names,(i,d)=>{
    const w=Math.min(40,bestWave(slot(i,d,h))),k=earned(w);
    return '<span class="ggStars" aria-label="'+k+' stars">'+'★'.repeat(k)+'<i>'+'★'.repeat(3-k)+'</i></span><small>'+(w===40?'✓ Won':freeOpen(i,d,h)?w+' / 40':'Locked')+'</small>'
   })+btn('guideMaps'+h,'Map Challenges ›','green')
 }
 function battles(j,p){
  const kind=['pickPlay','skirmish','bossRush'][j],label=['Free Play','Quick Battle','Boss Rush'];
  const levels=j===2?[...modes,'Elite']:modes,goal=[40,10,8][j];
  const record=(i,d)=>player.arena?.[kind+'-'+i+'-'+d];
  const count=realms.flatMap((_,i)=>levels.map((_,d)=>record(i,d))).filter(r=>r?.won).length,max=9*levels.length;
  return book([...label,'Weekly & more'],j,'page')+(j===3?
   section('Weekly Challenge','A fresh 20-wave challenge every Monday at 00:00 UTC. Everyone starts equal. Your best score this week counts.',
    '<b>'+realms[currentWeek()%8]+' · Wave '+p.weekWave+' / 20 · '+size(p.weekScore)+' points</b>'+btn('weekly','This week ›','blue'))+
   section('Survival','Keep a winning defence after wave 40 in Story Mode or Map Challenges. There’s no last wave. Win portraits at 50, 75 and 100. Earn a hat at 60.',
    '<b>'+(p.endless?'Best wave · '+size(p.endless):'No Survival record yet')+'</b>'+btn('survival','Survival ›','blue'))+
   section('Christmas trail','Win five 10-wave battles from 1 December to 6 January. Earn a bonus weapon and keep your looks.',btn('winter','Christmas trail ›','green'))+
   section('Training Ground','Learn with Frost, meet the enemies in Field guide or practise waves 1–100 in Sandbox. Win all three arena team moves to open every branch of Research. Your Story score stays the same.',btn('trainingHub','Training Ground ›','blue')):
   banner(j===2?Cinema.boss(8):figure(j===1?'titan':0,2),label[j],count+' / '+max,'Optional wins · Personal records only',count/max)+
   '<p>'+['Defend any map for 40 waves.','Stop ten waves, including a Titan on the last one.','Stop 8 bosses across 5 tiers. Let one through and the battle ends. Elite adds a fourth difficulty.'][j]+' The table shows your best '+(j===2?'boss count':'wave')+'. These battles use your hero levels and give no XP or story credit.</p>'+
   grid(levels,realms,(i,d)=>{const r=record(i,d);return r?.won?check+' Won':(r?.rounds||0)+' / '+goal})+
   btn(kind,label[j]+' ›','green'))
 }
 function heroesPage(p){
  const awards=kingdomAwards(p),won=awards.filter(a=>a[2]>=a[3]).length;
  return banner(figure(p.avatar,2,'c',4,p.levels[p.avatar]),'My Kingdom',won+' / '+awards.length,'Awards · '+p.levels.filter(n=>n===100).length+' / 6 heroes at level 100',won/awards.length)+
   '<p>Train heroes in Story Mode, Survival and Map Challenges. Equip each weapon for 10, 35, 80, 150 and 250 waves to reach rank 5. Both paths count. Find extra weapons at level 10 and level 25 with the Flame Crystal. Collect five Prestige frames beyond level 100.</p>'+
   '<div class="ggHeroes">'+heroes.map((hero,i)=>'<article>'+picture(figure(i,0,'',0,p.levels[i]))+'<div><b>'+hero+' · Lv '+p.levels[i]+'/100 '+Captain.ribbon(player.xp[i])+'</b>'+
    TD.weapons[i].map((title,d)=>'<small>'+title+' · '+p.gear[2*i+d]+'/5</small>').join('')+'</div></article>').join('')+'</div>'+
   '<details><summary>See all '+awards.length+' awards</summary>'+awards.map(([name,task,n,max])=>'<div class="ggAward"><b>'+(n>=max?check+' ':'')+name+'</b><small>'+task+' · '+Math.min(max,n)+' / '+max+'</small></div>').join('')+'</details>'+
   section('Training arena & research','Each first win earns 50 research gold. Learn skills from three branches, then finish Adventure to study Second bell. These skills are optional for 100% Story.', '<b>'+[1,2,4].filter(bit=>player.drills&bit).length+' / 3 moves · '+Lab.status()+'</b>'+btn('lab','Research ›','blue'))+
   btn('kingdom','My Kingdom ›','green')
 }
 function teams(){
  return section('Saved teams','Play the 27 story battles together, in order. Each team has its own hero levels, weapons and awards. Clear 1,080 waves for 100% on the team board. Your solo score stays separate.',
   '<div id="ggTeams" role="status"></div>'+btn('clubList','Saved teams ›','green'))+
   section('Playing with a friend','Choose New team and send the team link. Your friend taps Join team, then Ready. Check both names before the host starts. Use Details to see who joined. Choose Save & exit when you’re done.','')+
   section('Quick match','One session with fresh heroes. Try Quick Battle (10 waves), Team Story (40 per map), Weekly (20), Boss Rush or Elite (8 bosses), endless Survival or Sandbox. Play on one screen works too. These games don’t add to your saved team.',btn('team','Team Play ›','blue'))
 }
 async function getTeams(){
  const panel=$('ggTeams'),mine=TeamShelf.tickets();
  if(!mine.length){panel.textContent='No saved teams on this profile yet.';return}
  panel.textContent='Checking your teams…';
  try{
   const rows=await TeamShelf.query('teams',mine.map(({code,key})=>({code,key})));
   if(!panel.isConnected)return;
   panel.innerHTML=rows.map((row,i)=>{
    if(!row)return '<p>Open Saved teams to check '+TeamShelf.name(mine[i])+'.</p>';
    const t=row.team,stage=Math.min(2,t.tier??Math.max(0,Math.ceil(t.waves/360)-1)),bonus=t.waves>=1080;
    return '<details><summary>'+TeamShelf.name(t)+' · '+campaignPct(t.waves)+'</summary><p>'+size(t.waves)+' / 1,080 waves · '+(bonus?'Gold cup · Nightmare '+(t.nightmare||0)+' / 360':journeys[stage]+' · '+realms[row.map])+'</p>'+
     Expedition.awards.slice(0,bonus?13:12).map(([name,task],k)=>'<div class="ggAward"><b>'+((t.bits&(1<<k))?check+' ':'')+name+'</b><small>'+task+'</small></div>').join('')+'</details>'
   }).join('')
  }catch{panel.textContent='Connect to the internet to see your team progress.'}
 }
 function open(tab=0,page=0){
  const p=publicProfile();
  const render=[story,()=>mapsPage(page),()=>battles(page,p),()=>heroesPage(p),teams];
  show('Game guide','<div id="guideRoot">'+book(['Story','Challenges','Battles','Heroes','Teams'],tab,'section')+
   '<div class="ggBody">'+render[tab]()+'</div><div class="row ggFoot">'+btn('trainingHub','‹ Training Ground','text')+btn('home','Home','blue')+'</div></div>','wide gameGuide');
  $('guideRoot').onclick=e=>{
   const choice=e.target.closest('button');
   if(!choice)return;
   const {section,page}=choice.dataset;
   if(section!==undefined)open(+section);
   if(page!==undefined)open(tab,+page)
  };
  if(tab===4)getTeams()
 }
 return {open}
})();
