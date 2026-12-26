"""Paired hand-designed sprite plane stacks. Local drawing units are 720px wide contact sheet measurements. Positive Y is behind the face."""
import sys,os
from pathlib import Path
tag=sys.argv[1];M=tag=='metal';here=Path(__file__).parent.resolve()
os.chdir(here/tag)
sys.path.insert(0,str(here/tag))
import numpy as np, json, pathlib
from scipy import ndimage as nd
from scipy.interpolate import PchipInterpolator
from PIL import Image
from math import sin,cos,radians,pi
base=382 if tag=="sage" else (380 if M else 375)
D=1.75 if tag=="sage" else (1.80 if M else 1.69)
out=pathlib.Path('layers')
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
ramps.update(pale="4f3042 754455 a56976 bd8285 d59c90 e3b19f f1c7b1 fedeca",silver="312b46 48435b 676378 8c8894 b2adba d1ced0 e7e5e3 fffdf3",shade="070612 110e18 1e1b26 2a2936 32303b 41414c 54505e 625f6c",green="09152a 0a2826 15432a 236435 367538 449344 7ac163 b4d99c",blue="09122c 0f2150 132f6a 153c89 204dab 2a64cc 4389ed 78b4ff",armor="090c1c 101b42 163363 234985 305ea5 3c77c9 5b9ae2 8ac6fa",chrome="0a121b 212843 424e68 6a7a90 94a2b1 bacbd9 e1eaf5 f6fbff",fire="380716 790711 b9090e e41018 ff1e21 ff4e3e ff9860 fff6b8")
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
shell='armor' if M else 'blue'
sides=((1,'.L'),(-1,'.R'))
def arc(points,col=shell,bias=0):
 for a,b in zip(points,points[1:]):put(line(a[:3],b[:3],a[3],b[3]),col,bias)
def piece(name,parent,pts,col,bias=0,pivot=None):
 p=np.array(pts);lo=(p[:,:3]-p[:,3:]).min(0)-2;hi=(p[:,:3]+p[:,3:]).max(0)+2
 begin(name,parent,pivot or pts[0][:3],[z for ab in zip(lo,hi) for z in ab])
 arc(pts,col,bias);end()
