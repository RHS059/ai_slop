"""Story beats after the original paint and ratchet animation."""
def extra(index):
    if index in (7,12):return island()
    if index in (3,6,8,10,15):return flight()
    if index in (9,14):return party()
    if index==5:return gorge()
    if index in (4,11):return lift()
    if index==13:return finale()
def island():
    load('scale/E03*.blend','island')
    puffs=0
    for o in OB:
        g=group(o)[:2]
        if g=='03':
            k='rock'
            if o.name.startswith('Sky'):k='shrine'
            if o.name.startswith('Quake'):
                k='debris'
                if shot==12:weather_debris(o)
            bind(o,'land',k)
        if g=='04':bind(o,'hero','carrier')
        if g=='02':bind(o,'sea')
        if g=='06':
            puffs+=1
            if puffs%5:bind(o,'cloud','cloud')
    def animate():
        if shot==7:
            u=(t-16)/6
            h=32-27*(.45*u+.55*u*u)
            m=T((0,0,h))@rot(0,-1.7+1.7*u,.4-u)
            ship=T((4-4*u,8*u,-1+sin(pi*u)))@about((3,-78,-101),rot(1.5*sin(6*u),-3*sin(pi*u),5*cos(pi*u)))
            move('debris',T((.7*sin(4*u),0,4-16*u))@m)
            move('shrine',T((1.2*sin(2*u),0,1.3*sin(5*u)))@m)
            if t<19.55:
                a=ease(16,19.55)
                # Crane down from the temple, revealing the mass of the island before the carrier.
                cam(tween((26,-211,53),(-8,-307,-14),a),tween((1,-13,72),(0,-7,-22),a),lerp(41.,26.4,a),roll=lerp(-1.5,1.4,a))
            else:
                a=ease(19.55,22)
                cam(tween((-15,-174,-68),(3,-136,-82),a),tween((10,-55,-61),(8,-59,-84),a),lerp(22,21,a),roll=lerp(-6.2,-2.1,a))
        else:
            # The lowest basalt point and the top of the bridge line up at 37.5s, leaving 8 cm.
            h=1.2-14.715*S(36,37.5)+6.3*S(37.74,38.67)+6.2*S(38.42,40)
            m=T((0,0,h))
            ship=T((-.286,52.611,.0))
            move('shrine',m)
            move('debris',T((0,0,h-29-12*(t-36))))
            if t<37.04:
                a=ease(36,37.04)
                cam(tween((3,-101,-90),(0,-90,-87),a),tween((9,-19,-86),(7,-26,-89),a),lerp(26,31,a),roll=3-3*a)
            elif t<38.62:
                a=ease(37.04,38.62)
                target=(4.5,-24.85,-89.55+max(0,h+13.5)*.33)
                cam(tween((7,-39,-89.15),(3,-40,-89.9),a),target,lerp(48,57,a),roll=-2+3*a)
            else:
                a=ease(38.62,40)
                cam(tween((12,-81,-91),(-5,-105,-88),a),tween((9,-27,-91),(10,-34,-87),a),lerp(23,25,a),roll=-4+4*a)
        move('rock',m);move('carrier',ship);move('cloud',T(((t-start)*.86,0,0)))
    return animate
def surface(o,prop,key=None,lay='hero'):
    if not o.data.materials:o.data.materials.append(bpy.data.materials[0])
    scene.collection.objects.link(o);bind(o,lay,key,prop)
    return o
def block(p,d,m,k=None,r=.0,angles=(0,0,0),lay='hero'):
    x,y,z=[v*.5 for v in d]
    me=bpy.data.meshes.new('Case')
    me.from_pydata([(-x,-y,-z),(x,-y,-z),(x,y,-z),(-x,y,-z),(-x,-y,z),(x,-y,z),(x,y,z),(-x,y,z)],[],[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
    o=bpy.data.objects.new('Case',me);o.location=p;o.rotation_euler=[rad(a)for a in angles]
    if r:
        b=o.modifiers.new('Edge','BEVEL');b.width=r;b.segments=3;b.harden_normals=True
    return surface(o,m,k,lay)
def label(p,title,w,m,k=None,th=.002):
    cu=bpy.data.curves.new('Lettering','FONT');cu.body=title
    font='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
    if os.path.exists(font):cu.font=bpy.data.fonts.load(font,check_existing=True)
    cu.align_x='CENTER';cu.align_y='CENTER';cu.size=1;cu.extrude=.01
    o=bpy.data.objects.new('Letters',cu);o.location=p;o.rotation_euler=(pi/2,0,0)
    surface(o,m,k);bpy.context.view_layer.update()
    o.scale=(w/o.dimensions.x,)*2+(th/.01,)
    return o
def ball(p,d,m,k=None,angles=(0,0,0)):
    me=bpy.data.meshes.new('Sphere');bm=bmesh.new()
    bmesh.ops.create_uvsphere(bm,u_segments=16,v_segments=10,radius=1)
    bm.to_mesh(me);bm.free()
    me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool))
    o=bpy.data.objects.new('Sphere',me);o.location=p;o.scale=d if type(d)==tuple else [d]*3;o.rotation_euler=[rad(a)for a in angles]
    return surface(o,m,k)
