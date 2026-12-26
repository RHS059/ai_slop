def texturemat(name,c,d,scale=7,bump=.01,rough=.62):
    m=material(name,c,rough)
    t=m.node_tree;nodes=t.nodes;link=t.links.new;bs=nodes['Principled BSDF']
    n=nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=4.0;n.inputs['Roughness'].default_value=.68
    n.location=(-650,200)
    tex=nodes.new('ShaderNodeTexCoord');tex.location=(-960,0)
    link(tex.outputs['Object'],n.inputs['Vector'])
    mix=nodes.new('ShaderNodeValToRGB');mix.location=(-365,260)
    for el,v,clr in zip(mix.color_ramp.elements,(.26,.71),(c,d)):
        el.position=v;el.color=(*rgb(clr),1)
    link(n.outputs['Fac'],mix.inputs[0]);link(mix.outputs[0],bs.inputs[0])
    if bump:
        b=nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=.35;b.inputs['Distance'].default_value=bump;b.location=(-325,-100)
        link(n.outputs['Fac'],b.inputs['Height']);link(b.outputs[0],bs.inputs['Normal'])
    return m
def shape_ring(name,center,r,R,h,mt,a=0,b=tau,n=80,bv=0):
    v=[];f=[]
    for i in range(n+1):
        w=a+(b-a)*i/n
        v+=[(cos(w)*j,sin(w)*j,k)for j,k in [(r,-h/2),(R,-h/2),(R,h/2),(r,h/2)]]
        if i:
            j=4*i
            for l in range(4):
                q=(l+1)%4;f.append((j-4+l,j-4+q,j+q,j+l))
    f.extend([(0,1,2,3),(4*n+3,4*n+2,4*n+1,4*n)])
    return mesh(name,v,f,mt,center,bevel=bv)
def curve(name,pts,r,m,n=2):
    data=bpy.data.curves.new(name,'CURVE');data.dimensions='3D';data.bevel_depth=r;data.bevel_resolution=n
    sp=data.splines.new('POLY');sp.points.add(len(pts)-1)
    for p,k in zip(pts,sp.points):k.co=(*p,1)
    data.materials.append(m);return obj(name,data)
def tiles(c,r,z,m,a=0,num=12,w=.13):
    v=[];f=[]
    for i in range(num):
        theta=a+tau*i/num
        for x1,x2,y1,y2 in [(0,.68,0,.19),(0,.15,.19,1),(.15,.95,.81,1),(.80,.95,0,.81),(.30,.80,.41,.58),(.30,.45,.58,.80)]:
            k=len(v)
            for x,y in [(x1,y1),(x1,y2),(x2,y2),(x2,y1)]:
                aa=theta+tau*x/num;rr=r+y*w
                v.append((cos(aa)*rr,sin(aa)*rr,0))
            f.append((k,k+1,k+2,k+3))
    return mesh('Stepped-fret mosaic',v,f,m,(*c,z))
def antique(c,r,h):
    x,y=c
    for j in range(12):
        a=tau*j/12
        p=V((x+cos(a)*r,y+sin(a)*r,h))
        def relief(k,z,w,d,m):
            q=p+V((cos(a)*k,sin(a)*k,z))
            return box('Inlaid medallion',q,(d,w,w),m,.004,(pi/4,0,a))
        relief(0,0,.123,.03,carv);relief(.013,0,.092,.022,brass)
        relief(.026,0,.068,.012,jade);relief(.033,0,.027,.012,sunstone)
        v=V((-sin(a),cos(a),0));d=V((cos(a),sin(a),0))
        for sign in (-1,1):
            box('Relief',p+v*.105*sign-d*.006,(.036,.049,.154),sand2,.009,(0,0,a+sign*.11))
            box('Relief notch',p+v*.105*sign+d*.011,(.014,.017,.12),carv,.005,(0,0,a+sign*.11))
