terracotta=noise_surface('Rhyolite',[(.16,'301A27'),(.39,'773D33'),(.61,'B76741'),(.8,'ECC593')],(.74,.85,.4),.49,bump=.54,distance=1.5,f=.00029)
sunstone=noise_surface('Sandstone',[(.18,'43272A'),(.38,'9D4427'),(.54,'CD7042'),(.83,'FFD5A0')],(.51,.65,.31),.45,bump=.55,distance=1.4,f=.00031)
basalt=noise_surface('Basalt',[(.14,'0C0B20'),(.38,'2F2131'),(.55,'4B3636'),(.71,'7D5650'),(.88,'D5AB7A')],(1.24,.97,.25),.53,bump=.46,distance=.81,f=.00020)
slate=noise_surface('Feldspar',[(.16,'101226'),(.36,'402A2C'),(.6,'825349'),(.83,'A97F66')],(.99,1.25,.22),.56,bump=.45,distance=.87,f=.00017)
earth=noise_surface('Topsoil',[(.13,'261C20'),(.58,'883D2D'),(.84,'D38C57')],(.5,.5,1),.62,bump=.35,distance=.65)
moss=noise_surface('Epiphytes',[(.18,'072F28'),(.51,'12812C'),(.8,'9ECD29')],(.8,.8,.47),.45,f=.00023)
trees=[plain('Canopy • '+str(k),v,0,.89,.04,.00024) for k,v in enumerate(['10452A','006530','087E28','339A22','6BBD1A','A3CC16','215D1B'])]
S=Shape()
def spire(g,x,y,z,r,h,m,down=False,n=13,plateau=False,xy=.79,skew=None):
 if skew is None:skew=(r*u(-.42,.42),r*u(-.34,.34))
 a=u(0,6.28)
 points=[]
 for i in range(n):
  ang=a+2*pi*(i+u(-.32,.32))/n
  b=r*u(.7,1.2)
  points.append((cos(ang)*b,sin(ang)*b*xy,u(-.039,.047)))
 if plateau: rings=[(0,.85),(.24,.99),(.86,1.06),(.93,1.02),(1,.88)]
 else: rings=[(0,1.13),(.14,.94),(.38,.83),(.50,.79),(.54,.72),(.69,.58),(.82,.54),(.91,.30),(1,u(.04,.23))]
 rows=[]
 for t,q in rings:
  e=t**1.34
  offset=r*u(-.032,.032)
  row=[]
  for dx,dy,dh in points:
   scale=q*u(.86,1.14)
   row.append((x+dx*scale+e*skew[0]+offset,y+dy*scale+e*skew[1]+offset,z+h*(t+dh+u(-.017,.017))*(-1 if down else 1)))
  rows.append(row)
 if down:rows.reverse()
 g.grid(rows,m,cap=True)
def coast(a):
 return 1+.048*cos(a*3+.4)+.062*sin(a*5+2.75)+.026*cos(a*9+.2)+.011*sin(a*27)+.009*sin(a*36)
def height(x,y):
 return .72*sin(.3*x+.1*y)+1.1*sin(.178*y)+.84*cos(.125*x-.05*y)
def shelf(z,r,h,q,mat,topmat):
 rows=[]
 for t,j in [(-1,.77),(-.84,.9),(-.42,.95),(-.15,1.),(0,.99),(.04,.95),(.04,.82),(.04,.53),(.04,.18),(.04,.01)]:
  row=[]
  for i in range(256):
   a=i*2*pi/256
   b=r*coast(a)*j*u(.98,1.02)
   x,y=b*cos(a),q*b*sin(a)
   row.append((x,y,z+h*t+height(x,y)+u(-.6,.6)))
  rows.append(row)
 S.grid(rows[:6],mat)
 S.grid(rows[5:],topmat)
shelf(0,92,21,.82,earth,moss)
shelf(8,73,17,.72,earth,moss)
shelf(17,53,20,.68,sunstone,moss)
for count,rmin,rmax,H,R in [(54,67,80,22,9),(48,45,68,32,12),(28,13,46,47,13),(12,0,19,57,13)]:
 for i in range(count):
  a=i/count*2*pi+u(-.06,.06)
  r=u(rmin,rmax)*coast(a)
  x=r*cos(a);y=r*sin(a)*.81
  h=H*u(.61,1.26);w=R*u(.67,1.30)
  z=-u(1,5)
  spire(S,x,y,z,w,h,basalt if random01()<.69 else slate,True)
  for j in range(rand(3,5)):
   spire(S,x+u(-w,w)*.98,y-u(.2,1.1)*w,z,w*u(.16,.57),h*u(.49,1.09),rng.choice([basalt,slate]),True,n=8)
