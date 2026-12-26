from math import atan2
# Main palette
radial=material('Landing pad • brushed blue alloy','506888',.31,.6,0,.14)
slate=material('Ribbed steel','304160',.36,.59)
edge=material('Nickel • chamfers and fittings','8093a6',.29,.64)
inky=material('Rail cores • shadow','10172c',.37,.43)
red=material('Plating • lacquer','c01731',.35,.43,0,.28)
gold=material('Copper • rails and fixings','ee9a30',.28,.54,0,.22)
ivory=material('Ceramic shell','efdac3',.39,.18)
lemon=material('Hazard • yellow','ffb515',.4,.08)
hot=material('Festoon filament','ffbd45',.26,.04,7)
ice=material('Side strips','43dfff',.29,.12,3.4)
fete=[material(k,x,.30,.09,.08,.22)for k,x in [('Cherry','ff1741'),('Mango','ffb918'),('Aqua','04e8de'),('Blue','248afd'),('Violet','c124fc'),('Pink','ff3eaa')]]
spheres={}
def ball(name,loc,scale,m,s=18,parent=None):
    key=m.name,s
    if key not in spheres:
        import bmesh
        me=bpy.data.meshes.new(name)
        bm=bmesh.new()
        bmesh.ops.create_uvsphere(bm,u_segments=s,v_segments=int(s*.65),radius=1)
        bm.to_mesh(me);bm.free()
        me.materials.append(m)
        me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool))
        spheres[key]=me
    ob=obj(name,spheres[key],loc);ob.scale=(scale,)*3 if isinstance(scale,(int,float)) else scale
    if parent:ob.parent=parent
    return ob
def rod(name,ps,r,m,cyc=False,bevres=1):
    d=bpy.data.curves.new(name,'CURVE');d.dimensions='3D';d.bevel_depth=r;d.bevel_resolution=bevres;d.resolution_u=2;d.use_fill_caps=True
    sp=d.splines.new('POLY');sp.points.add(len(ps)-1);sp.use_cyclic_u=cyc
    sp.points.foreach_set('co',np.array([[*p,1]for p in ps],np.float32).ravel());d.materials.append(m)
    return obj(name,d)
def ring(name,loc,r,r0,m,n=80,plane='xy'):
    x,y,z=loc
    return rod(name,[(x+r*cos(t),y+r*sin(t),z)if plane=='xy'else(x+r*cos(t),y,z+r*sin(t))for t in np.arange(n)*tau/n],r0,m,True,2)
def disc(name,x,y,z,r,h,m,bv=.009):
    o=cyl(name,(x,y,z),r,h,m,76,bv);o.rotation_euler[0]=pi/2;return o
def attach(o,p):o.parent=p;return o
def rotate(o,a,b,c):o.rotation_euler=Euler((rad(a),rad(b),rad(c)));return o
# native rigs, duplicates share linked mesh data
with bpy.data.libraries.load(str(base/'pawn.blend'),link=False) as (src,dst):dst.objects=src.objects
rig={o.name:o for o in dst.objects}
carapace=material('Pilot • red enamel',None,.29,.14,.048,.23,1.17)
optics=material('Pilot • optics',None,.16,.14,.91,.4,1.25)
rubber=material('Pilot • glove seals',None,.48,.02,.045,.12,1.14)
for k,o in rig.items():
    o.animation_data_clear()
    if o.type=='MESH':
        o.data.materials[0]=optics if k.startswith('Eye')else rubber if k.startswith(('Hand','Digit','Thumb','Foot'))else carapace
        o.data.polygons.foreach_set('use_smooth',np.ones(len(o.data.polygons),bool))
        mod=o.modifiers.new('Fairing edges','SMOOTH');mod.factor=.6;mod.iterations=4 if not k.startswith(('Eye','Mouth'))else 2
def headwear(body,ang,hue,other):
    p=rotate(attach(obj('Party hat',None,(0,-.015,.682)),body),5,ang,4)
    attach(cyl('Party cone',(0,0,.27),.249,.56,hue,42,.002,.007),p)
    for i in range(3):
        t=.075+.146*i
        attach(cyl('Striped foil',(0,0,t),.25-(t-.028)*.432,.056,other,42,0,.25-(t+.028)*.432),p)
    attach(ring('Party cone rim',(0,0,-.005),.251,.023,ivory),p)
    ball('Pom pom',(0,0,.57),.067,other,18,p)
    for ai in np.arange(7)*tau/7:ball('Pom trim',(.052*cos(ai),.052*sin(ai),.566),.033,other,10,p)
