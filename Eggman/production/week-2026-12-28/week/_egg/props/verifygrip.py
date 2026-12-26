from staging import *
from scipy.spatial import cKDTree
from scipy.ndimage import binary_erosion
M=actor_pose()
def cells(k):
 a=[]
 for n in nodes:
  if n['group']==k and 'strip'in n:
   mask=read(n)!=0
   t=hold(M,k)
   v=(np.argwhere(mask&~binary_erosion(mask))[:,::-1]+n['origin']+.5)*n['cell']
   a.append(v@t[:3,:3].T+t[:3,3])
 return np.concatenate(a)
for left,right in [('GL','E1'),('GR','R'),('GR','W'),('GR','Q')]:
 a,b=cells(left),cells(right)
 v=cKDTree(a).query(b)[0]
 print(left,right,'contact',int((v<.78).sum()),'overlap',int((v<.42).sum()),'min',round(v.min(),2))
 assert v.min()>=.499 and (v<.78).sum()>0
 for n in nodes:
  if n['group']==left and 'strip'in n:
   mask=read(n)!=0
   a=(b-hold(M,left)[:3,3])/n['cell']-n['origin']
   v=(a>=0).all(1)&(a<mask.shape[::-1]).all(1)
   counts=np.sum(mask[tuple(a[v].astype(int)[:,::-1].T)])
   if counts:print(n['name'],counts)
   assert counts==0
