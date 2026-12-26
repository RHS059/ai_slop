def screw(x,y,z=1,a=0):
 def p(dx,dy):return x+z*(dx*cos(a)-dy*sin(a)),y+z*(dx*sin(a)+dy*cos(a))
 line(*p(0,-19),*p(0,26),ink,round(17*z));line(*p(0,-19),*p(0,26),gray,round(12*z))
 for i in range(4):line(*p(-7,i*9-8),*p(7,i*9-13),light,max(1,round(4*z)))
 dot(*p(0,-19),15*z,white,ink,max(1,round(3*z)));line(*p(-8,-19),*p(8,-19),navy,max(1,round(4*z)))
 line(*p(0,-27),*p(0,-11),navy,max(1,round(4*z)))
def chair(x,y,wob=0):
 box(x-59,y-226,118,142,plum,ink,4,17);panel(x-40,y-205,80,89,red,ink)
 line(x,y-105,x,y-28,ink,24);line(x,y-105,x,y-28,gray,14)
 box(x-72,y-109,144,34,red,ink,4,8);box(x-67,y-104,132,11,orange,None,1,5)
 for i in range(4):line(x,y-41,x-69+46*i,y-11,ink,12);line(x,y-41,x-69+46*i,y-11,gray,6)
def wheel(x,y):
 dot(x,y,17,ink);dot(x,y,11,steel);dot(x,y,6,gray);line(x-8*cos(17*t),y-8*sin(17*t),x+8*cos(17*t),y+8*sin(17*t),navy,3)
def wing(x,y,i):
 poly([(x,y),(x+i*142,y+49),(x+i*158,y+20),(x+i*32,y-47),(x,y-42)],red,ink,4)
 line(x+i*30,y-30,x+i*144,y+30,white,13);line(x+i*19,y-7,x+i*139,y+39,plum,6)
 for j in range(5):dot(x+i*(25+21*j),y-5+j*9,3,ink)
def motor(x,y,f):
 box(x-30,y-24,60,88,steel,ink,4,9);box(x-27,y+30,54,25,deep,ink,2,4)
 for j in range(3):box(x-23,y-16+j*13,46,8,light,ink,1,3)
 if f>0:
  poly([(x-23,y+52),(x+23,y+52),(x+21,y+52+f*53),(x,y+52+f*(89+17*sin(t*46))),(x-21,y+52+f*53)],orange,ink,2)
  poly([(x-16,y+53),(x+15,y+53),(x,y+52+f*70)],sun)
def mech(x,y,f=0):
 for i in [-1,1]:
  xx=x+i*45
  line(xx,y,xx,y+167,ink,46);line(xx,y,xx,y+167,steel,36)
  box(xx-21,y+12,42,74,gold,ink,3,9);dot(xx,y+92,25,navy,ink,3);dot(xx,y+92,14,gray,ink,3)
  box(xx-30,y+114,60,65,red,ink,3,7);box(xx-38,y+167,76,22,ink,gray,3,5)
  wing(x,y-34,i);motor(x+i*104,y-3,f)
 box(x-72,y-103,144,153,red,ink,4,29)
 box(x-60,y-94,120,78,navy,ink,4,22)
 box(x-49,y-78,98,47,cyan,ink,3,14);line(x-38,y-47,x-14,y-74,light,8)
 box(x-57,y-4,114,37,orange,ink,3,8);hazard(x-50,y+4,99,15)
def wrench(x,y):
 actor('W',x,y,1.03,9,extra={'W':(0,22+20*sin(14*t),0)})
