// A match invite, group link and private recovery code are three separate things.
const Team=(()=>{
 'use strict';
 const colours=['#61edff','#ffbd49','#ff92dd','#b3ff6b'];
 const calls=['Ready!','Cover the gate!','Gold please!','Nice work!'];
 const modes={
  skirmish:['Quick Battle','Stop ten waves with 15 lives. A Titan leads the last wave!', '10 waves'],
  campaign:['Team Story Mode','Defend a kingdom, then move to the next. Choose Saved teams to keep progress for another day.', '40 waves per map'],
  survival:['Team Survival','Hold out as long as you can. The waves never stop.', 'Endless'],
  weekly:['Weekly Challenge','Everyone gets the same battle. Look for a fresh challenge on Monday.', '20 waves'],
  boss:['Boss Rush','Eight bosses from Tier 1 to Tier 5. Stop every boss or lose the castle!', '8 boss waves'],
  elite:['Elite Boss Rush','Fiercer bosses with guards and armour. Use Burst to break their shields!', 'Tiers 1–5 · Elite'],
  sandbox:['Team Sandbox','Try any wave together with unlimited gold. Open the team menu to change waves.', 'Practice']
 };
 const endpoint=globalThis.TEAM_ENDPOINT;
 const validCode=Expedition.codeOK;
 const sessionKey='blockguard.match.1';
 let awaiting=false;
 let room=null,me=0,local=false,ws=null,joinInfo=null,timeout,attempt=0,lastFrame=0,previous='',chosen='skirmish',realm=0;
 const myself=()=>room.players.find(p=>p.id===me);
 const badge=p=>'<b class="playerBadge" style="--pc:'+colours[p.id]+'">P'+(p.id+1)+'</b> '+p.name;
 const badgeArt=()=>'<div class="crewArt">'+[1,0,3].map(i=>'<img src="'+figure(i,2).toDataURL()+'" alt="">').join('')+'</div>';
 function remember(info){
  try{if(info)sessionStorage.setItem(sessionKey,JSON.stringify(info));else sessionStorage.removeItem(sessionKey)}catch{}
 }
 function saved(){try{const d=JSON.parse(sessionStorage.getItem(sessionKey));if(d&&validCode(d.code)&&/^[a-f0-9]{32}$/.test(d.key))return d}catch{}}
 function menu(note=''){
  const reconnect=saved();
  const tile=(id,glyph,title,desc,style)=>btn(id,icon(glyph)+'<span>'+title+'<small>'+desc+'</small></span>',style+' crewTile');
  show('Team Play','<div class="crewBanner"><div><h3>One castle. One team.</h3><span>2–4 players · 8 heroes each</span></div>'+badgeArt()+'</div>'+
   (note?'<p class="saveStatus" id="teamNote"></p>':'')+
   (endpoint?(
    tile('tmJoin','star','Join with code','Saved team or quick match','green')+
    tile('clubList','cup','Saved teams'+(player.teams?.length?' · '+player.teams.length:''),'Create a team or continue your story.','blue')+
    '<div class="quickLabel">One session · No story progress</div>'+
    (reconnect?btn('tmResume',icon('play')+'Rejoin '+reconnect.code,'green crewRejoin'):'')+
    '<div class="crewChoices">'+tile('tmCreate','flag','Create match','Get a quick code','blue')+
    tile('tmLocal','map','One screen','Take turns','blue')+'</div>'):
    tile('tmLocal','map','Play on one screen','Take turns on this device for one session.','green'))+
   '<div class="flex crewFooter">'+btn('home','‹ Home','text')+btn('groupHelp','Friends group','text')+'</div>','teamPanel teamMenu');
  if(note)$('teamNote').textContent=note
 }
 function setup(shared){
  local=shared;
  show(shared?'Play on one screen':'Create quick match',
   '<div class="teamPreview"><img id="teamImage" alt=""><h3 id="teamMap"></h3><b id="teamGoal"></b></div>'+
   '<div class="crewPick"><label>Game mode<select id="tKind">'+Object.entries(modes).map(([key,[label]])=>'<option value="'+key+'">'+label+'</option>').join('')+'</select></label>'+
   '<label id="crewMapPicker">Map<select id="tRealm">'+realms.map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('')+'</select></label></div>'+
   '<div class="crewHelp"><span id="tHelp" aria-live="polite"></span>'+btn('tmTrailer',icon('play')+'Story','blue')+'</div>'+
   (shared?'<div class="flex"><label for="tCount">Players</label><select id="tCount">'+[2,3,4].map(n=>'<option value="'+n+'">'+n+' players</option>').join('')+'</select></div><p class="small">Tap P1 to swap turns. Let everyone build before starting a wave.</p>':nickname())+
   '<div class="flex">'+btn('team','Back')+btn('tmMake',shared?'Play':'Get code','green')+'</div>','teamPanel teamSetup');
  $('tKind').value=chosen;$('tRealm').value=realm;
  function update(){
   chosen=$('tKind').value;realm=+$('tRealm').value;
   const weekly=chosen==='weekly',i=weekly?currentWeek()%8:realm;
   $('crewMapPicker').hidden=weekly;
   $('teamImage').src=miniature(i);$('teamMap').textContent=realms[i];
   $('tHelp').textContent=modes[chosen][1];$('teamGoal').textContent=modes[chosen][2];
   $('tHelp').nextElementSibling.hidden=!['skirmish','boss','elite'].includes(chosen)
  }
  $('tKind').onchange=$('tRealm').onchange=update;update()
 }
 function nickname(){
  return '<label>Match nickname<input id="teamNick" placeholder="FoxCub7" autocomplete="off" maxlength="10" pattern="[A-Za-z0-9]{1,10}" required value="'+(Scores.validName(db.active)?db.active:'')+'"></label><p class="small">Use a made-up name. Anyone with the code can join the lobby and see nicknames. Keep your recovery code secret.</p>'
 }
 function join(code='',message='',name=''){
  if(!endpoint)return menu();
  local=false;
  show('Join with code',TeamShelf.codeField('matchCode','Enter your friend’s code or paste their link')+
   '<p id="inviteMessage" class="inviteMessage" role="alert" hidden></p>'+TeamShelf.nickname('Nickname for friends')+
   '<p class="small">A <b>saved team</b> keeps your place and story progress. A <b>quick match</b> lasts one session.</p>'+
   '<p class="small">Only join friends you know. Use a made-up nickname.</p>'+
   '<div class="flex">'+btn('team','Back')+btn('tmEnter','Join','green')+'</div>','teamPanel');
  TeamShelf.setNickname(name);TeamShelf.warning(message);
  TeamShelf.bindCode('matchCode',code,'tmEnter')
 }
 function localGame(){
  const count=+$('tCount').value;
  room=Squad.create(chosen,realm,currentWeek());me=0;
  room.players=Array.from({length:count},(_,id)=>({id,name:['Sky','Sunny','Blossom','Lime'][id],gold:0,ready:true,online:true}));
  send({op:'start'});toast('Tap P1 to swap player')
 }
 function connect(create){
  const field=$('teamNick');field.value=field.value.trim();
  if(!field.reportValidity())return;
  const random=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)));
  const code=create?TeamShelf.newCode():$('matchCode').value;
  if(!validCode(code))return $('matchCode').focus();
  // A returning member must use their original private seat, even from Join with code.
  if(!create&&TeamShelf.has(code))return TeamShelf.enter(code,field.value);
  const key=random(16).map(n=>n.toString(16).padStart(2,'0')).join('');
  openSocket({code,name:field.value,key,kind:chosen,map:realm},create?'create':'join')
 }
 function stop(leave=false){
  clearTimeout(timeout);
  if(ws){
   const socket=ws;ws=null;
   if(leave&&socket.readyState===1)socket.send(JSON.stringify({op:'leave'}));
   socket.close()
  }
  if(leave&&joinInfo&&!joinInfo.saved)remember(null);
  room=joinInfo=null;attempt=0;previous='';local=false;
  $('game').classList.remove('teamGame');
  $('auto').disabled=false;$('auto').removeAttribute('aria-pressed');$('auto').classList.remove('on');$('speed').title='Game speed';$('auto').title='Start each new wave automatically';
  $('go').disabled=false;$('speed').disabled=false;lastGo='';
  if(mode==='team')resetPractice()
 }
 function leave(){
  const ongoing=joinInfo?.saved;
  stop(true);home();if(ongoing)TeamShelf.list()
 }
 function failed(info,op,message){
  stop();atHome=true;
  const {code,name,saved}=info;
  // The existing Worker rejects the wrong room type before allocating a seat.
  // Only its explicit routing replies can switch the join flow. Never retry a
  // failed saved join as a quick match without asking the player.
  if(op==='join'){
   if(!saved&&message==='Use Saved teams → Join team for this code.')return TeamShelf.enter(code,name);
   if(saved&&message==='Use Join match for this code.')
    return join(code,'This is a quick match. Join for one session? Your saved story won’t change.',name);
   if(message.startsWith('Match not found'))message='We couldn’t find that code. Check the letters and numbers with your friend.';
   if(message.startsWith('Nickname already in use'))message='A teammate has that nickname. Try a different one here, or open your original profile to return.';
   if(message.startsWith('This match has already started'))message=saved?
    'This team has started its story. Members can return on their original profiles. To add a new friend, start a new saved team.':
    'The match has started. Ask your friend for a new match code.';
   if(message.startsWith('All four places'))message='All four places are taken. Ask the host to check the players in the lobby.';
   return saved?TeamShelf.join(code,message,name,TeamShelf.has(code)):join(code,message,name)
  }
  if(saved&&op==='rejoin'&&message.startsWith('Your seat has expired'))
   return TeamShelf.join(code,'Your old place is no longer available. If the story hasn’t started, you can join again.',db.active,true);
  if(saved)return TeamShelf.list(message);
  menu(message)
 }
 function openSocket(info,op,retries=2){
  if(!endpoint||!info)return menu();
  local=false;joinInfo=info;
  show('Team Play','<p>'+(op==='rejoin'?'Rejoining':'Connecting to')+(info.saved?' team ':' match ')+info.code+'…</p>'+btn('tmCancel','Cancel'),'teamPanel waiting');
  let socket;
  try{socket=ws=new WebSocket(endpoint+'/match/'+info.code)}catch{return failed(info,op,'Could not connect. Please try again.')}
  timeout=setTimeout(()=>socket.close(),12000);
  let joined=false;
  socket.onopen=()=>socket.send(JSON.stringify({...info,op}));
  socket.onmessage=e=>{
   if(ws!==socket)return;
   const msg=JSON.parse(e.data);
   if(msg.type==='error'){
    if(!joined){
     if(op==='create'&&retries>0&&msg.message.startsWith('Code already used')){
      clearTimeout(timeout);socket.close();
      return openSocket({...info,code:TeamShelf.newCode()},op,retries-1)
     }
     if(op==='rejoin'&&!info.saved)remember(null);
     return failed(info,op,msg.message)
    }else if(dlg.open){const note=$('tmError');if(note)note.textContent=msg.message;else{closePanel();toast(msg.message)}}else toast(msg.message);
    return
   }
   if(msg.type==='ping'){const from=room?.players.find(p=>p.id===msg.id);if(from)toast(from.name+' · '+calls[msg.ping]);return}
   if(msg.type!=='state')return;
   clearTimeout(timeout);attempt=0;
   if(!joined){
    joined=true;
    if(!info.saved&&msg.room.team){stop();return TeamShelf.join(info.code,'Confirm your profile to join this saved team.')}
    if(info.saved){
     if(!msg.room.team){stop(true);TeamShelf.list('Please refresh the game and try again.');return}
     TeamShelf.register(info,msg.room.team)
    }else remember(info)
   }
   const changedName=room?.team&&msg.room.players.find(p=>room.players.some(q=>p.id===q.id&&p.name!==q.name));
   const oldBits=room?.team?.bits,oldLabel=room?.team?.label;
   if(room&&info.saved&&msg.room.team&&oldLabel!==msg.room.team.label)TeamShelf.register(info,msg.room.team);
   awaiting=false;room=msg.room;me=msg.you;lastFrame=performance.now();sync();
   if(room.team&&oldBits!=null&&(changedName||oldLabel!==room.team.label)&&room.s){
    if(dlg.open&&dlg.classList.contains('controls'))panel();
    else if(dlg.open&&dlg.classList.contains('results'))result();
    toast(changedName?'P'+(changedName.id+1)+' · '+changedName.name:'Team name · '+TeamShelf.name(room.team))
   }
   if(room.team&&oldBits!=null&&room.team.bits!==oldBits){
    const index=Expedition.awards.findIndex((_,i)=>(room.team.bits&~oldBits)&(1<<i));
    if(index>=0)toast('Team award · '+Expedition.awards[index][0])
   }
  };
  socket.onclose=e=>{
   if(ws!==socket)return;
   clearTimeout(timeout);ws=null;
   if(!joined&&op==='join')return failed(info,op,'Could not connect. Check your internet and try again in a minute.');
   if(e.code>=4001&&e.code<=4003){
    if(!info.saved)remember(null);stop();
    if(info.saved){atHome=true;TeamShelf.list(e.code===4002?'Your seat opened on another screen.':'Connection ended. You can reopen your team.')}
    else menu('This connection ended. Ask the host for a new code.');
    return
   }
   if((joined||op==='rejoin')&&attempt++<3){
    show('Reconnecting','<p>Keep this screen open while we find your team.</p>'+btn('tmCancel','Leave'),'teamPanel waiting');
    timeout=setTimeout(()=>openSocket(info,'rejoin'),1100*attempt);return
   }
   stop();atHome=true;if(info.saved)TeamShelf.list('Connection lost. Reopen your team to try again.');else menu('Connection lost. Check your internet and try again.')
  }
 }
 function send(m){
  if(local){
   const error=Squad.act(room,room.host===me||!['go','speed','auto','again','jump'].includes(m.op)?me:room.host,m);
   if(error){if(room.s)room.s.coins=myself().gold;return toast(error)}
   sync()
  }else if(ws?.readyState===1)ws.send(JSON.stringify(m));
  else toast('Waiting for your connection')
 }
 function rename(){
  const back=()=>room.s?panel():lobby();
  TeamShelf.rename(room.team,back,label=>{back();send({op:'rename',label})})
 }
 function changeNickname(){
  const back=()=>room.s?panel():lobby();
  show('Change my nickname','<form id="seatForm"><label>My name in this team<input id="seatNick" required pattern="[A-Za-z0-9]{1,10}" maxlength="10" autocomplete="off" spellcheck="false"></label>'+
   '<p class="small">Pick a made-up name with 1–10 letters or numbers. Leave out real names and school details.</p>'+
   '<p>Only this team sees your new name. Keep using <b>'+db.active+'</b> for your solo scores and recovery code.</p>'+
   '<div class="flex"><button type="button" class="blue" id="seatCancel">Back</button><button type="submit" class="green" id="seatSave">Save nickname</button></div></form>','teamPanel teamRename');
  const field=$('seatNick');
  field.value=myself().name;
  $('seatCancel').onclick=back;
  field.oninput=()=>field.setCustomValidity('');
  $('seatForm').onsubmit=e=>{
   e.preventDefault();
   if(room.players.some(p=>p.id!==me&&p.name.toLowerCase()===field.value.toLowerCase())){
    field.setCustomValidity('A teammate already has that nickname.');
    field.reportValidity();return
   }
   const name=field.value;back();send({op:'nickname',name})
  };
  field.focus();field.select()
 }
 const renameButton=()=>room.team?'<div class="flex">'+btn('tmNick','Change my nickname','text')+(room.host===me?btn('tmRename','Rename team','text'):'')+'</div>':'';
 function lobby(){
  const host=me===room.host,ready=myself().ready;
  show(room.team?TeamShelf.name(room.team):'Gather your team','<div class="tmCode"><small>'+(room.team?'Saved team code':'Quick match code · One session')+' · '+room.players.length+' / 4</small><strong>'+joinInfo.code+'</strong>'+btn('tmCopy',room.team?'Copy team link':'Copy match link')+'</div><div id="copy"></div><h3>'+modes[room.kind][0]+' · '+realms[room.map]+'</h3>'+
   roster(false)+renameButton()+(room.team?'<p class="small">'+(room.team.ranked?'Listed on the host’s friends board. ':'Private story. ')+(vaultFor()?'Your place · <span data-save-status></span>':'Your place is saved on this device.')+'</p>':'')+
   '<p id="tmError" role="status" class="small"></p><div class="flex">'+btn('tmLeave',room.team?'Save & exit':'Leave')+
    btn(host?'tmStart':'tmReady',host?(room.team?'Start team story':'Start match'):ready?'Wait':'Ready!','green')+'</div>','teamPanel lobby');
  const others=room.players.filter(p=>p.id!==me);
  const start=host&&room.players.length>=2&&others.every(p=>p.online&&p.ready);
  if(host)dlg.querySelector('[data-do="tmStart"]').disabled=!start;
  $('tmError').textContent=host?(!others.length?'Ask your friend to tap Team Play → Join with code.':
    others.some(p=>!p.online)?'Waiting for everyone to return.':!start?'Waiting for your friends to get ready.':'Check the names. Starting locks the team.'):
    !room.players.some(p=>p.id===room.host&&p.online)?'You’re on the team. Waiting for the host to return.':
    ready?'You’re ready. Waiting for the host to start.':'You’re in! Tap Ready!';
  refreshSaveStatus()
 }
 function roster(battle){
  return room.players.map(p=>'<div class="row teamRow"><span>'+badge(p)+(local||p.id!==me?'':' · You')+(battle&&!local&&p.id===room.host?' · Host':'')+'</span>'+
   (!p.online?(room.team&&!battle&&room.host===me?btn('tmRelease'+p.id,'Free seat'):'Away'):!battle?p.id===room.host?'Host':p.ready?'Ready':'Waiting':cash(p.gold)+(me===p.id?'':(local?btn('tmSwap'+p.id,'Swap'):'')+(room.kind==='sandbox'?'':btn('tmGift'+p.id,'Give 50'))))+'</div>').join('')
 }
 function panel(){
  show(room.team?TeamShelf.name(room.team):modes[room.kind][0],(room.team?TeamShelf.ribbon(room.team)+renameButton():'')+'<h3>'+realms[room.map]+' · '+(local?'Pass the screen':joinInfo.code)+'</h3>'+roster(true)+
   '<p class="small">Build up to eight heroes each. Earn gold together and spend your own share. Burst is shared. '+(local?'Tap your player number at the top to take turns.':room.players.find(p=>p.id===room.host)?.name+' controls waves, Auto and speed.')+'</p>'+
   (local?'':'<div class="teamCalls">'+calls.map((v,i)=>btn('tmCall'+i,v)).join('')+'</div>')+
   (room.kind==='sandbox'&&(local||room.host===me)?'<div class="flex"><input id="tmWave" type="number" value="40" min="1" max="100" aria-label="Wave to try" required>'+btn('tmJump','Try wave')+'</div>':'')+
   (globalThis.Fortress?.hint(s)?'<p class="gold">'+Fortress.hint(s)+'</p>':'')+
   (s.trial===3?'<p class="gold">'+TD.modifier(s,s.wave+(s.phase==='build'?1:0))+'</p>':'')+
   '<div class="flex">'+btn('tmQuit',room.team?'Save & exit':'Leave match',room.team?'blue':'red')+btn('close','Back','green')+'</div>'+(room.team?'<p class="small">Shared battle saved automatically. Return through Team Play → Saved teams.</p>'+(!room.team.ranked&&room.host===me&&Scores.room()?btn('tmLink','Link to my friends leaderboard'):'')+TeamShelf.tale(s.trial||0)+TeamShelf.mastery(room.team)+TeamShelf.awards(room.team):''),'teamPanel controls')
 }
 function result(){
  const won=s.phase==='won',t=room.team,tier=t?.tier||0;
  const finale=t&&won&&map===8,next=Math.min(3,tier+1);
  const prize=trophies[tier]+' cup';
  const title=finale?prize+' earned!':won?(room.kind==='skirmish'?'Quick Battle won!':'Castle saved!'):'Castle lost';
  const advance=tier===3?'Replay Nightmare':tier===2?'Try Nightmare':'Start '+Expedition.tiers[next];
  const button=finale?btn('tmAdvance',advance,'green'):btn('tmAgain',won&&room.kind==='campaign'&&map<8?'Next kingdom':'Play again','green');
  const action=t&&Expedition.online(room)<2?'Waiting for a teammate':local||me===room.host?button:'Waiting for host';
  const story=['Crystal recovered!','Guardian freed!','Beacon lit!','The spark burns on!'];
  const ending=['The Shadow King falls. But a face stirs in the mirror…','The last mirror shatters. Why is the sky still dark?','Story complete · 100%! “'+(t?TeamShelf.name(t):'Heroes')+', I’ve made one last challenge just for you.”','The spark becomes a star. You all wake up safe.'];
  const message=finale?ending[tier]:t&&won?story[tier]+' Next stop · '+realms[map+1]:'You stopped '+size(s.kills)+' enemies together!';
  const preview=finale?TeamShelf.tale(next)+'<p class="small">'+(next===3?'Optional challenge · One life. Unpredictable waves from wave 6. Your story stays at 100%.':'Your heroes and weapon ranks carry over. Start each kingdom with fresh gold.')+'</p>':'';
  const scene=t&&won?btn('tmScene',icon('play')+(finale?'Watch the ending':'Watch the story'),'blue crewScene'):'';
  show(title,badgeArt()+(t?TeamShelf.ribbon(t):'')+'<h3>'+realms[map]+' · Wave '+s.wave+'</h3><p>'+message+'</p>'+scene+renameButton()+preview+
   '<div class="flex">'+btn('tmLeave',t?'Saved teams':'Home')+action+'</div>'+
   room.players.map(p=>'<div class="row teamRow"><span>'+badge(p)+'</span><span>'+s.towers.filter(t=>t.owner===p.id).length+' heroes</span></div>').join('')+
   (t?TeamShelf.mastery(t)+TeamShelf.awards(t):''),'teamPanel results')
 }
 function sync(){
  if(!room.s){if(dlg.open&&dlg.classList.contains('teamRename'))return;return lobby()}
  const state=room.s;
  const fresh=mode!=='team'||previous.split('/')[0]!==String(room.round);
  if(fresh){
   save();mode='team';atHome=false;dlg.close();
   load(room.map,state.difficulty,true,state.chapter);
   $('game').classList.add('teamGame');$('mission').textContent=(room.team?Expedition.tiers[state.trial||0]:modes[room.kind][0])+' ▾';
  }else if(dlg.classList.contains('waiting'))dlg.close();
  const key=[room.round,state.phase,state.wave,room.host,!!room.wait,room.team?Expedition.online(room):''].join('/');
  const refresh=previous!==key;previous=key;
  if(refresh)lastGo='';
  const old=selected;
  s=state;paused=room.paused;speed=room.speed;s.coins=myself().gold;
  selected=old?s.towers.find(t=>t.id===old.id)||null:null;
  if(refresh||local||old&&old!==selected||!old&&pick<0&&!spot&&$('shop').dataset.count!==String(s.towers.length))shop();else hud();
  if(refresh){
   if(['lost','won'].includes(s.phase))return result();
   if(room.team&&Expedition.online(room)<2)toast('Waiting for a teammate to return');
   else if(room.team&&paused)toast('Ready when you are · Host taps Resume');
   else if(room.team&&s.phase==='build'&&!s.wave)toast(Expedition.tiers[s.trial||0]+' · '+realms[map]);
   else if(room.kind==='skirmish'&&s.wave===10&&s.phase==='wave')toast('Final wave · Titan incoming!');
   else if(s.bossRush&&s.phase==='wave')toast((s.elite?'Elite ':'')+'T'+TD.rushTier(s.wave)+' · Fight '+s.wave/5+' of 8');
   else if(s.phase==='wave')toast('Wave '+s.wave+' · Defend together!');
   else if(room.kind==='skirmish'&&s.wave===5)toast('Five to go · Upgrade for tougher enemies!');
   else if(room.wait)toast('Next wave in 3 seconds');
   else if(s.wave&&!fresh)toast('Ready for wave '+(s.wave+1))
  }
 }
 function frame(dt,now){
  if(!room?.s)return;
  const phase=s.phase,kills=s.kills;
  if((local&&!dlg.open)||(!local&&!awaiting&&now-lastFrame<1200)){
   const waiting=!!room.wait;
   // Only the server may advance an online battle out of its build break.
   if(!local&&waiting)room.wait=Math.max(.01,room.wait-dt);
   else Squad.step(room,dt);
   if((phase!==s.phase||waiting!==!!room.wait)&&local)sync();
   else if(phase==='wave'&&s.phase!=='wave'){awaiting=true;s.phase='wave';room.wait=0}
   s.coins=myself().gold;
   if(kills!==s.kills&&now-lastAudio>85){sound(640,.07,.025,'triangle');lastAudio=now}
  }
  hudTime+=dt;if(hudTime>.12){hudTime=0;hud()}
 }
 function status(){
  const player=myself();if(!player)return;
  const host=local||me===room.host;
  const button=$('tmPlayer'),text='P'+(me+1)+(local?' ↻':' ▾');
  if(button.textContent!==text)button.textContent=text;
  button.style.setProperty('--pc',colours[me]);button.title=player.name+(local?' · Next player':' · Team, signals and gold');
  button.setAttribute('aria-label',button.title);
  const waiting=room.team&&Expedition.online(room)<2,ended=['won','lost'].includes(s.phase);
  const toggle=$('auto');
  toggle.classList.toggle('on',!!room.auto);
  toggle.setAttribute('aria-pressed',String(!!room.auto));
  toggle.disabled=!host||!!waiting||ended;
  toggle.title=host?'Start the next wave after a 3 second break':'The host controls Auto';
  $('speed').title=host?'Game speed':'The host controls speed';
  $('speed').disabled=!host||ended;$('speed').textContent=speed+'×';
  if(room.wait&&s.phase==='build'){
   const count=(host?'Stop · ':'Next · ')+Math.ceil(room.wait);
   if($('go').textContent!==count)$('go').textContent=count;
   $('go').className='blue'
  }
  if(room.team&&Expedition.online(room)<2){if($('go').textContent!=='Waiting for team')$('go').textContent='Waiting for team'}
  else if(!host&&!room.wait&&$('go').textContent!=='Team menu')$('go').textContent='Team menu';
  if(s.phase==='lost'||s.phase==='won')$('go').textContent='Results';
  if(room.kind==='survival'||room.kind==='sandbox')$('goal').textContent='';
  if(room.kind==='skirmish')$('goal').textContent=' / 10';
  if(!paused&&!spot&&pick<0&&!selected&&['build','wave'].includes(s.phase)){
   const hint=globalThis.Fortress?.hint(s)||(s.trial===3?TD.modifier(s,s.wave+(s.phase==='build'?1:0)):'');
   if(hint&&lastHint!==hint)$('hint').textContent=lastHint=hint
  }
 }
 function decorate(){
  $('shop').dataset.count=String(s.towers.length);
  if(!selected){
   const button=$('shop').querySelector('[data-do="mastery"]');
   if(button)button.textContent='Team · '+s.towers.filter(t=>t.owner===me).length+'/8'
  }else if(selected.owner!==me){
   const p=room.players.find(p=>p.id===selected.owner);
   $('shop').innerHTML='<div class="row"><h2>'+heroes[selected.type]+'</h2>'+btn('back','Back','')+'</div><div class="hero"><img src="'+portraits[selected.type]+'"><div>'+badge(p)+'<small>'+size(selected.kills)+' defeated</small></div></div><div>Power '+selected.a+'/5 · Skill '+selected.b+'/5</div><div>Only '+p.name+' can upgrade or sell this hero.</div>'+btn('tmPanel','Team menu')
  }
 }
 function mark(t){
  const c=colours[t.owner];oval(t.x,t.y+2,28,12,'transparent',c,4);
  oval(t.x-21,t.y,13,12,c,'#122447',2);ctx.font='15px Lilita';ctx.textAlign='center';ctx.fillStyle='#122447';ctx.fillText('P'+(t.owner+1),t.x-21,t.y+5)
 }
 function place(i,x,y){
  if(!groundOK(x,y))return toast('Try the glowing ground');
  clearSelection();shop();send({op:'place',hero:i,x:Math.round(x),y:Math.round(y)})
 }
 const groundOK=(x,y)=>Squad.ground(s,x,y);
 function swap(id){me=id;clearSelection();s.coins=myself().gold;dlg.close();shop();toast('P'+(me+1)+' · '+myself().name+'’s turn')}
 function group(){
  const has=!!Scores.room();
  show('Friends group','<h3>Compare your adventures</h3><p>Join the same leaderboard and tap a friend to see their heroes. You can play at different times.</p>'+
   '<p>'+(has?'Copy your group link and ask a grown-up to send it to friends. They open it and tap <b>Join group</b>.':'Create a group, then share its link with friends.')+'</p><p class="small">Anyone with the link can join and see nicknames, scores and hero levels. Keep your private recovery code to yourself.</p>'+
   '<div class="flex">'+btn('board','Leaderboard')+btn(has?'invite':'tmGroup',has?'Copy group link':'Create group','green')+'</div><div id="copy"></div>'+btn('team','Play together now','text'))
 }
 function handle(a){
  if(globalThis.inCinema)return true;
  if(!room&&!joinInfo&&TeamShelf.handle(a))return true;
  if(a==='team'){menu();return true}
  if(a==='groupHelp'){group();return true}
  if(a==='tmGroup'){Scores.invite();liveHeroes=[];liveRows=[];scheduleCloud();group();if(db.active)shareProfile();return true}
  if(a==='tmLocal'){setup(true);return true}
  if(a==='tmCreate'){setup(false);return true}
  if(a==='tmJoin'){join();return true}
  if(a==='tmEnter'){connect(false);return true}
  if(a==='tmTrailer'){Cinema.play(chosen!=='skirmish'?'bossRush':'skirmish',realm);return true}
  if(a==='tmMake'){if(local)localGame();else connect(true);return true}
  if(a==='tmResume'){openSocket(saved(),'rejoin');return true}
  if(a==='tmCancel'||a==='tmLeave'){leave();return true}
  if(!room&&!joinInfo)return false;
  if(a==='tmNick'&&room?.team){changeNickname();return true}
  if(a==='tmRename'&&room?.team&&room.host===me){rename();return true}
  if(mode!=='team'){
   if(a==='close'&&room&&dlg.classList.contains('teamRename')){lobby();return true}
   if(a==='close'||a==='home')leave();
   else if(a==='tmStart')send({op:'start'});
   else if(a==='tmReady')send({op:'ready'});
   else if(a==='tmCopy')copyLink(location.href.split('#')[0]+(room.team?'#team=':'#match=')+joinInfo.code);
   else if(a.startsWith('tmRelease')&&room.team)show('Free this seat?','<p>The absent player will need to join again. You can only do this before the story begins.</p><div class="flex">'+btn('tmStay','Keep seat')+btn('tmDrop'+a.at(-1),'Free seat','red')+'</div>');
   else if(a==='tmStay')lobby();
   else if(a.startsWith('tmDrop'))send({op:'release',id:+a.at(-1)});
   return true
  }
  if(['close','back','audio','waveinfo'].includes(a)||/^hero[0-5]$/.test(a))return false;
  if(a==='weapons'||a==='sell')return selected?.owner!==me;
  if(a==='tmLink')show('Link team?','<p>Share your team name, progress and awards with your current friends group. This team stays linked to this group.</p><div class="flex">'+btn('close','Cancel')+btn('tmConfirm','Link team','green')+'</div>');
  else if(a==='tmConfirm'&&Scores.room()){const current=room.team.id;TeamShelf.groupId().then(group=>{if(room?.team?.id===current){closePanel();send({op:'link',group})}})}
  else if(room.team&&(a==='tmQuit'||a==='home'))show('Save & exit?','<p>Your team keeps its heroes, gold and progress. This pauses a running wave. Come back through Saved teams.</p><div class="flex">'+btn('close','Stay')+btn('tmLeave','Save & exit','green')+'</div>');
  else if(a==='tmQuit'||a==='home')show('Leave match?','<p>This ends your turn in this match. Your solo progress is safe.</p><div class="flex">'+btn('close','Keep playing')+btn('tmLeave','Leave','red')+'</div>');
  else if(a==='tmScene'&&room.team&&s.phase==='won')Cinema.play(map===8?'ending':'crystal',map,undefined,room.team.tier||0,TeamShelf.name(room.team));
  else if(a==='tmAdvance')send({op:'advance'});
  else if(a==='tmAgain')send({op:'again'});
  else if(a==='tmJump'){if($('tmWave').reportValidity()){const wave=+$('tmWave').value;closePanel();send({op:'jump',wave})}}
  else if(a==='tmPlayer'&&local)swap((me+1)%room.players.length);
  else if(a.startsWith('tmSwap'))swap(+a.at(-1));
  else if(a.startsWith('tmCall')){closePanel();send({op:'ping',ping:+a.at(-1)})}
  else if(a.startsWith('tmGift')){closePanel();send({op:'gift',to:+a.at(-1)})}
  else if(a==='nova')send({op:'burst'});
  else if(a==='go'&&['won','lost'].includes(s.phase))result();
  else if(a==='go'&&room.team&&Expedition.online(room)<2)panel();
  else if((a==='go'||a==='speed'||a==='auto')&&(local||room.host===me)){
   if(a==='auto')toast(room.auto?'Auto off':'Auto on · 3 seconds between waves');
   send({op:a})
  }
  else if(['target','sold','upa','upb','gearc','geard'].includes(a)){
   if(selected?.owner===me){
    const id=selected.id;if(dlg.open)closePanel();
    if(a==='sold'){clearSelection();shop()}
    send({op:a==='sold'?'sell':a==='target'?'target':'upgrade',id,track:a.at(-1)})
   }
  }else panel();
  return true
 }
 dlg.addEventListener('cancel',e=>{if(joinInfo&&mode!=='team'){e.preventDefault();if(room&&dlg.classList.contains('teamRename'))lobby();else{stop(true);home()}}});
 function link(){
  const invite=TeamShelf.cleanCode(location.hash);
  if(location.hash.startsWith('#team=')&&validCode(invite)){
   history.replaceState(history.state,'',location.href.split('#')[0]);
   if(!room&&!joinInfo)TeamShelf.join(invite);
   return true
  }
  const code=invite;
  if(!location.hash.startsWith('#match=')||!validCode(code))return false;
  history.replaceState(history.state,'',location.href.split('#')[0]);
  if(!room&&!joinInfo)join(code);
  return true
 }
 return {handle,link,openSocket,frame,place,result,status,decorate,mark,gearInfo:(i,k)=>Expedition.gearInfo(room?.team,i+k),savedCampaign:()=>!!room?.team,active:()=>!!(room||joinInfo)}
})();
