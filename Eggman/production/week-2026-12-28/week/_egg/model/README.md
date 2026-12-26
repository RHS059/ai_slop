# Dr. Eggman | Articulated sprite stacks

## Pose the model

Eggman-Neutral.blend opens in the rest pose, with empty animation tracks. The separate Eggman.blend includes a camera orbit, gesture and face study. Both files work independently of the source folder. They were made with Blender 4.3.2.

Select an object in the viewport or Outliner. Rotate it in Object Mode and keyframe Rotation. The origin of each mesh is its joint. All the movement uses parented objects and rigid local rotations. No weights or add-ons are required. Press Numpad 0 to leave the camera view. Turn viewport overlays on to see the empty controls. L and R are Eggman’s anatomical sides.

- Root places the whole character. Hips moves the upper body and legs together.
- Body contains the jacket, with two independently hinged coattails. Head carries Nose, Glasses, Goggles and Moustache. The left and right whiskers travel as a single pair.
- UpperArm → LowerArm → Hand. Cuff follows LowerArm, so it does not twist with the palm. Each glove has a thumb, a group for the three outer fingers and a three-joint index finger.
- UpperLeg → LowerLeg → Foot → Toe. Rotate the toe section about the ball of the foot. In the example the toe counter-rotates as the heel comes up.

The sample has 384 frames at 24 fps. Frames 1–144 turn the orthographic camera around the neutral rig. Frames 145–312 demonstrate the step, point, laugh and recovery. Frames 313–384 inspect the face. The neutral file has no animation. The saved mesh colors are in the Palette attribute. For a flat viewport use Solid, Flat lighting and Attribute color.

## Inspect the layers

Open Eggman-Viewer.html locally in a browser. All 34 strips and the evaluated gesture are embedded. Drag to orbit. Pick one part to inspect it at a larger scale. Choose Flat to view the neutral yaw-only stack. The 3D modes use one shared depth buffer. The crisp mode resolves a 4 × 4 sample grid, chooses the most common opaque color with at least half coverage and uses lower RGB to break ties. The outer stroke is applied once after the parts occlude each other.

The Blender meshes have a fixed pixel palette. The preview renderer and viewer add the final outline and pixel resolve. The MP4 uses nearest scaling and video compression. For exact palette values use the original strips.

## Construction

The source is the supplied Eggman turnaround. The sheet includes a three-quarter view instead of an overhead view. The missing top footprints are reconstructed procedurally using the measured widths, side depths and inferred curves of each part. The four reference angles guide the proportions. The palette is hand-tuned from the drawing. The layers are constructed in code without image generation. No storybook illustrations are used.

The coordinate system has X toward screen right, −Y forward and Z up. Each unit voxel is 0.01 Blender units. Ground-to-crown strips read left to right, with the front at the top of each cell. layers/model.json gives the dimensions, lower corner, absolute pivot and parent of every object. Blank pixels use alpha below 128. Internal faces between adjacent voxels of the same object are culled. Independent parts are closed separately and overlap inside the joints. This allows flexion without exposing a hollow opening. The whiskers have two disconnected lobes sharing one pivot.

The drawing and the code follow these technique references.

- https://www.spritecook.ai/blog/sprite-stacking-pixel-art
- https://www.spritecook.ai/blog/sprite-stacking-3d-rotation

## Rebuild from the strips

The project builds on Linux with Blender 4.3.2 on PATH, Python with NumPy, SciPy and Pillow, a C++17 compiler and FFmpeg with libx264. Run `bash rebuild.sh` from this directory. The default reads the existing strips. To regenerate the strips from the measured profiles, run `bash rebuild.sh profiles`. That option overwrites changes to PNGs. The motion keys are in motion.py. The Blender exporter is rig.py. The saved .blend is reopened by reopen.py for evaluation. The neutral file appears in review and the animated model, preview and viewer appear in out. The optional viewer test uses Node.js and a canvas adapter with the actual decoded RGBA inputs.

The check reports in this archive cover occupancy, rotation, depth, the palette, foot contact and the isolated viewer objects. Browser layout and playback speed vary by device.
