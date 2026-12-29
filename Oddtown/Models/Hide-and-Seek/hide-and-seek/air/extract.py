"""Legacy E03 only. Use a separate output directory to preserve the E04 runtime pack.
Blender 4.3.2. Read-only export of the E03 command skiff. Select the Set collection only.
blender -b originals/knux/Knuckles-E03-3D-Project/scenes/Eggman-Winch.blend --python hide/air/extract.py
"""
from pathlib import Path
import bpy, numpy as np, struct, json, gzip
here=Path(__file__).resolve().parent/'legacy-e03'
here.mkdir(exist_ok=True)
bpy.context.scene.frame_set(1)
bpy.context.view_layer.update()
dg = bpy.context.evaluated_depsgraph_get()
parts=[]; data=bytearray()
def unit(vec): return vec/np.maximum(np.linalg.norm(vec,axis=1,keepdims=True),1.e-8)
def field(items,name,size,typ='f'):
    a=np.empty((len(items),size),typ)
    items.foreach_get(name,a.ravel())
    return a
for i,obj in enumerate(bpy.data.collections['Set'].objects):
    if obj.type!='MESH' or not obj.name.startswith('V / '):continue
    ob=obj.evaluated_get(dg)
    m=ob.to_mesh(preserve_all_data_layers=True,depsgraph=dg)
    m.transform(ob.matrix_world)
    m.calc_loop_triangles()
    xyz=field(m.vertices,'co',3)
    v=field(m.loops,'vertex_index',1,'i').ravel()
    f=field(m.loop_triangles,'loops',3,'i')
    attr=m.color_attributes['Paint']
    colors=field(attr.data,'color_srgb',4)
    if attr.domain=='POINT':colors=colors[v]
    colors=np.rint(colors[:,:3]*255).clip(0,255).astype('u1')
    # E03 film.py uses eight normal-only diffusion passes on the flight deck.
    def channels(idx,p):return np.column_stack([np.bincount(idx,weights=p[:,j],minlength=len(xyz)) for j in range(3)])
    n=unit(channels(v,field(m.corner_normals,'vector',3)))
    edges=field(m.edges,'vertices',2,'i');a,b=edges.ravel(),edges[:,::-1].ravel()
    degree=np.bincount(a,minlength=len(n))[:,None]
    for _ in range(8):n=unit(n*(.5*degree)+channels(a,n[b]))
    key=(v.astype('u8')<<32)+(colors[:,0].astype('u4')<<16)+(colors[:,1].astype('u4')<<8)+colors[:,2]
    _,idx,inv=np.unique(key,return_index=True,return_inverse=True)
    f=inv[f];xyz=xyz[v[idx]];n=n[v[idx]];colors=colors[idx]
    print(obj.name,len(xyz),len(f),xyz.min(0).round(3),xyz.max(0).round(3),colors.mean(0).round(1),len(np.unique(colors,axis=0)))
    assert np.abs(xyz).max()<5
    parts.append(([obj.name,i,0],len(xyz),f.size,len(data)))
    data+=np.rint(xyz*6500).astype('<i2').tobytes()
    data+=np.rint(n*127).astype('i1').tobytes()
    data+=colors.tobytes()
    data+=f.astype('<u4').tobytes()
    ob.to_mesh_clear()
assert len(parts)==7
h=json.dumps(parts,separators=(',',':')).encode()
h+=b' '*(-len(h)%4)
p=here/'mobile.bin';p.write_bytes(struct.pack('<I',len(h))+h+data)
(here/'mobile.bin.pack').write_bytes(gzip.compress(p.read_bytes(),6,mtime=0))
print(len(data),'payload bytes',sum(part[2] for part in parts)//3,'triangles')
