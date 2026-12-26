"""Run with Blender 4.3 to check the complete editable opening and neutral rig."""
from pathlib import Path
import bpy
root = Path(__file__).resolve().parent / 'scenes'
shots = [('Knuckles', 0, 0), ('Eggman-Paint', 0, 240), ('Knuckles-Emerald', 240, 264), ('Eggman-Winch', 504, 96)]
for name,start,count in shots:
    path = root / (name+'.blend')
    bpy.ops.wm.open_mainfile(filepath=str(path),load_ui=False)
    scene=bpy.context.scene
    assert scene.camera and scene.camera.data.type=='PERSP'
    assert scene['Source frame']==start and scene.render.fps==60
    assert not bpy.data.libraries and not bpy.data.sounds
    assert not [im for im in bpy.data.images if im.type=='IMAGE']
    if name.startswith('Eggman'):
        assert 'Moustache' in scene.objects and 'Goggles' in scene.objects
    for sign in ['.L','.R']:
        types=['UpperArm','LowerArm','Hand','Thumb','UpperLeg','LowerLeg','Foot']
        if name.startswith('Knuckles'):
            types+=['Eye','Pupil']
        for part in types:
            ob=scene.objects[part+sign]
            assert ob.type=='MESH' and min(ob.dimensions)>0 and ob.parent,ob.name
    for obj in scene.objects:
        if obj.type=='MESH' and obj.name.startswith('Cloud'):
            assert len(obj.data.polygons)>80 and obj.visible_camera and min(obj.scale)>0
            assert obj.location.length>600 and obj.data.materials[0].use_nodes
        elif obj.type=='MESH':
            assert len(obj.data.polygons)>0 and 'Paint' in obj.data.color_attributes
    if count:
        assert scene.frame_start==1 and scene.frame_end==count and scene['Frame step']==1
        assert scene.camera.animation_data and len(scene.world.node_tree.nodes)>7
        clouds=[ob for ob in scene.objects if ob.name.startswith('Cloud')]
        assert len(clouds)>1000 and max(ob.location.length for ob in clouds)>4000
        if name=='Eggman-Winch':
            assert any(obj.animation_data for obj in bpy.data.collections['Winch'].objects)
        else:
            assert 'E3 / Facet' in scene.objects
            if name=='Eggman-Paint':
                for key in ['Brush','Paint']:
                    assert any(obj.animation_data for obj in bpy.data.collections[key].objects)
        for obj in (scene.camera,scene.objects['Head']):
            assert obj.animation_data
            assert all(len(curve.keyframe_points)==count for curve in obj.animation_data.action.fcurves)
        scene.frame_set(1)
        head=scene.objects['Head'].matrix_world.copy()
        cam=scene.camera.matrix_world.copy()
        scene.frame_set(count)
        assert head!=scene.objects['Head'].matrix_world and cam!=scene.camera.matrix_world
    print(path.name,'checked',len(scene.objects),'objects and',len(bpy.data.actions),'motion tracks.')
