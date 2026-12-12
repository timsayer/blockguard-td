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
const paths=[[[-10,173],[210,173],[210,445],[446,445],[446,132],[720,132],[720,424],[898,424]],[[-10,430],[164,430],[164,135],[795,135],[795,420],[387,420],[387,281],[595,281]],[[-10,300],[172,300],[290,125],[448,125],[448,465],[640,465],[770,270],[900,270]]];
const realms=['Emerald Bay','Frostfall','Lava Reach'],modes=['Easy','Normal','Hard'];
const storeKey='blockguard:1';
const empty=()=>({xp:[0,0,0,0,0,0],kills:0,waves:0,wins:0,runs:{},map:0,difficulty:0,bests:{}});
let db={players:{},active:'',sound:true},memoryOnly=false;
try{let v=JSON.parse(localStorage.getItem(storeKey));if(v?.players&&typeof v.active==='string')db=v}catch{memoryOnly=true}
let player=db.players['@'+db.active]||empty(),map,level,s,paused=false,auto=false,speed=1,selected=null,pick=-1,spot=null,mouse=null,autoTime=0;
const canvas=$('arena'),ctx=canvas.getContext('2d'),dlg=$('dialog'),portraits=heroes.map((_,i)=>figure(i).toDataURL());
const cash=n=>'<span class="price">'+icon('coin')+n+'</span>';
const btn=(a,text,cl='blue')=>'<button class="'+cl+'" data-do="'+a+'">'+text+'</button>';
const size=n=>n.toLocaleString('en-GB');
const threshold=n=>40*n+5*n*n;
function rank(x){let n=0;while(n<30&&x>=threshold(n+1))n++;return n}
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
 if(!s)return;
 player.map=map;player.difficulty=level;player.runs[map+':'+level]=s;
 if(db.active)db.players['@'+db.active]=player;
 else db.guest=player;
 try{localStorage.setItem(storeKey,JSON.stringify(db))}catch{if(!memoryOnly)toast('Saving is unavailable in this browser');memoryOnly=true}
}
function clearSelection(){pick=-1;selected=spot=mouse=null}
function load(m,d,restart=false){
 map=m;level=d;clearSelection();autoTime=0;auto=false;speed=1;
 s=(!restart&&player.runs[m+':'+d])||TD.create(paths[m],d,player.xp.map(rank));
 paused=s.phase==='wave';
 $('map').innerHTML=icon('map')+realms[m]+(d?' · '+modes[d]:'')+icon('down');
 $('speed').textContent='1×';$('auto').classList.remove('on');$('sound').innerHTML=icon(db.sound?'sound':'mute');
 $('toast').textContent='';shop();hud();save();
}
function show(title,html){
 $('panel').innerHTML='<div class="modalhead"><h2>'+title+'</h2>'+btn('close','×','close')+'</div>'+html;
 if(!dlg.open)dlg.showModal();dlg.scrollTop=0;save()
}
function closePanel(){if(location.hash.startsWith('#room=')||Scores.preview().length)Scores.clearHash();dlg.close();afterName=null;hud()}
dlg.addEventListener('cancel',()=>{afterName=null});
function shop(){
 const t=selected;
 if(!t){
 $('shop').className='';
 $('shop').innerHTML='<div class="row"><h2>Heroes</h2>'+btn('mastery',icon('star')+'Mastery','')+'</div><div class="grid">'+heroes.map((h,i)=>'<button class="card '+(i===pick?'selected':'')+'" data-do="hero'+i+'" title="'+powers[i]+'" style="--c:'+tones[i]+'"><img draggable="false" src="'+portraits[i]+'" alt=""><span class="title">'+h+'</span>'+cash(TD.types[i].cost)+'</button>').join('')+'</div>'
 }else{
 let stats=TD.stats(t);
 $('shop').className='detail';
 $('shop').innerHTML='<div class="row"><h2>'+heroes[t.type]+'</h2>'+btn('back','All heroes','')+'</div><div class="hero"><img src="'+portraits[t.type]+'" alt=""><div>'+powers[t.type]+'<small>'+stats.damage+' damage <br>'+size(t.kills)+' defeated</small></div></div>'+
 ['a','b'].map((k,i)=>{let n=TD.next(t,k);return '<button class="upgrade" data-do="up'+k+'" data-cost="'+(n?n.cost:Infinity)+'"><div class="row">'+(i?'Skill':'Power')+' '+t[k]+'/5 '+(n?cash(n.cost):icon('star'))+'</div>'+bar(t[k]/5)+'<div style="margin-top:.45em;color:#ffdf79">'+(n?n.name:'Max level')+'</div><small>'+(n?n.desc:'Fully upgraded')+'</small></button>'}).join('')+
 '<div class="flex">'+btn('target','Aim · '+t.target,'action blue')+btn('sell','Sell '+TD.refund(t),'action red')+'</div>'
 }
 hud()
}
let lastGo='',lastHint='';
function hud(){
 for(let [id,v] of [['lives',s.lives],['coins',size(s.coins)],['wave',s.wave+(s.phase==='build'?1:0)],['goal',s.wave>=40?'':' / 40'],['charge',s.cooldown?Math.ceil(s.cooldown)+'s':'Burst']]){
  if($(id).textContent!==String(v))$(id).textContent=v
 }
 document.querySelectorAll('.card').forEach((el,i)=>el.classList.toggle('poor',s.coins<TD.types[i].cost));
 document.querySelectorAll('[data-cost]').forEach(el=>{el.disabled=s.coins<+el.dataset.cost});
 let running=s.phase==='wave'&&!paused;
 let action=s.phase==='lost'?'Try again':s.phase==='won'?'Endless':running?'Pause':paused?'Resume':autoTime?'Wait '+Math.ceil(autoTime):'Start wave';
 if(action!==lastGo){lastGo=action;$('go').innerHTML=icon(running||autoTime?'pause':'play')+action;$('go').className=running||autoTime?'blue':'green'}
 let hint=s.phase==='lost'?'Castle lost · Try a new defence':paused?'Game paused':spot?'Now choose a hero':pick>=0?heroes[pick]+' · '+powers[pick]+' · Tap the grass':!s.towers.length?'Pick a hero and tap a + spot':selected?'Choose an upgrade or tap the map':s.phase==='build'&&TD.preview(s.wave+1).boss?'A boss is coming!':s.phase==='build'&&!s.wave?'Ready? Start the wave!':'';
 if(lastHint!==hint){lastHint=hint;$('hint').textContent=hint}
}
function nameBox(cb){
 afterName=cb;
 show('Choose a nickname','<p>Use a made-up name, up to 10 letters or numbers. Your progress stays in this browser.</p><form id="nickname"><input id="nick" maxlength="10" autocomplete="off" spellcheck="false" placeholder="e.g. FoxCub7" aria-label="Nickname" required pattern="[a-zA-Z0-9]{1,10}"><p class="small">No real names. '+(Scores.room()?'This browser is in a friends group. Your nickname and scores will appear after each wave.':'Friends see your nickname and scores when you share.')+'</p>'+btn('nameSave','Let’s play','green grow')+'</form>'+
 (Object.keys(db.players).length?'<div class="flex">'+Object.keys(db.players).map(k=>btn('switch:'+k.slice(1),k.slice(1))).join('')+'</div>':''));
 $('nick').focus();
 $('nickname').onsubmit=e=>{e.preventDefault();changeName($('nick').value)}
}
function changeName(n){
 if(!Scores.validName(n))return;
 const key=Object.keys(db.players).find(k=>k.toLowerCase()==='@'+n.toLowerCase());
 const f=afterName,had=!!db.active;
 save();db.active=key?key.slice(1):n;
 player=key?db.players[key]:had?empty():player;
 delete db.guest;closePanel();load(player.map,player.difficulty);
 if(f&&!key)f();else toast('Playing as '+db.active);
}
let chosenMap,chosenMode;
const miniatures=[];
function miniature(i){
 if(!miniatures[i]){
  const b=document.createElement('canvas');b.width=384;b.height=240;
  b.getContext('2d').drawImage(terrain(i),0,0,384,240);
  miniatures[i]=b.toDataURL('image/jpeg',.88)
 }
 return miniatures[i]
}
function maps(m=map,d=level){
 chosenMap=m;chosenMode=d;
 const old=player.runs[m+':'+d];
 show('Choose a map','<div class="maps">'+realms.map((r,i)=>{let run=player.runs[i+':'+d],best=player.bests[i+':'+d]?.wave||0;return btn('map'+i,'<img src="'+miniature(i)+'" alt="">'+r+'<small>'+(run?.wave?(run.phase==='lost'?'Defeated':run.phase==='won'?'Cleared!':'Wave '+run.wave):'New game')+'</small><div class="medals">'+[10,25,40].map(n=>'<i class="'+(best>=n?'lit':'')+'">'+icon('star')+'</i>').join('')+'</div>',i===m?'picked':'')}).join('')+'</div><div class="flex">'+modes.map((x,i)=>btn('mode'+i,x,'blue '+(d===i?'picked':''))).join('')+'</div><p>'+['A gentle start with 25 lives.','Faster enemies and 18 lives.','Just 10 lives and tougher bosses.'][d]+'</p><p class="small">Each challenge has its own save. Earn stars for clearing waves 10, 25 and 40.</p><div class="flex">'+(old&&old.phase!=='lost'?btn('load','Continue','green'):'')+btn('restart','New game',old&&old.phase!=='lost'?'blue':'green')+'</div>')
}
function menu(){
 show(db.active||'Game menu','<div class="block row"><span>'+size(player.waves)+' waves</span><span>'+size(player.kills)+' defeated</span><span>'+player.wins+' wins</span></div><div class="flex">'+btn('maps','Maps')+btn('mastery','Mastery')+'</div><div class="flex">'+btn('board','Leaderboard')+btn('how','How to play')+'</div><div class="flex">'+btn('player',db.active?'Switch player':'Name player')+btn('again','Restart','red')+'</div><p class="small">'+(memoryOnly?'Storage unavailable. Keep this tab open.':'Saves automatically on this browser.')+' Current score '+size(s.score)+'.</p>'+btn('close','Back to game','green'))
}
function mastery(){
 show('Hero mastery',heroes.map((h,i)=>{let xp=player.xp[i],n=rank(xp);return '<div class="flex block"><img class="mini" src="'+portraits[i]+'" alt=""><div><div class="row"><h3>'+h+'</h3>Rank '+n+' / 30</div><div class="row small">'+powers[i]+'<span>'+size(xp)+(n<30?' / '+size(threshold(n+1)):'')+' XP</span></div>'+bar(n===30?1:(xp-threshold(n))/(threshold(n+1)-threshold(n)))+'</div></div>'}).join('')+'<p class="small">Heroes earn 5 XP for each wave they defend, 1 XP per defeat and 10 for a boss. Each rank adds 1% damage in new games.</p>')
}
function how(){
 show('How to play','<h3>1. Guard your castle</h3><p>Pick a hero and tap a + spot or any open grass. Try Ember and Frost near a bend. Tap Start wave when you’re ready.</p><h3>2. Power up</h3><p>Tap a placed hero to spend gold on stronger attacks or special skills. Change who they aim at or sell them for 75% of their cost.</p><h3>3. Stop the monsters</h3><p>Use Burst to stun attackers. It recharges in 45 seconds of battle. A boss arrives every five waves. Beat wave 40 to unlock endless play.</p><p class="small">Space starts or pauses a wave. Press 1–6 to select a hero, B for Burst and Esc to cancel. Rotate a phone for a wider view.</p><div class="flex">'+btn('waveinfo','Enemy guide')+btn('close','Play','green')+'</div>')
}
function waveinfo(){
 let n=s.wave+(s.phase==='build'?1:0),w=TD.preview(n);
 show('Wave '+n+' · '+w.count+' enemies',Object.entries({grunt:'Marches straight to your castle.',swift:'Runs fast. Frost can slow it.',tank:'Heavy armour. Try Ranger.',boss:'Costs 5 lives if it gets through.',shield:'Ranger and Venom ignore its shield.',healer:'Restores health to nearby enemies.'}).map(([k,v])=>'<div class="flex block"><img class="mini" alt="" src="'+figure(k).toDataURL()+'"><div><h3>'+k[0].toUpperCase()+k.slice(1)+(w.kinds.includes(k)?' • This wave':'')+'</h3>'+v+'</div></div>').join('')+btn('close','Got it','green'))
}
let filterMap=0,filterMode=0,overall=false,boardLive=false,requestId=0,incoming='';
function result(){
 return {name:db.active,map,difficulty:level,wave:s.wave-Number(['wave','lost'].includes(s.phase)),score:s.score,kills:s.kills}
}
function credit(){
 const prev=s.credited||[0,0,0,0,0,0];
 s.xp.forEach((v,i)=>player.xp[i]+=v-prev[i]);s.credited=s.xp.slice();
 player.kills+=s.kills-(s.counted||0);s.counted=s.kills;
}
function submitScore(){
 if(!db.active||!s.score)return;
 const row=result();Scores.record(row);
 let key=map+':'+level,prior=player.bests[key];
 if(!prior||row.score>prior.score)player.bests[key]=row;
 if(Scores.room())syncBoard(player.bests[key]);
}
async function syncBoard(row){
 const id=++requestId;
 netMsg='Updating…';updateBoard();
 try{
  const rows=await Scores.sync(row);
  if(id!==requestId)return;
  liveRows=rows;netMsg='Up to date';
 }catch(err){if(id!==requestId)return;netMsg=err.message;if(row)toast('Score saved locally · Check the trophy')}
 updateBoard()
}
function rowsHTML(rows){
 return rows.length?'<table><thead><tr><th>#</th><th>Player</th><th>Wave</th><th>Defeated</th><th>Score</th></tr></thead><tbody>'+rows.map((r,i)=>'<tr class="'+(db.active===r.name?'gold':'')+'"><td>'+(i+1)+'</td><td>'+r.name+'</td><td>'+r.wave+'</td><td>'+size(r.kills)+'</td><td>'+size(r.score)+'</td></tr>').join('')+'</tbody></table>':'<p>No scores here yet. Finish a wave to set the first one!</p>'
}
function updateBoard(){
 if(!dlg.open||!$('rows'))return;
 const rows=boardLive?liveRows:Scores.list();
 $('panel').querySelector('[data-do="total"]').classList.toggle('gold',overall);
 $('realm').style.opacity=$('difficulty').style.opacity=overall?'.55':'1';
 if(overall){
  const totals=new Map();
  for(const r of rows){
   const k=r.name.toLowerCase(),v=totals.get(k)||{name:r.name,wave:0,kills:0,score:0};
   v.wave+=r.wave;v.score+=r.score;v.kills+=r.kills;totals.set(k,v)
  }
  $('rows').innerHTML='<p class="small">Total of each player’s best result in all nine challenges.</p>'+rowsHTML([...totals.values()].sort((a,b)=>b.score-a.score||b.wave-a.wave||b.kills-a.kills));
 }else $('rows').innerHTML=rowsHTML(rows.filter(r=>r.map===filterMap&&r.difficulty===filterMode));
 $('status').textContent=boardLive?netMsg:'Best scores saved in this browser and added from friends.'
}
function board(live=!!Scores.room()){
 boardLive=live;
 let choices=(items,k,n)=>'<select aria-label="'+k+'" id="'+k+'">'+items.map((x,i)=>'<option '+(i===n?'selected':'')+' value="'+i+'">'+x+'</option>').join('')+'</select>';
 show('Leaderboard','<div class="flex">'+btn('local','This device',!live?'green':'blue')+(Scores.live?btn('friends','Friends',live?'green':'blue'):'')+'</div><div class="flex">'+btn('total','Overall','text')+choices(realms,'realm',filterMap)+choices(modes,'difficulty',filterMode)+'</div><div id="rows"></div><p class="small" id="status"></p>'+
 (live?'<div class="flex">'+btn('invite','Copy group link','green')+btn('refresh','Refresh')+'</div><p class="small">Scores update after each wave. Anyone with this link can join. Use a nickname and share only with friends.</p>'+btn('leave','Leave group','text'):'<div class="flex">'+btn('share','Share scores','green')+btn('paste','Add scores')+'</div><p class="small">Share a snapshot of the top 54 results. To see new results, ask a friend for their latest link.</p>')+'<div id="copy"></div>');
 $('realm').onchange=e=>{overall=false;filterMap=+e.target.value;updateBoard()};
 $('difficulty').onchange=e=>{overall=false;filterMode=+e.target.value;updateBoard()};
 if(live)syncBoard();else updateBoard()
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
 filterMap=r.map;filterMode=r.difficulty
}
function invitePrompt(){
 show('Play with friends','<p>Join this group to compare scores. People with this link will see your nickname, scores, waves and enemies defeated. Use a made-up name.</p><p class="small">Game progress stays on this device. You can leave from the trophy menu.</p><div class="flex">'+btn('ignore','Play solo')+btn('join','Join group','green')+'</div>')
}
function choose(i){
 if(s.phase==='lost')return endPanel();
 if(s.coins<TD.types[i].cost){toast('Need '+(TD.types[i].cost-s.coins)+' more gold');return}
 if(spot){place(i,...spot);return}
 selected=null;pick=pick===i?-1:i;shop()
}
function allowed(x,y){
 const [ex,ey]=paths[map].at(-1);
 return TD.canPlace(s,x,y)&&!(Math.abs(x-ex)<55&&y>ey-127&&y<ey+22)&&!(x<235&&y<69)&&!(x<103&&y>486)&&!(x>766&&y>515)
}
function place(i,x,y){
 if(!allowed(x,y)||!TD.place(s,i,x,y)){toast('Find some clear ground beside the path');return}
 clearSelection();sound(380,.18);shop();save()
}
function endPanel(){
 const won=s.phase==='won';
 show(won?'Castle defended!':'The castle fell','<p>'+realms[map]+' · '+modes[level]+'</p><div class="block row"><span>'+result().wave+' waves</span><span>'+s.kills+' defeated</span><span class="gold">'+size(s.score)+' pts</span></div><p>'+(won?'Keep your heroes and try endless waves!':'Try placing heroes where they can reach two parts of the path. Your mastery stays with you.')+'</p><div class="flex">'+btn(won?'endless':'again',won?'Play endless':'Try again','green')+btn('board','Leaderboard')+btn('maps','Maps')+'</div>')
}
function go(){
 if(s.phase==='lost'){load(map,level,true);return}
 if(autoTime){autoTime=0;auto=false;$('auto').classList.remove('on');hud();return}
 if(s.phase==='wave'){paused=!paused;hud();save();return}
 if(!s.towers.length){if(pick<0&&!spot)choose(0);toast(spot?'Choose a hero first':'Place a hero first');return}
 if(!db.active)return nameBox(go);
 if(TD.start(s)){paused=false;clearSelection();shop();sound(290,.2);if(s.wave%5===0)toast('Boss wave!');save()}
}
function act(a){
 if(a!=='audio'&&a!=='nameSave')sound();
 if(/^hero\d$/.test(a))return choose(+a.at(-1));
 if(/^map\d$/.test(a))return maps(+a.at(-1),chosenMode);
 if(/^mode\d$/.test(a))return maps(chosenMap,+a.at(-1));
 if(a.startsWith('switch:'))return changeName(a.slice(7));
 switch(a){
 case 'close':closePanel();break;
 case 'go':go();break;
 case 'endless':closePanel();go();break;
 case 'audio':db.sound=!db.sound;$('sound').innerHTML=icon(db.sound?'sound':'mute');sound();save();break;
 case 'speed':speed=speed===1?2:speed===2?3:1;$('speed').textContent=speed+'×';break;
 case 'auto':auto=!auto;$('auto').classList.toggle('on',auto);if(!auto)autoTime=0;toast(auto?'Next waves start automatically':'Start each wave yourself');hud();break;
 case 'nova':if(TD.ability(s)){sound(130,.45,.14,'triangle');save()}else toast(s.cooldown?'Burst recharging':'Use Burst when enemies arrive');break;
 case 'menu':menu();break;
 case 'how':how();break;
 case 'waveinfo':waveinfo();break;
 case 'player':nameBox();break;
 case 'mastery':mastery();break;
 case 'maps':maps();break;
 case 'again':chosenMap=map;chosenMode=level;
 case 'restart':{
 let run=player.runs[chosenMap+':'+chosenMode];
 if(run&&run.phase!=='lost'&&(run.towers.length||run.wave)){show('Start again?','<p>Replace your '+realms[chosenMap]+' '+modes[chosenMode]+' save? You’ll keep your mastery and best scores.</p><div class="flex">'+btn('close','Cancel')+btn('fresh','Start again','red')+'</div>');break}
 }
 case 'fresh':case 'load':closePanel();save();load(chosenMap,chosenMode,a!=='load');break;
 case 'back':clearSelection();shop();break;
 case 'upa':case 'upb':if(selected&&TD.upgrade(s,selected,a.at(-1))){sound(920,.19);save();shop()}break;
 case 'target':if(selected){let choices=['first','strong','last','near'];selected.target=choices[(choices.indexOf(selected.target)+1)%4];save();shop()}break;
 case 'sell':if(selected)show('Sell '+heroes[selected.type]+'?','<p>Get '+TD.refund(selected)+' gold back and clear this spot.</p><div class="flex">'+btn('close','Keep')+btn('sold','Sell','red')+'</div>');break;
 case 'sold':TD.sell(s,selected);closePanel();clearSelection();shop();save();break;
 case 'total':overall=!overall;updateBoard();break;
 case 'board':overall=false;filterMap=map;filterMode=level;board();break;
 case 'local':board(false);break;
 case 'friends':if(Scores.room())board(true);else show('Start a friends group','<p>Create a link for up to 20 nicknames. Anyone with the link can see scores and join. Use a made-up name. Play a wave to post your score automatically.</p>'+btn('create','Create group','green'));break;
 case 'create':Scores.invite();board(true);break;
 case 'join':Scores.invite();Scores.clearHash();liveRows=[];closePanel();toast('Group joined · Play a wave to appear');syncBoard();break;
 case 'invite':copyLink(Scores.invite());break;
 case 'leave':Scores.leave();liveRows=[];board(false);break;
 case 'refresh':syncBoard(player.bests[filterMap+':'+filterMode]);break;
 case 'share':copyLink(Scores.list().length?Scores.share():location.href.split('#')[0]);break;
 case 'paste':show('Add scores','<p>Paste a score link or code from a friend.</p><input id="incoming" maxlength="4096" aria-label="Score link"><p id="err" class="message"></p>'+btn('preview','Check scores','green'));break;
 case 'preview':preview($('incoming').value);break;
 case 'ignore':Scores.clearHash();closePanel();break;
 case 'merge':overall=false;Scores.merge(incoming);Scores.clearHash();board(false);break;
 }
}
document.addEventListener('click',e=>{let a=e.target.closest('button')?.dataset.do;if(a)act(a)});
document.addEventListener('keydown',e=>{
 if(dlg.open||e.repeat)return;
 if(e.code==='Space'){e.preventDefault();go()}
 if(e.key==='Escape')act('back');
 if(/^[1-6]$/.test(e.key))choose(+e.key-1);
 if(e.key.toLowerCase()==='b')act('nova')
});
function onLink(){
 if(Scores.preview().length)preview(location.hash);
 else if(Scores.live&&location.hash.startsWith('#room=')&&Scores.room())invitePrompt()
}
dlg.addEventListener('cancel',()=>{if(location.hash.startsWith('#room=')||Scores.preview().length)Scores.clearHash()});
window.addEventListener('hashchange',onLink);
addEventListener('pagehide',save);
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(s.phase==='wave')paused=true;hud();save()}});
