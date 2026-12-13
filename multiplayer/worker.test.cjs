// In one terminal run wrangler dev --config multiplayer/wrangler.jsonc
// In another, with the ws npm package installed, run node --test multiplayer/worker.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const {randomBytes} = require('node:crypto');
const {once} = require('node:events');
const {setTimeout:delay} = require('node:timers/promises');
const WS = require('ws');

const newKey = ()=>randomBytes(16).toString('hex');
const code = ()=>Array.from(randomBytes(8),b=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b%32]).join('');
const base = 'ws://127.0.0.1:8787/match/';
const local = 'http://127.0.0.1:8000';
function player(t,room,name,op='join',key=newKey(),extra={}) {
  const ws = new WS(base+room,{origin:local});
  t.after(()=>ws.terminate());
  const queue = [];
  ws.on('message',raw=>queue.push(JSON.parse(raw)));
  const send = (op,fields={})=>ws.send(JSON.stringify({op,...fields}));
  ws.on('open',()=>send(op,{name,key,kind:'campaign',map:0,...extra}));
  async function next(type='state',check=()=>true) {
    const deadline = Date.now()+5000;
    while (Date.now()<deadline) {
      while (queue.length) {
        const event = queue.shift();
        if (event.type==='state') {
          assert(!JSON.stringify(event).includes(key));
          assert(!event.room.players.some(p=>'key' in p || 'socket' in p));
        }
        if (event.type===type && check(event)) return event;
        if (event.type==='error') assert.fail(event.message);
      }
      await delay(15);
    }
    assert.fail('Missing '+type+' for '+name);
  }
  return {ws,key,send,next,state:async check=>(await next('state',e=>check(e.room))).room};
}

test('gateway rejects invalid origins and malformed codes',async()=>{
  for (const [origin,room,status] of [['https://other.example',code(),403],[local,'A0000000',404]]) {
    const ws=new WS(base+room,{origin});
    const [error]=await once(ws,'error');
    assert.match(error.message,new RegExp(status));
  }
});

test('private lobby, four-way defence, reconnect and host succession',async t=>{
  const room=code();
  await player(t,room,'NoRoom').next('error');
  await player(t,room,'Bad!','create').next('error');
  const host=player(t,room,'Red','create');
  const first=await host.next();
  assert.equal(first.you,0);
  assert.equal(first.room.s,null);
  await player(t,room,'Another','create').next('error');
  await player(t,room,'red').next('error');
  const b=player(t,room,'Blue');
  assert.equal((await b.next()).you,1);
  host.send('start');
  assert.match((await host.next('error')).message,/ready/);
  b.send('start');
  assert.match((await b.next('error')).message,/host/);
  const c=player(t,room,'Green');
  await c.next();
  const d=player(t,room,'Gold');
  await d.next();
  await player(t,room,'Spare').next('error');
  for (const guest of [b,c,d]) guest.send('ready');
  await host.state(r=>r.players.filter(p=>p.ready).length===3);
  host.send('start');
  const game=await b.state(r=>r.s);
  assert.equal(game.players.length,4);
  for (const p of [host,b,c,d]) assert(!JSON.stringify(game).includes(p.key));
  await player(t,room,'Late').next('error');
  await player(t,room,'Blue','rejoin').next('error');
  host.send('place',{hero:0,x:120,y:100,owner:1,gold:999999});
  const placed=await b.state(r=>r.s.towers.length===1);
  const hero=placed.s.towers[0];
  assert.equal(hero.owner,0);
  assert.equal(placed.players[0].gold,125);
  b.send('sell',{id:hero.id});
  assert.match((await b.next('error')).message,/owner/);
  b.send('place',{hero:0,x:120,y:100});
  await b.next('error');
  b.send('gift',{to:0});
  const rich=await host.state(r=>r.players[0].gold===175);
  assert.equal(rich.players[1].gold,150);
  b.send('ping',{ping:3,id:0});
  assert.deepEqual(await host.next('ping'),{type:'ping',id:1,ping:3});
  host.send('go');
  const wave=await d.state(r=>r.s?.time>0.3);
  assert.equal(wave.s.wave,1);
  assert(wave.s.enemies.length>0);
  const replaced=once(b.ws,'close');
  const blue=player(t,room,'Other','rejoin',b.key);
  assert.equal((await blue.next()).you,1);
  assert.equal((await replaced)[0],4002);
  host.ws.close();
  const changed=await blue.state(r=>r.host===1);
  assert.equal(changed.players[1].name,'Blue');
  assert(!changed.players[0].online);
  blue.send('go');
  await blue.state(r=>r.paused);
  const restored=player(t,room,'Red','rejoin',host.key);
  assert.equal((await restored.next()).you,0);
  const back=await blue.state(r=>r.players[0].online);
  assert.equal(back.host,1);
  assert.equal(back.s.towers[0].owner,0);
  restored.send('leave');
  await blue.state(r=>!r.players[0].online);
  await player(t,room,'Red','rejoin',host.key).next('error');
  for (const player of [blue,c,d]) player.send('leave');
});

