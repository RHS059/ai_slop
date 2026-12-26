# Knuckles Helps You Steal the Emerald

Episode E03 | 45 seconds | 60 fps | 1080 × 1920 output

## Open an editable scene

The three Blender 4.3.2 projects in [scenes/](scenes/) contain solid triangle meshes, vertex colors, perspective cameras and real lights. They open independently. The first file has no animation, so it also makes a useful starting pose.

| File | Source frames | What to edit |
| --- | --- | --- |
| [Knuckles.blend](scenes/Knuckles.blend) | Neutral | 71 joint objects including the pupils, gloves, individual fingers, hair and shoes |
| [Knuckles-Emerald.blend](scenes/Knuckles-Emerald.blend) | 0–239 | 240 frames with the emerald, the moving straps and the island platform |
| [Knuckles-Lunch.blend](scenes/Knuckles-Lunch.blend) | 240–384 | 145 frames with the lunch bag and the hand releasing it |

In Object Mode, rotate a joint around its own origin. Child parts follow the parent. Select **Head** to turn the head, **Hand.R** to move the right glove or **Pupil.L** to shift the left pupil. The `Paint` color attribute holds the material swatches. Camera view gives the original framing. Orbit in Material Preview to inspect contact from the other side.

## Change sky and distance

Both animated scenes use a moving perspective camera. In Blender, open **Cloud banks • world space** to select a near, middle or far cloud volume. Each uses a linked sphere mesh with a shader that integrates light over a viewing ray through the ellipsoid. Move or scale an object to reshape the sky. The World shader controls the elevation gradient and directional solar glow. The ocean and headlands share a distance haze node in the paint material.

The episode renderer uses the same cloud placements from [atmosphere.py](atmosphere.py). [atmosphere.hpp](atmosphere.hpp) computes world directions, cloud optical thickness, edge turbulence and marine haze. The distant sky has no camera-facing geometry. The Blender copies use their own shaders and lights, so cloud edges and colors will differ slightly.

## Rebuild the whole episode

The full 2,700-frame timeline lives in [e03.py](e03.py). The two animated Blender scenes cover its opening 6.42 seconds. They are independent editing copies. Changes in Blender stay in the saved scene. To change the episode render, edit the timing and positions in Python.

Use Linux with Python 3.11 or 3.12, a C++17 compiler, FFmpeg with libass and libx264, the DejaVu Sans fonts and at least 4 GB free space. From this directory, run

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
bash build.sh
python demo.py E03 1.15 2.8 5.8 5.8/25 10.38 19.2 29.5 44
```

The last command creates `E03-proof.jpg` and individual frame PNGs. The value after a slash changes the viewing angle in degrees and slightly raises the camera for inspection. The depth buffer resolves characters, scenery, effects and props together. The 3D renderer uses directional lighting, cast shadows and ambient occlusion.

For a full export, run `bash render.sh`. This writes 540 × 960 PNG frames in `renders/E03/`, then scales them up and burns in the text from `captions.ass`. The command replaces the previous local PNG sequence and `E03.mp4`. Set `WORKERS=2` to limit CPU use. A 45-second stereo `mix.wav` alongside the script supplies sound. The default export is silent. This source package excludes recordings, finished videos and the original reference artwork.

## Edit the geometry

- [pair.py](pair.py) defines Knuckles’ profile, eye curvature, quills, gloves and rig. The eyes use three times the local sampling resolution. [eggman.py](eggman.py) defines the opposing character.
- [surface.py](surface.py) joins the boundaries of each implicit volume into a shared-vertex mesh. [gemstone.py](gemstone.py) constructs the 112 triangles of the octagonal gem analytically. [props.py](props.py) creates the additional props.
- [stage.py](stage.py) defines the physical camera and parent transforms. [renderer.py](renderer.py) and [paint.cpp](paint.cpp) project and shade the geometry. X runs right, positive Z runs up and a character at zero yaw faces negative Y. One world unit equals one centimeter.
- Run `bash exportproject.sh` with Blender 4.3 on the path to regenerate all three Blender files. Back up local scene edits first. The export replaces the three files. To test the saved cameras, meshes, hierarchy and keyframes, run `blender --factory-startup -b --python-exit-code 1 -P inspect_blend.py`.
