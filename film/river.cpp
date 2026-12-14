// The Last Bell. Original 3-D short for Blockguard, rendered offline.
// Build with g++ -std=c++17 -O3 -ffast-math film/river.cpp -o river
// Pass a start and end frame (exclusive, 24 fps). Output is RGB24 to stdout.
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <algorithm>
#include <vector>
#include "visemes.h"
using namespace std;
#ifndef WIDTH
#define WIDTH 1280
#endif
constexpr int W=WIDTH,H=W*9/20,S=W*H;
constexpr float PI=3.14159265f;
using F=float;
F wave(F x){return sinf(x);}
F sat(F a){return max(0.f,min(1.f,a));}
F sm(F a){a=sat(a);return a*a*(3-2*a);}
F t,clockTime;
F speaking(){return jaw[clamp((int)lroundf(clockTime*24),0,3071)]/255.f;}
F ramp(F a,F b){return sm((t-a)/(b-a));}
F rng(int k){unsigned h=unsigned(k)*0x31414f41u+0x8996d6;h^=h>>16;h*=0x85ebca6b;h^=h>>13;return (h&65535)/65536.f;}
struct V{
 F x=0,y=0,z=0;
 V operator+(V b)const{return{x+b.x,y+b.y,z+b.z};}
 V operator-(V b)const{return{x-b.x,y-b.y,z-b.z};}
 V operator*(F b)const{return{x*b,y*b,z*b};}
 V operator*(V b)const{return{x*b.x,y*b.y,z*b.z};}
};
V lerp(V a,V b,F f){return a+(b-a)*f;}
F dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
V cross(V a,V b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
V unit(V a){return a*(1.f/sqrtf(dot(a,a)+1e-12f));}
V rgb(int c){return {F(c>>16),F((c>>8)&255),F(c&255)};}
struct Pose{
 V o,x={1,0,0},y={0,1,0},z={0,0,1};
 V axis(V a)const{return x*a.x+y*a.y+z*a.z;}
 V point(V a)const{return o+axis(a);}
 Pose at(V a,F yaw=0,F pitch=0,F roll=0,F size=1)const{
  V X={cosf(yaw),0,-sinf(yaw)},Z={sinf(yaw),0,cosf(yaw)},Y={0,1,0};
  V B=Y*cosf(pitch)+Z*sinf(pitch),C=Z*cosf(pitch)-Y*sinf(pitch);
  return {point(a),axis(X*cosf(roll)+B*sinf(roll))*size,axis(B*cosf(roll)-X*sinf(roll))*size,axis(C)*size};
 }
};
Pose world;
V buf[S];F depth[S];unsigned char output[S*3];
V cam,gaze,rightDir,upDir,sun,ambient,key,fog,upper,lower;
F lens,mist,fade,flash;
struct Light{V pt,col;F reach;};
vector<Light> lights;
void lamp(V x,int c,F power,F r){lights.push_back({x,rgb(c)*power,r*r});}
V project(V v){
 V p=v-cam;F z=dot(p,gaze),d=lens/max(.02f,z);
 return {W*.5f+d*dot(p,rightDir),H*.5f-d*dot(p,upDir),z>.045f?1/z:-1.f};
}
void view(V eye,V aim,F f,F tilt=0){
 cam=eye;gaze=unit(aim-eye);V r=unit(cross(gaze,{0,1,0}));rightDir=r*cosf(tilt)+cross(r,gaze)*sinf(tilt);upDir=cross(rightDir,gaze);lens=f*W;
}
void palette(int top,int horizon,int haze,F distance,V light,V base={.52,.52,.66},V tint={.62,.56,.45}){
 upper=rgb(top);lower=rgb(horizon);fog=rgb(haze);mist=distance;sun=unit(light);ambient=base;key=tint;
}
void sky(){
 fill(depth,depth+S,0);
 for(int y=0;y<H;y++){
  F elev=gaze.y+(H*.5f-y)*upDir.y/lens;
  V c=lerp(lower,upper,sm((elev+.025f)*1.8f));
  fill(buf+y*W,buf+(y+1)*W,c);
 }
}
void tri(V a,V b,V c,V col){
 if(a.z<0||b.z<0||c.z<0)return;
 int y0=max(0,(int)ceilf(min({a.y,b.y,c.y}))),y1=min(H-1,(int)floorf(max({a.y,b.y,c.y})));
 if(y1<y0||max({a.x,b.x,c.x})<0||min({a.x,b.x,c.x})>=W)return;
 if(b.y<a.y)swap(a,b);if(c.y<a.y)swap(c,a);if(c.y<b.y)swap(b,c);
 V l=(c-a)*(1/(c.y-a.y+.000001f)),m=(b-a)*(1/(b.y-a.y+.000001f)),n=(c-b)*(1/(c.y-b.y+.000001f));
 for(int y=y0;y<=y1;y++){
  V u=a+l*(y-a.y),v=y<b.y?a+m*(y-a.y):b+n*(y-b.y);
  if(v.x<u.x)swap(v,u);
  int x0=max(0,(int)ceilf(u.x)),x1=min(W-1,(int)floorf(v.x));
  F dz=(v.z-u.z)/(v.x-u.x+1e-7f),z=u.z+(x0-u.x)*dz;
  for(int i=y*W+x0,end=y*W+x1;i<=end;i++,z+=dz)if(z>depth[i]){depth[i]=z;buf[i]=col;}
 }
}
V shade(V center,V normal,int col,F emit=0){
 V albedo=rgb(col),eye=unit(cam-center);
 if(dot(normal,eye)<0)normal=normal*(-1);
 F d=dot(center-cam,gaze),haze=sat((d-3)*mist),rim=1-sat(dot(normal,eye));
 V lighting=ambient+key*max(0.f,dot(normal,sun))+V{.11,.14,.16}*normal.y;
 V tint=V{48,52,81}*(rim*rim*rim);
 for(auto& l:lights){
  V v=l.pt-center;F dist=dot(v,v);if(dist>l.reach)continue;
  F decay=1-dist/l.reach;
  V c=l.col*(decay*decay*(.18f+.82f*sat(dot(normal,unit(v)))));
  tint=tint+c*.25f;lighting=lighting+c*.0045f;
 }
 return lerp(albedo*(lighting+V{emit,emit,emit})+tint,fog,haze*(.93f-.35f*sat(emit)));
}
void face(V a,V b,V c,V d,int col,F emit=0){
 V center=(a+b+c+d)*.25f,N=unit(cross(b-a,c-a));
 V shadeCol=shade(center,N,col,emit);
 a=project(a);b=project(b);c=project(c);d=project(d);tri(a,b,c,shadeCol);tri(c,d,a,shadeCol);
}
void box(Pose p,V q,V dims,int col,F emit=0){
 V o=p.point(q),x=p.x*(dims.x*.5f),y=p.y*(dims.y*.5f),z=p.z*(dims.z*.5f);
 auto side=[&](V a,V b,V n){
  V m=o+(dot(cam-o,n)>0?n:n*(-1));
  face(m-a-b,m+a-b,m+a+b,m-a+b,col,emit);
 };
 side(x,y,z);side(y,z,x);side(z,x,y);
}
void cone(Pose p,V q,F r,F R,F h,int col,int k=9,F emit=0,F sz=1,F spin=0){
 V a=p.point(q),b=a+p.y*h,x=p.x,z=p.z*sz,last=x*cosf(spin)+z*sinf(spin);
 for(int j=1;j<=k;j++){
  F ang=j*(2*PI/k)+spin;V d=x*cosf(ang)+z*sinf(ang);
  if(r>0)face(a+last*r,a+d*r,b+d*R,b+last*R,col,emit);
  else face(b+last*R,b+d*R,a,a,col,emit);
  if(R>0&&dot(cam-b,p.y)>0)face(b,b+d*R,b+last*R,b,col,emit);
  if(r>0&&dot(cam-a,p.y)<0)face(a,a+d*r,a+last*r,a,col,emit);
  last=d;
 }
}
void ball(Pose p,V q,V r,int col,F emit=0,int k=10){
 Pose b=p.at(q);b.x=b.x*r.x;b.y=b.y*r.y;b.z=b.z*r.z;
 int lat=k/2;
 for(int i=0;i<lat;i++){
  F a=PI*i/lat-PI*.5f,d=a+PI/lat;
  cone(b,{0,sinf(a),0},max(0.f,cosf(a)),max(0.f,cosf(d)),sinf(d)-sinf(a),col,k,emit);
 }
}
void rod(Pose p,V a,V b,F r,int col,F emit=0){
 V dir=b-a;F length=sqrtf(dot(dir,dir));V y=unit(dir),x=unit(cross(y,abs(y.x)<.85f?V{1,0,0}:V{0,0,1}));
 Pose b2{p.point(a),p.axis(x),p.axis(y),p.axis(cross(x,y))};cone(b2,{},r,r,length,col,6,emit);
}
void halo(V o,F radius,int col,F amp=.8,F spine=0,bool force=false){
 V a=project(o);
 if(a.z<0)return;
 F r=min(2.f*W,max(.9f,lens*a.z*radius)),rr=1.f/(r*r);
 V c=rgb(col)*amp;
 int mx=min(W-1,int(a.x+r)),my=min(H-1,int(a.y+r));
 for(int y=max(0,int(a.y-r));y<=my;y++)for(int x=max(0,int(a.x-r));x<=mx;x++){
  int i=y*W+x;if(!force&&depth[i]>a.z*(1+radius*a.z*.52f))continue;
  F w=(x-a.x)*(x-a.x)*rr,h=(y-a.y)*(y-a.y)*rr,n=max(0.f,1-w-h);
  F k=n*n*n/(1+16*(w+h))+spine*n*n/(1+1000*min(w,h));
  buf[i]=buf[i]+c*k;
 }
}
void nightSky(V moon,F size,int color){
 sky();
 for(int i=0;i<555;i++){
  V a=V{(rng(i)-.5f)*250,rng(i+191)*81-8,-83}+cam;
  halo(a,.116f+rng(i+450)*.26f,0xffffff,.32f+.15f*wave(t*2+i),i%16==4?.62f:0);
 }
 halo(moon,size*3.7f,color,.56);
 V a=project(moon);F r=lens*a.z*size;
 if(r>0)for(int j=max(0,int(a.y-r));j<min(H,int(a.y+r));j++)for(int x=max(0,int(a.x-r));x<min(W,int(a.x+r));x++)
  if((a.x-x)*(a.x-x)+(a.y-j)*(a.y-j)<r*r)buf[j*W+x]=rgb(color)*1.45f;
}
void snow(F count=460,int col=0xdbefff,F wind=.76){
 for(int i=0;i<count;i++){
  V a={fmodf(rng(i)*38+t*wind+wave(i+t*.7f)*.35f,38)-19,14-fmodf(rng(i+300)*20+t*(.8f+rng(i+150)),20),rng(i+930)*23-13};
  if(dot(a-cam,gaze)>.6f)halo(a,i%6?.033:.087,col,i%4?.67:1.1);
 }
}
int gems[]={0x14f1be,0x49c5ff,0xff5326,0xffc021,0xff4998,0x86e834,0xb563ff,0xff9028};
void gem(Pose p,int color,F energy=1){
 cone(p,{0,-.79,0},0,.48,.71,color,6,.34*energy);
 cone(p,{0,-.08,0},.48,.29,.51,color,6,.63*energy);
 cone(p,{0,.43,0},.29,0,.3,0xfff8c8,6,.97*energy);
 halo(p.o,1.46*sqrtf(dot(p.x,p.x)),color,.6*energy,.23);
}
void finish(){
 // Three-stage optical glow, with a vignette near the edges.
 constexpr int A=W/5,B=H/5;
 static V small[A*B],temp[A*B];
 fill(small,small+A*B,V{});
 for(int y=0;y<B*5;y++)for(int x=0;x<A*5;x++){
  V a=buf[y*W+x];F w=max({a.x,a.y,a.z});
  if(w>194){int i=y/5*A+x/5;small[i]=small[i]+a*((w-194)*.04f/w);}
 }
 for(int j:{2,4,5}){
  for(int y=0;y<B;y++)for(int x=0;x<A;x++){
   V a;for(int k=-j;k<=j;k++)a=a+small[y*A+clamp(x+k,0,A-1)];temp[y*A+x]=a*(1.f/(2*j+1));
  }
  for(int y=0;y<B;y++)for(int x=0;x<A;x++){
   V a;for(int k=-j;k<=j;k++)a=a+temp[clamp(y+k,0,B-1)*A+x];small[y*A+x]=a*(1.f/(2*j+1));
  }
 }
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){
  int i=y*W+x,j=min(y/5,B-1)*A+min(x/5,A-1);
  F u=(x-W*.5f)/W,v=(y-H*.5f)/H;
  V a=(buf[i]+small[j]*.62f)*(1.055f-.72f*u*u-.48f*v*v)+V{3,3,10};
  auto curve=[&](F n){return (unsigned char)clamp((n<204?n:204+51*(n-204)/(51+n-204))*fade+flash,0.f,255.f);};
  output[3*i]=curve(a.x);output[3*i+1]=curve(a.y);output[3*i+2]=curve(a.z);
 }
 fwrite(output,1,sizeof(output),stdout);
}
const int gold=0xffbb45,night=0x251632,skin=0xffac70,plum=0x461c4a;
int coats[]={0xff4514,0x2da1e2,0xca3d18,0x8136dd,0x0f9c6c,0xb62d78,0x3571bb,0xb8325a,0x442070,0xf79112,0x259c83,0xcb376e};
int hair[]={0x9d2815,0xd5f8ff,0x653337,0x331d45,0x7e3322,0x401b52,0x492032,0x8e3721,0x1b0836,0x603128,0x632648,0xdda326};
void lantern(Pose p){
 rod(p,{0,.25,0},{0,.5,0},.031,night);
 cone(p,{0,-.27,0},.19,.19,.09,night,6);cone(p,{0,.16,0},.23,.09,.13,gold,6);
 cone(p,{0,-.18,0},.14,.16,.35,0xffcd44,6,1.3);
 for(int i=0;i<4;i++)box(p,{.136f*wave(i*PI/2),0,.136f*cosf(i*PI/2)},{.028,.44,.028},plum);
 halo(p.o,1.43,0xff8b24,.91,.09);
}
void crown(Pose p){
 cone(p,{0,.28,0},.685,.71,.18,gold,10,.25);
 for(int k=0;k<10;k++){
  Pose a=p.at({},k*2*PI/10);F h=k%2?.24f:k==0?.74f:.52f;
  face(a.point({-.22f,.43,.66}),a.point({.22f,.43,.66}),a.point({0,.43f+h,.805}),a.point({0,.43f+h,.805}),k%2?0xff8629:0xffd23a,.34);
  rod(a,{0,.43f+h,.805},{-.22f,.43,.66},.021,0xffdd63,.46);
 }
 gem(p.at({0,.45,.71},t,0,0,.245),0xe02cff);
}
#include "crew.h"
void hero(Pose p,int id,F look=0,F nod=0,F left=0,F right=0,F run=0,F mouth=0,F emotion=0,bool lampOn=false,F fury=0,F squeeze=0){
 if(id<6){
  crew::draw(p,id,look,nod,left,right,run,mouth,emotion+fury);
  return;
 }
 const bool king=id==8,hood=king||id==10;
 int coat=coats[id],trim=id==1?0xbffbff:id==7?0xffc063:id==4?0x99ec56:gold;
 F step=wave(t*12+id)*run;
 // Two-segment gait. The heel leaves the ground on the return stroke.
 for(int d:{-1,1}){
  Pose leg=p.at({.157f*d,.67,0},0,d*step*.72f);
  rod(leg,{},{.013f*d,-.32,0},.128,0x2a2956);
  Pose boot=leg.at({.013f*d,-.28,0},0,max(0.f,d*step)*.95f);
  rod(boot,{},{0,-.29,0},.137,0x382038);
  box(boot,{0,-.28,.045},{.28,.19,.388},0x351b32);
  cone(boot,{0,-.12,0},.154,.154,.053,trim);
 }
 p=p.at({0,.018f*wave(t*2.3f+id)+abs(step)*.12f,0},0,run*.15f);
 // Segmented cloth and scarf, anchored at the shoulders.
 for(int j=0;j<7;j++){
  V a,b;
  for(int k=0;k<7;k++){
   F v=k/6.f,u=(j-3)/3.f;
   V A={u*(.27f+v*.29f)+v*.09f*wave(t*3+3*v),1.25f-v*(king?1.22f:.87f)+v*v*.1f*wave(u*6+t*3),-.24f-v*v*(.42f+.29f*run)+.061f*wave(13*u-t*3)};
   V B=A+V{(.27f+v*.29f)*.36f,0,.04f*wave(u*8+t*4)};
   if(k)face(p.point(a),p.point(b),p.point(B),p.point(A),king?(j%2?0x5a147e:0x360853):j%2?0x772942:0x852d4b);
   a=A;b=B;
  }
 }
 cone(p,{0,.52,0},.38,.345,.73,coat,9,0,.77);
 cone(p,{0,.63,0},.395,.39,.122,0x402336,9,0,.79);
 box(p,{.035,.7,.297},{.18,.112,.04},gold);
 box(p,{0,1,.274},{.049,.39,.035},trim);
 for(int d:{-1,1}){
  F angle=-(d<0?left:right)+d*step*.94;
  Pose arm=p.at({.37f*d,1.135,0},0,angle,.195f*d);
  ball(arm,{},{.215,.167,.229},king?0x813196:coat,0,8);
  if(king){cone(arm,{0,.05,0},.22,0,.34,gold,5,.24);}
  rod(arm,{0,0,0},{0,-.41,0},.136,coat);
  Pose glove=arm.at({0,-.328,0},0,-.22);
  rod(glove,{},{0,-.205,0},.138,0x492540);
  cone(glove,{0,-.071,0},.151,.15,.067,trim,8);
  ball(glove,{0,-.24,0},{.156,.165,.14},king?0x1c103c:skin);
  ball(glove,{-.12f*d,-.233,.064},{.065,.085,.08},king?0x302654:skin,0,6);
  if(lampOn&&d<0){Pose a=glove.at({0,-.245,.08});a.x=p.x;a.y=p.y;a.z=p.z;lantern(a.at({0,-.43,0}));}
 }
 int scarf=king?0x7f25b0:id==6?0xe84530:id==7?0x19cfa4:trim;
 cone(p,{0,1.128,0},.375,.404,.16,scarf,11,0,.95);
 if(id==6||id==7){
  V a={-.22,1.24,-.13},b=a+V{0,-.16,0};
  for(int j=1;j<11;j++){
   F u=j*.1f;
   V A={-.22f-1.1f*u,1.24f+u*(.16f*wave(u*6+t*4)-.24f),-.13f-.54f*u},B=A+V{0,-.16,.035f*wave(8*u)};
   face(p.point(a),p.point(b),p.point(B),p.point(A),j==9?gold:scarf);a=A;b=B;
  }
 }
 Pose head=p.at({0,1.718,0},look,nod,.028f*wave(t*1.5f+id));
 // Tapered cheeks, layered crown and tufts, eyes with catchlights.
 const int tone=king?0x18092c:skin;
 auto slab=[&](F y,F r,F R,F h,int c){cone(head,{0,y,0},r,R,h,c,8,0,.94,PI/8);};
 slab(-.49,.32,.56,.175,tone);slab(-.315,.56,.574,.57,tone);
 slab(.255,.574,.425,.23,tone);
 if(hood){
  Pose cap=head.at({0,.012,-.124});box(cap,{0,0,-.12},{1.13,1,.66},coat);
  for(int d:{-1,1})box(cap,{d*.508f,.008,.173},{.174,1.02,.78},coat);
  box(cap,{0,.418,.14},{1.154,.268,1.056},coat);
  if(!king)box(cap,{0,.36,.682},{1.12,.08,.034},trim);
 }else{
  box(head,{0,.185,-.12},{1.107,.539,.806},hair[id]);
  for(int d:{-1,1}){
   ball(head,{d*.521f,-.061,.014},{.1,.17,.105},skin);
   box(head,{d*.486f,.153,.229},{.114,.37,.279},hair[id]);
  }
 }
 if(!king)for(int j=-2;j<=2;j++){
  Pose bang=head.at({j*.188f,.354f+(j==1?-.036f:.02f),.416f-.028f*abs(j)},.095f*j,.08f,-.21f);
  box(bang,{},{.209f,.262f+.064f*wave(4*j),.219f},hair[id]);
 }
 if(id==0||id==2||id==3){
  slab(.36,.63,.62,.154,coat);slab(.514,.595,.37,.19,coat);
  slab(.381,.646,.646,.064,trim);
  if(!id)for(int j=-1;j<=1;j++)cone(head.at({j*.182f,.625,0},0,-.32,j*-.37f),{},.164,0,.37f-.12f*abs(j),j?0xff7413:gold,5,.32);
 }
 if(id==7)for(int d:{-1,1})for(int j=0;j<4;j++)ball(head,{.54f*d,-j*.179f,-.093},{.14,.17,.151},j==3?scarf:hair[id],0,7);
 if(king)crown(head);
 F blink=(1-.942f*powf(max(0.f,wave(t*1.557f+id)),205))*(1-.91f*squeeze)*(1-.24f*fury);
 for(int d:{-1,1}){
  Pose eye=head.at({.223f*d,-.054,.491},0,0,king?.37f*d:.185f*fury*d);
  if(!king){
   ball(eye,{},{.121,.167f*blink,.041},0xfff7e6,.12,12);
   Pose pupil=eye.at({.024f*wave(t*.92f+id)*(1-fury),.003f+.013f*fury,.039});
   ball(pupil,{},{.086,.141f*blink,.026},id==1?0x084678:0x341831,.02);
   ball(pupil,{-.026,.065f*blink,.024},{.029,.032f*blink,.011},0xffffff,.59,7);
   ball(pupil,{.029,-.054f*blink,.024},{.017,.018f*blink,.011},0x67ceed,.42,6);
   rod(head,{(.1f-.04f*fury)*d,.157f+.059f*emotion-.13f*fury,.549},{.354f*d,.163f-.025f*emotion+.061f*fury,.498},.029f+.009f*fury,hair[id]==0xd5f8ff?0x3271ad:hair[id]);
   ball(head,{.31f*d,-.242,.423},{.059,.026,.02},0xeb7955);
   if(id==6&&clockTime>45&&clockTime<79){
    // Silver temples on the older ferryman. The figure in the glass is young.
    if(p.o.z>-.75f)for(int i=0;i<3;i++)rod(head,{d*(.454f+i*.019f),.016f+i*.04f,.372},{d*(.456f+i*.019f),.227,.34},.012,0xad8b86);
    if(clockTime<54||fury>.6)ball(head,{.209f*d,-.198,.526},{.032,.016,.014},0x9ad6ff,.4);
   }
  }else{
   box(eye,{},{.311,.087,.076},0xf1399c,1.15);box(eye,{0,0,.044},{.215,.04,.04},0xfff19e,1.18);
   halo(eye.point({0,0,.08}),.415,0xff238d,.82,.17);
   rod(eye,{-.19,.075,.041},{.19,.075,.041},.044,0x7419a6);
  }
 }
 if(!king){
  box(head,{0,-.163,.501},{.086,.059,.069},0xef8251);
  F O=mouth*speaking();
  ball(head,{0,-.293,.502},{.084f-.022f*emotion+.05f*fury+.028f*O,.015f+(.065f+.032f*fury)*O+.012f*fury,.019},0x501731,0,12);
  if(O>.19||fury>.56){
   ball(head,{0,-.283f+.027f*O,.52},{.067f+.026f*fury,.005f+O*.010f,.008},0xffebda,.12);
   if(O>.57)ball(head,{0,-.30f-.034f*O,.522},{.054,.018f*O,.009},0xf96670,.13);
  }
  if(fury>.48)for(int d:{-1,1})rod(head,{.065f*d,-.29,.511},{.111f*d,-.309,.515},.013,plum);
  if(emotion<0)for(int d:{-1,1})rod(head,{0,-.309,.5},{.119f*d,-.27,.507},.014,plum);
  if(id==6&&t>40&&t<43.5)ball(head,{.213f,-.19f-ramp(40,43)*.19f,.504},{.028,.05,.021},0x85ddff,.39);
 }else gem(p.at({0,1.056,.335},t,0,0,.237),0xc531ff);
}
void pine(Pose p,bool ice){
 box(p,{0,.32,0},{.19,.72,.19},0x512f43);
 for(int j=0;j<3;j++){
  F d=1-j*.2f;
  cone(p,{0,.48f+j*.625f,0},d,0,1.45,ice?0x18446b:0x116161,7);
  if(ice)cone(p,{0,.7f+j*.625f,0},d*.91,0,1.3,0xc2f6ff,7);
 }
}
void keep(Pose p,bool black,F light){
 int stone=black?0x463564:0xe8b888,roof=black?0x390834:0xca4131;
 for(int i=-2;i<=2;i++){
  F h=2.6f+(i==0?3.4:i%2?1.7f:.48f),r=i?.72f:1;
  Pose a=p.at({i*1.41f,0,i%2?-.55f:0});
  cone(a,{},r,r,h,stone,8);
  cone(a,{0,h-.29f,0},r*1.1,r*1.2,.38,black?0x311943:0xb55742,8);
  cone(a,{0,h,0},r*1.3,0,r*2.25,roof,8);
  for(int j=0;j<5;j++){
   Pose b=a.at({},j*1.257f);
   box(b,{0,h-.97f,r*.93f},{.225,.78,.092},black?0xea197d:light>.1?0xffc351:night,1.2*light);
  }
  V flag={0,h+r*2.25f,0};rod(a,flag,flag+V{0,1,0},.026,0xffc14f);
  face(a.point(flag+V{0,1,0}),a.point(flag+V{1.28,.78f+.14f*wave(t*5+i),.17f*wave(t*4)}),a.point(flag+V{0,.55,0}),a.point(flag+V{0,.55,0}),black?0xac179f:0xff5320);
 }
 box(p,{0,1.01,.46},{6.93,2.02,.9},stone);
 for(int i=-7;i<=7;i++)box(p,{i*.46f,2.09,.5},{.302,.43,.84},stone);
 box(p,{0,.82,.99},{1.18,1.83,.3},black?0xfd258d:night,black?.8:0);
}
void distant(bool ice,bool dark=false){
 for(int i=-11;i<=11;i++){
  F h=7+rng(i+91)*17;
  Pose a=world.at({i*5.6f,-4,-43+rng(i)*9},i);
  cone(a,{},8,0,h,dark?0x31153f:ice?0x24416b:0x503467,6);
  if(!dark)cone(a,{0,h*.69f,0},2.54,0,h*.32,ice?0xe6faff:0xf6b19d,6);
 }
 for(int j=0;j<51;j++){
  F x=(rng(j)*2-1)*39,z=-30+11*rng(j+7);
  Pose p=world.at({x,-2,z},j,0,0,.54f+rng(j+6)*1.32f);pine(p,ice);
 }
}
void house(Pose p,int i,bool lit){
 box(p,{0,.78,0},{2,1.6,1.6},0xd08a55);box(p,{0,.52,.817},{.47,1.05,.156},night);
 for(int d:{-1,1}){
  box(p.at({d*.61f,1.883,0},0,0,d*-.616f),{},{1.63,.26,2.05},i%2?0xcc3d2e:0x2c5363);
  box(p,{d*.665f,.856,.828},{.41,.55,.08},lit?0xffbe37:night,lit?1.4:0);
  box(p,{d*.665f,.856,.88},{.052,.54,.061},plum);
 }
 face(p.point({-1,1.58,.8}),p.point({1,1.58,.8}),p.point({0,2.34,.8}),p.point({0,2.34,.8}),0xe7ae7e);
 box(p,{.654,2.26,.2},{.273,.87,.36},0x965148);
}
void river(bool ice,F glow){
 // A tiled surface keeps highlights and the reflection of the lantern moving.
 F level=ice?-2.12f:-.49f;
 for(int z=-25;z<13;z+=3)for(int x=-36;x<36;x+=4)
  box(world,{x*1.f,level-.14f,z*1.f},{4,.25,3},ice?0x317ba6:0x0c6189,.04);
 for(int i=0;i<348;i++){
  V a={rng(i)*40-20+.39f*wave(i+t),level+.018f,-21.f+rng(i+13)*28};
  box(world.at(a,.023f*wave(t+i)),{},{.2f+rng(i+1)*1.35f,.027,.058f+rng(i+55)*.12f},i%8==0?0xffac47:0x5accfa,glow*(.34f+.25f*wave(i+t*2)));
 }
}
void island(F energy=1,bool fort=false){
 box(world,{2,-1,-17},{34,2,10},fort?0x3b1541:0x1b6c63);
 keep(world.at({2,0,-17},-.3,0,0,1.24),fort,energy);
 if(!fort)for(int j=-6;j<=5;j++){
  Pose home=world.at({j*2.67f,.032f,-13.33f-.34f*wave(j)},.43f*wave(j),0,0,.74f);
  if(j<0||j>1)house(home,j,energy>.27);else pine(home,false);
 }
 for(int j=0;j<17;j++)pine(world.at({-16+j*2.f,-.1,-15.26f},j,0,0,.6f+rng(j)*.74),false);
}
void boat(Pose p){
 for(int j=-4;j<=4;j++)box(p,{j*.38f,.08f*abs(j),0},{.45,.45,1.6f-.17f*abs(j)},0x813b29);
 box(p,{0,1.26,0},{.089,2.4,.089},plum);
 for(int d:{-1,1}){
  V a=p.point({d*.08f,2.52f-(d>0?.07:.33),0}),b=p.point({d*1.14f,.59,0}),c=p.point({d*.065f,.59,.29});
  face(a,b,c,c,d<0?0xff632a:0xffecaa,.11);
 }
 lantern(p.at({1.2,.83,.45},0,0,0,.58));
}
void arch(F h,F start,F strength,F y=0){
 for(int i=0;i<8;i++){
  F f=(i-3.5f)*.376f,a=start?sm((t-start-i*.24f)/1.72f):0;
  V q=lerp({10*f,h+3.7f*cosf(f*1.22)+.22f*wave(t*2+i)+y,-17.3f}, {0,2,-2},a);
  if(a<1)gem(world.at(q,1.24f*t+i,.23*f,.145f*wave(t+i),strength*(1-a)*1.13f),gems[i],1.22);
 }
}
void bridge(F fall){
 for(int d:{-1,1}){
  for(int j=-6;j<=5;j++)for(int b=0;b<7;b++){
   box(world,{d*(4.96f+b*2),-1.4,j*2.f},{2.02,2.74,2.01},0x354666);
   box(world,{d*(4.96f+b*2),-.15,j*2.f},{2.08,.292,2.01},0xc6faff);
  }
  for(int j=0;j<13;j++)pine(world.at({d*(4.8f+rng(j)*6.1f),0,-1.3f-rng(j+97)*14},j,0,0,.84f+rng(j)*.96f),true);
 }
 for(int i=-10;i<=10;i++){
  F x=i*.41f,d=max(0.f,t-fall-abs(i)*.097f);
  if(d>1.01&&abs(i)<9)continue;
  if(abs(i)>=9)d=0;
  Pose p=world.at({x+.31f*d*wave(i),-.114f-d*d*5.25f,0},d*wave(4*i),d*wave(i)*4,d*(wave(7*i)*3.77f));
  box(p,{},{.387,.22,2.1f+rng(i)*.12f},i%3?0xb45a35:0x903b27);
  if(i%3==0)for(int m:{-1,1})box(p,{0,.43f,m*.96f},{.145,1.22,.145},plum);
  if(i<10&&d<.7){
   F next=abs(i+1)>=9?0:max(0.f,t-fall-abs(i+1)*.097f);
   if(next<.7)for(int m:{-1,1})rod(world,{x,.85f-d*3,m*.96f},{x+.42f,.85f-next*3,m*.96f},.038,0xc08346);
  }
 }
}
void beast(Pose a,int n){
 const int shell=n%3?n%2?0x742092:0x301458:0x80337e;
 for(int j:{-1,1}){
  Pose leg=a.at({j*.252f,.583,0},0,j*.72f*wave(13*t+n));
  box(leg,{0,-.248,.067},{.37,.5,.54},0x1d1034);
 }
 Pose p=a.at({0,.845f+.103f*abs(wave(t*13+n)),0},0,.18f);
 box(p,{},{1.07,.844,.91},shell);
 box(p,{0,-.064,.444},{.935,.468,.13},night);
 for(int j:{-1,1}){
  cone(p.at({j*.381f,.32,0},0,-.4f,-j*.39f),{},.152,0,.55,0xf89e62,6);
  box(p.at({j*.22f,.014,.519},0,0,.31f*j),{},{.296,.105,.062},0xff3150,1.17);
  cone(p,{.237f*j,-.341,.553},.091,0,.164,0xffddba,5);
  box(p.at({j*.586f,-.241,0},0,-.92f+j*.71f*wave(t*13+n)),{0,-.19,0},{.233,.52,.364},shell);
 }
}
void portal(Pose p,F r){
 for(int j=0;j<29;j++){
  F a=j*PI*2/29+t;
  V v={cosf(a)*r,sinf(a)*r,.19f*wave(j+t)};
  box(p.at(v,a*.4f,.2f,a),{},{.36,r*.25f,.315},j%3?0x6f16b4:0xf051ff,.67);
  halo(p.point(v),.72,0xd51afa,.69);
 }
}
void burst(V center,F a,F size,int col){
 for(int i=0;i<61;i++){
  F b=a*(.52f+rng(i+11)),f=i*423.123f;
  V c=center+V{cosf(f)*b,wave(f)*b-b*b*.43f,(rng(i+31)-.5f)*b}*size;
  halo(c,(.049f+.037f*rng(i))*(1.55f-a),col,1.27,.44);
 }
}
void dusk(){
 palette(0x170d4a,0xfd9470,0x795397,.015,{-1,1,.54},{.63,.52,.66},{.68,.48,.28});
 nightSky({-27,18,-68},6,0xffe392);distant(false);
}
void frost(){
 palette(0x0d193d,0x6c9ee5,0x5174b4,.022,{-1,1,-.46},{.46,.56,.77},{.37,.41,.48});
 nightSky({15,12,-50},5,0xcefbff);distant(true);
}
void evil(){
 palette(0x100527,0xb93268,0x66195c,.024,{-.6,.83,.74},{.45,.32,.61},{.78,.45,.42});
 nightSky({-21,17,-58},6,0xef608b);distant(false,true);
}
void dock(bool rally=false){
 for(int i=-15;i<=15;i++)box(world,{i*.471f,-.13,rally?0.f:1.04f},{.459,.246,rally?10.39f:4.31f},i%3?0x915136:0x744038);
 if(rally)return;
 for(int d:{-1,1}){box(world,{d*2.46f,.17,-.96},{.177,1.27,.215},plum);lantern(world.at({d*2.46f,1.08,-.96}));}
}
void hall(){
 for(int k=-6;k<=6;k++){
  Pose p=world.at({k*2.45f,-1,-7.31f-.54f*wave(k)});
  box(p,{0,4,0},{2.57,10,1.2},0x240f31);
  cone(p,{1,0,1},.41,.36,10,0x38133f,8);
  for(int i=0;i<3;i++)box(p,{-.16f,4+i*1.24f,.72},{.68,.97,.16},0xa52288,.62f+.23f*wave(t+i));
 }
 for(int j=0;j<12;j++)for(int k=-8;k<=8;k++)box(world,{k*1.26f,-.123f,7-j*1.25f},{1.242,.24,1.237},(k+j)%2?0x281743:0x211335);
}
F talk(F a,F b){return t>=a&&t<b?1:0;}
V go(V a,V b,F s,F e){return lerp(a,b,ramp(s,e));}
// The last evacuee makes it to safety before Orin gives the order.
void orderToCut(){
 F call=ramp(33.26,34.08),glance=ramp(34.71,35.39);
 view(go({-2.28,1.17,2.32},{-3.45,1.49,1.96},32.9,35.4),{-4.16,1.39,.09},.56,-.02);
 lamp({-5,1,1.4},0xff8326,.76,3.7);frost();river(true,1);bridge(44);
 hero(world.at({-4.16,0,0},.5),6,-.62f+.87f*glance,.17f*wave(t*6)*talk(33,35),.34f,2.04f-1.73f*call+.95f*glance,0,1,0,false,.74f-.68f*glance);
 hero(world.at({-4.66f-1.9f*(t-32.9f),0,.61f},-1.45,0,0,.61),9,0,.14,.55,.6,1);
 snow(1060,0xffd8b1,2);
}
void glassScene(){
 F w=ramp(48,49.7),panic=ramp(56.65,59);
 bool tight=t>=62;
 view(tight?go({.17,1.73,.53},{.38,1.72,-.28},62,64.94):
   go({2.38,1.96,4.25},{1.79,1.6,2.64},45.8,59),
   tight?V{.58,1.82,-1.55}:go({.18,1.34,-.49},{.33,1.53,-1.6},45.8,59),tight?.5:.632,.019*wave(t));
 lamp({.71,1.4,-.02},0xff27da,.62,3.2);evil();hall();
 Pose glass=world.at({.61,1.44,-2},-.1);
 box(glass,{},{2.65,3.47,.11},0x150933);
 for(int d:{-1,1}){
  box(glass,{1.37f*d,0,0},{.119,3.76,.2},gold,.39);
  box(glass,{0,1.827f*d,0},{2.89,.15,.22},gold,.39);
  rod(glass,{0,1.92,.1},{1.46f*d,1.32,.1},.059,0xffeb7f,.52);
 }
 gem(glass.at({0,1.69,.15},t,0,0,.46),gems[7]);
 hero(glass.at({0,-1.33,.18},.18,0,0,1.07),t<48.67?6:8,-.18,.115f*wave(t*3),.36 +w*1.18,1.23,0,0,.8);
 if(!tight)hero(world.at({-.78,0,.76f+panic*.44f},2.495),6,.09f*wave(t),.08-.19*w,.91+.39f*w,.23f+w,0,0,.81,true);
 for(int i=0;i<32;i++){
  F d=t*.63f+i*.42f;halo(glass.point({1.18f*wave(d),1.59f*cosf(d),.46}),.14,0xe23adc,.68);
 }
 flash=126*ramp(48.46,48.67)*(1-ramp(48.71,49.26));
}
void angry(){
 // He pulls back, shakes his head, then turns on the mirror.
 F anger=ramp(66.93,68.28),cry=ramp(69.82,70.31),decide=ramp(72.06,73.36);
 F shout=talk(67.63,69.1)+talk(70,72);
 F hit=ramp(68.23,68.54)*(1-ramp(68.56,69.1));
 F lean=.12f*anger+.074f*cry-.14f*decide;
 F hold=.23f*shout*speaking();
 F turn=t<58.85?.11f: -.12f;
 V camA=t<58.85?go({1.76,1.46,2.65},{.21,1.61,2.14},50.31,53.42):t<63?
  go({.96,1.63,3.36},{-.52,1.25,2.79},58.85,62.17):
  go({-1.66,1.87,2.58},{.37,1.39,1.91},66.91,72.36);
 if(t>72.7)camA=go({.49,1.67,1.86},{.04,1.74,1.82},72.72,75.07);
 V aim={0,t<59?1.54f:t<63?1.42f:1.56f,.1};
 view(camA+V{.046f*wave(37*t)*hit,.037f*wave(53*t)*hit,0},aim,.56+.065f*decide,-.049f*hit);
 lamp({-.37,1.34,1.52},0xffaf3d,.58f-.42f*anger+.32f*decide,3);
 lamp({.95,2.18,1.1},0xff1548,.37f+anger*.69f+hold,3);
 evil();hall();
 F fear=t<58.85?ramp(50.51,51.44)*(1-ramp(52.02,53.15)):0;
 F no=talk(58.85,61.93);
 F yaw=turn+.3f*no*wave((t-59.07)*7)+.17f*ramp(67.37,69.4)-.35f*(1-anger);
 F look=.25f*wave(1.32*t)*no+.145f*wave(t*2.3f)*shout;
 F nod=.135f+fear*.17f-.235f*anger+.16f*hit+.17f*clamp(.5f*decide+wave(t*2.1f)*hold,0.f,1.f)-.07f*cry+.06f*wave(7*t)*shout;
 F sad=1-anger,clench=ramp(71.77,72.46)*(1-ramp(72.56,73.44));
 hero(world.at({0,0,0},yaw,lean),6,look,nod,1.18f+.23f*anger-.53f*no,
   .19f+.66f*no+anger*(1.39f+.3f*hold)-hit*1.32f-.85f*decide,0,1,sad,true,.98f*anger-.21f*decide,max(fear,clench));
 if(t>67)for(int i=0;i<63;i++){
  F a=3.4f*rng(i)+t*(.47f+anger*.51f);
  V s={rng(i+52)*6-3,fmodf(a,3.4),.7f-rng(i+21)*3.7f};
  halo(s,.076,0xff6528,anger*1.18,.2);
 }
}
void bargain(){
 fade=ramp(45.79,46.23);
 if(t<50.37||(t>=53.45&&t<58.9)||(t>=62.22&&t<64.9)){
  glassScene();
  if(t>64.54)flash=124*ramp(64.54,64.91);
 }else if(t>=64.9&&t<66.93){
  // A short, cold replay of the bell that Orin has heard for years.
  F now=t;t=33.37f+(now-64.9f)*.88f;
  view(go({2.7,1.64,2.41},{3.53,1.37,1.67},33.37,35.17),{4.05,1.58,0},.56,.056);
  frost();river(true,1);bridge(34.81);
  hero(world.at({4.16,0,0},-.73),7,.22,.09,1.42+.57f*wave(7*t),1.9,0,1,1,true);
  snow(980,0xb1eaff,2.58);
  flash=128*(1-ramp(33.36,33.72))+89*ramp(34.91,35.14);t=now;
 }else if(t<75.07)angry();
 else{
  // The brass outer ring curls into a crown. Eight memories drain away.
  F release=ramp(75.25,76.92);
  view(go({-1.84,1.19,2.46},{.89,1.03,2.51},75.07,77.5),{0,1.44,.13},.57);
  lamp({0,1.66,1.26},0xff6611,.96,3);evil();hall();
  F strike=ramp(75.73,76.2);
  hero(world.at({0,0,0},.17),6,.03,.17f-.35f*strike,1.51+strike*.93f,1.46+strike*.76f,0,1,0,false,1);
  V pt={-.4f+release*.4f,1.03f+.92f*release,.88};
  if(release<.98)lantern(world.at(pt,3*release,0,0,1-release));
  for(int i=0;i<8;i++){
   F a=PI*i/4+release*2;
   V star=pt+V{cosf(a),sinf(a)*.7f,-.17f}*(2.52f*(1-release));
   halo(star,.48,gems[i],1.51,.4);
   if(release<.99)rod(world,star,pt,.007+release*.011,gems[i],1);
  }
  if(release>.58)crown(world.at(pt+V{0,-.39,0},6*t,0,0,(release-.58f)*1.47f));
  if(t>76.08)burst(pt,ramp(76.08,77.35),2.1,0xff9d20);
  flash=164*ramp(77.13,77.5);
 }
}


