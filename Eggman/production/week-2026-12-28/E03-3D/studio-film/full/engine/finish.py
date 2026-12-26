"""
E03 picture finishing in the Town-Source export format.
Run python3 full/engine/finish.py for the verified 45-second master or add test for a short proof.
"""
from pathlib import Path
import sys, subprocess as sp, hashlib, json, time, os, re
from datetime import datetime
import numpy as np
base=Path(__file__).resolve().parents[1]
os.chdir(base)
began=time.perf_counter()
def log(*msg): print(datetime.now().isoformat(timespec='seconds'),*msg,flush=True)
def run(*cmd,output=False):
    return sp.run([str(q)for q in cmd],stdout=sp.PIPE if output else None,check=True).stdout
def digest(path):return hashlib.sha256(Path(path).read_bytes()).hexdigest()
def probe(path):return json.loads(run("ffprobe","-v","error","-show_streams","-of","json",path,output=True))['streams']
sfx=Path("audio/mix.wav")
cc=Path("audio/captions.ass")
work=Path('masters')
cuts=json.loads(Path("timeline.json").read_text())
test='test' in sys.argv
if test:cuts=cuts[:1]
out=Path('E03-Three-Preview.mp4' if test else 'E03-Knuckles-and-the-Master-Emerald.mp4')
temp=out.with_suffix('.partial.mp4')
report=Path('test.json' if test else 'verify.json')
sheet=Path('test.jpg' if test else 'shot-proof.jpg')
assert cuts[0]['start']==0 and all(a['end']==b['start'] for a,b in zip(cuts,cuts[1:]))
count=cuts[-1]['end']
if not test:assert count==2700
total=count/60
timings=[];sources=[]
for q in cuts:
    shot=q['shot']
    run('sha256sum','-c','--quiet',work/(shot+'.sha'))
    path=work/(shot+'.mp4')
    sources.append("file '"+path.name+"'\n")
    v=probe(path)[0]
    assert v['codec_name']=='h264' and v['width']==540 and v['height']==960 and v['r_frame_rate']=='60/1'
    assert int(v['nb_frames'])==q['end']-q['start']
    timings.append(dict(shot=shot,**{k:v for k,v in json.loads(Path(shot,'timings.json').read_text()).items() if k!='drawMS'}))
assert abs(float(probe(sfx)[0]['duration'])-45)<.001
cc_text=cc.read_text()
assert 'PlayResX: 1080' in cc_text and 'PlayResY: 1920' in cc_text and cc_text.count('Dialogue:')>20
sources_path=work/('proof.txt' if test else 'inputs.txt')
sources_path.write_text(''.join(sources))
# Record the exact timeline, scene director, shader and packed audio used for this master.
inputs=(sfx,cc,Path('timeline.json'),Path('director/film.py'),Path('director/action.py'),Path('engine/run.mjs'),Path('engine/shader.mjs'),Path('engine/passes.mjs'))
pinned={str(p):digest(p) for p in inputs}
scale=float(re.search(r'const float specularScale = ([0-9.]+)',Path('engine/shader.mjs').read_text()).group(1))
log('rendering captions',count,'frames')
vf='setpts=N/(60*TB),scale=1080:1920:flags=lanczos:in_color_matrix=bt601:out_color_matrix=bt709,setsar=1,format=yuv420p,ass='+str(cc)
t0=time.perf_counter()
if 'check' not in sys.argv:
    run('ffmpeg','-nostdin','-v','error','-stats','-stats_period','10','-threads','2','-filter_threads','2','-f','concat','-safe','1','-i',sources_path,'-i',sfx,
        '-map','0:v:0','-map','1:a:0','-t',total,'-vf',vf,'-c:v','libx264','-threads','5','-preset','superfast','-crf','16',
        '-maxrate','14900k','-bufsize','18M','-g','120','-r','60','-profile:v','high','-level:v','4.2','-color_primaries','bt709','-colorspace','bt709','-color_trc','bt709',
        '-c:a','aac','-ar','48000','-ac','2','-b:a','192k','-movflags','+faststart','-metadata','title=You Trick Knuckles Into Helping You Steal the Master Emerald','-y',temp)
    assert all(digest(path)==v for path,v in pinned.items()),'An input changed during export'
    assert temp.stat().st_size<100*1024**2
    temp.replace(out)
