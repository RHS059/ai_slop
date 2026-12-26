set -eu
python motion.py
blender -b --factory-startup -t 4 --python-exit-code 1 -P rig.py
blender -b out/Eggman.blend -t 4 --python-exit-code 1 -P reopen.py
