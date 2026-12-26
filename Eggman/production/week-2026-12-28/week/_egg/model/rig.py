import bpy as B, numpy as np, os,json,sys,math
from pathlib import Path
from mathutils import Matrix,Vector,Quaternion,Euler
from math import pi,cos,sin,radians
B.ops.wm.read_factory_settings(use_empty=True)
s=B.context.scene;s.name='Eggman | Articulation test'
s.render.engine='BLENDER_EEVEE_NEXT';s.view_settings.view_transform='Standard'
s.view_settings.look='None'
s.render.resolution_x=s.render.resolution_y=1024;s.render.resolution_percentage=100;s.render.fps=24
s.render.image_settings.file_format='PNG';s.render.filepath='//frames/EG_'
s.world=B.data.worlds.new('Studio slate');s.world.use_nodes=True
s.world.node_tree.nodes.get('Background').inputs['Color'].default_value=(.125,.20,.25,1)
s.frame_end=384;s.sync_mode='FRAME_DROP'
s.unit_settings.system='METRIC'
rig=json.loads(Path('layers/model.json').read_text());nodes=rig['nodes'];unit=rig['unit']
m=np.load('review/mesh.npz');tracks=np.load('review/keys.npz');keys=tracks['local'];camera=tracks['cams']
coll=B.data.collections.new('EGGMAN  •  FK');s.collection.children.link(coll)
desk=B.data.collections.new('Review camera');s.collection.children.link(desk)
material=B.data.materials.new('Cel palette  •  RGB');material.use_nodes=True;graph=material.node_tree
graph.nodes.clear();finish=graph.nodes.new('ShaderNodeOutputMaterial');finish.location=(320,0)
source=graph.nodes.new('ShaderNodeVertexColor');source.layer_name='Palette';source.location=(-310,0)
shade=graph.nodes.new('ShaderNodeEmission');shade.inputs[1].default_value=1.
graph.links.new(source.outputs[0],shade.inputs[0]);graph.links.new(shade.outputs[0],finish.inputs[0])
parts={}
for i,p in enumerate(nodes):
 name=p['name']
 if 'strip' in p:
  xyz=m[str(i)+'v']*unit;fc=m[str(i)+'f'];rgba=m[str(i)+'c']
  geo=B.data.meshes.new(name+' • shell')
  geo.from_pydata(xyz.tolist(),[],fc.tolist());geo.update()
  vertex=geo.color_attributes.new(name='Palette',type='BYTE_COLOR',domain='CORNER')
  cc=np.stack([(rgba>>16)&255,(rgba>>8)&255,rgba&255,rgba>>24],axis=1).astype('f')/255
  vertex.data.foreach_set('color_srgb',np.repeat(cc,4,axis=0).ravel())
  geo.color_attributes.active_color_index=0
  geo.materials.append(material)
  ob=B.data.objects.new(name,geo);ob['Layer count']=p['size'][2];ob['Cell count']=p['count'];ob['Source sprite strip']=p['strip']
  ob['Control']='Rotate about the local joint. Children inherit this transform.'
 else:
  ob=B.data.objects.new(name,None);ob.empty_display_type='CIRCLE' if i==0 else 'CUBE';ob.empty_display_size=.46 if i==0 else .12
  ob['Control']='Move the entire actor' if i==0 else 'Translate or rotate the pelvis'
 coll.objects.link(ob);parts[name]=ob
 ob.rotation_mode='XYZ';ob.show_name=False;ob.lock_scale=(True,True,True)
 if p['parent']:ob.parent=parts[p['parent']]
 ob.location=Vector(p['pivot'])*unit-(Vector(nodes[[nd['name'] for nd in nodes].index(p['parent'])]['pivot'])*unit if p['parent'] else Vector())
 ob.lock_location=(i>1 and name not in ['Head','Glasses','Moustache'],)*3
 if i==0:continue
 samples=keys[:,i]
 for prop,enabled in [('rotation_euler',not np.allclose(samples[:,:3,:3],np.eye(3),atol=1e-5)),('location',np.ptp(samples[:,:3,3],axis=0).max()>.00001)]:
  if not enabled:continue
  prev=Euler()
  for frame in sorted(set([1,144,312,313,384]+list(range(144,313,1 if name.startswith(('Hips','UpperLeg','LowerLeg','Foot','Toe')) else 2))+list(range(314,385,2)))):
   mat=Matrix(samples[frame-1])
   if prop=='location':ob.location=unit*mat.translation
   else:
    prev=mat.to_euler('XYZ',prev);ob.rotation_euler=prev
   ob.keyframe_insert(prop,frame=frame,group=name)
 if ob.animation_data:
  ob.animation_data.action.name='Gesture | '+name
  for fc in ob.animation_data.action.fcurves:
   for key in fc.keyframe_points:key.interpolation='LINEAR'
