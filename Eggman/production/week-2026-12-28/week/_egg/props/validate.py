from stacks import *
from scipy.ndimage import label
for n in nodes:
 if 'strip'in n:
  v=read(n)>0;j,k=label(v)
  if k>1:print(n['name'],k,sorted(np.bincount(j.ravel())[1:])[-6:])
  assert k==1,n["name"]
  assert n['count']==v.sum()
