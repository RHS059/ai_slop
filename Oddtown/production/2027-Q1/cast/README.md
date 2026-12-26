# Oddtown’s new cast

[See all 22 residents](scouts/Oddtown-Cast.jpg) · [Browse the roster](key/studio/people.json) · [Read 11 mayor story changes](mayor-Q1.json)

## Add the cast to the everyday studio

1. Build or open an existing everyday studio containing `week/core.mjs` and the original seven R6 actors. Copy this package’s `week`, `key` and `scouts` folders into the studio root, merging folders.
2. With Node 24, run `node week/people.mjs` from the studio root, after the baseline build and before compiling any new episodes. This registers the actors and head kits in the existing catalogs. The builder reads the original `extra2` R6 GLB and keeps the native head UVs, controls and foot geometry. You can run it again after adding locations.
3. Open a fresh workbench tab and add an actor by ID. Use **Accessories → Hair** to swap an entire head kit, including its eyewear, hair and earrings. Clothing, watches and necklaces stay with their owner. In the `scouts/people` folder, load `project.json` for an editable camera test. To regenerate all 24 portraits and the contact sheet with the studio’s native renderer and dependencies, run `node week/people-scout.mjs`.

For scripted scenes, use the helper after `init` and `cut`. It fits the mouth height to the moustache, keeps the eyes aligned with the frames and applies each child’s scale. It accepts the same options as `character`. This example assumes a shot module in the `week` folder.

```js
import {citizen, gilt} from './citizen.mjs';
gilt(-0.76, 0, 0.3, {face:[[0,'mean'], [.7,'gasp']]});
citizen('janitor', 0.78, 0, -0.4, {face:'grin'});
```

## Mayor Gilt

Use `gilt(0, 0, 0, {hatOff:true, face:'defeated'})` for his hat-off reaction. The new asset is `mayor_gilt`. The original `mayor` remains available for earlier episodes. Allow Gilt extra shoulder and hat clearance in crowded frames.

Gilt charges for anything he can count, including the four corners of a lunchbox. His hat, star medallion and monocle let the audience spot him before he starts talking. When he gets his comeuppance, show the moment his own rule catches him. In T133 Joe turns over a four-cornered ticket. In T206 the mayor’s toll booth lands in his own driveway. Leave room for an occasional win or helpful cameo.

The optional calendar overlay is keyed by episode ID. Merge its fields into existing Q1 briefs by ID, preserving the original dates, slots, status, lengths and untouched fields. Use `mayor_gilt` for the mayor in subsequent new stories.

## Credits

These actors build on [Aeresei’s R6 rig](https://devforum.roblox.com/t/r6-ik-fk-blender-rig-v25/3586405) through the existing studio’s V2.22 mesh. The outfits, facial hair, frames, jewelry, hats and hair in this extension were created for Oddtown. The Maple Lane portrait backdrop derives from [Town of Robloxia by mariofanzach](https://sketchfab.com/3d-models/town-of-robloxia-c5db091e3d8c410bb43dd13c2bcb43aa) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) with the existing studio’s cropping, recentering, scale and lighting. The studio supplies Three.js and its license.
