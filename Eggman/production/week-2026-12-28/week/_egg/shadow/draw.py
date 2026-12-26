from stacks import *
from math import *
import ctypes as ct,subprocess,sys
lib=ct.CDLL('./paint.so')
I,P=ct.c_int,ct.c_void_p
lib.raster.argtypes=[I,P,I,P,P,P,I,I,P,P,I]
lib.resolve.argtypes=[I,I,I,P,P,ct.c_uint32]
def rot(x=0,y=0,z=0):
 x,y,z=map(radians,(x,y,z))
 return np.array([[cos(z),-sin(z),0],[sin(z),cos(z),0],[0,0,1]])@np.array([[cos(x),0,sin(x)],[0,1,0],[-sin(x),0,cos(x)]])@np.array([[1,0,0],[0,cos(y),-sin(y)],[0,sin(y),cos(y)]])
def view(w,h,yaw=0,el=0,tilt=0,span=315,target=(0,0,138)):
 m=np.eye(4)
 m[:3,:3]=np.array([[1,0,0],[0,0,-1],[0,-1,0]])@rot(0,el,0)@rot(0,0,yaw)@rot(tilt,0,0)
 m[:2]*=h/span;m[:3,3]=[w/2,h/2,0]-m[:3,:3]@target
 return m
def geom(v,f,c):
 return (np.ascontiguousarray(v,'f'),np.ascontiguousarray(f,'i'),np.ascontiguousarray(c,'u4'))
@lru_cache(None)
def assets():
 a=np.load('review/mesh.npz')
 return {i:geom(*(a[str(i)+k] for k in 'vfc'))for i,n in enumerate(nodes) if 'strip' in n}
def bind():
 m=np.stack([np.eye(4) for n in nodes]);m[:,:3,3]=[n['pivot'] for n in nodes];return m
def raster(parts,bones,m,w,h,S=4,edge=0xff080e1d,twoside=0):
 assert S in [1,4]
 buf=np.zeros((h*S,w*S),'u4');z=np.full(buf.shape,-1e10,'f')
 scale=m.copy();scale[:2]*=S
 for i,(v,f,c) in parts.items():
  matrix=(scale@bones[i]).astype('f',order='C')
  lib.raster(len(v),v.ctypes.data,len(f),f.ctypes.data,c.ctypes.data,matrix.ctypes.data,w*S,h*S,buf.ctypes.data,z.ctypes.data,twoside)
 dst=np.zeros((h,w),'u4')
 lib.resolve(w,h,S,buf.ctypes.data,dst.ctypes.data,edge)
 return dst
def pixels(buf,bg=0xb2c2c3):
 a=np.where(buf,buf,bg)
 return np.stack([a>>16,(a>>8)&255,a&255],-1).astype('u1')
def contact(file,frames):
 Image.fromarray(np.column_stack(frames)).save('review/'+file+'.png')
if __name__=='__main__':
 def group(name,W,H,scale,span,target,angs):
  shots=[]
  for angle in angs:
   m=view(W,H,angle,3,0,span,(0,0,target))
   frame=pixels(raster(assets(),bind(),m,W,H))
   shots.append(np.repeat(np.repeat(frame,scale,1),scale,0))
  contact(name,shots)
 group('line',188,308,2,302,140,[0,39,90,180])
 group('face',300,215,1,84,247,[0,35,85,153])
