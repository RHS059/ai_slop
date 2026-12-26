import bpy,sys,os,random,math
from math import cos, sin, radians as rad, tau, pi, sqrt
from mathutils import Vector as V,Matrix,Euler,Quaternion
from pathlib import Path
import numpy as np
args=sys.argv[sys.argv.index('--')+1:]
shot=args[0]; out=args[1]; w=int(args[2]); samples=int(args[3]); save='save' in args
paint=shot=='paint'
base=Path.cwd()
random.seed(693)
rand=random.uniform; choice=random.choice
def setup():
    bpy.ops.wm.open_mainfile(filepath=str(base/'src/scenes'/ ('Eggman-Paint.blend' if paint else 'Knuckles-Emerald.blend')),load_ui=False)
    sc=bpy.context.scene
    sc.frame_set(163 if paint else 212)
    keep={'Eggman','Knuckles','Brush','Paint','Paintpot','Gem'}
    rem=[ob for ob in bpy.data.objects if not any(c.name in keep for c in ob.users_collection)]
    bpy.data.batch_remove(ids=rem)
    bpy.data.batch_remove(ids=[c for c in bpy.data.collections if c.name not in keep])
    for ob in sc.objects: ob.animation_data_clear()
    sc.timeline_markers.clear()
    bpy.ops.outliner.orphans_purge(do_recursive=True)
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
    sc.cycles.adaptive_threshold=.05
    sc.cycles.blur_glossy=.45
    sc.cycles.use_light_tree=True
    sc.cycles.pixel_filter_type='BLACKMAN_HARRIS'
    sc.cycles.filter_width=1.5
    sc.cycles.caustics_reflective=False;sc.cycles.caustics_refractive=False
    sc.view_settings.view_transform='AgX'
    sc.view_settings.look='AgX - Very High Contrast'
    sc.view_settings.exposure=-.74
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
        a=nt.nodes.new('ShaderNodeVertexColor');a.layer_name='Paint';a.location=(-550,280);src=a.outputs[0]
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
def prepare():
    coat=material('E03 | Scarlet',None,.47,0,0,.035,1.12)
    glass=material('E03 | Optics',None,.18,.32,.13,.35,1.2)
    eyes=material('E03 | Eyes',None,.31,.01,.40,.08,1.1)
    gloves=material('E03 | Gloves',None,.57)
    paintmat=material('E03 | Wet paint',None,.3,.0,0,.08)
    straps=material('E03 | Leather',None,.51,0,0,.05,1.16)
    brass=material('E03 | Brass',None,.28,.54,0,.18)
    fac=material('E03 | Master Emerald',None,.12,.33,.38,.2,1.1)
    fac.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value=.16
    for name in ['Eggman','Knuckles','Gem','Brush','Paint','Paintpot']:
        if not bpy.data.collections.get(name):continue
        for o in bpy.data.collections[name].objects:
            if o.type!='MESH':continue
            key=o.name.split('.')[0]
            if name in ('Eggman','Knuckles'):
                m=glass if key in ('Glasses','Goggles') else eyes if key in ('Eye','Pupil') else gloves if key in ('Hand','Fingers','Cuff','Thumb','Spike0','Spike1') else coat
                if key not in ('Eye','Pupil'):
                    a=o.modifiers.new('Surface polish','SMOOTH');a.factor=.62;a.iterations=5 if key not in ('Nose','Glasses','Goggles') else 2
            elif name=='Gem':
                idx=int(o.name.split('.')[1]) if '.' in o.name else 0
                m=fac if key=='E3 / Facet' else brass if idx%14 in (4,6,12,13) else straps
            elif name=='Brush':m=brass if key=='Brush' and o.name in ('Brush.003','Brush.004','Brush.005','Brush.006') else coat
            elif name=='Paint':m=paintmat
            else:m=brass
            o.material_slots[0].link='OBJECT';o.material_slots[0].material=m
def daylight():
    col('Light and camera')
    nt=sc.world.node_tree
    bg=nt.nodes['Background'];bg.inputs[0].default_value=(*rgb('79acdf'),1);bg.inputs[1].default_value=.38
    lamp('Amber sun',(-5,3,5),(0,0,0),'ffe5ad',6.2,3,'SUN')
    lamp('Large silk',(2.0,-3.7,3.9),(-.25,-.5,1.62),'ffe7d2',185,1.8)
    lamp('Amber rim',(-1.8,.95,3.1),(-.24,-.56,1.54),'ffa145',315,1.1)
    lamp('Cool edge',(2.4,.5,1.83),(0,-.35,1.43),'60dbff',104,.64,'AREA',1.5)
    lamp('Gem bounce',(-.25,-.68,1.23),(-.4,-.93,1.88),'26ffa6',4.5,.21,'POINT')
    if shot=='wide':
        camera((1.8,-14.6,5.1),(0,0,1.09),29,7.5,(0,-.2,.9))
    elif paint:
        camera((.75,-3.88,1.37),(-.154,-.63,1.322),45,2.1,(-.22,-.71,1.35))
    else:
        camera((-.68,-3.06,1.66),(0,-.32,1.30),43,2.3,(0,-.34,1.4))
def finish():
    bpy.context.view_layer.update()
    sc.render.engine = 'BLENDER_EEVEE_NEXT'
    sc.eevee.taa_render_samples = samples
    sc.render.use_compositing = False
    if save:
        for area in bpy.context.screen.areas:
            if area.type=='VIEW_3D':
                view=area.spaces.active;view.region_3d.view_perspective='CAMERA';view.overlay.show_overlays=False
        bpy.ops.outliner.orphans_purge(do_recursive=True)
        destination = sc.render.filepath
        sc.render.filepath = '//' + Path(destination).name
        bpy.ops.wm.save_as_mainfile(filepath=str(base/(out+'.blend')),compress=True)
        sc.render.filepath = destination
    bpy.ops.render.render(write_still=True)
prepare()
daylight()
if paint:
    for o in bpy.data.collections['Paintpot'].objects:
        o.location+=V((-.156,.26,-.027))
for part in ['ruin.py', 'effects.py'] + (['wide.py'] if shot=='wide' else []):
    exec(compile((base / part).read_text(), part, 'exec'))
finish()
