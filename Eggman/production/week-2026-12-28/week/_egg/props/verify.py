import bpy as B,numpy as np,json
from pathlib import Path
p=json.loads(Path('review/place.json').read_text())
cache=[np.load('review/mesh.npz'),np.load('review/actor.npz')]
data=json.loads(Path('layers/model.json').read_text())
def frame(s,f):
 s.frame_set(f)
 return {o['Stack ID']:o for o in s.objects if 'Stack ID' in o}
m={}
for k,scene in [('lib','02'),('stage','01')]:
 s=next(z for z in B.data.scenes if z.name.startswith(scene))
 B.context.window.scene=s
 obs=frame(s,1)
 assert len(obs)==len(p[k])
 if k=='lib':
  assert len([c for c in s.collection.children if c.asset_data])==23
  for co in s.collection.children:
   if co.asset_data:assert co.preview and co.preview.image_size[0]==256,co.name
  assert not any(o.animation_data for o in obs.values())
 for i,o in obs.items():
  label,par,a=p[k][str(i)]
  assert (o.parent['Stack ID']if o.parent else None)==par
  v=np.array(o.evaluated_get(B.context.evaluated_depsgraph_get()).matrix_world)
  v[:3,3]*=100
  if k=='stage':m[str(i)]=v
  assert np.max(abs(v-np.array(a)))<.0004,(i,label,v,a)
  if o.type=='MESH':
   mesh=o.data;idx=str(i%1000);src=cache[int(1000<=i<2000)]
   assert not mesh.uv_layers
   vertices=np.empty((len(mesh.vertices),3),'f');mesh.vertices.foreach_get('co',vertices.ravel())
   assert np.max(abs(vertices*100-src[idx+'v']))<.0001
   faces=np.empty((len(mesh.polygons),4),'i');mesh.loops.foreach_get('vertex_index',faces.ravel())
   assert np.array_equal(faces,src[idx+'f'])
   col=mesh.color_attributes['Palette'];t=np.empty((len(col.data),4),'f')
   col.data.foreach_get('color_srgb',t.ravel())
   R,G,V,A=np.rint(t[::4]*255).astype('u4').T
   assert np.array_equal(R<<16|G<<8|V|A<<24,src[idx+'c'])
 print(s.name,len(obs),'nodes checked')
 if k=='stage':
  def key(name):return next(j for j,q in enumerate(data['nodes']) if q['name']==name)
  for q in [1,16,31,46,61,76,91,106,120]:
   s.frame_set(q);B.context.view_layer.update()
   for j in obs:
    mat=np.array(obs[j].matrix_world);mat[:3,3]*=100
    assert np.isfinite(mat).all() and abs(np.linalg.det(mat)-1)<1e-5
    if q==120:assert np.allclose(mat,m[str(j)],atol=.0005),j
   if q==31:
    for j in ['B / Rotator','T / Throttle','J / Leaf','H / Wrist','A / Recoil','R / Button','P / Gauge needle','V / Vector jet 1']:
     v=key(j);a=np.array(obs[v].matrix_world);a[:3,3]*=100
     assert not np.allclose(a,m[str(v)],atol=.001)
  # Wrist socket attachment during a deliberately exaggerated forearm turn.
  s.frame_set(1)
  for j,part in [(1011,'E1'),(1024,'R')]:
   tool=obs[key(part)];arm=obs[j]
   local=np.array(arm.matrix_world.inverted()@tool.matrix_world)
   for _ in range(4):
    arm.rotation_euler.x+=.1;B.context.view_layer.update()
    assert np.max(abs(np.array(arm.matrix_world.inverted()@tool.matrix_world)-local))<.0001
  print('Mechanism motion, grip inheritance and loop closure pass')
np.savez('review/reopened.npz',**m)
