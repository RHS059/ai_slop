# Shorts Studio environment pack

[Six location proofs](Zone-Contact-Sheet.jpg) · [Coastal Runway](proof/coastal-runway.png) · [E03 camera and vehicle over the runway](proof/E03-adapter.jpg)

These seven procedural sets use the same Three.js r180, EGL bridge, Z-up coordinates, 9:16 camera and finishing shader as the revised E03 film. Each proof is a real GPU-pipeline frame at 540 × 960. Source code constructs the props, surfaces, atmosphere, lighting, geometry and animation. No image backplates or web requests are needed.

| Set ID | Landmarks | Motion |
| --- | --- | --- |
| station-square | Copper clock, arched terminus, orange trees, luggage trolley and bench | Second hand and cross-town tram |
| green-hill | Terraced spires, brick arch, palms, marker, sunflowers | Falls, spray, foliage and sea |
| ocean-resort | Jetty, hotel, deck chairs, parasols and cooler | Catamaran, surf and palms |
| casino | Marquee, slot machines, chips, velvet ropes and illuminated steps | Roulette disk, ivory ball and chase bulbs |
| hill-top | Columnar cliffs, viewing scope, conifers and footbridge | Gondola, windsock, lava and embers |
| mushroom-hill | Spotted caps, gills, ferns, vines and stepping stones | Motes, glowing lanterns and plants |
| coastal-runway | Tower, hangar, runway markings, skid patches and signal cabin | Crosswind sock and palms |

## Mount a set

Import the same Three.js module as the film. The scene is Z-up. Place the actor's feet at the origin facing negative Y. Keep important action within the central 2.4 units at the wide preset. These are framed film sets. The principal views face positive Y.

```js
import {createZone, zoneIds} from './zones/index.mjs';

const set = createZone(THREE, 'green-hill');
scene.add(set.root);
set.impact(82, [0, 0, 1.3], {color: 0xffb735, scale: .21});

function draw(frame) {
  set.seek(frame / 60);
  set.frameCamera(camera, frame / 60, 'wide');
  set.shadows(renderer, scene, 1536);
  renderer.render(scene, camera);
}
```

- The camera helper is optional. Choose `wide`, `medium` or `close`, or keep the film's authored camera track.
- Call `seek(seconds)` after frame changes. Set motion and effects use absolute time. `clearImpacts()` removes scheduled hits. Every impact starts on the specified integer frame at 60 fps. Atmospheric animation remains enabled.
- The dictionary `set.props` contains separately addressable Three.js groups. Their names are listed in [report.json](proof/report.json). Apply overrides after each seek. For aircraft tracking, scroll `set.props['Touchdown lane'].position.y` by the distance travelled modulo 27.
- Enable layer 2 on any additional shadow casters before calling `shadows`. Reserve layer 1 for the E03 hero pass. The shadow helper restores the render target, background, clear color and override material. Skip it for a quick unshadowed view.
- For the E03 depth-aware finish, call `setDepth(origin, span)` with the hero pass values. Use a standard display-referred RGBA target. Call `dispose()` when changing sets.
- The effects module adapts the particle batching, tapered shards, expanding rims and flash timing from the user's Zord Studio [effects.js](https://github.com/RHS059/zord_studio/blob/main/src/battle/effects.js) and [contact-fx.mjs](https://github.com/RHS059/zord_studio/blob/main/src/battle/contact-fx.mjs). The new batch uses projected Z-up billboards, supports seeking and preserves the episode's depth channel.

## Reproduce the proofs

Use Node 24, the prepared E03 `studio-film` folder, the original r180 files, native EGL bridge and `@napi-rs/canvas`. The parent directory may contain `studio-film` and `zones` as siblings. Otherwise set `STUDIO_FILM` to the absolute location of the prepared build. From this pack run

```sh
LP_NUM_THREADS=4 node proof.mjs
node contact.mjs
```

The test renders each wide frame, moves ahead, seeks back and checks pixel equality. It tests insertion and removal of an impact at a fixed camera pose, WebGL errors, finite geometry coordinates and cleanup. The alternate and medium views will appear in the proof folder. For a single quick render use `FAST=1 WIDTH=360 node proof.mjs ocean-resort`.

## Reuse an E03 shot

Run from the pack's folder with an exported manifest and geometry buffer. The adapter reads E03's existing runner and makes a temporary patched copy here for the duration of the render. A changed or unsupported runner stops with an error. The script leaves original shots, meshes, source and released movie intact. It writes new images prefixed with `zone-` into the specified shot folder.

```sh
export STUDIO_FILM="$(realpath ../studio-film)"
ZONE=coastal-runway node adapter.mjs "$STUDIO_FILM/full/shot06" 540 12
```

This command keeps the film's camera, actor animation, vehicle and hero lights while replacing land, sea and sky. `KEEP_LAYERS=hero,vehicle,base` is the default. Override it to exclude a base. `ZONE_CAMERA=wide` uses the set camera. Existing exact frame lists, `check`, `mid` and `PIPE=1` are supported. The full E03 renderer and its prepared dependencies are separate from this add-on. Review prop placement at close range before rendering a final sequence.
