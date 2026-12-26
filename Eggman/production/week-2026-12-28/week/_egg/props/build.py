"""Eggman / orbital control room. Design dimensions in centimetres, +Z up, -Y front.
Each prop is carved into physical horizontal sections. No UV coordinates or projected art.
"""
from pathlib import Path
import numpy as np, json, math
from scipy import ndimage as nd
from PIL import Image
from math import sin,cos,radians,pi,sqrt
path=Path('layers')
path.mkdir(exist_ok=True)
sw={
'jet':'050a18 091022 101933 192642 233857 324e71 46668d 7396aa',
'gun':'0b1025 121e39 1f3352 2b4863 41607b 5a7c92 83a9b8 b2d0d6',
'ice':'162137 27354f 476181 6889a3 91b3c3 bad5da dceded f7fffa',
'ivory':'372134 665161 98818a b7a5a1 d5c5b0 f5e5c9 fff6df fffff8',
'red':'310f27 57122a 85182e af1f30 d32c30 f34733 ff6d42 ffaa66',
'brass':'41202a 692d21 994723 c76b23 e99624 ffbf39 ffdf77 fff5bb',
'aqua':'071736 0c3657 095278 0a8399 11b6bb 27e1d4 7bf9e6 dffff2',
'flame':'490824 96142f ca1732 f62134 ff4336 ff8553 ffc484 fff6c2',
'blue':'100a3b 10206b 153ebb 0f64ef 298cff 57c1ff 9beaff f8ffff',
'page':'472536 75452f 986139 b27f4d d6ac65 f3cd89 ffe2a8 fff4ce',
'leather':'190f24 361628 4a1e2b 6b2a2a 883e2a 9e512f bf753d e09e5e',
'mint':'112234 174136 14734f 09aa71 26db72 79f983 bcfdb9 f9ffdf',
'glove':'39314a 645570 8a8199 b4abb2 d4cfc6 e8e4d7 fbf7e8 fffff7',
'rose':'370520 740b29 b10a2b e91532 ff3f50 ff7375 ffaea1 ffffee',
'violet':'220b44 4b1068 7813ac 9f21eb d452ff f18bff ffbfff fffbff',
'amber':'512119 944112 d87409 f5a811 ffce0a ffee57 ffff9f fffff1',
'white':'312757 504275 7b74a1 a9a7c8 c6c8f5 dddfff f2f7ff ffffff',
'cyan':'061e4d 005387 007dbc 00acf3 22dffc 61f5ff a6feff ffffff',
}
pal=[0];lut={}
for k,v in sw.items():
 lut[k]=len(pal);pal.extend(int(t,16) for t in v.split())
pal=np.array(pal,np.uint32)
meta={};nodes=[];groups=[]
def asset(key,title,density,p=(0,0,0),desc=''):
 global g,D,root
 D=density;g=key;root=key
 groups.append(dict(id=g,label=title,pivot=p,cell=D,desc=desc))
 nodes.append(dict(group=g,name=g,parent=None,pivot=list(p)))
def begin(label,bb,pivot=(0,0,0),parent=None):
 global x,y,z,l,r,o,B,A,F,title
 title=g+' / '+label
 par=root if parent is None else g+' / '+parent
 assert par in [n['name']for n in nodes],par
 assert title not in [n['name']for n in nodes]
 nodes.append(dict(name=title,group=g,parent=par,pivot=list(pivot),cell=D))
 t=np.array(bb).reshape(3,2)
 o=(np.floor(t[:,0]/D)-1).astype(int)
 l,r,h=(np.ceil(t[:,1]/D)+1).astype(int)-o
 z,y,x=np.ogrid[:h,:r,:l]
 x=(x.astype('f')+o[0].astype('f')+.5)*D
 y=(y.astype('f')+o[1].astype('f')+.5)*D
 z=(z.astype('f')+o[2].astype('f')+.5)*D
 B=np.zeros((h,r,l),'u1'); A=np.zeros_like(B,'f'); F=np.full_like(B,-1,'i1')
def put(m,c='jet',a=0,f=-1,paint=False):
 m=np.broadcast_to(m,B.shape)
 if paint:m=m&(B>0)
 B[m]=lut[c]
 A[m]=a if np.isscalar(a) else np.broadcast_to(a,B.shape)[m]
 F[m]=f if np.isscalar(f) else np.broadcast_to(f,B.shape)[m]
def paint(m,c,a=0,f=-1):put(m,c,a,f,True)
def cut(m):B[np.broadcast_to(m,B.shape)]=0
def hyp(a,b):return np.sqrt(a*a+b*b)
def mix(u,*p):return np.interp(u,p[::2],p[1::2]).astype('f')
def circ(x,y,r):return x*x+y*y<=r*r
def box(a,b,c,A,B,C,d=0):
 if not d:return (abs(a)<=A)&(abs(b)<=B)&(abs(c)<=C)
 return np.maximum(abs(a)-A+d,0)**2+np.maximum(abs(b)-B+d,0)**2+np.maximum(abs(c)-C+d,0)**2<=d*d
def ell(X,Y,Z,a,b,c):return ((x-X)/a)**2+((y-Y)/b)**2+((z-Z)/c)**2<=1
def rect(X,Y,Z,a,b,c,r=0):return box(x-X,y-Y,z-Z,a,b,c,r)
def line(P,Q,a,b=None):
 if b==None:b=a
 u,v,w=np.subtract(Q,P)
 t=np.clip(((x-P[0])*u+(y-P[1])*v+(z-P[2])*w)/max(.001,u*u+v*v+w*w),0,1)
 return (x-P[0]-u*t)**2+(y-P[1]-v*t)**2+(z-P[2]-w*t)**2<=(a+(b-a)*t)**2
def wire(pts,a,c,*args):
 for p,q in zip(pts,pts[1:]):put(line(p,q,a),c,*args)
