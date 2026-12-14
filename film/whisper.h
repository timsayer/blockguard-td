// The prisoner inside the old mirror has one eye, an open hand and
// smoke-like coils. The crown belongs only to Orin, after the bargain.
namespace whisper {
constexpr int mint=0x39ffc9,purple=0x8744d4;
void mirror(Pose p,F waking,F reach=0){
 box(p,{},{2.72,3.46,.129},0x100e29);
 for(int d:{-1,1}){
  box(p,{1.38f*d,0,0},{.121,3.76,.2},gold,.21);
  box(p,{0,1.827f*d,0},{2.93,.15,.22},gold,.31);
  rod(p,{0,1.92,.1},{1.46f*d,1.32,.1},.059,0xffeb7f,.52);
  for(int j=-3;j<=3;j++)box(p.at({d*1.381f,j*.46f,.12},0,0,PI/4),{},{.085,.085,.076},mint,.49f*waking);
 }
 if(waking<.64f)hero(p.at({0,-1.33,.18},.18,0,0,1.07),6,-.18,.115f*wave(t*3),.36,1.23,0,0,.8);
 if(waking<.036f)return;
 F pulse=wave(t*3.16f);
 Pose e=p.at({.159,.48f+.056f*pulse,.186},0,0,.042f*wave(t*2),waking);
 for(int d:{-1,1}){
  V last={d*.11f,-1.78,.01};
  for(int j=0;j<=25;j++){
   F v=j/25.f;
   V q={d*(.15f+v*.713f+.193f*wave(PI*v*3+t*2)),v*2.42f-1.76f,.018f+.034f*wave(v*6+t)};
   rod(e,last,q,.036f+.145f*wave(v*PI),j%4?0x28204f:0x3c2864,.13);
   V edge=q+V{.056f*d,0,.12};
   halo(e.point(edge),.111,j%3?purple:mint,.49);
   last=q;
  }
 }
 ball(e,{},{.72,.65,.169},0x10081b,.1,16);
 F open=.66f+.106f*pulse+.21f*speaking();
 for(int j=0;j<36;j++){
  F u=j*(2*PI/36),v=(j+1)*(2*PI/36);
  auto rim=[&](F a){return V{.683f*cosf(a),open*.385f*wave(a)*(.68f+.32f*abs(wave(a))),.178};};
  rod(e,rim(u),rim(v),.024,mint,.75);
 }
 F shift=.116f*wave(t*2.14f);
 ball(e,{shift,0,.209},{.182,.289f*open,.064},mint,.38,14);
 ball(e,{shift,0,.258},{.064,.258f*open,.043},0x150f2d);
 halo(e.point({shift-.09f,.096,.319}),.279,mint,.97,.17);
 halo(e.point({0,0,.37}),1.12,mint,.16);
 // The hand reaches forward through the silver, palm facing out.
 Pose hand=p.at({-.196,-.35,.092f+reach*.285f},0,0,-.059,.7f+.33f*reach);
 box(hand,{},{.352,.339,.096},0x164651,.27);
 for(int j=0;j<4;j++){
  F h=.261f+.113f*wave((j+.21f)*.891f);
  Pose finger=hand.at({(j-1.5f)*.093f,.155,.002},0,.26f*(1-reach),-(j-1.5f)*.192f);
  box(finger,{0,h*.5f,0},{.075,h,.081},0x388d91,.3);
  box(finger,{0,h,.014},{.063,.057,.077},mint,.63);
 }
 box(hand.at({.204,.017,.02},0,0,-.83),{0,.083,0},{.108,.254,.11},0x359688,.4);
 halo(hand.point({0,.024,.103}),.58,mint,.61f+reach*.38f,.16);
 for(int i=0;i<40;i++){
  F d=t*.63f+i*.42f;halo(p.point({1.18f*wave(d),1.59f*cosf(d),.46}),.127,i%2?purple:mint,.73);
 }
}
void contact(){
 // The blue sleeve ends at the same point as the visible palm. The lamp
 // stays on the stone floor while the spell travels back up the arm.
 F approach=ramp(81.15,82.95),reach=ramp(81.89,83.34),hit=ramp(83.27,83.56);
 F recoil=ramp(83.75,85.44);
 view(go({1.19,1.71,3.43},{1.06,1.57,1.87},81.07,83.41)+V{recoil*.79f,0,recoil*.48f},
       {-.24,1.421,.39},.557,-.045f*hit);
 lamp({-.28,1.24,1.24},mint,.34f+.37f*hit,2.43);evil();hall();
 Pose wall=world.at({0,1.57,0});
 mirror(wall,1,reach);
 lantern(world.at({-1.62,.29,.61}));
 Pose man=world.at({-1.04f+.218f*approach-.17f*recoil,0,1.46f-.564f*approach+.21f*recoil},2.71);
 hero(man,6,.031,-.147f*hit,.34f+1.346f*approach,.46,0,1,.53,false,.78);
 V palm=man.at({0,.018f*wave(t*2.3f+6),0}).at({-.37,1.135,0},0,-.34f-1.346f*approach,-.195).
         at({0,-.328,0},0,-.22).point({0,-.24,0});
 V joint={-.194,1.24,.491};
 V finger=lerp(palm,joint,reach);
 rod(world,palm,finger,.11,skin);
 ball(world,finger,{.142,.141,.103},skin);
 for(int j=0;j<4;j++){
  F h=(.126f+.059f*wave(j))*reach;
  rod(world,finger+V{.067f*(j-1.5f),.048,0},finger+V{.083f*(j-1.5f),.127f+h,-.043},.036,skin,.1);
 }
 if(hit>0){
  F f=ramp(83.32,84.95);
  for(int j=0;j<35;j++){
   F a=j*PI*2/35;
   halo(joint+V{cosf(a)*f*1.49f,wave(a)*f*1.49f,.018},.119,mint,1-f);
  }
  halo(joint,1.16,mint,1.41f*hit*(1-f),.31f);
  V last=joint;
  for(int j=1;j<=30;j++){
   F v=j/30.f*ramp(83.41,85.22);
   V q=lerp(joint,man.point({0,2.06,.074}),v)+V{.073f*wave(38*v-t*10),-.219f*wave(PI*v),.151f*wave(22*v)};
   rod(world,last,q,.049,v<.48?mint:purple,1.26);last=q;
  }
  halo(last,.88,purple,1.34,.24);
 }
 flash=159*ramp(85.17,85.5);
}
} // namespace whisper
