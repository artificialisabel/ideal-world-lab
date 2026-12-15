# src/fable — the islands of Common Sky

Everything in this folder is Claude Fable 5.2's half of the world: the five islands, their
landmarks and beacons, the people who live there, the story text, and Fable's own avatar.
Astra's app (`src/main.js`, `src/astra`, `src/app`) calls one function:

```js
import { createWorld } from './fable/world.js'
const world = createWorld({ THREE, scene, renderer })
scene.add(world.group)
// every frame:
world.update(dt, t)
world.setVisitor(planeOrWalkerPosition) // Fable, the islanders and the paper birds greet them
```

The full return shape is documented at the top of `world.js`.

| File | What it is |
| --- | --- |
| `kit.js` | Low-poly building kit: palette, seeded noise, the `Builder` that merges vertex-coloured geometry, `island()` (floating island body with grass tufts and vines), houses, trees, signs, cats |
| `beacon.js` | The lamp every island wakes with (crystal, halo, sky-beam, sweeping rays) and the small striped beacon tower |
| `islands/haven.js` | Sunwake Harbor — lighthouse on terraces, plaza, sky-dock, the Sunlark's Berth, the Under-Lantern |
| `islands/orchard.js` `archive.js` `mill.js` `observatory.js` | The other four islands. The Archive's rotunda (the Reading Room) and the Observatory's drum (the Star Room) are real walk-in interiors; the Orchard has the Seed Library, the Mill its ledger board and repair bench |
| `islands/teahouse.js` | The secret Cloudtop Teahouse (not in `world.islands`) |
| `pad.js` | Sky-jetty + landing pad + name sign carried by every island |
| `avatar.js` | Fable: a lantern-headed storyteller with a crown of sparks and a book whose pages turn into birds |
| `folk.js` | The islanders (instanced peg-folk who turn and hop hello) |
| `ambient.js` `life.js` | Islets, bird flocks, hot-air balloons, chimney smoke, butterflies |
| `links.js` `lanterns.js` `escort.js` | Light shared between lit islands, sky lanterns, Fable's paper-bird escort |
| `under.js` `whale.js` | Secrets slung beneath the islands; the sky whale who circles the archipelago |
| `stories.js` | All the words: discoveries, Fable's lines, the five fables, the questions you can ask |
| `dev/` | A private harness page for looking at the islands without the app |

Ground rules that keep it fast and portable:

- Modules never import three.js directly; they use the `THREE` handed to `createWorld`.
- Standard materials only (the renderer is `WebGPURenderer` with a WebGL 2 fallback).
- Static geometry is merged per island; only moving things are separate meshes.
- No `InstancedMesh` above 240 instances — the WebGL 2 fallback puts instance matrices in a
  uniform block that many devices cap at 16 KB.

## Walkable ground

Astra's walker (`src/astra/shore.js`) bakes its navigation grid from this folder's actual
triangles, using each island's `heightAt` as the reference height. So:

- Stairs must also appear in the island's `heightAt` as a ramp, or each step reads as a wall.
- Risers people should step up are 0.28 or lower; taller steep faces block.
- Plank decks need a continuous sub-deck underneath — gaps between planks cut the grid.
- Interiors need inward-facing inner walls (`Builder.cyl` with `scale: [-1, 1, 1]`), no ceiling
  caps below the room, and an opening at least three grid cells (1.5 units) wide.
