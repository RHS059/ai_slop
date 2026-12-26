def claw(x,y,g=1,dir=1,z=1):
 def q(a,b):return x+a*dir*z,y+b*z
 for i in [-1,1]:
  poly([q(0,0),q(-14,-29*i),q(26,-40*i),q(58,-i*(18*g+2)),q(28,-i*(18*g+6)),q(11,0)],orange if i>0 else red,ink,3)
  line(*q(0,-i*23),*q(25,-i*31),gold,4)
 dot(x,y,18*z,steel,ink,3);dot(x,y,9*z,light,ink,2)
def crab(x,y,z=1,g=.65):
 def q(a,b):return x+a*z,y+b*z
 shade(x,y+61*z,120*z)
 for i in (-1,1):
  for j in range(3):
   p=[q(i*(36+j*9),21),q(i*(47+j*11),33),q(i*(45+j*18),52+5*sin(12*t+i+j))]
   path(p,ink,round(12*z));path(p,gray,round(6*z));dot(*p[-1],8*z,orange,ink,2)
  p=[q(55*i,0),q(101*i,-6),q(108*i,-62+5*sin(t*7+i))];path(p,ink,round(19*z));path(p,steel,round(12*z));dot(*p[1],13*z,gray,ink,3);claw(*p[-1],g,-i,z)
 box(*q(-77,-38),154*z,75*z,'#009fb3',ink,4,int(25*z));box(*q(-59,-25),118*z,47*z,navy,ink,3,int(12*z))
 for i in [-1,1]:
  xx,yy=q(i*24,-3);box(xx-7*z,yy-12*z,14*z,(21+3*sin(4*t))*z,mint,ink,2,int(6*z));line(*q(64*i,-7),*q(64*i,10),light,3)
 line(*q(-39,-31),*q(44,-31),light,3)
 path([q(23,-35),q(17,-23),q(29,-26),q(25,-11)],ink,3)
def jar(x,y,lift=0,twist=0):
 box(x-54,y-112,108,123,'#ba465c',ink,3,15);box(x-52,y-76,104,63,white,ink,2,8)
 label(x,y-44,'JAM',26,red);box(x-47,y-100,9,20,light,None,1,3)
 box(x-61+twist,y-132-lift,122,34,gold,ink,3,7)
 for i in range(10):line(x-47+i*10+twist,y-123-lift,x-47+i*10+twist,y-109-lift,orange,3)
def breakfast():
 surface(421);ell(172,416,128,26,light,ink,4);ell(172,410,115,19,white)
 for j in range(3):ell(165,403-j*13,70,17,'#c36b3a',ink,3);ell(165,392-j*13,70,15,'#ffcc72',ink,2)
 box(146,355,29,14,sun,ink,2,3)
