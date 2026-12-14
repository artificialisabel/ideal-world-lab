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
| `islands/orchard.js` `archive.js` `mill.js` `observatory.js` | The other four islands |
| `islands/teahouse.js` | The secret Cloudtop Teahouse (not in `world.islands`) |
| `pad.js` | Sky-jetty + landing pad + name sign carried by every island |
| `avatar.js` | Fable: a lantern-headed storyteller with a crown of sparks and a book whose pages turn into birds |
| `folk.js` | The islanders (instanced peg-folk who turn and hop hello) |
| `ambient.js` `life.js` | Islets, bird flocks, hot-air balloons, chimney smoke, butterflies |
| `links.js` `lanterns.js` `escort.js` | Light shared between lit islands, sky lanterns, Fable's paper-bird escort |
| `under.js` | Secrets slung beneath the islands |
| `stories.js` | All the words: discoveries, Fable's lines, the five fables, the questions you can ask |
| `dev/` | A private harness page for looking at the islands without the app |

Ground rules that keep it fast and portable:

- Modules never import three.js directly; they use the `THREE` handed to `createWorld`.
- Standard materials only (the renderer is `WebGPURenderer` with a WebGL 2 fallback).
- Static geometry is merged per island; only moving things are separate meshes.
- No `InstancedMesh` above 240 instances — the WebGL 2 fallback puts instance matrices in a
  uniform block that many devices cap at 16 KB.
