from draw import *
from PIL import ImageDraw
p=assets();m=bind()
def group(k):return {i:v for i,v in p.items() if nodes[i]['group']==k}
def fit(a,M,yaw=26,el=19,w=288,h=288,margin=1.17,info=False):
 mat=view(w,h,yaw,el,0,h,(0,0,0))
 bounds=[]
 for i,(v,f,c) in a.items():
  V=mat@M[i]
  pts=v@V[:3,:3].T+V[:3,3]
  bounds.extend([pts.min(0),pts.max(0)])
 lo,hi=np.min(bounds,0),np.max(bounds,0);span=max((hi[0]-lo[0])*h/w,hi[1]-lo[1])*margin
 tar=(np.linalg.inv(mat)@np.r_[((lo+hi)/2),1])[:3]
 C=view(w,h,yaw,el,0,span,tar)
 if info:return C
 return pixels(raster(a,M,C,w,h,S=4,edge=0xff0b1220),0xb2c8d6)
if __name__=='__main__':
 shots=[]
 for label in sys.argv[1:]:
  k,*r=label.split(':')
  shots.append(fit(group(k),m,*map(float,r)))
 if len(shots)%3==0: shots=[np.hstack(shots[i:i+3]) for i in range(0,len(shots),3)]
 Image.fromarray(np.vstack(shots)).save('review/tiles.png')
