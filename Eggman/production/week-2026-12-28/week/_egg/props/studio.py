"""Depth, stepped color, shadow and contact passes from the verified saved model."""
from staging import *
from scipy import ndimage as nd
def gather():
 P,Q,_=maps()
 M={int(i):v for i,v in np.load('review/reopened.npz').items()}
 for i in subset(P,'F'):Q[i+2000]=P[i]
 return {**P,**Q},M
def render(P,M,cam,w,h,ratio=1):
 depth=np.full((h*ratio,w*ratio),-1e10,'f')
 rgba=np.zeros_like(depth,'u4')
 m=cam.copy();m[:2]*=ratio
 for i,(v,f,c) in P.items():
  a=(m@M[i]).astype('f',order='C')
  lib.raster(len(v),v.ctypes.data,len(f),f.ctypes.data,c.ctypes.data,a.ctypes.data,w*ratio,h*ratio,rgba.ctypes.data,depth.ctypes.data,0)
 if ratio==1:return rgba,depth
 dst=np.zeros((h,w),'u4')
 lib.resolve(w,h,ratio,rgba.ctypes.data,dst.ctypes.data,0)
 return dst,depth.reshape(h,ratio,w,ratio).max((1,3))
def ground(cam,w,h,depth):
 # Intersect camera rays with the real floor.
 mat=np.linalg.inv(cam);x0=mat[0,3];y0=mat[1,3]
 yy,xx=np.ogrid[:h,:w];yy=yy.astype('f')+.5;xx=xx.astype('f')+.5
 t=-(mat[2,0]*xx+mat[2,1]*yy+mat[2,3])/mat[2,2]
 d=np.maximum(t,depth)
 return tuple((mat[i,0]*xx+mat[i,1]*yy+mat[i,2]*d+mat[i,3]).astype('f') for i in range(3))
def apply(P,M,w,h,el,az,span,center,detail=4,floor=True):
 cam=view(w,h,az,el,0,span,center)
 rgb,z=render(P,M,cam,w,h,detail)
 u,v,d=ground(cam,w,h,z)
 # Directional shadow from an independent, elevated view of all solid parts.
 sun=view(2048,2048,35,59,0,1410,(0,0,128))
 _,dep=render(P,M,sun,2048,2048)
 a,b,c=[(q[0]*u+q[1]*v+q[2]*d+q[3]).astype('f') for q in sun[:3]]
 haze=np.clip(nd.map_coordinates(dep,[b,a],order=0,mode='constant',cval=-1e8)-c-2,0,1)
 mask=(rgb!=0)
 shade=nd.gaussian_filter(haze,.85)
 vey,vex=np.ogrid[:h,:w];y=vey/h;x=vex/w
 u0=0.5-.5*np.cos(np.pi*np.clip((v+40)/620,0,1))
 f=np.clip((v-310)/240,0,1)
 if floor:
  u1,v1=u%120,v%120
  gs=((u//120+v//120)%2).astype('f')
  base=np.array([35,52,78])+gs[...,None]*[3,5,5]
  base[(u1<1.65)|(v1<1.65)]=[9,18,34]
  base[(((u1>1.65)&(u1<3.2))|((v1>1.65)&(v1<3.2)))]=[59,84,105]
  rails=bandv(abs(v),298,302)&bandv(u1,8,112)
  base[rails]=[50,171,190]
  base*=1-.55*(.24*shade+.76*nd.gaussian_filter(shade,w*.006))[...,None]
  # local contact shadows at equipment plinths and feet
  for U,V,W,H,strength in [(-192,71,92,54,.54),(197,18,110,110,.7),(20,-3,24,34,.7),(-23,-3,24,35,.7),(-187,-101,62,47,.68),(-332,202,66,60,.6),(292,256,113,57,.6)]:
   base*=1-strength*np.exp(-((u-U)/W)**2-((v-V)/H)**2)[...,None]
  base=base*(1-u0[...,None])+(np.array([13,26,50])+np.exp(-((x-.5)/.28)**2)[...,None]*[14,29,40])*u0[...,None]
 else:
  base=np.broadcast_to(np.array([11,22,42])+(1-y[...,None])*[9,24,34],(h,w,3)).copy()
  base=base+np.exp(-((x-.5)/.45)**2-((y-.5)/.63)**2)[...,None]*[12,24,26]
 # Thin contact creases. Use the rendered depth field only.
 ao=np.zeros_like(z)
 for r in (1.1,3.4,8.0):
  raised=nd.maximum_filter(z,size=1+2*int(r))
  ao+=np.clip((raised-z)/16,0,1)*(.057 if r>1.5 else .12)
 im=pixels(rgb).astype('f')
 im*=1-(.22*shade+ao)[...,None]
 base[nd.binary_dilation(mask)&~mask]=[4,9,20]
 base[mask]=im[mask]
 R,G,B=np.moveaxis(pixels(rgb).astype('f'),2,0)
 light=np.clip((G-165)/87,0,1)*np.clip((B-R-20)/78,0,1)*mask
 warm=np.clip((R-242)/13,0,1)*np.clip((G-93)/80,0,1)*np.clip((G-B)/135,0,1)*mask
 for a0,k0 in [(light,[22,95,120]),(warm,[86,42,8])]:
  halo=nd.gaussian_filter(a0,w*.006)*.73+nd.gaussian_filter(a0,w*.019)*.65
  base+=halo[...,None]*k0
 return Image.fromarray(np.clip(base,0,255).astype('u1'))
def bandv(t,a,b):return (t>a)&(t<b)
def frames():
 P,M=gather()
 frame=apply(P,M,1536,816,12,4,462,(0,20,166))
 frame.resize((3072,1632),Image.Resampling.NEAREST).save('out/Eggman-Control-Deck.png')
 h={i:a for i,a in P.items()if (1000<=i<2000 or i<1000 and nodes[i]['group']in ['GL','GR','E1','R'])}
 frame=apply(h,M,1008,648,5,6,148,(0,-10,212),floor=False)
 frame.resize((2016,1296),Image.Resampling.NEAREST).save('out/Eggman-Grips.png')
if __name__=='__main__':frames()
