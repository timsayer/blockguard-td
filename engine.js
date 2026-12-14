/* Tower defence simulation. No DOM, clock, storage or random dependencies. */
(() => {
  'use strict';
  const types = [
    {cost:75,  range:132, damage:8,  rate:2.4},
    {cost:100, range:144, damage:10, rate:1.2},
    {cost:130, range:138, damage:24, rate:0.76},
    {cost:165, range:152, damage:12, rate:1.25},
    {cost:180, range:224, damage:40, rate:0.68},
    {cost:145, range:152, damage:9,  rate:1.55}
  ];
  const cooldown = 45;
  const power = [1,1.6,2.6,4.4,7.8,14];
  const speed = [1,1.14,1.4,1.55,2,2.55];
  const reach = [1,1.17,1.17,1.25,1.35,1.38];
  const prices = [60,120,220,420,800];
  const main = [
    ['Quick spark','Hot streak','Critical hit','Wildfire','Supernova'],
    ['Cold snap','Deep chill','Ice lock','Whiteout','Permafrost'],
    ['Boom','Big bang','Shockwave','Eruption','Volcano'],
    ['Static','High voltage','Arc surge','Thunder','Tempest'],
    ['True aim','Keen eye','Giant slayer','Eagle eye','Titan slayer'],
    ['Sting','Toxic touch','Corrosion','Nightshade','Blight']
  ];
  const powers = [
    ['Every 4th hit deals double damage','Double damage every other hit'],
    ['Freeze for 0.6s every 3rd hit','Freeze for 1.2s every 3rd hit'],
    ['Blast radius grows to 80','Blast radius grows to 108'],
    ['Chain to 4 targets','Chain to 6 targets'],
    ['+50% damage to tanks and bosses','Double damage to tanks and bosses'],
    ['Poison lasts 4s','Poison lasts 6s']
  ];
  const skills = [
    ['Twin spark','Also hits a second target','Triple spark','Hits up to 3 targets'],
    ['Frost ring','Chill enemies within 70','Glacier','Chill enemies within 110'],
    ['Aftershock','Briefly stuns enemies on impact','Quake','Stuns for longer on impact'],
    ['Long arc','Lightning jumps further','Storm net','Longer jumps and a brief stun'],
    ['Through shot','Pierce up to 4 enemies','Beam','Pierce up to 7 enemies'],
    ['Spore cloud','Spread poison within 56','Plague','Spread poison within 90']
  ];
  // Weapon paths are alternatives per placed hero. A second copy of the hero
  // can specialise differently. Power and skill remain available to both.
  const arsenal = [
    [
      [['Sun lance','+30% to your first target'],['Long ray','+25 range'],['Heat pulse','+65% to your first target'],['Bright flare','Fire 20% faster'],['Solar focus','Double damage to your first target']],
      [['Fireflies','Hit 1 extra target'],['Glow trail','+18 range'],['Spark swarm','Hit 2 extra targets'],['Lantern dance','Fire 15% faster'],['Fire festival','Each hit splashes 30% damage nearby']]
    ],[
      [['Ice shard','+40% against chilled enemies'],['Glacial tip','+20 range'],['Crystal crack','Chilled enemies take 15% more from allies'],['Brittle ice','+80% against chilled enemies'],['Shatter','Double damage on a frozen target']],
      [['Snow globe','Chill lasts 2.5 seconds'],['Deep snow','Stronger slow'],['Snowdrift','+40 chill radius'],['Polar wind','Fire 25% faster'],['Winter night','Freeze the whole blast every 4 hits']]
    ],[
      [['Magma core','+45% to the centre target'],['Ash cloud','+22 range'],['Lava strike','Double damage to the centre target'],['Molten heart','Fire 20% faster'],['Mountain breaker','+70% against heavy enemies']],
      [['Star shower','+25 blast radius'],['Sky reach','+20 range'],['Twin comets','Extra blast for 40% damage'],['Meteor storm','Extra blast hits for 70%'],['Falling skies','Two extra blasts for 70% each']]
    ],[
      [['Thunder rod','+30% damage on first jump target'],['Sky charge','Fire 15% faster'],['Overload','Every third bolt deals +60% damage'],['Arc forge','+26 range'],['Thunderclap','Every other bolt deals double damage']],
      [['Storm beacon','Nearby allies fire 8% faster'],['Signal boost','Boost radius grows to 190'],['Power grid','Nearby allies fire 15% faster'],['Sky network','Boost radius grows to 245'],['Storm chorus','Nearby allies fire 30% faster']]
    ],[
      [['Hawk eye','+42 range'],['Weak spot','+30% to enemies over half health'],['Eagle crest','+84 range'],['Royal hunt','+50% against heavy enemies'],['Horizon','Can target the whole map']],
      [['Wind harp','Wider piercing shots'],['Quick string','Fire 20% faster'],['Wind fan','Pierce 3 extra enemies'],['Gale force','Shots cover a wide arc'],['Echo string','Second shot hits up to 4 extra targets']]
    ],[
      [['Viper fang','Poison deals 30% more damage'],['Long fang','+25 range'],['Bloodroot','Poison deals 70% more damage'],['Last bite','Poison lasts 2 seconds longer'],['Viper king','Double poison against heavy enemies']],
      [['Spore bell','Poison prevents healing'],['Wild bloom','+25 cloud radius'],['Briar web','Poisoned enemies move 15% slower'],['Spore tide','+50 cloud radius'],['Thorn crown','Poisoned enemies take 25% more damage']]
    ]
  ];
  const weapons=arsenal.map(pair=>pair.map(path=>path[0][0]));
  const weaponCosts=[85,140,235,415,710];
  const boss=e=>e.kind==='boss'||e.kind==='titan';
  const heavy=e=>boss(e)||e.kind==='tank'||e.kind==='shield'||e.kind==='ward';
  const beaconReach=t=>t.d>=4?245:t.d>=2?190:135;
  const dist2 = (p,q) => (p.x-q.x)**2+(p.y-q.y)**2;
  function create(path, difficulty=0, mastery=[], map=0, chapter=0) {
    // The weekly challenge gives every player the same starting resources.
    if(chapter===4){difficulty=1;mastery=[]}
    const lengths = [0];
    for(let i=1;i<path.length;i++) {
      lengths.push(lengths[i-1]+Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]));
    }
    const lives = [25,18,10][difficulty];
    return {
      path, lengths, difficulty, map, chapter,
      mastery:types.map((_,i)=>Math.min(100,Math.max(0,mastery[i]||0))),
      coins:[240,220,195][difficulty], lives, maxLives:lives,
      wave:0,phase:'build',score:0,kills:0,time:0,cooldown:0,
      towers:[],enemies:[],effects:[],xp:types.map(()=>0),
      serial:0,queue:[],spawnIn:0,spawnGap:0
    };
  }
  // The story tiers are independent of the old map/chapter difficulty.
  // Apply only to a fresh board. All subsequent rules derive from its tier.
  const healthScale=[1,1.5,2.25,2.75], pace=[1,1.1,1.25,1.3], income=[100,95,90,85];
  function applyTrial(s,tier,seed=0){
    if(![1,2,3].includes(tier)||s.trial||s.chapter||s.difficulty||s.wave||s.towers.length)return s;
    s.trial=tier;s.trialSeed=seed>>>0;s.trialChange=0;
    s.coins=240*income[tier]/100;
    s.lives=s.maxLives=[25,18,10,1][tier];
    return s;
  }
  // Keep hundredths of a coin across kills. Rounding small bounties one by
  // one would erase the distinction between the three advanced campaigns.
  function earn(s,gold){
    if(!s.trial){s.coins+=gold;return}
    const value=gold*income[s.trial]+s.trialChange;
    s.coins+=Math.floor(value/100);s.trialChange=value%100;
  }
  // A pure, stateless draw. Previews, saves and co-op cannot reroll a wave.
  function omen(s,w){
    if(s?.trial!==3||w<6)return -1;
    let x=s.trialSeed^Math.imul(s.map+1,0x9e3779b9)^Math.imul(w,0x85ebca6b);
    x=Math.imul(x^(x>>>16),0x7feb352d);
    x=Math.imul(x^(x>>>15),0x846ca68b);
    return ((x^(x>>>16))>>>0)%5;
  }
  const signs=['Gale · Faster enemies','Iron march · Shield wall','Bloom · Healer packs',
    'Eclipse · Longer blinks','Ambush · Dasher packs'];
  const raids=[null,['shield','tank'],['healer','tank'],['wisp','swift'],['dasher','swift']];
  const modifier=(s,w)=>s?.trial===3&&w<6?'Calm · Chaos starts on wave 6':signs[omen(s,w)]||'';
  function stats(t) {
    const u = types[t.type],c=t.c||0,d=t.d||0;
    const lab=t.studies||0;
    const extra=[c>=2?25:d>=2?18:0,c>=2?20:0,c>=2?22:d>=2?20:0,c>=4?26:0,
      c>=5?1200:c>=3?84:c?42:0,c>=2?25:0][t.type];
    const haste=[c>=4?1.2:d>=4?1.15:1,d>=4?1.25:1,c>=4?1.2:1,c>=2?1.15:1,d>=2?1.2:1,1][t.type];
    return {
      damage: Math.round(u.damage*power[t.a]*(1+(t.mastery||0)/100)*(1+(t.weekly?0:t.gearBonus||0)*.02)*100)/100,
      range: Math.round(u.range*reach[t.b])+extra+(t.type===2&&(lab&8)||t.type===4&&(lab&64)?12:0),
      rate: Math.round(u.rate*speed[t.b]*haste*((t.type===0&&(lab&1)||t.type===3&&(lab&16))?1.05:1)*100)/100
    };
  }
  function next(t,track) {
    const i=t[track]||0, n=t.type;
    if(i>=5)return null;
    if(track==='c'||track==='d'){
      if(t[track==='c'?'d':'c'])return null;
      const [name,desc]=arsenal[n][track==='c'?0:1][i];
      return {name,desc,cost:weaponCosts[i]};
    }
    if(track!=='a' && track!=='b')return null;
    const cost=Math.round(prices[i]*(0.8+types[n].cost/375)/5)*5;
    const after=stats({...t,[track]:i+1});
    if(track==='a') {
      const detail = i===2 ? powers[n][0] : i===4 ? powers[n][1] : '';
      return {cost,name:main[n][i],desc:after.damage+' damage'+(detail?' · '+detail:'')};
    }
    const skill=skills[n];
    const name=['Far sight','Quick charge',skill[0],'Overdrive',skill[2]][i];
    const desc=i===2?skill[1]:i===4?skill[3]:after.range+' range';
    return {cost,name,desc:desc+' · '+after.rate+' hits/s'};
  }
  function canPlace(s,x,y) {
    if(!(x>=40&&x<=920&&y>=60&&y<=540))return false;
    if(s.towers.some(t=>dist2(t,{x,y})<66**2))return false;
    for(let i=1;i<s.path.length;i++){
      const [ax,ay]=s.path[i-1], [bx,by]=s.path[i];
      const dx=bx-ax,dy=by-ay;
      const k=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1)));
      if((x-ax-k*dx)**2+(y-ay-k*dy)**2<50**2)return false;
    }
    return true;
  }
  // Prices and patrols are fixed when a solo story run starts. Older
  // checkpoints and other modes retain their original economy.
  const fares=[60,95,135,170,220,120];
  const price=(s,i)=>s?.journey21?fares[i]:types[i]?.cost;
  const ambush=(s,w)=>!!(s.journey21&&[9,14,19,24,29,34,39].includes(w));
  function place(s,type,x,y) {
    const u=types[type];
    if(s.phase==='lost'||!Number.isInteger(type)||!u||s.coins<price(s,type)||!canPlace(s,x,y))return null;
    const tower={id:++s.serial,type,x,y,a:0,b:0,c:0,d:0,angle:0,cost:price(s,type),kills:0,damage:0,
      target:'first',timer:0,hits:0,mastery:s.mastery[type]};
    if(s.chapter===4)tower.weekly=true;
    s.coins-=price(s,type);
    if(s.studies)tower.studies=s.studies;
    s.towers.push(tower);
    return tower;
  }
  function upgrade(s,t,track) {
    if(s.phase==='lost'||!s.towers.includes(t))return false;
    const item=next(t,track);
    if(!item||s.coins<item.cost)return false;
    t[track]=(t[track]||0)+1;
    t.cost+=item.cost;
    s.coins-=item.cost;
    return true;
  }
  const refund=t=>Math.floor(t.cost*0.75);
  function sell(s,t) {
    const i=s.towers.indexOf(t);
    if(s.phase==='lost'||i<0)return false;
    s.coins+=refund(t);
    s.towers.splice(i,1);
    return true;
  }

  const bossTips=[
    'Heals nearby monsters. Try Venom with Spore bell.',
    'Freezes nearby heroes for a moment. Space your heroes out.',
    'Surges forward in hot bursts. Bring Frost to slow the rush.',
    'Calls sprinting Dashers. Guard the last bend.',
    'Shields the pack. Save Burst to break through.',
    'Brings armoured guards. Try Ranger with Hawk eye.',
    'Blinks ahead twice. Guard the final stretch.',
    'Heals once. Spore bell blocks the repair.',
    'Summons guards, blinks and charges. If he gets through, you lose all your lives.'
  ];
  const sovereign=(s,w)=>s&&(s.chapter||0)===0&&w===40?s.map||0:null;
  function sandboxWave(s,n){
    if(!Number.isInteger(n)||n<1||n>100||s.chapter===4)return false;
    Object.assign(s,{sandbox:true,phase:'build',wave:n-1,coins:999999,lives:s.maxLives,score:0,
      kills:0,enemies:[],effects:[],queue:[],spawnIn:0,cooldown:0,time:0});
    for(const t of s.towers)t.timer=t.hits=t.kills=t.damage=0;
    s.xp.fill(0);
    return true;
  }
  // Pick the next fortress trick from the existing trial seed. Nothing is
  // rerolled by looking at the guide, pausing or restoring a snapshot.
  function fortress(s,w){
    if(s.map!==8||s.chapter||!s.trial||w<6||w>40)return null;
    const block=Math.floor((w-1)/5);
    let key=s.trialSeed^Math.imul(block,0x4a39b70d);
    key=Math.imul(key^(key>>>16),0x45d9f3b)>>>0;
    // A warning on wave 6, then one surprise wave per group and each boss.
    if(w%5&&w!==(block===1?6:block*5+1+key%4))return null;
    const choice=(key>>>8)+(w%5?0:1);
    if(s.trial===2){
      // Mark stretches of the road, not the entire screen. Crossings boost
      // only monsters travelling in the direction shown by the arrows.
      const start=100+choice%3*160;
      return {kind:'storm',strips:[[start,start+290],choice%2?[1210,1570]:[1730,2090]],calm:0};
    }
    const bats=s.trial===3;
    return {kind:bats?'bats':'mirror',bend:bats?3+choice%5:1+choice%3,sentries:[]};
  }
  // Maps shift the order of the packs so each crossing meets a different mix.
  // Eight fights, five tiers. Keep the map's own guardian and spells at T5.
  const rushTier=w=>[1,1,2,2,3,3,4,5][Math.ceil(w/5)-1];
  function formation(w,s={},raid=fortress(s,w)){
    if(s.drill!=null){
      const packs=[['grunt','swift','tank'],['tank','grunt','shield'],['tank','shield','grunt']][s.drill];
      const band=Array.from({length:7+2*w},(_,j)=>packs[(j+2*w)%3]);
      if(w===3)band.push('boss');
      return band
    }
    const mode=s.chapter||0,map=s.map||0;
    const tier=s.trial||0,sign=omen(s,w);
    const reinforcements=mode||map>=3?Math.floor(w*1.34):0;
    const seed=mode===4?Math.abs(s.week|0):0;
    // Earn the extra gold for the short roads and the fortress by holding
    // off a longer wave. The first few groups on short roads spread out.
    const extra=tier>=2&&(map<3||map===8)?Math.floor(w*.55):0;
    const count=Math.min(160,9+extra+reinforcements+Math.floor(w*1.4)+[0,Math.ceil(w*.48)+2,0,Math.ceil(w*.26),seed%4+Math.floor(w/4)][mode]);
    const list=[];
    for(let i=0;i<count;i++){
      let k='grunt';
      const j=i+(map>=3?map*(w%3+1):0);
      if(w>=3&&j%(w%5===3?2:5)===1)k='swift';
      if(w>=4&&j%(w%5===4?4:8)===2)k='tank';
      if(w>=7&&j%(w%5===2?3:7)===0)k='shield';
      if(w>=9&&j%(w%5===1?8:13)===5)k='healer';
      if(w>=13&&j%9===4)k='dasher';
      if(w>=18&&j%16===7)k='ward';
      if(w>=23&&j%12===1)k='wisp';
      if(mode===1){
        if(j%4===0)k='swift';
        if(w>=3&&j%6===3)k='dasher';
        if(w>=8&&j%10===4)k='wisp';
      }else if(mode===2){
        if(j%5===1)k='shield';
        if(w>=2&&j%5===3)k='tank';
        if(w>=6&&j%12===6)k='ward';
        if(w>=7&&j%12===7)k='healer';
      }else if(mode===3){
        if(j%6===3)k='dasher';
        if(w>=2&&j%6===4)k='wisp';
        if(w>=4&&j%8===1)k='ward';
        if(w>=7&&j%8===2)k='healer';
        if(w>=10&&j%8===0)k='tank';
      }else if(mode===4){
        const p=(j+seed*7)%11;
        switch((w+Math.floor(seed/3))%4){
          case 0: if(p<3)k='swift';if(w>=4&&p===5)k='dasher';break;
          case 1: if(p===3)k='tank';if(w>=6&&p===4)k='healer';break;
          case 2: if(p<2)k='shield';if(w>=8&&p===4)k='ward';break;
          case 3: if(p<2)k=w>=5?'wisp':'swift';break;
        }
      }
      // Geography changes the cadence as well as the path. Interleave a
      // signature pack on waves ending in 2 or 4 of each five-wave set.
      if(w>=7&&(w%5===2||w%5===4)){
        const pack=j%10;
        if(map===3&&pack<3)k='dasher';
        if(map===4&&pack<4)k=pack===0?'ward':'swift';
        if(map===5&&pack<3)k=['tank','healer','tank'][pack];
        if(map===6&&pack<4)k='wisp';
        if(map===7&&pack<5)k=['shield','ward','tank','healer','dasher'][pack];
        if(map===8&&pack<5)k=['wisp','tank','dasher','ward','swift'][pack];
      }
      if(tier&&w>=9){
        // A vanguard shields an escort behind it. Legendary adds flanking
        // Wisps to draw fire past the guards and challenge the rear defence.
        const position=(i+map+w)%12;
        if(position<3)k=(w%2?['shield','healer','tank']:['ward','swift','dasher'])[position];
        if(tier>=2&&position===6)k='wisp';
      }
      if(ambush(s,w)&&i%13<4)k=(w<19?['tank','swift','swift','dasher']:['ward','tank','healer','dasher'])[i%13];
      if(ambush(s,w)&&!tier&&w>=24&&map!==8&&i===count-8)k='boss';
      if(sign>=1&&i%8<2)k=raids[sign][i%8];
      if(w%5===0){
        const titan=(s.skirmish&&w===10)||(w>=30&&w%10===0)||(mode===3&&w>=15)||(mode===4&&w===20);
        if(i===Math.floor(count*.35))k=titan?'titan':'boss';
        // Only the lead Titan inherits a map's unique spell on wave 40.
        if(tier&&w>=15&&(tier>=2||w%10===0)&&i===Math.floor(count*.70))k='boss';
        if(tier===3&&w>=25&&i===Math.floor(count*.12))k='boss';
        if(((mode===2||mode===3)&&w>=10||mode===4&&w>=15)&&i===Math.floor(count*.70))k=mode===3&&w>=30?'titan':'boss';
      }
      list.push(k);
      if(raid?.sentries && i>=8 && (i-8)%(raid.kind==='bats'?24:18)===0){
        // Join the ordinary queue after eight regular spawns, always leaving
        // time to see the gate. Preview, rewards and wave end use this queue.
        raid.sentries.push(list.length);
        if(raid.kind==='bats'){
          raid.sentries.push(list.length+1);
          list.push('swift','swift');
        }else list.push(raid.sentries.length%2?'shield':'swift');
      }
    }
    if(raid?.sentries)raid.total=list.length;
    return list;
  }
  function preview(wave,s){
    const list=formation(wave,s);
    return {count:list.length,sovereign:sovereign(s,wave),boss:list.includes('boss')||list.includes('titan'),kinds:[...new Set(list)]};
  }
  function start(s) {
    if(s.phase!=='build'&&s.phase!=='won'||s.chapter===4&&s.wave>=20||s.skirmish&&s.wave>=(s.drill!=null?3:10))return false;
    s.phase='wave';
    s.wave++;
    s.raid=fortress(s,s.wave);
    s.queue=formation(s.wave,s,s.raid);
    s.spawnIn=0;if(s.journey21)s.assists=0;
    s.spawnGap=Math.max(.32,.93-.013*s.wave)*[1,.81,1.14,.98,.90][s.chapter||0];
    if(ambush(s,s.wave))s.spawnGap*=.81;
    if(s.trial>=2&&s.map<3)s.spawnGap*=1+Math.max(0,17-s.wave)*.06;
    return true;
  }
  // Relative HP, movement in pixels per second, leak cost, coin bounty
  const enemyTypes={
    grunt:[1,57,1,4], swift:[0.72,94,1,4], tank:[2.6,40,2,6],
    shield:[1.55,53,2,5], healer:[1.22,49,2,6], boss:[7,36,5,42],
    dasher:[1.05,66,1,5], ward:[2.1,45,2,7], wisp:[1.18,72,1,5], titan:[9,32,6,60]
  };
  function spawn(s,kind=s.queue.shift(),leader=null) {
    const [hpFactor,move,leak,bounty]=enemyTypes[kind];
    const n=s.wave-1,m=s.map||0,h=s.chapter||0;
    const progress=Math.min(1,n/39);
    const scale=[1,1.14,1.26][s.difficulty]+[0,0.4,1.14][s.difficulty]*progress**1.8;
    // Classic is forgiving on the original maps. Later crossings compensate
    // for longer roads and concentrated fire from several directions.
    const world=Math.max(0,m-2);
    const chapter=[m<=2?-.10:m===8?1.25:0,.32,.39,.72,1.25][h];
    const challenge=1+world*(.05+.18*progress)+chapter*progress+
      (world&&s.difficulty===2?(.20+world*.075+h*.13)*progress**2:0);
    const tier=s.trial||0;
    // Long roads give a late defence time for more shots. A second surge in
    // the last twenty waves keeps these fights tense as the crew fills out.
    const late=Math.min(1,Math.max(0,(s.wave-19)/20));
    const rally=tier>=2?0:m===8?.13:m>=5?1.45:m>=3?1.02:1.0;
    const pressure=s.journey21?1+Math.min(1,Math.max(0,(s.wave-7)/20))*(tier>=2?.035:m===8?.07:.14)
      +late*rally*(tier?.42:1)+(ambush(s,s.wave)?.08+late*rally*.5:0):s.drill!=null?2:1;
    const base=pressure*(s.teamScale||1)*(21+4*n+0.36*n*n+0.009*n**3)*scale*challenge*healthScale[tier];
    const endless=1.085**Math.max(0,s.wave-40);
    const crown=kind==='titan'?sovereign(s,s.wave):null;
    // The king's total HP rises each tier. Temper his separate crown
    // bonus as he gains extra escorts, faster spells and a fourth phase.
    // Rush teams have just seven income waves to prepare for this last fight.
    const rushFinal=s.bossRush&&m===8&&s.wave===40;
    const crownBonus=rushFinal?(crown===8?1.85:1)*.5:crown===8?[3.75,3.45,2.65,2.5][tier]:1;
    const hp=Math.round(base*endless*crownBonus*(hpFactor+(kind==='boss'?0.38:kind==='titan'?0.42:0)*s.wave));
    const [x,y]=s.path[0];
    const e={
      id:++s.serial,kind,x,y,dist:0,angle:0,segment:1,hp,maxHp:hp,leak,bounty,
      speed:move*(1+Math.min(0.5,n*0.007))*[1,1.04,1.09][s.difficulty]*[1,1.06,1,1.08,1.04][h]*pace[tier]*(omen(s,s.wave)===0?1.12:1),
      slow:0,poison:0,stun:0,resist:0,healIn:2,venom:[],chill:0,age:0,ward:0
    };
    if(crown!==null)Object.assign(e,{sovereign:crown,spell:2,stage:0,leak:crown===8?s.maxLives:leak});
    if(s.bossRush&&boss(e)){
      const rank=e.rushTier=rushTier(s.wave);
      // A full team can cover more bends. The fortress already applies
      // its own crown bonus and an extra guard spell.
      const final=m===8?[1,1.75,1][s.difficulty]:[1.5,2.5,1.85][s.difficulty];
      const normal=[0,1,1.05,1.1,1.25,final][rank];
      const bonus=s.elite?[0,1.4,1.55,1.75,1.9,m===8?2.25:2.7][rank]:normal;
      e.hp=e.maxHp=Math.round(hp*bonus*(s.teamScale&&rank>=3?(s.elite?1.45:1.32):1));
      e.leak=s.maxLives;
    }
    if(leader)Object.assign(e,{x:leader.x,y:leader.y,dist:leader.dist,angle:leader.angle,segment:leader.segment});
    s.enemies.push(e);
  }
  // Preview a fresh enemy with the same rules as a spawn, without changing the live queue.
  function enemyStats(s,kind,wave=s.wave){
    const sample={...s,wave,enemies:[]};
    spawn(sample,kind);
    const {maxHp,speed,leak,bounty}=sample.enemies[0];
    return {maxHp,speed,leak,bounty:bounty*income[s.trial||0]/100};
  }
  function effect(s,kind,from,to=from,type=-1,r=0,life=0.28){
    s.effects.push({kind,x:from.x,y:from.y,tx:to.x,ty:to.y,type,age:0,life,r});
  }
  function hit(s,e,amount,t) {
    if(e.hp<=0||amount<=0)return;
    if(e.kind==='shield'&&t&&t.type!==5&&t.type!==4)amount*=0.68;
    if(t){
      if(e.shell>0)amount*=.25;
      if(e.ward>0)amount*=.72;
      if(e.kind==='titan'&&e.hp>e.maxHp*.5)amount*=.85;
      if(e.brittle>0&&t.type!==1)amount*=1.15;
      if(e.thorns>0)amount*=1.25;
    }
    if(t&&s.journey21){
      // At most one assist per supporting hero type per wave.
      const help=(n,active)=>{if(active&&n!==t.type&&!(s.assists&(1<<n))){s.assists|=1<<n;s.xp[n]+=3}};
      help(1,e.slow>0);help(5,e.poison>0);help(3,t.beacon);
    }
    if(t)t.damage+=Math.min(amount,e.hp);
    e.hp-=amount;
    if(e.hp>0)return;
    e.hp=0;
    earn(s,e.bounty);
    // Catch the riders for more chances to use Burst against the King.
    if(e.bat)s.cooldown=Math.max(0,s.cooldown-5);
    s.kills++;
    s.score+=e.bounty*(5+s.wave);
    if(t){
      t.kills++;
      if(s.chapter!==4&&!s.sandbox)s.xp[t.type]+=boss(e)?10:1;
    }
    effect(s,'pop',e,e,t?t.type:-1,boss(e)?58:22,0.33);
  }
  function removeDead(s) {
    s.enemies=s.enemies.filter(e=>e.hp>0);
  }
  function stun(e,sec) {
    if(e.resist>0 && sec<2)return;
    e.stun=Math.max(e.stun,e.kind==='titan'?sec*.25:boss(e)?sec*.5:sec);
    e.resist=e.stun+(boss(e)?1.5:0.45);
  }
  function ability(s) {
    if(s.phase!=='wave'||s.cooldown>0||!s.enemies.length)return false;
    s.cooldown=cooldown-((s.studies&512)?5:0);
    if(s.raid?.kind==='storm')s.raid.calm=8;
    for(const e of s.enemies) {
      if(e.shell>0)e.shell=0;
      hit(s,e,e.maxHp*(boss(e)?0.15:0.35));
      stun(e,2);
      effect(s,'nova',e,e,-1,48,0.45);
    }
    removeDead(s);
    return true;
  }
  // All phase and spell timers live on the monster so restoring a save never
  // repeats a summon. Reinforcements join at their leader's current distance.
  function cast(s,e,dt){
    const pulse=(r,type)=>effect(s,'blast',e,e,type,r,.56);
    const blink=()=>{pulse(55,3);e.dist+=115};
    const summon=kind=>{pulse(48,5);spawn(s,kind,e)};
    const health=e.hp/e.maxHp;
    e.spell-=dt*(1+.15*(s.trial||0));
    switch(e.sovereign){
      case 0:
        if(e.spell<=0){
          e.spell=4;pulse(120,5);
          for(const ally of s.enemies)if(ally!==e&&ally.hp>0&&!(ally.silence>0)&&dist2(e,ally)<120**2){
            ally.hp=Math.min(ally.maxHp,ally.hp+ally.maxHp*.15);
            effect(s,'heal',ally,ally,5,22);
          }
        }
        break;
      case 1:
        if(e.spell<=0){
          e.spell=5;pulse(154,1);
          for(const t of s.towers)if(dist2(e,t)<154**2)t.timer+=.65;
        }
        break;
      case 2:
        if(e.spell<=0){e.spell=5;pulse(65,0)}
        if(e.spell>4)e.dist+=dt*e.speed*.8;
        break;
      case 3:
        if(e.spell<=0){e.spell=6;summon('dasher')}
        break;
      case 4:
        if(e.spell<=0){
          e.spell=5;pulse(140,1);
          for(const ally of s.enemies)if(dist2(e,ally)<140**2)ally.ward=2;
        }
        break;
      case 5:
        if(e.spell<=0){e.spell=8;summon('shield');summon('tank')}
        break;
      case 6:
        if(e.stage<2&&health<.75-.4*e.stage){e.stage++;blink()}
        break;
      case 7:
        if(!e.stage&&health<.48){
          e.stage++;
          if(!(e.silence>0)){e.hp+=.15*e.maxHp;effect(s,'heal',e,e,4,76,.62)}
        }
        break;
      case 8:
        if(!e.stage&&health<.7){e.stage=1;blink();summon('ward')}
        if(e.stage===1&&health<.3){e.stage=2;pulse(130,3);e.speed*=1.25}
        if(s.trial>=2&&e.stage===2&&health<.2){
          e.stage=3;pulse(155,1);e.ward=3;summon('wisp');summon('wisp');
        }
        if(e.spell<=0){
          e.spell=5;
          summon(['shield','wisp','dasher','ward'][e.stage]);
          if(e.stage>=2)summon('swift');
        }
        break;
    }
  }
  function moveEnemy(s,e,dt){
    if(e.hp<=0)return;
    if(e.venom.length) {
      e.poison=0;
      for(const v of e.venom){
        const t=s.towers.find(t=>t.id===v.id);
        if(t)hit(s,e,v.dps*Math.min(dt,v.remaining),t);
        else v.remaining=0;
        v.remaining-=dt;
        e.poison=Math.max(e.poison,v.remaining);
      }
      e.venom=e.venom.filter(v=>v.remaining>0);
      if(e.hp<=0)return;
    }
    e.resist=Math.max(0,e.resist-dt);
    e.age=(e.age||0)+dt;
    if(e.ward>0)e.ward-=dt;
    if(e.brittle>0)e.brittle-=dt;
    if(e.thorns>0)e.thorns-=dt;
    if(e.snare>0)e.snare-=dt;
    if(e.silence>0)e.silence-=dt;
    if(e.rushTier){
      if(e.shell>0)e.shell=Math.max(0,e.shell-dt);
      if(!e.rallied&&e.hp<=e.maxHp*.6&&e.stun<=0){
        e.rallied=true;
        if(e.rushTier>=3||s.elite)spawn(s,'shield',e);
        if(e.rushTier>=4||s.elite&&e.rushTier>=2){
          e.shell=s.elite?6:3;
          effect(s,'blast',e,e,4,104,.5);
        }
        if(s.elite&&e.rushTier>=3)spawn(s,'dasher',e);
      }
      if(s.elite&&e.rushTier===5&&!e.lastStand&&e.hp<=e.maxHp*.25&&e.stun<=0){
        e.lastStand=true;e.speed*=1.2;
        spawn(s,'wisp',e);spawn(s,'wisp',e);
        effect(s,'blast',e,e,0,142,.6)
      }
    }
    if(e.sovereign!=null&&e.stun<=0)cast(s,e,dt);
    let speed=e.speed*(e.snare>0?.85:1);
    if(s.raid?.kind==='storm'&&!s.raid.calm&&!boss(e)){
      for(const [a,b] of s.raid.strips)if(e.dist>=a&&e.dist<b){speed*=1.5;break}
    }
    if(e.kind==='dasher'&&e.age%3.5>2.7)speed*=2.4;
    if(e.kind==='titan'&&e.hp<=e.maxHp*.5)speed*=1.55;
    if(e.kind==='wisp'&&e.hp<e.maxHp&&!e.blinked&&e.stun<=0){
      e.blinked=true;
      effect(s,'blast',e,e,3,24,.32);
      e.dist+=omen(s,s.wave)===3?148:92;
    }
    if(e.kind==='ward'&&e.stun<=0&&(e.healIn-=dt)<=0){
      e.healIn=1.4;
      effect(s,'blast',e,e,1,106,.45);
      for(const ally of s.enemies){
        if(ally.kind!=='ward'&&ally.hp>0&&dist2(e,ally)<=106**2)ally.ward=1.7;
      }
    }
    if(e.stun>0)e.stun=Math.max(0,e.stun-dt);
    else e.dist+=dt*speed*(e.slow>0?1-e.chill:1);
    e.slow=Math.max(0,e.slow-dt);
    while(e.segment<s.path.length&&e.dist>=s.lengths[e.segment])e.segment++;
    if(e.segment>=s.path.length){
      s.lives=Math.max(0,s.lives-e.leak);
      e.hp=0;
      effect(s,'leak',e,e,-1,36,0.45);
      return;
    }
    const i=e.segment, [ax,ay]=s.path[i-1], [bx,by]=s.path[i];
    const k=(e.dist-s.lengths[i-1])/(s.lengths[i]-s.lengths[i-1]);
    e.x=ax+(bx-ax)*k;
    e.y=ay+(by-ay)*k;
    e.angle=Math.atan2(by-ay,bx-ax);
    if(e.kind==='healer'&&e.stun<=0&&(e.healIn-=dt)<=0) {
      e.healIn=2.4;
      for(const ally of s.enemies) {
        if(ally.silence>0||ally===e||ally.hp<=0||ally.hp>=ally.maxHp||dist2(e,ally)>96**2)continue;
        ally.hp=Math.min(ally.maxHp,ally.hp+Math.min(ally.maxHp,e.maxHp)*0.12);
        effect(s,'heal',ally,ally,-1,24,0.4);
      }
    }
  }
  function fire(s,t){
    let {damage,range,rate}=stats(t);
    const targets=s.enemies.filter(e=>e.hp>0&&dist2(t,e)<=range**2);
    if(!targets.length)return;
    targets.sort((a,b)=>{
      switch(t.target) {
        case 'strong':return b.hp-a.hp;
        case 'last':return a.dist-b.dist;
        case 'near':return dist2(t,a)-dist2(t,b);
        default:return b.dist-a.dist;
      }
    });
    // Only the strongest allied Storm beacon accelerates a given hero.
    let aura=0;
    for(const ally of s.towers){
      if(ally.type===3&&ally.d&&ally!==t&&dist2(t,ally)<=beaconReach(ally)**2){
        aura=Math.max(aura,ally.d===5?.3:ally.d>=3?.15:.08);
      }
    }
    if(s.journey21)t.beacon=aura>0;
    if((t.studies&32)&&t.type===2&&aura>0)damage*=1.12;
    if(t.type===2&&aura>0&&s.drill===1)s.practised=true;
    t.timer+=1/(rate*(1+aura));
    t.hits++;
    const p=targets[0],a=t.a,b=t.b,c=t.c||0,d=t.d||0;
    t.angle=Math.atan2(p.y-t.y,p.x-t.x);
    const shot=(e,from=t)=>effect(s,'shot',from,e,t.type,0,0.15);
    const blast=(r,centre=p)=>effect(s,'blast',centre,centre,t.type,r);
    const nearby=(r,centre=p)=>s.enemies.filter(e=>e.hp>0&&dist2(centre,e)<=r*r);
    switch(t.type){
      case 0:{
        const critical=a>=3&&t.hits%(a>=5?2:4)===0;
        const count=(b>=5?3:b>=3?2:1)+(d>=3?2:d?1:0);
        for(const e of targets.slice(0,count)){
          shot(e);
          let focus=e===p?(c===5?2:c>=3?1.65:c?1.3:1):1;
          if(e.slow>0&&s.drill===0)s.practised=true;
          const steam=e.slow>0&&(t.studies&4);
          if(steam&&t.hits%4===0)blast(33,e);
          hit(s,e,damage*(critical?2:1)*focus*(steam?1.15:1),t);
          if(d===5){
            blast(54,e);
            for(const f of nearby(54,e))if(f!==e)hit(s,f,damage*.3,t);
          }
        }
        break;
      }
      case 1:{
        shot(p);
        const r=(b>=5?110:b>=3?70:0)+(d>=3?40:0);
        if(r)blast(r);
        for(const e of nearby(r)){
          const frozen=e.stun>0,chilled=e.slow>0;
          e.slow=(d?2.5:1.65)+((t.studies&2)?.3:0);
          e.chill=boss(e)?(d>=2?.30:.22):(d>=2?.60:.46);
          if(c>=3)e.brittle=1.65;
          if(a>=3&&t.hits%3===0)stun(e,a>=5?1.2:.6);
          if(d===5&&t.hits%4===0)stun(e,1.2);
          const bonus=chilled?(c>=4?1.8:c?1.4:1):1;
          hit(s,e,damage*bonus*(frozen&&c===5?2:1),t);
        }
        break;
      }
      case 2:{
        const r=(a>=5?108:a>=3?80:62)+(d?25:0);
        const centres=[p];
        if(d>=3&&targets.length>1)centres.push(targets.at(-1));
        if(d>=5&&targets.length>2)centres.push(targets[Math.floor(targets.length/2)]);
        for(const centre of centres){
          shot(centre);
          blast(r,centre);
          const scale=centre===p?1:d>=4?.7:.4;
          for(const e of nearby(r,centre)){
            if(b>=3)stun(e,b>=5?.32:.16);
            const impact=e===p?(c>=3?2:c?1.45:1):1;
            hit(s,e,damage*scale*impact*(c===5&&heavy(e)?1.7:1),t);
          }
        }
        break;
      }
      case 3:{
        const seen=new Set();
        const jump=b>=5?142:b>=3?112:86;
        const surge=c===5&&t.hits%2===0?2:c>=3&&t.hits%3===0?1.6:1;
        let e=p,from=t;
        while(e&&seen.size<(a>=5?6:a>=3?4:3)){
          seen.add(e);
          shot(e,from);
          if(b>=5)stun(e,.12);
          hit(s,e,damage*surge*(c&&e===p?1.3:1),t);
          from=e;
          e=null;
          let min=jump*jump;
          for(const other of s.enemies) {
            if(other.hp<=0||seen.has(other))continue;
            const x=dist2(from,other);
            if(x<=min){e=other;min=x;}
          }
        }
        break;
      }
      case 4:{
        const ux=Math.cos(t.angle),uy=Math.sin(t.angle);
        const colliders=targets.filter(e=>{
          const x=e.x-t.x,y=e.y-t.y;
          return e===p||(x*ux+y*uy>0&&Math.abs(x*uy-y*ux)<(d>=4?115:d?48:23));
        }).slice(0,(b>=5?7:b>=3?4:2)+(d>=3?3:0));
        shot(colliders.reduce((far,e)=>dist2(t,e)>dist2(t,far)?e:far,p));
        if(d===5){
          for(const e of targets.filter(e=>!colliders.includes(e)).slice(0,4)){
            colliders.push(e);
            shot(e);
          }
        }
        for(const e of colliders) {
          const bonus=(c>=2&&e.hp>e.maxHp*.5?1.3:1)*(c>=4&&heavy(e)?1.5:1);
          if(s.drill===2&&e.poison>0)s.practised=true;
          hit(s,e,damage*bonus*(e.poison>0&&(t.studies&256)?1.15:1)*(heavy(e)&&a>=3?(a>=5?2:1.5):1),t);
        }
        break;
      }
      case 5:{
        shot(p);
        const r=(b>=5?90:b>=3?56:0)+(d>=4?50:d>=2?25:0);
        if(r)blast(r);
        const remaining=(a>=5?6:a>=3?4:3)+(c>=4?2:0);
        for(const e of nearby(r)){
          hit(s,e,damage,t);
          const multiplier=(c>=3?1.7:c?1.3:1)*(c===5&&heavy(e)?2:1);
          e.venom.push({id:t.id,dps:damage*.55*multiplier*((t.studies&128)?1.1:1),remaining});
          e.poison=Math.max(e.poison,remaining);
          if(d)e.silence=remaining;
          if(d>=3)e.snare=remaining;
          if(d===5)e.thorns=remaining;
        }
        break;
      }
    }
    // Optional solo relics pulse alongside either main weapon.
    if(!t.relic||t.weekly||s.sandbox||!(c||d))return;
    const target=targets.find(e=>e.hp>0);
    if(!target)return;
    if(t.relic===1&&t.hits%5===0){
      effect(s,'bolt',t,target,t.type,7,.25);hit(s,target,damage*.45,t)
    }else if(t.relic===2&&t.hits%8===0){
      effect(s,'blast',target,target,t.type,85,.4);
      for(const foe of nearby(85,target).slice(0,4))hit(s,foe,damage*.25,t)
    }else if(t.relic===3&&t.hits%6===0){
      effect(s,'snowball',t,target,1,9,.27);
      target.snare=Math.max(1,target.snare||0)
    }
  }
  function tick(s,dt){
    s.time+=dt;
    if(s.raid?.calm)s.raid.calm=Math.max(0,s.raid.calm-dt);
    s.cooldown=Math.max(0,s.cooldown-dt);
    s.spawnIn-=dt;
    if(s.queue.length&&s.spawnIn<=0){
      const raid=s.raid;
      const emerge=raid?.sentries?.includes(raid.total-s.queue.length);
      spawn(s);
      if(emerge){
        const e=s.enemies.at(-1);
        e.dist=s.lengths[raid.bend];e.segment=raid.bend+1;
        [e.x,e.y]=s.path[raid.bend];
        if(raid.kind==='bats')e.bat=true;
        effect(s,'blast',e,e,e.bat?0:3,44,.55);
      }
      s.spawnIn+=s.spawnGap;
    }
    for(const e of s.enemies)moveEnemy(s,e,dt);
    if(s.lives<=0){
      s.phase='lost';
      removeDead(s);
      return;
    }
    for(const t of s.towers) {
      t.timer=Math.max(-dt,t.timer-dt);
      if(t.timer<=0)fire(s,t);
    }
    removeDead(s);
    if(!s.queue.length&&!s.enemies.length){
      earn(s,45+s.wave*2);
      s.score+=100*s.wave+s.lives*5;
      if(s.chapter!==4&&!s.sandbox)for(const type of new Set(s.towers.map(t=>t.type)))s.xp[type]+=5;
      for(const t of s.towers)t.timer=0;
      s.phase=s.wave===(s.drill!=null?3:s.skirmish?10:s.chapter===4?20:40)?'won':'build';
      s.raid=null;
    }
  }
  function step(s,dt) {
    if(!Number.isFinite(dt)||dt<=0)return false;
    while(dt>1e-10) {
      const delta=Math.min(1/30,dt);
      if(s.effects.length) {
        for(const e of s.effects)e.age+=delta;
        s.effects=s.effects.filter(e=>e.age<e.life);
      }
      if(s.phase==='wave')tick(s,delta);
      else if(!s.effects.length)break;
      dt-=delta;
    }
    return true;
  }
  globalThis.TD={price,ambush,rushTier,create,applyTrial,modifier,fortress,types,bossTips,sandboxWave,weapons,beaconReach,stats,next,upgrade,sell,refund,canPlace,place,start,step,ability,preview,enemyStats,cooldown};
})();
