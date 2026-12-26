def island(y):
 poly([(-7,y),(372,y),(303,y+66),(277,y+75),(212,y+124),(177,y+102),(155,y+146),(61,y+91)],'#954f3e',ink,3)
 for i in range(11):
  x=18+i*33;q=y+47+58*sin(i*.31)
  poly([(x-38,y),(x+10,y),(x-11,q),(x-21,q-36)],'#643748',ink,2)
  line(x-7,y+16,x-16,q-27,'#c47742',4)
 box(0,y-11,361,21,green,ink,3);box(0,y-11,361,9,mint)
 for x in [34,315]:
  line(x,y-12,x-8,y-89,ink,15);line(x,y-12,x-8,y-89,'#af5834',9)
  for j in range(6):
   a=pi*j/3;poly([(x-5,y-84),(x+35*cos(a),y-86+23*sin(a)),(x+49*cos(a+.2),y-88+28*sin(a+.2)),(x+21*cos(a+.67),y-80+17*sin(a+.67))],green,ink,2)
def lunch(x,y):
 box(x-36,y-87,72,85,'#d68c4b',ink,3,6);box(x-40,y-89,80,18,'#fec280',ink,3)
 label(x,y-43,'LUNCH',15,ink);star(x,y-20,13,sun)
def sandwich(x,y):
 for i,c in enumerate([sun,green,red,'#ffe6b1']):
  j=y-10*i;poly([(x-56,j),(x,j-32),(x+56,j),(x,j+24)],c,ink,3)
 for i in range(7):dot(x+i*10-30,y-40+sin(i*8)*6,2,'#c98237')
def movie():
 if t<4:
  scene('beach');face('knuckles',183,187,2.29,-7,67,64,1,12+9*sin(t*5),look=9*sin(3*t))
  surface(421);actor('E3',176,419,6.62,12+24*s(0,3.9),el=7)
  u=s(.65,2.21);width=36-16*u
  for sign in (-1,1):
   x=176+sign*(91-47*u)
   line(x,291,x-sign*13,411,ink,round(width));line(x,291,x-sign*13,411,orange,round(width-6))
   dot(x,342,11,gold,ink,3)
  sparks(177,343,115)
 elif t<6.31:
  scene('beach');actor('knuckles',104,468,1.77,21,112-55*s(4.68,5.41),18,6,11,look=11*sin(t*5))
  stamp('E3',233,411,4.39,-21);surface(414)
  lunch(191-30*s(4,5.34)+7*sin(t*6),270+139*s(4.23,5.33))
 elif t<10:
  scene('sea');bust(172,196,2.52,16,51,61,5+13*s(6.45,7.69),14-21*s(8.44,9.39),look=12*sin(5*t))
  surface(412);lunch(159,408)
  if t>7.26:label(72,144,'?',49+8*sin(t*8),sun,3)
 elif t<11.77 or 34<=t<36:
  scene('sky');island(406);panel(94,326,168,68,gray,ink);hazard(106,354,145,14)
  u=s(10.13,11.77)if t<16 else 1-s(34,34.91)
  y=325-354*u;actor('E3',177,y,5.19,32+t*17,el=13)
  if t>34.86:sparks(179,275,131,15,mint);rays(178,256,119,mint)
  for x in (137,219):line(x,y-105,x,-4,navy,6)
 elif t<13.85:
  scene('sky');island(212+143*s(11.74,14))
  actor('knuckles',180,198+143*s(11.74,14),.84,12,59,22,look=48*sin(t*4))
 elif t<16:
  scene('sky');clean=film.out.copy();bust(152,209,2.3,22,23,37,nod=13*sin(t*8));film.out.paste(clean.crop((0,397,W,H)),(0,397));stamp('V',180,411,1.21,13,18,90,270)
 elif t<24.61 or 36<=t<40:
  scene('sea')
  close=t>=36
  y=K(16,-187,19.7,37,22,78,24.6,100,36,115,37.9,151,39.93,123)
  if close:
   yy=459+4*sin(t*6)
   stamp('V',181,yy,1.13,24,12,82) 
  else:
   for j in range(3):
    for i in range(3):
     x=56+i*124;yy=278+j*80+7*sin(t*5+i+j)
     stamp('V',x,yy,.38,28,13)
     if 22.01<t<24.61 and int((t-22)*1.5)==i and j==1:
      rays(x,yy-30,52,red);tag(x,yy-92,'CALL',gold,16)
  island(y)
  if 16<=t<22:tag(178,168,'FLEET  /  BAY 01',gold,20)
  if close:
   u=19+6*sin(t*8);arrow(167+u,y+155,1,sun)
   if t>38.12:tag(179,195,'2 INCHES',mint,23)
 elif t<28:
  scene('sunset');tag(180,143,'VICTORY PARADE',gold,25);confetti(t)
  for j in range(3):
   for i in range(3):pirate(60+122*i,221+93*j+14*sin(t*8+i*2+j),1.26)
 elif t<30.22:
  scene('sky');streak(323,231)
  clean=film.out.copy();u=s(28.11,29.88);bust(183,249,1.91,61-105*u,46,64,tilt=15*sin(4*t))
  film.out.paste(clean.crop((0,387,W,H)),(0,387));stamp('V',180,404,1.14,-18,18,80,276)
  lunch(44,374);sandwich(39+74*s(29.47,30.24),319-72*s(29.79,30.26))
 elif t<34:
  scene('sky');u=s(30.27,30.73);bust(180,238-28*u,3.7,14-19*u,51,17,-6*u,look=-14*sin(t*5)*s(31.27,32.13))
  sandwich(14+155*u,255+197*s(32.66,34))
  if 30.6<t<31.28:rays(172,232,100,gold)
 elif t<43:
  scene('beach');g=actor('knuckles',113,473,1.91,16,25+78*s(40.16,41.13),11,nod=-7,look=23*sin(3*t));x,y=g('Hand.L');x=min(x,251)
  box(x-57,y-19,114,101,sun,ink,3,3);label(x,y+5,'PARKING',18,ink);label(x,y+26,'TICKET',19,ink);label(x,y+52,'$ 500',17,red)
 else:
  scene('beach');egg(102,474,1.18,26,68,8,nod=13+11*sin(4*t))
  line(241,222,241,457,ink,15);line(241,222,241,457,gray,8)
  panel(155,199,181,138,white,ink);label(245,228,'RESERVED',24,red);label(245,263,'KNUCKLES',22,ink)
  arrow(267,304,1,red);shine(328,192,13+7*sin(t*7),sun)
