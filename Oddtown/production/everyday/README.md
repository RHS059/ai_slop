# Oddtown location studio

The [contact sheet](scouts/Oddtown-Locations.jpg) shows 23 shots from the renderer with the same actor for scale. The [catalog](places.json) records story ideas, actor marks, camera positions and lighting. The replacement cuts cover T01–T03. The original winter project stays intact.

## Open the ready-built studio

From the unpacked studio directory run `python3 -m http.server 8173 --bind 127.0.0.1` and open [Find the scene](http://127.0.0.1:8173/). Search for a story action or location, expand the coordinates, then open a new scene at that spot. Each card restores the actor, camera, lens and time of day. This studio has separate local drafts.

The location tour uses a two-second shot per place. The other three menu entries are editable 60 fps cuts. T01 goes from a newsstand to a house and the bank. T02 moves from the mayor’s house to a downhill view of Joe’s blue home. T03 follows a rolling chair through a dining hall, doorway and tiled kitchen.

## Write from the map

1. Pick a place that makes a story action possible. Before scripting a chase, identify its start, direction, obstacle and destination. Give a move enough screen time to show where it ends.
2. Use the saved eye and target for a first pass. The geometry is in local XYZ coordinates with Y up. Add the local position to `anchor` for positions in that source GLB. Different GLBs have independent coordinate systems. Rotations are unchanged by recentering. `facingDegrees` is the actor's starting yaw from positive Z toward positive X. `actorZone` gives a recommended starting box in local X and Z. Check animated feet and moving props before release.
3. In a new `week/Tnn/beats.json`, name a place explicitly in every beat. `cut(1)` reads the beat's `place` and camera. `cut(1,'fountain')` selects that stage directly. Pass a camera as the third argument to override it. A missing or unknown place fails validation. The starter and authored cuts default to ordinary clothing with no holiday dressing. Use `christmas: true` and `winterClothes: true` independently for a requested seasonal story. Key locations require `keyStory: true` and an explicit `key_district` or `key_desk` cut. The ordinary shelter has no iron gate.
4. See `tour.mjs` for a full authoring example. T99 is reserved for the tour. Run `node verify.mjs` to check the packaged cuts, scout models, actor marks and excluded signs. Watch completed cuts with captions before publishing.

| Source | Count | Coverage |
| --- | ---: | --- |
| Original town map | 10 | Fountain, bench, grove, meadow, two street views, clock walk, terrace, back lane and west steps |
| Existing standalone sets | 5 | Reading room, home, mansion, shelter and vault |
| Added sets | 7 | Newsstand, bank entrance, hillside street, Joe’s downhill street, dining hall, kitchen entrance and kitchen |
| Regraded town | 1 | Main Street with the original houses and street furniture raised |

All original-map scouts remove the key-story structures. Individual `omit` expressions document extra geometry removed to clear a sightline. Examples include the terrace's foreground roof, the tree through the fountain and the hillside blocking the grove. New sets have independent origins.

### Elevation and camera movement

- `rise` modifies the original map. The north block rises 3.34 units over 11.65 units of run. `grade.py` reshapes pavement and ground, recomputes normals and moves the existing houses, door pivots, lamps and tower. Change `terrain.rise` in `places.json` and rebuild into a new directory. The builder derives surface heights from the new grade.
- `downhill` is a new road. Its 18-unit descent drops 6.03 units. The camera follows the road to Joe's blue house at [0, −6.03, −25.27]. The physical set is in `downhill.mjs`. The related `hill` is a separate uphill view with a custom ramp in T02. For a continuous downhill move, stay in the downhill set.
- The profile pairs are [local z, surface y]. `surfaceHeight(stage,z)` returns the actor root height on the travel line. Use this for new moving props as well. Camera endpoints automatically enable `dynamicCamera` in the scene compiler. For manual JSON edits set it to true on the shot so the native runner redraws the background and lighting every frame.

## Rebuild from version control

Run these commands in the `everyday` directory of the production repository. Use a fresh destination outside the archived week. The builder checks source hashes before reading the original project and props. The editor requires WebGL 2. The local runner uses Node 24, Python 3.11+, C++17, Mesa EGL and GLES, FFmpeg with libx264 and libass, ffprobe and DejaVu Sans.

```sh
python3 build.py ../week-2026-12-28 ../Everyday-Studio
cd ../Everyday-Studio
npm install
node start.mjs
sh engine/build.sh
node scout.mjs
```

The Drive archive already contains the compiled cuts and rendered scouts. Run `node verify.mjs` there to check the package. Rebuilding writes the three timelines and props again. Keep manual edits in a copy. The imported animation tracks in `raw/` preserve actor motion for the compiler. `stage.json` holds per-shot locations and camera overrides. `block.mjs` implements the new newspaper artwork, box, ramp, downhill camera blocking and seated alignment. Use `node compile.mjs T03` to rebuild only T03.

## Render and audio

Use the approved neutral mixes in the separate [production audio archive](https://drive.google.com/file/d/1CJH6iMasHwZ41gjaKHBNT5lypm1-XmAD/view). Each master has a named entry in `masters.json` with the mix, delivery MP4 and timeline SHA-256 checksums. The source zip opens silently. Put each approved WAV in the matching episode directory, for example `week/T02/mix.wav`. Verify the checksums before muxing.

```sh
node verify.mjs
python3 release.py T02 preview
python3 release.py T02 picture
python3 release.py T02 finish --audio week/T02/mix.wav
```

The final pass accepts a 48 kHz stereo WAV or matching AAC from a finished MP4, checks timing, burns in ASS captions and verifies the delivery file. The compiled T02 timeline uses the corrected narration timing. A fresh encode may have different file bytes. The checksums identify the approved distribution assets. Distribution excludes rendered videos, mixes, machine-specific dependencies and caches.

## Credits

Town of Robloxia by mariofanzach, [source](https://sketchfab.com/3d-models/town-of-robloxia-c5db091e3d8c410bb43dd13c2bcb43aa), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes include recentering, selected node removal, terrain grading and new architecture. R6 rig by [Aeresei](https://devforum.roblox.com/t/r6-ik-fk-blender-rig-v25/3586405). See `key/studio/ASSET-CREDITS.txt`, `key/studio/vendor/` and `week/fonts/OFL.txt` in the distribution for additional notices.
