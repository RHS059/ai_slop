"""Paired hand-designed sprite plane stacks. Local drawing units are 720px wide contact sheet measurements. Positive Y is behind the face."""
import sys,os
from pathlib import Path
tag=sys.argv[1];M=tag=='tails';here=Path(__file__).parent.resolve()
os.chdir(here/tag)
sys.path.insert(0,str(here/tag))
import numpy as np, json, pathlib
from scipy import ndimage as nd
from scipy.interpolate import PchipInterpolator
from PIL import Image
from math import sin,cos,radians,pi
base=382 if tag=="sage" else (380 if M else 375)
D=1.75 if tag=="sage" else (1.80 if M else 1.69)
D0=D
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
ramps.update(fur='753517 934414 b8550a d46f08 ed8e0a ffa515 ffbe32 ffd66a',purple='100e21 241032 361f4f 4d2b73 67349c 944ec2 b680ea ddc2fc', scarlet='410b18 710a1c 900e24 b31128 d11828 e1262b ef4434 fc6e4c')
palette=[0];lut={}
for key,ramp in ramps.items():
 lut[key]=len(palette)
 palette.extend(int(c,16) for c in ramp.split())
palette=np.array(palette,np.uint32)
data=[]
def world(p):return [round(z/D0,5) for z in (p[0],p[1],base-p[2])]
def node(name,parent,p):
 data.append(dict(name=name,parent=parent,pivot=world(p)))
def begin(name,parent,p,box):
 global D,x,y,h,a,b,occ,mat,bias,fix,ox,oy,oz
 node(name,parent,p)
 D=D0
 if name.startswith(("Eye","Pupil")):
  D*=.33333333333333;data[-1]["cell"]=1/3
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
shell='fur' if M else 'scarlet'
node('Root',None,(0,0,base));hip=229 if M else 201
node('Hips','Root',(0,0,hip))
if M:
 begin('Body','Hips',(0,0,230),(-34,34,-34,40,146,248))
 hull([(146,0,4,-4,9),(166,0,14,-15,16),(194,0,21,-21,23),(218,0,28,-27,27),(236,0,21,-19,22),(244,0,7,-7,8)],shell,2.11)
 end()
 begin('Ruff','Body',(0,-14,172),(-31,31,-36,4,158,239))
 hull([(162,0,3,-8,-2),(171,0,21,-23,1),(180,0,17,-22,-5),(211,0,24,-32,-11),(227,0,20,-26,-5),(236,0,5,-16,2)],'ivory',2.03,1.1)
 for s,k in sides:
  for i in (0,1,2):arc([(s*15,-14,172+8*i,6.6),(s*(26-2*i),-15,166+7*i,.8)],'ivory',.91)
 end()
 piece('Neck','Body',[(0,0,166,12),(0,1,151,10)],shell,-1)
else:
 begin('Body','Hips',(0,0,201),(-34,34,-34,40,104,221))
 u,v=hull([(108,0,10,-15,13),(124,0,24,-21,20),(144,0,30,-26,26),(167,0,26,-23,22),(194,0,22,-19,20),(207,0,21,-17,17),(215,0,12,-13,12),(217,0,2,-6,6)],shell,2.17,-.08)
 paint((y<0)&(h<151-.055*sq(x))&(h>139-.026*sq(x))&(abs(x)<21),'ivory',.84)
 end()
 piece('Neck','Body',[(0,0,128,12),(0,-2,102,10)],shell,-1)
 piece('Tail','Hips',[(0,12,199,7),(0,37,218,7),(0,60,201,6),(0,82,221,.35)],shell,-.13)
