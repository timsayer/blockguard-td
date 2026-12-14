// The centuries pass between the crown and the summons. The film also
// carries two date cards (years.ass), including in native fullscreen players.
namespace epochs {
void skyOverFort(){
 palette(0x080b2b,0x6866ae,0x42296a,.013,{-.72,1,.22},{.41,.5,.82},{.51,.49,.68});
 ward::moon({31,19,-67},10,1);
 distant(false,true);
}
void centuries(){
 F v=ramp(82.64,85.68);
 fade=ramp(82.64,83.05);
 view({-3.6f+v*3,4.2f+2*v,8-4.42f*v},{0,5.49,-12},.565);
 palette(0x080b2b,0x6866ae,0x42296a,.013,{-.72,1,.22},{.41,.5,.82},{.51,.49,.68});
 ward::moon({31,19,-67},10,ramp(83.14,85.55));
 river(false,.20);
 ward::crag(world.at({8.76,0,-13},-.18),.89);
 ward::lattice({8.76,0,-13},7.66,10.31,1-ramp(84.5,85.59),0);
 // Clock hands race, then stop at the hour that Orin was promised.
 V center=cam+gaze*9-rightDir*3.52f;
 Pose clock{center,rightDir*1.30f,upDir*1.30f,gaze*(-1)};
 for(int i=0;i<60;i++){
  Pose q=clock.at({},0,0,PI*i/30);
  bool hour=i%5==0;
  box(q,{0,2.31,0},{hour?.04f:.016f,hour?.252f:.074f,.017},hour?0xb29593:0x6d648d,.28);
  box(q,{0,2.52,0},{.271,.027,.014},0x735a83,.24);
 }
 for(int i=0;i<2;i++){
  F spin=(i?3.f:1.f)*(v-1)*2*PI+(i?0:PI/6);
  Pose hand=clock.at({},0,0,-spin);
  box(hand,{0,i?.93f:.69f,0},{i?.049f:.076f,i?2.37f:1.84f,.018},0x735487,.16);
 }
 snow(316,0xa8c7ff,1.64);
 // Darken the dial behind the title, leaving the castle in moonlight.
 for(int y=0;y<H;y++)for(int x=0;x<W*.64f;x++){
  int i=y*W+x;
  F alpha=.62f*sm((W*.64f-x)/(.235f*W));
  buf[i]=lerp(buf[i],V{8,6,35},alpha);
 }
}
void battlements(){
 // We land outside, with an icy parapet, the faded royal banners and
 // the same moon behind the King. The original throne room is gone.
 F near=ramp(59.65,64.6);
 view(go({-.81,1.47,4.41},{.15,1.69,2.79},59.65,64.66),
      {-.48f+.37f*near,1.66f+.217f*near,0},.593);
 lamp({-.22,1.54,1.28},0xe836a9,.44,3.17);
 skyOverFort();
 box(world,{0,-.19,0},{14,.38,8},0x282047);
 for(int j=-7;j<=7;j++){
  F x=j*1.13f,y=(j%2)?.94f:.49f;
  box(world,{x,.5f*y,-1.89},{1.119,y,.71},0x292448);
  box(world,{x,y,-1.89},{1.145,.073,.744},0xb5d7ff,.03);
 }
 for(int d:{-1,1}){
  Pose tower=world.at({d*3.23f,-.4,-3.44});
  cone(tower,{},.93,.86,4.8,0x302555,8);
  cone(tower,{0,4.32,0},1.12,0,3.6,0x321344,8);
  for(int j=0;j<3;j++)box(tower,{0,1.36f+j*1.07f,.902},{.216,.67,.14},0x9b4781,.68);
  Pose flag=world.at({d*2.01f,0,-1.31});
  rod(flag,{},{0,4.21,0},.044,0x644857);
  for(int j=0;j<7;j++){
   F v=j/6.f;
   box(flag,{-d*(.063f+.094f*j),3.03f+.051f*wave(4*t-v*4),.153f*v*wave(5*t-v*5)},
       {.11,1.62f-.48f*v-.36f*(j%2),.043},j==2?0xe58141:0x86154d,.08);
  }
 }
 hero(world.at({},-.17f+.132f*near),8,-.19f+.33f*near,.26f-.39f*ramp(61,63),
      .62f+1.1f*ramp(61,63),.33f+.5f*ramp(62.2,63.2),0,1,0,false,.98);
 snow(432,0xc0deff,1.25);
}
} // namespace epochs
