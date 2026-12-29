# Station Square · Hide and Seek and The Third Knock

Station Square scene kit for Oddtown. All 28 shots use the same 3D timeline as the private Studio cut. This package is a silent model viewer. Audio stays in Shorts Studio.
[The Third Knock](third-knock/) is the 119-second visual draft. It shares Station Square, the Carrier, Classic, Cannon and the E04 airframe with the first cut. Use its chapter selector or open `third-knock/?frame=2664` for the patrol. Its timecode uses 24 fps. Both players render their 3D scenes locally.


## Run the viewer

Extract the folder. From its root run `python3 -m http.server 8080 --bind 127.0.0.1` or `py -m http.server 8080 --bind 127.0.0.1` on Windows. Open [localhost](http://127.0.0.1:8080) in a browser with WebGL 2 and gzip stream support. All model data, programs and viewer dependencies are included. Pick a shot to inspect it or scrub by frame. The 60 fps clock spans frames 0–6059. Slower graphics hardware can skip frames during playback.

## Reuse a shot or rig

The [camera and action timeline](hide-and-seek/review/direct.mjs) samples absolute seconds. [The set](hide-and-seek/review/scene.mjs) creates actors once per pose and restores their positions before every sample. The [shot list](hide-and-seek/review/story.mjs) maps edit positions to the numeric keys used by the motion routines. In a new scene keep the original root scale and orientations until after binding.

```js
import {player} from './hide-and-seek/player.mjs'
const film = await player(document.querySelector('canvas'))
film.show(3728, 1080)  // Frame in the plaza, rendered 1080 × 1920
```

Units are metres, with Z up and local forward along negative Y. The resident module converts its internal R6 axes. The station and carrier share one scene. The interior is at Z = −384. The aerial exterior is a separate instance. Packed geometry is gzip-compressed binary. The loader resolves the relative paths, so keep the directory structure intact.

| Asset | Entry point | Example shots |
| --- | --- | --- |
| Kit and her conductor dad, red-jacket father and boy, teacher, mayor, barista, driver, three uniform variations | [Family and props](hide-and-seek/family/family.mjs) and [acting controls](hide-and-seek/family/perform.mjs) | 02, 06–10, 12–15, 19–20, 22–24 |
| Tricolour beagle with articulated ears, jaw, limbs and tail | [Beagle](hide-and-seek/review/pup.mjs) | 11, 21, 22 |
| Classic and Cannon Egg Pawns with rigid joints, hand contacts, synchronized march and turn | [Robots](hide-and-seek/bots/bots.mjs) | 16–23, 27–28 |
| E04 Eggmobile and R396 pilot, yoke contact, arm, fingers, goggles and thrust controls | [Command craft](hide-and-seek/air/air.mjs) | 25–26 |
| Riviera stairs, Bay Line cart and lid, warning horns, parked saloon and aerial hull | [Set dressing](hide-and-seek/review/sets.mjs) | 01, 03, 05, 12–19, 21–26 |
| Lobby stair enclosure with solid decorated panels | [Hotel](hide-and-seek/review/hotel.mjs) | 03, 09, 19 |
| City Hall planter with carved panels, brass trim and flowers | [Fountain court](hide-and-seek/review/court.mjs) | 04, 10, 20 |
| Quay loading bay, wheel recess and two masonry returns | [Quay](hide-and-seek/review/quay.mjs) | 11, 21–24 |
| Upper Avenue smoke and embers | [Street effects](hide-and-seek/review/street.mjs) | 27–28 |

The whistle and cord, school bell and megaphone are held by their respective actor assemblies. Use the whistle, bell or megaphone pose when creating the actor to retain the hand contacts. [Resident credits](egghead-review/residents/CREDITS.md) and [Three.js](vendor/three-license.txt), [Barlow](egghead-review/carrier/OFL-Barlow.txt) and [Inter](vendor/inter-license.txt) notices accompany the kit.

The E04 cockpit takes R396 in Hide and Seek and the unmodified R391 head and smile in The Third Knock. The R391 pilot leans back as one unit. Keep the old E03 extractor and pilot.bin.pack for archival use only. The archive extractor writes to a separate legacy-e03 directory to protect the current hull.

## Integrity

Run `sha256sum -c SHA256SUMS` at the package root to verify all files on a system with GNU coreutils.
