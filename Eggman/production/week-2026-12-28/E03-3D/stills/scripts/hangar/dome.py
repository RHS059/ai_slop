def arc(name,y,d,c,x,z,h,a,b,m,n=28,bv=0):
    v=[];f=[]
    for t in np.linspace(a,b,n+1):
        for k,j in [(0,-1),(h,-1),(h,1),(0,1)]:v.append(((x-k)*cos(t),y+d*j/2,c+(z-k)*sin(t)))
    for i in range(n):
        for j in range(4):
            k=4*i+j;l=4*i+(j+1)%4
            f.append((k,l,l+4,k+4))
    return mesh(name,v,f+[(3,2,1,0),(4*n,4*n+1,4*n+2,4*n+3)],m,bevel=bv)
col('Rear • pressure hatch')
box('End wall',(0,7.62,4.6),(12,.21,11),slate)
cy=2.56
disc('Iris rim',0,7.38,cy,3.68,.31,inky)
for i in range(8):
    t=i*tau/8;u=(i+1)*tau/8
    arc('Ceramic seals',7.14,.17,cy,3.59,3.59,.956,t+.009,u-.009,ivory,12,.017)
    arc('Scarlet bays',7,.14,cy,3.48,3.48,.73,t+.033,u-.033,red,12,.024)
    for a in [t+.064,u-.064]:
        disc('Pressure cap',3.32*cos(a),6.911,cy+3.32*sin(a),.055,.04,gold)
        disc('Rivet',(2.9)*cos(a),6.92,cy+(2.9)*sin(a),.029,.02,inky)
for i,(r,m)in enumerate([(2.7,gold),(2.565,inky),(2.4,red),(2.25,slate),(2.16,edge),(2.04,inky),(1.96,slate)]):
    disc('Hatch',0,7.05-i*.08,cy,r,.12,m)
for i in range(18):
    a=i*tau/18
    disc('Latch',2.32*cos(a),6.688,cy+2.32*sin(a),.092,.08,inky)
    disc('Running light',2.32*cos(a),6.62,cy+2.32*sin(a),.041,.076,hot if i%3==0 else gold)
for i in range(8):
    t=i*tau/8
    arc('Pressure shutter',6.478,.11,cy,1.89,1.89,1.14,t+.026,t+pi/4-.026,radial,15,.022)
box('Airlock seam',(0,6.397,cy),(.041,.06,3.91),inky,.01)
ring('Neon',(0,6.93,cy),2.59,.028,ice,96,'xz')
disc('Emergency override',0,6.37,cy,.847,.08,inky)
disc('Core',0,6.299,cy,.706,.077,gold)
col('Eggman • insignia')
lg=material('Sign • amber enamel','ffb62d',.35,.37,.64)
ld=material('Sign • obsidian','10162a',.37,.11)
cz=6.412;yy=6.014
box('Insignia mount',(0,6.61,cz),(2.75,.8,.44),red,.08)
disc('Cabinet',0,yy+.12,cz,.96,.25,slate)
disc('Cabinet rim',0,yy+.04,cz,.896,.16,gold)
disc('Sign',0,yy-.03,cz,.797,.071,ld)
disc('Egg • circle',0,yy-.104,cz,.665,.09,lg)
ring('Halo',(0,yy-.03,cz),.841,.022,hot,96,'xz')
for sign in [-1,1]:
    disc('Egg • goggles',.226*sign,yy-.167,cz+.087,.17,.056,ld)
    for scale_,m,dd in [(1.065,ld,.2),(.960,lg,.23)]:
        pts=[(sign*x*scale_,yy-dd,cz+z*scale_) for x,z in [(0,-.043),(.314,.017),(.84,.306),(.80,.188),(1.29,.319),(1.06,.126),(1.38,.039),(1.028,-.04),(1.25,-.22),(.826,-.148),(.884,-.29),(.274,-.18),(.05,-.103)]]
        ob=mesh('Insignia • moustache',pts,[list(range(len(pts)))],m)
        ob.modifiers.new('Cut brass','SOLIDIFY').thickness=.016
    for i in range(2):box('Grin',((.094+i*.183)*sign,yy-.174,cz-.321),(.027,.041,.312-i*.05),ld,.006)
rod('Grin outline',[(.464*cos(a),yy-.166,cz+.488*sin(a))for a in np.linspace(3.4,6.03,24)],.047,ld)
ball('Egg • nose',(0,yy-.276,cz-.092),(.164,.098,.157),red,24)
col('Hull • structural arches')
arc('Continuous vault',.65,14,2.42,4.18,5.11,.15,.352,pi-.352,slate,68)
for iy,y in enumerate([6.46,4.0,1.54,-.92,-3.38]):
    arc('Bay • chord',y,.26,2.42,4.14,5.08,.22,.233,pi-.233,inky,52,.032)
    arc('Bay • beam',y-.144,.07,2.42,4.112,5.04,.157,.233,pi-.233,edge,52,.02)
    arc('Bay • lip',y-.179,.048,2.42,4.108,5.04,.086,.233,pi-.233,slate,52,.017)
    for a in np.linspace(.401,pi-.401,17):disc('Rib fastener',3.98*cos(a),y-.195,2.42+4.92*sin(a),.032,.044,gold)
    for sign in (-1,1):
        box('Buttress',(3.865*sign,y,1.84),(.345,.344,3.95),slate,.041)
        box('Strut',(3.805*sign,y-.169,1.82),(.136,.101,3.55),edge,.024)
        box('Porthole',(4.006*sign,y-1.19,2.05),(.056,2.42,3.88),ice)
    for a,b in [(.43,1.092),(pi-1.092,pi-.43)]:
        arc('Ceiling • insulation',y-1.224,2.21,2.42,4.04,4.96,.098,a,b,ivory,20,.025)
        arc('Ceiling • red panels',y-1.224,2.016,2.42,3.978,4.887,.105,a+.03,b-.03,red,20,.027)
        arc('Panel seam',y-1.224,.019,2.42,3.94,4.83,.092,a+.03,b-.03,inky,20)
    for sign in (-1,1):
        for i in range(4):
            x=3.37*sign;y2=y-.381-i*.527;z=4.465
            cyl('Porthole lamp',(x,y2,z),.097,.182,inky,16,.015)
            ball('Work lamp',(x,y2,z-.099),(.068,.068,.065),hot)
