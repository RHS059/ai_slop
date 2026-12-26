from pathlib import Path
import os,time,subprocess as sp,sys,json,hashlib,tempfile,shutil,wave,re,datetime
root=Path.cwd()
W=root/'week'
engine=root/'engine/weekly.cjs'
assets=root/'key/studio'
def run(*cmd,**opt):
 return sp.run([str(x) for x in cmd],check=True,**opt)
def checksum(p):
 return hashlib.sha256(p.read_bytes()).hexdigest()
def digest(p):
 return hashlib.sha256(json.dumps(p,sort_keys=True,ensure_ascii=False).encode()).hexdigest()
def meta(p):
 return json.loads(run('ffprobe','-v','error','-show_streams','-of','json',p,stdout=sp.PIPE).stdout)['streams']
def status(*a):
 print(datetime.datetime.now().strftime('%T'),*a,flush=True)
class Title:
 def __init__(self,n):
  self.n=n;self.d=W/f'T{n:02}';self.a=self.d/'mix.wav';self.cc=self.d/'captions.ass';self.work=self.d/'render'
  self.work.mkdir(parents=True,exist_ok=True)
  self.beats=json.loads((self.d/'beats.json').read_text())
  self.p=json.loads((self.d/'project.json').read_text())
  self.q=self.work/'snapshot.json';self.num=self.p['frames'];self.dur=self.num/60
  assert self.num==self.beats['frames'] and self.p['fps']==60
  assert self.p['shots'][0]['start']==0 and self.p['shots'][-1]['end']==self.num
  assert all(a['end']==b['start'] for a,b in zip(self.p['shots'],self.p['shots'][1:]))
  for shot in self.p['shots']:
   if shot.get('dynamicCamera') is True:continue
   for field in ['Eye','Target','Fov']:
    assert shot['camera'].get('end'+field,shot['camera'][field.lower()])==shot['camera'][field.lower()], 'Camera move in '+str(shot['start'])
  self.gsig=digest([{k:v for k,v in self.p.items() if k not in ('captions','audioSource','title')},[(k,checksum(assets/v)) for k,v in self.p['assets'].items() if '/week/' in v],checksum(engine.parent/'weekly-ring.cjs'),checksum(engine.parent/'weekpass.cjs')])
  self.silent=self.work/('base-'+self.gsig[:10]+'.mp4')
  self.file=f"T{n:02} - "+re.sub(r"[^a-zA-Z0-9 '-]",'',self.beats['title'].replace('’',"'"))+'.mp4'
  self.name=self.d/self.file
  self.fin=self.work/'result.json'
  self.report=self.work/'qa.json'
  self.ready=self.d/'audio-ready.json'
 def valid(self,p,audio=False):
  try:
   st=meta(p);v=st[0]
   ok=v['codec_name']=='h264' and v['r_frame_rate']=='60/1' and int(v['nb_frames'])==self.num and v['width']==(1080 if audio else 540) and abs(float(v['duration'])-self.dur)<.02
   if audio:ok=ok and st[1]['sample_rate']=='48000' and abs(float(st[1]['duration'])-self.dur)<.025
   return ok
  except Exception:return False
 def motion(self):
  if self.silent.is_file() and self.valid(self.silent):return
  self.q.write_text(json.dumps(self.p))
  stage=self.work/'staging.mp4'
  env=dict(os.environ,FAST='1',LP_NUM_THREADS='3',PIPE='1')
  status('RENDER',self.file,len(self.p['shots']),self.num,self.gsig[:10]);start=time.time()
  with (self.work/'draw.log').open('w') as log:
   renderer=sp.Popen(['node',engine.parent/'weekly-ring.cjs','540','all',self.work,self.q],env=env,stdout=sp.PIPE,stderr=log)
   try:
    run('ffmpeg','-v','error','-nostdin','-threads','1','-f','rawvideo','-s','540x960','-pix_fmt','rgba','-r','60','-i','-','-filter_threads','2','-vf','vflip,format=yuv420p,eq=saturation=1.17:contrast=1.085','-threads','2','-c:v','libx264','-preset','ultrafast','-crf','12','-g','90','-y',stage,stdin=renderer.stdout,timeout=560)
   finally:
    renderer.stdout.close()
    try:renderer.wait(timeout=5)
    except sp.TimeoutExpired:renderer.kill();renderer.wait()
  if not self.valid(stage):raise RuntimeError('Incomplete motion render, inspect '+str(self.work/'draw.log'))
  if Title(self.n).gsig!=self.gsig:raise RuntimeError('Inputs changed, fresh render needed')
  stage.replace(self.silent);status('PICTURE',self.file,round(time.time()-start,2),'seconds')
 def sig(self):
  return digest([self.gsig,self.file,checksum(self.a),checksum(self.cc)])
 def done(self):
  return self.fin.is_file() and json.loads(self.fin.read_text())['signature']==self.sig() and self.name.is_file()
 def encode(self):
  if self.done():return
  assert self.silent.is_file() and self.valid(self.silent)
  assert self.a.is_file()
  cc=self.cc.read_text()
  assert cc.count('Dialogue:')>=5 and 'PlayResX: 1080' in cc and 'PlayResY: 1920' in cc
  au=meta(self.a)[0]
  assert abs(float(au['duration'])-self.dur)<.025 and au['codec_type']=='audio'
  sig=self.sig();stage=self.work/'mux.mp4'
  start=time.time();status('CAPTION',self.file,cc.count('Dialogue:'))
  run('ffmpeg','-v','error','-nostdin','-threads','2','-filter_threads','2','-i',self.silent,'-i',self.a,'-vf',f'scale=1080:1920:flags=lanczos:in_color_matrix=bt601:out_color_matrix=bt709,setsar=1,format=yuv420p,ass={self.cc}','-c:v','libx264','-threads','4','-preset','superfast','-crf','17','-maxrate',f'{min(14500,int(755000/self.dur))}k','-bufsize','16M','-g','120','-color_primaries','bt709','-colorspace','bt709','-color_trc','bt709','-c:a','aac','-ar','48000','-ac','2','-b:a','256k','-movflags','+faststart','-metadata','title='+self.beats['title'],'-metadata','artist=Oddtown','-y',stage,timeout=480)
  assert self.valid(stage,True)
  assert stage.stat().st_size < 104857600
  assert sig==Title(self.n).sig(),'Inputs changed during mux'
  stage.replace(self.name)
  self.fin.write_text(json.dumps(dict(signature=sig,sha256=checksum(self.name),bytes=self.name.stat().st_size,file=self.file)))
  status('VIDEO',self.file,round(time.time()-start,2),'seconds')
 def check(self):
  import numpy as np
  st=time.time()
  assert self.done() and self.valid(self.name,True)
  result=json.loads(self.fin.read_text())
  assert result['sha256']==checksum(self.name)
  if self.report.is_file() and json.loads(self.report.read_text()).get('sha256')==result['sha256']:return
  status('CHECK',self.file)
  shots=self.p['shots']
  frames=[s['start']+int(.53*(s['end']-s['start'])) for s in shots]
  select='+'.join('eq(n,'+str(i)+')' for i in frames)
  w=6;h=(len(shots)+w-1)//w
  vf=f"[0:v]split=2[full][mid];[full]scale=64:112:flags=fast_bilinear,format=gray[gray];[mid]select='{select}',scale=144:256:flags=bicubic,tile={w}x{h}:padding=2[board]"
  raw=run('ffmpeg','-v','error','-xerror','-threads','3','-i',self.name,'-filter_complex_threads','2','-filter_complex',vf,'-map','[board]','-frames:v','1','-threads','1','-q:v','2','-y',self.work/'sheet.jpg','-map','[gray]','-pix_fmt','gray','-f','rawvideo','-threads','1','pipe:1',stdout=sp.PIPE,timeout=180).stdout
  assert len(raw)==self.num*64*112
  full=np.frombuffer(raw,np.uint8).reshape(self.num,-1)
  luma=full.mean(axis=1)
  spread=full.std(axis=1)
  diffs=np.abs(np.diff(full.astype(np.int16),axis=0)).mean(axis=1)
  holds=np.diff(np.r_[0,np.where(diffs>.4)[0],self.num])
  def sound(p):
   return np.frombuffer(run('ffmpeg','-v','error','-xerror','-threads','1','-i',p,'-vn','-ar','16000','-ac','1','-f','f32le','pipe:1',stdout=sp.PIPE,timeout=60).stdout,np.float32)
  a,b=sound(self.a),sound(self.name)
  assert abs(len(a)-len(b))<1200
  k=min(len(a),len(b));a=a[:k];b=b[:k]
  corr=(a*b).sum()/np.sqrt((a*a).sum()*(b*b).sum())
  assert corr>.97,corr
  result.update(shots=len(shots),frames=self.num,runtime=self.dur,captions=self.cc.read_text().count('Dialogue:'),luminance=[round(float(luma.min()),1),round(float(luma.max()),1)],contrast_min=round(float(spread.min()),1),hold_frames=int(holds.max()),audio_corr=round(float(corr),5))
  if spread.min()<3:result.update(review_dark_frames=np.where(spread<3)[0].tolist())
  self.report.write_text(json.dumps(result,indent=2))
  status('PROOF',self.file,result['contrast_min'],result['hold_frames'],result['audio_corr'],round(time.time()-st,2),'seconds')