def movie():
 if t<4:
  scene('office');bust(147,176,2.36,11,11,14,nod=9+4*sin(t*7));breakfast()
  y=K(0,163,1.43,172,1.75,186,2.4,-268)
  box(61,y,239,171,white,ink,4,3);label(180,y+35,'I QUIT.',35,red)
  for i in range(4):line(92,y+77+i*12,259-i*15,y+77+i*12,gray,4)
  label(216,y+141,'UNIT  01',15,ink)
  if t>1.64:
   y=K(1.64,-344,2.41,399,2.54,375,2.7,399)
   for i in range(24):box(87+4*sin(i*7),y-i*9,185,13,white,ink,2,2)
   if t>2.39:rays(180,302,135,sun)
 elif t<7.21:
  scene('lab');g=.47+.4*sin(t*11);crab(180,344+7*sin(t*6),1.13,g)
  tag(180,146,'NEW YEAR. NEW JOB.',gold,21)
  if t>5.27:arrow(209+9*sin(7*t),287,-1,red)
 elif t<10:
  scene('track');stamp('sonic',275,413,1.07,-23);tag(181,114,'FACTORY EXIT',sun,24)
  for i in range(3):crab(448+157*i-250*(t-7.2),392+8*sin(t*8+i),.58,.8)
 elif t<13.54:
  scene('office');bust(180,209,2.33,12,97,97,0,-8+10*sin(11*t),look=-19*s(11.2,12.58))
  for side in [-1,1]:claw(180+side*129,337+17*sin(t*9+side),.47+.45*sin(t*13),-side,1.14)
 elif t<16:
  scene('bay');crab(191,353,1.1,.93)
  u=s(13.59,14.76);box(57,197,249*u,36,gold,ink,2)
  for j in range(int(21*u)):line(65+11*j,200,65+11*j,212+7*(j%2),ink,2)
  if t>14.8:tag(180,146,'PERFECT FIT',mint,21)

 elif t<19.6:
  j=int((t-16)/1.2);a=16+j*1.2;u=s(a+.43,a+.74);v=s(a+.63,a+1.17)
  scene(['track','sunset','night'][j]);tag(180,116,['BAKERY','BOOK SHOP','ARCADE'][j],sun,28)
  crab(180,327,1.09,1-u)
  for i in [-1,1]:
   xx=180+i*185;coords=[(xx,257),(180+i*(11+105*v),259+139*v)]
   path(coords,ink,23);path(coords,red,17)
  if v>0:confetti(t);rays(181,269,65,sun)
 elif t<22:
  scene('paper');j=min(5,int((t-19.6)*3));y=151+6*sin(6*t)
  panel(57,y,244,220,white,ink);label(179,y+37,['JAN','FEB','MAR','APR','MAY','JUNE'][j],38,red)
  for i in range(28 if j==1 else (31 if j in [0,2,4] else 30)):
   x1=84+37*(i%6);y1=y+82+24*(i//6);label(x1,y1,i+1,17,ink);line(x1-7,y1+6,x1+7,y1-7,red,3)
  tag(180,412,'FULLY BOOKED',mint,23)
 elif t<24.55:
  scene('track');x=K(22,-2,22.81,177,24.1,203,24.55,392);y=193+16*sin(8*t)
  pirate(x,y,1.73)
  for side in [-1,1]:
   xx=x+65*side;line(xx,y-54,xx,y,ink,9);ell(xx,y-55,44*abs(cos(t*31)),5,gray,ink,2)
  u=s(22.8,23.78);x=x*(1-u)+180*u;box(x-77,244+110*u,154,58,white,red,4,7);label(x,273+110*u,'PIZZA',26,red);hand(160,426-41*u)
 elif t<28:
  scene('track');a=K(24.55,-1.03,25.77,.33,26.43,1.0,27.87,-.59);x=171+217*sin(a);y=44+327*cos(a)
  u=s(25.66,26.27)
  for i in range(10):
   xx=171+12*i+u*(i*21-72);yy=230+u*163;box(xx,yy,13,424-yy,'#a44c31',ink,2)
  if u<.5:
   poly([(143,239),(233,159),(316,239)],red,ink,4);tag(231,277,'UNSAFE',gold,18)
  else:dust(234,363,54*(1-s(26.2,27.91)))
  line(x,y,171,44,ink,13);line(x,y,171,44,gray,5);dot(x,y,58,navy,ink,4);dot(x-21,y-23,16,steel)
 elif t<34:
  scene('office');u=s(32.31,33.99)
  bust(164,207+202*u,2.52,4+5*sin(12*t),(47,53,-54,0),(48,46,-52,0),nod=15+7*cos(t*12),tilt=4*sin(t*12));surface(411)
  jar(179,399,0,7*sin(t*17))
  tag(181,109,'00:'+str(min(40,21+round((t-28)*4.7))).zfill(2)+' MIN',gold,23)
 elif t<36.62:
  scene('office');bust(171,216,3.1,11,99,34,nod=8*sin(9*t),look=-22*s(34.26,35.86))
  x=296-9*s(34.2,35.1);y=344-128*s(34.07,34.88)
  box(x-19,y-41,38,109,ink,steel,3,8);box(x-12,y-21,24,34,mint);rays(x,y,58,gold,5)
 elif t<40:
  scene('office');surface(411);crab(229,286,.86,.9-.8*s(36.8,37.88))
  u=s(38.23,38.69);jar(131,390,93*u,7*sin(16*t));claw(29,256-93*u,1-s(36.52,37.88),1,1.24)
  if u>.05:rays(136,220,82,sun)
 else:
  scene('office');bust(159,177,2.27,16,11,21,5,nod=9+6*sin(t*4));surface(403)
  panel(22,252,224,138,white,ink);label(134,279,'JAN 1',22,ink);label(134,315,'HOLIDAY RATE',23,red);label(134,355,'× 2',35,ink)
  for j in range(2):
   x=88+117*j+360*s(43.19+j*.29,44.52+j*.29)
   for i in range(6):ell(x,434-i*5,36,8,gold,ink,2);ell(x,431-i*5,20,3,None,sun,1)
  claw(367-68*act(42,43,43.69,44.8),399,.92-.85*s(42.69,43.43),-1,1.14)

