"""Extract E03's authored 3D scenes and animate them at 60 Hz for Shorts Studio.
Usage from the project root: blender -b -t 3 -P full/director/film.py -- 1 2
"""
import os,sys,bpy,bmesh,math,time,json,random,glob
import numpy as np
from pathlib import Path
from mathutils import Vector as V,Euler,Matrix,Quaternion
from math import sin,cos,tan,atan,pi,tau,sqrt,exp,radians as rad
app=Path(__file__).resolve().parent
dst=app.parent
root=dst.parent
orig=root/'stage/src/scenes'
bounds=[0,4,8.4,10,11.9,14.35,16,22,24.1,28,34,36,40,45]
cuts=[dict(shot='shot%02d'%i,start=round(a*60),end=round(b*60)) for i,(a,b) in enumerate(zip(bounds,bounds[1:]),1)]
# Leave the original shot IDs stable while intercutting a return to the hangar.
cuts[9]['end']=1836
cuts.extend([dict(shot='shot14',start=1836,end=1911),dict(shot='shot15',start=1911,end=2040)])
(dst/'timeline.json').write_text(json.dumps(sorted(cuts,key=lambda cut:cut['start']),indent=2))
I=Matrix.Identity(4); T=Matrix.Translation
def sca(x,y=None,z=None):return Matrix.Diagonal((x,x if y is None else y,x if z is None else z,1.))
def rot(x=0,y=0,z=0):return Euler(tuple(rad(j)for j in (x,y,z))).to_matrix().to_4x4()
def about(pt,mat):return T(pt)@mat@T(-V(pt))
def clip(v):return min(1,max(0,v))
def lerp(a,b,s):return a*(1-s)+b*s
def tween(a,b,s):return V(a).lerp(V(b),s)
def S(a,b):u=clip((t-a)/(b-a));return u*u*(3.-2.*u)
def ease(a,b):return lerp(clip((t-a)/(b-a)),S(a,b),.56)
def A(a,b,c,d):return S(a,b)*(1-S(c,d))
def flat(m):return [round(x,7)for row in m.transposed() for x in row]
def cam(eye,aim,lens=42,focus=None,roll=0):
    eye=V(eye);aim=V(aim)
    frame['camera']=dict(matrix=flat(T(eye)@(aim-eye).to_track_quat('-Z','Y').to_matrix().to_4x4()@rot(z=roll)),fov=2*atan(18/lens),focus=(V(focus)-eye).length if focus is not None else (aim-eye).length)
def orbit(aim,span,az,el,lens=42,focus=None,roll=0):
    d=span*lens/36
    cam(V(aim)+rot(-el,0,az).to_3x3()@V((0,-d,0)),aim,lens,focus,roll)
def load(spec,env):
    global scene,OB,envtype
    envtype=data['environment']=env
    path=next(root.glob(spec))
    bpy.ops.wm.open_mainfile(filepath=str(path),load_ui=False)
    scene=bpy.context.scene;OB=scene.objects
    scene.render.engine='BLENDER_EEVEE_NEXT'
    print('Source',path.name,len(OB),'objects',flush=True)
def group(o):return o.users_collection[0].name
def channel(key):
    if key is None:return None
    return tracks.setdefault(key,len(tracks))
def bind(o,layer='hero',key=None,mat=None):
    if not o.hide_render and o.type in ('MESH','CURVE','FONT') and o.active_material:
        members.append((o,layer,channel(key),mat))
def move(key,mat):
    if key in tracks:frame['motion'][tracks[key]]=flat(mat)
def hide(key):
    if key in tracks:frame['hidden'].append(tracks[key])
def field(block,name,n,dtype=np.float32):
    result=np.empty(len(block)*n,dtype=dtype)
    block.foreach_get(name,result)
    return result.reshape(-1,n)
def props(mat,painted=False):
    if isinstance(mat,dict):return mat
    nodes=mat.node_tree.nodes if mat.use_nodes else []
    p=next((n for n in nodes if n.type=='BSDF_PRINCIPLED'),None)
    color=list(p.inputs['Base Color'].default_value[:3]) if p else list(mat.diffuse_color[:3])
    ramps=[n for n in nodes if n.type=='VALTORGB'];emitters=[n for n in nodes if n.type=='EMISSION']
    emission=p.inputs['Emission Strength'].default_value if p else 0
    if not p and emitters:
        color=list(emitters[0].inputs['Color'].default_value[:3])
        emission=emitters[0].inputs['Strength'].default_value
    if ramps:
        points=ramps[0].color_ramp.elements
        color=list(points[0].color[:3]);end=list(points[-1].color[:3])
    elif painted:end=color=[1.,1.,1.]
    else:end=color
    return dict(material=mat.name,color=color,high=end,rough=p.inputs['Roughness'].default_value if p else .5,metal=p.inputs['Metallic'].default_value if p else 0,emission=emission)
def mat(name,c=(1,1,1),r=.47,m=0.,e=0.):
    if type(c)==str:c=[((v/255+.055)/1.055)**2.4 for v in bytes.fromhex(c)]
    return dict(material=name,color=c,high=c,rough=r,metal=m,emission=e)
