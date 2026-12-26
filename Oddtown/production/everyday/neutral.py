"""Mix a new Oddtown cut. Voice is mono, effects stereo, all at 48 kHz."""
from pathlib import Path
import hashlib, json, subprocess as sp, re, argparse, wave
import numpy as np
import sound
from scipy.ndimage import maximum_filter1d, gaussian_filter1d
from scipy.signal import butter, sosfilt
ROOT=Path(__file__).resolve().parent
CFG=json.loads((ROOT/'production.json').read_text())
S=CFG['sample_rate']
def sha(f):return hashlib.sha256(f.read_bytes()).hexdigest()
def read(f,ch=2):
 d=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',str(f)]))
 stream=next(s for s in d['streams'] if s['codec_type']=='audio')
 if int(stream['sample_rate'])!=S or int(stream['channels'])!=ch:raise ValueError(f'{f} must be {S} Hz with {ch} channel(s)')
 return np.frombuffer(sp.check_output(['ffmpeg','-v','error','-i',f,'-map','0:a:0','-f','f64le','-']),'<f8').reshape(-1,ch)
def db(x): return 10**(x/20)
def level(x): return 20*np.log10(np.sqrt(np.mean(x*x))+1e-12)
def measure(p):
 out=sp.run(['ffmpeg','-nostats','-hide_banner','-i',p,'-vn','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True,check=True).stderr.split('Summary:')[-1]
 return [float(re.search(k,out).group(1)) for k in (r'I:\s+(-?[.\d]+) LUFS',r'Peak:\s+(-?[.\d]+) dBFS')]
def save(p,data):
 assert np.abs(data).max()<1
 with wave.open(str(p),'wb') as f:
  f.setnchannels(2);f.setsampwidth(2);f.setframerate(S);f.writeframes(np.rint(data*32768).astype('<i2').tobytes())
def duck_music(music,v,tag,adjust):
 mus=music[:len(v)].copy()
 assert len(mus)==len(v)
 mus-=.3*sosfilt(butter(2,[385,3050],fs=S,btype='band',output='sos'),mus,axis=0)
 speech=np.sqrt(np.mean(v.reshape(-1,480)**2,axis=1))
 duck=np.clip((20*np.log10(speech+1e-6)+43)/25,0,1)
 duck=gaussian_filter1d(maximum_filter1d(duck,size=19),7)
 g=db(-24.1+adjust-level(mus)-3.7*duck)
 mus*=np.repeat(g,480)[:,None]
 tail=min(40000,len(mus));mus[-tail:]*=np.linspace(1.,0.,tail)[:,None]**1.2
 if tag=='T01' and len(v)>S*36+384:
  ramp=384
  q=np.linspace(0,np.pi,ramp)
  mus[S*28-ramp:S*28]*=(.69+.31*np.cos(q))[:,None]
  mus[S*28:S*36]*=.38
  mus[S*36:S*36+ramp]*=(.69-.31*np.cos(q))[:,None]
 if tag=='T05' and len(v)>=S*49:
  for t in [4.6,46.57]:
   start,end=round(S*t),min(round(S*(t+2.6)),len(mus))
   mus[start:end]*=.22
   ramp=384
   q=np.linspace(0,np.pi,ramp)
   mus[start-ramp:start]*=(.61+.39*np.cos(q))[:,None]
   if end+ramp<len(mus):mus[end:end+ramp]*=(.61-.39*np.cos(q))[:,None]
 return mus

def produce(tag,src,dst,custom=None):
 data=sound.load(tag,src)
 preset=CFG['eggman'] if tag.startswith('E') else CFG
 bed=custom or ROOT/preset['source']
 if not custom:sound.checked(bed,preset['sha256'])
 dst.mkdir(exist_ok=True,parents=True)
 if (dst/'mix.wav').exists():raise FileExistsError('Choose a fresh folder for the new mix.')
 v=read(src/'Voice.flac',1);fx=read(src/'Effects.flac')
 if len(v)!=len(fx):raise ValueError('Trim or pad both stems to the picture duration.')
 audio=read(bed) if not any(c['role']=='music' for c in data['cues']) else None
 v,fx,audio=sound.apply(tag,src,data,v,fx,audio,custom)
 pad=(-len(v))%480
 if pad:
  padded=np.pad(v,((0,pad),(0,0)))
  audio=np.pad(audio,((0,max(0,len(padded)-len(audio))),(0,0)))
 else:padded=v
 m=duck_music(audio,padded,tag,0)[:len(v)]
 full=v+fx+m
 original=len(full);full=np.pad(full,((0,(-original)%48),(0,0)))
 peak=np.max(np.abs(full.reshape(-1,48,2)),axis=(1,2))
 gain=gaussian_filter1d(np.minimum(1.,db(-2.15)/(maximum_filter1d(peak,23)+1e-8)),1.5)
 gain=np.repeat(gain,48)[:,None]
 wav=dst/'mix.wav'
 save(wav,(full*gain)[:original])
 lu,tp=measure(wav)
 gain*=db(min(-15.1-lu,-1.8-tp))
 saved=np.rint(full*gain*32768)/32768
 save(wav,saved[:original])
 lu,tp=measure(wav)

 if not (-16.2<=lu<=-14 and tp<=-1.5):raise ValueError('Review loudness and peak before release.')
 result=dict(id=tag,sound=sound.receipt(src,data),sha256=sha(wav),audio_samples=len(v),frames=round(len(v)*60/S),fps=60,music_sha256=sha(bed),lufs=lu,true_peak=tp,duck_db=3.7,fade_samples=min(40000,len(v)))
 (dst/'audio-ready.json').write_text(json.dumps(result,indent=2)+'\n')
 print(result)

if __name__=='__main__':
 parser=argparse.ArgumentParser(description=__doc__)
 parser.add_argument('tag')
 parser.add_argument('source',type=Path,help='Directory of dry Voice.flac and Effects.flac')
 parser.add_argument('output',type=Path)
 parser.add_argument('--music',type=Path,help='Explicitly requested alternative cue only')
 args=parser.parse_args()
 produce(args.tag,args.source,args.output,args.music)
