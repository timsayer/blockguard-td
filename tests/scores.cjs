// Run with node --test tests/scores.cjs. Simulate separate browser profiles,
// Google Apps Script service boundaries and the network in memory.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {webcrypto, createHash} = require('node:crypto');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const source = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const row = {name: 'Ace', map: 0, difficulty: 1, wave: 10, kills: 63, score: 2550};
const endpoint = 'https://script.google.com/macros/s/exampleOnly/exec';
const plain = x => JSON.parse(JSON.stringify(x));
function client({url='https://example.test/game/', storage=new Map(), fetch, blocked, endpoint: urlAPI}={}) {
  const location = new URL(url);
  const ctx = vm.createContext({location, crypto: webcrypto, setTimeout, clearTimeout, AbortController, fetch,
    SCORE_ENDPOINT: urlAPI, history: {replaceState(_s,_t,url) { location.href = url; }},
    localStorage: {
      getItem(k) { if (blocked) throw Error(); return storage.get(k) || null; },
      setItem(k,v) { if (blocked) throw Error(); storage.set(k,v); }
    }
  });
  vm.runInContext(source('scores.js'), ctx);
  return ctx.Scores;
}
function server() {
  const data = new Map();
  let locked = false;
  const ctx = vm.createContext({
    PropertiesService: {getScriptProperties() { return {
      getProperty: k => data.get(k), setProperties(set){assert(locked);for(const [k,v] of Object.entries(set))data.set(k,v)}, deleteProperty:k=>data.delete(k), getKeys: () => [...data.keys()],
      setProperty(k, value) { assert(locked); data.set(k, value); }
    }; }},
    LockService: {getScriptLock() { return {
      tryLock() { if (locked) return false; return locked = true; },
      hasLock: () => locked, releaseLock() {locked = false;}
    }; }},
    ContentService: {MimeType: {JSON:'json'}, createTextOutput: body => ({setMimeType: () => body})},
    Utilities: {DigestAlgorithm: {}, Charset: {}, base64EncodeWebSafe: d => d.toString('base64url') + '=',
      computeDigest: (_, s) => createHash('sha256').update(s).digest()}
  });
  vm.runInContext(source('server/Code.gs'), ctx);
  const post = body => ctx.doPost({postData:{contents:body}});
  const fetch = async (url, options) => {
    assert.equal(url, endpoint);
    assert.equal(options.credentials, 'omit');
    assert.equal(options.method, 'POST');
    assert.equal(options.referrerPolicy, 'no-referrer');
    const result = post(options.body);
    assert(!locked);
    return {ok:true, text:async () => result};
  };
  return {fetch, data, post, endpoint};
}

test('local records survive reload and keep the best per name and mode', () => {
  const storage = new Map(), a = client({storage});
  assert(a.record({...row, private: 'ignored'}));
  assert(!a.record({...row, name: 'ACE', score: 2500}));
  assert(a.record({...row, wave: 11}));
  assert(a.record({...row, map: 1}));
  assert(a.record({...row, difficulty: 2}));
  const b = client({storage,url:'https://example.test/game/index.html'});
  assert.equal(b.list().length, 3);
  assert.deepEqual(plain(b.list()[0]), {...row, wave: 11});
  assert.equal(client({storage,url:'https://example.test/other/'}).list().length, 0);
  const v = b.list();
  v[0].name = 'Changed';
  assert.equal(b.list()[0].name, 'Ace');
});
test('validates hostile inputs, bounds numeric fields and handles blocked storage', () => {
  const a = client({blocked:true});
  for (const name of [null, ['A'], '', '<script>', 'foo bar', 'abc\n', '12345678901', 'Ä', 'a@']) {
    assert(!a.validName(name));
    assert(!a.record({...row, name}));
  }
  assert(a.validName('s1'));
  for (const patch of [{wave: Infinity}, {score: NaN}, {map: 32}, {difficulty: -1}, {kills: 1.5}, {wave:'1'}])
    assert(!a.record({...row, ...patch}));
  assert(a.record(row));
  assert.equal(a.list().length, 1);
  assert(!a.saved);
  for (const text of [null, '', '#scores=v1_foo-20-1-1-1~foo-20-1-1-1', '#scores=v1_foo-20-1-1-1~<',
      '#scores=v1_Ace-22-zzz-1-2', 'scores=v1_foo-20-1-1-1~' + 'a'.repeat(5000)]) {
    assert.equal(a.merge(text), 0);
  }
});
test('snapshot links require explicit merge, make a return trip and work offline', () => {
  const a = client();
  a.record(row);
  const v = a.share();
  assert(v.startsWith('https://example.test/game/#scores=v1_'));
  const b = client({url:v});
  assert.deepEqual(plain(b.preview()), [row]);
  assert.equal(b.list().length, 0);
  assert.equal(b.merge(), 1);
  assert.equal(b.merge(), 0);
  b.clearHash();
  assert.equal(b.preview().length, 0);
  b.record({...row, name: 'Bee', score: 3000});
  const c = client({url:'file:///tmp/local.html'});
  assert.equal(c.merge(b.share()), 2);
  assert(c.share().startsWith('scores=v1_'));
  assert.equal(a.merge(c.share()), 1);
  assert.equal(a.list()[0].name, 'Bee');
});
test('snapshot links cap at 54 rows with maximum values', () => {
  const a = client();
  for (let i = 0; i < 55; i++)
    a.record({...row, name: ('000000000' + i).slice(-10), wave:9999, kills:99999999, score:9999999999-i});
  assert(a.share().length < 2000);
  assert.equal(a.preview(a.share()).length, 54);
});
test('room boards retain best results, isolate rooms and protect ownership', async () => {
  const opts = server(), storage = new Map(), a = client({...opts,storage});
  const invite = a.invite();
  assert(a.live && invite.includes('#room='));
  assert.equal((await a.sync()).length, 0);
  assert.equal(opts.data.size, 0);
  const rows = await a.sync(row);
  assert.deepEqual(plain(rows), [row]);
  const b = client({...opts, url:invite});
  assert.deepEqual(plain(await b.sync()), [row]);
  await assert.rejects(() => b.sync({...row, name:'ACE'}), /taken/);
  assert.equal((await b.sync({...row, name:'Sky'})).length, 2);
  const secret = [...storage.values()].find(v => !invite.includes(v));
  assert(secret && !a.share().includes(secret));
  assert(![...opts.data.values()][0].includes(secret));
  const again = client({...opts,storage});
  assert.equal((await again.sync({...row, score: 9000}))[0].score, 9000);
  assert.equal((await again.sync(row))[0].score, 9000);
  assert.equal((await again.sync({...row, map:1})).length, 3);
  b.leave();
  assert(!b.room());
  b.invite();
  assert.equal((await b.sync()).length, 0);
});
test('server rejects invalid posts and fits a full board into one property', () => {
  const {post, data} = server();
  const req = {room:'f'.repeat(32),secret:'1'.repeat(32),row};
  for (const body of ['!', ' '.repeat(513), JSON.stringify({room:'x'}), JSON.stringify({...req,secret:1}),
      JSON.stringify({...req,row:{...row, name:['x']}}), JSON.stringify({...req,row:{...row, map:32}})])
    assert.equal(JSON.parse(post(body)).error, 'invalid');
  assert.equal(data.size, 0);
  for (let i = 0; i < 20; i++) for (let j = 0; j < 9; j++) {
    const r = {name:'Player000' + i%10, wave:9999, kills:99999999, score:9999999999,
      map:Math.floor(j/3), difficulty:j%3};
    if (i >= 10) r.name = 'Player001' + i%10;
    // A single owner may not submit scores under multiple names.
    const secret=(i+32).toString(16).repeat(16);
    if(i===1&&j===0)assert.equal(JSON.parse(post(JSON.stringify({...req,secret:'20'.repeat(16),row:r}))).error,'moved');
    assert.equal(JSON.parse(post(JSON.stringify({...req,secret,row:r}))).rows.length, i*9+j+1);
  }
  assert.equal(JSON.parse(post(JSON.stringify(req))).error, 'full');
  assert([...data.values()][0].length < 8800);
});
test('no network without a configured, supported deployment and room', async () => {
  for (const urlAPI of ['', 'https://script.google.com.evil.test/macros/s/exampleOnly/exec', endpoint]) {
    const a = client({endpoint: urlAPI});
    assert.equal(a.live, urlAPI === endpoint);
    await assert.rejects(() => a.sync(), /Join/);
  }
});

