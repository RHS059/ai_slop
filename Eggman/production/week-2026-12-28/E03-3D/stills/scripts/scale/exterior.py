"""Standalone, deterministic Blender scene generator for E03 exterior photography."""
import os,sys,bpy,math,bmesh,random
import numpy as np
from pathlib import Path
from mathutils import Vector,Euler,Matrix
from math import sin,cos,sqrt,pi,radians
root=Path(__file__).resolve().parent
os.chdir(root)
sys.path.insert(0,str(root))
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
s.render.engine='CYCLES'
s.cycles.device='CPU'
s.cycles.samples=int(os.environ.get('SAMPLES','3'))

s.cycles.max_bounces=1
s.cycles.sample_clamp_direct=6.
s.cycles.transparent_max_bounces=42
s.cycles.diffuse_bounces=0
s.cycles.glossy_bounces=1
s.cycles.transmission_bounces=1
s.cycles.sample_clamp_indirect=3
s.cycles.use_adaptive_sampling=True
s.cycles.adaptive_threshold=.081
s.cycles.adaptive_min_samples=4
s.cycles.use_denoising=False  # CPU compositing uses external OIDN
s.render.resolution_x=1080
s.render.resolution_y=1920
s.render.resolution_percentage=int(os.environ.get('PERCENT',30))
s.render.image_settings.file_format='PNG'
s.render.image_settings.color_mode='RGB'
s.render.film_transparent=False
s.render.use_file_extension=True
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
s.view_settings.exposure=.1
rng=random.Random(418)
random01=rng.random
u=rng.uniform
rand=rng.randint
V=Vector
def collection(title):
 global C
 C=bpy.data.collections.new(title)
 s.collection.children.link(C)
 return C
def make(title,data=None,p=None):
 ob=bpy.data.objects.new(title,data)
 C.objects.link(ob)
 ob.parent=p
 return ob
def graph(owner):
 global nt
 owner.use_nodes=True
 nt=owner.node_tree
 nt.nodes.clear()
def node(ty,inputs={},x=0,y=0,**props):
 n=nt.nodes.new("ShaderNode"+ty)
 n.location=(x,y)
 for k,v in props.items():setattr(n,k,v)
 for k,v in inputs.items():
  if isinstance(v,bpy.types.NodeSocket): nt.links.new(v,n.inputs[k])
  else:n.inputs[k].default_value=v
 return n
def N(*args,**kw):return node(*args,**kw).outputs[0]
def op(name,a,b,x=0,y=0,clamp=False):
 return N('Math',{0:a,1:b},x,y,operation=name,use_clamp=clamp)
def vec(name,a,b,x=0,y=0):
 return N('VectorMath',{0:a,1:b},x,y,operation=name)
def col(h):
 if not isinstance(h,str):return tuple(h)+(1,) if len(h)==3 else h
 return tuple(((i/255+.055)/1.055)**2.4 for i in bytes.fromhex(h))+(1,)
def ramp(f,values,x=0,y=0):
 n=node('ValToRGB',{0:f},x,y)
 els=n.color_ramp.elements
 els.remove(els[1])
 for j,(p,h) in enumerate(values):
  e=els.new(p) if j else els[0]
  e.position=p;e.color=col(h)
 return n.outputs[0]
def fog(inp,f=.00045):
 if not f:return inp
 ray=node('CameraData',{},-480,-280).outputs["View Distance"]
 trans=op('MULTIPLY',ray,-f,-260,-280)
 density=op('POWER',2.71828,trans,-50,-280)
 mist=N('Emission',{'Color':(.29,.52,.77,1) if f!=.00036 else (.88,1.25,1.44,1),'Strength':1.},180,-270)
 return N('MixShader',{0:density,1:mist,2:inp},420,0)
def surface(bsdf,f=.00045):
 node('OutputMaterial',{'Surface':fog(bsdf,f)},690,0)
def material(title):
 m=bpy.data.materials.new(title)
 m.cycles.emission_sampling="NONE"
 graph(m)
 return m
def plain(title,color,met=0,rough=.55,e=0,f=.00045):
 m=material(title)
 color=col(color)
 m.diffuse_color=color
 surface(N('BsdfPrincipled',{'Base Color':color,'Roughness':rough,'Metallic':met,'Emission Color':color,'Emission Strength':e},-130,180),f)
 return m
def glow(title,color,strength=1.):
 m=material(title)
 surface(N('Emission',{'Color':col(color),'Strength':strength}),.00028)
 return m
def noise_surface(title,values,vscale=(1.,1.,1.),scale=1.,detail=4.,bump=.2,distance=.2,rough=.75,f=.00045):
 m=material(title)
 coord=node('NewGeometry',{},-1220,450).outputs['Position']
 stretched=vec('MULTIPLY',coord,vscale,-970,460)
 n=N('TexNoise',{'Vector':stretched,'Scale':scale,'Detail':detail,'Roughness':.59},-760,420)
 color=ramp(n,values,-480,400)
 normal=N('Bump',{'Strength':bump,'Distance':distance,'Height':n},-460,60)
 surface(N('BsdfPrincipled',{'Base Color':color,'Normal':normal,'Roughness':rough,'Specular IOR Level':.16},-100,360),f)
 return m
