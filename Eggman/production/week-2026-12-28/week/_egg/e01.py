def review(y,title,num,elapsed):
 panel(26,y,308,130,navy,ink);box(38,y+11,284,39,deep,steel,1,4)
 label(180,y+29,title,23,light,0)
 for i in range(5):
  x=68+i*56;q=elapsed-.25*i
  star(x,y+87,25+6*max(0,1-abs(q)/.22) if i<num else 24,gold if i<num else steel)
  if i<num:shine(x-6,y+77,4+3*sin(t*11+i),white)
def car(x,y,p=20,wave=0):
 shade(x,y+9,94);box(x-64,y-175,128,159,plum,ink,3,14)
 actor('sonic',x,y,1.29,p,wave,wave,-6,5)
 for xx in (-58,58):dot(x+xx,y,20,ink);dot(x+xx,y,11,gray);dot(x+xx,y,6,steel)
 box(x-92,y-91,184,83,red,ink,4,24);box(x-82,y-73,164,15,gold,ink,2,4);hazard(x-77,y-36,154,13)
 dot(x,y-61,22,gold,ink,3);star(x,y-61,18,sun)
def movie():
 if t<4 or t>=36.9:
  end=t>36
  scene('sunset' if end else 'lab')
  j=s(43.24,43.5) if end else s(.1,.36)
  surprised=act(43.37,43.55,44.3,45) if end else act(.32,.59,1.8,2.8)
  bust(172,200-26*surprised,3.35,12-20*surprised,30+80*surprised,43,4-8*surprised,9+6*j,look=-9+6*sin(t*4))
  if surprised>.1:rays(180,192,116,light)
  if end:
   y=285+230*(1-s(36.9,37.45))-81*s(41.25,41.79)
   p=max(0,min(5,1+int((t-38.23)*4)))
   if t<38.23:p=0
   review(y,'RIDE',p,t-38.23)
   if t>=41.21:review(y+139+(1-s(41.21,41.74))*231,'STAFF',int(j>.8),t-43.47)
   if t>42.33:hand(68+199*(1-s(42.33,43.34)),y+234+100*(1-j)+47*s(43.69,44.18))
  else:
   review(281,'DEATH TRAP',int(j>.8),t-.34)
   hand(68+125*(1-j)+242*s(.55,1.85),375+65*(1-j)+329*s(.55,1.85))
   if t>=1.78:tag(180,449,'SONIC  /  VERIFIED',mint,17)
 elif t<7.1:
  scene('lab');tag(180,117,'HOLDING CELL  01',gold)
  shade(116,450,75);actor('sonic',115,448,1.4,17,92*s(5.3,6.5),8,look=21*sin(3*t))
  for x in (25,65,186,230):
   box(x,139,13,323,steel,ink,2);box(x+3,142,4,318,light)
  for y in (134,455):box(19,y,228,18,gray,ink,2);hazard(22,y+3,218,10)
  egg(293,482,1.25,-57,22,48,23*s(5.45,6.41),12*s(5.37,6.6),tilt=-9)
 elif t<10:
  scene('lab')
  face('sonic',178,206,2.2,-12,38+67*s(7.15,7.98),15,nod=15*act(7.53,7.91,8.8,9.5))
  review(293,'TOO SHORT.' if t>8.49 else 'COMMENTS',1,0)
  if t>8.5:rays(179,318,136,gold)
  hand(174,348+166*(1-act(7.24,7.91,9.25,9.62)))
 elif t<12.6:
  scene('bay')
  shade(131,477,114);g=egg(127,474,1.32,13,110-86*s(11.5,12.41),6,look=-26+35*s(10.44,11.38))
  x,y=g('Hand.L',(2,-2,-18));line(x,y-17,x,y+66,ink,13);line(x,y-17,x,y+66,gold,8);dot(x,y-17,18,gold,ink,3);dot(x,y-17,8,navy)
  line(x,y+49,x+12,y+49,gold,9);line(x,y+63,x+12,y+63,gold,9)
  shine(x+8,y-32,11+8*sin(t*7),white)
 elif t<16:
  scene('bay');g=bust(197,200,2.35,-15,8,22+94*s(12.65,13.71),nod=12-18*s(14.49,14.87),look=11*sin(t*3))
  surface(385);box(38,375,259,37,cyan,ink,3)
  x,y=g('Hand.R',(0,0,-14));pen(x-15,y+32,.49+.18*sin(t*11))
  if t>14.49:label(263,127,'?',74+6*sin(t*7),gold,4)
 elif t<19.8:
  scene('plan');tag(180,139,'TRACK REVISION   03',light,18)
  pts=[(13,360)]
  for j in range(3):
   pts+= [(81+j*94+43*sin(i*pi/60),309+51*cos(i*pi/60)) for i in range(121)]
  u=round(1+362*s(16,19.37));path(pts[:u],white,5);x,y=pts[u-1]
  pen(x,y)
  for i in range((u-1)//121):label(81+i*94,309,i+1,27,gold)
  for i in range(30,350,30):line(i,402,i,413,light,2)
  line(30,415,330,415,light,2)
 elif t<20.63:
  scene('terminal')
  for j in range(10):
   r=((j*39+t*254)%390);ell(180,290,r,r*1.3,None,steel,9);ell(180,290,r-2 if r>2 else 1,r*1.3,None,cyan,2)
  dot(180,290,12+20*s(20,20.6),white)
 elif t<22:
  scene('sunset');tag(180,95,'GIFT SHOP',gold,30);surface(399)
  y=K(20.63,24,21,372,21.19,347,21.39,372)
  ell(237,y-46,43,39,white,ink,4);ell(237,y-46,29,27,steel,ink,3)
  box(103,y-136,128,148,white,ink,4,16);ell(167,y-127,63,14,gray,ink,3);star(166,y-54,47,gold);sparks(172,y-57,96)
 elif t<23.94:
  scene('track');face('sonic',180,224,2.54,-10,12,11,nod=10*sin(t*7))
  pull=act(22.29,22.48,22.49,22.76)+act(22.89,23.17,23.18,23.5)
  for side in (-1,1):
   for c,w in [(ink,38),(red,30),(gold,5)]:line(180,399-24*pull,180+side*119,296,c,w)
  panel(143,368-24*pull,74,62,gray,ink);box(158,384-24*pull,44,29,red,ink,3,4);hand(185,402-25*pull)
 elif t<25.69:
  scene('sky');path([(0,315),(138,315),(213,335),(271,399),(344,623)],ink,23);path([(0,315),(138,315),(213,335),(271,399),(344,623)],red,10)
  u=clamp((t-23.94)/1.68);car(71+304*u*u,286+472*u**5,49,123);streak(102,164)
 elif t<28:
  scene('track');bust(177,214,3.05,14,132+21*sin(t*5),132-21*sin(t*5),-7,-8,look=12*sin(t*4));sparks(180,229,134,13)
 elif t<30.09:
  scene('sunset');line(0,465,W,465,ink,24);line(0,460,W,460,gold,6);x=K(28,-74,29.38,190,29.75,174);car(x,436,37,54);dust(x-112,425,24*(1-s(29.3,30.05)))
 elif t<34:
  scene('sunset');face('sonic',180,233+6*sin(t*9),2.46,-5,(12,12,104+16*sin(t*11),0),(10,14,104-16*sin(t*11),0),-3,1+5*sin(6*t),look=19*sin(4*t))
  if t>32:
   for i in range(5):hand(29+i*71,414+137*(1-s(32+i*.22,32.39+i*.22))+13*sin(9*t+i),1 if i>2 else -1)
 else:
  scene('sunset');bust(183,202,2.4,14,67,78,8,nod=10*sin(t*13));surface(366)
  for i in range(3):
   x=180+((t*259+i*138)%414)-207
   box(x-55,338,112,63,sun,ink,3,6);label(x,371,'ADMIT 1',17,ink)
  tag(180,112,'SOLD   '+str(min(200,148+int((t-34)*27))),mint,25)
  y=284+66*max(0,cos(12*t));box(227,y-48,25,56,red,ink,3);box(199,y,81,18,navy,ink,3)

