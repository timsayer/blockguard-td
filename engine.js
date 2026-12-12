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
  const dist2 = (p,q) => (p.x-q.x)**2+(p.y-q.y)**2;
  function create(path, difficulty=0, mastery=[]) {
    const lengths = [0];
    for(let i=1;i<path.length;i++) {
      lengths.push(lengths[i-1]+Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]));
    }
    const lives = [25,18,10][difficulty];
    return {
      path, lengths, difficulty,
      mastery:types.map((_,i)=>Math.min(30,Math.max(0,mastery[i]||0))),
      coins:[240,220,195][difficulty], lives, maxLives:lives,
      wave:0,phase:'build',score:0,kills:0,time:0,cooldown:0,
      towers:[],enemies:[],effects:[],xp:types.map(()=>0),
      serial:0,queue:[],spawnIn:0,spawnGap:0
    };
  }
  function stats(t) {
    const u = types[t.type];
    return {
      damage: Math.round(u.damage*power[t.a]*(1+(t.mastery||0)/100)*100)/100,
      range: Math.round(u.range*reach[t.b]),
      rate: Math.round(u.rate*speed[t.b]*100)/100
    };
  }
  function next(t,track) {
    if(track!=='a' && track!=='b')return null;
    const i=t[track], n=t.type;
    if(i>=5)return null;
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
  function place(s,type,x,y) {
    const u=types[type];
    if(s.phase==='lost'||!Number.isInteger(type)||!u||s.coins<u.cost||!canPlace(s,x,y))return null;
    const tower={id:++s.serial,type,x,y,a:0,b:0,angle:0,cost:u.cost,kills:0,damage:0,
      target:'first',timer:0,hits:0,mastery:s.mastery[type]};
    s.coins-=u.cost;
    s.towers.push(tower);
    return tower;
  }
  function upgrade(s,t,track) {
    if(s.phase==='lost'||!s.towers.includes(t))return false;
    const item=next(t,track);
    if(!item||s.coins<item.cost)return false;
    t[track]++;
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

  // A rotating formation makes each fifth wave a distinct challenge.
  function formation(w) {
    const count=Math.min(120,9+Math.floor(w*1.4));
    const list=[];
    for(let i=0;i<count;i++) {
      let k='grunt';
      if(w>=3&&i%(w%5===3?2:5)===1)k='swift';
      if(w>=4&&i%(w%5===4?4:8)===2)k='tank';
      if(w>=7&&i%(w%5===2?3:7)===0)k='shield';
      if(w>=9&&i%(w%5===1?8:13)===5)k='healer';
      if(w%5===0&&i===Math.floor(count*0.35))k='boss';
      list.push(k);
    }
    return list;
  }
  function preview(wave) {
    const list=formation(wave);
    return {count:list.length,boss:list.includes('boss'),kinds:[...new Set(list)]};
  }
  function start(s) {
    if(s.phase!=='build'&&s.phase!=='won')return false;
    s.phase='wave';
    s.queue=formation(++s.wave);
    s.spawnIn=0;
    s.spawnGap=Math.max(0.32,0.93-0.013*s.wave);
    return true;
  }
  // Relative HP, movement in pixels per second, leak cost, coin bounty
  const enemyTypes={
    grunt:[1,57,1,4], swift:[0.72,94,1,4], tank:[2.6,40,2,6],
    shield:[1.55,53,2,5], healer:[1.22,49,2,6], boss:[7,36,5,42]
  };
  function spawn(s) {
    const kind=s.queue.shift(), [hpFactor,move,leak,bounty]=enemyTypes[kind];
    const n=s.wave-1;
    const scale=[1,1.14,1.26][s.difficulty]+[0,0.4,1.14][s.difficulty]*Math.min(1,(n/39)**1.8);
    const base=(21+4*n+0.36*n*n+0.009*n**3)*scale;
    const endless=1.085**Math.max(0,s.wave-40);
    const hp=Math.round(base*endless*(hpFactor+(kind==='boss'?0.38*s.wave:0)));
    const [x,y]=s.path[0];
    s.enemies.push({
      id:++s.serial,kind,x,y,dist:0,angle:0,segment:1,hp,maxHp:hp,leak,bounty,
      speed:move*(1+Math.min(0.5,n*0.007))*[1,1.04,1.09][s.difficulty],
      slow:0,poison:0,stun:0,resist:0,healIn:2,venom:[],chill:0
    });
  }
  function effect(s,kind,from,to=from,type=-1,r=0,life=0.28){
    s.effects.push({kind,x:from.x,y:from.y,tx:to.x,ty:to.y,type,age:0,life,r});
  }
  function hit(s,e,amount,t) {
    if(e.hp<=0||amount<=0)return;
    if(e.kind==='shield'&&t&&t.type!==5&&t.type!==4)amount*=0.68;
    if(t)t.damage+=Math.min(amount,e.hp);
    e.hp-=amount;
    if(e.hp>0)return;
    e.hp=0;
    s.coins+=e.bounty;
    s.kills++;
    s.score+=e.bounty*(5+s.wave);
    if(t){
      t.kills++;
      s.xp[t.type]+=e.kind==='boss'?10:1;
    }
    effect(s,'pop',e,e,t?t.type:-1,e.kind==='boss'?58:22,0.33);
  }
  function removeDead(s) {
    s.enemies=s.enemies.filter(e=>e.hp>0);
  }
  function stun(e,sec) {
    if(e.resist>0 && sec<2)return;
    e.stun=Math.max(e.stun,e.kind==='boss'?sec*0.5:sec);
    e.resist=e.stun+(e.kind==='boss'?1.5:0.45);
  }
  function ability(s) {
    if(s.phase!=='wave'||s.cooldown>0||!s.enemies.length)return false;
    s.cooldown=cooldown;
    for(const e of s.enemies) {
      hit(s,e,e.maxHp*(e.kind==='boss'?0.15:0.35));
      stun(e,2);
      effect(s,'nova',e,e,-1,48,0.45);
    }
    removeDead(s);
    return true;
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
    if(e.stun>0)e.stun=Math.max(0,e.stun-dt);
    else e.dist+=dt*e.speed*(e.slow>0?1-e.chill:1);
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
        if(ally===e||ally.hp<=0||ally.hp>=ally.maxHp||dist2(e,ally)>96**2)continue;
        ally.hp=Math.min(ally.maxHp,ally.hp+Math.min(ally.maxHp,e.maxHp)*0.12);
        effect(s,'heal',ally,ally,-1,24,0.4);
      }
    }
  }
  function fire(s,t){
    const {damage,range,rate}=stats(t);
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
    t.timer+=1/rate;
    t.hits++;
    const p=targets[0],a=t.a,b=t.b;
    t.angle=Math.atan2(p.y-t.y,p.x-t.x);
    const shot=(e,from=t)=>effect(s,'shot',from,e,t.type,0,0.15);
    const blast=r=>effect(s,'blast',p,p,t.type,r);
    const nearby=r=>s.enemies.filter(e=>e.hp>0&&dist2(p,e)<=r*r);
    switch(t.type){
      case 0:{
        const critical=a>=3&&t.hits%(a>=5?2:4)===0;
        for(const e of targets.slice(0,b>=5?3:b>=3?2:1)){
          shot(e);
          hit(s,e,damage*(critical?2:1),t);
        }
        break;
      }
      case 1:{
        shot(p);
        const r=b>=5?110:b>=3?70:0;
        if(r)blast(r);
        for(const e of nearby(r)){
          e.slow=1.65;
          e.chill=e.kind==='boss'?0.22:0.46;
          if(a>=3&&t.hits%3===0)stun(e,a>=5?1.2:0.6);
          hit(s,e,damage,t);
        }
        break;
      }
      case 2:{
        shot(p);
        const r=a>=5?108:a>=3?80:62;
        blast(r);
        for(const e of nearby(r)){
          if(b>=3)stun(e,b>=5?0.32:0.16);
          hit(s,e,damage,t);
        }
        break;
      }
      case 3:{
        const seen=new Set();
        const jump=b>=5?142:b>=3?112:86;
        let e=p,from=t;
        while(e&&seen.size<(a>=5?6:a>=3?4:3)){
          seen.add(e);
          shot(e,from);
          if(b>=5)stun(e,0.12);
          hit(s,e,damage,t);
          from=e;
          e=null;
          let min=jump*jump;
          for(const other of s.enemies) {
            if(other.hp<=0||seen.has(other))continue;
            const d=dist2(from,other);
            if(d<=min){e=other;min=d;}
          }
        }
        break;
      }
      case 4:{
        const ux=Math.cos(t.angle),uy=Math.sin(t.angle);
        const colliders=targets.filter(e=>{
          const x=e.x-t.x,y=e.y-t.y;
          return e===p||(x*ux+y*uy>0&&Math.abs(x*uy-y*ux)<23);
        }).slice(0,b>=5?7:b>=3?4:2);
        shot(colliders.reduce((far,e)=>dist2(t,e)>dist2(t,far)?e:far,p));
        for(const e of colliders) {
          const heavy=(e.kind==='boss'||e.kind==='tank');
          hit(s,e,damage*(heavy&&a>=3?(a>=5?2:1.5):1),t);
        }
        break;
      }
      case 5:{
        shot(p);
        const r=b>=5?90:b>=3?56:0;
        if(r)blast(r);
        const remaining=a>=5?6:a>=3?4:3;
        for(const e of nearby(r)){
          hit(s,e,damage,t);
          e.venom.push({id:t.id,dps:damage*0.55,remaining});
          e.poison=Math.max(e.poison,remaining);
        }
        break;
      }
    }
  }
  function tick(s,dt){
    s.time+=dt;
    s.cooldown=Math.max(0,s.cooldown-dt);
    s.spawnIn-=dt;
    if(s.queue.length&&s.spawnIn<=0){
      spawn(s);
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
      s.coins+=45+s.wave*2;
      s.score+=100*s.wave+s.lives*5;
      for(const type of new Set(s.towers.map(t=>t.type)))s.xp[type]+=5;
      for(const t of s.towers)t.timer=0;
      s.phase=s.wave===40?'won':'build';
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
  globalThis.TD={create,types,stats,next,upgrade,sell,refund,canPlace,place,start,step,ability,preview,cooldown};
})();
