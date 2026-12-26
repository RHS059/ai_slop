"""Blender-side stack loader. Invoke through editor.py."""
from pathlib import Path
from mathutils import Vector
import bpy, json, sys, math

source, destination = map(Path,sys.argv[-2:])
config = json.loads(source.read_text())
parts = config['nodes']
unit = config.get('unit',.01)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.name = 'Sprite stack | '+destination.stem.title()
scene.render.engine = 'BLENDER_EEVEE_NEXT'
scene.view_settings.view_transform = 'Standard'
scene.render.film_transparent = False
scene.world = bpy.data.worlds.new('Off-white')
scene.world.color = (.92,.90,.87)
scene.world.use_nodes = True
scene.world.node_tree.nodes['Background'].inputs[0].default_value = (.92,.90,.87,1)

def material(index, node):
    fn = source.parent/f'{index}.png'
    image = bpy.data.images.load(str(fn))
    image.name = node['strip']
    image.pack()
    image.filepath_raw = '//'+node['strip']
    mat = bpy.data.materials.new(node['name'])
    mat.use_nodes = True
    mat.surface_render_method = 'DITHERED'
    tree = mat.node_tree
    tree.nodes.clear()
    def add(kind,x,y):
        n = tree.nodes.new('ShaderNode'+kind)
        n.location=(x,y)
        return n
    sprite = add('TexImage',-620,40)
    sprite.image = image
    sprite.interpolation = 'Closest'
    sprite.extension = 'CLIP'
    glow = add('Emission',-240,-130)
    clear = add('BsdfTransparent',-240,40)
    mix = add('MixShader',20,145)
    surface = add('OutputMaterial',233,145)
    for a,b in [(sprite.outputs['Color'],glow.inputs[0]),(sprite.outputs['Alpha'],mix.inputs[0]),
                (clear.outputs[0],mix.inputs[1]),(glow.outputs[0],mix.inputs[2]),(mix.outputs[0],surface.inputs[0])]:
        tree.links.new(a,b)
    return mat

def planes(index, node, pivot):
    verts,faces,uvs = [],[],[]
    ox,oy,oz = node['origin']
    cell = node.get('cell',1)
    # Less than 0.04 of one layer of separation across all parts.
    offset = .04 * index / len(parts)
    for z,x0,y0,x1,y1,u0,v0,u1,v1 in node['slices']:
        a=len(verts)
        for x,y in ((x0,y0),(x1,y0),(x1,y1),(x0,y1)):
            verts.append(Vector((x+ox,y+oy,z+oz+.5+offset))*cell*unit-pivot)
        faces.append((a,a+1,a+2,a+3))
        uvs.extend(((u0,v0),(u1,v0),(u1,v1),(u0,v1)))
    mesh = bpy.data.meshes.new(node['name']+' layers')
    mesh.from_pydata(verts,[],faces)
    uv = mesh.uv_layers.new(name='Slices')
    for slot,coord in zip(uv.data,uvs):
        slot.uv=coord
    mesh.materials.append(material(index,node))
    mesh.update()
    assert all(len(poly.vertices)==4 and abs(poly.normal.z)>.999 for poly in mesh.polygons)
    return mesh

objects = {}
pivots = {None:Vector((0,0,0))}
groups = {}
for i,n in enumerate(parts):
    name,parent = n['name'],n['parent']
    p = pivots[name] = Vector(n['pivot'])*unit
    mesh = planes(i,n,p) if n.get('slices') else None
    ob = bpy.data.objects.new(name,mesh)
    objects[name] = ob
    scene.collection.objects.link(ob)
    if parent is not None:
        ob.parent = objects[parent]
    if mesh is None:
        ob.empty_display_type='SPHERE'
        ob.empty_display_size=.025
    ob.location = p - pivots[parent]
    if n.get('group') and parent is None:
        g = len(groups)
        groups[n['group']]=ob
        ob.location += Vector((3.3*(g%5-2),3.1*(g//5-2),0))
    ob['Stack layers'] = len(n.get('slices',[]))
    ob['Pivot'] = n['pivot']
    ob['Layer offset'] = .04*i/len(parts)
bpy.context.view_layer.update()
assert len(parts) == len(objects)
assert all(i.packed_file is not None for i in bpy.data.images if i.type=='IMAGE')
write = bpy.data.texts.new('START HERE')
write.write('Root places the character. Rotate the objects at their own origins. Each mesh is a stack of horizontal quads with a single packed atlas. Use Material Preview and a slight elevation above eye level. The final episode renderer reads the original PNG strips. Changes to the Blender copy do not modify the source strips.')
scene['Layer count'] = sum(ob['Stack layers'] for ob in objects.values())
cam = bpy.data.objects.new('Preview',bpy.data.cameras.new('Preview'))
scene.collection.objects.link(cam)
scene.camera=cam
cam.data.type='ORTHO'
cam.data.ortho_scale = 23 if groups else (3.2 if destination.stem=='eggman' else 2.45)
target=Vector((0,0,.65 if groups else cam.data.ortho_scale*.411))
cam.location=target+Vector((2,-8,8 if groups else 3))
cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
scene.render.resolution_x=scene.render.resolution_y=960
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        view=area.spaces.active
        view.overlay.show_overlays=False
        view.region_3d.view_perspective='CAMERA'
        view.shading.type='MATERIAL'
scene.render.image_settings.file_format='PNG'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(destination),compress=True,relative_remap=False)
bpy.ops.wm.open_mainfile(filepath=str(destination),load_ui=False)
parts_now=[ob for ob in bpy.context.scene.objects if ob.type!='CAMERA']
assert len(parts_now)==len(parts)
for ob in parts_now:
    if ob.type=='MESH':
        assert len(ob.data.polygons)==ob['Stack layers']
        assert all(len(poly.vertices)==4 and abs(poly.normal.z)>.999 for poly in ob.data.polygons)
        node=next(n for n in ob.data.materials[0].node_tree.nodes if n.type=='TEX_IMAGE')
        assert node.image.packed_file and node.image.size[0]>0
print(destination.name,len(parts_now),'nodes.',bpy.context.scene['Layer count'],'horizontal quads.')
