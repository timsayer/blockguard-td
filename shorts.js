// Short solo battles borrow the profile's existing mastery. No run, gold,
// XP or campaign credit from these modes can leak into a persistent board.
const Shorts=(()=>{
 const name=kind=>kind==='bossRush'?'Boss Rush':kind==='pickPlay'?'Free Play':'Quick Battle';
 const key=(kind,m,d)=>kind+'-'+m+'-'+d;
 const record=(kind,m,d)=>player.arena?.[key(kind,m,d)];
 const rounds=kind=>kind==='bossRush'?8:kind==='pickPlay'?40:10;
 const played=()=>mode==='bossRush'?Math.floor((s.wave-Number(s.phase==='lost'))/5):s.wave-Number(s.phase==='lost');
 function rules(kind,d){
  const boss=kind==='bossRush';
  if(kind==='pickPlay')return {wave:0,coins:[300,270,240][d],lives:[25,18,10][d]};
  return {wave:boss?4:0,coins:(boss?[700,650,600,600]:[300,270,240])[d],lives:(boss?[25,18,10,8]:[15,12,8])[d]}
 }
 function configure(run,kind,d){
  Object.assign(run,rules(kind,d));run.maxLives=run.lives;
  if(kind==='skirmish')run.skirmish=true;
  if(kind==='bossRush'){run.bossRush=true;run.elite=d===3}
 }
 function advance(run,kind){
  if(kind==='bossRush'){run.wave+=4;run.coins+=550+30*run.wave}
 }
 function select(kind,m=0,d=0){
  if(shortGame()){resetPractice();atHome=true}
  const boss=kind==='bossRush',r=record(kind,m,d),setup=rules(kind,d);
  const list=realms.map((v,i)=>'<option value="'+i+'" '+(m===i?'selected':'')+'>'+v+'</option>').join('');
  const tabs=(boss?[...modes,'Elite']:modes).map((v,i)=>btn('shortDiff'+i,v,'tab '+(i===3?'eliteChoice ':'')+(d===i?'current':''))).join('');
  const pic=kind!=='skirmish'?Cinema.boss(m):figure('titan');
  show(name(kind),'<div class="rushCover"><img src="'+miniature(m)+'" alt=""><img src="'+pic.toDataURL()+'" alt=""><b>'+realms[m]+'</b></div>'+
   '<p>'+(boss?'Stop all eight bosses or lose the castle. Tier 5 is '+Cinema.names[m]+'!':kind==='pickPlay'?'Choose any map, even a locked one. Defend it for 40 waves in one sitting.':'Defend for ten waves. Watch out for the Titan on wave ten!')+'</p>'+
   (boss?'<div class="tierRoute '+(d===3?'eliteRoute':'')+'">'+Array.from({length:8},(_,i)=>'<b>T'+TD.rushTier((i+1)*5)+'</b>').join('')+'</div>':'')+
   '<div class="rushUI"><select id="quickMap" aria-label="Choose map">'+list+'</select><div class="choices">'+tabs+'</div></div>'+
   '<div class="row rushBest"><span>'+icon('heart')+setup.lives+' lives</span><span>'+cash(setup.coins)+'</span><span>'+(r?'Best · '+r.rounds+'/'+rounds(kind)+' · '+size(r.points)+' pts':'No score yet')+'</span></div>'+
   '<p class="small">'+(d===3?'Elite · Bring strong heroes! Tier 5 charges at 25% health. ':boss?'Use Burst to break shields in Tiers 4 and 5. ':'')+'Use your hero and weapon ranks. Personal bests only. No XP or leaderboard points.</p>'+
   '<div class="flex">'+btn('challenges','‹ More ways')+btn('launchShort','Play '+name(kind),'green')+'</div>','rushPanel');
  $('quickMap').onchange=e=>select(kind,+e.target.value,d);
  dlg.querySelectorAll('[data-do^="shortDiff"]').forEach((el,i)=>el.onclick=()=>select(kind,m,i));
  dlg.querySelector('[data-do="launchShort"]').onclick=()=>requirePlayer(()=>start(kind,m,d))
 }
 function start(kind,m,d){
  const boss=kind==='bossRush';
  if(!transient())save();
  mode=kind;enterGame();load(m,Math.min(d,2),true,0);
  configure(s,kind,d);shop();hud();
  if(kind!=='pickPlay'&&!db['scene'+kind]){
   db['scene'+kind]=true;persist();
   Cinema.play(kind,m,()=>toast(boss?'Boss 1 of 8 · Build your defence':'Ten waves · Watch for the Titan!'))
  }
 }
 const selectedDifficulty=()=>s.elite?3:level;
 const label=d=>Number(d)===3?'Elite':modes[d];
 function restart(){if(s.drill!=null)return Lab.start(s.drill);if(s.winter!=null)return Winter.start(s.winter);start(mode,map,selectedDifficulty())}
 function afterWave(run){
  if(run.drill!=null)return Lab.complete();
  if(run.winter!=null)return Winter.complete();
  if(run.phase==='build')return advance(run,mode);
  const old=record(mode,map,selectedDifficulty()),best={rounds:played(),points:run.score,won:run.phase==='won'};
  if(old&&(old.rounds>best.rounds||old.rounds===best.rounds&&old.points>=best.points))return;
  player.arena??={};player.arena[key(mode,map,selectedDifficulty())]=best;
  persist();scheduleCloud(50,true)
 }
 function result(){
  if(s.drill!=null)return Lab.result();
  if(s.winter!=null)return Winter.result();
  const r=record(mode,map,selectedDifficulty()),win=s.phase==='won';
  show(win?name(mode)+' won!':'Try another defence','<h3>'+realms[map]+' · '+label(selectedDifficulty())+'</h3><div class="block row"><span>'+played()+' / '+rounds(mode)+' waves</span><span>'+size(s.kills)+' defeated</span><span class="gold">'+size(s.score)+' pts</span></div>'+
   '<p>'+(win?'Castle safe! Try a different map or difficulty.':s.bossRush?'Try a Ranger on Strong. Use Burst when the gold shield appears.':'Try placing a slowing hero at a crossing.')+'</p>'+
   (r?'<p class="small">Personal best · '+r.rounds+' waves · '+size(r.points)+' points</p>':'')+
   '<div class="flex">'+btn('redoShort','Play again','green')+btn('otherShort','Choose map')+btn('challenges','More Ways to Play')+btn('home','Home')+'</div>')
 }
 function pause(){
  if(s.drill!=null)return Lab.pause();
  show(name(mode),'<h3>'+realms[map]+' · '+label(selectedDifficulty())+'</h3><p>Leaving this battle ends the attempt. Your story will be right where you left it.</p><div class="flex">'+btn('close','Back to battle','green')+btn('redoShort','Restart')+btn(s.winter!=null?'winter':'challenges','Leave battle','red')+'</div>')
 }
 function records(){
  const rows=Object.entries(player.arena||{}).map(([id,r])=>{
   const [kind,m,d]=id.split('-');
   return '<div class="block row"><span>'+name(kind)+' · '+realms[m]+'<small>'+label(d)+' · '+r.rounds+' / '+rounds(kind)+' waves</small></span><b>'+size(r.points)+' pts</b>'+(r.won?icon('cup'):'')+'</div>'
  }).join('');
  show('Battle records','<p>Personal bests for Quick Battle, Free Play and Boss Rush</p><div class="shortRecords">'+(rows||'<p class="small">Finish your first battle to set a record.</p>')+'</div><div class="flex">'+btn('challenges','‹ More ways','green')+btn('home','Home')+'</div>')
 }
 function handle(a){
  switch(a){
   case 'pickPlay':case 'skirmish':case 'bossRush':select(a);break;
   case 'records':records();break;
   case 'redoShort':restart();break;
   case 'otherShort':select(mode,map,selectedDifficulty());break;
   default:return false
  }
  return true
 }
 return {configure,advance,name,result,restart,afterWave,pause,handle}
})();
if(typeof module!=='undefined')module.exports=Shorts;
