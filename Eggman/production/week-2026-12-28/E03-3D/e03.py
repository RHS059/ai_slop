@lru_cache(4)
def oceanGeo(step):
 # Water grid grows smoothly toward the horizon, preserving small ripples
 # beneath the fleet. Outer vertices sit within a pixel of infinity.
 v=[];f=[];palette=[]
 xy=[step*.52*i for i in range(1,21)]
 while xy[-1]<1_400_000:xy.append(xy[-1]*1.18)
 xy=[-q for q in reversed(xy)]+[0]+xy
 n=len(xy)
 for i,x in enumerate(xy):
  for j,y in enumerate(xy):
   u=i*n+j
   p=x+min(28,6+abs(x)*.009)*cos(i*1.7+j*2.12)
   q=y+min(28,6+abs(y)*.009)*sin(i*1.64+j*2.36)
   z=1.62*sin(p*.016+q*.041)+1.16*cos(q*.065-p*.012)+.51*sin((p+q)*.07)
   v.append((p,q,z))
   if i and j:
    if (i+j)%2:f.extend([(u-n-1,u-1,u-n),(u-n,u-1,u)])
    else:f.extend([(u-n-1,u-1,u),(u-n-1,u,u-n)])
    for h in range(2):
     l=.65*sin(x*.03-y*.047)+.53*cos(i*3.17+j*6.98+h*1.08)+.41*sin(3*j+h*.81)
     d=min(1,hypot(x,y)/2700.)
     k=1.-.68*d
     palette.append(0xff000000 | round(24+9*d+7*k*l)<<16 | round(177-28*d+15*k*l)<<8 | round(192+10*d+12*k*l))
 return D.geom(v,f,palette)
@lru_cache(32)
def headland(seed):
 rng=random.Random(seed);n=17
 v=[];f=[];cs=[]
 bank=[0xff6596ac,0xff699ca8,0xff568e9e,0xff6498a5]
 forest=[0xff5ba697,0xff609e92,0xff579488,0xff509787]
 for i,(r,h,c) in enumerate([(1.08,-.08,bank),(.98,.14,bank),(.78,.53,bank),(.67,.62,forest),(.32,.91,forest)]):
  for j in range(n):
   a=tau*j/n;r0=r*rng.uniform(.85,1.15);w=h*rng.uniform(.8,1.1)
   v.append((r0*cos(a)+.12*h,r0*sin(a)+.13*h,w))
   if i:
    u=i*n+j;b=i*n+(j+1)%n
    f.extend([(u-n,b-n,u),(b-n,b,u)]);cs.extend([rng.choice(c),rng.choice(c)])
 v.append((.13,.15,1))
 for j in range(n):
  f.append((4*n+j,4*n+(j+1)%n,5*n));cs.append(rng.choice(forest))
 return D.geom(v,f,cs)
def coast(z):
 for i,(a,d,r,h) in enumerate([(-36,5400,550,270),(-31,4500,245,155),(-23,6200,445,245),(-15,5400,152,67),(-2,7150,740,370),(2,6400,287,176),(6,6070,153,77),(18,5210,248,148),(23,6060,525,264),(28,7100,438,245),(40,4100,460,227)]):
  x=d*sin(radians(a));y=d*cos(radians(a))
  mat=tf((x,y,z),a);mat[:3,:3]*=(r,r*.62,h)
  frame.add(headland(i),m@parent@mat)
def sea(z=-256,step=61):
 clouds(z)
 coast(z)
 push(oceanGeo(step),(0,0,z))
 for j in range(24):
  x,y=(j*237)%1081-567,(j*473)%1087-391
  ball((x,y,z+2.4),(5+(j%5)*2.11,.8,.47),0xff70e0ec,n=6)
def orbit(target,span,yaw,el,focal,bg):
 # A short lateral dolly with gentle convergence on the active subject.
 # In the overhead fleet angle retain some sky above the true horizon.
 shots=((0,2.11,11),(2.11,4,-8),(4,5.13,-4),(5.13,6.41,4),(6.41,8.13,-8),(8.13,10,6),(10,11.88,7),
        (11.88,14.28,14),(14.28,16,-7),(16,18.88,-13),(18.88,22,11),(22,24.58,9),(24.58,26.52,8),
        (26.52,28,-5),(28,30.36,-13),(30.36,31.78,5),(31.78,34,-6),(34,36,-8),(36,38.2,6),(38.2,40,-5),
        (40,41.33,-5),(41.33,42.76,4),(42.76,45.1,6))
 start,stop,travel=next(x for x in shots if t<x[1])
 p=(t-start)/(stop-start);p=.5*(p+S(start,stop))-.5
 camera(target,span*(1-.054*p),yaw+travel*p,el+p*1.4,focal,bg)