test('lobby seats are reusable and empty rooms close', async t=>{
  const room=code();
  const h=player(t,room,'First','create');
  await h.next();
  const b=player(t,room,'Second');
  await b.next();
  h.send('leave');
  await b.state(r=>r.host===1 && r.players.length===1);
  const c=player(t,room,'Third');
  assert.equal((await c.next()).you,0);
  c.send('leave');
  await b.state(r=>r.players.length===1);
  const closed=once(b.ws,'close');
  b.send('leave');
  await closed;
  await player(t,room,'Other').next('error');
});

test('empty battle pauses and can resume after both clients refresh',async t=>{
  const room=code();
  const host=player(t,room,'Sun','create',newKey(),{kind:'boss'});
  await host.next();
  const buddy=player(t,room,'Moon');
  await buddy.next();
  buddy.send('ready');
  await host.state(r=>r.players[1]?.ready);
  host.send('start');
  await host.state(r=>r.s?.wave===4);
  host.send('place',{hero:0,x:120,y:100});
  await buddy.state(r=>r.s?.towers.length===1);
  host.send('go');
  await buddy.state(r=>r.s?.wave===5);
  host.ws.close();
  await buddy.state(r=>r.host===1);
  const closed=once(buddy.ws,'close');
  buddy.ws.close();
  await closed;
  await delay(100);
  const back=player(t,room,'Sun','rejoin',host.key);
  const {room:paused}=await back.next();
  assert(paused.paused);
  assert.equal(paused.host,0);
  const again=player(t,room,'Moon','rejoin',buddy.key);
  await again.next();
  back.send('go');
  await again.state(r=>!r.paused);
  back.send('leave');
  again.send('leave');
});

test('saved campaign, private seats, shared credit and group-only team rankings',async t=>{
 const room=code(),group=randomBytes(32).toString('hex'),secret=newKey(),second=newKey();
 const profile={saved:true,crest:12,group};
 async function read(path,data){
  const res=await fetch('http://127.0.0.1:8787/'+path,{method:'POST',headers:{Origin:local},body:JSON.stringify(data)});
  assert.equal(res.status,200);
  return res.json()
 }
 const a=player(t,room,'One','create',secret,profile);
 const first=await a.next();
 assert(!JSON.stringify(first).includes(group));
 assert.equal(first.room.map,0);
 const b=player(t,room,'Two','join',second,{saved:true});
 await b.next();
 b.send('ready');await a.state(r=>r.players[1]?.ready);
 a.send('start');await b.state(r=>r.s);
 a.send('place',{x:120,y:100,hero:0});
 b.send('place',{x:300,y:210,hero:1});
 await a.state(r=>r.s.towers.length===2);
 a.send('gift',{to:1});await b.state(r=>r.players[1].gold===150);
 a.send('go');
 await b.state(r=>r.s.time>0);
 a.send('leave');await b.state(r=>r.paused&&r.host===1);
 b.send('go');await b.next('error');
 b.send('leave');await once(b.ws,'close');
 const mine=await read('teams',[{code:room,key:second},{code:room,key:newKey()}]);
 assert.equal(mine[1],null);assert.equal(mine[0].online,0);assert.equal(mine[0].team.bits,6);
 assert(!JSON.stringify(mine).includes(secret));
 const rows=await read('standings',{group});
 assert.equal(rows.length,1);assert.equal(rows[0].bits,6);
 assert.deepEqual(Object.keys(rows[0]).sort(),['bits','crest','id','size','waves']);
 assert.deepEqual(await read('standings',{group:randomBytes(32).toString('hex')}),[]);
 await player(t,room,'Other','join',newKey(),{saved:true}).next('error');
 await player(t,room,'One','rejoin',newKey(),{saved:true}).next('error');
 const returned=player(t,room,'One','rejoin',secret,{saved:true});
 const state=await returned.state(r=>r.players[0].online);
 assert.equal(state.s.towers.length,2);assert.equal(state.players[0].gold,75);assert.equal(state.paused,true);
 assert.equal(state.host,0);
 const also=player(t,room,'Two','rejoin',second,{saved:true});
 await also.next();
 returned.send('go');await also.state(r=>!r.paused);
});

