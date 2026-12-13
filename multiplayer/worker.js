// Match and saved-team sessions share the same simulation. The group identifier is
// a separate hash. Raw friends links and private recovery codes never come here.
import { DurableObject } from 'cloudflare:workers';
import '../atlas.js';
import '../engine.js';
import '../squad.js';
import '../expedition.js';

const boardKey=k=>typeof k==='string'&&/^[0-9a-f]{64}$/.test(k);
const seatKey=k=>typeof k==='string'&&/^[0-9a-f]{32}$/.test(k);

const modes = ['campaign','survival','weekly','boss','elite','sandbox','skirmish'];
const loopback = /^(?:localhost|127\.0\.0\.1|\[::1\])$/;
const minute = 60000;
const idle = 60 * minute;
const empty = 15 * minute;
const grace = 30000;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = /^\/match\/([^/]+)$/.exec(url.pathname);
    if(path&&!Expedition.codeOK(path[1]))return new Response('Match code needed',{status:404});
    const lookup = ['/standings','/teams','/campaign'].includes(url.pathname);
    if ((!path && !lookup) || url.search) return new Response('Match code needed', {status:404});
    if (!lookup && (request.method !== 'GET' || request.headers.get('Upgrade')?.toLowerCase() !== 'websocket'))
      return new Response('WebSocket needed', {status:426});
    const origin = request.headers.get('Origin');
    const local = loopback.test(url.hostname) && /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(origin);
    if (!local && origin !== 'https://timsayer.github.io') return new Response('Forbidden', {status:403});
    const key = request.headers.get('CF-Connecting-IP') || 'local';
    if (!(await env.CONNECTIONS.limit({key})).success) return new Response('Try later', {status:429});
    if (lookup) {
      // Team standings are read-only here. Solo cards are claimed by a separate per-player proof.
      const headers={'Access-Control-Allow-Origin':origin,'Cache-Control':'no-store','Vary':'Origin','X-Blockguard-Profile':'20'};
      if(request.method!=='POST'||!request.body || !(Number(request.headers.get('content-length'))>0 &&
         Number(request.headers.get('content-length'))<=2048)) return new Response('Invalid request',{status:400,headers});
      const input=await request.json().catch(()=>null);
      if(url.pathname==='/campaign' && boardKey(input?.group)){
        const p=input.card;
        const valid=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max;
        if(p===undefined || (boardKey(p?.id)&&boardKey(p.proof)&&valid(p.campaign,1080)&&
          valid(p.nightmare,360)&&(!p.nightmare||p.campaign===1080)&&
          (p.look===undefined||(Array.isArray(p.look)&&p.look.length===16&&p.look.every((n,i)=>valid(n,[29,11,5,11][i]??(i<10?5:3)))))&&
          Array.isArray(p.levels)&&p.levels.length===6&&p.levels.every(v=>valid(v,100)))){
          const rows=await env.MATCHES.getByName('campaign:'+input.group).campaign(p);
          return Response.json(rows,{headers,status:rows?200:403});
        }
      }
      if(url.pathname==='/standings' && boardKey(input?.group)){
        const rows=await env.MATCHES.getByName('league:'+input.group).standings();
        return Response.json(rows,{headers});
      }
      if(url.pathname==='/teams' && Array.isArray(input) && input.length<=12 &&
         input.every(v=>Expedition.codeOK(v?.code)&&seatKey(v.key))){
        const teams=await Promise.all(input.map(v=>env.MATCHES.getByName(v.code).summary(v.key)));
        return Response.json(teams,{headers});
      }
      return new Response('Invalid request',{status:400,headers});
    }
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
    this.reconcile();
    // No simulation runs while the team is building or paused. Sockets hibernate.
    this.clock();
  }

  // After a deployment there may be persisted seats without surviving sockets.
  reconcile(){
    const d=this.data;
    if(!d?.room)return;
    const r=d.room,active=new Set(this.ctx.getWebSockets().map(ws=>ws.deserializeAttachment()?.socket).filter(Boolean));
    if(r.team)Expedition.train(r);
    for(const p of r.players){
      if(p.online&&!active.has(d.seats[p.id].socket)){
        Squad.stopAuto(r);
        p.online=p.ready=false;
        delete d.seats[p.id].socket;
        if(r.s?.phase==='wave')r.paused=true;
      }
    }
    if(r.s&&!r.players.some(p=>p.online&&p.id===r.host))r.host=r.players.find(p=>p.online)?.id??r.host;
  }
  summary(key){
    const r=this.data?.room;
    if(!r?.team||!seatKey(key)||!r.players.some(p=>this.data.seats[p.id].key===key))return null;
    return {team:r.team,map:r.map,phase:r.s?.phase||'lobby',wave:r.s?.wave||0,
      names:r.players.map(p=>p.name),online:Expedition.online(r)};
  }
  campaign(card){
    // Store only pseudonymous progress. Do not return the write proof.
    const rows=this.ctx.storage.kv.get('progress')||[];
    if(card){
      const {id,proof,campaign,nightmare,levels,look}=card;
      let old=rows.find(r=>r.id===id);
      if(!old){
        if(rows.length>=20)return null;
        rows.push({id,proof,campaign,nightmare,levels,look});
      }else{
        if(old.proof!==proof)return null;
        if(look)old.look=look;
        old.campaign=Math.max(old.campaign,campaign);
        old.nightmare=Math.max(old.nightmare,nightmare);
        old.levels=old.levels.map((v,i)=>Math.max(v,levels[i]));
      }
      this.ctx.storage.kv.put('progress',rows);
    }
    return rows.map(({id,campaign,nightmare,levels,look})=>({id,campaign,nightmare,levels,look}));
  }
  standings(){return this.ctx.storage.kv.get('rows')||[]}
  rankTeam(row){
    const rows=this.standings();
    const prior=rows.find(x=>x.id===row.id);
    if(prior && prior.waves>=row.waves && (prior.bits|row.bits)===prior.bits && prior.label===row.label)return;
    this.ctx.storage.kv.put('rows',rows.filter(x=>x.id!==row.id).concat(row).sort(Expedition.scoreOrder).slice(0,100));
  }
  record(op){
    const d=this.data,r=d.room;
    if(!r.team||!r.s)return;
    const changed=Expedition.progress(r,op);
    if(!d.group||(!changed&&op!=='link'&&op!=='start'&&op!=='rename'))return;
    const {id,crest,waves,bits}=r.team;
    d.pending={id,crest,waves,bits,size:r.players.length,...(r.team.label?{label:r.team.label}:{})};
    this.flush();
  }
  flush(){
    const d=this.data;
    if(!d?.pending||this.sending)return;
    const row=d.pending;
    this.sending=true;
    this.ctx.waitUntil(this.env.MATCHES.getByName('league:'+d.group).rankTeam(row).then(()=>{
      if(d===this.data&&d.pending===row){
        delete d.pending;
        this.ctx.storage.kv.put('match',d);
      }
    }).catch(()=>{}).finally(()=>{
      this.sending=false;
      if(d!==this.data)return;
      if(d.pending&&d.pending!==row)this.flush();
      else this.schedule();
    }));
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
    if (activity && !this.data.room.team) this.data.expires = Date.now()+idle;
    this.ctx.storage.kv.put('match',this.data);
    this.broadcast();
    this.clock();
  }
  clock() {
    const r = this.data?.room;
    const running = r?.s && (r.s.phase==='wave'||r.wait>0) && !r.paused &&
      (r.team?Expedition.online(r)>=2:r.players.some(p=>p.online));
    if (!running && this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    if (!running || this.timer) return;
    let last = Date.now(), snapshot = last;
    this.timer = setInterval(()=>{
      const now = Date.now(),phase=r.s.phase;
      Squad.step(r,Math.min(0.5,Math.max(0,(now-last)/1000)));
      last = now;
      const boundary = phase!==r.s.phase || (phase==='build'&&!r.wait);
      if(boundary&&phase==='wave'){
        this.record('wave');
        if(!r.team&&r.auto){this.data.expires=now+idle;this.schedule()}
      }
      if (boundary || now-snapshot >= 1000) {
        snapshot = now;
        this.broadcast();
      }
      // Persist player actions, wave boundaries and occasional checkpoints.
      if (boundary || now-this.checkpoint >= 10000 || !this.checkpoint) {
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
    if(d.room.team){
      if(d.pending)this.ctx.storage.setAlarm(Date.now()+30000);
      else this.ctx.storage.deleteAlarm();
      return;
    }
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
    if(d.room.team)return;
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
    this.flush();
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
      if(m.saved===true){
        if(m.kind!=='campaign'||m.map!==0||!Number.isInteger(m.crest)||m.crest<0||m.crest>63||
           (m.group!==undefined&&!boardKey(m.group)))return reject(ws,'Check your team settings.');
        if(m.label!==undefined&&!Expedition.nameOK(m.label))return reject(ws,'Check the team name.');
        room.team={id:crypto.randomUUID(),crest:m.crest,waves:0,bits:0,ranked:!!m.group};
        if(m.label)room.team.label=m.label;
      }
      this.data = {room,seats:{},...(room.team&&m.group?{group:m.group}:{})};
    }
    if (!this.data) return reject(ws,'Match not found. Check the code or ask for a new one.');
    const {room:r,seats} = this.data;
    if(!!r.team!==(m.saved===true))return reject(ws,r.team?'Use Saved teams → Join team for this code.':'Use Join match for this code.');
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
    if ((!r.team||r.s)&&!r.players.some(x=>x.id===r.host && x.online)) r.host = p.id;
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
    const r=this.data.room;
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
    // A team nickname belongs to this authenticated seat, never to the solo save.
    if(m.op==='nickname'){
      if(!r.team||typeof m.name!=='string'||!/^[A-Za-z0-9]{1,10}$/.test(m.name))
        return send(ws,{type:'error',message:'Choose a nickname with 1–10 letters or numbers.'});
      if(r.players.some(x=>x!==p&&x.name.toLowerCase()===m.name.toLowerCase()))
        return send(ws,{type:'error',message:'A teammate already has that nickname.'});
      p.name=m.name;
      this.commit();
      return;
    }
    if(m.op==='rename'){
      if(!r.team||p.id!==r.host||!Expedition.nameOK(m.label))
        return send(ws,{type:'error',message:'Only the host can set a valid team name.'});
      r.team.label=m.label;
      this.record('rename');
      this.commit();
      return;
    }
    if(m.op==='link'&&r.team&&r.host===p.id&&!this.data.group&&boardKey(m.group)){
      this.data.group=m.group;
      r.team.ranked=true;
      this.record('link');
      this.commit();
      return;
    }
    if(m.op==='release'&&r.team&&!r.s&&p.id===r.host){
      const other=r.players.find(x=>x.id===m.id&&!x.online);
      if(other){
        delete this.data.seats[other.id];
        r.players=r.players.filter(x=>x!==other);
        return this.commit();
      }
    }
    const error = Expedition.gate(r,m.op)||Squad.act(r,p.id,m);
    if (error) return send(ws,{type:'error',message:error});
    this.record(m.op);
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
    Squad.stopAuto(r);
    if(r.team){
      // The founding player stays in charge until the roster locks.
      // Closing or leaving never surrenders a saved team seat.
      if(r.s?.phase==='wave')r.paused=true;
      if(r.s&&p.id===r.host)r.host=r.players.find(x=>x.online)?.id??p.id;
      this.commit(false);
      return;
    }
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