def sonic():
 node('Root',None,(0,0,375));node('Hips','Root',(0,0,209))
 begin('Body','Hips',(0,0,211),(-36,36,-34,38,132,228))
 u,v=hull([(136,0,6,-10,11),(149,0,20,-16,20),(178,0,26,-23,25),(200,0,23,-19,21),(215,0,18,-14,18),(223,0,9,-10,11),(226,0,1,1,3)],'blue',2.08,-.4)
 paint((y<0)&(sq(x/19)+sq((h-181)/32)<1),'skin',.2)
 paint((h<163)&(y<0),'skin',-1.7)
 end()
 piece('Neck','Body',[(0,0,152,10),(0,-3,130,10)],'blue',-.8)
 piece('Tail','Hips',[(0,9,208,9),(0,30,218,7),(0,54,223,.45)],'blue',-.4)
 for i,t in enumerate([160,181]):piece('Spine'+str(i),'Body',[(0,15,t,14),(0,37,t+9,13),(0,56-i*7,t+22,.5)],'blue',-.7)
 begin('Head','Neck',(0,0,140),(-61,61,-60,58,37,156))
 u,v=hull([(39,0,4,-6,8),(43,0,18,-16,20),(54,0,33,-31,33),(75,0,46,-44,45),(102,0,51,-49,48),(125,0,47,-44,39),(143,0,31,-30,27),(152,0,13,-20,11),(154,0,5,-11,1)],'blue',2.13)
 paint((h>136)&(y>0),'blue',-1.1);end()
 for i,t in enumerate((0,1)):
  begin('Quill'+str(i),'Head',(0,19,66+46*t),(-35,35,0,111,37,176))
  f=(y-8)/(94 if not t else 78);r=33*(1-np.clip((f-.22)/.78,0,1)**1.8)+.7
  ctr=(68 if not t else 112)+(0 if not t else 8)*f+(30 if not t else 47)*sq(f)-12*f
  put((f>=0)&(f<=1)&(sq(x/r)+sq((h-ctr)/(.84*r))<1),'blue',-.5*t);end()
 for s,k in sides:
  begin('Ear'+k,'Head',(s*35,-4,69),(-56,56,-24,20,44,90))
  hull([(46,s*51,.8,-4,-2),(58,s*43,8,-10,5),(76,s*37,15,-19,13),(86,s*35,8,-9,8)],'blue',2.4)
  paint((y<-3)&(h>53)&(s*x<48-.06*(h-54))&(s*x>47-.85*(h-53))&(h<77),'skin',.8);end()
  for j in (0,1):
   begin('SideQuill'+str(j)+k,'Head',(s*33,15,84+26*j),(-72,72,-8,99,50,186))
   f=(y+4)/(99-j*22);r=(22.5-1*j)*(1-np.clip((f-.25)/.75,0,1)**1.95)+.45
   ctr=(85+j*35)+(48+21*j)*sq(f)-8*f
   put((f>=0)&(f<=1)&(sq((x-s*(35+11*f))/r)+sq((h-ctr)/(r*1.36))<1),'blue',-.08-.6*j)
   end()
  begin('Eye'+k,'Head',(s*18,-43,112),(-43,43,-58,-10,83,140))
  X=s*x
  a=sq((X-21+.39*(h-111))/17.9)+sq((h-112)/25.4)
  yf=-54+.0117*sq(X)+.0035*sq(h-103);q=sq((y-yf-6)/6.8)
  put((X>0)&(a<1.1)&(q<1),'ink')
  put((X>0)&(a<.97)&(q<1),'ivory',1.7)
  end()
  begin('Pupil'+k,'Eye'+k,(s*12,-54,116),(-23,23,-58,-37,99,132))
  ball(s*12,-54,116,5.3,3.7,10.9,'k',-.9)
  paint((abs(s*x-12)>2.2)|(h>123),'green',-.2)
  paint((sq((s*x-12)/2.1)+sq((h-112)/2.7)<1)&(y<-51),'ivory',0,7);end()
 begin('Muzzle','Head',(0,-38,135),(-42,42,-60,-8,119,156))
 ball(0,-37,136,37,20.2,16,'skin',.4,2.35)
 paint((h<130), 'skin',.2)
 paint((x>-6)&(x<28)&(abs(h-(144-.009*sq(x)))<1.3)&(y<-39),'ink',-3)
 paint((sq((x-26)/2)+sq((h-137)/1.8)<1)&(y<-38),'ink',-2);end()
 piece('Nose','Head',[(0,-54,130,5.1),(0,-65,127,3.8)],'k',-1)
 for s,k in sides:
  piece('UpperArm'+k,'Body',[(s*20,1,155,6.3),(s*36,0,181,6)],'skin')
  piece('LowerArm'+k,'UpperArm'+k,[(s*36,0,181,6),(s*47,-.8,217,6.5)],'skin')
  piece('UpperLeg'+k,'Hips',[(s*12,0,210,8.5),(s*18,0,258,7.3)],'blue',-.35)
  piece('LowerLeg'+k,'UpperLeg'+k,[(s*18,0,258,7.5),(s*26,1,314,8.5)],'blue')
  for hand in (True,False):
   X0,H=(s*48,219) if hand else (s*26,308)
   begin(('Cuff' if hand else 'Sock')+k,('LowerArm' if hand else 'LowerLeg')+k,(X0,0,H),(-74,74,-24,24,H-17,H+18))
   for j in (-1,1):
    ball(X0+s*j*1.3,0,H+5*j,14.8 if hand else 19,14.3 if hand else 18.7,8.6,'ivory',.55,2.25)
   paint(abs(h-H-1.5*np.sin((x-X0)*.21))<1.2,'steel',.4);end()
  begin('Hand'+k,'LowerArm'+k,(s*49,0,224),(-80,80,-24,24,216,263))
  ball(s*54,0,242,13.5,14,18,'ivory',.5);end()
  fingers(s,k)
  footwear(s,k)
def fingers(s,k):
 X0,H=(62,258) if M else (56,249)
 shade='chrome' if M else 'ivory'
 for i,name in enumerate(('Index','Middle','Ring','Little')):
  width=(2.45 if M else 3.35)-.15*(i>2)
  yf=(i-1.5)*(5.65 if M else 6.4)
  xf=X0+1.5-i*.45
  parent='Hand'+k;h2=[20,25,23,18][i]
  chain=[(xf,H-2,width+.3),(xf+3,H+8,width),(xf+1,H+.78*h2,width-.2),(xf-5,H+h2,.35 if M else width-.4)]
  for j,suffix in enumerate(('','Mid','Tip')):
   label=name+suffix+k;pts=[(s*xx,yf*(1+zz*.03),hh,ww) for zz,(xx,hh,ww) in enumerate(chain[j:j+2])]
   piece(label,parent,pts,shade,-.2 if M else .45)
   parent=label
 x0=X0-7
 piece('Thumb'+k,'Hand'+k,[(s*x0,-6,H-9,4.1),(s*(x0-8),-6,H+1,4.6)],shade)
 piece('ThumbTip'+k,'Thumb'+k,[(s*(x0-8),-6,H+1,4.6),(s*(x0-6),-7,H+12,.5 if M else 4.4)],shade)