spire(S,1,-33,-6,15,63,basalt,True,skew=(6,-3))
for i in range(99):
 a=(i+u(-.35,.35))/99*2*pi
 r=coast(a)*u(82,91)
 x,y=r*cos(a),r*sin(a)*.82
 z=height(x,y)+u(-.8,.9);w=u(2,7)
 spire(S,x,y,z-1.4,w,u(8,29),rng.choice([basalt,slate,basalt]),True,n=9)
 spire(S,x,y,z-9,w*u(1.04,1.31),u(7.8,10),earth,n=10,plateau=True,skew=(0,0))
 spire(S,x,y,z-1.7,w*1.17,u(1.65,2.65),moss,n=11,plateau=True,skew=(0,0))
# The close shot used a higher skyline above the camera crop.
close_skyline = os.environ.get('SHOTS') == 'close'
peaks = [(-12,9,63,12),(-23,12,43,8),(-2,10,52,13),(10,14,48,10),(33,10,32,8),(-45,13,31,7),(-56,13,20,6),(56,14,34,8),(68,4,22,7),(-69,1,23,5),(22,-1,29,7)] if close_skyline else [(-34,9,66,11),(-23,12,44,8),(-49,10,46,11),(30,14,47,9),(43,10,54,11),(-58,13,32,7),(-56,13,20,6),(56,14,34,8),(68,4,22,7),(-69,1,23,5),(24,-1,22,7)]
for x,y,h,w in peaks:
 z=10 if abs(x)<52 else 3
 spire(S,x,y,z,w,h,sunstone,n=17,skew=(w*.2,0))
 for j in range(10):
  dx=u(-1.3,1.3)
  spire(S,x+w*dx,y-u(.35,1.12)*w,z-5,w*u(.21,.6),h*u(.48,.98)*(1-.18*abs(dx)),rng.choice([terracotta,sunstone]),n=10,skew=(-dx*w*.18,0))
for i in range(58):
 a=i*2*pi/58;r=u(56,80)
 x,y=r*cos(a),r*.7*sin(a)
 spire(S,x,y,u(-1,1),u(6.5,13.5),u(5.,14.5),rng.choice([sunstone,earth]),plateau=True)
for i in range(41):
 a=i*2*pi/41
 r=u(37,54);x,y=r*cos(a),r*.69*sin(a)
 spire(S,x,y,5,u(6,10),u(10,19),sunstone,plateau=True)
S.create('Island • columnar basalt and terraced outcrops',island)
del S
def ellipsoid(S,x,y,z,w,l,h,m,n=6):
 tilt=u(0,6.28)
 rows=[]
 for t,r in [(-.76,.5),(-.1,1.),(.51,.8),(.86,.39)]:
  row=[]
  for i in range(n):
   a=tilt+(i/n+t*.09)*pi*2
   row.append((x+r*w*cos(a)*u(.84,1.18),y+r*l*sin(a)*u(.84,1.18),z+h*(t+u(-.13,.13))))
  rows.append(row)
 S.grid(rows,m,cap=True)
S=Shape()
for i in range(6400):
 r=sqrt(random01())*95;a=u(0,2*pi)
 x,y=r*cos(a)*coast(a),r*sin(a)*coast(a)*.82
 if r<19 or (y>19 and random01()>.12):continue
 z=(1 if r>77 else 9 if r>56 else 18)+height(x,y)
 w=u(.58,2.08)
 z+=u(-1.,2.)
 if 56<r<67:z+=1.8
 if 36<r<49:z+=1.8
 h=w*u(.65,1.56)
 m=trees[rand(0,4)]
 ellipsoid(S,x,y,z,w,w*.85,h,m)
 if random01()<.56:
  ellipsoid(S,x+w*.72,y+w*.55,z+h*.65,w*.7,w*.8,h*.84,trees[rand(1,5)])
S.create('Rainforest • closed canopy',island,smooth=True)
del S
S=Shape()
trunk=plain('Palm trunks','704024')
for j in range(215):
 a=u(pi,2*pi);r=u(73,94)
 x,y=r*cos(a)*coast(a),r*sin(a)*coast(a)*.82
 z=height(x,y)+.7
 h=u(2.,5.1);w=u(1.2,2.8)
 end=V((x+u(-1.1,1.1),y,z+h))
 beam(S,(x,y,z-1),end,.12,trunk,5,.063)
 for k in range(9):
  t=k*2*pi/9;v=V((cos(t),sin(t),0))*w
  cross=V((-v.y,v.x,0))*.104
  peak=end+v*.53+V((0,0,u(.38,1.03)))
  S.add([end,peak+cross,end+v+V((0,0,u(-1,.53))),peak-cross,peak+V((0,0,.18))],[(0,4,1),(1,4,2),(2,4,3),(3,4,0)],trees[rand(2,5)])
