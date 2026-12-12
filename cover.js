// The two shores of the Eight Kingdoms. Paint once and reuse between menus.
const coverArt = (() => {
  let original
  function render(c) {
    const W=1360,H=470, {sin,cos,PI}=Math
    let s=834167
    function rand(){s=(s*16807)%2147483647;return s/2147483647}
    function box(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
    function poly(pts,f) {
      c.beginPath()
      for(let i=0;i<pts.length;i+=2)c[i?'lineTo':'moveTo'](pts[i],pts[i+1])
      c.closePath();c.fillStyle=f;c.fill()
    }
    function gradient(x,y,X,Y,stops) {
      const g=c.createLinearGradient(x,y,X,Y)
      for(const [t,f] of stops)g.addColorStop(t,f)
      return g
    }
    function glow(x,y,r,col,inside=0) {
      const g=c.createRadialGradient(x,y,inside,x,y,r)
      g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
      box(x-r,y-r,2*r,2*r,g)
    }
    function star(x,y,r,f='#fffde4'){
      poly([x,y-r,x+.18*r,y-.16*r,x+.8*r,y,x+.18*r,y+.16*r,x,y+r,x-.18*r,y+.16*r,x-.8*r,y,x-.18*r,y-.16*r],f)
    }
    function sprite(img,x,y,w,angle=0,mirror=1,col='#241439',blur=8){
      c.save()
      c.translate(x,y);c.scale(mirror,1);c.rotate(angle)
      c.shadowColor=col;c.shadowBlur=blur;c.shadowOffsetY=4
      c.drawImage(img,-w/2,-w/2,w,w)
      c.restore()
    }
    box(0,0,W,H,gradient(0,0,0,330,[[0,'#3650b9'],[.4,'#ba83f8'],[.78,'#ff9481'],[1,'#ffce89']]))
    glow(115,115,635,'#08a8ea',125)
    glow(710,324,454,'#ff9638df')
    glow(1148,36,467,'#281162e8',110)
    const sunX=670,sunY=309
    for(let i=0;i<19;i++){
      let a=i*.176+.018,b=a+.025+rand()*.08
      poly([sunX,sunY,sunX-730*cos(a),sunY-730*sin(a),sunX-730*cos(b),sunY-730*sin(b)],'#fff3ae1e')
    }
    glow(sunX,sunY,327,'#ffea76bc',54)
    glow(sunX,sunY,141,'#fffcbb',50)
    c.beginPath();c.arc(sunX,sunY,62,0,2*PI);c.fillStyle='#ffffdd';c.fill()
    for(let i=0;i<195;i++){
      const x=rand()*W,y=rand()*240,r=rand()
      if(r>.94)star(x,y,3+8*rand())
      else box(x,y,1.6+r*1.5,1.6+r*1.5,'#fffbed85')
    }
    function cloud(x,y,k,dark=false){
      c.save();c.translate(x,y);c.scale(k,k)
      const vals=[0,6,13,14,29,31,58,56,49,31,22,24,14,11,6,0]
      for(let i=0;i<16;i++){
        const h=vals[i]
        box(i*16,-h,17,h+3,dark?'#4c2e91':'#ffdae0')
        box(i*16,-h,17,4,dark?'#9463dc':'#fff9db')
        box(i*16,-h*.57,17,h*.57+3,dark?'#2d195b':'#dda9e9')
        box(i*16,2,17,4,dark?'#d967ec':'#ffd7a5')
      }
      box(-21,9,90,3,dark?'#c97cf5':'#ffe4cd')
      box(119,10,191,4,dark?'#9d69ef':'#ffe7bb')
      c.restore()
    }
    cloud(-85,74,1.05);cloud(234,105,.59);cloud(90,183,1.35)
    cloud(329,207,.6);cloud(885,159,.78,true);cloud(1216,70,1.48,true);cloud(988,203,1.3,true)
    for(const [x,y] of [[272,77],[309,62],[334,86],[358,83],[385,69]]){
      poly([x-11,y-6,x,y-2,x+9,y-9,x+4,y-2,x,y+3],'#342458')
    }
    // Low-poly mountains in three planes and the ocean beyond the cliffs.
    function mountain(x,y,w,shadow,light,cap) {
      poly([x-w,346,x,y,x+w,346],shadow)
      const a=(346-y)*.4
      poly([x,y,x+w*.15,y+a,x-w*.06,y+a*.81,x-w*.18,y+a*1.7,x-w*.15,y+a*.77,x-w*.49,346,x-w,346],light)
      if(cap)poly([x-.29*w,y+a*.73,x,y,x+.24*w,y+a*.6,x+.11*w,y+a*.48,x+.09*w,y+a*.72,x-.06*w,y+a*.36,x-.14*w,y+a*.67,x-.15*w,y+a*.51],cap)
    }
    for(let x=1;x<W;x+=58)mountain(x,272+rand()*50,105,'#b55c93','#ffb57f')
    for(const [x,y,w] of [[230,144,166],[434,227,110],[497,260,90],[295,180,142],[980,209,188],[843,264,120],[1067,147,160]]){
      mountain(x,y,w,'#624b9c','#ed819c','#fff4e7')
    }
    box(0,322,W,148,gradient(0,322,0,468,[[0,'#ffbd77'],[.22,'#2fbddc'],[1,'#112b74']]))
    for(let i=0;i<400;i++){
      const x=350+650*rand(),y=324+149*rand()
      const f=Math.abs(x-658)<rand()*125?'#fff295bd':rand()>.45?'#6cffff78':'#403b9242'
      box(x,y,3+rand()*44,2+(y-324)/57,f)
    }
    function hill(x,y,w,isDark){
      const leaf=isDark?'#67367d':'#37c3bc', earth=isDark?'#34205a':'#306b9c'
      for(let i=0;i<w;i+=11){
        const v=(i/w-.5)*PI, h=14+Math.round(cos(v)*y/8)*8
        box(x+i,340-h,12,h,earth)
        box(x+i,340-h,12,7,leaf)
        if(rand()<.6)box(x+i,331-h,7,12,leaf)
      }
    }
    hill(212,96,323,false);hill(380,33,190,false);hill(818,50,250,true);hill(947,131,366,true)
    function bolt(x,y,dx){
      const points=[x,y,x+48*dx,y+70,x+20*dx,y+59,x+81*dx,y+138,x+63*dx,y+104,x+138*dx,y+209]
      c.save();c.shadowColor='#fa4eff';c.shadowBlur=18
      poly(points.concat([x+60*dx,y+121,x+98*dx,y+172,x-4*dx,y+46,x+31*dx,y+56]),'#f3baff')
      c.shadowBlur=0;poly([x,y,x+42*dx,y+65,x+6*dx,y+50,x+95*dx,y+161,x+12*dx,y+57,x+49*dx,y+70],'white')
      c.restore()
    }
    bolt(906,0,1);bolt(1347,27,-1)
    function castle(x,y,k,bad=false){
      c.save();c.translate(x,y);c.scale(k,k)
      const rock=bad?'#322065':'#fff3dc',side=bad?'#211242':'#8495d5',roof=bad?'#701b92':'#0774d1',trim=bad?'#de5cff':'#ffdb48',base=bad?'#201442':'#3d498d'
      function tower(X,Y,w,flag){
        const roofY=Y-w*.95
        if(flag){
          box(X-2,roofY-31,4,43,base)
          poly([X,roofY-31,X+36,roofY-27,X+26,roofY-20,X+39,roofY-12,X,roofY-15],bad?'#b93ae5':'#fc4056')
          box(X,roofY-32,20,3,trim)
        }
        box(X-w/2-2,Y-2,w+4,4-Y,base)
        box(X-w/2,Y,w,2-Y,side);box(X-.14*w,Y,w*.64,2-Y,rock)
        box(X-.58*w,Y,w*1.16,9,base);box(X-.55*w,Y+2,w*1.1,5,trim)
        poly([X-w*.7,Y,X,roofY,X+w*.7,Y],base)
        poly([X-w*.16,Y,X,roofY,X+w*.59,Y],roof)
        poly([X-w*.7,Y,X,roofY,X-.25*w,Y],bad?'#45106d':'#2651b2')
        poly([X,roofY,X+w*.68,Y,X+w*.47,Y],bad?'#cb60f4':'#77e1ff')
        box(X-3,roofY-3,6,9,trim)
        for(let v=Y+16;v<-16;v+=29){
          box(X+2,v,8,17,base);box(X+4,v+3,4,11,trim);box(X-w*.36,v,5,17,base)
          box(X+w*.32,v+10,6,3,side)
        }
      }
      tower(-36,-106,36);tower(41,-122,28);tower(1,-143,47,true)
      box(-80,-71,160,71,side);box(-80,-71,160,14,rock)
      for(let j=-76;j<75;j+=20)box(j,-81,13,17,rock)
      tower(-67,-86,43,true);tower(65,-72,41)
      box(-31,-57,62,57,rock);box(-36,-58,72,10,trim)
      box(-16,-34,32,35,base);box(-11,-41,22,35,base);box(-10,-31,20,31,trim)
      glow(0,-23,39,bad?'#fe43ff':'#ffdd52')
      c.restore()
    }
    castle(125,244,1.04);castle(1196,280,1.18,true)
    function shore(x,y,step,k,bad=false){
      let h=y
      for(let j=0;j<k;j++){
        const l=x+step*j
        h+=Math.round(rand()*3-1)*8+7
        const w=Math.abs(step)+1
        box(l,h,w,480-h,bad?'#171233':'#244d64')
        box(l,h+5,w,17,bad?'#883177':'#397553')
        box(l,h+21,w,15,bad?'#451748':'#614458')
        box(l,h+34,w,10,bad?'#211639':'#4a354b')
        for(let t=0;t<7;t++)box(l+rand()*w,h+30+rand()*150,5+rand()*9,7+rand()*10,rand()>.5?'#110c3336':'#caf5ff20')
        box(l,h,w,11,bad?'#ef5b9b':'#92e137')
        box(l,h,w,4,bad?'#ffcf63':'#f9ff8f')
      }
    }
    shore(-2,204,31,19);shore(1345,220,-31,18,true)
    // Chunky overhanging ledges at the near edge, with one cool and one fiery shore.
    function ledge(x,y,w,h,bad) {
      c.save();c.translate(x,y);c.scale(bad?-1:1,1)
      const side=bad?'#6e2463':'#39753e',wall=bad?'#281446':'#344054',top=bad?'#973b81':'#64bd42',edge=bad?'#ff9059':'#bdf156'
      box(0,0,w,480-y,wall);box(0,0,w,17,side)
      poly([w,0,w+36,-h,w+36,480,w,480],bad?'#361745':'#253354')
      poly([w,0,w+36,-h,w+36,20-h,w,20],bad?'#db3878':'#99d647')
      poly([0,0,0,-h,w+36,-h,w,0],top)
      box(0,-4,w,4,edge)
      poly([w,0,w+36,-h,w+30,-h,w-4,-4],edge)
      for(let i=0;i<48;i++){
        const X=rand()*w
        box(X,-8-rand()*(h-9),3+rand()*20,1+rand()*5,rand()<.5?edge:side)
        box(X,15+rand()*75,4+rand()*10,4+rand()*13,rand()<.5?'#12082f55':'#a8a8ec22')
      }
      c.restore()
    }
    ledge(-4,378,103,57,false);ledge(249,432,157,58,false)
    ledge(-4,466,275,61,false);ledge(W,414,327,68,true);ledge(W,462,96,48,true)
    function tree(x,y,k){
      c.save();c.translate(x,y);c.scale(k,k)
      box(-6,-77,13,78,'#4e2b50')
      for(let j=0;j<4;j++){
        let w=53-j*11,h=-26-j*16
        box(-w*.5,h-20,w,20,'#166866');box(0,h-20,w*.5,20,'#42ab66')
        box(-w*.5,h-21,w,5,j===3?'#c2f159':'#88d552')
      }
      c.restore()
    }
    tree(232,221,.75);tree(261,229,.53);tree(23,219,.75)
    for(let j=0;j<5;j++)tree(365+j*17,295+j*3,.5+rand()*.34)
    for(let j=0;j<8;j++)tree(36+j*56,341+rand()*16,.32+rand()*.33)
    const shadow=(x,y,w,h)=>{
      c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2);c.fillStyle='#110d40a8';c.fill()
    }
    shadow(1180,374,132,23);shadow(87,344,62,15);shadow(200,438,94,24);shadow(364,409,59,12)
    glow(146,327,260,'#ffff9b4f')
    glow(1191,268,247,'#c951ffdf')
    for(let i=0;i<75;i++){
      let left=rand()<.5
      const x=left?rand()*410:W-rand()*405,y=170+rand()*255
      box(x,y,3+rand()*5,3+rand()*7,left?'#ffff9d':'#ef99ff')
    }
    // The heroes and king face each other across the water.
    sprite(Cinema.boss(8),1172,234,338,-.07,-1,'#20103a',22)
    sprite(figure(1,1,'d',3,20),99,263,197,-.14)
    sprite(figure(4,1,'c',2,5),359,319,189,.1)
    sprite(figure(0,2,'c',4,15),193,337,259,-.02)
    box(0,410,W,60,gradient(0,410,0,470,[[0,'#110d4000'],[1,'#131e51bf']]))
    // Frame the logo with the full crystal collection.
    for(let i=0;i<8;i++){
      const ramp=(i-3.5)/3.5
      const x=680+ramp*202,y=399-ramp*ramp*36
      glow(x,y,45,'#d8ffffa8')
      sprite(Cinema.gem(i),x,y,58+7*(1-Math.abs(ramp)),ramp*.36,1,'#082653',8)
      star(x-15,y-20,7+i%2*5)
    }
    for(const [x,y,r] of [[60,175,14],[28,382,21],[287,224,11],[404,230,14],[316,407,16],[1281,99,15],[1314,301,17],[997,277,14],[1062,388,9],[531,36,9],[785,41,8]])star(x,y,r)
  }
  return function coverArt(canvas){
    if(!original){
      original=document.createElement('canvas')
      original.width=1360;original.height=470
      render(original.getContext('2d'))
    }
    canvas.width=1360;canvas.height=470
    canvas.getContext('2d').drawImage(original,0,0)
  }
})()
