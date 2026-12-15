#!/usr/bin/env python3
"""Apply measured/predicted IPA phone spans to the Shorts Studio speech channels."""
import argparse
from collections import defaultdict
import json
import math
from pathlib import Path

SHAPES=('MBP','FV','TH','L','SZ','SH','R','EE','EH','AA','AW','OH','OO')
PHONES={
 'MBP':'bmp', 'FV':'fvβɸ', 'TH':'θð', 'L':'lʎ', 'SZ':'szʦʣ',
 'SH':'ʃʒʧʤʨʥʂɕ', 'R':'rɹɻɚɝɜʁɽ', 'EE':'iɪjɨᵻ', 'EH':'eɛæəᵊ',
 'AA':'aɑʌɐ', 'AW':'ɔɒ', 'OH':'oøœ', 'OO':'uʊwʋɯ',
}
LOOKUP={c:name for name,chars in PHONES.items() for c in chars}
DIP={'A':('EH','EE'),'I':('AA','EE'),'O':('OH','OO'),
     'Q':('AW','EE'),'W':('AA','OO'),'Y':('AW','EE')}
# These weakly constrain the jaw; surrounding vowel shapes carry the lips.
WEAK={c:('EH',strength) for strength,cs in [(.28,'tdnɾT'),(.22,'kgɡŋhʔ'),(.2,'cçxχ')] for c in cs}
AFF={'S':'SH'}
MOVES=set(''.join(PHONES.values()))|set(WEAK)|set(AFF)|set(DIP)
def targets(p,t):
 if p in DIP:
  a,b=DIP[p];u=max(0,min(1,(t-.34)/.46))
  return {a:1-u,b:u}
 if p in LOOKUP:return {LOOKUP[p]:1.0}
 if p in AFF:return {AFF[p]:.9}
 if p in WEAK:
  k,w=WEAK[p];return {k:w}
 return {}
def shape_at(phones,frame):
 t=frame+.5
 mix=defaultdict(float)
 for a,b,p in phones:
  duration=b-a
  if duration<=0:continue
  if b<t-1.1 or a>t+1.40:continue
  shape=targets(p,max(0,min(1,(t-a)/max(.15,duration))))
  if not shape:continue
  # Keep a clear lip seal even for stops shorter than a single output frame.
  if p in 'bmp' and frame==math.floor((a+b)*.5):
   vec=[0.]*len(SHAPES);vec[0]=1.;return vec
  d=0 if a<=t<b else a-t if t<a else t-b
  fade=1.25 if t<a else .9
  w=max(0,1-d/fade)
  for k,v in shape.items():mix[k]+=v*w
 total=max(1.,sum(mix.values()))
 return [round(mix[k]/total,4) for k in SHAPES]
def main():
 p=argparse.ArgumentParser(description=__doc__)
 for arg in ['timeline','phones','out']:p.add_argument(arg,type=Path)
 p.add_argument('--rigs',default='blue,santa,purple,green,elf,berry,yellow')
 p.add_argument('--audio',help='Filename of Kokoro voice stem mix relative to the project')
 a=p.parse_args()
 scene=json.loads(a.timeline.read_text())
 rigs=set(a.rigs.split(','))
 events=json.loads(a.phones.read_text())
 track=defaultdict(list)
 for e in events:
  start,end,phone=e['start_frame'],e['end_frame'],e['phone']
  if not (0<=start<end<=scene['frames']+.05):raise ValueError('Phone outside timeline')
  track[e['speaker']].append((start,end,phone))
 counter=defaultdict(int)
 for s in scene['shots']:
  for actor in s['subjects']:
   owner=actor['id']
   if owner not in rigs:continue
   base=s['start'];end=s['end']
   phones=[p for p in track[owner] if p[1]>=base and p[0]<end]
   keys={k['frame']:k for k in actor.get('keys',[])}
   for f in range(base,end):
    v=shape_at(phones,f)
    if f==base:actor['speech']=v
    else:keys.setdefault(f,{'frame':f})['speech']=v
    for k,w in zip(SHAPES,v):
     if w>.4:counter[k]+=1
   actor['keys']=sorted(keys.values(),key=lambda k:k['frame'])
 if a.audio:scene['audio']=a.audio
 a.out.write_text(json.dumps(scene,ensure_ascii=False,separators=(',',':')))
 print(json.dumps({'pronounced_shapes':dict(counter),'ignored_symbols':sorted({e['phone'] for e in events}-MOVES)},ensure_ascii=False))
if __name__=='__main__':main()
