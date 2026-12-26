# Flight deck, engine nacelles and the split beak.
red=plain('Vermilion enamel','EE2412',.27,.315,.06,.000025)
ruby=plain('Oxide enamel','9D1213',.32,.29,.03,.000025)
steel=plain('Riveted steel','586376',.62,.36,.02,.000028)
skyblue=plain('Bright aluminium','C8E0E7',.48,.29,.02,.000028)
charcoal=plain('Graphite','283046',.37,.44,.01,.00002)
dark=plain('Carbon brakes','0A0F1B',.31,.52,.01,.000019)
ochre=plain('Gold enamel','FFA30B',.35,.29,.15,.00002)
yellow=plain('Safety yellow','FFCE16',.25,.29,.12,.00002)
glass=plain('Cockpit glass','067288',.62,.17,.43,.000018)
teal=glow('Cyan running lights','35F9FF',3.3)
lamp=glow('Landing lights','FFE891',5.)
jet=glow('Fusion cores','80E5FF',6.8)
pilotred=glow('Beacon','FF2810',4.2)
S=Shape()
def spine(rows,mat,n=36,top=True,bot=True):
 a,b=(-pi if bot else 0),(pi if top else 0)
 rings=[]
 for y,w,h,z in rows:
  ring=[]
  for i in range(n if top and bot else n+1):
   t=a+(b-a)*i/n
   ring.append((w*cos(t),y,z+h*sin(t)))
  rings.append(ring)
 S.grid(rings[::-1],mat,cap=True)
def deck(polygon,z0,z1,mat):
 S.grid([[(x,y,z0) for x,y in polygon],[(x,y,z1) for x,y in polygon]],mat,cap=True)
def finish(title,smooth=False,bev=0.):
 global S
 ob=S.create(title,carrier,smooth)
 if bev:
  b=ob.modifiers.new('Machined edges','BEVEL');b.width=bev;b.segments=2;b.harden_normals=True
  b=ob.modifiers.new('Highlight normals','WEIGHTED_NORMAL')
 S=Shape()
body=[(-25,.49,.51,-1.),(-24.78,1.53,.99,-.98),(-24.05,2.79,1.62,-.81),(-22.65,3.74,2.32,-.72),(-20.3,4.24,2.77,-.48),(-17,4.25,2.9,-.3),(-9,5.83,4.1,.09),(-4,6.47,4.66,.15),(4,6.7,4.6,.14),(11,6.2,3.81,.13),(15,5.39,3,.15),(19,4.85,2.52,.21),(21,4.12,2.18,.21)]
spine(body,red,36,True,False)
spine(body,charcoal,36,False,True)
spine([(y,x*1.015,.18,z) for y,x,h,z in body],ochre)
spine([(y,x*.973,.18,z-.56) for y,x,h,z in body[2:-1]],dark)
for j in [2,4,6,7,8,9,10]:
 y,x,h,z=body[j]
 spine([(y-.075,x+.05,h+.05,z),(y+.04,x+.05,h+.05,z)],ruby)
spine([(-24.4,.6,.24,-2.02),(-22,2.15,.96,-2.22),(-18,2.45,1.12,-1.97),(-11,3.08,1.14,-1.85)],steel)
finish('Fuselage • beak and clamshell',True)
outline=[(0,-20.9),(1.67,-20.56),(3.25,-19.02),(3.86,-16.7),(4.4,-9),(5.67,-7.26),(5.67,11),(3.87,17),(-3.87,17),(-5.67,11),(-5.67,-7.26),(-4.4,-9),(-3.86,-16.7),(-3.25,-19.02),(-1.67,-20.56)]
deck(outline,2.18,3.48,ruby)
deck(outline,3.48,3.92,steel)
deck([(x*.97,y*.995) for x,y in outline],3.92,4.06,charcoal)
for d in (-1,1):
 block(S,(d*2.43,-12.72,4.09),(.13,6.1,.03),yellow)
 for j in range(31):
  block(S,(d*2.43,-18.61+j*.392,4.125),(.153,.082,.016),dark,(0,0,d*.49))
 for j in range(7):
  block(S,(d*1.55,-17.8+j*1.84,4.118),(.045,.62,.01),skyblue)
 for j in range(13):block(S,(d*3.46,-17+j*.88,4.14),(.13,.12,.074),lamp)
 for j in range(3):block(S,(d*(.36+.54*j),-19.02,4.12),(.12,.48,.015),yellow)
 block(S,(d*4.77,3.,4.27),(.9,7.15,.4),red)
 block(S,(d*4.77,2.,4.705),(.52,4.12,.05),steel)
 for j in range(14):block(S,(d*4.77,-1.82+j*.55,4.817),(.42,.14,.07),dark)
