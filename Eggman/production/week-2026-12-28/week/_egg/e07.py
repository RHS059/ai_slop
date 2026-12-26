def duck(x,y,z):
 def q(a,b):return x+a*z,y+b*z
 poly([q(-48,3),q(-72,-27),q(-58,-29),q(-31,-22)],gold,ink,2)
 ell(x,y,58*z,23*z,gold,ink,3);ell(x,y-8*z,49*z,13*z,sun)
 ell(x,y-12*z,33*z,9*z,'#a75932',ink,1)
 box(*q(27,-39),26*z,40*z,gold,None,1,6)
 dot(*q(41,-39),22*z,gold,ink,2);dot(*q(47,-42),5*z,ink);dot(*q(49,-44),2*z,white)
 ell(*q(63,-30),14*z,6*z,orange,ink,2)
def fileicon(x,y,txt='DEFEAT'):
 panel(x-69,y-73,138,151,navy,gray)
 box(x-55,y-59,110,86,cyan,ink,2)
 box(x-53,y+1,106,22,steel)
 duck(x-5,y+3,.63);label(x,y+51,txt,18,white)
def deck():
 scene('sea')
 poly([(0,181),(142,256),(211,351),(162,449),(0,389)],navy,ink,5)
 line(0,198,166,298,red,20)
 for i in range(5):
  x=13+i*34;y=258+i*22;dot(x,y,14,steel,ink,4);dot(x,y,8,light)
 for i in range(17):
  a=(t*59+i*47)%206;x=42+i*5+29*sin(i*6+t*2);y=238-a
  dot(x,y,24-a*.05,gray if i%2 else steel,navy,2)
def drift(x,y):
 clean=film.out.copy()
 bust(x-21,y-112,1.26,17,38,68,nod=11*sin(t*4))
 film.out.paste(clean.crop((0,int(y),W,H)),(0,int(y)))
 duck(x,y,1.45)
 for j in range(5):
  xx=x-123+53*j;yy=y+23+sin(j*17+t*8)*3
  line(xx,yy,xx+23,yy,white,3)
def drive(x,y):
 box(x-17,y-30,34,21,gray,ink,3);box(x-26,y-12,52,72,ink,steel,3,6)
 dot(x,y+9,10,red);dot(x,y+9,4,white)
 label(x,y+37,'S',20,light)
def paper(x,y):
 box(x-52,y-47,104,89,'#20549a',ink,3,5)
 for k in range(6):line(x-42+16*k,y-37,x-42+16*k,y+36,steel)
 for k in range(5):line(x-44,y-30+13*k,x+44,y-30+13*k,steel)
 dot(x,y-8,18,None,white,2);line(x-38,y-8,x+38,y-8,white,3);label(x,y+23,'PLAN  01',13,white)