def lathe(h,t,*p):return (t>=p[0])&(t<p[-2])&(h<=mix(t,*p))
def band(u,a,b):return (u>=a)&(u<b)
def octa(x,y):return np.maximum((abs(x)+abs(y))*.70710678,np.maximum(abs(x),abs(y)))
def end():
 assert B.max(),title
 # Accumulate normal and occlusion cues in 3D, prior to writing the strips.
 on=B>0;v=nd.gaussian_filter(on.astype('f'),1.02)
 dz,dy,dx=np.gradient(v)
 fac=1/np.sqrt(dx*dx+dy*dy+dz*dz+.00001)
 dx*=-fac;dy*=-fac;dz*=-fac
 light=-.46*dx-.54*dy+.72*dz
 rim=np.clip(.86*dx+.35*dy+.36*dz,0,1)**5
 lvl=np.clip(np.rint(3.18+light*2.55+rim*3.38+A-2.8*np.maximum(0,v-.71)),0,7)
 col=np.where(on,B+np.where(F>=0,F,lvl),0).astype('u1')
 sl=nd.find_objects(on.astype('u1'))[0]
 col=col[sl]
 offset=o+np.array([s.start for s in sl[::-1]])
 obj=nodes[-1]
 # The same 35 cm grip envelope fits the enlarged glove on each instrument.
 if g in ('R','Q','W'):
  if obj['parent']==g:
   mid=-offset[2]
   col=np.concatenate((col[:mid],col[mid-6:mid+6],col[mid-6:mid+6],col[mid:]))
   offset[2]-=12
   if g=='Q':col=np.concatenate((col[:mid+12],col[mid:mid+12],col[mid+12:]))
  else:
   offset[2]+=24 if g=='Q' else 12
   obj['pivot'][2]+=12 if g=='Q' else 6
 z0,q,w=col.shape
 obj.update(origin=offset.tolist(),size=[w,q,z0],count=int(np.count_nonzero(col)),strip=title.replace(' / ','-').replace(' ','_')+'.png')
 tile=col.transpose(1,0,2).reshape(q,w*z0)
 rgb=pal[tile]
 rgba=np.stack([rgb>>16,(rgb>>8)&255,rgb&255,255*(tile>0)],-1).astype('u1')
 Image.fromarray(rgba).save(path/obj['strip'])
def save():
 (path/'model.json').write_text(json.dumps(dict(unit=.01,palette=pal.tolist(),nodes=nodes,groups=groups),indent=1,default=lambda x:float(x)))
 print(len(groups),'assets',len(nodes)-len(groups),'pieces',sum(n.get('count',0) for n in nodes),'cells',flush=True)
def insignia(X,Z,scale,S):
 # Eggman's goggles, nose and sweeping moustache inlaid into the hull.
 u=abs(x-X)/scale;v=(z-Z)/scale
 paint(S&(((u-4)**2+(v-3.1)**2<=13.1)|((u<2)&(v>3)&(v<4.5))),'jet',f=0)
 paint(S&((u-4)**2+(v-3.1)**2<=6.15),'ivory',f=6)
 paint(S&(u<13)&(v>=mix(u,0,-.7,4,-4.7,10,-3.8,13,-5.1))&(v<=mix(u,0,.4,3,0,7,2,8.8,.9,13,.5)),'jet',f=0)
 paint(S&((u/2.3)**2+(v/2.2)**2<1),'red',f=6)
def emeralds():
 for i,(color,c) in enumerate([('Ruby','rose'),('Sapphire','blue'),('Emerald','mint'),('Sun','amber'),('Frost','cyan'),('Amethyst','violet'),('Silver','white')]):
  asset('E'+str(i+1),color,.5,(0,0,12),'Octagonal cut')
  begin('Facet',(-18,18,-18,18,-1,27),(0,0,12))
  # Eight principal cuts and interlocking triangular crown, star and pavilion facets.
  r=octa(x,y)
  a=np.arctan2(y,x)
  m=np.cos(pi/8)
  k=np.cos((a%(pi/4))-pi/8)
  t=(a+pi/8)%(pi/4)/(pi/4)
  seg=np.floor((a+pi/8)/(pi/4)).astype(int)%8
  h=mix(z,0,.65,14.7,16,16.3,16,24,9.7)
  corner=np.minimum(t,1-t)*2
  rho=h-1.5*np.maximum(0,1-corner*3)*np.maximum(0,1-abs(z-21)/4)
  put((z>0)&(z<24)&(r<=rho),c)
  lv=np.array([2,1,4,2,4,3,1,4])[seg]
  pv=np.array([4,2,3,5,1,5,4,2])[seg]
  paint(z<15,c,f=np.where(corner<z/15,lv,pv))
  paint((z<15)&(corner<.095)&(z>3),c,f=5)
  paint(band(z,15,16.5),c,f=1)
  paint(band(z,16.5,17.5),c,f=6)
  paint(z>=17.5,c,f=np.where(abs(t-.5)*2<(24-z)/7,np.clip(lv+2,3,6),np.clip(pv+1,1,6)))
  paint((z>=23.5)&(r<9.7),c,f=4)
  paint((z>=23.5)&(x+y<-4),c,f=6)
  paint((z>19)&(x+y<-15)&(x>-11)&(x<-6),c,f=7)
  paint((z>23)&(r<9.7)&(x+y<-8.9),c,f=7)
  end()
def journal():
 asset('J','Gerald’s diary',.5,(0,0,0),'Opening cover and loose page')
 begin('Binding',(-20,20,-7,7,0,48))
 put(rect(0,3.5,23,17,1.45,23,1.25),'leather',-.52)
 put(rect(-15,0,23,2.8,5,23,2.15),'leather')
 put(rect(.25,.35,23,15.5,3.15,21.7,1.3),'page')
 paint((x>14.6)&(np.floor((y+.6)*2)%4==1),'page',-1.15)
 paint((abs(z-23)>21)&(y<3.4)&(x>-13)&(np.floor((y+.6)*2)%3==0),'page',-.62)
 for pos in [3.5,7,38.5,42]:
  put(rect(-15,.1,pos,3.25,5.5,.85,.6),'brass')
 put(rect(7,-1,2,2.1,.65,5,.45),'red')
 cut((z< -1+abs(x-7))&(abs(x-7)<2.1)&(y<-1))
 def notes(a):
  paint(a&(abs(x)<13.4)&(abs(z-23)<19.8),'page',f=6)
  for j in range(4):
   paint(a&(abs(z-6-j*2.4)<.41)&(abs(x+1)<(12 if j!=3 else 8)),'leather',f=4)
  rad=hyp(x-.5,z-27)
  paint(a&((abs(rad-8)<.6)|(abs(rad-10)<.4)|(abs(x+.23*(z-27))<.36)&(rad<14)),'leather',f=3)
  paint(a&(abs(z-27-.22*x)<1.5)&(abs(x)<13.5),'leather',f=4)
  paint(a&(abs(z-27-.22*x)<.55)&(abs(x)<12.5),'page',f=6)
 notes((y<-1.9)&(x>-12.25))
 end()
 begin('Cover',(-19,19,-8,0,0,47),(-14,-4,23),'Binding')
 put(rect(1,-4.25,23,16.1,1.48,23,1.1),'leather')
 u=abs(x-1);w=abs(z-23)
 paint((y<-4.5)&((abs(u-13)<.46)&(w<20)|(abs(w-20)<.4)&(u<13.5)),'brass')
 paint((y<-4.5)&((abs(u-11.8)<.25)&(w<18.7)|(abs(w-18.6)<.28)&(u<12)),'page',-.4)
 put((u+w>32)&(u<16.4)&(w<23)&(y<-4.5)&(y>-6.4),'brass')
 r=hyp(x-1,z-25)
 put((abs(r-8.8)<.6)&(y<-5)&(y>-6.3),'brass')
 put(((abs(x-1)<.8)&(abs(z-25)<13)|(abs(x-1)<10)&(abs(z-25-.38*(x-1))<1))&band(y,-6.6,-5),'brass')
 put(ell(1,-5.7,25,4,1.3,4),'brass')
 put(ell(1,-6.1,25,2.8,1.25,2.8),'cyan')
 paint((z<12)&(z>8)&(u<6.7)&(y<-4.6),'brass')
 for i in range(3):paint((z<11.2)&(z>8.9)&(abs(x-1+(i-1)*2.4)<.7)&(y<-5),'leather')
 end()
 begin('Leaf',(-15,17,-4,0,1,46),(-13,-2.8,23),'Binding')
 put(rect(1,-2.9,23,14.4,.36,21,.34),'page',.75)
 notes(y<-2.9)
 for j in range(14):
  paint((abs(z-6-j*2.42)<.34)&(y>-2.95)&(abs(x-1)<(12 if j%3!=2 else 8)),'leather',f=4)
 end()
