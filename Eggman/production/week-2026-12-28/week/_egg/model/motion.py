"""Keys for object FK. Solve foot placement and heel roll before baking rotations."""
import numpy as np, json
from math import sin,cos,pi,acos,atan2,radians,degrees,sqrt
from scipy.spatial.transform import Rotation as Rot
from scipy.interpolate import PchipInterpolator
from pathlib import Path
rig=json.loads(Path('layers/model.json').read_text())
nodes=rig['nodes'];nm=[a['name'] for a in nodes]
pivots={n['name']:np.array(n['pivot'],float) for n in nodes}
par={n['name']:n['parent'] for n in nodes}
def R(x=0,y=0,z=0):return Rot.from_euler('xyz',[x,y,z],degrees=True).as_matrix()
def unit(x):return x/np.linalg.norm(x)
def align(a,b):
 a=unit(a);b=unit(b);ax=np.cross(a,b);d=np.linalg.norm(ax)
 if d<1e-8:return np.eye(3)
 return Rot.from_rotvec(ax*(atan2(d,a@b)/d)).as_matrix()
def smooth(s):
 s=np.clip(s,0.,1.);return s*s*(3-2*s)
def curve(*pairs):
 times,*values=zip(*pairs)
 return PchipInterpolator(times,np.array(values,dtype=float).T)(np.clip(np.arange(0,END+1),times[0],times[-1]))
