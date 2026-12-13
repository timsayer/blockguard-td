// A player keeps only a private ticket to each team in the existing profile.
// New devices restored from the encrypted backup get the same seat.
const TeamShelf=(()=>{
 'use strict';
 const E=Expedition;
 const codeOK=s=>typeof s==='string'&&/^[A-HJ-NP-Z2-9]{8}$/.test(s);
 const tickets=()=>Array.isArray(player.teams)?player.teams.filter(t=>codeOK(t.code)&&/^[0-9a-f]{32}$/.test(t.key)&&Number.isInteger(t.crest)&&t.crest>=0&&t.crest<64):[];
 const hex=bytes=>Array.from(bytes,v=>v.toString(16).padStart(2,'0')).join('');
 const random=n=>crypto.getRandomValues(new Uint8Array(n));
 const groupId=async()=>hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('Blockguard team standings v1|'+Scores.room()))));
 const name=t=>E.title(t.crest);
 const current=t=>t.tier??Math.max(0,Math.ceil(t.waves/360)-1);
 const completed=t=>current(t)===3?t.nightmare||0:t.waves-360*current(t);
 function counts(t){
  return E.tiers[current(t)]+' · '+completed(t)+' / 360 waves · '+E.count(t.bits)+' awards'
 }
 function tale(tier){
  return '<div class="teamTale tale'+tier+'"><b>'+Cinema.titles[tier]+'</b><small>'+Cinema.quests[tier]+'</small></div>'
 }
 function mastery(t){
  return '<h3>Team heroes</h3><p class="small">Each level adds 1% damage. Train a weapon by using it in battle. Each rank adds 2% damage. Keep levels and ranks across every kingdom.</p><div class="teamHeroes">'+heroes.map((name,i)=>{
   const xp=t.xp?.[i]||0,n=E.rank(xp);
   return '<div><img alt="" src="'+figure(i,0,'',0,n).toDataURL()+'"><b>'+name+' · Lv '+n+'</b>'+bar(n===100?1:(xp-threshold(n))/(threshold(n+1)-threshold(n)))+'<small>'+size(xp)+(n<100?' / '+size(threshold(n+1)):'')+' XP</small>'+
    TD.weapons[i].map((weapon,j)=>'<small>'+weapon+' · '+E.gearInfo(t,i+(j?'d':'c')).rank+'/5</small>').join('')+'</div>'
  }).join('')+'</div>'
 }
 const emblem=i=>'<img class="teamGem" alt="" src="'+Cinema.gem(i>>3).toDataURL()+'">';
 async function query(route,data){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
  try{
   const res=await fetch(TEAM_ENDPOINT.replace(/^ws/,'http')+'/'+route,{method:'POST',body:JSON.stringify(data),credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:controller.signal});
   if(!res.ok)throw Error();
   return await res.json()
  }finally{clearTimeout(timer)}
 }
 function register(info,t){
  if(tickets().some(c=>c.code===info.code))return;
  player.teams=[...tickets(),{code:info.code,key:info.key,crest:t.crest,id:t.id}];
  persist();scheduleCloud(0)
 }
 function ribbon(t){
  return '<div class="teamRibbon">'+emblem(t.crest)+'<div><h3>'+name(t)+' · '+campaignPct(t.waves)+'</h3><small>'+counts(t)+'</small>'+bar(t.waves/1080)+'</div></div>'
 }
 function awards(t,reveal=t.waves>=1080){
  return '<div class="teamAwards">'+E.awards.map(([title,task],i)=>{
   if(i===E.awards.length-1&&!reveal)return '';
   const got=t.bits&(1<<i);
   return '<div class="'+(got?'earned':'')+'"><span>'+(got?icon('star'):'○')+'</span><div><b>'+(got?'✓ ':'')+title+'</b><small>'+task+'</small></div></div>'
  }).join('')+'</div>'
 }
 function card(c,i,d){
  const t=d?.team;
  const stage=!d?'Open your team':d.phase==='lobby'?'Gathering players':d.phase==='won'?'Won':d.phase==='lost'?'Retry':'Wave '+(d.wave+Number(d.phase==='build'));
  return '<div class="teamEntry"><button data-do="clubOpen'+i+'">'+emblem(c.crest)+'<span><b>'+name(c)+'</b><small>'+(d?realms[d.map]+' · '+stage+' · '+d.online+' online':stage)+'</small>'+(t?'<small>'+counts(t)+'</small>'+bar(t.waves/1080):'')+'</span>›</button>'+btn('clubInfo'+i,'Details','text')+'</div>'
 }
 let summaries=[];
 function list(note=''){
  const mine=tickets();summaries=[];
  show('Saved teams','<div class="flex">'+btn('clubCreate','New team','green')+btn('clubJoin','Join team')+'</div>'+
   '<p id="clubNotice" role="status" class="small"></p><div id="teamList">'+mine.map((c,i)=>card(c,i)).join('')+'</div>'+
   (mine.length?'':'<div class="teamEmpty">'+emblem(24)+'<h3>Bring your heroes back tomorrow</h3><p>Start in Emerald Bay with 2–4 players. Beat Adventure to unlock Epic, then Legendary. Your team keeps its hero levels and weapon ranks between stories.</p></div>')+
   '<div class="flex">'+btn('clubBoard',icon('cup')+' Team leaderboard')+'</div>'+
   '<p class="small">'+(db.active?'Playing as <b>'+db.active+'</b> · <span data-save-status></span><br>':'')+
   (vaultFor()?'Wait for Cloud saved after joining a new team. Restore your profile to find your teams on another device.':'Use Cloud save to take your place on the team to another device.')+'</p>'+
   '<div class="flex">'+btn('team','‹ Team Play','text')+(db.active?btn('saves','Save & restore','text'):btn('restore','Restore game','text'))+'</div>','teamPanel clubPanel');
  const area=$('teamList'),label=$('clubNotice');
  label.textContent=note;refreshSaveStatus();
  if(!mine.length)return;
  if(!note)label.textContent='Checking your teams…';
  query('teams',mine.map(({code,key})=>({code,key}))).then(items=>{
   if(!area.isConnected)return;
   summaries=items;
   area.innerHTML=mine.map((c,i)=>card(c,i,items[i])).join('');
   label.textContent=note||'Tap a team to return to the shared map.'
  }).catch(()=>{label.textContent='Could not load progress. Tap a team to try connecting.'})
 }
 function detail(i){
  const c=tickets()[i],d=summaries[i];
  if(!c)return list();
  show(name(c),(d?ribbon(d.team)+'<p>'+d.names.join(' · ')+'</p><p class="small">'+(d.team.ranked?'On the captain’s friends leaderboard':'Private story')+' · '+d.online+' online</p>':'<p>Open the team to check your progress.</p>')+
   '<div class="flex">'+btn('clubList','Back')+btn('clubOpen'+i,'Open team','green')+'</div>'+(d?tale(current(d.team))+btn('clubStory'+i,'Watch the story','text')+mastery(d.team)+awards(d.team):'')+btn('clubForget'+i,'Remove from this profile','text'),'teamPanel clubPanel')
 }
 function forget(i){
  const c=tickets()[i];if(!c)return list();
  show('Remove '+name(c)+'?','<p>You’ll lose your private place on this team on devices using this save. The invite code cannot recover it. Other players keep their progress.</p><div class="flex">'+btn('clubList','Keep team','green')+btn('clubRemove'+i,'Remove','red')+'</div>')
 }
 function create(){
  const options=arr=>arr.map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('');
  show('Start a saved team','<div id="bannerPic" class="teamEmpty"></div><div class="flex"><select id="colourPick" aria-label="Banner">'+options(E.banners)+'</select><select id="animalPick" aria-label="Team mascot">'+options(E.mascots)+'</select></div>'+
   '<p>Invite up to three friends. Once you start, the team is locked. Any two members can come back and play.</p>'+
   (Scores.room()?'<label class="teamConsent"><input type="checkbox" id="rankClub" checked> Show our team name, progress and awards on my friends leaderboard.</label>':'<p class="small">Your story is private. You can link it to a friends group later.</p>')+
   notice()+'<div class="flex">'+btn('clubList','Back')+btn('clubFound','Get team code','green')+'</div>','teamPanel clubPanel');
  const update=()=>$('bannerPic').innerHTML=emblem(crest())+'<h3>'+E.title(crest())+'</h3>';
  const roll=random(2);$('colourPick').value=roll[0]%8;$('animalPick').value=roll[1]%8;
  $('colourPick').onchange=$('animalPick').onchange=update;update()
 }
 const crest=()=>8*Number($('colourPick').value)+Number($('animalPick').value);
 function notice(){
  return '<p class="small">Joining as <b>'+db.active+'</b>. Use a made-up nickname. Teammates see your nickname. Keep your recovery code private.</p>'
 }
 function join(code=''){
  const pendingCode=codeOK(code)?code:'';
  show('Join a saved team','<label>Team code<input id="clubCode" autocomplete="off" maxlength="10" placeholder="ABCD EFGH" required value="'+pendingCode+'"></label>'+
   '<p>This is the eight-character code from a saved team. Ask a grown-up before joining.</p>'+
   (db.active?notice():'<p class="small">You’ll need a player nickname to keep your place.</p>')+
   '<div class="flex">'+btn('clubList','Back')+btn('clubEnter','Join team','green')+'</div>','teamPanel clubPanel')
 }
 function enter(){
  const field=$('clubCode'),code=field.value.toUpperCase().replace(/[ -]/g,'');
  if(!codeOK(code)){field.value='';field.placeholder='Check all 8 characters';field.focus();return}
  if(!db.active)return requirePlayer(()=>join(code));
  const i=tickets().findIndex(c=>c.code===code);
  if(i!==-1)return open(i);
  requirePlayer(()=>begin(false,code))
 }
 async function begin(found,code){
  if(tickets().length>=12)return list('Your profile holds 12 teams. Remove an old team to make space.');
  const info={name:db.active,key:hex(random(16)),code,kind:'campaign',map:0,saved:true};
  if(found){
   info.code=Array.from(random(8),n=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n%32]).join('');
   info.crest=crest();
   const check=$('rankClub');
   if(check?.checked&&Scores.room()){info.group=await groupId();if(!check.isConnected)return}
  }
  Team.openSocket(info,found?'create':'join')
 }
 function open(i){
  const c=tickets()[i];if(!c)return list();
  Team.openSocket({code:c.code,key:c.key,saved:true},'rejoin')
 }
 async function board(){
  if(!Scores.room())return show('Team leaderboard','<p>Start a friends group or open a friend’s group link to compare saved team stories. Quick matches and practice runs stay separate.</p><div class="flex">'+btn('clubList','Saved teams')+btn('groupHelp','Friends group','green')+'</div>');
  show('Team leaderboard','<p class="small">Adventure, Epic and Legendary count for 360 waves each. Clear all 1,080 for 100%. Awards break ties. Tap a team to see their trophies.</p><div id="clubRanks" role="status">Checking scores…</div><div class="flex">'+btn('clubList','Saved teams')+btn('clubBoard','Refresh','green')+'</div>','teamPanel clubPanel');
  const out=$('clubRanks');
  try{
   const rows=await query('standings',{group:await groupId()});
   if(!out.isConnected)return;
   if(!rows.length){out.innerHTML='<div class="teamEmpty">'+emblem(16)+'<h3>Can you take first place?</h3><p>Start a saved team story linked to this group. Your team appears when the first battle opens.</p></div>';return}
   let place=0;
   out.innerHTML=rows.map((t,i)=>{
    if(!i||t.waves!==rows[i-1].waves||E.count(t.bits)!==E.count(rows[i-1].bits))place=i+1;
    const own=tickets().some(c=>c.id===t.id);
    return '<details class="clubResult '+(own?'mine':'')+'"><summary><span class="placeNum">'+place+'</span>'+emblem(t.crest)+'<span><b>'+name(t)+(own?' · You':'')+'</b><small>'+counts(t)+'</small>'+bar(t.waves/1080)+'</span><b>'+campaignPct(t.waves)+'</b></summary><p>'+t.size+' players · '+(completed(t)===360?E.tiers[current(t)]+' complete':realms[Math.floor(completed(t)/40)]+' · '+t.waves%40+' waves clear')+' · '+size(t.waves)+' / 1,080</p>'+awards(t,t.waves>=1080&&(own||journeyOpen(3)))+'</details>'
   }).join('')
  }catch{out.textContent='Could not load team scores. Check your connection and refresh.'}
 }
 function handle(a){
  if(!a.startsWith('club'))return false;
  const i=Number(a.match(/\d+$/)?.[0]);
  switch(a.replace(/\d+$/,'')){
   case 'clubList':list();break;
   case 'clubBoard':board();break;
   case 'clubCreate':requirePlayer(create);break;
   case 'clubFound':begin(true);break;
   case 'clubJoin':join();break;
   case 'clubEnter':enter();break;
   case 'clubOpen':open(i);break;
   case 'clubInfo':detail(i);break;
   case 'clubStory':{
    const t=summaries[i]?.team;
    if(t)Cinema.play(completed(t)===360?'ending':'intro',0,()=>{},current(t));
    break
   }
   case 'clubForget':forget(i);break;
   case 'clubRemove':player.teams=tickets().filter((_,j)=>i!==j);persist();scheduleCloud(0);list();break;
  }
  return true
 }
 return {list,handle,ribbon,register,groupId,query,join,awards,name,mastery,tale}
})();
