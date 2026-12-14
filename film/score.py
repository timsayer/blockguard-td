"""Original themes, foley and mix. Receives rendered mono 24kHz dialogue."""
import numpy as np, wave,os
from pathlib import Path
R=24000
score=np.zeros(R*99)
rng=np.random.default_rng(404)
voice=np.load(Path(os.environ['KOKORO_DIR'])/'out/voices.npy')
def add(t,a):
 start=int(t*R)
 score[start:start+len(a)]+=a[:len(score)-start]
def ring(t,f,g,d=4):
 x=np.arange(int(R*d))/R
 a=sum(np.sin(np.pi*2*f*b*x)*v*np.exp(-x*(1+i*.36)*4/d) for i,(b,v) in enumerate([(1,.61),(2.006,.26),(2.74,.21),(4.11,.158),(5.32,.084),(6.23,.044)]))
 add(t,a*g*np.minimum(1,x*110))
def string(t,n,d,g):
 x=np.arange(int(R*d))/R
 freq=440*2**((n-69)/12)
 phase=x*freq*2*np.pi+.078*np.sin(31*x)
 bow=sum(np.sin((1+r*.0021)*phase*i)*v for r in [-1,0,1] for i,v in [(1,.32),(2,.12),(3,.052),(4,.024),(5,.018),(7,.014)])
 add(t,g*bow*np.minimum(1,x*2.72)*np.minimum(1,(d-x)*2.13))
def drum(t,g,d=.8):
 x=np.arange(int(R*d))/R
 add(t,g*np.sin(2*np.pi*(47*x-2.3*np.exp(-40*x)))*np.exp(-6*x/d)*np.minimum(1,x*175))
def wind(t,d,g,width=52):
 x=np.arange(int(R*d))/R
 s=rng.normal(size=len(x)).cumsum()
 a=s[width:]-s[:-width]
 add(t,g*a/np.sqrt(width)*np.sin(x[:-width]/d*np.pi)**1.6)
for at,notes in [(0,[38,45,57,65]),(4,[34,41,53,62]),(8,[41,48,57,60]),(12,[36,43,55,64]),(16,[38,45,53,64]),(20,[34,41,57,62]),(24,[41,48,57,64]),(28,[33,40,49,58]),(31,[34,41,46,57]),(34,[33,40,46,52]),(39,[38,45,53,57]),(43,[36,42,51,57]),(48,[33,40,46,53]),(53,[29,36,44,47]),(57,[26,33,41,45]),(61,[29,36,42,48]),(65,[26,38,45,53]),(69,[34,41,50,57]),(73,[33,40,46,49]),(77,[31,38,50,58]),(81,[34,41,53,62]),(85,[38,45,57,65]),(89,[34,41,53,62]),(93,[36,43,55,64]),(96,[38,45,50,57,65])]:
 for i,n in enumerate(notes):
  string(at+i*.056,n,4.46 if at not in (34,31) else 2.5,.056 if i<2 else .032)
 if at>=65:
  for k in range(8):string(at+.5*k,notes[k%3]+12,.41,.043)
for t0,notes in [(0,[74,77,81,79,77,72,74,69]),(8,[69,72,77,81,79,76,72,69]),(39,[74,77,81,79]),(84,[74,77,81,79,77,72,74,69,72,77,79,81,86])]:
 for i,n in enumerate(notes):ring(t0+i*.88,440*2**((n-69)/12),.072,2.15)
for t0 in [15,21.87,22.92,34.16,59.72,96.01]:ring(t0,260 if t0 in [15,34.16,59.72] else 519,.38,5.2)
for t0 in [28.89,30,31.5,32.61,34.82,43.39,46.42,54.55,56.72,58,65.1,68.89,73.36,78.52,81.15,84.98,92.08,96.02]:drum(t0,.42,1.83)
for t0 in np.arange(65,85,.5):drum(t0,.18,1)
for t0 in np.arange(74,78.4,.23):wind(t0,.18,.08,118)
wind(15,23,.036,133);wind(28,8,.07,203);wind(34,4,.153,73);wind(43,14,.054,207);wind(63,6,.096,81);wind(74,11,.047,98)
for i in range(29):wind(34.8+i*.051,.127,.115,14+i*6)
for i in range(8):
 ring(65.44+i*.24,1235*2**(-i*.25),.154,1.32)
 ring(81.17+i*.186,620*2**(i*.15),.116,1.64)
for delay,g in [(.126,.186),(.318,.126),(.485,.096)]:
 n=int(R*delay);score[n:]+=score[:-n]*g
score*=np.minimum(1,np.arange(len(score))[::-1]/(R*1.81))
def write(dest,a):
 with wave.open(dest,'wb') as w:
  w.setparams((1,2,R,0,'NONE',''));w.writeframes((np.tanh(a)*32000).astype('<i2').tobytes())
write('/tmp/score21.wav',score*.79)
write('/tmp/mix21.wav',voice*1.49+score*.65)
