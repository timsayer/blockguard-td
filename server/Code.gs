// Google Apps Script V8. Room members see only scores and whitelisted hero stats.
function send_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}
function digest_(value) {
  return Utilities.base64EncodeWebSafe(Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256, value, Utilities.Charset.UTF_8));
}
function token_(s) {
  return typeof s === 'string' && /^[0-9a-f]{32}$/.test(s);
}
function validRow_(r) {
  function within(v, cap) { return Number.isInteger(v) && v >= 0 && v <= cap; }
  return r && typeof r.name === 'string' && /^[A-Za-z0-9]{1,10}$/.test(r.name) &&
    within(r.map, 31) && within(r.difficulty, 2) && within(r.wave, 9999) &&
    within(r.kills, 99999999) && within(r.score, 9999999999);
}
function rows_(players) {
  const rows = [];
  players.forEach(function (p) {
    p.r.forEach(function (a) {
      rows.push({name: p.n, map: Math.floor(a[0] / 3), difficulty: a[0] % 3,
        wave: a[1], kills: a[2], score: a[3]});
    });
  });
  return rows;
}
function doPost(e) {
  let lock;
  try {
    if (!e || !e.postData || typeof e.postData.contents !== 'string' ||
        e.postData.contents.length > 26500) return send_({error: 'invalid'});
    const req = JSON.parse(e.postData.contents);
    if (req && req.action==='rename') return rename_(req);
    if (req && req.vault === 1) return vault_(req);
    if (e.postData.contents.length > 1500 || !req || !token_(req.room)) return send_({error: 'invalid'});
    const r = req.row;
    if (r !== undefined && (!validRow_(r) || !token_(req.secret))) return send_({error: 'invalid'});
    const db = PropertiesService.getScriptProperties();
    const id = 'room.' + digest_(req.room);
    // The original nine results stay in the room record. Each player has
    // space for all 87 additional challenges in a separate small property.
    function reply(players) {
      if (req.version !== 2 && req.version !== 3) return send_({rows: rows_(players)});
      const expanded = players.map(function(p, i) {
        const extra = p.extra ? JSON.parse(db.getProperty(id + '.' + i) || '[]') : [];
        return {n:p.n, r:p.r.concat(extra)};
      });
      const result = {rows: rows_(expanded)};
      if (req.version === 3) result.heroes = players.map(function(p,i){
        const value = db.getProperty(id + '.h' + i);
        const card=value?profile_(JSON.parse(value),p.n):null;
        if(card&&p.j)card.journeyId=p.j;
        return card;
      }).filter(Boolean);
      return send_(result);
    }
    const profile = req.version === 3 && r && req.hero ? profile_(req.hero,r.name) : null;
    if (req.hero && !profile) return send_({error:'invalid'});
    if (r === undefined) return reply(JSON.parse(db.getProperty(id) || '[]'));

    lock = LockService.getScriptLock();
    if (!lock.tryLock(5000)) return send_({error: 'busy'});
    const stored = db.getProperty(id);
    if (!stored && db.getKeys().filter(function(k) { return k.startsWith('room.') && k.indexOf('.',5)<0; }).length >= 48)
      return send_({error: 'full'});
    const players = JSON.parse(stored || '[]');
    const nick = r.name.toLowerCase();
    const owner = digest_(req.room + ':' + nick + ':' + req.secret);
    let player = players.find(function(p) { return p.n.toLowerCase() === nick; });
    if (!player) {
      if(ownsOther_(players,req.room,req.secret))return send_({error:'moved'});
      if (players.length >= 20) return send_({error: 'full'});
      player = {n: r.name, h: owner, r: []};
      if(players.some(function(x){return x.j;})){
        const legacy=journeyId_(req.room,nick);
        if(players.some(function(x){return x.j===legacy;}))player.j=journeyId_(req.room,'new|'+owner);
      }
      players.push(player);
    } else if (player.h !== owner) return send_({error: 'taken'});

    const mode = r.map * 3 + r.difficulty;
    const subkey = id + '.' + players.indexOf(player);
    const records = mode<9 ? player.r : JSON.parse(db.getProperty(subkey) || '[]');
    const previous = records.find(function(a) { return a[0] === mode; });
    const better = !previous || r.score > previous[3] ||
      (r.score === previous[3] && (r.wave > previous[1] || (r.wave === previous[1] && r.kills > previous[2])));
    if (better) {
      if (previous) records.splice(records.indexOf(previous), 1);
      records.push([mode, r.wave, r.kills, r.score]);
      if (mode>=9) player.extra = true;
      const value = JSON.stringify(players);
      if (value.length > 8800) return send_({error: 'full'});
      if (value !== stored) db.setProperty(id, value);
      if (mode>=9) db.setProperty(subkey, JSON.stringify(records));
    }
    if (profile) {
      const key = id + '.h' + players.indexOf(player);
      const last = JSON.parse(db.getProperty(key) || 'null');
      if (last && last.week === profile.week && last.weekScore > profile.weekScore) {
        profile.weekScore=last.weekScore;
        profile.weekWave=last.weekWave;
      }
      db.setProperty(key,JSON.stringify(profile));
    }
    return reply(players);
  } catch (_) {
    return send_({error: 'invalid'});
  } finally {
    if (lock && lock.hasLock()) lock.releaseLock();
  }
}

