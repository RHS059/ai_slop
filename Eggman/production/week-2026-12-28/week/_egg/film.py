from pathlib import Path
import os,sys,json,subprocess,random,time,hashlib,re
from math import *
import numpy as np
from functools import lru_cache
from PIL import Image,ImageDraw,ImageFont,ImageColor
base=Path(__file__).resolve().parent
os.chdir(base/'model');sys.path.insert(0,str(base/'model'));import draw as D;os.chdir(base)
W,H=360,640
ink='#141530'; navy='#263566'; plum='#442653'; red='#e43849'; orange='#fa702e'; gold='#ffbd36'; sun='#ffea82'; mint='#66ffc9'; light='#bbebff'; cyan='#46d5ff'; white='#fff7eb'; gray='#8096bd'; steel='#496190'; deep='#151f47'; green='#059689'
def clamp(t):return min(1,max(0,t))
def s(a,b):u=clamp((t-a)/(b-a));return u*u*(3-2*u)
def act(a,b,c,d):return s(a,b)-s(c,d)
def K(*pairs):
 for i in range(2,len(pairs),2):
  if t<pairs[i]:return pairs[i-1]+(pairs[i+1]-pairs[i-1])*s(pairs[i-2],pairs[i])
 return pairs[-1]
def line(x,y,a,b,c,w=1):d.line((round(x),round(y),round(a),round(b)),c,w)
def path(coords,c,w=1):d.line([(round(x),round(y))for x,y in coords],c,w,joint='curve')
def poly(coords,c,e=None,w=1):d.polygon([(round(x),round(y))for x,y in coords],c,e,w)
def box(x,y,w,h,c,e=None,k=1,r=0):
 if w<0 or h<0:return
 q=(round(x),round(y),round(x+w),round(y+h))
 if r:d.rounded_rectangle(q,r,c,e,k)
 else:d.rectangle(q,c,e,k)
def ell(x,y,w,h,c,e=None,k=1):d.ellipse((round(x-w),round(y-h),round(x+w),round(y+h)),c,e,k)
def dot(x,y,w,c,e=None,k=1):ell(x,y,w,w,c,e,k)
@lru_cache(None)
def font(size,mono=False):
 return ImageFont.truetype('DejaVuSans'+('Mono' if mono else 'Condensed')+'-Bold.ttf',size)
def label(x,y,string,size=20,c=white,o=0,e=ink,mono=False,mw=330):
 size=round(size)
 while font(size,mono).getlength(str(string))>mw and size>8:size-=1
 d.text((round(x),round(y)),str(string),font=font(size,mono),fill=c,stroke_width=o,stroke_fill=e,anchor='mm')
def panel(x,y,w,h,c=deep,edge=steel):
 box(x,y+6,w,h,ink,ink,2,8);box(x,y,w,h,c,edge,3,8)
 line(x+6,y+3,x+w-6,y+3,light)
 for i in (x+7,x+w-7):
  for j in (y+7,y+h-7):dot(i,j,2,ink)
def tag(x,y,string,c=gold,size=21,w=None):
 w=min(320,w or font(size).getlength(string)+29)
 box(x-w/2,y-size*.73+3,w,1.46*size,ink,ink,3,5);box(x-w/2,y-size*.73,w,1.46*size,c,ink,2,5)
 label(x,y-1,string,size,ink,mw=w-12)
def star(x,y,r,c,e=ink):
 poly([(x+cos(i*pi/5-pi/2)*r*(.51 if i%2 else 1),y+sin(i*pi/5-pi/2)*r*(.51 if i%2 else 1))for i in range(10)],c,e,2)
def shine(x,y,r,c=sun):
 if r<1:return
 poly([(x+dx*r,y+dy*r)for dx,dy in [(0,-1),(.2,-.2),(.65,0),(.2,.2),(0,1),(-.2,.2),(-.65,0),(-.2,-.2)]],c)
def rays(x,y,r,c=sun,n=9):
 for i in range(n):
  a=i*2*pi/n;b=r*(1.2+.33*sin(i*7.1+t*10));line(x+cos(a)*r,y+sin(a)*r,x+cos(a)*b,y+sin(a)*b,c,3)
def sparks(x,y,r,n=10,c=white):
 for i in range(n):
  a=i*2*pi/n;shine(x+cos(a)*r,y+sin(a)*r,4+4*sin(4*t+i*9),c)
def shade(x,y,w):ell(x,y,w,w*.19,'#212044')
def hazard(x,y,w,h=13):
 box(x,y,w,h,ink)
 for i in range(int(x),int(x+w-h-12),24):poly([(i,y+h),(i+h,y),(i+h+11,y),(i+11,y+h)],gold)
def surface(y):
 box(-5,y,W+10,H-y,navy,ink,4);box(0,y+2,W,13,gray);line(0,y+3,W,y+3,light,3)
 for i in range(0,W,90):
  box(i+4,y+21,82,60,steel,ink,2,5)
  for j in range(6):line(i+12,y+30+6*j,i+73,y+30+6*j,navy,2)
