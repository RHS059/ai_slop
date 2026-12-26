"""Check models, episode timing and selected poses without encoding video."""
from build import CAST, ROOT
from pathlib import Path
from PIL import Image, ImageStat
import argparse, json, os, sys, subprocess
import numpy as np

def check_model(key):
    parent = ROOT/key
    manifest = json.loads((parent/'layers'/'model.json').read_text())
    names = {None}
    with np.load(parent/'review'/'mesh.npz',allow_pickle=False) as cache:
        for index,n in enumerate(manifest['nodes']):
            assert n['name'] not in names and n['parent'] in names
            names.add(n['name'])
            if 'strip' in n:
                vertices,faces,palette = (cache[str(index)+k] for k in 'vfc')
                assert vertices.shape[1]==3 and np.isfinite(vertices).all()
                assert faces.shape==(len(palette),4) and faces.max()<len(vertices)
    print(key,len(names)-1,'nodes verified',flush=True)

def check_episode(uid):
    src=ROOT.parent/uid
    story=json.loads((src/'beats.json').read_text())
    assert story['id']==uid and story['fps']==60 and story['frames']==2700
    end=0
    moments=[]
    for beat in story['beats']:
        assert end==beat['start'] and beat['end']>end and beat['text']
        moments += [str(end+.15),str((end+beat['end'])/2),str(beat['end']-.1)]
        end=beat['end']
    assert end==45
    assert (src/'captions.ass').read_text().count('Dialogue:') > 0
    assert json.loads((src/'captions.json').read_text())
    subprocess.run([sys.executable,str(ROOT/'run.py'),uid,*moments],check=True)
    im=Image.open(ROOT/(uid+'-qa.jpg'))
    for i in range(len(moments)):
        x,y=i%6*180,i//6*320
        tile=im.crop((x,y,x+180,y+320))
        assert max(ImageStat.Stat(tile).stddev)>2,(uid,moments[i])
    print(uid,len(moments),'poses checked',flush=True)

if __name__=='__main__':
    options=argparse.ArgumentParser(description=__doc__)
    options.add_argument('episodes',nargs='*')
    args=options.parse_args()
    os.environ['OPENBLAS_NUM_THREADS']='1'
    for key in CAST:
        check_model(key)
    for uid in (args.episodes or [f'E{i:02d}' for i in range(1,8)]):
        check_episode(uid)
