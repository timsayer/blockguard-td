// Local best scores and opt-in exchanges. No requests are made on load.
(() => {
  'use strict';
  const endpoint = globalThis.SCORE_ENDPOINT;
  const live = typeof endpoint === 'string' &&
    /^https:\/\/script\.google\.com\/macros\/s\/[a-zA-Z0-9_-]{10,256}\/exec$/.test(endpoint);
  const prefix = 'tower-defence.' + (location.pathname || '/').replace(/index\.html$/i, '').slice(0, 256) + '.scores.v1.';
  const cache = new Map();
  let saved = true;
  function read(key) {
    if (saved) {
      try {
        const item = localStorage.getItem(prefix + key);
        cache.set(key, item);
        return item;
      }
      catch { saved = false; }
    }
    return cache.get(key) || null;
  }
  function write(key, value) {
    cache.set(key, value);
    if (saved) {
      try { localStorage.setItem(prefix + key, value); }
      catch { saved = false; }
    }
  }

  const validName = s => typeof s === 'string' && /^[A-Za-z0-9]{1,10}$/.test(s);
  const integer = (n, max) => Number.isInteger(n) && n >= 0 && n <= max;
  function clean(r) {
    if (!r || !validName(r.name) || !integer(r.map, 31) || !integer(r.difficulty, 2) ||
        !integer(r.wave, 9999) || !integer(r.kills, 99999999) || !integer(r.score, 9999999999)) return null;
    const {name, map, difficulty, wave, kills, score} = r;
    return {name, map, difficulty, wave, kills, score};
  }
  const order = (a, b) => b.score - a.score || b.wave - a.wave || b.kills - a.kills ||
    a.name.toLowerCase().localeCompare(b.name.toLowerCase(), 'en') || a.map - b.map || a.difficulty - b.difficulty;
  const id = r => r.name.toLowerCase() + ':' + r.map + r.difficulty;
  function add(table, row) {
    const r = clean(row);
    if (!r) return false;
    const old = table.get(id(r));
    if (old && order(old, r) <= 0) return false;
    table.set(id(r), r);
    return true;
  }
  function load() {
    const table = new Map();
    try {
      const raw = read('board');
      if (raw && raw.length <= 250000) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) parsed.slice(0, 1920).forEach(r => add(table, r));
      }
    } catch { /* Ignore an incomplete local backup. */ }
    return table;
  }
  function list() { return Array.from(load().values()).sort(order); }
  function update(rows) {
    const table = load();
    let count = 0;
    for (const r of rows) {
      if ((table.size < 1920 || table.has(id(r))) && add(table, r)) count++;
    }
    if (count) write('board', JSON.stringify(Array.from(table.values())));
    return count;
  }
  function renamed(before,after,proof) {
    const old=before.toLowerCase();
    const rows=list().map(r=>r.name.toLowerCase()===old?{...r,name:after}:r);
    write('board',JSON.stringify(rows));
    if(proof){
      recover(after,proof);
      if(old!==after.toLowerCase())write('player.'+proof.key+'.'+old,'');
    }
    cards=[];
  }
  function record(row) {
    const r = clean(row);
    return !!r && update([r]) > 0;
  }

  // Compact base-36 values give predictable link lengths. Never include saves,
  // browser identifiers, room membership or player secrets in score snapshots.
  function link(fragment) {
    return /^https?:$/.test(location.protocol)
      ? location.origin + location.pathname + '#' + fragment
      : fragment;
  }
  const encode = n => n.toString(36);
  function share() {
    const body = list().slice(0, 54).map(r =>
      [r.name, encode(r.map) + r.difficulty, encode(r.wave), encode(r.kills), encode(r.score)].join('-')).join('~');
    return link('scores=v1_' + body);
  }
  function preview(text = location.hash) {
    if (typeof text !== 'string' || text.length > 4096) return [];
    const fragment = text.trim().split('#').pop();
    if (!fragment.startsWith('scores=v1_') || fragment.length > 1900) return [];
    const parts = fragment.slice(10).split('~');
    if (parts.length > 54) return [];
    const table = new Map();
    for (const entry of parts) {
      const match = /^([A-Za-z0-9]{1,10})-([0-9a-v])([0-2])-([0-9a-z]{1,3})-([0-9a-z]{1,6})-([0-9a-z]{1,7})$/.exec(entry);
      if (!match) return [];
      const [, name, m, d, w, k, s] = match;
      const r = clean({name, map: parseInt(m,36), difficulty: +d, wave: parseInt(w, 36),
        kills: parseInt(k, 36), score: parseInt(s, 36)});
      if (!r || table.has(id(r))) return [];
      add(table, r);
    }
    return Array.from(table.values()).sort(order);
  }
  function clearHash() {
    if (!/^#(scores|room)=/.test(location.hash)) return;
    try { history.replaceState(history.state, '', location.href.split('#')[0]); }
    catch { location.hash = ''; }
  }

  const isToken = s => typeof s === 'string' && /^[0-9a-f]{32}$/.test(s);
  function token() {
    return Array.from(crypto.getRandomValues(new Uint8Array(16)), x => x.toString(16).padStart(2, '0')).join('');
  }
  function room() {
    if (!live) return '';
    const key = location.hash.startsWith('#room=') ? location.hash.slice(6) : read('room');
    return isToken(key) ? key : '';
  }
  function invite() {
    if (!live) throw new Error('Live scores are switched off.');
    const key = room() || token();
    write('room', key);
    return link('room=' + key);
  }
  function leave() {
    write('room', '');
    if (location.hash.startsWith('#room=')) clearHash();
  }
  function identity(name) {
    const key=room();
    if(!key||!validName(name))return null;
    const slot='player.'+key+'.'+name.toLowerCase();
    let secret=read(slot);
    if(!isToken(secret)){secret=token();write(slot,secret)}
    return {key,secret};
  }
  function recover(name, proof) {
    if(!proof||!validName(name)||!isToken(proof.key)||!isToken(proof.secret))return;
    write('player.'+proof.key+'.'+name.toLowerCase(),proof.secret);
    if(!room())write('room',proof.key);
  }
  let cards=[];
  async function sync(row,hero) {
    const key = room();
    if (!key) throw new Error('Join a room first.');
    const request = {room: key, version: 3};
    if (row !== undefined) {
      const r = clean(row);
      if (!r) throw new Error('Invalid result.');
      const slot = 'player.' + key + '.' + r.name.toLowerCase();
      let secret = read(slot);
      if (!isToken(secret)) {
        secret = token();
        write(slot, secret);
      }
      if (!saved) throw new Error('Enable browser storage to post scores.');
      request.row = r;
      if(hero)request.hero=hero;
      request.secret = secret;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    let reply;
    try {
      const response = await fetch(endpoint, {
        method: 'POST', body: JSON.stringify(request), headers: {'Content-Type': 'text/plain;charset=UTF-8'},
        credentials: 'omit', redirect: 'follow', referrerPolicy: 'no-referrer', signal: controller.signal
      });
      if (!response.ok) throw Error();
      const data = await response.text();
      if (data.length > 250000) throw Error();
      reply = JSON.parse(data);
    } catch {
      throw new Error('Could not reach the live board. Try again later.');
    } finally { clearTimeout(timer); }
    if (reply?.error === 'taken') throw new Error('That nickname is taken in this room.');
    if (reply?.error === 'full') throw new Error('This leaderboard is full.');
    if (!Array.isArray(reply?.rows) || reply.rows.length > 1920 || !reply.rows.every(clean)) {
      throw new Error('Could not load the live board. Try again later.');
    }
    if (room() !== key) throw new Error('The room changed. Refresh the board.');
    write('room', key);
    cards=Array.isArray(reply.heroes)?reply.heroes.filter(h=>h&&validName(h.name)&&Array.isArray(h.levels)&&Array.isArray(h.gear)):[];
    return reply.rows.map(clean).sort(order);
  }
  globalThis.Scores = Object.freeze({
    identity, recover, renamed, get cards(){return cards}, validName, list, record, share, preview, merge: text => update(preview(text)),
    clearHash, live, room, invite, leave, sync, get saved() { return saved; }
  });
})();
