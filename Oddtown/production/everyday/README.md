# Oddtown location studio

The [contact sheet](scouts/Oddtown-Locations.jpg) shows 63 locations with the same actor for scale. The [catalog](places.json) records story ideas, actor marks, camera positions and lighting. The [episode index](episodes.json) covers 21 cuts with 338 shots, 56,940 frames and 758 caption groups. The original winter project stays intact.

## Open the ready-built studio

From the unpacked studio directory run `python3 -m http.server 8173 --bind 127.0.0.1` and open [Find the scene](http://127.0.0.1:8173/). Search for an action or place, expand its coordinates, then open a new scene at that spot. Each card restores the actor mark, camera, lens and time of day. The studio has separate local drafts. The location tour holds each scout for two seconds.

Open any of the 21 episodes from the menu. T02 follows a road down to Joe's home. T05 cuts between a blue and a red house, with the mail crossing a snowy lane. T10 follows a brass rail from a clockwork gallery to a service door. T12 shows the last block waiting for New Year’s midnight. T14 combines two original shots into one continuous move. The full week runs 15 minutes 49 seconds at 60 fps.

## Write from the map

1. Pick a place that makes a story action possible. Before scripting a chase, identify its start, direction, obstacle and destination. Give a move enough screen time to show where it ends.
2. Use the saved eye and target for a first pass. The geometry is in local XYZ coordinates with Y up. Add the local position to `anchor` for positions in that source GLB. Different GLBs have independent coordinate systems. Rotations are unchanged by recentering. `facingDegrees` is the actor's starting yaw from positive Z toward positive X. `actorZone` gives a recommended starting box in local X and Z. Check animated feet and moving props before release.
3. In a new `week/Tnn/beats.json`, name a place explicitly in every beat. `cut(1)` reads the beat's `place` and camera. `cut(1,'fountain')` selects that stage directly. Pass a camera as the third argument to override it. A missing or unknown place fails validation. The starter and authored cuts default to ordinary clothing with no holiday dressing. Use `christmas: true` and `winterClothes: true` independently for a requested seasonal story. Key locations require `keyStory: true` and an explicit `key_district` or `key_desk` cut. The ordinary shelter has no iron gate.
4. See `tour.mjs` for a full authoring example. T99 is reserved for the tour. Run `node verify.mjs` to check the packaged cuts, scout models, actor marks and excluded signs. Watch completed cuts with captions before publishing.

| Source | Count | Coverage |
| --- | ---: | --- |
| Original town map | 11 | Fountain, bench, grove, meadow, two street views, clock walk, terrace, back lane, plaza and west steps |
| Existing standalone sets | 5 | Reading room, home, mansion, shelter and vault |
| Added sets | 46 | Newsstand, bank entrance, new downhill road, paired windows, town hall, clockworks, bakery, house interiors, snow tracks and other story locations |
| Regraded town | 1 | Main Street with the original houses and street furniture raised |

All original-map scouts remove the key-story structures. Individual `omit` expressions document extra geometry removed to clear a sightline. Examples include the terrace's foreground roof, the tree through the fountain and the hillside blocking the grove. New sets have independent origins.

### Elevation and camera movement

- `rise` modifies the original map. The north block rises 3.34 units over 11.65 units of run. `grade.py` reshapes pavement and ground, recomputes normals and moves the existing houses, door pivots, lamps and tower. Change `terrain.rise` in `places.json` and rebuild into a new directory. The builder derives surface heights from the new grade.
- `downhill` is a new road. Its 18-unit descent drops 6.03 units. The camera follows the road to Joe's blue house at [0, −6.03, −25.27]. The physical set is in `downhill.mjs`. The related `hill` is a separate uphill view with a custom ramp in T02. For a continuous downhill move, stay in the downhill set.
- The profile pairs are [local z, surface y]. `surfaceHeight(stage,z)` returns the actor root height on the travel line. Use this for new moving props as well. Camera endpoints automatically enable `dynamicCamera` in the scene compiler. For manual JSON edits set it to true on the shot so the native runner redraws the background and lighting every frame.


## Standard score

Use the drumless Oddtown arrangement for new cuts. Its lead, pad and sub have no kick, snare or sleigh bells. Winter in a story does not change the music. Use a Christmas arrangement only on explicit request. The 49-second bed has no ending fade. The mixer trims it to picture, lowers it under dialogue and adds a fade.

- [Listen to the 45-second theme](https://drive.google.com/file/d/1dBQpR4BlkskTcOYL-nM-rHHeSBCzvnkd/view) or [open the seamless loop](https://drive.google.com/file/d/1l0ZwdfDOFb6EJISKApU5yup88fQtsVyy/view)
- [Private drumless session and 49-second recording](https://drive.google.com/file/d/1AUeUHMk5HskdThVV2ywmA3uRBhEO_R3_/view)
- [Score script](https://github.com/RHS059/ai_slop/blob/main/Oddtown/production/audio/neutral/score.py) and [stem export](https://github.com/RHS059/ai_slop/blob/main/Oddtown/production/audio/neutral/stems.py)
- [Default settings](production.json) and [episode mixer](neutral.py)

The private studio ZIP includes the default score at `audio/music.wav`. For a repository build, place `music.wav` from the approved session beside the score script before building or copy it to `audio/music.wav` in the built studio afterwards. The mixer verifies the SHA-256 of the default recording. For new episodes, supply dry mono `Voice.flac` and stereo `Effects.flac` in a folder, both at 48 kHz with the same duration. Use the original dry stems for this command. For a fresh episode named T22, run this in the studio.

```sh
python3 -m pip install -r requirements.txt
python3 neutral.py T22 ./inputs/T22 ./week/T22
```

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

The Drive archive already contains the compiled cuts and rendered scouts. Run `node verify.mjs` there to check the package. Rebuilding writes the 21 timelines and their props again. Keep manual edits in a copy. The imported animation tracks in `raw/` preserve actor motion for the compiler. `stage.json` holds per-shot locations and camera overrides. `block.mjs` implements the new newspaper artwork, box, ramp, downhill camera blocking and seated alignment. Use `node compile.mjs T03` to rebuild only T03. For T04–T21 the staging lives in `stage04.json` and `stage13.json` with matching blocking scripts. Run `node recast.mjs T08` to rebuild one of these episodes by ID.

## Render and audio

The private studio ZIP includes each approved soundtrack for playback and export from the workbench. The Audio checkbox controls both. The timeline files stay unchanged. A repository build opens silent until you attach an approved MP4. For T02, run `python3 attach.py T02 /path/to/T02.mp4` and reopen the episode. The script copies the AAC packets and writes an index without re-encoding the audio.

[Restore the released movies](https://github.com/RHS059/ai_slop/tree/main/Oddtown/production/everyday/masters) or use the approved drumless mixes linked below. Each entry in [masters.json](masters.json) names the matching WAV, MP4 and timeline SHA-256 checksums. For a fresh encode from WAV, put it in the matching episode directory, for example `week/T02/mix.wav`, and omit the `--audio` option. Follow this sequence to check and render a single cut.

```sh
node verify.mjs
python3 release.py T02 preview
python3 release.py T02 direct --audio key/studio/audio/T02.m4a
```

The final pass accepts a 48 kHz stereo WAV or matching AAC from a finished MP4, checks timing, burns in ASS captions and verifies the delivery file. The compiled T02 timeline uses the corrected narration. A fresh encode may have different file bytes. The checksums identify the approved distribution assets. The source package excludes rendered videos, full-resolution episode WAVs, machine-specific dependencies and caches.

### Approved drumless mixes and stems

[T01–T03](https://drive.google.com/file/d/1CJH6iMasHwZ41gjaKHBNT5lypm1-XmAD/view) · [T04–T06](https://drive.google.com/file/d/1n3QMHfUCUjhcM3GV0PXQ_9o4ZvtKyv0W/view) · [T07–T09](https://drive.google.com/file/d/114p2TbG-_XPWGW84etvEao7xMzzWrElZ/view) · [T10–T12](https://drive.google.com/file/d/1oNxwc0hhpIQ8OhSuYTkxp5MtbTjG-PsI/view) · [T13–T15](https://drive.google.com/file/d/1nIdE55aFFpwMZkOvqWWdu549RBy27fxa/view) · [T16–T18](https://drive.google.com/file/d/193Iyp5jdq-4SURX5xVWpxkVUkYtBAkbc/view) · [T19–T21](https://drive.google.com/file/d/1yeepRLVG7aQSOW2hJs3TwWsFrQbKqwaa/view)

## Credits

Town of Robloxia by mariofanzach, [source](https://sketchfab.com/3d-models/town-of-robloxia-c5db091e3d8c410bb43dd13c2bcb43aa), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes include recentering, selected node removal, terrain grading and new architecture. R6 rig by [Aeresei](https://devforum.roblox.com/t/r6-ik-fk-blender-rig-v25/3586405). See `key/studio/ASSET-CREDITS.txt`, `key/studio/vendor/` and `week/fonts/OFL.txt` in the distribution for additional notices.