@lru_cache(16)
def leaf(green):
 v=[(0,0,0),(34,-15,10),(32,0,17),(34,15,10),(66,-9,1),(66,0,6),(66,9,1),(89,0,-19)]
 f=[(0,1,2),(0,2,3),(1,4,2),(4,5,2),(2,5,3),(5,6,3),(4,7,5),(5,7,6)]
 v=v+[(x,y,z-3)for x,y,z in v];f=f+[(z+8,y+8,x+8)for x,y,z in f]
 q=[0,1,4,7,6,3,0]
 for a,b in zip(q,q[1:]):f.extend([(a,b+8,b),(a,a+8,b+8)])
 return D.geom(v,f,green)
def palm(x,y,s=1):
 with place((x,y,0),x%180,s):
  for i in range(8):tube((4*i,0,23*i),(4*i+4,0,23*(i+1)),12-i*.4,0xff9e5839 if i%2 else 0xffb76a36,10-i*.5,8)
  for i in range(9):push(leaf([0xff31a159,0xff77bd46,0xff169263][i%3]),(32,0,185),(0,-16+7*(i%5)+4*sin(t*2+i),40*i))
  for i in range(3):ball((30+i*10,-9,179-8*(i%2)),10,0xff713938,n=8)
def island(r=238):
 # Weathered layered basalt columns, warm laterite faces and a turf cap.
 cyl((0,0,-16),r,24,0xffa55d37,r*1.01,n=32)
 cyl((0,0,-5),r*1.01,10,0xff78c146,n=32)
 for i in range(19):
  a=tau*i/19;x,y=cos(a)*r,sin(a)*r
  tube((x*.41,y*.41,-r*(.49+.24*cos(9*a))),(x*.83,y*.83,-17),11,[0xff734151,0xff8b4b39,0xffa55f33][i%3],r*.198,6)
 cyl((0,0,-113),35,182,0xff803f30,r*.78,n=10)
 for x,y,z in [(-183,64,.9),(181,46,.89),(195,-40,.51),(-180,-51,.56)]:palm(x,y,z)
 for i in range(22):
  a=tau*i/22;x,y=cos(a)*r*.7,sin(a)*r*.7
  if y>-42:
   for j in range(3):ball((x+7*j,y,6),(9,7,18+2*j),[green,0xff66a52d][j%2],(0,j*33-22,x),n=8)
def platform():
 cyl((0,0,3),133,6,0xffc89a6e,n=24)
 ring((0,0,6),119,2,0xff6c5246)
 ring((0,0,6),107,1,gold)
 for i in range(16):
  with place((0,0,0),22.5*i):
   box((0,113,6),(5,9,1.5),sun)
 for i in [-1,1]:
  for j in [-1,1]:
   box((i*56,-25+j*29,27),(14,13,47),0xffac8153);box((i*56,-25+j*29,14),(19,19,6),0xff6b4838)
 box((0,-25,51),(146,79,9),0xff766145)
 box((0,-25,57),(150,82,8),0xfff0ca8c)
 box((0,-25,61),(136,73,3),0xffaf9462)
 for i in range(8):box((-58+i*16,-66,55),(6,3,6),gold,(0,45,0))

def gem(p=(0,-35,63),z=2.0,belt=1):
 with place(p,0,z):
  actor('E3',(0,0,0),0)
  if belt:
   for j in [-1,1]:
    width=.82;v=[];f=[]
    fit=6.4
    for side in [-1,1]:
     for h,a in [(0,.65),(3.5,4.30),(6.6,7.54),(9.4,10.47),(13,14.22),(14.7,16),(16.3,16),(19.4,13.46),(24,9.7)]:
      x=min(fit,a*.723)
      i=len(v)
      for j2 in [-1,1]:
       u=x+j2*min(.5*a,width)
       y=min(a,a*sqrt(2)-u)
       for depth in [.24,.54]:v.append((j*u,side*(y+depth),h))
      if i>0 and h>0:
       f.extend([(i-4,i-2,i+2,i),(i-3,i-1,i+3,i+1),(i-4,i-3,i+1,i),(i-2,i-1,i+3,i+2)])
    push(D.geom(v,f,0xffb25629))
    box((j*fit,0,24.21),(1.64,8.0,.45),0xffb25629)
    for side in [-1,1]:box((j*fit,side*5.65,24.21),(1.64,4.55,.45),0xffb25629)
    box((j*fit,-16.58,15.6),(3.15,1.01,2.67),gold)
    box((j*fit,-17.22,15.6),(1.81,.3,1.43),wood)
    cyl((j*fit,-17.48,15.6),.44,.43,sun,rot=(90,0,0))
    arc([(j*fit,-6,24),(j*fit,-4,25.7+2*belt),(j*fit,5,25.7+2*belt),(j*fit,7,24)],.63,0xff893e1f)
