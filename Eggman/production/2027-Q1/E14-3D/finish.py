"""Validate the rendered parts, burn E14 captions and mux the checked private mix."""
from pathlib import Path
import json, hashlib, subprocess as sp, argparse, os
import numpy as np
os.chdir(Path(__file__).resolve().parent)
parser=argparse.ArgumentParser()
parser.add_argument('--audio',type=Path)
cfg=parser.parse_args()
def run(*cmd,output=False):
    return sp.run([str(v) for v in cmd],check=True,stdout=sp.PIPE if output else None).stdout
def meta(f):
    return json.loads(run('ffprobe','-v','error','-show_streams','-of','json',f,output=True))['streams']
def sha(f):return hashlib.sha256(f.read_bytes()).hexdigest()
work=Path('work')
parts=[]
for start in range(0,2640,180):
    path=work/f'part-{start}.mp4'
    info=meta(path)[0]
    assert info['codec_name']=='h264' and int(info['nb_frames'])==min(180,2640-start) and info['r_frame_rate']=='60/1'
    assert info['width']==540 and info['height']==960
    # Compare raw encoder input to direct Three.js output. An accidental
    # diagnostic on stdout can otherwise shift a whole RGBA sequence.
    ref=Path(f'proof/f{start+60:04}.jpg')
    if not ref.exists():raise ValueError('Run reference frames first. Missing '+str(ref))
    def rgb(p,t):
        b=run('ffmpeg','-v','error','-xerror','-threads','1','-i',p,'-ss',t,'-frames:v','1','-filter_threads','1','-vf','scale=135:240:flags=area','-pix_fmt','rgb24','-f','rawvideo','-',output=True)
        return np.frombuffer(b,'u1').astype('float32')
    delta=float(np.mean(abs(rgb(path,'1.0')-rgb(ref,'0'))))
    if delta>=6:raise ValueError('Check source color in '+str(path)+' ('+str(delta)+')')
    parts.append(dict(start=start,end=min(start+180,2640),sourceMAE=round(delta,3)))
    print(start,'color OK',delta,flush=True)
assert Path('captions.ass').read_text().count('Dialogue:')==int(Path("cue-count.txt").read_text())
(work/'segments.txt').write_text(''.join("file 'part-%s.mp4'\n"%p['start'] for p in parts))
Path('proof/segments.json').write_text(json.dumps(parts,indent=2)+'\n')
picture=work/'picture.mp4'
vf='setpts=N/(60*TB),scale=1080:1920:flags=lanczos:in_color_matrix=bt601:out_color_matrix=bt709,setsar=1,format=yuv420p,ass=captions.ass'
run('ffmpeg','-nostdin','-v','error','-xerror','-stats','-stats_period','10','-threads','2','-filter_threads','2','-f','concat','-safe','1','-i',work/'segments.txt','-t','44','-vf',vf,
    '-c:v','libx264','-threads','3','-preset','superfast','-crf','16','-maxrate','11500k','-bufsize','15M','-g','120','-r','60','-profile:v','high','-level:v','4.2','-color_primaries','bt709','-colorspace','bt709','-color_trc','bt709','-movflags','+faststart','-metadata','title=Sonic Waits for the Green Light','-y',picture)
assert int(meta(picture)[0]['nb_frames'])==2640
if cfg.audio:
    original=cfg.audio.resolve()
    manifest=json.loads((original/'mix/audio-ready.json').read_text())
    assert manifest['frames']==2640 and manifest['audio_samples']==2112000
    final=Path('../E14-Sonic-Waits-for-the-Green-Light.mp4')
    run('python3',original/'playback/sound.py','E14',original,original/'mix',picture,final)
    run('python3','verify.py',final,original/'mix/mix.wav')