def footwear(s,k):
 X0,top,bot=(s*32,328,380) if M else (s*26,315,375)
 fore=-61 if M else -58
 begin('Foot'+k,'LowerLeg'+k,(X0,0,top+16),(-84,84,fore-10,36,top-8,bot+3))
 U=(x-X0)*s+.31*y
 V=y-.20*s*(x-X0)
 if M:
  ball(X0,1,346,18.5,20,20,'chrome',-.55)
  d=sq(y/16)+sq((h-347)/16)
  put((d<1)&(abs(x-X0)<20),'k',-.6)
  paint((d<.82)&(abs(x-X0)>16),'chrome',1)
  paint((d<.41)&(abs(x-X0)>16),'k',-.2)
  paint((d<.31)&(abs(x-X0)>16),'chrome',.65)
  e=(abs(U)/13)**2.4+(abs((V-17)/14))**2.4+sq((h-365)/18)
  put((e<1)&(h<bot),'red');paint((h>366)&(h<372),'ivory',.8);paint(h>373,'k')
 else:
  e=abs(U/21)**2.15+abs(V/30)**2.1+abs((h-345)/30)**2.3
  put((e<1)&(h<bot),'red',-.3)
  paint((h<331)&(V>-7),'red',-.7);paint((V>17)&(abs(U)<2),'steel')
  paint(h>353,'ivory',.7);paint(h>359,'k',-.8)
 end()
 begin('Toe'+k,'Foot'+k,(X0,-13,top+29),(-84,84,fore-10,36,top-8,bot+3))
 U=(x-X0)*s+.3*y
 V=y-.20*s*(x-X0)
 if M:
  e=abs(U/22)**2.2+abs((V+34)/28)**2.2+abs((h-370)/31)**2.15
  put((e<1)&(h<bot),'red',.5);paint((h>364)&(h<371),'ivory',1.2);paint(h>374,'ink',-.8)
 else:
  e=abs(U/23)**2.6+abs((V+29)/31)**2.4+abs((h-362)/29)**2.25
  put((e<1)&(h<bot),'red',.45);paint((V<-52)&(h>357),'ivory',.85)
  paint(h>365,'ivory',.8);paint(h>371,'ink')
  put((e<1.62)&(h<353)&(V>-34)&(V<-10),'ivory',.6)
  paint((abs(V+21)<8)&(U>14)&(h<357),'gold',.9)
  paint((abs(V+37)<1.4)&(h<360),'gold',.6)
 end()
def deliver():
 (out/'model.json').write_text(json.dumps(dict(unit=.01,palette=palette.tolist(),nodes=data),indent=1))
 print(len(data),'nodes,',sum(v.get('count',0) for v in data),'cells',flush=True)
 import stacks
 stacks.build()
 from draw import assets,bind,view,pixels,raster,contact
 def group(name,w,h,span,z,angles):
  contact(name,[pixels(raster(assets(),bind(),view(w,h,u,2,0,span,(0,6,z)),w,h),0xf6f3e9) for u in angles])
 group('body',224 if tag=='shadow' else 202,408,225,100,[0,(35 if tag!='sonic' else -35),(90 if tag!='sonic' else -90),180])
 group('detail',246,218,92,161,[0,-44,44,90])
