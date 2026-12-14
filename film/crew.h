// The six starter outfits in sprites.js, modelled in local head and hand space.
// +Z is the face of each block. Keep the silhouette readable at phone size.
namespace crew {
enum Hero { Ember, Frost, Boom, Volt, Ranger, Venom };
constexpr int ink=0x17132b, cream=0xfff2cf, amber=0xffbb23, ice=0x56e3ff;
struct Outfit { int coat,shadow,accent,collar; };
constexpr Outfit kit[]={
 {0xee4817,0x83260e,0xff9723,0xc51d2a}, {0x47b9ff,0x255795,0xb1faff,0x009bd7},
 {0xd33518,0x702018,0xff9826,0x922c17}, {0x6732cf,0x351670,0xb575ff,0x5321ad},
 {0x23984a,0x104825,0x89d93c,0x1c6932}, {0xb41c77,0x601849,0xf55aaa,0x3e2c52}
};

void faceBlocks(Pose h,int id,F look,F nod,F mouth,F tension){
 const Outfit &k=kit[id];
 F lip=mouth*speaking(),pulse=wave(3*clockTime+id);
 // Two independent blink rhythms interrupt the crew's wide-eyed stare.
 F blink=sm((wave(clockTime*(1.62f+.093f*id)+id*4.2f)-.988f)*90);
 F open=1-.89f*blink;
 auto eyes=[&](F gap,F y,F z,int lit=0){
  for(int d:{-1,1}){
   F x=d*gap+.038f*look,yy=y-.038f*nod;
   Pose e=h.at({x,yy,z});
   box(e,{},{.17,.242f*open,.028},lit?lit:ink,lit?.48:0);
   if(open>.45){
    box(e,{-.037,.065f*open,.017},{.076,.076f*open,.013},0xffffea,.55);
    box(e,{0,-.084f*open,.016},{.143,.042f*open,.013},lit?0xefffff:0x63416b,lit?.48:.07);
   }
   if(id==Ember||id==Ranger||id==Boom){
    Pose brow=e.at({0,.174f-.03f*tension,0},0,0,d*(.07f+.27f*tension));
    box(brow,{},{.224,.057,.038},id==Ember?0xa63d13:0x653022);
   }
  }
 };
 if(id==Ember||id==Frost){
  bool fox=id==Ember;
  int fur=fox?0xff7717:0xe1f7ff;
  box(h,{},{1.22,1,.90},fur,.1);
  for(int d:{-1,1}){
   // Ears twitch separately as Ember turns to call across the river.
   F flick=fox?powf(max(0.f,wave(4.2f*t+d)),12):0;
   Pose ear=h.at({d*.462f,.438,.056},0,-.05f,.028f*d-d*(.19f*flick+.08f*tension));
   box(ear,{0,.17,0},{.33,.40,.31},fox?ink:ice,.07);
   box(ear,{0,.119,.129},{.265,.28,.14},fur,.15);
   box(ear,{0,.103,.209},{.14,.172,.027},fox?0xa63617:0x65cbf8,.13);
   box(ear,{0,.04,.225},{.134,.046,.015},fox?0xff8052:0xbffbff,.15);
   box(h,{d*.612f,-.352,0},{.012,.298,.895},fox?cream:0xbde5ff,.1);
  }
  if(fox){
   box(h,{0,.297,.457},{.184,.271,.02},0xffaf1f,.16);
   box(h,{0,-.35,.46},{1.23,.31,.04},cream,.15);
   for(int d:{-1,1}){
    box(h,{d*.52f,-.16,.456},{.182,.17,.042},cream,.14);
    box(h,{d*.497f,-.222,.487},{.152,.069,.019},0xff9871,.12);
   }
   eyes(.338,-.052,.485);
   // Jaw, tongue and upper muzzle share a hinge line beneath the nose.
   Pose jaw=h.at({0,-.355,.465},0,.46f*lip);
   box(jaw,{0,-.089,.113},{.425,.116,.224},cream,.1);
   box(h,{0,-.354f-.044f*lip,.576},{.365,.046f+.109f*lip,.205},0x461526);
   if(tension<-.46f)for(int d:{-1,1})
    box(h.at({d*.188f,-.337,.684},0,0,d*.52f),{},{.073,.027,.016},0x65243a);
   if(lip>.25)box(jaw,{0,-.021,.164},{.214,.035,.12},0xfc6464,.11);
   box(h,{0,-.267,.573},{.506,.153,.245},cream,.23);
   box(h,{0,-.185,.69},{.218,.133,.069},ink);
   box(h,{-.05,-.15,.727},{.074,.024,.009},0x766180);
  }else{
   box(h,{0,.642,.193},{.352,.34,.36},0x6cecff,.19);
   box(h,{0,.795,.197},{.344,.042,.36},0xd4ffff,.32);
   box(h,{0,-.06,.47},{1.093,.68,.063},0x3876ae);
   box(h,{0,-.059,.508},{.953,.563,.028},0x173961);
   eyes(.312,-.007,.542,0x23cfff);
   box(h,{0,-.24,.539},{.223,.063,.03},0x91cdff,.21);
   for(int d:{-1,1})box(h,{d*.314f,-.363,.526},{.112,.212,.081},cream,.26);
  }
  return;
 }
 if(id==Boom){
  box(h,{0,-.027,0},{1.236,.94,.916},0xffaf66,.1);
  box(h,{0,-.282,.369},{1.254,.472,.223},0x982d10,.08);
  box(h,{0,-.416,.451},{.953,.493,.186},0xcf3e10,.1);
  box(h,{0,-.535,.515},{.61,.5,.19},0xf76113,.08);
  for(int d:{-1,1}){
   box(h,{d*.577f,.012,.426},{.113,.345,.14},0xb03b18);
   box(h,{d*.351f,-.269,.54},{.307,.146,.123},0xf96016);
   box(h,{d*.199f,-.62,.617},{.075,.225,.027},0xee4614);
   Pose horn=h.at({d*.668f,.34,.051},0,0,-.09f*d);
   box(horn,{},{.22,.288,.273},cream,.17);
   box(horn,{d*.131f,.229,0},{.192,.29,.224},0xfffee8,.22);
   box(horn,{-d*.024f,-.12,0},{.24,.072,.298},amber,.19);
  }
  eyes(.333,.031,.494);
  box(h,{0,-.154,.546},{.322,.224,.234},0xff8752,.11);
  box(h,{0,-.064,.663},{.32,.044,.018},0xffbb76,.1);
  box(h,{0,.426,0},{1.298,.408,1},0x63738d,.16);
  box(h,{0,.264,0},{1.371,.149,1.062},amber,.19);
  box(h,{0,.401,.523},{.22,.425,.077},amber,.23);
  box(h,{0,.625,0},{.217,.043,1},0xffd967,.17);
  return;
 }
 box(h,{},{1.2,.976,.91},k.coat,.11);
 box(h,{0,-.01,.452},{1.025,.644,.049},id==Ranger?0xffb063:ink,.02);
 if(id==Volt){
  eyes(.304,.004,.491,cream);
  box(h,{0,-.305,.484},{.398,.088,.032},k.accent,.18);
  // Three offset steps and a gold tip give the hat its crooked outline.
  box(h,{0,.299,.022},{1.51,.149,1.13},k.coat,.16);
  box(h,{0,.246,.027},{1.513,.043,1.135},k.shadow,.07);
  box(h,{0,.488,0},{1.061,.28,.931},0x5b23b6,.09);
  box(h,{0,.444,0},{1.07,.124,.955},amber,.25);
  box(h,{0,.47,.503},{.215,.24,.078},ice,.42);
  Pose hat=h.at({0,.594,.008},0,0,.087f+.035f*pulse);
  box(hat,{.038,.136,0},{.715,.274,.622},k.coat,.16);
  box(hat,{-.074,.348,0},{.434,.19,.424},0x803aff,.14);
  box(hat,{-.309,.372,.166},{.263,.151,.252},amber,.26);
 }else if(id==Ranger){
  box(h,{0,.361,.019},{1.294,.244,.973},k.coat,.12);
  box(h,{-.361,.128,.481},{.316,.222,.054},0x824126);
  box(h,{.462,.092,.484},{.131,.292,.057},0x713a23);
  eyes(.293,-.04,.519);
  box(h,{0,-.33,.466},{1.27,.347,.227},k.shadow,.06);
  box(h,{0,-.236,.585},{1.092,.091,.02},0x65c536,.21);
  Pose feather=h.at({-.475,.39,.399},0,0,.07f*wave(5*t));
  for(int j=0;j<4;j++)
   box(feather,{-.084f*j,.155f*j,.017f*j},{.174,.209,.147},j==3?amber:j%2?0xfa3c1d:0xd21d0c,.18);
 }else{
  box(h,{0,.374,0},{1.214,.259,.923},0x403253);
  box(h,{0,.286,0},{1.331,.144,1.051},k.coat,.16);
  box(h,{0,.624,0},{.69,.245,.558},k.coat,.11);
  box(h,{0,.805,.014},{.451,.151,.355},0xfd76ae,.08);
  eyes(.305,-.041,.502,cream);
  box(h,{0,-.337,.444},{1.264,.391,.263},0x403255,.06);
  box(h,{0,-.333,.567},{.44,.344,.118},ink);
  box(h,{0,-.334,.642},{.256,.213,.045},0x83fc2b,.36f+.13f*pulse);
  box(h,{0,-.334,.667},{.098,.125,.023},ink);
 }
}

// Items stay upright in the moving hand. A separate cast angle lets Frost
// direct the light towards the crossing while keeping both feet planted.
void item(Pose a,int id,F cast){
 F glow=.51f+.11f*wave(7*t+id);
 if(id==Ember||id==Venom){
  bool fire=id==Ember;
  int light=fire?0xff5c10:0x7ada0a;
  box(a,{0,.124,0},{.373,.374,.287},fire?0xff3712:light,.18);
  box(a,{0,.393,0},{.207,.206,.174},light,.26);
  box(a,{0,.169,.157},{.213,.204,.025},fire?amber:0xd1ff1f,.45);
  box(a,{-.053,.194,.175},{.063,.117,.016},cream,.76);
  if(fire){
   for(int j=0;j<3;j++){
    F r=.113f-.027f*j;
    box(a,{.059f*wave(9*t-j),.502f+j*.095f+.04f*wave(t*13),0},{r,.127,r},j?0xffd529:0xff7a11,.55);
   }
  }else box(a,{0,.525,0},{.281,.112,.23},0x895334);
  halo(a.point({0,.177,.181}),.48,light,glow);
 }else if(id==Frost||id==Volt){
  bool snow=id==Frost;
  int light=snow?ice:0xffda20;
  box(a,{0,-.052,0},{.112,1.196,.11},snow?0x3184cc:0x824223,.1);
  box(a,{0,.481,0},{.345,.115,.284},amber,.16);
  box(a,{0,.628,0},{.253,.281,.227},snow?ice:0xffa814,.25);
  box(a,{0,.807,0},{.162,.275,.168},light,glow);
  box(a,{0,.739,.119},{.081,.233,.025},0xffffe9,.7);
  if(cast>0)for(int j=0;j<9;j++){
   F u=fmodf(.96f*t+j*.113f,1),dist=u*.44f*cast;
   box(a,{wave(t*6+9*j)*dist,.92f+.63f*u*cast,dist*wave(t*5+j)},{.055,.055,.055},0xc6ffff,.91);
  }
  halo(a.point({0,.824,.094}),.37f+.44f*cast,light,(glow+.39f*cast)*sm(dot(a.x,a.x)),.16);
 }else if(id==Boom){
  box(a,{0,.021,0},{.49,.451,.394},0x31314e);
  box(a,{-.109,.106,.204},{.138,.096,.024},0x8186a6);
  box(a,{0,.268,0},{.291,.089,.241},ink);
  box(a,{.04,.37,0},{.11,.142,.106},0xff9426,.17);
  box(a,{.123,.449,0},{.127,.12,.113},0xffe825,glow);
  halo(a.point({.123,.45,.052}),.292,amber,glow,.22);
 }else{
  box(a,{-.12,0,0},{.022,1.048,.031},cream,.12);
  for(int j=-2;j<=2;j++)
   box(a,{.163f-.086f*abs(j)-.016f*j*j,j*.216f,0},{.147,.243,.132},j%2?0xa75e21:amber,.07);
  box(a,{.012,0,.081},{.664,.065,.059},0x7a3b14);
  box(a,{.353,0,.084},{.115,.161,.101},cream,.12);
 }
}
// Drive each boot from the same travelled distance as the actor. During
// each beat the trailing foot swings past the planted one, then they swap.
F pace(int id){
 const F start[]={0,.31f,.64f,.49f,.86f,.77f};
 F a=start[id],b=id==Ember?2.16f:4.26f+a*.3f;
 return (id==Ember?6:10)*ramp(a,b)+3*ramp(7.44f+a*.51f,8.99f+a*.43f);
}
F travel(int id){return .31f*pace(id);}
Pose bootStep(Pose p,int id,int side){
 F phase=pace(id);
 int beat=(int)floorf(phase),pause=id==Ember?6:10,end=pause;
 F f=phase-beat;
 if(phase>=end)end+=3;
 bool swing=((beat+id)%2==0)==(side==1);
 F prev=beat==0||beat==pause?beat:beat-1;
 F foot=swing?prev+(min(beat+1,end)-prev)*sm(f):beat;
 F lift=swing?.136f*wave(PI*f):0;
 if(phase==pause||phase==end){foot=phase;lift=0;}
 return p.at({.205f*side,.452f+lift,.31f*(foot-phase)},.087f*side,-lift*.79f);
}

F strikeTime(int id){return id==Frost?6.18f:6.52f;}
F planted(int id){
 F at=strikeTime(id);
 return ramp(at-.174f,at)*(1-ramp(7.03,7.49));
}
void impact(Pose a,int id){
 F delta=t-strikeTime(id);
 if(delta<0||delta>.74f)return;
 F u=delta/.74f,r=.08f+1.39f*sqrtf(u),amp=1-u;
 int light=id==Frost?ice:0xffd43d;
 V origin=a.point({0,-.65,0});
 halo(origin,.98,light,1.38f*amp,.45f*amp);
 for(int i=0;i<32;i++){
  F angle=i*PI/16;
  V radial={cosf(angle),0,wave(angle)};
  V v=origin+radial*r;
  box(world.at(v,-angle),{0,.032,0},{.037f*amp,.031f*amp,r*.187f},light,amp*1.52f);
  F h=wave(PI*u)*rng(i+id);
  halo(origin+radial*(r*.58f)+V{0,h*.82f,0},.072,light,1.8f*amp);
 }
}
void cheer(Pose a,int id){
 F v=ramp(5.94,6.85);
 if(v<=0)return;
 int colour=id==Ember?0xff9912:0xbcff44;
 for(int i=0;i<11;i++){
  F u=fmodf(t*1.32f+i*.229f,1),w=.053f*(1-u)*v;
  V q={.237f*u*wave(i*7+t),.51f+u*.79f,.151f*wave(4*i)};
  box(a.at(q,0,t,i+4*t),{},{w,w*1.4f,w},colour,.74);
  halo(a.point(q),w*2,colour,.86);
 }
}
void draw(Pose p,int id,F look,F nod,F left,F right,F run,F mouth,F tension){
 const Outfit &k=kit[id];
 F walk=run*wave(t*10+id),breath=wave(t*2.69f+id);
 bool rally=clockTime>=121.34f;
 if(rally){
  F phase=pace(id);
  walk=wave(phase*PI)*(id%2?-.74f:.74f);
 }
 F cast=id==Frost && clockTime>=104 && !rally?ramp(104.37,105.41)*(1-ramp(107.14,108.03)):0;
 // The dock and bridge floor are both y=0 in the actor's space.
 for(int d:{-1,1}){
  Pose foot=rally?bootStep(p,id,d):p.at({.205f*d,.452,.003},.105f*d,d*.84f*walk);
  box(foot,{0,-.108,0},{.298,.309,.354},0x272040);
  box(foot,{0,-.33,.037},{.33,.246,.46},0x211831);
  box(foot,{0,-.211,.006},{.34,.079,.399},k.shadow,.04);
  box(foot,{0,-.196,.217},{.132,.052,.031},k.accent,.12);
 }
 p=p.at({0,.017f*breath+.057f*abs(walk),0},.025f*breath,.09f*run+(rally&&id==Ember?.107f*wave(PI*ramp(4.65,5.74)):0));
 F width=id==Boom?.94f:.83f;
 box(p,{0,.745,0},{width,.723,.612},k.coat,.13);
 box(p,{0,.56,0},{width+.03f,.188,.656},0x50313c);
 box(p,{0,.56,.348},{.253,.189,.064},amber,.22);
 box(p,{0,.607,.384},{.207,.041,.016},0xffdf70,.25);
 box(p,{0,1.099,.016},{width+.092f,.194,.74},k.collar,.12);
 box(p,{0,1.175,.033},{width+.112f,.041,.748},id==Ember?0xf3493f:k.accent,.13);
 if(id<=Frost){
  // A block-knit scarf trails the shoulder in the breeze.
  Pose cloth=p.at({-.267,1.089,-.294},.54,.81);
  for(int j=0;j<7;j++){
   cloth=cloth.at({0,-.126,0},.035,.088f*wave(4*t-.66f*j),-.064f*wave(4*t-.56f*j));
   box(cloth,{},{.269,.164,.072},j==5?k.accent:k.collar,.09);
  }
 }
 for(int d:{-1,1}){
  bool carry=(rally&&d==(id==Venom||id==Volt||id==Ember?-1:1))||(cast>.01f&&d==1);
  F lift=(d<0?left:right)-d*walk*.55f+.035f*breath;
  F raised=rally?sm((lift-1.28f)/1.24f):0;
  F greeting=rally&&id==Ember&&d>0?ramp(.18,.67)*(1-ramp(1.52,2.08)):0;
  Pose arm=p.at({d*(width*.5f+.114f),.956f+.081f*raised,0},0,-lift,d*(.135f+.268f*raised+greeting*(.49f+.22f*wave(12*t))));
  box(arm,{0,-.123,0},{.277,.399,.358},k.coat,.12);
  box(arm,{0,-.032,0},{.312,.18,.39},k.coat,.25);
  Pose cuff=arm.at({0,-.296,0},0,-.317);
  box(cuff,{0,-.054,0},{.269,.123,.32},k.shadow,.09);
  box(cuff,{0,-.082,0},{.277,.044,.327},k.accent,.13);
  V grip=cuff.point({0,-.24,.037});
  bool staff=carry&&rally&&(id==Frost||id==Volt);
  if(staff)grip.y+=(.65f*sqrtf(dot(p.y,p.y))-grip.y)*planted(id);
  if(rally&&carry){
   // On the salute the crew reach past their temples. Keep the items
   // in front of the hands and outside the squared cheeks.
   V extra=p.axis({.034f*d*raised,.152f*raised,.091f*raised});
   box(Pose{grip+extra*.36f,p.x,p.y,p.z},{},{.168,.205,.194},k.shadow);
   grip=grip+extra;
  }
  Pose hand{grip,p.x,p.y,p.z};
  int glove=id==Ranger||id==Boom?0xffac63:k.shadow;
  if(carry){
   Pose a=hand.at({.026f*d,0,.186},0,cast*1.25f,id==Ranger?-.135f:-d*.055f);
   if(!rally)a=a.at({},0,0,0,sm(cast*5));
   if(rally&&id==Ranger)a=a.at({.029f*raised,.10f*raised,0},0,0,-raised*.66f);
   if(staff)a=a.at({},0,0,d*raised*.122f);
   item(a,id,cast);
   if(staff)impact(a,id);
   if(rally&&(id==Venom||id==Ember))cheer(a,id);
  }
  box(hand,{},{.291,.282,.31},glove,.08);
  box(hand,{-.064f*d,0,.121},{.142,.18,.144},glove,.12);
 }
 Pose h=p.at({0,1.664,.002},look,nod,.036f*wave(1.8f*t+id));
 faceBlocks(h,id,look,nod,mouth,tension);
}
} // namespace crew