def lunch(p,rot=0,z=1):
 with place(p,rot,z):
  box((0,0,2),(42,25,4),0xffa45733)
  box((0,0,23),(42,23,43),0xffe9964d)
  for i in (-1,1):
   box((i*20.7,0,22),(1.5,23,42),0xffb76334)
   for j in (-1,1):tube((i*21,j*11,1),(i*21,j*9,43),.84,0xfff6c069,n=6)
   tube((i*21,0,16),(i*21,0,41),1.5,0xff874628,n=6)
   arc([(-10,i*7,41),(-10,i*7,61),(-6,i*7,65),(6,i*7,65),(10,i*7,61),(10,i*7,41)],1.5,0xff965330)
  box((0,-1,43),(46,26,6),0xfff2b066)
  star((0,-13,28),8,red,(0,12,0));text((0,-11.9,13),'LUNCH',6.95,0xff54212a)
def dock():
 sea(-248);island();platform()
def movie():
 if t<4:
  orbit((0,-17,134),242,-10 if t<2.11 else 21,7 if t<2.11 else 13,1040,0xff61c2fa)
  bake("shrine",dock)
  u=A(0,1.18,2.42,3.88)
  arm=(49+4*u,42,-44,0)
  actor('knuckles',(0,24,6),0,arm,arm,9+5*u,4+4*u,look=9*sin(2*t))
  gem((0,-34,62.6),2.05,.11+.89*S(.16,2.09))
 elif t<6.41:
  orbit((0,-14,124),295,12 if t<5.13 else -20,8 if t<5.13 else 13,991,0xff61c2fa)
  bake("shrine",dock)
  u=S(4.16,5.29);v=S(5.47,6.23)
  g=actor('knuckles',(-12,24,6),0,(45,42,-24,0),(82-21*u+34*v,38,-12+18*v,19),8+4*u,6+3*u,look=-9+18*sin(3*t))
  gem((29,-32,62.6),2.12)
  point=g('Hand.R',(0,0,-14));pos=[-44,-34.5,62.6]
  if v==0:pos=[(1-u)*point[0]-44*u,(1-u)*point[1]-34.5*u,max(62.6,point[2]-68)]
  lunch(pos,-9+9*u)

 elif t<10:
  orbit((-5,-29,167),369,-18 if t<8.13 else 18,9,1130,0xff65c6ff)
  bake('inspect',dock)
  gem((27,-31,62.6),2.12)
  g=actor('model',(0,38,6),-9,51,(72,29,-19,0),9+4*A(6.6,7.47,8.64,9.42),19,look=33*S(8.42,9.63))
  # Suspended directly below the hand on the reinforced bag handle.
  grip=g('Hand.R',(0,-2,-13))
  lunch((grip[0],grip[1]-7,grip[2]-61),(-5,7*sin(t*4),4))
 elif t<11.88 or 34<=t<36:
  orbit((0,-26,162),376,29 if t<16 else -23,11 if t<16 else 6,1110,0xff67caff)
  bake('lift',dock)
  u=S(10.12,11.87) if t<16 else 1-S(34.03,34.96)
  z=62.6+254*u
  gem((0,-28,z),2.55)
  for i in [-1,1]:
   tube((i*16.2,-28,z+68.5),(i*25,-28,600),1.56,steel,n=8)
   ring((i*16.2,-28,z+72),5,1,gold,rot=(0,90,0))
  if 34.94<t<35.69:
   for i in range(13):
    d=(t-34.93)*1.44;a=tau*i/13
    ball((90*d*cos(a),-24+90*d*sin(a),67+116*d*(1-d)),3.8*(1-d),sun,n=8)
 elif t<14.28:
  orbit((0,0,-30),912,14,12,1010,0xff62b4ff)
  bake('island',lambda:(sea(-484,100)))
  u=S(11.71,14.36)
  with place((0,0,92-212*u)):
   island()
   platform();actor('knuckles',(-14,56,6),-7,47+49*u,9,nod=-9+24*u,look=-15+44*u)
 elif t<16:
  orbit((0,-6,186),358,-17,11,1060,0xff6fc2ff)
  bake('grin',lambda:(sea(-211),actor('V',(0,0,0))))
  pilot(nod=9*sin(7*t),look=-11+26*S(14.69,15.83))
 elif t<22:
  orbit((0,0,107),932,24 if t<18.88 else -7,12 if t<18.88 else 20,1100,0xff7dcfff)
  bake('fleet',lambda:(sea(-43)))
  for j in range(3):
   for i in range(3):
    position=((i-1)*141,(j-1)*153,4+6*sin(t*4+i-j))
    with place(position,-10,.43):drone()
  with place((0,0,598-243*S(16.11,22.14))):island();platform();actor('knuckles',(-14,56,6),11,12,53,look=17*sin(t*4))
 elif t<24.58:
  orbit((0,-7,161),412,-24,22,1100,0xff68c7ff)
  bake('calling',lambda:(sea(-86),actor('V',(0,0,0))))
  beep=abs(sin((t-22)*3.71))
  for i in [-1,1]:
   for j in range(3):ring((i*85,17,166),7+j*6+beep*3,1.64,red if beep>.38 else gold,rot=(90,0,0))
  box((0,-76,183),(118,8,24),navy);text((0,-80.5,183),'EVACUATE',11,orange if beep>.4 else sun)

 else:endscene()
