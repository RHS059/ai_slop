"""Eggman • measured orthographic masks, per-part layer carving and palette.
Reference axes: x from the front centre (207); y behind side column 870;
h down the turnaround. Stored axes: +X right, -Y forward, +Z up.
"""
import numpy as np, json, pathlib
from scipy import ndimage as nd
from scipy.interpolate import PchipInterpolator
from PIL import Image
from math import sin,cos,radians,pi
D=2.5
base=740
out=pathlib.Path('layers');out.mkdir(exist_ok=True)
# Each strip has its own local extent and a palette shared by the three projections.
ramps={
 'red':'3e0d20 681227 8d1924 aa2229 c8342b df4831 f15e38 ff8e51',
 'red2':'361225 58142a 78172a 981e29 af292b c83629 dd4431 f46640',
 'k':'090c19 101421 171b29 222632 30323b 41434a 555458 746965',
 'steel':'181929 262939 424655 686876 909195 bcb7b2 ddd8c7 fff7dd',
 'ink':'090a12 100e19 171320 201829 271d29 342430 4c3030 644442',
 'skin':'70303b 9d4544 c3664d d78158 eba46c f6c187 ffd69d ffe4bd',
 'rose':'651932 98303b b83b41 d6534b ed7058 fc9670 ffb289 ffd1ab',
 'hair':'26121b 422021 602e1d 783d20 965322 af672b cf8543 f1a75d',
 'gold':'5e2630 88442a b46123 d58926 eca839 ffc753 ffdf76 fff0a5',
 'ivory':'3a3143 62576b 918598 bbb4b7 d6d1c9 e9e3d1 fff6dc fffff3',
 'lens':'071336 102660 144388 1b639f 2795ce 48c2e9 92edfa edffff',
 'mouth':'170f1b 20101a 32111d 41141c 571924 752328 942b34 bd4550'
}
palette=[0];lut={}
for key,ramp in ramps.items():
 lut[key]=len(palette)
 palette.extend(int(c,16) for c in ramp.split())
palette=np.array(palette,np.uint32)
data=[]
def world(p):return [round(z/D,5) for z in (p[0],p[1],base-p[2])]
def node(name,parent,p):
 data.append(dict(name=name,parent=parent,pivot=world(p)))
def begin(name,parent,p,box):
 global x,y,h,a,b,occ,mat,bias,fix,ox,oy,oz
 node(name,parent,p)
 l,r,f,k,t,d=box
 ox,oy,oz=[int(np.floor(v/D))-1 for v in (l,f,base-d)]
 w,q,z=[int(np.ceil(v/D))+1-v0 for v,v0 in zip((r,k,base-t),(ox,oy,oz))]
 h,y,x=np.ogrid[:z,:q,:w];x=(ox+x+.5)*D;y=(oy+y+.5)*D;h=base-(oz+h+.5)*D
 occ=np.zeros((z,q,w),bool);mat=np.zeros_like(occ,'u1');bias=np.zeros_like(occ,'f');fix=np.full_like(occ,-1,'i1')
def paint(m,t,adj=0,level=-1,add=False):
 m=np.broadcast_to(m,occ.shape)
 if add:occ[m]=1
 else:m=occ&m
 mat[m]=lut[t];bias[m]=adj if np.isscalar(adj) else np.broadcast_to(adj,occ.shape)[m]
 fix[m]=level if np.isscalar(level) else np.broadcast_to(level,occ.shape)[m]
def put(m,t,adj=0,level=-1):paint(m,t,adj,level,True)
def erase(m):occ[np.broadcast_to(m,occ.shape)]=0
def sq(a):return a*a
def oval(x0,y0,t,rx,ry,rh,p=2):return abs((x-x0)/rx)**p+abs((y-y0)/ry)**p+abs((h-t)/rh)**p<=1
def ball(x0,y0,t,rx,ry,rh,c,adj=0,p=2):put(oval(x0,y0,t,rx,ry,rh,p),c,adj)
def line(A,B,R,Q=None):
 if Q==None:Q=R
 v=np.subtract(B,A);s=np.clip(((x-A[0])*v[0]+(y-A[1])*v[1]+(h-A[2])*v[2])/max(v@v,.001),0,1)
 return sq(x-A[0]-v[0]*s)+sq(y-A[1]-v[1]*s)+sq(h-A[2]-v[2]*s)<=sq(R+(Q-R)*s)
