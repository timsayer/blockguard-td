// One main action, then four destinations. Keep profile, save and social
// controls in the same place for new and returning players.
const Hub=(()=>{
 const art=picture=>'<img alt="" draggable="false" src="'+picture.toDataURL()+'">';
 const hero=(i,k='c')=>art(figure(i,2,k,4));
 const rival=i=>art(Cinema.boss(i));
 const tile=(key,images,title,caption,tone)=>btn(key,'<span class="party">'+images+'</span><span>'+title+'<small>'+caption+'</small></span><i aria-hidden="true">›</i>','portal '+tone);
 const foot=(key,picture,title)=>btn(key,picture+title,'text');
 const settingsIcon='<svg viewBox="0 0 32 32" fill="none" stroke="#b8dcff" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M4 7h24M4 16h24M4 25h24"/><g fill="#27366b"><circle cx="11" cy="7" r="3"/><circle cx="21" cy="16" r="3"/><circle cx="13" cy="25" r="3"/></g></svg>';
 function front(){
  const p=publicProfile(),t=frontier(),previous=!!(s.towers.length||s.wave),learn=!previous&&!db.trained&&!player.intro&&!player.waves;
  const title='<div class="poster"><canvas id="cover"></canvas><div class="gameTitle">BLOCK<b>GUARD</b><i>TD</i><small>The Eight Kingdoms</small></div>'+btn('intro',icon('play')+' Watch intro','trailer')+'</div>';
  const profile=db.active?btn('player',Captain.picture(p)+db.active+' ▾','playerTag')+
    btn('saves','<span data-save-status></span> · Save & restore','saveLink'):btn('player','New player','text')+btn('restore','Restore game','text');
  const location=s.wave>40?'Survival':mode==='story'?journeys[trial]:mode==='weekly'?'Weekly':'Challenge · '+chapters[chapter];
  const objective=s.phase==='won'?'Victory':s.phase==='lost'?'Defeat':'Wave '+(s.wave+Number(s.phase==='build'));
  const campaign=btn('story',art(Cinema.gem(Math.min(7,p.crystals)))+'<span>Story Mode<small>'+campaignPct(p.campaign)+' · '+(p.campaign===1080?'Complete':journeys[t])+'</small></span>','blue');
  const lead=previous?btn('continue',icon('play')+'<span>'+(s.phase==='won'?'See victory':s.phase==='lost'?'See results':'Continue playing')+'<small>'+location+' · '+realms[map]+' · '+objective+'</small></span>','green'):
   learn?btn('train',hero(1)+'<span>Learn to play<small>Start here with Frost</small></span>','green'):
   btn('playJourney',icon('play')+'<span>'+(campaignWaves()?'Continue adventure':'Start adventure')+'<small>'+realms[map]+' · '+journeys[trial]+'</small></span>','green');
  show('Blockguard TD',title+'<div class="homeBody"><div class="homeProfile">'+profile+'</div>'+
   '<div class="homeMain">'+lead+campaign+'</div><div class="homeTiles">'+
    tile('challenges',rival(4)+art(figure('titan')),'More Ways to Play','Battles, bosses & challenges','sunset')+
    tile('team',hero(3)+hero(0),'Team Play','2–4 players','violet')+
    tile('trainingHub',hero(1,'d'),'Training Ground','Arena, research & practice','lagoon')+
    tile('kingdom',Captain.picture(p),'My Kingdom','Explore your village','pine')+
   '</div><div class="homeFoot">'+foot('groupHelp',icon('star'),Scores.room()?'Friends group':'Friends')+foot('board',icon('cup'),'Leaderboard')+foot('settings',settingsIcon,'Settings')+'</div></div>','mainMenu');
  coverArt($('cover'));refreshSaveStatus()
 }
 function challenges(){
  if(shortGame()){resetPractice();atHome=true}
  const stats=progress(),wins=Object.values(player.arena||{}).filter(r=>r.won).length;
  show('More Ways to Play','<div class="portals extras">'+
    tile('pickPlay',hero(2)+hero(4),'Free Play','40 waves · Any map','pine')+
    tile('free',art(Cinema.gem(4))+icon('star'),'Map Challenges',stats.cleared+' / 96 cleared · '+stats.stars+' / 288 stars','library')+
    tile('skirmish',hero(0)+art(figure('swift')),'Quick Battle','10 waves · Pick any map','lagoon')+
    tile('bossRush',rival(4)+rival(8),'Boss Rush','8 fights · Tiers 1–5 · Elite','sunset')+
    tile('survival',art(figure('titan')),'Survival','Keep going after wave 40','violet')+
    tile('weekly',art(Cinema.gem(6)),'Weekly Challenge','20 waves · New on Monday','pine')+
   tile('winter',Captain.picture({look:[27,6,4]}),'Christmas trail',Winter.day()?'Five battles · Earn prizes':'Opens 1 December','lagoon')+
   '</div><p class="small hubNote">Map Challenges earn XP, stars and leaderboard points. Free Play, Quick Battle and Boss Rush save personal bests.</p>'+
   '<div class="row">'+btn('home','‹ Home')+btn('records','Battle records'+(wins?' · '+wins+' wins':''),'text')+'</div>','wide hub');
 }
 function training(){
  show('Training Ground','<div class="portals school">'+
   tile('train',hero(1)+hero(0),'Learn to play','Follow Frost through two waves','library')+
   tile('arenaLab',hero(2)+hero(3),'Training arena','Learn three team moves','violet')+
   tile('lab',art(Cinema.gem(2))+icon('nova'),'Research','Discover new skills','pine')+
   tile('guide',art(Cinema.gem(5))+icon('cup'),'Game guide','Your road to 100%','sunset')+
   tile('sandbox',hero(2),'Sandbox','Any map · Unlimited gold','pine')+
   tile('fieldGuide',rival(3)+art(figure('ward')),'Field guide','Meet the heroes and enemies','violet')+
   '</div><p class="small hubNote">Try an idea here. Training keeps your scores and saved games safe.</p><div class="row">'+btn('home','‹ Home')+btn('how','How to play','text')+'</div>','wide hub')
 }
 function settings(){
  show('Settings','<div class="settingsGrid">'+btn('audio',icon(db.sound?'sound':'mute')+' Sound · '+(db.sound?'On':'Off'))+
   (db.active?btn('renameUser','Change username')+btn('pickAvatar','Profile picture'):'')+
   btn('player',db.active?'Switch player':'New player')+(db.active?btn('saves','Save & restore'):'')+btn('restore','Restore game')+
   btn('how','How to play')+btn('theatre','Story theatre')+btn('voices','Voices · '+(db.voices===false?'Off':'On'))+btn('archive','Chronicles')+'</div><div class="flex">'+btn('home','‹ Home','green')+'</div>','settings')
 }
 function theatre(){
  const choices=journeys.map((name,i)=>journeyOpen(i)?btn('watchBook'+i,name+' · '+Cinema.titles[i])+(journeyWaves(i)===360?btn('watchEnd'+i,name+' ending','text'):''):'').join('');
  show('Story theatre','<p>Watch your adventures again. Each new story opens as you play.</p><div class="theatre">'+btn('archive','Chronicles · Hero stories','green')+choices+'</div>'+Chronicle.theatre()+'<div class="flex">'+btn('settings','‹ Settings')+btn('home','Home','green')+'</div>')
 }
 function handle(a){
  if(/^memory[0-7]$/.test(a)){
   const i=+a.at(-1);if(storyWave(i)>=40)Cinema.play('crystal',i,theatre);return true
  }
  if(/^guideMaps[0-3]$/.test(a)){requirePlayer(()=>maps(map%8,level,+a.at(-1)));return true}
  if(/^watch(Book|End)[0-3]$/.test(a)){
   const t=+a.at(-1),ending=a.startsWith('watchEnd');
   if(journeyOpen(t)&&(!ending||journeyWaves(t)===360))Cinema.play(ending?'ending':'intro',ending?8:0,theatre,t);
   return true
  }
  switch(a){
   case 'playJourney':requirePlayer(()=>player.intro&&mode==='story'&&storyOpen(map,trial)?storyPlay(map,false,trial):startStory());break;
   case 'challenges':challenges();break;
   case 'guide':GameGuide.open();break;
   case 'pickAvatar':requirePlayer(()=>Captain.studio());break;
   case 'winter':Winter.showTrail();break;
   case 'forge':requirePlayer(()=>Captain.forge(player.avatar||0));break;
   case 'archive':Chronicle.open();break;
   case 'voices':db.voices=db.voices===false;persist();settings();break;
   case 'renameUser':UserName.open();break;
   case 'settings':settings();break;
   case 'theatre':theatre();break;
   case 'lab':requirePlayer(()=>Lab.open());break;
   case 'arenaLab':requirePlayer(()=>Lab.arena());break;
   case 'trainingHub':training();break;
   case 'fieldGuide':showBestiary('training');break;
   default:return false
  }
  return true
 }
 return {front,training,settings,handle,challenges}
})();
function home(){
 if(transient())resetPractice();
 if(!atHome&&s.phase==='wave'&&vaultFor())scheduleCloud(100);
 atHome=true;nextAfterCard=null;
 Hub.front()
}
