# Eggmobile E04

This revision replaces the earlier E03 command skiff in Oddtown’s Station Square project. The R391 and R396 Eggman models remain separate. Three supplied views were used for the cockpit opening, nose lens, faceted silver fittings, hazard bands, seat, and curved blue windscreen. The rear vents and underside layout are inferred. The two concealed side thrusters keep the existing animated plumes.

## Geometry

The editable Blender master includes the three packed references in a hidden collection. The mesh is 2.762 m wide, 2.820 m deep and 1.815 m high in local space. The base is at zero. The 71 separate closed parts total 83,628 triangles. The silver double-wall shell, front slotted fasteners, recessed sensor with a stepped black well, console, yoke, cockpit padding and windscreen are all geometry. Local box-projected UVs overlap between faces, and finishes use material colors. See geometry.json for the mesh checks. The glTF file uses the standard Y-up orientation.

## Studio integration

For the Station Square renderer, use mobile.bin.pack and eggmobile.mjs in the air asset directory. Decompress the gzip stream once before passing its bytes to the Studio reader. Each component is in craft coordinates, Z up and facing negative Y. Keep the command skiff at Z −0.87 and local scale 1.038. Both pilots retain translation (0, 0.018, 0.008) and scale 0.64.

Call `finishEggmobile(T, craft)` once, after attaching the hull’s six mesh groups. This gives the shield transparent glazing and the recessed cyan lights their own shader. The steering assembly is named `V / Yoke` so the carrier close-up can still hide it as needed. Set the animated ion plume anchors to (±0.91, 0.106, 0.30). R396’s steering glove stays at its authored position.

To regenerate in a separate directory, put the three source WebP images in a refs subdirectory if they should be bundled, then run `blender --background --factory-startup --python-exit-code 1 --python make-eggmobile.py` with Blender 4.3.2. The script writes the Blender, GLB, binary and geometry report alongside itself.
