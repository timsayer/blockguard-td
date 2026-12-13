// Story chapters reuse the nine routes. Every journey owns its boards.
// Browsing never changes the active save.
let trial=0,viewTrial=0;
const journeys=['Adventure','Epic','Legendary','Nightmare'];
const trophies=['Bronze','Silver','Gold','Midnight'];
const xpRates=[1,1.5,2.25,2.25];
const relics=['crystal','guardian','beacon','spark'];
const storySlot=(i,t=0)=>t?'journey'+t+'-'+i:i===8?'fortress':'adventure-'+i;
// Before version 15, each Classic Easy run was also an Adventure run.
// Preserve both sets of achievements. A deep copy lets players resume
// or restart either board without mutating its twin. XP is already credited.
function splitAdventure(p){
 if(p.independentMaps)return;
 p.clears??={};
 for(let i=0;i<8;i++){
  const legacy=slot(i,0,0),story=storySlot(i),run=p.runs[legacy];
  const cleared=Math.max(p.clears[legacy]||0,p.bests[legacy]?.wave||0);
  if(cleared)p.clears[story]=Math.max(p.clears[story]||0,cleared);
  if(run&&(run.wave||run.towers.length))p.runs[story]??=JSON.parse(JSON.stringify(run))
 }
 p.independentMaps=true
}
const storyWave=(i,t=0)=>bestWave(storySlot(i,t));
const journeyWaves=t=>realms.reduce((n,_,i)=>n+Math.min(40,storyWave(i,t)),0);
const journeyOpen=t=>Number.isInteger(t)&&t>=0&&t<4&&(!t||journeyOpen(t-1)&&journeyWaves(t-1)===360);
const campaignWaves=()=>journeyWaves(0)+journeyWaves(1)+journeyWaves(2);
const campaignPct=n=>Math.floor(n*1000/1080)/10+'%';
const frontier=()=>journeyOpen(3)?3:journeyOpen(2)?2:journeyOpen(1)?1:0;
const storyStrip=()=>'<div class="journey"><span>'+icon('cup')+journeys[trial]+'</span>'+bar(journeyWaves(trial)/360)+'<span>'+journeyWaves(trial)+' / 360</span></div>';
function journeysMenu(fromHome=false){
 const n=campaignWaves(),revealed=journeyOpen(3);
 const cards=journeys.slice(0,revealed?4:3).map((title,t)=>{
  const open=journeyOpen(t),v=journeyWaves(t),done=v===360;
  const danger=['Eight crystals','Escorted enemies','A new boss phase','Changing waves'][t];
  const status=!open?'Finish '+journeys[t-1]:done?trophies[t]+' cup earned':v?v+' / 360 waves':'Start '+title;
  const art=(t===0?Cinema.gem(3):Cinema.boss([0,8,6,7][t])).toDataURL();
  return '<button data-do="journey'+t+'" class="sagaCard stage'+t+'" '+(open?'':'disabled')+'>'+
   '<img src="'+art+'" alt=""><span><strong>'+title+'</strong><b>'+Cinema.titles[t]+'</b>'+
   '<small>'+[25,18,10,1][t]+(t===3?' life · Bonus':' lives')+' · '+xpRates[t]+'× XP</small><small>'+danger+'</small>'+
   bar(v/360)+'<em>'+(done?'✓ ':'')+status+'</em></span></button>'
 }).join('');
 show('Story Mode','<div class="sagaScore"><span>'+icon('cup')+n+' / 1,080 waves</span>'+bar(n/1080)+'<b>'+campaignPct(n)+'</b></div>'+
 '<div class="sagaGrid">'+cards+'</div><p class="small">'+(revealed?'Story complete! Nightmare is a bonus. Your 100% is safe.':'Win all nine maps in each story. Finish Legendary to reach 100%.')+' Keep your heroes and weapon mastery. Each map starts with fresh gold.</p>'+
 '<div class="flex">'+(fromHome?'':btn('returnMap','‹ Map'))+btn('watchStory','Watch intro')+btn('home','Home')+'</div>','wide saga')
}
function openJourney(t){
 if(!journeyOpen(t))return journeysMenu();
 viewTrial=t;
 const flag=t?'intro'+t:'intro';
 if(player[flag])return worldMap(undefined,t);
 player[flag]=true;save();scheduleCloud();
 Cinema.play('intro',0,()=>worldMap(undefined,t),t)
}
// Only show a validated nickname in the ending. No new profile fields.
function storyCaptain(){
 return /^[a-zA-Z0-9]{1,10}$/.test(db.active||'')?db.active:'Captain'
}
function journeyResult(){
 const won=s.phase==='won',finish=won&&map===8,more=finish&&trial<3;
 const survival=!won&&s.wave>40;
 const title=survival?'Survival ended':finish?trophies[trial]+' cup won!':won?[Cinema.crystals[map]+' Crystal won!','Guardian freed!','Beacon lit!','Spark saved!'][trial]:'The castle fell';
 const detail=survival?'Your map is complete. Try to beat your Survival record or carry on with the story.':finish?[
  'Eight crystals restored! Epic is open. Your heroes are coming with you.',
  'The mirrors have shattered. Legendary is open. Bring back the sun!',
  'Story complete · 100%!<br>“'+storyCaptain()+', I’ve made one last challenge just for you.”<br>Nightmare unlocked · Nine maps. One life per map.',
  'All nine dreams conquered. Your Midnight cup is in My Kingdom.'
 ][trial]:won?crystalCount(trial)+' of 8 '+relics[trial]+'s · '+Cinema.quests[trial]:
 trial===3?'One life, no second chances. Try a new mix of waves.':'Try Frost near a bend and upgrade Ember to hit a crowd.';
 const primary=more?btn('journey'+(trial+1),'Explore '+journeys[trial+1],'green'):won?btn('currentMap','World map','green'):btn('again','Try again','green');
 show(title,'<h3>'+realms[map]+'</h3><div class="block row"><span>'+result().wave+' waves</span><span>'+size(s.kills)+' defeated</span><span class="gold">'+size(s.score)+' pts</span></div>'+
 storyStrip()+'<p>'+detail+'</p>'+(won?'<p class="small">Map complete · Wave 40. Survival is optional.'+(!trial?' Your wardrobe now includes '+Cinema.names[map]+'.'+(map===2?' Level 25 heroes can equip their second relic.':''):'')+'</p>':'')+'<div class="flex">'+primary+(more||!won?btn('currentMap','World map'):'')+(won?btn('endless','Survival')+btn('archive','Chronicles'):'')+btn('kingdom','My Kingdom')+btn('home','Home')+'</div>')
}
