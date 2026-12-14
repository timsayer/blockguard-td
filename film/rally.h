// Ember recognises the Captain, gestures back to the town, then turns
// forward. Frost and Volt answer "All of us" with two beats on the dock.
void rally(){
 t=clockTime-121.34f;
 F retreat=ramp(1.16,4.67),last=ramp(7.24,9.55);
 F camera=retreat;
 view(lerp({-1.51,1.54,3.39},{.18,2.06,8.27},camera)+V{.17f*last,0,.93f*last},
      lerp({-.825,1.54,.08},{.044,1.096,.032},retreat),.562f);
 flash=92*(1-ramp(0,.32));
 dusk();river(false,.87);island(.31);dock(true);
 int order[]={crew::Venom,crew::Volt,crew::Ember,crew::Frost,crew::Boom,crew::Ranger};
 for(int i=0;i<6;i++){
  int id=order[i];
  F x=(i-2.5f)*1.797f,z=.816f-.106f*abs(x);
  if(id==crew::Ranger||id==crew::Venom)z+=.431f;
  z+=crew::travel(id)-.31f*(id==crew::Ember?6:10);
  F gaze=-.058f*x*(1-ramp(4.5f+.11f*i,5.46f+.083f*i));
  F yaw=-.052f*x,look=gaze+.074f*wave(2.16f*t+i),nod=.043f*wave(t*4+i);
  F left=.49f,right=.34f;
  F answer=ramp(5.59f+.061f*i,6.42f+.084f*i);
  F salute=ramp(6.26f+.077f*i,7.09f+.076f*i);
  F push=ramp(8.14f+.074f*i,8.85f+.079f*i);
  F emphasis=wave(PI*answer)+.62f*wave(PI*push);
  nod+=.234f*emphasis;
  switch(id){
  case crew::Ember:{
   F point=ramp(1.9,2.92)*(1-ramp(3.67,4.72));
   F waveHello=ramp(.23,.77)*(1-ramp(1.54,2.2));
   F call=wave(PI*ramp(4.37,5.77));
   yaw+=point*1.04f;
   look=.42f*point-.18f*waveHello;
   nod+=.124f*wave(PI*ramp(.3,1.5))-.14f*point;
   left=.99f+.55f*call+1.82f*salute-.84f*ramp(7.85,8.52)+.81f*push;
   right=.42f+2.46f*waveHello+.32f*waveHello*wave(12*t)+1.69f*point+1.06f*call+1.18f*answer;
   break;
  }
  case crew::Frost:case crew::Volt:{
   F at=crew::strikeTime(id);
   F high=ramp(at-.88f,at-.21f)*(1-ramp(at-.19f,at));
   F lift=1.03f+high*1.62f-crew::planted(id)*.248f+push*.83f;
   nod+=.159f*wave(PI*ramp(at-.07f,at+.41f));
   if(id==crew::Frost){right=lift;left+=1.29f*salute;}
   else{left=lift;right+=1.17f*salute;}
   break;
  }
  case crew::Venom:
   left=.91f+1.63f*answer+.25f*wave(6*t)*salute;
   right+=1.31f*push;break;
  case crew::Ranger:
   right=.91f+1.93f*salute+.13f*wave(t*4);
   left+=1.03f*push;break;
  case crew::Boom:
   right=.86f+.29f*wave(t*4)+1.15f*salute-.61f*push;
   left+=2.12f*answer-.96f*salute+1.12f*push;break;
  }
  const F scale[]={1,.97,1.025,.935,1,.953};
  box(world,{x+.129f,-.005,z-.093f},{1.19,.013,.69},0x66343c);
  box(world,{x,-.004,z},{.94,.015,.516},0x442234);
  F step=abs(wave(PI*crew::pace(id)));
  F emotion=id==crew::Ember?-.85f+1.37f*ramp(1.51,2.29)-.74f*ramp(4,5)+.95f*salute:.28f;
  hero(world.at({x,0,z},yaw,0,0,scale[id]),id,look,nod,left,right,.66f*step,id==crew::Ember,emotion);
 }
}
