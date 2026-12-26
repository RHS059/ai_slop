"""Native data blocks, external source PNGs are not linked by the scene."""
import bpy as B, numpy as np, os,json,sys,math
from pathlib import Path
from mathutils import Matrix,Vector
from math import pi,radians
B.ops.wm.read_factory_settings(use_empty=True)
s=B.context.scene;s.name='01  /  Eggman • control deck'
lib=B.data.scenes.new('02  /  Prop library')
place=json.loads(Path('review/place.json').read_text())
data=json.loads(Path('layers/model.json').read_text())
n=data['nodes'];gs={g['id']:g for g in data['groups']}
actor=json.loads(Path('actor/model.json').read_text())['nodes']
world=B.data.worlds.new('Midnight');world.use_nodes=True;world.color=(.017,.033,.075)
world.node_tree.nodes.get('Background').inputs['Color'].default_value=(.012,.026,.062,1)
for scene in (s,lib):
 scene.render.engine='BLENDER_EEVEE_NEXT';scene.view_settings.view_transform='Standard'
 scene.view_settings.look='None';scene.world=world;scene.unit_settings.system='METRIC'
 scene.render.resolution_x=2560;scene.render.resolution_y=1360
 scene.render.resolution_percentage=100;scene.render.fps=24
 scene.render.image_settings.file_format='PNG';scene.render.filepath='//frames/deck_'
 scene.frame_end=120
material=B.data.materials.new('Stack palette');material.use_nodes=True
gr=material.node_tree;gr.nodes.clear();o=gr.nodes.new('ShaderNodeOutputMaterial');o.location=(300,0)
c=gr.nodes.new('ShaderNodeVertexColor');c.layer_name='Palette';c.location=(-300,0)
l=gr.nodes.new('ShaderNodeEmission')
gr.links.new(c.outputs[0],l.inputs[0]);gr.links.new(l.outputs[0],o.inputs[0])
cache={}
icons=np.load('review/icons.npz')
paths=[np.load('review/mesh.npz'),np.load('review/actor.npz')]
def mesh(i,name):
 if i>=2000:i-=2000
 if i in cache:return cache[i]
 a=paths[int(i>=1000)]
 j=str(i%1000)
 if j+'v' not in a:return None
 v=a[j+'v']*.01;f=a[j+'f'];rgba=a[j+'c']
 me=B.data.meshes.new(name)
 me.vertices.add(len(v));me.vertices.foreach_set('co',v.ravel())
 me.loops.add(4*len(f));me.loops.foreach_set('vertex_index',f.ravel())
 me.polygons.add(len(f));me.polygons.foreach_set('loop_start',np.arange(len(f),dtype='i')*4)
 me.update(calc_edges=True)
 cols=me.color_attributes.new(name='Palette',type='BYTE_COLOR',domain='CORNER')
 srgb=np.stack([(rgba>>16)&255,(rgba>>8)&255,rgba&255,rgba>>24],axis=1).astype('f')/255
 cols.data.foreach_set('color_srgb',np.repeat(srgb,4,axis=0).ravel())
 me.color_attributes.active_color_index=0;me.materials.append(material);cache[i]=me
 return me
def coll(parent,name):
 co=B.data.collections.new(name);parent.children.link(co);return co
def camera(scene,az,el,target,span,dim):
 cd=B.data.cameras.new('Ortho');co=B.data.objects.new('Camera • '+scene.name[:2],cd)
 scene.collection.objects.link(co);co.hide_select=True;scene.camera=co
 cd.type='ORTHO';cd.ortho_scale=span*.01*dim[0]/dim[1]
 cd.passepartout_alpha=1
 co.rotation_euler=(radians(90-el),0,radians(-az))
 co.location=Vector(target)*.01+co.rotation_euler.to_matrix()@Vector((0,0,24))
 scene.render.resolution_x,scene.render.resolution_y=dim
def build(scene,what):
 bins={};objs={};places=place[what];src=what=='lib'
 for k,g in gs.items():
  co=coll(scene.collection,('' if src else 'Deck • ')+g['label']);bins[k]=co
  if src:
   idx=next(i for i,u in enumerate(n) if u['name']==k)
   co.instance_offset=Vector([q[3] for q in places[str(idx)][2][:3]])*.01
   co.asset_mark();co.asset_data.description=g['desc'] or g['label']
   pv=co.preview_ensure()
   pv.image_size=(256,256)
   rgba=icons[k][::-1].astype(np.float32)/255
   rgba[...,:3]*=rgba[...,3,None]
   pv.image_pixels_float=rgba.ravel()
   pv.is_image_custom=True
   co.asset_data.tags.new('Oddtown');co.asset_data.tags.new('Sprite stack')
 if not src:
  bins['actor']=coll(scene.collection,'Eggman • prop pose')
  bins['tools']=coll(scene.collection,'Service bay • bench')
 for idx,(name,par,mat) in places.items():
  i=int(idx)
  group='tools' if i>=2000 else 'actor' if i>=1000 else n[i]['group']
  geo=mesh(i,name);ob=B.data.objects.new(('' if src else 'Set · ')+name,geo)
  bins[group].objects.link(ob)
  if geo is None:
   ob.empty_display_type='PLAIN_AXES';ob.empty_display_size=.12 if i<1000 else .17
  elif i<1000:
   ob['Strip']=n[i]['strip'];ob['Layers']=n[i]['size'][2];ob['Cell size in cm']=n[i]['cell']
  ob['Stack ID']=i;objs[i]=ob
  ob.rotation_mode='XYZ'
 for idx,(name,par,mat) in places.items():
  ob=objs[int(idx)]
  m=Matrix(mat)
  if par!=None:
   ob.parent=objs[par];m=Matrix(places[str(par)][2]).inverted()@m
  m.translation*=.01;ob.matrix_basis=m
 return objs