class Shape:
 def __init__(self):
  self.v=[];self.f=[];self.p=[];self.ids=[]
 def add(self,v,f,m):
  n=len(self.v)
  self.v.extend(v)
  self.f.extend(tuple(n+i for i in a)for a in f)
  if m not in self.p:self.p.append(m)
  self.ids.extend([self.p.index(m)]*len(f))
 def grid(self,rows,m,loop=True,reverse=False,cap=False):
  n=len(rows[0]); l=len(rows);k=len(self.v)
  for row in rows:self.v.extend(row)
  start=len(self.f)
  for j in range(l-1):
   b=k+j*n
   for i in range(n if loop else n-1):
    a=b+i;d=b+(i+1)%n
    self.f.append((a,d,d+n,a+n) if not reverse else (a,a+n,d+n,d))
  if cap:
   self.f.extend([tuple(range(k,k+n))[::-1],tuple(range(k+(l-1)*n,k+l*n))])
  if m not in self.p:self.p.append(m)
  self.ids.extend([self.p.index(m)]*(len(self.f)-start))
 def create(self,title,p=None,smooth=False):
  me=bpy.data.meshes.new(title)
  me.from_pydata(self.v,[],self.f)
  for m in self.p:me.materials.append(m)
  me.polygons.foreach_set('material_index',np.asarray(self.ids,dtype=np.int32))
  if smooth:me.polygons.foreach_set('use_smooth',np.ones(len(self.f),dtype=bool))
  me.update()
  ob=make(title,me,p)
  return ob
def beam(S,a,b,r,m,sides=8,r2=None):
 a,b=V(a),V(b)
 axis=(b-a).normalized();X=axis.orthogonal().normalized();Y=axis.cross(X)
 circ=[X*cos(2*pi*i/sides)+Y*sin(2*pi*i/sides) for i in range(sides)]
 if r2 is None: r2=r
 S.grid([[a+c*r for c in circ],[b+c*r2 for c in circ]],m,cap=True)
def block(S,a,d,m,rotation=None):
 a=V(a);x,y,z=d
 corners=[(-x,-y),(x,-y),(x,y),(-x,y)]
 R=Euler(rotation).to_matrix() if rotation else Matrix.Identity(3)
 S.grid([[a+R@V((p,q,h)) for p,q in corners] for h in (-z,z)],m,cap=True)
def light(title,location,power,tint,kind='AREA',size=120,target=(0,0,0)):
 data=bpy.data.lights.new(title,kind)
 ob=make(title,data)
 data.energy=power
 data.color=tint
 if kind=='AREA':data.shape='DISK';data.size=size
 elif kind=='SUN':data.angle=radians(size)
 else:data.shadow_soft_size=size
 ob.location=location
 ob.rotation_euler=(V(location)-V(target)).to_track_quat('Z','Y').to_euler()
 return ob
def camera(title,loc,aim,hfov,roll=0.):
 ob=make(title,bpy.data.cameras.new(title))
 ob.location=loc;ob.rotation_euler=((V(aim)-V(loc)).to_track_quat('-Z','Y').to_matrix()@Matrix.Rotation(radians(roll),3,'Z')).to_euler()
 ob.data.sensor_fit='HORIZONTAL'
 ob.data.sensor_width=36
 ob.data.lens=18/math.tan(radians(hfov*.5))
 ob.data.clip_start=.1;ob.data.clip_end=40000
 ob.data.passepartout_alpha=1.
 return ob

collection('01   •   Tropical light')
world=bpy.data.worlds.new('Anticyclone')
s.world=world
graph(world)
pix=np.fromfile('cumulus.f32',np.float32).reshape(-1,3)
h=int(np.sqrt(len(pix)/2))
im=bpy.data.images.new('Trade clouds • airborne radiance',2*h,h,float_buffer=True)
im.pixels.foreach_set(np.column_stack([pix,np.ones(len(pix),np.float32)]).ravel())
im.pack()
del pix
sky=N('TexEnvironment',{},-460,0,image=im)
ray=node('LightPath',{},-460,-310).outputs['Is Camera Ray']
br=op('ADD',.47,op('MULTIPLY',.4,ray,-245,-230),-45,-230)
node('OutputWorld',{'Surface':N('Background',{'Color':sky,'Strength':br},174,10)},420,10)
light('Afternoon sun',(-39,48,77),6.8,(1,.76,.46),'SUN',3.5)
light('Cloud light',(-85,-120,81),154000,(1,.84,.64),size=108)
light('Eastern sky',(83,-80,42),110000,(.46,.74,1),size=120)
light('Sea bounce',(32,-90,-120),18000,(.35,.87,1),size=92,target=(0,0,-60))
def ocean():
 collection('02   •   Ocean')
 m=material('Ocean • crosswind and swell')
 P=node('NewGeometry',{},-1260,320).outputs['Position']
 uv=vec('MULTIPLY',P,(.3,1.,.8),-1050,320)
 n=N('TexNoise',{'Vector':uv,'Scale':.65,'Detail':4.,'Roughness':.55,'Distortion':.2},-810,410)
 low=N('TexNoise',{'Vector':P,'Scale':.018,'Detail':4.},-810,70)
 base=ramp(low,[(.14,'053051'),(.43,'015D86'),(.71,'049CAE'),(.92,'21CBD1')],-565,410)
 bump=N('Bump',{'Height':n,'Strength':.53,'Distance':.82},-555,50)
 surface(N('BsdfPrincipled',{'Base Color':base,'Normal':bump,'Roughness':.21,'Metallic':.31,'Specular IOR Level':.68},-170,330),.00036)
 S=Shape()
 S.add([(-19000,-19000,-158),(19000,-19000,-158),(19000,19000,-158),(-19000,19000,-158)],[(0,1,2,3)],m)
 S.create('South Sea')