def controls():
 asset('R','Override remote',.5,(0,0,0),'Spring plunger and telescoping antenna')
 begin('Handset',(-16,16,-14,14,-23,35))
 r=hyp(x,y)
 put(lathe(r,z,-20,5,-18,7.5,-15,7.5,-13,5.8,12,5.8,15,9,18,10),'jet')
 paint((z<12)&(z>-14)&(z%3<1),'gun')
 paint((z<=-15)|(z>11),'brass')
 put(rect(0,0,23,13,9,10,5),'red')
 paint((abs(z-24)<1)|(abs(z-26)<1),'ivory')
 put(rect(0,-8,23,9,2,6,2),'jet')
 for j in range(4):
  put(rect((j-1.5)*3.8,-10,23,1.18,.7,3.3,.6),'aqua'if j<3 else 'flame',f=6)
 for u in [-1,1]:
  put(rect(10*u,0,31.8,1.85,6,3.8,1.55),'gun')
  put((abs(x-12*u)<1.5)&(hyp(y,z-25)<3),'brass')
 put((hyp(x+1.5,y)<8)&band(z,31,35),'jet')
 put((hyp(x+1.5,y)<7.7)&band(z,34,35.5),'brass')
 end()
 begin('Button',(-10,7,-10,10,32,44),(-1.5,0,34),'Handset')
 put(lathe(hyp(x+1.5,y),z,33,6.2,38,6.2,40,5,41,2),'flame',.75)
 paint((z>39)&(x<-3),'ivory',f=6)
 end()
 begin('Antenna',(4,15,-1,12,24,62),(8,5,30),'Handset')
 put(lathe(hyp(x-9,y-5),z,26,2,39,2,40,1.25,49,1.25,50,.8,57,.8),'ice')
 paint((z%10<2)|(z<36),'jet')
 put(ell(9,5,56,2.45,2.45,2.45),'flame',.96)
 end()
 asset('W','Service wrench',.5,(0,0,0),'Insulated grip and sliding jaw')
 begin('Handle',(-20,20,-11,11,-32,66))
 put(lathe(hyp(x,y),z,-19,4,-17,7,-14,7,-12,5.8,12,5.8,13,7,17,7,18,5),'red')
 paint((z>-12)&(z<11)&(z%3<1),'leather')
 paint((z>12)|(z<-13),'jet')
 put(rect(0,0,28,5,3.3,11,2),'ice')
 put(rect(0,0,-21,4,3,4,2),'gun')
 put((hyp(x,z+25)<6)&(abs(y)<3),'ice')
 cut(hyp(x,z+25)<2.9)
 put(rect(0,0,41,15.8,5.2,7,3),'gun')
 put(rect(-12,0,49,4,5.25,13,2),'ice')
 put(rect(-9,0,59,5,5,3.3,1.4),'ice')
 cut((x<-10)&(z-x>74))
 put(rect(0,0,40,8,5.6,4,.8),'jet')
 put(band(x,-6.5,6.5)&(hyp(y+3,z-40)<3.7),'brass')
 paint((y<-5)&(abs(x)<7)&(band(z,36,44))&(x%2<.7),'leather')
 paint((abs(y)>3)&(z>53)&(z%1.8<.6)&(x>-7),'gun')
 end()
 begin('Sliding jaw',(-10,19,-7,7,42,62),(10,0,45),'Handle')
 put(rect(11,0,52,5,4.8,8.8,1.4)|rect(0,0,46.6,11,3.6,3,1),'ice')
 cut((x>7)&(x+z>72))
 paint((x<8)&(z>51)&(z%2<.7),'gun')
 end()
 asset('Q','Signal tracker',.5,(0,0,0),'Sweeping dial and folding aerial')
 begin('Case',(-18,18,-13,13,-23,43))
 put(lathe(hyp(x,y),z,-21,6,-20,7,-17,7,-14,5.8,12,5.8,14,9,16,9),'jet')
 paint((z>-14)&(z<12)&(z%3<1),'gun')
 paint((z<-17)|(z>11),'brass')
 r=hyp(x,z-23)
 put(lathe(r,-y,-11,5,-8,11,-6,15,-3,16,7,16,10,14),'brass')
 paint((y<1)&(z>11),'red')
 put((r<14.8)&band(-y,9,11),'jet')
 put((r<13)&band(-y,10,11.5),'aqua',f=1)
 paint((y<-11)&((abs(x)<.34)|(abs(z-23)<.3)|(r%4<.62)),'aqua',f=3)
 paint((y<-11)&((hyp(x+5,z-27)<1.65)|(hyp(x-7,z-19)<.9)),'mint',f=6)
 put(rect(11,0,33,4,5,4,2),'gun')
 end()
 begin('Sweep',(-1,13,-14,-9,21,38),(0,-11.6,23),'Case')
 put(line((0,-12,23),(7,-12,32),.54),'mint',f=6)
 put(ell(0,-12,23,1.65,1.1,1.65),'aqua',f=6)
 end()
 begin('Whip',(5,26,-6,6,28,62),(11,0,33),'Case')
 put(line((11,0,33),(21,0,56),1.2),'ice')
 put(line((11,0,33),(15,0,42),2.3),'jet')
 put(ell(21,0,56,3,3,3),'red')
 end()