v,a=probe(out)
assert v['codec_name']=='h264' and v['width']==1080 and v['height']==1920 and v['r_frame_rate']==v['avg_frame_rate']=='60/1'
assert int(v['nb_frames'])==count and abs(float(v['duration'])-total)<.001
assert a['codec_name']=='aac' and a['sample_rate']=='48000' and a['channels']==2 and abs(float(a['duration'])-total)<.015
encode=time.perf_counter()-t0
log('full file decode',out.stat().st_size,'bytes',encode,'mux seconds')
stamps=[.56,2.47,3.66,4.92,6.6,7.85,8.88,9.66,10.94,11.79,12.54,14.16,15.32,16.9,19.33,21.14,23.13,25.26,26.58,27.5,29.92,31.57,33.21,34.4,35.21,36.76,37.5,39.14,40.52,42.5,44.56,44.95]
samples=[round(s*60) for s in stamps if round(s*60)<count]
w=3 if test else 8
h=(len(samples)+w-1)//w
select='+'.join(f'eq(n,{i})'for i in samples)
vf=f"[0:v]split=2[full][mid];[full]scale=72:128:flags=fast_bilinear,format=gray[gray];[mid]select='{select}',scale=216:384:flags=lanczos,tile={w}x{h}:padding=3[board]"
raw=run('ffmpeg','-v','error','-xerror','-threads','5','-i',out,'-filter_complex_threads','2','-filter_complex',vf,'-map','[board]','-frames:v','1','-threads','1','-q:v','2','-y',sheet,'-map','[gray]','-pix_fmt','gray','-f','rawvideo','-threads','1','pipe:1',output=True)
assert len(raw)==count*72*128
frames=np.frombuffer(raw,np.uint8).reshape(count,-1)
luma=frames.mean(axis=1);spread=frames.std(axis=1)
diffs=np.abs(np.diff(frames.astype(np.int16),axis=0)).mean(axis=1)
holds=np.diff(np.r_[0,np.where(diffs>.4)[0]+1,count])
assert min(spread)>3
def sound(path):
    return np.frombuffer(run('ffmpeg','-v','error','-xerror','-threads','1','-i',path,'-t',total,'-vn','-ar','16000','-ac','1','-f','f32le','pipe:1',output=True),np.float32)
a1,a2=sound(sfx),sound(out);n=min(len(a1),len(a2))
assert abs(len(a1)-len(a2))<100
c1,c2=a1[:n],a2[:n]
corr=float((c1*c2).sum()/np.sqrt((c1*c1).sum()*(c2*c2).sum()))
assert corr>.97,corr
record=dict(file=out.name,bytes=out.stat().st_size,width=v['width'],height=v['height'],frames=count,fps=60,duration=total,sourceWidth=540,sourceHeight=960,
       specularScale=scale,codec=v['codec_name'],audio=a['codec_name'],sampleRate=int(a['sample_rate']),audioCorrelation=corr,captionCount=cc_text.count('Dialogue:'),
       sha256=digest(out),md5=hashlib.md5(out.read_bytes()).hexdigest(),minimumLuma=float(min(luma)),maximumLuma=float(max(luma)),minimumContrast=float(min(spread)),
       longestLowMotionFrames=int(max(holds)),duplicateSamples=int(sum(diffs==0)),capturedFrames=samples,inputs=pinned,
       exportSeconds=encode,decodeCheckSeconds=time.perf_counter()-t0-encode,renderShots=timings)
report.write_text(json.dumps(record,indent=2))
log('OK',out,record['md5'],record['duplicateSamples'],'duplicate frames',round(corr,6),'audio match')