test('solo campaign totals are scoped, monotone and private to the group',async()=>{
 const group=newKey()+newKey(),id=newKey()+newKey(),proof=newKey()+newKey();
 const card={id,proof,campaign:1080,nightmare:12,levels:[100,75,55,40,3,20]};
 const post=body=>fetch('http://127.0.0.1:8787/campaign',{method:'POST',headers:{Origin:local},body:JSON.stringify(body)});
 assert.equal((await post({group,card:{...card,campaign:700}})).status,400);
 assert.equal((await post({group,card:{...card,levels:[101,0,0,0,0,0]}})).status,400);
 const rows=await (await post({group,card})).json();
 assert.equal(rows[0].campaign,1080);
 assert.equal(rows[0].levels[0],100);
 assert(!JSON.stringify(rows).includes(proof));
 assert.deepEqual(await (await post({group:newKey()+newKey()})).json(),[]);
 assert.equal((await post({group,card:{...card,proof:newKey()+newKey()}})).status,403);
 assert.deepEqual(await (await post({group,card:{...card,campaign:9,nightmare:0}})).json(),rows);
 assert.deepEqual(await (await post({group})).json(),rows);
 const look=[29,11,5,11,5,4,3,2,1,0,3,2,1,0,0,1];
 assert.equal((await post({group,card:{...card,look:[30,...look.slice(1)]}})).status,400);
 assert.deepEqual((await (await post({group,card:{...card,look}})).json())[0].look,look);
 assert.deepEqual((await (await post({group,card})).json())[0].look,look);
});

test('six-character team invites, shared controls and host-only names',async t=>{
  const room=code().slice(0,6), saved={saved:true,crest:2};
  await player(t,room,'Red','create',newKey(),{...saved,label:'<no>'}).next('error');
  const a=player(t,room,'Red','create',newKey(),{...saved,label:'Spark Scouts'});
  await a.state(r=>r.team?.label==='Spark Scouts');
  const b=player(t,room,'Blue','join',newKey(),{saved:true});
  await b.next();
  for(const name of ['rEd','<bad>','LongName123']){
    b.send('nickname',{name});
    await b.next('error');
  }
  b.send('nickname',{name:'Snow',id:0});
  await a.state(r=>r.players[1]?.name==='Snow'&&r.players[0].name==='Red');
  b.send('rename',{label:'Different'});
  assert.match((await b.next('error')).message,/host/);
  a.send('rename',{label:'Green Giants'});
  await b.state(r=>r.team.label==='Green Giants');
  b.send('ready');
  await a.state(r=>r.players[1]?.ready);
  a.send('start');
  await b.state(r=>r.s);
  for(const op of ['go','auto','speed']){
    b.send(op);
    assert.match((await b.next('error')).message,/host/);
  }
  a.send('speed');a.send('speed');a.send('auto');
  await b.state(r=>r.speed===3&&r.auto&&r.s.phase==='build');
  b.ws.close();
  await a.state(r=>!r.players[1].online&&!r.auto);
});
