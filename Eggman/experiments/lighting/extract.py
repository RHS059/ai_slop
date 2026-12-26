"""Export E03's evaluated geometry, authored corner colors and camera for an EGL still."""
from pathlib import Path
import bpy
import json
import time
import numpy as np

started=time.perf_counter()
root=Path(__file__).resolve().parent
sc=bpy.context.scene
dep=bpy.context.evaluated_depsgraph_get()
cam=sc.camera
projection=cam.calc_matrix_camera(dep,x=1080,y=1920)
frustum=np.array(projection @ cam.matrix_world.inverted())
data=dict(camera=dict(matrix=np.array(cam.matrix_world).T.ravel().tolist(),fov=cam.data.angle_y,focus=cam.data.dof.focus_distance),batches=[],lights={})
batches={}
hero={'Knuckles','Gem','Paint','Emerald | Strap handles'}
def field(block,name,n,dtype=np.float32):
    result=np.empty(len(block)*n,dtype=dtype)
    block.foreach_get(name,result)
    return result.reshape(-1,n)
def props(mat):
    p=mat.node_tree.nodes.get('Principled BSDF')
    color=list(p.inputs['Base Color'].default_value[:3]) if p else [.55,.55,.55]
    ramps=[n for n in mat.node_tree.nodes if n.type=='VALTORGB']
    if ramps:
        points=ramps[0].color_ramp.elements
        color=list(points[0].color[:3]);end=list(points[-1].color[:3])
    else:end=color
    return dict(color=color,high=end,rough=p.inputs['Roughness'].default_value if p else .5,metal=p.inputs['Metallic'].default_value if p else 0,emission=p.inputs['Emission Strength'].default_value if p else 0)
for ob in sc.objects:
    if ob.hide_render:continue
    if ob.type=='LIGHT':
        data['lights'][ob.name]=dict(position=list(ob.matrix_world.translation),energy=ob.data.energy,color=list(ob.data.color),type=ob.data.type)
        continue
    if ob.type not in {'MESH','CURVE'} or not ob.active_material:continue
    ev=ob.evaluated_get(dep)
    name=ob.active_material.name
    cat=ob.users_collection[0].name
    layer='hero' if cat in hero else 'base' if cat=='Sanctuary | Emerald altar' else 'land'
    world=np.array(ev.matrix_world,dtype='f')
    if layer=='land':
        corners=np.asarray(ev.bound_box)@world[:3,:3].T+world[:3,3]
        scr=corners@frustum[:,:3].T+frustum[:,3]
        if any(np.any(np.all(sign*scr[:,:3]>scr[:,3,None]*1.015,axis=0))for sign in (-1,1)):continue
    me=ev.to_mesh()
    me.calc_loop_triangles()
    if not me.loop_triangles:
        ev.to_mesh_clear()
        continue
    pos=field(me.vertices,'co',3)@world[:3,:3].T+world[:3,3]
    normal=field(me.corner_normals,'vector',3)@np.linalg.inv(world[:3,:3])
    normal/=np.maximum(np.linalg.norm(normal,axis=1,keepdims=True),.000001)
    idx=field(me.loops,'vertex_index',1,np.int32).ravel()
    triangles=field(me.loop_triangles,'loops',3,np.int32).ravel()
    # Average the character's shading normals locally. Keep silhouettes and facet normals.
    if name in ('E03 | Scarlet','E03 | Gloves') and len(idx) > 150:
        n=len(pos)
        def sum_channels(ids,vectors):
            return np.column_stack([np.bincount(ids,weights=vectors[:,j],minlength=n) for j in range(3)])
        def unit(a):
            return a/np.maximum(.000001,np.linalg.norm(a,axis=1,keepdims=True))
        vn=unit(sum_channels(idx,normal))
        edges=field(me.edges,'vertices',2,np.int32)
        left=edges.ravel()
        right=edges[:,::-1].ravel()
        degree=np.bincount(left,minlength=n)[:,None]
        for _ in range(8):
            vn=unit(vn*(degree*.5)+sum_channels(left,vn[right]))
        normal=vn[idx]
    attr=me.color_attributes.get('Paint')
    c=np.ones((len(idx),3),dtype=np.float32)
    if attr is not None:
        col=field(attr.data,'color',4)[:,:3]
        c=col if attr.domain=='CORNER' else col[idx]
    bat=batches.setdefault((layer,name),dict(layer=layer,material=name,**props(ob.active_material),geometry=[],indices=[],count=0))
    bat['geometry'].append(np.column_stack([pos[idx],normal,c]).astype('<f4'))
    bat['indices'].append(triangles+bat['count']);bat['count']+=len(idx)
    ev.to_mesh_clear()
with (root/'geometry.bin').open('wb')as f:
    for bat in batches.values():
        geometry=np.vstack(bat.pop('geometry'));idx=np.hstack(bat.pop('indices')).astype('<u4')
        # Mesh corners often share both normal and color. Reindex exact matches.
        rec=geometry.view('V36').ravel()
        _, keep, replace=np.unique(rec,return_index=True,return_inverse=True)
        geometry=geometry[keep]
        idx=replace.ravel()[idx].astype('<u4')
        bat['count']=len(geometry)
        bat['start']=f.tell();geometry.tofile(f)
        bat['index']=f.tell();bat['elements']=len(idx)
        idx.tofile(f);data['batches'].append(bat)
data['export_seconds']=time.perf_counter()-started
(root/'manifest.json').write_text(json.dumps(data,indent=1))
print(len(batches),'batches',sum(b['elements']//3 for b in batches.values()),'triangles',data['export_seconds'],'seconds')
