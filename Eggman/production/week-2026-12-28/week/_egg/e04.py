def fireworks(u):
 for x,y,c in [(63,148,sun),(270,210,cyan),(189,64,'#ff7ba2')]:
  r=(u*131+x*7)%87
  for i in range(21):
   a=2*pi*i/21;j=r*(1+sin(i*11)*.23)
   line(x+cos(a)*j*.62,y+sin(a)*j*.62,x+cos(a)*j,y+sin(a)*j,c,2)
   dot(x+cos(a)*j,y+sin(a)*j,2,white)
def cam(x,y):
 box(x-63,y-44,126,87,steel,ink,4,9);box(x-58,y-19,116,46,ink)
 box(x-38,y-58,67,16,navy,ink,3);box(x-38,y-54,45,7,white)
 box(x+39,y-53,16,9,red,ink,2)
 for r,c in [(40,ink),(36,gray),(29,deep),(22,steel),(16,ink)]:dot(x,y,r,c)
 dot(x-7,y-12,8,white)
def glasses(x,y,q=1):
 line(x-q*39,y,x+q*39,y,ink,max(1,round(8*q)))
 for i in (-1,1):
  xx=x+i*28*q;box(xx-26*q,y-17*q,52*q,40*q,ink,steel,max(1,round(2*q)),round(10*q))
  line(xx-16*q,y+4*q,xx-5*q,y-8*q,gray,max(1,int(5*q)))
  line(xx-3*q,y+8*q,xx+9*q,y-6*q,gray,max(1,int(3*q)))
def starpair(dx=0):
 for k,x in [('sonic',99),('tails',255)]:
  g=actor(k,x+dx,436,1.4,0,22,16,freeze=True)
  xx,yy=g('Head',(0,-32,15))
  glasses(xx,yy if k=="sonic" else yy-1,.76)
def group():
 scene('night');fireworks(t if t<41 else 41);tag(180,81,'HAPPY 2027',gold,24)
 for k,x in [('sonic',48),('shadow',128),('tails',207),('model',285)]:
  if k=='model':g=egg(x,410,.93,-12,29,19,freeze=t>=41)
  else:g=actor(k,x,418,1.05,0,19,26,freeze=t>=41)
  if k in ('tails','sonic'):
   xx,yy=g('Head',(0,-32,14));glasses(xx,yy-3 if k=="tails" else yy,.63)
 confetti(t if t<41 else 41)