END=384
# Stand, anticipate right, side-step with the left foot, point, flex, laugh, return.
# The first 144 frames orbit the exact bind pose.
center=curve((1,0,0,0),(144,0,0,0),(153,-4,1,-2),(162,-9,0,-6),(173,0,-1,-3),(183,9,-2,-7),(193,11,-3,-4),(206,9,-2,-3),(220,10,-2,-4),(232,7,-4,-8),(246,3,-2,-3),(263,3,0,-4),(279,6,-4,-8),(288,-7,0,-6),(301,-4,0,-3),(312,0,0,0),(384,0,0,0))
chest=curve((1,0,0,0),(144,0,0,0),(156,6,-5,8),(165,11,-8,17),(178,2,5,28),(186,9,5,21),(201,-5,-3,12),(212,-3,-3,8),(221,-4,-5,6),(233,10,6,-10),(243,-11,-2,1),(260,-7,-3,1),(269,-8,0,3),(280,13,2,8),(291,8,-5,4),(303,-3,-1,0),(312,0,0,0),(323,0,0,0),(335,4,-3,-14),(351,-5,3,13),(362,6,2,5),(374,0,0,0),(384,0,0,0))
neck=curve((1,0,0,0),(144,0,0,0),(150,-5,-3,23),(159,3,6,18),(176,7,5,-10),(185,8,-7,0),(195,-8,3,14),(205,2,-3,10),(213,-6,4,-16),(225,0,3,-17),(232,8,-6,1),(242,-12,1,-4),(268,-8,0,-7),(277,7,-6,12),(285,3,5,20),(302,0,2,-9),(312,0,0,0),(321,0,0,0),(331,-4,-3,-23),(339,-5,-6,-19),(348,1,5,14),(352,-3,6,16),(360,5,0,-7),(367,-4,-4,-8),(377,0,0,0),(384,0,0,0))
# Anatomical channels: shoulder lift, side spread, outward rotation, elbow,
# forearm sweep, wrist turn, wrist swivel.
left=curve((1,0,0,0,0,0,0,0),(144,0,0,0,0,0,0,0),(157,-15,7,8,26,13,5,0),(168,-29,15,8,50,10,8,14),(180,16,25,15,56,14,9,16),(187,39,23,7,80,9,20,10),(196,55,32,7,91,25,-12,17),(201,51,30,7,92,18,-15,11),(216,46,29,9,99,20,-12,9),(223,46,29,4,94,20,-8,13),(232,28,12,9,76,17,8,5),(243,22,52,13,91,34,5,10),(268,24,50,12,93,38,6,10),(278,11,33,8,59,11,6,18),(291,-22,11,3,34,10,6,10),(303,10,5,1,11,2,0,0),(312,0,0,0,0,0,0,0),(384,0,0,0,0,0,0,0))
right=curve((1,0,0,0,0,0,0,0),(144,0,0,0,0,0,0,0),(159,12,10,5,12,10,4,-9),(170,27,9,-2,64,-10,1,-9),(181,4,18,20,32,17,0,-9),(192,-12,17,15,41,16,9,3),(207,-12,12,17,40,20,2,3),(224,-17,14,9,38,15,5,4),(234,25,10,-3,66,9,3,8),(243,21,53,9,91,37,5,10),(268,20,50,8,99,33,8,12),(278,19,32,7,61,25,8,7),(291,19,7,1,22,2,4,5),(301,-9,4,0,8,12,4,2),(312,0,0,0,0,0,0,0),(384,0,0,0,0,0,0,0))
def pose(f):
 world={};keys={}
 laugh=sin((f-241)*.81)*smooth((f-234)/7)*smooth((273-f)/8)
 nod=sin((f-330)*.52)*smooth((f-330)/11)*smooth((380-f)/8)
 def place(name,r=np.eye(3),add=(0.,0.,0.)):
  parent=par[name];mat=np.eye(4);mat[:3,:3]=r
  mat[:3,3]=pivots[name]+add-(pivots[parent] if parent else 0)
  keys[name]=mat;world[name]=(world[parent]@mat if parent else mat)
 place('Root');place('Hips',add=center[f])
 place('Body',R(*(chest[f]+[laugh*2.3,0,0])))
 place('Head',R(*(neck[f]+[laugh*4.3,0,0])),(0,0,.6*abs(laugh)))
 place('Nose')
 place('Moustache',R(5*laugh,2.8*nod,0),(0,0,.65*nod+.8*laugh))
 place('Glasses',R(.8*nod,0,0),(0,0,.65*nod+.33*laugh))
 place('Goggles')
 for side,code in [(1,'L'),(-1,'R')]:
  def label(k):return k+'.'+code
  swing=smooth((f-158)/10)-smooth((f-181)/9)+smooth((f-279)/9)-smooth((f-300)/9)
  place(label('Coattail'),R(7*swing+2.5*laugh,-side*swing*3,-side*swing*3))
  a,b,c,d,e,g,j=(left if side==1 else right)[f]
  place(label('UpperArm'),R(-a+3*abs(laugh),-side*(b+2*abs(laugh)),side*c))
  place(label('LowerArm'),R(-d+3*laugh,0,side*e))
  place(label('Cuff'))
  place(label('Hand'),R(g,side*j,0))
  point=(smooth((f-184)/9)-smooth((f-219)/8)) if side==1 else 0
  place(label('Index'),R(-18*point,-side*18*point,side*7*point))
  place(label('IndexMid'),R(0,-side*89*point,0))
  place(label('IndexTip'),R(0,-side*87*point,0))
  place(label('Fingers'),R(-7*point,side*11*point,0))
  place(label('Thumb'),R(-30*point,side*20*point,side*12*point))
  # Solve a bent leg between the hip and the moving ankle. Rotation about
  # the ball of the foot makes the toe support the weight during push-off.
  H,K,A,T=[pivots[label(k)] for k in ('UpperLeg','LowerLeg','Foot','Toe')]
  hip=H+center[f]
  shift=smooth((f-163)/17)-smooth((f-288)/15)
  step=sin(pi*shift)**2
  drag=(smooth((f-156)/8)-smooth((f-164)/9))*18+(smooth((f-280)/8)-smooth((f-288)/9))*14
  dest=np.array([9*shift,-20*shift,14*step]) if side==1 else np.zeros(3)
  pitch=drag-6*step if side==1 else 0
  foot=R(pitch,0,0)
  ankle=T+dest+foot@(A-T)
  d=ankle-hip;r=np.linalg.norm(d);v=d/r
  l1=np.linalg.norm(K-H);l2=np.linalg.norm(A-K)
  axis=K-H-unit(A-H)*(unit(A-H)@(K-H))
  # Rest pose nearly straight. Keep flexion in the sagittal plane.
  axis=unit(axis);axis=unit(axis-v*(v@axis))
  k=(l1*l1-l2*l2+r*r)/(2*r)
  knee=hip+v*k+axis*sqrt(max(0,l1*l1-k*k))
  upper=align(K-H,knee-hip);lower=align(A-K,ankle-knee)
  place(label('UpperLeg'),upper)
  place(label('LowerLeg'),upper.T@lower)
  place(label('Foot'),lower.T@foot)
  place(label('Toe'),foot.T)
 return np.stack([world[k] for k in nm]),np.stack([keys[k]for k in nm])
def camera(f):
 if f<=144:return (360*(f-1)/144,6+4*sin(2*pi*(f-1)/144),313,(0,0,137))
 if f<=312:
  k=smooth((f-145)/65);q=smooth((f-219)/61)
  return (8*k-28*q,6-9*k+9*q,313+22*smooth((f-224)/15)-17*smooth((f-273)/17),(center[f][0]*.56,0,136))
 t=smooth((f-313)/71)
 return (-38+80*t,3,132,(0,-8,226))
def build():
 mats=[];cams=[]
 for f in range(1,END+1):
  absolute,local=pose(f);mats.append(local)
  yaw,el,scale,t=camera(f);cams.append([yaw,el,scale,*t])
 np.savez('review/keys.npz',local=mats,cams=cams)
if __name__=='__main__':build()