def path(a,c,adj=0):
 for p,q in zip(a,a[1:]):put(line(p[:3],q[:3],p[3],q[3]),c,adj)
def interp(u,keys):
 iv,*vals=np.array(keys).T
 return tuple(PchipInterpolator(iv,v)(np.clip(u,iv[0],iv[-1])) for v in vals)
def hull(profiles,c,p=2,adj=0):
 # Front/rear and side contour rows intersect one top footprint per layer.
 # Row = (reference scanline, X center, half-width, side front, side back).
 xc,w,front,back=interp(h,profiles);yc=(front+back)/2;depth=(back-front)/2
 a=(x-xc)/w;b=(y-yc)/depth
 frontmask=(abs(a)<=1)&(h>=profiles[0][0])&(h<profiles[-1][0])
 sidemask=abs(b)<=1
 roof=abs(a)**p+abs(b)**p<=1
 put(frontmask&sidemask&roof,c,adj)
 return a,b
def end():
 # Smooth only the baked light field. Shape and output colors are discrete.
 assert occ.any(),data[-1]
 dist=nd.gaussian_filter(occ.astype('f'),1.13)
 nz,ny,nx=[-v for v in np.gradient(dist)]
 mag=np.sqrt(nx*nx+ny*ny+nz*nz)+.0001
 nx/=mag;ny/=mag;nz/=mag
 light=-.44*nx-.55*ny+.71*nz
 rim=np.clip(.85*nx+.40*ny+.28*nz,0,1)**5
 level=np.clip(np.rint(3.21+light*2.73+rim*3.44+bias),0,7).astype('u1')
 level=np.where(fix>=0,fix,level)
 grid=np.where(occ,mat+level,0).astype('u1')
 ids=np.argwhere(occ);mn=ids.min(0);mx=ids.max(0)+1
 grid=grid[tuple(slice(i,j)for i,j in zip(mn,mx))]
 z,q,w=grid.shape;strip=grid.transpose(1,0,2).reshape(q,w*z)
 rgb=palette[strip];rgba=np.stack([rgb>>16,(rgb>>8)&255,rgb&255,255*(strip>0)],2).astype('u1')
 obj=data[-1];obj.update(origin=[int(v) for v in np.array([ox,oy,oz])+mn[::-1]],size=[w,q,z],count=int(occ.sum()),strip=obj['name']+'.png')
 Image.fromarray(rgba).save(out/obj['strip'])
