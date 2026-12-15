#!/usr/bin/env python3
"""Local sample-accurate assembly from frame-based dialogue annotations and Kokoro durations."""
import argparse, dataclasses, hashlib, json, re, subprocess, wave
from pathlib import Path
import numpy as np
from kokoro import KPipeline, KModel
import torch
from importlib.metadata import version

p=argparse.ArgumentParser()
for x in ['timeline','groups','model','out']: p.add_argument(x,type=Path)
p.add_argument('--start',type=int,default=0)
p.add_argument('--end',type=int)
args=p.parse_args()
fps=(j:=json.loads(args.timeline.read_text()))['fps']; end=args.end or j['frames']; start=args.start
groups=json.loads(args.groups.read_text()); out=args.out; out.mkdir(parents=True,exist_ok=True)
config=args.model/'config.json'; weights=args.model/'kokoro-v1_0.pth'
m=KModel(config=str(config), model=str(weights)).to('cpu').eval()
torch.set_num_threads(3)
pipe=KPipeline(lang_code='a',model=m,device='cpu')
SR=24000; aud=np.zeros(round((end-start)*SR/fps),dtype=np.float32)
roles={'santa':'am_adam','blue':'am_michael','purple':'af_bella','green':'am_puck','elf':'af_heart','berry':'af_nova','red':'am_eric','yellow':'af_kore'}
stems={}; events=[]; reports=[]
def wav(path,a):
 with wave.open(str(path),'wb') as w:
  w.setparams((1,2,SR,0,'NONE',''))
  w.writeframes(np.round(np.clip(a,-1,1)*32767).astype('<i2').tobytes())
for g in groups:
 a,b=g['cue_frames']
 if not start<=a<b<=end: continue
 line=' '.join(c['text'].strip() for c in j['captions'] if a<=c['start']<b)
 line=re.sub(r'\b([A-Z]{2,4})\b',lambda x: ' '.join(x[0]) if x[0] in {'BBL','BBLS'} else x[0],line).lower().capitalize()
 if not line.strip(): continue
 for who in dict.fromkeys(g['actors']):
  if who not in roles: continue
  voice=roles[who]
  voice_file=args.model/'voices'/(voice+'.pt')
  if not voice_file.exists(): raise FileNotFoundError(voice_file)
  desired=round((b-a)*SR/fps)
  def take(speed):
   return list(pipe(line,voice=str(voice_file),speed=speed))
  def assembled(takes):
   return np.concatenate([r.audio.detach().cpu().numpy().ravel() for r in takes])
  takes=take(1)
  sound=assembled(takes)
  speed=min(1.35,max(1.,len(sound)/desired))
  if speed>1.075:
   takes=take(speed)
   sound=assembled(takes)
  threshold=max(np.max(np.abs(sound))*.012,.002)
  active=np.flatnonzero(np.abs(sound)>threshold)
  head=max(0,int(active[0])-240) if len(active) else 0
  tail=min(len(sound),int(active[-1])+360) if len(active) else len(sound)
  sound=sound[head:tail]
  tempo=max(1.,len(sound)/desired)
  if tempo>1.20:
   reports.append({'speaker':who,'start':a,'end':b,'status':'skipped-too-long','ratio':tempo})
   continue
  if tempo>1.001:
   data=subprocess.check_output(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','pipe:0','-af',f'atempo={tempo*1.013:.6f}','-f','f32le','pipe:1'],input=sound.astype('<f4').tobytes())
   tempo=len(sound)/(len(data)//4); sound=np.frombuffer(data,dtype='<f4').copy()
  shift=round((a-start)*SR/fps)
  cap=min(len(sound),desired,len(aud)-shift)
  if not cap: continue
  sound=sound[:cap].copy()
  fade=min(cap//2,120)
  if fade>0:
   sound[:fade]*=np.linspace(0,1,fade); sound[-fade:]*=np.linspace(1,0,fade)
  peak=max(.01,float(np.max(np.abs(sound)))); sound*=min(2.,.62/peak)
  stem=stems.setdefault(who,np.zeros_like(aud));stem[shift:shift+cap]+=sound;aud[shift:shift+cap]+=sound
  offset=0; phone_count=0
  for r in takes:
   d=r.pred_dur.detach().cpu().numpy().ravel()
   fs=[f for f in r.phonemes if f in m.vocab]
   if len(d)!=len(fs)+2:
    offset+=r.audio.numel(); continue
   t=offset+max(0,int(d[0])-3)*600
   for symbol,n in zip(fs,d[1:-1]):
    nxt=t+int(n)*600
    x=max(0,(t-head)/tempo); y=min(cap,(nxt-head)/tempo)
    if y>x and not symbol.isspace():
     ss=round(a*SR/fps+x); ee=round(a*SR/fps+y)
     events.append({'speaker':who,'phone':symbol,'start_sample':ss,'end_sample':ee,'start_seconds':ss/SR,'end_seconds':ee/SR,'start_frame':ss*fps/SR,'end_frame':ee*fps/SR});phone_count+=1
    t=nxt
   offset+=r.audio.numel()
  reports.append({'speaker':who,'voice':voice,'start':a,'end':b,'status':'rendered','speed':speed,'tempo':tempo,'phones':phone_count})
gain=min(1.,.85/max(.01,float(np.max(np.abs(aud)))))
wav(out/'voices.wav',aud*gain)
for k,a in stems.items(): wav(out/(k+'.wav'),a*gain)
(out/'phonemes.json').write_text(json.dumps(sorted(events,key=lambda v:(v['start_sample'],v['speaker'])),ensure_ascii=False,indent=2))
(out/'report.json').write_text(json.dumps({'kokoro':version('kokoro'),'sample_rate':SR,'start_frame':start,'end_frame':end,'voices':reports,'weights_sha256':hashlib.file_digest(weights.open('rb'),'sha256').hexdigest(),'timestamps':'Kokoro predicted per-symbol durations, mapped from native output and post-fit tempo'},indent=2))
