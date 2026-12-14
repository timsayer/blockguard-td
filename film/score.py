"""Original themes, foley and mix. Receives rendered mono 24kHz dialogue."""
from scipy import signal, ndimage
import numpy as np, wave,os
from pathlib import Path
R=24000
score=np.zeros(R*152)
# Keep timings relative to the previous edition for the recurring themes.
# New sound effects use the final 152-second timeline directly.
absolute=False
def film_time(t):
 if absolute:return t
 return t+(14 if t>=82.61 else 8 if t>=77.5 else 6 if t>=35.4 else 5 if t>=14.8 else 0)
rng=np.random.default_rng(404)
voice=np.load(Path(os.environ['KOKORO_DIR'])/'out/voices.npy')
def add(t,a):
 start=int(film_time(t)*R)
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
# Let Orin finish his question before the room falls silent. The pulse
# comes back with the memories, followed by the village's answer.
def chord(at,notes,d=4.36,amt=1):
 for i,n in enumerate(notes):
  string(at+i*.056,n, d,amt*(.046 if i<2 else .027))
def steps(t,n,dt,g):
 for j in range(n):
  when=t+dt*j
  drum(when,g*(.7+.21*(j%2)),.23)
  wind(when,.09,g*.48,21)
def swell(t,d,f0,f1,g):
 x=np.arange(int(R*d))/R
 add(t,g*np.sin(np.pi*x/d)**2*np.sin(np.pi*2*(f0*x+(f1-f0)*.5/d*x*x)))
def melody(at,seq,period=.88,g=.058):
 for j,n in enumerate(seq):ring(at+period*j,440*2**((n-69)/12),g,2.34)
for at,notes in [(0,[38,45,57,65]),(4,[34,41,53,62]),(8,[41,48,57,60]),(12,[36,43,55,64]),(16,[38,45,53,64]),(20,[34,41,57,62]),(24,[41,48,57,64]),
 (28,[33,40,49,58]),(31,[34,41,46,57]),(34,[33,40,46,52]),(40,[38,45,53,57]),
 (45.65,[36,42,51,57]),(49.4,[33,40,46,53]),(53.32,[29,36,44,47]),(57.3,[26,33,41,45]),(61.6,[29,36,42,48]),(65.34,[26,38,45,53]),
 (68.55,[33,40,46,52]),(75.2,[26,33,46,52]),(79,[29,36,44,47]),(82.64,[33,45,52,56]),(86,[26,33,41,45]),(90,[29,36,42,48]),(94,[26,38,45,53]),
 (98,[29,36,41,48]),(102,[34,41,50,57]),(106,[33,40,46,49]),(110,[31,38,50,58]),(114,[34,41,53,62]),(118,[38,45,57,65]),
 (122,[34,41,53,62]),(126,[36,43,55,64]),(129,[33,40,49,57]),(133,[38,45,50,57,65])]:
 chord(at,notes,3.05 if at in (68.55,31,34) else 4.6)
 if 90<=at<=115 or at in (31,34,68.55):
  for k in range(6 if at in (31,34,68.55) else 8):string(at+.5*k,notes[k%3]+12,.41,.033)
melody(0,[74,77,81,79,77,72,74,69])
melody(8,[69,72,77,81,79,76,72,69])
melody(40,[74,77,81,79],1.16,.043)
melody(47,[74,77,81,79],.63,.035)
melody(115,[74,77,81,79],.68,.048)
melody(121,[74,77,81,79,77,72,74,69,72,77,79,81,81,85,86,93])
# The same brass bell by the old crossing, in the memory and at home.
for at in [22.28,23.28,35.59,65.01,119.55,120.44]:
 ring(at,521,.213,2.85);ring(at,260,.104,3.3)
for at in [14.84,45.7,82.62,85.67,135.08]:ring(at,260,.18,4)
for at in [28.89,30,31.5,32.61,34.82,45.66,48.66,53.4,59,62.22,64.96,66.95,68.52,70.08,75.14,76.44,77.55,79.74,81.5,90.77,94.92,103.39,108.52,111.16,114.36,121.34,128.1,131.1,135.06]:drum(at,.32,1.47)
for at in np.arange(91,114,.5):drum(at,.148,1)
for at in [57.68,58.04,60.3,60.66,62.02,62.38,67.35,67.71,69.41,69.77,72.59,72.95]:drum(at,.129,.74)
wind(0,15,.014,186);wind(15,25,.03,133);wind(28,9,.061,203)
steps(29,20,.208,.112)
# A dry crack, falling boards, then running feet through the smoke.
absolute=True
wind(40.23,1.83,.132,73)
wind(40.31,.12,.237,5)
drum(40.4,.31,1.38)
for i in range(29):wind(40.37+i*.051,.127,.105,14+i*6)
for i in range(8):
 at=40.4+i*.126
 ring(at,226-i*13,.115,.186)
 drum(at,.104,.32)