def rig():
 node('Root',None,(0,0,740));node('Hips','Root',(0,0,392))
 begin('Body','Hips',(0,0,382),(-116,116,-123,107,116,432))
 u,v=hull([(132,0,38,-32,48),(143,0,59,-35,55),(159,0,92,-42,62),(179,0,94,-55,74),(209,0,91,-78,86),(242,0,98,-97,93),(273,0,106,-110,95),(312,0,110,-116,91),(342,0,106,-114,88),(373,0,94,-103,79),(404,0,70,-76,61),(420,0,46,-52,46),(427,0,14,-23,15)],'red',2.12)
 # Black bib and leggings seen through triangular coat opening.
 X=abs(x);a=np.abs(np.arctan2(u,-v))
 hem=392+18*np.exp(-sq((a-.76)*4.4))-19*np.exp(-sq((a-1.5)*2.5))
 opening=(h>265+8*sq(X/34)+np.maximum(X-33,0)*3.5)&(y<0)
 paint(opening|(h>hem),'k',.2)
 paint((h>415)|((h>396)&(abs(x)<37)),'k',-1)
 paint((abs(h-hem)<2.1)&(a>.70),'ink')
 paint((abs(h-265-8*sq(X/34)-np.maximum(X-33,0)*3.5)<5)&(y<0)&(X<67),'red2',-1)
 # Radial surface decoration continues around the sides.
 for t in (187,220):
  d=h-(t+16*np.minimum(1.5,a)**2)
  stripe=(a>.56)&(a<1.61)
  paint(stripe&(abs(d)<8.7),'ink',-.6)
  paint(stripe&(abs(d)<5.6),'ivory',-.2)
 paint((X<9)&(h<266)&(y<0),'ink',-.4)
 paint((X<6)&(h<265)&(y<0),'ivory',-.2)
 paint((X<6)&(h<265)&(y<0)&((h%11)<2.7),'steel',-.5)
 paint((h>263)&(h<352)&(a>1.04)&(a<1.74)&((h+1.35*X)%13<2.6),'red',-1.1)
 paint((X<1.6)&(h>145)&(y>0),'red2',-.5)
 paint((abs(h-307+.002*x*x)<1.6)&(y>35)&(h>300),'red2')
 for s in [-1,1]:
  for t,xx,yy in [(195,47,-57),(230,51,-78)]:
   dx=(s*x-xx)+.16*(h-t)
   surf=y-yy-.61*(s*x-xx)+.57*(h-t)
   m=(abs(surf)<11)&(abs(dx)<11.5)&(abs(h-t)<15.5)
   put(m,'ink',-.3)
   put(m&(surf<1)&(abs(dx)<8.6)&(abs(h-t)<11),'gold',level=np.where(h>t+6,3,5))
   paint(m&(surf<-6)&(h<t-7)&(abs(dx)<8),'gold',level=7)
  badge=sq((X-78)/10)+sq((h-346)/23)
  filt=(y<-28)&(X*s*x>0)
  paint(filt&(badge<=1.2),'ink')
  paint(filt&(badge<=.84),'steel',1.1)
  paint(filt&(badge<=.56)&(h<351),'ivory',.75)
 # Raised coat collar and visible dark turtleneck.
 cu,cv=hull([(119,0,41,-32,50),(123,0,47,-35,53),(153,0,50,-43,57),(165,0,42,-46,51)],'red2')
 erase((h<144)&(y<15))
 paint((h<145)&(y>15)&((h<124)|(abs(h-141)<2)),'ink')
 ball(0,-3,148,38,40,21,'k')
 erase((abs(x)<35)&(y<-24)&(h<165-abs(x)*.28))
 paint((h<181-abs(x)*.72)&(y<0),'red2',-.75)
 paint((h<177-abs(x)*.72)&(y<0)&(abs(x)<29),'k',-.7)
 end()
 for s,label in [(1,'L'),(-1,'R')]:
  begin('Coattail.'+label,'Body',(s*40,75,309),(-100,100,14,110,261,493))
  # Curved overlapping flaps. Model front and back shell independently.
  zc,wi,f,b=interp(h,[(273,41,39,28,94),(323,44,43,39,96),(375,42,42,44,92),(416,40,37,57,95),(463,31,13,77,97),(489,23,1,87,93)])
  xx=(s*x-zc)/wi
  p=b-(b-f)*np.maximum(0,.5+.5*xx)**1.9
  t=(abs(xx)<=1)&(h>=273)&(h<489)&(abs(y-p)<6.8)
  put(t,'red',-.46);paint((y<p-3)|(abs(xx)>.93),'red2',-.8)
  paint((s*x<2.1)&(h<380),'red2',-.6)
  end()
 begin('Head','Body',(0,-1,145),(-55,55,-61,53,57,166))
 a,b=hull([(60,0,7,-12,11),(65,0,21,-26,24),(77,0,33,-36,37),(94,0,41,-43,45),(109,0,40,-44,46),(125,0,37,-46,40),(143,0,34,-49,28),(153,0,25,-44,13),(160,0,9,-30,-12)],'skin',2.05,.45)
 for s in (-1,1):
  ball(41*s,0,108,7,7,11,'skin',-.2);ball(43*s,-4,108,3,4,6,'rose',-.3)
  path([(s*4,-44,102,2),(s*14,-42,96,3),(s*25,-35,92,3.2),(s*32,-27,94,1.5)],'hair',-2.2)
 # Smile and cheek volume wrap the jaw.
 t=h-141+sq(x/10.5)
 paint((y<-24)&(abs(t)<7.4)&(abs(x)<25),'mouth',level=1)
 paint((y<-24)&(abs(t)<4.5)&(abs(x)<22),'ivory',level=6)
 paint((y<-24)&(abs(t)<4.5)&(abs(x)<22)&((abs(x)%10)<2),'ivory',level=4)
 paint((y<-24)&(t>8)&(t<11)&(abs(x)<17),'skin',-.1)
 end()
 begin('Nose','Head',(0,-40,111),(-16,16,-69,-32,98,140))
 hull([(101,0,3,-43,-35),(111,0,9.6,-56,-38),(121,0,11.5,-64,-40),(130,0,9,-66,-45),(134,0,3,-64,-55)],'rose',2,.05)
 end()
 begin('Glasses','Head',(0,-40,106),(-48,48,-56,14,90,125))
 for s in (-1,1):
  X=x*s-17.5;Y=y+44.5
  u=.91*X+.414*Y;v=.91*Y-.414*X
  r=sq(u/13.1)+sq((h-108)/13.3)
  put((r<=1.1)&(abs(v)<4.3),'ink',-.6)
  put((r<=.61)&(v<-1)&(v>-5.8),'lens',level=np.where(h>109,2,3))
  paint((r<.59)&(v<-1)&(abs(x+s*(-17)+(h-108)*.77)<1.96),'lens',level=5)
  paint((r<.59)&(v<-1)&(h<104)&(abs(u+1.5)<3.1),'lens',level=6)
  path([(s*26,-36,109,2.5),(s*39,-21,103,2.2),(s*42,6,98,2.3)],'ink')
 path([(-8,-46,105,2.4),(0,-46,103,2.6),(8,-46,105,2.4)],'ink')
 end()
 begin('Goggles','Head',(0,0,82),(-49,49,-45,53,49,115))
 # Band runs behind the ears and continues up to the crown.
 band=(h-(76+.53*(y+19)))
 rr=sq(x/43)+sq((y-1)/47)
 put((abs(band)<7)&(rr>.84)&(rr<1.1)&(y>=-24),'k',.45)
 paint((abs(band)<4)&(rr>1.01),'steel',-.6)
 for s in (-1,1):
  X=x*s-23;Y=y+19;Z=h-69
  u=X*.84+Z*.54;v=X*.27+Y*.87-Z*.42;d=.47*X-.5*Y-.73*Z
  r=sq(u/15.6)+sq(v/15.6)
  put((abs(d)<8)&(r<1),'ink');paint((d>1)&(d<8)&(r<.94),'steel',-.9)
  put((d>=7)&(d<11)&(r<.79),'k',.4)
  paint((d>=8)&(r<.52),'steel',.55);paint((d>=8)&(r<.32),'k',.7)
  paint((d>=8)&(r<.25)&(abs(u+3)<1.9),'lens',level=5)
 path([(-15,-19,66,3.6),(0,-19,63,3.6),(15,-19,66,3.6)],'k')
 end()
 begin('Moustache','Head',(0,-47,126),(-115,115,-60,36,84,154))
 # Overlapping curved tapered locks. Lateral tips sweep back in profile.
 tuffs=[(10,123,110,101,9,1),(21,122,92,89,7,1),(9,126,110,129,9,1),(14,126,98,141,7,0),(14,124,79,148,6,0),(28,120,70,96,6,1),(24,121,101,118,9,0)]
 for j,(px,ph,ex,eh,r,shine) in enumerate(tuffs):
  X=abs(x);q=np.clip((X-px)/(ex-px),0,1);mid=ph+(eh-ph)*q-(2+j%3)*np.sin(pi*q*1.3)
  R=r*(1+.24*np.sin(q*pi))*(1-q**1.84)+1.28
  yc=-43+(54+(j%3)*6)*(X/108)**1.7+(j%3)*2.6
  reg=(X>=px-6)&(X<ex)&(sq((h-mid)/R)+sq((y-yc)/(.9*R+3))<=1)
  put(reg,'hair',shine*.45-.44+(mid-h)/R*1.3)
  paint(reg&(abs(h-mid-3)<1.65)&(q>.2),'hair',-1.6)
  paint(reg&(q>.55)&(h>mid+R*.5),'hair',level=1)
 end()
 for s,label in [(1,'L'),(-1,'R')]:
  arms(s,label);legs(s,label)