if M:
 for s,k in sides:
  for tip in (False,True):
   begin(('TailTip' if tip else 'Tail')+k,'Tail'+k if tip else 'Hips',(s*46,68,263) if tip else (s*7,17,228),(-98,98,3,123,144,325))
   t=np.clip((y-9)/101,0,1)
   xx=7+76*t**1.16
   ht=229+55*np.sin(t*pi*.871)-(16 if s>0 else -4)*sq(t)
   r=9+22*np.sin(pi*t)**1.4
   rr=(x*s-xx)/(.797*r)
   shape=sq(rr)+sq((h-ht)/(1.21*r))
   put((shape<=1)&(t>0)&(t<1)&((t>.568) if tip else (t<.613)),shell,.01 if s>0 else -.52)
   if tip:
    paint(t>.621-.076*np.cos(.35*(x*.84+h*.94)),'ivory',.74)
    for i in (0,1):
     arc([(s*66,91,258+i*4,12),(s*(76-7*i),106,247+i*8,11),(s*(81-8*i),118,221+i*15,.3)],'ivory',.82)
   end()
 begin('Head','Neck',(0,0,151),(-48,48,-48,50,67,168))
 fox_profile=[(69,0,10,-7,15),(76,0,25,-22,28),(98,0,40,-38,41),(121,0,41,-40,43),(144,0,36,-36,35),(157,0,24,-29,28),(164,0,8,-17,16)]
 hull(fox_profile,shell,2.15,0)
 end()
 for s,k in sides:
  begin('Ear'+k,'Head',(s*30,0,93),(-58,58,-27,19,39,113))
  hull([(41,s*52,.9,-7,-4),(52,s*43,11,-12,5),(71,s*36,17,-17,11),(87,s*33,17,-18,12),(106,s*31,9,-12,10)],shell,2.44)
  X=s*x
  mask=(h>45)&(h<95)&(X>50-.865*(h-46))&(X<50-.004*sq(h-52))&(y<-6)
  paint(mask,'ink',-.6)
  paint(mask&(h>49)&(X>52-.81*(h-46))&(X<48-.004*sq(h-53)),'ivory',.57);end()
 for i,curve in enumerate([
  [(3,-24,82,5),(1,-30,61,5),(-9,-38,48,3.5),(-23,-41,41,.6)],
  [(3,-32,84,5),(-12,-41,68,6),(-26,-46,64,5),(-42,-49,70,.45)],
  [(3,-34,84,4),(-13,-36,78,5),(-27,-40,84,4),(-35,-46,101,.65)]]):
  piece('Tuft'+str(i),'Head',curve,shell,-i*.21)
else:
 begin('Head','Neck',(0,0,106),(-60,60,-62,58,26,126))
 red_profile=[(29,0,8,-5,9),(35,0,27,-24,28),(49,0,45,-43,45),(75,0,53,-54,51),(92,0,51,-50,49),(108,0,39,-38,39),(118,0,23,-33,25),(121,0,5,-23,5)]
 hull(red_profile,shell,2.16)
 end()
 # Independent hanging quills, staggered around the back of the head.
 for s,k in sides:
  for i,(vx,vy,tx,ty,hh) in enumerate([(39,-17,28,-42,156),(47,3,52,-7,171),(37,25,32,27,186),(17,37,11,48,175)]):
   begin('Lock'+str(i)+k,'Head',(s*vx,vy,66),(-68,68,-57,69,33,192))
   t=np.clip((h-42)/(hh-42),0,1)
   r=(10.2+i*1.35)*np.maximum(.015,np.sin((t**1.39)*pi)**.692)
   mid=s*(vx+9*np.sin(pi*t)+(tx-vx)*sq(t))
   midY=vy+(ty-vy)*sq(t)
   put((h>41)&(h<hh)&(sq((x-mid)/r)+sq((y-midY)/(1.16*r))<1),shell,-.16*i)
   paint(((s*x-mid*s)<-3)&(t>.67),shell,-1.09);end()
 begin('CrownLock','Head',(0,36,55),(-16,16,14,74,31,163))
 hull([(35,0,5,15,32),(62,0,13,38,55),(98,0,14,37,64),(133,0,9,42,63),(157,0,.9,57,62)],shell,2.09,.33);end()
def ocular_surface(s):
 X=s*x
 width=2.15 if M else 2.16
 _,r,front,back=interp(h,fox_profile if M else red_profile)
 sy=(front+back)*.5-(back-front)*.5*np.clip(1-(abs(X)/r)**width,0,1)**(1/width)
 if M:
  q=sq((X-15.42-.077*(h-122))/11.74)+sq((h-122.22)/22.81)
  inside=(1-np.sqrt(q))*12
  skin=sy-1.61-1.47*np.clip(1-q,0,1)
  return skin,inside,np.clip(1.29-.038*(h-112),.77,1.68),sy
 top=98.16-1.55*X+.02054*sq(X)
 bottom=96.43+.097*X-.0189*sq(X-16)
 margin=np.minimum(np.minimum((h-top)*.79,bottom-h),np.minimum(36.9-X-.0176*sq(h-76),X-3.7))
 skin=sy-1.83-1.87*np.clip(margin/9,0,1)
 return skin,margin,np.where(h<top+3,2.16,1.03),sy

