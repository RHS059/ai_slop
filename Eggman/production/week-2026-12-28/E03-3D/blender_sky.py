"""Blender world nodes and linked, independently movable atmospheric cloud volumes."""
import bpy,bmesh,math
from mathutils import Vector
from atmosphere import SUN,HAZE,cloudfield

def srgb(rgb):
    def linear(c):
        a=c/255.
        return a/12.92 if a<.04045 else ((a+.055)/1.055)**2.4
    return (*map(linear,rgb),1.)

class Graph:
    def __init__(self,nt):
        self.nt=nt
    def node(self,name,x,y,attrs=None,inputs=None,label=None):
        n=self.nt.nodes.new('ShaderNode'+name)
        n.location=(x,y)
        if attrs:
            for a,b in attrs.items():setattr(n,a,b)
        if label:n.label=label
        if inputs:
            for i,s in inputs.items():
                if isinstance(s,bpy.types.NodeSocket):self.nt.links.new(s,n.inputs[i])
                else:n.inputs[i].default_value=s
        return n
    def op(self,func,x,y,*args):
        return self.node('Math',x,y,{'operation':func},dict(enumerate(args))).outputs[0]
    def vec(self,func,x,y,*args):
        i=1 if func in {'DOT_PRODUCT','LENGTH'} else 0
        return self.node('VectorMath',x,y,{'operation':func},dict(enumerate(args))).outputs[i]
    def ramp(self,x,y,fac,colors,label):
        r=self.node('ValToRGB',x,y,inputs={0:fac},label=label)
        es=r.color_ramp.elements
        es.remove(es[1])
        for i,(q,col) in enumerate(colors):
            e=es.new(q) if i else es[0]
            e.position=q;e.color=srgb(col)
        return r.outputs[0]

def world(scene):
    nt=scene.world.node_tree
    nt.nodes.clear()
    g=Graph(nt)
    ray=g.node('TexCoord',-1420,320,label='World direction at infinity').outputs['Generated']
    latitude=g.node('SeparateXYZ',-1170,460,inputs={0:ray}).outputs['Z']
    colors=[]
    for z in [0,.025,.065,.12,.20,.29,.42,.67,1.]:
        a=math.exp(-9*z);b=math.exp(-4.5*z*z)
        colors.append((z,[(a*p+(1-a)*q)*b+(1-b)*r for p,q,r in zip(HAZE,(72,184,246),(22,91,201))]))
    blue=g.ramp(-850,460,latitude,colors,'Elevation and marine air')
    dot=g.vec('DOT_PRODUCT',-1170,140,ray,Vector(SUN).normalized())
    ring=g.op('MULTIPLY',-945,30,g.op('SUBTRACT',-1180,-95,1.,dot),6.)
    light=g.ramp(-720,50,ring,[(0,(255,255,255)),(.002,(206,206,206)),(.026,(174,174,174)),(.1,(136,136,136)),(.46,(80,80,80)),(1,(44,44,44))],'Solar scattering')
    combined=g.node('MixRGB',-352,335,inputs={0:light,1:blue,2:srgb((255,251,222))})
    bg=g.node('Background',-100,335,inputs={0:combined.outputs[0]})
    g.node('OutputWorld',160,335,inputs={0:bg.outputs[0]})

def distance_haze(mat):
    node=mat.node_tree.nodes['Material Output']
    node.location=(1120,360)
    g=Graph(mat.node_tree)
    d=g.node('CameraData',-560,-350,label='True distance in metres').outputs['View Distance']
    x=g.op('SUBTRACT',-330,-350,d,13.)
    k=g.op('MULTIPLY',-120,-350,x,-.017)
    vis=g.op('EXPONENT',80,-350,k)
    vis.node.use_clamp=True
    ordinary=mat.node_tree.nodes['Principled BSDF'].outputs[0]
    mist=g.node('Emission',380,25,inputs={0:srgb(HAZE)})
    mix=g.node('MixShader',750,310,inputs={0:vis,1:mist.outputs[0],2:ordinary},label='Marine aerial perspective')
    mat.node_tree.links.new(mix.outputs[0],node.inputs[0])

