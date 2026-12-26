# Eggman / Control deck

The Blender file is self-contained. No plug-ins or linked image files are required. Choose a scene from the top bar.

## 01 / Eggman • control deck

The starting camera frames the center of the workshop. Outside the camera, the command skiff and tool bench are to the left. The orbital cannon is to the right. Exit camera view and frame all objects to inspect the bays.

Press Play to test the equipment over 120 frames at 24 fps. The array lifts and spins, the light turns, the book leaf moves, the claw closes and the cannon pivots and recoils. The tools, thrust nozzles, dashboard and gauges have motion tests too. The figure holds a pose. This is a prop demonstration with a reusable deck floor. The location walls and sky are left for the episode.

The figure uses the 550-layer Eggman and two new rigid glove poses. Grip.R follows the right forearm and carries the remote and tool glove. Grip.L follows the left forearm and carries the ruby and cradle glove. To substitute the wrench or signal tracker, parent its root to Grip.R with no parent inverse. Set local position to (0, -0.17, 0) metres and local rotation to zero. Hide the remote hierarchy. The three handles have the same grip diameter. The remaining Emeralds hover over their own sockets.

## 02 / Prop library

There are 21 independent props counting the seven Emeralds separately, plus the two gloves. They are unkeyed and each collection is marked as a Blender asset. Use the Asset Browser with Current File, or append one collection from this file. The asset origin is at the handle center, gem center or base of the equipment. For independent posing use Append, or make the instance real. Scene copies share mesh data. Make a mesh single user before a destructive edit if the change should stay local.

Rotate mesh parts at their Object Mode pivots. Move the top empty to place the whole prop. Enable overlays to see the controls. Drawer, trigger, tool jaw, lift pistons and barrel slide on their local tracks. Hinges, antennas, rotors and needles turn independently. The CRT display and book markings are cell colors. The cable has a fixed bend.

The Solid viewport uses Flat lighting and vertex colors. Material Preview uses the same palette via emission. The PNG previews use the saved geometry with pixel outlines, depth shadows and restrained glow. Those review effects are applied by the separate renderer. The inventory fits models to their tiles. The staged scene preserves their relative scale.

## Source build

Run bash make.sh in an extracted copy on Linux. The tested environment used Blender 4.3.2, Python 3 with NumPy, Pillow and SciPy, and a C++17 compiler named g++. Optional Inter fonts can be selected through FONT_DIR. A default font is used if necessary.

A normal rebuild replaces the prop strips. Use bash make.sh strips to start with existing PNG tiles and layers/model.json. Keep the occupancy counts in sync for validation. Each PNG runs from its lowest layer on the left to its highest on the right. Cells have physical depth. The parts use a 0.5 cm grid for small pieces and 1 to 2 cm for larger equipment. The original Eggman strips are in actor/. No input illustrations are sampled.

- build.py carves the prop volumes. stacks.py recovers their exposed faces.
- staging.py and matrices.py assemble the cast, sockets and display scene.
- blender.py builds the two scenes. verify.py checks the reopened data, hierarchy, key poses and loop. verifygrip.py checks surface contact in the holding pose.
- index.py renders the inventory and thumbnails. studio.py draws the saved stage with the depth renderer in paint.cpp and draw.py.
