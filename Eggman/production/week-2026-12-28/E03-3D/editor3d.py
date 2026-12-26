"""Load an episode's solid meshes into Blender with animated parented joints."""
from pathlib import Path
from mathutils import Vector, Matrix
import numpy as np
import bpy,sys,json,math
base,dest=map(Path,sys.argv[-2:])
info=json.loads((base/'scene.json').read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
scene=bpy.context.scene
scene.name='E03 • '+dest.stem
scene.render.engine='BLENDER_EEVEE_NEXT'
scene.view_settings.view_transform='Standard'
scene.render.fps=60;scene.render.resolution_percentage=100
scene.render.resolution_x=info['width']*2
scene.render.resolution_y=info['height']*2
scene.unit_settings.system='METRIC'
scale=.01
def rgb(val):
    a=np.asarray(val,dtype='u4')
    c=np.stack([(a>>16)&255,(a>>8)&255,a&255],axis=-1).astype('f')/255.
    return np.where(c<.04045,c/12.92,((c+.055)/1.055)**2.4)
scene.world=bpy.data.worlds.new('Sky')
scene.world.use_nodes=True
scene.world.node_tree.nodes['Background'].inputs[0].default_value=(*rgb(info['bg']).tolist(),1.)
mat=bpy.data.materials.new('Paint • vertex colors')
mat.use_nodes=True
tree=mat.node_tree
bsdf=tree.nodes.get('Principled BSDF')
bsdf.inputs['Roughness'].default_value=.59
n=tree.nodes.new('ShaderNodeVertexColor');n.layer_name='Paint';n.location=(-430,140)
tree.links.new(n.outputs[0],bsdf.inputs['Base Color'])
meshes={}
def get_mesh(index,name):
    if index in meshes:return meshes[index]
    geo=np.load(base/f'{index}.npz')
    points,faces,colors,normals=geo['v']*scale,geo['f'],geo['c'],geo['n']
    me=bpy.data.meshes.new(name)
    me.vertices.add(len(points));me.vertices.foreach_set('co',np.ascontiguousarray(points,dtype='f').ravel())
    me.loops.add(faces.size);me.loops.foreach_set('vertex_index',np.ascontiguousarray(faces,dtype='i').ravel())
    me.polygons.add(len(faces));me.polygons.foreach_set('loop_start',np.arange(0,faces.size,3,dtype='i'))
    me.update(calc_edges=True)
    if info['shader'][index]:
        me.polygons.foreach_set('use_smooth',np.ones(len(faces),bool))
        me.normals_split_custom_set_from_vertices(normals.tolist())
    col=me.color_attributes.new(name='Paint',type='BYTE_COLOR',domain='CORNER')
    rgba=np.ones((len(colors),4),'f')
    rgba[:,:3]=rgb(colors)
    col.data.foreach_set('color',rgba.repeat(3,axis=0).ravel())
    me.materials.append(mat);meshes[index]=me
    return me
collections={}
def attach(ob,group):
    if group not in collections:
        collections[group]=bpy.data.collections.new(group)
        scene.collection.children.link(collections[group])
    collections[group].objects.link(ob)
tracks=np.load(base/'track.npy')
frames=np.asarray(info['frames'])
scene.frame_start=1
scene.frame_end=int(frames[-1]-frames[0]+1) if len(frames)>1 else 240
parts=[]
for i,n in enumerate(info['objects']):
    name=n['name']
    if name=='Camera':
        geo=bpy.data.cameras.new('Perspective');geo.sensor_fit='VERTICAL';geo.sensor_height=36
        geo.lens=info['lenses'][0];geo.clip_start=.01;geo.clip_end=1000
        if len(set(info['lenses']))>1:
            for frame,lens in zip(frames,info['lenses']):
                geo.lens=lens
                geo.keyframe_insert(data_path='lens',frame=int(frame-frames[0]+1))
            for curve in geo.animation_data.action.fcurves:
                for point in curve.keyframe_points:
                    point.interpolation='LINEAR'
    else:geo=get_mesh(n['geo'],name) if n['geo'] is not None else None
    ob=bpy.data.objects.new(name,geo)
    ob['Source index']=i
    attach(ob,n['group'])
    if n['parent'] is not None:ob.parent=parts[n['parent']]
    if geo is None:ob.empty_display_type='SPHERE';ob.empty_display_size=.02
    if name=='Camera':scene.camera=ob
    ob.rotation_mode='QUATERNION'
    parts.append(ob)
    prev=None
    keyed=np.max(np.abs(tracks[:,i]-tracks[0,i]))>2.e-4
    for frame,m in zip(frames,tracks[:,i]):
        loc,rot,size=Matrix(m.tolist()).decompose()
        ob.location=loc*scale
        if prev is not None and rot.dot(prev)<0:rot.negate()
        ob.rotation_quaternion=rot
        ob.scale=size
        if not keyed:break
        prev=rot.copy()
        for channel in ('location','rotation_quaternion','scale'):
            ob.keyframe_insert(data_path=channel,frame=int(frame-frames[0]+1))
    if ob.animation_data:
        for curve in ob.animation_data.action.fcurves:
            for point in curve.keyframe_points:
                point.interpolation='LINEAR'
def sun(label,strength,tint,dir):
    lamp=bpy.data.lights.new(label,'SUN')
    lamp.energy=strength;lamp.color=tint
    lamp.angle=.087
    ob=bpy.data.objects.new(label,lamp)
    attach(ob,'Light and camera')
    ob.location=Vector(dir)*4
    ob.rotation_euler=Vector(dir).to_track_quat('Z','Y').to_euler()
sun('Key',2.35,(1,.952,.87),(-.61,-1,1.1))
sun('Bounce',1.19,(.72,.837,1),(.8,-.65,.44))
sun('Edge',1.7,(.86,.94,1),(.6,.83,1.04))
if info.get('sea') is not None:
    sys.path.insert(0,str(Path(__file__).resolve().parent))
    from blender_sky import install
    install(scene,mat,info['sea'])
scene['Source frame']=int(frames[0]);scene['Frame step']=int(frames[1]-frames[0]) if len(frames)>1 else 0
if len(frames)>1:
    for index,(frame,lens) in enumerate(zip(frames,info['lenses'])):
        if not index or lens!=info['lenses'][index-1]:
            scene.timeline_markers.new(f'Frame {int(frame)}',frame=int(frame-frames[0]+1))
scene.frame_set(1)
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        view=area.spaces.active;view.region_3d.view_perspective='CAMERA'
        view.overlay.show_overlays=False
        view.shading.type='MATERIAL'
        view.shading.use_scene_lights=True;view.shading.use_scene_world=True
notes=bpy.data.texts.new('START HERE')
notes.write('The outfit, shoes, gloves, pupils and head are actual meshes. Rotate joints in Object Mode. Child joints follow their parent. Change the palette in vertex paint mode. The cloud banks are linked ellipsoidal volumes. The World settings control the sun glow and horizon. The episode renderer uses its own geometry scripts and lighting. Edits made here affect only the Blender copy.')
bpy.context.view_layer.update()
bpy.ops.wm.save_as_mainfile(filepath=str(dest),compress=True)
bpy.ops.wm.open_mainfile(filepath=str(dest),load_ui=False)
scene=bpy.context.scene
assert scene.camera and scene.camera.data.type=='PERSP'
for ob in scene.objects:
    if ob.type!='MESH' or ob.name.startswith('Cloud.'):continue
    if ob.name=='Cloud':continue
    assert len(ob.data.polygons) and ob.data.color_attributes['Paint'].domain=='CORNER'
    assert min(ob.dimensions)>0 or ob.name.startswith('Clouds'),ob.name
print(len(scene.objects),'editable objects',sum(len(me.polygons) for me in bpy.data.meshes),'unique triangles',scene.frame_end,'frames',len(bpy.data.actions),'animated nodes')