def beacon():
 asset('B','Alarm beacon',1,(0,0,0),'Revolving flashes')
 begin('Plinth',(-27,27,-27,27,0,15))
 r=hyp(x,y)
 put(lathe(r,z,0,24,3,25,6,25,8,22,11,21,13,20),'gun')
 paint((z<2)|(band(z,6.5,8)),'jet')
 paint(band(z,3,6)&(np.sin(10*np.arctan2(y,x)+.29*z)>0),'brass')
 put((r<20)&band(z,11,14),'brass')
 for a in range(4):
  put(ell(21*cos(a*pi/2),21*sin(a*pi/2),8,2.3,2.3,2),'ice')
 end()
 begin('Rotator',(-22,22,-22,22,12,43),(0,0,13),'Plinth')
 put(lathe(hyp(x,y),z,12,18,15,18,33,17,37,15,40,11,41,8),'rose',-.85)
 v=abs(x)+abs(y)*.11
 paint((abs(x)<10)&(abs(z-26)<10),'flame',f=5)
 paint((v<7)&(abs(z-26)<8),'flame',f=7)
 paint((x<-11)&(x>-15)&band(z,21,35),'rose',f=6)
 paint((z>37)&(x<-3)&(y<-3),'rose',f=6)
 paint((z>40)&(x>2),'rose',f=4)
 end()
def utility():
 asset('C','Transit case',1,(0,0,0),'Hinged lid, captive latches and carry bar')
 begin('Trunk',(-59,59,-43,43,0,68))
 u=abs(x);v=abs(y)
 put(rect(0,0,32,54,36,30,6),'gun')
 paint((u<49)&(v<32)&(z>5),'jet')
 for s in [-1,1]:
  put(rect(46*s,0,32,7,38,30,3),'jet')
  put(rect(46*s,0,31,3,39,30,1),'gun')
  for t in [-1,1]:
   put(rect(47*s,30*t,7,9,9,7,3),'ice')
   put(rect(48*s,32*t,51,9,8,11,3),'ice')
   put(rect(47*s,32*t,53,6,9,3,1),'brass')
 put((v<37)&(u<54)&band(z,57,62),'jet')
 put(rect(0,-36,32,26,2,16,2),'red')
 insignia(0,32,1.63,y<-37)
 paint((u>28)&(u<39)&(v>=35)&(z%7<3)&(band(z,17,43)),'jet')
 paint((u>52)&(v<22)&(z%6<2)&(band(z,16,49)),'jet')
 put(rect(0,0,58,53,37,3,2),'gun')
 cut((u<45)&(v<29)&(z>12))
 paint((u<=46)&(v<33)&(z>11)&(z<59),'jet')
 put(rect(0,0,12,46,30,6,1),'jet')
 for k in (-22,15):put(rect(k,0,29,2,30,16,1),'gun')
 end()
 begin('Lid',(-59,59,-43,43,59,80),(0,37,62),'Trunk')
 put(rect(0,0,69,55,37,7,4),'red')
 put(rect(0,0,71,41,32,6,2),'red')
 paint((u<34)&(u>27)&(z>73),'ivory')
 paint(z<64,'jet')
 for s in [-1,1]:
  put(rect(46*s,0,69,9,38,8,3),'gun')
  for t in [-1,1]:put(rect(47*s,31*t,69,10,9,7,2),'ice')
  put(band(x*s,18,36)&(hyp(y-36,z-63)<4),'gun')
 end()
 for s,side in [(-1,'R'),(1,'L')]:
  begin('Latch.'+side,(-47,47,-45,-32,46,74),(34*s,-38,51),'Trunk')
  put(rect(34*s,-38,59,4,3.5,11,2),'brass')
  put(rect(34*s,-41,60,2.5,2,5,1),'jet')
  end()
 begin('Handle',(-22,22,-12,12,75,95),(0,0,77),'Lid')
 wire([(-17,0,76),(-17,0,86),(-13,0,90),(13,0,90),(17,0,86),(17,0,76)],2.8,'jet')
 paint(abs(x)>14,'ice')
 end()
def socket(i):
 a=-pi/2+i*2*pi/7
 return np.array([round(76*cos(a)),round(76*sin(a)),125])
def dais():
 asset('D','Emerald array',1.5,(0,0,0),'Seven independent lifters, split ring and ignition spindle')
 begin('Armature',(-116,116,-116,116,0,122))
 r=hyp(x,y);t=np.arctan2(y,x)
 put(lathe(r,z,0,95,5,103,12,103,17,96,22,92,24,78,33,78,38,75,80,75,84,89,92,109,98,111,103,111,112,100,115,99),'gun')
 paint((band(z,11,17)|band(z,21,27)|band(z,33,81)|band(z,95,100)),'jet')
 paint(band(z,6,10)&(np.cos(t*38+z*.17)>.08),'brass')
 paint(band(z,38,77)&(np.cos(t*48)>.1),'gun')
 paint(band(z,46,71)&(np.cos(t*48)>.3),'aqua',f=4)
 paint(band(z,95,98)&(np.cos(t*21)>-.74),'aqua',f=5)
 paint(band(z,102,113)&(np.sin(t*14)>.07),'ice')
 paint((z>112)&band(r,51,94),'jet')
 paint((z>114)&band(r,54,93)&(np.cos(7*t+.32)>.0),'gun')
 for R in [46,54,93]:
  put((abs(r-R)<1.7)&band(z,113,117),'aqua',f=5)
 # Veined power struts, cable ports and regularly spaced lift wells.
 for i in range(7):
  a=-pi/2+(i+.5)*2*pi/7
  v=x*cos(a)+y*sin(a);u=y*cos(a)-x*sin(a)
  put(box(u,v-77,z-56,12,11,36,4),'red')
  put(box(u,v-88,z-52,8,3,27,2),'gun')
  put(box(u,v-91,z-54,4,2,15,1),'brass')
  put(box(u,v-93,z-54,1.8,2,10,1),'jet')
  put(box(u,v-83,z-115,4,15,3,2),'brass')
  put(box(u,v-103,z-104,5,7,5,2),'red')
  X,Y,_=socket(i)
  rr=hyp(x-X,y-Y)
  put(lathe(rr,z,112,20,117,20,119,18),'ice')
  cut((rr<16.5)&(z>98))
 cut((r<39)&(z>89))
 end()
 begin('Flux rotor',(-44,44,-44,44,86,126),(0,0,100),'Armature')
 r=hyp(x,y);t=np.arctan2(y,x)
 put(lathe(r,z,87,36,111,36,117,34,121,30),'jet')
 paint((r<30)&(z>116),'aqua',f=2)
 for R in [8,17,25,33]:put((abs(r-R)<1.7)&band(z,115,122)&(np.cos(t*3+R)>.0),'cyan',f=5)
 put(ell(0,0,120,9,9,5),'aqua',f=6)
 end()
 for i in range(7):
  X,Y,_=socket(i).tolist()
  begin('Socket '+str(i+1),(X-19,X+19,Y-19,Y+19,96,139),(X,Y,117),'Armature')
  u=x-X;v=y-Y;r=hyp(u,v);t=np.arctan2(v,u)
  put(lathe(r,z,98,13,116,13,123,16.2,126,16.2,128,14),'gun')
  paint(band(z,120,123),'brass')
  paint(band(z,124,126),'jet')
  cut((z>=122)&(r<11))
  paint((z>=120)&(r<10),'aqua',f=5)
  put((r<5.5)&band(z,119,126),'aqua',f=6)
  put(band(r,11,16)&band(z,126,136)&(np.cos(t*3)>0.55),'brass')
  end()
