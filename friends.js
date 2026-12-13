// Group members can compare public hero stats. Snapshot links only carry scores.
const leagueViews={
 campaign:['Campaign','Win all 1,080 waves across Adventure, Epic and Legendary. Nightmare is a bonus.',['Waves','Story']],
 stars:['Stars','Collect stars at waves 10, 25 and 40 in all 96 challenges.',['Stars','Progress']],
 enemies:['Enemies','Count every enemy defeated across your adventures.',['Waves','Defeated']],
 mastery:['Mastery','Add up six hero levels and 12 weapon ranks.',['Best hero','Mastery']],
 endless:['Endless','Keep playing after wave 40. Your highest cleared wave counts.',['Top wave']],
 weekly:['Weekly','One challenge for everyone. The highest score this week wins.',['Wave','Points']],
 points:['Overall','Add your best scores across all 96 challenges.',['Waves','Points']],
 challenge:['Map scores','Compare best scores on the same map, mode and difficulty.',['Wave','Points']]
};
let leagueView='campaign';
function leagueTable(rows,profiles,category){
 const val=(v,max=1e12)=>Number.isSafeInteger(v)&&v>0?Math.min(v,max):0;
 const players=new Map();
 function entry(name){
  if(!Scores.validName(name))return;
  const key=name.toLowerCase();
  if(!players.has(key))players.set(key,{name,total:0,waves:0,kills:0,stars:0,story:0,crystals:0,endless:0,profile:null});
  return players.get(key);
 }
 for(const row of rows){
  const e=entry(row.name);if(!e)continue;
  const w=val(row.wave,9999);
  if(row.map<8&&row.difficulty===0){
   e.story+=Math.min(40,w);e.crystals+=Number(w>=40);
  }
  e.total+=val(row.score);e.waves+=w;e.kills+=val(row.kills);
  e.stars+=earned(w);
  if(w>40)e.endless=Math.max(e.endless,w);
  if(row.map===chapterId(filterMap,filterChapter)&&row.difficulty===filterMode)e.challenge=row;
 }
 for(const profile of profiles){
  const e=entry(profile?.name);
  if(e)e.profile=profile;
 }
 const leaders=[];
 const pct=(v,goal)=>v===goal?'100%':Math.floor(1000*v/goal)/10+'%';
 for(const e of players.values()){
  const p=e.profile;
  const levels=Array.from({length:6},(_,i)=>val(p?.levels?.[i],100));
  const gear=Array.from({length:12},(_,i)=>val(p?.gear?.[i],5));
  const stars=Math.max(val(p?.stars,288),e.stars);
  const crystals=Math.max(val(p?.crystals,8),e.crystals);
  const final=p?.won===1||p?.won===true;
  // Some shared profiles pre-date the group. Preserve their crystals even
  // when a best score for one of the original eight maps was never posted.
  const story=Math.max(val(p?.campaign,1080),final?360:Math.min(320,e.story+40*(crystals-e.crystals)));
  const top=Math.max(e.endless,val(p?.endless,9999));
  let score,tie=0,cols;
  switch(category){
   case 'campaign':
    score=story;tie=stars;cols=[story+' / 1,080',pct(story,1080)];break;
   case 'stars':
    score=stars;tie=story;cols=[stars+' / 288',pct(stars,288)];break;
   case 'enemies':
    if(!p)continue;
    score=val(p.defeated);tie=val(p.waves);cols=[size(tie),size(score)];break;
   case 'mastery':
    if(!p)continue;
    score=levels.concat(gear).reduce((sum,n)=>sum+n,0);
    tie=Math.max(...levels);cols=['Lv '+tie,score+' / 660'];break;
   case 'endless':
    if(top<=40)continue;
    score=top;cols=[size(score)];break;
   case 'weekly':
    if(!p||p.week!==currentWeek()||!val(p.weekScore))continue;
    score=val(p.weekScore);tie=val(p.weekWave,20);cols=[tie+' / 20',size(score)];break;
   case 'points':
    if(!e.total)continue;
    score=e.total;tie=e.waves;cols=[size(tie),size(score)];break;
   case 'challenge':
    if(!e.challenge)continue;
    score=val(e.challenge.score);tie=val(e.challenge.wave);cols=[size(tie),size(score)];break;
  }
  const avatar=val(p?.avatar,5);
  leaders.push({name:e.name,score,tie,cols,avatar,level:levels[avatar],profile:p})
 }
 return leaders.sort((a,b)=>b.score-a.score||b.tie-a.tie||a.name.localeCompare(b.name,'en'))
}
function updateBoard(){
 if(!dlg.open||!$('league'))return;
 const local=db.active?publicProfile():null;
 const entries=leagueTable(boardLive?liveRows:Scores.list(),boardLive?liveHeroes:local?[local]:[],leagueView);
 const [label,tip,headers]=leagueViews[leagueView];
 $('leagueTip').textContent=tip;
 $('leagueFilters').hidden=leagueView!=='challenge';
 for(const el of $('league').querySelectorAll('[data-ranking]')){
   const on=el.dataset.ranking===leagueView;
   el.classList.toggle('current',on);
   el.setAttribute('aria-pressed',String(on))
 }
 const holder=$('rows'),empty=boardLive&&netMsg==='Updating…'?'Looking for scores…':
   leagueView==='weekly'?'Finish a wave in this week’s challenge to join the board.':
   leagueView==='endless'?'Clear wave 41 to be the first here.':
   'No scores here yet. Finish a wave to set the first one!';
 const scroll=holder.scrollTop;
 function cell(r,i){
  const avatar=r.profile?'<canvas width="96" height="96" data-avatar="'+i+'" aria-hidden="true"></canvas>':'';
  const playerName='<span>'+r.name+'</span>';
  if(!r.profile)return '<span class="leagueLegacy">'+playerName+'</span>';
  return '<button class="leagueHero" data-compare="'+i+'" aria-label="See heroes for '+r.name+'">'+avatar+playerName+'<b>›</b></button>'
 }
 let place=0;
 holder.innerHTML=entries.length?'<table aria-label="'+label+'"><thead><tr><th>#</th><th>Player</th>'+headers.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+
 entries.map((r,i)=>{
  if(!i||r.score!==entries[i-1].score||r.tie!==entries[i-1].tie)place=i+1;
  const active=r.name.toLowerCase()===db.active.toLowerCase();
  return '<tr class="'+(active?'leagueMe':'')+'"><td><span class="leaguePlace medal'+(place<=3?place:0)+'">'+place+'</span></td><td>'+cell(r,i)+'</td>'+r.cols.map(x=>'<td>'+x+'</td>').join('')+'</tr>'
 }).join('')+'</tbody></table>':'<div class="leagueEmpty">'+icon('cup')+'<span>'+empty+'</span></div>';
 for(const c of holder.querySelectorAll('canvas[data-avatar]')){
   const r=entries[Number(c.dataset.avatar)];
   c.getContext('2d').drawImage(figure(r.avatar,0,'',0,r.level),0,0,96,96)
 }
 holder.scrollTop=scroll;
 holder.onclick=ev=>{
   const button=ev.target.closest('button[data-compare]');if(!button)return;
   const r=entries[Number(button.dataset.compare)];if(!r?.profile)return;
   sound();collection(boardLive?r.profile:null)
 };
 $('status').textContent=boardLive?netMsg:'This browser and added score links';
 $('leagueNote').textContent=boardLive?'Tap a hero to compare. Anyone with the group link can join and see hero levels and scores.':'Share a snapshot of the top 54 scores.'+(Scores.live?' For live hero comparisons, choose Friends.':'');
}
function board(live=!!Scores.room()){
 boardLive=!!live;
 const previous=$('league')||$('kcRoot');
 if(!previous)leagueView='campaign';
 overall=leagueView==='points';
 if(!(filterMap>=0&&filterMap<8))filterMap=0;
 if(!(filterChapter>=0&&filterChapter<4))filterChapter=0;
 if(!(filterMode>=0&&filterMode<3))filterMode=0;
 const picker=(items,k,n)=>'<select aria-label="'+k+'" id="'+k+'">'+items.map((x,i)=>'<option '+(i===n?'selected':'')+' value="'+i+'">'+x+'</option>').join('')+'</select>';
 const tabs=Object.entries(leagueViews).map(([key,[label]])=>'<button class="tab" data-ranking="'+key+'">'+label+'</button>').join('');
 show('Leaderboard','<div id="league">'+
 '<div class="leagueSources">'+btn('local','This device',live?'blue':'green')+(Scores.live?btn('friends','Friends',live?'green':'blue'):'')+'</div>'+
 '<div class="leagueTabs choices">'+tabs+'</div><p id="leagueTip"></p>'+
 '<div id="leagueFilters" hidden>'+picker(chapters.slice(0,4),'chapter',filterChapter)+picker(realms.slice(0,8),'realm',filterMap)+picker(modes.slice(0,3),'difficulty',filterMode)+'</div>'+
 '<div id="rows"></div><div class="leagueFoot"><span id="status" role="status"></span>'+(live?btn('leave','Leave group','text'):'')+'</div>'+
 '<div class="leagueButtons"><button class="blue" id="leagueHome">‹ Home</button>'+(live?btn('invite','Copy group link','green')+btn('refresh','Refresh'):btn('share','Share scores','green')+btn('paste','Add scores'))+'</div>'+
 (globalThis.TEAM_ENDPOINT?btn('clubBoard','Team leaderboard ›','text teamScoreLink'):'')+'<div id="copy"></div><p id="leagueNote"></p></div>','wide friends');
 $('leagueHome').onclick=()=>home();
 $('league').querySelector('.leagueTabs').onclick=e=>{
   const key=e.target.closest('button')?.dataset.ranking;if(!Object.hasOwn(leagueViews,key))return;
   leagueView=key;overall=key==='points';$('rows').scrollTop=0;sound();updateBoard()
 };
 $('chapter').onchange=e=>{filterChapter=+e.target.value;updateBoard()};
 $('realm').onchange=e=>{filterMap=+e.target.value;updateBoard()};
 $('difficulty').onchange=e=>{filterMode=+e.target.value;updateBoard()};
 if(live)syncBoard();else updateBoard()
}

