from pathlib import Path
import os, sys,json,math,hashlib,re,subprocess
os.environ['OPENBLAS_NUM_THREADS']='1'
import numpy as np
from scipy.io.wavfile import read,write
from scipy.signal import butter,sosfilt,resample_poly
from scipy.ndimage import maximum_filter1d,gaussian_filter1d
from fractions import Fraction
from PIL import ImageFont
S=48000
BASE=Path(__file__).resolve().parent
W=BASE.parent
sounds=W.parent/'sound'
def db(x):return 10**(x/20)
def level(a):return 20*np.log10(np.sqrt(np.mean(a*a))+1e-10)
def take(f):
 s,a=read(f);assert s==48000
 return a.astype('f')/32768.
def raw(x):return take(next((BASE/x).glob('*.wav')))
def save(p,a):write(p,S,np.round(np.clip(a,-.999,.999)*32767).astype('int16'))
def peaks(w):return np.sqrt(np.mean(w.reshape(-1,480)**2,axis=1))
def voiceMix(a):
 v=a.mean(axis=1)
 v=sosfilt(butter(2,78,'highpass',fs=S,output='sos'),v)
 v+=.19*sosfilt(butter(2,[1300,3900],fs=S,btype='band',output='sos'),v)
 # level phrases without lifting breaths or the noise floor
 energies=peaks(v)
 ref=np.percentile(energies,85)
 gain=np.clip((ref/(1e-8+gaussian_filter1d(maximum_filter1d(energies,56),24)))**.47,.45,1.45)
 v*=np.repeat(gain,480)
 v*=db(-16-level(v))
 return v.astype('f')
def limit(mix):
 p=np.max(np.abs(mix.reshape(-1,48,2)),axis=(1,2))
 gain=gaussian_filter1d(np.minimum(1,db(-1.95)/(maximum_filter1d(p,23)+1e-8)),1.5)
 return mix*np.repeat(gain,48)[:,None]
def normmix(mix):
 w=sosfilt(butter(2,80,'highpass',fs=S,output='sos'),mix,axis=0)
 w+=.56*sosfilt(butter(1,1700,'highpass',fs=S,output='sos'),w,axis=0)
 est=level(w)+2.31
 return limit(mix*db(-14.7-est))
def review(wav):
 args=['ffmpeg','-nostats','-hide_banner','-i',str(wav),'-af','ebur128=peak=true','-f','null','-']
 p=subprocess.run(args,capture_output=True,text=True,check=True).stderr.split('Summary:')[-1]
 return [float(re.search(pat,p).group(1)) for pat in (r'I:\s+(-?[.\d]+) LUFS',r'Peak:\s+(-?[.\d]+) dBFS')]
