// Original block figures. Render once per outfit and reuse on the field and in the shop.
const heroes=['Ember','Frost','Boom','Volt','Ranger','Venom'],
powers=['Rapid fire','Slows enemies','Area blast','Chain lightning','Piercing shots','Poison cloud'],
tones=['#ff7036','#49ddff','#ffb32f','#b882ff','#84e450','#ff60b3'];
const spriteCache=new Map();
const armourNames=['Starter','Bronze','Silver','Gold','Crystal','Legendary','Mythic'];
armourNames.push('Sunfire','Tempest','Eclipse','Aurora');
const armourLevels=[0,5,10,15,20,25,30,40,55,75,100];
const armourAt=level=>armourLevels.filter(n=>level>=n).length-1;
function figure(id,rank=0,weapon='',tier=0,mastery=0){
 const enemy=typeof id==='string';
 const badge=enemy?0:armourAt(Math.max(0,mastery|0)),suit=Math.min(6,badge);
 // Only distinct outfits occupy a sprite slot, even for very high ranks.
 rank=enemy?0:Math.min(2,Math.max(0,rank|0));
 if(enemy||!['c','d'].includes(weapon)||!tier){weapon='';tier=0}
 tier=Math.min(5,Math.max(0,tier|0));
 const key=[id,rank,weapon,tier,badge].join('-');
 if(spriteCache.has(key))return spriteCache.get(key);
 let img=document.createElement('canvas');img.width=img.height=256;
 let c=img.getContext('2d'); c.scale(2.56,2.56); c.translate(48,95);
 const white='#fff9da',dark='#201a39',gold='#ffbe26',ice='#56e3ff',ink='#0e122c';
 function tone(h,m){
  let v=parseInt(h.slice(1),16);
  return '#'+[v>>16,(v>>8)&255,v&255].map(a=>Math.round(m>0?a+(255-a)*m:a*(1+m)).toString(16).padStart(2,'0')).join('');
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
 function glint(x,y,col,size=3){
  tile(x-size,y-1,size*2,2,col);tile(x-1,y-size,2,size*2,col);tile(x-1,y-1,2,2,white)
 }
 function glow(x,y,col,radius){
  const g=c.createRadialGradient(x,y,0,x,y,radius);
  g.addColorStop(0,col+'db');g.addColorStop(.5,col+'70');g.addColorStop(1,col+'00');
  c.fillStyle=g;c.fillRect(x-radius,y-radius,2*radius,2*radius)
 }
 let p=enemy?({grunt:'#a041df',swift:'#fe4b66',tank:'#707498',shield:'#2174be',healer:'#00b979',boss:'#851655',dasher:'#ff6c16',ward:'#008a95',wisp:'#9027ed',titan:'#433158'})[id]:['#ef4b19','#4fbafa','#db3b1b','#6832d4','#229547','#b31d79'][id],
 q=tone(p,-.43),b=tone(p,.45),skin='#ffb36b',accent=rank>0?gold:white;
 const primary=weapon==='c';
 const gem=(primary?['#ff431a','#1ecdfa','#ff5c1d','#ffca15','#ffa528','#7cea28']:['#faff45','#9bfaff','#ffcfff','#47edff','#21ffa9','#dc73ff'])[id];
 const metal=primary?'#ffb32b':'#86e2ff';
 const trim=primary?'#613040':'#42389f';
 // Armour follows career mastery. Keep the face and signature colours
 // visible even under a complete suit, so each hero is easy to recognise.
 const plate=['', '#d47c40','#b7cbe7','#ffc229','#34dffd','#9b64f7','#fff2ae','#ff8c3c','#55b4ff','#c99bff','#65ffce'][badge];
 const inlay=['','#64383b','#304879','#a74712','#2055ac','#461795','#962fb6','#a52036','#173d9f','#452379','#006567'][badge];
 const light=suit===6?['#63ffff','#ffeb69','#bfffff','#ff75c8','#fff1ab'][badge-6]:suit===5?'#ffed75':suit===4?'#c2faff':white;
 if(suit>=4){
   glow(-18,-48,light,32);
   const base=badge>6?light:suit===6?'#ef62ef':plate;
   // A fan of crystal vanes turns into a gilded mantle at Mythic rank.
   for(let side of [-1,1]){
     for(let k=0;k<suit-2;k++){
       let x=(side<0?-40:36)+(side<0?k:-k),y=-51-(suit-4)*10+k*13;
       if(tier===5&&side<0)continue;
       box(x,y,9-k,15,6,k%2?light:base);
       box(x+2,y-4,5-k,6,3,light);
       tile(x+1,y,3,8,white);
       box(x-5*side,y+11,8,9,5,inlay);
     }
   }
 }
 if(tier===5){
  // A radiant wing or floating crystals mark the final tier from a distance.
  glow(-22,-45,gem,40);
  if(primary){
   for(let i=0;i<3;i++){
    const x=-39+i*5,y=-58+i*14;
    box(x,y,10,21-i*3,6,metal);tile(x+1,y,5,13-i*3,white);
    box(x+6,y+10,13,10,6,gem)
   }
  }else{
   for(const [x,y,r] of [[-40,-47,8],[-34,-65,6],[-34,-27,5]]){
    box(x,y,r,r*1.5,5,metal);tile(x+1,y+1,r-2,r,gem)
   }
  }
 }
 if(id==='dasher'){
  for(let i=0;i<3;i++){
   const x=-45+i*5,y=-48+i*13;
   box(x,y,25,6,3,i===1?'#fc2e17':gold);tile(x+2,y+1,18,3,'#fff4a2')
  }
 }
 if(id==='wisp'){
  glow(1,-43,'#d64fff',48);
  for(let i=0;i<4;i++)box(-25-i*5,-30-i*9,12-i*2,12-i*2,5,i%2?'#ff9dee':'#c230ff')
 }
 if(id==='titan'){
  for(let x of [-38,27]){
   box(x,-48,18,35,9,'#4c406b');box(x,-25,18,16,8,'#806182');tile(x+1,-21,16,4,'#ffa022')
  }
 }
 // boots, cape and belt
 box(-14,-15,12,14,12,dark);box(4,-16,12,14,12,dark);
 box(-14,-32,30,23,14,q);box(-13,-31,29,13,13,p);
 box(-14,-13,30,5,14,'#5a3027');box(-1,-13,8,6,2,gold);
 box(-20,-30,10,14,11,p);box(-20,-18,10,9,10,q);
 box(17,-31,10,16,10,p);box(17,-17,10,8,10,q);
 if(id==='dasher'){
  // Swept back head fins and a continuous visor distinguish the speed bursts.
  box(-18,-54,46,34,22,p);box(-24,-60,50,12,20,'#ee4514');
  for(let j=0;j<3;j++)box(-27+j*10,-65-j*5,12,11+j*5,9,j===2?'#fff362':gold);
  box(-18,-45,49,17,7,'#411f41');tile(-15,-41,43,9,'#ffc421');
  tile(-13,-39,39,5,'#fff9bf');tile(1,-40,5,8,dark);tile(19,-40,5,8,dark);
  tile(-14,-44,12,4,p);tile(-5,-41,9,3,p);tile(18,-43,12,4,p);
  box(-26,-42,9,11,6,white);tile(-24,-41,5,6,'#f92b22')
 }else if(id==='ward'){
  // A single watchful eye and twin shields.
  box(-17,-59,46,38,22,p);tile(-13,-53,38,26,dark);
  box(-18,-63,49,10,22,'#53e2cd');box(-4,-77,19,14,9,gold);
  box(0,-84,10,14,7,'#5bffed');tile(2,-80,4,9,white);
  tile(-4,-46,20,13,'#82fff1');tile(0,-49,12,19,'#82fff1');tile(4,-47,5,13,ink);tile(4,-47,3,5,white);
  for(let x of [-29,22]){
   box(x,-36,18,23,7,gold);box(x+3,-14,12,6,4,gold);
   tile(x+2,-34,14,19,'#005972');tile(x+7,-32,4,15,'#54f4dc');tile(x+4,-28,10,5,white)
  }
 }else if(id==='wisp'){
  box(-17,-57,45,35,20,'#b656f2');box(-10,-67,28,11,13,p);
  box(-12,-75,14,11,9,'#e453fd');box(-22,-81,10,8,7,'#ff8df6');
  tile(-13,-51,38,23,'#422274');eye(-8,-45,'#ffb7fe');eye(14,-45,'#ffb7fe');
  tile(0,-36,10,5,ink);tile(2,-34,6,4,'#ff73e7');
  for(let i=0;i<3;i++)box(-16+i*15,-24,10,11,5,i%2?p:'#f1a9ff');
  glint(34,-58,white,5);glint(-29,-22,'#ffb7fe',4)
 }else if(id==='titan'){
  // Heavy volcanic armour with a glowing core and swept horns.
  box(-23,-64,54,44,21,'#6b547d');box(-25,-69,58,13,19,'#836b8f');
  tile(-21,-53,50,26,'#331e41');tile(-19,-50,46,15,ink);
  for(let x of [-16,11]){
   tile(x,-47,13,8,'#ff411c');tile(x+2,-45,9,4,'#ffeb52');
   box(x,-31,12,15,6,'#a87984');tile(x+3,-27,5,9,'#522741')
  }
  for(let x of [-31,28]){
   const dx=x<0?-6:6;
   box(x,-69,12,19,8,'#ff7a16');box(x+dx,-77,10,15,7,gold);box(x+dx*1.6,-85,8,12,6,'#fff3a7')
  }
  box(-4,-77,16,23,8,'#502e59');tile(-1,-73,9,19,'#ff4215');tile(1,-70,5,12,'#fff557');
  box(-3,-49,14,15,6,'#836281');box(-5,-30,18,18,6,'#ff4614');tile(-1,-26,10,10,'#ffd52a');tile(1,-24,6,6,white)
 }else if(enemy){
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
  if(suit){
    for(let x of [-15,4]){
      box(x,-8,13,7,11,plate);
      tile(x+1,-6,11,2,inlay)
    }
    for(let x of [-22,18]){
      box(x,-31,12,10,10,plate);
      tile(x+1,-28,10,4,inlay);
      tile(x+5,-28,3,4,light)
    }
    box(-12,-22,28,10,4,plate);
    tile(-10,-19,24,4,inlay);
    box(-2,-23,10,12,3,inlay);tile(0,-21,6,8,light);tile(2,-19,3,4,p);
    // The circlet fits between the ears, brim or goggles.
    const h=id===2?-61:id===3?-64:-63;
    box(-16,h,46,6,8,plate);tile(-15,h+3,44,2,inlay);
    if(suit>=2)for(let x of [-15,22]){
      box(x,h-4,7,10,4,plate);tile(x+2,h-1,3,4,light)
    }
    if(suit>=3){
      box(0,h-7,12,14,5,plate);tile(2,h-4,8,9,inlay);tile(4,h-2,4,5,light);
      if(suit>=5)for(const x of [-8,15])box(x,h-8,5,10,4,light);
      if(suit===6){
        box(3,h-13,6,8,4,light);tile(4,h-11,4,4,'#ff70fc');
        glint(-28,-73,light,5);glint(33,-77,white,4);glint(-33,-9,'#ffadff',4)
      }
    }
  }
  // The alternate paths grow in hand, gain a socket, then an armoured glove,
  // a badge and finally their own magical trail and a radiant off-hand wing.
  if(weapon){
    if(tier>=2){
     box(-20,-23,10,7,9,trim);tile(-19,-21,8,5,metal);tile(-17,-20,4,3,gem)
    }
    if(tier>=3){
     box(-24,-31,14,10,9,metal);tile(-22,-29,10,6,trim);tile(-19,-29,4,6,gem);
     glow(36,-44,gem,18)
    }
    if(tier>=4){
     box(-12,-63,15,7,5,metal);tile(-10,-61,11,4,trim);tile(-7,-61,5,4,gem)
    }
    if(tier===5){
     glint(37,-76,white,4);glint(-33,-78,gem,5);glint(46,-27,gem,4)
    }
    c.save();c.translate(30,-18);c.scale(.75+tier*.05,.75+tier*.05);c.translate(-30,18);
    const grip=()=>{
      box(32,-42,6,39,6,trim);box(30,-12,10,7,7,metal);box(29,-39,14,7,8,metal);
      if(tier>=3)tile(34,-36,5,4,gem)
    };
    if(id===0&&primary){
     // Sun lance
     grip();
     box(25,-43,22,6,8,'#be4918');box(28,-61,16,21,9,'#ff7714');box(31,-70,10,17,6,gold);
     box(34,-77,5,14,4,'#fff488');tile(34,-64,5,25,white);
     tile(28,-55,4,14,'#ffdb27');tile(40,-54,4,14,gem);
     if(tier>=3)for(let x of [22,45])box(x,-51,5,12,4,gold)
    }else if(id===0){
     // Fireflies in a portable lantern
     box(30,-47,12,8,5,trim);box(25,-41,21,20,9,'#ec6921');
     tile(28,-38,15,14,gold);tile(31,-35,9,8,'#fffeb0');
     box(23,-45,25,6,9,'#ffcc25');box(23,-23,25,7,9,trim);tile(27,-21,17,5,metal);
     for(let [x,y] of [[38,-61],[44,-53],[31,-65]].slice(0,tier>=3?3:1)){
      glow(x,y,gem,9);tile(x-4,y-1,8,2,white);box(x-1,y,4,4,2,gem)
     }
    }else if(id===1&&primary){
     // Ice shard
     box(31,-39,8,29,6,'#025abd');
     for(let [x,y] of [[25,-49],[42,-53],[33,-65]]){
      box(x,y,7,-29-y,7,ice);box(x+2,y-8,5,10,5,'#baffff');tile(x+3,y+1,3,-32-y,white)
     }
     box(26,-32,21,7,8,'#266fc5');tile(29,-29,15,4,'#d1faff');
     if(tier>=3)glint(45,-62,ice,5)
    }else if(id===1){
     // Snow globe
     box(25,-49,23,24,13,'#69c8fe');tile(27,-48,19,18,'#3c7cca');
     tile(27,-33,19,7,white);tile(30,-38,11,6,'#adebff');tile(33,-42,5,7,white);
     glint(42,-44,white);tile(26,-47,3,7,white);
     box(24,-26,26,9,13,'#27539c');tile(26,-23,22,3,metal);
     if(tier>=3){glint(36,-58,ice,5);glint(46,-56,white,3)}
    }else if(id===2&&primary){
     // Magma core
     box(25,-44,23,24,14,'#2a1d34');tile(27,-42,19,18,'#c63b17');
     tile(27,-37,19,8,gem);tile(32,-42,9,18,'#ff9416');tile(33,-37,7,8,'#fff66c');
     box(24,-48,25,6,14,'#764058');box(24,-23,25,6,12,'#864251');
     for(let x of [28,41])box(x,-55,6,8,6,'#ffa70e');
     if(tier>=3){box(34,-58,6,11,6,'#ff531a');box(35,-64,4,8,4,'#fff57d')}
    }else if(id===2){
     // Star shower
     grip();box(30,-55,13,18,8,'#702eb6');box(24,-52,25,11,8,'#c87aff');
     box(32,-62,9,25,6,gold);box(26,-53,21,10,5,gold);
     tile(32,-50,8,8,white);glint(44,-63,gem,4);
     if(tier>=3)glint(26,-61,white,3)
    }else if(id===3&&primary){
     // Thunder rod
     grip();
     for(let [x,y,w,h] of [[38,-66,10,11],[31,-58,11,9],[25,-51,19,9],[34,-45,9,9],[30,-39,9,7]]){
      box(x,y,w,h,5,gold);tile(x+2,y,w-3,h-3,'#fffc88')
     }
     if(tier>=3){glint(46,-41,white,3);glint(29,-63,gold,4)}
    }else if(id===3){
     // Storm beacon
     grip();box(33,-60,8,21,8,'#604eff');tile(36,-58,4,20,white);
     for(let [x,y,s] of [[25,-54,9],[40,-56,9],[30,-63,13]]){
      box(x,y,s,s,7,ice);tile(x+1,y+1,s-3,s-4,'#ddffff')
     }
     box(25,-42,23,5,7,trim);tile(28,-39,17,3,metal);
     if(tier>=3){box(35,-73,4,10,4,metal);glint(37,-69,white,4)}
    }else if(id===4&&primary){
     // Hawk eye
     box(29,-31,13,16,9,'#723836');box(25,-42,16,15,9,'#be5730');
     box(30,-55,16,16,12,'#fff1d2');box(41,-46,9,7,7,gold);
     tile(35,-50,6,6,ink);tile(36,-50,2,2,white);tile(34,-53,11,3,'#d28f3e');
     box(23,-37,10,13,7,'#784038');tile(24,-35,8,3,metal);
     if(tier>=3){box(31,-60,9,5,5,'#ed4734');tile(33,-59,5,4,gold)}
    }else if(id===4){
     // Wind harp
     box(24,-34,23,10,8,'#056c80');
     for(let x of [24,42]){box(x,-59,6,29,6,gold);box(x,-64,6,9,7,gem)}
     for(let x of [31,35,39])tile(x,-53,2,23,white);
     box(24,-58,24,6,7,'#18ce91');box(27,-29,18,7,7,gold);
     if(tier>=3)glint(36,-64,gem,5)
    }else if(id===5&&primary){
     // Viper fang
     box(28,-35,17,18,9,'#30964a');box(34,-45,11,14,6,'#8bd428');
     box(26,-56,21,15,9,'#49ba26');tile(28,-55,17,6,'#194940');
     tile(29,-54,5,5,'#faff6b');tile(39,-54,5,5,'#faff6b');tile(28,-45,17,6,dark);
     for(let x of [29,41])box(x,-43,4,11,3,white);
     box(25,-28,22,6,8,gem);
     if(tier>=3){box(33,-61,9,5,5,gold);tile(36,-59,4,5,'#fd4f3d')}
    }else{
     // Spore bell
     box(32,-38,9,29,8,'#feeabe');box(28,-49,18,16,9,'#9b42d4');
     box(24,-41,26,10,10,'#e642c1');box(31,-55,12,8,8,gem);
     tile(26,-39,5,5,white);tile(34,-47,5,5,white);tile(42,-36,5,4,white);
     box(27,-31,18,5,6,'#fbdf83');
     if(tier>=3){glint(33,-60,ice,4);glint(46,-55,white)}
    }
    c.restore()
  }else if(id===0||id===5){
    let f=id===0?'#ff3512':'#72e113';
    box(24,-34,18,18,12,f); box(29,-44,10,12,7,f); if(!id)box(27,-50,6,9,6,'#ff9124');
    else box(28,-48,12,6,7,'#75401e');
    tile(27,-31,10,10,id===0?gold:'#ceff30');tile(30,-31,4,6,white)
  }
  else if(id===1||id===3){
    box(32,-40,6,35,6,id===1?'#3284d5':'#824323');box(28,-43,14,6,8,gold);
    box(29,-55,12,14,9,id===1?ice:'#feae12');box(32,-62,6,13,6,id===1?'#9bffff':'#ffe637');tile(33,-55,4,10,white)
  }
  else if(id===2){
    box(22,-32,22,20,13,'#343251');box(26,-36,14,6,9,dark);box(30,-42,6,8,4,'#fa9c28');box(34,-46,6,6,4,'#fff43b');tile(25,-29,6,5,'#8186a6')
  }
  else if(id===4){
    box(26,-54,2,49,1,white,0);
    for(let i=0;i<5;i++)box(28+[0,6,10,6,0][i],-53+i*10,6,12,5,i%2?'#a95f22':gold);
    box(21,-30,25,3,3,'#804723');box(41,-33,6,8,4,white)
  }
  box(22,-24,9,9,7,id===4||id===2?skin:q);
 }
 // Avoid retaining every possible combination of weapons and career armour.
 if(spriteCache.size>=160)spriteCache.delete(spriteCache.keys().next().value);
 spriteCache.set(key,img);return img;
}
function drawMythic(ctx,x,y,w,timeSeconds){
 ctx.save();
 for(let i=0;i<6;i++){
  const f=(timeSeconds*.67+i*.38+x*.004)%1,
   a=x+w*(i%2===0?1:-1)*(.34+.06*Math.sin(f*8+i)),
   b=y-w*(.03+f*.87),r=w*.055*Math.sin(f*Math.PI);
  ctx.fillStyle=i%3===0?'#fff176':i%3===1?'#8bffff':'#ffaaff';
  ctx.fillRect(a-r,b-r*.25,r*2,r*.5);
  ctx.fillRect(a-r*.25,b-r,r*.5,r*2)
 }
 ctx.restore()
}
