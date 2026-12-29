import bpy, bmesh, os, sys, math, json
from math import sin,cos,pi,sqrt,atan2,asin,acos,radians,exp
from mathutils import Vector as V, Matrix, kdtree
import numpy as np
from pathlib import Path
base=Path(__file__).resolve().parent
os.chdir(base)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.unit_settings.system='METRIC'
sc.render.engine='BLENDER_EEVEE_NEXT'
sc.view_settings.view_transform='Standard'
sc.world=bpy.data.worlds.new('Workshop')
sc.world.color=(.35,.39,.45)
sc.render.resolution_x=1920;sc.render.resolution_y=1440
sc.render.resolution_percentage=100
sc.render.image_settings.file_format='PNG'
sc.eevee.taa_render_samples=8
X=V((1,0,0));Y=V((0,1,0));Z=V((0,0,1));O=V((0,0,0))
def clr(h):
    return tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in [0,2,4])+(1,)
def paint(name,rgb,m=.15,r=.32,emit=0,coat=.12):
    mat=bpy.data.materials.new(name)
    mat.use_backface_culling=True;mat.use_nodes=True;mat.diffuse_color=clr(rgb)
    b=mat.node_tree.nodes.get("Principled BSDF")
    for n,v in [('Base Color',clr(rgb)),('Metallic',m),('Roughness',r),('Coat Weight',coat),('Coat Roughness',.26),('Emission Color',clr(rgb)),('Emission Strength',emit)]:
        b.inputs[n].default_value=v
    return mat
side=0
def point(v): return V((v[0]*(-1 if side==-1 else 1),v[1],v[2]))
def make(n,geo,p,c):
    obj=bpy.data.objects.new(n+('.L' if side==1 else '.R' if side==-1 else ''),geo)
    group.objects.link(obj)
    obj.parent=p
    o=point(c)
    obj.location=(o-V(p['datum']) if p else o)*U
    obj['datum']=list(o)
    if geo is None:
        obj.empty_display_type='CIRCLE';obj.empty_display_size=.055
        obj.show_in_front=False
        obj['control']=n
    return obj
def pivot(n,c,p=None): return make(n,None,p,c)
def mesh(n,vs,fs,p,m,bev=0,angle=37,idx=None,seg=3):
    # finish the authored positive-X part, reflect the final mesh for the other side
    if side==-1:
        src=bpy.data.objects[n+'.L']
        geo=src.data.copy()
        geo.name=n+'.R'
        geo.transform(Matrix.Diagonal((-1,1,1,1)))
        geo.flip_normals()
        geo.update()
        return make(n,geo,p,V(src['datum']))
    c=sum((V(a) for a in vs),O.copy())/len(vs)
    geo=bpy.data.meshes.new(n)
    geo.from_pydata([tuple(V(a)-c) for a in vs],[],fs)
    if not isinstance(m,(tuple,list)):m=[m]
    for mat in m: geo.materials.append(mat)
    if idx is not None:
        for f,i in zip(geo.polygons,idx):f.material_index=i
    bm=bmesh.new();bm.from_mesh(geo)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    if bev:
        bevels=[e for e in bm.edges if e.calc_face_angle(0)>radians(32)]
        if bevels: bmesh.ops.bevel(bm,geom=bevels,offset=bev,segments=seg,affect='EDGES',clamp_overlap=True,profile=.5)
    bm.normal_update()
    for f in bm.faces:f.smooth=True
    for e in bm.edges:e.smooth=e.calc_face_angle(0)<radians(angle)
    bm.to_mesh(geo);bm.free();geo.update()
    geo.transform(Matrix.Diagonal((U,U,U,1)))
    return make(n,geo,p,c)
def loft(n,rows,p,m,bev=0,wrap=False,idx=None,ang=37,seg=3):
    vs=[];fs=[];ids=[];rings=[]
    for row in rows:
        rings.append(list(range(len(vs),len(vs)+len(row))))
        vs+=row
    for i in range(len(rows)-1+wrap):
        a,b=rings[i],rings[(i+1)%len(rings)]
        for j in range(max(len(a),len(b))):
            f=[a[j%len(a)],a[(j+1)%len(a)],b[(j+1)%len(b)],b[j%len(b)]]
            fs.append(list(dict.fromkeys(f)));ids.append(idx[i] if idx else 0)
    if not wrap:
        for r,h in [(rings[0][::-1],0),(rings[-1],-1)]:
            if len(r)>2:fs.append(r);ids.append(idx[h] if idx else 0)
    return mesh(n,vs,fs,p,m,bev,ang,ids,seg)
