# Oddtown location pack

[Locations and rain](scouts/Oddtown-New-Locations.jpg) · [Passengers, cave and game](scouts/Oddtown-On-Board.jpg)

The pack adds 15 locations and 22 prop files to the everyday studio. Both contact sheets use rendered 9:16 frames. The 18-shot camera test is a silent visual draft. The packaged JSON uses the new residents from the cast pack. Regenerate it to use the original actors alone.

## Install

1. Merge the pack’s `week`, `key` and `scouts` folders into a built everyday studio with Node 24 and its dependencies. Work from the studio root. The source-only version generates the `key` files in step 2.
2. Run `node week/townsets.mjs`. It builds the models and merges the places and assets into the production catalogs. The cast installer can run before or after this command. Run `node week/test-townsets.mjs` for model and timeline checks.
3. In a fresh build run `node tour.mjs` to refresh the generated T99 tour before the baseline verifier. Preserve manual changes to a customized tour first.
4. The location browser opens stationary sets. For animated staging, import `scouts/townsets/project.json` into the workbench. Regenerate it with the installed actors using `node week/scout-townsets.mjs --project`. Omit the flag to render the two sheets with the compiled native runner.

## Block a cut

The following example assumes a shot script in `week` that already called `init` for an episode with a first beat.

```js
import {cut, character} from './core.mjs';
import {dressSet, passenger} from './townsets.mjs';
const shot = dressSet(cut(1, 'train_inside'), {travel: 2.34});
character('joe', 0, 0, 0);
passenger(shot, 'friend', -1, 2);
```

Call `dressSet` once before adding the cast. Editable tracks replace parked props. Options include `motion:false`, `travel`, `lift`, `fps`, `rain` and `clouds`. The default rate is 60 fps. Travel sets the approach distance on the street or the movement of the world outside a vehicle. The cabin stays fixed in local space so feet and seat contacts stay aligned. Lift sets the helicopter ascent.

| Set | Action |
| --- | --- |
| `lake`, `boat_deck` | Meet the ferry at the lighthouse pier or ride between two banks of benches. |
| `train`, `train_inside` | Watch the commuter train arrive, check tickets or follow the scenery past a window. |
| `bus`, `bus_inside` | Flag down Route 12, pay a fare or press the stop button. |
| `classroom`, `office` | Spin the globe in geography class or follow a paper past the fan and monitors. |
| `sports` | Bounce the ball, fill the bleachers or shoot through the net. |
| `hospital`, `factory` | Follow a pulse across the monitor or a parcel past turning gears. |
| `cave`, `cavern` | Explore a timber mine or a natural rock chamber with a pool and stalactites. |
| `haunted`, `helipad` | Approach an opening mansion door or launch a rescue helicopter. |

Use `passenger(shot, asset, side, row)` with side −1 or 1. Rows start at zero and run to 5 in the carriages or 1 on the deck. Set `{id, scale}` in the fifth argument to override the automatic seat ID and default rider scale. The aisle fits one adult. Interiors have separate staging coordinates from exteriors.

Use `crowd(shot, cast)` for seated fans with staggered arm motion. The optional cast is a list of installed actor IDs. After dressing the court, `shootBasket(shot, [x,y,z], release, rim)` sends the ball from the supplied release point through the net. Frames are relative to the shot. Align the release point with the player’s hands. The preview leaves the score static.

Use `weather(shot, {rain:true, clouds:true, center:[0,0,-0.568]})` on another exterior. Place the rain volume around the action and keep the camera clear of its upper seam. For a pocket-sized cloud call `prop('town_cloud', [0,2.5,0], 0.26)` from the standard core helpers. Loose props include `town_mug`, `town_umbrella`, `town_life_ring`, `town_lantern`, `town_parcel` and `town_basketball`.

Keep the studio and cast credits with the project. Follow the production audio guide before releasing a new Short.
