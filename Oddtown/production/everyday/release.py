"""Preview, render and verify the restaged Oddtown shorts from the distribution root.

python3 release.py T04 direct  # one-pass EGL, captions and 256k AAC from week/T04/mix.wav
python3 release.py T01 preview
python3 release.py T01 picture
python3 release.py T01 finish --audio /path/to/approved.m4a
python3 release.py T02 all --audio /path/to/revised.wav
"""
from pathlib import Path
import os,sys,subprocess as sp,hashlib,json,math,shutil,time,argparse
ROOT=Path(__file__).resolve().parent
os.chdir(ROOT)
sys.path.insert(0,str(ROOT/'week/render'))
from jobs import Title,meta,run,digest,checksum,status
ASSETS=ROOT/'key/studio'
ENGINE=ROOT/'engine'
INPUT=['-threads','1','-f','rawvideo','-s','540x960','-pix_fmt','rgba','-r','60','-i','-','-filter_threads','1']
FF=['ffmpeg','-v','error','-nostdin','-y']
GRADE='vflip,format=yuv420p,eq=saturation=1.17:contrast=1.085'
FINAL='scale=1080:1920:flags=lanczos:in_color_matrix=bt601:out_color_matrix=bt709,setsar=1,format=yuv420p,ass='

def current(tag):
    t=Title(int(tag[1:]))
    # Include all stage meshes and the EGL shader passes in the picture cache key.
    assets=sorted({path for path in t.p['assets'].values() if isinstance(path,str) and (ASSETS/path).is_file()})
    shaders=[f for d in (ENGINE,ASSETS) for f in d.glob('*.js')]+list(ENGINE.glob('*.cjs'))
    inputs={str(f.relative_to(ROOT)):checksum(f) for f in sorted(shaders+[ASSETS/path for path in assets])}
    t.gsig=digest([t.gsig,inputs,GRADE])
    t.silent=t.work/('base-'+t.gsig[:14]+'.mp4')
    return t

def pipe(t,tag,frames,opts,logfile):
    env=dict(os.environ,FAST='1',PIPE='1')
    env.setdefault('LP_NUM_THREADS','2')
    snap=t.work/(logfile+'.json')
    snap.write_text(json.dumps(t.p,ensure_ascii=False))
    with (t.work/(logfile+'.log')).open('w') as log:
        node=sp.Popen(['node',ENGINE/'weekly-ring.cjs','540',frames,t.work,snap],env=env,stdout=sp.PIPE,stderr=log)
        try:
            run(*FF,*INPUT,*opts,stdin=node.stdout)
        finally:
            node.stdout.close()
            if node.wait()!=0:raise RuntimeError('Drawing failed. Inspect '+str(log.name))
    assert current(tag).gsig==t.gsig,'Project or assets changed during capture'

