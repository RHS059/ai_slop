# World-space puffs adapted from the E03 atmosphere
SUN=(-.63,.3,.7)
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


collection('06   •   Cloud belt')
mesh=bpy.data.meshes.new('Mist volume')
bm=bmesh.new()
bmesh.ops.create_icosphere(bm,subdivisions=3,radius=1.)
bm.to_mesh(mesh)
bm.free()
mesh.update()
for face in mesh.polygons:face.use_smooth=True
mat=cloud_material()
mat.cycles.emission_sampling='NONE'
mesh.materials.append(mat)
def puff(x,y,z,rx,ry,rz,opacity=.62,depth=.31):
 p=make('Sea breeze',mesh)
 p.color=(opacity,depth,0.,1.)
 p.location=(x,y,z)
 p.scale=(rx,ry,rz)
 p.visible_shadow=False
 p.visible_diffuse=False
 p.visible_glossy=False
 p.visible_transmission=False
for x,y,z,r in [(-123,71,-49,29),(98,58,-68,27),(-70,-4,-80,19),(40,56,-96,14),(-26,77,-90,10),(-51,-67,-66,9),(72,-2,-37,9),(-69,-107,7,7),(92,-101,-88,18)]:
 for k in range(14):
  puff(x+u(-1.6,1.6)*r,y+u(-1,1)*r,z+u(-.21,.13)*r,r*u(.51,1.3),r*u(.43,1.1),r*u(.08,.39),u(.43,.75),u(.12,.45))
for x,y,z,r in [(-56,-91,-62,10),(42,-87,-76,9),(4,-89,-59,1.4),(16,-57,-53,1.75)]:
 for k in range(10):
  puff(x+u(-.78,.78)*r,y+u(-.3,.3)*r,z+u(-.5,1.)*r,r*u(.61,1.6),r*.7,r*u(.25,.61),.19,.079)
