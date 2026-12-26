"""Smooth closed meshes of implicit solid volumes, with named rigid joints."""
from pathlib import Path
import numpy as np,json
root=Path(__file__).resolve().parent / 'meshes'
root.mkdir(exist_ok=True)
parts={}
def solid(node,material,offset,palette,cell=1.):
    # Build the boundary dual to the sign changes of the 3D material field.
    # Each grid cube touching the surface contributes one shared vertex.
    arr=np.pad(material.astype('u1'),1)
    dims=arr.shape
    steps=np.array([1,dims[2],dims[1]*dims[2]],np.int32)
    faces=[];colors=[]
    for axis in range(3):
        s=steps[axis];a=steps[(axis+1)%3];b=steps[(axis+2)%3]
        lo=[slice(None)]*3;hi=lo.copy();lo[2-axis]=slice(None,-1);hi[2-axis]=slice(1,None)
        crossings=np.ravel_multi_index(np.nonzero((arr[tuple(lo)]!=0) != (arr[tuple(hi)]!=0)),dims).astype('i')
        p=arr.ravel()[crossings]
        f=crossings[:,None]+np.array([-a-b,-b,0,-a],np.int32)
        flip=p==0
        f[flip]=f[flip,::-1]
        faces.append(f);colors.append(np.where(p,p,arr.ravel()[crossings+s]))
    idx,inverse=np.unique(np.concatenate(faces),return_inverse=True)
    quads=inverse.reshape(-1,4).astype('i')
    points=(idx[:,None]//steps)%dims[::-1]
    v=(points+offset).astype('f')
    col=palette[np.concatenate(colors)] | np.uint32(0xff000000)
    # Taubin-style smoothing relaxes the contour without shrinking the silhouette.
    src=quads.ravel();dst=quads[:,[1,2,3,0]].ravel()
    n=np.bincount(src)
    for w in [.55,.47,.46,-.26,.52]:
        for dim in range(3):
            v[:,dim]+=w*(np.bincount(src,weights=v[dst,dim])/n-v[:,dim])
    v=v*cell-np.array(node['pivot'],'f')
    f=quads[:,[0,1,2,0,2,3]].reshape(-1,3)
    count=len(parts)//3; key=str(count)
    parts[key+'v']=v;parts[key+'f']=f;parts[key+'c']=col.repeat(2)
    node.update(mesh=count,triangles=int(len(f)))
def save_model(name,nodes):
    (root/(name+'.json')).write_text(json.dumps(dict(unit=.01,nodes=nodes),indent=1,default=float))
    np.savez_compressed(root/(name+'.npz'),**parts)
    print(name,len(nodes),'joints',sum(v.get('triangles',0) for v in nodes),'triangles',flush=True)