def actor(number,x,y,z,yaw,pose,hat):
    col('Pilot %d • '%number+pose)
    bots={k:o.copy() for k,o in rig.items()}
    for k,ob in bots.items():
        if ob.parent:ob.parent=bots[ob.parent.name]
        group.objects.link(ob)
        ob.name=f'P{number} • {k}'
    p=bots
    p['Root'].location=x,y,z;rotate(p['Root'],0,0,yaw)
    def limb(side,ua,la,hand=0,curl=0):
        a,b,c=[p[i+'.'+side]for i in ['UpperArm','LowerArm','Hand']]
        a.rotation_mode='QUATERNION';a.rotation_quaternion=b.location.rotation_difference(V(ua))
        b.rotation_mode='QUATERNION';b.rotation_quaternion=a.rotation_quaternion.inverted()@c.location.rotation_difference(V(la))
        rotate(c,hand,0,0)
        for j in range(3):rotate(p['Digit'+str(j)+'.'+side],curl,0,0)
    if pose=='Leap':
        rotate(p["Body"],21,-7,5)
        limb('R',(-.8,.1,.5),(-.33,-.42,1),3,-8)
        limb('L',(.8,0,.25),(.68,-.33,.93),12,-7)
        rotate(p["Foot.L"],0,0,13)
        rotate(p["Foot.R"],0,0,-10)
    if pose=='Cheers':
        rotate(p['Body'],-5,-7,4)
        limb('L',(.82,-.46,.2),(.357,-.68,.26),0,-15)
        limb('R',(-.31,-.7,-.45),(.42,-.84,.29),3,-35)
        rotate(p['UpperLeg.R'],0,15,-8);rotate(p['Foot.R'],0,-15,0)
    if pose=='Dance':
        rotate(p['Body'],1,4,-5)
        limb('R',(-.9,-.15,.122),(-.343,-.83,.285),4,-36)
        limb('L',(.125,-.9,-.01),(-.1,-.3,.83),-7,-8)
        rotate(p['UpperLeg.L'],-23,-6,0);rotate(p['LowerLeg.L'],16,0,0);rotate(p['Foot.L'],2,6,15)
    headwear(p['Body'],*hat)
    bpy.context.view_layer.update()
    footmin=min(min((p['Foot.'+j].matrix_world@V(c)).z for c in p['Foot.'+j].bound_box) for j in ('L','R'))
    p['Root'].location.z+=z-footmin+.012
    bpy.context.view_layer.update()
    for k in ('Body','Hand.L','Hand.R','Mouth','Foot.L','Foot.R'):
        print(p[k].name, tuple(round(a,3)for a in p[k].matrix_world.translation))
    return p
p1=actor(1,-.922,0,0,21,'Cheers',(-9,fete[3],fete[1]))
p2=actor(2,.97,.15,0,-19,'Dance',(12,fete[5],fete[2]))
p3=actor(3,-.068,1.918,1.636,-6,'Leap',(-6,fete[2],fete[1]))
col('Hero cake')
y0=-1.07
cyl('Leg',(0,y0,.24),.19,.48,slate,32,.03)
cyl('Tray',(0,y0,.52),.5,.095,gold,64,.02)
cyl('Sponge',(0,y0,.752),.393,.37,ivory,64,.018)
col('Landing bay')
box('Floor',(0,1,-.08),(19,26,.14),radial)
for r,m in [(2.2,inky),(2.24,edge),(2.55,inky),(2.6,gold)]:ring('Deck ring',(0,.15,-.022),r,.029,m,112)
for a in np.arange(52)*tau/52:
    x,y=2.4*cos(a),.15+2.4*sin(a)
    cyl('Metal seat',(x,y,0),.044,.015,edge,14)
    cyl('Marker',(x,y,.009),.031,.006,hot,14)
exec(compile((base/'props.py').read_text(), 'props.py', 'exec'))
exec(compile((base/'dome.py').read_text(), 'dome.py', 'exec'))
col('Key and fill')
nt=sc.world.node_tree
bg=nt.nodes['Background'];bg.inputs[0].default_value=(*rgb('74ceff'),1);bg.inputs[1].default_value=.6
lamp('Fill',(1.3,-4.2,3),(0,0,1),'ffe6de',246,3.9)
lamp('Warm key',(-2.3,-2.0,3.4),(0,0,1.15),'ffdb96',295,2.2)
lamp('Port shadow',(-3,2,2.4),(0,.3,1),'61dbff',550,2.2,'AREA',2.7)
lamp('Starboard',(3.5,1.85,3),(0,0,1),'4fceff',610,2.1,'AREA',3.1)
lamp('Rim',(0,2.6,4.55),(0,1,1),'ff9223',345,1.25)
lamp('Gate',(0,4.2,4.6),(0,7.2,4.1),'ffca8a',172,3)
cam=camera((-.01,-4.02,1.77),(0,.21,1.85),22,2.0,(0,0,1.34))
sc.view_settings.exposure=-.63
for mtl in bpy.data.materials:
    if hasattr(mtl.cycles,'emission_sampling'):mtl.cycles.emission_sampling='NONE'
sc.cycles.max_bounces=2;sc.cycles.diffuse_bounces=1;sc.cycles.glossy_bounces=1
sc.cycles.sample_clamp_direct=7;sc.cycles.sample_clamp_indirect=1.4
lamp('Ceiling ambient',(0,2.6,4.14),(0,3,7.2),'ffd197',416,4.9)
sc.use_nodes=True
nt=sc.node_tree;nt.nodes.clear()
layers=nt.nodes.new('CompositorNodeRLayers');layers.location=(-360,60)
bloom=nt.nodes.new('CompositorNodeGlare');bloom.location=(-50,60);bloom.glare_type='FOG_GLOW';bloom.quality='HIGH';bloom.size=7;bloom.threshold=1.93;bloom.mix=-.68
output=nt.nodes.new('CompositorNodeComposite');output.location=(260,60)
nt.links.new(layers.outputs[0],bloom.inputs[0]);nt.links.new(bloom.outputs[0],output.inputs[0])
