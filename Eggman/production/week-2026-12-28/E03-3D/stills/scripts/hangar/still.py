import bpy,sys,os,random,math
from math import cos, sin, radians as rad, tau, pi, sqrt
from mathutils import Vector as V,Matrix,Euler,Quaternion
from pathlib import Path
import numpy as np
args=sys.argv[sys.argv.index('--')+1:]
shot=args[0]; out=args[1]; w=int(args[2]); samples=int(args[3]); save='save' in args
base=Path.cwd()
random.seed(693)
rand=random.uniform; choice=random.choice
def setup():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene
    sc.name='E03 | '+shot.title()
    sc.render.engine='CYCLES'
    sc.render.resolution_x=w
    sc.render.resolution_y=round(w*16/9)
    sc.render.resolution_percentage=100
    sc.cycles.use_denoising=False
    sc.cycles.samples=samples
    sc.cycles.max_bounces=4; sc.cycles.diffuse_bounces=2; sc.cycles.glossy_bounces=3
    sc.cycles.sample_clamp_indirect=2; sc.cycles.sample_clamp_direct=16
    sc.cycles.use_adaptive_sampling=True
    sc.cycles.adaptive_threshold=.086
    sc.cycles.blur_glossy=.45
    sc.cycles.use_light_tree=True
    sc.cycles.pixel_filter_type='BLACKMAN_HARRIS'
    sc.cycles.filter_width=1.5
    sc.cycles.caustics_reflective=False;sc.cycles.caustics_refractive=False
    sc.view_settings.view_transform='AgX'
    sc.view_settings.look='AgX - Very High Contrast'
    sc.view_settings.exposure=-.86
    sc.render.image_settings.file_format='PNG'
    sc.render.image_settings.color_mode='RGB'
    sc.render.filepath=str(base/(out+'.png'))
    sc.frame_start=1;sc.frame_end=1;sc.frame_set(1)
    bpy.context.preferences.filepaths.save_version=0
    sc.world=bpy.data.worlds.new('E03 sky')
    sc.world.use_nodes=True
    return sc
sc=setup()
def rgb(c):
    if type(c)!=str:return tuple(c)
    return tuple(((int(c[j:j+2],16)/255+.055)/1.055)**2.4 for j in (0,2,4))
def col(name):
    global group
    group=bpy.data.collections.get(name)
    if not group:
        group=bpy.data.collections.new(name)
        sc.collection.children.link(group)
def obj(name,data,loc=(0,0,0)):
    o=bpy.data.objects.new(name,data);group.objects.link(o);o.location=loc;return o
def look(o,p):o.rotation_euler=(V(p)-o.location).to_track_quat('-Z','Y').to_euler()
def lamp(name,loc,tar,clr,pow,size=1,kind='AREA',sy=0):
    d=bpy.data.lights.new(name,kind);d.energy=pow;d.color=rgb(clr)
    if kind=='AREA':
        d.shape='RECTANGLE' if sy else 'DISK';d.size=size
        if sy:d.size_y=sy
    if kind=='SUN':d.angle=rad(size)
    if kind=='POINT':d.shadow_soft_size=size
    o=obj(name,d,loc);look(o,tar);return o
def camera(loc,tar,lens,fstop=2.8,focus=None):
    d=bpy.data.cameras.new('Vertical cinema');d.sensor_fit='VERTICAL';d.sensor_height=36;d.lens=lens;d.clip_start=.04;d.clip_end=600
    o=obj('Hero',d,loc);look(o,tar)
    d.dof.use_dof=True;d.dof.focus_distance=(V(focus or tar)-V(loc)).length;d.dof.aperture_fstop=fstop;d.dof.aperture_blades=8
    sc.camera=o
    return o