def unit(a):return a/np.maximum(1.e-7,np.linalg.norm(a,axis=1,keepdims=True))
def export():
    bpy.context.view_layer.update()
    dep=bpy.context.evaluated_depsgraph_get()
    batches={}
    for ob in OB:
        if ob.type=='LIGHT' and not ob.hide_render:data['lights'][ob.name]=dict(position=list(ob.matrix_world.translation),energy=ob.data.energy,color=list(ob.data.color),type=ob.data.type)
    for ob,layer,k,over in members:
        ev=ob.evaluated_get(dep)
        world=np.array(ev.matrix_world,dtype='f')
        me=ev.to_mesh()
        if not me:continue
        me.calc_loop_triangles()
        if not me.loop_triangles:ev.to_mesh_clear();continue
        pos=field(me.vertices,'co',3)@world[:3,:3].T+world[:3,3]
        normal=unit(field(me.corner_normals,'vector',3)@np.linalg.inv(world[:3,:3]))
        idx=field(me.loops,'vertex_index',1,np.int32).ravel()
        tri=field(me.loop_triangles,'loops',3,np.int32)
        attr=me.color_attributes.get('Paint') or me.color_attributes.get('StackColor')
        c=np.ones((len(idx),3),dtype=np.float32)
        if attr is not None:
            col=field(attr.data,'color',4)[:,:3]
            c=col if attr.domain=='CORNER' else col[idx]
        if over is not None or len(ob.material_slots)==1:
            mats=[(props(over or ob.active_material,attr is not None),None)]
        else:
            ms=field(me.loop_triangles,'material_index',1,np.int32).ravel()
            mats=[(props(slot.material,attr is not None),ms==i)for i,slot in enumerate(ob.material_slots) if slot.material]
        if mats[0][0]['material'] in ('E03 | Scarlet','E03 | Gloves','Pilot • red enamel','Pilot • glove seals','V | Egg Mobile') and len(idx)>150:
            n=len(pos)
            def channels(ids,v):return np.column_stack([np.bincount(ids,weights=v[:,j],minlength=n)for j in range(3)])
            vn=unit(channels(idx,normal));edges=field(me.edges,'vertices',2,np.int32)
            left=edges.ravel();right=edges[:,::-1].ravel()
            degree=np.bincount(left,minlength=n)[:,None]
            for _ in range(8 if envtype!='hangar' else 5):vn=unit(vn*(degree*.5)+channels(left,vn[right]))
            normal=vn[idx]
        geom=np.column_stack([pos[idx],normal,c]).astype('<f4')
        for p,mask in mats:
            if mask is not None:
                sub=tri[mask]
                if not len(sub):continue
                ids,sub=np.unique(sub.ravel(),return_inverse=True);g=geom[ids]
            else:sub=tri.ravel();g=geom
            bat=batches.setdefault((layer,p['material'],k),dict(layer=layer,**p,geometry=[],indices=[],count=0))
            if k is not None:bat['motion']=k
            bat['geometry'].append(g)
            bat['indices'].append(sub.ravel()+bat['count']);bat['count']+=len(g)
        ev.to_mesh_clear()
    tmp=out/'geometry.tmp'
    with tmp.open('wb')as f:
        for bat in batches.values():
            geometry=np.vstack(bat.pop('geometry'));idx=np.hstack(bat.pop('indices')).astype('<u4')
            if len(geometry)>150:
                _,keep,reindex=np.unique(geometry.view('V36').ravel(),return_index=True,return_inverse=True)
                geometry=geometry[keep];idx=reindex.ravel()[idx].astype('<u4')
            bat['count']=len(geometry)
            bat['start']=f.tell();geometry.tofile(f)
            bat['index']=f.tell();bat['elements']=len(idx)
            idx.tofile(f);data['batches'].append(bat)
    tmp.replace(out/'geometry.bin')
    print(len(batches),'batches',sum(b['elements']//3 for b in batches.values()),'triangles',flush=True)
class Rig:
    """Drive rigid mesh groups by the difference from each joint's authored rest matrix."""
    def __init__(self,items,keys,prefix=''):
        self.items=items;self.keys=set(keys);self.prefix=prefix
        self.parents={n:o.parent.name if o.parent and o.parent.name in items else None for n,o in items.items()}
        self.local={n:o.matrix_basis.copy() for n,o in items.items()}
        self.ref={n:o.matrix_world.copy().inverted_safe() for n,o in items.items()}
    def bind(self,o,lay='hero',mat=None):
        who=o.name
        while who and who not in self.keys:who=self.parents.get(who)
        bind(o,lay,self.prefix+who if who else None,mat)
    def pose(self,overrides={},parent=I):
        self.world={None:parent}
        def fk(n):
            if n not in self.world:
                par=fk(self.parents[n]);m=self.local[n]
                if n in overrides:
                    d=overrides[n]
                    if type(d) in (tuple,list):m=T(m.translation)@rot(*d)@Matrix.Diagonal((*m.to_scale(),1.))
                    else:m=m@d
                self.world[n]=par@m
            return self.world[n]
        for n in self.keys:move(self.prefix+n,fk(n)@self.ref[n])
        return fk
def original_motion(name,groups):
    path=orig/(name+'.blend')
    with bpy.data.libraries.load(str(path),link=False)as(src,d):
        names=[n for n in src.objects if n in OB and group(OB[n]) in groups]
        d.objects=names.copy()
    return {n:o.animation_data.action.fcurves[:] for n,o in zip(names,d.objects) if o and o.animation_data and o.animation_data.action}
def sample(curves,time):
    values=[c.evaluate(time) for c in curves]
    return Matrix.LocRotScale(V(values[:3]),Quaternion(values[3:7]).normalized(),V(values[7:10]))
def shrine(paint):
    load('stage/0%d*.blend'%(2 if paint else 3),'shrine')
    groups=['Eggman','Brush','Paint'] if paint else ['Knuckles','Gem']
    actions=original_motion('Eggman-Paint' if paint else 'Knuckles-Emerald',groups)
    objects={o.name:o for o in OB if group(o) in groups}
    rig=Rig(objects,actions.keys())
    for o in OB:
        g=group(o)
        if g in groups:rig.bind(o)
        elif g in ('Gem','Paint','Paintpot'):bind(o)
        elif g=='Emerald | Strap handles':
            if o.name.startswith(('Tensioned','Saddle')):
                s=-1 if (sum(v[0] for v in o.bound_box)<0) else 1
                bind(o,key='loop%d'%s)
            else:bind(o)
        elif g=='Sanctuary | Emerald altar':bind(o,'base')
        else:bind(o,'land')
    def animate():
        frame['gem']=[0,-.28,.626]
        num=(t-(0 if paint else 4))*60+1
        local=rig.local.copy()
        for k,v in actions.items():local[k]=sample(v,num)
        world={None:I}
        def fk(n):
            if n not in world:world[n]=fk(rig.parents[n])@local[n]
            return world[n]
        for n in rig.keys:
            m=fk(n)
            if n.startswith('Paint') and (m.translation-V((0,-.28,.932))).length<.004:hide(n)
            else:move(n,m@rig.ref[n])
        if paint:
            if t<1.30:
                s=ease(0,1.30)
                cam(tween((.17,-3.55,1.94),(.86,-3.6,1.66),s),tween((-.333,-.73,1.432),(-.235,-.605,1.385),s),42+2*s,(-.34,-.74,1.47),lerp(-2.2,.9,s))
            elif t<3.27:
                s=ease(1.3,3.27)
                cam(tween((.33,-2.43,1.62),(-.36,-2.29,1.21),s),tween((-.05,-.60,1.11),(-.01,-.60,.915),s),43+4*s,(0,-.65,1.01),1.7-2*s)
            else:
                s=ease(3.27,4)
                cam(tween((.76,-3.52,1.44),(.51,-3.76,1.42),s),tween((-.159,-.63,1.295),(-.21,-.66,1.346),s),44,(-.22,-.71,1.35))
        else:
            pull=A(5.08,6.26,7.88,8.28)
            draw=S(7.14,7.84)
            for side in (-1,1):
                move('loop%d'%side,about((.162*side,-.28,1.236),sca(.37+.63*pull,1,.38+.41*pull+.21*draw)))
            if t<5.72:
                s=ease(4,5.72)
                cam(tween((.93,-3.21,1.98),(.41,-2.93,1.72),s),tween((0,-.23,1.37),(0,-.32,1.286),s),42+2*s,(0,-.29,1.42),-1+s)
            elif t<7.02:
                s=ease(5.72,7.02)
                cam(tween((-.92,-3.32,1.7),(-.52,-3,1.63),s),(0,-.32,1.30),43,(0,-.34,1.4))
            else:
                s=ease(7.02,8.4)
                cam(tween((-.31,-2.40,1.30),(.26,-2.46,1.57),s),tween((0,-.47,1.20),(0,-.405,1.36),s),41,(0,-.48,1.3),2-3*s)
    return animate

def run(index):
    global out,tracks,members,data,t,frame,shot,start,end
    shot=index;cut=cuts[index-1];out=dst/cut['shot'];out.mkdir(exist_ok=True)
    start=cut['start']/60;end=cut['end']/60
    stamp=time.monotonic();random.seed(index)
    tracks={};members=[];data=dict(batches=[],lights={},frames=[],**cut)
    animate=build(index)
    data['channels']=list(tracks)
    for i in range(cut['start'],cut['end']):
        t=i/60.;frame=dict(motion=[flat(I)]*len(tracks),hidden=[])
        animate();data['frames'].append(frame)
    data['camera']=data['frames'][0]['camera']
    export()
    data['export_seconds']=time.monotonic()-stamp
    tmp=out/'manifest.tmp';tmp.write_text(json.dumps(data,separators=(',',':'),allow_nan=False));tmp.replace(out/'manifest.json')
    print(out.name,'exported in %.2fs'%data['export_seconds'],flush=True)
def build(index):
    if index<=2:return shrine(index==1)
    return extra(index)
if (app/'action.py').is_file():exec((app/'action.py').read_text())
for n in sys.argv[sys.argv.index('--')+1:]:run(int(n))
