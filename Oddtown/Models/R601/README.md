# Oddtown character models

[All Oddtown models](../README.md) · [Hide and Seek scene kit](../Hide-and-Seek/)

| Character | Approved file |
| --- | --- |
| Sonic | Sonic/Sonic-R383.blend |
| Shadow | Shadow/Shadow-R387.blend and Shadow/Shadow-IK-R390.blend |
| Eggman | Eggman/Eggman-R396.blend |
| Knuckles | Knuckles/Knuckles-R601.blend |

Shadow's R390 file contains the skating animation and IK rig. R387 is the base model. Knuckles R601 retains the R600 face and includes the revised chest and fur highlights.

The Workbench studio light is included as Oddtown.sl. Original production scripts and video overlays remain in the source archives.

## Restore the Blender files

From this folder run `python3 restore.py` on macOS or Linux, or `py restore.py` on Windows. Python 3 is the only dependency. All parts are included here, so the restore works offline. Each file is checked against SHA256SUMS before writing, and existing files with different contents are left untouched.

Each model is stored as numbered binary parts of at most 12,000,000 bytes to fit the upload connector's 16 MiB request limit. The parts contain the original bytes in order.