deck([(-3,-6.7),(3,-6.7),(4,9),(-4,9)],4.03,5.15,ruby)
block(S,(0,-6.76,4.62),(2.59,.11,.52),dark)
block(S,(0,-6.94,5.15),(2.7,.21,.106),yellow)
finish('Armored flight deck and runway',bev=.05)
# Command cupola
for z0,z1,r1,r2,m in [(5.07,5.62,4.1,4.1,charcoal),(5.62,5.98,4.06,3.65,red),(5.98,6.12,3.69,3.69,yellow),(6.12,6.48,3.6,3.16,dark),(6.48,6.92,3.26,3.51,skyblue),(6.92,7.77,3.53,3.59,glass),(7.77,7.95,3.70,3.70,yellow),(7.95,8.23,3.6,3.25,skyblue),(8.23,8.55,3.25,2.7,red),(8.55,8.66,2.68,2.68,teal),(8.66,8.79,2.6,2.45,steel)]:
 beam(S,(0,.53,z0),(0,.53,z1),r1,m,40,r2)
for j in range(22):
 a=j*pi/11; x,y=3.54*cos(a),.53+3.54*sin(a)
 beam(S,(x,y,6.9),(x,y,7.8),.084,dark)
 block(S,(x*1.02,.53+(y-.53)*1.02,7.27),(.026,.37,.18),teal,(0,0,a))
for d in (-1,1):
 beam(S,(d*1.52,1.58,8.49),(d*1.52,1.58,10.37),.075,steel,6)
 beam(S,(d*1.52,1.58,10.29),(d*1.52,1.58,10.59),.15,pilotred,7)
beam(S,(0,1.38,8.8),(0,1.38,11.6),.14,steel,7)
block(S,(0,1.37,10.62),(1.32,.12,.25),skyblue)
block(S,(0,1.2,10.62),(1.25,.06,.19),dark)
finish('Command bridge • glazed rotunda',bev=.048)
for d in (-1,1):
 def wing(xya,l,h,m):
  deck([(d*x,y) for x,y in xya][::d],l,h,m)
 wing([(5,-3),(10,-1.2),(13,6.8),(25,14.5),(25.2,18.4),(17,16.9),(6,16)],-.81,.28,charcoal)
 wing([(5,-3.45),(9.7,-1.5),(12,3.8),(25.18,13.62),(25.3,15.21),(10,6),(5,1.2)],.22,.62,ochre)
 wing([(5,-1.26),(10,1.3),(12,4.9),(25.32,14.24),(25.33,17.99),(19,16.2),(12,13.2),(5,11.1)],.43,.79,red)
 wing([(6,5.36),(12,8.54),(20,14.7),(17,16.24),(6,15.38)],.82,.91,steel)
 wing([(6,6.22),(10.15,8.07),(17,14.93),(16.58,15.76),(6,15.52)],.91,.94,charcoal)
 for k in range(9):
  x=10.73+.72*k
  block(S,(x*d,10.1+k*.56,1.03),(.28,2.21-.13*k,.085),yellow,(0,0,.55*d))
 wing([(18,14.19),(25.39,15.86),(25.14,18.79),(18,17.34)],.89,1.19,ruby)
 block(S,(d*25.29,15.9,1.39),(.23,2.41,.26),red, (.23,0,0))
 block(S,(d*25.32,13.44,.94),(.17,.33,.13),pilotred)
 # twin tail fins swept aft
 def fin(profile,inner,outer,material):
  rows=[[(d*x,y,z) for y,z in profile] for x in (inner,outer)]
  S.grid(rows[::d],material,cap=True)
 fin([(10,2.3),(20.1,1.44),(25.,10.85),(21.8,10.46),(18.7,9.3),(13.27,5.52)],3.01,3.84,red)
 fin([(13,3.06),(19.82,2.71),(23.3,9.62),(20.73,8.83),(16.9,5.58)],2.94,3.9,charcoal)
 fin([(17.5,6.12),(21.84,5.24),(22.2,6.03),(18.66,7.)],2.89,3.94,yellow)
 for k in range(4):
  block(S,(d*3.96,16.9+k*.72,4.25),(.15,.2,.86),ruby,(-.56,0,0))
 block(S,(d*4.46,12.,3.76),(1.26,5.55,1.04),ruby)
 block(S,(d*4.53,12.,4.79),(.94,5.11,.14),steel)
 for k in range(11):
  block(S,(d*4.51,8.64+k*.69,5.03),(.8,.2,.12),dark)