def material(name,c=None,rough=.48,metal=0,emit=0,coat=0,sat=1.0):
    m=bpy.data.materials.new(name);m.use_nodes=True
    nt=m.node_tree;bs=nt.nodes['Principled BSDF']
    bs.inputs['Roughness'].default_value=rough
    bs.inputs['Metallic'].default_value=metal
    bs.inputs['Coat Weight'].default_value=coat
    bs.inputs['Coat Roughness'].default_value=.22
    if c is None:
        a=nt.nodes.new('ShaderNodeVertexColor');a.layer_name='StackColor';a.location=(-550,280);src=a.outputs[0]
        if sat!=1:
            b=nt.nodes.new('ShaderNodeHueSaturation');b.inputs['Saturation'].default_value=sat;b.location=(-290,280);nt.links.new(src,b.inputs['Color']);src=b.outputs['Color']
        for key in (['Base Color','Emission Color'] if emit else ['Base Color']):nt.links.new(src,bs.inputs[key])
    else:
        bs.inputs['Base Color'].default_value=(*rgb(c),1)
        bs.inputs['Emission Color'].default_value=(*rgb(c),1)
    bs.inputs['Emission Strength'].default_value=emit
    return m
def mesh(name,v,f,mat,loc=(0,0,0),smooth=False,bevel=0):
    me=bpy.data.meshes.new(name);me.from_pydata(v,[],f);me.update()
    o=obj(name,me,loc);me.materials.append(mat)
    if smooth:me.polygons.foreach_set('use_smooth',np.ones(len(f),bool))
    if bevel:
        mod=o.modifiers.new('Radius','BEVEL');mod.width=bevel;mod.segments=2;mod.harden_normals=True
    return o
def cyl(name,loc,r,h,mat,n=16,bevel=0,r2=None,phase=0):
    v=[(rr*cos(tau*i/n+phase),rr*sin(tau*i/n+phase),z)for rr,z in [(r,-h/2),(r if r2 is None else r2,h/2)]for i in range(n)]
    f=[(i,(i+1)%n,(i+1)%n+n,i+n)for i in range(n)]
    f.extend([list(range(n))[::-1],list(range(n,2*n))])
    return mesh(name,v,f,mat,loc,bevel=bevel)
def box(name,loc,dims,mat,bv=0,rot=(0,0,0)):
    x,y,z=[i/2 for i in dims]
    o=mesh(name,[(-x,-y,-z),(x,-y,-z),(x,y,-z),(-x,y,-z),(-x,-y,z),(x,-y,z),(x,y,z),(-x,y,z)],[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],mat,loc,bevel=bv);o.rotation_euler=rot;return o
def tube(name,pt1,pt2,r,mat,n=12,bv=0,r2=None):
    d=V(pt2)-V(pt1);o=cyl(name,(V(pt2)+V(pt1))/2,r,d.length,mat,n,bv,r2);o.rotation_euler=d.to_track_quat('Z','Y').to_euler();return o
def finish():
    bpy.context.view_layer.update()
    sc.render.engine = 'BLENDER_EEVEE_NEXT'
    sc.eevee.taa_render_samples = samples
    sc.render.use_compositing = False
    if save:
        for area in bpy.context.screen.areas:
            if area.type=='VIEW_3D':
                view=area.spaces.active;view.region_3d.view_perspective='CAMERA';view.overlay.show_overlays=False
        blocks = {}
        for o in sc.objects:
            if o.type == 'MESH' and getattr(o.data, 'library_weak_reference', None):
                old = o.data
                if old not in blocks:
                    blocks[old] = old.copy()
                o.data = blocks[old]
        bpy.ops.outliner.orphans_purge(do_recursive=True)
        destination = sc.render.filepath
        sc.render.filepath = '//' + Path(destination).name
        bpy.ops.wm.save_as_mainfile(filepath=str(base/(out+'.blend')),compress=True)
        sc.render.filepath = destination
    bpy.ops.render.render(write_still=True)
exec(compile((base / 'hangar.py').read_text(), 'hangar.py', 'exec'))
finish()
