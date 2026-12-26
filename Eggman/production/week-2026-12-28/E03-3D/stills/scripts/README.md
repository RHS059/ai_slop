# E03 stills

## Render a saved scene

Run `python3 restore.py` once from the parent of this directory. The five Blender files cover six stills. The exterior file contains separate scenes for 04 and 06. The archived projects retain the original Cycles settings. Use Three.js for new lighting tests. For a new still, the helper selects Eevee in Blender 4.3.2 and needs an Eevee-compatible graphics device. The look can vary from the archived stills. The helper bypasses the Cycles denoising passes for 01–03. From the directory containing `scripts` and `scenes`, run

```sh
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P scripts/render_still.py -- 03
```

Select 01 through 06. Add `--percent 25 --samples 4` for a quick test or `--scenes DIR --output DIR` to change folders. The default output is `renders/03.png` for shot 03. Repeating a shot replaces that output. The saved scenes contain their own meshes, lights, cameras and compositor. The reference images are optional. The archived 04, 05 and 06 received the denoising pass documented below.

## Build geometry from source

Use Linux, Bash, GNU coreutils, Blender 4.3.2 and a C++17 compiler with OpenMP. Run the command from the same directory as above. For shots with external inputs, place the named original files in `inputs/` or supply an absolute `INPUTS` directory. The script reads these files into a new working folder. The source rigs are separate from this scripts package.

| Shot | Required input | Construction |
| --- | --- | --- |
| 01 | Knuckles-Emerald.blend | Floating shrine and gorge |
| 02 | Eggman-Paint.blend | Brush and false crack |
| 03 | Knuckles-Emerald.blend | Grip and tensioned straps |
| 04 | None | Island, carrier and atmospheric lighting |
| 05 | Egg-Pawn-Rig-v4.blend | Three linked pilots, hangar, cake and party lighting |
| 06 | None | Lower island and closer camera |

The first three inputs come from the original E03 project’s `scenes` directory. Shot 05 uses the original Egg Pawn from Black Arms. Each invocation writes the regenerated scene and PNG in a new directory under `build/`. Shot 04 saves both exterior views in one project. Shot 06 renders only the close view, including the higher peak positions used in that take above the crop.

```sh
bash scripts/build.sh 03
PERCENT=25 SAMPLES=4 THREADS=4 bash scripts/build.sh 05
OUTPUT="$PWD/rebuild" bash scripts/build.sh 04
```

The builders select Eevee for new renders and use 1080 × 1920 pixels by default. Shot sample counts in sequence are 21, 29, 29, 24, 34 and 19. The source builders create one still at a time. Hardware, lighting models and sampling can affect the output.

## Finish 04, 05 and 06

For the original CPU denoising settings, use ImageMagick 6, g++ and Intel Open Image Denoise 1.4.3. On x86-64 Linux the Python package `oidn==0.2.1` includes the native library. Set `OIDN_LIB` to an existing library file. The helper compiles the C++ filter in a temporary directory and leaves the input unchanged. Use a new name for the output.

```sh
export OIDN_LIB=/path/to/libOpenImageDenoise.so.1.4.3
bash scripts/finish.sh 05 renders/05.png renders/05-finished.png
```

The filter retains 12% of the original sample for 04, 6.5% for 05 and 9.2% for 06. Shots 01–03 use the saved compositor without an external filter.