finish('Swept wings • louvres and paired tail rudders',bev=.073)
for d in (-1,1):
 x=d*8.41
 for k,y in enumerate((-4.,1.12,6.)):
  beam(S,(d*4.4,y,1.51),(x,y+2.,-.85),1.2,steel,8,1.45)
 for y0,y1,r0,r1,m in [(-7.41,-5.4,1.46,2.26,ochre),(-5.4,-4.1,2.26,2.34,yellow),(-4.1,-3.66,2.42,2.42,steel),(-3.66,4.,2.23,2.63,ruby),(4.,6.,2.64,2.71,red),(6.,10.,2.56,2.45,steel),(10.,15.,2.4,2.35,dark),(15.,17.25,2.43,2.43,red),(17.25,18.1,2.43,2.03,steel),(18.1,20.52,1.87,2.32,charcoal),(20.46,20.86,2.36,2.36,steel),(20.86,21.,2.2,2.2,jet)]:
  beam(S,(x,y0,.79),(x,y1,.79),r0,m,32,r1)
 for y,m in [(-7.53,dark),(-7.6,steel),(-7.64,dark)]:
  r=1.39 if m==steel else 1.22
  beam(S,(x,y,.79),(x,y+.125,.79),r,m,28)
 for k in range(13):
  a=k*2*pi/13.
  block(S,(x+.78*sin(a),-7.68,.79+.78*cos(a)),(.085,.095,.39),steel,(0,a,.55))
  beam(S,(x+2.39*sin(a),10.,.79+2.39*cos(a)),(x+2.39*sin(a),15.35,.79+2.39*cos(a)),.15,skyblue if k%2 else ochre,6)
 beam(S,(x,-7.73,.79),(x,-8.31,.79),.51,skyblue,16,.076)
 for y in (-3.33,-2.86,2.32,4.,5.79,7.59,14.8,16.82,19.8):
  r=2.77 if 2<y<10 else 2.48 if y<18 else 2.22
  beam(S,(x,y,.79),(x,y+.19,.79),r,steel if y<5 else ochre,32)
 for z in (-1.89,1.46):
  beam(S,(d*2.75,15,z),(d*2.75,22.4,z),1.46,steel,24,1.88)
  beam(S,(d*2.75,22.25,z),(d*2.75,22.68,z),1.55,jet,24)
 # paired forward guns
 for x,y,z,sc in [(d*5.68,-11.28,1.13,1.1),(d*13.,6.44,-.7,.79),(d*16.,8.66,-.7,.76)]:
  beam(S,(x,y-1,z),(x,y+4*sc,z),sc,red,16)
  for a in [-.47,.47]:
   beam(S,(x+a*sc,y-2.78,z),(x+a*sc,y,z),.34*sc,ochre,12)
   beam(S,(x+a*sc,y-3.05,z),(x+a*sc,y-2.73,z),.38*sc,steel,12)
   beam(S,(x+a*sc,y-3.09,z),(x+a*sc,y-3.05,z),.24*sc,dark,12)
 for y in [-10.,-11.,-12.,-13.]:
  block(S,(d*5.08,y,.7),(.13,.32,.31),lamp)
finish('Turbines and launch tubes',bev=.042)
# Eggman insignia.
for side in (1,-1):
 Y=-.07;Z=.82
 for x,w,m in [(10.75,2.31,steel),(10.86,2.20,dark),(10.96,2.02,yellow)]:
  beam(S,((x-.25)*side,Y,Z),(x*side,Y,Z),w,m,48)
 def medallion(poly,mat,x):
  S.grid([[(side*a,Y+b,Z+c) for b,c in poly] for a in (x-.055,x)],mat,cap=True)
 def coin(cy,cz,r,m,x):
  beam(S,((x-.052)*side,Y+cy,Z+cz),(x*side,Y+cy,Z+cz),r,m,32)
 coin(0,0,.99,dark,11.01)
 medallion([(-1.74,.37),(-1.03,.21),(-.31,.42),(.31,.42),(1.03,.21),(1.74,.37),(1.32,-.02),(1.66,-.14),(1.18,-.3),(1.35,-.51),(.86,-.51),(1.,-.76),(.35,-.64),(0,-.44),(-.35,-.64),(-1.,-.76),(-.86,-.51),(-1.35,-.51),(-1.18,-.3),(-1.66,-.14),(-1.32,-.02)],dark,11.06)
 for d in (1,-1):
  medallion([(d*.074,.12),(d*.62,.34),(d*.93,.39),(d*.84,.073),(d*.42,-.04),(d*.16,-.055)],yellow,11.10)
  coin(d*.44,.78,.31,dark,11.07)
  coin(d*.44,.78,.18,yellow,11.11)
 coin(0,-.20,.21,yellow,11.13)
 medallion([(-.57,-.55),(.57,-.55),(.26,-.82),(-.26,-.82)],yellow,11.14)
 for j in range(11):
  a=(j-5)*.48
  coin(2.11*sin(a),2.11*cos(a),.054,lamp,11.03)
finish('Eggman • fleet crest',bev=.014)