def preview(t,tag):
    mids=[(shot['start']+shot['end']-1)//2 for shot in t.p['shots']]
    pts='+'.join(f'eq(N,{i})*{f}' for i,f in enumerate(mids))
    out=t.work/'review.jpg'
    # Apply captions with each shot's actual timestamp, then restore consecutive PTS.
    vf=f"{GRADE},settb=1/60,setpts='{pts}',{FINAL}{t.cc},setpts=N,scale=252:448:flags=lanczos,tile=5x{math.ceil(len(mids)/5)}:padding=3:color=0x232323"
    start=time.monotonic()
    pipe(t,tag,'mid',['-vf',vf,'-frames:v','1','-c:v','mjpeg','-pix_fmt','yuvj420p','-threads','1','-q:v','2',out],'midpoints')
    status('PREVIEW',tag,len(mids),'cuts',round(time.monotonic()-start,1),'seconds',out)

def picture(t,tag):
    if t.silent.is_file() and t.valid(t.silent):return
    stage=t.work/('staging-'+t.gsig[:14]+'.mp4')
    start=time.monotonic()
    status('RENDER',tag,len(t.p['shots']),'cuts',t.num,'frames')
    pipe(t,tag,'all',['-vf',GRADE,'-c:v','libx264','-threads','1','-preset','ultrafast','-crf','12','-g','90',stage],'draw-'+t.gsig[:14])
    assert t.valid(stage),'Incomplete picture'
    stage.replace(t.silent)
    elapsed=time.monotonic()-start
    (t.work/'picture.json').write_text(json.dumps(dict(frames=t.num,seconds=round(elapsed,2),fps=round(t.num/elapsed,3),signature=t.gsig)))
    status('PICTURE',tag,round(elapsed,1),'seconds',round(t.num/elapsed,2),'fps')

def audio_packets(path):
    return sp.check_output(['ffmpeg','-v','error','-i',path,'-map','0:a:0','-c:a','copy','-f','hash','-hash','sha256','-']).decode().split('=')[-1].strip()

def finish(t,tag,audio,direct=False):
    if audio:t.a=Path(audio).resolve()
    if not direct:assert t.valid(t.silent),'Render the picture first'
    assert t.a.is_file(),f'Missing soundtrack {t.a}'
    track=next(s for s in meta(t.a) if s['codec_type']=='audio')
    assert int(track['sample_rate'])==48000 and int(track['channels'])==2
    assert abs(float(track['duration'])-t.dur)<.015
    copy=track['codec_name']=='aac'
    aopts=['-c:a','copy'] if copy else ['-c:a','aac','-ar','48000','-ac','2','-b:a','256k']
    sig=t.sig()
    stage=t.work/'mux.mp4'
    status('CAPTION',t.file,t.cc.read_text().count('Dialogue:'),'audio',track['codec_name'])
    vf=(GRADE+',' if direct else '')+FINAL+str(t.cc)
    opts=['-i',t.a,'-map','0:v:0','-map','1:a:0','-vf',vf,
          '-c:v','libx264','-threads','2' if direct else '3','-preset','superfast','-crf','17',
          '-maxrate','14500k','-bufsize','16M','-g','120','-color_primaries','bt709','-colorspace','bt709','-color_trc','bt709',
          *aopts,'-movflags','+faststart','-metadata','title='+t.beats['title'],'-metadata','artist=Oddtown',stage]
    if direct:
        start=time.monotonic()
        pipe(t,tag,'all',opts,'direct-'+t.gsig[:14])
        elapsed=time.monotonic()-start
        status('DIRECT',tag,'frames',t.num,round(elapsed,1),'seconds',round(t.num/elapsed,2),'fps')
        (t.work/'picture.json').write_text(json.dumps(dict(frames=t.num,seconds=round(elapsed,2),fps=round(t.num/elapsed,3),signature=t.gsig)))
    else:
        run(*FF,'-threads','2','-filter_threads','2','-i',t.silent,*opts)
    assert t.valid(stage,True) and stage.stat().st_size<100*1024**2
    assert current(tag).gsig==t.gsig and sig==t.sig()
    if copy:assert audio_packets(t.a)==audio_packets(stage),'AAC packet mismatch'
    stage.replace(t.name)
    v,a=meta(t.name)
    assert v['width']==1080 and v['height']==1920 and v['avg_frame_rate']=='60/1'
    assert a['codec_name']=='aac' and a['channels']==2
    result=dict(signature=sig,sha256=checksum(t.name),bytes=t.name.stat().st_size,file=t.file,
                fps=60,width=1080,height=1920,sourceWidth=540,sourceHeight=960,renderer='Oddtown Three.js r180',
                mix_sha256=checksum(t.a),render_mode='direct' if direct else 'staged',audio_mode='AAC stream copy' if copy else 'AAC from revised mix',audio_packets_sha256=audio_packets(t.name),
                project_sha256=checksum(t.d/'project.json'),captions_sha256=checksum(t.cc),picture_signature=t.gsig)
    t.fin.write_text(json.dumps(result,indent=2))
    t.check()
    report=json.loads(t.report.read_text())
    assert report['contrast_min']>3 and report['audio_corr']>.97

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('episode',choices=[f'T{i:02}' for i in range(1,22)])
    parser.add_argument('task',choices=['preview','picture','finish','all','direct'])
    parser.add_argument('--audio',help='Approved AAC in an MP4 or M4A, or a duration-matched 48 kHz stereo WAV')
    opt=parser.parse_args()
    title=current(opt.episode)
    if opt.task=='direct':finish(title,opt.episode,opt.audio,True)
    if opt.task=='preview':preview(title,opt.episode)
    if opt.task in ('picture','all'):picture(title,opt.episode)
    if opt.task in ('finish','all'):finish(title,opt.episode,opt.audio)
