"""Physical stage and blocking toolkit. World units are cm. Forward is -y, up is +z."""
import renderer as D
import os,sys,re,time,hashlib,subprocess,json,random
import numpy as np
from pathlib import Path
from functools import lru_cache,partial
from math import *
from PIL import Image
W,H=540,960
ink=0xff12152c;navy=0xff263461;plum=0xff582d53;red=0xffed3245;orange=0xffff6d20;gold=0xffffb932;sun=0xffffeb86;mint=0xff69f9bc;light=0xffaae8fc;cyan=0xff3edaff;white=0xfffff6e2;gray=0xff859abd;steel=0xff4b6392;deep=0xff111c39;green=0xff189773;wood=0xffac5633;blue=0xff235cb4
def C(x):return max(0,min(1,x))
def S(a,b):
 u=C((t-a)/(b-a));return u*u*(3-2*u)
def A(a,b,c,d):return S(a,b)-S(c,d)
def K(*pairs):
 for i in range(2,len(pairs),2):
  if t<pairs[i]:return pairs[i-1]+(pairs[i+1]-pairs[i-1])*S(pairs[i-2],pairs[i])
 return pairs[-1]
def tf(p=(0,0,0),r=(0,0,0),s=1):
 m=np.eye(4)
 if isinstance(r,(int,float)):r=(0,0,r)
 if any(r):m[:3,:3]=D.rot(r[1],r[0],r[2])
 m[:3,:3]*=s;m[:3,3]=p
 return m
def move(p=(0,0,0),r=(0,0,0),s=1):
 global parent
 parent=parent@tf(p,r,s)
class place:
 def __init__(self,p=(0,0,0),r=(0,0,0),s=1):self.args=(p,r,s)
 def __enter__(self):
  self.old=parent;move(*self.args)
 def __exit__(self,*_):
  global parent
  parent=self.old
def camera(target,span,yaw=0,el=7,focal=825,bg=0xff619dda,tilt=0):
 global frame,m,parent
 m=D.view(W,H,yaw+audit,el+(4 if audit else 0),tilt,span,target);m[2]*=H/span
 parent=np.eye(4);frame=D.Frame(W,H,S=1,bg=bg,focal=focal*H/960,depth_scale=1)
 frame.metres=span/(100*H)
def clouds(z):
 from atmosphere import sky
 sky(frame,m,z)
def push(geo,p=(0,0,0),r=0):
 frame.add(geo,m@parent@tf(p,r))
@lru_cache(2048)
def cube(dim,c):
 x,y,z=[q*.5 for q in dim]
 v=[(a,b,h)for h in [-z,z]for a,b in [(-x,-y),(x,-y),(x,y),(-x,y)]]
 f=[(0,3,2,1),(4,5,6,7)]+[(i,(i+1)%4,(i+1)%4+4,i+4)for i in range(4)]
 return D.geom(v,f,c)
def box(p,dim,c,r=0):push(cube(tuple(dim),c),p,r)
def P(p):return np.array(p,float)
def basis(a,b):
 a,b=P(a),P(b);v=b-a;l=sqrt(float(v@v))
 if l<.0001:return None,0
 z=v/l;q=1/sqrt(z[0]**2+z[1]**2) if abs(z[2])<.9999 else 0
 x=np.array([-z[1]*q,z[0]*q,0]) if q else P((1,0,0))
 y=np.cross(z,x)
 b=np.eye(4);b[:3,:3]=np.column_stack((x,y,z));b[:3,3]=a+.5*v
 return b,l
@lru_cache(8192)
def tubegeo(a,b,h,c,n):
 v=[(cos(i*tau/n)*r,sin(i*tau/n)*r,z)for z,r in [(-h/2,a),(h/2,b)]for i in range(n)]+[(0,0,-h/2),(0,0,h/2)]
 f=[]
 for i in range(n):
  j=(i+1)%n;f.extend([(i,j,j+n),(i,j+n,i+n),(2*n,j,i),(2*n+1,i+n,j+n)])
 return D.geom(v,f,c)