def console():
 asset('T','Orbital terminal',1.5,(0,0,0),'Tracking display, keyboard and flight lever')
 begin('Pedestal',(-106,106,-68,68,0,137))
 u=abs(x)
 put(rect(0,2,8,90,50,8,7),'gun')
 put(rect(0,6,18,83,44,7,5),'jet')
 put(box(x,y-7,z-65,mix(z,20,74,35,70,79,57,110,80),38,46,6),'gun')
 paint((z<97)&(z>32)&(u<42)&(y<-24),'jet')
 paint((z<92)&(z>36)&(u<34)&(y<-24)&(z%8.8<3.3),'gun')
 for s in [-1,1]:
  put(line((s*62,-25,24),(s*52,-25,100),6.4),'red')
  put(line((s*79,5,11),(s*59,7,81),6),'ice')
 put(rect(0,-3,110,99,57,12,8),'gun')
 put(rect(0,-4,120,100,59,9,7),'ice')
 paint((z<115)&(z>107),'jet')
 paint(band(z,108,111)&(y<-50)&(u<73),'aqua',f=5)
 put(rect(0,1,128,87,47,4,3),'jet')
 for s in [-1,1]:
  put(rect(93*s,-6,126,7,48,7,5),'red')
  paint((x*s>87)&band(y,-21,-11)&(z>120),'ivory')
 end()
 begin('Keyboard',(-86,89,-52,4,123,145),(0,-24,127),'Pedestal')
 put(rect(-4,-26,132,79,20,4,3),'gun')
 put(rect(-8,-26,135,48,17,3,2),'jet')
 for j in range(4):
  for k in range(11):
   if j==0 and 3<=k<=7:continue
   put(rect(-47+7.8*k,-37+j*7,138,3.1,2.7,2,1.2),('brass'if k==10 else 'ice' if j!=3 else 'gun'))
 put(rect(-8,-37,138,18,2.7,2,1),'ice')
 for j in range(4):
  for i in range(2):
   put(rect(-73+9*i,-37+j*7.6,136,3,2.8,4,1),['aqua','flame','brass','ice'][(j+i)%4],.7)
 put(rect(58,-25,136,12,19,4,2),'jet')
 put(rect(58,-25,140,4,16,1,1),'gun')
 end()
 begin('Throttle',(43,73,-37,-17,133,172),(58,-26,138),'Keyboard')
 put(rect(58,-26,150,2.6,3,15,2),'ice')
 put(band(x,45,71)&(hyp(z-164,y+26)<5.7),'red')
 paint((x<49)|(x>67),'brass')
 end()
 begin('Cabinet',(-99,99,-26,69,127,251),(0,22,129),'Pedestal')
 put(rect(0,27,183,78,37,49,16),'gun')
 put(rect(0,18,189,90,31,54,13),'ice')
 u=abs(x);v=abs(z-189)
 paint((y>22)&(y<28),'jet')
 paint((u>72)&(z>165)&(z<213)&(z%7<3)&(y>4)&(y<32),'gun',-1)
 put(rect(0,-8,189,85,9,49,8),'gun')
 put(rect(-9,-13,190,70,6,43,6),'jet')
 put(rect(-9,-13,190,66,6.5,39,6),'aqua',-2)
 put(rect(73,-17,191,10,3,39,3),'jet')
 for j in [0,1]:
  put((hyp(x-73,z-218+20*j)<7.6)&band(y,-24,-19),'ice' if j==0 else 'brass')
  paint((y<-22)&(abs(x-73)<.9)&(abs(z-218+20*j)<5),'jet')
 for j in range(5):put(rect(73,-20,156+j*5,6,1.8,1),'flame' if j<2 else 'aqua',f=5)
 put(rect(0,11,240,35,12,6,4),'red')
 for s in [-1,1]:
  put(rect(s*86,5,211,5,19,19,5),'red')
  paint((x*s>84)&(abs(z-212)<4),'ivory')
 # Service door at the rear
 put(rect(0,62,182,62,4,35,3),'jet')
 paint((y>63)&(abs(x)<53)&(abs(z-182)<27)&(z%6<3),'gun')
 end()
 begin('Vector CRT',(-76,59,-27,-14,151,231),(-9,-17,190),'Cabinet')
 u=x+9;v=z-190
 put(box(u,y+20,v,64,5,37,3)&(y>-24+.0007*u*u+.00095*v*v),'aqua',f=1)
 paint((v%10<1.5)|(u%10<1.6),'aqua',f=2)
 r=hyp(u+22,v);a=np.arctan2(v,u+22)
 paint((r<30)&(r%9.5<1.8),'aqua',f=4)
 paint((r<28)&(r>14)&(a>.25)&(a<.77),'aqua',f=3)
 paint((r<30)&(r>4)&(abs(a-.73)<.069),'aqua',f=7)
 paint((hyp(u+21,v)<3)|(hyp(u+10,v-14)<3.25),'amber',f=6)
 paint((u>10)&(u<60)&(v>6)&(v<27),'jet',f=1)
 # Physical dot-matrix countdown etched into the stepped face.
 glyphs={'3':['111','001','111','001','111'],'0':['111','101','101','101','111'],':':['0','1','0','1','0']}
 for i,c in enumerate('30:00'):
  for j,row in enumerate(glyphs[c]):
   for k,l in enumerate(row):
    if l=='1':paint(band(u,12+[0,10.5,21,25.5,36][i]+3*k,15+[0,10.5,21,25.5,36][i]+3*k)&band(z,211-3*j,214-3*j),'flame',f=6)
 paint((u>15)&(u<53)&(abs(v+6-4*np.sin(u*.45))<1.3),'mint',f=6)
 for j in range(4):
  paint((u>15)&(u<55-6*j)&(abs(v+15+4*j)<1.2),'cyan',f=5)
 end()