if tag=="sonic":sonic();deliver();sys.exit()
def metal():
 node('Root',None,(0,0,380));node('Hips','Root',(0,0,207))
 begin('Pelvis','Hips',(0,0,208),(-32,32,-30,32,183,225))
 ball(0,0,205,20,18,17,'armor',-.35,2.3)
 paint((h<201)|(abs(h-214)<1),'k');paint((y<-5)&(h<203)&(h>197),'armor',.45);end()
 begin('Body','Hips',(0,0,195),(-36,36,-32,36,129,202))
 u,v=hull([(133,0,16,-14,24),(143,0,29,-22,29),(163,0,30,-24,29),(182,0,25,-21,24),(196,0,19,-16,19),(199,0,14,-14,14)],shell,2.6)
 paint((h<139)|(h>194),'k',-.4)
 paint((abs(u)>.83)&(y>10)&(h>144)&(h<154)&(y%5<2.2),'ink',-.9);end()
 for side in (-1,1):
  begin('Intake' if side<0 else 'Turbine','Body',(0,side*23,170),(-28,28,-34,52,139,201))
  d=np.hypot(x,h-169);a=np.arctan2(x,h-169)
  if side<0:
   put((d<21)&(y<-10)&(y>-27),'ink')
   put((d<18)&(y<-10)&(y>-29),'gold',.3)
   paint(((a+pi)*10%(2*pi)<.26)&(y<-23),'red2',-1)
   paint((d<9)&(y<-18),'k',-3);paint((d<5)&(y<-20),'ink',-3)
   paint((d<20)&(d>18.5)&(y<-26),'red2',-.5)
  else:
   put((d<21)&(y>15)&(y<37),'chrome',-.7)
   put((d<19)&(y>25)&(y<40),'ink',-1.3)
   paint((d<17)&(y>=37),'chrome',-.7)
   paint((d<14)&(y>=37),'steel',-.9)
   paint((((a+.05*d+pi)*18)%(2*pi)<.7)&(y>37),'ink',-2)
   paint((d<10)&(y>=37),'ink',-3)
  end()
 piece('Neck','Body',[(0,0,149,10),(0,-2,125,10)],'chrome',-1)
 begin('Head','Neck',(0,0,132),(-57,57,-57,58,54,147))
 u,v=hull([(55,0,8,-8,12),(63,0,23,-24,27),(78,0,34,-37,35),(94,0,43,-44,38),(108,0,44,-43,40),(126,0,38,-32,34),(137,0,25,-21,20),(142,0,13,-16,12)],'armor',2.22)
 paint((h>123)&(abs(x)<31),'ink',-.4);end()
 begin('Crest','Head',(0,10,75),(-37,37,-44,85,19,115))
 u,v=hull([(20,0,1,74,80),(26,0,7,45,74),(42,0,17,9,58),(58,0,24,-14,47),(74,0,30,-34,40),(94,0,34,-43,29),(110,0,23,-38,23)],shell,2.04,.4)
 paint((y>0)&(abs(u)<.68),'armor',-1.9);paint((y<1)&(abs(u)<.06),'armor',1.3)
 paint((y>30)&(h%4<1.6)&(abs(u)<.66),'ink',-1.2);end()
 begin('RearCap','Head',(0,30,101),(-33,33,24,51,67,136))
 ball(0,31,102,29,15.2,33,'armor',.4)
 paint((sq(x/26)+sq((h-102)/30))>.98,'ink',-1.5);end()
 for s,k in sides:
  begin('Fin'+k,'Head',(s*30,2,110),(-64,64,-18,92,75,146))
  u,v=hull([(77,s*34,3,1,18),(96,s*36,9,-10,40),(99,s*47,10,-1,78),(105,s*44,12,-10,71),(119,s*36,13,-14,57),(132,s*29,9,-8,31),(140,s*18,4,3,13)],'armor',2.04,-.2)
  paint((h>126)&(y<1),'k',-1);end()
  begin('Ear'+k,'Head',(s*28,-13,76),(-42,42,-35,8,53,91))
  hull([(55,s*38,1,-29,-25),(61,s*32,5,-30,-18),(76,s*28,9,-28,0),(83,s*30,6,-21,-1)],shell,2.4)
  paint((y<-21)&(h>60)&(s*x<35)&(s*x>36-(h-57)*1.2)&(h<79),'ink')
  paint((y<-21)&(h>64)&(s*x<33.5)&(s*x>34-(h-61))&(h<76),'gold',1);end()
 begin('Visor','Head',(0,-35,110),(-42,42,-54,-9,80,138))
 X=abs(x);face=-49+.012*sq(X)+.004*sq(h-99)
 put((X<35)&(h>119-.037*sq(X))&(h<130-.008*sq(X))&(h>91)&(y>face)&(y<face+15),'ink',-2.7);end()
 for s,k in sides:
  begin('Pupil'+k,'Visor',(s*14,-46,118),(-28,28,-53,-29,98,131))
  xx=s*x;face=-51+.012*sq(x)+.004*sq(h-99)
  a=sq((xx-14+.17*(h-116))/5.6)+sq((h-116)/7.9)
  put((a<1)&(a>.27)&(h>120-.043*sq(xx))&(y>face)&(y<face+4),'fire',0,5)
  paint((a>.59)&(h>119),'fire',0,3);end()
 begin('Jaw','Head',(0,-21,132),(-37,37,-51,11,117,149))
 ball(0,-26,134,29,23,9,'chrome',.55,2.2)
 for s,k in sides:ball(s*25,-20,128,8,8,7,'chrome',.2)
 paint((abs(x)>28)&(sq((y+20)/5)+sq((h-128)/5)<1),'k')
 paint((abs(x)>28)&(sq((y+20)/3)+sq((h-128)/3)<1),'chrome',1)
 end()
 piece('Nose','Head',[(0,-45,132,4.1),(0,-58,131,.5)],'k')
 for s,k in sides:
  piece('UpperArm'+k,'Body',[(s*33,0,150,7.5),(s*48,0,192,5.8)],'chrome')
  begin('Shoulder'+k,'UpperArm'+k,(s*34,0,150),(-59,59,-21,26,133,170))
  v=(s*x-36)*.85-(h-149)*.52;u=(s*x-36)*.52+(h-149)*.85
  put(sq(u/12)+sq(v/18)+sq(y/17)<1,'chrome',1.4)
  paint(u>4,'k',-.65);end()
  piece('Elbow'+k,'UpperArm'+k,[(s*46,0,181,7.3),(s*49,0,194,8)],'k')
  begin('LowerArm'+k,'UpperArm'+k,(s*48,0,191),(-70,70,-22,24,168,247))
  u,v=hull([(170,s*60,.65,-2,1),(190,s*55,10,-10,10),(205,s*54,11,-11,11),(225,s*59,7,-7,9),(240,s*61,5,-6,6)],'armor')
  d=sq((s*x-62)/4.7)+sq((h-192)/5.9)
  paint((d<1)&(y<0),'ink');paint((d<.52)&(y<0),'chrome',.6);end()
  begin('Hand'+k,'LowerArm'+k,(s*61,0,238),(-80,80,-21,21,225,269))
  ball(s*62,0,248,10,14,16,'chrome',-.7)
  paint((h>255)&(h<259),'k');end()
  begin('Cuff'+k,'Hand'+k,(s*61,0,240),(-80,80,-21,21,225,269))
  ball(s*64,0,244,11,15,13,'gold',.7,3.7)
  paint((h>253)|(h<233),'ink')
  paint((abs(s*x-66)<3)&(y<-5)&(abs(h-243)<6),'ink')
  paint((abs(s*x-66)<1.8)&(y<-5)&(abs(h-243)<4),'chrome',.8);end()
  fingers(s,k)
  begin('UpperLeg'+k,'Hips',(s*15,0,211),(-35,35,-16,16,195,271))
  arc([(s*15,0,211,7.8),(s*22,0,265,6.3)],'chrome')
  paint((h<226)|(h>250),'k')
  ball(s*16,0,213,10,10,10,'chrome',-.35)
  paint((abs(h-231)<.95),'ink');end()
  begin('LowerLeg'+k,'UpperLeg'+k,(s*22,0,264),(-54,54,-28,27,243,354))
  u,v=hull([(246,s*27,5,-7,8),(259,s*26,10,-14,11),(282,s*28,14,-19,16),(302,s*30,12,-17,11),(330,s*32,8,-8,9),(346,s*32,7,-7,8)],'armor',2.04,.1)
  d=sq((s*x-19)/6.4)+sq((h-283)/7.4)
  paint((d<1)&(y<0),'ink');paint((d<.66)&(y<0),'chrome',.65);paint((d<.22)&(y<0),'k')
  side=sq(y/9)+sq((h-264)/9)
  paint((side<1)&(abs(x)>31),'ink');paint((side<.68)&(abs(x)>31),'chrome')
  end()
  footwear(s,k)