libobs=build(lib,'lib');deck=build(s,'stage')
camera(s,4,12,[0,20,166],462,(2560,1360))
camera(lib,17,43,[0,38,60],960,(2240,1536))
# Actual floor under the scene, no painted backdrop. Individual deck panels.
verts=[];fc=[];rgb=[]
def tile(x,y,w,h,z,c):
 j=len(verts);verts.extend([(x-w,y-h,z),(x+w,y-h,z),(x+w,y+h,z),(x-w,y+h,z)])
 fc.append([j,j+1,j+2,j+3]);rgb.extend([(*[q/255 for q in bytes.fromhex(c)],1)]*4)
tile(0,0,11,6,-.025,'0b1425')
for a in range(-9,9):
 for b in range(-4,5):
  x=(a+.5)*1.2;y=(b+.5)*1.2
  tile(x,y,.594,.594,-.012,'344760' if (a+b)%2 else '33455b')
  tile(x,y,.58,.58,-.008,'263651' if (a+b)%2 else '203149')
  if b in (-3,2):
   tile(x,y,.52,.014,-.004,'318891')
floor=B.data.meshes.new('Service deck');floor.from_pydata(verts,[],fc);floor.update()
clr=floor.color_attributes.new(name='Palette',type='BYTE_COLOR',domain='CORNER')
clr.data.foreach_set('color_srgb',np.array(rgb,'f').ravel());floor.materials.append(material)
base=B.data.objects.new('Studio floor',floor);s.collection.objects.link(base);base.hide_select=True
def animate(name,channel,index,values,frames=(1,31,61,91,120)):
 ob=deck[next(i for i,u in enumerate(n) if u['name']==name)] if isinstance(name,str) else deck[name]
 prop='rotation_euler' if channel=='r' else 'location';a=getattr(ob,prop);v=a[index]
 for f,q in zip(frames,values):
  a[index]=v+(radians(q) if channel=='r' else q*.01)
  ob.keyframe_insert(prop,index=index,frame=f)
 for curve in ob.animation_data.action.fcurves:
  for key in curve.keyframe_points:key.interpolation='LINEAR' if abs(values[-1])>=359 else 'BEZIER'
 a[index]=v
def move(k,axis,amount):
 animate(k,'r' if axis<3 else 'l',axis%3,[0,amount,amount*.5,amount*.1,0])
for k,axis,d in [('B / Rotator',2,720),('D / Flux rotor',2,-360),('V / Lift turbine',2,720),('Q / Sweep',1,360)]:
 animate(k,'r',axis,[0,d],(1,120))
for j in range(2,8):
 animate('E'+str(j),'r',2,[0,360],(1,120))
 animate('E'+str(j),'l',2,[0,5*(-1)**j,0,-5*(-1)**j,0])
for j in range(1,8):move('D / Socket '+str(j),5,7)
for k,a,d in [('P / Gauge needle',1,75),('T / Throttle',0,24),('R / Button',5,-2.5),('V / Yoke',1,9),('H / Finger 1',1,17),('H / Finger -1',1,-17),('H / Wrist',2,25),('C / Latch.R',0,55),('C / Latch.L',0,55),('F / Drawer',4,-28),('A / Cradle',0,-12),('A / Traverse',2,12),('A / Recoil',4,16),('J / Leaf',2,-112),('W / Sliding jaw',3,2.5),('V / Vector jet 1',0,12),('V / Vector jet -1',0,12)]:
 move(k,a,d)
for a,f in [('Hero',1),('Mechanism check',31),('Midpoint',61),('Reset',120)]:s.timeline_markers.new(a,frame=f)
s.frame_set(1)
for area in B.context.screen.areas:
 if area.type=='VIEW_3D':
  v=area.spaces.active;v.region_3d.view_perspective='CAMERA';v.region_3d.view_camera_zoom=12
  v.overlay.show_overlays=False;v.shading.type='SOLID';v.shading.light='FLAT';v.shading.color_type='VERTEX'
  v.shading.background_type='WORLD';v.shading.show_specular_highlight=False;v.shading.show_object_outline=False
B.data.texts.new('Start here').write(Path('README.md').read_text())
B.context.preferences.filepaths.save_version=0
B.context.window.scene=lib
B.context.evaluated_depsgraph_get().update()
B.context.window.scene=s
B.context.view_layer.update()
B.ops.wm.save_as_mainfile(filepath=os.path.abspath('out/Eggman-Props.blend'),compress=True)