def generator():
 asset('P','Plasma condenser',1.5,(0,0,0),'Pump block with removable cell and pressure gauge')
 begin('Pressure vessel',(-85,85,-69,74,0,269))
 r=hyp(x,y);t=np.arctan2(y,x)
 put(lathe(r,z,0,54,6,60,16,60,21,54,24,54,26,48,54,48,64,55,70,55,73,46,84,46,90,39,222,39,231,46,242,44,250,29,257,18),'gun')
 paint((band(z,30,55)|band(z,63,68)|band(z,72,87)|band(z,217,225)),'jet')
 paint(band(z,32,50)&(np.cos(t*24)>.1),'ice')
 paint((band(z,21,27)|band(z,58,64)|band(z,225,232)|band(z,11,17)),'brass')
 paint(band(z,11,17)&(np.cos(t*20+z*.18)>.1),'jet')
 paint(band(z,92,214),'aqua',f=3)
 for j in [0,1,2]:
  paint(band(z,91,217)&(np.abs(np.sin(t*3+z*.090+j*.07))<.2),'aqua',f=6)
 paint(band(z,91,217)&(np.cos(t*4)>0.93),'cyan',f=5)
 for a in [pi/4+j*pi/2 for j in range(4)]:
  u=x*cos(a)+y*sin(a);v=-x*sin(a)+y*cos(a)
  put(box(u-40,v,z-153,8,7,78,4),'gun')
  put(box(u-47,v,z-157,3,4,60,2),'ice')
 for h in (82,127,183,217):
  put((r<47)&band(z,h-3,h+3),'jet')
  paint((r>45)&(abs(z-h)<1.52),'ice')
 put(rect(0,0,244,31,32,13,6),'red')
 paint((abs(x)<7)&(z>245),'ivory')
 put(rect(0,4,260,22,18,7,4),'gun')
 for s in [-1,1]:
  wire([(s*27,7,244),(s*54,7,244),(s*66,7,229),(s*66,7,89),(s*52,7,66),(s*34,7,66)],8,'brass')
  for h in (106,143,210):
   put(circ(x-s*66,y-7,10.6)&band(z,h-5,h+5),'jet')
   paint(circ(x-s*66,y-7,11)&band(z,h-2,h+2),'ice')
 d=hyp(x,z-67)
 put((d<20)&band(y,-60,-39),'jet')
 put((d<17)&band(y,-62,-57),'brass')
 put((d<14.4)&band(y,-64,-61),'ivory')
 paint((d>10)&(y<-62)&(np.cos(14*np.arctan2(z-67,x))>0)&(z>60),'jet')
 for h in [33,48]:put((hyp(x,z-h)<6)&band(-y,42,58),'jet')
 end()
 begin('Gauge needle',(-15,15,-69,-60,55,83),(0,-64,67),'Pressure vessel')
 put(line((0,-65,67),(-8,-65,75),1.65),'red')
 put(ell(0,-65,67,3.4,2.8,3.4),'jet')
 end()
def lead():
 asset('L','Power umbilical',1.5,(0,0,0),'Paired flexible lines with quick release collars')
 pts=[(-110,0,18),(-105,0,9),(-83,-11,8),(-66,-30,8),(-41,-47,8),(-16,-47,8),(17,-25,8),(39,8,8),(65,26,8),(92,24,8),(107,12,8),(110,0,18)]
 from scipy.interpolate import CubicSpline
 p=CubicSpline(np.arange(len(pts)),pts)(np.linspace(0,len(pts)-1,36))
 p[:,2]=np.maximum(p[:,2],7)
 for i,s in enumerate([-1,1]):
  begin(['Return','Live'][i],(-130,130,-66,51,0,38),(0,0,0))
  wire([(a,b+s*6,h) for a,b,h in p],5.9,['jet','red'][i])
  paint((x>64)&(x<74)|(x>-36)&(x<-26),'jet')
  paint((x>67)&(x<71)|(x>-33)&(x<-29),'ice')
  end()
 for s in [-1,1]:
  begin('Coupler '+str(s),(-140,140,-20,20,0,38),(110*s,0,18))
  r=hyp(y,z-18)
  put(lathe(r,x*s,101,13,106,16,116,16,120,13,135,13),'gun')
  paint(band(x*s,108,115),'brass')
  paint(band(x*s,124,130),'aqua',f=5)
  cut((r<8)&(x*s>130))
  end()
def cannon():
 asset('A','Orbital cannon',2,(0,0,0),'Traverse, elevation and barrel recoil')
 begin('Turret foot',(-98,98,-98,98,0,71))
 r=octa(x,y);t=np.arctan2(y,x)
 put(lathe(r,z,0,82,6,86,14,86,20,76,22,68,34,68,37,62,40,56),'gun')
 paint((band(z,14,22)|band(z,24,32)),'jet')
 paint(band(z,7,14)&(np.sin(t*28+.15*z)>-.14),'brass')
 paint(band(z,25,30)&(np.cos(t*22)>-.45),'cyan',f=5)
 end()
 begin('Traverse',(-95,95,-85,85,36,170),(0,0,38),'Turret foot')
 r=hyp(x,y)
 put(lathe(r,z,37,55,45,75,58,75,65,65),'red')
 paint((abs(x)<15)&(z>47),'ivory')
 for s in [-1,1]:
  u=x*s
  put(box(u-58,y,z-93,14,mix(z,43,58,66,54,114,36,137,30),46,8),'gun')
  put(box(u-69,y,z-87,6,20,34,4),'red')
  put(band(u,42,78)&circ(y,z-132,35),'red')
  put(band(u,77,83)&circ(y,z-132,27),'jet')
  put(band(u,80,86)&circ(y,z-132,20),'brass')
  put(band(u,85,89)&circ(y,z-132,13),'gun')
  put(band(u,86,91)&circ(y,z-132,7),'aqua',f=6)
  for j in range(4):
   put(box(u-60,y+38,z-65-j*8,9,5,2.5,2),'ice')
 end()
 begin('Cradle',(-55,55,-91,106,82,182),(0,0,132),'Traverse')
 r=hyp(x,z-132)
 put(lathe(r,y,-84,34,-76,41,-50,41,-39,44,57,44,68,38,78,38,86,28,98,21),'red')
 paint((band(y,-70,-58)|band(y,25,39)),'ivory')
 paint((y>61)|(y<-76),'gun')
 paint(band(y,70,76),'brass')
 put(band(x,-52,52)&circ(y,z-132,22),'jet')
 put(rect(0,24,174,18,43,7,5),'gun')
 for v in range(-8,61,10):
  put(rect(0,v,181,12,2,2,1.8),'ice')
 cut((y<-59)&(r<30))
 end()
 begin('Recoil',(-49,49,-260,-45,80,184),(0,-75,132),'Cradle')
 r=octa(x,z-132);t=-y
 put(lathe(r,t,47,27,104,27,111,30,119,30,123,24,194,24,205,36,235,36,242,31),'gun')
 paint((band(t,92,101)|band(t,110,118)|band(t,196,207)|band(t,231,236)),'brass')
 paint(band(t,127,191),'aqua',f=4)
 for j in range(8):
  a=pi*j/4
  u=x*cos(a)+(z-132)*sin(a);v=(z-132)*cos(a)-x*sin(a)
  put(box(u-26,v,y+157,5,6,40,2.1),'jet')
  put(box(u-30,v,y+157,2,3,34,1.2),'ice')
 for h in [135,159,183]:
  put((r<34)&band(t,h-3,h+3),'jet')
  paint((r>30)&(abs(t-h)<1.8),'ice')
 paint(band(t,211,227),'red')
 paint((t>230)&(r<30),'jet')
 cut((t>=194)&(r<24))
 paint((r<=24)&band(t,191,197),'cyan',f=6)
 paint((r<=25)&band(t,222,227),'aqua',f=5)
 put(ell(0,-198,132,14,8,14),'aqua',f=7)
 end()
