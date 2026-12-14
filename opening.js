// The full mix is in the movie. For independent controls only one stem
// is needed when the player switches off either music or voices.
const Opening=(()=>{
 const cues=[
[1,"Ember","One, two, three… all eight. Thank the lights. The ferry’s safe."],
[6.3,"Frost","See those lights? Each one comes from a crystal."],
[10.6,"Frost","One for each kingdom. Together, they keep the shadow creatures out."],
[16.4,"Keeper","Once, a boy called Orin kept watch over this very river."],
[21.5,"Nell","One bell means wait. Two means come home."],
[25.6,"Orin","I’ll wait for you, Nell. I promise."],
[29.3,"Keeper","Years later, war reached the last bridge."],
[33.6,"Nell","Orin! Wait!"],
[37.7,"Orin","Nell!"],
[40.1,"Keeper","His sister never came home."],
[43.4,"Keeper","In the glass, a shadow offered him one more hour with her."],
[48.9,"Reflection","Give me the light. And I’ll give you back that night."],
[54.8,"Keeper","That was the night Orin became the Shadow King."],
[60,"Shadow King","Four centuries. And still… only one bell."],
[65,"Shadow King","Bring me the crystals. All eight!"],
[69.4,"Frost","The lights! He’s trapped the crystals inside the guardians!"],
[74.2,"Ranger","The shadows are through! They’re heading for the village!"],
[78.7,"Ember","Frost! The river!"],
[81.1,"Frost","Get everyone across. I’ll hold the ice!"],
[85.3,"Ember","Captain, help us defend Emerald Bay. Beat the guardian to win back our first crystal."],
[92.1,"Keeper","Relight all eight kingdoms. Then face the King in his fortress."]
];
 function run(done,legacy,captain){
  const el=document.createElement('dialog');
  el.id='firstFilm';el.setAttribute('aria-label','The last bell');
  el.innerHTML='<div class="ffScene"><video preload="auto" playsinline webkit-playsinline src="film/bell.mp4"></video><div class="ffTitle"></div><button class="ffStart green" hidden>▶ Play film</button><div class="ffSubs" aria-live="off"><b></b><span></span></div></div><div class="ffBar"><button class="ffPlay">Pause</button><button class="ffBack" aria-label="Back ten seconds">↺ 10</button><input aria-label="Film position" type="range" class="ffSeek" value="0" min="0" max="99" step="0.1"><button class="ffMic"></button><button class="ffSkip">Skip ››</button></div>';
  document.body.append(el);el.showModal();
  const one=q=>el.querySelector(q),v=one('video'),caption=one('.ffSubs'),seek=one('input'),cover=one('.ffStart'),play=one('.ffPlay'),mic=one('.ffMic');
  let attempt=0,stem,closed=false,position=-2,watchdog;
  function end(next=done){
   if(closed)return;closed=true;clearTimeout(watchdog);
   document.removeEventListener('visibilitychange',hide);
   v.pause();stem?.pause();el.close();el.remove();v.removeAttribute('src');v.load();
   globalThis.inCinema=false;next?.()
  }
  function hide(){if(document.hidden)v.pause()}
  function resume(){
   cover.hidden=true;
   const ticket=++attempt;
   const rejected=e=>{if(!closed&&ticket===attempt&&e.name!=='AbortError'){cover.hidden=false;v.pause()}};
   v.play().catch(rejected);
   if(stem){stem.currentTime=v.currentTime;stem.play().catch(rejected)}
  }
  function mix(){
   const voices=db.voices!==false,sound=!!db.sound;
   mic.textContent=voices?'Voice on':'Voice off';mic.setAttribute('aria-pressed',String(voices));
   v.muted=!(sound&&voices);stem?.pause();stem=null;
   if(sound!==voices){
    stem=new Audio(voices?'audio/river.mp3':'audio/bells.mp3');
    stem.onerror=()=>{if(!closed)mic.textContent='Subtitles'}
   }
  }
  function sync(){
   if(closed)return;
   const now=v.currentTime;seek.value=now;
   const n=cues.findLastIndex(a=>a[0]<=now+.06),head=one('.ffTitle');
   if(n!==position){
    position=n;
    if(n>=0){one('.ffSubs b').textContent=cues[n][1];one('.ffSubs span').textContent=cues[n][2]}
   }
   caption.hidden=n<0||now>Math.min(cues[n][0]+6,(cues[n+1]?.[0]||97)-.25);
   const title=now>15.35&&now<19?'Before the Shadow King':now>=59.7&&now<63.75?'Four centuries later':now>96.43?'BLOCKGUARD   TD':'';
   if(head.textContent!==title)head.textContent=title;
   if(stem&&!v.paused&&Math.abs(stem.currentTime-now)>.32)stem.currentTime=now
  }
  function fallback(){if(!closed)end(legacy)}
  mix();
  v.onerror=fallback;
  v.ontimeupdate=sync;
  v.onplaying=()=>{play.textContent='Pause';cover.hidden=true;clearTimeout(watchdog);if(stem&&stem.paused){const current=stem;current.currentTime=v.currentTime;current.play().catch(e=>{if(current===stem&&e.name!=='AbortError')cover.hidden=false})}};
  v.onpause=()=>{if(v.paused){play.textContent='Play';stem?.pause()}};
  v.onwaiting=()=>stem?.pause();
  v.onended=()=>end(()=>Cinema.play('intro',0,done,0,captain,Chronicle.opening(captain).slice(-3,-2)));
  cover.onclick=resume;play.onclick=()=>v.paused?resume():v.pause();
  mic.onclick=()=>{const active=!v.paused;v.pause();db.voices=db.voices===false;persist();mix();if(active)resume()};
  one('.ffSkip').onclick=()=>end();
  one('.ffBack').onclick=()=>{v.currentTime=Math.max(0,v.currentTime-10);sync()};
  seek.oninput=()=>{v.currentTime=Number(seek.value);sync()};
  el.oncancel=e=>{e.preventDefault();end()};
  el.onkeydown=e=>{e.stopPropagation();if(e.key===' '&&e.target===el){e.preventDefault();play.click()}};
  document.addEventListener('visibilitychange',hide);
  watchdog=setTimeout(()=>{if(!closed&&v.readyState<2)fallback()},18000);
  sync();resume()
 }
 return {run}
})();

