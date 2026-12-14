// Blockguard story theatre. All scenery, effects and characters run locally.
;(()=>{
  'use strict'
  const names=['Brambleback','Frostbite','Cinderhorn','Spikeclaw','Petalwing','Mossjaw','Moonblink','Ticktock','Shadow King']
  const crystals=['Tide','Ice','Flame','Sun','Bloom','Leaf','Moon','Time']
  const light=['#28ffca','#63eaff','#ff581c','#ffdc35','#ff78be','#a8f427','#bb8dff','#ff9a27','#e965ff']
  const armour=['#259468','#2485cb','#872e48','#c75e21','#de3e87','#467a42','#53479b','#bf6026','#382061']
  const dark='#121834',snow='#fffbe7',brass='#ffbc34'
  const {sin,cos,PI}=Math, tau=2*PI
  const clamp=n=>Math.max(0,Math.min(1,n))
  const ease=n=>clamp(n)**2*(3-2*clamp(n))
  function tint(hex,k){
    const n=parseInt(hex.slice(1),16)
    return '#'+[n>>16,n>>8&255,n&255].map(v=>Math.round(v+k*(k>0?255-v:v)).toString(16).padStart(2,'0')).join('')
  }
  function surface(w,h=w){
    const el=document.createElement('canvas')
    el.width=w; el.height=h
    return el
  }
  function brush(c){
    function poly(a,col,border=0){
      c.beginPath()
      for(let i=0;i<a.length;i+=2)c[i?'lineTo':'moveTo'](a[i],a[i+1])
      c.closePath();c.fillStyle=col;c.fill()
      if(border){c.lineJoin='round';c.strokeStyle='#100d2480';c.lineWidth=border;c.stroke()}
    }
    function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
    function oval(x,y,w,h,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fill()}
    function halo(x,y,r,col,a='ff'){
      const g=c.createRadialGradient(x,y,0,x,y,r)
      g.addColorStop(0,col+a);g.addColorStop(1,col+'00');rect(x-r,y-r,2*r,2*r,g)
    }
    function glint(x,y,r,col=snow){
      poly([x,y-r,x+r*.25,y-r*.22,x+r,y,x+r*.25,y+r*.22,x,y+r,x-r*.25,y+r*.22,x-r,y,x-r*.25,y-r*.22],col)
    }
    return {poly,rect,oval,halo,glint}
  }
  const gems=[],bosses=[]
  function gem(i){
    if(gems[i])return gems[i]
    const pic=surface(160),ctx=pic.getContext('2d'),{poly,glint}=brush(ctx)
    const g=light[i]
    poly([80,5,130,46,130,88,80,155,30,88,30,46],tint(g,-.72),5)
    poly([80,5,130,46,105,59,78,18],tint(g,.55))
    poly([80,5,30,46,52,59,105,59],snow)
    poly([30,46,52,59,54,94,30,88],tint(g,.42))
    poly([52,59,105,59,105,95,54,94],g)
    poly([105,59,130,46,130,88,105,95],tint(g,-.28))
    poly([30,88,54,94,80,155],tint(g,-.14))
    poly([54,94,105,95,80,155],tint(g,-.31))
    poly([105,95,130,88,80,155],tint(g,-.53))
    poly([54,94,105,95,78,105],tint(g,.45))
    glint(47,54,19); glint(83,78,9);glint(85,120,5)
    return gems[i]=pic
  }
  // Pixel armour is built from bevelled blocks in oblique projection.
  // Each guardian has a different silhouette so it reads at battlefield sizes.
  function boss(i){
    if(!Number.isInteger(i)||i<0||i>8)i=8
    if(bosses[i])return bosses[i]
    const pic=surface(256),c=pic.getContext('2d')
    c.scale(2.56,2.56)
    const {poly,glint,halo}=brush(c)
    const base=armour[i],glow=light[i],metal=tint(base,.28),shadow=tint(base,-.44)
    const gold=i===8?'#ffc744':i===1?'#c9f8ff':brass
    // Place shapes in front-face coordinates, then project the shared slant.
    c.transform(1,-.08,0,1,0,4)
    function box(x,y,w,h,d,col,b=0.78){
      const a=.58*d,f=.44*d,X=x+w,Y=y+h
      poly([x,y,x-a,y-f,x-a,Y-f,x,Y],tint(col,-.38))
      poly([x,y,x-a,y-f,X-a,y-f,X,y],tint(col,.34))
      poly([x,y,X,y,X,Y,x,Y],col)
      if(b){poly([x-a,y-f,X-a,y-f,X,y,X,Y,x,Y,x-a,Y-f],'#00000000',b);poly([x,y,X,y,X,y+1,x,y+1],'#ffffff36')}
    }
    const plate=(x,y,w,h,col)=>box(x,y,w,h,0,col,0)
    const sides=fn=>{for(const s of [-1,1])fn(s,55+s*26)}
    // Cloak, wings and side ornaments lie behind the shoulders.
    if(i===8){
      poly([28,40,76,40,98,85,82,82,80,94,53,85,17,91,3,82,9,66],'#4b157f',1.5)
      poly([24,48,42,65,6,82,14,75,13,67],'#8f2ed0')
      poly([67,53,81,59,94,83,80,74],'#8f2ed0')
    }
    if(i===4||i===6){
      sides((s,x)=>{
        for(let j=0;j<3;j++){
          let a=x+8*s-7
          box(a,24+j*15,16,24-j*3,9,j===1?gold:metal)
          plate(a+3,27+j*15,10,12,glow)
          plate(a+4,30+j*15,4,7,snow)
        }
        box(x-6,28,11,33,6,shadow)
      })
    }
    if(i===3||i===5){
      sides((s,x)=>{
        box(x+8*s-6,29,11,38,8,i===3?'#6fba40':shadow)
        box(x+8*s-5,20,8,15,5,i===3?gold:glow)
      })
    }
    for(const x of [34,59]){
      box(x,80,17,14,15,dark)
      box(x,84,18,8,12,shadow)
      plate(x+2,88,14,2,gold)
    }
    box(30,48,48,34,17,shadow);box(34,53,40,22,14,base)
    box(32,75,44,7,13,dark);plate(36,77,36,3,gold)
    if(i===2||i===1||i===8){
      sides((s,x)=>{
        box(x-6,28,12,21,9,shadow)
        box(x+3*s-5,18,10,18,7,i===8?gold:glow)
        box(x+6*s-3,11,6,14,5,i===1?snow:tint(glow,.55))
      })
    }
    box(28,30,53,35,24,base)
    box(29,35,52,23,7,shadow)
    plate(31,37,48,18,dark)
    for(const x of [35,62]){
      plate(x,41,13,9,glow);plate(x+3,43,7,5,snow)
      halo(x+6,46,13,glow,'85')
      poly(x<55?[31,36,49,40,49,44,31,40]:[60,40,78,36,78,40,60,44],dark)
    }
    box(27,27,55,9,22,metal)
    if(i===0){
      box(25,26,62,9,14,'#643f36')
      for(let j=0;j<4;j++)box(24+j*15,20-(j%2)*6,18,12,13,j%2?'#64b821':'#90d951')
      box(47,13,14,12,10,'#35cc63')
      box(30,52,47,12,10,'#905330')
      for(let x of [32,68])box(x,48,8,12,5,snow)
      plate(45,53,16,5,dark)
    }else if(i===1){
      for(let j=0;j<3;j++)box(32+j*18,j===1?9:17,11,j===1?24:16,8,glow)
      box(35,54,39,12,9,'#a3efff')
      for(let x of [39,60])box(x,58,7,13,6,snow)
      box(47,51,14,9,5,shadow)
    }else if(i===2){
      box(43,20,23,16,10,shadow)
      box(47,14,14,19,7,'#ff6219')
      plate(52,15,5,16,'#fff14c')
      box(33,55,41,12,8,dark);plate(35,56,37,5,glow)
      for(let x of [35,48,62])box(x,58,7,9,4,'#ffd894')
    }else if(i===3){
      for(let x of [32,48,65])box(x,x===48?10:17,11,x===48?21:14,8,x===48?gold:'#80bc25')
      plate(28,29,52,4,gold)
      box(39,52,31,14,12,'#e88e32')
      for(let x of [44,59])plate(x,55,6,5,dark)
    }else if(i===4){
      for(const [x,y] of [[39,18],[57,17],[47,11],[48,25]])box(x,y,14,14,7,'#ffabcf')
      box(48,19,12,12,8,'#fff03b')
      for(let x of [32,64])plate(x,51,12,3,'#ff5c92')
      plate(50,52,9,4,snow);box(47,56,15,6,6,'#ffc440')
    }else if(i===5){
      box(33,19,42,15,17,'#94924b');box(45,13,20,12,10,base)
      for(let x of [39,50,61])plate(x,24,7,6,glow)
      box(31,51,47,15,12,'#69b345')
      plate(32,56,45,6,dark);for(let x=35;x<=69;x+=11)plate(x,56,6,5,snow)
      box(45,48,21,9,7,shadow)
    }else if(i===6){
      box(35,20,38,11,15,'#927aee')
      box(45,13,15,15,8,gold);plate(50,13,11,10,metal)
      plate(31,35,47,20,shadow);plate(39,36,31,19,dark)
      plate(44,39,22,12,glow);plate(51,37,7,16,dark);glint(56,43,5)
      for(let x of [32,45,58,71])box(x,57,8,10+(x%2)*4,6,metal)
    }else if(i===7){
      box(34,18,38,10,17,shadow)
      box(49,11,11,9,5,gold)
      for(let x of [33,61]){
        box(x,38,17,16,5,gold);plate(x+2,40,13,12,dark);plate(x+5,42,8,7,glow);plate(x+7,44,4,4,snow)
      }
      box(40,55,30,9,6,dark)
      for(let x=42;x<68;x+=5)plate(x,57,3,5,gold)
      box(19,29,10,25,10,gold)
    }else{
      box(26,28,57,7,14,shadow)
      box(30,23,49,8,12,gold)
      for(let x of [30,49,68]){
        const y=x===49?7:13
        box(x,y,11,27-y,8,gold);plate(x+3,y+2,5,7,glow);glint(x+5,y+4,3)
      }
      box(47,26,15,11,6,'#a055df');plate(51,27,8,8,'#ff84f6');glint(54,30,5)
      for(let j=0;j<3;j++)box(38+j*12,55,10,j===1?17:12,6,'#562c89')
      box(51,39,7,19,6,'#66319b')
    }
    sides((s,x)=>{
      box(x-8,61,18,21,10,shadow);box(x-9,59,19,11,10,metal)
      box(x-6,71,14,11,8,base);plate(x-5,65,14,3,gold)
      if(i===3||i===0)for(let j=0;j<2;j++)box(x-7+j*9,78,6,8,4,snow)
      else if(i===8||i===2)box(x-5,53,10,10,6,gold)
      else plate(x-1,72,4,7,glow)
    })
    box(46,67,17,15,8,gold)
    plate(48,69,13,11,shadow);halo(54,74,14,glow)
    glint(54,74,8,glow);glint(54,74,4)
    return bosses[i]=pic
  }

  // A side view of each kingdom. The castle, mountains and meadow scroll
  // independently. Only small animated details are repainted each frame.
  const skies=[
    ['#1061bb','#64ddfc','#ffefab','#4caaac','#257964','#7cd739'],
    ['#2448b4','#7bceff','#e9feff','#4a90cf','#2761a4','#e9fdff'],
    ['#401650','#ef4740','#ffcb5e','#884058','#431f47','#ff5f1b'],
    ['#613389','#ff8758','#fff297','#c95d3e','#963c37','#ffc145'],
    ['#7e52cb','#fd9cb8','#ffecbb','#bd658a','#873e7c','#ffb4ca'],
    ['#00546a','#51ca9b','#f8ff91','#277973','#094e53','#80ce3d'],
    ['#111239','#442b95','#ff88bc','#402b78','#191949','#8b67d2'],
    ['#22338e','#ff8059','#ffe582','#9e5361','#38375c','#dd8c30'],
    ['#110e35','#4f2099','#fc6ad4','#421e72','#1b163e','#9747bc']
  ]
  const cache=new Map()
  function scenery(i){
    if(cache.has(i))return cache.get(i)
    const [top,mid,bottom,far,near,grass]=skies[i]
    const night=i===8||i===6
    let seed=i+17
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    const sky=surface(1080,460),land=surface(1080,460),stage=surface(1080,460)
    {
      const c=sky.getContext('2d'),{rect,halo,oval,glint}=brush(c)
      const g=c.createLinearGradient(0,0,0,345)
      g.addColorStop(0,top);g.addColorStop(.56,mid);g.addColorStop(1,bottom)
      rect(0,0,1080,460,g)
      halo(735,137,211,night?'#ff4cf2':bottom)
      oval(735,137,70,70,night?'#ffc9ff':'#ffffbf')
      if(i===8)oval(735,137,63,63,'#281755')
      if(i===6)oval(756,121,61,61,mid)
      if(night)for(let j=0;j<80;j++)glint(rand()*1080,rand()*210,rand()*3+1,'#ffffffa0')
      for(let j=0;j<26;j++){
        const x=rand()*1120-70,y=rand()*210+35
        for(let u=0;u<3;u++)rect(x+rand()*90,y+u*9,48+rand()*90,10,night?'#ffc3ff14':'#ffffff40')
      }
      for(let q=0;q<2;q++){
        for(let x=0;x<1080;x+=15){
          const h=81*sin(x/125+q*3)+37*sin(x/45+i)+rand()*15
          const y=Math.round((245+62*q+h)/15)*15
          rect(x,y,15,430,q?far:far+'80')
          if(i===1||i===0)rect(x,y,15,20,i===1?'#ffffffa8':'#d6f7e960')
        }
      }
    }
    {
      const c=land.getContext('2d'),{rect,poly,halo}=brush(c)
      for(let x=0;x<1080;x+=19){
        const y=302+Math.floor(2*cos(x/44)+3*sin(x/122)+rand()*1.5)*14
        rect(x,y,20,200,near);rect(x,y,20,8,tint(near,.17))
      }
      // Keep with four lantern turrets, central gate and pennants.
      const stone=night?'#3f266e':tint(far,.35),roof=night?'#713199':i===1?'#318bdf':'#b83556'
      const lamps=night?'#ff7cf4':'#ffe581'
      function tower(x,y,w){
        rect(x,y,w,330-y,stone)
        rect(x+w*.6,y,w*.4,330-y,tint(stone,-.38))
        rect(x-4,y,w+8,10,tint(stone,.3))
        rect(x-4,y+10,w+8,4,tint(stone,-.33))
        for(let k=0;k<4;k++){
          rect(x-8+8*k,y-10*(k+1),w+16-k*16,11,tint(roof,k*.08))
        }
        rect(x+w/2-2,y-69,4,34,night?stone:brass)
        poly([x+w/2,y-68,x+w/2+32,y-65,x+w/2+25,y-59,x+w/2+33,y-51,x+w/2,y-54],night?'#fe4abc':'#ff435a')
        for(let j=0;j<2;j++){
          rect(x+8+j*14,y+24,8,19,near)
          rect(x+10+j*14,y+26,4,12,lamps)
          halo(x+12+j*14,y+32,16,lamps,'96')
        }
      }
      tower(477,196,46);tower(570,184,46);tower(513,128,68)
      rect(447,219,188,107,stone)
      for(let j=0;j<12;j++)rect(447+j*16,209,9,12,stone)
      rect(447,219,188,8,tint(stone,.37))
      rect(447,228,188,9,tint(stone,-.3))
      rect(513,265,62,66,near);rect(524,254,40,12,near)
      for(let j=0;j<5;j++)rect(516+j*12,266,6,20,tint(stone,-.3))
      tower(413,204,54);tower(616,204,54)
      rect(307,315,477,52,near)
      for(let j=0;j<70;j++)rect(312+rand()*465,316+rand()*42,rand()*18,5,far)
      for(let j=0;j<18;j++){
        const x=rand()*1080,y=340-rand()*39
        rect(x,y,107,60,near)
        rect(x+12,y-18,73,21,near)
      }
    }
    {
      const c=stage.getContext('2d'),{rect,poly}=brush(c)
      const tree=i===4?'#f58ab8':i===1?'#d6faff':i===8?'#68268b':i===3?'#489968':tint(near,.09)
      for(const dir of [-1,1]){
        for(let j=0;j<4;j++){
          const x=540+dir*(359+49*j),y=234-j*51+rand()*46
          rect(x-18,y,36,320,near)
          for(let n=0;n<3;n++){
            const X=x-73+n*21,Y=y-n*40,W=146-n*42
            rect(X,Y,W,61,tint(tree,n*.15))
            rect(X,Y+45,W,16,tint(tree,-.23))
            rect(X,Y,W,9,tint(tree,.49))
            rect(X+W*.7,Y,W*.3,45,tree)
            if(i===4||i===0)rect(X+12,Y+22,11,10,i===4?snow:'#ff6559')
          }
        }
      }
      rect(0,354,1080,112,near)
      rect(0,354,1080,47,grass)
      for(let j=0;j<61;j++){
        const x=j*18,y=396+Math.floor(rand()*4)*7
        rect(x,y,19,48,tint(near,rand()*.3-.09))
        rect(x,y-9,19,10,tint(grass,-.24))
        rect(x+2,355+rand()*23,15,4,rand()>.5?'#ffffff52':'#00000024')
        if(j<13||j>45){
          const h=13+rand()*30
          poly([x,357,x-6,355-h,x+10,343,x+16,348-h,x+18,357],grass)
          if(j%3===1)rect(x,350-h,12,11,light[i])
        }
      }
      const g=c.createLinearGradient(0,360,0,460)
      g.addColorStop(0,'#10093200');g.addColorStop(1,'#100932aa');rect(0,360,1080,100,g)
    }
    if(cache.size>=3)cache.delete(cache.keys().next().value)
    cache.set(i,[sky,land,stage])
    return cache.get(i)
  }

  // Each shot lists the action, speaker, line, duration and voice position.
  const challenge=[
    'My vines will heal my friends as fast as you can hit them!',
    'Feel that chill? Your heroes will be frozen to the spot!',
    'When I roar, I race ahead in a burst of fire!',
    'Think I’m alone? My Dashers are waiting under the sand.',
    'Every petal is a shield. Try getting through those!',
    'Listen to the temple drums. My guards are coming!',
    'Now you see me. Now I’m halfway down the road!',
    'Watch the clock. I can wind back the damage you deal!',
    'Eight locks. Eight keys. Thank you for bringing them all to my door, Captain.'
  ]
  const tips=[
    'Place us near bends so we can hit the same monster twice.',
    'Spread us out along the path so someone can always help.',
    'It’s a short road. Put Frost near the start to slow them down.',
    'Cover both crossings. Save Burst for the Dashers.',
    'Aim across the middle. Use Burst to break those shields!',
    'Put Ranger inside the loop. Try Hawk eye against those guards.',
    'Leave a hero near the end to catch anyone who jumps ahead.',
    'Try Venom. Poison stops that pesky clock from turning back!',
    'Aim at the strongest enemy. Watch for the king’s sudden charge!'
  ]
  const restored=[
    'The tide is back! Look at the little boats coming home.',
    'The river is thawing. I can hear the waterfall again!',
    'The mountain has gone quiet. Even the dragons are asleep.',
    'The sandstorm has cleared. We can see the road for miles!',
    'Every tree is bursting into flower at once!',
    'The little stone guards are dancing again!',
    'The lanterns are shining all across the marsh!',
    'Hear that ticking? The great clock is running again!'
  ]
  // Map indices always follow the atlas. Milestone indices are wave numbers.
  const titles=['The Eight Kingdoms','The King’s Return','The Final Darkness','One Last Spark']
  const quests=[
    'Recover eight crystals and defeat the Shadow King.',
    'Free the eight guardians from the Shadow King’s mirrors.',
    'Relight eight beacons and bring back the sun.',
    'Guard the last spark in a dream where one slip wakes you.'
  ]
  const king=names[8]
  const prologues=[null,[
    ['mirror','Ember','Frost, your reflection just winked at me.'],
    ['mirror','Frost','Ember… that’s not my reflection.'],
    ['mirrorKing',king,'Surprise! You cracked my crown. I made mirrors from the pieces!'],
    ['mirrorKing',king,'One for every guardian. The real ones are stuck inside.'],
    ['mirrorFoe',names[0],'Help! My reflection has stolen my boots! And my army!'],
    ['march','Frost','Those copies are stronger. They’re heading straight for us!'],
    ['mirror','Ember','See the cracks? Beat each copy and its mirror will break.'],
    ['team','Frost','We’ve got our old team back, captain. Let’s rescue Brambleback!']
  ],[
    ['eclipse','Frost','It’s nearly noon. Why are the stars still out?'],
    ['eclipse','Ember','The sun! Something’s taking a bite out of it!'],
    ['eclipseKing',king,'I lost my crown. I lost my mirrors. But I kept my shadow.'],
    ['eclipseKing',king,'Look how big it’s grown! It can swallow the whole sun!'],
    ['beacon','Frost','My gran told me about these towers. Each one holds a tiny sunrise.'],
    ['beacon','Ember','The crystals! One in each tower should wake them up.'],
    ['march','Frost','The king’s sent shadow copies of our friends to stop us.'],
    ['team','Ember','We’ll light all eight beacons. Then we’ll take the dawn to his door!']
  ],[
    ['spark','Frost','I fell asleep in my bed. Why am I standing on a cloud?'],
    ['dreamKing','Dream King','Welcome to my nightmare! In here, you have just ONE life.'],
    ['spark','Ember','See that little spark? It’s the last light in our dream.'],
    ['march','Frost','Let one enemy through and we wake up. Even a tiny one!'],
    ['spark','Ember','The dream changes each time we try. Think we can outsmart it?']
  ]]
  // Each campaign closes the current story before the first hint of the next.
  // A blue spark travels from the King's crown to the final cup.
  const finales=[[
    ['break',king,'My crown! No. I can hear the ferry bell again.'],
    ['guard','Frost','The crystals are back in the sky. All eight of them!'],
    ['trophy','Ember','The Bronze cup! Captain, you saved every kingdom!'],
    ['shard','Ranger','Shh. Something fell off his crown. Do you see that blue spark?',0],
    ['reflection','Venom','Ranger, step back. There’s a face in the glass!'],
    ['reflection',king,'Even a tiny piece of a crown makes a very good mirror…']
  ],[
    ['shatter',king,'The last mirror! Who let that boy in the floury boots through?'],
    ['parade','Frost','Eight guardians, all free. And Brambleback’s got his boots back!'],
    ['trophy','Ember','The Silver cup! Boom, did you get our picture?'],
    ['portrait','Boom','Better. I painted it myself! Eight guardians and… nine shadows?',0],
    ['escape','Volt','Your paint’s running, Boom. It’s running up the sky!'],
    ['eclipse','Frost','The king’s shadow! It’s going for the sun!']
  ],[
    ['break',king,'Take the crown. Just let me hear that second bell once more.'],
    ['dawn','Frost','Look! The first ray of sunshine!'],
    ['trophy','Ember','The Gold cup! From the first crystal to the last shadow, we did it!'],
    ['breakfast','Frost','Pancakes for everyone! Save the biggest one for {captain}!'],
    ['lastPage','Ember','All eight kingdoms are safe. Goodnight, {captain}.'],
    ['dream','Ember','Frost? A spark just flew out of the Gold cup.'],
    ['flock','Frost','It’s spelling a name in the sky… {captain}!'],
    ['dreamKing',king,'You beat me three times, {captain}. So I made a world just for you.'],
    ['dreamKing',king,'Nine battles. One life in each. Welcome to Nightmare!']
  ],[
    ['break','Dream King','You got all the way here with ONE life? I must be dreaming!'],
    ['spark','Frost','The spark is still here. Quick, make a wish!'],
    ['dawn','Ember','I wished we could all have breakfast together.'],
    ['guest',king,'All of us? Even me?'],
    ['guest','Ember','You can sit beside me. Just pass the syrup, please.'],
    ['trophy','Frost','The Midnight cup is yours, captain. Sweet dreams!'],
    ['friends','Ember','Best wish ever.']
  ]]
  const quickTales={
    skirmish:[
      ['race','Volt','I promised Boom a race. He brought the whole army!',0],
      ['race','Boom','Ten waves, captain. Let’s see your favourite heroes in action!']
    ],
    bossRush:[
      ['bell','Ranger','That bell means a boss is coming. Who rang it EIGHT times?',0],
      ['stampede','Venom','Five tiers. Eight fights. If a boss gets through, we lose! Save Burst for gold shields.']
    ]
  }
  const fortWarnings=[null,
    ['gate','Ranger','A second entrance! Watch the violet glow. Guard the bends on the right.'],
    ['storm','Frost','Monsters speed along the blue road! Use Burst to calm the storm.'],
    ['bats','Volt','See the red bat sign? Bat riders swoop in there! Guard the inner turns.']
  ]
  function timed(lines){
    return lines.map(([action,speaker,line,side])=>[
      action,speaker,line,Math.max(4.2,2+line.length/13),side??Number(speaker!=='Ember')
    ])
  }
  // A new rival speaks on arrival. A freed guardian or a friend answers on victory.
  const encounters=[null,[
    ['I’ve got his boots now. Try keeping up!', 'My boots! Both of them! Quick, Frostbite’s trapped in the ice.'],
    ['This mirror is ten layers of solid ice!', 'You melted it! Follow those smoky footprints to Lava Reach.'],
    ['My reflection breathes fire. So do I. Which is which?', 'Thanks, captain. The next mirror’s buried under the sand.'],
    ['I hid a whole army in this little mirror. Want a peek?', 'Follow that trail of pink petals. Petalwing needs you!'],
    ['Look at all those pretty petals. Every single one is a shield.', 'I can fly again! I’ll race you to the temple!'],
    ['Every time I stomp, my mirror stomps back. Hear that?', 'I heard a cry from the marsh. It sounded like Moonblink!'],
    ['Blink once and I’ll be behind you!', 'I saw a clock running backwards. Better hurry!'],
    ['Tick, tock. I can do this all day. Over and over.', 'All eight of us are free! We’ll show you the way to the king.'],
    ['Look in the last mirror. Tell me what you see wearing your face.']
  ],[
    ['I can grow a forest tall enough to hide that beacon!', 'The boats are following our light through the fog!'],
    ['Even the flame in that tower will freeze.', 'The second light is bouncing off every icicle!'],
    ['Try lighting a beacon under a mountain of ash!', 'Can you see it? A golden path across the lava!'],
    ['My Dashers can bury that tower before you can blink!', 'Four lights! Halfway there. Look, a whole river of gold in the sand.'],
    ['A million petals will block out your little light.', 'The flowers have turned to face the beacon!'],
    ['My stone guards have stood here for a thousand nights.', 'The temple bells are ringing. Even the stone guards are awake!'],
    ['You can’t light a tower you can’t see!', 'The moon is shining in the water. Just one tower left!'],
    ['One turn of my key and it’s midnight again!', 'Eight lights! All their beams are pointing to the fortress!'],
    ['The longer you hold that light, the longer my shadow grows.']
  ],[
    ['In this dream, even my vines can run!', 'The spark is safe. Why is the sea floating up into the sky?'],
    ['One tiny snowflake could put that spark out.', 'A snowman just offered me a cup of tea!'],
    ['A single spark? I sneeze bigger flames than that!', 'Phew! I thought I was going to wake up there.'],
    ['Ever tried to race a sandstorm in your sleep?', 'Did that cactus just yawn?'],
    ['One petal, one puff, and your light goes out!', 'I dreamt I was a butterfly. Or was it the other way round?'],
    ['The drums get louder when you close your eyes.', 'That wasn’t a drum. That was someone snoring!'],
    ['Why keep a spark when you could sleep under the moon?', 'I can hear an alarm clock. We’re getting close!'],
    ['When my alarm goes off, this dream is over!', 'We beat the alarm! Only the Dream King stands in our way.'],
    ['You hear a bell. You open your eyes. How do you know you’re awake?']
  ]]
  function sequel(kind,i,tier,captain){
    const rival=tier===1?'mirrorFoe':tier===2?'eclipseFoe':'dreamFoe'
    const label=i===8?(tier===3?'Dream King':king):names[i]
    function shots(){
      if(kind==='intro')return prologues[tier]
      if(kind==='ending')return finales[tier]
      if(kind==='arrival')return [
        [rival,label,encounters[tier][i][0]],
        ...(i===8?[fortWarnings[tier]]:[[rival,'Ember',tips[i]]])
      ]
      if(kind==='crystal'&&i<8)return [
        [tier===1?'shatter':tier===2?'kindle':'spark','Ember',
          [null,names[i]+' is free!','The '+crystals[i]+' Beacon is shining!','One life, one spark. We did it!'][tier]],
        [tier===1?'rescue':tier===2?'kindle':'spark',tier===1?names[i]:'Frost',encounters[tier][i][1]]
      ]
      if(kind==='milestone')return [['star',i===10?'Ember':'Frost',i===10?
        [null,'Wave 10! I can see a crack in the glass.','Wave 10! The beacon is warming up.','Wave 10! Still dreaming!'][tier]:
        [null,'Wave 25! Hold on, we’re coming to get you!','Wave 25! Just 15 more waves till sunrise.','Wave 25! Keep your eyes on that spark!'][tier]]]
      return [['team','Ember',[null,'Another mirror smashed!','Let the light shine!','We kept the spark safe!'][tier]]]
    }
    return timed(shots().map(([action,who,line,side])=>[action,who,line.replace('{captain}',captain),side]))
  }
  function script(kind,index,captain){
    if(kind==='intro')return Chronicle.opening(captain)
    if(kind==='arrival')return [
      ['face',names[index],challenge[index],6,1],
      ['face','Ember',tips[index],6,0]
    ]
    if(kind==='crystal'&&index<8)return Chronicle.victory(index,captain)
    if(kind==='ending')return timed(finales[0])
    if(quickTales[kind])return timed(quickTales[kind])
    if(kind==='milestone')return [
      ['star',index===10?'Ember':'Frost',index===10?'Wave 10 clear! A quarter of the way there, captain!':'Wave 25 clear! Just 15 more waves to go!',4,0]
    ]
    return [['team','Ember','The castle is safe. Three cheers for the captain!',4,0]]
  }
  function paint(c,kind,index,shot,p,t,tier,captain){
    const [action,,,,side]=shot
    const {poly,rect,oval,glint,halo}=brush(c)
    const foe=action==='face'?index:8
    if(action==='stage')return Stage.paint(c,shot,p,t,{poly,rect,oval,glint,halo,portal,jewel,block,burst,bat,scenery,light})
    const world=quickTales[kind]?index:['shard','reflection','dream','flock'].includes(action)?6:tier&&(kind==='crystal'||kind==='arrival')?index:action==='face'||action==='win'?index:['rift','steal','scatter','break'].includes(action)?8:0
    const [sky,land,ground]=scenery(world)
    const motion=sin(t*.52)
    c.drawImage(sky,-60+2*motion,0)
    if(tier){
      const dawn=action==='dawn'?ease(p*1.5):0
      const sunny=kind==='ending'&&['parade','team','trophy','friends','breakfast','guest','portrait','escape'].includes(action)
      // Tint the sky behind the castle. The dark disc moves away at sunrise.
      if(!sunny){
        c.save()
        c.globalAlpha=1-dawn
        rect(0,0,960,460,[null,'#1e115b88','#070728de','#200631df'][tier])
        for(let j=0;j<95;j++)glint(j*137%960,j*93%305,1.7+sin(t*2+j),'#e1f8ff')
        if(tier===2||action==='eclipse'){
          const x=675,y=124
          halo(x,y,170,'#ff851c')
          oval(x,y,70,70,'#ffdf69')
          const offset=action==='eclipse'?(1-ease(p))*85:dawn*190
          oval(x+offset,y-3,67,67,'#160e35')
        }
        if(tier===3){
          for(let j=0;j<13;j++){
            const x=(j*187+t*14)%1210-130,y=138+j*41%210
            for(let k=-2;k<=2;k++)rect(x+32*k,y+16*Math.abs(k),32,60-16*Math.abs(k),'#d69cff4f')
          }
        }
        c.restore()
        if(dawn)halo(675,124,dawn*300,'#fff394')
      }
    }
    c.drawImage(land,-60+7*motion,0)
    c.drawImage(ground,-60+13*motion,0)
    for(let j=0;j<50;j++){
      const x=(j*137+t*16)%960,y=360-(j*107+t*27)%345
      glint(x,y,(1.2+sin(j+t*4))*2.25,j%3===0?light[world]:snow)
    }
    function hero(id,x,y,w,flip=false,jump=0){
      oval(x,y-2,w*.34,12,'#15112755')
      c.save();c.translate(x,y+6-jump);if(flip)c.scale(-1,1)
      c.drawImage(typeof id==='object'?id:figure(id),-w*.50,-w*.939,w,w);c.restore()
    }
    function portal(x,y,r){
      if(r<1)return
      halo(x,y,r*1.55,'#c132ff')
      oval(x,y,r*.92,r,'#130825e0')
      c.save();c.translate(x,y);c.rotate(t*.66)
      for(let j=0;j<24;j++){
        c.rotate(tau/24)
        rect(-r*.035,r*(.89+.06*sin(j+t*6)),.07*r,.075*r,j%4?'#ae47ff':'#fff2ff')
        rect(-r*.085,r*.77,.17*r,.011*r,'#ffc0ff99')
      }
      c.restore()
    }
    function jewel(j,x,y,w){
      halo(x,y,w,light[j],'dd')
      c.drawImage(gem(j),x-w*.5,y-w*.5,w,w)
      glint(x-w*.175,y-w*.135,w*.16*(1+sin(t*6+j)*.4))
    }
    function burst(x,y,col){
      c.save();c.translate(x,y);c.rotate(t*.2)
      for(let j=0;j<16;j++){
        c.rotate(PI/8)
        poly([-10,0,-20,230,22,230,10,0],col+'2f')
      }
      c.restore();halo(x,y,170,col)
    }
    const hop=k=>Math.abs(sin(t*5+k))*4+(side===k?9:0)*Math.max(0,sin(t*4))
    // Story props use the same grid and light direction as the guardians.
    function block(x,y,w,h,col,depth=7){
      poly([x,y,x-depth,y-depth,x+w-depth,y-depth,x+w,y],tint(col,.4))
      poly([x-depth,y-depth,x,y,x,y+h,x-depth,y+h-depth],tint(col,-.4))
      rect(x,y,w,h,col);rect(x,y,w,Math.min(3,h),tint(col,.22))
      rect(x+w*.74,y,w*.26,h,tint(col,-.16))
    }
    function bat(x,y,scale,phase){
      c.save();c.translate(x,y);c.scale(scale,scale)
      for(const d of [-1,1]){
        c.save();c.scale(d,1);c.rotate(.4*sin(t*9+phase))
        poly([5,-5,32,-27,51,-24,37,-13,32,5,22,1,13,11,5,9],'#361446',2)
        poly([8,-1,31,-23,37,-22,17,0],'#a544a3')
        c.restore()
      }
      rect(-11,-10,22,22,'#26102f')
      for(const d of [-1,1]){
        rect(d*8-3,-15,6,8,'#401543')
        rect(d*5-2,-4,4,6,'#ff685e')
      }
      c.restore()
    }
    if(action==='trophy'){
      const metal=['#ec8c41','#b4e4ff','#ffcf42','#bd7aff'][tier]
      const glow=tier===3?'#79ffff':metal
      burst(480,189,glow)
      c.save();c.translate(480,202-8*sin(t*2.8)-25*ease(p))
      halo(0,0,215,'#121432')
      poly([-96,-100,91,-100,91,-81,115,-81,115,-8,90,14,53,14,44,39,16,39,16,59,47,59,47,77,68,77,68,114,-74,114,-74,77,-54,77,-54,59,-24,59,-24,39,-51,39,-59,14,-95,14,-122,-8,-122,-81,-96,-81],dark)
      for(const d of [-1,1]){
        c.save();c.scale(d,1)
        block(61,-68,50,16,metal);block(98,-57,13,47,metal)
        block(78,-15,23,16,metal);block(60,-5,23,15,metal)
        c.restore()
      }
      block(-14,13,29,72,metal)
      block(-45,67,90,20,metal)
      block(-65,85,130,25,dark);block(-49,88,98,16,metal,2)
      for(let j=0;j<4;j++)block(-74+j*10,-77+j*29,148-j*20,32,metal)
      block(-86,-91,172,19,metal)
      block(-46,-65,14,66,tint(metal,.68),2)
      jewel([7,1,3,1][tier],9,-19,73)
      glint(63,-87,14+6*sin(t*4));glint(-41,89,7+5*cos(t*4))
      c.restore()
      hero(0,214,390,227,false,hop(0));hero(1,747,390,227,true,hop(1))
    }
    if(action==='shard'||action==='reflection'){
      const reflect=action==='reflection',rise=reflect?1:ease((p-.22)*2)
      const y=289-rise*63+7*sin(t*3)
      halo(480,y,216,'#47d4ff')
      c.save();c.translate(480,y);c.rotate(.06*sin(t*2))
      const cut=[-74,-94,56,-122,102,11,58,104,-30,120,-103,23]
      poly(cut,brass,8);c.scale(.92,.92);poly(cut,'#33296a',4)
      poly([-74,-94,56,-122,-44,72,-103,23],'#4379bf')
      if(reflect)c.drawImage(boss(8),-84,-89,173,173)
      poly([-70,-25,12,-102,39,-103,-76,10],'#c5ffff85')
      poly([-56,50,72,-46,79,-31,-49,68],'#c5ffff45')
      glint(-71,-93,13);glint(61,98,10)
      c.restore()
      hero(4,222,383,203,false,hop(0))
      if(reflect&&shot[1]===king){
        portal(755,220,128);hero(boss(8),755,351,210,true,hop(1))
      }else hero(5,744,385,207,true,hop(1))
      const x=480+104*sin(t*2)
      halo(x,y-109,70,'#27ffff');glint(x,y-109,21,'#5cefff');glint(x,y-109,11)
    }
    if(action==='portrait'||action==='escape'){
      const escape=action==='escape'?ease(p*1.25):0
      for(const d of [-1,1])block(480+d*126,295,22,93,'#934a35')
      block(286,97,390,228,'#9b4c29',12)
      block(293,103,376,215,'#ffc958',5);rect(301,110,359,199,'#9ce8ff')
      rect(301,205,359,104,'#61b863')
      for(let j=0;j<8;j++){
        const x=350+j%4*87,y=202+98*Math.floor(j/4)
        c.drawImage(boss(j),x-40,y-82,80,80)
      }
      // A ninth silhouette slips out of Boom’s painting and reaches for the sun.
      c.save()
      c.translate(480+187*escape,213-82*escape+3*sin(3*t))
      c.scale(.8+escape,.8+escape)
      halo(0,-3,98,'#8030af')
      poly([-47,-39,-19,-24,0,-55,21,-24,47,-39,37,5,61,60,18,47,0,62,-16,48,-62,60,-37,7],'#1a1035',4)
      for(const d of [-1,1])rect(d*16-8,-6,16,7,'#f085ff')
      c.restore()
      hero(2,147,389,194,false,hop(0));hero(3,807,392,211,true,hop(1))
    }
    if(action==='breakfast'||action==='guest'){
      const guest=action==='guest'
      if(guest){
        for(const x of [258,367,568,677])block(x,223,29,129,'#7c4551')
        block(216,211,531,29,'#ad5650')
        for(let j=0;j<4;j++)hero([4,2,3,5][j],285+j*130,208,129,j>1,hop(j))
        block(209,198,547,17,'#ebaa5f')
        for(let j=0;j<11;j++)rect(229+j*48,216,19,14,'#6a3445')
      }
      hero(0,190,387,203,false,hop(0))
      hero(guest?boss(8):1,769,388,guest?241:196,true,hop(1))
      block(261,343,453,50,'#964426',16);block(239,316,491,25,'#ffc788',14)
      block(379,309,213,14,'#89a9db')
      for(let j=0;j<6;j++){
        const x=411+6*sin(t+j),y=287-j*21
        block(x,y,151,19,'#d77525',11);rect(x,y,151,8,'#ffe28e')
      }
      block(458,170,57,12,'#ffe866')
      for(let j=0;j<3;j++)rect(421+j*47,183,12,26+23*j+6*sin(t+j),'#ad3f1c')
      for(let j=0;j<9;j++)glint(430+j*11,166-(35*t+j*29)%80,3+sin(t+j),'#ffeeae')
      if(!guest){
        for(let j=0;j<3;j++){
          const q=(t*.3+j/3)%1
          c.save();c.translate(247+66*q,207-123*q);c.scale(.5+q,.5+q)
          c.globalAlpha=sin(q*PI)
          poly([0,0,23,0,23,5,8,18,23,18,23,23,0,23,0,18,15,5,0,5],snow,2)
          c.restore()
        }
      }
    }
    if(action==='lastPage'){
      // Let the victory settle, then let the last star slip off the title.
      rect(0,0,960,460,'#0c1036')
      for(let j=0;j<75;j++)glint(j*131%955,30+j*89%398,2+sin(t*2+j),'#afbeff')
      const q=ease((p-.66)*3)
      c.save();c.textAlign='center';c.font='104px Lilita, sans-serif'
      c.globalAlpha=1-.78*q
      c.fillStyle='#953b24';c.fillText('THE END',480,260)
      c.fillStyle='#ffe577';c.fillText('THE END',480,253)
      c.restore()
      const x=685+82*sin(PI*q)-120*q,y=171-69*sin(PI*q)+8*q
      halo(x,y,75+60*q,'#ff9d25');glint(x,y,14+30*q,'#fff7af')
    }
    if(action==='dream'||action==='flock'){
      const x=562+105*sin(t*.93),y=176+35*sin(t*2)
      if(action==='flock')for(let j=0;j<5;j++){
        const a=j*.33
        const bx=x-97-58*j,by=y+54*sin(t*2+a)
        halo(bx,by,47,'#f2457a','af');bat(bx,by,.89-.05*j,j)
      }
      for(let j=0;j<13;j++)glint(x-j*6,y+8*sin(j*.5+t*5),8-j*.45,'#ffc13c')
      halo(x,y,130,'#ff702d');glint(x,y,55,'#ffbf2a');glint(x,y,32)
      hero(0,209,382,196,false,hop(0));hero(1,743,382,196,true,hop(1))
    }
    if(action==='flock'&&tier===2){
      c.save();c.textAlign='center';c.font='58px Lilita, sans-serif'
      c.shadowColor='#ff913e';c.shadowBlur=12;c.fillStyle='#fff5a5'
      c.fillText(captain,480,116,470)
      c.restore()
    }
    if(action==='friends'){
      block(0,240,972,89,'#735066');block(0,236,972,17,'#ffbe41')
      for(let j=0;j<8;j++){
        const x=80+114*j
        hero(boss(j),x,238,106,j>=4,Math.abs(sin(j+t*5))*15)
        jewel(j,x,97+8*sin(t*3+j),45)
      }
      for(const [j,id] of [4,2,0,8,1,3,5].entries()){
        hero(id===8?boss(8):id,89+j*130,397,id===8?173:143,j>=3,Math.abs(sin(j+t*4))*16)
      }
    }
    if(['gate','storm','bats'].includes(action)){
      const accent=action==='storm'?'#68ddff':action==='gate'?'#d675ff':'#ff526a'
      block(88,307,523,49,'#89618a',19)
      block(91,298,523,16,accent,18)
      if(action==='storm'){
        halo(337,163,212,accent)
        for(let j=0;j<8;j++){
          const x=150+48*j,y=146-28*sin(j*PI/7)+4*sin(t+j)
          block(x,y,57,178-y,'#6d79b5')
        }
        for(let j=0;j<13;j++){
          const x=180+j*25,z=(154*t+43*j)%106
          rect(x,187+z,3,11,'#80e1ff')
        }
        poly([320,171,364,171,326,215,351,215,288,280,316,226,289,226],'#fff795',3)
      }else{
        portal(195,201,107)
        if(action==='bats'){halo(195,201,138,accent);bat(195,201,1.18,0)}
      }
      for(let j=0;j<3;j++){
        const f=(t*(action==='storm' ? .46 : .25)+j/3)%1,x=194+f*379
        c.save();c.globalAlpha=clamp(7*f)*clamp((1-f)*6)
        if(action==='bats')bat(x,213+35*sin(t*4+j),.92,j)
        else hero(action==='storm'?'swift':'grunt',x,296,86,false,9*Math.abs(sin(10*t+j)))
        c.restore()
      }
      hero(action==='gate'?4:action==='storm'?1:3,774,385,233,true,hop(1))
    }
    if(action==='race'||action==='bell'||action==='stampede'){
      const race=action==='race'
      for(let j=0;j<(race?10:8);j++){
        const x=171+(j+.5)*(race?62:77)
        block(x-16,93,32,32,j<1+p*(race?9:7)?brass:'#49305d',4)
        glint(x,109,10)
      }
      if(action==='bell'){
        const a=.4*sin(t*4)
        halo(480,205,145,brass)
        c.save();c.translate(480,152);c.rotate(a)
        block(-18,-21,36,34,'#a56437');block(-46,8,92,77,brass)
        block(-58,53,116,32,brass);block(-70,81,140,17,'#ff9c25')
        c.rotate(-a*2);block(-12,105,24,19,'#b06023')
        c.restore()
      }else{
        for(let j=0;j<6;j++){
          const x=925-(j*147+t*(race?210:84))%897
          hero(race?(j%2?'swift':'dasher'):(j%2?'boss':'titan'),x,315,132,true,7*Math.abs(sin(t*7+j)))
        }
      }
      hero(race?3:4,209,393,209,false,hop(0))
      hero(race?2:5,758,393,212,true,hop(1))
    }
    if(tier){
      const final=kind==='ending'
      const cast=(i,side=1)=>hero(boss(i),692,379,284,true,hop(side)+5*sin(t*2))
      // A cut-glass octagon opens into a pair of hinged panes and bursts into shards.
      function mirror(x,y,r,id){
        const split=action==='shatter'?ease((p-.15)*1.6):0
        halo(x,y,235,'#ab77ff')
        c.save();c.translate(x,y)
        function frame(size,colour){
          const points=[]
          for(let j=0;j<8;j++){
            const a=tau*(j+.5)/8
            points.push(cos(a)*size,sin(a)*size*1.18)
          }
          poly(points,colour)
        }
        c.globalAlpha=1-split
        frame(r+13,'#211943');frame(r+9,'#ffca66');frame(r+1,'#522c74')
        frame(r-4,'#92e7ff');frame(r-10,'#423a93')
        if(id!==null){
          const w=1.7*r
          c.drawImage(boss(id),-w/2,-w/2+4*sin(3*t),w,w)
        }
        poly([-r*.87,1,-r*.87,r*.37,r*.42,-r*.97,r*.08,-r*.97],'#d3ffff54')
        poly([-r*.61,r*.58,-r*.55,r*.65,r*.8,-r*.48,r*.7,-r*.6],'#d3ffff42')
        c.restore()
        for(let j=0;j<12;j++){
          const a=tau*j/12
          c.save();c.translate(x,y);c.rotate(a)
          if(split){
            c.translate(0,-(r+split*(j%3===0?120:265)));c.rotate(split*j)
            c.globalAlpha=1-split
            poly([-30,0,16,73,22,-12],j%2?'#98e6ff':'#b296ff',3)
          }
          glint(0,-r,7+4*sin(j+t*3))
          c.restore()
        }
      }
      function spark(x,y,size){
        halo(x,y,size*1.7,'#ff6845');halo(x,y,size,'#ffdd54')
        glint(x,y,size*(.85+.1*sin(t*5)),'#ffad38')
        glint(x,y,size*.6)
        for(let j=0;j<14;j++)glint(x+25*sin(j+t*2),y-(j*17+t*39)%110,2+j%3,'#ffdf8f')
      }
      if(['mirror','mirrorFoe','mirrorKing','shatter'].includes(action)){
        const echo=action==='mirror',id=echo?null:action==='mirrorKing'||final?8:index
        hero(0,231,390,216,false,hop(0))
        if(echo)hero(1,741,390,216,true,hop(1))
        if(action==='shatter'&&id!==8&&p>.16){
          c.save();c.globalAlpha=ease((p-.16)*3);cast(id);c.restore()
        }
        mirror(echo?480:687,211,echo?123:154,id)
        if(!echo&&id<8)jewel(id,441,203+7*sin(3*t),92)
      }
      if(action==='rescue'){
        hero(0,242,393,224,false,hop(0))
        burst(690,211,light[index]);cast(index)
        jewel(index,466,192+7*sin(3*t),119)
      }
      if(['eclipse','beacon','kindle','spark','dawn'].includes(action)){
        if(action==='beacon'||action==='kindle'){
          const on=action==='kindle',glow=on?light[index]:'#9aadcf'
          if(on){
            halo(480,140,148,glow)
            poly([458,200,365,0,595,0,502,200],glow+'76')
            rect(468,0,24,194,'#fffbea98')
          }
          for(let j=0;j<7;j++){
            const w=88-j*6,y=356-j*24
            rect(480-w/2,y,w,25,j%2?'#624771':'#977a9e')
            rect(484,y,w/2-4,25,'#160f3766')
            rect(480-w/2,y,w,5,j===6||j===0?brass:'#ffdea399')
          }
          rect(424,207,112,17,brass)
          for(let j=0;j<6;j++)rect(431+j*18,212,8,8,glow)
          if(on)jewel(index,480,138+8*sin(3*t),107)
        }
        if(action==='spark')spark(480,199+14*sin(2*t),87)
        hero(0,235,390,216,false,hop(0));hero(1,748,390,216,true,hop(1))
      }
      if(['dreamKing','dreamFoe','eclipseFoe','eclipseKing'].includes(action)){
        const id=action.endsWith('King')?8:index
        portal(692,210,168)
        cast(id)
        hero(0,231,390,213,false,hop(0))
        if(tier===3||action==='dreamKing')spark(434,203+14*sin(2*t),57)
        else if(id<8)jewel(id,443,207+6*sin(3*t),110)
      }
      if(action==='parade'){
        for(let j=0;j<8;j++)hero(boss(j),82+113*j,299,127,j>=4,Math.abs(sin(t*4+j))*19)
        hero(0,338,398,187,false,hop(0));hero(1,622,398,187,true,hop(1))
      }
    }
    if(action==='guard'||action==='rift'||action==='steal'||action==='quest'||action==='scatter'||action==='break'){
      const a=action==='steal'?ease((p-.1)*1.45):action==='scatter'?1-ease(p*1.85):0
      const vanish=action==='break'?ease((p-.25)*1.7):0
      if(world===8){
        const appear=action==='rift'?ease(p*1.4):1-vanish
        portal(600,199,172*appear)
        if(appear>.05)hero(boss(8),600,338-130*(1-appear),285*appear,true,10*sin(t*3))
      }
      for(let j=0;j<8;j++){
        const x=110+j*105,y=84+3.3*(j-3.5)**2+9*sin(j+t*3)
        const outgoing=action==='scatter'
        const angle=(j+t*.8)*tau/8
        const drift=outgoing?(1-a)*960:0
        if(action!=='break'){
          const raised=action==='rift'?ease(p*2):action==='steal'?1-a:0
          jewel(j,(1-a)*(x-41*raised)+a*(600+161*cos(angle))+drift*cos(angle),(1-a)*(y-38*raised)+a*(191+133*sin(angle))+drift*sin(angle),65+12*a-12*raised)
        }
      }
      if(action==='scatter'&&p>.32){
        for(let j=0;j<8;j++)hero(boss(j),74+116*j,388,117,false,Math.abs(sin(t*4+j))*12)
      }else{
        hero(0,215,389,201,false,hop(0))
        if(world===0)hero(1,733,389,201,true,hop(1))
      }
    }
    if(action==='march'){
      for(let j=0;j<9;j++){
        const x=931-(j*106+t*97)%995
        hero(['grunt','swift','tank','dasher'][j%4],x,330,105,true,Math.abs(sin(j+t*7))*15)
      }
      hero(0,252,401,203,false,hop(0));hero(1,705,401,203,true,hop(1))
    }
    if(action==='team'){
      for(const [k,x] of [[4,110],[2,236],[3,716],[5,852],[0,395],[1,564]]){
        const big=k<2
        hero(k,x,big?396:369,big?203:165,x>480,Math.abs(sin(k+t*4))*22)
      }
    }
    if(action==='face'){
      portal(684,201,175)
      hero(0,229,385,216,false,hop(0))
      hero(boss(foe),686,369,298,true,hop(1)+7*sin(t*2))
      if(foe<8)jewel(foe,475,181+10*sin(t*3),116)
    }
    if(action==='win'||action==='star'){
      const star=action==='star'
      const y=180+10*sin(t*3)
      burst(480,y,star?brass:light[index])
      if(star){
        const points=[]
        for(let j=0;j<10;j++){
          const r=j%2?45:99,a=PI*j/5-PI/2
          points.push(480+r*cos(a),y+r*sin(a))
        }
        poly(points,'#ffae18',6)
        poly([480,y,480,y-98,506,y-36,574,y-30,525,y+6],snow+'ba')
        glint(453,y-25,26)
      }else jewel(index,480,y,185)
      hero(0,253,390,199,false,hop(0)+Math.abs(sin(t*4))*22)
      hero(1,703,390,199,true,hop(1)+Math.abs(sin(t*4))*22)
    }
    if(['star','win','team','break','rescue','parade','dawn','trophy','friends'].includes(action)){
      for(let j=0;j<71;j++){
        const x=(j*131+sin(j+t*2)*32+960)%960,y=(j*93+t*(60+j%5*12))%480-20
        rect(x,y,9*cos(t*6+j),10,light[j%8])
      }
    }
    // Soft vignette and a short dissolve to separate shots.
    const shade=c.createRadialGradient(480,220,255,480,220,554)
    shade.addColorStop(0,'#0c103000');shade.addColorStop(1,'#100e386e')
    rect(0,0,960,460,shade)
    if(p>0&&p<.055||p>.965){
      c.globalAlpha=.62*(1-Math.min(p/.055,(1-p)/.035))
      rect(0,0,960,460,'#22154a');c.globalAlpha=1
    }
  }
  function play(kind='intro',index=0,done=()=>{},tier=0,captain=storyCaptain(),custom=null){
    if(globalThis.inCinema)return
    globalThis.inCinema=true
    if(!tier&&kind==='intro'&&!custom){
      return Opening.run(done,()=>play('intro',0,done,0,captain,Chronicle.opening(captain)),captain)
    }
    const shots=custom||(tier?sequel(kind,index,tier,captain):script(kind,index,captain))
    for(let j=shots.length-1;j>=0;j--){
      const meta=shots[j][5]
      if(meta?.answers)shots.splice(j+1,0,answer(meta,0))
    }
    function answer(meta,i){
      const [,a,speaker,text]=meta.answers[i]
      return Chronicle.shot(a,speaker,text,a==='ice'?1:0,a==='ice'?0:1,meta.world)
    }
    const title=kind==='archive'?Lore[index].title:kind==='skirmish'?'Quick Battle':kind==='bossRush'?'Boss Rush':kind==='intro'?titles[tier]:
      tier&&kind==='ending'?[null,'The last mirror','Sunrise','Wide awake'][tier]:
      tier&&kind==='crystal'?[null,names[index]+' rescued',crystals[index]+' Beacon','Spark protected'][tier]:
      kind==='arrival'?realms[index]||'Shadow King’s Fortress':kind==='crystal'?crystals[index]+' Crystal':kind==='ending'?'The return of the light':kind==='milestone'?'Wave '+index+' clear':'Victory!'
    const el=document.createElement('dialog')
    el.id='bg-cinema'
    el.dataset.tier=tier
    el.setAttribute('aria-label',title)
    el.innerHTML='<section class="cine-screen"><canvas width="1440" height="690" aria-hidden="true"></canvas><div class="cine-controls"><b></b><div><button class="cine-voice">Voices</button><button class="cine-back" aria-label="Previous line">‹</button><button class="cine-pause" aria-label="Pause"></button><button class="cine-skip">Skip ››</button></div></div></section><div class="cine-caption"><div class="cine-bubble" aria-live="polite" aria-atomic="true"><b></b><span></span></div><button class="green cine-next" autofocus>Next ›</button></div><div class="cine-answers"></div><div class="cine-line"></div>'
    const find=q=>el.querySelector(q)
    const screen=find('canvas')
    const res=innerWidth<780?1:1.5
    screen.width=960*res;screen.height=460*res
    const c=screen.getContext('2d')
    c.scale(res,res)
    const back=find('.cine-back'),skip=find('.cine-skip'),next=find('.cine-next'),toggle=find('.cine-pause'),line=find('.cine-line')
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
    let n=0,playing=true,elapsed=0,clock=0,raf=0,last=0,finished=false,chime=0
    find('.cine-controls b').textContent=title
    for(const shot of shots)line.append(document.createElement('i'))
    document.body.append(el)
    el.showModal()
    const mic=find('.cine-voice'),track=Soundtrack.create(mic,captain),choices=find('.cine-answers')
    function listen(){
      track.stop();track.label()
      if(playing&&!document.hidden&&!finished)track.speak(shots[n])
    }
    mic.onclick=()=>{db.voices=mic.textContent==='Subtitles'||db.voices===false;persist();listen()}
    document.addEventListener('visibilitychange',listen)
    const ding=(freq,duration=.2)=>{if(typeof sound==='function')sound(freq,duration,.04)}
    function finish(){
      if(finished)return
      finished=true;cancelAnimationFrame(raf);track.stop()
      document.removeEventListener('visibilitychange',listen)
      el.close();el.remove()
      globalThis.inCinema=false
      done?.()
    }
    function draw(){
      const shot=shots[n],p=clamp(elapsed/shot[3])
      line.children[n].style.setProperty('--pct',(p*100).toFixed(1)+'%')
      if(!reduced||elapsed===0)paint(c,kind,index,shot,reduced ? .5 : p,reduced?2.1:clock,tier,captain)
    }
    function start(){
      if(n>=shots.length)return finish()
      const [action,speaker,text,,side]=shots[n]
      elapsed=0;chime=0
      el.classList.toggle('cine-right',!!side)
      const tint=({Ember:'#ff974d',Frost:'#5ddfff',Boom:'#ffca4d',Ranger:'#93ed76',Volt:'#d1b1ff',Venom:'#ff9aba'})[speaker]||light[kind==='arrival'||speaker===names[index]&&index<8?index:8]
      const preview=kind==='ending'&&tier<2&&n>=3
      find('.cine-controls b').textContent=preview?'Next · '+['Epic','Legendary'][tier]:
        kind==='ending'&&tier===2&&n>=4?(n===4?'Story complete · 100%':n<7?'One last spark':n===7?'The Shadow King returns':'Nightmare unlocked!'):title
      const info=shots[n][5]
      if(info?.chapter)find('.cine-controls b').textContent=info.chapter
      choices.replaceChildren()
      next.hidden=!!info?.answers
      info?.answers?.forEach(([label],index)=>{
        const b=document.createElement('button');b.className=index?'blue':'green';b.textContent=label
        b.onclick=()=>{
          if(kind==='intro'&&!tier&&db.active&&!vaultFor()?.conflict&&captain===storyCaptain()&&mode!=='team'){
            player.signal=index+1;persist();scheduleCloud(100)
          }
          shots[n+1]=answer(info,index);advance();next.focus({preventScroll:true})}
        choices.append(b)
      })
      if(info?.answers)choices.firstChild.focus({preventScroll:true})
      listen()
      back.disabled=n===0
      el.style.setProperty('--voice',tint)
      find('.cine-bubble b').textContent=speaker
      find('.cine-bubble span').textContent=text
      next.textContent=n===shots.length-1?'Continue ›':'Next ›'
      for(let j=0;j<shots.length;j++)line.children[j].style.setProperty('--pct',j<n?'100%':'0%')
      draw()
      if(!info)ding(['rift','steal','scatter','face','break','mirrorKing','eclipseKing','dreamKing','mirrorFoe','dreamFoe','eclipseFoe'].includes(action)?165:523)
    }
    function advance(){
      n++;start()
    }
    function previous(){
      if(n>0){n--;start()}
    }
    function pause(){
      playing=!playing;listen()
      toggle.setAttribute('aria-label',playing?'Pause':'Play')
    }
    function frame(now){
      if(finished)return
      const dt=Math.min(.1,(now-last)/1000)
      if(dt<1/36){raf=requestAnimationFrame(frame);return}
      last=now
      if(playing&&!document.hidden){
        clock+=dt;elapsed+=dt;track.tick(shots[n],elapsed)
        if(['win','team','star','guard','parade','dawn','kindle','rescue','trophy','friends'].includes(shots[n][0])&&chime<3&&elapsed>.21*(chime+1)){
          ding([659,784,1047][chime++],.33)
        }
        if(elapsed>=shots[n][3]&&!shots[n][5]?.answers&&(!track.speaking()||elapsed>shots[n][3]+5))advance()
        else draw()
      }
      if(!finished)raf=requestAnimationFrame(frame)
    }
    skip.onclick=finish;next.onclick=advance;toggle.onclick=pause;back.onclick=previous
    el.oncancel=e=>{e.preventDefault();finish()}
    el.onkeydown=e=>{
      e.stopPropagation()
      if(e.repeat)return
      if(e.code==='ArrowLeft'){e.preventDefault();previous()}
      if(e.code==='ArrowRight'&&!shots[n][5]?.answers){e.preventDefault();advance()}
      if(e.code==='Space'){e.preventDefault();pause()}
    }
    start()
    last=performance.now();raf=requestAnimationFrame(frame)
  }
  globalThis.Cinema={play,boss,gem,names,crystals,titles,quests}
})()