def lift():
 asset('H','Service manipulator',1.5,(0,0,0),'Swiveling pedestal with elbow, wrist and two moving jaws')
 begin('Base',(-54,54,-54,54,0,66))
 r=octa(x,y)
 put(lathe(r,z,0,44,5,48,12,48,15,40,34,35,39,31,46,30,49,22),'gun')
 paint(band(z,6,12)&(np.sin(20*np.arctan2(y,x)+.25*z)>0),'brass')
 paint(band(z,34,38),'jet')
 paint(band(z,39,44),'aqua',f=5)
 end()
 def joint(xc,zc,rad):
  r=hyp(x-xc,z-zc);u=abs(y)
  put(band(u,0,rad)&(r<rad),'jet')
  put(band(u,rad-1,rad+4)&(r<rad*.77),'ice')
  put(band(u,rad+2,rad+6)&(r<rad*.55),'red')
  put(band(u,rad+5,rad+8)&(r<rad*.24),'brass')
 def beam(a,b,c,d):
  put(line(a,b,c),'brass')
  put(line((a[0],-c+1,a[2]),(b[0],-c+1,b[2]),d),'gun')
  put(line((a[0],-c-d+3,a[2]),(b[0],-c-d+3,b[2]),2),'ice')
 begin('Shoulder',(-60,35,-34,34,41,171),(0,0,46),'Base')
 put(rect(0,0,62,21,22,18,7),'red')
 beam((0,0,64),(-36,0,149),13,5)
 wire([(0,0,81),(0,0,107),(-21,0,152),(-34,0,149)],4.5,'jet')
 joint(0,68,18);joint(-36,149,18)
 end()
 begin('Boom',(-48,115,-30,30,128,220),(-36,0,149),'Shoulder')
 beam((-36,0,149),(90,0,184),11,4)
 wire([(-36,0,151),(-21,0,178),(72,0,204),(90,0,183)],4,'red')
 put(box(x-23,y,z-165,15,15,14,5),'gun')
 paint((abs(x-23)<6)&(abs(z-165)<15),'brass')
 joint(90,184,15)
 end()
 begin('Wrist',(66,114,-25,25,129,188),(90,0,184),'Boom')
 r=hyp(x-90,y)
 put(lathe(r,z,132,17,139,20,145,20,149,10,171,10,178,8),'gun')
 paint(band(z,136,141),'aqua',f=5)
 paint(band(z,154,164),'ice')
 end()
 for s in [-1,1]:
  begin('Finger '+str(s),(45,135,-15,15,78,146),(90+13*s,0,138),'Wrist')
  def tip(u,h):return (90+s*u,0,h)
  wire([tip(13,138),tip(29,123),tip(29,104),tip(16,91)],5,'brass')
  put(line(tip(24,99),tip(11,88),6,3),'jet')
  joint(90+13*s,138,7.6)
  end()
def pod():
 asset('V','Command skiff',1.5,(0,0,0),'Open flight deck with yoke, seat, twin vector jets and underside fan')
 begin('Hull',(-141,141,-143,151,0,164))
 r=hyp(x,y*.89);t=np.arctan2(y*.89,x);u=abs(x)
 put(lathe(r,z,6,30,11,48,17,50,22,52,27,65,35,80,48,93,64,105,82,112,102,114,115,113,128,110,136,106,142,104),'ice')
 paint(band(z,0,37),'gun')
 paint(band(z,9,15)|band(z,23,30),'jet')
 paint(band(z,16,19),'aqua',f=5)
 paint(band(z,41,66),'brass')
 paint(band(z,42,66)&(np.cos(t*24+.120*z)>.02),'jet')
 paint(band(z,66,71)|band(z,37,42),'jet')
 paint(band(z,86,92),'gun')
 paint(band(z,92,130),'red')
 paint(band(z,130,139),'ivory')
 paint(band(z,139,143),'jet')
 paint((np.cos(t*8)>.9987)&(z>70),'gun')
 for a in np.arange(16)*pi/8:
  v=x*cos(a)+y*.89*sin(a);w=x*sin(a)-y*.89*cos(a)
  put(box(w,v-110,z-82,4,4,4,2.5),'gun')
  put(box(w,v-113,z-82,1.8,1.6,1.8,1),'ice')
 # Tub is fully carved. Leave a recessed deck, instrument mounting points and an open seat.
 cut((r<mix(z,57,49,69,66,109,87,140,91))&(z>57))
 paint((z>55)&(r<mix(z,57,52,69,70,109,90,140,96)),'jet')
 put((abs(r-98)<6)&band(z,139,147),'gun')
 put((abs(r-98)<2.1)&band(z,146,149),'aqua',f=4)
 # Curved nose medallion.
 put((u<52)&(z>82)&(z<132)&(y<0)&(r>109)&(r<118)&((u/52)**4+((z-107)/25)**4<1),'brass')
 paint((r>=116)&(y<0)&((x/48)**4+((z-107)/21.5)**4<1),'red')
 insignia(0,103,3.1,(y<0)&(r>=116))
 # Reverse thruster port and gold guard tubing.
 for s in (-1,1):
  put(box(x-s*54,y-97,z-109,17,23,18,6),'jet')
  put(band(y,115,123)&(hyp(x-s*54,z-109)<14),'gun')
  put(band(y,118,125)&(hyp(x-s*54,z-109)<9),'cyan',f=5)
  wire([(79*s,-65,141),(80*s,-65,156),(91*s,-41,157),(91*s,-29,143)],4,'brass')
 end()
 begin('Seat',(-67,67,-36,83,55,208),(0,33,63),'Hull')
 put(rect(0,16,68,49,48,12,10),'gun')
 put(rect(0,8,79,47,40,10,8),'leather')
 put(box(x,y-49-.17*(z-99),z-137,50,10,60,10),'gun')
 put(box(x,y-42-.17*(z-99),z-139,40,9,51,8),'red',-.7)
 paint((z%13<2)&(z>94)&(abs(x)<35)&(y<61),'leather')
 for s in (-1,1):
  put(rect(s*52,10,94,8,36,12,6),'gun')
  put(rect(s*52,10,106,8,30,5,3),'brass')
 put(rect(0,60,193,30,10,13,8),'jet')
 paint((abs(x)<9)&(z>182),'ivory')
 end()
 begin('Dash',(-75,75,-108,-40,89,182),(0,-85,108),'Hull')
 r=hyp(x,y*.89)
 put(box(x,y+81,z-123,62,18,19,9)&(r<92),'gun')
 put((r>90)&(r<94)&(abs(x)<68)&(y<0)&band(z,139,174-x*x*.006),'blue')
 paint((r>90)&(abs(x)<68)&(y<0)&band(z,167-x*x*.006,174-x*x*.006),'cyan',f=6)
 paint(band(x+z*.7,67,76)&(z>143),'cyan',f=6)
 paint(band(x+z*.7,82,85)&(z>143),'ivory',f=7)
 for i in range(7):put(rect(-42+i*14,-65,136,4,6,4,2),('brass' if i<2 else 'aqua'),f=5)
 end()
 begin('Yoke',(-43,43,-84,-33,110,168),(0,-74,124),'Dash')
 wire([(0,-74,124),(0,-48,132),(0,-43,141)],5,'jet')
 wire([(-29,-43,156),(-29,-43,135),(-21,-43,130),(21,-43,130),(29,-43,135),(29,-43,156)],4.3,'gun')
 for s in [-1,1]:
  put(rect(s*29,-43,150,5.7,6.1,12,4.7),'jet')
  put(ell(29*s,-43,161,4,4,4),'red')
 put(rect(0,-43,135,11,6,9,5),'brass')
 end()
 for s in (-1,1):
  begin('Vector jet '+str(s),(-160,160,-48,72,12,151),(s*111,12,100),'Hull')
  dx=x-127*s;dy=y-10;r=hyp(dx,dy)
  put(lathe(r,z,18,25,24,28,36,25,50,21,61,26,68,30,96,30,117,26,132,15,137,7),'red')
  paint(band(z,0,64),'jet')
  paint(band(z,21,27),'ice')
  paint(band(z,50,57),'aqua',f=5)
  paint(band(z,69,76)|band(z,107,112),'ivory')
  cut((r<20)&(z<40))
  paint((z<42)&(r<20),'cyan',f=6)
  put(rect(s*119,12,98,10,30,8,5),'gun')
  put(rect(s*151,10,91,7,13,13,6),'gun')
  for i in range(3):put(rect(s*157,10,85+i*6,2.5,9,1.8,1),'brass')
  end()
 begin('Lift turbine',(-48,48,-48,48,-3,13),(0,0,9),'Hull')
 r=hyp(x,y);t=np.arctan2(y,x)
 put((r<43)&band(z,3,9),'jet')
 put((r<40)&band(z,1,7)&(np.sin(t*13+r*.10)>.2),'aqua',f=5)
 put(ell(0,0,6,16,16,6),'gun')
 end()
