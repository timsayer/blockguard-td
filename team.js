// A match invite, group link and private recovery code are three separate things.
const Team=(()=>{
 'use strict';
 const colours=['#61edff','#ffbd49','#ff92dd','#b3ff6b'];
 const calls=['Ready!','Cover the gate!','Gold please!','Nice work!'];
 const modes={
  campaign:['Team Campaign','Defend a kingdom for 40 waves, then take the team to the next map.'],
  survival:['Team Survival','No final wave. Hold the castle for as long as you can.'],
  weekly:['Team Challenge','20 waves on this week’s map. New challenge every Monday.'],
  boss:['Boss Rush','Jump from one boss wave to the next. Beat all eight to win!'],
  sandbox:['Team Sandbox','Unlimited gold. Try any wave together and practise your best combos.']
 };
 const endpoint=globalThis.TEAM_ENDPOINT;
 const validCode=v=>/^[A-HJ-NP-Z2-9]{8}$/.test(v);
 const sessionKey='blockguard.match.1';
 let awaiting=false;
 let room=null,me=0,local=false,ws=null,joinInfo=null,timeout,attempt=0,lastFrame=0,previous='',chosen='campaign',realm=0;
 const myself=()=>room.players.find(p=>p.id===me);
 const badge=p=>'<b class="playerBadge" style="--pc:'+colours[p.id]+'">P'+(p.id+1)+'</b> '+p.name;
 const badgeArt=()=>'<div class="crewArt">'+[1,0,3].map(i=>'<img src="'+figure(i,2).toDataURL()+'" alt="">').join('')+'</div>';
 function remember(info){
  try{if(info)sessionStorage.setItem(sessionKey,JSON.stringify(info));else sessionStorage.removeItem(sessionKey)}catch{}
 }
 function saved(){try{const d=JSON.parse(sessionStorage.getItem(sessionKey));if(d&&validCode(d.code)&&/^[a-f0-9]{32}$/.test(d.key))return d}catch{}}
 function menu(note=''){
  const reconnect=saved();
  show('Team Play',badgeArt()+'<h3>One castle. One team.</h3><p>Defend together with 2–4 players. Each of you can place eight heroes anywhere that glows.</p>'+
   (note?'<p class="saveStatus" id="teamNote"></p>':'')+
   (endpoint?((reconnect?btn('tmResume','Rejoin '+reconnect.code,'green'):'')+'<div class="flex">'+btn('tmCreate','Create match','green')+btn('tmJoin','Join match')+'</div>'):'<p class="small">Online codes are coming soon. You can already play together on this screen.</p>')+
   '<div class="flex">'+btn('tmLocal','Play on one screen',endpoint?'blue':'green')+'</div><p class="small">Matches are separate adventures. Your solo campaign, saves and scores stay as they are.</p>'+
   '<div class="flex">'+btn('groupHelp','Friends group','text')+btn('home','Home','text')+'</div>','teamPanel');
  if(note)$('teamNote').textContent=note
 }
 function setup(shared){
  local=shared;
  show(shared?'Play on one screen':'Create match',
   '<div class="teamPreview"><img id="teamImage" alt=""><h3 id="teamMap"></h3></div>'+
   '<div class="flex"><select id="tKind" aria-label="Game mode">'+Object.entries(modes).map(([key,[label]])=>'<option value="'+key+'">'+label+'</option>').join('')+'</select>'+
   '<select id="tRealm" aria-label="Map">'+realms.map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('')+'</select></div><p id="tHelp"></p>'+
   (shared?'<div class="flex"><label for="tCount">How many players?</label><select id="tCount">'+[2,3,4].map(n=>'<option value="'+n+'">'+n+' players</option>').join('')+'</select></div><p class="small">Pass the tablet and tap the player button to swap turns. Everyone builds before you start a wave.</p>':nickname())+
   '<div class="flex">'+btn('team','Back')+btn('tmMake',shared?'Play':'Get code','green')+'</div>','teamPanel');
  $('tKind').value=chosen;$('tRealm').value=realm;
  function update(){
   chosen=$('tKind').value;realm=+$('tRealm').value;
   const weekly=chosen==='weekly',i=weekly?currentWeek()%8:realm;
   $('tRealm').hidden=weekly;$('teamImage').src=miniature(i);$('teamMap').textContent=realms[i];$('tHelp').textContent=modes[chosen][1]
  }
  $('tKind').onchange=$('tRealm').onchange=update;update()
 }
 function nickname(){
  return '<label>Match nickname<input id="teamNick" placeholder="FoxCub7" autocomplete="off" maxlength="10" pattern="[A-Za-z0-9]{1,10}" required value="'+(Scores.validName(db.active)?db.active:'')+'"></label><p class="small">Use a made-up name. Anyone with the code can join the lobby and see nicknames. Keep your recovery code secret.</p>'
 }
 function join(code=''){
  if(!endpoint)return menu();
  local=false;
  show('Join match','<label>8-character match code<input id="matchCode" maxlength="10" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD EFGH" value="'+(validCode(code)?code:'')+'"></label>'+nickname()+'<div class="flex">'+btn('team','Back')+btn('tmEnter','Join team','green')+'</div>','teamPanel')
 }
 function localGame(){
  const count=+$('tCount').value;
  room=Squad.create(chosen,realm,currentWeek());me=0;
  room.players=Array.from({length:count},(_,id)=>({id,name:['Sky','Sunny','Blossom','Lime'][id],gold:0,ready:true,online:true}));
  send({op:'start'});toast('Tap P1 Sky to swap player')
 }
 function connect(create){
  const field=$('teamNick');field.value=field.value.trim();
  if(!field.reportValidity())return;
  const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const random=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)));
  const code=create?random(8).map(n=>alphabet[n%32]).join(''):$('matchCode').value.toUpperCase().replace(/[ -]/g,'');
  if(!validCode(code)){$('matchCode').value='';$('matchCode').placeholder='Check the 8 characters';$('matchCode').focus();return}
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
  if(leave&&joinInfo)remember(null);
  room=joinInfo=null;attempt=0;previous='';local=false;
  $('game').classList.remove('teamGame');
  $('auto').innerHTML='Auto <i></i>';$('auto').title='Start each new wave automatically';
  $('go').disabled=false;$('speed').disabled=false;lastGo='';
  if(mode==='team')resetPractice()
 }
 function leave(){stop(true);home()}
 function openSocket(info,op){
  if(!endpoint||!info)return menu();
  local=false;joinInfo=info;
  show('Team Play','<p>'+(op==='rejoin'?'Rejoining':'Connecting to')+' match '+info.code+'…</p>'+btn('tmCancel','Cancel'),'teamPanel waiting');
  let socket;
  try{socket=ws=new WebSocket(endpoint+'/match/'+info.code)}catch{stop();return menu('Could not connect. Please try again.')}
  timeout=setTimeout(()=>socket.close(),12000);
  let joined=false;
  socket.onopen=()=>socket.send(JSON.stringify({...info,op}));
  socket.onmessage=e=>{
   if(ws!==socket)return;
   const msg=JSON.parse(e.data);
   if(msg.type==='error'){
    if(!joined){
     if(op==='rejoin')remember(null);
     stop();menu(msg.message)
    }else if(dlg.open){const note=$('tmError');if(note)note.textContent=msg.message;else{closePanel();toast(msg.message)}}else toast(msg.message);
    return
   }
   if(msg.type==='ping'){const from=room?.players.find(p=>p.id===msg.id);if(from)toast(from.name+' · '+calls[msg.ping]);return}
   if(msg.type!=='state')return;
   clearTimeout(timeout);attempt=0;
   if(!joined){joined=true;remember(info)}
   awaiting=false;room=msg.room;me=msg.you;lastFrame=performance.now();sync()
  };
  socket.onclose=e=>{
   if(ws!==socket)return;
   clearTimeout(timeout);ws=null;
   if(e.code>=4001&&e.code<=4003){remember(null);stop();menu('This connection ended. Ask the host for a new code.');return}
   if((joined||op==='rejoin')&&attempt++<3){
    show('Reconnecting','<p>Keep this screen open while we find your team.</p>'+btn('tmCancel','Leave'),'teamPanel waiting');
    timeout=setTimeout(()=>openSocket(info,'rejoin'),1100*attempt);return
   }
   stop();menu('Connection lost. Check your internet and try again.')
  }
 }
 function send(m){
  if(local){
   const error=Squad.act(room,room.host===me||!['go','speed','again','jump'].includes(m.op)?me:room.host,m);
   if(error){if(room.s)room.s.coins=myself().gold;return toast(error)}
   sync()
  }else if(ws?.readyState===1)ws.send(JSON.stringify(m));
  else toast('Waiting for your connection')
 }
 function lobby(){
  const host=me===room.host,ready=myself().ready;
  show('Gather your team','<div class="tmCode"><small>Match code · '+room.players.length+' / 4</small><strong>'+joinInfo.code.slice(0,4)+' '+joinInfo.code.slice(4)+'</strong>'+btn('tmCopy','Copy match link')+'</div><div id="copy"></div><h3>'+modes[room.kind][0]+' · '+realms[room.map]+'</h3>'+
   roster(false)+'<p id="tmError" class="small">Only start when you recognise everyone. Starting locks this team.</p><div class="flex">'+btn('tmLeave','Leave')+btn(host?'tmStart':'tmReady',host?'Start match':ready?'Wait':'Ready!','green')+'</div>','teamPanel lobby')
 }
 function roster(battle){
  return room.players.map(p=>'<div class="row teamRow"><span>'+badge(p)+(local||p.id!==me?'':' · You')+'</span>'+
   (!p.online?'Away':!battle?p.id===room.host?'Host':p.ready?'Ready':'Waiting':cash(p.gold)+(me===p.id?'':(local?btn('tmSwap'+p.id,'Swap'):'')+(room.kind==='sandbox'?'':btn('tmGift'+p.id,'Give 50'))))+'</div>').join('')
 }
 function panel(){
  show(modes[room.kind][0],'<h3>'+realms[room.map]+' · '+(local?'Pass the screen':joinInfo.code)+'</h3>'+roster(true)+
   '<p class="small">Build up to eight heroes each. Earn gold together and spend your own share. Burst is shared. '+(local?'Tap the player button on the map to take turns.':room.players.find(p=>p.id===room.host)?.name+' controls waves and speed.')+'</p>'+
   (local?'':'<div class="teamCalls">'+calls.map((v,i)=>btn('tmCall'+i,v)).join('')+'</div>')+
   (room.kind==='sandbox'&&(local||room.host===me)?'<div class="flex"><input id="tmWave" type="number" value="40" min="1" max="100" aria-label="Wave to try" required>'+btn('tmJump','Try wave')+'</div>':'')+
   '<div class="flex">'+btn('tmQuit','Leave match','red')+btn('close','Back','green')+'</div>','teamPanel controls')
 }
 function result(){
  const won=s.phase==='won';
  show(won?'Castle saved!':'Castle lost',badgeArt()+'<h3>'+realms[map]+' · Wave '+s.wave+'</h3><p>You stopped '+size(s.kills)+' enemies together!</p>'+
   room.players.map(p=>'<div class="row teamRow"><span>'+badge(p)+'</span><span>'+s.towers.filter(t=>t.owner===p.id).length+' heroes</span></div>').join('')+
   '<div class="flex">'+btn('tmLeave','Home')+(local||me===room.host?btn('tmAgain',won&&room.kind==='campaign'&&map<8?'Next kingdom':'Play again','green'):'Waiting for host')+'</div>','teamPanel results')
 }
 function sync(){
  if(!room.s)return lobby();
  const state=room.s;
  const fresh=mode!=='team'||previous.split('/')[0]!==String(room.round);
  if(fresh){
   save();mode='team';atHome=false;dlg.close();
   load(room.map,state.difficulty,true,state.chapter);
   $('game').classList.add('teamGame');$('mission').textContent=modes[room.kind][0]+' ▾';
  }else if(dlg.classList.contains('waiting'))dlg.close();
  const key=[room.round,state.phase,state.wave,room.host].join('/');
  const refresh=previous!==key;previous=key;
  if(refresh)lastGo='';
  const old=selected;
  s=state;paused=room.paused;speed=room.speed;s.coins=myself().gold;
  selected=old?s.towers.find(t=>t.id===old.id)||null:null;
  if(refresh||local||old&&old!==selected||!old&&pick<0&&!spot&&$('shop').dataset.count!==String(s.towers.length))shop();else hud();
  if(refresh){
   if(['lost','won'].includes(s.phase))return result();
   if(s.phase==='wave')toast('Wave '+s.wave+' · Defend together!');
   else if(s.wave&&!fresh)toast('Ready for wave '+(s.wave+1))
  }
 }
 function frame(dt,now){
  if(!room?.s)return;
  const phase=s.phase,kills=s.kills;
  if((local&&!dlg.open)||(!local&&!awaiting&&now-lastFrame<1200)){
   Squad.step(room,dt);
   if(phase!==s.phase&&local)sync();
   else if(phase==='wave'&&s.phase!=='wave'){awaiting=true;s.phase='wave'}
   s.coins=myself().gold;
   if(kills!==s.kills&&now-lastAudio>85){sound(640,.07,.025,'triangle');lastAudio=now}
  }
  hudTime+=dt;if(hudTime>.12){hudTime=0;hud()}
 }
 function status(){
  const player=myself();if(!player)return;
  const host=local||me===room.host;
  const button=$('auto'),text='P'+(me+1)+' '+player.name+(local?' ↻':' ▾');
  if(button.textContent!==text)button.textContent=text;
  button.style.setProperty('--pc',colours[me]);button.title=local?'Next player':'Team, signals and gold';
  $('speed').disabled=!host;$('speed').textContent=speed+'×';
  if(!host&&$('go').textContent!=='Team menu')$('go').textContent='Team menu';
  if(s.phase==='lost'||s.phase==='won')$('go').textContent='Results';
  if(room.kind==='survival'||room.kind==='sandbox')$('goal').textContent='';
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
  if(a==='team'){menu();return true}
  if(a==='groupHelp'){group();return true}
  if(a==='tmGroup'){Scores.invite();liveHeroes=[];liveRows=[];scheduleCloud();group();if(db.active)shareProfile();return true}
  if(a==='tmLocal'){setup(true);return true}
  if(a==='tmCreate'){setup(false);return true}
  if(a==='tmJoin'){join();return true}
  if(a==='tmEnter'){connect(false);return true}
  if(a==='tmMake'){if(local)localGame();else connect(true);return true}
  if(a==='tmResume'){openSocket(saved(),'rejoin');return true}
  if(a==='tmCancel'||a==='tmLeave'){leave();return true}
  if(!room&&!joinInfo)return false;
  if(mode!=='team'){
   if(a==='close'||a==='home')leave();
   else if(a==='tmStart')send({op:'start'});
   else if(a==='tmReady')send({op:'ready'});
   else if(a==='tmCopy')copyLink(location.href.split('#')[0]+'#match='+joinInfo.code);
   return true
  }
  if(['close','back','audio','waveinfo'].includes(a)||/^hero[0-5]$/.test(a))return false;
  if(a==='weapons'||a==='sell')return selected?.owner!==me;
  if(a==='tmQuit'||a==='home')show('Leave match?','<p>This ends your turn in this match. Your solo progress is safe.</p><div class="flex">'+btn('close','Keep playing')+btn('tmLeave','Leave','red')+'</div>');
  else if(a==='tmAgain')send({op:'again'});
  else if(a==='tmJump'){if($('tmWave').reportValidity()){const wave=+$('tmWave').value;closePanel();send({op:'jump',wave})}}
  else if(a==='auto'&&local)swap((me+1)%room.players.length);
  else if(a.startsWith('tmSwap'))swap(+a.at(-1));
  else if(a.startsWith('tmCall')){closePanel();send({op:'ping',ping:+a.at(-1)})}
  else if(a.startsWith('tmGift')){closePanel();send({op:'gift',to:+a.at(-1)})}
  else if(a==='nova')send({op:'burst'});
  else if(a==='go'&&['won','lost'].includes(s.phase))result();
  else if((a==='go'||a==='speed')&&(local||room.host===me))send({op:a});
  else if(['target','sold','upa','upb','gearc','geard'].includes(a)){
   if(selected?.owner===me){
    const id=selected.id;if(dlg.open)closePanel();
    if(a==='sold'){clearSelection();shop()}
    send({op:a==='sold'?'sell':a==='target'?'target':'upgrade',id,track:a.at(-1)})
   }
  }else panel();
  return true
 }
 dlg.addEventListener('cancel',e=>{if(joinInfo&&mode!=='team'){e.preventDefault();stop(true);home()}});
 function link(){
  const code=location.hash.slice(7).toUpperCase();
  if(!location.hash.startsWith('#match=')||!validCode(code))return false;
  history.replaceState(history.state,'',location.href.split('#')[0]);
  if(!room&&!joinInfo)join(code);
  return true
 }
 return {handle,link,frame,place,result,status,decorate,mark,active:()=>!!(room||joinInfo)}
})();
