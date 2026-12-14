// The same turquoise lattice protects the Bay and confines the King.
// A gap opens only when the Black Moon interrupts its source of light.
namespace ward {
constexpr int light=0x47fff2;
void lattice(V origin,F reach,F high,F power,F turn=0){
 if(power<.01f)return;
 auto vertex=[&](F u,F v){
  return origin+V{reach*cosf(u)*cosf(v),high*sinf(v),reach*wave(u)*cosf(v)};
 };
 for(int j=0;j<32;j++){
  F a=j*PI/16+turn;
  for(int k=0;k<6;k++){
   F v=k*PI/12,twist=k%2?-.098f:0;
   V pt=vertex(a+twist,v);
   if(pt.z<origin.z&&k>0)continue;
   F r=reach*.0026f*power;
   if(k==0||k==3)rod(world,pt,vertex(a+twist+PI/16,v),r,light,1.45f*power);
   for(int d:{-1,1})rod(world,pt,vertex(a+twist+d*.098f,v+PI/12),r*.57f,light,1.18f*power);
   if(k<5)halo(pt,.034f*reach,light,power*.78f,.19);
  }
 }
}
void moon(V location,F radius,F covered){
 nightSky(location,radius,0xffe4bc,covered);
}
void show(){
 if(t<14.68){
  view(go({-2,6.1,9},{3.5,5.43,8},10.22,14.68),{0,5,-14},.584);
  palette(0x1c134c,0xff9573,0x76558f,.013,{-1,1,.38});
  V orb={-20,21,-65};
  moon(orb,5.5,0);distant(false);river(false,1);island();
  boat(world.at({t*.84f-9,.05f*wave(t)-.27f,-6}));
  arch(7.13,0,1.09);
  for(int i=0;i<8;i++){
   F f=(i-3.5f)*.376f,glint=ramp(10.25f+i*.086f,11.43f+i*.087f)*(1-ramp(13.2,14.28));
   V q={10*f,7.13f+3.7f*cosf(f*1.22)+.22f*wave(t*2+i),-17.3};
   if(glint>.001f){
    V m=cam+(orb-cam)*.55f;
    rod(world,m,q,.026f*glint,0xffe9a7,glint);
    halo(q,1.93f,gems[i],1.43f*glint);
    V end={q.x*.93f,7.88f*cosf(f),-14+9*wave(f)};
    rod(world,q,lerp(q,end,ramp(11.8,13.11)),.039f*glint,gems[i],glint);
   }
  }
  lattice({0,0,-14},14.65,8.5,ramp(11.92,13.61));
 }else{
  // Side view. A running beast meets the curved wall of light and rebounds.
  F hit=17.72f,flight=sat((t-hit)/1.46f),pulse=wave(PI*flight);
  view(go({3.51,1.65,6.93},{2.03,1.81,6.23},14.68,19.96),{0,1.54,-.64},.6);
  dusk();river(false,1);island();
  for(int i=-10;i<11;i++){
   box(world,{i*1.13f,-.29,-1.65},{1.14,.57,6.33},0x443066);
   box(world,{i*1.13f,-.061,-1.65},{1.122,.122,6.33},i%2?0x387252:0x315b51);
  }
  for(int i=-3;i<0;i++)house(world.at({3.f*i,0,-3.15},.29,0,0,.90),i,true);
  for(int i=0;i<4;i++)pine(world.at({3.32f+1.52f*i,0,-4.61},i,0,0,1.7),false);
  F x=t<hit?1.04f+(hit-t)*1.35f:1.04f+3.39f*flight;
  F jump=t<hit?.16f*abs(wave(9*t))+.52f*ramp(17.36,hit):.52f*(1-flight)+1.44f*pulse;
  lamp({.17,1.18,1.21},light,.52f+pulse,3);
  box(world,{x,.01,0},{1.03,.019,.78},0x33294d);
  beast(world.at({x,jump,0},-1.05f+flight*2.14f,0,-.95f*pulse,1.18),1);
  for(int i=-3;i<=3;i++)for(int j=0;j<5;j++){
   V q={-.08f*j*j,j*1.19f,(i+(j%2)*.5f)*1.78f};
   for(int d:{-1,1})rod(world,q,{-.08f*(j+1)*(j+1),q.y+1.19f,q.z+.89f*d},.029,light,.98);
   halo(q,.49,light,.92,.14);
  }
  if(t>=hit){
   V at={-.03,1.42,.063};
   halo(at,2.37,light,2.1f*(1-flight),.37);
   burst(at,sm(flight),2.21,light);
   for(int j=0;j<32;j++){
    F a=j*PI/16,r=.17f+flight*2.46f;
    halo(at+V{0,wave(a)*r,cosf(a)*r},.18,0xffffcf,1.6f*(1-flight));
   }
  }
  fade*=1-ramp(19.22,20.24);
 }
}
// Jagged sea stack and broken causeway. No village or neighbouring bank.
void crag(Pose p,F lightLevel){
 cone(p,{0,-1,0},5.4,3.74,3.57,0x251536,9);
 cone(p,{0,2.51,0},3.93,3.72,.56,0x422050,10);
 keep(p.at({0,3.06,0},-.17,0,0,.87),true,lightLevel);
 for(int i=-5;i<=5;i++){
  F a=i*.609f;
  Pose rock=p.at({wave(a)*4.92f,-.72f,cosf(a)*4.92f},a,-.19);
  cone(rock,{},1.1,.04,1.55f+1.73f*rng(33+i),0x3c254b,5);
  if(i%2)cone(rock.at({0,1.44,0},0,.08),{},.19,0,1.11,0xbc439e,5,.44);
 }
}
void sea(F red){
 palette(0x100930,red>.3f?0xb73c63:0x6967a1,0x493567,.014,{-1,1,.49},{.48,.43,.74},{.47,.39,.51});
 moon({-25,19,-72},8.37,red);
 river(false,.37);
 for(int i=-9;i<10;i++){
  F z=-30+3*rng(i);
  if(abs(i)>2)cone(world,{i*6.f,-1,z},4.2,0,3.35f+7*rng(i+18),0x322347,6);
 }
}
void seal(){
 F build=ramp(92.42,95.12);
 view(go({-11,6.19,10},{1.9,3.11,6.66},90.65,96.65),{0,3.57,-12},.61);
 fade=ramp(90.65,91.05)*(1-ramp(96.1,96.65));sea(0);
 crag(world.at({0,0,-12}),.92);lattice({0,-.39,-12},7.66,10.31,build,.053f*t);
 for(int i=0;i<8;i++){
  F a=i*PI/4;
  V pt={7.66f*wave(a),.09f,-12+7.66f*cosf(a)};
  F u=ramp(91.65f+i*.09f,93.7f+i*.12f);
  if(u>0&&u<1){
   V head=lerp(cam+V{(i-3.5f)*1.08f,-3,-2},pt,u);
   rod(world,head,lerp(head,pt,1-u),.077,light,1.14);halo(head,.91,light,1.47);
  }
 }
}
void last(){
 view(go({-7.44,2.74,5.74},{4.72,5.13,2.4},92,98.96),{0,3.97,-13},.61);
 sea(1);crag(world.at({0,0,-13}),1);snow(295,0xef6281);
 // The crystals are with the guardians. Only the gate still glows.
 halo({0,3.96,-10.84},.68f+.11f*wave(t*4),0xeb24e8,.74,.22);
}
} // namespace ward