def bench():
 asset('F','Maintenance bench',1.5,(0,0,0),'Magnetic work surface and sliding tool drawer')
 begin('Stand',(-113,113,-62,62,0,119))
 u=abs(x);v=abs(y)
 put(box(u-86,v-39,z-53,12,12,53,4),'gun')
 paint((z<12)|(z>88),'jet')
 paint((z<19)&(z>13),'brass')
 put(rect(0,0,24,94,45,4,3),'gun')
 put(rect(0,0,90,99,46,15,4),'gun')
 cut((u<68)&(y<31)&(abs(z-89)<10))
 put(rect(0,0,108,110,56,7,5),'ice')
 paint(z>111,'gun')
 paint(band(z,102,106),'jet')
 put(rect(0,0,114,88,44,2,1),'jet')
 paint((v>38)&(u<86)&(z>114)&(x%18<10),'brass')
 for s in (-1,1):
  put(rect(s*99,0,112,9,54,6,4),'red')
  paint((x*s>92)&band(y,-12,12)&(z>108),'ivory')
 end()
 begin('Drawer',(-75,75,-61,42,70,105),(0,-46,89),'Stand')
 put(rect(0,-7,89,66,37,8,3),'jet')
 cut((z>84)&(abs(x)<62)&(abs(y+7)<33))
 put(rect(0,-47,89,70,4,11,2),'red')
 wire([(-22,-48,89),(-22,-55,89),(22,-55,89),(22,-48,89)],2.85,'brass')
 end()
def hands():
 asset('GL','Cradle glove',.5)
 begin('Palm',(-22,22,-30,12,-12,24))
 put(ell(0,-2,0,11,12,10),'glove')
 put(ell(0,-10,7,15,15,8),'glove')
 put(ell(-6,-8,7,9,11,8.7),'glove')
 end()
 for i,a in enumerate([-10,-3,4,10.5]):
  b=24-abs(i-1)*1.6
  begin('Finger '+str(i),(-19,20,-36,0,0,27),(a,-16,8),'Palm')
  put(line((a,-15,7),(a*1.19,-b,12),4.4,4.25),'glove')
  put(line((a*1.19,-b,12),(a*1.23,-b-1,19-abs(i-1)*1.4),4.25,3.65),'glove')
  paint((abs(z-12)<.6)&(y<-b-2.7),'glove',-.97)
  end()
 begin('Thumb',(-27,0,-24,11,0,29),(-11,-7,7),'Palm')
 put(line((-10,-7,8),(-17,-7,15),6.5,5.5),'glove')
 put(line((-17,-7,15),(-17,-11,23),5.5,4.6),'glove')
 end()
 asset('GR','Tool glove',.5)
 begin('Palm',(-22,22,-30,12,-19,19))
 put(ell(0,1,0,10.8,10,11.5),'glove')
 put(ell(-5,-8,1,10.7,12.2,14.7),'glove')
 cut(circ(x,y+17,5.85))
 end()
 for i,a in enumerate([-10.4,-3.25,4,10.7]):
  begin('Finger '+str(i),(-21,18,-36,-1,-19,19),(-10,-12,a),'Palm')
  w=4.45-abs(a)*.048
  wire([(-10,-11,a),(-11,-20,a),(-7,-26,a),(0,-27,a-.45),(6.7,-24,a-.8),(8.7,-20,a-1)],w,'glove')
  paint((abs(z-a+.26)>3.25)&(y<-25),'glove',-.56)
  cut(circ(x,y+17,5.85))
  end()
 begin('Thumb',(-4,22,-37,8,-12,20),(4,-7,7),'Palm')
 put(line((3,-4,5),(11,-10,9),6.2,5),'glove')
 put(line((11,-10,9),(11,-18,6),5,4.75),'glove')
 put(line((11,-18,6),(13,-24,6),4.75,5.3),'glove')
 put(line((13,-24,6),(8,-29,4),5.3,5.7),'glove')
 put(line((8,-29,4),(4,-30,1),5.7,5.2),'glove')
 paint((x<8)&(z<1)&(y<-29),'glove',-.5)
 cut(circ(x,y+17,5.85))
 end()
if __name__=='__main__':
 emeralds();journal();controls();beacon();utility();dais();console();generator();lead();cannon();lift();pod();bench();hands();save()
