// The eight map guardians. The block coordinates follow Cinema.boss(i).
// A crystal strikes a running shadow, then stays in the same chest socket
// as the body grows, the shoulders unfold and the crown locks into place.
namespace guardians {
constexpr int metal[]={0x71c298,0x68b4f0,0xc6868c,0xeea96a,0xf681a9,0x8db080,0x8c82c5,0xe5945a};
constexpr int shell[]={0x259468,0x2485cb,0x872e48,0xc75e21,0xde3e87,0x467a42,0x53479b,0xbf6026};
constexpr int shade[]={0x104b36,0x134469,0x471329,0x753311,0x791640,0x254728,0x291f51,0x693813};
constexpr int dark=0x11112c,white=0xfffbea;
constexpr F impact[]={96.24,97.11,98.18,98.72,99.19,100.14,100.63,101.12};

void armour(Pose p,int i,F age){
 int light=gems[i],edge=i==1?0xb9f8ff:0xffbd38;
 F lock=sm((age-.06f)*2.9f),motion=wave(4*t+i);
 // The armour unfolds in three depth layers, back to front.
 auto block=[&](F x,F y,F w,F h,F z,F depth,int col,F emit=.1f){
  box(p,{x+w*.5f-54,94-y-h*.5f,z},{w,h,depth},col,emit);
 };
 auto plate=[&](F x,F y,F w,F h,F z,int col,F emit=.14f){
  block(x,y,w,h,z,1.2,col,emit);
 };
 for(int d:{-1,1}){
  F x=54+d*26;
  F sail=lock*(1+.16f*motion);
  Pose wing=p.at({d*22.f,39,0},0,0,-d*sail*.237f,.035f+.965f*lock);
  if(i==4||i==6)for(int j=0;j<3;j++){
   Pose seg=wing.at({d*9.f,23.f-j*14,0});
   box(seg,{},{17,20,10},j==1?edge:metal[i]);
   box(seg,{0,0,5},{11,11,2},light,.32);
   box(seg,{0,0,7},{6,6,2},white,.46);
  }
  if(i==3||i==5){
   box(wing,{d*8.f,10,0},{11,37,11},i==3?0x6fba40:shade[i]);
   box(wing,{d*8.f,32,0},{8,16,8},i==3?edge:light,.2);
  }
  if(i==1||i==2){
   box(wing,{d*3.f,22,0},{13,22,12},shade[i]);
   box(wing,{d*6.f,39,0},{10,19,9},light,.19);
   box(wing,{d*8.f,52,0},{7,13,7},i==1?white:0xffb079,.27);
  }
  block(54+d*13-9,80,18,14,2,23,dark);
  block(54+d*13-9,83,18,9,8,17,shade[i]);
  plate(54+d*13-7,88,14,2,17,edge);
  Pose fist=p.at({d*26.f,33,10},0,-.39f-.23f*motion,-d*(-.09f-.59f*wave(PI*lock)),.3f+.7f*lock);
  box(fist,{0,-8,0},{18,22,17},shade[i]);
  box(fist,{0,-2,3},{20,11,19},metal[i]);
  box(fist,{0,-7,12},{16,3,2},edge,.27);
  box(fist,{0,-14,4},{15,11,14},shell[i]);
  if(i==0||i==3)for(int k:{-1,1})box(fist,{4.f*k,-19,9},{6,9,6},white,.2);
  else box(fist,{0,-14,11},{5,7,2},light,.46);
 }
 block(30,48,48,34,0,28,shade[i]);
 block(32,75,44,7,11,13,dark);
 plate(36,77,36,3,18,edge);
 block(46,66,17,16,17,11,edge,.22);
 plate(48,68,13,12,23,shade[i]);
 // Head tilts up independently as the chest comes to rest.
 p=p.at({0,1.34f*motion,0},.068f*wave(2*t+i),0,0);
 block(28,30,53,35,0,29,shell[i]);
 block(29,35,52,23,15,6,shade[i]);
 plate(31,37,48,18,19,dark);
 if(i!=6&&i!=7)for(int d:{-1,1}){
  F x=54+d*13.4f;
  plate(x-6.5f,41,13,9,20,light,.52);
  plate(x-3,43,7,5,21,white,.48);
  box(p.at({x-54,53,22},0,0,.266f*d),{},{18,4,1},dark);
  halo(p.point({x-54,48,22}),13*.035f,light,.38);
 }
 F up=12*(1-lock);
 block(27,27+up*.28,55,9,0,33,metal[i]);
 switch(i){
 case 0: // Brambleback
  block(24,26,62,9,6,24,0x643f36);
  for(int j=0;j<4;j++)block(24+j*15,20-(j%2)*6+up,18,12,4,19,j%2?0x64b821:0x90d951);
  block(47,13+up,14,12,14,12,0x35cc63);
  block(30,52,47,12,21,11,0x905330);
  for(int x:{32,68})block(x,48,8,12,27,6,white);
  plate(45,54,16,5,27,dark);break;
 case 1: // Frostbite
  for(int j=0;j<3;j++)block(32+j*17,(j==1?9:17)+up,11,j==1?24:16,10,12,light,.33);
  block(35,54,39,12,20,10,0xa3efff);
  for(int x:{39,60})block(x,58,7,13,25,7,white);
  block(47,51,14,9,25,6,shade[i]);break;
 case 2: // Cinderhorn
  block(43,20+up,23,16,13,13,shade[i]);
  block(47,14+up,14,19,19,8,0xff6219);
  plate(52,15+up,5,16,24,0xffed54,.42);
  block(33,55,41,12,18,8,dark);plate(35,56,37,5,23,light,.31);
  for(int x:{35,48,62})block(x,58,7,9,24,5,0xffd894);
  break;
 case 3: // Spikeclaw
  for(int x:{32,48,65})block(x,(x==48?10:17)+up,11,x==48?21:14,9,12,x==48?edge:0x80bc25);
  plate(28,29,52,4,17,edge);block(39,52,31,14,21,12,0xe88e32);
  for(int x:{44,59})plate(x,55,6,5,28,dark);break;
 case 4: // Petalwing
  for(int d:{-1,1}){
   block(47+d*10,17+up,14,14,15,9,0xffaecf);
   block(47,17+d*9+up,14,14,15,9,0xffaecf);
  }
  block(48,18+up,12,12,20,8,0xffde1c,.34);
  for(int x:{32,64})plate(x,51,12,3,22,0xff5c92);
  plate(50,52,9,4,21,white);block(47,56,15,6,21,7,0xffc440);break;
 case 5: // Mossjaw
  block(33,19+up,42,15,10,21,0x94924b);
  block(45,13+up,20,12,4,11,shell[i]);
  for(int x:{39,50,61})plate(x,24+up,7,6,22,light,.43);
  block(31,51,47,15,21,12,0x69b345);plate(32,56,45,6,28,dark);
  for(int x=35;x<=69;x+=11)plate(x,56,6,5,29,white);
  block(45,48,21,9,29,7,shade[i]);break;
 case 6: // Moonblink
  block(35,20+up,38,11,10,15,0x927aee);
  block(45,13+up,15,15,16,9,edge);plate(50,13+up,11,10,21,metal[i]);
  plate(44,39,22,12,21,light,.55);plate(51,37,7,16,22,dark);
  plate(54,40,5,5,23,white,.78);
  for(int x:{32,45,58,71})block(x,57,8,10+(x%2)*4,18,8,metal[i]);break;
 case 7: // Ticktock
  block(34,18+up,38,10,3,17,shade[i]);
  block(49,11+up,11,9,4,9,edge);
  for(int x:{33,61}){
   block(x,38,17,16,21,6,edge);
   plate(x+2,40,13,12,25,dark);plate(x+5,42,8,7,26,light,.45);plate(x+7,44,4,4,27,white);
  }
  block(40,55,30,9,21,6,dark);
  for(int x=42;x<68;x+=5)plate(x,57,3,5,25,edge);
  block(18,29,10,25,4,15,edge);break;
 }
}

void transform(V q,int i){
 F age=t-impact[i];
 F strike=sm((age+.87f)/.87f);
 F growth=sm((age-.028f)/.51f);
 F size=.47f+.53f*growth+.11f*wave(PI*growth);
 F turn=.131f*wave(2.5f*t+i)-.071f;
 V socket=q+V{0,.777f,.491f};
 if(age<.067f){
  beast(world.at(q,turn,0,0,1.11f-.134f*strike),i);
 }else{
  Pose p=world.at(q,turn,0,0,.034f*size);
  armour(p,i,age);
  socket=p.point({0,20,26});
 }
 // Seat each crystal in the breastplate. Sparks clear before the next
 // impact so the new face and armour are visible even without narration.
 V stone=socket+V{(i%2?1.f:-1.f)*(1-strike),5.5f*(1-strike),0};
 if(age>-.88f){
  gem(world.at(stone,t*4+i,0,0,.36f+.34f*(1-strike)+.081f*wave(5*age)),gems[i],1.32);
  halo(stone,.66,gems[i],.65,.24);
 }
 if(age>=0&&age<.62f){
  F f=age/.62f;
  halo(stone,2.33f*(1-f),gems[i],(1-f)*1.86f,.43f*(1-f));
  burst(stone,sm(f),1.57,gems[i]);
  for(int j=0;j<24;j++){
   F a=PI*j/12;
   V bit=q+V{1.23f*cosf(a),.041f+3.27f*f,1.23f*wave(a)};
   F w=.115f*(1-f);
   box(world.at(bit,a+t,0,t),{},{w,.22f*(1-f),w},gems[i],.9);
  }
 }
}
void awakening(){
 // Pair, trio, trio, then the whole formation. All eight actors stay
 // on the same quay as the lens cuts along the line from left to right.
 if(t<97.78){
  view(go({-11.89,1.72,6.61},{-9.64,1.15,5.93},95.16,97.78),{-9,1.33,0},.62);
 }else if(t<99.78){
  view(go({-3.57,2.18,7.32},{-1.26,1.01,6.92},97.78,99.78),{-1.5,1.4,0},.595,-.024);
 }else if(t<101.86){
  view(go({5.13,1.89,7.42},{7.63,1.29,6.79},99.78,101.86),{7.51,1.48,0},.605,.021);
 }else{
  view(go({1.36,3.72,16.47},{-.83,2.33,15.22},101.86,103.4),{0,1.8,0},.565);
 }
 palette(0x140926,0xb14272,0x541c5f,.016,{-1,1,.7},{.61,.57,.76},{.66,.56,.41});
 nightSky({-24,15,-63},7,0xffb0d9);distant(false,true);river(false,.42);
 island(1-ramp(95.6,98.92));
 for(int j=-5;j<=5;j++){
  box(world,{j*3.f,-.46,0},{2.98,.92,4.81},0x332344);
  box(world,{j*3.f,-.084,0},{2.98,.16,4.84},0x524360);
 }
 for(int i=0;i<8;i++){
  V root={(i-3.5f)*3.f,.006f,0};
  box(world,root,{2.13,.016,1.26},0x27142e);
  transform(root,i);
 }
}
} // namespace guardians
