// The full mix is in the movie. For independent controls only one stem
// is needed when the player switches off either music or voices.
const Opening=(()=>{
 const cues=[
[0.85,"Keeper","Eight kingdoms. Eight crystals, shining over Emerald Bay."],
[6.15,"Ember","Look, Frost. The last ferry’s home."],
[10.22,"Keeper","Together, the lights kept the shadow creatures out."],
[16.13,"Keeper","Long ago, a boy called Orin kept watch here with his sister, Nell."],
[21.35,"Nell","One bell means wait. Two means come home."],
[25.45,"Orin","I’ll wait for two, Nell. I promise."],
[29.15,"Keeper","Then came war. Only one bridge stood between the enemy and the bay."],
[33.2,"Orin","Cut the ropes! Save the bay!"],
[35.98,"Nell","Orin! Wait!"],
[40.04,"Orin","Nell!"],
[41.52,"Keeper","He’d saved the bay. But Nell was on the wrong side."],
[45.94,"Keeper","For years, the Time Crystal showed him that night. Over and over."],
[51.14,"Orin","I promised her I’d wait."],
[53.77,"Reflection","Give me one memory from each kingdom. I’ll give you that hour again."],
[59.14,"Orin","No. Those memories aren’t mine to give."],
[62.71,"Reflection","Then watch it happen again."],
[65.43,"Nell","Orin! Wait!"],
[67.68,"Orin","I saved them all!"],
[70.03,"Orin","Who saved my sister?"],
[73.6,"Orin","Take the memories."],
[75.28,"Orin","Give me back my sister!"],
[77.76,"Keeper","He made a crown from his lantern and became the Shadow King."],
[86.04,"Shadow King","Four hundred years. You promised me one hour."],
[90.94,"Shadow King","Bring me all eight crystals. Time will obey me!"],
[95.38,"Keeper","The King gave each beast a stolen crystal."],
[98.99,"Keeper","One by one, they grew into mighty guardians."],
[103.56,"Keeper","The lights went out. The shadows poured in."],
[108.74,"Ember","Frost! We need a bridge!"],
[114.22,"Ember","Quick! Across the ice!"],
[121.52,"Ember","Captain! You came!"],
[123.32,"Ember","The shadows are heading straight for the town!"],
[125.99,"Ember","We need you. All of us."],
[128.08,"Ember","Help us beat Brambleback and win back our crystal!"],
[131.28,"Keeper","Relight all eight kingdoms. Then face the King in his fortress."]
];
 // Keep the speaker colour and name stable across cuts and flashbacks.
 const colours={Keeper:'#ffe9af',Ember:'#ffb27e',Orin:'#8ae2ff',Nell:'#86ffda',Reflection:'#e5a4ff','Shadow King':'#ff9bd3'};
 const labels={Keeper:'Narrator',Reflection:'Orin’s reflection'};
 function run(done,legacy,captain){
  const el=document.createElement('dialog');
  el.id='firstFilm';el.setAttribute('aria-label','The last bell');
  el.innerHTML='<div class="ffScene"><video preload="auto" playsinline webkit-playsinline poster="film/crew.jpg?v=25" src="film/bell.mp4?v=25"></video><div class="ffTitle"></div><button class="ffStart green" hidden>▶ Play film</button><div class="ffSubs" aria-live="off"><b></b><span></span></div></div><div class="ffBar"><button class="ffPlay">Pause</button><button class="ffBack" aria-label="Back ten seconds">↺ 10</button><input aria-label="Film position" type="range" class="ffSeek" value="0" min="0" max="138" step="0.1"><button class="ffMic"></button><button class="ffSkip">Skip ››</button></div>';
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
    stem=new Audio(voices?'audio/river.mp3?v=25':'audio/bells.mp3?v=24');
    stem.onerror=()=>{if(!closed)mic.textContent='Subtitles'}
   }
  }
  function sync(){
   if(closed)return;
   const now=v.currentTime;seek.value=now;
   const n=cues.findLastIndex(a=>a[0]<=now+.06),head=one('.ffTitle');
   if(n!==position){
    position=n;
    if(n>=0){
     const [,who,line]=cues[n],tag=one('.ffSubs b');
     tag.textContent=labels[who]||who;tag.style.color=colours[who];
     one('.ffSubs span').textContent=line
    }
   }
   const reading=n<0?0:Math.max(2.1,Math.min(6,.8+cues[n][2].length/14));
   caption.hidden=n<0||now>Math.min(cues[n][0]+reading,(cues[n+1]?.[0]||136)-.15);
   // The dates are in the picture so native fullscreen playback retains them.
   const title=now>=119.56&&now<120.41?'One bell…':now>=120.41&&now<121.39?'Two. Home.':now>135.57?'BLOCKGUARD   TD':'';
   if(head.textContent!==title)head.textContent=title;
   if(stem&&!v.paused&&Math.abs(stem.currentTime-now)>.32)stem.currentTime=now
  }
  function fallback(){if(!closed)end(legacy)}
  mix();
  v.onerror=fallback;
  v.ontimeupdate=sync;
  v.onloadedmetadata=()=>{if(Number.isFinite(v.duration))seek.max=String(v.duration)};
  v.onseeked=sync;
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
   const task=fetch('audio/'+name+'.mp3'+(name==='captain'?'?v=22':'')).then(r=>{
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
