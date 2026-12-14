"""Build the voice tracks locally with Kokoro ONNX 1.0 and stock voices.
Run from the repository root with KOKORO_DIR pointing at model files.
"""
from pathlib import Path
import onnxruntime as rt
rt.disable_telemetry_events()
from kokoro_onnx import Kokoro
import numpy as np,os,json,subprocess,hashlib
base=Path(os.environ['KOKORO_DIR'])
out=base/'out';out.mkdir(exist_ok=True)
opts=rt.SessionOptions();opts.intra_op_num_threads=3;opts.inter_op_num_threads=1
net=rt.InferenceSession(str(base/'kokoro-v1.0.int8.onnx'),sess_options=opts,providers=['CPUExecutionProvider'])
k=Kokoro.from_session(net,str(base/'voices-v1.0.bin'))
cast={'Keeper':('bf_emma',.95,1),'Ember':('bm_fable',1,1.1),'Frost':('bf_alice',1,1.04),'Nell':('bf_isabella',.99,1.1),'Orin':('bm_daniel',.95,1.02),'Kit':('bm_lewis',1,1.09),'Pip':('af_bella',1,1.03),'Shadow King':('am_onyx',.94,.85),'Reflection':('bm_george',.92,.88),'Ranger':('af_kore',1,1),'Volt':('am_puck',1.07,1.04),'Venom':('bf_lily',.99,.97),'Boom':('am_michael',1,.93),'Dream King':('am_onyx',1,.88)}
srate=24000
def line(w,t,cap=15,unmixed=False):
 v,s,pitch=cast.get(w,('bm_george',.99,[.9,1.09,1,.95,.92,1.06][len(w)%6]))
 text=t.replace('…','... ').replace('’',"'").replace('Orin','Orrin').replace('10!','ten!').replace('25!','twenty five!').replace('°',' degrees')
 f=out/(hashlib.sha256((w+text+v+str(s)).encode()).hexdigest()+'.npy')
 if not f.exists():
  a,fs=k.create(text,voice=v,speed=s,lang='en-gb' if v[0]=='b' else 'en-us')
  idx=np.flatnonzero(np.abs(a)>.006);a=a[max(0,idx[0]-1000):idx[-1]+2400];np.save(f,a)
 a=np.load(f);a=np.interp(np.arange(0,len(a),max(len(a)/(srate*cap),pitch)),np.arange(len(a)),a)
 if unmixed:return a
 a*=.17/(np.mean(a*a)**.5+.0002)
 if w in ('Shadow King','Reflection','Dream King'):
  for ms,amp in [(77,.18),(168,.12),(221,.07)]:
   m=int(srate*ms/1000);a[m:]+=amp*a[:-m]
 a=np.tanh(a)*.81
 a[-240:]*=np.linspace(1,0,240)
 return a
def encode(name,a):
 subprocess.run(['ffmpeg','-loglevel','error','-y','-f','s16le','-ac','1','-ar','24000','-i','-','-b:a','56k','-codec:a','libmp3lame',name],input=(np.clip(a,-1,1)*32760).astype('<i2').tobytes(),check=True)
# Orin and the King share a voice. The spirit has a separate performer.
from scipy import signal,ndimage
import sys
length=152
def loudness(samples):
 # K weighting at the project sample rate. Average only active 400 ms blocks.
 f=1681.974450955533
 x=np.tan(np.pi*f/srate);h=10**(3.999843853973347/20);b=h**.4996667741545416
 q=.7071752369554196
 out=signal.lfilter([h+b*x/q+x*x,2*(x*x-h),h-b*x/q+x*x],
                    [1+x/q+x*x,2*(x*x-1),1-x/q+x*x],samples)
 x=np.tan(np.pi*38.13547087602444/srate);q=.5003270373238773
 out=signal.lfilter([1,-2,1],[1+x/q+x*x,2*(x*x-1),1-x/q+x*x],out)
 n=srate//10
 energy=np.array([np.mean(out[j:j+n*4]**2) for j in range(0,max(1,len(out)-4*n+1),n)])
 return -.691+10*np.log10(energy[energy>max(1e-7,energy.mean()*.1)].mean()+1e-10)
def level(a,target=-18.5):
 return a*10**((target-loudness(a))/20)