def tube(p,q,d,m,k=None,d2=None):
    v=V(q)-V(p)
    me=bpy.data.meshes.new('Rod');bm=bmesh.new()
    bmesh.ops.create_cone(bm,cap_ends=True,segments=20,radius1=d,radius2=d if d2 is None else d2,depth=v.length)
    bm.to_mesh(me);bm.free()
    o=bpy.data.objects.new('Rod',me);o.location=(V(p)+V(q))*.5;o.rotation_euler=v.to_track_quat('Z','Y').to_euler()
    return surface(o,m,k)
def hoop(c,d,r,m,k=None,angles=(0,0,0)):
    cu=bpy.data.curves.new('Hoop','CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=2
    sp=cu.splines.new('POLY');sp.points.add(63);sp.use_cyclic_u=True
    for i,pt in enumerate(sp.points):pt.co=(d*cos(tau*i/64),d*sin(tau*i/64),0,1)
    o=bpy.data.objects.new('Hoop',cu);o.location=c;o.rotation_euler=[rad(a)for a in angles]
    return surface(o,m,k)
def paint_fx(o):
    n=o.name.split('.')[0]
    if n in ['Goggles','Glasses']:m=mat('E03 | Optics',r=.18,m=.32,e=.13)
    elif n in ['Hand','Fingers','Cuff','Thumb','Spike0','Spike1']:m=mat('E03 | Gloves',r=.56)
    elif n in ['Pupil','Eye']:m=mat('E03 | Eyes',r=.31,e=.40)
    else:m=mat('E03 | Scarlet')
    if o.type=='MESH' and n not in ('Eye','Pupil'):
        a=o.modifiers.new('Smooth','SMOOTH');a.factor=.62;a.iterations=2 if n in ('Nose','Glasses','Goggles') else 5
    return m
def flight():
    load('stage/src/scenes/Eggman-Winch.blend','flight')
    scene.frame_set(1 if shot==3 else 96)
    items={o.name:o for o in OB if group(o) in ('Eggman','Winch')}
    keys=[n for n,o in items.items() if o.animation_data or n=='Root']
    actions={n:o.animation_data.action.fcurves[:] for n,o in items.items() if o.animation_data}
    pilot=Rig(items,keys)
    for o in OB:
        cat=group(o)
        if cat=='Eggman':pilot.bind(o,mat=paint_fx(o))
        elif cat=='Set':bind(o,'vehicle','airframe',mat('V | Egg Mobile',r=.38,m=.24))
        elif cat=='Winch':
            if o.animation_data:pilot.bind(o,mat=mat('V | Lever',r=.31,m=.2))
            else:bind(o,'hero','airframe',mat('V | Winch',r=.32,m=.35))
    block((0,0,-17),(3500,3500,.3),mat('Ocean • crosswind and swell','03789c',.21,.31),lay='sea')
    for i in (-1,1):
        tube((1.11*i,.12,.5),(1.11*i,.12,-.43),.176,mat('Thruster core','55cdff',e=2.8),'thrust',.006)
        tube((1.11*i,.12,.5),(1.11*i,.12,-.27),.186,mat('Thruster rim','017ebe',e=.79),'thrust',.002)
    if shot in (10,15):
        # Small annunciator on the existing winch plate.
        for key,text,color in (('fault','JAMMED','c60018'),('down','REVERSE','007551')):
            block((.48,-.761,1.61),(.459,.033,.147),mat(key+' bezel','121932',.26,.38),key,.006)
            block((.48,-.783,1.61),(.443,.012,.127),mat(key+' LED',color,.31,.16,1.04),key,.003)
            label((.48,-.792,1.61),text,.309,mat('Indicator letters','fffceb',.31,.11,1.85),key,.001)
        for i in range(3):
            for side in [-1,1]:
                for j in (-1,1):block((.48+.191*j+side*.013,-.796,1.643-.033*i),(.035,.005,.012),
                      mat('Down indicators','adff86',e=2.1),'chevron%d'%i,.005,(0,-side*31,0))
        arm=['UpperArm.L','LowerArm.L','Hand.L']
        shoulder,elbow,wrist=[items[x].matrix_world.translation.copy() for x in arm]
        handle=items['Winch.023'].matrix_world.translation.copy()
        pivot=(.48,-.56,1.60)
        def grip(fk,m,angle):
            # Rotate the lever as a single assembly. Keep the fingers on the grip
            # using a two-link arm of constant length and an outboard elbow.
            hinge=about(pivot,rot(angle))
            for name in actions:
                if name.startswith('Winch.'):move(name,m@hinge)
            palm=about(handle,rot(8-12*angle/84))
            hand=m@T((hinge@handle)-handle)@palm
            dest=hand@wrist
            source=fk(arm[0]).translation
            axis=dest-source;length=axis.length;axis.normalize()
            upper=elbow-shoulder;fore=wrist-elbow
            along=(upper.length_squared-fore.length_squared+length*length)/(2*length)
            pole=m.to_3x3()@V((.81,0,-1))
            pole=(pole-axis*axis.dot(pole)).normalized()
            joint=source+along*axis+sqrt(max(0,upper.length_squared-along*along))*pole
            for key,a,b,u,v in ((arm[0],shoulder,elbow,source,joint),(arm[1],elbow,wrist,joint,dest)):
                q=(b-a).rotation_difference(v-u).to_matrix().to_4x4()
                move(key,T(u)@q@T(-a))
            move(arm[2],hand)
    if shot==8:
        block((0,-.821,1.306),(1.02,.108,.256),mat('Terminal','24223c',.3,.34),'alarm',.024)
        block((0,-.88,1.306),(.984,.024,.221),mat('Alarm red','c10823',e=.53),'alarm',.012)
        label((0,-.898,1.306),'EVACUATE',.885,mat('LED letters','fff7d4',e=1.4),'alarm')
        for side in (-1,1):
            for i in range(3):
                hoop((0,0,0),.082+.057*i,.013,mat('Signal pulse','ff401e',e=1.5),'signal%d'%side,(90,0,0))
    def animate():
        elapsed=t-start;u=elapsed/(end-start)
        m=T((.035*sin(t*3),0,.035*sin(t*4)))@about((0,0,1.23),rot(.85*cos(4*t),1.72*sin(3*t),1.8*cos(2.3*t)))
        overrides={}
        if shot==3:
            for n,curves in actions.items():
                overrides[n]=pilot.local[n].inverted_safe()@sample(curves,elapsed*60+1)
            if t<9.05:
                a=ease(8.4,9.05)
                cam(tween((.81,-3.8,3.19),(.22,-3.59,3.02),a),(0,-.425,1.766),42,(0,-.49,1.8))
            else:
                a=ease(9.05,10)
                cam(tween((1.18,-2.29,2.53),(.85,-2.37,2.48),a),(.295,-.49,1.705),41,(.37,-.61,1.72),-2.2+3.4*a)
        if shot==6:
            overrides={'Body':rot(-5+3.8*sin(8*t)),'Head':rot(7.6*sin(9*t),4*sin(5*t),-17+37*S(14.81,15.92)),'Moustache':rot(9*sin(14*t))}
            cam(tween((-.76,-2.93,2.41),(.76,-2.57,2.28),u),(0,-.38,1.806),37+6*u,(0,-.29,1.956),-1.7+3.2*u)
        if shot==8:
            alarm=S(22.29,22.53)
            overrides={'Body':rot(9*alarm),'Head':rot(4.2*sin(17*t)-14*alarm,3*sin(7*t),27-41*S(22.57,23.53)+4*sin(17*t)),'Moustache':rot(12*sin(32*t)),'UpperArm.R':rot(-42*A(22.02,22.31,22.34,22.51),-9*alarm,7*alarm),'LowerArm.R':rot(-21*alarm,20*alarm,11*alarm)}
            move('alarm',m@T((0,-.65,.05+.017*sin(28*t)*alarm)))
            for i in (-1,1):
                if alarm<.01:hide('signal%d'%i)
                else:move('signal%d'%i,m@T((i*.748,-.21,2.087))@sca(alarm*(1+.26*sin(15*t))))
            cam(tween((.65,-3.78,3.21),(-.4,-3.47,2.62),u),(0,-.38,1.688),31+4*u,(0,-.57,1.75),2.2*sin(4*u))
        if shot in (10,15):
            # Two failed throws, a cut to the party, then a full 84-degree reversal.
            bank=S(28.05,29.49);swoop=sin(pi*bank)
            a=A(29.47,29.77,29.79,30.02)
            b=A(30.04,30.27,30.30,30.55)
            c=A(31.88,32.07,32.14,32.45)
            lock=S(32.47,32.88)
            jam=a+.83*b+1.1*c
            effort=jam+lock
            impact=A(32.81,32.89,32.93,33.25)
            buzz=(A(29.74,29.78,29.82,29.98)+A(30.24,30.28,30.34,30.54)+A(32.03,32.08,32.11,32.34)+impact)
            sting=sin(t*82)*buzz
            dive=S(33.49,34.15)
            m=T((-.38+.46*bank+.008*sting,.31-.81*swoop-.44*dive,
                  .35*swoop+.018*sin(t*6)+.014*sting-.58*dive))@about((0,0,1.24),
                  rot(-8*swoop+3*impact+15*dive,33*swoop+2*sin(t*5)-7*impact-9*dive,
                      77-117*bank+37*S(29.03,29.56)+2*cos(t*4)))
            brace=A(29.28,29.64,33.05,33.49)
            overrides={'Body':rot(7+7*brace+7*effort+2*sting+5*dive,-8*swoop+3*effort,3*jam),
                       'Head':rot(5+17*brace+5*jam+3*sting-15*impact,9*jam-9*swoop,
                                  5+32*brace-33*swoop+7*sin(19*t)*jam-16*lock),
                       'Moustache':rot(10*sin(30*t)+14*effort+8*sting),
                       'UpperArm.R':rot(-5-30*brace-20*jam+23*lock,12*brace,6*brace),
                       'LowerArm.R':rot(-8-30*brace-32*jam+25*lock,-6*brace,6*jam)}
            if t<29.43:
                cam(tween((-1.32,-6.32,3.47),(.76,-5.33,2.55),bank),
                    (0,0,1.21+.34*swoop),34+3*bank,(0,0,1.16),-5.4*swoop)
            elif t<30.6:
                w=ease(29.43,30.6)
                cam(tween((1.51,-2.37,2.53),(.85,-1.87,2.26),w),
                    tween((.38,-.46,1.774),(.483,-.55,1.722),w),43+5*w,(.50,-.59,1.7),-5+7*w+1.3*sting)
            elif t<32.43:
                w=ease(31.85,32.43)
                cam(tween((.28,-2.73,2.52),(.91,-2.11,2.36),w),
                    (.24,-.25,1.917),39+3*w,(.18,-.24,1.93),3-6*w+1.5*sting)
            elif t<33.54:
                w=ease(32.43,33.54)
                cam(tween((1.96,-1.86,2.72),(1.15,-1.87,2.58),w),
                    (.53,-.55,1.73-.043*lock),50+3*w-4*impact,(.49,-.67,1.70),-6+8*lock+2*sting)
            else:
                w=ease(33.54,34)
                cam(tween((-.62,-3.64,2.32),(.42,-4.44,2.8),w),
                    (0,-.15,1.52-.18*dive),34,(0,-.32,1.71),1+4*w)
        move('airframe',m)
        move('thrust',m@about((0,0,.43),sca(1,1,1+.12*sin(65*t)+.18*cos(18*t))))
        fk=pilot.pose(overrides,m)
        if shot in (10,15):
            grip(fk,m,23*jam+84*lock+2.4*sting)
            for name in ('fault','down'):
                if (name=='fault' and 29.75<=t<32.865) or (name=='down' and t>=32.865):move(name,m)
                else:hide(name)
            for i in range(3):
                name='chevron%d'%i
                if t<32.88+.066*i:hide(name)
                else:move(name,m)
    return animate
def weather_debris(o):
    """Separate the disconnected boulders, chip their faces, then clear the bridge's silhouette."""
    bm=bmesh.new();bm.from_mesh(o.data);bm.verts.ensure_lookup_table()
    todo=set(bm.verts);remove=[]
    for seed in list(bm.verts):
        if seed not in todo:continue
        todo.remove(seed);pile={seed};stack=[seed]
        while stack:
            v=stack.pop()
            for edge in v.link_edges:
                q=edge.other_vert(v)
                if q in todo:todo.remove(q);stack.append(q);pile.add(q)
        c=sum((v.co for v in pile),V())/len(pile)
        xyz=o.matrix_world@c
        if random.random()>.22 or abs(xyz.x-4.5)<10 or xyz.y< -49:
            remove.extend(pile);continue
        r=random.uniform(.36,.87)
        m=(rot(*(random.uniform(-168,168)for _ in range(3)))@sca(r,r*random.uniform(.5,1.5),r*random.uniform(.44,.92))).to_3x3()
        for v in sorted(pile,key=lambda v:v.index):v.co=c+(m@(v.co-c))*random.uniform(.79,1.18)
    bmesh.ops.delete(bm,geom=remove,context='VERTS');bm.to_mesh(o.data);bm.free()
def party():
    load('hangar/final/05*.blend','hangar')
    def relevant(o):
        p=o
        while p:
            if p.name.startswith(('P1 •','P2 •','P3 •')):return True
            p=p.parent
        return False
    dancers={o.name:o for o in OB if relevant(o)}
    joints=('Root','Body','UpperArm.L','UpperArm.R','LowerArm.L','LowerArm.R','Hand.R','Hand.L','UpperLeg.L','UpperLeg.R','LowerLeg.L','LowerLeg.R')
    keys=['P%d • %s'%(j,b)for j in (1,2,3)for b in joints]+[n for n in dancers if n.startswith(('Party horn','Party hat'))]
    rig=Rig(dancers,keys)
    foil=[];flames=[]
    for o in OB:
        c=group(o)
        if o.name in dancers:rig.bind(o)
        elif c.startswith('Confetti') and (o.location.z>.11 or o.name.startswith('Spiral')):
            center=o.location.copy()
            if o.name.startswith('Spiral'):center=V(o.bound_box[0]).lerp(V(o.bound_box[6]),.5)
            foil.append((o.name,center,random.uniform(.8,1.37),random.uniform(0,pi*2),o.name.startswith('Spiral')))
            bind(o,'hero',o.name)
        elif o.name.startswith(('Flame','Core')) and c.startswith('Birthday'):
            flames.append((o.name,o.location.copy()));bind(o,'base',o.name)
        elif c.startswith(('Birthday','Hero cake')):bind(o,'base')
        else:bind(o,'land')
    def animate():
        dt=t-24.1;u=(t-start)/(end-start)
        bones={}
        for i in (1,2,3):
            pre='P%d • '%i
            phase=dt*tau*1.86+(0,0,2.5,.81)[i]
            lean=sin(phase);lift=max(0.,sin(phase*.96))**.88
            # Hops follow a parabolic arc. The shoes drop flat while the wrists lag the swing.
            q=(phase/tau)%1.;jump=max(0.,1-((q-.44)/.36)**2)
            bones[pre+'Root']=T((0,0,jump*(.16 if i==3 else .082 if i==2 else .045)))
            bones[pre+'Body']=rot(5*sin(phase+.6),8*cos(phase),14*sin(phase*.5))
            for side,d in [('L',1),('R',-1)]:
                a=phase+.36+d*.61
                bones[pre+'UpperArm.'+side]=rot(11*cos(a),d*29*sin(a),10*sin(a*.71))
                bones[pre+'LowerArm.'+side]=rot(-24*sin(a+.43),d*9*cos(a),9*sin(a))
                bones[pre+'Hand.'+side]=rot(13*cos(a),d*18*sin(a-.81),9*sin(a))
                if i==3 or (i==2 and d==1) or (i==1 and d==-1):
                    bones[pre+'UpperLeg.'+side]=rot(-24*jump*(.5+.5*d*cos(phase*.5)),0,d*7*jump)
                    bones[pre+'LowerLeg.'+side]=rot(13*jump)
        for n in keys:
            if n.startswith('Party hat'):bones[n]=rot(6*sin(dt*16),9*cos(dt*12),0)
            if n.startswith('Party horn'):bones[n]=rot(10*cos(dt*18),0,7*sin(dt*18))@sca(1,.9+.24*sin(dt*17),1)
        rig.pose(bones)
        for n,p,rate,a,spiral in foil:
            h=(p.z-dt*(rate if not spiral else .41))%5.2
            m=T((.168*sin(dt*3.52+a),.13*cos(dt*2.41+a),h-p.z))@about(p,rot(131*dt*rate,89*dt*rate,110*dt*rate) if not spiral else rot(6*cos(a+dt*5),7*sin(5*dt+a),160*dt))
            move(n,m)
        for n,p in flames:
            move(n,about(p,rot(0,10*sin(26*t+5*p.x),0)@sca(1,1,1+.16*sin(31*t+4*p.x))))
        if shot==14:
            # The same dance continues while the flight deck is in trouble.
            # Push past the candlelight into a close shot of the pilot on the right.
            a=ease(30.60,31.85)
            cam(tween((-.64,-4.03,1.70),(.56,-2.30,1.29),a),
                tween((.06,.32,1.73),(.975,.05,1.31),a),22+4*a,
                tween((.3,.05,1.6),(.975,-.13,1.28),a),-4+9*a)
        elif t<25.96:
            a=ease(24.1,25.96)
            cam(tween((-.42,-4.87,2.15),(.24,-4.02,1.78),a),(0,.21,1.85),22,(0,0,1.34),-1.5+2*a)
        elif t<27.02:
            a=ease(25.96,27.02)
            cam(tween((-.13,-2.67,1.27),(.54,-2.77,1.74),a),(-.79,-.10,1.16),23,(0,-.35,1.23),3.8-5.1*a)
        else:
            a=ease(27.02,28)
            cam(tween((.61,-3.54,2.21),(-.12,-4.11,1.69),a),(0,.33,1.79),21.5,(0,.02,1.49),-2+3.6*a)
    return animate
def knuckles():
    names=['Root','Body','Head','Tail','UpperArm.L','UpperArm.R','LowerArm.L','LowerArm.R','Hand.L','Hand.R','Pupil.L','Pupil.R']
    rig=Rig({o.name:o for o in OB if group(o)=='Knuckles'},names)
    for o in rig.items.values():rig.bind(o)
    return rig
def lift():
    load('stage/03*.blend','shrine');rig=knuckles()
    up=shot==4
    for o in OB:
        c=group(o)
        if c in ('Gem','Paint','Emerald | Strap handles'):bind(o,'hero','stone')
        elif c=='Sanctuary | Emerald altar':bind(o,'base')
        elif c!='Knuckles':bind(o,'land')
    gold=mat('Snap hooks','ffbc19',.24,.55)
    steel=mat('Steel cable','495367',.39,.48)
    for side in (-1,1):
        x=.247*side
        hoop((x,-.335,1.562),.069,.013,gold,'line',(90,0,side*29))
        tube((x,-.335,1.62),(x,-.335,1.737),.031,gold,'line',.016)
        tube((x,-.335,1.713),(x+.14*side,-.335,10.2),.011,steel,'line')
        for j in range(3):hoop((x,-.335,1.719+j*.019),.019,.005,steel,'line')
    if not up:
        for j in range(20):
            tube((0,0,0),(0,0,.17),.025,mat('Jade spark','bbff6c',e=3),'burst%d'%j,.001)
        hoop((0,0,0),1,.015,mat('Shock wave','aeff89',e=2.4),'wave')
    def animate():
        if up:
            a=S(10.13,11.91);h=2.67*a
            drift=-.056*sin(a*pi*2)
            recoil=sin(pi*a)
            cam(tween((-.83,-3.92,1.61),(.42,-4.29,1.97),ease(10,11.9)),(-.096,-.25,1.285+h*.52),42-10*a,(0,-.28,.93+h),2.1*recoil)
        else:
            a=1-clip((t-34.05)/.91)**1.73;h=2.49*a+.14*A(34.96,35.045,35.047,35.20)
            drift=.083*a*sin(a*pi*2)
            recoil=A(34.82,34.96,34.99,35.58)
            shake=.045*sin(78*t)*A(34.92,34.96,34.968,35.24)
            cam(tween((-.95,-3.57,1.77),(.51,-3.33,1.59),ease(34,36)),(-.085+shake,-.30,1.2+h*.53+shake*.7),41-13*a,(0,-.28,.93+h),-2.4*recoil)
            b=clip((t-34.955)/.687)
            for j in range(20):
                angle=tau*j/20;rate=.65+.258*cos(3*j);height=.37+.18*sin(4*j)
                if b<=0 or b>=1:hide('burst%d'%j)
                else:move('burst%d'%j,T((cos(angle)*b*rate,-.28+sin(angle)*b*rate,.63+height*4*b*(1-b)))@rot(52+100*b,0,j*18+90)@sca(1-b*b))
            if b<=0 or b>.7:hide('wave')
            else:move('wave',T((0,-.28,.67+.03*sin(pi*b)))@sca(.22+.92*sqrt(b),.22+.92*sqrt(b),1-b))
        m=T((drift,0,h))
        move('stone',m);move('line',m@T((0,0,1.69*S(35.21,35.93)if not up else 0)))
        frame['gem']=[drift,-.28,.626+h]
        overrides={'Root':T((-.61,.06,-.057))@rot(z=11),'Body':(-7*recoil,3*sin(t*4),-4),'Head':(12-41*S(10.18,11.67) if up else -28+41*S(34.11,35.05)-17*S(35.08,35.86),0,24+6*sin(t*4))}
        for side,sign in [('L',1),('R',-1)]:
            overrides['UpperArm.'+side]=(-24-47*recoil,-sign*(11+27*recoil),6*sign)
            overrides['LowerArm.'+side]=(-22-18*recoil,8*sign,0)
            overrides['Hand.'+side]=(4,-sign*7,-sign*11)
        rig.pose(overrides)
    return animate
def gorge():
    load('stage/01*.blend','shrine')
    for o in OB:
        g=group(o)
        if g.startswith('Angel Island'):
            if o.name.startswith('Branch cloud') and random.random()<.96:continue
            if o.name.startswith('Crown') and o.location.y>5 and random.random()<.67:continue
            bind(o,'land')
        elif g.startswith(('Sanctuary','Island')):
            bind(o,'base' if g.endswith('altar') else 'land','temple')
    rig=knuckles()
    def animate():
        a=ease(11.9,14.35);shake=sin(43*t)*A(11.9,12.03,12.19,12.57)
        h=1.16-3.87*a*a+.073*shake
        m=T((.12*shake,0,h))@rot(-.72*a,3.5*a+shake)
        move('temple',m)
        overrides={'Head':(-18+31*S(12.14,12.99),6*a,7+38*sin(t*5)),'Body':(7,-7*a,6*sin(t*4)),'UpperArm.L':(-84,28,6),'UpperArm.R':(-33,-37,13),'LowerArm.L':(-23,0,-12),'LowerArm.R':(-49,0,0)}
        rig.pose(overrides,m)
        cam(tween((5.41,-15.67,3.19),(-2.31,-20.5,5.4),a),(.094*shake,0,-1.29+h*.41+shake*.13),27.1,(0,0,h),1.52*a+shake)
    return animate
def finale():
    load('stage/03*.blend','shrine')
    guard=knuckles()
    for o in OB:
        c=group(o)
        if c in ('Gem','Paint','Emerald | Strap handles','Sanctuary | Emerald altar','Knuckles'):continue
        bind(o,'land')
    path=next(root.glob('stage/02*.blend'))
    with bpy.data.libraries.load(str(path),link=False)as(src,d):d.collections=['Eggman']
    col=d.collections[0];scene.collection.children.link(col)
    for o in col.objects:
        n=o.name
        if len(n)>4 and n[-4]=='.' and n[-3:].isdigit():n=n[:-4]
        o.name='Doctor '+n
    bpy.context.view_layer.update()
    items={o.name:o for o in col.objects}
    keys=['Doctor '+n for n in ['Root','Body','Head','Moustache','UpperArm.L','LowerArm.L','Hand.L','UpperArm.R','LowerArm.R','Hand.R']]
    doctor=Rig(items,keys)
    for o in items.values():doctor.bind(o)
    cream=mat('Citation stock','ffe49a',e=.25);black=mat('Ink black','161533')
    red=mat('Enamel crimson','cb1431');white=mat('Type white','fff9e7',e=.22)
    border=mat('Ticket border','bc5a19');metal=mat('Grey pole','788fa8',m=.5)
    k='ticket'
    block((0,0,0),(.522,.021,.648),cream,k,.009)
    for s in (-1,1):
        block((.244*s,-.011,0),(.008,.006,.612),border,k)
        block((0,-.011,.303*s),(.484,.006,.007),border,k)
    label((0,-.013,.211),'PARKING',.409,black,k)
    label((0,-.013,.108),'TICKET',.359,black,k)
    block((0,-.013,.033),(.421,.006,.012),red,k)
    label((0,-.015,-.072),'500',.316,red,k)
    for i in range(32):
        block((-.191+i*.0122,-.013,-.213),(.005+(.003 if i%3==0 else 0.),.005,.062),black,k)
    k='sign'
    tube((0,0,.0),(0,0,1.34),.044,metal,k)
    tube((0,0,.0),(0,0,.185),.158,black,k,.121)
    block((0,0,1.076),(1.024,.074,.776),red,k,.032)
    block((0,-.043,1.076),(.957,.024,.717),white,k,.011)
    label((0,-.058,1.289),'RESERVED',.812,red,k)
    label((0,-.058,1.082),'KNUCKLES',.831,black,k)
    block((.053,-.059,.858),(.407,.009,.043),red,k)
    for s in (-1,1):block((-.102,-.059,.858+.043*s),(.151,.011,.046),red,k,.004,(0,-s*39,0))
    def animate():
        show=S(40.13,41.32);hold=S(41.68,42.22);letgo=S(42.25,42.81)
        glance=S(42.82,43.71);turn=S(43.64,44.48)
        angles={'Body':(4+2*sin(4*t),0,-1),'Head':(7*(1-show)+2*sin(6*t),-2,8-19*hold+24*turn),'UpperArm.R':(-30-43*show+49*letgo,-13,0),'LowerArm.R':(-32-7*show+21*letgo,0,0),'Hand.R':(0,0,12),'UpperArm.L':(-8,-9,0),'LowerArm.L':(-27,-4,0)}
        angles['Root']=(-.001,0,-29)
        g=guard.pose(angles,T((.649,-1.04,-.062)))
        poses={'Root':(0,0,32),'Head':(6+13*hold+5*sin(t*4)+5*glance,4*glance,21-38*glance+41*turn),'Body':(4+5*hold,0,1),'Moustache':(7*sin(t*6)+8*turn,0,0),'UpperArm.L':(-14-17*hold+4*letgo,10,0),'LowerArm.L':(-21-47*hold+23*letgo,-2,0),'Hand.L':(0,-4,0),'UpperArm.R':(-9,6,-1),'LowerArm.R':(-17,-1,0)}
        p=doctor.pose({'Doctor '+n:m for n,m in poses.items()},T((.092,-.094,.003)))
        a=g('Hand.R')@V((.0,-.01,-.18));a+=V((-.038,-.272,-.271))
        b=p('Doctor Hand.L')@V((0,-.02,-.153));b+=V((.03,-.266,-.256))
        center=a.lerp(b,S(41.88,42.45))
        move('ticket',T(center)@rot(3*cos(t*5),-5+8*sin(t*4)-7*letgo,-13+13*show+9*letgo))
        if t<42.76:hide('sign')
        else:move('sign',T((.641,-1.435,.012))@rot(z=-5)@sca(.794))
        if t<41.28:
            u=ease(40,41.28)
            cam(tween((1.03,-3.66,1.59),(.43,-3.41,1.73),u),tween((.362,-.956,1.353),(.268,-.994,1.29),u),36,(.37,-1.13,1.33))
        elif t<42.76:
            u=ease(41.28,42.76)
            cam(tween((.166,-2.88,1.39),(-.386,-3.13,1.44),u),center+V((0,0,.046)),43,(center.x,center.y,center.z),1.5-2.3*u)
        else:
            u=ease(42.76,45)
            cam(tween((.26,-5.336,1.293),(-.15,-5.32,1.556),u),(.011,-.918,1.10),32,(0,-1.12,1.273),-1.4+1.8*u)
        if round(60*t)%15==0:print('Pass',round(t,2),tuple(round(q,3)for q in a),tuple(round(q,3)for q in b))
    return animate
