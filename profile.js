// A username belongs to a whole profile. Team nicknames stay on their own seats.
// The recovery code and the decrypted game never leave the browser.
const UserName=(()=>{
 'use strict';
 let busy=false;
 const locked=()=>busy||!!db.rename;
 dlg.addEventListener('cancel',e=>{
  if(locked()){e.preventDefault();e.stopImmediatePropagation()}
 },true);
 function open(){
  if(!db.active)return nameBox(home);
  const v=vaultFor();
  show('Change username','<form id="changeUser" class="vault"><p>You’re playing as <b>'+db.active+'</b>. Your heroes, scores and teams come with you.</p>'+
   '<label>New username<input id="newUser" autocomplete="off" autocorrect="off" spellcheck="false" required maxlength="10" pattern="[A-Za-z0-9]{1,10}"></label>'+
   '<p class="small">Use 1–10 letters or numbers. Make up a name. Leave out real names, schools and contact details.</p>'+
   (v?'<p>Keep your <b>same private code</b>. Use the new name to restore on your other devices. Close the game there first.</p>':'<p class="small">Your save stays on this device.</p>')+
   '<p class="small">'+(Scores.room()?'Your friends will see your new name on this group’s leaderboard. ':'')+'Your team nicknames stay the same.</p>'+
   '<p id="userNote" role="status"></p><div class="flex">'+btn('settings','Cancel')+'<button class="green" type="submit" id="saveUser">Change name</button></div></form>','saveDialog');
  const input=$('newUser'),note=$('userNote');
  $('changeUser').querySelector('[data-do=settings]').type='button';
  input.value=db.active;input.focus();input.select();
  $('changeUser').onsubmit=async e=>{
   e.preventDefault();
   if(locked())return;
   const name=input.value;
   if(!Scores.validName(name)||name===db.active){note.textContent='Pick a different username.';return}
   if(Object.keys(db.players).some(k=>k!=='@'+db.active&&k.toLowerCase()==='@'+name.toLowerCase())){
    note.textContent='Another player here already uses that name.';return
   }
   if((v||Scores.room())&&!navigator.onLine){note.textContent='Connect to the internet before changing your name.';return}
   if(v?.conflict){note.textContent='Open Save & restore and load your newest game first.';return}
   if(v&&stateOf(v).busy){note.textContent='Still saving. Tap Change name again shortly.';return}
   busy=true;input.disabled=true;$('saveUser').disabled=true;
   note.textContent='Checking your save…';
   try{
    save();
    if(memoryOnly)throw Error('Free some space on this device first.');
    if(v){
     clearTimeout(stateOf(v).timer);
     if(v.pending||!v.rev){
      await pushCloud(v);
      if(v.dirty||v.conflict||!v.rev)throw Error(stateOf(v).msg)
     }
    }
    const before=db.active,proof=Scores.identity(before);
    const q={action:'rename',before,after:name,rev:Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('')};
    if(proof){q.room=proof.key;q.secret=proof.secret}
    if(v){
     const bests=renamedRows(player.bests,name);
     const {key,data}=await Vault.seal(name,{...player,bests},v.code,proof);
     Object.assign(q,{base:v.rev,from:(await Vault.keys(before,v.code)).key,to:key,data})
    }
    // Journal the exact request before sending. An interrupted response can
    // be retried on reload with the same revision and encrypted bytes.
    db.rename=q;persist();
    if(memoryOnly){delete db.rename;throw Error('Free some space on this device first.')}
    await resume()
   }catch(err){
    busy=false;note.textContent=err.message;input.disabled=false;$('saveUser').disabled=false;
    if(v&&v.dirty&&!db.rename)scheduleCloud()
   }
  }
 }
 function renamedRows(rows,name){
  return Object.fromEntries(Object.entries(rows).map(([id,r])=>[id,{...r,name}]))
 }
 function finish(q){
  const {before,after}=q,old='@'+before,key='@'+after,v=vaultFor();
  const proof=q.room?{key:q.room,secret:q.secret}:null;
  player.bests=renamedRows(player.bests,after);
  if(v){
   clearTimeout(stateOf(v).timer);
   Object.assign(v,{rev:q.rev,dirty:false,conflict:false,pending:'',time:Date.now()});
   cloudStates.delete(v);delete db.vaults[old];db.vaults[key]=v
  }
  db.active=after;delete db.players[old];db.players[key]=player;
  Scores.renamed(before,after,proof);
  requestId++;liveHeroes=[];liveRows=[];
  delete db.rename;busy=false;persist();
  show('Username changed','<div class="saveBox"><small>Your new username</small><strong>'+after+'</strong></div>'+
   '<p>Your progress is safe. '+(v?'Keep your private code. On another device, tap <b>Restore game</b> and enter <b>'+after+'</b> with that same code.':'Your adventure is saved on this browser.')+'</p>'+
   '<div class="flex">'+btn('saves','Save & restore')+btn('home','Done','green')+'</div>','saveDialog')
 }
 async function resume(){
  const q=db.rename;
  if(!q||q.before!==db.active)return;
  busy=true;
  if(!q.from&&!q.room)return finish(q);
  show('Changing username','<p role="status">Keeping your progress together. Please leave this window open.</p>','saveDialog');
  dlg.querySelector('.close').hidden=true;
  const control=new AbortController(),timer=setTimeout(()=>control.abort(),30000);
  let reply;
  try{
   const response=await fetch(SCORE_ENDPOINT,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',
    headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify(q),signal:control.signal});
   if(response.ok)reply=await response.json()
  }catch{}finally{clearTimeout(timer)}
  if(Array.isArray(reply?.rows))reply={error:'invalid'};
  if(reply?.renamed&&reply.rev===q.rev)return finish(q);
  busy=false;
  const reasons={
   taken:'That name is taken. Try a different one.',
   owner:'This profile does not own that name in this group. Restore the original profile first.',
   conflict:'Your cloud save has changed. Use Restore game to load your latest progress.',
   full:'The leaderboard is full. Try a shorter name.',
   storage:'The cloud could not save the change. Keep your original name and try again later.',
   invalid:'Please refresh the game before trying again.',
   busy:'The save service is busy. Try again in a moment.'
  };
  if(Object.hasOwn(reasons,reply?.error)){
   delete db.rename;persist();
   if(vaultFor()?.dirty)scheduleCloud();
   open();$('userNote').textContent=reasons[reply.error];return
  }
  show('Check your connection','<p>The name change hasn’t been confirmed. Your progress is still here. Reconnect and tap <b>Check again</b>.</p>'+
   '<button class="green" id="retryName">Check again</button>'+(vaultFor()?'<button class="text" id="keepFile">Download backup</button><p id="copyNote"></p>':''),'saveDialog');
  dlg.querySelector('.close').hidden=true;
  $('retryName').onclick=resume;
  if($('keepFile'))$('keepFile').onclick=exportBackup
 }
 return {open,resume,locked}
})();
