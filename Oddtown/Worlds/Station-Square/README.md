# Station Square and the Egg Carrier

Station Square has 59 cameras, two walking routes and a 545 m driving loop with eight cars. The Egg Carrier has 33 cameras and two walks. The two sets share one Three.js scene. The ship sits 384 units below the city in its own sky. Switching Station Square's time of day leaves the ship lighting alone.

## Open the world

From this directory, run `python -m http.server 8000 --directory review`. Open [the circuit](http://localhost:8000/#station/loop-map) in a browser with WebGL 2 and gzip decompression. All models, shaders, thumbnails, fonts and Three.js modules are local.

| Lighting | Key | Start on Palm Road |
| --- | --- | --- |
| Day | 1 | [Daylight](http://localhost:8000/#station/drive-palms/drive/638) |
| Dusk | 2 | [Striped sun over the lagoon](http://localhost:8000/#station/drive-palms/dusk/drive/638) |
| Night | 3 | [Neon palms and moonlight](http://localhost:8000/#station/drive-palms/night/drive/638) |

Select **Drive** to begin a lap from a camera. A drive link opens paused at the specified position. Press **Play** or Space. Use the time-of-day buttons or number keys at any point. Changing the light preserves playback, position, view direction, hood or chase camera and framing. Use **Traffic** to run the same cars beneath a fixed camera. **Save 4K** pauses movement and exports a clean PNG in the current lighting. Bookmarks containing `sunset` still open in Dusk.

## Source index

| Asset | Entry point | Contents |
| --- | --- | --- |
| Station Square | [world.mjs](review/station/world.mjs) | Plaza, station, waterfront, shops, hotel, beach and downtown |
| High city | [highcity.mjs](review/station/highcity.mjs) | Towers, interiors and street-level arcades |
| Road and vehicles | [drive.mjs](review/station/drive.mjs) | Time and distance mapping, traffic, chase and hood cameras |
| Time of day | [lighting.mjs](review/station/lighting.mjs) | Shared lighting presets, solar directions, fog and shadow focus |
| Sky and surfaces | [grade.mjs](review/station/grade.mjs) | Sky, material grading, window lighting and car reflections |
| Fixtures | [lights.mjs](review/station/lights.mjs) | Skyway trim, palm uplights, lamps and car lighting |
| Postprocessing | [tonemap.mjs](review/station/tonemap.mjs) | Bloom, road reflections, highlight rolloff and 4K framing |
| Carrier | [world.mjs](review/carrier/world.mjs) | Exterior, hangar, engine hall, workshop, lab, relay room and bridge |
| Cameras | [catalog.mjs](review/catalog.mjs) | Named shots with horizontal and vertical framing |

Use `view.k.setTime('day')`, `view.k.setTime('dusk')` or `view.k.setTime('night')` on the station set. Call `view.frame(pose, aspect)` before the draw function returned by `painter`. The renderer handles shadows and postprocessing. Keep both .bin.pack files in the carrier directory. The viewer decompresses them at load time.

## Checks

With Node.js 24, run these from the package root.

```sh
node review/testLighting.mjs
node review/testTraffic.mjs
node review/testwalk.mjs
node review/verifyRoad.mjs
```

The lighting check compares camera matrices and all eight cars through 1,448 positions, tests both framings at each Station Square camera and checks carrier isolation. See SHA256SUMS for the file inventory. Third-party notices are in review/vendor and review/carrier/OFL-Barlow.txt.
