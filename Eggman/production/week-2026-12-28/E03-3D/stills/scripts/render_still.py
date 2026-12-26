"""Render one E03 scene from the saved, editable Blender files."""
import argparse
from pathlib import Path
import sys
import bpy

root = Path(__file__).resolve().parents[1]
p = argparse.ArgumentParser(description=__doc__)
p.add_argument('shot', choices=['01', '02', '03', '04', '05', '06'])
p.add_argument('--scenes', type=Path, default=root / 'scenes')
p.add_argument('--output', type=Path, default=root / 'renders')
p.add_argument('--percent', type=int, default=100)
p.add_argument('--samples', type=int)
a = p.parse_args(sys.argv[sys.argv.index('--') + 1:])
if not 1 <= a.percent <= 100:
    p.error('Percent must be between 1 and 100')
exterior = a.shot in {'04', '06'}
pattern = 'E03-Angel-Island-and-Egg-Carrier.blend' if exterior else a.shot + '-*.blend'
sources = list(a.scenes.resolve().glob(pattern))
if len(sources) != 1:
    p.error('Expected one ' + pattern + ' in ' + str(a.scenes))
target = a.output.resolve()
target.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.open_mainfile(filepath=str(sources[0]), load_ui=False)
scene = bpy.context.scene
if exterior:
    scene, = [s for s in bpy.data.scenes if s.name.startswith(a.shot)]
    bpy.context.window.scene = scene
assert scene.camera
scene.render.resolution_percentage = a.percent
scene.render.engine = 'BLENDER_EEVEE_NEXT'
if a.shot in {'01','02','03'}:
    scene.render.use_compositing = False
scene.eevee.taa_render_samples = a.samples or dict(zip(['01','02','03','04','05','06'], [21,29,29,24,34,19]))[a.shot]
scene.render.filepath = str(target / (a.shot + '.png'))
scene.render.image_settings.file_format = 'PNG'
bpy.ops.render.render(scene=scene.name, write_still=True)
