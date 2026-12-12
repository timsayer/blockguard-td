// A short-lived game per match code. Never send recovery codes or group tokens here.
import { DurableObject } from 'cloudflare:workers';
import '../atlas.js';
import '../engine.js';
import '../squad.js';

const modes = ['campaign','survival','weekly','boss','sandbox'];
const loopback = /^(?:localhost|127\.0\.0\.1|\[::1\])$/;
const minute = 60000;
const idle = 60 * minute;
const empty = 15 * minute;
const grace = 30000;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = /^\/match\/([A-HJ-NP-Z2-9]{8})$/.exec(url.pathname);
    if (!path || url.search) return new Response('Match code needed', {status:404});
    if (request.method !== 'GET' || request.headers.get('Upgrade')?.toLowerCase() !== 'websocket')
      return new Response('WebSocket needed', {status:426});
    const origin = request.headers.get('Origin');
    const local = loopback.test(url.hostname) && /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(origin);
    if (!local && origin !== 'https://timsayer.github.io') return new Response('Forbidden', {status:403});
    const key = request.headers.get('CF-Connecting-IP') || 'local';
    if (!(await env.CONNECTIONS.limit({key})).success) return new Response('Try later', {status:429});
    return env.MATCHES.getByName(path[1]).fetch(request);
  }
};

function send(ws, msg) {
  if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(msg));
}
function reject(ws, message) {
  send(ws,{type:'error',message});
  ws.close(4001,'Unable to join');
}

export class Match extends DurableObject {
  constructor(ctx,env) {
    super(ctx,env);
    this.data = ctx.storage.kv.get('match');
    // No simulation runs while the team is building or paused. Sockets hibernate.
    this.clock();
  }

  fetch() {
    this.expire();
    if (this.ctx.getWebSockets().length >= 10) return new Response('Busy',{status:429});
    const [client,ws] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(ws);
    ws.serializeAttachment({until:Date.now()+8000});
    setTimeout(()=>{
      if (ws.readyState === WebSocket.OPEN && ws.deserializeAttachment()?.id == null)
        ws.close(4001,'Join timed out');
    },8100);
    return new Response(null,{status:101,webSocket:client});
  }

