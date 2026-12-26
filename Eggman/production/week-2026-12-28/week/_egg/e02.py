def race(x=150,r=0):
 scene('track')
 checker(92);tag(183,116,'FINISH',sun,29)
 line(283,144,264,572,white,10)
 if 22<=t<36.4:
  sx=K(22,-73,25.3,64,34,132,35.35,267,36.4,454);streak(sx-30,316)
  actor('sonic',sx,421+7*sin(t*29),1.09,77,run=sin(t*26),bend=13)
 shade(x,464,78)
 actor('metal',x,457,1.51,62+11*sin(t*3),12+r*8,37+r*21,bend=8-21*r,nod=-17+8*sin(t*4),look=-42*act(23,24,25.1,26.3))
 if t<34.52:line(293,327,278,472,ink,16)
 if t<34.52:line(293,327,278,472,red,11)
 if t<34.52:
  for i in range(7):box(288-i*2,339+i*20,9,6,white)
 else:
  u=s(34.52,35);line(284,381,286+100*u,389-77*u,gold,7);line(278,457,279+108*u,454-54*u,red,8)
def board(y):
 panel(20,y,320,203,white,ink);box(30,y+9,300,46,navy);label(180,y+30,'RACE ORDERS',24)
 label(180,y+81,'1. BEAT SONIC',23,ink)
 label(180,y+122,'2. RETURN TO STORAGE',22,ink)
 if t<22:
  u=s(17.49,18.13);line(206,y+136,206+97*u,y+136,red,5)
  if t>17.44:pen(206+97*u,y+136,.46,red)
 else:
  u=s(29.48,30.43);v=s(31.02,33.28);line(48,y+121,48+255*u,y+119,red,6)
  if t>=30.74:label(180,y+164,'RACE AGAIN TOMORROW'[:int(v*19)],21,green)
  if t<33.44:pen(48+u*255-253*s(30.49,30.89)+255*v,y+121+48*s(30.45,30.99),.39,red)
def movie():
 if t<4:
  x=177-159*(1-s(-.19,1.36))
  race(x,act(.09,.87,1.26,1.91))
  for i in range(2):line(0,445+i*15,x-9,445+i*15,ink,8)
  if t<1.91:dust(x-91,431,30*(1-s(1,1.88)))
  else:
   line(234,442,266,442,sun,4);tag(234,387,'1 INCH',gold,18);shine(250,444,11+9*sin(t*7))
 elif t<5.35:
  scene('bay');panel(27,126,305,260,deep);label(178,159,'TRACKING',23,mint)
  line(44,279,310,279,steel,4);actor('sonic',60+43*s(4,5.6),286,.33,73,run=sin(t*19))
  actor('metal',276,285,.52,67,look=-36);tag(179,332,'2 MILES',light,23)
 elif t<10:
  scene('lab')
  push=act(5.44,6.93,7.63,8.19);r=act(7.66,8.03,8.82,9.71)
  bust(78,224,1.84,24,88-48*r,7,10-16*r,-4,look=8*sin(4*t))
  face('metal',281,231,1.68,-27,22,88*r,12*r,look=-25*r)
  surface(409);panel(117,386,127,46,steel,ink)
  x=105+149*push;y=335-26*sin(pi*push)
  line(180,402,x,y,ink,24);line(180,402,x,y,gray,13);dot(x,y,26,red,ink,4);dot(x-4,y-5,8,'#ffb59f')
  tag(180,115,'THROTTLE',mint,22)
  if r>.64:rays(x,y,42,orange)
 elif t<14.16:
  scene('terminal')
  for i,title in enumerate(('ENGINE','BATTERY')):
   y=113+i*164;u=s(10.1+i*1.85,11.28+i*1.85)
   panel(28,y,301,137);label(180,y+28,title,23,light)
   for j in range(12):box(49+j*22,y+57,18,39,mint if j<12*u else navy,green)
   label(180,y+114,['PERFECT','FULL'][i] if u>=1 else str(int(100*u))+'%',17,mint)
 elif t<19.09:
  scene('track');face('metal',177,203,2.45,-18,65,94*act(14.4,15.29,16,17),nod=11+6*sin(t*4))
  board(261+212*(1-s(14.42,15.35)))
 elif t<22:
  scene('bay');tag(179,120,'STORAGE',gold,24)
  x=215+9*sin(4*t);line(x,0,x,181,gray,6)
  poly([(x-92,446),(x-67,261),(x-30,233),(x-11,163),(x+42,218),(x+83,446)],steel,ink,4)
  for j in (-51,-33,27,49):line(x+j*.55,257,x+j,429,navy,4)
  label(x,317,'01',48,light,2)
  egg(58,454,1.0,37,69+12*sin(t*5),7,-4,-6)
 elif t<25.08:race()
 elif t<28:
  scene('track');face('metal',171,259,3.45,24,25,35,nod=-4+11*s(25,26.4),look=-58*s(25.12,26.21)+19*s(26.77,27.45))
  line(0,406,360,384,white,28);line(0,404,360,382,red,20)
  for i in (12,59,117):line(i+16*sin(t*12),156,i+28+16*sin(t*12),116,white,4)
 elif t<29.5 or 36.28<t<40:
  scene('bay');g=bust(152,213,2.13,6,106 if t<30 else 22,12,3,nod=9*sin(5*t))
  if t<30:
   x,y=g('Hand.L',(0,-1,-11));pen(x-19,y+18,.48,red)
  else:
   hand(272,409-197*s(36.31,37.59),1)
   if t>38.14:tag(174,382,'BEST OF 3?',sun,28)
 elif t<34:
  scene('bay');face('metal',163,175,1.93,20,15,9,nod=16+4*sin(t*4),look=-36+60*s(31,33.4));board(238)
 elif t<36.29:
  race(163+267*s(34.23,35.65))
  if t>=34.63:
   for i in range(27):
    x=(i*137-t*43)%360;y=(i*93+t*139)%463;line(x,y,x+7*cos(i+t*7),y+6*sin(i+t*7),[sun,mint,red,cyan][i%4],4)
   tag(185,171,'METAL WINS',mint,23)
 elif t<42.1:
  scene('track');g=face('metal',151,224,2.56,7,29+79*s(40.42,41.25),18,nod=14-18*s(40.23,41.81))
  x,y=g('Hand.L');pen(x-11,y+19,.52,red)
 elif t<44.36:
  scene('paper');label(180,177,'REMATCHES',28,ink)
  pts=[(178+120*sin(i*.02*pi),306+61*sin(i*.04*pi)) for i in range(1+int(100*s(42.15,43.91)))]
  path(pts,red,10);pen(*pts[-1],.33,red)
 else:
  scene('track');tag(176,116,'ROUND  2',mint,24)
  for i,k in enumerate(['sonic','metal']):actor(k,87+i*154,434,1.38,19,12,13,9+11*s(44.46,45),nod=-7)
  checker(441)

