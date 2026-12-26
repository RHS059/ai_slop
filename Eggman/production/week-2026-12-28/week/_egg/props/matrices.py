from staging import *
N={n['name']:n for n in nodes}
GR={g['id']:g for g in setup['groups']}
M=actor_pose()
stagebones={}
assemble(stagebones,stage(),offsets())
for i in subset(assets(),'F'):stagebones[i+2000]=extra()['table'][1]@translate(nodes[i]['pivot'])
for i,n in enumerate(actor):
 if n['name'] in M:stagebones[1000+i]=M[n['name']]
for nm,num in [('L',1100),('R',1101)]:stagebones[num]=M['Socket.'+nm]
# Portable, centered assets. Park them on a separate inspection scene.
catalog={
 'J':(-408,-292,1),'R':(-315,-287,26),'Q':(-237,-287,27),'W':(-155,-287,37),'B':(-72,-287,0),
 'GR':(22,-278,18),'GL':(102,-278,13),
 'T':(-385,0,0),'C':(-205,-84,0),'D':(0,0,0),'P':(226,0,0),'H':(375,0,0),
 'V':(-366,348,0),'A':(232,369,0),'F':(-67,289,0),'L':(-71,150,-1.5)}
for i in range(7):catalog['E'+str(i+1)]=(170+i*48,-283,0)
lib={}
assemble(lib,{k:translate(p) for k,p in catalog.items()},{})
# Cargo lid cannot overlap handle of its neighbors. Hinge at rear.
links={};labels={}
for i,n in enumerate(nodes):
 links[i]=None if n['parent']==None else names.index(n['parent'])
 labels[i]=n['name'] if n['parent'] else n['group']+'  |  '+GR[n['group']]['label']
for i,n in enumerate(actor):
 if n['name']in M:
  labels[1000+i]=n['name']
  links[1000+i]=None if n['parent']==None else an.index(n['parent'])+1000
for j,q in enumerate(['L','R']):
 labels[1100+j]='Grip.'+q;links[1100+j]=1000+an.index('LowerArm.'+q)
for j in range(len(nodes)):
 if nodes[j]['group']=='F':
  links[j+2000]=links[j]+2000 if links[j]!=None else None
  labels[j+2000]='Tools · '+labels[j]
  stagebones[j+2000]=extra()['table'][1]@translate(nodes[j]['pivot'])
special={names.index('GL'):1100,names.index('GR'):1101,names.index('R'):1101,names.index('E1'):1100,names.index('B'):names.index('T / Cabinet'),names.index('H'):names.index('F'),names.index('J'):names.index('F')}
def pack(dic):return {str(k):[v.tolist() if hasattr(v,'tolist') else v for v in values] for k,values in dic.items()}
Path('review/place.json').write_text(json.dumps(dict(stage=pack({k:(labels[k],special.get(k,links[k]),v) for k,v in stagebones.items()}),lib=pack({k:(labels[k],links[k],v) for k,v in lib.items()})),indent=1))
