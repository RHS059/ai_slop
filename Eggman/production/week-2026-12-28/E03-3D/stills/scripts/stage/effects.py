for m in bpy.data.materials:m.cycles.emission_sampling='NONE'
sc.world.cycles.sampling_method='NONE'
lamp('Forest light',(-7,-1,10),(0,21,3),'e6ffbf',3380,7)
sc.use_nodes=True
bpy.context.view_layer.cycles.denoising_store_passes=True
n=sc.node_tree
L=n.nodes.get('Render Layers');outNode=n.nodes.get('Composite');mix=n.nodes.new('CompositorNodeMixRGB')
mix.inputs[0].default_value=.47
mix.location=(270,40)
for i,k in enumerate(['Denoising Normal','Denoising Albedo']):n.links.new(L.outputs[k],mix.inputs[i+1])
d=n.nodes.new('CompositorNodeBilateralblur');d.location=(500,100);d.sigma_space=2.18;d.sigma_color=.156;d.iterations=1
n.links.new(L.outputs['Image'],d.inputs['Image']);n.links.new(mix.outputs[0],d.inputs[1])
g=n.nodes.new('CompositorNodeGlare');g.glare_type='FOG_GLOW';g.quality='HIGH';g.threshold=1.48;g.size=7;g.mix=-.77;g.location=(800,40)
n.links.new(d.outputs['Image'],g.inputs[0]);n.links.new(g.outputs[0],outNode.inputs[0]);outNode.location=(1140,40)
pix=np.fromfile('sky/cumulus.f32',np.float32).reshape(-1,3)
h=int(np.sqrt(len(pix)/2));im=bpy.data.images.new('E03 | Sky',2*h,h,float_buffer=True)
im.pixels.foreach_set(np.column_stack([pix,np.ones(len(pix),np.float32)]).ravel());im.pack()
del pix
ambient=nt.nodes.new('ShaderNodeTexEnvironment');ambient.image=im;ambient.location=(-440,1380)
lk(ambient.outputs[0],sky.inputs[0]);sky.inputs[1].default_value=.98
if shot in ['strap','wide']:
    col('Emerald | Strap handles')
    leather=texturemat('Cognac','872809','d46c27',53,.003,.44)
    thread=material('Wax thread','ffe4a6',.61)
    for o in bpy.data.collections['Gem'].objects:
        if o.name.startswith('Gem.') and int(o.name.split('.')[1])%14 in (7,8,9,10,11):o.hide_render=True;o.hide_viewport=True
    for s in (-1,1):
        pts=[(.162,-.455,1.236),(.185,-.465,1.29),(.214,-.460,1.39),(.243,-.435,1.495),(.255,-.411,1.518),(.253,-.39,1.532),(.244,-.283,1.538),(.236,-.24,1.52),(.215,-.207,1.447),(.162,-.125,1.24)]
        v=[];f=[]
        for i,(x,y,z) in enumerate(pts):
            v.extend([(s*(x-.023),y,z),(s*(x+.023),y,z)])
            if i:f.append((2*i-2,2*i-1,2*i+1,2*i))
        o=mesh('Tensioned lifting loop',v,f,leather)
        a=o.modifiers.new('Double leather','SOLIDIFY');a.thickness=.008
        a=o.modifiers.new('Burnished edge','BEVEL');a.width=.003;a.segments=3
        for u in (-.014,.014):
            curve('Saddle stitch',[(s*(x+u),y-.004,z+.005)for x,y,z in pts],.0013,thread)
        box('Strap keeper',(s*.185,-.468,1.276),(.065,.017,.038),brass,.004,(0,s*.24,0))
        box('Strap guide',(s*.185,-.479,1.276),(.043,.006,.021),leather,.002,(0,s*.24,0))
deep=nt.nodes.new('ShaderNodeMixRGB');deep.blend_type='MULTIPLY';deep.inputs[0].default_value=.58;deep.inputs[2].default_value=(.04,.76,1.19,1);deep.location=(-260,1170)
lk(ambient.outputs[0],deep.inputs[1]);lk(deep.outputs[0],sky.inputs[0])
if paint:
    bpy.context.view_layer.update()
    for side in ('L','R'):
        foot=bpy.data.objects.get('Foot.'+side)
        toe=bpy.data.objects.get('Toe.'+side)
        lo=min((o.matrix_world@v.co).z for o in (foot,toe)for v in o.data.vertices)
        print('Contact',side,lo)
        foot.location+=foot.parent.matrix_world.to_3x3().inverted()@V((0,0,-.003-lo))