for sign in (-1,1):
    x=.392*sign
    tube('Vent pipe',(x,-4,7.106),(x,7.27,7.106),.137,gold,22)
    for j in range(13):
        y=6.53-.87*j
        tube('Joint',(x,y-.04,7.106),(x,y+.04,7.106),.164,inky,22)
        box('Lamp cover',(x,y,6.926),(.23,.278,.131),gold,.02)
        ball('Task lamp',(x,y,6.856),(.077,.106,.056),hot)
    x=sign*3.385
    box('Refit gallery',(x,1.866,2.972),(.935,10,.188),slate,.043)
    box('Deck lip',(sign*2.916,1.866,2.962),(.106,10,.166),edge,.02)
    for z in [3.135,3.367,3.591]:
        tube('Bronze rail',(sign*2.933,-3,z),(sign*2.933,7.258,z),.036,gold)
    for y in np.arange(-3,7.303,.703):
        tube('Gallery post',(sign*2.932,y,3.031),(sign*2.932,y,3.591),.029,gold)
        tube('Weld plate',(sign*3.825,y,2.146),(sign*2.948,y,2.881),.07,slate)
col('Festoon • loop and pennants')
def garland(y,high,dip,direction,bulbs=True,spread=3.506):
    def xyz(t):return (spread*t,y+t*direction,high-dip*(1-t*t))
    rod('Swag',[xyz(t)for t in np.linspace(-1,1,79)],.012,inky)
    for j,t in enumerate(np.linspace(-.97,.97,25)):
        a,b,c=xyz(t)
        if bulbs:
            cyl('Socket',(a,b,c-.028),.023,.081,gold,10)
            ball('Bulb',(a,b,c-.101),(.051,.052,.069),hot,14)
        else:
            ob=mesh('Bunting',[xyz(t-.034),(a+rand(-.05,.05),b+rand(-.085,.085),c-.286),xyz(t+.034)],[(0,1,2)],fete[[1,0,2,5,3][j%5]])
            ob.modifiers.new('Paper','SOLIDIFY').thickness=.004
garland(3.0,6.8,.786,-.65)
garland(2.43,6.38,.56,.751,False)
for sg in (-1,1):
    ps=[]
    for i,t in enumerate(np.linspace(.0,1,18)):
        x=sg*(.51+2.88*t);z=6.89-2.401*t-.626*sin(pi*t);y=4.33+t
        ps.append((x,y,z))
        ball('Accent bulb',(x,y,z-.07),(.044,.045,.063),hot,14)
        tube('Socket',(x,y,z),(x,y,z-.05),.021,inky,9)
    rod('Light cable',ps,.011,inky)
col('Landing bay • markings')
for side in [-1,1]:
    for x in [.85,1.74,2.61,3.57]:box('Tile seam',(x*side,.6,-.008),(.008,13,.008),inky)
    for yi in range(8):
        y=yi*1.2-3.76
        box('Expansion joint',(1.9*side,y,-.008),(3.8,.012,.011),inky)
        for x in [.83,1.71,2.57,3.58]:cyl('Anchor',(x*side,y+.035,.0),.018,.007,edge,8)
for r in [2.18,2.26]:ring('Chamfer',(0,.15,-.006),r,.009,edge,146)
N=58
for i in range(N):
    a=tau*i/N;u=tau/N
    def cv(r,t):return (r*cos(t),.15+r*sin(t),.003)
    mesh('Chevron',[cv(2.275,a),cv(2.34,a+.039),cv(2.34,a+.039+u),cv(2.275,a+u)],[(0,1,2,3)],lemon if i%2 else inky)
col('Bandstand • DJ')
for z,h,r,m in [(.912,1.563,.918,slate),(1.168,.265,.93,inky),(1.354,.047,.932,gold),(1.424,.061,.941,ice),(1.6,.194,.965,inky),(1.686,.073,.99,gold),(1.728,.097,1.02,radial)]:
    cyl('Bandstand',(-.068,1.918,z-.131),r,h,m,48,.01)
for i in range(18):
    t=pi+pi*(i+.5)/18
    x=-.068+.971*cos(t);y=1.918+.971*sin(t)
    box('EQ',(x,y,1.455),(.03,.072,rand(.045,.122)),hot if i%3 else ice,.008,(0,0,t))
    tube('Riser',(x,y,.084),(x,y,1.205),.018,gold,8)