// Keep only two decoded scenes in memory. No names or other player data
// are sent to a speech service. All tracks are static files from the game.
const Dialogue=(()=>{
 const files=new Map();
 function cached(name){
  if(!files.has(name)){
   if(files.size>=2)files.delete(files.keys().next().value);
   const task=fetch('audio/'+name+'.mp3').then(r=>{
    if(!r.ok)throw Error('No track');return r.arrayBuffer()
   }).then(bytes=>ac.decodeAudioData(bytes));
   files.set(name,task);task.catch(()=>files.delete(name))
  }
  return files.get(name)
 }
 function play(who,line,captain,finish,failed){
  if(!ac||typeof VoiceIndex==='undefined')return null;
  const key=who+'|'+line;
  const spoken=captain?line.replace('Captain '+captain+',','Captain,').replace(captain+',','Captain,').replace(captain+'!','Captain!'):line;
  const item=VoiceIndex[key]||VoiceIndex[who+'|'+spoken];
  if(!item)return null;
  let node,active=true;
  const cancel=()=>{active=false;node?.stop()};
  const [name,start,duration]=item;
  Promise.all([cached(name),ac.state==='running'?undefined:ac.resume()]).then(([buf])=>{
   if(!active)return;
   if(ac.state!=='running')throw Error('Touch to enable sound');
   node=ac.createBufferSource();node.buffer=buf;node.connect(ac.destination);
   node.onended=()=>{node.disconnect();if(active)finish()};
   node.start(0,start,duration)
  }).catch(()=>{if(active)failed()});
  return {cancel}
 }
 return {play}
})();