def basis(v,a=X):
    w=V(v).normalized()
    if abs(a.dot(w))>.999: a=Y
    y=w.cross(a).normalized()
    return y.cross(w),y,w
def ring(c,x,y,r,ry=None,N=48,shape=1):
    if r==0:return [V(c)]
    f=lambda a: math.copysign(abs(a)**shape,a)
    return [V(c)+x*(r*f(sin(i*2*pi/N)))-y*((r if ry==None else ry)*f(cos(i*2*pi/N))) for i in range(N)]
def turn(n,p,m,c,d,prof,N=48,bev=0,wrap=False,idx=None):
    x,y,w=basis(d)
    return loft(n,[ring(V(c)+w*a,x,y,r,N=N) for a,r in prof],p,m,bev,wrap,idx)
def bar(n,p,m,a,b,r,be=.45,N=32,r2=None):
    v=V(b)-V(a)
    return turn(n,p,m,a,v,[(0,r),(v.length,r if r2==None else r2)],N,be)
def orb(n,p,m,c,r,d=Z,ry=None,rz=None,N=40,K=18):
    x,y,w=basis(d)
    return loft(n,[ring(V(c)+w*((rz or r)*sin(pi*(k/K-.5))),x,y,0 if k in (0,K) else r*sin(pi*k/K),(ry or r)*sin(pi*k/K),N) for k in range(K+1)],p,m)
def extr(n,p,m,c,x,y,outline,h,b=.35):
    x=V(x).normalized();y=V(y).normalized();w=x.cross(y).normalized()
    return loft(n,[[V(c)+x*a+y*z+w*l for a,z in outline] for l in (-h/2,h/2)],p,m,b)
def plate(n,p,m,c,x,y,s,t,h,b=.4):
    return extr(n,p,m,c,x,y,[(-s/2,-t/2),(s/2,-t/2),(s/2,t/2),(-s/2,t/2)],h,b)
def hose(n,p,m,pts,rs,N=20):
    pts=list(map(V,pts));rows=[];u=X
    for i,(a,r) in enumerate(zip(pts,rs)):
        u,v,w=basis(pts[min(len(pts)-1,i+1)]-pts[max(0,i-1)],u)
        rows.append(ring(a,u,v,r,N=N))
    return loft(n,rows,p,m)
def arc(n,p,m,func,a,b,profile,count=16,bev=0):
    return loft(n,[[func(a+(b-a)*i/count,h,r) for h,r in profile] for i in range(count+1)],p,m,bev,True if count==-1 else False)
def bolt(n,p,c,d,r,mat,slot,tilt):
    u,v,w=basis(d)
    t=r*.068
    turn(n+' | recess',p,slot,c,w,[(-t*3,r*1.07),(0,r*1.07),(t,r*1.01)],40)
    for j in [-1,1]:
        x=u*cos(tilt)+v*sin(tilt);y=-u*sin(tilt)+v*cos(tilt)
        path=[(r*cos(pi*k/24),j*r*sin(pi*k/24)+j*.039*r) for k in range(25)]
        extr(n+(' | crown' if j==1 else ' | heel'),p,mat,V(c)+w*(t*1.18),x,y,path,2.95*t,t*.55)
def lock_pairs(objs):
    # Match submillimetre differences introduced by bevel corner order, after checking
    # that each vertex maps to its reciprocal partner.
    bpy.context.view_layer.update()
    pts=[];refs=[]
    for ob in objs:
        if ob.type!='MESH':continue
        for v in ob.data.vertices:
            pts.append(ob.matrix_world@v.co)
            refs.append((ob,v))
    tree=kdtree.KDTree(len(pts))
    for i,q in enumerate(pts):tree.insert(q,i)
    tree.balance()
    def partner(p):return tree.find((-p.x,p.y,p.z))[1]
    for i,q in enumerate(pts):
        j=partner(q)
        if j<i:continue
        q2=pts[j]
        assert partner(q2)==i or (q-V((-q2.x,q2.y,q2.z))).length<1e-6
        a,b=refs[i];d,e=refs[j]
        r=V(((q.x-q2.x)*.5,(q.y+q2.y)*.5,(q.z+q2.z)*.5))
        assert (r-q).length<.00008
        b.co=r-a.matrix_world.translation
        e.co=V((-r.x,r.y,r.z))-d.matrix_world.translation
    for ob in objs:
        if ob.type=='MESH':ob.data.update()
