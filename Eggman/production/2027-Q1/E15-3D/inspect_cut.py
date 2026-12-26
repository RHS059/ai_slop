"""Review all decoded frames and match the planned cut points to the displayed action."""
from pathlib import Path
import csv,json,math,re,subprocess as sp,sys
import numpy as np
m=Path(sys.argv[1])
root=Path(__file__).resolve().parent
v=sp.check_output(['ffmpeg','-v','error','-xerror','-threads','3','-i',m,'-map','0:v:0','-filter_threads','1','-vf','scale=90:160:flags=area','-pix_fmt','gray','-f','rawvideo','-'])
frames=np.frombuffer(v,'u1').reshape(2520,160,90)
contrast=np.std(frames,axis=(1,2))
assert min(contrast)>15
cuts=[(math.ceil(t*60-.00001),name)for t,name in json.loads((root/'shots.json').read_text())]
def delta(a,b):return np.abs(a.astype('i2')-b.astype('i2')).mean(axis=(1,2))
d=delta(frames[1:],frames[:-1])
assert not (d==0).any()
report=[]
for i,(a,n)in enumerate(cuts):
 b=cuts[i+1][0] if i+1<len(cuts) else len(frames)
 visible=float(contrast[a:b].min())
 movement=float(d[a:b-1].max())
 edge=float(d[a-1]) if a else None
 assert movement>0.15 and (not a or edge>12),(a,n,visible,movement,edge)
 report.append(dict(shot=n,startFrame=a,endExclusive=b,minimumContrast=round(visible,3),maximumMovement=round(movement,3),changeAtCut=round(edge,3)if edge else None))
cues=(root/'captions.srt').read_text().strip().split('\n\n')
narration=list(csv.DictReader((root/'narration.tsv').open(),delimiter='\t'))
assert ' '.join(q['line']for q in narration)==' '.join(x.splitlines()[-1]for x in cues)
assert len(cues)==int((root/'cue-count.txt').read_text())
def frame(tc):
 h,m,s,c=map(int,re.split('[:,]',tc))
 return round(60*(3600*h+60*m+s+c/1e3))
last=0
for n,c in enumerate(cues,1):
 i,range_,line=c.splitlines();a,b=map(frame,range_.split(' --> '))
 assert int(i)==n and last<=a<b<=2520 and b-a>=24
 last=b
data=dict(frames=len(frames),minimumContrast=round(float(min(contrast)),3),stillFrames=int(sum(d==0)),captionsChecked=len(cues),shots=report)
(root/'proof/action.json').write_text(json.dumps(data,indent=2)+'\n')
print('All frames reviewed for contrast, motion and cut timing.',data['frames'],'frames.',data['captionsChecked'],'caption events.')
