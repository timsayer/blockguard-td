/* Three hand-drawn battlefields. Rasterise once on map change or resize. */
;(() => {
  globalThis.sites = [
    [[130,267],[296,194],[305,355],[519,473],[529,229],[633,365],[805,290],[689,500]],
    [[93,332],[252,203],[282,412],[424,205],[688,211],[687,340],[514,356],[840,485]],
    [[119,219],[231,368],[369,214],[358,405],[529,370],[579,208],[751,424],[801,196]]
  ]
  globalThis.drawTerrain = function(c,m,path) {
    c.save()
    c.beginPath(); c.rect(0,0,960,600); c.clip()
    let seed=82345+m*3509
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    const rng=(min,max)=>min+rand()*(max-min)
    const pick=a=>a[Math.floor(rand()*a.length)]
    const snow=m===1, lava=m===2
    const mode=(a,b,d)=>[a,b,d][m]
    const dark=mode('#154739','#2b5778','#311c49')
    const shade=mode('#225e46','#498bb1','#21132d')
    const g=(x,y,X,Y,...cols)=>{
      const p=c.createLinearGradient(x,y,X,Y)
      cols.forEach((col,i)=>p.addColorStop(i/(cols.length-1),col))
      return p
    }
    const glow=(x,y,r,a,b)=>{
      let p=c.createRadialGradient(x,y,0,x,y,r)
      p.addColorStop(0,a);p.addColorStop(1,b);oval(x,y,r,r,p)
    }
    const fill=(p,f,s,w)=>{
      if(f){c.fillStyle=f;c.fill(p)}
      if(s){c.lineWidth=w||1;c.strokeStyle=s;c.stroke(p)}
    }
    function oval(x,y,w,h,f,s,t,angle=0){
      let p=new Path2D()
      p.ellipse(x,y,w,h,angle,0,Math.PI*2)
      fill(p,f,s,t)
    }
    function poly(points,f,s,w) {
      const p=new Path2D()
      p.moveTo(points[0],points[1])
      for(let i=2;i<points.length;i+=2)p.lineTo(points[i],points[i+1])
      if(f)p.closePath()
      fill(p,f,s,w)
    }
    const svg=(d,f,s,w)=>fill(new Path2D(d),f,s,w)
    const rect=(x,y,w,h,f,s,t,r=1)=>{
      let p=new Path2D(); p.roundRect(x,y,w,h,r); fill(p,f,s,t)
    }
    function at(x,y,z,draw,ang=0){
      c.save();c.translate(x,y);c.scale(z,z);if(ang)c.rotate(ang);draw();c.restore()
    }
    const floorShadow=(x,y,r)=>{
      oval(x+r*.08,y+r*.05,r*1.15,r*.54,shade+'38')
      oval(x,y,r*.94,r*.39,shade+'5e')
      oval(x,y,r*.66,r*.28,shade+'93')
    }
    c.lineCap='round'; c.lineJoin='round'
    const edge=Math.hypot
    function point(A,B,u){return [A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u]}
    function dist(A,B){return edge(B[0]-A[0],B[1]-A[1])}
    function roadDist(x,y) {
      let best=Infinity
      for(let i=1;i<path.length;i++){
        let a=path[i-1],b=path[i]
        let u=Math.max(0,Math.min(1,((x-a[0])*(b[0]-a[0])+(y-a[1])*(b[1]-a[1]))/(dist(a,b)**2)))
        best=Math.min(best,dist(point(a,b,u),[x,y]))
      }
      return best
    }
    const turf=mode(['#32ab50','#66ce3b','#9ae845','#77d839','#41ad46'],['#8acde5','#d2f6ff','#f7fbff','#d7f4fb','#9ad5ed'],['#54305e','#855482','#905979','#764475','#522d5c'])
    rect(-2,-2,964,604,g(0,0,0,600,...turf))
    for(let i=0;i<57;i++){
      glow(rng(0,960),rng(0,600),rng(55,170),rand()<.48?mode('#289d3652','#51a8d849','#5e276653'):mode('#dcff633e','#ffffffb7','#ffac7046'),'#ffffff00')
    }
    // Low mounds and irregular patches catch the light.
    for(let i=0;i<220;i++){
      let x=rng(0,960),y=rng(0,600)
      at(x,y,rng(.25,1.7),()=>{
        svg('M-31 3 Q-37 -6 -15 -7 Q-7 -16 12 -10 Q24 -10 23 -4 Q39 -2 31 4 Q17 8 -1 7 Q-23 9 -31 3',rand()<.56?mode('#297b2412','#38728a11','#321b481a'):mode('#ffff9a20','#ffffff4d','#ffe49410'))
      })
    }
    // Shoreline, shallows and deeper water.
    const bay = mode('M774 -22 Q745 15 802 38 Q844 53 828 104 Q816 144 861 166 Q929 194 917 226 Q906 267 982 258 L1100 258 L1100 -120 L774 -120 Z M615 624 Q597 568 679 561 C758 552 767 505 818 521 C870 536 900 501 984 512 L1100 512 L1100 729 L615 729 Z M-10 380 Q52 394 53 429 Q52 461 95 479 C122 516 162 514 158 607 L158 729 L-120 729 L-120 380 Z',
    'M640 -22 Q760 66 827 53 Q873 44 875 113 Q834 189 890 221 Q940 236 985 304 L1100 304 L1100 -120 L640 -120 Z M-10 208 Q42 176 53 117 Q56 70 206 50 Q255 60 272 -21 L272 -120 L-120 -120 L-120 208 Z M194 624 Q243 528 316 538 Q352 578 432 534 Q469 506 544 536 Q580 542 620 522 Q671 481 745 526 Q761 536 862 557 Q927 556 990 483 L990 624 Z',
    'M-20 82 Q91 41 122 123 Q147 147 194 92 Q205 38 312 17 L342 -23 L342 -120 L-120 -120 L-120 82 Z M601 -20 Q631 65 716 82 Q784 113 891 91 Q908 116 903 172 Q902 199 980 200 L1100 200 L1100 -120 L601 -120 Z M-11 462 Q50 398 115 453 Q170 489 184 537 Q204 579 252 615 L252 729 L-120 729 L-120 462 Z M464 624 Q544 544 642 571 Q683 579 759 508 Q798 469 816 404 Q868 351 914 375 Q954 376 989 342 L1100 342 L1100 729 L464 729 Z')
    const water=new Path2D(bay)
    fill(water,null,mode('#69aa3d','#82b4cf','#38193b'),30)
    fill(water,null,mode('#beed69','#ffffff','#ae5756'),23)
    fill(water,null,mode('#a47045','#4d7caf','#401a3c'),17)
    fill(water,null,mode('#e5bf70','#92ccdc','#ff582a'),11)
    c.save(); c.clip(water)
    rect(0,0,960,600,mode('#129fc8','#409ed5','#fd4220'))
    for(const [i,col] of mode(['#1dbad4','#24dad7','#73efda','#dcffea'],['#5dbae3','#75d7ee','#aceff7','#e0fafc'],['#e6262b','#fb6022','#ffaf21','#ffec81']).entries()){
      fill(water,null,col,[104,54,23,7][i])
    }
    for(let i=0;i<1400;i++){
      let x=rng(0,960),y=rng(0,600),s=rng(.3,1.35)
      if(lava&&i%3===1)oval(x,y,s*7,s*4,'#ffbc1b7a','#ffec8584',1.6)
      else rect(x,y,s*16,s*2.3,i%5?mode('#caffff78','#ddffff88','#ffd84293'):mode('#0774ad4d','#1169be36','#c3152075'),null,null,1)
    }
    c.restore()
    // Rounded wagon road. Each corner stays close to the enemy line.
    let road=new Path2D(),samples=[path[0]]
    road.moveTo(...path[0])
    for(let i=1;i<path.length-1;i++){
      let a=path[i-1],b=path[i],d=path[i+1], rad=Math.min(55,dist(a,b)*.36,dist(b,d)*.36)
      let p=point(b,a,rad/dist(a,b)),q=point(b,d,rad/dist(b,d))
      road.lineTo(...p)
      const controlA=point(p,b,.55),controlB=point(q,b,.55)
      road.bezierCurveTo(...controlA,...controlB,...q)
      samples.push(p)
      for(let t=.05;t<1;t+=.05){
        const middle=point(controlA,controlB,t)
        samples.push(point(point(point(p,controlA,t),middle,t),point(middle,point(controlB,q,t),t),t))
      }
      samples.push(q)
    }
    road.lineTo(...path.at(-1)); samples.push(path.at(-1))
    function strokeRoad(col,width,y=0){c.save();c.translate(0,y);fill(road,null,col,width);c.restore()}
    const rims=mode(
      ['#345e3226','#438b3b','#78bb3c','#5d9632','#a36736','#dc9954','#ebaf63','#f6c573','#ffd88b','#fff0b232'],
      ['#2866901b','#67a7c6','#f1fcff','#9fdae9','#4163a8','#6293d0','#74a8df','#8bc3e3','#a3d8f0','#f2ffff47'],
      ['#2a132d2e','#47223e','#a25a60','#562339','#3d1f33','#8d453d','#b46343','#d98248','#eaa461','#ffdc803e'])
    strokeRoad(rims[0],86,3); strokeRoad(rims[1],73,1.5); strokeRoad(rims[2],72,3.3)
    strokeRoad(rims[3],69);strokeRoad(rims[4],65);strokeRoad(rims[5],63,1);strokeRoad(rims[6],60,2)
    strokeRoad(rims[7],55,2); strokeRoad(rims[8],49,2)
    function chip(x,y,s,f,tilt){
      at(x,y,s,()=>poly([-6,0,-3,-3,3,-3,6,0,3,2,-3,2],f),tilt)
    }
    for(let i=1;i<samples.length;i++){
      let a=samples[i-1],b=samples[i],len=dist(a,b),dx=(b[0]-a[0])/len,dy=(b[1]-a[1])/len
      for(let j=rng(0,4);j<len;j+=rng(2,6)){
        let u=a[0]+dx*j,v=a[1]+dy*j
        let off=rng(-20,20),s=rng(.17,.65),x=u-off*dy,y=v+off*dx
        if(rand()<.65)chip(x,y,s*1.2,pick([rims[6]+'96','#ffffff64',rims[7],rims[9]]),rng(-.37,.37))
        if(rand()<.08)chip(x,y,s*3,rims[9],0)
        if(rand()<.055){
          let scale=rng(.7,1.34),angle=rng(-.42,.42)
          chip(x,y+1.5,scale,rims[6],angle);chip(x,y,scale,snow?'#e3f4fe':lava?'#ffc373':'#ffe69f',angle)
        }
        for(let side of [-1,1]){
          let w=side*rng(22,30)
          chip(u-w*dy,v+w*dx,rng(.13,.68),pick([rims[6],rims[5]+'a1',rims[8]+'9a']),rng(-.25,.25))
          if(rand()<.54)chip(u-w*dy*1.33,v+w*dx*1.33,rng(.16,.61),pick([rims[3],rims[2],rims[1]]),rng(-.3,.3))
        }
      }
    }
    // Tufts, buttercups, snow glints and glowing cinders.
    const grasses=mode(['#428f28','#5fad2b','#82d42e','#cffa5a'],['#71b3d8','#8dcfde','#b1e3f8','#ffffff'],['#552453','#7f3574','#db5570','#ffb650'])
    const tufts=(x,y,s,high=false)=>{
      at(x,y,s,()=>{
        oval(0,0,6,1.7,shade+'45')
        poly([-2,0,-7,-6,-2,-4,-2,-10,2,-5,6,-7,4,0],high?grasses[0]:grasses[1])
        poly([-2,0,-6,-5,-1,-2,1,-7,1,-2,5,-5,2,0],high?grasses[2]:grasses[3])
      })
    }
    const flower=(x,y,s,col)=>{
      at(x,y,s,()=>{
        oval(0,2,5,1.7,shade+'66')
        for(let i=0;i<5;i++){
          c.rotate(Math.PI*2/5)
          oval(0,2.1,2,2.5,col)
        }
        oval(0,0,1.8,1.8,'#ff950d')
        oval(-.5,-.5,1.5,1.5,'#fff467')
      })
    }
    const transform=c.getTransform()
    for(let i=0;i<1740;i++){
      let x=rng(0,960),y=rng(0,600)
      if(roadDist(x,y)<41||c.isPointInPath(water,...transformCoords(x,y)))continue
      if(i<1380) {
        let radius=rng(.6,2.9)
        oval(x,y,radius*1.4,radius*.75,rand()<.42?shade+'32':grasses[3]+'ad')
        if(i%2)oval(x+radius*2,y+radius,radius*.6,radius*.45,shade+'41')
      } else if(i<1660){
        tufts(x,y,rng(.38,1.01),rand()<.52)
      } else {
        const col=pick(mode(['#fffef8','#fffafa','#ff85d3','#ffff5d','#ffa144'],['#ffffff','#c0cafa','#a687ff'],['#ff8039','#ffbd1a','#ef59ac']))
        if(i%3===0||snow||lava)svg('M'+x+' '+(y-5)+' q0 5 5 5 q-5 0 -5 5 q0 -5 -5 -5 q5 0 5 -5',lava?'#ffb32c':'#ffffec')
        else for(let j=0;j<3;j++){
          const fx=x+rng(-7,7),fy=y+rng(-7,7)
          tufts(fx,fy+3,.75);flower(fx,fy,rng(.52,.97),col)
        }
      }
    }
    function transformCoords(x,y){
      const t=transform
      return [x*t.a+y*t.c+t.e,x*t.b+y*t.d+t.f]
    }
    // Rounded canopies with dappled lights and individually shaded pine tiers.
    const trees=mode([
      ['#14522f','#178546','#54b52c','#8cdb39','#c5f24d'],
      ['#184534','#147638','#28a944','#53cd3e','#9ce44c'],
      ['#455422','#6b8d14','#a8c225','#c6dd35','#fff563']
    ],[
      ['#173e63','#206085','#4997b6','#8cdaef','#f5feff'],
      ['#103858','#185269','#20868d','#67cce4','#f4fcff']
    ],[
      ['#48173b','#792446','#b93845','#f76638','#ffa22a'],
      ['#2e1948','#442160','#6f2e8a','#ab4084','#ff799f']
    ])
    function stump(){
      poly([-10,0,-6,-11,-5,-28,6,-28,7,-9,12,0,4,-1,0,2,-4,-2],'#935028','#533020',2)
      poly([-7,-3,-4,-11,-4,-20,0,-17,-1,-6],'#d5853d')
      poly([2,-18,5,-17,6,-6,3,-2],'#632f23')
    }
    function pine(){
      let [ink,d,mid,l,h]=pick(trees)
      floorShadow(2,-1,28)
      stump()
      for(let i=0;i<3;i++){
        let k=[1,.82,.61][i]
        at(0,-18-i*18,k,()=>{
          svg('M-33 -2 Q-15 -23 -2 -48 Q0 -51 2 -48 Q15 -24 33 -2 L22 0 L24 5 L11 4 L13 10 L0 7 L-12 10 L-11 4 L-24 6 L-22 0 Z',d,ink,2.7)
          poly([-31,-3,-18,-19,0,-48,16,-17,30,-3,13,-8,15,-1,3,-5,-4,1,-8,-3,-20,-1,-18,-7],mid)
          poly([-29,-5,-17,-20,0,-47,7,-30,-1,-20,0,-12,-10,-10,-16,-6,-14,-13],l)
          if(snow||lava)svg('M-28 -10 Q-16 -27 0 -49 Q15 -19 27 -10 L16 -12 L17 -6 L5 -12 L-3 -4 L-6 -12 L-20 -7 L-16 -14 Z',h)
          else poly([-22,-14,-12,-26,0,-48,-2,-33,-10,-22,-11,-27],h)
          if(i<2)svg('M-24 -18 L0 -45 23 -18 9 -15 -1 -10 -9 -14 -18 -13 -16 -17 Z',ink+'86')
        })
      }
    }
    function crown(pal){
      const [ink,d,mid,l,h]=pal
      svg('M-31 5 Q-39 -1 -32 -12 Q-32 -24 -19 -24 Q-15 -32 -4 -30 Q6 -36 15 -28 Q29 -28 30 -15 Q43 -10 36 5 Q36 19 23 18 Q18 28 5 24 Q-7 31 -19 22 Q-33 22 -31 5',d,ink,2)
      svg('M-30 3 Q-36 -2 -31 -13 Q-28 -24 -19 -22 Q-14 -30 -2 -29 Q8 -34 16 -26 Q31 -27 28 -15 Q39 -11 35 0 Q27 4 20 0 Q20 8 9 8 Q3 16 -8 10 Q-14 15 -23 6 Q-28 11 -30 3',mid)
      svg('M-30 -6 Q-33 -13 -25 -17 Q-23 -22 -17 -21 Q-15 -30 -1 -27 Q4 -32 14 -25 Q25 -25 26 -18 Q14 -20 11 -12 Q3 -15 -2 -8 Q-11 -12 -16 -3 Q-22 -8 -30 -6',l)
      svg('M-19 -17 Q-18 -22 -14 -20 Q-10 -28 -2 -25 Q4 -30 12 -23 Q5 -23 3 -20 Q-7 -23 -10 -16 Q-12 -19 -19 -17',h)
      for(let i=0;i<13;i++){
        let x=rng(-26,27),y=rng(-16,15),col=y<-8?h:y<0?l:rand()<.5?mid:ink+'8b'
        oval(x,y,3.5,1.7,col,null,null,rng(-.83,.83))
      }
    }
    function oak(){
      const pal=pick(trees)
      floorShadow(3,1,35);stump()
      at(0,-40,1,()=>crown(pal))
      at(-20,-28,.55,()=>crown(pal))
      at(19,-27,.61,()=>crown(pal))
      at(-2,-52,.8,()=>crown(pal))
    }
    function bush(){
      floorShadow(0,1,20)
      at(0,-10,.5,()=>crown(pick(trees)))
      if(rand()<.7){
        for(let i=0;i<4;i++)flower(rng(-12,12),rng(-13,-4),.74,snow?'#cfffef':lava?'#ffc120':rand()<.55?'#ff526c':'#fff')
      }
    }
    function rock(){
      const [ink,base,mid,light,top]=mode(['#46574c','#65736c','#90a4a1','#bcc6ba','#dae2c9'],['#3b5975','#5482a1','#6697b8','#a4d6eb','#ffffff'],['#331935','#432138','#633356','#99516b','#c17b7f'])
      floorShadow(2,2,18)
      poly([-20,-4,-15,-15,-7,-21,6,-22,15,-17,20,-5,17,1,5,5,-11,4],base,ink,2)
      poly([-19,-5,-14,-15,-6,-20,6,-21,14,-16,9,-7,8,1,-9,0],mid)
      poly([-17,-10,-13,-16,-7,-20,5,-21,11,-17,3,-10,-5,-7],light)
      poly([-12,-15,-7,-20,5,-21,7,-19,-6,-18],top)
      poly([6,3,12,-7,14,-14,15,-4,13,0],ink+'a8')
      if(snow)svg('M-19 -10 L-14 -17 -8 -22 5 -23 15 -18 18 -10 Q13 -6 9 -10 Q4 -4 -4 -8 Q-14 -4 -19 -10',top)
    }
    function crystal(){
      const [ink,base,mid,light,top]=mode(['#194578','#1278cc','#2ba8fc','#51e5ff','#defaff'],['#4544a8','#565afc','#68c3ff','#9be8ff','#ffffff'],['#892141','#ef2f12','#ff7722','#ffca24','#fff9a7'])
      floorShadow(0,0,20)
      glow(0,-19,36,light+'7d',light+'00')
      for(let [x,y,z,a] of [[0,0,1,.13],[-6,-1,.65,-.51],[8,2,.51,.61]]){
        at(x,y,z,()=>{
          poly([-8,0,-10,-33,1,-47,9,-33,7,0,0,5],base,ink,2.3)
          poly([-7,0,-9,-33,1,-46,1,2],light)
          poly([1,2,1,-46,8,-33,7,-29,1,-26],mid)
          poly([-9,-33,1,-45,1,-27],top)
          poly([-7,-18,0,-22,0,-17,-7,-11],top)
        },a)
      }
      at(-14,1,.39,rock);at(12,3,.31,rock)
    }
    const objects=[]
    function row(kind,positions){for(let [x,y,s=1] of positions)objects.push({x,y,s,kind})}
    const tree=snow?pine:oak
    // Composition is fixed so that the initial build suggestions all have clear sightlines.
    if(!m) {
      row(pine,[[19,119,1.18],[89,99,.86],[182,81],[336,94,.83],[438,55,.91],[645,56,1.1],[795,50,.78],[947,355,1.05],[915,285,.8],[953,270,.75],[842,215,.74],[152,579,1.06],[167,628,.91],[300,600,1.17],[343,604,.88],[570,603,1.25],[630,590,.95],[957,607,1.02],[33,358,1.26],[0,287,.98]])
      row(oak,[[62,123,.94],[254,66,1.13],[309,74,.94],[374,65,1.11],[488,60,.89],[568,48,1.23],[710,67,1.04],[780,91,.79],[806,185,.89],[875,248,.82],[962,295,1.06],[86,410,.82],[14,398,1.15],[111,476,.86],[218,579,1.12],[274,626,1.15],[406,595,.97],[508,623,1.09],[921,514,.77]])
      row(crystal,[[364,102,.72],[854,346,.67],[238,607,.9],[67,261,.71],[546,551,.76]])
      row(rock,[[192,87,.91],[209,94,.6],[774,112,.87],[802,133,.46],[851,225,.68],[891,263,1.15],[839,508,.8],[880,506,1],[450,571,.94],[476,580,.67],[170,534,.86],[88,445,.75],[52,298,.82],[62,309,.48],[19,257,1.16]])
      row(bush,[[18,122],[109,115,.85],[228,86,1.07],[288,91],[410,81],[535,59],[681,75,.82],[749,76,.74],[787,200],[898,294],[941,364],[799,517,.77],[870,510,.68],[523,585],[381,597],[304,574,1.12],[191,553],[127,498],[60,393],[18,308]])
    }else if(snow){
      row(pine,[[13,321,1.23],[9,224,1.18],[55,252,.91],[89,169,.9],[134,115,.92],[204,80],[286,87,.92],[342,75,1.21],[411,57,.96],[510,79,.82],[543,63,1.23],[602,88,1.02],[670,50,.86],[731,75],[839,99,.92],[916,293,1.1],[959,318,1.27],[880,362,.9],[957,415,1.25],[938,496,1.04],[219,538,.84],[179,563],[121,526,.88],[72,549,1.18],[26,571,1.23],[305,553,.89],[89,585,1.22]])
      row(crystal,[[48,282,.81],[389,63,.85],[697,86,.83],[885,260,1.15],[932,404,.86],[243,543,1.1],[479,511,.77]])
      row(rock,[[13,364],[87,238,.61],[146,89],[247,72,.68],[358,86,.75],[577,82,.89],[782,85,1.16],[817,91,.72],[853,134,.68],[909,322],[872,387],[906,470,.89],[788,514],[417,521],[236,557],[91,535,.54],[276,520,.85]])
      row(bush,[[22,264],[58,215],[195,91],[317,82],[527,86],[836,117],[894,297],[937,428],[910,523],[262,555],[30,558]])
    }else{
      row(pine,[[3,189],[42,154,.97],[86,135,.84],[306,62,.75],[428,54,.79],[576,70,.83],[813,154,.85],[914,236],[12,438],[60,453,.87],[281,588,1.3],[460,626,1.27],[543,584,1],[707,515,.67]])
      row(oak,[[46,214,1.12],[89,165,1.02],[251,87,.88],[381,55],[520,73,1.02],[677,90,.82],[744,116,.76],[875,152,.79],[952,227,.92],[41,449,1.18],[154,506,1.07],[233,584],[351,586,.88],[408,601,1.18],[656,551,.77]])
      row(rock,[[33,230],[189,124,.71],[721,145],[863,152],[898,210,.83],[838,377],[811,408,.74],[608,550,1.1],[516,549,.67],[301,564],[205,514,.73],[122,485],[66,384,1.2]])
      row(crystal,[[97,163,.8],[325,73,.94],[576,107,1.13],[796,132,.73],[904,365,1.22],[677,523,1.05],[380,542,.86],[118,479,1.1],[17,398,1.04]])
      row(bush,[[37,247],[136,149],[271,92],[490,79],[621,74],[842,143],[931,202],[682,534],[462,566],[299,577],[157,531],[77,452]])
    }
    function sign(){
      floorShadow(-1,8,22)
      rect(-5,-21,10,30,'#8a411f','#592b20',2.5)
      rect(-3,-21,3,28,'#db8435')
      at(0,-18,1,()=>{
        let arrow=[-22,-11,6,-11,6,-19,30,0,6,19,6,11,-22,11,-18,0]
        at(0,3,1,()=>poly(arrow,'#994328','#662e1c',4))
        poly(arrow,'#ffdf88','#672c16',2)
        poly([-19,-8,9,-8,9,-13,25,0,9,13,9,8,-19,8,-15,0],g(0,-10,0,9,'#ff7950','#f53a26','#d62322'))
        poly([-16,-7,9,-7,9,-11,22,-1,10,-5,-15,-5],'#ff9975')
        for(let x of [-10,11])oval(x,1,2,2,'#fff2b2','#873717',1)
      },-.07)
      tufts(-2,12,.94,true);tufts(10,11,.82,true)
    }
    row(sign,[[45,path[0][1]-37,1]])
    function castle(){
      const ink='#243155',line='#606284',wall='#e8dfc9',white='#fff9db'
      const roof=(x,y,k)=>{
        at(x,y,k,()=>{
          poly([-23,0,-10,-17,0,-37,11,-17,23,0,14,5,-15,5],'#1b4ab2',ink,2.7)
          poly([-22,-1,-11,-16,0,-36,2,-7,8,0],'#337aee')
          poly([-19,-2,-10,-15,0,-35,-6,-11,-4,-7,-9,-8,-13,-2],'#6bd9ff')
          poly([0,-31,9,-16,19,-2,10,-4],'#143292')
          poly([-12,-13,-3,-13,9,-15,11,-12,0,-10,-14,-11],'#2156b4')
          poly([-18,-2,-4,-1,18,-3,22,0,-6,3,-22,0],'#1c3386')
          poly([-21,-2,-5,-2,12,-4,14,-3,-6,0,-21,0],'#68d2ff')
          oval(0,-36,3.5,3.5,'#ffb526','#7f4e29',1.4)
          oval(-1,-37,1.6,1.6,'#fff290')
        })
      }
      function column(x,y,k){
        at(x,y,k,()=>{
          rect(-16,-45,32,45,g(-16,0,16,0,'#cad5dd',white,'#e0decc','#95a4bc'),ink,2.5,3)
          rect(-16,-43,32,9,'#6a7899')
          for(let i=0;i<4;i++){
            const dx=(i%2)*7
            poly([-14,-8-i*9,14,-8-i*9],null,'#8186a489',1)
            poly([-9+dx,-8-i*9,-9+dx,-1-i*9],null,'#747d9788',1)
            rect(5-dx,-6-i*9,7,4,'#aeafb769')
          }
          rect(-5,-30,9,16,ink,white,1.5,4)
          rect(-3,-27,4,10,'#ffac2c',null,null,2)
          rect(-18,-7,36,9,'#8f95ab',ink,2.4,2);rect(-17,-6,28,3,wall)
          rect(-19,-46,38,9,'#a4abbc',ink,2.2,2);rect(-17,-41,26,2,white)
          roof(0,-45,1)
        })
      }
      floorShadow(1,7,52)
      // Stone apron, with a little stairway in front of the gate.
      rect(-49,-6,98,25,'#596486',ink,2.7,5)
      rect(-49,-10,98,24,'#bdbfb8',ink,2,4)
      for(let i=0;i<3;i++){
        let w=24-i*3
        rect(-w,23-i*6,w*2,8,'#a69385','#564651',1.5)
        rect(-w+1,24-i*6,w*2-2,3,'#fce6b7')
      }
      rect(-2,-139,4,39,'#8b481f',ink,1.6)
      svg('M1 -137 Q11 -145 22 -137 Q29 -133 38 -137 L33 -128 38 -121 Q26 -117 20 -123 Q12 -129 1 -121 Z','#ff3635','#6b242b',2)
      svg('M2 -136 Q10 -142 20 -136 Q28 -130 35 -135 L33 -131 Q26 -127 19 -132 Q10 -136 2 -130 Z','#ff9362')
      poly([8,-132,12,-137,15,-132,12,-128],'#fff78f')
      oval(0,-140,3,3,'#ffdf53',ink,1)
      rect(-25,-77,50,72,g(-24,0,25,0,white,wall,'#8791b3'),ink,2.5)
      rect(-25,-76,50,10,'#697191')
      for(let x of [-10,10]){
        rect(x-4,-62,8,15,ink,white,1.2,3)
        rect(x-3,-59,4,9,'#ffbc30',null,null,2)
      }
      roof(0,-78,1.36)
      rect(-34,-34,68,43,g(0,-34,0,8,'#938dab','#fef4ce','#dfd4c9'),ink,2)
      for(let i=0;i<4;i++){
        let y=-28+i*9
        poly([-26,y,26,y],null,'#70687a63',1.1)
        for(let j=0;j<3;j++)rect(-21+j*14+4*(i%2),y+1,11,5,i%2?'#d4c8ac':'#ffffff7a')
      }
      rect(-32,-42,64,9,'#a6a6b3',ink,2)
      for(let i=-2;i<=2;i++)rect(i*13-4,-48,8,10,white,ink,1.6)
      rect(-31,-38,62,3,'#fff2c4')
      column(-36,6,.93);column(36,6,.93)
      svg('M-17 9 L-17 -11 A17 17 0 0 1 17 -11 L17 9 Z','#ad803c',ink,2.3)
      svg('M-13 9 L-13 -11 A13 13 0 0 1 13 -11 L13 9 Z','#261f37','#ffe18a',2.5)
      for(let x of [-9,-3,3,9])poly([x-1.6,-19,x+1.6,-19,x+1.6,-9,x,-5,x-1.6,-9],'#84809a')
      rect(-11,-15,22,2,'#c6bed5')
      poly([-9,-41,0,-44,9,-41,8,-32,0,-26,-8,-32],'#2581ed','#9c5d22',3)
      poly([-9,-41,0,-44,9,-41,8,-32,0,-26,-8,-32],null,'#ffe25c',2)
      poly([0,-41,4,-36,0,-31,-4,-36],'#ffdf49')
    }
    row(castle,[[...path.at(-1),snow ? .695 : .96]])
    // Little landmarks visible when the sky is clear.
    function lilies(){
      for(const [x,y,r] of [[0,0,11],[16,6,5],[-13,8,4]]){
        oval(x,y+2,r,r*.65,'#0876838f')
        oval(x,y,r,r*.68,'#68b42b','#116f57',1)
        oval(x-1,y-1,r*.83,r*.47,'#addf47')
        poly([x,y,x+r,y-3,x+r+1,y+1],'#0f927e')
      }
      for(let i=-2;i<=2;i++)oval(i*1.5,-3,1.85,4,'#ffdcea','#ff81b9',.6,.48*i)
      oval(0,-1,1.8,1.4,'#fff36c')
    }
    function fence(){
      oval(0,3,40,5,shade+'59')
      for(let dy of [-13,-4]){
        rect(-38,dy,76,6,'#ae642a','#653621',1.6,1)
        rect(-37,dy+1,74,1.7,'#edac54')
        if(snow)rect(-37,dy-1,74,3,'#fff')
      }
      for(let x of [-32,0,32]){
        rect(x-4,-19,8,23,'#b75f2c','#70341c',1.8)
        rect(x-3,-18,3,19,'#e99448')
        rect(x-4,-19,8,4,snow?'#ffffff':'#ffb64f','#6c3519',1.3,1)
        oval(x,-10,1.35,1.35,'#633834')
        tufts(x-1,5,.86,true)
      }
    }
    function toadstools(){
      for(let [x,y,s] of [[0,0,1],[10,2,.64]]){
        at(x,y,s,()=>{
          floorShadow(0,1,7)
          rect(-3,-10,6,12,'#ffebbd','#804521',1,2)
          svg('M-10 -6 Q-9 -16 0 -16 Q8 -16 10 -6 Q3 -2 -10 -6',g(0,-15,0,-5,'#ff8739','#ff5031','#cc1a19'),'#88271d',1.6)
          oval(-3,-12,2,1.7,'#fff6cf');oval(3,-9,1.6,1.6,'#fff6cf')
        })
      }
    }
    function snowman(){
      floorShadow(0,1,16)
      for(let [y,r] of [[-10,15],[-30,11]]){
        oval(0,y,r,r,g(-5,y-r,7,y+r,'#ffffff','#f8fdff','#9dd3ef'),'#337da3',1.6)
      }
      rect(-11,-23,22,5,'#d83336','#962443',1.4,3)
      rect(5,-21,6,13,'#f74837','#962443',1.4)
      rect(-13,-41,26,4,'#234673','#1b2442',1.4)
      rect(-8,-52,16,12,'#314385','#1b2442',1.4)
      rect(-8,-46,16,4,'#e8343f')
      for(let [x,y] of [[-6,-32],[2,-32],[-2,-15],[-2,-8]])oval(x,y,1.7,1.7,'#243558')
      poly([-3,-31,-16,-28,-2,-26],'#ffa621','#bb5719',1)
    }
    if(!m) {
      row(lilies,[[901,89,1.24],[938,162,.78],[22,503,.98],[798,567,1.03]])
      row(toadstools,[[142,111,.82],[190,101,.57],[120,415,.92],[81,466,.8],[424,77,.87],[742,89,.69],[832,238,.83],[497,565,.82],[340,550,1.07],[871,490,.78]])
      at(538,83,.93,fence,.025)
      at(275,514,.99,fence,-.034)
    }
    if(snow){
      row(snowman,[[447,83,1],[887,479,.93]])
      at(355,511,.88,fence,-.08)
      at(850,208,.68,fence,1.38)
    }
    if(lava){
      for(let [x,y,r] of [[900,447,170],[500,612,93],[62,73,155],[65,556,130],[845,36,126],[360,65,69]])glow(x,y,r,'#ff742990','#ff8b2b00')
      for(let [x,y] of [[218,534],[878,382],[100,176],[43,381],[857,127],[618,559],[925,364],[341,97],[853,445]]){
        for(let i=0;i<9;i++)oval(x+rng(-14,14),y-rng(0,42),rng(.65,1.7),rng(1,2.6),i%3?'#ffaf21':'#fff79b',null,null,.51)
      }
    }
    objects.sort((a,b)=>a.y-b.y)
    for(let o of objects)at(o.x,o.y,o.s,o.kind)
    c.restore()
  }
})()