def pilot(nod=0,look=0,bend=0,tilt=0,L=62,R=58):
 legs={'UpperLeg.L':(-71,0,0),'UpperLeg.R':(-71,0,0),'LowerLeg.L':(115,0,0),'LowerLeg.R':(115,0,0)}
 return actor('model',(0,-1,1),0,L,R,bend,nod,look,tilt,scale=.825,extra=legs)
def drone():
 # Separate rings, exposed seat, equipment clusters, ballast and outriggers.
 cyl((0,0,61),56,74,gray,115)
 cyl((0,0,48),61,17,gold,91)
 cyl((0,0,101),114,36,red,113)
 ring((0,0,122),99,12,white);ring((0,0,130),96,7,ink)
 box((0,35,143),(101,27,109),navy);box((0,21,143),(89,7,91),red)
 for i in [-1,1]:
  ball((i*116,0,92),(28,34,68),red)
  ring((i*116,0,83),31,6,gold)
  cyl((i*116,0,48),32,25,ink,24)
  tube((i*116,-1,28),(i*116,-1,-9),19,cyan,5)
 box((0,-112,105),(78,12,34),ink)
 for i in [-1,1]:ball((17*i,-121,107),9,gold)

def banner():
 for s in [-1,1]:
  cyl((s*133,90,128),5,256,ink)
  cyl((s*133,90,29),14,58,navy)
  ball((s*133,90,254),11,gold)
 box((0,90,209),(271,11,71),red)
 for z in (175,244):box((0,90,z),(272,14,5),gold)
 text((0,83,222),'VICTORY',19,white)
 text((0,83,196),'PARADE',20,sun)
def partybot(x,y,i,z=0):
 a=7*t+i*13
 with place((x,y,46+z+9*abs(sin(a))), (0,5*sin(a),9*cos(a))):
  for j in (-1,1):
   tube((j*13,0,-9),(j*20,-5,-29+5*j*cos(a)),5,ink)
   ball((j*20,-6,-31+5*j*cos(a)),(12,18,9),steel)
   tube((j*23,0,-4),(j*42,-6,13+15*j*cos(a)),4.7,navy)
   ball((j*42,-6,13+15*j*cos(a)),8,light)
  ball((0,0,7),(35,28,32),[red,orange,blue][i%3])
  ball((0,-19,11),(29,14,18),ink)
  for j in (-1,1):ball((j*9,-32,11),(4,3,7),mint)
  tube((0,-23,-2),(2,-35,-5),2,red)
  tube((2,-35,-5),(11,-57,-4+3*sin(a)),1.9,gold,11)
  tube((9,-54,-4+3*sin(a)),(11,-58,-4+3*sin(a)),7,orange,8)
  cyl((0,0,51),15,35,sun,1,n=9);ball((0,0,69),4,red)
def sandwich(pos,rot):
 with place(pos,rot):
  for h,c in [(-6,0xffc9753b),(6,0xffdd9345)]:
   box((0,0,h),(41,38,6),c);box((0,0,h+(3 if h>0 else -3)),(38,35,1),0xffffda8d)
  box((0,0,1),(42,39,3),red,5);box((0,0,-2),(41,41,2),sun,-13)
  for j in (-1,1):
   for i in (-1,1):ball((i*12,j*12,2),(12,13,2),green,n=8)
  for i in range(13):ball(((i*17)%28-14,(i*19)%29-14,10),(1.8,.8,.6),0xffbf7837,i*13,n=7)
