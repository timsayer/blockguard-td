// The full mix is in the movie. For independent controls only one stem
// is needed when the player switches off either music or voices.
const Opening=(()=>{
 const cues=[
[0.85,"Keeper","Each of the eight kingdoms gave Emerald Bay a crystal."],
[6.15,"Ember","Look, Frost. The last ferry’s home."],
[10.22,"Keeper","The crystals gather moonlight and weave it into a shield."],
[14.47,"Keeper","Watch what happens when a shadow beast tries to get through."],
[21.13,"Keeper","Before the shield, Orin and his sister Nell kept watch here."],
[26.35,"Nell","One bell means wait. Two means come home."],
[30.45,"Orin","I’ll wait for two, Nell. I promise."],
[34.15,"Keeper","Then came war. Smoke hid the far end of the last bridge."],
[38.2,"Orin","Everyone’s across! Cut the ropes!"],
[41.98,"Nell","Wait! Orin, wait!"],
[45.7,"Orin","Nell! No, no, no!"],
[47.66,"Keeper","Only then did he see his sister on the far bank."],
[51.94,"Keeper","The Whisper, a spirit trapped in a mirror, made Orin relive that night."],
[57.14,"Orin","I promised her I’d wait."],
[59.77,"Reflection","Touch the glass. Give me one memory from each kingdom. I’ll give you that hour again."],
[65.14,"Orin","No. Those memories aren’t mine to give."],
[68.71,"Reflection","Then watch it happen again."],
[71.43,"Nell","Wait! Orin, wait!"],
[73.68,"Orin","I saved them all!"],
[76.03,"Orin","Who saved my sister?"],
[79.6,"Orin","Take the memories."],
[81.28,"Orin","Give me back my sister!"],
[84.9,"Keeper","The spirit took the memories. Its touch turned Orin into the Shadow King."],
[90.86,"Keeper","The eight kingdoms raised the shield. It trapped him in a fortress far across the sea."],
[97.19,"Keeper","But once every four hundred years, the Black Moon steals the light."],
[102.6,"Shadow King","At last! The shield is down!"],
[104.94,"Shadow King","Bring me all eight crystals. Time will obey me!"],
[109.38,"Keeper","The King gave each beast a stolen crystal."],
[112.99,"Keeper","One by one, they grew into mighty guardians."],
[117.56,"Keeper","The lights went out. The shadows poured in."],
[122.74,"Ember","Frost! We need a bridge!"],
[128.22,"Ember","Quick! Across the ice!"],
[135.52,"Ember","Captain! You came!"],
[137.32,"Ember","The shadows are heading straight for the town!"],
[139.99,"Ember","We need you. All of us."],
[142.08,"Ember","Help us beat Brambleback and win back our crystal!"],
[145.28,"Keeper","Win back all eight crystals. Then defeat the Shadow King in his fortress!"]
];
 // Keep the speaker colour and name stable across cuts and flashbacks.
 const colours={Keeper:'#ffe9af',Ember:'#ffb27e',Orin:'#8ae2ff',Nell:'#86ffda',Reflection:'#8dffe7','Shadow King':'#ff9bd3'};
 const labels={Keeper:'Narrator',Reflection:'The Whisper'};
 function run(done,legacy,captain){
  const el=document.createElement('dialog');
  el.id='firstFilm';el.setAttribute('aria-label','The last bell');
  el.innerHTML='<div class="ffScene"><video preload="auto" playsinline webkit-playsinline poster="film/crew.jpg?v=26" src="film/bell.mp4?v=26"></video><div class="ffTitle"></div><button class="ffStart green" hidden>▶ Play film</button><div class="ffSubs" aria-live="off"><b></b><span></span></div></div><div class="ffBar"><button class="ffPlay">Pause</button><button class="ffBack" aria-label="Back ten seconds">↺ 10</button><input aria-label="Film position" type="range" class="ffSeek" value="0" min="0" max="152" step="0.1"><button class="ffMic"></button><button class="ffSkip">Skip ››</button></div>';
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
    stem=new Audio(voices?'audio/river.mp3?v=26':'audio/bells.mp3?v=26');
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
   caption.hidden=n<0||now>Math.min(cues[n][0]+reading,(cues[n+1]?.[0]||150)-.15);
   // The dates are in the picture so native fullscreen playback retains them.
   const title=now>=133.56&&now<134.41?'One bell…':now>=134.41&&now<135.39?'Two. Home.':now>149.9?'BLOCKGUARD   TD':'';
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
   const task=fetch('audio/'+name+'.mp3'+(name==='captain'?'?v=22':name==='book7'?'?v=26':'')).then(r=>{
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