cam=B.data.cameras.new('Orthographic review');ob=B.data.objects.new('Orbit + close view',cam)
desk.objects.link(ob);s.camera=ob
cam.type='ORTHO';cam.clip_start=.01;cam.clip_end=100
cam.passepartout_alpha=1;ob.hide_select=True
for j,(yaw,el,span,x,y,z) in enumerate(camera):
 t=j+1
 if t>144:yaw+=360
 cam.ortho_scale=span*unit;cam.keyframe_insert('ortho_scale',frame=t)
 ob.rotation_euler=(radians(90-el),0,radians(-yaw))
 ob.location=Vector((x,y,z))*unit+ob.rotation_euler.to_matrix()@Vector((0,0,7.5))
 ob.keyframe_insert('rotation_euler',frame=t);ob.keyframe_insert('location',frame=t)
for obj in [ob,cam]:
 for curve in obj.animation_data.action.fcurves:
  for key in curve.keyframe_points:key.interpolation='LINEAR'
for f,title in [(1,'Front • rest'),(37,'Profile'),(73,'Back'),(109,'Profile'),(145,'Weight shift'),(171,'Step'),(198,'Idea'),(243,'Laugh'),(287,'Toe roll'),(312,'Rest'),(313,'Close-up'),(361,'Glasses')]:
 s.timeline_markers.new(title,frame=f)
s['Reference']='Provided four-view turnaround. Local coordinates use +Z up and -Y forward.'
s['Build']='One Blender unit is 100 voxel edges. 34 solid sprite stacks, 2 controls.'
s['Animation']='Frames 1–144 are neutral. Action starts at 145. Face inspection starts at 313.'
s['Shading']='Solid mode / Flat / Attribute. The final single-pixel outline and crisp vote are preview renderer operations.'
readme=B.data.texts.new('START HERE')
readme.write("""DR. EGGMAN    /    SPRITE STACK FK
Use the space bar to play. Numpad 0 leaves the review camera.
Frame 1 is front rest. 37 is the side, 73 the rear. The step and gesture run at 145–312. The last three seconds isolate the head.
Select a named mesh and rotate it in Object Mode. Each origin is a real joint. The outliner's parent tree is the rig. Select Hips to pose the whole body or Root to move the character. L and R are anatomical. Hand moves the fingers and thumb. The cuff stays with the sleeve. Toe is the shoe's front segment.
For your own animation, work in a copy. Return to frame 1, select the EGGMAN collection objects, then Object > Animation > Clear Animation Data. This keeps the neutral local transforms. Alt R resets a rotation. Keep the joint offsets.
Palette colors live in the corner attribute named Palette. Camera renders use emission. The sprite renderer in the companion kit adds a single outline after depth testing.
""")
for area in B.context.screen.areas:
 if area.type=='VIEW_3D':
  v=area.spaces.active;v.region_3d.view_perspective='CAMERA';v.region_3d.view_camera_zoom=11
  v.overlay.show_overlays=False;v.shading.type='SOLID';v.shading.light='FLAT';v.shading.color_type='VERTEX';v.shading.background_type='VIEWPORT';v.shading.background_color=(.145,.20,.238)
  v.shading.show_specular_highlight=False;v.shading.show_object_outline=False
s.frame_set(1);B.context.view_layer.update()
B.context.preferences.filepaths.save_version=0
B.ops.wm.save_as_mainfile(filepath=os.path.abspath('out/Eggman.blend'),compress=True)
