"""Read each strip from left to right, decode occupancy separately, cache the exterior."""
from pathlib import Path
import numpy as np, json
from PIL import Image
from functools import lru_cache
path=Path('layers')
setup=json.loads((path/'model.json').read_text())
nodes=setup['nodes'];names=[n['name'] for n in nodes]
def read(n):
 w,h,count=n['size']
 a=np.asarray(Image.open(path/n['strip']).convert('RGBA'))
 if a.shape!=(h,w*count,4): raise ValueError('Incomplete slice or wrong dimensions in '+n['strip'])
 a=a.reshape(h,count,w,4).transpose(1,0,2,3).astype('u4')
 return np.where(a[:,:,:,3]>=128,(a[:,:,:,0]<<16)|(a[:,:,:,1]<<8)|a[:,:,:,2]|0xff000000,0)
def extract(a,separate=False,flat=False):
 # normal +X, -X, +Y, -Y, +Z, -Z; corners CCW as viewed from outside
 pad=np.pad(a,1)
 for k in range(6):
  if flat and k!=4:continue
  dim=2-k//2
  sl=[slice(1,-1)]*3;sl[dim]=slice(0,-2) if k%2 else slice(2,None)
  exposed=(a!=0)&((pad[tuple(sl)]==0)|(separate and dim==0)|flat)
  where=np.column_stack(np.where(exposed))[:,::-1]
  norm=np.zeros(3,dtype='i');norm[k//2]=1-(k%2)*2
  u=np.roll(abs(norm),1);v=np.roll(abs(norm),2)
  if k%2:u,v=v,u
  org=where+np.maximum(0,norm)
  yield k,org,u,v,a[exposed]
def build(name='mesh'):
 pool={}
 for i,n in enumerate(nodes):
  if not 'strip' in n:continue
  grid=read(n)
  pts=[];col=[]
  for k,o,u,v,colors in extract(grid):
   pts.append(np.stack((o,o+u,o+u+v,o+v),axis=1));col.append(colors)
  quads=np.concatenate(pts);rgba=np.concatenate(col)
  w,h,z=n['size'];steps=np.array([1,w+1,(w+1)*(h+1)])
  idx,corners=np.unique(quads@steps,return_inverse=True)
  points=(idx[:,None]//steps)%[w+1,h+1,z+1]
  pool[str(i)+'v']=(n['cell']*(points+np.array(n['origin']))-n['pivot']).astype('f')
  pool[str(i)+'f']=corners.reshape(-1,4).astype('i')
  pool[str(i)+'c']=rgba
 np.savez_compressed('review/'+name+'.npz',**pool)
 print(sum(a.size for key,a in pool.items() if key.endswith('c')),'quads')
if __name__=='__main__':build()