def validate(objs):
    g=bpy.context.evaluated_depsgraph_get();g.update()
    numbers=dict(vertices=0,triangles=0,solids=0,nonmanifold=0,noncontiguous=0,degenerate=0,negative=0,bad_uv=0)
    pts=[]
    for obj in objs:
        if obj.type!='MESH':continue
        m=obj.data
        bm=bmesh.new();bm.from_mesh(m)
        bad=dict(nonmanifold=sum(not e.is_manifold for e in bm.edges),noncontiguous=sum(not e.is_contiguous for e in bm.edges),degenerate=sum(f.calc_area()<1e-13 for f in bm.faces),negative=int(bm.calc_volume(signed=True)<=0))
        bm.free()
        m.calc_loop_triangles()
        coords=np.empty(len(m.vertices)*3,dtype=np.float32)
        m.vertices.foreach_get('co',coords)
        arr=coords.reshape((-1,3))
        pts.extend(arr+np.array(obj.matrix_world.translation))
        uv=m.uv_layers.active
        bad['bad_uv']=0
        if uv:
            for t in m.loop_triangles:
                a,b,c=[uv.data[i].uv for i in t.loops]
                if abs((b-a).cross(c-a))<1e-14:bad['bad_uv']+=1
        if any(bad.values()):print('FLAG',obj.name,{k:v for k,v in bad.items() if v})
        for k,v in bad.items():numbers[k]+=v
        numbers['vertices']+=len(m.vertices);numbers['triangles']+=len(m.loop_triangles);numbers['solids']+=1
    tree=kdtree.KDTree(len(pts))
    for i,v in enumerate(pts):tree.insert(v,i)
    tree.balance()
    dists=[tree.find((-x,y,z))[2] for x,y,z in pts]
    numbers['max_mirror_error_m']=max(dists)
    numbers['min_xyz']=np.min(pts,axis=0).tolist();numbers['max_xyz']=np.max(pts,axis=0).tolist()
    print('CHECK',numbers)
    return numbers
def uvmap(objs):
    # Box projection for palette materials. Each polygon uses its dominant axis.
    for obj in objs:
        if obj.type!='MESH':continue
        m=obj.data
        m.update()
        uv=m.uv_layers.new(name='Panel UV',do_init=False)
        v=np.empty(len(m.vertices)*3,dtype=np.float32)
        m.vertices.foreach_get('co',v);v=v.reshape(-1,3)
        fc=np.empty(len(m.polygons)*3,dtype=np.float32)
        m.polygons.foreach_get('normal',fc)
        ax=np.argmax(abs(fc.reshape(-1,3)),axis=1)
        lt=np.empty(len(m.polygons),dtype=np.int32)
        m.polygons.foreach_get('loop_total',lt)
        a=np.repeat(ax,lt)
        idx=np.empty(len(m.loops),dtype=np.int32)
        m.loops.foreach_get('vertex_index',idx)
        coords=np.stack([v[idx,(a+1)%3],v[idx,(a+2)%3]],axis=1)
        coords=coords/(max(np.ptp(v,axis=0))*1.2)+.5
        uv.data.foreach_set('uv',np.array(coords,dtype=np.float32).flatten())
        m.update()
U=.001
group=bpy.data.collections.new('Set')
sc.collection.children.link(group)
root=pivot('V / command skiff',O)
pearl=paint('Ceramic silver','D1D6E0',.40,.31,0,.23)
white=paint('Rim | pearl','EBEFF4',.38,.27)
lower=paint('Titanium skin','A7AFBD',.43,.32)
rim=paint('Chamfer | satin','929DAE',.59,.27)
steel=paint('Blued steel','57647B',.63,.345)
dark=paint('Drive casing','262B37',.47,.315)
black=paint('Groove','101520',.12,.5)
rubber=paint('Gasket','191D24',.13,.49)
gold=paint('Caution yellow','FFBD17',.19,.35)
shell=paint('Seat | graphite blue','303B4E',.13,.51)
cushion=paint('Bolster | midnight','405984',.11,.48)
dye=paint('Windshield | glacial','46BEE6',.19,.13,0,.35)
dye.diffuse_color=(*dye.diffuse_color[:3],.35)
dye.node_tree.nodes.get("Principled BSDF").inputs['Alpha'].default_value=.35
dye.surface_render_method='BLENDED'
ion=paint('Plasma | heart','78F1FF',.14,.23,.66)
ice=paint('Plasma | return','22BADF',.19,.27,.33)
lake=paint('Lens | blue core','077593',.29,.21,.1,.42)
spot=paint('Lens | catchlight','D9FFFF',.16,.25,.48)
red=paint('Controls | signal','EA523E',.14,.31,.22)
# Continuous hollow metal body with an undercut and a rolled rim.
def lathe(n,pal,path,p=root,N=144,wrap=True):
    prof=[(a,b) for a,b,*_ in path]; ids=[x[2] if len(x)==3 else 0 for x in path]
    return turn(n,p,pal,O,Z,prof,N,wrap=wrap,idx=ids)