test('every map, chapter and difficulty can coexist with original scores', async () => {
  const opts = server(), a=client(opts), invite=a.invite();
  const room=invite.split('#room=')[1];
  for (let j=0;j<96;j++) {
    const r={...row,map:Math.floor(j/3),difficulty:j%3,score:j+10000};
    assert.equal((await a.sync(r)).length,j+1);
    assert(a.record(r));
  }
  const b=client({...opts,url:invite});
  assert.deepEqual(plain(await b.sync()),plain(a.list()));
  assert.equal(b.merge(a.share()),54);
  assert.equal(b.list()[0].map,31);
  assert.equal(JSON.parse(opts.post(JSON.stringify({room}))).rows.length,9);
  assert.equal((await a.sync({...row,map:31,difficulty:2,score:999999}))[0].score,999999);
  assert.equal((await b.sync()).length,96);
  assert([...opts.data.values()].every(v=>v.length<8800));
});

test('private saves round-trip across chunks, reject stale writes and stay separate from rooms',()=>{
 const {post,data}=server(),key='7'.repeat(64),rev='4'.repeat(32);
 const call=body=>JSON.parse(post(JSON.stringify({vault:1,key,...body})));
 const first={action:'write',base:'',rev,data:'abcdef'.repeat(4000)};
 assert.equal(call({action:'read'}).error,'missing');
 assert.equal(call(first).rev,rev);
 assert.equal(call(first).rev,rev);
 assert.deepEqual(call({action:'read'}),{rev,data:first.data});
 assert.equal(call({action:'read',key:'3'.repeat(64)}).error,'missing');
 assert.equal(call({...first,rev:'5'.repeat(32)}).error,'conflict');
 assert.equal(call({...first,base:rev,rev:'5'.repeat(32),data:'a'.repeat(100)}).rev,'5'.repeat(32));
 assert.equal(data.size,2);
 assert.equal(call({...first,data:'x'.repeat(25201)}).error,'invalid');
 assert.deepEqual(JSON.parse(post(JSON.stringify({version:3,room:'b'.repeat(32)}))),{rows:[],heroes:[]});
});
test('hero cards enforce ownership, bounds and a public field list',()=>{
 const {post}=server(),a=Array(6).fill(0);
 const req={room:'e'.repeat(32),version:3,secret:'3'.repeat(32),row,hero:{avatar:2,stars:1,classicStars:1,crystals:0,won:0,endless:0,defeated:80,waves:10,week:1,weekScore:1000,weekWave:3,levels:a,gear:a.concat(a),kills:a,code:'private'}};
 const call=q=>JSON.parse(post(JSON.stringify(q)));
 const out=call(req);
 assert.equal(out.heroes[0].name,'Ace');assert(!JSON.stringify(out).includes('private'));
 assert.equal(call({...req,secret:'0'.repeat(32)}).error,'taken');
 req.hero.weekScore=500;assert.equal(call(req).heroes[0].weekScore,1000);
 req.hero.levels=[100];assert.equal(call(req).error,'invalid');
});
