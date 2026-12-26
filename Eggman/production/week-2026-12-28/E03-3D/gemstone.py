"""Octagonal pavilion, polished girdle and triangular step crown."""
import numpy as np
from math import cos,sin,pi
def emerald(geometry):
 v=[];f=[];c=[]
 def point(x,y,z):
  i=len(v);v.append((x,y,z-12));return i
 def cut(radius,z,rotation=0):
  r=radius/cos(pi/8)
  return [point(r*cos(pi/4*(i+.5)+rotation),r*sin(pi/4*(i+.5)+rotation),z) for i in range(8)]
 def tri(a,b,d,col):
  f.append((a,b,d));c.append(col)
 colors=(0x052c37,0x025142,0x027251,0x009862,0x03c97a,0x27ec9c,0x74ffb7,0xd5ffdd)
 inset=cut(.65,0)
 apex=point(0,0,0)
 lower=cut(16,14.7)
 waist=cut(16,15.4)
 crown=cut(16,16.3)
 mid=cut(11.17,21.19,pi/8)
 table=cut(9.7,24)
 top=point(0,0,24)
 for i in range(8):
  j=(i+1)%8
  v0=np.array(v[lower[i]]);v1=np.array(v[lower[j]])
  pt=(v0+v1)*.5;pt_xy=pt[:2]*(9.4/16)
  split=point(*pt_xy,8.12)
  lvl=[3,4,2,1,2,4,3,2][i]
  tri(lower[j],lower[i],split,colors[lvl+1]);tri(inset[j],lower[j],split,colors[lvl]);tri(inset[i],split,lower[i],colors[lvl-1])
  tri(inset[i],inset[j],split,colors[lvl]);tri(inset[j],inset[i],apex,colors[0])
  for a,b,mat in [(lower,waist,1),(waist,crown,6)]:
   tri(a[i],a[j],b[j],colors[mat]);tri(a[i],b[j],b[i],colors[mat])
  tri(crown[i],crown[j],mid[i],colors[[4,5,4,3,4,5,4,3][i]])
  tri(mid[i],table[j],table[i],colors[7 if i in [3,4,5] else 5])
  tri(mid[i],crown[j],table[j],colors[4 if i%2 else 6])
  tri(crown[i],mid[i],table[i],colors[3 if i%2 else 5])
  tri(table[i],table[j],top,colors[[5,4,5,6,7,6,5,4][i]])
 return {'E3 / Facet':geometry(v,f,c)},[('E3',None,np.array([0.,0.,12.])),('E3 / Facet','E3',np.zeros(3))]