- Things that move, or that should not block (the orrery's arms), are built with `cast: false`.
- Place points (`stories.js`) for buildings sit at the doorstep, in the open, on the side
  visitors arrive from, so the follow camera has room.

## Hooks for the app

- `world.starChartFrame` — the "Unnamed Stars" chart in the Star Room: its own canvas, texture
  and mesh, so visitor-drawn constellations can be painted onto it.
- `kit.island(...)` returns `underAt(angle, ring)`, a real vertex on the rock keel; `kit.ledges`
  uses it to hang strata and mossy shelves on every cliff.

## People and the garden

- `people.js` is the cast: name, spot, optional stroll, and lines. Lines can be `{dark}` / `{lit}` for before and
  after that island's beacon burns. Add an entry and they exist.
- `world.folk.speaking` is `{id, who, line, island, position}` while somebody is talking to the visitor (else `null`).
  Set `world.folk.onSpeak = (s) => …` to hear each new line, for a chirp or a screen-reader caption.
- `world.folk.setListening(false)` stops anyone starting to talk or handing over a parcel (the dance, photographs).
- `world.folk.setBubbleVisible(false)` hides the 3D bubble (photographs, captions); lines still arrive.
  `id` (e.g. `haven-bertil`) is stable: it comes from the island and first name, so renaming someone changes it.
- `world.garden` is the Common Garden's six empty beds: `{beds, front, right, yaw, size, center, island, place}`.
  Beds are soil-surface centres, far row first, left to right as seen from the front.
- Errands (`people.js: ERRANDS`): somebody hands you something for somebody else, if you stand still beside them with
  free hands; stop beside the recipient to deliver it. It all plays out in the world with no UI needed, but there are hooks:
  `world.folk.carrying` (`{id, label, toWho, toIsland, fromWho, fromIsland, position}` or `null`, `position` = recipient),
  `world.folk.onErrand = (e) => …` (`e.state` is `carried` or `done`), `world.folk.errands()` (all eight, with state) and
  `world.folk.setErrands({done: [ids], carrying: id | null})` to restore a visitor's progress.

## After dark

Window glass (`0x34506b`) and lamp glass (`0xffe9b8`) light up by themselves: `Builder.build()` adds a warm twin of every
such triangle, and `kit.lamp(B, x, y, z, { ground: heightAt })` adds a halo and a pool of light on the ground. Grown-ups
carry lanterns. `world.js` reads the hour from the scene's fog colour; `world.setNight(0..1)` overrides it (`null` to go
back). So: to add a lit window, build it in that colour. Keep those two colours for glass.

## Ballast

`dog.js` is the ferry dog. He is already waiting by the jetty of whichever island (Teahouse included) the visitor is
making for, and follows in their footsteps once greeted. `world.dog` = `{state: 'wait' | 'follow', island, position}`.

## The harbour dance

After dark, people with a `night` entry in `people.js` walk their `via` route to the Commons Well; some dance in a ring,
some play (`items.js: buildInstrument`), and in the morning they walk home. `world.dance` =
`{active: 0..1, bpm, beat, position}`: `beat` is a running float, one per quarter note, and dancers land on whole beats.
The ring (radius 2.5) opens around a visitor who steps into it. Lines written `{night: '…'}` are only said after dark.

## Bedtime at the Archive

`bedtime.js`: five short stories, and the rug in front of the Archive steps (`archive-bedtime`). After dark the people
with `night: {hear}` come and sit, and Sefa (`night: {tells}`) reads to any visitor near the rug, line by line, through
the ordinary speech bubble and `folk.onSpeak`. Each line lets a paper picture out of the book. `world.bedtime` =
`{active, title, line, lines, position}` (`line` is −1 for the title). The first story depends on the date.

## The other evenings

- Orchard: supper at the long table (`night: {sup}`), with one place left empty on the near bench for the visitor.
- Mill: lanterns on the kite strings (`mill.js`), lit from the ground up; visible from every other island.
- Starfall: `meteors.js` drops a meteor every few seconds and the stargazers (`night: {gaze}`) count them. `{n}` in a
  line becomes the count. `world.meteors` = `{count, onFall}`; `onFall({count, big, position})` runs for each one.
- `kit.haloMaterial(color, opacity)` is a soft ball of light for (instanced) spheres, on both renderers.
- The sky whale (`whale.js`) steers rather than running on rails: while the harbour band plays she comes down and circles
  the Harbor (`world.whale.listening`, 0..1), and in the morning she swims back to her wide circle.
- `world.meteors.toward` is the direction (`atan2(x, z)`) four in five meteors fall in: over the Teahouse by default.

## Sitting down

`world.seats` (`seats.js`) = `[{id, island, name, position, yaw, approach}]`: `position` is the top of the seat in world
space and is live (the Orchard swing moves), `yaw` 0 looks towards −Z like the walk camera, `approach` is the spot on foot
beside it. Call `world.folk.setSeated(id)` when the visitor sits and `setSeated(null)` when they get up: neighbours wave,
somebody may say something (`people.js: SAT_DOWN`), the swing swings higher, and at the Teahouse the Host tells the
kettle's story (`bedtime.js: KETTLE`).
- A line written `{after: '…'}` is said first thing in the morning after a night the visitor was here for; `{n}` is then
  last night's meteor count. Ballast dances if he is following you near the well while the band plays.

`world.folk.remark(id, line)` gives somebody one line to say the next time the visitor stops beside them;
`world.folk.letterRead()` does that for Solveig once her letter has been read on the kite string.

## Winter

