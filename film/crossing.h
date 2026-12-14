// Across this sequence the village stays on screen left. The audience
// first sees Nell after the close-up of the parting ropes.
namespace crossing {
void ash(F lift){
 for(int j=0;j<32;j++){
  F x=5.95f+1.26f*(j%4)+.48f*wave(j+t*2);
  F y=.49f+(j/4)*.63f+.31f*wave(t*2+j)+lift*2.57f;
  V centre={x+lift*.81f,y,-1.28f+.66f*(j%5)};
  F size=1.06f+.32f*rng(j);
  ball(world,centre,{size,size*.94f,size},j%3?0x45415b:0x393951,0,8);
 }
 for(int i=0;i<55;i++){
  V v={5.14f+rng(i)*5,5*sat(fmodf(t*.68f+rng(i),1)),-2+4*rng(i+17)};
  halo(v,.082,0xff9c35,1.13);
 }
}
void broken(){
 // Tight on the taut rope by Orin's post. As the two ends spring apart
 // the first boards drop out from underneath them.
 F release=ramp(40.37,40.79);
 view({-2.81,1.01,2.52},{-3.15,.684,.89},.62,-.066f*release);
 frost();river(true,1);bridge(40.39);
 box(world,{-3.711,.532,1.033},{.198,1.14,.181},0x863926);
 for(int i=0;i<4;i++)box(world,{-3.711,.78f+i*.056f,1.033},{.247,.041,.259},0xe6a14a);
 for(int d:{-1,1}){
  V end={-3.154f+d*release*.37f,.88f+release*(d<0?-.353f:.211f)-release*release*.16f,1.094f};
  rod(world,{-3.154f+d*(d>0?1.43f:.545f),.88f-release*(d<0?0:.29f),1.094},end,.064,0xe9a355,.18);
  for(int i=-2;i<=2;i++)rod(world,end,end+V{-d*.112f*release,.043f*i*release,.014f*i},.013,0xffdd98);
 }
 snow(357);
}
void runBack(bool memory=false){
 F progress=sm((t-40.91f)/2.42f);
 F x=8.05f-3.78f*progress,reach=ramp(42.5,43.48);
 if(memory){
  view({x-1.48f,1.48,2.19},{x,1.49,0},.59,.06);
 }else{
  view({x-2.21f,1.41,3.93},{x-.424f,1.06,0},.557,-.039f*wave(t*10)*(1-reach));
 }
 V pos={x,.01,-.017};
 lamp({x-.45f,1.17,1},0xff973a,.63,3.35);
 frost();river(true,1);bridge(40.39);ash(ramp(40.53,42.32));
 hero(world.at(pos,-1.23f+.53f*reach),7,.254f,-.075f,1.27f+.28f*wave(t*7),.46f+1.84f*reach,
      (1-reach)*.91f,talk(41.9,43.62),.93,true);
 snow(763,0xffddcc,2.09);
}
void scene(){
 if(t<37.9){
  fade=ramp(34,34.55);
  view(go({1.34,3.6,10.1},{-1.08,4.16,10.2},34,37.9),{0,.48,0},.659,.018*wave(3*t));
  frost();river(true,1);bridge(40.39);
  for(int i=0;i<5;i++)beast(world.at({8.29f-.36f*(t-34)+i*1.12f,0,1.96f+(i%2)*.68f},-1.3),i);
  ash(0);
  hero(world.at({-4.16,0,0},1.13),6,.264,-.06,.43,1.03,0,0,.83);
  for(int j=0;j<3;j++)hero(world.at({2.63f-1.87f*(t-34)-1.68f*j,0,.59},-1.45,0,0,.61f+.09f*(j!=0)),9+j,0,0,.4,.5,1,0,.75);
  snow(670,0xffdfc9,2.34);
 }else if(t<40.19){t-=5;orderToCut();}
 else if(t<40.98)broken();
 else if(t<43.66)runBack();
 else if(t<45.62){
  view(go({1.22,4.59,8.6},{-1.19,2.66,8.69},43.66,45.62),{.1,.335,0},.668);
  frost();river(true,1);bridge(40.39);ash(1);
  hero(world.at({-4.16,0,0},.68f+.58f*ramp(43.66,44.34)),6,.15,-.15,.38,1.59,0,0,1,true);
  hero(world.at({4.27,0,0},-.73),7,.1,-.081,1.37,2.27,0,0,1,true);
  snow(541);
 }else{
  F slump=ramp(47.01,50.5);
  view(go({-2.18,1.27,2.32},{-3.36,1.68,1.95},45.62,51.79),{-4.14,1.616,0},.545);
  lamp({-3.6,.9,1.32},0xff8849,.51,2.54);frost();river(true,1);bridge(40.39);
  hero(world.at({-4.16,0,0},.562),6,.25f-.32f*slump,-.148f+.46f*slump,.51,
    1.79f-1.41f*slump,0,talk(45.62,47.43),1,true,0,.91f*ramp(49,50.3));
  snow(690);fade*=1-ramp(50.55,51.73);
 }
}
} // namespace crossing