def movie():
 if t<4:
  scene('night');fireworks(3.58);confetti(1.78);bust(118,238,1.97,16,84,18,nod=13*s(.38,1.25),look=13*sin(t*4))
  panel(106,327,221,117,ink,steel);label(218,352,'ELAPSED',18,light)
  label(217,400,'11:00' if t>2.49 else '10:5'+str(7+int(t*1.2)),45,mint,mono=True)
  hand(293,415+7*sin(t*5))
  tag(180,118,'12:00 AM',sun,24)
 elif t<7.7:
  scene('night');u=min(6.37,t);fireworks(u);confetti(u)
  egg(79,453,1.17,28,97,8,nod=8,look=9*sin(t*5))
  g=actor('shadow',257,455,1.47,-27,24,118*s(4.5,5.81),look=-36*s(5.28,6.22),freeze=t>6.38)
  x,y=g('Hand.R');actor('E3',x,y+3,2.28,137*u,el=14);sparks(x,y-23,43,7,mint)
  if t>=6.38:tag(179,101,'TIME STOP',mint,23)
 elif t<10.2:
  scene('night');fireworks(6.37);stamp('shadow',81,454,1.1,8)
  bust(212,216,2.49,-12,62,31,nod=14+8*sin(t*6));cam(188,349-63*s(8,8.87));tag(180,109,'12:00 AM',gold,22)
 elif t<13.24:
  scene('night');fireworks(6.37);actor('shadow',91,423,1.37,22,36,54,nod=10*sin(t*7),look=37*s(11.2,12.5))
  egg(266,434,1.24,-29,56,74,bend=11+5*sin(t*7))
  cam(211,309);hand(268,282+31*sin(t*6))
 elif t<16:
  scene('night');fireworks(6.37);confetti(6.37)
  for k,x in [('sonic',104),('tails',260)]:stamp(k,x,361,1.24)
  x=80+192*s(13.34,15.24)
  actor('shadow',x,537,1.54,168-22*sin(t*5),run=.66*sin(t*12))
  tag(180,96,'12:00 AM',gold)
 elif t<22:
  scene('night');sonic=t<17.36 or 19.64<=t<20.61;k='sonic'if sonic else'tails'
  g=face(k,178,232,3.03,0,19,18,freeze=True)
  x,y=g('Head',(0,-30,15))
  if sonic:
   for i in (-1,1):
    xx=x+i*34;ell(xx,y-1,25,42,white);path([(xx-20,y+6),(xx,y+14),(xx+20,y+7)],ink,6)
  else:
   x,y=g('Nose')
   for i in range(6):dot(x+i*8-16,y-6+5*sin(i*9),10,'#ffd5db',white,2);dot(x+i*8-16,y-6+5*sin(i*9),2,red)
  if t>=19.64:
   a=19.64 if sonic else 20.61;glasses(x,y-(23 if not sonic else 0)+236*(1-s(a,a+.67)),1.84)
  else:tag(180,411,'BLINK' if sonic else 'FROSTING',sun);shine(259,400,9+7*sin(t*6),white)

 elif t<25.24:
  scene('night');face('shadow',180,226,2.55,22,91,22,nod=4,look=-21+33*sin(10*t)*act(23.26,23.48,24.6,24.98));cam(195,375);hand(241,316+34*act(22.29,22.59,22.6,22.97));tag(180,88,'12:00 AM',sun)
 elif t<28:
  scene('night');face('shadow',178,236,3.2,3,114*s(25.31,26.04),21,nod=9-17*s(25.7,26.37),look=-17*s(26.14,27.61));label(70,137,'?',60+8*sin(6*t),sun,3)
 elif t<30.4:
  scene('night');starpair()
  u=.5-.5*cos(6*(t-28));x=92+159*u
  hand(x,299);tag(180,101,str(1+int(u>.5))+'  /  2',mint,24)
 elif t<34:
  scene('night');fireworks(6.37);egg(74,457,1.19,41,85-61*s(31.1,32.78),33,nod=-5);actor('shadow',261,453,1.49,-47,7,98-37*s(32,33.89))
  cam(118+109*s(30.58,32.63),314-33*sin((t-30.4)*1.74))
 elif t<37.79:
  scene('night');fireworks(6.37)
  actor('shadow',216-122*s(34.83,36.49),426,1.25,33,73,30,run=sin(t*11)*act(34.83,35.15,36.26,36.51))
  egg(461-209*s(35.68,37.7),428,1.11,-13,25,23,nod=4*sin(t*8))
  surface(433);cam(181,366);tag(180,99,'TIMER   6s',gold)
 elif t<40:
  scene('night');fireworks(6.37);bust(177,201,2.81,11,94-46*s(38.15,39.53),98-41*s(38.47,39.73),nod=14-19*s(39.28,39.73),look=-9*sin(t*4));sparks(182,283,124,7)
 elif t<43:
  group()
  if 40.88<t<41.28:canvas(Image.blend(film.out,Image.new('RGB',(360,640),white),act(40.88,40.98,41.06,41.28)))
  if t>41.16:
   box(5,57,350,401,None,white,8,8);tag(180,418,'01 / 01 / 27',sun,17);shine(332,72,9+9*sin(7*t),white)
 else:
  scene('night');fireworks(41);bust(180,290,4.35,0,0,4,freeze=True)
  for x in (142,218):
   ell(x,264,23,22,'#ffc995',ink,3);path([(x-14,264),(x,272),(x+14,264)],ink,6)
  tag(180,102,'12:00:01 AM',mint);label(177,409,'…',53,white,3);shine(253,243,8+7*sin(5*t))