S.create('Windward coconut palms',island)
del S
S=Shape()
pale=noise_surface('Sanctuary • pale calcite',[(.26,'997448'),(.45,'CCAD78'),(.64,'F9E6AF'),(.86,'FFF3D3')],scale=1.3,bump=.28)
gold=plain('Gold course','C68018',.3,.38)
rng_state=rng.getstate()
X,Y,Z=(3,-16,100) if close_skyline else (1,-16,67)
spire(S,X,Y,Z-3.8,14,4.4,earth,n=24,plateau=True,skew=(0,0))
spire(S,X,Y,Z-1.,13.,16.,basalt,True,n=18,skew=(.9,.3))
for j in range(23):
 a=2*pi*j/23
 r=u(9.5,12.9)
 x,y=X+r*cos(a),Y+r*sin(a)*.82
 spire(S,x,y,Z-.84,u(2,5),u(5,13),rng.choice([slate,basalt,terracotta]),True,n=9)
 ellipsoid(S,x,y,Z+.29,2.1,1.9,1.61,trees[rand(0,4)])
 if j>10:
  for k in range(4):
   qx=x+u(-1.2,1.2)
   qy=y-u(1,2)
   beam(S,(qx,qy,Z+.9),(qx+.42,qy,Z-u(2,7)),.19,trees[rand(0,4)],4,.05)
for k in range(7):
 block(S,(X,Y-11.1+k*.8,Z+.45*k),(2.,.54,.32),pale)
for k in range(4):
 beam(S,(X,Y,Z+2+k*.47),(X,Y,Z+2.47+k*.47),5.-.5*k,pale,24)

for j in range(4):
 beam(S,(X,Y,Z+j*.5),(X,Y,Z+j*.5+.51),12-j*.67,pale if j!=1 else gold,26)
for i in range(12):
 a=i*pi/6
 x,y=X+8*cos(a),Y+8*sin(a)
 z=Z+2
 h=6.8 if i<=6 else u(1.,3.)
 beam(S,(x,y,z),(x,y,z+h),.76,pale,11,.68)
 for offset in (0,.51,h-.72,h-.38):
  beam(S,(x,y,z+offset),(x,y,z+offset+.34),.98,pale if offset!=.51 else gold,12)
 if i<5:beam(S,(x,y,z+h),(X+8*cos(a+pi/6),Y+8*sin(a+pi/6),z+h),.79,pale,6)
S.v=[(X+.99*(x-X),Y+.99*(y-Y),Z+.92*(z-Z)) for x,y,z in S.v]
shrine=S.create('Sky sanctuary • smaller floating island',island)
shrine.rotation_euler.x=.17
shrine.location=Matrix.Rotation(-.16,3,"X")@V((X,Y,Z))-Matrix.Rotation(.17,3,"X")@V((X,Y,Z))
rng.setstate(rng_state)

del S
S=Shape()
cascade=[plain('Glacier melt '+str(i),h,.09,.32,e,.00026) for i,(h,e) in enumerate([('AFE6F9',.27),('58C9DF',.31),('327FBF',.21),('E7FFFF',.64),('3CA4CA',.24)])]
for angle,width,H in [(3.58,5,56),(3.89,11,95),(4.03,3,44),(4.56,4,45),(5.16,9,83),(5.26,5,92),(5.87,4,49)]:
 for j in range(int(width*2.8)):
  d=(j/2.8-width*.5)/87
  a=angle+d
  r=coast(a)*91
  x,y=r*cos(a),r*sin(a)*.82
  h=H*u(.42,1.06)
  w=u(.18,.84)
  z=height(x,y)+u(1.,2.9)
  out=u(4,8)
  m=rng.choice(cascade)
  knots=[]
  for t in range(24):
   q=t/23.
   dist=min(1,q*4)**.55*out-3.+q*q*2.5
   center=V((x+dist*cos(a)+q*q*6,y+dist*sin(a),z-q*h))
   dw=V((-sin(a),cos(a),0))*w*(1-q**2)*u(.74,1.06)
   knots.append((center-dw,center+dw))
  S.grid(knots,m,False)
  for k in range(19):
   q=u(.32,1.4);dist=out-3+q*q*2.5
   center=V((x+dist*cos(a)+q*q*6+u(-1.9,1.9),y+dist*sin(a)+u(-2,2),z-q*h))
   if center.z<-116:continue
   beam(S,center,center+V((-.13*q,0,u(.11,.8))),u(.036,.13),m,3,.02)
S.create('Cascades • seven spillways',island)
S=Shape()
for i in range(650):
 a=u(0,2*pi);r=u(6,85)
 x,y=r*cos(a),r*sin(a)*.79
 z=-u(25,63)+.22*r
 if i%4==0:
  x*=.4;y=y*.46-46;z-=22
 w=u(.11,1.11)**2
 spire(S,x,y,z,w,w*u(1.2,2.6),rng.choice([basalt,slate]),True,n=5)
S.create('Quake • tumbling debris',island)
del S