sand=texturemat('Pale sandstone','957958','ead09a',7,.012)
sand2=texturemat('Travertine','755b45','e6c685',8,.009)
carv=texturemat('Undercut','433d3a','6a583d',8,.01)
brass=material('Ancient gold','deb052',.39,.42)
jade=material('Verdigris','109c8b',.46,.13)
sunstone=material('Jade inlay','20eb9e',.25,.05,.43)
moss=texturemat('Creeper','173e24','7d9e21',6,.005)
col('Sanctuary | Emerald altar')
c=(0,-.28)
for r1,r2,z,h,m in [(.58,.56,.077,.153,sand2),(.55,.54,.165,.042,carv),(.55,.525,.215,.056,sand),(.510,.457,.321,.194,sand2),(.475,.494,.423,.041,carv),(.504,.52,.453,.024,brass),(.53,.561,.505,.087,sand),(.558,.548,.561,.028,sand2)]:
    cyl('Corbelled plinth',(*c,z),r1,h,m,48,.005,r2)
antique(c,.483,.323)
shape_ring('Seat',(*c,.581),.166,.545,.029,sand,n=64,bv=.006)
shape_ring('Gold orbit',(*c,.597),.213,.232,.009,brass,n=64,bv=.002)
shape_ring('Mosaic',(*c,.597),.321,.467,.006,jade,n=96)
tiles(c,.332,.601,brass,num=19,w=.121)
for r in (.315,.467):shape_ring('Gold trim',(*c,.598),r,r+.011,.01,brass,n=96,bv=.002)
cyl('Socket',(*c,.578),.166,.009,carv,32)
shape_ring('Jade ring',(*c,.584),.072,.107,.007,sunstone,n=48)
lamp('Gem well',(0,-.28,.66),(0,0,0),'11ff7e',4,.07,'POINT')
col('Sanctuary | Stone courses')
cyl('Foundation',(0,0,-.58),4.92,.91,carv,64,.042)
for ring,(r,R,n) in enumerate([(.001,1.27,12),(1.27,2.26,20),(2.26,3.35,26),(3.35,4.16,30),(4.16,4.95,36)]):
    for i in range(n):
        a=(i+ring*.4)*tau/n
        z=-.063 if i%3 else -.064
        shape_ring('Limestone flag',(0,0,z),r+.002,R-.002,.125,choice([sand,sand2,sand]),a+.001,a+tau/n-.001,5,.009)
for j,r in enumerate([1.24,3.23,3.59,4.55]):
    shape_ring('Ring',(0,0,.004),r-.024,r+.024,.012,brass,n=120)
shape_ring('Mosaic',(0,0,.006),3.25,3.57,.014,jade,n=120)
tiles((0,0),3.285,.014,brass,num=57,w=.253)
shape_ring('Carved edge',(0,0,-.262),4.79,4.979,.224,jade,n=128)
for i in range(36):
    a=tau*i/36
    if i in (25,26,27,28):continue
    shape_ring('Rim block',(0,0,.085),4.63,4.98,.17,sand,a+.002,a+tau/36-.002,4,.014)
for i in range(7):box('Stair',(0,-4.9-i*.31,-.093-i*.154),(3.48,.51,.22),sand,.024)
for s in (-1,1):
    for i in range(7):box('Stair curb',(s*1.76,-4.9-i*.31,.03-i*.154),(.21,.45,.39),sand2,.02)
for i in range(7):
    a=(i+.5)*tau/7-pi/2
    for size,z,d,m in [(.56,.046,.092,sand2),(.432,.209,.243,sand),(.468,.327,.061,carv),(.57,.401,.106,sand)]:
        box('Emerald station',(2.61*cos(a),2.61*sin(a),z),(size,size,d),m,.015,(0,0,a))
    for j in range(4):
        s=j*tau/4+a
        box('Station relief',(2.61*cos(a)+.216*cos(s),2.61*sin(a)+.216*sin(s),.209),(.022,.283,.142),carv,.019,(0,0,s))
        box('Station inlay',(2.61*cos(a)+.23*cos(s),2.61*sin(a)+.23*sin(s),.209),(.018,.232,.101),jade,.013,(0,0,s))