// Return to the ruined crossing. The camera stays on the same side of
// the river, so the direction of the rescue is clear across the edit.
void rescue(){
 F build=ramp(104.66,107.44);
 if(t<104.16)
  view(go({3.24,1.62,2.24},{3.83,1.71,1.69},101.52,104.16),{5.45,1.467,-.81},.533);
 else if(t<105.59)
  view(go({-1.98,1.83,5.02},{-2.82,1.46,3.26},104.16,105.59),{-4.56,1.17,-.12},.48);
 else if(t<112.53)
  view(go({-1.2,5.91,10.3},{1.56,4.52,9.54},105.59,112.29),{.05,.19,-.75},.57,-.014*wave(t));
 else view(go({5.91,1.58,4.45},{5.72,1.32,3.72},112.53,114.34),{5.48,1.04,0},.55);
 F cast=ramp(104.43,105.47);
 lamp({-4.12,.67,.24},0x45ddff,.91f*cast,4.3);
 lamp({5.5,2.19,.41},0xffb33e,.46,4.6);
 palette(0x150f42,0xe66d82,0x505db4,.018,{-1,1,-.32},{.53,.56,.85},{.61,.48,.56});
 nightSky({-13,17,-71},7,0xffd4bd);distant(false);
 river(true,.82);
 for(int d:{-1,1}){
  for(int b=-8;b<=5;b++)for(int k=0;k<8;k++){
   box(world,{d*(4.94f+k*2),-1.48,b*2.f},{2.013,2.83,2.01},0x35416b);
   box(world,{d*(4.94f+k*2),-.23f,b*2.f},{2.013,.417,2.015},k%2?0x679b44:0x79ad47);
  }
  for(int j=-10;j<=9;j++){
   F side=d*(4.64f+rng(j)*.19f);
   box(world,{side,-1.3,j*1.2f},{1.31,2.34,1.22},j%2?0x9e5760:0x705064);
   box(world,{side,-.136f,j*1.2f},{1.45,.25f,1.22},0x80b65f);
   if(abs(j)>1){
    if(j%3==0&&j!=3)pine(world.at({side+d*1.3f,-.08,j*1.2f},j,0,0,.77),false);
    for(int i=0;i<4;i++)ball(world,{side+d*rng(i+j),.034f,j*1.2f+.5f*rng(i-j)},{.145,.075,.117},i%2?0xfda342:0xccec66,.25,6);
   }
  }
  for(int m=0;m<8;m++)box(world,{(4.92f+2*m)*d,.004f,0},{2.01,.032,2.34},0xc88858);
  for(int j=0;j<3;j++)box(world,{d*(4.04f+.31f*j),.053,0},{.29,.09,2.36},plum);
  for(int m:{-1,1}){
   box(world,{d*4.09f,.41,m*1.22f},{.214,1.11,.214},plum);
   if(d>0&&m>0)lantern(world.at({d*4.09f,1.12,m*1.22f},0,0,0,.52));
  }
 }
 // Bell at the village gate. It rings twice only when the last child is safe.
 box(world,{7.41,1.19,.18},{.16,2.4,.18},plum);
 box(world,{7.115,2.27,.18},{.85,.15,.18},plum);
 F swing=0;
 for(F chime:{112.55f,113.44f})if(t>chime)swing+=.79f*wave((t-chime)*11)*expf(-3*(t-chime));
 Pose bell=world.at({6.87,2.22,.18},0,0,swing);
 rod(bell,{},{0,-.22,0},.04,plum);
 cone(bell,{0,-.49,0},.255,.117,.32,gold,11,.33);
 cone(bell,{0,-.5,0},.291,.3,.06,gold,12,.2);
 ball(bell,{0,-.51,0},{.074,.091,.074},plum);
 for(int j=0;j<4;j++){
  house(world.at({6.1f+j*2.62f,0,-2.92f},-.27,0,0,1.16),j,true);
  pine(world.at({-6.04f-j*1.61f,0,-4.38f},0,0,0,1.44),false);
 }
 // Each slab overlaps its neighbour. Both end slabs rest on the surviving
 // abutments. A bright seam and facets travel ahead of the runners.
 for(int j=0;j<23;j++){
  F x=-4.18f+j*.38f,u=ramp(105.06f+.086f*j,105.52f+.086f*j);
  if(u<=0)continue;
  F y=-1.97f+1.86f*u;
  box(world,{x,y,0},{.4,.38,2.27},j%2?0x4dbdd6:0x5acfe5,.10);
  box(world,{x,y+.191f,0},{.34,.013,2.135},0x6ad7fa,.1);
  if(j%3==0)rod(world,{x-.08f,y+.214f,-.76},{x+.31f,y+.214f,.45},.014,0xe8ffff,.61);
  for(int d:{-1,1}){
   box(world,{x,y-.08f,d*1.145f},{.4,.31,.09},0x1498ce,.27);
   cone(world,{x,y+.086f,d*1.093f},.207,0,.189f+.34f*rng(j+11*d),0x96eaff,5,.62);
   if(j%2==0)cone(world,{x,y-.79f*rng(j+314)-.21f,d*1.016f},0,.165,.79f*rng(j+314)+.13f,0x52cfef,5,.42);
   if(u<1)halo({x,y+.4f,d*.83f},1.06,0x69faff,1.4);
  }
 }
 V spark={-4.31f+8.64f*build,.49f+.38f*wave(3.14f*build),.18};
 if(build<1){
  halo(spark,1.24,0x65faff,1.5,.48);
  burst(spark,.43f+.2f*wave(t*4),1.22,0xdfffff);
 }
 // Frost casts from firm ground. Ember waves the three travellers home.
 hero(world.at({-4.77,.06,-.79},.93),1,.11,-.10f+.35f*cast,.41f+1.69f*cast,.72+1.54f*cast,0,0,0,false,.31);
 hero(world.at({5.51,.055,-.84},-.71f+.61f*ramp(111.84,113)),0,.09*wave(t*4),.14*wave(t*4),.24f,1.37f+.53f*wave(t*8),0,talk(107.12,109.44)+talk(101.62,104.15),-.42);
 for(int j=0;j<3;j++){
  F walk=sat((t-107.03f-j*.53f)/4.13f);
  F front=-5.46f+11.09f*walk+.88f*ramp(111.04+j*.54,111.38+j*.52)*(1-j)-j*.81f*(1-ramp(107+j*.53,108.61+j*.53));
  F safe=ramp(111.09f+j*.54f,111.94f+j*.54f);
  F z=.121f+.29f*wave(j*1.48f)+safe*(j==1?.55f:-.093f);
  hero(world.at({front,.102,z},1.38f-safe*1.49f,0,0,.61f+.09f*(j==0)),9+j,.03f,-.104,.26f+safe*1.72f,.41f,walk>0&&walk<1?.91:0,0,1-safe*1.65f);
 }
 if(t>=112.53){
  for(int j=0;j<24;j++){
   F f=wave(t*2+j);
   halo({4.7f+2*rng(j),.917f+1.14f*f,rng(j+22)},.053,0xffd746,.98,.066);
  }
 }
 snow(255,0x9aeef4,1.1);flash=78*ramp(114.06,114.34);
}