if M:metal();deliver()
def circuits(mask,bias=0):
 # Glitched threads and partial circuits, controlled traces running over separate cloth.
 q=x*1.1+.31*y+.24*(h-300);v=h+.2*y-.06*x
 g=(np.sin(q*.13)+np.cos(.18*v)+np.sin(.09*(q+v)))>.55
 paint(mask,'ink',-1)
 paint(mask & (g|((q%12)<1.8)),'red2',-2+bias)
 paint(mask & ((g&((v%5)<1.8))|(((q+v*.4)%24)<1.4)&(v%11<6)),'fire',bias-.65)
 paint(mask & (g&((v%15)<1.6)&((q%19)<7)),'fire',0,5)
def sage():
 node('Root',None,(0,0,382));node('Hips','Root',(0,0,223))
 begin('Body','Hips',(0,0,224),(-85,85,-69,69,144,330))
 u,v=hull([(146,0,13,-11,12),(156,0,25,-17,18),(176,0,30,-21,22),(205,0,33,-24,27),(238,0,41,-29,34),(273,0,55,-37,45),(307,0,80,-51,58),(327,0,77,-46,56)],'shade',2.1)
 a=np.arctan2(u,-v);fold=np.sin(9*a)+np.sin(5*a+.3)
 hem=302+4.5*fold-10*sq(u)+4.5*np.cos(a*3)
 erase(h>hem+2+18*np.clip((v+1)*.6,0,1))
 paint(fold<-.45,'shade',-1.1);paint(fold>1.21,'shade',.6)
 paint((y<0)&(h<168-abs(x)*1.85),'pale',.6)
 circuits((h>hem-5)&(h<hem+30)|((h>271+10*np.sin(.06*x))&(((x<-11)&(x>-58))|((x>45)&(y<1))))|((x<-25)&(h<233)&(h>180)))
 paint(abs(h-hem)<1.35,'red2',0);end()
 piece('Neck','Body',[(0,0,153,9),(0,-1,131,10)],'pale',-.4)
 begin('Head','Neck',(0,0,140),(-51,51,-53,47,52,149))
 u,v=hull([(55,0,15,-23,29),(72,0,33,-36,37),(102,0,43,-40,42),(119,0,36,-38,25),(137,0,20,-30,14),(145,0,4,-25,-15)],'pale',2.18,.6)
 paint((h<105)|(y>0),'pale',-1.5)
 ball(0,-37.8,127,3.1,3.1,2.4,'pale',.2)
 paint((abs(x)<5.8)&(abs(h-(135+.025*sq(x)))<1.15)&(y<-21),'ink',-.2)
 end()
 for s,k in sides:
  begin('Eye'+k,'Head',(s*17,-35,116),(-36,36,-46,-11,100,127))
  dx=s*x-17;dz=h-116+.27*dx;yf=-41+.0115*sq(x)
  mask=sq(dx/10.4)+sq(dz/6.8)
  put((mask<1.15)&(y>yf-.8)&(y<yf+9),'ink',-.4)
  paint((mask<.91)&(dz>-3.7),'ivory',1.5)
  paint((sq(dx/5.4)+sq((dz+1)/6.2)<1)&(dz>-4.3),'fire',.7)
  paint((sq(dx/2.1)+sq((dz+1)/5.3)<1)&(dz>-4.8),'k',-3)
  paint((sq((dx+2.6)/1.6)+sq((dz+1.8)/1.4))<1,'ivory',0,7)
  end()
  piece('Ear'+k,'Head',[(s*37,0,106,6),(s*35,0,120,5)],'pale',-.5)
 begin('Hair','Head',(0,8,82),(-67,67,-57,71,31,158))
 u,v=hull([(32,0,6,1,14),(36,0,24,-16,32),(51,0,44,-34,49),(79,0,56,-44,59),(102,0,57,-38,54),(123,0,50,-26,45),(141,0,34,-13,26),(147,0,26,-10,15)],'silver',2.15)
 ang=np.arctan2(x,y)+h*.012
 erase((y<-8)&(h>83)&(abs(x)<31+(h-92)*.025))
 erase((h>139+6*np.sin(ang*12))|((abs(x)<20)&(h>142)))
 paint((np.sin(ang*15)<-.9)&(h>40),'silver',-1.1)
 paint((h>117)&(y>0),'silver',-1.6);end()
 begin('Fringe','Head',(-10,-19,78),(-66,59,-68,19,31,139))
 X=x+10;Y=h-78
 rad=np.hypot(X,Y);theta=np.arctan2(Y,X)
 e=sq((x+10)/50)+sq((h-80)/49)
 edge=124-.48*x-.0085*sq(x)
 put((e<1)&(h<edge)&(y>-65+e*35)&(y<-12),'silver',.5)
 swirl=rad+theta*2.25
 paint((swirl%13.8)<2.1,'silver',-1.3)
 paint((swirl%13.8)>9.4,'silver',1.25)
 slit=(abs(h-96+.018*sq(x+33)+.18*(x+33))<7)&(x<5)&(x>-59)&(h>58)
 circuits(slit,.8);paint(slit&((x+55)%17<2.8),'fire',1.2);end()
 for s,k in sides:
  piece('UpperArm'+k,'Body',[(s*21,1,166,10),(s*43,0,209,8)],'shade',-1.3)
  begin('LowerArm'+k,'UpperArm'+k,(s*43,0,209),(-94,94,-39,40,169,270))
  xx=s*x;f=(xx-39)*.62+(h-205)*.78;u=(xx-39)*.78-(h-205)*.62
  radius=11+.0047*sq(f+15)+.19*f
  r=sq(u/np.maximum(radius,2))+sq(y/np.maximum(radius*.93,1))
  put((f>-20)&(f<48+3*np.sin(u*.15))&(r<1),'shade',-.05)
  paint((u<-3)&(u>-7),'shade',-1.3)
  circuits((f>44)|((s<0)&(f>0)&(xx>37+.26*(h-210)))|((s>0)&(y>0)&(f>16)),.1)
  paint((f>46)&(r<.46),'red2',-2.1);end()
  piece('Hand'+k,'LowerArm'+k,[(s*61,0,242,6.9),(s*61,-1,255,6.3)],'red2',-2)
  for i,n in enumerate(('Index','Middle','Ring','Little')):
   yy=(i-1.5)*3.8;last='Hand'+k
   for j,seg in enumerate(('','Mid','Tip')):
    name=n+seg+k;z=253+j*5;w=61-i*.42-1.25*j
    piece(name,last,[(s*w,yy,z,1.84),(s*(w-1.4),yy,z+5.2,1.59)],'red2',-1.2+i*.18);last=name
  piece('Thumb'+k,'Hand'+k,[(s*56,-4,251,2.7),(s*52,-5,258,2.4)],'red2',-.6)
  piece('UpperLeg'+k,'Hips',[(s*17,0,228,12),(s*22,0,302,11)],'ink')
  begin('LowerLeg'+k,'UpperLeg'+k,(s*22,0,301),(-46,46,-16,17,291,369))
  arc([(s*21,0,302,11.2),(s*25,0,347,8),(s*26,0,367,9)],'ink')
  circuits(h>287,-1.35);paint(h%4<1.6,'ink',-.5);end()
  begin('Foot'+k,'LowerLeg'+k,(s*26,0,366),(-42,42,-26,16,356,385))
  ball(s*26,0,369,9.5,10,12,'ink',.15,2.5)
  circuits((h>361)&(h%5<2),-1);end()
  begin('Toe'+k,'Foot'+k,(s*26,-4,371),(-42,42,-30,16,361,386))
  put(oval(s*27,-10,377,10,16,9,2.24)&(h<382),'ink',.55)
  circuits(h%4<2,-1.1);end()