def movie():
 if t<2.18:
  scene('bay');mech(201,223);x=293-196*s(-.21,1.91);screw(x,422,1.17,-6*s(0,2));shine(x+11,393,9+8*sin(7*t),sun)
  if t>1.13:hand(x-25,409+171*(1-s(1.11,1.95)),-1)
 elif t<6.13:
  scene('bay');g=face('tails',151,245,2.43,26,42+58*s(2.39,4.38),11,nod=15-24*s(3.12,4.98),look=15*sin(t*3))
  x,y=g('Hand.L',(0,0,-6));screw(x-6,y-17,1.14,.41*sin(t*6));shine(x+9,y-51,10+7*sin(t*7),white)
 elif t<8.46:
  scene('bay');f=act(6.22,6.81,7.57,7.81);mech(185,259-64*f+3*sin(36*t),f)
  if t>7.61:
   for x in [71,295]:dust(x,327-80*s(7.61,8.46),29*(1-s(7.88,8.46)))
 elif t<12.28:
  scene('bay');bust(146,231,2.54,18,27,68,nod=12-26*act(9.04,9.44,10.72,11.61),look=-38+62*act(8.96,9.37,10.38,11.59));wing(382,386,-1);screw(64,361,1.35,.2);hand(43,372,-1)
 elif t<14.84:
  scene('bay');mech(99,241);egg(271,446,1.08,-28,14,91+13*sin(t*9),0,-8,look=18*sin(4*t))
 elif t<16:
  scene('office');wing(27,281,1);motor(189,236,0);panel(199,152,171,268,red,ink)
  path([(203,194),(223,213),(214,235),(236,261),(219,289)],ink,3);shine(221,242,17+8*sin(t*12))

 elif t<22.51:
  j=0 if t<18.47 else 1 if t<20.47 else 2
  scene('bay')
  if j==0:
   mech(251,261);g=egg(91,459,1.11,30,94+11*sin(t*14),27,7,look=13*sin(4*t));wrench(*g('Hand.L'))
  elif j==1:
   face('tails',98,219,1.67,25,8,29,look=17*sin(t*4));chair(111,570-141*s(18.49,19.77));motor(253,282,0);wrench(248,351)
  else:
   mech(90,251);g=egg(274,452,1.12,-31,5,83+12*sin(t*14),5,look=-13*sin(4*t));wrench(*g('Hand.R'))
  tag(180,112,['LEFT WING','ENGINE','RIGHT WING'][j],sun,19)
 elif t<24.65:
  scene('bay');tag(180,114,'3 HOURS LATER',gold,22)
  for i in range(2):
   wing(178,202+i*77,-1 if i==0 else 1);motor(i*265+48,303,0)
  g=egg(167,446,1.1,-12,23,15,bend=12,nod=19,look=34*sin(t*4));wrench(*g('Hand.R'))
 elif t<28:
  scene('terminal')
  for i,part in enumerate(['AXLE','ENGINE','PANEL','WING']):
   x=89+i%2*176;y=164+i//2*179
   panel(x-77,y-68,153,158,navy)
   if i==0:
    line(x-52,y,x+52,y,gray,14)
    for a in (-52,52):wheel(x+a,y)
   elif i==1:motor(x,y-23,0)
   elif i==2:box(x-44,y-29,88,54,red,ink,3,6);hazard(x-36,y-5,76)
   else:wing(x-76,y-5,1)
   label(x,y+62,part,21,mint if t>24.67+i*.7 else light)
   if t>24.67+i*.7:shine(x+53,y-39,9+7*sin(7*t),white)
 elif t<34:
  scene('plan')
  tag(180,108,'ASSEMBLY   /   12',light,21)
  u=K(28,0,30.69,12,30.92,12,31.12,0,32.31,12)
  for i in range(12):
   x=75+i%4*70;y=177+i//4*73
   dot(x,y,28,None,cyan,2)
   if i<u:screw(x,y,.72,.47)
  box(245,360,77,72,navy,light,3,9);screw(281,389,1.02,.36*sin(t*5));label(128,394,str(int(u))+' / 12',27,white)
  if t>=32.21:rays(282,392,42,sun);tag(185,434,'+1',gold,19)
 elif t<37.38:
  scene('bay');g=face('tails',146,233,2.54,34,18+78*s(34.81,35.94),17,nod=-3+7*sin(5*t),look=-27+43*s(34.52,35.72))
  if t>35.66:arrow(314+7*sin(7*t),303)
 elif t<40:
  scene('bay');actor('tails',77,444,1.39,37,81,12,nod=6+5*sin(t*4));chair(235,439)
  for i in range(4):wheel(166+46*i,427+11*sin(11*t)*(i==2))
  arrow(236,404,1);tag(180,112,'WORKSHOP  /  01',gold,21)
 else:
  scene('bay')
  u=s(42.81,44.14);v=s(41.5,42.86)
  chair(191,431)
  egg(181-285*u,393+66*s(40.15,41.28)-32*u,1.11,7-67*u,19+122*u,19+92*u,6-26*u,nod=7,tilt=-28*u,extra={'UpperLeg.L':(-63,0,0),'UpperLeg.R':(-63,0,0),'LowerLeg.L':(74,0,0),'LowerLeg.R':(74,0,0)})
  for i in range(4):wheel(114+46*i+268*v,435+6*sin(t*13+i))
  if t>41.55:arrow(307,369,1,mint)
  if t>43.15:arrow(38,169,-1,gold);screw(322-146*s(43.71,44.74),430,1.18,-5*s(43.71,44.74));shine(161,406,9+7*sin(t*9),white)