def arms(s,l):
 begin('UpperArm.'+l,'Body',(s*87,21,183),(-150,150,-20,64,151,312))
 a,b=hull([(154,s*85,10,8,39),(162,s*88,19,-1,50),(181,s*92,23,-7,55),(209,s*101,21,-1,57),(264,s*119,17,3,65),(281,s*123,19,7,64),(294,s*122,13,11,59),(302,s*122,5,27,44)],'red',2.04)
 paint((a*s>.63)&(abs(b)<.30),'ink');paint((a*s>.63)&(abs(b)<.20)&(h%12>2.15),'ivory',.05)
 paint((s*a>.15)&(s*a<.48)&(h<184)&(b<0),'red',-.4)
 paint((h>273)&(abs(h-279+6*b)<2.2),'red2',-.8)
 end()
 begin('LowerArm.'+l,'UpperArm.'+l,(s*122,34,281),(-158,158,-18,65,259,391))
 a,b=hull([(263,122*s,8,17,52),(275,123*s,17,8,63),(290,124*s,19,4,63),(322,128*s,18,-5,53),(349,129*s,18,-11,46),(379,128*s,15,-14,35)],'red',2.09)
 paint((s*a>.61)&(abs(b)<.28),'ink');paint((s*a>.61)&(abs(b)<.20)&(h%12>2),'ivory')
 paint((h<297)&(abs(h-285+6*b)<2.2),'red2',-.7)
 end()
 begin('Cuff.'+l,'LowerArm.'+l,(s*131,14,364),(-168,168,-31,56,328,401))
 t=h-.315*(y-15)
 r=sq((x-s*131)/(27.1-(t-360)*.066))+sq((y-14+.32*(h-366))/34.3)
 put((r<1)&(t>340)&(t<389),'gold',.05)
 paint((t<354)&(abs(x*s-112)<2.4),'gold',-.9)
 paint((t<344)|(t>385),'gold',-1.1)
 paint((t<343)|(t>387),'ink')
 paint(((s*x)>142)&(abs(y-11)<2.4)&(t<363),'gold',-2)
 end()
 begin('Hand.'+l,'LowerArm.'+l,(s*127,5,386),(-159,159,-39,39,368,449))
 ball(s*126,1,391,20,23,17,'ivory',0)
 ball(s*122,-4,413,24,26,25,'ivory',-.26,2.9)
 paint((h>428)|((h<398)&(h>393)),'ivory',-.95)
 paint((s*x<111)&(h>410),'steel',-.4)
 # Stitched panel on glove back
 pat=(abs(h-413)<11)&(abs(y+5)<16)&(x*s>139)
 paint(pat,'steel',-.25);paint(pat&(abs(h-413)<8)&(abs(y+5)<13),'ivory',.6)
 end()
 begin('Index.'+l,'Hand.'+l,(s*130,-22,420),(-150,150,-35,-7,402,450))
 path([(s*130,-22,416,8.3),(s*130,-22,437,8.4)],'ivory',.03)
 paint((h>433)&(y<-26),'ivory',-.75)
 end()
 begin('IndexMid.'+l,'Index.'+l,(s*130,-22,437),(-150,150,-35,-7,415,453))
 path([(s*130,-22,437,8.2),(s*114,-22,437,7.6)],'ivory',.13)
 paint((s*x<117)&(y<-27),'ivory',-.65)
 end()
 begin('IndexTip.'+l,'IndexMid.'+l,(s*114,-22,437),(-140,140,-35,-7,402,453))
 path([(s*114,-22,437,7.4),(s*114,-22,424,7)],'ivory',.13)
 end()
 for i,nm in [(1,'Fingers')]:
  yi=-22 if not i else -4
  begin(nm+'.'+l,'Hand.'+l,(s*123,yi,423),(-151,151,-39,34,409,459))
  for j in ([0] if i==0 else [1,2,3]):
   d=-22+j*12;lift=[1,0,3,8][j]
   path([(s*130,d,421,8.3),(s*128,d-1,438-lift,8.4),(s*114,d-1,443-lift,7.3),(s*109,d-1,435-lift,6)],'ivory',.1)
   paint((abs(y-d-5.7)<1.2)&(h>431),'ivory',-1.3)
  end()
 begin('Thumb.'+l,'Hand.'+l,(s*110,-16,409),(-145,145,-47,7,396,449))
 path([(s*110,-16,410,11),(s*104,-25,420,10),(s*111,-29,430,8.7)],'ivory',-.1)
 paint((h>416)&(abs(x*s-110)<1.9),'ivory',-.98)
 end()