def movie():
 if t<4:
  scene('archive');bust(172,193,2.55,12,60,33,nod=14,look=20*sin(5*t))
  for i in range(23):
   y=(t*227+i*239)%341;x=23+(i*239)%315;line(x,y,x-4,y+17,cyan,2)
  tag(175,361,'DELETE?', '#ff655c',41)
  hand(175,382+73*(1-s(0,.67)))
  x=489-268*s(1.29,2.48);panel(x-102,150,192,281,navy,cyan)
  actor('sage',x-8,384,1.1,-31,16,68,nod=4,look=-15*sin(t*4))
  tag(x-5,404,'LOCKED',mint,19)
 elif t<10:
  scene('archive');face('sage',168,184,2.19,13,91,48,nod=6+5*sin(t*6),look=-14*sin(t*4))
  for i,a in enumerate([4,5.36,7.24]):
   if t>=a:
    u=s(a,a+.78) if i else 1;x=75+i*100*u
    fileicon(x,352-26*i*u,['DEFEAT','COPY 1','COPY 2'][i])
    if i>0 and u<.95:rays(x,344-26*i,87,cyan)
  if t<5.59:hand(111,380+33*sin(t*6))
 elif t<13.3:
  deck();x=41+402*s(10.31,12.62);actor('sonic',x,328-58*sin(s(10.38,12.06)*pi)+77*s(11.37,12.1),1.07,64,89,36,run=sin(t*19))
  if t>11.4:
   for i in range(6):star(50+i*19,245+.4*i*29,51+21*sin(t*9+i*7),orange if i%2 else gold)
  tag(180,101,'ARCHIVE  /  01',light,18)
 elif t<16 or 19.36<=t<22:
  deck();u=s(13.3,15.96) if t<16 else 1-s(19.36,22)
  drift(85+145*u,345+10*sin(t*6))
  if t>19:tag(243,118,'◀◀  −6 SEC',sun,19)
 elif t<19.36:
  scene('archive');bust(179,220,3.11,-8,71,73,3,-9+17*sin(5*t),look=26*s(16.7,17.3)-31*s(18.2,19))
  tag(180,386,'REGULATION SIZE',gold,22)
  line(71,424,290,424,sun,3)
  for i in range(11):line(71+i*22,411,71+i*22,429,sun,3)

 elif t<28:
  scene('sea')
  actor('C',181,425,2.09,0,el=20,extra={'C / Lid':(-84*s(22.03,23.11),0,0)})
  tag(182,111,'1 WATERPROOF CASE',mint,19)
  a=439-228*s(23.42,24.77);b=489-298*s(25.35,26.61)
  if t>23.37:hand(76,a+27,-1);paper(77,a)
  if t>25.22:hand(271,b+36);drive(275,b);shine(277,b+9,9+7*sin(8*t))
 elif t<31.43:
  scene('sea');bust(140,210,2.09,17,83,53,nod=8+8*sin(4*t))
  box(-10,346,380,290,'#247eb2')
  for i in range(9):line(0,350+i*27,W,350+i*27,cyan,2)
  for i in range(5):
   u=s(28+i*.17,30.58+i*.17);x=91+183*u*(i/4-.22);y=249+i*9+147*u-79*sin(pi*u);paper(x,y)
  if t>29.72:
   for i in range(14):line(i*31,386+7*sin(t*9+i),i*31+23,385+7*sin(t*9+i),white,5)
  tag(179,116,'20 YEARS',sun)
 elif t<34:
  scene('sea')
  u=s(31.54,32.31);v=s(32.37,33.11)
  actor('C',181,425,2.11,0,el=21,extra={'C / Lid':(-84*(1-v),0,0)})
  if v<.33:drive(252-74*u,155+112*u)
  if v>.92:tag(182,147,'SAVED',mint,28);sparks(178,319,146,12,white)
 elif t<37.61:
  scene('archive');face('sage',171,213,2.77,16,25,54,nod=17-19*s(35.59,36.78),look=-29*s(34.21,35.67))
  panel(55,329,251,96,ink,cyan);label(181,353,'REPLAYS',18,white)
  label(179,393,str(396+int(4*s(34,36.01))),33,mint,mono=True)
 elif t<40:
  scene('archive');bust(170,197,2.64,14,18,34,bend=4,nod=14-16*s(37.7,38.83),look=-34*s(38.21,39.66))
  tag(180,350,'DELETE?', '#ff655c' if t<39.05 else gray,33)
  hand(173+61*s(38,39.64),371+192*s(38,39.55))
 else:
  scene('archive');face('sage',96,211,1.83,16,18,24,nod=8+4*sin(5*t));bust(267,191,1.71,-14,21,23,nod=15-9*s(43.21,44.12))
  surface(376)
  u=s(40.26,41.31);v=s(42.17,43.65)
  if u>.1:
   x=226-58*v;y=362+122*(1-u)
   box(x-76,y-66,83,33,gold,ink,2,6);box(x-75,y-49,152,119,gold,ink,3,6)
   label(x,y+40,'WINS' if t>=41.13 else '',26,ink)
  if t<43.61:
   fileicon(77+99*v,365-103*sin(pi*v))
  else:duck(163,359,.79);sparks(166,367,102,9,white)