col('Sanctuary | Columns')
def column(x,y,h,broken):
    for r,z,d,mt in [(.466,.167,.33,sand),(.411,.34,.095,carv),(.45,.398,.082,sand),(.384,.457,.06,sand2),(.36,.522,.072,sand)]:
        cyl('Base',(x,y,z),r,d,mt,32,.016)
    cut=choice([-1,1])*rand(.34,.85) if broken else 0
    steps=math.ceil((h-.54)/.75)
    for j in range(steps):
        z=.54+(h-.54)*j/steps;zz=.54+(h-.54)*(j+1)/steps
        v=[];f=[];n=84
        for k in range(n):
            t=tau*k/n;u=cos(t);w=sin(t)
            r=.323-.021*(j/steps)-(.023 if k%6 in (1,2,3) else 0)
            v.extend([(u*r,w*r,z+.005),(u*r,w*r,zz+(cut*u*.29 if j==steps-1 else 0))])
            q=2*k;a=(q+2)%(2*n);f.append((q,a,a+1,q+1))
        f.append(list(range(1,2*n,2)));f.append(list(range(0,2*n,2))[::-1])
        mesh('Fluted drum',v,f,sand,(x,y,0),bevel=.004)
    if not broken:
        for r,z,d,m in [(.35,h,.11,sand),(.395,h+.12,.15,carv),(.425,h+.21,.093,sand),(.452,h+.28,.066,brass)]:cyl('Capital',(x,y,z),r,d,m,32,.012)
        box('Abacus',(x,y,h+.38),(.99,.99,.18),sand2,.023)
    for q in range(2):
        pts=[]
        for j in range(70):
            t=j/69;u=t*9.15+q*.32+.3*sin(t*17+.25*q)+x;r=.327+.053*cos(8*t)+.015*q
            pts.append((x+r*cos(u),y+r*sin(u),.28+(h-.49)*t))
        curve('Vine',pts,.018 if q else .026,moss)
        for p in pts[1::4]:leaves(p,rand(.055,.16),4)
leafm=[material('Foliage',c,.58)for c in ('185134','3a8839','77b93d','bfd841','157c4c','1d6943','96c945')]
verts=[];faces=[];idx=[]
def leaves(p,s,n,typ=0):
    q=V(p)
    for j in range(n):
        a=(j+rand(.01,.73))*tau/n;l=rand(.65,1.25)*s
        dx=V((cos(a),sin(a),0))*l;dy=V((-sin(a),cos(a),0))*l*rand(.094,.229);z=V((0,0,l))
        ht=rand(.17,.94);k=len(verts);mat=choice((1,2,4,5,6)) if typ else choice((0,1,2,4,5))
        verts.extend([q,q+dx*.36+dy+z*(ht*.73),q+dx*.409+z*(ht*.93),q+dx*.36-dy+z*(ht*.73),q+dx*.74+dy*.76+z*(ht*.85),q+dx*.74+z*(ht*.97),q+dx*.74-dy*.76+z*(ht*.85),q+dx+z*(ht-.23)])
        faces.extend([(k+i,k+j,k+a)for i,j,a in [(0,2,1),(0,3,2),(2,5,1),(1,5,4),(2,3,5),(3,6,5),(5,7,4),(5,6,7)]])
        idx.extend([mat]*8)
for angle,h,br in [(1,3.12,True),(34,4.5,False),(57,2.23,True),(86,1.53,True),(130,4.36,False),(152,2.96,True),(173,3.5,False),(211,1.56,True),(323,1.22,True)]:
    u=rad(angle)
    column(4.385*cos(u),4.385*sin(u),h,br)