ocean()
collection('03   •   Angel Island')
island=make('Angel Island • altitude')
island.empty_display_type='CIRCLE';island.empty_display_size=101
island.rotation_euler[0]=.16
exec(open('island.py').read())
collection('04   •   Egg Carrier')
carrier=make('Egg Carrier • flight axis')
carrier.location=(3,-78,-101)
carrier.rotation_euler=(radians(-2),radians(4),radians(-52))
exec(open('carrier.py').read())
light('Stern rim',(16,-22,-65),19500,(1.,.71,.48),size=26,target=(0,-78,-101))
light('Bow rim',(-53,-62,-80),17000,(.57,.83,1),size=20,target=(0,-78,-101))
exec(open("clouds.py").read())
collection('05   •   Photography')
wide=camera('01   •   Descent',(0,-300,-22),(0,0,-25),42,1.4)
close=camera('02   •   Narrow escape',(-4,-145,-76),(10,-54,-82),53.,-6.)
s.name='04 • Temple over Angel Island'
s.camera=wide
s.use_nodes=True
nt=s.node_tree; nt.nodes.clear()
def cn(ty,x,**props):
 n=nt.nodes.new('CompositorNode'+ty);n.location=(x,0)
 for k,v in props.items():setattr(n,k,v)
 return n
rl=cn('RLayers',0)
glare=cn('Glare',472,glare_type='FOG_GLOW',quality='HIGH',mix=-.74,threshold=1.7,size=7)
nt.links.new(rl.outputs[0],glare.inputs[0])
done=cn('Composite',725)
nt.links.new(glare.outputs[0],done.inputs[0])
for area in bpy.context.screen.areas:
 if area.type=='VIEW_3D':
  area.spaces.active.region_3d.view_perspective='CAMERA'
  area.spaces.active.overlay.show_overlays=False
  area.spaces.active.shading.color_type='MATERIAL'
s.render.engine = 'BLENDER_EEVEE_NEXT'
s.eevee.taa_render_samples = s.cycles.samples
if os.environ.get('SAVE'):
 bpy.ops.scene.new(type='LINK_COPY')
 second=bpy.context.scene
 second.name='06 • The Egg Carrier in shadow'
 second.camera=next(o for o in second.objects if o.type=='CAMERA' and o.name.startswith('02'))
 source_terrain=next(c for c in second.collection.children if c.name.startswith('03'))
 second.collection.children.unlink(source_terrain)
 descent=bpy.data.collections.new('03   •   Falling island')
 second.collection.children.link(descent)
 copies={o:o.copy() for o in source_terrain.objects}
 for original,duplicate in copies.items():
  descent.objects.link(duplicate)
  if original.parent in copies: duplicate.parent=copies[original.parent]
 copies[island].location.z=-9
 assert island.location.z==0
 bpy.context.window.scene=s
 for title in ('exterior.py','carrier.py','island.py','clouds.py','radiance.cpp'):
  source=bpy.data.texts.new(title)
  source.write((root/title).read_text())
 guide=bpy.data.texts.new("About these shots")
 guide.write("04 and 06 are independent still scenes. Switch using the Scene list in the main header. The Angel Island parent controls both landmasses. The sky is a packed high-dynamic-range texture calculated by radiance.cpp. Cycles renders at 1080 by 1920. Use OpenImageDenoise in supported Blender distributions to smooth path tracing noise. The stored scripts are construction references. The scene does not need external scripts or drivers to open or render.")
 bpy.ops.wm.save_as_mainfile(filepath=str(root/'E03-Angel-Island-and-Egg-Carrier.blend'),compress=True)
for shot in os.environ.get('SHOTS','wide').split(','):
 if not shot:continue
 s.camera={'wide':wide,'close':close}[shot]
 island.location.z=-9 if shot=="close" else 0
 s.render.filepath=str(root/(os.environ.get('PREFIX','test-')+shot+'.png'))
 bpy.ops.render.render(write_still=True)