for s,k in sides:
 px,py,pz,rx,rz=(13.26,-42,122.4,4.12,10.16) if M else (16.18,-54,86.3,3.21,7.53)
 begin('Eye'+k,'Head',(s*px,py,pz),((0 if s>0 else -39),(39 if s>0 else 0),-61,-20,(95 if M else 63),(146 if M else 100)))
 f,rim,stroke,head=ocular_surface(s)
 X=s*x
 mask=(y>=f)&(y<head+.9)&(rim>=0)
 put(mask,shell,.31)
 paint((y-f<.98)&(rim<stroke),'ink',0,1)
 paint((y-f<1.34)&(rim>=stroke),'ivory',0,np.where((rim<stroke+1.5)|(h>(139 if M else 94)),5,7))
 end()
 begin('Pupil'+k,'Eye'+k,(s*px,py,pz),(-24,24,py-7,py+9,pz-13,pz+13))
 f,rim,stroke,head=ocular_surface(s)
 U,V=(s*x-px)/rx,(h-pz)/rz;rad=sq(U)+sq(V)
 put((rad<=1)&(y>f-1.032)&(y<f+.54)&(rim>stroke-.23),'k',0,0)
 paint(rad<.833,'lens' if M else 'purple',0,np.where(V>.48,5,np.where(V>-.17,4,3)))
 paint((sq(U/.574)+sq((V+.133)/.774))<1,'k',0,0)
 paint((sq((U+.162)/.303)+sq((V+.434)/.209))<1,'ivory',0,7)
 end()
if M:
 begin('Muzzle','Head',(0,-31,148),(-43,43,-66,-5,129,168))
 ball(0,-32,148,35,23,15.2,'ivory',1.14,2.3)
 paint((abs(x)<12)&(abs(h-151+.025*sq(x))<1.12)&(y<-41),'ink',-1.71);end()
 piece('Nose','Head',[(0,-52,140,4.4),(0,-61,137,3.3)],'k',-2)
 for s,k in sides:
  for i,(vx,vz) in enumerate([(53,133),(52,149),(43,162),(34,166)]):
   piece('Cheek'+str(i)+k,'Head',[(s*26,-21,145,12),(s*(vx-13),-23,139+5*i,7),(s*vx,-26,vz,.55)],'ivory',1-.28*i)
else:
 begin('Muzzle','Head',(0,-43,105),(-44,44,-68,-11,86,124))
 ball(0,-43,105,36,22.1,14.52,'skin',.15,2.2)
 paint((x>6)&(x<26)&(abs(h-111+.207*(x-6)-.014*sq(x-19))<1.22)&(y<-49),'ink',-1.93);end()
 piece('Nose','Head',[(0,-62,102,5.3),(0,-74,99,3.56)],'k',-1.89)