def performance(person,text,at,space):
 if person=='The Whisper':person='Reflection'
 # Use one British ensemble. Never send personal information to a voice API.
 speed,tone=.94,1.
 if person=='Orin':
  if at<32:tone=1.054
  elif at==57.14:speed=.85
  elif at==65.14:speed=.91
  elif at==73.68:speed,tone=.92,1.045
  elif at==76.03:speed,tone=.84,1.014
  elif at==79.6:speed,tone=.82,.97
  elif at==81.28:speed,tone=1,1.035
  else:speed=1.01
 if person=='Shadow King':speed,tone=.98,.924
 if person=='Reflection':speed,tone=1.015,.927
 if person=='Ember':
  # Recognition, warning, a quieter plea, then the rally. Same performer.
  speed,tone={135.52:(.96,1.123),137.32:(1.01,1.098),
              139.99:(.92,1.066),142.08:(1.01,1.11)}.get(at,(.97,1.08))
 if person=='Nell':speed,tone=.97,1.1
 v='bm_daniel' if person=='Shadow King' else cast[person][0]
 old=cast[person];cast[person]=(v,speed,tone)
 # The last few syllables are allowed to land before the next shot.
 if at in (41.98,45.7,71.43):
  # Let the calls carry over the river, with a lift on the name.
  cast[person]=(v,.94,1.1 if person=='Nell' else 1.026)
  a=line(person,text,space,True)
  x=np.arange(len(a))
  bend=[1.07,1.03,1.10,1.036,.974] if person=='Nell' else [1.081,1.046,1.093,1.028,.947]
  rate=np.interp(x/len(a),[0,.28,.49,.77,.97],bend)
  a=np.interp(np.cumsum(rate)-rate[0],x,a,right=0)
 elif person=='Ember' and at==135.52:
  # A breath of recognition between the call and the relieved answer.
  # The model joins the two words across punctuation in a single take.
  call,answer=text.split('! ',1)
  a=line(person,call+'!',unmixed=True)
  cast[person]=(v,.97,1.082)
  b=line(person,answer,unmixed=True)
  a=np.concatenate((a[:int(.73*srate)],b))
  a=a[:int(space*srate)]
  a[-480:]*=np.linspace(1,0,480)
 else:
  a=line(person,text,space,True)
 cast[person]=old
 # Let the last words land. Pitch rises on the call and on 'win back'
 # then settles towards the end. Only these four lines use this contour.
 if person=='Ember' and at in (135.52,137.32,139.99,142.08):
  notes={135.52:[(0,1.05),(.24,1.075),(.56,.98),(.8,.97),(1.16,1.091),(1.52,.99)],
         137.32:[(0,1),(.38,1.065),(.81,1),(1.19,1.045),(1.45,.968),(1.85,.924)],
         139.99:[(0,1),(.36,1.028),(.65,.95),(.81,1.06),(1.29,.946)],
         142.08:[(0,1),(.51,1.041),(.97,.97),(1.19,.959),(1.52,1.098),(1.91,1.023),(2.2,.931)]}
  x=np.arange(len(a))
  rate=np.interp(x/srate,*zip(*notes[at]))
  a=np.interp(np.cumsum(rate)-rate[0],x,a,right=0)
 a=signal.sosfilt(signal.butter(2,78,fs=srate,btype='highpass',output='sos'),a)
 # Slow speech levelling leaves consonants intact. A faster limiter catches peaks.
 rms=np.sqrt(np.maximum(0,ndimage.uniform_filter1d(a*a,size=5200)))
 a*=np.clip((.155/(rms+.024))**.48,.7,1.65)
 if person in ['Reflection','Shadow King'] or at in [71.43,76.03,81.28]:
  strength=.19 if person=='Reflection' or at==71.43 else .09
  clean=a.copy()
  for ms,weight in [(47,1),(112,.65),(159,.41),(203,.25)]:
   k=24*ms;a[k:]+=strength*weight*clean[:-k]
 if at==71.43:
  a=signal.sosfilt(signal.butter(2,[270,3200],btype='bandpass',fs=srate,output='sos'),a)
 if person=='Reflection':
  a=signal.sosfilt(signal.butter(2,[160,5200],btype='bandpass',fs=srate,output='sos'),a)
 target=-18.5+(.8 if at in (73.68,76.03,81.28) else -.9 if at in (57.14,71.43,79.6) else 0)
 if at in (41.98,45.7,135.52,142.08):target+=.85
 if at==139.99:target-=.59
 a=level(a,target)
 a=level(np.tanh(a*1.65),target)
 return a
beats=json.loads(Path('film/cues.json').read_text())
voice=np.zeros(length*srate)
for i,(at,person,text) in enumerate(beats):
 slot=(beats[i+1][0] if i+1<len(beats) else length-1)-at-.24
 a=performance(person,text,at,slot)
 start=round(at*srate)
 voice[start:start+len(a)]=a
 print(at,person,round(len(a)/srate,2),round(loudness(a),1),round(max(abs(a)),2))
np.save(out/'voices.npy',voice)
encode('audio/river.mp3',voice)
# Per-frame speech energy drives the jaw and cheeks on each voiced close-up.
jaw=np.clip(np.sqrt(np.mean(voice.reshape(-1,1000)**2,axis=1))/.168,0,1)
jaw=ndimage.gaussian_filter1d(jaw,.61)
Path('film/visemes.h').write_text('// Jaw opening at 24 frames per second, derived from the dialogue.\nconstexpr unsigned char jaw[]={\n'+
 '\n'.join(','.join(map(str,u))+',' for u in np.rint(255*jaw).astype(int).reshape(-1,48))+'\n};\n')

if '--film-only' in sys.argv:sys.exit(0)
opening='--opening' in sys.argv
books='--book7' in sys.argv
target_bank='book7' if books else 'captain'
index={} if not (opening or books) else {k:v for k,v in json.loads(Path('voices.js').read_text().split('=',1)[1].strip().rstrip(';')).items() if v[0]!=target_bank}
for label,g in json.loads(Path('film/dialogue.json').read_text()).items():
 if (opening or books) and label!=target_bank:continue
 a=np.zeros(int(.25*srate))
 for person,text in g:
  key=person+'|'+text
  if key in index:continue
  x=performance(person,text,0 if person=='Orin' else 160,12) if label in ('captain','book7') else line(person,text)
  index[key]=[label,round(len(a)/srate,4),round(len(x)/srate,4)]
  a=np.concatenate((a,x,np.zeros(int(.33*srate))))
 print(label,round(len(a)/srate))
 encode('audio/'+label+'.mp3',a)
Path('voices.js').write_text('const VoiceIndex='+json.dumps(index,ensure_ascii=False,indent=1)+';\n')
