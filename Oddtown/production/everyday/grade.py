"""Regrade the square by changing existing paving, ground slabs and foundations."""
import math, struct, copy

def reshape(g,body,terrain):
    north,south,rise=[float(terrain[k]) for k in ('north','south','rise')]
    if not (-7.6<=north<=-6.5 and 3.9<=south<=4.4 and 0<rise<=5.5):
        raise ValueError('Grade exceeds the pavement and door footprint')
    roots=g['scenes'][0]['nodes']
    def height(z):return rise*min(1,max(0,(south-z)/(south-north)))
    def vec(a):
        acc=g['accessors'][a];view=g['bufferViews'][acc['bufferView']]
        assert acc['type']=='VEC3' and acc['componentType']==5126 and view.get('byteStride',12)==12
        return acc,view.get('byteOffset',0)+acc.get('byteOffset',0)
    def point(a,i):return struct.unpack_from('<fff',body,a+12*i)
    def write(a,i,v):struct.pack_into('<fff',body,a+12*i,*v)
    # Door pivots own child meshes. Lift these and the north houses as rigid structures.
    for idx in list(roots):
        node=g['nodes'][idx];name=node['name']
        if name.startswith(('HilltopManor.','Manor.','Hills.','BackgroundHouse','Windows.','Door.','Windowboxes.','Shrubs.')):
            node.setdefault('translation',[0.,0.,0.])[1]+=rise
            continue
        if name.startswith(('Floor.grass','Floor.Square.path','Grass.Verge','Curbs.')):
            primitive=g['meshes'][node['mesh']]['primitives'][0]
            a,o=vec(primitive['attributes']['POSITION'])
            lo=a['min'][2];hi=a['max'][2]
            roots.remove(idx)
            for part,(z0,z1) in enumerate([(lo,north),(north,south),(south,hi)]):
                if z0>=z1:continue
                scale=(z1-z0)/(hi-lo);slope=(height(z1)-height(z0))/(z1-z0)
                dz=z0-scale*lo
                clone=copy.deepcopy(node)
                clone['name']=name+'_'+str(part)
                # Shear is baked into the GLB vertex data for the grade between the two terraces.
                mesh=copy.deepcopy(g['meshes'][node['mesh']])
                clone['mesh']=len(g['meshes']);g['meshes'].append(mesh)
                for key in ('POSITION','NORMAL'):
                    attr=mesh['primitives'][0]['attributes']
                    acc,o=vec(attr[key]);new=copy.deepcopy(acc)
                    attr[key]=len(g['accessors']);g['accessors'].append(new)
                    new['bufferView']=len(g['bufferViews']);off=len(body)
                    g['bufferViews'].append(dict(buffer=0,byteOffset=off,byteLength=12*new['count'],target=34962))
                    values=[]
                    for i in range(new['count']):
                        x,y,z=point(o,i)
                        if key=='POSITION':
                            z=z*scale+dz;y+=height(z)+(.003 if name.startswith('Floor.Square.path') else 0)
                        else:
                            z-=slope*y;r=math.hypot(x,y,z);x,y,z=x/r,y/r,z/r
                        body.extend(struct.pack('<fff',x,y,z));values.append(point(off,i))
                    if 'min' in new:
                        new['min']=[min(axis) for axis in zip(*values)]
                        new['max']=[max(axis) for axis in zip(*values)]
                roots.append(len(g['nodes']));g['nodes'].append(clone)
            continue
        assert name.startswith(('Floor.Pavers','Lamp.','Tree.')),name
        for p in g['meshes'][node['mesh']]['primitives']:
            acc,off=vec(p['attributes']['POSITION']);_,n=vec(p['attributes']['NORMAL']);values=[]
            for i in range(acc['count']):
                x,y,z=point(off,i)
                if name.startswith('Floor.Pavers') and north<z<south:
                    nx,ny,nz=point(n,i);nz+=ny*rise/(south-north);r=math.hypot(nx,ny,nz)
                    write(n,i,(nx/r,ny/r,nz/r))
                if name.startswith('Lamp.'):
                    zref=-6.0 if z<-4 else (-3.2 if z< -2.8 else -2.4)
                else:zref=z
                write(off,i,(x,y+height(zref),z));values.append(point(off,i))
            acc['min']=[min(axis)for axis in zip(*values)]
            acc['max']=[max(axis)for axis in zip(*values)]
    g['buffers'][0]['byteLength']=len(body)