# profile from lower skin to the inner floor and back
lathe('Hull | double return',[pearl,white,steel,black,shell],
 [(651,1322,2),(655,1336,2),(659,1340,0),(674,1344),(725,1355),(787,1362),(860,1366),(930,1366),(995,1362),(1065,1350),(1130,1330),(1190,1302),(1241,1271),(1284,1235),(1320,1198),(1352,1159),(1378,1122),(1396,1086),(1404,1063),(1407,1049,1),(1407,1023,1),(1405,1012,2),(1399,1008,2),(1394,1007,2),(1390,1003,2),(1384,979,3),(1377,967,3),(1362,959,4),(1295,946,4),(1140,907,4),(995,841,4),(885,764,4),(765,660,4),(710,611,4),(680,577,4),(660,562,4),(645,557,4),(624,622,4),(613,1020,2),(637,1282,2)])
lathe('Waist | gasket',black,[(635,1316),(638,1331),(645,1333),(660,1336),(666,1301)])
lathe('Waist | lower shell',[lower,rim,steel],[(413,1159,2),(416,1188,1),(422,1208,1),(439,1233),(478,1267),(516,1290),(556,1307),(604,1325),(629,1330),(638,1329,1),(642,1323,2),(642,1284,2),(486,1113,2),(434,1090,2)])
lathe('Keel | graphite',[dark,black,rubber,steel],[(75,462,1),(80,552),(92,619),(115,700),(144,793),(172,866),(213,947),(263,1023),(319,1086),(372,1134),(387,1143,2),(394,1147,2),(407,1150,1),(417,1147,1),(426,1158,3),(434,1175),(463,1179),(530,1104),(581,930),(629,817),(633,420),(195,399),(91,412)])
lathe('Floor | mat',rubber,[(602,0),(603,666),(660,647),(676,587),(678,0)],N=72,wrap=False)
lathe('Lift turbine | housing',[dark,rim,black,steel],[(0,374,1),(4,430,1),(17,458,3),(47,475,0),(72,472,0),(82,460,1),(100,444,2),(117,427,2),(117,369,3),(101,345,3),(62,336,2),(11,338,1)])
lathe('Lift turbine | arc',[black,lake,ice,ion],[(31,0,0),(32,171,1),(25,201,3),(24,225,2),(28,260,1),(29,290,0),(23,316,3),(23,343,2),(39,377,0),(145,369,0),(145,0,0)],N=96,wrap=False)
# Interior padded shell. Bolsters leave both R391 arms and R396 steering glove free.
seat=pivot('Seat',(0,347,1082),root)
loft('Seat | wrap cushion',[ring((0,y,z),X,Y,w,d,64,.7) for z,w,d,y in [(680,380,442,169),(706,509,458,170),(768,552,487,170),(805,529,464,170),(835,432,418,170),(845,347,385,170)]],seat,cushion)
for name,m,delta in [('spine',shell,76),('bolster',cushion,0)]:
    loft('Seat | '+name,[ring((0,y+delta,z),X,Y,w,d,56,.61) for z,w,d,y in [(731,438,92,473),(768,490,108,470),(936,549,126,506),(1251,560,130,537),(1415,543,124,555),(1508,470,111,566),(1555,406,86,570),(1574,330,68,574),(1581,297,61,575)]],seat,m)