if tag=='sage':sage();deliver()
def shadow():
 node('Root',None,(0,0,375));node('Hips','Root',(0,0,209))
 begin('Body','Hips',(0,0,211),(-36,36,-34,38,132,228))
 u,v=hull([(136,0,6,-10,11),(149,0,20,-16,20),(178,0,26,-23,25),(200,0,23,-19,21),(215,0,18,-14,18),(223,0,9,-10,11),(226,0,1,1,3)],'shade',2.08,-.4)
 
 
 end()
 piece('Neck','Body',[(0,0,152,10),(0,-3,130,10)],'shade',-.8)
 piece('Tail','Hips',[(0,9,208,9),(0,30,218,7),(0,54,223,.45)],'shade',-.4)
 for i,t in enumerate([160,181]):piece('Spine'+str(i),'Body',[(0,15,t,14),(0,37,t+9,13),(0,56-i*7,t+22,.5)],'shade',-.7)
 begin('Head','Neck',(0,0,140),(-61,61,-60,58,37,156))
 u,v=hull([(39,0,4,-6,8),(43,0,18,-16,20),(54,0,33,-31,33),(75,0,46,-44,45),(102,0,51,-49,48),(125,0,47,-44,39),(143,0,31,-30,27),(152,0,13,-20,11),(154,0,5,-11,1)],'shade',2.13)
 paint((h>136)&(y>0),'shade',-1.1)
 paint((abs(x)<np.clip(17-.27*(h-46),2,16))&(y<6)&(h<98),'red',.6)
 paint((h>110-.57*abs(x))&(h<115-.57*abs(x))&(abs(x)>10)&(abs(x)<35)&(y<0),'red',-.2);end()
 for i,t in enumerate((0,1)):
  begin('Quill'+str(i),'Head',(0,19,66+46*t),(-35,35,0,111,37,176))
  f=(y-8)/(94 if not t else 78);r=28*(1-np.clip((f-.22)/.78,0,1)**1.8)+.7
  ctr=(68 if not t else 112)+(0 if not t else 8)*f+(13 if not t else 44)*sq(f)-12*f
  put((f>=0)&(f<=1)&(sq(x/r)+sq((h-ctr)/(.84*r))<1),'shade',-.5*t)
  paint((abs(x)<9)&(h<ctr)&(y>2),'red',.4);end()
 for s,k in sides:
  begin('Ear'+k,'Head',(s*35,-4,69),(-56,56,-24,20,44,90))
  hull([(46,s*51,.8,-4,-2),(58,s*43,8,-10,5),(76,s*37,15,-19,13),(86,s*35,8,-9,8)],'shade',2.4)
  paint((y<-3)&(h>53)&(s*x<48-.06*(h-54))&(s*x>47-.85*(h-53))&(h<77),'skin',.8);end()
  for j in (0,1):
   begin('SideQuill'+str(j)+k,'Head',(s*33,15,84+26*j),(-88,88,-8,99,35,186))
   f=(y+4)/(80-j*8);r=(22.5-1*j)*(1-np.clip((f-.25)/.75,0,1)**1.95)+.45
   ctr=(92+29*j)+(62+16*j)*f-(80-37*j)*sq(f)
   put((f>=0)&(f<=1)&(sq((x-s*(35+42*sq(f)))/r)+sq((h-ctr)/(r*1.05))<1),'shade',-.03-.3*j)
   paint((h<ctr)&(s*x>34)&(abs(s*x-37-42*sq(f))<9),'red',.5)
   end()
  begin('Eye'+k,'Head',(s*18,-43,112),(-43,43,-58,-10,83,140))
  X=s*x
  a=sq((X-20+.58*(h-116))/15.5)+sq((h-116)/17.8)
  yf=-54+.0117*sq(X)+.0035*sq(h-103);q=sq((y-yf-6)/6.8)
  put((X>0)&(a<1.17)&(q<1),'red')
  put((X>0)&(a<1.02)&(q<1),'ink')
  put((X>0)&(a<.92)&(q<1),'ivory',1.7)
  end()
  begin('Pupil'+k,'Eye'+k,(s*15,-54,120),(-23,23,-58,-37,99,132))
  ball(s*15,-54,120,4.7,3.5,8.1,'k',-.9)
  paint((abs(s*x-15)>2.2)|(h>123),'fire',-.2)
  paint((sq((s*x-15)/2.1)+sq((h-117)/2.7)<1)&(y<-51),'ivory',0,7);end()
 begin('Muzzle','Head',(0,-38,135),(-42,42,-60,-8,119,156))
 ball(0,-37,136,37,20.2,16,'skin',.4,2.35)
 paint((h<130), 'skin',.2)
 paint((x>8)&(x<28)&(abs(h-(141+.014*sq(x-12)))<1.3)&(y<-39),'ink',-3)
 paint((sq((x-24)/2)+sq((h-143)/1.8)<1)&(y<-38),'ink',-2);end()
 piece('Nose','Head',[(0,-54,130,5.1),(0,-65,127,3.8)],'k',-1)
 for s,k in sides:
  piece('UpperArm'+k,'Body',[(s*20,1,155,6.3),(s*36,0,181,6)],'shade')
  piece('LowerArm'+k,'UpperArm'+k,[(s*36,0,181,6),(s*47,-.8,217,6.5)],'shade')
  piece('UpperLeg'+k,'Hips',[(s*12,0,210,8.5),(s*18,0,258,7.3)],'shade',-.35)
  piece('LowerLeg'+k,'UpperLeg'+k,[(s*18,0,258,7.5),(s*26,1,314,8.5)],'shade')
  piece('ArmStripe'+k,'UpperArm'+k,[(s*28,-3,160,2.1),(s*40,-4,181,2.2)],'red')
  piece('WristStripe'+k,'LowerArm'+k,[(s*40,-4,181,2.2),(s*50,-5,215,2.1)],'red')
  piece('LegStripe'+k,'UpperLeg'+k,[(s*17,-5,213,2.4),(s*23,-5,258,2.4)],'red')
  piece('ShinStripe'+k,'LowerLeg'+k,[(s*23,-5,258,2.3),(s*32,-5,309,2.2)],'red')
  piece('ChestTuft'+k,'Body',[(s*19,-22,156,.8),(s*6,-24,166,8.3),(0,-26,177,5.5),(0,-24,187,.6)],'ivory',.45)
  piece('ChestFringe'+k,'Body',[(s*21,-23,167,.5),(s*6,-26,174,6.5)],'ivory',.9)
  for hand in (True,False):
   X0,H=(s*48,219) if hand else (s*26,308)
   begin(('Cuff' if hand else 'Sock')+k,('LowerArm' if hand else 'LowerLeg')+k,(X0,0,H),(-74,74,-24,24,H-17,H+18))
   ball(X0,0,H-5,14 if hand else 17,14 if hand else 17,11,'shade',-.3,3.6)
   paint((s*x>abs(X0)-9)&(s*x<abs(X0)+9)&(y<-6),'red',.3)
   paint((h<H-12),'k')
   end()
   begin(('InhibitorWrist' if hand else 'InhibitorAnkle')+k,('LowerArm' if hand else 'LowerLeg')+k,(X0,0,H+7),(-74,74,-24,24,H-2,H+18))
   ball(X0,0,H+7,15.8 if hand else 20,16 if hand else 20,5.5,'gold',1.1,2.5)
   paint((h>H+11)|(h<H+3.5),'gold',-.6);end()
  begin('Hand'+k,'LowerArm'+k,(s*49,0,224),(-80,80,-24,24,216,263))
  ball(s*54,0,242,13.5,14,18,'ivory',.5);end()
  fingers(s,k)
  hover(s,k)