for s,k in sides:
 if M:
  shoulder,elbow,hand=(s*17,1,175,7.4),(s*35,1,196,6.43),(s*48,0,225,6.25)
  thigh,knee,ankle=(s*14,0,234,8.93),(s*17,0,272,8),(s*24,1,314,8.67)
 else:
  shoulder,elbow,hand=(s*25,0,135,8.6),(s*48,0,165,9),(s*60,-2,203,9)
  thigh,knee,ankle=(s*13,0,204,9.02),(s*21,0,259,8.73),(s*29,0,318,9.39)
 piece('UpperArm'+k,'Body',[shoulder,elbow],shell,-.23)
 piece('LowerArm'+k,'UpperArm'+k,[elbow,hand],shell,.008)
 piece('UpperLeg'+k,'Hips',[thigh,knee],shell,-.42)
 piece('LowerLeg'+k,'UpperLeg'+k,[knee,ankle],shell,-.195)
 for isHand in (True,False):
  prefix,parent,where=('Cuff','LowerArm',hand) if isHand else ('Sock','LowerLeg',ankle)
  sx,sy,sh=where[:3];wid=(14.91 if isHand else 18) if M else (18 if isHand else 19.6)
  begin(prefix+k,parent+k,(sx,sy,sh),(-86,86,-24,24,sh-17,sh+17))
  if M:
   for j in [-1,1]:ball(sx+.84*j*s,sy,sh+4.95*j,wid,wid,8.6,'ivory',.764,2.44)
   paint(abs(h-sh-1.5*np.sin((x-sx)*.17))<1.138,'steel',.67)
  else:
   hue='ivory' if isHand else 'green'
   put((sq((x-sx+.1*s*(sh-h))/wid)+sq((y-sy)/wid)<1)&(abs(h-sh)<12),hue,.286)
   paint((abs(h-sh)>10)&(abs(x-sx)<13),hue,-.76)
  end()
 px,py,pz,wx,wy,wz=(56,-1,252,13.7,14,19.2) if M else (59,-3,235,25.72,23.3,29.8)
 begin('Hand'+k,'LowerArm'+k,(s*px,py,pz-wz+1),(-93,93,-34,33,pz-36,pz+34))
 ball(s*px,py,pz,wx,wy,wz,'ivory',.61,2.53)
 if not M:paint((h>236)&(s*x<47),'steel',.83)
 end()
 if M:
  thumb=[(s*50,-8,247,5),(s*44,-10,255,4.62),(s*44,-9,265,3.6)]
 else:
  thumb=[(s*47,-4,226,9.6),(s*41,-12,232,9.28),(s*46,-16,238,7.6)]
 piece('Thumb'+k,'Hand'+k,thumb[:2],'ivory',.31)
 piece('ThumbTip'+k,'Thumb'+k,thumb[1:],'ivory',.17)
 for i,label in enumerate(('Index','Middle','Ring','Little')):
  if M:
   X0=59.5-.54*i;Y0=-12+7.5*i;delta=[20,25,23,17][i]
   pts=[(s*X0,Y0,256,4),(s*(X0+2),Y0,265,4),(s*(X0+1),Y0,256+.77*delta,3.45),(s*(X0-3),Y0,256+delta,3.3)]
  else:
   Y0=-18.77+10.51*i
   pts=[(s*66,Y0,237,7.31),(s*64,Y0,252,7.15),(s*53,Y0,256,6.85),(s*47,Y0,248,5.9)]
  nm='Hand'+k
  for j,part in enumerate(('','Mid','Tip')):
   name=label+part+k
   piece(name,nm,pts[j:j+2],'ivory',.66-j*.38)
   nm=name
 if not M:
  for j in [0,1]:
   piece('Spike'+str(j)+k,'Hand'+k,[(s*(62+16*j),-20+7*j,248,8.6),(s*(68+17*j),-33+8*j,271,.74)],'ivory',.7)
 # Thick soles split from the rolling toe at the ball of the foot
 X0=s*(25 if M else 29)
 for toe in (False,True):
  begin(('Toe' if toe else 'Foot')+k,('Foot' if toe else 'LowerLeg')+k,(X0,-19 if toe else 0,base-28 if toe else base-48),(-89,89,-73,39,304,base+2))
  U=(x-X0)*s+.45*y;V=y-.22*(x-X0)*s;Z=base-h
  if toe:
   e=abs(U/24)**2.38+abs((V+29)/33)**2.17+abs((Z-13)/28)**2.43
  else:
   e=abs(U/21)**2.25+abs((V+3)/29)**2.25+abs((Z-22)/34)**2.27
  put((e<1)&(Z>0)&((V<-10) if toe else (V>=-13)),'blue' if M else 'red',.31)
  if M:
   paint((V<-29)|(V<-16)&(Z>36),'ivory',.95)
  else:
   paint((V<-10)&(V>-41),'gold',.38)
   paint((V<-11)&(V>-47)&(abs(U)<15)&(Z>19),'steel')
   for j in range(3):
    for v in [-1,1]:
     d=sq((U-v*8)/3.46)+sq((V+26+9*j)/3.12)
     paint((d<1.42)&(Z>25),'ink',-2)
     paint((d<.53)&(Z>25),'ivory',.34)
  paint(Z<7.65,'k',.65)
  paint((Z>5.41)&(Z<8),'steel',.37)
  end()
(out/'model.json').write_text(json.dumps(dict(unit=.01,palette=palette.tolist(),nodes=data),indent=1))
print(len(data),'nodes,',sum(v.get('count',0) for v in data),'filled texels')
import stacks
stacks.build()
from draw import assets,bind,view,pixels,raster,contact
for title,wid,ht,span,target,angles in [('body',286,415,220,100,[0,-35,-90,180]),('face',248,212,84,158,[0,-45,45,-90])]:
 contact(title,[pixels(raster(assets(),bind(),view(wid,ht,u,1,0,span,(0,17 if M else 5,target)),wid,ht),0xf7f3eb) for u in angles])
