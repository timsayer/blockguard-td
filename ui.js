'use strict';
const $=id=>document.getElementById(id);
const glyph={
 heart:'<path fill="#ae1848" d="M2 7h3V4h8v3h6V4h8v3h3v11h-4v4h-4v4h-4v3h-4v-3h-4v-4H6v-4H2z"/><path fill="#ff3c58" d="M2 7h3V4h8v3h6V4h8v3h3v7h-4v4h-4v4h-4v3h-4v-3h-4v-4H6v-4H2z"/><path fill="#ff96a6" d="M6 7h6v3H9v4H6z"/>',
 coin:'<circle cx="16" cy="17" r="14" fill="#bd5510"/><circle cx="16" cy="15" r="13" fill="#eefaa0"/><circle cx="16" cy="16" r="13" fill="#ffcf22"/><circle cx="16" cy="16" r="9.6" fill="#e8820a"/><circle cx="16" cy="17" r="8.5" fill="#ffab0d"/><path fill="#fff573" d="M13 10h6v12h-6zM4 10l5-6h5L4 15z"/>',
 flag:'<path stroke="#d3e9ff" stroke-width="3" d="M7 3v26"/><path fill="#58c5ff" d="M8 4Q16 0 22 6L30 5V20L21 21Q15 16 8 19Z"/><path fill="#2c79e4" d="M19 5L22 7 30 5V20L21 21Z"/><circle cx="7" cy="3" r="2.7" fill="#ffd45c"/>',
 cup:'<path fill="none" stroke="#ffbb1b" stroke-width="3" d="M9 7H2q1 11 10 10m10-10h8q-1 11-10 10"/><path fill="#f39417" d="M14 18h5v7h6v4H7v-4h7z"/><path fill="#ffcd1a" d="M6 3h20q0 17-10 18Q6 20 6 3"/><path fill="#fff38a" d="M6 3h20v3H6zm4 5h3l1 8-3-2zM9 24h14v2H9z"/>',
 sound:'<path d="M2 11h6l9-7v24l-9-7H2z"/><path stroke="white" stroke-width="3" stroke-linecap="round" fill="none" d="M21 11q5 5 0 10M25 6q9 10 0 20"/>',
 mute:'<path d="M2 11h6l9-7v24l-9-7H2z"/><path d="M21 12l9 9m-9 0 9-9" stroke="white" stroke-width="3"/>',
 menu:'<path d="M4 6h24v4H4zm0 8h24v4H4zm0 8h24v4H4z"/>',down:'<path d="M2 9h28L16 25z"/>',
 map:'<path d="M2 6l10-4 9 4 9-3v23l-9 4-9-4-10 4z" fill="#ffde86"/><path d="M12 2l9 4v24l-9-4z" fill="#dd984a"/><path d="M3 14l9-4 9 5 8-5v7l-8 4-9-6-9 5z" fill="#93cf5e"/><path d="M5 12l6 6m0-6-6 6" stroke="#b92717" stroke-width="2.8"/>',
 nova:'<path d="M16 0l4 9 9-5-4 9 7 4-9 3 5 9-9-5-4 8-3-9-10 5 6-10-8-3 10-3-6-9 10 6Z" fill="#dfaeff"/><path d="M17 2L6 18h8l-1 12 13-18h-9Z" fill="#fff" stroke="#883adf"/><path d="M17 6L9 17h8l-2 9 9-13h-8Z" fill="#ffe35a"/>',
 play:'<path d="M6 3Q6 1 9 2L29 14Q32 16 29 18L9 30Q6 31 6 28Z"/>',
 pause:'<path d="M5 4h8v24H5zm14 0h8v24h-8z"/>',star:'<path d="M16 1l5 10 11 1-8 8 2 11-10-5-10 5 2-11-8-8 11-1z" fill="#ffd350"/>'
};
const icon=id=>'<svg viewBox="0 0 32 32" fill="white" aria-hidden="true">'+glyph[id]+'</svg>';
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const modes=['Easy','Normal','Hard'];
const storeKey='blockguard:1';
const empty=()=>({xp:[0,0,0,0,0,0],kills:0,waves:0,wins:0,runs:{},map:0,difficulty:0,bests:{}});
let db={players:{},active:'',sound:true},memoryOnly=false;
try{let v=JSON.parse(localStorage.getItem(storeKey));if(v?.players&&typeof v.active==='string')db=v}catch{memoryOnly=true}
let player=db.players['@'+db.active]||empty(),map,level,chapter=0,s,paused=false,auto=false,speed=1,selected=null,pick=-1,spot=null,mouse=null,autoTime=0;
const canvas=$('arena'),ctx=canvas.getContext('2d'),dlg=$('dialog'),portraits=heroes.map((_,i)=>figure(i).toDataURL());
const cash=n=>'<span class="price">'+icon('coin')+n+'</span>';
const btn=(a,text,cl='blue')=>'<button class="'+cl+'" data-do="'+a+'">'+text+'</button>';
const size=n=>n.toLocaleString('en-GB');
const threshold=n=>40*n+5*n*n;
function rank(x){let n=0;while(n<100&&x>=threshold(n+1))n++;return n}
const bar=n=>'<div class="bar"><i style="width:'+Math.min(100,n*100)+'%"></i></div>';
let ac,toastTimer,afterName=null,liveRows=[],netMsg='',lastAudio=0;
function sound(freq=560,dur=.08,vol=.05,kind='sine'){
 if(!db.sound||!ac)return;
 let o=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime;
 o.type=kind;o.frequency.value=freq;o.frequency.exponentialRampToValueAtTime(freq*1.25,t+dur);
 v.gain.setValueAtTime(vol,t);v.gain.exponentialRampToValueAtTime(.0001,t+dur);
 o.connect(v);v.connect(ac.destination);o.start();o.stop(t+dur);
}
addEventListener('pointerdown',()=>{try{if(!ac)ac=new AudioContext();if(ac.state==='suspended')ac.resume()}catch{}});
function toast(msg){clearTimeout(toastTimer);$('toast').textContent=msg;toastTimer=setTimeout(()=>$('toast').textContent='',2300)}
function save(){
 if(!s||transient())return;
 player.mode=mode;player.trial=trial;player.map=map;player.difficulty=level;player.chapter=chapter;player.runs[slotNow()]=s;
 if(db.active)db.players['@'+db.active]=player;
 else db.guest=player;
 persist()
}
function clearSelection(){pick=-1;selected=spot=mouse=null}
function load(m,d,restart=false,h=player.chapter||0,t=0){
 trial=mode==='story'&&journeyOpen(t)?t:0;
 chapter=h;
 map=m;level=d;clearSelection();autoTime=0;auto=false;speed=1;
 const previous=!restart&&player.runs[slotNow()];
 s=previous||TD.create(paths[m],d,transient()&&!shortGame()?[]:player.xp.map(rank),m,h);
 if(!previous&&trial)TD.applyTrial(s,trial,crypto.getRandomValues(new Uint32Array(1))[0]);
 s.chapter=h;s.map=m;
 if(mode==='story'&&!previous)s.journey21=true;
 if(s.phase!=='wave')Lab.fit(s);
 if(h===4)s.week??=currentWeek();
 heroes.forEach((_,i)=>portraits[i]=figure(i,0,'',0,transient()&&!shortGame()||h===4?0:rank(player.xp[i])).toDataURL());
 for(const key in gearIconCache)delete gearIconCache[key];
 for(const t of s.towers){
   t.c??=0;t.d??=0;Captain.fit(t);
   t.gearBonus=h!==4&&(t.c||t.d)?gearInfo(t.type,t.c?'c':'d').rank:0;
 }
 paused=s.phase==='wave';
 $('map').innerHTML=icon('map')+(m===8?'Fortress':realms[m])+icon('down');
 $('mission').textContent=shortGame()?Shorts.name(mode):mode==='story'?journeys[trial]:mode==='training'?'Training':mode==='sandbox'?'Sandbox ▾':h===4?'Weekly':chapters[h]+' · '+modes[d];
 $('speed').textContent='1×';$('auto').classList.remove('on');$('sound').innerHTML=icon(db.sound?'sound':'mute');
 $('toast').textContent='';shop();hud();save();
}
function show(title,html,layout=''){
 dlg.className=layout;
 $('panel').innerHTML='<div class="modalhead"><h2>'+title+'</h2>'+btn('close','×','close')+'</div>'+html;
 if(!dlg.open)dlg.showModal();dlg.scrollTop=0;save()
}
function closePanel(){if(location.hash.startsWith('#room=')||Scores.preview().length)Scores.clearHash();dlg.close();afterName=null;hud()}
dlg.addEventListener('cancel',e=>{
 afterName=null;if(atHome){e.preventDefault();if(!dlg.classList.contains('mainMenu'))home()}
});
function shop(){
 const t=selected;
 if(!t){
 $('shop').className='';
 $('shop').innerHTML='<div class="row"><h2>Heroes</h2>'+btn('mastery',icon('star')+'Mastery','')+'</div><div class="grid">'+heroes.map((h,i)=>'<button class="card '+(i===pick?'selected':'')+'" data-do="hero'+i+'" title="'+powers[i]+'" style="--c:'+tones[i]+'"><img draggable="false" src="'+portraits[i]+'" alt=""><span class="title">'+h+'</span>'+cash(TD.price(s,i))+'</button>').join('')+'</div>'
 }else{
 let stats=TD.stats(t),k=t.c?'c':t.d?'d':'',tier=t[k]||0;
 const name=t.relic?Captain.weapon(t.type,t.relic):k?TD.weapons[t.type][k==='c'?0:1]:'Choose weapon';
 $('shop').className='detail';
 $('shop').innerHTML='<div class="row"><h2>'+heroes[t.type]+'</h2>'+btn('back','All heroes','')+'</div><div class="hero"><img src="'+portrait(t.type,k,tier)+'" alt=""><div>'+powers[t.type]+'<small>'+stats.damage+' damage <br>'+size(t.kills)+' defeated</small></div></div>'+
 '<button data-do="weapons" class="weaponBtn"><span>'+name+(tier?' · '+tier+'/5':'')+'</span><b>›</b></button>'+
 ['a','b'].map((k,i)=>{let n=TD.next(t,k);return '<button class="upgrade" data-do="up'+k+'" data-cost="'+(n?n.cost:Infinity)+'"><div class="row">'+(i?'Skill':'Power')+' '+t[k]+'/5 '+(n?cash(n.cost):icon('star'))+'</div>'+bar(t[k]/5)+'<div style="margin-top:.45em;color:#ffdf79">'+(n?n.name:'Max level')+'</div><small>'+(n?n.desc:'Fully upgraded')+'</small></button>'}).join('')+
 '<div class="flex">'+btn('target','Aim · '+t.target,'action blue')+btn('sell','Sell '+TD.refund(t),'action red')+'</div>'
 }
 if(mode==='team')Team.decorate();
 hud()
}
let lastGo='',lastHint='';
function hud(){
 const n=s.wave+Number(s.phase==='build'),rush=mode==='bossRush'||!!s.bossRush;
 for(let [id,v] of [['lives',s.lives],['coins',size(s.coins)],['wave',rush?Math.ceil(n/5):n],['goal',s.drill!=null?' / 3':rush?' / 8':s.skirmish?' / 10':mode==='sandbox'?'':chapter===4?' / 20':s.wave>=40?'':' / 40'],['charge',s.cooldown?Math.ceil(s.cooldown)+'s':'Burst']]){
  if($(id).textContent!==String(v))$(id).textContent=v
 }
 document.querySelectorAll('.card').forEach((el,i)=>el.classList.toggle('poor',s.coins<TD.price(s,i)));
 document.querySelectorAll('[data-cost]').forEach(el=>{el.disabled=s.coins<+el.dataset.cost});
 let running=s.phase==='wave'&&!paused;
 let action=s.phase==='lost'?'Try again':s.phase==='won'?(chapter===4||shortGame()?'Results':'Survival'):running?'Pause':paused?'Resume':autoTime?'Wait '+Math.ceil(autoTime):'Start wave';
 if(action!==lastGo){lastGo=action;$('go').innerHTML=icon(running||autoTime?'pause':'play')+action;$('go').className=running||autoTime?'blue':'green'}
 let hint=s.phase==='lost'?'Castle lost · Try a new defence':paused?'Game paused':spot?'Now choose a hero':pick>=0?heroes[pick]+' · '+powers[pick]+' · Tap the glow':!s.towers.length?'Pick a hero, then tap glowing ground':selected?'Choose an upgrade or tap the map':s.phase==='build'&&TD.preview(s.wave+1,s).boss?'A boss is coming!':s.phase==='build'&&!s.wave?'Ready? Start the wave!':'';
 if(mode==='story'&&trial===3&&s.phase==='build'&&!spot&&pick<0&&!selected)hint=TD.modifier(s,s.wave+1);
 if(!paused&&!spot&&pick<0&&!selected&&['build','wave'].includes(s.phase)){
   if(s.drill!=null)hint=s.practised?'Team move done! Finish all three waves.':Lab.drills[s.drill][2];
   if(s.phase==='build'&&TD.ambush(s,s.wave+1))hint=!s.trial&&map!==8&&s.wave>=23?'Shadow rush · Boss at the back!':'Shadow rush · Guard the last bend!';
   if(rush)hint='Boss '+Math.ceil(n/5)+' of 8 · Wave '+n;
   if(map===8&&s.trial&&globalThis.Fortress)hint=Fortress.hint(s)||hint
 }
 const meter=$('rivalMeter');
 meter.hidden=!rush||!['build','wave'].includes(s.phase);
 if(!meter.hidden){
   const lead=s.enemies.find(e=>e.rushTier);
   const incoming=s.phase==='build'||s.queue.some(k=>k==='titan'||k==='boss');
   const title=(s.elite?'ELITE · ':'')+'T'+TD.rushTier(n)+' · '+(n===40?Cinema.names[map]:n===30?'Titan':'Crown Guard');
   const shell=lead?.shell>0;
   const text=lead?title+' · '+Math.ceil(100*lead.hp/lead.maxHp)+'%':incoming?title:'Boss defeated!';
   if(meter.firstChild.textContent!==text)meter.firstChild.textContent=text;
   meter.className=shell?'shielded':s.elite?'danger':'';
   meter.querySelector('i').style.transform='scaleX('+(lead?lead.hp/lead.maxHp:incoming?1:0)+')';
   if(!paused&&!spot&&pick<0&&!selected){
    hint=shell?'Gold shield · Use Burst!':lead?.lastStand?'Final charge!':incoming?'Stop the boss or lose the castle!':lead?'Try Ranger · Aim at Strong':'Clear the last guards!';
   }
 }
 if(lastHint!==hint){lastHint=hint;$('hint').textContent=hint}
 if(mode==='team')Team.status();
 globalThis.updateScout?.()
}
function nameBox(cb){
 afterName=cb;
 show('Choose a nickname','<p>Pick a made-up name with 1–10 letters or numbers. Leave out real names and school details.</p><form id="nickname"><input id="nick" maxlength="10" autocomplete="off" spellcheck="false" placeholder="e.g. FoxCub7" aria-label="Nickname" required pattern="[a-zA-Z0-9]{1,10}"><p class="small">'+(Scores.room()?'Your friends group sees your nickname, scores and hero achievements. ':'')+'Choose cloud save for a private code. Your encrypted game will be saved online. No email needed.</p><div class="flex"><button class="green" type="submit">Cloud save</button><button class="blue" type="submit" value="local">Device only</button></div></form><div class="flex">'+btn('restore','Restore game','text')+'</div>'+
 (Object.keys(db.players).length?'<h3>On this device</h3><div class="flex">'+Object.keys(db.players).map(k=>btn('switch:'+k.slice(1),k.slice(1))).join('')+'</div>':''));
 $('nick').focus();
 $('nickname').onsubmit=e=>{e.preventDefault();changeName($('nick').value,e.submitter?.value!=='local')}
}
function changeName(n,cloud=false){
 if(!Scores.validName(n))return;
 const key=Object.keys(db.players).find(k=>k.toLowerCase()==='@'+n.toLowerCase());
 const f=afterName,had=!!db.active;
 if(transient())resetPractice();
 save();db.active=key?key.slice(1):n;
 player=key?db.players[key]:had?empty():player;
 delete db.guest;closePanel();resumeProfile();
 const next=key?home:(f||home);
 if(cloud&&!vaultFor()){nextAfterCard=next;enableBackup()}
 else{next();checkCloud()}
}
function menu(){
 if(mode==='sandbox')return sandboxMenu();
 if(shortGame())return Shorts.pause();
 show(db.active||'Game menu',(mode==='story'?storyStrip():milestoneStrip())+'<div class="block row"><span>'+size(player.waves)+' waves</span><span>'+size(player.kills)+' defeated</span><span>'+player.wins+' wins</span></div><div class="flex">'+btn('home','Home')+btn('maps','Change map')+'</div><div class="flex">'+btn('kingdom','My Kingdom')+btn('board','Leaderboard')+'</div><div class="flex">'+btn('saves','Save & restore')+btn('player','Switch player')+'</div><div class="flex">'+btn('how','How to play')+btn('again','Restart','red')+'</div><p class="small" data-save-status></p>'+btn('close','Back to game','green'));
 refreshSaveStatus();
 if(vaultFor()&&!vaultFor().conflict)scheduleCloud(100)
}
function how(){
 show('How to play','<h3>1. Guard your castle</h3><p>Pick a hero and tap anywhere on the glowing ground. Hold and slide to check their range. Lift your finger to build. Try Ember and Frost near a bend. Tap Start wave when you’re ready.</p><h3>2. Power up</h3><p>Tap a placed hero to spend gold on stronger attacks or special skills. Choose one of two weapons per hero and upgrade it five times. Place a second copy to use both paths.</p><h3>3. Stop the monsters</h3><p>Use Burst to stun attackers. It recharges in 45 seconds of battle, or 40 with Second bell. In Story Mode, expect bosses every five waves. Watch for Shadow rush warnings between them. In Story Mode and Map Challenges, beat wave 40 to unlock Survival.</p><h3>4. Take on the story</h3><p>Recover eight crystals and defeat the Shadow King in Adventure. Complete Epic and Legendary to reach 100%. Your hero levels and weapon mastery carry over. Open More Ways to Play → Map Challenges for four battle types and three difficulties. These use their own saves. Win stars on waves 10, 25 and 40. Your progress saves separately in each challenge.</p><p class="small">Space starts or pauses a wave. Press 1–6 to select a hero, B for Burst and Esc to cancel. Rotate a phone for a wider view.</p><div class="flex">'+btn('waveinfo','Enemy guide')+btn('train','Learn to play','green')+'</div>')
}
let filterMap=0,filterChapter=0,filterMode=0,overall=false,boardLive=false,requestId=0,incoming='';
function result(){
 return {name:db.active,map:chapterId(map,chapter),difficulty:level,wave:s.wave-Number(['wave','lost'].includes(s.phase)),score:s.score,kills:s.kills}
}
function credit(){
 if(transient()||chapter===4)return;
 player.heroKills??=Array(6).fill(0);
 for(const t of s.towers){
   player.heroKills[t.type]+=t.kills-(t.knownKills||0);t.knownKills=t.kills
 }
 const prev=s.credited||[0,0,0,0,0,0];
 const rate=xpRates[trial];
 s.xp.forEach((v,i)=>player.xp[i]+=Math.floor(v*rate)-Math.floor(prev[i]*rate));s.credited=s.xp.slice();
 player.kills+=s.kills-(s.counted||0);s.counted=s.kills;
}
function submitScore(){
 if(!db.active||!s.score||transient()||chapter===4)return;
 const row=result();
 if(mode==='story'){
   const key=slotNow();
   player.clears??={};player.clears[key]=Math.max(bestWave(key),row.wave);
   shareProfile();return
 }
 Scores.record(row);
 let key=slotNow(),prior=player.bests[key];
 player.clears??={};
 player.clears[key]=Math.max(bestWave(key),row.wave);
 if(!prior||row.score>prior.score||(row.score===prior.score&&(row.wave>prior.wave||row.wave===prior.wave&&row.kills>prior.kills)))player.bests[key]=row;
 if(Scores.room())syncBoard(player.bests[key]);
}
async function syncBoard(row){
 const id=++requestId;
 netMsg='Updating…';updateBoard();
 try{
  const card=row?publicProfile():null;
  // The original room service still accepts levels up to 30.
  const rows=await Scores.sync(row,card?{...card,levels:card.levels.map(n=>Math.min(n,30))}:undefined);
  const snapshot=Scores.cards;
  // A newer read can supersede the UI update, never the earned progress.
  if(id!==requestId&&!card)return;
  if(id===requestId){liveHeroes=snapshot;liveRows=rows}
  try{
    const extended=await syncJourneys(snapshot,card);
    if(id!==requestId)return;
    liveHeroes=extended;netMsg='Up to date'
  }catch{
    if(id!==requestId)return;
    netMsg='Extra story stats offline'
  }
 }catch(err){if(id!==requestId)return;netMsg=err.message;if(row)toast('Score saved locally · Check the trophy')}
 updateBoard()
}
function rowsHTML(rows){
 return rows.length?'<table><thead><tr><th>#</th><th>Player</th><th>Wave</th><th>Defeated</th><th>Score</th></tr></thead><tbody>'+rows.map((r,i)=>'<tr class="'+(db.active===r.name?'gold':'')+'"><td>'+(i+1)+'</td><td>'+r.name+'</td><td>'+r.wave+'</td><td>'+size(r.kills)+'</td><td>'+size(r.score)+'</td></tr>').join('')+'</tbody></table>':'<p>No scores here yet. Finish a wave to set the first one!</p>'
}
async function copyLink(link){
 let el=$('copy');el.innerHTML='<input id="code" readonly aria-label="Share link"><p class="small" id="copied">Select and copy this link.</p>';
 $('code').value=link;$('code').select();
 try{await navigator.clipboard.writeText(link);if($('copied'))$('copied').textContent='Copied! Send it to your friends.'}catch{}
}
function preview(text){
 let rows=Scores.preview(text);
 if(!rows.length){if($('err'))$('err').textContent='Check that you pasted the whole link.';return}
 incoming=text;let r=rows[0];
 show('Scores from a friend','<p>'+rows.length+' results from '+[...new Set(rows.map(r=>r.name))].join(', ')+'. Add their best scores to this browser?</p><p class="small">Your saved games will stay as they are.</p><div class="flex">'+btn('ignore','Skip')+btn('merge','Add scores','green')+'</div>');
 filterMap=r.map%8;filterChapter=Math.floor(r.map/8);filterMode=r.difficulty
}
function invitePrompt(){
 show('Play with friends','<p>Join this group to compare scores. Anyone with this link can see your nickname, scores, hero levels and awards. Your recovery code is private. Use a made-up name.</p><p class="small">Joining changes your friends group on this browser. Your game stays yours. You can leave from the trophy menu.</p><div class="flex">'+btn('ignore','Play solo')+btn('join','Join group','green')+'</div>')
}
function choose(i){
 if(s.phase==='lost')return endPanel();
 if(s.coins<TD.price(s,i)){toast('Need '+(TD.price(s,i)-s.coins)+' more gold');return}
 if(spot){place(i,...spot);return}
 selected=null;pick=pick===i?-1:i;shop()
}
function allowed(x,y){
 return Squad.ground(s,x,y)
}
function place(i,x,y){
 if(mode==='team')return Team.place(i,x,y);
 if(!allowed(x,y)||!TD.place(s,i,x,y)){toast('Find some clear ground beside the path');return}
 clearSelection();sound(380,.18);shop();save();if(!transient())scheduleCloud()
}
function endPanel(){if(mode==='team')return Team.result();finalPanel()}
function go(){
 if(mode==='team')return Team.handle('go');
 if(shortGame()&&s.phase==='lost')return Shorts.restart();
 if((chapter===4||shortGame())&&s.phase==='won')return finalPanel();
 if(s.phase==='lost'){if(mode==='sandbox')return sandboxMenu();load(map,level,true,chapter,trial);return}
 if(autoTime){autoTime=0;auto=false;$('auto').classList.remove('on');hud();return}
 if(s.phase==='wave'){paused=!paused;hud();save();return}
 if(!s.towers.length){if(pick<0&&!spot)choose(0);toast(spot?'Choose a hero first':'Place a hero first');return}
 if(!db.active&&!transient())return nameBox(go);
 Lab.fit(s);
 if(mode!=='team')s.towers.forEach(Captain.fit);
 if(TD.start(s)){paused=false;clearSelection();shop();sound(290,.2);if(s.bossRush)toast((s.elite?'Elite · ':'')+'T'+TD.rushTier(s.wave)+' · Fight '+s.wave/5+' of 8');else if(s.wave%5===0)toast(s.wave===40&&chapter===0?Cinema.names[map]+' incoming!':s.queue.includes('titan')?'Titan incoming!':'Boss wave!');save();if(!transient())scheduleCloud(800)}
}
function act(a){
 if(UserName.locked())return;
 if(Team.handle(a))return;
 if(shortGame()&&a==='home'&&!['lost','won'].includes(s.phase))return Shorts.pause();
 if(globalThis.inCinema)return;
 if(vaultFor()?.conflict&&!transient()&&['go','fresh','restart','load','nextMap','endless'].includes(a))return saveCard();
 if(a!=='audio'&&a!=='nameSave')sound();
 if(newAction(a))return;
 if(!transient()&&['gearc','geard','upa','upb','target','sold','fresh','go','nova'].includes(a))scheduleCloud();
 if(/^chapter[0-3]$/.test(a))return maps(chosenMap,chosenMode,+a.at(-1));
 if(/^inspect[0-5]$/.test(a))return weaponBook(+a.at(-1),true);
 if(/^hero\d$/.test(a))return choose(+a.at(-1));
 if(/^map\d$/.test(a))return maps(+a.at(-1),chosenMode,chosenChapter);
 if(/^mode\d$/.test(a))return maps(chosenMap,+a.at(-1),chosenChapter);
 if(a.startsWith('switch:'))return changeName(a.slice(7));
 switch(a){
 case 'close':closePanel();if(atHome)home();break;
 case 'go':go();break;
 case 'endless':closePanel();go();break;
 case 'audio':db.sound=!db.sound;$('sound').innerHTML=icon(db.sound?'sound':'mute');sound();save();if(dlg.classList.contains('mainMenu'))home();else if(dlg.classList.contains('settings'))Hub.settings();break;
 case 'speed':speed=speed===1?2:speed===2?3:1;$('speed').textContent=speed+'×';break;
 case 'auto':auto=!auto;$('auto').classList.toggle('on',auto);if(!auto)autoTime=0;toast(auto?'Next waves start automatically':'Start each wave yourself');hud();break;
 case 'nova':if(TD.ability(s)){sound(130,.45,.14,'triangle');save()}else toast(s.cooldown?'Burst recharging':'Use Burst when enemies arrive');break;
 case 'menu':menu();break;
 case 'how':how();break;
 case 'weapons':if(selected)weaponBook(selected.type);break;
 case 'gearc':case 'geard':equip(a.at(-1));break;
 case 'nextMap':nextChallenge();break;
 case 'waveinfo':showBestiary('wave');break;
 case 'player':nameBox(home);break;
 case 'mastery':mastery();break;
 case 'maps':if(shortGame())return Shorts.pause();if(mode==='story')worldMap(map,trial);else if(mode==='sandbox')sandboxMenu();else if(chapter===4)weekly();else maps();break;
 case 'again':
 if(mode==='story'){
   if(s.phase==='lost'||(!s.wave&&!s.towers.length))return storyPlay(map,true,trial);
   show('Restart battle?','<p>Restart '+realms[map]+' in '+journeys[trial]+'? Your best wave and mastery stay safe.</p><div class="flex">'+btn('close','Cancel')+btn('restartBattle','Restart','red')+'</div>');return
 }
 chosenMap=map;chosenMode=level;chosenChapter=chapter;
 case 'restart':{
 if(a==='restart'&&!freeOpen(chosenMap,chosenMode,chosenChapter))return worldMap(chosenMap);
 let run=player.runs[slot(chosenMap,chosenMode,chosenChapter)];
 if(run&&run.phase!=='lost'&&(run.towers.length||run.wave)){show('Start again?','<p>Replace your '+realms[chosenMap]+' '+(chapters[chosenChapter]||'Weekly')+' '+modes[chosenMode]+' save? You’ll keep your mastery and best scores.</p><div class="flex">'+btn('close','Cancel')+btn('fresh','Start again','red')+'</div>');break}
 }
 case 'fresh':case 'load':{
  if(chosenChapter===4)return runWeek(true);
  if(!freeOpen(chosenMap,chosenMode,chosenChapter))return worldMap(chosenMap);
  save();mode='free';enterGame();load(chosenMap,chosenMode,a!=='load',chosenChapter);scheduleCloud();break
 }
 case 'back':clearSelection();shop();break;
 case 'upa':case 'upb':if(selected&&TD.upgrade(s,selected,a.at(-1))){sound(920,.19);save();shop()}break;
 case 'target':if(selected){let choices=['first','strong','last','near'];selected.target=choices[(choices.indexOf(selected.target)+1)%4];save();shop()}break;
 case 'sell':if(selected)show('Sell '+heroes[selected.type]+'?','<p>Get '+TD.refund(selected)+' gold back and clear this spot.</p><div class="flex">'+btn('close','Keep')+btn('sold','Sell','red')+'</div>');break;
 case 'sold':TD.sell(s,selected);closePanel();clearSelection();shop();save();break;
 case 'total':overall=!overall;updateBoard();break;
 case 'board':overall=false;filterMap=map%8;filterMode=level;filterChapter=chapter%4;board();break;
 case 'local':board(false);break;
 case 'friends':if(Scores.room())board(true);else show('Start a friends group','<p>Create a link for up to 20 nicknames. Anyone with the link can see scores and join. Use a made-up name. Play a wave to post your score automatically.</p>'+btn('create','Create group','green'));break;
 case 'create':Scores.invite();liveHeroes=[];liveRows=[];scheduleCloud();board(true);break;
 case 'join':Scores.invite();Scores.clearHash();liveRows=[];liveHeroes=[];closePanel();home();scheduleCloud();if(db.active)shareProfile();else syncBoard();break;
 case 'invite':copyLink(Scores.invite());break;
 case 'leave':requestId++;Scores.leave();liveHeroes=[];liveRows=[];scheduleCloud();board(false);break;
 case 'refresh':{
  const row=player.bests[slot(filterMap,filterMode,filterChapter)];
  if(row)syncBoard(row);else if(db.active)shareProfile();else syncBoard();break
 }
 case 'share':copyLink(Scores.list().length?Scores.share():location.href.split('#')[0]);break;
 case 'paste':show('Add scores','<p>Paste a score link or code from a friend.</p><input id="incoming" maxlength="4096" aria-label="Score link"><p id="err" class="message"></p>'+btn('preview','Check scores','green'));break;
 case 'preview':preview($('incoming').value);break;
 case 'ignore':Scores.clearHash();closePanel();if(atHome)home();break;
 case 'merge':overall=false;Scores.merge(incoming);Scores.clearHash();board(false);break;
 }
}
document.addEventListener('click',e=>{let a=e.target.closest('button')?.dataset.do;if(a)act(a)});
document.addEventListener('keydown',e=>{
 if(dlg.open||globalThis.inCinema||e.repeat)return;
 if(e.code==='Space'){e.preventDefault();go()}
 if(e.key==='Escape')act('back');
 if(/^[1-6]$/.test(e.key))choose(+e.key-1);
 if(e.key.toLowerCase()==='b')act('nova')
});
function onLink(){
 if(UserName.locked())return;
 if(Team.link()||Team.active())return;
 if(Scores.preview().length)preview(location.hash);
 else if(Scores.live&&location.hash.startsWith('#room=')&&Scores.room())invitePrompt()
}
dlg.addEventListener('cancel',()=>{if(location.hash.startsWith('#room=')||Scores.preview().length)Scores.clearHash()});
window.addEventListener('hashchange',onLink);
addEventListener('pagehide',save);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode!=='team'){if(s.phase==='wave')paused=true;hud();save();if(!transient()&&s.phase==='wave')scheduleCloud(0)}});
