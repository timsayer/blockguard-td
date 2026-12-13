'use strict';
let mode='story',atHome=false,liveHeroes=[],nextAfterCard=null;
const transient=()=>mode==='sandbox'||mode==='training'||mode==='team';
const currentWeek=()=>Math.floor((Date.now()+259200000)/604800000);
const crystalCount=(t=0)=>realms.slice(0,8).filter((_,i)=>storyWave(i,t)>=40).length;
function storyOpen(i,t=0){
 if(!journeyOpen(t)||!Number.isInteger(i)||i<0||i>8)return false;
 if(t)return i===0||storyWave(i-1,t)>=40;
 const count=crystalCount();
 if(i===8)return count===8;
 const previous=player.runs[slot(i,0,0)];
 return i===0||storyWave(i)>0||!!(previous?.towers.length||previous?.wave)||
  (i===1?storyWave(0)>=20:i===2?storyWave(0)>=40:i===3?storyWave(1)>=40:count>=[3,4,6,7][i-4]);
}
function freeOpen(i,d,h){
 const old=player.runs[slot(i,d,h)];
 return storyOpen(i)||bestWave(slot(i,d,h))>0||!!(old?.wave||old?.towers.length)
}
function publicProfile(){
 const week=currentWeek(),run=player.challenge?.week===week?player.challenge:null;
 let classicStars=0;
 for(let i=0;i<8;i++)for(let d=0;d<3;d++)classicStars+=earned(bestWave(slot(i,d,0)));
 return {name:db.active||'You',avatar:player.avatar||0,levels:player.xp.map(rank),campaign:campaignWaves(),nightmare:journeyWaves(3),gear:heroes.flatMap((_,i)=>['c','d'].map(k=>gearInfo(i,k).rank)),
   kills:player.heroKills||Array(6).fill(0),stars:progress().stars,classicStars,crystals:crystalCount(),won:Number(storyWave(8)>=40),
   endless:Math.max(0,...Object.keys({...player.bests,...player.clears}).map(bestWave).filter(w=>w>40)),
   defeated:player.kills,waves:player.waves,week,weekWave:run?.wave||0,weekScore:run?.score||0}
}
function resumeProfile(){
 // Saves from the original game stored only the path and the slot ID.
 for(const [key,run] of Object.entries(player.runs)){
   if(!/^\d+:\d+$/.test(key))continue;
   const [id]=key.split(':').map(Number);run.map??=id%8;run.chapter??=Math.floor(id/8)
 }
 mode=player.mode||'story';
 if(mode==='weekly'&&player.runs.weekly?.week!==currentWeek()){
  mode='story';load(0,0,false,0);return
 }
 if(player.chapter||player.difficulty)mode=player.chapter===4?'weekly':'free';
 load(player.map,player.difficulty,false,player.chapter||0,player.trial||0);
}
function home(){
 if(transient())resetPractice();
 if(!atHome&&s.phase==='wave'&&vaultFor())scheduleCloud(100);
 atHome=true;nextAfterCard=null;
 const v=vaultFor(),p=publicProfile(),hasRun=!!(s.towers.length||s.wave);
 const tile=(key,art,title,sub)=>btn(key,art+'<span>'+title+'<small>'+sub+'</small></span>','homeTile');
 const img=pic=>'<img alt="" src="'+pic.toDataURL()+'">';
 const intro='<div class="poster"><canvas id="cover"></canvas><div class="gameTitle">BLOCK<b>GUARD</b><i>TD</i><small>The Eight Kingdoms</small></div><button data-do="intro" class="trailer">'+icon('play')+' Story</button></div>';
 const user= db.active?'<div class="homeProfile"><button data-do="player">'+img(figure(p.avatar,0,'',0,p.levels[p.avatar]))+db.active+' ▾</button><button class="saveLink" data-do="saves"><span data-save-status></span> · Save & restore</button></div>':
 '<div class="homeProfile">'+btn('player','New player','text')+btn('restore','Restore game','text')+'</div>';
 const story=btn('story',img(Cinema.gem(Math.min(7,p.crystals)))+'<span>Campaign<small>'+campaignPct(p.campaign)+' · '+(p.campaign===1080?'Complete':journeys[frontier()])+'</small></span>','green campaignBtn');
 const cont=hasRun?btn('continue',icon('play')+'<span>Continue<small>'+realms[map]+' · Wave '+(s.wave+(s.phase==='build'?1:0))+'</small></span>','blue campaignBtn'):btn('train',img(figure(1,1))+'<span>Learn to play<small>Train with Frost</small></span>','blue campaignBtn');
 show('Blockguard TD',intro+'<div class="homeBody">'+user+'<div class="homeMain">'+story+cont+'</div><div class="homeTiles">'+
   tile('team',img(figure(3,2)),'Team Play','2–4 players')+
   tile('groupHelp',icon('star'),'Friends group',Scores.room()?'Copy invite link':'Start a group')+
   tile('free',icon('flag'),'Free Play',progress().cleared+' / 96 cleared')+
   tile('sandbox',img(figure(2,1,'d',3)),'Sandbox','Try any wave')+
   tile('survival',img(figure('titan')),'Endless','After wave 40')+
   tile('weekly',img(Cinema.gem(6)),'Weekly','20 waves')+
   tile('kingdom',img(figure(4,2,'c',3)),'My Kingdom','Heroes & awards')+
   tile('board',icon('cup'),'Leaderboard',Scores.room()?'Friends group':'Scores & friends')+
   '</div><div class="homeFoot">'+(hasRun?btn('train','Learn to play','text'):'')+btn('how','How to play','text')+(db.active?btn('restore','Restore game','text'):'')+btn('audio',icon(db.sound?'sound':'mute'),'text')+'</div></div>','mainMenu');
 coverArt($('cover'));refreshSaveStatus()
}
function requirePlayer(callback){
 if(!db.active)return nameBox(callback);
 if(vaultFor()?.conflict)return saveCard();
 callback()
}
function startStory(){
 requirePlayer(()=>{
  const t=frontier();
  if(t&&journeyWaves(t)===0&&!player['intro'+t]){viewTrial=t-1;return journeysMenu()}
  openJourney(t)
 })
}
function enterGame(){atHome=false;closePanel()}
function storyPlay(i,restart=false,t=viewTrial){
 if(vaultFor()?.conflict)return saveCard();
 if(!storyOpen(i,t))return journeysMenu();
 viewTrial=t;
 const run=player.runs[storySlot(i,t)];
 if(!restart&&run?.phase==='won'){
  show(journeys[t]+' · Cleared','<h3>'+realms[i]+'</h3><p>Keep going from wave 41, or start this kingdom again. You keep your awards and mastery.</p><div class="flex">'+btn('resumeEnd'+i,'Endless','green')+btn('revisit'+i,'Replay')+btn('returnMap','Map')+'</div>');return
 }
 const fresh=restart||!run||run.phase==='lost'||(!run.wave&&!run.towers.length);
 save();mode='story';enterGame();load(i,0,fresh,0,t);scheduleCloud();
 if(fresh)Cinema.play('arrival',i,()=>toast(t===3?TD.modifier(s,1):Cinema.names[i]+' awaits on wave 40'),t)
}
function beginPractice(type,i){
 if(!transient())save();
 mode=type;enterGame();load(i,0,true,0);
 if(type==='sandbox')TD.sandboxWave(s,1);else s.coins=1500;
 hud()
}
function resetPractice(){stopTraining();mode='story';resumeProfile()}
function exitPractice(){resetPractice();home()}
function sandboxMenu(){
 const options=realms.map((name,i)=>'<option value="'+i+'" '+(map===i?'selected':'')+'>'+name+'</option>').join('');
 show('Sandbox','<p>Experiment with any heroes, even on locked maps. You have unlimited gold. Your real saves, scores and levels stay safe.</p><div class="flex"><select aria-label="Sandbox map" id="playground">'+options+'</select><label>Wave <input type="number" min="1" max="100" value="'+(mode==='sandbox'?Math.min(100,s.wave+(s.phase==='build'?1:0)):1)+'" id="jumpWave"></label></div><p class="small">Choose wave 1 to 100. Jumping keeps your heroes on the same map. Try wave 40 to meet the boss.</p><div class="flex">'+btn('home','Home')+btn('jump','Play wave','green')+'</div>');
}
function weekly(){
 const i=currentWeek()%8,can=player.runs.weekly?.week===currentWeek()&&['wave','build'].includes(player.runs.weekly.phase);
 show('Weekly challenge','<div class="weekMap"><img src="'+miniature(i)+'"><h3>'+realms[i]+'</h3></div><p>Everyone gets the same heroes and gold. Survive 20 waves without mastery boosts. Your best score counts until Monday at midnight UTC.</p><div class="flex">'+btn('home','Home')+btn('playWeek',can?'Continue':'Play','green')+'</div>')
}
function survival(){
 const eligible=Object.keys(player.runs).filter(k=>k!=='weekly'&&bestWave(k)>=40&&player.runs[k].phase!=='lost'&&player.runs[k].wave>=40);
 show('Endless','<p>Beat wave 40 to unlock endless waves with the same team. Each wave gets tougher. How long can you hold out?</p>'+
 eligible.map(key=>{let r=player.runs[key];return btn('long'+key,realms[r.map||0]+' · '+(r.trial?journeys[r.trial]:chapters[r.chapter||0]+' · '+modes[r.difficulty])+' · '+r.wave,'blue survivalBtn')}).join('')+
 '<div class="flex">'+btn('home','Home')+btn('free','Free Play','green')+'</div>')
}
function playLong(key){
 const r=player.runs[key];if(!r)return;
 save();mode=r.map===8||r.trial?'story':'free';enterGame();load(r.map||0,r.difficulty,false,r.chapter||0,r.trial||0);
 if(s.phase==='won')go()
}
function weeklyScore(){
 const wave=Math.max(0,result().wave);
 if(s.week!==currentWeek())return;
 if(player.challenge?.week!==s.week||player.challenge.score<s.score)player.challenge={week:s.week,score:s.score,wave};
 shareProfile()
}
function shareProfile(){
 if(!Scores.room()||!db.active)return;
 syncBoard(Object.values(player.bests)[0]||{name:db.active,map:0,difficulty:0,score:0,kills:0,wave:0})
}
function finalPanel(){
 if(mode==='story')return journeyResult();
 const won=s.phase==='won',week=mode==='weekly',fun=mode==='sandbox';
 const title=week?'Weekly challenge':fun?'Sandbox':realms[map];
 const label=won?(week?'Challenge complete!':fun?'Wave 40 clear!':progress().cleared===96?'All 96 cleared!':'Castle defended!'):'The castle fell';
 const buttons=fun?btn('sandbox','Choose wave','green'):week?btn('retryWeek','Try again','green')+btn('board','Scores'):won?btn('nextMap','Next challenge','green')+btn('endless','Play endless')+btn('kingdom','Awards'):btn('again','Try again','green')+btn('free','Free Play');
 show(label,'<h3>'+title+'</h3><div class="block row"><span>'+result().wave+' waves</span><span>'+size(s.kills)+' defeated</span><span class="gold">'+size(s.score)+' pts</span></div>'+
 (fun||week?'':milestoneStrip())+'<p>'+(fun?'Your real adventure is unchanged.':week?'Your best score this week is '+size(player.challenge?.score||0)+'.':won?'Three stars earned. Take your team into endless waves!':'Try Frost near a bend and upgrade Ember to hit a crowd.')+'</p><div class="flex">'+buttons+btn('home','Home','blue')+'</div>')
}
function runWeek(retry){
 save();mode='weekly';enterGame();
 load(currentWeek()%8,1,retry||player.runs.weekly?.week!==currentWeek()||['won','lost'].includes(player.runs.weekly?.phase),4);
 s.week=currentWeek();save();scheduleCloud()
}
function newAction(a){
 if(/^journey[0-3]$/.test(a)){requirePlayer(()=>openJourney(+a.at(-1)));return true}
 if(/^resumeEnd[0-8]$/.test(a)){playLong(storySlot(+a.at(-1),viewTrial));return true}
 if(/^revisit[0-8]$/.test(a)){storyPlay(+a.at(-1),true);return true}
 if(a.startsWith('long')){playLong(a.slice(4));return true}
 switch(a){
 case 'home':home();break;
 case 'intro':Cinema.play('intro',0,home);break;
 case 'story':startStory();break;
 case 'journeys':journeysMenu();break;
 case 'restartBattle':storyPlay(map,true,trial);break;
 case 'returnMap':worldMap(undefined,viewTrial);break;
 case 'watchStory':Cinema.play('intro',0,journeysMenu,viewTrial);break;
 case 'currentMap':worldMap(undefined,trial);break;
 case 'continue':requirePlayer(()=>{enterGame();if(s.phase==='won'||s.phase==='lost')finalPanel()});break;
 case 'train':startTraining();break;
 case 'weekly':requirePlayer(weekly);break;
 case 'playWeek':runWeek(false);break;
 case 'retryWeek':runWeek(true);break;
 case 'kingdom':requirePlayer(()=>collection());break;
 case 'free':requirePlayer(()=>maps(map%8,level,chapter%4));break;
 case 'survival':requirePlayer(survival);break;
 case 'sandbox':sandboxMenu();break;
 case 'jump':{
   const i=+$('playground').value,n=+$('jumpWave').value;
   if(!Number.isInteger(n)||n<1||n>100){$('jumpWave').reportValidity();return true}
   if(mode!=='sandbox'||map!==i)beginPractice('sandbox',i);
   else enterGame();
   TD.sandboxWave(s,n);clearSelection();paused=false;auto=false;autoTime=0;$('auto').classList.remove('on');shop();break
 }
 case 'saves':nextAfterCard=null;saveCard();break;
 case 'reveal':saveCard(true);break;
 case 'hideCode':saveCard();break;
 case 'syncNow':save();pushCloud();break;
 case 'enableBackup':enableBackup();break;
 case 'download':exportBackup();break;
 case 'undoRestore':{
   const prev=db.previous;
   if(!prev)return true;
   show('Previous local game','<p>'+prev.name+' · '+size(prev.player.waves)+' waves. Swap this device back to the local game from before your last restore? Your current game will be kept here instead.</p><div class="flex">'+btn('home','Cancel')+'<button class="green" id="swapSave">Swap games</button></div>');
   $('swapSave').onclick=()=>{
     const v=vaultFor();
     if(v&&stateOf(v).busy)return saveCard();
     if(v)clearTimeout(stateOf(v).timer);
     db.previous={name:db.active,player,v,group:Scores.identity(db.active)};
     delete db.players['@'+db.active];delete db.vaults['@'+db.active];
     db.active=prev.name;player=db.players['@'+db.active]=prev.player;
     db.vaults['@'+db.active]=prev.v;Scores.recover(db.active,prev.group);
     resumeProfile();home();checkCloud()
   };break
 }
 case 'restore':restoreScreen();break;
 case 'latest':{
   const code=vaultFor().code;restoreScreen();restoreInput(db.active,code);break
 }
 case 'copyCode':{
   const el=$('copyNote');
   navigator.clipboard?.writeText($('privateCode').textContent).then(()=>el.textContent='Code copied. Keep it somewhere private.').catch(()=>el.textContent='Select the code and copy it.');break
 }
 case 'accountDone':{
  const fn=nextAfterCard;nextAfterCard=null;if(fn){closePanel();fn()}else if(atHome)home();else closePanel();break
 }
 default:return false
 }
 return true
}
