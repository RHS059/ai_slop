"""Pack the existing three-dimensional cast and E03 motion for a small shooting file."""
from pathlib import Path
import argparse,gzip,json,zipfile,io
import numpy as np
root=Path(__file__).resolve().parent
args=argparse.ArgumentParser()
args.add_argument('--week',type=Path,default=root/'../../plan/week.zip')
args.add_argument('--shot',type=Path,default=root/'../../studio-film/full/shot06')
cfg=args.parse_args()
data=root/'data'
data.mkdir(exist_ok=True)
def write(name,entries,arrays):
    (data/(name+'.json')).write_text(json.dumps(entries,separators=(',',':')))
    blob=b''.join(a.tobytes() for a in arrays)
    (data/(name+'.gz')).write_bytes(gzip.compress(blob,compresslevel=6,mtime=0))
def pack(node,arrays,v,n,c,f):
    node['vertices']=len(v);node['indices']=f.size
    arrays.extend((v.astype('<f4'),np.clip(127*n,-127,127).astype('i1'),np.clip(c,0,255).astype('u1'),f.astype('<u4')))
with zipfile.ZipFile(cfg.week) as z:
    for cast in ['sonic','tails']:
        base=next(a.split('layers/')[0] for a in z.namelist() if a.endswith('/'+cast+'/layers/model.json'))
        src=json.loads(z.read(base+'layers/model.json'))['nodes']
        mesh=np.load(io.BytesIO(z.read(base+'review/mesh.npz')))
        parts=[];buffers=[]
        for i,o in enumerate(src):
            name=o['name']
            row={k:o[k] for k in ('name','pivot','parent')}
            parts.append(row)
            if str(i)+'v' not in mesh:continue
            v,f,c=[mesh[str(i)+x] for x in 'vfc']
            q=v[f];norm=np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0])
            smooth=np.zeros_like(v)
            np.add.at(smooth,f.ravel(),np.repeat(norm,4,axis=0))
            smooth/=np.maximum(np.linalg.norm(smooth,axis=1,keepdims=True),1.e-6)
            ids,inv=np.unique(f.astype('int64').ravel()*2**32+np.repeat(c,4).astype('int64'),return_inverse=True)
            vi=ids>>32
            color=(ids[:,None]>>[16,8,0])&255
            triangles=inv.reshape(-1,4)[:,[0,1,2,0,2,3]]
            pack(row,buffers,v[vi],smooth[vi],color,triangles)
        write(cast,parts,buffers)
manifest=json.loads((cfg.shot/'manifest.json').read_text())
meshes=[];buffers=[]
for i,b in enumerate(manifest['batches']):
    if i>=19:continue
    a=np.fromfile(cfg.shot/'geometry.bin','<f4',b['count']*9,offset=b['start']).reshape((-1,9))
    tri=np.fromfile(cfg.shot/'geometry.bin','<u4',b['elements'],offset=b['index'])
    row={'name':manifest['channels'][b['motion']], 'motion':b['motion']}
    pack(row,buffers,a[:,:3],a[:,3:6],np.power(np.maximum(a[:,6:9],0),.455)*255,tri)
    meshes.append(row)
motion=[f['motion'][:14] for f in manifest['frames']]
write('eggman',dict(meshes=meshes,poses=motion),buffers)