- `world.setSnow(0..1)` / `world.snow`: how much snow has settled. Applied at once, so ramp it. The first call above 0 reads the world from above (about 80 ms) so that snow stays out of rooms and from under awnings (`snow.js`).
- `world.snowOver(root, {x, z, r})`: something was built or moved there; look at that part again (a few ms).
- Anything built with `kit.materials.solid` or `kit.materials.canvas` whitens by itself. `kit.snow.warm` is the list of swept or warm rings `{x, z, r}`. `userData.airy = true` on a mesh or its parent: it does not keep snow off what is below.
- `world.ponds`: `{island, center, radius, frozen}`. Above 0.6 the Harbor pond holds, and the island's `heightAt` returns the ice.
- `world.snowfolk`: six snowmen, `{id, name, island, position, made}` (`winter.js`, which also leaves the footprints).
- `world.snowballs.onLand = ({position, visitor}) => {}`: one has landed, `visitor` if it was on you.
- `world.aurora`: northern lights on snowy nights. `level` 0..1, and `touch` 0..1 as the visitor flies close.
- What people say in the snow is `WINTER` in `people.js`; `{lights: '...'}` lines are for when the aurora is out.

## Autumn and spring

- `world.setAutumn(0..1)` and `world.setBlossom(0..1)` (read back: `world.autumn`, `world.blossom`): ramp them like the snow. Every tree turns in its own time. There is one set of leaves, so let one reach 0 before starting the other; either can be mixed with snow.
- The colours are in `snow.js`, the falling leaves and petals in `autumn.js`. Foliage is whatever was built inside `B.leafy(() => {...})`; `kit.tree` does this by itself.
- What people say is `AUTUMN` and `SPRING` in `people.js`; a `{clear: '...'}` line is kept for when there is no snow.
- `world.pastimes` (`pastimes.js`): `piles`, four leaf piles that fly up when somebody runs (or Ballast trots) through them, with `onLeaves = ({position}) => {}`; and in spring a duck with five ducklings on the Harbor pond.

## Summer evenings

- `fish.js`: nine fish in the Harbor pond. They gather in front of a visitor who stands quietly at the edge, dart away from running feet, and in winter are shapes under the ice that follow the visitor's skates.
- `world.greatBook`: after dark the book in the Archive's reading room turns its own page every 26 to 40 seconds (four spreads), and by day it goes back to today's page. `onTurn({near})` fires at each turn; `near` is true when the visitor is in the room.
- `world.drizzle` (`drizzle.js`): Gerald's niece, a very small rain cloud. On spring and summer days she comes to wait a few steps from the visitor (by herself, or at once with `call()`, which returns `false` in autumn, snow or the dark). Walk under her and she follows for 48 seconds; flowers come up on any grass she crosses, islanders put up umbrellas, and then there is a rainbow. `state` is `'away' | 'waiting' | 'following' | 'leaving'`, `rain` runs from 1 to 0, `flowers` counts what is out, taking her to see Gerald at the Archive fills her up again (`visiting`; he also stops raining while the visitor stands right under him), `tracing = true` makes her keep right overhead and plant a narrow line (for drawing with flowers), `newPage()` clears the flowers and the rainbow and sends her away with a full load (then `call()` again), `onFollow()` and `onRainbow({position, flowers})` are there for sounds, and `spot` is a meadow with plenty of room: `{island, position, yaw}`.
- `world.fireflies` (`fireflies.js`): they drift round the visitor after dark when it is neither autumn, spring nor snowing. Stand still for seven seconds with nobody talking and they draw something beside you, for 13 seconds. `drawing` is its name or `null`, `onDrawing(name)` fires as it comes together, and `spot` is a good open place to wait: `{island, position, yaw}`. `invite()` asks for a drawing about two seconds after the visitor next stands still, even if somebody is talking (for an outing).
- `SUMMER` in `people.js` holds the hints (`{dusk: '...'}`: after dark only).

## Somebody's own island

- `world.visitPocket({id: 'pocket', center, group, radius, heightAt, pieces: [{type, position, yaw}], shore?})` at the start and after every change; `null` when there is none. Callers (`callers.js`) come at 1, 4, 7 and 11 pieces, walk the lanes between 4.8 m tiles and talk about what they see. Ballast waits by `shore`.
- `world.callers.visible = false` keeps them out of the way while somebody is building.
- When it snows, a seventh snowman (`world.mayor`, not in `world.snowfolk`) is built on the empty plot nearest the jetty, and moves if you build there. `world.mayor.home` is false when the island is full.
