// Fortress omens. The simulation owns the gates and currents. The same
// deterministic forecast paints the warning *before* a player starts a wave.
globalThis.Fortress=(()=>{
 'use strict';
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 const raid=s=>s.phase==='build'?TD.fortress(s,s.wave+1):s.phase==='wave'?s.raid:null;
 const open=(s,r)=>s.phase==='build'||r.total-s.queue.length<=r.sentries.at(-1);
 function hint(s){
  const r=raid(s);
  if(!r)return '';
  if(r.kind==='storm')return r.calm?'Storm quiet · '+Math.ceil(r.calm)+'s':'Blue road speeds foes · Burst calms it!';
  if(s.phase==='wave'&&s.wave===40&&s.enemies.some(e=>e.sovereign===8))
    return 'Try Ranger · Aim at Strong!';
  if(r.kind==='bats'&&(open(s,r)||s.enemies.some(e=>e.bat)))
    return s.phase==='build'?'Red gate · Bats recharge Burst!':'Beat a bat · Burst ready 5s sooner!';
  return open(s,r)?'Mirror gate · Guard both entrances!':''
 }
 const tau=Math.PI*2;
 function shape(g,xy,fill,stroke,width=2){
  g.beginPath();
  for(let j=0;j<xy.length;j+=2)g.lineTo(xy[j],xy[j+1]);
  if(fill){g.closePath();g.fillStyle=fill;g.fill()}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}
 }
 function disc(g,x,y,r,h,fill,stroke,width=2){
  g.beginPath();g.ellipse(x,y,r,h,0,0,tau);g.fillStyle=fill;g.fill();
  if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}
 }
 function glow(g,x,y,r,col){
  const light=g.createRadialGradient(x,y,0,x,y,r);
  light.addColorStop(0,col);light.addColorStop(1,col.slice(0,7)+'00');
  g.fillStyle=light;g.fillRect(x-r,y-r,2*r,2*r)
 }
 // Hinged wings on the riders, with a smaller silhouette over their gate.
 function membrane(g,t,small=false){
  for(const sign of [-1,1]){
   g.save();g.scale(sign,1);g.rotate((small?-.17:.04)+Math.sin(t*10)*.26);
   const tip=[10,1,18,-12,31,-19,48,-18,43,-8,42,5,33,2,28,10,21,7,13,16];
   shape(g,tip,'#702455','#200f38',4);
   shape(g,[13,1,27,-10,46,-17,35,-7,29,7,23,4,15,9],'#ce325e');
   shape(g,[12,-1,24,-13,32,-17,46,-17,28,-9],'#ff985b');
   shape(g,[17,3,29,-8,43,-16,32,-6,27,7],'#4a1f51');
   g.restore()
  }
 }
 function wings(g,e,time){
  if(!e.bat)return;
  g.save();g.translate(e.x,e.y-9);g.lineJoin='round';
  membrane(g,reduced?.matches?0:time+e.id);
  g.restore()
 }
 function gate(g,s,r,t){
  const [x,y]=s.path[r.bend],next=s.path[r.bend+1];
  const bat=r.kind==='bats',edge=bat?'#ff6482':'#cb84ff',core=bat?'#d51a53':'#8739fa';
  g.save();g.translate(x,y);
  glow(g,0,-23,82,core+'c0');
  disc(g,0,4,45,14,'#150e32a0');
  disc(g,0,0,37,12,'#241234',edge,3);
  // The moving chevrons show which direction the new column will travel.
  g.save();g.rotate(Math.atan2(next[1]-y,next[0]-x));
  for(let j=0;j<3;j++){
   const xx=39+(15*j+t*18)%45,arrow=[xx,-9,xx+8,0,xx,9];
   shape(g,arrow,null,'#301438',8);shape(g,arrow,null,edge,4)
  }
  g.restore();
  shape(g,[-34,1,-34,-43,-27,-43,-27,-54,-15,-54,-15,-61,15,-61,15,-54,27,-54,27,-43,34,-43,34,1],
   '#352043','#120b2c',4);
  for(const d of [-1,1]){
   g.save();g.scale(d,1);
   for(let j=0;j<3;j++){
    const k=-44+j*15;
    g.fillStyle=j===1?'#8a649e':'#6a528e';g.fillRect(24,k,10,13);
    g.fillStyle='#d7bed8';g.fillRect(24,k,10,3);
    g.fillStyle='#27143b';g.fillRect(30,k+3,4,10)
   }
   shape(g,[23,-2,23,-30,35,-35,40,-5,33,1],'#31224e','#180e34');
   shape(g,[31,-35,35,-20,31,-13,27,-21],edge);
   shape(g,[12,-58,25,-54,31,-43,22,-44,15,-52],'#978cc2');
   g.restore()
  }
  const door=[-22,0,-22,-34,-16,-44,-8,-49,8,-49,16,-44,22,-34,22,0,11,4,-11,4];
  shape(g,door,'#14072c',edge,4);
  glow(g,0,-19,31,core);
  for(let j=0;j<3;j++){
   const p=((t*.48+j/3)%1);
   disc(g,0,-20,3+p*16,4+p*18,'transparent',j===0?'#fff0bd':edge,1.8)
  }
  if(bat){
   g.save();g.translate(0,-54);g.scale(.75,.72);
   membrane(g,t,true);
   shape(g,[-14,-18,0,-9,14,-18,12,7,0,14,-12,7],'#3b143f','#180f36',3);
   g.fillStyle='#ffbf53';g.fillRect(-10,-4,7,6);g.fillRect(3,-4,7,6);
   g.restore()
  }else{
   shape(g,[-18,-63,-9,-59,0,-71,9,-59,18,-63,14,-50,-14,-50],'#ffc544','#3d1744',3);
   shape(g,[0,-66,7,-57,0,-48,-7,-57],edge,'#fffcc4')
  }
  const spark=37+(Math.sin(t*3)*3);
  for(let j=0;j<10;j++){
   const h=(t*19+j*8)%76;
   g.fillStyle=j%3?'#fffbd8':edge;
   g.fillRect((j%2?-1:1)*(spark+Math.sin(j*9+t*3)*8),-h,3,4)
  }
  g.restore()
 }
 // Draw a translucent strip respecting the path's length and direction.
 function current(g,s,[a,b],t,calm){
  const n=s.lengths.findIndex(d=>d>a);
  const [x,y]=s.path[n-1],[x1,y1]=s.path[n];
  g.save();g.translate(x,y);g.rotate(Math.atan2(y1-y,x1-x));
  g.translate(a-s.lengths[n-1],0);
  const w=b-a;
  g.fillStyle=calm?'#466e9740':'#164ddb9c';g.fillRect(0,-21,w,42);
  for(const d of [-1,1]){
   g.fillStyle=calm?'#94d0ff':'#18f7ff';g.fillRect(0,d*19-2,w,4);
   if(!calm)for(let j=0;j<9;j++){
    const px=(t*75+47*j)%(w-13);
    g.fillStyle='#ecffff';g.fillRect(px,d*18,12,2)
   }
  }
  if(!calm)for(let j=0;j<7;j++){
   const xx=(t*43+j*(w-15)/7)%(w-15);
   shape(g,[xx,-11,xx+11,0,xx,11],null,'#0d3a8a',8);
   shape(g,[xx,-11,xx+11,0,xx,11],null,'#aefbff',4)
  }
  g.restore()
 }
 function cloud(g,x,y,t,calm){
  g.save();g.translate(x+4*Math.sin(t*1.9),y+2*Math.sin(t*2.2));
  const top=[-50,0,-50,-16,-35,-16,-35,-29,-20,-29,-20,-37,9,-37,9,-31,21,-31,21,-22,33,-22,33,-15,45,-15,45,-3,52,-3,52,11,-39,11,-39,7,-50,7];
  shape(g,top,calm?'#7f98aa':'#204987','#141b4a',4);
  shape(g,[-48,-5,-48,-14,-33,-14,-33,-27,-18,-27,-18,-35,8,-35,8,-29,19,-29,19,-20,31,-20,31,-13,43,-13,43,-6,29,-6,29,-11,14,-11,14,-19,-11,-19,-11,-15,-26,-15,-26,-6],calm?'#c7dceb':'#518acf');
  shape(g,[-18,-27,-18,-35,8,-35,8,-29,-12,-29,-12,-26],calm?'#e8faff':'#97e9ff');
  if(!calm){
   shape(g,[-37,5,-37,-1,-19,-1,-19,3,5,3,5,-5,30,-5,30,4,47,4,47,10,-37,10],'#202056');
   glow(g,0,11,40,'#79faff90');
   shape(g,[-6,-10,13,-10,4,6,17,6,-11,36,-5,16,-18,16],'#ffe462','#202868',4);
   shape(g,[-4,-8,7,-8,-1,7,11,7,-6,25,1,11,-11,11],'#fffbd5');
   for(let j=0;j<7;j++){
    const h=(t*67+j*12)%34;
    const xx=(j<3?-1:1)*(18+9*(j%4));
    shape(g,[xx,14+h,xx-4,22+h],null,'#77deffbd',2)
   }
  }
  g.restore()
 }
 function storm(g,s,r,t){
  for(const strip of r.strips)current(g,s,strip,t,r.calm);
  const [start,end]=r.strips[0],mx=(start+end)/2-10;
  const sx=r.strips[1][0]===1210?666:536;
  // Lightning follows the marked road and sits underneath all combatants.
  for(const [x,y] of [[mx,311],[sx,101]]){
   if(!r.calm){
    const dx=11*Math.sin(t*3.2);
    const bolt=[x,y,x+dx-9,y+23,x+dx+6,y+21,x-10,y+45,x+4,y+41,x+dx,y+60];
    shape(g,bolt,null,'#3599ffae',10);shape(g,bolt,null,'#baf8ff',4);
    glow(g,x+dx,y+59,33,'#55faffb0')
   }
   cloud(g,x,y,t,r.calm)
  }
 }
 function ground(g,s,time){
  const r=raid(s);
  if(!r)return;
  const t=reduced?.matches?0:time;
  g.save();g.lineJoin='round';g.lineCap='round';
  if(r.kind==='storm')storm(g,s,r,t);
  else if(open(s,r))gate(g,s,r,t);
  g.restore()
 }
 function draw(g,s,time){
  const r=s.raid;
  if(s.phase!=='wave'||r?.kind!=='storm'||r.calm)return;
  // Little sparks follow the boosted pack, never covering faces or life bars.
  const t=reduced?.matches?0:time;
  g.save();g.lineCap='round';
  for(const e of s.enemies)if(e.kind!=='boss'&&e.kind!=='titan'&&r.strips.some(([a,b])=>e.dist>=a&&e.dist<b)){
   const x=e.x+Math.sin(t*6+e.id)*4;
   shape(g,[x-13,e.y+8,x-4,e.y+4,x-5,e.y+10,x+7,e.y+5],null,'#89ffff',3)
  }
  g.restore()
 }
 return {ground,draw,hint,wings}
})();