def hover(s,k):
 X0=s*26;bot=375
 begin('Foot'+k,'LowerLeg'+k,(X0,0,328),(-81,81,-28,45,317,375))
 U=(x-X0)*s+.38*y;V=y-.26*s*(x-X0)
 e=abs(U/20)**2.5+abs((V-4)/23)**2.4+abs((h-342)/26)**2.5
 put(e<1,'k',.15)
 paint(h>345,'red',.2);paint((h>361),'k')
 end()
 begin('Toe'+k,'Foot'+k,(X0,-12,344),(-81,81,-76,28,318,377))
 U=(x-X0)*s+.38*y;V=y-.26*s*(x-X0)
 e=abs(U/22)**2.7+abs((V+33)/36)**2.35+abs((h-345+.36*(V+31))/22)**2.2
 put((e<1)&(h<375),'ivory',1.2);paint((U>14)&(V>-34),'k',-.15)
 paint((h>354-.15*(V+31))|(V<-59),'red',.3)
 paint((h>369)|(h>359-.39*(V+31)),'k')
 d=np.hypot(U,h-369)
 put((V<-55)&(V>-66)&(d<10)&(h<375),'gold',1.4)
 paint((V<-54)&(d<6),'ink',-1.7);end()
if tag=='shadow':shadow();deliver()