def ass(t):
 m,s=divmod(t*100//60,6000)
 return f'0:{m:02}:{s//100:02}.{s%100:02}'
def cues(uid,beats,v,p):
 font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',68)
 cues=[]
 def push(t,end,txt,y):
  cues.append(dict(start=round(t*60),end=round(end*60),text=txt,y=y))
 if uid=='T01':
  marks=[(0,'In this town,'),(1.41,'we get'),(1.94,'tomorrow’s paper.'),(3.44,'Today I’m on'),(4.51,'the missing page.'),(6.04,'It even says'),(6.96,'when I disappear.'),(8.4,'Eight tomorrow'),(9.07,'morning.'),(9.95,'My best friend'),(10.82,'grabs my hand.'),(12.02,'He teaches me'),(12.67,'a secret knock.'),(14.08,'Two taps,'),(15.23,'wait,'),(16.12,'one more.'),(17.27,'We practice'),(17.88,'all night.'),(19.21,'Next morning'),(20.29,'at seven fifty-nine,'),(21.91,'a gust blows'),(22.72,'my paper'),(23.18,'into the bank.'),(24.91,'I grab it'),(25.96,'just as the vault'),(26.83,'slams shut.'),(28.13,'I scream.'),(29.09,'Nobody hears.'),(30.29,'Then I spot'),(30.89,'the metal wheel.'),(31.95,'Two taps.'),(33.03,'Wait.'),(33.97,'One more.'),(36.2,'Two taps'),(36.7,'come back.'),(37.64,'My friend found me!'),(39.11,'At eight oh one,'),(40.23,'I fix the headline'),(41.18,'myself.'),(42.12,None)]
  for i,(t,txt) in enumerate(marks[:-1]):push(t,min(marks[i+1][0],34.85 if i==32 else 90),txt,1594 if t<12 or t>=35 else 1430)
 else:
  from align import auto
  for row in auto(uid,v,beats):push(*row)
 assert ' '.join(c['text'] for c in cues)==' '.join(b['text'] for b in beats)
 body=(sounds/'winter/winter.ass').read_text().split('Dialogue:')[0]
 accent=('NUMBER RED BLACK MISSING PAGE KNOCK TAPS SECRET EIGHT ONE TWO TEN ZERO FOUND KEY COIN VAULT BANK STEPS STAR STARS NAME MONEY WHEELS SCARF LIGHT DARK HOME DOOR BELL BOX GONE WINDOW WINDOW BED MIRROR SHADOW GOLD TRUE RED PAPER SCORE WIN WINS TROPHY DATE SUN KIDS LAST WORLD MIDNIGHT MOON TIME MORNING SUNSET SNOW NIGHT STAMP LETTER FOOT DOOR MAYOR NEWS STOP SIGN MOM DAD NEW GREEN STREET MECH SCREW CLUE CROWN ICE SLEEP PHONE EMERALD DUCK CAKE TRAP SONIC METAL CHAIR WHEEL BREAD HAT CAR BLUE MOMENT CLOCK PANCAKE BOOTS RIGHT LEFT RING COLD HAT CHEER FAMILY LOST PAID FREE FOUR THREE').split()
 for r in cues:
  t=r['text'].upper()
  size=min(68,int(68*901/font.getlength(t)))
  assert size>=41,(size,t)
  t=re.sub(r"\b("+'|'.join(accent)+r")\b",lambda m:r"{\c&H004BD9FF&}"+m[0]+r"{\c&H00FFFFFF&}",t)
  body+=f"Dialogue: 0,{ass(r['start'])},{ass(r['end'])},Town,,0,0,0,,"+r"{\an5\pos(511,"+str(r['y'])+r")\fs"+str(size)+"}"+t+"\n"
 (p/'captions.ass').write_text(body);(p/'captions.json').write_text(json.dumps(cues,indent=2,ensure_ascii=False))
 return cues
def run(uid,source):
 p=W/uid
 d=json.loads((p/'beats.json').read_text())
 v=voiceMix(raw(source))
 if uid in ['T02','T06','T08']:
  start=d['beats'][-1]['start']*S
  alt=voiceMix(raw(uid+'b'))
  at=round(S*{'T02':0,'T06':9.0,'T08':7.89}[uid])
  n=len(v)-start
  v[start:]=alt[at:at+n]
  v[start:start+500]*=np.linspace(0,1,500)
  v[-4400:]*=np.linspace(1,0,4400)
 if uid=='T02':
  v[:8*S]=np.pad(v[round(S*2.26):8*S],(0,round(S*2.26)))
 if uid=='T10':
  v[:8*S]=np.pad(v[round(S*1.26):8*S],(0,round(S*1.26)))
 if uid=='T05':
  v[-round(S*1.70):]=resample_poly(v[round(6.08*S):round(8.46*S)],5,7)
 if uid=='T11':
  v[:14*S]=voiceMix(raw('T11c'))[:14*S]
  pass
 if uid=='T14' and source=='T14':
  v[14*S:]=np.pad(voiceMix(raw('T14b'))[14*S:45*S],(0,4800))
 if uid=='T16':
  v[14*S:]=voiceMix(raw('T16b'))[14*S:]
 if uid=='T17':
  v[round(S*19.88):round(S*21.60)]*=1.02
 n=len(v);assert n==d['duration']*S
 base=raw('EggScore') if uid.startswith('E') else take(sounds/'Numbers-Christmas-Sleigh-Bells-64-Notes.wav')
 music=np.tile(base,(3,1))[:n].copy()
 music-=.3*sosfilt(butter(2,[385,3050],fs=S,btype='band',output='sos'),music,axis=0)
 duck=np.clip((20*np.log10(peaks(v)+1e-6)+43)/25,0,1)
 duck=gaussian_filter1d(maximum_filter1d(duck,size=19),7)
 music*=np.repeat(db(-24.1-level(music)-3.7*duck),480)[:,None]
 music[-40000:]*=np.linspace(1,0,40000)[:,None]**1.2
 fx=np.zeros((n,2),dtype='f')
 cache={}
 def cue(t,src,start,end,gain=-19,rate=1,pan=0,release=.027):
  if src not in cache:
   cache[src]=take(sounds/(src+'.wav')) if src in ('fx','fx2') else raw(src)
  a=cache[src][round(S*start):round(S*end)].copy()
  if rate!=1:
   rat=Fraction(rate).limit_denominator(50)
   a=resample_poly(a,rat.denominator,rat.numerator,axis=0)
  k=min(100,len(a)//4);a[:k]*=np.linspace(0,1,k)[:,None]
  k=min(round(S*release),len(a)//2);a[-k:]*=np.linspace(1,0,k)[:,None]**2
  a*=db(gain)/np.max(abs(a))*np.sqrt([1-pan,1+pan])
  at=round(t*S);fx[at:at+len(a)]+=a[:n-at]
 if uid=='T01':
  for t,hz in [(14.82,1),(15.03,.96),(16.87,1.03),(32.54,.83),(32.78,.88),(34.78,.81),(35.54,.66),(35.8,.68)]:cue(t,'FX',4.2,4.36,-12 if t>35 else -13,hz,.14)
  cue(27.1,'fx2',3.07,4.8,-14,1.19,.05,.35)
  cue(38.46,'fx',8.53,9.15,-17,.92)
  cue(38.74,'fx2',3.06,4.8,-19,1.16,.07,.45)
  v[round(S*34.92):round(S*36.07)]*=0
  music[S*28:S*36]*=.38
  from effects import effects
  effects(uid,cue,music)
 else:
  from effects import effects
  effects(uid,cue,music)
 cs=cues(uid,d['beats'],v,p)
 mix=normmix(v[:,None]+fx+music)
 wav=p/'mix.wav'
 save(wav,mix)
 lu,pk=review(wav)
 if abs(lu+14.85)>.35:
  mix=limit(mix*db(-14.85-lu));save(wav,mix);lu,pk=review(wav)
 assert -16<lu<-13 and pk<-.6,(uid,lu,pk)
 report=dict(id=uid,frames=d['frames'],audio_samples=n,fps=60,lufs=lu,true_peak=pk,captions=len(cs),words=len(' '.join(c['text'] for c in cs).split()),source=source,sha256=hashlib.sha256(wav.read_bytes()).hexdigest())
 print(uid,cs[0],cs[-1],lu,pk,flush=True)
 (p/'mix-review.json').write_text(json.dumps(report,indent=2))
if __name__=='__main__':
 for inp in sys.argv[1:]:run(inp[:3],inp)