void plot(){
 lights.clear();flash=0;fade=ramp(0,.8)*(1-ramp(125.6,127.97));
 // Existing scene animations run on local time. Facial performance uses
 // the actual soundtrack time, including pauses and the memory replay.
 if(clockTime>=114.34f)t-=29;
 else if(clockTime>=101.52f){rescue();finish();return;}
 else if(clockTime>=77.5f)t-=23;
 else if(clockTime>=45.79f){bargain();finish();return;}
 else if(clockTime>=35.4f)t-=2.5f;
 else if(clockTime>=32.9f){orderToCut();finish();return;}
 F move=wave(t*1.6),w;
 if(t<5.97){
  view(go({-3,2.26,5.8},{1.8,1.65,3.2},0,6),go({1,3.77,-8},{-1,5.05,-9},0,6),.614);
  dusk();river(false,1);island();arch(7.13,0,1);dock();
  boat(world.at({-6+t*1.73f,.05f*move-.21f,-5.3f},.11,.06*move,.061*move,.92));
  hero(world.at({-.84,0,.1},2.78),0,.38,-.23,.21,1+.92f*ramp(0,3),0,0,-.47);
  hero(world.at({.88,0,.14},3.62),1,-.23,-.21,.43);
 }else if(t<10.23){
  view(go({.98,1.49,3.49},{-.36,1.8,3.32},6,10.3),{0,1.62,0},.573);
  lamp({0,1,1.47},0xffc277,.236,3);dusk();river(false,1);island();dock();
  hero(world.at({-.936,0,0},.651),0,-.13f*ramp(7,8.7),-.24+.23*ramp(6,7),.51f+.81f*ramp(6.46,7.71),.12,0,1,-.75);
  hero(world.at({.92,0,0},-.499),1,.21*move,-.22f*ramp(6.7,8),.57,.63+1.68f*ramp(7.9,8.6),0,0,-.25);
 }else if(t<15.32){
  view(go({-7,6,8},{6,9,5},10,15.4),{0,4.84,-14},.612);
  dusk();river(false,1);island();arch(7.13,0,1.17);boat(world.at({t*.84f-9,.05f*move-.27f,-6}));
  for(int i=0;i<36;i++){
   F a=i*.17452f,ang=a+.061f*t;V end={15*wave(ang),.26f+6.f*abs(wave(ang*.5f)),14*cosf(ang)-14};
   halo(end,.56f,0x47ffe7,.94);
   rod(world,end,{15*wave(ang+.17452f),.26f+6.f*abs(wave((ang+.17452f)*.5f)),14*cosf(ang+.17452f)-14},.034,0x65ffff,1.4);
  }
  fade*=1-ramp(14.46,15.24);
 }else if(t<20.98){
  fade=ramp(15.36,16.14);
  view(go({-8,3.3,6.1},{-3.14,1.54,3.18},15.34,20.98),{-4.56,1.09,0},.645);
  lamp({-4.1,1,1.2},0xffa938,.78,3.4);frost();river(true,1);bridge(100);
  hero(world.at({-4.65,0,0},1.1),6,.29*move,-.17,.89,.19,0,0,-.65,true);snow();
 }else if(t<29){
  bool answer=t>25.13;view(answer?V{-.8f-.24f*move,1.69,2.22}:go({.49,1.3,2.41},{1.17,1.44,2.06},21,25),answer?V{-.92,1.59,0}:V{.78,1.59,0},.48);
  lamp({0,1.54,.97},0xffb642,.88,2.62);frost();river(true,1);bridge(100);
  hero(world.at({-1,0,0},.58),6,-.34,.12f*wave(t*5)*talk(25,28),.89,.8,0,talk(25.3,28),-.5,true);
  hero(world.at({.78,0,.07},-.55),7,.16,.06*move,1.62+.24f*wave(t*6),.44,0,talk(21.1,24),-.65);
  Pose bell=world.at({.19,1.32f+.085f*wave(t*6),.69},0,.4*wave(6*t),.12*move);
  cone(bell,{0,-.18,0},.193,.094,.208,gold,11,.24);ball(bell,{0,-.021,0},{.097,.131,.099},gold,.16);
  snow();fade*=1-ramp(28.13,29);
 }else if(t<37.47){
  fade=ramp(29,29.55);w=ramp(29,37);
  bool close=t>32.9&&t<35.46;
  view(close?V{2.39f+move*.24f,1.67,2.48}:go({1.34,3.6,10.1},{-2.02,5.4,9},29,37.45),close?V{4.04,1.43,0}:V{0,.27,0},close?.54f:.685f,.047*move);
  frost();river(true,1);bridge(34.81);
  hero(world.at({-4.16,0,0},1.02),6,.23,-.06,.43,1.42*ramp(33,36),0,0,.83);
  if(t<33)for(int j=0;j<3;j++)hero(world.at({2.63f-1.87f*(t-29)-1.68f*j,0,.6f},-1.45,0,0,.61f+.09f*(j!=0)),9+j,0,0,.4,.5,1,0,.75);
  hero(world.at({4.16,0,0},-.73),7,.22,.09,1.42+.57f*wave(7*t),1.9,0,talk(33.3,35.3),1,true);
  for(int i=0;i<7;i++)beast(world.at({9.f-.44f*(t-29)+i*.82f,0,.26f+(i%2)*.84f},-1.39),i);
  snow(880,0xffdfc9,2.34);if(t>34.8)burst({0,0,0},sat((t-34.8)/2),4,0xff9321);
  flash=211*(1-ramp(34.81,35.27))*ramp(34.63,34.82);
 }else if(t<43.29){
  view(go({-1.74,1.21,2.11},{-3.94,1.63,1.54},37.47,43.32),{-4.14,1.682,0},.547);
  lamp({-3.6,.9,1.32},0xff8849,.51,2.54);frost();river(true,1);bridge(34.81);
  hero(world.at({-4.16,0,0},.43),6,.29f*(1-ramp(38,42)),.26f*ramp(39,42),.44,1.48f-ramp(38.67,41),0,talk(37.5,38.85),1,true);
  snow(690);fade*=1-ramp(42.18,43.25);
 }
 else if(t<59.65){
  w=ramp(55,58.96);flash=164*(1-ramp(54.5,54.76));
  view(go({-1.4,2.55,5.72},{.76,1.24,3.79},54.5,59.67),{0,1.91,0},.55,.06*move);
  evil();hall();portal(world.at({0,1.81,-2.5}),.37+2.34f*w);
  hero(world.at({0,.23f*w,.04},-.39f+.68f*w),t<56.74?6:8,0,-.22f*w,1.39f+.71f*(1-w),1.37f+.93f*(1-w),0,0,0,false,.8);
  if(t<56.74)crown(world.at({0,2.43f+.67f*wave((t-54.5f)*1.56f)-ramp(55.85,56.74)*.26f,0},6*t));
  burst({0,2,0},w,2.53,0xff3acc);flash+=209*ramp(56.46,56.74)*(1-ramp(56.81,57.22));fade*=1-ramp(58.99,59.62);
 }else if(t<64.66){
  fade=ramp(59.65,60.32);
  view(go({.85,1.12,2.85},{-.62,1.53,1.84},59.7,65),{0,1.82,0},.62);
  evil();hall();hero(world.at({},.08*move),8,.19*move,.26f-.39f*ramp(61,63),1.27,.33);
  for(int i=0;i<17;i++)halo({rng(i)*6-3,fmodf(.52*t+3*rng(i+10),3.16),1.02f*rng(i+23)},.04,0xf54b3b,1,.4);
 }else if(t<69.16){
  view(go({-3.6,2.25,5.86},{1.4,1.6,4.47},64.6,69.16),{0,4.42,-6},.49,.12*move);
  evil();river(false,1);island();dock();hero(world.at({0,.36,0},3.141),8,0,-.32,1.28+ramp(65,66),1.41+ramp(65,66));
  arch(7,65.44,1.35);if(t>66.47)burst({0,2,-2},ramp(66.47,68.61),5,0xe050ff);
  flash=161*ramp(68.41,68.84)*(1-ramp(68.87,69.15));
 }else if(t<73.39){
  view(go({-8.6,7.36,7.9},{5.14,3.15,1},69,73.4),{1,2.14,-14},.545);
  evil();river(false,1-ramp(69.46,71));island(1-ramp(69.33,70.37));
  for(int i=0;i<8;i++){
   V q={-8.7f+2.52f*i,.073,-10.1f+.76f*wave(i)};
   F v=ramp(69.24+i*.22,70.65+i*.22);beast(world.at(q,.1,0,0,1.56f),i);
   gem(world.at(q+V{0,6.28f-4.87f*v,.9f},t+i,0,0,1.12f-v*.78f),gems[i]);
   if(v>.75f)halo(q+V{0,1.45,1},1.1,gems[i],.94);
  }
 }else if(t<78.52){
  w=ramp(73.39,78.54);
  view({1.75f-2.27f*w,.61f+.28f*w,2.1f+2*w},{0,1.27,-3.14},.538,.026f*wave(t*15));
  evil();hall();portal(world.at({0,1.65,-5.3}),2.61);
  for(int j=0;j<4;j++)for(int i=0;i<5;i++){
   F z=-5+(t-73.47f)*2-j*2.4f-.17f*abs(i-2);
   if(z<-5.4||z>cam.z+.83f)continue;
   beast(world.at({(i-2)*1.4f+.18f*wave(j+3*t),0,z},.13f*move,0,0,i==2?1.19f:.86f),i+j);
  }
 }else if(t<92.08){
  view(go({-2.12,1.85,3.64},{.293,2.20,8.09},85.33,89.26),go({-.62,1.53,.1},{.051,1.071,.1},85.33,88.53),.567);
  flash=119*(1-ramp(85.34,85.83));dusk();river(false,.87);island(.31);dock(true);
  int order[]={5,3,0,1,2,4};
  for(int i=0;i<6;i++){
   // A short staggered entrance. The outer pairs come to rest behind
   // Ember and Frost, with a clear line of sight to each face.
   int id=order[i];
   F x=(i-2.5f)*1.797f, delay=abs(x)*.158f;
   F join=ramp(85.4f+delay,88.68f+delay);
   F z=.816f-.106f*abs(x)-(1-join)*.54f*abs(x);
   if(id==crew::Ranger||id==crew::Venom)z+=.431f*join;
   F stride=sin(join*PI)*min(.88f,.237f*abs(x));
   F ready=ramp(87.14f+delay,88.33f+delay);
   F left=id==crew::Ember?.41f+1.02f*ramp(86.99,87.77):
      id==crew::Volt||id==crew::Venom?.86f+.31f*ready:.26f;
   F right=id==crew::Frost||id==crew::Ranger||id==crew::Boom?.67f+.52f*ready:.35f;
   F look=.078f*wave(t*1.9f+i)+.052f*x*(1-ready);
   F nod=.045f*wave(t*3.7f+i)+.116f*wave(PI*ready);
   if(id==crew::Ember)nod+=.105f*wave(PI*ramp(89.77,90.69));
   if(id==crew::Venom)left+=.30f*ramp(89,89.84);
   if(id==crew::Ranger)right+=.26f*ramp(89.63,90.3);
   if(id==crew::Volt)left-=.25f*ramp(88.8,89.63);
   F scale[]={1,.97,1.025,.935,1,.953};
   // Ground contact and a short shadow away from the sunset.
   box(world,{x+.129f,-.005,z-.093f},{1.19,.013,.69},0x66343c);
   box(world,{x,-.004,z},{.94,.015,.516},0x442234);
   hero(world.at({x,0,z},-.058f*x,0,0,scale[id]),id,look,nod,left,right,stride,id==0?talk(85.33,91.98):0);
  }
 }else{
  view(go({-4.81,1.43,.23},{3.4,6,1.93},92,98.4),{1,4,-16},.62);
  evil();river(false,.29);island(1,true);snow(516,0xff6249);
  for(int i=0;i<8;i++)halo({-5.f+i*1.65f,2.52f+3*wave(i*.45f),-9.32},.581,gems[i],1.32,.27);
 }
 finish();
}
int main(int argc,char**argv){
 if(argc<3)return 1;
 for(int i=atoi(argv[1]);i<atoi(argv[2]);i++){clockTime=t=i/24.f;plot();}
}
