"""Batched CPU triangle renderer with directional shadows and a shared depth buffer."""
from pathlib import Path
from math import cos,sin,radians
import json,ctypes as ct
import numpy as np
from functools import lru_cache
from PIL import Image
base=Path(__file__).resolve().parent
lib=ct.CDLL(str(base/'paint.so'))
I,P,F=ct.c_int,ct.c_void_p,ct.c_float
lib.normals.argtypes=[I,P,I,P,P]
lib.draw.argtypes=[I,P,P,I,P,P,P,P,I,I,F,P,P,P,P,I,I]
lib.resolve.argtypes=[I,I,I,F,P,P,P,P,P,F]
lib.sky.argtypes=[I,I,F,P,P,P,I,P]
lib.mist.argtypes=[I,I,I,F,P,P,F]
for op in [lib.normals,lib.draw,lib.resolve,lib.sky,lib.mist]:op.restype=None
def rot(x=0,y=0,z=0):
 x,y,z=map(radians,(x,y,z))
 return np.array([[cos(z),-sin(z),0],[sin(z),cos(z),0],[0,0,1]])@np.array([[cos(x),0,sin(x)],[0,1,0],[-sin(x),0,cos(x)]])@np.array([[1,0,0],[0,cos(y),-sin(y)],[0,sin(y),cos(y)]])
def view(w,h,yaw=0,el=0,tilt=0,span=315,target=(0,0,138)):
 m=np.eye(4)
 m[:3,:3]=np.array([[1,0,0],[0,0,-1],[0,-1,0]])@rot(0,el,0)@rot(0,0,yaw)@rot(tilt,0,0)
 m[:2]*=h/span;m[:3,3]=[w/2,h/2,0]-m[:3,:3]@target
 return m
def color(q):
 if isinstance(q,str):return int(q.lstrip('#'),16)
 return int(q)
def geom(vertices,faces,colors,smooth=False,cull=False):
 v=np.ascontiguousarray(vertices,'f')
 f=np.ascontiguousarray(faces,'i')
 if np.isscalar(colors):c=np.full(len(f),color(colors),'u4')
 else:
  try:c=np.ascontiguousarray(colors,'u4')
  except ValueError:c=np.array([color(t)for t in colors],'u4')
 if f.ndim!=2 or len(v.shape)!=2 or v.shape[1]!=3 or len(c)!=len(f) or f.shape[1] not in (3,4):raise ValueError((v.shape,f.shape,c.shape))
 if f.min()<0 or f.max()>=len(v):raise ValueError('Invalid triangle indices')
 if f.shape[1]==4:
  f=np.ascontiguousarray(f[:,[0,1,2,0,2,3]].reshape(-1,3))
  c=c.repeat(2)
 n=np.zeros_like(v)
 if smooth:lib.normals(len(v),v.ctypes.data,len(f),f.ctypes.data,n.ctypes.data)
 return (v,f,c,n,smooth,cull)
@lru_cache(None)
def rig(k):
 if k=="E3":
  from gemstone import emerald
  return emerald(geom)
 key=k if k.islower() else 'props'
 if key=='eggman':key='model'
 ns=json.loads((base/'meshes'/f'{key}.json').read_text())['nodes']
 if key=='props':ns=[n for n in ns if n['group']==k]
 if not ns:raise KeyError(k)
 piv={n['name']:np.array(n['pivot']) for n in ns};piv[None]=np.zeros(3)
 fk=[(n['name'],n['parent'],piv[n['name']]-piv[n['parent']])for n in ns]
 with np.load(base/'meshes'/f'{key}.npz') as a:
  parts={n['name']:geom(*(a[str(n['mesh'])+q]for q in 'vfc'),smooth=True,cull=True)for n in ns if 'mesh'in n}
 return parts,fk
def bind(fk):
 b={None:np.eye(4)}
 for name,parent,p in fk:
  t=np.eye(4);t[:3,3]=p;b[name]=b[parent]@t
 return b
class Frame:
 def __init__(self,w,h,S=1,bg=0xff203245,focal=850,depth_scale=None,shadows=True,exposure=1):
  self.w=w*S;self.h=h*S;self.S=S;self.focal=focal*S;self.depth_scale=depth_scale;self.exposure=exposure
  size=(self.h,self.w)
  if np.isscalar(bg):self.rgb=np.full(size,color(bg),'u4')
  else:
   q=np.asarray(bg,dtype='u4')
   if q.ndim==3:q=(q[:,:,0]<<16)|(q[:,:,1]<<8)|q[:,:,2]
   if q.shape!=size:q=q.repeat(S,0).repeat(S,1)
   if q.shape!=size:raise ValueError(('background shape',q.shape,size))
   self.rgb=np.array(q,'u4',copy=True,order='C')
  self.depth=np.full(size,-1e10,'f')
  self.nor=np.zeros((*size,3),'f')
  self.map=np.full((self.h*2,self.w*2),-1e10,'f')if shadows else None
  self.map_ptr=self.map.ctypes.data if shadows else None
  self.ptr=self.rgb.ctypes.data,self.depth.ctypes.data,self.nor.ctypes.data
 def draw(self,parts,bones,m):
  for name,g in parts.items():
   if name in bones:self.add(g,m@bones[name])
 def add(self,geo,m):
  v,f,c,n,smooth,cull=geo
  matrix=np.array(m,dtype='f',order='C',copy=True)
  if matrix.shape!=(4,4):raise ValueError(matrix.shape)
  matrix[2]*=np.linalg.norm(matrix[0,:3]) if self.depth_scale is None else self.depth_scale
  matrix[:3]*=self.S
  normal=np.eye(4,dtype='f')
  try:normal[:3,:3]=np.linalg.inv(matrix[:3,:3]).T
  except np.linalg.LinAlgError:return
  lib.draw(len(v),v.ctypes.data,n.ctypes.data,len(f),f.ctypes.data,c.ctypes.data,matrix.ctypes.data,normal.ctypes.data,self.w,self.h,self.focal,*self.ptr,self.map_ptr,smooth,cull)
 def resolve(self):
  dst=np.empty((self.h//self.S,self.w//self.S),'u4')
  lib.resolve(self.w,self.h,self.S,self.focal,*self.ptr,self.map_ptr,dst.ctypes.data,self.exposure)
  if getattr(self,'metres',None):
   lib.mist(self.w,self.h,self.S,self.focal,self.depth.ctypes.data,dst.ctypes.data,self.metres/self.S)
  return dst
 def image(self):
  a=self.resolve()
  return Image.frombuffer('RGBA',(a.shape[1],a.shape[0]),a.tobytes(),'raw','BGRA',0,1).convert('RGB')
def raster(parts,bones,m,w,h,S=1,**kw):
 frame=Frame(w,h,S,**kw);frame.draw(parts,bones,m)
 return frame.resolve()