// No free text, room tokens, recovery credentials or save data in public cards.
function profile_(p,name) {
  const out = {name:name};
  const limits = {avatar:5,stars:288,classicStars:72,crystals:8,won:1,endless:9999,
    defeated:999999999,waves:99999999,week:999999,weekScore:9999999999,weekWave:20};
  for (const k in limits) {
    if (!Number.isInteger(p[k]) || p[k]<0 || p[k]>limits[k]) return null;
    out[k]=p[k];
  }
  for (const pair of [['levels',30],['gear',5],['kills',999999999]]) {
    const a=p[pair[0]];
    if (!Array.isArray(a) || a.length!==(pair[0]==='gear'?12:6) ||
        !a.every(function(v){return Number.isInteger(v)&&v>=0&&v<=pair[1];})) return null;
    out[pair[0]]=a;
  }
  return out;
}

// A random bearer capability addresses a single encrypted save. The service
// never receives a recovery code, browser encryption key or cleartext game.
function vault_(q) {
  if (typeof q.key!=='string' || !/^[0-9a-f]{64}$/.test(q.key)) return send_({error:'invalid'});
  const key='save.'+digest_(q.key);
  const lock=LockService.getScriptLock();
  if (!lock.tryLock(5000)) return send_({error:'busy'});
  try {
    const db=PropertiesService.getScriptProperties();
    const head=JSON.parse(db.getProperty(key)||'null');
    if(head&&head.moved)return send_({error:'conflict'});
    if(q.action==='read'){
      if(!head)return send_({error:'missing'});
      let data='';
      for(let i=0;i<head.count;i++)data+=db.getProperty(key+'.'+i)||'';
      if(digest_(data)!==head.hash)return send_({error:'damaged'});
      return send_({rev:head.rev,data:data});
    }
    if(q.action!=='write'||!token_(q.rev)||!(q.base===''||token_(q.base))||
        typeof q.data!=='string'||q.data.length>25200||q.data.length<60||
        !/^[A-Za-z0-9+/]+={0,2}$/.test(q.data))return send_({error:'invalid'});
    const hash=digest_(q.data);
    if(head && head.rev===q.rev && head.hash===hash)return send_({rev:head.rev});
    if((head?head.rev:'')!==q.base)return send_({error:'conflict'});
    if(!head&&db.getKeys().filter(function(k){return /^save\.[^.]+$/.test(k);}).length>=32)return send_({error:'full'});
    const update={};
    const count=Math.ceil(q.data.length/8400);
    for(let i=0;i<count;i++)update[key+'.'+i]=q.data.slice(i*8400,(i+1)*8400);
    update[key]=JSON.stringify({rev:q.rev,hash:hash,count:count});
    db.setProperties(update,false);
    if(head)for(let i=count;i<head.count;i++)db.deleteProperty(key+'.'+i);
    return send_({rev:q.rev});
  } catch(e){return send_({error:'storage'});}
  finally {lock.releaseLock();}
}

