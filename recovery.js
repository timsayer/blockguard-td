'use strict';
// A nickname is public. The code is 120 random bits. Separate SHA-256 domains
// give the remote lookup capability and the local AES-GCM key distinct values.
const Vault=(()=>{
 const letters='23456789ABCDEFGHJKLMNPQRSTUVWXYZ', utf8=new TextEncoder();
 const bytes=n=>crypto.getRandomValues(new Uint8Array(n));
 const hex=a=>Array.from(new Uint8Array(a),v=>v.toString(16).padStart(2,'0')).join('');
 const normal=s=>s.toUpperCase().replace(/[\s-]/g,'');
 const display=s=>s.match(/.{1,4}/g).join('-');
 const create=()=>Array.from(bytes(24),n=>letters[n%32]).join('');
 const ready=()=>Scores.live&&globalThis.isSecureContext&&globalThis.CompressionStream&&globalThis.DecompressionStream&&crypto.subtle;
 async function keys(name,code){
   if(!ready())throw Error('Use a recent browser on the game website to restore a save.');
   const hash=label=>crypto.subtle.digest('SHA-256',utf8.encode(['Blockguard 1',label,name.toLowerCase(),code].join('|')));
   return {key:hex(await hash('address')),cipher:await crypto.subtle.importKey('raw',await hash('lock'),'AES-GCM',false,['encrypt','decrypt'])};
 }
 async function post(payload){
  const control=new AbortController(),timeout=setTimeout(()=>control.abort(),24000);
  let reply;
  try{
   const r=await fetch(SCORE_ENDPOINT,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({vault:1,...payload}),signal:control.signal});
   if(!r.ok)throw Error();
   reply=await r.json();
  }catch{throw Error('Cloud unavailable. Check your connection and try again.')}
  finally{clearTimeout(timeout)}
  if(reply?.error==='conflict')throw Error('Another device has a newer save. Load it before playing.');
  if(reply?.error==='missing')throw Error('No save found. Check your nickname and all six groups of letters and numbers.');
  if(reply?.error==='full'||reply?.error==='storage')throw Error('Cloud storage is full. Keep your local save and download a backup.');
  if(!/^[a-f0-9]{32}$/.test(reply?.rev))throw Error('Backup unconfirmed. Please try again.');
  return reply
 }
 // Use a compact layout for completed or between-wave battles. Mid-wave
 // games keep the full simulation, including status effects and attack timers.
 function packRun(r){
  if(r.phase==='wave')return r;
  const units=r.towers.map(t=>[t.type,t.x,t.y,t.a,t.b,t.c||0,t.d||0,t.target,t.cost,t.kills,t.hits,t.id,t.knownKills??t.kills]);
  return [r.map||0,r.difficulty,r.chapter||0,r.mastery,r.wave,r.phase,r.coins,r.lives,r.score,r.kills,r.cooldown,
    r.serial,r.week||0,units,r.xp,r.credited||r.xp,r.counted??r.kills,Math.round(r.time),...(r.trial||r.journey21?[r.trial||0,r.trialSeed||0,r.trialChange||0,Number(!!r.journey21)]:[])]
 }
 function unpackRun(r){
  if(!Array.isArray(r)){
    const terrain=TD.create(paths[r.map||0]);
    return Object.assign(r,{path:terrain.path,lengths:terrain.lengths,effects:[]})
  }
  const [map,difficulty,chapter,mastery,wave,phase,coins,lives,score,kills,cooldown,serial,week,units,xp,credited,counted,time,t,seed,change,journey21]=r;
  const run=TD.create(paths[map],difficulty,mastery,map,chapter);
  if(journey21)run.journey21=true;
  if(t){TD.applyTrial(run,t,seed);run.trialChange=change??0}
  const towers=units.map(([type,x,y,a,b,c,d,target,cost,kills,hits,id,knownKills])=>({
    type,x,y,a,b,c,d,target,cost,kills,hits,id,knownKills,angle:0,damage:0,timer:0,mastery:mastery[type],weekly:chapter===4
  }));
  return Object.assign(run,{wave,phase,coins,lives,score,kills,cooldown,serial,week,towers,xp,credited,counted,time})
 }
 function packageSave(name,p,group=Scores.identity(name)){
   const runs=Object.fromEntries(Object.entries(p.runs).map(([key,r])=>[key,packRun(r)]));
   return JSON.stringify({version:1,name,when:Date.now(),group,player:{...p,runs}},(k,v)=>['path','lengths','effects'].includes(k)?undefined:v)
 }
 async function seal(name,p,code,group){
   const raw=packageSave(name,p,group),{key,cipher}=await keys(name,code);
   const zipped=await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();
   if(zipped.byteLength>18872)throw Error('Large save. Download a backup to carry it to another device.');
   const iv=bytes(12),data=await crypto.subtle.encrypt({name:'AES-GCM',iv},cipher,zipped);
   return {key,data:btoa(String.fromCharCode(...iv,...new Uint8Array(data)))}
 }
 async function upload(name,p,v){
   const {key,data}=await seal(name,p,v.code);
   const rev=hex(bytes(16)),base=v.rev;
   v.pending=rev;persist();
   const r=await post({action:'write',key,base,rev,data});
   if(r.rev!==rev)throw Error('Backup unconfirmed. Try again.');
   v.rev=rev;v.pending='';v.time=Date.now()
 }
 async function read(name,code){
   const {key,cipher}=await keys(name,code);
   const r=await post({action:'read',key});
   const data=Uint8Array.from(atob(r.data),c=>c.charCodeAt(0));
   const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12)},cipher,data.slice(12));
   const json=await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
   const bundle=JSON.parse(json);
   if(bundle.version!==1||!Scores.validName(bundle.name)||bundle.name.toLowerCase()!==name.toLowerCase())throw Error('Please check your nickname.');
   const p=bundle.player;
   for(const key of Object.keys(p.runs))p.runs[key]=unpackRun(p.runs[key]);
   return {...bundle,v:{rev:r.rev,time:bundle.when,code}}
 }
 return {create,ready,normal,display,read,upload,seal,keys,post}
})();
const cloudStates=new WeakMap();
const vaultFor=()=>db.vaults?.['@'+db.active];
function persist(){
 try{localStorage.setItem(storeKey,JSON.stringify(db));memoryOnly=false}catch{if(!memoryOnly)toast('Local storage full or unavailable');memoryOnly=true}
}
function stateOf(v){
 if(!cloudStates.has(v))cloudStates.set(v,{msg:v.conflict?'Newer cloud save · Load it first':v.dirty?'Waiting to back up':v.rev?'Cloud saved':'Waiting for first backup'});
 return cloudStates.get(v)
}
function refreshSaveStatus(){
 const v=vaultFor(),msg=v?stateOf(v).msg:memoryOnly?'Saving unavailable':'Device only';
 for(const el of document.querySelectorAll('[data-save-status]'))el.textContent=msg;
 if($('syncNow'))$('syncNow').disabled=!!(v&&(v.conflict||stateOf(v).busy));
 if($('latest'))$('latest').hidden=!v?.conflict;
}
function scheduleCloud(delay=1100,profileOnly=false){
 const v=vaultFor();
 if(db.rename||!v||!db.active||v.conflict||(transient()&&!profileOnly))return;
 const state=stateOf(v),name=db.active,p=player;
 v.dirty=true;
 if(state.busy){state.queued=true;return}
 clearTimeout(state.timer);
 state.msg='Waiting to back up';
 refreshSaveStatus();
 state.timer=setTimeout(()=>pushCloud(v,p,name),delay)
}
async function pushCloud(v=vaultFor(),p=player,name=db.active){
 if(db.rename||!v||v.conflict)return;
 const state=stateOf(v);
 if(state.busy){state.queued=true;return}
 clearTimeout(state.timer);state.busy=true;state.msg='Saving to cloud…';refreshSaveStatus();
 try{
  if(v.pending){
   try{
    const r=await Vault.read(name,v.code);
    if(r.v.rev===v.pending)v.rev=v.pending;
   }catch(e){if(v.rev||!e.message.startsWith('No save'))throw e}
  }
  await Vault.upload(name,p,v);
  state.msg='Cloud saved';v.dirty=false;
 }catch(e){
  v.dirty=true;
  if(e.message.startsWith('Another device')){
   v.conflict=true;
   if(v===vaultFor()){paused=s.phase==='wave';hud();toast('Newer save found · Open Save & restore')}
  }
  state.msg=e.message;
 }finally{
  state.busy=false;
  persist();refreshSaveStatus();
  if(state.queued){state.queued=false;if(v===vaultFor()&&(!transient()||shortGame()))scheduleCloud(250,shortGame());else {v.dirty=true;persist()}}
 }
}
async function checkCloud(){
 const v=vaultFor(),name=db.active;
 if(db.rename||!v||stateOf(v).busy||v.conflict)return;
 if(!v.rev){if(v.dirty)scheduleCloud();return}
 const state=stateOf(v),checkedRev=v.rev;state.msg='Checking cloud…';refreshSaveStatus();
 try{
   const {key}=await Vault.keys(name,v.code);
   const {rev}=await Vault.post({key,action:'read'});
   if(db.rename||v!==vaultFor()||state.busy||checkedRev!==v.rev)return;
   if(rev===v.pending){v.rev=rev;v.pending=''}
   if(rev!==v.rev){v.conflict=true;state.msg='Newer cloud save · Load it first';persist()}
   else if(v.dirty)scheduleCloud();else state.msg='Cloud saved'
 }catch(e){
   if(db.rename||v!==vaultFor()||state.busy||v.rev!==checkedRev)return;
   if(e.message.startsWith('No save')){
     state.msg='Save moved or missing · Restore with your latest username';
     v.conflict=true;persist()
   }else state.msg='Offline · Check your save before switching'
 }
 refreshSaveStatus()
}
addEventListener('online',()=>{if(vaultFor()?.dirty)scheduleCloud(50)});
function enableBackup(){
 if(!db.active)return nameBox(home);
 db.vaults??={};
 const v=db.vaults['@'+db.active]??={code:Vault.create(),rev:'',time:0,dirty:true};
 persist();saveCard(true);pushCloud(v)
}
function saveCard(reveal=false){
 const v=vaultFor();
 if(!db.active)return nameBox(home);
 const words='<p>Ask a grown-up to save your nickname and code so you can come back later. On another device, choose <b>Restore game</b> and enter both details. Anyone with the code and nickname can play your game. Keep them out of group chats.</p>';
 show('Save & restore','<section class="vault"><div class="saveBox"><small>Your nickname</small><strong>'+db.active+'</strong>'+
 (v?'<small>Your private recovery code</small>'+(reveal?'<code id="privateCode">'+Vault.display(v.code)+'</code><div class="flex">'+btn('copyCode','Copy code')+btn('hideCode','Hide code','text')+'</div>':btn('reveal','Show my code','blue')):'<p>Turn on cloud backup to get a private recovery code. You can then move between devices without an email address.</p>')+'</div>'+
 (v?words+'<p class="saveStatus" data-save-status role="status"></p><p class="small">Wait for “Cloud saved” before switching devices. Play on one device at a time. People using this browser can see your code. Only use a trusted device.</p><div class="flex"><button class="blue" id="syncNow" data-do="syncNow">Save now</button><button class="green" id="latest" data-do="latest" hidden>Load latest</button></div>':
 '<p>Your adventure saves on this browser. Clearing site data removes it. Cloud backups are encrypted and stored by the game service.</p>'+btn('enableBackup','Get my code','green'))+
 '<div class="flex">'+btn('restore','Restore game')+btn('accountDone',reveal?'I’ve kept my code':'Back','green')+'</div>'+(v?btn('download','Download encrypted backup','text'):'')+(db.previous?.name.toLowerCase()===db.active.toLowerCase()?btn('undoRestore','Recover previous local game','text'):'')+'<p class="small" id="copyNote"></p></section>','saveDialog');
 refreshSaveStatus()
}
function restoreScreen(){
 show('Restore game','<p>Enter the nickname and private code you kept. Use a trusted device. You can play here after the save loads.</p><form class="vault" id="restoreForm">'+
 '<label>Nickname<input id="restoreName" required maxlength="10" autocomplete="off" pattern="[A-Za-z0-9]{1,10}"></label>'+
 '<label>Private recovery code<input type="password" id="restoreCode" required maxlength="40" spellcheck="false" autocomplete="off"></label>'+
 '<details><summary>Use a downloaded backup</summary><input type="file" id="restoreFile" accept=".bgtd"></details><p role="status" class="message" id="recoverNote"></p>'+
 '<div class="flex"><button type="button" class="blue" data-do="home">Back</button><button id="retrieve" class="green">Load my game</button></div></form>','saveDialog');
 $('restoreForm').onsubmit=e=>{e.preventDefault();restoreInput($('restoreName').value,Vault.normal($('restoreCode').value),$('restoreFile').files[0])};
 $('restoreName').focus()
}
async function restoreInput(name,code,file){
 const message=$('recoverNote'),submit=$('retrieve');
 if(!message)return;
 if(!Scores.validName(name)||!/^([A-HJ-NP-Z2-9]){24}$/.test(code)){message.textContent='Check your nickname and all six groups of the code.';return}
 submit.disabled=true;message.textContent='Looking for your adventure…';
 try{
  const bundle=file?await openBackup(name,code,file):await Vault.read(name,code);
  if(!message.isConnected||!dlg.open)return;
  const profiles=Object.keys(db.players);
  const found=profiles.find(k=>k.toLowerCase()==='@'+name.toLowerCase())||(!file&&profiles.find(k=>db.vaults?.[k]?.code===code));
  const p=bundle.player;
  show('Adventure found','<h3>'+bundle.name+'</h3><p>'+size(p.waves)+' waves cleared · '+size(p.kills)+' defeated</p><p>'+(p.mode==='story'?(journeys[p.trial||0]||'Adventure')+' · ':'')+realms[p.map]+' · '+new Date(bundle.when).toLocaleString('en-GB')+'</p><p>'+(found?'Loading this game replaces the local save for <b>'+found.slice(1)+'</b>. A copy of your last local game will be kept on this device. ':'')+(bundle.group?'This also restores access to your friends group.':'')+'</p><div class="flex">'+btn('home','Cancel')+'<button id="acceptRestore" class="green">Load this save</button></div>');
  $('acceptRestore').onclick=()=>{
   if(transient())resetPractice();
   save();
   db.vaults??={};
   if(found){
     const v=db.vaults[found];
     if(v){clearTimeout(stateOf(v).timer);if(stateOf(v).busy){$('acceptRestore').textContent='Saving… Tap again shortly';return}}
     db.previous={name:found.slice(1),player:db.players[found],v,group:Scores.identity(found.slice(1))};
     delete db.players[found];delete db.vaults[found];
   }
   db.active=bundle.name;player=db.players['@'+db.active]=p;
   db.vaults['@'+db.active]=bundle.v;
   if(found&&!file&&db.previous.v?.code===code)Scores.renamed(found.slice(1),db.active,bundle.group);
   else Scores.recover(db.active,bundle.group);
   Object.values(p.bests).forEach(r=>Scores.record(r));
   resumeProfile();home();if(file)checkCloud()
  }
 }catch(e){message.textContent=e.name==='OperationError'?'That code did not open the backup.':e.message;submit.disabled=false}
}
async function exportBackup(){
 const v=vaultFor(),note=$('copyNote');
 if(!v){note.textContent='Get your code first. You will need it to open the file.';return}
 try{
   const {cipher}=await Vault.keys(db.active,v.code),iv=crypto.getRandomValues(new Uint8Array(12));
   const plain=JSON.stringify({version:1,name:db.active,when:Date.now(),player,group:Scores.identity(db.active),rev:v.rev});
   const data=await crypto.subtle.encrypt({name:'AES-GCM',iv},cipher,new TextEncoder().encode(plain));
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([iv,data]));a.download=db.active+'.bgtd';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
   note.textContent='Keep the .bgtd file and your code for an offline restore.'
 }catch{note.textContent='Backup failed. Try a current browser.'}
}
async function openBackup(name,code,file){
 if(file.size>8000000)throw Error('This file is too large.');
 const {cipher}=await Vault.keys(name,code),data=new Uint8Array(await file.arrayBuffer());
 const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12)},cipher,data.slice(12));
 const bundle=JSON.parse(new TextDecoder().decode(raw));
 if(bundle.version!==1||!Scores.validName(bundle.name)||bundle.name.toLowerCase()!==name.toLowerCase())throw Error('Check the nickname on the file.');
 return {...bundle,v:{code,rev:bundle.rev,time:bundle.when,dirty:true}}
}
