/* Nine hand-drawn battlefields. Rasterise once on map change or resize. */
;(() => {
  globalThis.sites = [
    [[130,267],[296,194],[305,355],[519,473],[529,229],[633,365],[805,290],[689,500]],
    [[93,332],[252,203],[282,412],[424,205],[688,211],[687,340],[514,356],[840,485]],
    [[119,219],[231,368],[369,214],[358,405],[529,370],[579,208],[751,424],[801,196]],
    [[226,220],[365,222],[216,378],[364,376],[491,201],[493,391],[630,199],[631,368],[787,206],[802,387]],
    [[165,193],[171,375],[308,282],[266,516],[388,138],[506,138],[575,300],[673,191],[669,536],[817,297],[806,462]],
    [[94,177],[222,177],[220,343],[93,347],[383,180],[406,303],[423,431],[604,176],[610,306],[611,423],[786,445],[857,313]],
    [[92,153],[222,161],[220,305],[320,397],[320,291],[453,155],[449,460],[595,289],[638,410],[700,162],[758,284],[788,457]],
    [[98,202],[233,196],[246,339],[395,194],[412,323],[390,437],[561,174],[558,323],[565,467],[706,438],[716,331],[822,350]],
    [[211,304],[342,174],[341,304],[211,434],[341,434],[471,174],[471,304],[471,434],[601,174],[601,304],[601,434],[731,174],[731,304],[731,434],[864,330]]
  ]
  globalThis.drawTerrain = function(c,m,path) {
    c.save()
    c.beginPath(); c.rect(0,0,960,600); c.clip()
    let seed=82345+m*3509
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    const rng=(min,max)=>min+rand()*(max-min)
    const pick=a=>a[Math.floor(rand()*a.length)]
    const snow=m===1, lava=m===2
    // Dunes, spring blossom, rainforest, starlit bog and the brass city.
    const theme=[
      {
        turf:['#d46d38','#ed9a4c','#ffd976','#fabb56','#db8240'],
        road:['#844127','#bd6233','#ffc85a','#ca642c','#923c20','#a74423','#bf5428','#d4672d','#e57b3e','#ffc45155'],
        tree:['#205542','#297c3a','#5bba34','#a7d943','#fff359'],
        grass:['#9f6125','#c17922','#e79524','#fff28c'],
        roof:['#b82721','#fb6a24','#ffde56','#891d21'],
        water:'M-20 318 Q64 332 55 403 Q36 481 129 519 Q190 553 181 630 H-20 Z M739 -20 Q811 36 823 88 Q833 129 974 112 V-20 Z'
      },
      {
        turf:['#cb6390','#f59cb6','#ffd2bf','#ffb5b5','#ca548c'],
        road:['#811540','#a73962','#ffabaa','#c9566c','#903656','#bc4b60','#df7888','#f3a7ae','#ffded4','#ffffff55'],
        tree:['#711143','#a23369','#f163a5','#ff9ec1','#ffefef'],
        grass:['#703955','#be5f71','#f98a89','#fff9cc'],
        roof:['#861542','#d71b39','#ffbe57','#721138'],
        water:'M-60 487 Q73 557 159 518 Q260 544 350 650 H-60 Z M904 -20 Q830 40 823 110 Q783 213 987 201 L990 -20 Z M343 -40 Q415 98 522 -35Z'
      },
      {
        turf:['#006759','#0f9261','#5fb563','#44a365','#07566a'],
        road:['#002c36','#074b3d','#95d259','#326632','#324940','#546752','#7a8971','#b2b782','#d3d297','#ffffdc58'],
        tree:['#06393c','#0e663f','#009b49','#5bd645','#b0f953'],
        grass:['#015a47','#026e42','#54be3d','#c4fe67'],
        roof:['#03644c','#12b67d','#e0f848','#00433a'],
        water:'M-10 356 Q108 391 82 472 Q104 543 323 588 L335 615 H-10Z M670 611 Q712 492 811 505 Q888 509 890 385 Q893 345 995 330 L995 611Z M-30 140 Q80 139 87 -10 H-30Z'
      },
      {
        turf:['#201f5b','#363178','#5f4f9e','#484085','#131c50'],
        road:['#080529','#0d1954','#ae89fa','#332876','#271650','#7342ad','#9265d6','#9c79ec','#bfb3fd','#ffe4ee66'],
        tree:['#091337','#15245f','#254cb3','#6492ff','#6cfbff'],
        grass:['#26205e','#332974','#9257cb','#dd96fe'],
        roof:['#50329f','#9b4eff','#ffa0ff','#292057'],
        water:'M-20 274 Q74 318 79 405 Q42 509 212 535 Q348 538 300 623 H-20 Z M995 89 Q869 62 856 -40 H990 Z M990 428 Q830 409 842 527 Q840 553 634 617 H990Z'
      },
      {
        turf:['#404d60','#587594','#7690a1','#485e7e','#2c3656'],
        road:['#132d46','#213049','#e9a330','#6c451d','#30242a','#85462b','#b56836','#cb7f3b','#e8a962','#fff8ad66'],
        tree:['#5c2c22','#904a27','#ce722d','#ffab2d','#ffe75e'],
        grass:['#2a364d','#42617f','#7987a2','#b4dcf8'],
        roof:['#704026','#c7661c','#ffe360','#4c2515'],
        water:'M-5 418 Q78 404 89 507 Q120 601 256 620 H-5Z M960 424 Q814 514 744 487 Q632 526 680 608 L979 610 Z'
      },
      {
        turf:['#101334','#332956','#46316b','#332355','#121636'],
        road:['#170c2b','#1e1036','#f75873','#733763','#351839','#90436c','#ad6092','#ca8397','#e8b4bb','#fff9c080'],
        tree:['#0c0b27','#201c40','#483167','#6d4a85','#c9a9ec'],
        grass:['#382042','#170c30','#7c3870','#eb7a71'],
        roof:['#1c54c0','#258dff','#a9ffff','#311475'],
        water:'M-50 435 L25 440 42 481 91 495 100 544 177 553 216 632 H-50 Z M1051 408 L927 410 896 450 824 452 800 496 768 506 718 540 708 598 657 640 H1051Z M-60 -40 L958 -50 967 69 764 37 599 77 451 42 355 73 254 34 210 74 60 55 -50 103Z'
      }
    ][m-3]
    const mode=(a,b,d)=>[a,b,d][[0,1,2,0,0,0,1,0,2][m]]
    const shade=theme?.tree[0] || mode('#225e46','#498bb1','#21132d')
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
    const turf=theme?.turf || mode(['#32ab50','#66ce3b','#9ae845','#77d839','#41ad46'],['#8acde5','#d2f6ff','#f7fbff','#d7f4fb','#9ad5ed'],['#54305e','#855482','#905979','#764475','#522d5c'])
    rect(-2,-2,964,604,g(0,0,0,600,...turf))
    for(let i=0;i<57;i++){
      glow(rng(0,960),rng(0,600),rng(55,170),theme ? (rand()<.5?theme.tree[0]+'27':'#fff7ec25') : rand()<.48?mode('#289d3652','#51a8d849','#5e276653'):mode('#dcff633e','#ffffffb7','#ffac7046'),'#ffffff00')
    }
    // Low mounds and irregular patches catch the light.
    for(let i=0;i<220;i++){
      let x=rng(0,960),y=rng(0,600)
      at(x,y,rng(.25,1.7),()=>{
        svg('M-31 3 Q-37 -6 -15 -7 Q-7 -16 12 -10 Q24 -10 23 -4 Q39 -2 31 4 Q17 8 -1 7 Q-23 9 -31 3',rand()<.56?mode('#297b2412','#38728a11','#321b481a'):mode('#ffff9a20','#ffffff4d','#ffe49410'))
      })
    }
    if(m===8){
      // Slate bricks and bright fissures around the Shadow King's keep.
      for(let j=0;j<21;j++)for(let i=-1;i<17;i++){
        const x=i*61+(j%2)*30.5,y=j*30
        rect(x,y,61,30,rand()>.5?'#201b4773':'#19132c6c','#130f2c73',2,3)
        rect(x+3,y+1,54,2,'#a493c73a')
        if(rand()<.25)poly([x+6,y+30,x+18,y+17,x+16,y+10,x+30,y],null,'#1309288c',1.1)
      }
      for(let [x,y] of sites[m]){
        oval(x,y+4,30,29,'#140e2e','#100626',2)
        oval(x,y,30,29,'#42316c','#9766a7',2)
        for(let k=0;k<8;k++)at(x,y,1,()=>poly([0,-23,-3,-27,0,-30,3,-27],'#f6a472'),k*Math.PI/4)
      }
    }
    if(m===7){
      // The floor of the mechanical fortress is tiled with steel plates.
      for(let y=-42;y<600;y+=88)for(let x=-17;x<960;x+=111){
        rect(x,y,111,88,'#16467611','#2837564a',2,4)
        rect(x+4,y+3,102,2,'#b8cce55e')
        for(let i of [8,103])for(let j of [8,80]){
          oval(x+i,y+j,2.7,2.7,'#26395182')
          oval(x+i,y+j-1,1.8,1.8,'#acc2dd94')
        }
      }
    }
    // Shoreline, shallows and deeper water.
    const bay = theme?.water || mode('M774 -22 Q745 15 802 38 Q844 53 828 104 Q816 144 861 166 Q929 194 917 226 Q906 267 982 258 L1100 258 L1100 -120 L774 -120 Z M615 624 Q597 568 679 561 C758 552 767 505 818 521 C870 536 900 501 984 512 L1100 512 L1100 729 L615 729 Z M-10 380 Q52 394 53 429 Q52 461 95 479 C122 516 162 514 158 607 L158 729 L-120 729 L-120 380 Z',
    'M640 -22 Q760 66 827 53 Q873 44 875 113 Q834 189 890 221 Q940 236 985 304 L1100 304 L1100 -120 L640 -120 Z M-10 208 Q42 176 53 117 Q56 70 206 50 Q255 60 272 -21 L272 -120 L-120 -120 L-120 208 Z M194 624 Q243 528 316 538 Q352 578 432 534 Q469 506 544 536 Q580 542 620 522 Q671 481 745 526 Q761 536 862 557 Q927 556 990 483 L990 624 Z',
    'M-20 82 Q91 41 122 123 Q147 147 194 92 Q205 38 312 17 L342 -23 L342 -120 L-120 -120 L-120 82 Z M601 -20 Q631 65 716 82 Q784 113 891 91 Q908 116 903 172 Q902 199 980 200 L1100 200 L1100 -120 L601 -120 Z M-11 462 Q50 398 115 453 Q170 489 184 537 Q204 579 252 615 L252 729 L-120 729 L-120 462 Z M464 624 Q544 544 642 571 Q683 579 759 508 Q798 469 816 404 Q868 351 914 375 Q954 376 989 342 L1100 342 L1100 729 L464 729 Z')
    const water=new Path2D(bay)
    fill(water,null,theme?.grass[1]||mode('#69aa3d','#82b4cf','#38193b'),30)
    fill(water,null,theme?.grass[3]||mode('#beed69','#ffffff','#ae5756'),23)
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
      let a=path[i-1],b=path[i],d=path[i+1], rad=Math.min(theme?35:55,dist(a,b)*.36,dist(b,d)*.36)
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
    function strokeRoad(col,width,y=0){c.save();c.translate(0,y);fill(road,null,col,theme?width*.84:width);c.restore()}
    const rims=theme?.road || mode(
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
        let off=rng(-20,20)*(theme ? .84 : 1),s=rng(.17,.65),x=u-off*dy,y=v+off*dx
        if(rand()<.65)chip(x,y,s*1.2,pick([rims[6]+'96','#ffffff64',rims[7],rims[9]]),rng(-.37,.37))
        if(rand()<.08)chip(x,y,s*3,rims[9],0)
        if(rand()<.055){
          let scale=rng(.7,1.34),angle=rng(-.42,.42)
          chip(x,y+1.5,scale,rims[6],angle);chip(x,y,scale,theme?rims[9]:snow?'#e3f4fe':lava?'#ffc373':'#ffe69f',angle)
        }
        for(let side of [-1,1]){
          let w=side*rng(22,30)*(theme ? .84 : 1)
          chip(u-w*dy,v+w*dx,rng(.13,.68),pick([rims[6],rims[5]+'a1',rims[8]+'9a']),rng(-.25,.25))
          if(rand()<.54&&(!theme||roadDist(u-w*dy*1.33,v+w*dx*1.33)>25))chip(u-w*dy*1.33,v+w*dx*1.33,rng(.16,.61),pick([rims[3],rims[2],rims[1]]),rng(-.3,.3))
        }
      }
    }
    if(m===8){
      // Gemstones set in the paving mark out the way through the crossings.
      c.save();c.setLineDash([2,20]);fill(road,null,'#ab587794',3);c.restore()
    }
    // Inlaid brass turntables mark true junctions. Each spoke follows a road.
    if(theme){
      for(let i=1;i<path.length;i++)for(let j=i+2;j<path.length;j++){
        let a=path[i-1],b=path[i],u=path[j-1],v=path[j]
        const dx=b[0]-a[0],dy=b[1]-a[1],ex=v[0]-u[0],ey=v[1]-u[1]
        const det=dx*ey-dy*ex
        if(!det)continue
        const t=((u[0]-a[0])*ey-(u[1]-a[1])*ex)/det
        const k=((u[0]-a[0])*dy-(u[1]-a[1])*dx)/det
        if(t<=0||t>=1||k<=0||k>=1)continue
        const [x,y]=point(a,b,t)
        oval(x,y+2,24,24,rims[5]+'ac')
        oval(x,y,24,24,rims[7],rims[5],1.4)
        oval(x,y,21,21,rims[8],rims[9],2)
        for(let angle of [Math.atan2(dy,dx),Math.atan2(ey,ex)]){
          at(x,y,1,()=>{
            rect(-21,-1.5,42,3,rims[6])
            poly([8,-6,16,0,8,6],null,rims[5],2.6)
          },angle)
        }
        oval(x,y,6,6,rims[5]);oval(x,y-1,4,4,'#ffdd6d')
      }
    }
    // Tufts, buttercups, snow glints and glowing cinders.
    const grasses=theme?.grass || mode(['#428f28','#5fad2b','#82d42e','#cffa5a'],['#71b3d8','#8dcfde','#b1e3f8','#ffffff'],['#552453','#7f3574','#db5570','#ffb650'])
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
      if((m===8&&sites[m].some(p=>dist([x,y],p)<32))||roadDist(x,y)<41||c.isPointInPath(water,...transformCoords(x,y)))continue
      if(i<1380) {
        let radius=rng(.6,2.9)
        oval(x,y,radius*1.4,radius*.75,rand()<.42?shade+'32':grasses[3]+'ad')
        if(i%2)oval(x+radius*2,y+radius,radius*.6,radius*.45,shade+'41')
      } else if(i<1660){
        tufts(x,y,rng(.38,1.01),rand()<.52)
      } else {
        const col=pick(mode(['#fffef8','#fffafa','#ff85d3','#ffff5d','#ffa144'],['#ffffff','#c0cafa','#a687ff'],['#ff8039','#ffbd1a','#ef59ac']))
        if(i%3===0||snow||lava||m===7||m===8)svg('M'+x+' '+(y-5)+' q0 5 5 5 q-5 0 -5 5 q0 -5 -5 -5 q5 0 5 -5',lava?'#ffb32c':'#ffffec')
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
    const trees=theme ? [theme.tree] : mode([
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
    }else if(lava){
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
    row(sign,[[m===6?34:45,path[0][1]-37,m===6?.88:1]])
    function castle(){
      const ink='#243155',line='#606284',wall='#e8dfc9',white='#fff9db'
      const [roof1,roof2,roof3,roof4]=theme?.roof||['#1b4ab2','#337aee','#6bd9ff','#143292']
      const roof=(x,y,k)=>{
        at(x,y,k,()=>{
          poly([-23,0,-10,-17,0,-37,11,-17,23,0,14,5,-15,5],roof1,ink,2.7)
          poly([-22,-1,-11,-16,0,-36,2,-7,8,0],roof2)
          poly([-19,-2,-10,-15,0,-35,-6,-11,-4,-7,-9,-8,-13,-2],roof3)
          poly([0,-31,9,-16,19,-2,10,-4],roof4)
          poly([-12,-13,-3,-13,9,-15,11,-12,0,-10,-14,-11],roof1)
          poly([-18,-2,-4,-1,18,-3,22,0,-6,3,-22,0],roof4)
          poly([-21,-2,-5,-2,12,-4,14,-3,-6,0,-21,0],roof3)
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
    row(castle,[[...path.at(-1),snow ? .695 : (m===5||m===7) ? .82 : .96]])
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
    if(m===8){
      // The dark citadel faces the little blue castle across a lake of fire.
      const ink='#0d0825',gold='#ffba62',ruby='#fe2359',trim='#9868ae'
      function battlement(x,y,w,h){
        rect(x,y,w,h,g(x,y,x+w,y,'#744774','#4b2c5c','#251a48','#160f34'),ink,2,2)
        rect(x+1,y+2,w-2,2,trim)
        for(let i=0;i<h/11-1;i++){
          const row=y+10+i*11
          poly([x+2,row,x+w-2,row],null,'#21143e',1)
          for(let j=0;j<w-16;j+=21)poly([x+9+j+i%2*6,row,x+9+j+i%2*6,row-10],null,'#25133d',1)
        }
        for(let i=x;i<x+w-10;i+=16){
          rect(i,y-6,10,10,'#5c3f77',ink,1.6)
          rect(i+1,y-5,8,2,'#bd7c90')
        }
      }
      function lancet(x,y,k){
        at(x,y,k,()=>{
          poly([-5,0,-5,-15,0,-21,5,-15,5,0],ink,'#905578',1.3)
          glow(0,-9,19,'#ff3155a3','#ff0d3d00')
          poly([-3,-2,-3,-14,0,-18,3,-14,3,-2],g(0,-18,0,-1,'#e3255f','#ff7150','#ffcb56'))
          rect(-.8,-18,1.6,18,ink)
        })
      }
      function spire(){
        floorShadow(0,0,27)
        battlement(-18,-54,36,54)
        rect(-22,-60,44,11,'#492e62',ink,2)
        rect(-20,-58,40,2,trim)
        for(const x of [-8,8])lancet(x,-18,1)
        rect(-21,-9,42,10,'#23163f',ink,2)
        rect(-20,-8,39,2,trim)
        poly([-25,-59,-11,-79,0,-115,11,-79,25,-59,0,-53],g(-25,-61,25,-61,'#322858','#7b569d','#291947','#110e2e'),ink,2.5)
        poly([-24,-59,-11,-79,0,-114,-3,-76,-6,-63],'#b45682')
        poly([0,-114,3,-70,11,-64,7,-79],'#422958')
        for(let j=0;j<3;j++){
          let z=22-6*j,a=-61-j*12
          poly([-z,a,0,a+5-j,z,a],null,ink,3)
          poly([-z,a-1,0,a+4-j,z,a-1],null,j?'#bc6797':gold,1.4)
        }
        glow(0,-112,25,'#ff1a79ae','#f52b5500')
        poly([0,-125,-5,-114,0,-107,5,-114],ruby,ink,1.5)
        poly([0,-122,-3,-114,0,-112],gold)
      }
      function stronghold(){
        floorShadow(0,-4,93)
        for(let k of [-1,1]){
          at(k*59,-20,.94,spire)
          at(k*32,-29,1.19,spire)
        }
        at(0,-24,1.43,spire)
        battlement(-71,-75,142,74)
        for(let k of [-1,1]){
          at(k*75,1,.84,spire)
          at(k*44,3,.71,spire)
        }
        battlement(-34,-99,68,99)
        for(let i=-1;i<2;i++)lancet(i*17,-69,1.02)
        svg('M-26 2V-24L-17 -41 0 -54 17 -41 26 -24V2Z',ink,'#9a5586',3)
        svg('M-19 2V-22L-13 -36 0 -47 13 -36 19 -22V2Z',g(0,-38,0,0,'#280837','#911147','#ff2b56','#ff9663'),ruby,2)
        glow(0,-12,57,'#ff3c5189','#ff184400')
        for(let x=-12;x<=12;x+=6)poly([x-2,-28,x+2,-28,x,-18],ink)
        rect(-16,-32,32,6,ink)
        for(let k=0;k<3;k++){
          let w=22+5*k
          rect(-w,k*5,w*2,6,'#402046',ink,1.5)
          rect(-w+1,k*5+1,w*2-2,2,'#dc6d81')
        }
        // The King's crest.
        poly([-18,-62,-9,-56,0,-66,9,-56,18,-62,13,-46,-13,-46],gold,ink,2)
        poly([0,-61,-5,-54,0,-48,5,-54],ruby,'#5a1534',1.5)
      }
      function flame(){
        floorShadow(0,2,16)
        rect(-8,-17,16,20,'#4b2f60',ink,2)
        rect(-11,-4,22,6,'#72507e',ink,2)
        poly([-17,-23,-12,-9,12,-9,17,-23],g(-17,-19,17,-18,'#874445',gold,'#763047'),ink,2)
        glow(0,-30,47,'#ff5337ce','#fa225500')
        svg('M-13 -21 Q-21 -30 -8 -45 Q-9 -33 -5 -34 Q5 -48 0 -61 Q19 -42 9 -33 L15 -37 Q18 -22 9 -21Z',g(0,-57,0,-20,'#f03a8b','#ff342b','#ff7926'))
        svg('M-9 -21 Q-13 -30 -4 -38 L-4 -30 Q4 -33 4 -47 Q14 -30 7 -21Z','#ffd134')
        poly([-5,-21,2,-34,4,-21],'#fff8ad')
        rect(-17,-23,34,4,g(-16,-22,14,-22,gold,'#ffef96','#bb6129'),ink,1.4)
      }
      function chains(x,y,endX,endY){
        const r=Math.hypot(endX-x,endY-y)
        at(x,y,1,()=>{
          for(let i=0;i<r;i+=12){
            const h=i%24?2:5
            oval(i,0,9,h,null,ink,5)
            oval(i,-1,9,h,null,'#ad83b1',1.7)
          }
        },Math.atan2(endY-y,endX-x))
      }
      for(let x of [326,392,465,593,723,811,912])at(x,54,rng(.38,.85),spire)
      for(let [x,y,k] of [[194,608,.75],[743,616,1.07],[876,500,.82],[932,497,1.13],[44,510,.91],[23,279,1.2],[89,277,.68],[962,370,.7]])at(x,y,k,spire)
      chains(39,474,180,591);chains(738,594,942,443)
      row(stronghold,[[148,184,.96]])
      row(flame,[[59,205,.74],[240,204,.83],[85,466,.82],[865,455,.97],[422,592,.93],[534,592,.93],[598,83,.77],[801,62,.68],[812,488,.82],[930,335,.97]])
      row(crystal,[[642,595,1],[808,545,1],[86,560,.8],[914,427,.8],[222,64,.5],[322,588,.7],[57,122,.85],[58,305,.61]])
      for(let i=0;i<250;i++){
        let x=rng(0,960),y=pick([rng(0,80),rng(535,600),rng(100,520)])
        if((x>102&&x<825&&y>80&&y<536)||roadDist(x,y)<37)continue
        oval(x,y,1.3,2.4,i%2?'#ff8184':'#ffd458',null,null,.4)
      }
    }
    if(theme&&m!==8){
      // Five sets of landmarks, sharing the same clearing rules as the build pads.
      function cactus(){
        floorShadow(0,0,19)
        for(let [x,k] of [[-1,1],[1,.85]]){
          const branch=[0,-18,x*16,-18,x*20,-22,x*20,-34*k]
          poly(branch,null,'#14472a',14)
          poly(branch,null,'#239948',10)
          poly(branch.map((n,i)=>n-(i%2?2:1)),null,'#acf052',3)
        }
        rect(-10,-60,20,62,g(-10,0,10,0,'#8fde39','#b5f469','#51bd38','#008649'),'#17522e',2.4,10)
        for(let x of [-4,1,5])rect(x,-54,1.8,50,'#207d418c',null,0,2)
        for(let i=0;i<9;i++){
          let x=pick([-6,3]),y=-8-i*5
          poly([x,y,x-3,y-4,x+1,y-2,x+4,y-5,x+2,y],'#ffffc4')
        }
        flower(-1,-59,1.6,'#f23565')
        flower(20,-33,1,'#ff8c34')
      }
      function canyon(){
        floorShadow(0,1,35)
        for(let i=0;i<4;i++){
          let w=38-i*6,y=-21*i
          poly([-w,y,-w+6,y-27,w-8,y-27,w,y,w-12,y+6,-w+10,y+6],'#bd4a20','#74311f',2)
          poly([-w+2,y,-w+6,y-25,1,y-24,6,y+4,-w+11,y+4],'#ee792c')
          poly([-w+8,y-8,-w+10,y-24,0,y-23,-5,y-13],'#f7983b')
          poly([-w+1,y-4,-w+11,y+1,w-8,y+1,w,y-4,w,y-1,w-9,y+4,-w+11,y+4,-w+1,y-2],'#ffcb64')
          poly([-w+5,y-24,-w+15,y-30,w-14,y-30,w-5,y-24,w-10,y-19,-w+10,y-19],'#ffb753','#8c3f19',1.4)
          rect(-w+12,y-24,2*w-24,2,'#fff3a3')
        }
      }
      function gate(){
        floorShadow(0,0,51)
        for(let x of [-28,28]){
          rect(x-7,-77,14,79,'#b81928','#481738',2)
          rect(x-5,-75,4,74,'#ff654a')
          rect(x-9,-17,18,19,'#26203a','#551434',2)
          rect(x-10,-20,20,5,'#ffbb24','#561c33',1.5)
          rect(x-10,-5,20,6,'#564561','#431a2f',1.5)
        }
        rect(-44,-58,88,7,'#ff4c27','#58132a',2)
        rect(-4,-74,8,19,'#fa3b2d','#38142a',2)
        rect(-52,-81,104,12,'#d8262e','#421231',2)
        svg('M-60 -91 Q0 -81 60 -91 L53 -77 Q0 -67 -53 -77 Z','#31213b','#401a31',3)
        svg('M-60 -91 Q0 -81 60 -91 L56 -86 Q0 -78 -56 -86 Z','#8c6178')
        svg('M-53 -77 Q0 -67 53 -77 L52 -73 Q0 -64 -52 -73Z','#ffcc34')
        rect(-9,-69,18,23,'#602346','#ffba30',2)
        flower(0,-57,1.25,'#ffe068')
        for(let x of [-40,40]){
          rect(x-1,-51,2,13,'#5e2841')
          oval(x,-37,8,11,'#e52832','#6a2331',1.6)
          oval(x-1,-37,4,9,'#ff8642')
          rect(x-6,-47,12,3,'#49213c')
          rect(x-6,-29,12,3,'#49213c')
          rect(x-1,-25,3,6,'#ffce29')
        }
      }
      function idol(){
        floorShadow(0,0,35)
        const slab=(x,y,w,h)=>{rect(x,y,w,h,g(x,y,x+w,y+h,'#a6d399','#71bb80','#408d68','#236052'),'#053f40',2.8,3);rect(x+2,y+1,w-4,4,'#cfdd7a')}
        slab(-35,-13,70,15);slab(-28,-71,56,58)
        for(let x of [-27,27]){
          slab(x-7,-54,14,24)
          oval(x,-33,7,7,'#edb328','#844e18',2)
          oval(x,-33,3,3,'#155848')
        }
        for(let x of [-12,12]){
          rect(x-7,-53,14,15,'#0e4a48','#a5d876',1.4)
          rect(x-4,-48,8,6,'#ffef5a')
          slab(x-12,-60,24,12)
        }
        rect(-16,-31,32,14,'#0b4841','#154f44',1.8)
        for(let x=-12;x<16;x+=8)rect(x-3,-30,6,7,'#e2ef9e')
        slab(-6,-47,12,17); slab(-36,-78,72,15);slab(-28,-89,56,13)
        poly([0,-93,10,-81,0,-70,-10,-81],'#00efca','#ffc343',3)
        at(-26,-83,.6,bush);tufts(21,-86,1.6);tufts(25,0,1.4)
      }
      function shroom(){
        floorShadow(1,0,26)
        glow(0,-36,67,'#49e8ff7f','#51ffff00')
        svg('M-21 0 Q-7 -18 -10 -48 L10 -48 Q7 -21 19 -1 Q3 6 -21 0',g(-20,-35,20,-24,'#316ed5','#b6fff1','#86dafa','#4b56b5'),'#19184c',2)
        oval(0,-38,34,10,'#6dfffe','#1d2560',2)
        svg('M-38 -39 Q-37 -65 -8 -76 Q14 -85 31 -54 L39 -39 Q15 -32 -6 -39 L-22 -34 Z',g(0,-79,0,-35,'#ff97ef','#b44cfa','#604cfc'),'#231e64',3)
        svg('M-32 -48 Q-24 -73 -3 -75 Q-17 -67 -17 -52Z','#ffcaff')
        for(let [x,y,r] of [[2,-65,5],[-21,-49,4],[15,-52,6],[1,-44,2],[26,-45,2]])oval(x,y,r,r*.8,'#ddfbff')
        for(let i=0;i<8;i++){
          let x=rng(-38,39),y=rng(-82,-10)
          glow(x,y,6,'#7fffff','#ffffff00');oval(x,y,1.3,1.3,'#ffffff')
        }
      }
      function gear(){
        floorShadow(1,0,44)
        const ink='#452436'
        for(let off of [6,0])at(0,off-34,1,()=>{
          let pts=[]
          for(let i=0;i<12;i++)for(let j=0;j<4;j++){
            let a=(i*4+j)*Math.PI/24,r=j===1||j===2?43:36
            pts.push(Math.cos(a)*r,Math.sin(a)*r)
          }
          poly(pts,off?'#9d4b20':g(-39,-31,30,33,'#ffe658','#ffa722','#ad581b'),ink,2.5)
          if(off)return
          oval(0,0,31,31,'#754526','#fff16e',2)
          oval(0,0,25,25,'#172e4e','#4e2737',2)
          for(let i=0;i<8;i++){
            c.rotate(Math.PI/4)
            rect(-2,-25,4,16,'#ffa634')
          }
          oval(0,0,13,13,'#e89829',ink,2)
          oval(0,0,8,8,'#ffcd5d','#ffef84',2)
          rect(-4,-2,8,4,'#95502f')
        })
      }
      function pipe(){
        floorShadow(0,0,30)
        for(let [x,h] of [[-12,58],[14,32]]){
          let tube=g(x-11,0,x+11,0,'#3f4864','#96a6b5','#f0fcff','#b6c6dc','#5b657d')
          rect(x-11,-h,22,h,tube,'#151a37',2)
          for(let y of [-h+3,-11]){
            rect(x-14,y,28,10,'#af5e23','#4c271b',2)
            rect(x-13,y+1,26,3,'#ffc960')
            for(let k of [-8,8])oval(x+k,y+5,1.8,1.8,'#ffcd43','#834728',.7)
          }
          oval(x,-h+1,14,6,'#ffbe46','#562718',2)
          oval(x,-h+1,10,4,'#1b2742')
          for(let i=0;i<3;i++){
            oval(x+i*3,-h-7-9*i,6+i*2,6+i*2,'#caf4ff5b')
          }
        }
      }
      function crate(){
        floorShadow(0,0,27)
        rect(-23,-43,46,44,'#363a55','#151e37',2,4)
        rect(-21,-41,42,8,'#a7c9d3')
        for(let x of [-12,-4,4,12])rect(x-2,-29,4,22,'#14142e')
        for(let x of [-19,19]){
          rect(x-2,-32,4,31,'#bb602f')
          rect(x-3,-42,6,10,'#ffc134')
          for(let y of [-29,-6])oval(x,y,2,2,'#ffdb58')
        }
      }
      // Bordered groves and landmarks leave the inner loops free for heroes.
      let landmark=[canyon,gate,idol,shroom,gear][m-3],plant=[cactus,oak,oak,shroom,gear][m-3]
      const anchors=[
        [[798,79,.75],[914,455,.99],[164,545,.61],[67,403,.72],[513,79,.77]],
        [[882,176,1.05],[466,93,.78],[165,566,.72],[914,504,.82]],
        [[59,135,1],[895,475,1],[337,79,.79],[494,596,.85],[749,116,.69]],
        [[73,426,1.12],[854,117,1],[465,102,.91],[593,587,1.14],[914,487,.91]],
        [[885,465,1.22],[308,590,1.12],[86,431,.91],[588,59,.73],[897,327,.8]]
      ][m-3]
      row(landmark,anchors)
      let marks=anchors.map(([x,y,s])=>[x,y-32*s,42*s])
      for(let i=0;i<1200;i++){
        let x=rng(0,960),y=rng(0,619)
        if(x>129&&x<829&&y>90&&y<534)continue
        const kind=m===7?(i<200?(i%2?pipe:crate):i<270?gear:rock):i<260?plant:i<580?(m===7?rock:bush):m===6?crystal:rock
        const s=i<260?rng(.51,m===7?.72:1.11):rng(.44,.97)
        if((m===7&&i>540)||(m===3&&i>825)||(m===6&&i>868))break
        const r=(i<260?34:18)*s,h=(i<260?31:13)*s
        if(roadDist(x,y)<37+r*.6||roadDist(x,y-h)<37+r)continue
        if((Math.abs(x-path.at(-1)[0])<r+47&&y-h<path.at(-1)[1]+r+31&&y-h>path.at(-1)[1]-163-r)||dist([x,y-h],path.at(-1))<r+68||x<90&&Math.abs(y-path[0][1])<88)continue
        if(sites[m].some(a=>dist([x,y-h],a)<r+37))continue
        if(marks.some(([a,b,t])=>Math.hypot(x-a,y-h-b)<(t+r)*(m===7?1.19:.98)))continue
        if(c.isPointInPath(water,...transformCoords(x,y)))continue
        marks.push([x,y-h,r]);row(kind,[[x,y,s]])
      }
      if(m===6)for(let i=0;i<90;i++){
        let x=rng(0,960),y=rng(0,600)
        if(roadDist(x,y)>42){glow(x,y,10,'#5effffb9','#55ffff00');oval(x,y,1.9,1.9,'#9cffff')}
      }
      if(m===4)for(let i=0;i<105;i++){
        let x=rng(0,960),y=rng(0,600)
        oval(x,y,4,1.75,'#ffecf2d9','#fb669888',.8,rng(-1,1))
      }
    }
    objects.sort((a,b)=>a.y-b.y)
    for(let o of objects)at(o.x,o.y,o.s,o.kind)
    c.restore()
  }
})()
