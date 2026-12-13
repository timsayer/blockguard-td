// Short solo battles borrow the profile's existing mastery. No run, gold,
// XP or campaign credit from these modes can leak into a persistent board.
const Shorts=(()=>{
 const name=kind=>kind==='bossRush'?'Boss Rush':'Skirmish';
 const key=(kind,m,d)=>kind+'-'+m+'-'+d;
 const record=(kind,m,d)=>player.arena?.[key(kind,m,d)];
 const rounds=kind=>kind==='bossRush'?8:10;
 const played=()=>mode==='bossRush'?Math.floor((s.wave-Number(s.phase==='lost'))/5):s.wave-Number(s.phase==='lost');
 function rules(kind,d){
  const boss=kind==='bossRush';
  return {wave:boss?4:0,coins:(boss?[700,650,600]:[300,270,240])[d],lives:(boss?[25,18,10]:[15,12,8])[d]}
 }
 function configure(run,kind,d){
  Object.assign(run,rules(kind,d));run.maxLives=run.lives;
  if(kind==='skirmish')run.skirmish=true;else run.bossRush=true
 }
 function advance(run,kind){
  if(kind==='bossRush'){run.wave+=4;run.coins+=550+30*run.wave}
 }
 function select(kind,m=0,d=0){
  if(shortGame()){resetPractice();atHome=true}
  const boss=kind==='bossRush',r=record(kind,m,d),setup=rules(kind,d);
  const list=realms.map((v,i)=>'<option value="'+i+'" '+(m===i?'selected':'')+'>'+v+'</option>').join('');
  const tabs=modes.map((v,i)=>btn('shortDiff'+i,v,'tab '+(d===i?'current':''))).join('');
  const pic=boss?Cinema.boss(m):figure('titan');
  show(name(kind),'<div class="rushCover"><img src="'+miniature(m)+'" alt=""><img src="'+pic.toDataURL()+'" alt=""><b>'+realms[m]+'</b></div>'+
   '<p>'+(boss?'Jump straight to every fifth wave. Beat all eight to win. Your final rival is '+Cinema.names[m]+'.':'Defend for ten waves. Watch out for the Titan on wave ten!')+'</p>'+
   '<div class="rushUI"><select id="quickMap" aria-label="Choose map">'+list+'</select><div class="choices">'+tabs+'</div></div>'+
   '<div class="row rushBest"><span>'+icon('heart')+setup.lives+' lives</span><span>'+cash(setup.coins)+'</span><span>'+(r?'Best · '+r.rounds+'/'+rounds(kind)+' · '+size(r.points)+' pts':'No score yet')+'</span></div>'+
   '<p class="small">Bring your hero levels and weapon ranks. Only your best result is saved. Finish in one sitting.</p>'+
   '<div class="flex">'+btn('challenges','‹ Challenges')+btn('launchShort','Play '+name(kind),'green')+'</div>','rushPanel');
  $('quickMap').onchange=e=>select(kind,+e.target.value,d);
  dlg.querySelectorAll('[data-do^="shortDiff"]').forEach((el,i)=>el.onclick=()=>select(kind,m,i));
  dlg.querySelector('[data-do="launchShort"]').onclick=()=>requirePlayer(()=>start(kind,m,d))
 }
 function start(kind,m,d){
  const boss=kind==='bossRush';
  if(!transient())save();
  mode=kind;enterGame();load(m,d,true,0);
  configure(s,kind,d);shop();hud();
  if(!db['scene'+kind]){
   db['scene'+kind]=true;persist();
   Cinema.play(kind,m,()=>toast(boss?'Boss 1 of 8 · Build your defence':'Ten waves · Watch for the Titan!'))
  }
 }
 function restart(){start(mode,map,level)}
 function afterWave(run){
  if(run.phase==='build')return advance(run,mode);
  const old=record(mode,map,level),best={rounds:played(),points:run.score,won:run.phase==='won'};
  if(old&&(old.rounds>best.rounds||old.rounds===best.rounds&&old.points>=best.points))return;
  player.arena??={};player.arena[key(mode,map,level)]=best;
  persist();scheduleCloud(50,true)
 }
 function result(){
  const r=record(mode,map,level),win=s.phase==='won';
  show(win?name(mode)+' won!':'Try another defence','<h3>'+realms[map]+' · '+modes[level]+'</h3><div class="block row"><span>'+played()+' / '+rounds(mode)+' waves</span><span>'+size(s.kills)+' defeated</span><span class="gold">'+size(s.score)+' pts</span></div>'+
   '<p>'+(win?'Castle safe! Try a different map or difficulty.':'Try placing a slowing hero at a crossing.')+'</p>'+
   (r?'<p class="small">Personal best · '+r.rounds+' waves · '+size(r.points)+' points</p>':'')+
   '<div class="flex">'+btn('redoShort','Play again','green')+btn('otherShort','Choose map')+btn('challenges','Challenges')+btn('home','Home')+'</div>')
 }
 function pause(){
  show(name(mode),'<h3>'+realms[map]+' · '+modes[level]+'</h3><p>Leaving this battle ends the attempt. Your campaign will be right where you left it.</p><div class="flex">'+btn('close','Back to battle','green')+btn('redoShort','Restart')+btn('challenges','Leave battle','red')+'</div>')
 }
 function records(){
  const rows=Object.entries(player.arena||{}).map(([id,r])=>{
   const [kind,m,d]=id.split('-');
   return '<div class="block row"><span>'+name(kind)+' · '+realms[m]+'<small>'+modes[d]+' · '+r.rounds+' / '+rounds(kind)+' waves</small></span><b>'+size(r.points)+' pts</b>'+(r.won?icon('cup'):'')+'</div>'
  }).join('');
  show('Battle records','<p>Personal bests for Skirmish and Boss Rush</p><div class="shortRecords">'+(rows||'<p class="small">Finish your first short battle to set a record.</p>')+'</div><div class="flex">'+btn('challenges','‹ Challenges','green')+btn('home','Home')+'</div>')
 }
 function handle(a){
  switch(a){
   case 'skirmish':case 'bossRush':select(a);break;
   case 'records':records();break;
   case 'redoShort':restart();break;
   case 'otherShort':select(mode,map,level);break;
   default:return false
  }
  return true
 }
 return {configure,advance,name,result,restart,afterWave,pause,handle}
})();
if(typeof module!=='undefined')module.exports=Shorts;