# Broad dark band at the rear of the pilot.
arc('Seat | upper pad',seat,cushion,lambda a,h,r:V((r*sin(a),r*cos(a),h)),-.95,.95,[(1091,777),(1390,813),(1451,835),(1484,857),(1495,905),(1480,932),(1450,943),(1384,949),(1113,912)],54)
# Three lobed gauges directly behind the windshield.
dash=pivot('Dashboard',(0,-720,1280),root)
loft('Dash | console',[ring((0,y,z),X,Y,w,d,64,.70) for z,w,d,y in [(965,377,74,-709),(997,430,117,-709),(1167,506,155,-707),(1338,590,152,-714),(1394,567,137,-714),(1411,527,126,-714)]],dash,dark)
def gauge(key,c,d,r):
    turn('Dash | '+key+' housing',dash,[steel,dark,rubber,rim],c,d,[(-143,.77*r),(-137,.9*r),(-121,.97*r),(-78,r),(-31,r),(-16,.985*r),(-7,.95*r),(-2,.87*r),(0,.84*r),(-5,.795*r),(-16,.785*r),(-15,.74*r)],48,idx=[0,0,1,1,1,1,0,3,0,2,2])
    turn('Dash | '+key+' pilot dial',dash,[black,lake,ice],c,d,[(-19,.80*r),(-10,.78*r),(-10,.69*r),(-9,.67*r),(-9,.63*r),(-11,.62*r),(-11,.45*r)],40,idx=[0,0,1,2,1,0])
    x,y,u=basis(d)
    bar('Dash | '+key+' spindle',dash,red,V(c)-u*15,V(c)+u*2,r*.115,2,20)
    extr('Dash | '+key+' pointer',dash,gold,V(c)-u*3,x,y,[(-7,0),(7,0),(1,r*.58),(-1,r*.58)],5,.9)
gauge('center',(0,-682,1433),(0,1,.25),199)
# Yoke grip positions follow the pre-existing R396 animation.
yoke=pivot('Yoke',(0,-566,1384),root)
bar('Yoke | shaft',yoke,steel,(0,-731,1241),(0,-488,1415),61,7)
bar('Yoke | center',yoke,dark,(0,-515,1398),(0,-408,1461),100,13,40)
bar('Yoke | horn',yoke,red,(0,-425,1451),(0,-389,1472),53,6)
for side in [1,-1]:
    gauge('wing',(318,-662,1408),(-.22,1,.25),156)
    hose('Yoke | spoke',yoke,steel,[(39,-468,1434),(168,-468,1404),(240,-466,1405),(277,-455,1427),(286,-454,1483)],[41,38,38,38,37])
    turn('Yoke | grip',yoke,[dark,rubber,red],(287,-446,1392),Z,[(0,40),(19,49),(37,50),(45,47),(195,47),(208,53),(220,53),(227,49),(231,38),(234,32),(243,31),(247,28)],32,idx=[0,0,0,1,0,0,0,0,0,2,2])