// Only merge cards already present on the friends board. The second service
// sees neither the room link, the nickname nor the original write secret.
async function syncJourneys(profiles,card){
 const room=Scores.room();
 if(!room||!profiles.length)return profiles;
 const hash=async text=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',
  new TextEncoder().encode('Blockguard journey v1|'+room+'|'+text))),b=>b.toString(16).padStart(2,'0')).join('');
 const group=await hash('group');
 const ids=await Promise.all(profiles.map(p=>hash('name|'+p.name.toLowerCase())));
 const input={group};
 if(card&&db.active===card.name&&room===Scores.room()){
  const i=profiles.findIndex(p=>p.name.toLowerCase()===card.name.toLowerCase());
  if(i>=0)input.card={id:ids[i],proof:await hash('writer|'+Scores.identity(card.name).secret),
   campaign:card.campaign,nightmare:card.nightmare,levels:card.levels}
 }
 const extra=await TeamShelf.query('campaign',input);
 if(!Array.isArray(extra)||room!==Scores.room())throw Error();
 return profiles.map((p,i)=>{
  const stats=extra.find(v=>v.id===ids[i]);
  if(!stats)return p;
  return {...p,campaign:stats.campaign,nightmare:stats.nightmare,levels:p.levels.map((n,j)=>Math.max(n,stats.levels[j]))}
 })
}
