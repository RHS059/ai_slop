col('Sanctuary | Sky islet')
sc.camera.location=(3.3,-19.1,4.22);look(sc.camera,(0,0,-1.64));sc.camera.data.lens=26.0
sc.camera.data.dof.focus_distance=(sc.camera.location-V((0,0,.5))).length
sc.camera.data.dof.aperture_fstop=5.3
for o in sc.objects:
    if o.name.startswith(('Gem','Paint')):o.hide_render=True;o.hide_viewport=True
for o in bpy.data.collections['Emerald | Strap handles'].objects:o.hide_render=True;o.hide_viewport=True
root=bpy.data.objects['Root']
for o in bpy.data.collections['Knuckles'].objects:o.rotation_quaternion=Quaternion()
root.location=(-1.04,-.43,.0)
root.rotation_quaternion=Euler((0,0,.72)).to_quaternion()
bpy.data.objects['Head'].rotation_quaternion=Euler((.21,0,.22)).to_quaternion()
bpy.data.objects['UpperArm.L'].rotation_quaternion=Euler((.36,-.12,.22)).to_quaternion()
bpy.data.objects['LowerArm.L'].rotation_quaternion=Euler((.67,-.31,.05)).to_quaternion()
bpy.data.objects['LowerArm.R'].rotation_quaternion=Euler((.15,.0,.25)).to_quaternion()
col('Island | Roots')
rockm=[texturemat('Terracotta',a,b,2.14,.19)for a,b in [('241426','825143'),('2d1822','aa7351'),('202036','6f645e'),('38212d','95624b')]]
epiphyte=texturemat('Moss cap','133e1a','70a62d',5,.037)
def spire(x,y,z,h,r,mat,n=9):
    v=[];f=[]
    a0=rand(0,tau);d=rand(-.24,.26)*r
    for j,(t,R) in enumerate([(0,.094),(.15,.34),(.35,.57),(.42,.64),(.71,.87),(.78,.94),(1,1)]):
        for i in range(n):
            a=a0+tau*i/n
            rr=R*r*rand(.84,1.12)
            v.append((x+rr*cos(a)+d*(1-t),y+rr*sin(a),z-h*(1-t)+rand(-.15,.09)))
            k=j*n+i;q=j*n+(i+1)%n
            if j:f.append((k-n,q-n,q,k))
    f+=[list(range(n))[::-1],list(range(6*n,7*n))]
    return mesh('Basalt root',v,f,mat)
spire(0,0,-1.1,6.82,5.73,rockm[2],21)
cyl('Step',(0,0,-.551),5.19,.41,sand2,58,.013)
cyl('Step',(0,0,-.826),5.38,.25,sand,58,.013)
cyl('Step',(0,0,-1.05),5.55,.22,sand2,58,.013)
cyl('Turf',(0,0,-1.318),6.32,.43,epiphyte,37,.014)
cyl('Landing',(0,-5.82,-1.355),1.87,.47,epiphyte,23,.057)
for i in range(60):
    u=i/60*tau
    r=rand(5.22,5.78)+(.96 if abs(u-pi*1.5)<.26 else 0);q=rand(.68,1.12)
    x,y=r*cos(u),r*sin(u)
    spire(x,y,-1.36,rand(1.5,3.1),q,choice(rockm))
    spire(x*.73,y*.73,-1.42,rand(1.5,4.22),q*1.32,choice(rockm))
    spire(x*.47,y*.47,-2.36,rand(1.63,4.43),q*1.28,choice(rockm))
    cyl('Cover',(x*1.034,y*1.034,-1.39),q*.94,.51,epiphyte,10,0,q*.97)
    leaves((x*1.094,y*1.094,-1.16),rand(.32,.94),11)
    if i%3:
        p=V(((r+.88)*cos(u),(r+.88)*sin(u),-1.12));pts=[];h=rand(.55,2.22)
        for j in range(12):
            v=p+V((sin(j*1.6)*.06,-.13,-h*j/11))
            pts.append(v)
            if j%2==0:leaves(v,rand(.08,.18),5)
        curve('Trailing vine',pts,.022,moss)
flush()
for j in range(18):
    u=rand(-pi,0);r=rand(1.77,6.22);s=rand(.105,.316)
    spire(r*cos(u),r*sin(u),-8.15+.69*r+rand(-.82,.46),s*1.3,s,choice(rockm),6)
col('Angel Island | River gorge')
tray=hazed(texturemat('Jungle river','066386','28ddd9',.75,.058,.19),.008,'aeecff',.87)
box('River plain',(0,0,-13.32),(65,64,.53),tray)
for i in range(45):
    y=-22+i
    x=-2.74+cos(y*.36)*2.4+.38*sin(y)
    for side in (-1,1):
        for k in range(4):
            xx=x+side*(3.5+2.7*k+rand(-.45,.45))
            z=-12.56+k*.57+rand(-.21,.34)+.54*sin(.29*y)
            if abs(xx)>9:z+=rand(1,5.2)
            cyl('Canyon wall',(xx,y,z-3.72),2.08,7.49,choice(cliff),8,0,1.75)
            shrub(xx,y,z+.11,rand(.82,1.84),True)
            if k==1:
                leaves((xx,y,z+.21),1.37,16)
flush()
for x,y,r,h in [(10,-4,3.24,11),(-9.73,-6,3.11,7.77),(-13.8,2.4,5.1,16.51),(13.3,4.3,6.2,16.53)]:
    for k in range(9):
        a=k*tau/9;q=rand(.2,.75)*r
        xx=x+r*.76*cos(a);yy=y+r*.76*sin(a);z=-13+rand(.61,1)*h
        cyl('Limestone pinnacle',(xx,yy,(z-15)/2),q*1.7,z+15,choice(cliff),9,0,q)
        shrub(xx,yy,z+.21,q,True)
lamp('River fill',(-2,-6,-4),(0,-9,-13),'acebff',2570,9)
lamp('Raking sunset',(-11,-7,.22),(0,0,-2.42),'ffd59b',1740,5)
lamp('Sky reflected in water',(6,-7,-6.5),(0,0,-2.75),'72d5fe',1030,7)
for j in range(31):
    y=rand(-12,15);x=-2.74+cos(y*.36)*2.4+.38*sin(y)
    for s in (-1,1):
        xx=x+s*rand(1.58,3.76);shrub(xx,y,-12.02,rand(.34,.79),True)
for me in canopy:me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool))
# Fine crowns along the river ledges
for center in list(group.objects):
    if center.name.startswith('Crown') and center.scale.x>.49:
        r=center.scale.x
        for j in range(6):
            a=tau*j/6
            c=V((cos(a),sin(a),rand(.04,.57)))
            p=center.location+V([c[i]*center.scale[i]*.77 for i in range(3)])
            u=obj('Branch cloud',choice(canopy),p);s=rand(.31,.58)*r;u.scale=(s,s,s*.71)
# Slender highlights follow the flow below
foam=hazed(material('White water','c6ffff',.68,0,.55),.011)
for i in range(107):
    y=rand(-14,8);x=-2.74+cos(y*.36)*2.4+.38*sin(y)+rand(-1.78,1.78)
    q=rand(.25,.8)
    pts=[(x+q*.18*cos(j*.65),y+q*j/7,-13.03)for j in range(8)]
    curve('Foam',pts,rand(.011,.035),foam,1)