def tube(a,b,r,c,r2=None,n=12):
 mat,l=basis(a,b)
 if mat is not None:frame.add(tubegeo(r,r if r2 is None else r2,round(l,3),c,n),m@parent@mat)
def cyl(p,r,h,c,r2=None,n=18,rot=0):push(tubegeo(r,r if r2 is None else r2,h,c,n),p,rot)
def bar(a,b,w,h,c):
 mat,l=basis(a,b)
 if mat is not None:frame.add(cube((w,h,round(l,3)),c),m@parent@mat)
@lru_cache(1024)
def shape(rad,c,n,k):
 v=[];f=[]
 x,y,z=rad
 for i in range(k+1):
  a=pi*(i/k-.5)
  for j in range(n):
   b=tau*j/n;v.append((x*cos(a)*cos(b),y*cos(a)*sin(b),z*sin(a)))
   if i<k:
    u=i*n+j;q=i*n+(j+1)%n
    f.extend([(u,q,q+n),(u,q+n,u+n)])
 return D.geom(v,f,c,smooth=True)
def ball(p,r,c,rot=0,n=14):push(shape((r,r,r) if isinstance(r,(int,float)) else tuple(r),c,n,max(5,int(n*.65))),p,rot)
@lru_cache(512)
def ringmesh(R,r,c,n,k):
 v=[];f=[]
 for j in range(n):
  a=j*tau/n
  for i in range(k):
   b=i*tau/k;v.append(((R+r*cos(b))*cos(a),(R+r*cos(b))*sin(a),r*sin(b)))
   u=j*k+i;q=(j+1)%n*k+i
   f.append((u,q,(j+1)%n*k+(i+1)%k,j*k+(i+1)%k))
 return D.geom(v,f,c,smooth=True)
def ring(p,R,r,c,rot=0,n=28):push(ringmesh(R,r,c,n,8),p,rot)
# Actual solid rod glyphs for painted brass lettering. No painted image or texture used.
font={
'A':'00401/040/040','B':'000434433223100340302000','C':'431404001040','D':'00042443412000','E':'44040040/0222','F':'000444/0232','G':'4314040010404232','H':'0004/4004','I':'0444/2420/0040','J':'4440100102','K':'0400/0244/1240','L':'040040','M':'0004224440','N':'00044044','O':'100103143443413010','P':'000434433202','Q':'100103143443413010/2240','R':'000434433202/2240','S':'4414030232413000','T':'0444/2420','U':'040110304144','V':'042044','W':'0410223044','X':'0044/0440','Y':'042244/2220','Z':'04440040','0':'100103143443413010','1':'132420/1040','2':'03143443320040','3':'04344322413000','4':'040242/4440','5':'44040232413000','6':'44140301103041421202','7':'044410','8':'100103143443413010/0242','9':'4013431434023244','-':'0242','/':'0044','.':'1000','!':'2120/2422','?':'031434432221/2010','$':'4414030232413000/2420',':':'2324/2021'}
font.update(A='000314344340/0242',B='00043443322202/2242413000',C='441403011040',H='0004/4044/0242',P='000434434202',R='000434434202/2240',F='000444/0232',J='44411001',V='042044',O='100103143443413010')
@lru_cache(256)
def letters(text,h,c):
 vs=[];fs=[];w=h*.65;th=.13*h
 for j,ch in enumerate(text):
  for path in font.get(ch,'').split('/'):
   for k in range(0,len(path)-2,2):
    x,z,X,Z=map(int,path[k:k+4]);offset=j-(len(text)-1)*.5
    a=(offset*h*.92+w*(x/4-.5),0,h*(z/4-.5));b=(offset*h*.92+w*(X/4-.5),0,h*(Z/4-.5))
    mat,l=basis(a,b)
    if not l:continue
    start=len(vs)
    vs.extend([tuple(mat[:3,:3]@(xa,ya,za)+mat[:3,3]) for za in [-l/2-th*.36,l/2+th*.36] for xa,ya in [(-th/2,-th/2),(th/2,-th/2),(th/2,th/2),(-th/2,th/2)]])
    fs.extend([[start+i for i in q] for q in [(0,3,2,1),(4,5,6,7)]+[(i,(i+1)%4,(i+1)%4+4,i+4)for i in range(4)]])
 return D.geom(vs,fs,c)
