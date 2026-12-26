import bpy as B, json, numpy as np
from pathlib import Path
s=B.context.scene;rig=json.loads(Path('layers/model.json').read_text());nodes=rig['nodes'];unit=rig['unit']
meshes=0
for n in nodes:
 ob=B.data.objects[n['name']]
 assert (ob.parent.name if ob.parent else None)==n['parent']
 if ob.type=='MESH':
  assert len(ob.data.polygons)>0 and ob.data.color_attributes['Palette'];meshes+=1
  assert all(p.loop_total==4 for p in ob.data.polygons)
frames=[];views=[]
for f in range(1,s.frame_end+1):
 s.frame_set(f)
 mats=np.array([B.data.objects[n['name']].matrix_world for n in nodes])
 mats[:,:3,3]/=unit
 if f==1:
  assert np.allclose(mats[:,:3,3],[n['pivot'] for n in nodes],atol=1e-4)
  assert np.allclose(mats[:,:3,:3],np.eye(3),atol=1e-5)
 frames.append(mats)
 M=np.array(s.camera.matrix_world.inverted());M[:3,3]/=unit
 views.append((M,s.camera.data.ortho_scale/unit))
np.savez('review/evaluated.npz',world=np.array(frames,dtype='f'),view=np.stack([v[0] for v in views]),span=[v[1]for v in views])
print('VALIDATED',meshes,len(frames),sum(len(m.polygons) for m in B.data.meshes),'quads')
