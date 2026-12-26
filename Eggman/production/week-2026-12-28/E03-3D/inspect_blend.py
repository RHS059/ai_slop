"""Run with Blender 4.3 to check saved mesh and keyframe data."""
from pathlib import Path
import bpy
for path in sorted((Path(__file__).resolve().parent/'scenes').glob('*.blend')):
    bpy.ops.wm.open_mainfile(filepath=str(path),load_ui=False)
    scene=bpy.context.scene
    assert scene.camera and scene.camera.data.type=='PERSP'
    for sign in ['.L','.R']:
        types=['Eye','Pupil','UpperArm','LowerArm','Hand','Thumb','UpperLeg','LowerLeg','Foot']
        for part in types:
            ob=scene.objects[part+sign]
            assert ob.type=='MESH' and min(ob.dimensions)>0 and ob.parent
    assert not [im for im in bpy.data.images if im.type=='IMAGE']
    for obj in scene.objects:
        if obj.type=='MESH':
            assert len(obj.data.polygons)>0 and 'Paint' in obj.data.color_attributes
    if len(bpy.data.actions):
        s=scene.objects['Head']
        scene.frame_set(1)
        first=s.matrix_world.copy()
        scene.frame_set(scene.frame_end)
        assert first!=s.matrix_world
    print(path.name,'checked',len(scene.objects),'objects and',len(bpy.data.actions),'motion tracks.')
