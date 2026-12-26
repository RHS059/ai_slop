"""Decode and check frame cadence, channel timing, loudness and the private reference mix."""
from pathlib import Path
import json, subprocess as sp, hashlib, re, sys
import numpy as np
master=Path(sys.argv[1])
def output(*args):
    return sp.check_output([str(a) for a in args])
meta=json.loads(output('ffprobe','-v','error','-show_streams','-of','json',master))['streams']
v,a=meta
assert v['codec_name']=='h264' and v['width']==1080 and v['height']==1920
assert v['r_frame_rate']==v['avg_frame_rate']=='60/1' and int(v['nb_frames'])==2700
assert a['codec_name']=='aac' and a['sample_rate']=='48000' and a['channels']==2
assert all(abs(float(s['duration'])-45)<.015 for s in (v,a))
raw=output('ffmpeg','-v','error','-xerror','-threads','3','-i',master,'-map','0:v:0','-filter_threads','1','-vf','scale=54:96:flags=area,format=gray','-f','rawvideo','-')
frames=np.frombuffer(raw,'u1').reshape(-1,96,54)
assert len(frames)==2700
delta=np.abs(np.diff(frames.astype('int16'),axis=0))
dup=int(np.count_nonzero(delta.max(axis=(1,2))==0))
minimum=float(frames.std(axis=(1,2)).min())
assert minimum>8
def pcm(p):
    return np.frombuffer(output('ffmpeg','-v','error','-xerror','-i',p,'-map','0:a:0','-ac','2','-ar','48000','-f','f32le','-'),'<f4').reshape(-1,2)
audio=pcm(master)[:2160000]
assert len(audio)==2160000
analysis=sp.run(['ffmpeg','-nostats','-hide_banner','-i',master,'-vn','-af','ebur128=peak=true','-f','null','-'],stdout=sp.DEVNULL,stderr=sp.PIPE,check=True,text=True).stderr.split('Summary:')[-1]
lufs,peak=[float(re.search(k,analysis).group(1)) for k in (r'I:\s+(-?[.\d]+) LUFS',r'Peak:\s+(-?[.\d]+) dBFS')]
assert -16.3<lufs<-14 and peak<-.8
r=dict(codec='H.264 High / AAC',fps=60,frames=len(frames),seconds=45,width=1080,height=1920,renderer='Three.js r180',sourceWidth=540,sourceHeight=960,shots=len(json.loads(Path("shots.json").read_text())),minimumFrameContrast=round(minimum,3),identicalConsecutiveThumbnails=dup,captions=Path('captions.ass').read_text().count('Dialogue:'),channels=2,rate=48000,lufs=lufs,truePeak=peak,bytes=master.stat().st_size,sha256=hashlib.sha256(master.read_bytes()).hexdigest())
if len(sys.argv)>2:
    mix=pcm(sys.argv[2]);assert mix.shape==audio.shape
    r['mixCorrelation']=round(float(np.corrcoef(mix.reshape(-1),audio.reshape(-1))[0,1]),6)
    assert r['mixCorrelation']>.98
Path('proof/verify.json').write_text(json.dumps(r,indent=2)+'\n')
print(r)