for j in range(510):
    a=rand(-pi,pi);r=rand(4.55,5.01) if j<360 else choice([3.19,3.67,4.09,4.17,4.38,2.23,1.24])
    if -1.98<a<-1.17:continue
    leaves((r*cos(a),r*sin(a),.14 if r>4.64 else .004),rand(.10,.59) if r>4.39 else rand(.024,.16),int(rand(4,13)),j%3)
for j in range(55):
    a=rand(-pi,pi);r=rand(.492,.603)
    leaves((r*cos(a),-.28+r*sin(a),rand(.088,.125)),rand(.033,.104),9)
def flush():
    o=mesh('Tropical understory',verts,faces,leafm[0])
    for m in leafm[1:]:o.data.materials.append(m)
    o.data.polygons.foreach_set('material_index',np.asarray(idx,'i'))
    verts.clear();faces.clear();idx.clear()
flush()
col('Angel Island | Sky')
nt=sc.world.node_tree
bg=nt.nodes['Background'];tex=nt.nodes.new('ShaderNodeTexCoord')
def node(kind,loc):
    n=nt.nodes.new(kind);n.location=loc;return n
def lk(a,b):nt.links.new(a,b)
sep=node('ShaderNodeSeparateXYZ',(-930,900));lk(tex.outputs['Generated'],sep.inputs[0])
neg=node('ShaderNodeMath',(-736,900));neg.operation='MULTIPLY';neg.inputs[1].default_value=2.14;lk(sep.outputs['Z'],neg.inputs[0])
gr=node('ShaderNodeValToRGB',(-512,900));lk(neg.outputs[0],gr.inputs[0]);gr.color_ramp.interpolation='EASE'
for e,z,tint in [(gr.color_ramp.elements[0],0,'ffeab7'),(gr.color_ramp.elements[1],1,'2073ba'),(gr.color_ramp.elements.new(.23),.23,'80e3fa')]:
    e.position=z;e.color=(*rgb(tint),1)
lightpath=node('ShaderNodeLightPath',(-430,520))
sky=node('ShaderNodeBackground',(-180,900));sky.inputs[1].default_value=2.15;lk(gr.outputs[0],sky.inputs[0])
mix=node('ShaderNodeMixShader',(260,420));lk(lightpath.outputs['Is Camera Ray'],mix.inputs[0]);lk(bg.outputs[0],mix.inputs[1]);lk(sky.outputs[0],mix.inputs[2]);lk(mix.outputs[0],nt.nodes['World Output'].inputs['Surface'])
def hazed(m,k=.024,tint='83dceb',strength=1.24,start=6):
    t=m.node_tree;nd=t.nodes;ln=t.links.new;b=nd['Principled BSDF'];o=nd['Material Output']
    cam=nd.new('ShaderNodeCameraData');cam.location=(-155,980)
    d=nd.new('ShaderNodeMapRange');d.location=(75,950)
    d.inputs[1].default_value=start;d.inputs[2].default_value=start+1/k
    ln(cam.outputs['View Distance'],d.inputs[0])
    em=nd.new('ShaderNodeEmission');em.location=(350,670);em.inputs[0].default_value=(*rgb(tint),1);em.inputs[1].default_value=strength
    mix=nd.new('ShaderNodeMixShader');mix.location=(650,700);o.location=(880,700)
    ln(d.outputs[0],mix.inputs[0]);ln(b.outputs[0],mix.inputs[1]);ln(em.outputs[0],mix.inputs[2]);ln(mix.outputs[0],o.inputs[0])
    return m
cliff=[hazed(texturemat('Basalt',clr,cl2,1.5,.1),.013) for clr,cl2 in [('263b51','a47754'),('1d4250','67928a'),('29464e','9b9471'),('2e4752','4e676f')]]
treem=[hazed(texturemat('Forest',clr,cl2,3,.11),.013) for clr,cl2 in [('103833','4a9234'),('0e5147','5da73e'),('255437','accb42'),('17654b','72c433')]]
waterm=[hazed(material('Falls',c,.24,.1,e),.012)for c,e in [('3cd7da',.64),('8fe0eb',1.1),('c3fcf7',1.35),('71d5ea',.54)]]
import bmesh
def orbmesh(name,mat):
    b=bmesh.new();bmesh.ops.create_icosphere(b,subdivisions=2,radius=1)
    for v in b.verts:v.co*=rand(.874,1.138)
    me=bpy.data.meshes.new(name);me.materials.append(mat)
    b.to_mesh(me);b.free();return me