wind(41.38,1.27,.076,34)
steps(41.04,10,.219,.124)
absolute=False
wind(46,15,.032,207);wind(61.2,5.4,.026,87);wind(67.1,5.2,.043,101)
wind(75.1,5.78,.069,75);wind(90,6,.09,81);wind(103,9,.041,98)
swell(47.91,1.12,130,53,.114);swell(64.51,.73,159,73,.124)
swell(67.15,1.41,59,111,.088);swell(75.4,2.05,72,201,.132)
for i in range(8):
 ring(91.44+i*.24,1235*2**(-i*.25),.135,1.32)
for at in np.arange(103.75,108.39,.231):wind(at,.17,.075,112)
# Ice locks from one bank to the other, then the wooden landing.
wind(111.5,3.11,.057,36)
for i in range(23):
 at=112.09+.086*i
 ring(at,610*2**((i%7+i//7*4)/12),.067,.74)
 wind(at,.14,.029,9);drum(at,.085,.25)
for j in range(3):steps(114.1+j*.534,16,.257,.086-j*.01)
# The hands spin through four centuries. The eight strikes follow the
# exact crystal contacts in guardians.h, with individual echoes of the theme.
wind(82.61,3.33,.058,107)
for i in range(12):
 at=82.83+i*.225
 ring(at,728 if i%2 else 445,.088,.092)
 wind(at,.08,.036,8)
for at,n in zip([96.24,97.11,98.18,98.72,99.19,100.14,100.63,101.12],[74,77,81,79,77,72,74,69]):
 swell(at-.27,.3,1056,204,.054)
 drum(at,.34,.7)
 ring(at,440*2**((n-69)/12),.139,1.1)
 wind(at,.32,.086,89)
steps(121.56,13,.307,.083)
steps(129.24,4,.363,.112)
for at,f in [(127.52,784),(127.86,1175)]:
 drum(at,.343,.73)
 ring(at,f,.16,1.5)
 wind(at,.31,.081,14)
swell(128.06,.91,128,347,.063)
absolute=True
# The same eight notes trace both shields.
for at in [11.2,92.31]:
 melody(at,[74,77,81,79,77,72,74,69],.189,.079)
 swell(at+.61,2.18,104,292,.047)
 wind(at,2.74,.036,131)
chord(15.71,[33,40,52,57],4.7,.86)
steps(15.48,7,.301,.108)
swell(17.48,.48,144,630,.087)
ring(17.78,783,.174,1.62)
ring(17.81,1046,.13,1.44)
drum(17.77,.339,1)
wind(17.69,.58,.091,27)
drum(18.85,.189,.65)
# A single tap on glass. Invert the sound as it travels up his arm.
ring(83.34,1319,.154,1.63)
ring(83.35,440,.156,1.83)
swell(83.31,2.33,187,42,.168)
chord(83.48,[28,35,43,46],2.53,.64)
wind(83.46,2.46,.061,69)
chord(90.38,[38,45,53,64],3.6)
chord(93.58,[34,41,53,62],3.27,.92)
wind(90.21,6.72,.057,212)
ring(95.1,521,.113,2.5)
swell(98.51,1.24,266,44,.157)
wind(98.35,1.51,.104,88)
for delay,g in [(.126,.125),(.318,.085),(.485,.062)]:
 n=int(R*delay);score[n:]+=score[:-n]*g
score*=np.minimum(1,np.arange(len(score))[::-1]/(R*1.81))
# Speech takes priority. Base the music gain on the surrounding syllables
# to duck before each word without the level pumping in short gaps.
active=ndimage.maximum_filter1d(abs(voice),size=int(.49*R))
duck=ndimage.uniform_filter1d(np.clip(active/.13,0,1),int(.25*R))
score=signal.sosfilt(signal.butter(2,38,fs=R,btype='highpass',output='sos'),score)
def master(x):
 peak=ndimage.maximum_filter1d(np.abs(x),size=2200)
 gain=ndimage.uniform_filter1d(np.minimum(1,.849/(peak+1e-8)),size=960)
 return x*gain
def write(dest,a):
 with wave.open(dest,'wb') as w:
  w.setparams((1,2,R,0,'NONE',''));w.writeframes((master(a)*32760).astype('<i2').tobytes())
write('/tmp/score26.wav',score*.90)
write('/tmp/mix26.wav',voice+score*(.91-.55*duck))
