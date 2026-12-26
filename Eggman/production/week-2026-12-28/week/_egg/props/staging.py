from draw import *
actor=json.loads(Path('actor/model.json').read_text())['nodes']
an=[n['name']for n in actor]
def translate(vec):
 a=np.eye(4);a[:3,3]=vec;return a
def spin(ax=0,ay=0,az=0):
 m=np.eye(4);m[:3,:3]=rot(ay,ax,az);return m
def point(P,Q):
 a,b=[v/np.linalg.norm(v) for v in (P,Q)]
 x,y,z=np.cross(a,b);k=np.array([[0,-z,y],[z,0,-x],[-y,x,0]])
 m=np.eye(4);m[:3,:3]+=k+k@k/(1+np.dot(a,b));return m
def actor_pose():
 piv=np.array([n['pivot']for n in actor])*.5
 world={};M={}
 for i,n in enumerate(actor):
  name=n['name'];parent=n['parent']
  if i in range(13,19) or i in range(26,32):continue
  T=np.eye(4) if parent is None else world[parent]@translate(-piv[an.index(parent)])
  if i in (10,23):
   v=([31,-20,-19] if i==10 else [-28,-17,-28])
   m=translate(piv[i])@point(piv[i+1]-piv[i],np.array(v))
  elif i in (11,24):
   v=([6,-37,23] if i==11 else [-7,-42,-6])
   m=translate((T@np.r_[piv[i],1])[:3])@point(piv[i+2]-piv[i],np.array(v))
  else:m=T@translate(piv[i])
  if i==5:m=m@spin(-8,3,23)
  M[name]=world[name]=m
 for i,side in [(13,'L'),(26,'R')]:
  M['Socket.'+side]=translate((M[an[i-2]]@np.r_[piv[i]-piv[i-2],1])[:3])
 return M
def hold(M,k):
 if k in ('GL','GR'):return M['Socket.'+k[1]]
 if k=='E1':return M['Socket.L']@translate([0,-12,15])
 if k in ('W','R','Q'):return M['Socket.R']@translate([0,-17,0])
def subset(P,k):
 return {i:v for i,v in P.items() if nodes[i]['group']==k}
def assign(K,X,bones):
 for i,n in enumerate(nodes):
  if n['group']==K:bones[i]=X@translate(n['pivot'])
def maps():
 P=assets();M=actor_pose();A=np.load('review/actor.npz')
 Q={i+1000:geom(*(A[str(i)+k] for k in 'vfc'))for i,n in enumerate(actor)if n['name'] in M and 'strip'in n}
 bones={i+1000:M[n['name']] for i,n in enumerate(actor)if n['name']in M}
 for k in ['GL','GR','E1','W','Q','R']:assign(k,hold(M,k),bones)
 return P,Q,bones
if __name__=='__main__':
 P,Q,b=maps()
 shots=[]
 for ang,el,tool in [(0,6,'R'),(40,14,'R'),(-42,7,'W'),(86,0,'Q')]:
  pool={**Q,**subset(P,'GL'),**subset(P,'GR'),**subset(P,'E1'),**subset(P,tool)}
  shots.append(pixels(raster(pool,b,view(368,370,ang,el,0,226,(0,-18,201)),368,370),0xb4cedf))
 Image.fromarray(np.vstack([np.hstack(shots[:2]),np.hstack(shots[2:])])).save('review/hands.png')
 for k,a in actor_pose().items():
  if 'Socket' in k:print(k,a[:3,3])
def stage():
 # All working dimensions in centimetres.
 M=actor_pose()
 G={k:hold(M,k) for k in ['GL','GR','R','E1']}
 def at(k,x,y,z,a=0,b=0,c=0):G[k]=translate([x,y,z])@spin(b,c,a)
 at('T',-192,71,0,22)
 at('D',197,18,0,-6)
 for i in range(1,7):
  a=-pi/2+i*2*pi/7
  G['E'+str(i+1)]=G['D']@translate([round(76*cos(a)),round(76*sin(a)),[0,152,182,195,174,186,147][i]])@spin(0,0,6+i*31)
 at('F',290,252,0,0)
 at('H',317,251,115.5,204)
 at('P',-332,202,0,12)
 at('C',-187,-101,0,-12)
 G['B']=G['T']@translate([54,12,243])
 # Open diary and service tools stored on the bench.
 at('J',235,234,121,-4,-90)
 at('Q',-666,-100,126.5,31,-90)
 at('W',-596,-100,122.5,-13,-90)
 at('L',195,-146,-1.5,4)
 at('A',718,83,0,-41)
 at('V',-726,148,4,28)
 return G
def offsets():
 return {'J / Cover': spin(0,0,-168),'J / Leaf':spin(0,0,-37),'A / Cradle':spin(-13),'C / Handle':spin(-74)}
def assemble(pos,G,R):
 world={}
 for i,n in enumerate(nodes):
  a=n['group'];par=n['parent']
  if not par:world[i]=G[a]@translate(n['pivot'])
  else:
   j=names.index(par)
   world[i]=world[j]@translate(np.subtract(n['pivot'],nodes[j]['pivot']))@R.get(n['name'],np.eye(4))
 pos.update(world)
def extra():
 return {'table':('F',translate([-631,-100,0]))}
if __name__=='__main__':
 assemble(b,stage(),offsets())
 for i in subset(P,'F'):
  Q[i+2000]=P[i]
  b[i+2000]=extra()['table'][1]@translate(nodes[i]['pivot'])
 for theta,e,w,h,span,ctr,f in [(4,12,1280,655,425,(0,20,176),'set'),(-6,14,1120,618,451,(0,0,170),'med')]:
  im=raster({**P,**Q},b,view(w,h,theta,e,0,span,ctr),w,h)
  Image.fromarray(pixels(im,0x162c48)).save('review/'+f+'.png')
