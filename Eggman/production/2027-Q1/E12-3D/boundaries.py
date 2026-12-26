"""Check both sides of the joins plus the first and final frames of the MP4."""
from pathlib import Path
import os,json,subprocess as sp,sys
import numpy as np
os.chdir(Path(__file__).resolve().parent)
master=Path(sys.argv[1])
frames=[min(2459,f+i) for f in range(0,2460,180) for i in (0,179)]
def extract(path,filters):
    b=sp.check_output(['ffmpeg','-nostdin','-v','error','-xerror','-threads','3','-i',path,'-an','-filter_threads','1','-vf',filters+',scale=108:192:flags=area','-fps_mode','passthrough','-pix_fmt','rgb24','-f','rawvideo','-'])
    return np.frombuffer(b,'u1').reshape((-1,192,108,3)).astype('float32')
actual=extract(master,"select='eq(mod(n,180),0)+eq(mod(n,180),179)+eq(n,2459)'")
assert len(actual)==len(frames)
check=[]
for f,shot in zip(frames,actual):
    direct=extract(Path('proof')/f'f{f:04}.jpg','null')[0]
    err=float(abs(shot[:133]-direct[:133]).mean())
    check.append(dict(frame=f,meanAbsoluteRGBError=round(err,3)))
    if err>6:raise ValueError(f'Check join at {f} ({err:.3f})')
Path('proof/joins.json').write_text(json.dumps(check,indent=2)+'\n')
print('Matched',len(check),'endpoints. Largest absolute mean',max(r['meanAbsoluteRGBError']for r in check))