side=0
# Concentric glazed bow sensor on a thick black sleeve.
fwd=V((0,-1,-.018)).normalized()
socket=V((0,-1368,654))
turn('Sensor | collar',root,[black,dark,rim,steel],socket,fwd,[(-216,258),(-185,304),(-145,314),(-54,324),(4,327),(18,319),(27,301),(34,290),(40,281),(39,269),(32,258),(22,243),(4,237),(-15,232),(-97,224),(-194,238)],96,wrap=True,idx=[0,0,0,0,0,1,1,3,2,2,3,3,0,0,0,0])
bar("Sensor | shadow well",root,black,socket-fwd*46,socket+fwd*1.4,241,1,76)
turn('Sensor | recessed louvers',root,[steel,black,rim],socket,fwd,[(-36,237),(-10,240),(10,232),(14,226),(4,217),(-7,209),(-6,200),(2,193),(11,189),(14,183),(19,176),(17,166),(10,162),(4,155),(-31,150)],76,wrap=True,idx=[0,1,2,0,0,1,0,0,2,2,0,0,1,1,1])
turn('Sensor | lens',root,[lake,ice,ion,spot],socket,fwd,[(-22,162),(13,166),(27,160),(43,146),(59,124),(70,106),(80,72),(85,35),(86,0)],80,idx=[0,0,0,0,1,1,2,2])
turn('Sensor | witness',root,[dark,steel,rim,black],(0,-1084,302),V((0,-.88,-.42)),[(-175,114),(-98,124),(-49,126),(3,121),(18,110),(20,92),(9,84),(0,72)],48,idx=[0,0,0,1,2,1,3])
# Tapered raised screw bosses, interior bezels, hazard tabs at both flanks.
for side in [1,-1]:
    a=radians(40)
    d=V((sin(a),-cos(a),-.13)).normalized();u,v,_=basis(d)
    c=V((1355*sin(a),-1355*cos(a),729))
    turn('Bow boss | fillet',root,[lower,pearl,rim,steel,black],c,d,[(-153,361),(-86,367),(-53,364),(-22,356),(0,342),(16,329),(23,319),(26,306),(26,275),(24,265),(19,258),(14,251),(-17,244),(-55,265)],96,wrap=True,idx=[0,0,0,1,1,1,1,1,2,3,4,4,0,0])
    bolt('Bow boss | cross slot',root,c+d*6,d,239,lower,black,.05)
    # Two side hazard chevrons recessed into a gasketed black channel.
    def sidepoint(a,h,r):
        b=h-880
        return V((sin(a),-cos(a),0))*(1368-b*b*(.00059 if b>0 else .000548)+r)+Z*h
    arc('Warning | black inset',root,rubber,sidepoint,1.29,1.998,[(663,-21),(663,4),(669,10),(717,11),(788,11),(866,11),(945,11),(999,11),(1055,13),(1098,12),(1104,4),(1104,-23)],38)
    for t in range(3):
        def stripe(a,h,r):return sidepoint(a+.00035*(h-885),h,r)
        arc('Warning | chevron %d'%t,root,gold,stripe,1.397+.211*t,1.489+.211*t,[(687,-7),(687,14),(764,14),(841,14),(920,14),(995,14),(1079,14),(1079,-8)],10)
    # Reserved ion plume centers are fixed in the legacy hover animation.
    C=V((910,106,300))
    turn('Jet | thrust shroud',root,[dark,black,steel,rim],C,Z,[(-25,243),(-19,254),(7,260),(36,262),(96,248),(157,217),(191,209),(213,231),(244,238),(248,208),(225,178),(34,173),(-12,185),(-25,201)],60,wrap=True,idx=[2,0,0,0,0,1,1,2,2,1,1,1,1,3])
    turn('Jet | plasma',root,[lake,ice,ion],C,Z,[(-18,0),(-16,184),(-4,199),(40,202),(42,0)],48,idx=[2,1,0,0])
    # Main side vents at the aft quarters.
    a=2.54;d=V((sin(a),-cos(a),.03)).normalized()
    c=V((sin(a),-cos(a),0))*1357+Z*858
    turn('Aft | compressor',root,[dark,steel,rim,lower,black],c,d,[(-147,253),(-36,251),(-10,236),(6,230),(16,226),(28,221),(33,208),(33,197),(29,188),(19,180),(5,175),(-7,173)],64,idx=[0,1,2,2,3,3,3,2,1,4,4])
    for j in range(-2,3):
        u,v,_=basis(d)
        plate('Aft | slat %d'%j,root,steel,c+v*57*j+d*4,u,v,sqrt(159**2-(j*57)**2)*2,18,20,4)
side=0
# Safety glass rises in a single curved open arch with a solid edge, following the rim.
def wc(a,t):
    # t is the angle from centerline. Crown and depth both fall away at the sides.
    return V(((877-74*a)*sin(t),-370-(632-226*a)*cos(t),1364+(445*a+53*sin(pi*a))*cos(t)))
out=[]
for i in range(-41,42):
    t=i*pi/84
    n=V((.56*sin(t),-cos(t),.38*cos(t))).normalized()
    out.append([wc(j/18,t)+n*d for d,sg in ((9,1),(-9,-1)) for j in range(9-9*sg,9+10*sg,sg)])
loft('Windshield | canopy',out,root,dye)
for j,mat,r in [(0,dark,19),(1,steel,6.2)]:
    path=[wc(j,i*pi/84) for i in range(-41,42)]
    loft("Windshield | "+("cap" if j else "foot"),[ring(q,*basis(path[min(i+1,82)]-path[max(i-1,0)],Z)[:2],r,N=16) for i,q in enumerate(path)],root,mat)
import gzip, struct
objs=list(group.objects)
bpy.context.view_layer.update()
uvmap(objs)
info=validate(objs)
if info["max_mirror_error_m"]<.0001:
    lock_pairs(objs)
    info=validate(objs)