def vgrad(c1,c2,a=0,b=H):
 x,y=[np.array(ImageColor.getrgb(c))for c in (c1,c2)]
 for j in range(a,b):
  z=((j-a)//5*5)/(b-a);line(0,j,W,j,tuple(np.int32(y*z+x*(1-z))))
def planks(y,c1=navy,c2=steel,c3=deep):
 vgrad(c1,c2,y,H)
 for x in range(-660,1290,86):line(180+(x-180)*.36,y,x,H,c3,2)
 for i in range(12):line(0,y+1.3*i*i+6*i,W,y+1.3*i*i+6*i,c3,2)
def checker(y,c1=white,c2=ink):
 for i in range(16):
  for j in range(2):box(i*24,y+j*24,24,24,c1 if (i+j)%2 else c2)
def canvas(frame):
 global out,d
 out=frame;d=ImageDraw.Draw(out)
@lru_cache(32)
def background(kind):
 canvas(Image.new('RGB',(W,H),ink));g=random.Random(9)
 if kind in ['lab','bay','office','archive','machine']:
  top,bot={'lab':(deep,'#438db5'),'office':('#391f42','#cf6945'),'archive':('#281345','#8b488f'),'bay':('#15213a','#599793'),'machine':('#251e41','#607dba')}[kind]
  vgrad(top,bot)
  for x in range(-90,424,58):
   line(x,0,x,435,deep,2);line(x+2,0,x+2,435,steel)
   for j in range(200,440,92):box(x+9,j,34,38,navy,ink,1,3);box(x+14,j+8,24,4,cyan);line(x+11,j+29,x+39,j+29,steel,4)
  for x,y in [(37,43),(89,-15),(255,54),(299,40)]:
   d.arc((x-103,y-47,x+105,y+84),0,180,ink,9);d.arc((x-103,y-52,x+105,y+79),0,180,steel,3)
  for x in (-12,329):
   box(x,0,42,456,navy,ink,4)
   for i in range(4):
    y=7+i*116;box(x+7,y,28,97,steel,ink,2,7);box(x+15,y+15,11,67,cyan,navy,2,3)
  for i in range(16):
   x=48+i*17;h=g.randrange(12,96)
   box(x,427-h,16,h,deep,ink);box(x+4,432-h,6,3,orange if i%3 else mint)
  planks(432);hazard(-12,429,402)
  box(0,0,W,54,navy,ink,4);hazard(-25,32,418)
  for x in (27,260):box(x,60,80,8,mint,ink,2,3);box(x+7,61,66,2,white)
 elif kind in ['plan','terminal','paper']:
  c='#174790' if kind=='plan' else '#faf2d1' if kind=='paper' else deep
  c2='#3263a9' if kind=='plan' else '#d8c3a7' if kind=='paper' else navy
  box(0,0,W,H,c)
  for x in range(0,W,16):line(x,0,x,H,c2)
  for y in range(0,H,16):line(0,y,W,y,c2)
  for x in (21,339):
   for y in (71,579):line(x-7,y,x+7,y,gray,2);line(x,y-7,x,y+7,gray,2)
 else:
  night=kind in ('night','party')
  vgrad(*((deep,'#854699') if night else ('#ac4975','#ffcd75')if kind=='sunset' else ('#2462be','#8beeff')),0,467)
  if night:
   for i in range(100):dot(g.randint(2,356),g.randint(0,330),g.choice((1,1,2)),light)
  else:
   dot(242,148,57,sun);dot(242,148,47,'#fff9ce')
   for x,y in [(-29,208),(118,124),(290,252),(20,288)]:
    for dx,r in [(9,16),(33,28),(56,22),(76,14)]:dot(x+dx,y,r,white)
    box(x-9,y+7,115,16,white);box(x-17,y+20,148,5,light)
  if kind in ('sea','sky','beach'):
   vgrad('#1e83b9','#18427a',367,640)
   for i in range(164):
    x=g.randint(-41,363);y=g.randint(367,640);line(x,y,x+g.randint(2,35),y,g.choice([cyan,steel,light]),g.choice([1,1,3]))
   if kind=='beach':planks(430,'#d6883c','#ffc57b','#8d4a32')
  else:
   for j in range(2):
    for x in range(-21,390,36):
     h=g.randrange(0,154);y=292+65*j-h//2
     box(x,y,35,169,navy if j else steel,deep,2);box(x+8,y-10,18,10,navy);line(x+14,y-35,x+14,y,deep,2)
     for yy in range(y+8,y+160,12):
      for xx in range(x+5,x+25,9):box(xx,yy,5,6,g.choice((sun,light,cyan)if night else (gray,light)) if g.random()<.52 else deep)
   planks(405);checker(372);line(0,416,W,416,gold,4)
   if kind=='track':
    for y in range(441,640,64):line(0,y,W,y,light,4)
   if kind=='sunset':
    for x in (16,345):
     dot(x,178,76,None,'#812a59',13);dot(x,178,76,None,gold,4)
     for i in range(9):
      a=i*pi/4;line(x,178,x+cos(a)*76,178+sin(a)*76,plum,3);box(x+cos(a)*76-8,178+sin(a)*76,14,18,red,ink,2,5)
 return out
def scene(kind):canvas(background(kind).copy())
@lru_cache
def rig(k):
 model=k if k.islower() else 'props'
 nodes=json.load(open(model+'/layers/model.json'))['nodes']
 if model=='props':ns=[(i,n)for i,n in enumerate(nodes)if n['group']==k]
 else:ns=list(enumerate(nodes))
 piv={n['name']:np.array(n['pivot'])for i,n in ns};piv[None]=np.zeros(3)
 fk=[(n['name'],n['parent'],piv[n['name']]-piv[n['parent']])for i,n in ns]
 a=np.load(model+'/review/mesh.npz');parts={n['name']:D.geom(*(a[str(i)+q]for q in 'vfc'))for i,n in ns if 'strip'in n}
 return parts,fk
def actor(k,x,y,z,angle=0,L=0,R=0,bend=0,nod=0,look=0,tilt=0,run=0,anchor=0,el=4,freeze=False,twist=0,extra={}):
 parts,fk=rig(k)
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
 for name,par,p in fk:
  b=np.eye(4);b[:3,3]=p
  if name in rot:ax,ay,az=rot[name];b[:3,:3]=D.rot(ay,ax,az)
  bones[name]=bones[par]@b
 m=D.view(W,H,angle,el,0,H/z,(0,0,anchor));m[0,3]=x;m[1,3]+=y-H*.5
 buf=D.raster(parts,bones,m,W,H,1)
 im=Image.frombuffer('RGBA',(W,H),buf.tobytes(),'raw','BGRA',0,1)
 out.paste(im,(0,0),im)
 def get(pt,offset=(0,0,0)):return (m@bones[pt]@np.array([*offset,1]))[:2]
 return get
def egg(x,y,z,*args,**kw):return actor('model',x,y,z,*args,**kw)
def bust(x=180,y=209,z=2.7,*args,**kw):return actor('model',x,y,z,*args,anchor=245,**kw)
def face(k,x=180,y=209,z=2.7,*args,**kw):return actor(k,x,y,z,*args,anchor=154,**kw)
def arrow(x,y,dir=1,c=gold):
 poly([(x,y),(x-19*dir,y-17),(x-19*dir,y-8),(x-42*dir,y-8),(x-42*dir,y+8),(x-19*dir,y+8),(x-19*dir,y+17)],c,ink,2)
def pen(x,y,angle=0,c=gold):
 a=.86+angle
 for b,q in [(ink,16),(c,10)]:line(x+7*cos(a),y-7*sin(a),x+104*cos(a),y-104*sin(a),b,q)
 dot(x+105*cos(a),y-105*sin(a),7,'#ffaaa1',ink,2);line(x,y,x+12*cos(a),y-12*sin(a),ink,4)
def hand(x,y,side=1,c=white):
 line(x+12*side,y+45,x+340*side,y+480,ink,37);line(x+12*side,y+45,x+340*side,y+480,red,31)
 box(x-26+side*15,y+24,52,45,c,ink,3,15);box(x-9,y,19,48,c,ink,3,8)
 for j in range(3):box(x+side*(16+j*14)-8,y+20+6*j,18,29,c,ink,2,8)
 line(x-3,y+24,x+4,y+24,light,2)
def streak(x,y,direction=1):
 for i in range(16):
  j=(i*231+t*680)%377;line(x-direction*j,y+(i*73)%230-115,x-direction*(j+65),y+(i*73)%230-115,light,2)
def dust(x,y,r,tone=white):
 for i in range(9):
  dx=sin(i*9)*r;dy=cos(i*9)*r*.5
  dot(x+dx,y+dy,r*.38,tone,steel,1)
  dot(x+dx,y+dy-2,r*.35,tone)
@lru_cache(96)
def stampdata(k,z,ang,el,anchor,clip):
 global out,d
 save=(out,d);canvas(Image.new('RGBA',(W,H)))
 actor(k,180,320,z,ang,el=el,anchor=anchor,freeze=True)
 im=out.crop((0,clip,W,H));out,d=save
 return im
def stamp(k,x,y,z,ang=0,el=5,anchor=0,clip=0):
 im=stampdata(k,z,ang,el,anchor,clip);out.paste(im,(round(x-180),round(y-320+clip)),im)
def confetti(time,start=0):
 for i in range(54):
  x=(i*137-time*31)%360;y=(i*93+time*172)%589;line(x,y,x+7*cos(i+time*7),y+6*sin(i+time*7),[sun,mint,red,cyan][i%4],4)
def pirate(x,y,z=1):
 q=sin(t*3+x)
 for i in [-1,1]:
  line(x+i*24*z,y,x+i*40*z,y+26*z,ink,5)
  line(x+i*24*z,y+4*z,x+i*31*z,y-24*z,steel,6)
 box(x-25*z,y-20*z,50*z,35*z,orange,ink,3,9);box(x-21*z,y-15*z,42*z,22*z,ink,ink,1,4)
 for i in [-1,1]:dot(x+i*9*z,y-4*z,5*z,mint)
 poly([(x-6,y+10*z),(x+29*z,y+15*q-4),(x+29*z,y+15*q+11)],sun,ink,2)