// Keep a player's original opaque journey ID when their public name changes.
// Old rows use the same hash as friends.js. Reusing a name gets a separate ID.
function journeyId_(room,nick) {
  const bytes=Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,
    'Blockguard journey v1|'+room+'|name|'+nick,Utilities.Charset.UTF_8);
  return Array.from(bytes,function(b){return ('0'+(b&255).toString(16)).slice(-2);}).join('');
}
function ownsOther_(players,room,secret) {
  return players.some(function(p){return p.h===digest_(room+':'+p.n.toLowerCase()+':'+secret);});
}

// One operation for the active friends board and the optional cloud save.
// Verify ownership and conflicts under the same lock as normal writes.
// A lost response can be retried with the exact same operation ID.
function rename_(q) {
  const valid=function(n){return typeof n==='string'&&/^[A-Za-z0-9]{1,10}$/.test(n);};
  const addr=function(k){return typeof k==='string'&&/^[a-f0-9]{64}$/.test(k);};
  const bad=function(error){return send_({error:error});};
  const cloud=q.from!==undefined,group=q.room!==undefined;
  if(!valid(q.before)||!valid(q.after)||!token_(q.rev)||q.before===q.after||(!cloud&&!group)||
     (group&&(!token_(q.room)||!token_(q.secret)))||
     (cloud&&(!addr(q.from)||!addr(q.to)||!token_(q.base)||typeof q.data!=='string'||
       q.data.length<60||q.data.length>25200||!/^[A-Za-z0-9+/]+={0,2}$/.test(q.data))))return bad('invalid');
  const lock=LockService.getScriptLock();
  if(!lock.tryLock(5000))return bad('busy');
  try {
    const db=PropertiesService.getScriptProperties(),changes={};
    const ok=function(){return send_({renamed:true,rev:q.rev});};
    const old=q.before.toLowerCase(),next=q.after.toLowerCase();
    let src,dst,head,count;
    if(cloud){
      src='save.'+digest_(q.from);dst='save.'+digest_(q.to);
      const dest=JSON.parse(db.getProperty(dst)||'null');
      if(dest&&dest.rev===q.rev&&dest.hash===digest_(q.data))return ok();
      head=JSON.parse(db.getProperty(src)||'null');
      if(!head||head.rev!==q.base)return bad('conflict');
      if(src!==dst&&dest)return bad('taken');
      if((src===dst)!==(old===next))return bad('invalid');
    }
    if(group){
      const id='room.'+digest_(q.room);
      const players=JSON.parse(db.getProperty(id)||'[]');
      const owner=function(name){return digest_(q.room+':'+name+':'+q.secret);};
      const p=players.find(function(x){return x.n.toLowerCase()===old;});
      const other=players.find(function(x){return x.n.toLowerCase()===next;});
      if(other&&other.h===owner(next)&&other.move===q.rev&&!cloud)return ok();
      if(other&&other!==p)return bad('taken');
      if(p&&p.h!==owner(old)||!p&&ownsOther_(players,q.room,q.secret))return bad('owner');
      if(p){
        p.j=p.j||journeyId_(q.room,old);
        p.n=q.after;p.h=owner(next);p.move=q.rev;
        changes[id]=JSON.stringify(players);
        if(changes[id].length>8800)return bad('full');
      }
    }
    if(cloud){
      count=Math.ceil(q.data.length/8400);
      for(let i=0;i<count;i++)changes[dst+'.'+i]=q.data.slice(i*8400,(i+1)*8400);
      changes[dst]=JSON.stringify({rev:q.rev,hash:digest_(q.data),count:count});
      // Invalidate the old address together with publication of the new head.
      if(src!==dst)changes[src]=JSON.stringify({moved:true});
    }
    if(Object.keys(changes).length)db.setProperties(changes,false);
    if(cloud){
      // Only remove obsolete chunks after the encrypted replacement is stored.
      try{
        for(let i=src===dst?count:0;i<head.count;i++)db.deleteProperty(src+'.'+i);
        if(src!==dst)db.deleteProperty(src);
      }catch(ignored){}
    }
    return ok();
  }catch(e){return bad('storage');}
  finally{lock.releaseLock();}
}