def legs(s,l):
 begin('UpperLeg.'+l,'Hips',(s*43,-7,388),(-78,78,-67,53,355,563))
 a,b=hull([(362,42*s,15,-38,24),(386,43*s,27,-56,36),(420,46*s,23,-43,27),(461,46*s,19,-35,20),(499,47*s,15,-23,24),(531,48*s,15,-21,29),(544,48*s,12,-14,25),(550,48*s,5,-5,10)],'k',2.04,.12)
 paint((h<423),'k',-1.4)
 end()
 begin('LowerLeg.'+l,'UpperLeg.'+l,(s*48,4,530),(-80,80,-30,58,506,699))
 a,b=hull([(513,48*s,11,-13,24),(527,48*s,15,-19,28),(546,48*s,15,-11,35),(581,48*s,16,-5,43),(619,50*s,18,-4,48),(652,51*s,22,-13,53),(670,51*s,21,-18,55),(683,52*s,12,-5,45)],'k',2.04,.14)
 filt=(b<-.44)&(abs(a-.26*s)<.34)&(h>559)
 paint(filt,'ink');paint(filt&(abs(a-.26*s)<.25)&(h%13>2.5),'ivory',-.18)
 end()
 # Feet point slightly outward. Front of toe projects forward past ankle.
 for toe in [False,True]:
  begin(('Toe.' if toe else 'Foot.')+l,('Foot.' if toe else 'LowerLeg.')+l,(s*(74 if toe else 51),-46 if toe else 19,708 if toe else 657),(-139,139,-94,68,623,744))
  d=19-y;u=s*x-(51+.485*np.maximum(0,d))
  t,bt,w=interp(d,[(-39,695,712,4),(-35,665,720,15),(-23,642,722,23),(0,632,720,26),(24,649,721,29),(49,680,728,30),(70,693,735,29),(86,704,739,24),(95,716,739,18),(102,725,737,10),(105,729,734,2)])
  ratio=(h-t)/(bt-t)
  shape=(d>=-39)&(d<105)&(ratio>=0)&(ratio<=1)&(abs(u/w)**2.4+abs((ratio-.61)/.68)**2.8<=1.06)
  seg=(d>57) if toe else (d<=65)
  put(shape&seg,'k',.4)
  paint((h>bt-6)|(abs(u)>w*.92)&(h>bt-9),'ink',-.6)
  paint((d>5)&(d<87)&(abs(u-2)<8.3)&(h<t+10),'ink')
  paint((d>6)&(d<84)&(abs(u-2)<5.9)&(h<t+7)&((d+.48*h)%12>2.6),'ivory')
  if not toe:
   put((d<-12)&(d>=-34)&(abs(u)<19)&(h>709)&(h<730),'ink',.6)
   med=sq((y-21)/17)+sq((h-673)/22)
   put((med<=1)&(s*x>=64)&(s*x<79),'ink')
   put((med<=.76)&(s*x>72)&(s*x<81),'steel',.1)
   paint((med<=.86)&(s*x>70)&(abs(h-674)<2.1),'ink')
  end()
if __name__=='__main__':
 rig()
 (out/'model.json').write_text(json.dumps(dict(unit=0.01,palette=palette.tolist(),nodes=data),indent=1))
 print(len(data),'nodes,',sum(v.get('count',0) for v in data),'cells.')