def ticket(pos,angle=0):
 with place(pos,angle):
  box((0,0,0),(57,3,68),0xffffd682)
  for side in [-1,1]:
   box((side*26,-1.6,0),(1.2,.7,63),0xffb06021)
   box((0,-1.6,side*31),(52,.7,1.2),0xffb06021)
  text((0,-2,20),'PARKING',6.84,ink);text((0,-2,9),'TICKET',7,ink)
  box((0,-2,-1),(46,1,1.6),0xff983a2a)
  text((0,-2,-13),'500',12,red)
  for i in range(14):box((-20+i*3,-2,-24),(1+(i%2)*.5,.9,5),ink)
def sign(x,y):
 with place((x,y,0),-7):
  cyl((0,0,75),5,150,steel);cyl((0,0,9),16,18,navy)
  box((0,0,140),(116,10,85),red);box((0,-5,140),(109,3,78),white)
  text((0,-7,165),'RESERVED',11,red);text((0,-7,141),'KNUCKLES',11,ink)
  bar((-16,-9,119),(16,-9,119),5,5,red)
  for v in [-1,1]:bar((16,-9,119),(6,-9,119+11*v),5,5,red)

def endscene():
 if t<28:
  orbit((0,42,133),458,-16 if t<26.52 else 19,9,925,0xff53cffa)
  bake('party',lambda:(sea(-304),island(),banner()))
  for i in range(3):partybot(-76+76*i,0,i,1+9*(i==1))
  for i in range(64):
   x=i*83%352-176;y=i*41%191-120;z=294-(i*13+136*t)%292
   box((x,y,z),(4.1,1.3,8.1),[orange,cyan,gold,mint,red][i%5],(t*81+i*37,t*150,i*83))
 elif t<30.36:
  orbit((2,-12,148),534,20,11,892,0xff68c7ff)
  bake('flight',lambda:(sea(-146)))
  u=S(28.28,30.2);a=sin(u*pi)
  with place((-20+46*u,44-34*a,5+52*a),(-5*a,21*a,54-98*u)):
   actor('V',(0,0,0));pilot(bend=4*a,tilt=-8*a,look=-34*a)
   lunch((-65,-9,143),11,.67)
   if t>29.62:sandwich((-62+35*S(29.62,30.36),-5-53*S(29.62,30.36),166+54*S(29.62,30.36)),(32,t*140,19))
 elif t<34:
  orbit((0,-25,202),193,-11 if t<31.78 else 13,1,1140,0xff64ccff)
  bake('face',lambda:(sea(-322),actor('V',(0,0,0))))
  u=S(30.36,30.87);fall=S(32.14,33.43)
  g=pilot(nod=-8*A(30.77,31.07,31.79,32.54),look=10*sin(4*t)*S(32.46,33.42))
  x,y,z=g('Nose')
  sandwich((x-59*(1-u),y-20-42*(1-u)-fall*20,z+21*(1-u)-93*fall),(87*u-17*fall,31*(1-u),-14+12*u))
 elif t<40:
  orbit((1,0,222),447,-18 if t<38.2 else 16,3,1050,0xff65caff)
  bake('ship',lambda:(sea(-16),actor('V',(0,0,0))))
  # Closest approach leaves a visible gap above the seat back.
  z=K(36,493,37.42,424,38.26,429,40,492)
  with place((0,0,z)):island()
 elif t<42.76:
  orbit((0,-20,122),291,-9 if t<41.33 else 11,7,1000,0xff67ccff)
  bake('parking',lambda:(sea(-290),island()))
  u=S(40.16,41.33)
  g=actor('knuckles',(-20,12,0),6,(58+38*u,33,-11,0),17,nod=11*(1-u),look=-17+21*sin(3*t))
  x,y,z=g('Hand.L',(0,0,-22));ticket((x+3,y-17,z-28),(8*(1-u),8*sin(7*t),-11+11*u))
 else:
  orbit((3,-7,145),459,8,7,1120,0xff68ccff)
  bake('reserved',lambda:(sea(-242),island(),sign(45,-27)))
  g=actor('model',(-54,24,0),23,18,(57,35,-49,-18),5,nod=12*S(43.11,44.42),look=-11+48*S(42.87,44.12))
  x,y,z=g('Hand.R',(0,0,-14));ticket((x,y-9,z-25),(2,-7,17))

