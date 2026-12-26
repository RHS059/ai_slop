import bpy,os,json
s=bpy.context.scene
s.frame_set(1)
for ob in s.objects:
 ob.animation_data_clear()
 if ob.type=='CAMERA':ob.data.animation_data_clear()
for a in list(bpy.data.actions):bpy.data.actions.remove(a)
for m in list(s.timeline_markers):s.timeline_markers.remove(m)
s.name='Eggman | Neutral FK'
s['Animation']='Neutral template. No keys.'
s.frame_end=240
r=bpy.data.texts['START HERE'];r.clear()
r.write("""NEUTRAL DR. EGGMAN
Select and rotate the mesh at each joint in Object Mode. Each child follows its parent. L and R refer to the character's own sides. Root moves the whole figure. Hips controls the body and both upper legs. The camera is stationary and all tracks are empty.
""")
bpy.context.view_layer.update()
assert all(ob.animation_data is None for ob in s.objects)
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('review/Eggman-Neutral.blend'),compress=True)