  // A replacement connection owns the seat immediately. A delayed close on
  // its old socket must never mark the new connection offline.
  seat(ws) {
    const a = ws.deserializeAttachment();
    if (a?.id != null && this.data?.seats[a.id]?.socket === a.socket)
      return this.data.room.players.find(p=>p.id===a.id);
  }
  broadcast(event) {
    for (const ws of this.ctx.getWebSockets()) {
      const p = this.seat(ws);
      if (p) send(ws,event || {type:'state',room:this.data.room,you:p.id});
    }
  }
  commit(activity = true) {
    if (activity) this.data.expires = Date.now()+idle;
    this.ctx.storage.kv.put('match',this.data);
    this.broadcast();
    this.clock();
  }
  clock() {
    const r = this.data?.room;
    const running = r?.s?.phase === 'wave' && !r.paused && r.players.some(p=>p.online);
    if (!running && this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    if (!running || this.timer) return;
    let last = Date.now(), snapshot = last;
    this.timer = setInterval(()=>{
      const now = Date.now();
      Squad.step(r,Math.min(0.5,Math.max(0,(now-last)/1000)));
      last = now;
      const finished = r.s.phase !== 'wave' || r.paused;
      if (finished || now-snapshot >= 1000) {
        snapshot = now;
        this.broadcast();
      }
      // Persist player actions, wave boundaries and occasional checkpoints.
      if (finished || now-this.checkpoint >= 10000 || !this.checkpoint) {
        this.checkpoint = now;
        this.ctx.storage.kv.put('match',this.data);
        this.clock();
      }
    },100);
  }
  end() {
    this.data = undefined;
    this.clock();
    this.ctx.storage.kv.delete('match');
    this.ctx.storage.deleteAlarm();
    for (const ws of this.ctx.getWebSockets()) if (ws.deserializeAttachment()?.id != null)
      ws.close(4003,'Match finished');
  }
  schedule() {
    const d = this.data;
    if (!d) return;
    let deadline = d.expires;
    if (!d.room.s && d.room.players.some(p=>p.online)) {
      for (const p of d.room.players) if (!p.online)
        deadline = Math.min(deadline,d.seats[p.id].left + grace);
    }
    this.ctx.storage.setAlarm(deadline);
  }
  expire() {
    const d = this.data;
    if (!d) return;
    if (Date.now() >= d.expires) return this.end();
    const r = d.room;
    if (!r.s && r.players.some(p=>p.online)) {
      const drop = r.players.filter(p=>!p.online && Date.now()-d.seats[p.id].left >= grace);
      if (drop.length) {
        for (const p of drop) delete d.seats[p.id];
        r.players = r.players.filter(p=>!drop.includes(p));
        this.commit(false);
      }
    }
  }
  alarm() {
    this.expire();
    this.schedule();
  }

  enter(ws,m) {
    if (!['create','join','rejoin'].includes(m.op) ||
        typeof m.key !== 'string' || !/^[0-9a-f]{32}$/.test(m.key))
      return reject(ws,'Check your match code.');
    if (m.op !== 'rejoin' && (typeof m.name !== 'string' || !/^[A-Za-z0-9]{1,10}$/.test(m.name)))
      return reject(ws,'Choose a nickname with 1–10 letters or numbers.');
    if (m.op === 'create') {
      if (this.data) return reject(ws,'Code already used. Create another match.');
      if (!modes.includes(m.kind) || !Number.isInteger(m.map) || !paths[m.map])
        return reject(ws,'Choose a map and game mode.');
      const week = Math.floor((Date.now()+259200000)/604800000);
      const room = Squad.create(m.kind,m.kind==='weekly'?week%8:m.map,week);
      this.data = {room,seats:{}};
    }
    if (!this.data) return reject(ws,'Match not found. Check the code or ask for a new one.');
    const {room:r,seats} = this.data;
    let p = r.players.find(p=>seats[p.id].key===m.key);
    if (m.op === 'rejoin') {
      if (!p) return reject(ws,'Your seat has expired. Ask for a new match.');
      for (const old of this.ctx.getWebSockets()) if (this.seat(old)===p)
        old.close(4002,'Seat opened again');
    } else {
      if (r.s) return reject(ws,'This match has already started.');
      if (r.players.length >= 4) return reject(ws,'All four places are taken.');
      if (p || r.players.some(x=>x.name.toLowerCase()===m.name.toLowerCase()))
        return reject(ws,'Nickname already in use. Try another.');
      const id = [0,1,2,3].find(n=>!seats[n]);
      p = {id,name:m.name,ready:false,online:true,gold:0};
      r.players.push(p);
    }
    p.online = true;
    if (!r.players.some(x=>x.id===r.host && x.online)) r.host = p.id;
    const socket = crypto.randomUUID();
    seats[p.id] = {key:m.key,socket};
    ws.serializeAttachment({id:p.id,socket,start:Date.now(),count:0});
    this.commit();
    this.schedule();
  }

  webSocketMessage(ws,raw) {
    this.expire();
    if (typeof raw !== 'string' || raw.length>512) return ws.close(4001,'Message too large');
    let m;
    try { m = JSON.parse(raw); } catch {}
    // Commands are always flat, small JSON objects. Never accept nested state
    // or feed arbitrary objects into game lookups or arithmetic.
    if (!m || typeof m.op !== 'string' ||
        Object.values(m).some(v=>typeof v==='object' || (typeof v==='number' && !Number.isSafeInteger(v))))
      return ws.close(4001,'Invalid action');
    const a = ws.deserializeAttachment();
    if (a.id == null) return a.until > Date.now() ? this.enter(ws,m) : ws.close(4001,'Join timed out');
    const p = this.seat(ws);
    if (!p) return ws.close(4002,'Seat expired');
    if (m.op === 'leave') {
      this.disconnect(ws,true);
      return ws.close(1000,'Left match');
    }
    if (Date.now()-a.start>=1000) { a.start=Date.now(); a.count=0; }
    if (++a.count>15) return ws.close(4001,'Too many actions');
    ws.serializeAttachment(a);
    if (m.op === 'ping') {
      if (!Number.isInteger(m.ping) || m.ping<0 || m.ping>3 || Date.now()-a.ping<2500) return;
      a.ping = Date.now();
      ws.serializeAttachment(a);
      return this.broadcast({type:'ping',id:p.id,ping:m.ping});
    }
    if (m.op === 'place' && (!Number.isInteger(m.hero) || !TD.types[m.hero]))
      return send(ws,{type:'error',message:'Choose a hero first.'});
    const error = Squad.act(this.data.room,p.id,m);
    if (error) return send(ws,{type:'error',message:error});
    this.commit();
  }
  disconnect(ws,leave=false) {
    const p = this.seat(ws);
    if (!p) return;
    const {room:r,seats} = this.data;
    const seat = seats[p.id];
    delete seat.socket;
    seat.left = Date.now();
    p.online = p.ready = false;
    if (leave) {
      delete seat.key;
      if (!r.s) {
        delete seats[p.id];
        r.players = r.players.filter(x=>x!==p);
      }
    }
    if (!r.players.some(x=>seats[x.id].key)) return this.end();
    const next = r.players.find(x=>x.online);
    if (!next) {
      if (r.s?.phase==='wave') r.paused = true;
      this.data.expires = Math.min(this.data.expires,Date.now()+empty);
    } else if (r.host === p.id) r.host = next.id;
    this.commit(false);
    this.schedule();
  }
  webSocketClose(ws) {
    this.disconnect(ws);
    ws.close();
  }
  webSocketError(ws) {
    this.disconnect(ws);
    ws.close();
  }
}
