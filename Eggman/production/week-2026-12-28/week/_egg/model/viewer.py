import numpy as np,json,base64
from pathlib import Path
def encode(a):return base64.b64encode(a).decode()
meta=json.loads(Path('layers/model.json').read_text())
tex={p.name:encode(p.read_bytes()) for p in Path('layers').glob('*.png')}
ani=np.load('review/evaluated.npz')['world'][144:312].astype('<f4')
Path('out/Eggman-Viewer.html').write_text(Path('inspect.template').read_text().replace('__DATA__',json.dumps(meta)).replace('__PNG__',json.dumps(tex)).replace('__MOTION__',encode(ani.tobytes())).replace('778,922',format(sum(n.get('count',0) for n in meta['nodes']),',')))
