// Each chapter has eight boards. Keep the original Classic save keys intact.
const chapters=['Classic','Rush','Siege','Eclipse'];
const chapterTips=[
 'Learn the bends and beat a boss every five waves.',
 'Stop fast packs and sprinting Dashers. Try Frost and Fireflies.',
 'Break armoured convoys and fight two bosses from wave 10.',
 'Face elite packs and Titans. Combine support and heavy damage.'
];
const terrainTips=[
 'Ember can cover both sides of the first bend.',
 'Cover the middle of the spiral to catch enemies twice.',
 'The route is short. Try Frost near the steep climb.',
 'Aim across the two loops. Each crossing gives you another shot.',
 'Build around the central X to catch packs going both ways.',
 'Put Boom inside the square to hit the crossing crowds.',
 'Watch both diagonals. Wisps can skip past a lone defender.',
 'Cover the inner loops before guarding the last bend.'
];
const chapterId=(m,h)=>m+8*h;
const slot=(m,d,h)=>h===4?'weekly':m===8?'fortress':chapterId(m,h)+':'+d;
const slotNow=()=>mode==='story'?storySlot(map,trial):slot(map,level,chapter);
const earned=w=>Number(w>=10)+Number(w>=25)+Number(w>=40);
// Keep stars across replays, even if a shorter run scores more points.
function bestWave(key){return Math.max(player.clears?.[key]||0,player.bests[key]?.wave||0)}
function progress(){
 const waves=Object.keys(player.bests).map(bestWave);
 return {cleared:waves.filter(w=>w>=40).length,stars:waves.reduce((n,w)=>n+earned(w),0)}
}
function milestoneStrip(){
 const {cleared,stars}=progress();
 return '<div class="journey"><span>'+icon('flag')+cleared+' / 96 cleared</span>'+bar(cleared/96)+'<span>'+icon('star')+stars+' / 288</span></div>'
}
let chosenMap,chosenMode,chosenChapter;
const miniatures=[];
function miniature(i){
 if(!miniatures[i]){
  const b=document.createElement('canvas');b.width=384;b.height=240;
  const c=b.getContext('2d');c.scale(.4,.4);drawTerrain(c,i,paths[i]);
  miniatures[i]=b.toDataURL('image/jpeg',.9)
 }
 return miniatures[i]
}
function maps(m=map,d=level,h=chapter){
 chosenMap=m;chosenMode=d;chosenChapter=h;
 const old=player.runs[slot(m,d,h)];
 const next=old&&old.phase!=='lost'&&(old.towers.length||old.wave);
 const tabs=chapters.map((name,i)=>btn('chapter'+i,name,h===i?'tab current':'tab')).join('');
 const cards=realms.slice(0,8).map((name,i)=>{
  let key=slot(i,d,h),run=player.runs[key],best=bestWave(key);
  const status=!freeOpen(i,d,h)?'Locked':run?.phase==='wave'?'Wave '+run.wave:run?.phase==='lost'?'Retry':run?.phase==='won'?'Cleared':run?.wave?'Wave '+(run.wave+1):'Play';
  const stars=[10,25,40].map(n=>'<i class="'+(best>=n?'lit':'')+'">'+icon('star')+'</i>').join('');
  return btn('map'+i,'<div class="view"><img src="'+miniature(i)+'" alt=""><b>'+(i+1)+'</b></div><div>'+name+'</div><div class="row progress"><span>'+status+'</span><div class="medals">'+stars+'</div></div>',i===m?'picked':'')
 }).join('');
 const diff=modes.map((x,i)=>btn('mode'+i,x,'tab '+(d===i?'current':''))).join('');
 show('Map Challenges','<section class="atlas">'+milestoneStrip()+'<div class="choices">'+tabs+'</div><p class="tip">'+chapterTips[h]+'</p><div class="maps">'+cards+'</div>'+
 '<div class="levelrow"><div class="choices">'+diff+'</div><div class="flex">'+(next?btn('load','Continue','green'):'')+(freeOpen(m,d,h)?btn('restart',next?(old.phase==='won'?'Replay':'Restart'):'Play '+realms[m],next?'blue':'green'):btn('restart','See how to unlock','blue'))+'</div></div>'+
 '<div class="advice">'+[25,18,10][d]+' lives · '+terrainTips[m]+'</div><div class="row">'+btn('challenges','‹ More ways','text')+'<small>Earn XP and stars · Best scores count</small></div></section>','wide');
}
function nextChallenge(){
 for(let i=1;i<=96;i++){
  const id=(map+chapter*8+level*32+i)%96;
  const m=id%8,d=Math.floor(id/32),h=Math.floor(id/8)%4;
  if(freeOpen(m,d,h)&&bestWave(slot(m,d,h))<40)return maps(m,d,h);
 }
 maps(0,0,0)
}
const gearRankThresholds=[0,10,35,80,150,250];
function gearInfo(i,k){
 const waves=player.training?.[i+k]||0;
 const rank=gearRankThresholds.filter(n=>waves>=n).length-1;
 return {rank,waves,goal:gearRankThresholds[rank+1]}
}
function train(){
 player.training??={};
 const equipped=new Set();
 for(const t of s.towers)if(t.c||t.d)equipped.add(t.type+(t.c?'c':'d'));
 const news=[];
 for(const id of equipped){
  const n=player.training[id]=(player.training[id]||0)+1;
  if(gearRankThresholds.includes(n))news.push(TD.weapons[+id[0]][id[1]==='c'?0:1]+' rank '+gearRankThresholds.indexOf(n))
 }
 return news
}
const gearIconCache={};
function portrait(i,k='',tier=0){
 if(!k)return portraits[i];
 let id=i+k+tier;
 return gearIconCache[id]??=figure(i,0,k,tier,transient()&&!shortGame()||chapter===4?0:rank(player.xp[i])).toDataURL()
}
function weaponBook(i,previewOnly=false){
 const t=previewOnly?null:selected;
 if(!previewOnly&&(!t||t.type!==i))return;
 const content=['c','d'].map((k,n)=>{
  const tier=t?.[k]||0,locked=!!t?.[n?'c':'d'],info=s.drill!=null?{rank:0}:mode==='team'?Team.gearInfo(i,k):gearInfo(i,k);
  let list='',next;
  for(let l=0;l<5;l++){
   const item=TD.next({type:i,a:0,b:0,c:0,d:0,[k]:l},k);
   if(l===tier)next=item;
   list+='<div class="perk '+(tier>l?'bought':tier===l&&!locked?'upcoming':'')+'"><b>'+(tier>l?'✓':l+1)+'</b><div><h3>'+item.name+'</h3><small>'+item.desc+'</small></div></div>'
  }
  const cost=next&&next.cost;
  const action=previewOnly?'':locked?'<div class="locked">Use another '+heroes[i]+'</div>':tier===5?'<div class="locked gold">Fully upgraded</div>':
  '<button class="green" data-do="gear'+k+'" '+(s.coins<cost?'disabled':'')+'>'+(tier?'Upgrade to '+(tier+1):'Equip')+' '+cash(cost)+'</button>';
  return '<article class="branch '+(locked?'other':'')+'"><div class="weaponTitle"><img src="'+portrait(i,k,5)+'" alt=""><div>'+TD.weapons[i][n]+'<small>Mastery '+info.rank+'/5</small></div></div>'+list+action+'</article>'
 }).join('');
 show(heroes[i]+' · Weapons','<div class="armoury">'+(s.drill==null&&mode!=='team'&&chapter!==4&&(!transient()||shortGame())?'<small>Relic · '+Captain.weapon(i,Captain.armed(i))+' · Choose in My Kingdom</small>':'')+'<div class="row"><span>'+(previewOnly?'Compare both paths.':'Pick one path per hero. Place a second hero for both.')+'</span>'+(previewOnly?btn('mastery','Back','text'):cash(s.coins))+'</div><div class="branches">'+content+'</div><p class="small">'+(mode==='team'?Team.savedCampaign()?'Ranks belong to this team. ':'Quick matches do not train weapons. ':transient()||chapter===4?'Only Story Mode, Survival and Map Challenges train weapons. ':'')+'Each path earns a permanent rank after 10, 35, 80, 150 and 250 waves. Each rank gives 2% extra damage when equipped. Duplicate heroes count once per wave.</p></div>','wide')
}
function equip(k){
 if(!selected||!TD.upgrade(s,selected,k))return;
 Captain.fit(selected);
 selected.gearBonus=s.drill!=null||transient()&&!shortGame()||chapter===4?0:gearInfo(selected.type,k).rank;
 sound(960,.2);closePanel();shop();save();
 toast(TD.weapons[selected.type][k==='c'?0:1]+' · Tier '+selected[k])
}
function mastery(){
 show('Hero mastery','<div class="roster">'+heroes.map((h,i)=>{
  const xp=player.xp[i],n=rank(xp);
  return '<article class="block"><div class="flex"><img class="mini" src="'+portraits[i]+'" alt=""><div><div class="row"><h3>'+h+'</h3>Rank '+n+'/100</div><div class="small">'+size(xp)+(n<100?' / '+size(threshold(n+1)):'')+' XP · '+Captain.ribbon(xp)+'</div>'+bar(n===100?1:(xp-threshold(n))/(threshold(n+1)-threshold(n)))+'</div></div>'+
  ['c','d'].map((k,j)=>{const a=gearInfo(i,k);return '<div class="row training"><span>'+TD.weapons[i][j]+' · '+a.rank+'/5</span><span>'+(a.goal?a.waves+'/'+a.goal+' waves':'Max')+'</span></div>'}).join('')+
  btn('inspect'+i,'View weapons ›','text')+'</article>'
 }).join('')+'</div><p class="small">Each hero type earns 5 XP per wave defended, 1 per enemy defeated and 10 per boss. Epic gives 1.5× XP and Legendary gives 2.25× XP. Each rank adds 1% damage to new games. Equipped weapons level up separately.</p>','wide')
}
function guide(){
 const info={
  grunt:'Marches straight to the castle.',swift:'Runs fast. Try Frost near a bend.',tank:'Heavy armour. Try Ranger.',
  shield:'Ranger and Venom ignore the shield.',healer:'Restores health nearby. Stop it with Spore bell.',
  dasher:'Sprints in bursts. Slow it before the last bend.',ward:'Protects nearby monsters. Hit the guard first.',
  wisp:'Jumps forward when hurt. Leave a second line of defence.',
  boss:'Costs 5 lives. Switch your aim to strong.',titan:'Costs 6 lives. Speeds up at half health. Save Burst for the final stretch.'
 };
 const n=s.wave+Number(s.phase==='build'),w=TD.preview(n,s);
 const entries=Object.entries(info).sort(([a],[b])=>Number(w.kinds.includes(b))-Number(w.kinds.includes(a)));
 show('Wave '+n+' · '+w.count+' enemies',(w.sovereign!=null?'<div class="flex block"><img class="mini" src="'+Cinema.boss(w.sovereign).toDataURL()+'"><div><h3>'+Cinema.names[w.sovereign]+'</h3>'+TD.bossTips[w.sovereign]+'</div></div>':'')+'<div class="enemies">'+entries.map(([k,v])=>'<div class="flex block"><img class="mini" alt="" src="'+figure(k).toDataURL()+'"><div><h3>'+k[0].toUpperCase()+k.slice(1)+(w.kinds.includes(k)?' • This wave':'')+'</h3>'+v+'</div></div>').join('')+'</div>'+btn('close','Got it','green'),'wide')
}