def text(p,s,h,c=ink,r=0):push(letters(s,h,c),p,r)
@lru_cache(128)
def starform(n,R,r,w,c):
 v=[(cos(i*pi/n+pi/2)*(r if i%2 else R),j,sin(i*pi/n+pi/2)*(r if i%2 else R))for j in (-w/2,w/2)for i in range(2*n)]+[(0,-w,0),(0,w,0)]
 f=[];q=2*n
 for i in range(q):
  j=(i+1)%q
  f.extend([(i,j,2*q),(i+q,2*q+1,j+q),(i,q+i,j),(j,q+i,q+j)])
 return D.geom(v,f,c)
def star(p,r,c=gold,rot=0,n=5):push(starform(n,r,.51*r,.23*r,c),p,rot)
def arc(points,r,c):
 for u,v in zip(points,points[1:]):tube(u,v,r,c)
 for pt in points[1:-1]:ball(pt,r,c,n=8)
def shine(p,z=4):
 with place(p,(t*30,t*150,t*110)):
  for r in [(0,0,0),(90,0,0),(0,90,0)]:
   for j in [-1,1]:cyl((0,0,0),.23*z,2*z,sun,.01*z,5,r)

def actor(k,p,angle=0,L=0,R=0,bend=0,nod=0,look=0,tilt=0,run=0,scale=1,freeze=False,twist=0,extra={}):
 parts,fk=D.rig(k)
 if k.islower():
  a=0 if freeze else sin(t*4.7+angle/120)
  rot={'Body':(bend+2*a,tilt,twist),'Head':(nod+2*a,2*a,look),'Moustache':(4*a,0,0),'Goggles':(-a,0,0),'Tail':(0,11*a,0)}
  for side,sign,arm in [('.L',1,L),('.R',-1,R)]:
   if isinstance(arm,(list,tuple)):raise_,elbow,widen,wrist=arm
   else:raise_,elbow,widen,wrist=arm*.53,arm*.47+8,arm*.25,0
   walk=run*sign
   rot.update({'UpperArm'+side:(-raise_-a*2+walk*37,-sign*widen,0),'LowerArm'+side:(-elbow+a*1.6-abs(run)*30,-sign*widen*.24,0),'Hand'+side:(wrist,sign*4*a,0),'UpperLeg'+side:(-53*walk-abs(run)*16,-sign*4,0),'LowerLeg'+side:(max(-walk,0)*52,0,0),'Foot'+side:(11*walk,0,0),'Ear'+side:(4*a,0,0),'Coattail'+side:(abs(run)*17+a*2,0,0)})
  rot.update(extra)
 else:rot=extra
 bones={None:np.eye(4)}
 for name,par,off in fk:
  b=np.eye(4);b[:3,3]=off
  if name in rot:ax,ay,az=rot[name];b[:3,:3]=D.rot(ay,ax,az)
  bones[name]=bones[par]@b
 world=parent@tf(p,angle,scale)
 frame.draw(parts,bones,m@world)
 def get(pt,offset=(0,0,0)):return (world@bones[pt]@np.array([*offset,1]))[:3]
 return get
def drawframe(seconds,angle=0):
 global t,audit
 t=seconds;audit=angle
 movie()
 return frame.image()
Static={}
def bake(key,build):
 """Preserve depth and shadow maps of fixed meshes within the same locked camera setup."""
 key=(key,m.tobytes())
 global frame,t
 if key not in Static:
  Static.clear();clock=t;t=0.0
  try:build()
  finally:t=clock
  Static[key]=tuple(np.copy(getattr(frame,k)) for k in ['rgb','depth','nor','map'])
 else:
  for k,v in zip(['rgb','depth','nor','map'],Static[key]):getattr(frame,k)[:]=v
