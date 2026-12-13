// The five battles borrow quick-battle rules. They never replace a saved run.
const Winter=(()=>{
 const trail=[
  ['The missing sleigh',1,0,0,420,18,'Find the runners in Frostfall.','Snow cub portrait'],
  ['Midnight dash',0,1,0,460,15,'Catch a convoy of racing Dashers.','Holly hat'],
  ['The iron parcels',5,2,0,450,12,'Break through the shields at Moss Temple.','Holly owl and Frosted pine frame'],
  ['No lights left',6,3,1,480,10,'Defend the marsh against jumping Wisps.','Snowball sling for all six heroes'],
  ['The last bell',7,1,2,520,5,'Five lives. Stop the rush at Clockwork Keep!','Star drake and Star crown']
 ];
 function day(now=new Date()){
  const m=now.getUTCMonth(),d=now.getUTCDate();
  return m===11?d:m===0&&d<=6?31+d:0
 }
 const won=i=>!!((player.winter||0)&1<<i);
 const open=i=>i>=0&&i<5&&day()>=1+i*3&&(i===0||won(i-1));
 function showTrail(){
  if(shortGame()){resetPractice();atHome=true}
  show('Christmas trail','<div class="cxSnow"><h3>Five bells of Frostfall</h3><p>The King stole the bells that guide the sleigh home. Win ten waves at each stop. Keep your prizes all year.</p></div>'+
   '<p class="small">Every 1 Dec – 6 Jan UTC · '+trail.filter((_,i)=>won(i)).length+' / 5 bells · One sitting per battle. Your story stays safe.</p>'+
   '<div class="cxList">'+trail.map(([name,map,style,d,gold,hp,story,prize],i)=>
    '<button data-winter="'+i+'" '+(open(i)?'':'disabled')+'><b>'+(won(i)?'✓ ':'')+(i+1)+' · '+name+'</b><small>'+story+' '+hp+' lives · '+gold+' gold</small><span>'+prize+'</span><strong>'+
    (open(i)?won(i)?'Replay':'Play':day()>=1+i*3?'Win '+i:'Opens '+(1+i*3)+' Dec')+'</strong></button>').join('')+'</div>'+
   '<div class="flex">'+btn('challenges','More ways')+btn('forge','Relic forge')+btn('pickAvatar','Wardrobe')+'</div>','wide chron');
  dlg.querySelectorAll('[data-winter]').forEach(b=>b.onclick=()=>requirePlayer(()=>start(+b.dataset.winter)))
 }
 function start(i){
  if(!open(i))return showTrail();
  const [name,m,style,d,coins,lives]=trail[i];
  if(!transient())save();
  mode='skirmish';enterGame();load(m,d,true,style);
  Object.assign(s,{winter:i,skirmish:true,coins,lives,maxLives:lives});
  $('mission').textContent='Bell '+(i+1)+' / 5';shop();hud();toast(name)
 }
 function complete(){
  if(s.phase!=='won'||won(s.winter))return;
  player.winter=(player.winter||0)|(1<<s.winter);persist();scheduleCloud(100,true)
 }
 function result(){
  const i=s.winter,win=s.phase==='won';
  show(win?'Bell '+(i+1)+' recovered!':'The sleigh needs you','<div class="cxSnow"><h3>'+trail[i][0]+'</h3><p>'+(win?'✓ '+trail[i][7]:'Try placing Frost near a bend. Slow the first pack, then hit the crowd with Boom.')+'</p></div><div class="flex">'+
   btn('redoShort','Retry')+btn('winter',win&&i<4?'Next bell':'Trail','green')+btn('home','Home')+'</div>')
 }
 function snow(c,time){
  c.fillStyle='#ffffffbf';
  for(let i=0;i<85;i++)c.fillRect((i*107+time*17)%960,(i*79+time*(35+i%29))%600,3+i%3,3+i%3)
 }
 return {won,day,showTrail,start,complete,result,snow,trail}
})();
if(typeof module!=='undefined')module.exports=Winter;
