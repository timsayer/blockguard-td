"""Build the voice tracks locally with Kokoro ONNX 1.0 and stock voices.
Run from the repository root with KOKORO_DIR pointing at model files.
"""
from pathlib import Path
from kokoro_onnx import Kokoro
import numpy as np, onnxruntime as rt,os,json,subprocess,hashlib
base=Path(os.environ['KOKORO_DIR'])
out=base/'out';out.mkdir(exist_ok=True)
opts=rt.SessionOptions();opts.intra_op_num_threads=3;opts.inter_op_num_threads=1
net=rt.InferenceSession(str(base/'kokoro-v1.0.int8.onnx'),sess_options=opts,providers=['CPUExecutionProvider'])
k=Kokoro.from_session(net,str(base/'voices-v1.0.bin'))
cast={'Keeper':('bf_emma',.95,1),'Ember':('bm_fable',1,1.1),'Frost':('bf_alice',1,1.04),'Nell':('bf_isabella',.99,1.1),'Orin':('bm_daniel',.95,1.02),'Kit':('bm_lewis',1,1.09),'Pip':('af_bella',1,1.03),'Shadow King':('am_onyx',.94,.85),'Reflection':('bm_george',.92,.88),'Ranger':('af_kore',1,1),'Volt':('am_puck',1.07,1.04),'Venom':('bf_lily',.99,.97),'Boom':('am_michael',1,.93),'Dream King':('am_onyx',1,.88)}
srate=24000
def line(w,t,cap=15):
 v,s,pitch=cast.get(w,('bm_george',.99,[.9,1.09,1,.95,.92,1.06][len(w)%6]))
 text=t.replace('…','... ').replace('’',"'").replace('Orin','Orrin').replace('10!','ten!').replace('25!','twenty five!').replace('°',' degrees')
 f=out/(hashlib.sha256((w+text+v+str(s)).encode()).hexdigest()+'.npy')
 if not f.exists():
  a,fs=k.create(text,voice=v,speed=s,lang='en-gb' if v[0]=='b' else 'en-us')
  idx=np.flatnonzero(np.abs(a)>.006);a=a[max(0,idx[0]-1000):idx[-1]+2400];np.save(f,a)
 a=np.load(f);a=np.interp(np.arange(0,len(a),max(len(a)/(srate*cap),pitch)),np.arange(len(a)),a)
 a*=.17/(np.mean(a*a)**.5+.0002)
 if w in ('Shadow King','Reflection','Dream King'):
  for ms,amp in [(77,.18),(168,.12),(221,.07)]:
   m=int(srate*ms/1000);a[m:]+=amp*a[:-m]
 a=np.tanh(a)*.81
 a[-240:]*=np.linspace(1,0,240)
 return a
def encode(name,a):
 subprocess.run(['ffmpeg','-loglevel','error','-y','-f','s16le','-ac','1','-ar','24000','-i','-','-b:a','56k','-codec:a','libmp3lame',name],input=(np.clip(a,-1,1)*32760).astype('<i2').tobytes(),check=True)
beats=json.loads(Path('film/cues.json').read_text())
voice=np.zeros(99*srate)
for i,(at,person,text) in enumerate(beats):
 a=line(person,text,(beats[i+1][0] if i+1<len(beats) else 98.7)-at-.22)
 voice[round(at*srate):round(at*srate)+len(a)]=a
 print(at,person,round(len(a)/srate,2))
np.save(out/'voices.npy',voice)
encode('audio/river.mp3',voice)
index={}
for label,g in json.loads(Path('film/dialogue.json').read_text()).items():
 a=np.zeros(int(.25*srate))
 for person,text in g:
  key=person+'|'+text
  if key in index:continue
  x=line(person,text)
  index[key]=[label,round(len(a)/srate,4),round(len(x)/srate,4)]
  a=np.concatenate((a,x,np.zeros(int(.33*srate))))
 print(label,round(len(a)/srate))
 encode('audio/'+label+'.mp3',a)
Path('voices.js').write_text('const VoiceIndex='+json.dumps(index,ensure_ascii=False,indent=1)+';\n')
