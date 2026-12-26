from draw import *
from scipy.ndimage import label,generate_binary_structure
from playback import P
from pathlib import Path
def count(a,sep=False):return sum(len(o) for k,o,u,v,c in extract(a,sep))
def simple(a,flat=False):
 vs=[];colors=[]
 for k,o,u,v,c in extract(a,flat=flat):
  vs.append(np.stack((o,o+u,o+u+v,o+v),1))
  colors.append(c)
 v=np.concatenate(vs).reshape(-1,3)-np.array(a.shape)[::-1]*.5
 return geom(v,np.arange(len(v)).reshape(-1,4),np.concatenate(colors))
def box(w,q,h,rgb=0):return np.full((h,q,w),rgb|0xff000000,'u4')
def ext(img):
 y,x=np.where(img);return int(np.ptp(x)+1),int(np.ptp(y)+1)
def test():
 a=box(1,1,1);b=box(1,1,2);block=box(5,9,3)
 assert (count(a),count(b),count(b,True))==(6,10,12)
 print('One cell, two joined, two separated:',count(a),count(b),count(b,True))
 identity=np.array([np.eye(4)])
 def roll(r,shape=block):
  return raster({0:simple(shape)},identity,view(31,31,0,90,r,31,(0,0,0)),31,31,edge=0)
 assert ext(roll(0))==(5,9) and ext(roll(90))==(3,9)
 assert roll(0)[15,15]==0xff000000
 assert np.array_equal(roll(0),roll(360))
 print('Top-down block and edge-on block:',ext(roll(0)),ext(roll(90)))
 transform=np.repeat(identity,2,axis=0);transform[1,2,3]=2
 tiles=[simple(box(1,1,1,c))for c in [0x48bbee,0xf44200]]
 for o in [(0,1),(1,0)]:
  img=raster({i:tiles[i]for i in o},transform,view(9,9,0,90,0,9,(0,0,0)),9,9,edge=0)
  assert img[4,4]==0xfff44200
 print('Opaque black, depth order independence: passed')
 for n in [7,8,9,16]:
  buf=np.zeros(16,'u4');buf[:n//2]=0xffffffff;buf[n//2:n]=0xff000000
  dst=np.zeros(1,'u4');lib.resolve(1,1,4,buf.ctypes.data,dst.ctypes.data,0)
  assert dst[0]==(0xff000000 if n>=8 else 0)
 print('4x4 resolve matches half coverage, RGB tie break and majority')
 # One pixel of height per layer, 3/4 squash, orthographic flat path.
 def flat(a,angle,spacing=1,squash=.75):
  m=view(41,41,angle,90,0,41,(0,0,0));m[1]*=squash;m[1,3]=20.5+spacing*.5;m[1,2]=-spacing
  return raster({0:simple(a,True)},identity,m,41,41,S=1,edge=0,twoside=1)
 assert ext(flat(block,90))[0]==9
 assert ext(flat(block,0,0,1))==(5,9)
 assert ext(flat(block,0,1,1))==(5,11)
 print('Flat fallback extents at 0, 90 degrees and zero spacing:',ext(flat(block,0)),ext(flat(block,90)),ext(flat(block,0,0,1)))
 for n in nodes:
  if 'strip' not in n:continue
  grid=read(n);assert np.count_nonzero(grid)==n['count']
  _,num=label(grid!=0,generate_binary_structure(3,3))
  if num>1:print(n['name'],num,'islands')
 try:
  read(dict(nodes[2],size=[1,1,1]))
 except ValueError: pass
 else:raise AssertionError('Failed to reject mis-sized sheet')
 print('34 strips, 100 percent occupancy match. Bad dimensions rejected.')
 print('Testing 361 frames of the actual assembled character...',flush=True)
 pal=set(int(k)|0xff000000 for k in setup['palette'])|{0,0xff080e1d}
 M=bind();frames=[];low=10**8
 for r in range(361):
  camera=view(320,320,0,90,r,320,(0,0,137))
  im=raster(assets(),M,camera,320,320)
  if r==0:first=im
  if r%90==0:frames.append(pixels(im))
  low=min(low,np.count_nonzero(im))
  assert np.count_nonzero(im)>0
  assert set(np.unique(im)).issubset(pal)
 assert np.array_equal(first,im)
 print('Minimum visible pixels',low,'all colors in palette. 0 and 360 identical.')
 contact('roll',frames[:4])
 # Test the loaded animation on each frame.
 assert np.allclose(P[0],bind(),atol=.00005)
 assert np.allclose(P[311],bind(),atol=.00005)
 assert np.allclose(P[-1],bind(),atol=.00005)
 assert np.max(abs(np.linalg.det(P[:,:,:3,:3])-1))<.00001
 print('Neutral at 1, 312 and 384. Rigid matrices on all frames.')
 for limb in ['Toe.R','Toe.L']:
  k=names.index(limb);v=assets()[k][0]
  ht=np.array([(v@m[2,:3]+m[2,3]).min() for m in P[:,k]])
  print(limb,'contact range in art pixels',round(float(ht.min()),3),round(float(ht.max()),3))
  assert ht.min()>-.05
  if limb=='Toe.R':assert np.max(np.abs(ht))<.05
 print('All checks passed.')
test()
