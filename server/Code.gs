// Google Apps Script, V8. Only scores are returned, even to other room members.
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
    within(r.map, 2) && within(r.difficulty, 2) && within(r.wave, 9999) &&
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
        e.postData.contents.length > 512) return send_({error: 'invalid'});
    const req = JSON.parse(e.postData.contents);
    if (!req || !token_(req.room)) return send_({error: 'invalid'});
    const r = req.row;
    if (r !== undefined && (!validRow_(r) || !token_(req.secret))) return send_({error: 'invalid'});
    const db = PropertiesService.getScriptProperties();
    const id = 'room.' + digest_(req.room);
    if (r === undefined) return send_({rows: rows_(JSON.parse(db.getProperty(id) || '[]'))});

    lock = LockService.getScriptLock();
    if (!lock.tryLock(5000)) return send_({error: 'busy'});
    const stored = db.getProperty(id);
    if (!stored && db.getKeys().filter(function(k) { return k.startsWith('room.'); }).length >= 48)
      return send_({error: 'full'});
    const players = JSON.parse(stored || '[]');
    const nick = r.name.toLowerCase();
    const owner = digest_(req.room + ':' + nick + ':' + req.secret);
    let player = players.find(function(p) { return p.n.toLowerCase() === nick; });
    if (!player) {
      if (players.length >= 20) return send_({error: 'full'});
      player = {n: r.name, h: owner, r: []};
      players.push(player);
    } else if (player.h !== owner) return send_({error: 'taken'});

    const mode = r.map * 3 + r.difficulty;
    const previous = player.r.find(function(a) { return a[0] === mode; });
    const better = !previous || r.score > previous[3] ||
      (r.score === previous[3] && (r.wave > previous[1] || (r.wave === previous[1] && r.kills > previous[2])));
    if (better) {
      if (previous) player.r.splice(player.r.indexOf(previous), 1);
      player.r.push([mode, r.wave, r.kills, r.score]);
      const value = JSON.stringify(players);
      if (value.length > 8800) return send_({error: 'full'});
      db.setProperty(id, value);
    }
    return send_({rows: rows_(players)});
  } catch (_) {
    return send_({error: 'invalid'});
  } finally {
    if (lock && lock.hasLock()) lock.releaseLock();
  }
}
