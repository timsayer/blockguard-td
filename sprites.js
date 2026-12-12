// Original block figures. Render once per outfit and reuse on the field and in the shop.
const heroes=['Ember','Frost','Boom','Volt','Ranger','Venom'],
powers=['Rapid fire','Slows enemies','Area blast','Chain lightning','Piercing shots','Poison cloud'],
tones=['#ff7036','#49ddff','#ffb32f','#b882ff','#84e450','#ff60b3'];
const spriteCache=new Map();
function figure(id,rank=0){
 const key=id+'-'+rank;
 if(spriteCache.has(key))return spriteCache.get(key);
 let img=document.createElement('canvas');img.width=img.height=256;
 let c=img.getContext('2d'); c.scale(2.56,2.56); c.translate(48,95);
 const white='#fff9da',dark='#201a39',gold='#ffbe26',ice='#56e3ff',ink='#0e122c';
 function tone(h,m){
  let v=parseInt(h.slice(1),16);
  return 'rgb('+[v>>16,(v>>8)&255,v&255].map(a=>m>0?Math.round(a+(255-a)*m):Math.round(a*(1+m)))+')';
 }
 function poly(a,h,line){
  c.beginPath();a.forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](x,y));c.closePath();
  c.fillStyle=h;c.fill();if(line){c.lineJoin='round';c.lineWidth=line;c.strokeStyle='#19142ab0';c.stroke()}
 }
 function box(x,y,w,h,d,col,border=.65){
   const u=d*.62,v=d*.39,t=w*.104;
   const A=[x,y],B=[x+w,y-t],C=[x+w,y+h-t],D=[x,y+h],E=[x-u,y-v],F=[x+w-u,y-t-v],G=[x-u,y+h-v];
   poly([A,B,C,D],col);poly([A,E,G,D],tone(col,-.36));poly([A,B,F,E],tone(col,.36));
   if(border){poly([E,F,B,C,D,G],'#00000000',border);poly([A,B,[B[0],B[1]+1.3],[x,y+1.3]],'#ffffff47')}
 }
 function tile(x,y,w,h,col){box(x,y-x*.104,w,h,0,col,0)}
 function eye(x,y,glow=false){
  tile(x,y,6,9,glow||ink);tile(x+.6,y,2.6,3,white);if(!glow)tile(x+1,y+6,4,2,'#534064')
 }
 let enemy=typeof id==='string';
 let p=enemy?({grunt:'#a041df',swift:'#fe4b66',tank:'#707498',shield:'#2174be',healer:'#00b979',boss:'#851655'})[id]:['#ef4b19','#4fbafa','#db3b1b','#6832d4','#229547','#b31d79'][id],
 q=tone(p,-.43),b=tone(p,.45),skin='#ffb36b',accent=rank>0?gold:white;
 // boots, cape and belt
 box(-14,-15,12,14,12,dark);box(4,-16,12,14,12,dark);
 box(-14,-32,30,23,14,q);box(-13,-31,29,13,13,p);
 box(-14,-13,30,5,14,'#5a3027');box(-1,-13,8,6,2,gold);
 box(-20,-30,10,14,11,p);box(-20,-18,10,9,10,q);
 box(17,-31,10,16,10,p);box(17,-17,10,8,10,q);
 if(enemy){
  box(-19,-54,47,36,21,p);tile(-17,-50,43,24,q);tile(-15,-48,39,21,dark);
  eye(-10,-43,id==='boss'?'#ff4b1a':gold);eye(14,-43,id==='boss'?'#ff4b1a':gold);
  tile(-12,-46,9,3,p);tile(12,-46,9,3,p);tile(-4,-30,5,6,white);tile(10,-30,5,6,white);
  if(id==='healer'){tile(-1,-58,10,4,white);tile(2,-61,4,10,white)}
  if(id==='tank'||id==='shield'){box(-20,-60,50,12,22,'#8d9cbb');tile(1,-54,6,17,'#9cafc9');box(-23,-31,21,22,6,p);tile(-15,-31,5,17,white)}
  if(id==='swift'){box(-23,-44,7,21,8,gold);box(-30,-43,8,13,8,gold);box(-35,-42,7,7,6,white)}
  if(id==='boss'||id==='grunt'){
   for(let x of [-17,21]){box(x,-61,9,9,8,accent);box(x+(x<0?-5:5),-68,7,9,7,accent)}
   if(id==='boss'){box(-18,-60,45,10,14,gold);for(let x of [-18,0,19])box(x,-72,8,14,7,gold);tile(0,-57,8,8,'#ff113d')}
  }
 }else{
  // oversized square helmets, inlaid faces and unique silhouettes
  box(-15,-65,44,36,23,p);
  if(id===0||id===1){
    let fur=id===0?'#ff7818':'#e8f8ff';
    box(-15,-65,44,36,23,fur);
    for(let x of [-17,17]){
      box(x,-77,12,14,9,id===0?dark:ice);box(x+1,-73,10,10,5,fur);box(x+4,-70,5,6,1,id===0?'#a73a23':'#9ce3ff');
    }
    if(id===1){tile(-13,-56,40,22,'#2c649d');tile(-10,-55,34,19,'#204274');box(-5,-76,13,12,10,'#84edff')}
    else{tile(-15,-43,44,12,white);tile(-15,-48,6,8,white);tile(23,-48,6,8,white);tile(4,-63,7,10,'#ffae22');}
    eye(-8,-52,id===1?ice:false);eye(16,-52,id===1?ice:false);
    if(id===0){box(-1,-41,17,10,3,white);tile(4,-45,8,5,dark);tile(-13,-44,6,3,'#ff9875');tile(22,-44,6,3,'#ff9875')}
    else{tile(-6,-40,4,8,white);tile(17,-40,4,8,white);tile(3,-41,8,3,'#8fc6ff')}
    box(-16,-30,34,7,12,id===0?'#c61f2a':'#009bd7');box(-23,-27,12,7,7,p)
  }else if(id===2){
    box(-15,-59,43,28,22,skin);tile(-15,-48,44,17,'#a53a1c');tile(-9,-43,32,19,'#ca4419');tile(-4,-39,20,20,'#f8661b');
    tile(-11,-54,36,10,skin);eye(-8,-53);eye(16,-53);box(2,-47,11,8,5,'#ff9060');
    box(-16,-67,46,14,23,'#63728b');box(-18,-58,50,6,11,gold);tile(2,-66,9,16,gold);
    for(let x of [-23,30]){box(x,-68,8,10,7,white);box(x+(x<0?-4:4),-76,7,10,6,white)}
  }else{
    tile(-11,-56,37,22,id===4?skin:dark);tile(-15,-36,44,7,q);
    eye(-6,-51,id===4?false:accent);eye(16,-51,id===4?false:accent);
    if(id===3){
      box(-22,-61,57,6,26,p);box(-13,-72,40,11,20,p);box(-6,-81,26,11,14,p);box(-7,-87,15,8,9,p);box(-15,-88,11,6,6,gold);
      tile(-12,-66,38,5,gold);tile(4,-69,8,9,ice);tile(0,-38,15,4,'#aa67ee')
    }else if(id===4){
      box(-15,-64,46,9,23,p);tile(-11,-56,12,5,'#74391a');tile(-11,-55,5,13,'#7a3b23');tile(21,-56,5,8,'#74391a');
      box(-17,-39,46,10,4,q);tile(-12,-39,40,4,'#60bd2f');
      for(let i=0;i<4;i++)box(-20-i*4,-62-i*5,7,8,5,i>2?gold:'#ed3723')
    }else{
      box(-15,-64,44,9,23,'#403255');box(-16,-41,46,14,4,'#403255');
      tile(0,-42,15,12,'#231738');tile(3,-40,9,7,'#90fc47');tile(6,-38,3,4,dark);
      box(-17,-60,48,6,24,p);box(-8,-74,24,9,13,p);box(-6,-80,16,8,8,b)
    }
  }
  if(rank>0){box(-21,-32,12,7,11,gold);box(18,-32,12,7,10,gold)}
  if(rank>=2){box(-13,-66,40,5,14,gold);for(let x of [-13,3,21])box(x,-73,6,8,5,gold)}
  // items in hand
  if(id===0||id===5){
    let f=id===0?'#ff3512':'#72e113';
    box(24,-34,18,18,12,f); box(29,-44,10,12,7,f); if(!id)box(27,-50,6,9,6,'#ff9124');
    else box(28,-48,12,6,7,'#75401e');
    tile(27,-31,10,10,id===0?gold:'#ceff30');tile(30,-31,4,6,white)
  }
  if(id===1||id===3){
    box(32,-40,6,35,6,id===1?'#3284d5':'#824323');box(28,-43,14,6,8,gold);
    box(29,-55,12,14,9,id===1?ice:'#feae12');box(32,-62,6,13,6,id===1?'#9bffff':'#ffe637');tile(33,-55,4,10,white)
  }
  if(id===2){
    box(22,-32,22,20,13,'#343251');box(26,-36,14,6,9,dark);box(30,-42,6,8,4,'#fa9c28');box(34,-46,6,6,4,'#fff43b');tile(25,-29,6,5,'#8186a6')
  }
  if(id===4){
    box(26,-54,2,49,1,white,0);
    for(let i=0;i<5;i++)box(28+[0,6,10,6,0][i],-53+i*10,6,12,5,i%2?'#a95f22':gold);
    box(21,-30,25,3,3,'#804723');box(41,-33,6,8,4,white)
  }
  box(22,-24,9,9,7,id===4||id===2?skin:q);
 }
 spriteCache.set(key,img);return img;
}