Path('geometry.json').write_text(json.dumps(info,indent=2))
from collections import defaultdict
tables=defaultdict(list)
for ob in objs:
    if ob.type!='MESH': continue
    m=ob.data
    n=ob.name
    def field(items,name,size,typ='f'):
        a=np.empty((len(items),size),typ)
        items.foreach_get(name,a.ravel())
        return a
    v=field(m.loops,'vertex_index',1,'i').ravel()
    f=field(m.loop_triangles,'loops',3,'i')
    xyz=field(m.vertices,'co',3)[v]+np.array(ob.matrix_world.translation)
    norm=field(m.corner_normals,'vector',3)
    palette=np.array([np.array(c.diffuse_color[:3])**(1/2.4)*1.055-.055 for c in m.materials])
    ids=np.repeat(field(m.polygons,'material_index',1,'i').ravel(),field(m.polygons,'loop_total',1,'i').ravel())
    cols=palette[ids]
    pt=np.rint(xyz*6500).astype('<i2')
    nr=np.rint(norm*127).astype('i1')
    co=np.rint(cols*255).clip(0,255).astype('u1')
    _,i,j=np.unique(np.column_stack([pt,nr,co]),axis=0,return_index=True,return_inverse=True)
    t=j.reshape(-1)[f]
    points=pt[i]
    c=co[i];ns=nr[i]
    keep=(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,0]!=t[:,2])
    key='V / '+('Windscreen' if n=='Windshield | canopy' else 'Ion optics' if n in ['Sensor | lens','Lift turbine | arc'] or n.startswith('Jet | plasma') else 'Yoke' if n.startswith('Yoke') else 'Dash' if n.startswith('Dash') else 'Seat' if n.startswith('Seat') else 'Hull')
    tables[key].append((points,ns,c,t[keep]))
parts=[];d=bytearray()
for g,(key,batches) in enumerate(tables.items()):
    offset=0;faces=[]
    for p,n,c,f in batches:faces.append(f+offset);offset+=len(p)
    F=np.concatenate(faces,axis=0).astype('<u4')
    parts.append([[key,g,0],offset,F.size,len(d)])
    for i in range(3): d+=np.concatenate([s[i] for s in batches],axis=0).tobytes()
    d+=F.tobytes()
print('Packed',parts)
h=json.dumps(parts,separators=(',',':')).encode()
h+=b' '*(-len(h)%4)
Path('mobile.bin.pack').write_bytes(gzip.compress(struct.pack('<I',len(h))+h+d,8,mtime=0))
bpy.ops.object.select_all(action='DESELECT')
for ob in objs:ob.select_set(True)
bpy.context.view_layer.objects.active=root
bpy.ops.export_scene.gltf(filepath=str(base/'Eggmobile-E04.glb'),export_format='GLB',use_selection=True,export_apply=True,export_yup=True,export_cameras=False,export_lights=False,export_animations=False)
bpy.ops.object.select_all(action='DESELECT')
refs=bpy.data.collections.new('References');sc.collection.children.link(refs)
for i,path in enumerate(sorted(Path('refs').glob('*.webp'))):
    im=bpy.data.images.load(str(path.resolve()));im.pack()
    ob=bpy.data.objects.new('Supplied art '+str(i+1),None);refs.objects.link(ob)
    ob.empty_display_type='IMAGE';ob.data=im;ob.rotation_euler=(pi*.5,0,0)
    ob.location=(3.5*(i-1),2,1);ob.empty_display_size=3.24;ob.hide_render=True;ob.hide_set(True)
for screen in bpy.data.screens:
    for a in screen.areas:
        if a.type=='VIEW_3D':
            sp=a.spaces.active;sp.clip_start=.005;sp.overlay.show_extras=False;sp.overlay.show_floor=False;sp.overlay.show_axis_x=False;sp.overlay.show_axis_y=False
            sp.shading.type='SOLID';sp.shading.light='STUDIO';sp.shading.studio_light='paint.sl';sp.shading.color_type='MATERIAL';sp.shading.show_cavity=True;sp.shading.cavity_type='BOTH'
            view=sp.region_3d;view.view_perspective='ORTHO';view.view_distance=4.4;view.view_location=V((0,0,.915));view.view_rotation=V((-.52,1,-.45)).to_track_quat('-Z','Y')
bpy.ops.wm.save_as_mainfile(filepath=str(base/'Eggmobile-E04.blend'),compress=True)