def cloud_material():
    mat=bpy.data.materials.new('Cloud • integrated ellipsoid density')
    mat.use_nodes=True
    mat.surface_render_method='BLENDED'
    mat.use_backface_culling=True
    g=Graph(mat.node_tree)
    mat.node_tree.nodes.clear()
    geo=g.node('NewGeometry',-1830,120)
    obj=g.node('ObjectInfo',-1770,510)
    param=g.node('SeparateXYZ',-1490,510,inputs={0:obj.outputs['Color']})
    local=g.node('TexCoord',-1770,-610).outputs['Object']
    norm=g.vec('NORMALIZE',-1440,-610,local)
    ray=g.node('VectorTransform',-1460,-190,{'vector_type':'VECTOR','convert_from':'WORLD','convert_to':'OBJECT'},{0:geo.outputs['Incoming']})
    incident=g.vec('NORMALIZE',-1220,-160,ray.outputs[0])
    chord=g.vec('DOT_PRODUCT',-1000,-215,norm,incident)
    # Optical thickness is a cubic function of the normalized half-chord.
    distance=g.op('POWER',-780,-215,chord,3.)
    density=g.op('MULTIPLY',-1035,220,param.outputs['Y'],-10.)
    tr=g.op('EXPONENT',-360,-215,g.op('MULTIPLY',-575,-205,distance,density))
    opacity=g.op('MULTIPLY',70,-185,g.op('SUBTRACT',-145,-205,1.,tr),param.outputs['X'])
    light=g.vec('DOT_PRODUCT',-1440,805,geo.outputs['Normal'],Vector(SUN).normalized())
    elev=g.node('SeparateXYZ',-1025,1080,inputs={0:norm}).outputs['Z']
    lambert=g.op('MULTIPLY_ADD',-925,765,light,.25,.51)
    light=g.op('MULTIPLY_ADD',-685,815,elev,.50,lambert)
    albedo=g.node('MixRGB',-440,800,inputs={0:light,1:srgb((151,186,222)),2:srgb((255,255,248))})
    tint=g.node('MixRGB',-180,790,inputs={0:param.outputs['X'],1:srgb((218,235,246)),2:albedo.outputs[0]})
    cloud=g.node('Emission',80,750,inputs={0:tint.outputs[0]})
    air=g.node('BsdfTransparent',125,475)
    path=g.node('LightPath',100,-470)
    front=g.op('SUBTRACT',-390,-675,1.,geo.outputs['Backfacing'])
    alpha=g.op('MULTIPLY',491,-170,opacity,g.op('MULTIPLY',309,-456,front,path.outputs['Is Camera Ray']))
    mix=g.node('MixShader',716,450,inputs={0:alpha,1:air.outputs[0],2:cloud.outputs[0]})
    g.node('OutputMaterial',946,450,inputs={0:mix.outputs[0]})
    return mat

def install(scene,mat,sea):
    world(scene)
    distance_haze(mat)
    scene.camera.data.clip_end=30000
    scene.cycles.transparent_max_bounces=48
    scene.world.name='Ocean day • world-space atmosphere'
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type=='VIEW_3D':area.spaces.active.clip_end=30000
    group=bpy.data.collections.new('Cloud banks • world space')
    scene.collection.children.link(group)
    mesh=bpy.data.meshes.new('Atmospheric unit sphere')
    bm=bmesh.new()
    bmesh.ops.create_icosphere(bm,subdivisions=3,radius=1.)
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()
    for face in mesh.polygons:face.use_smooth=True
    mesh.materials.append(cloud_material())
    layers={}
    for x,y,z,rx,ry,rz,density,haze in cloudfield():
        distance=math.hypot(x,y)
        layer='Near cumulus' if distance<1640 else ('Middle banks' if distance<3000 else 'Distant cloud belt')
        if layer not in layers:
            layers[layer]=bpy.data.collections.new(layer)
            group.children.link(layers[layer])
        puff=bpy.data.objects.new('Cloud',mesh)
        puff.color=(haze,density*.1,0.,1.)
        puff.location=(x,y,z+sea*.01)
        puff.scale=(rx,ry,rz)
        puff.visible_shadow=False
        puff.visible_diffuse=False
        puff.visible_glossy=False
        puff.visible_transmission=False
        layers[layer].objects.link(puff)