canopy=[orbmesh('Rainforest canopy',m)for m in treem]
limb=hazed(material('Branches','492c1e',.5),.012)
def shrub(x,y,z,r,kind=0):
    for j in range(6 if kind else 3):
        p=rand(.51,.98)*r
        o=obj('Crown',choice(canopy),(x+rand(-.6,.6)*r,y+rand(-.6,.6)*r,z+rand(-.25,.25)*r))
        o.scale=(p,rand(.6,1.4)*p,rand(.5,.84)*p);o.rotation_euler[2]=rand(0,tau)
def escarpment(x,y,w,z,h,water=False):
    count=round(w*1.51)+6
    for j in range(count):
        t=j/(count-1)
        xx=x+w*(t-.5);yy=y+sin(t*17)*.61+rand(-.32,.33)
        r=rand(.55,1.17)*w/count
        alt=z+rand(-.29,.53)+.38*sin(t*8.43)
        if water and abs(t-.5)<.11:alt=min(alt,z-.26)
        a=cyl('Cliff',(xx,yy,alt-h*.5),r*1.54,h,choice(cliff),n=choice([6,7,8]),r2=r);a.scale[1]=1.74;a.rotation_euler[2]=rand(-.9,.9)
        if not water or abs(t-.5)>.13:
            shrub(xx,yy-.1,alt+.16,r*1.18,True)
            if j%2:
                p=(xx,yy+.65,alt+rand(1.10,2.25)*r)
                tube('Tree',(xx,yy+.33,alt-.345),p,r*.16,limb,7,0,r*.07)
                shrub(*p,rand(.74,1.49)*r,True)
        for k in range(2):
            shrub(xx+.24*k,yy-r*1.39,alt-rand(.42,4.4),r*rand(.26,.86))
    if water:
        for j in range(24):
            v=[];f=[];u=rand(-.042,.04)
            xx=x+w*.153*(j/23-.5)
            for k in range(21):
                t=k/20
                a=xx+.012*sin(k+j);b=y-.52-1.37*(1-(1-t)**4)-.69*t+.05*sin(t*9.74+j*.27)
                zz=z+.083+u-h*.94*t*t
                q=len(v)
                v+=[(a,b,zz),(a+w*.00792,b,zz)]
                if k:f.append((q-2,q,q+1,q-1))
            mesh('Water curtain',v,f,choice(waterm))
col('Angel Island | Terraces')
escarpment(-4.45,17.0,10.2,5.10,14,True)
escarpment(7.42,21.0,10.7,5.12,14,True)
escarpment(1.2,31.0,13.3,1.23,8.0)
escarpment(-15.2,24.2,14.4,8.6,16.3)
escarpment(18.6,29,16.3,9.13,16.6)
for j in range(14):
    x=rand(-28,34);y=rand(41,65);z=rand(4,14);w=rand(6,13)
    cyl('Distant mesa',(x,y,z*.5-6),w,z+12,choice(cliff),8,0,w*rand(.11,.42))
    shrub(x,y,z-.31,w*.21,True)
for j in range(0 if shot=="wide" else 36):
    r=rand(6.3,12.5);a=rand(.15,pi-.15)
    x,y=cos(a)*r,sin(a)*r
    z=rand(-.26,.73)
    if x<-5.3 or x>5.5:z+=rand(.82,3.7)
    shrub(x,y,z,rand(.77,1.63),True)
    leaves((x,y,z+.41),rand(.84,1.43),24)
flush()
