// Common Sky — island environments, landmarks, beacons and Fable's avatar.
// Contract (agreed with Astra):
//   createWorld({THREE, scene, renderer}) ->
//     { group, update(dt, t),
//       islands: [{id, name, center: Vector3, radius, topY, heightAt(x, z)}],
//       beacons: [{id, position: Vector3, radius, setLit(bool), lit}] }
// The host adds `group` to the scene. heightAt takes WORLD x/z and returns world y.
import { createKit, PAL, makeRng } from './kit.js';
import { createBeaconTower } from './beacon.js';
import { buildHaven } from './islands/haven.js';

export const ISLANDS = [
  { id: 'haven', name: 'Sunwake Harbor', x: 0, topY: 0, z: 0, radius: 25 },
  { id: 'orchard', name: 'Canopy Orchard', x: -78, topY: 7, z: -62, radius: 21 },
  { id: 'archive', name: 'Rain Archive', x: 18, topY: 14, z: -140, radius: 23 },
  { id: 'mill', name: 'Windward Mill', x: 104, topY: 5, z: -76, radius: 24 },
  { id: 'observatory', name: 'Starfall Observatory', x: 98, topY: 18, z: 32, radius: 19 },
];

const BUILDERS = { haven: buildHaven };

// Fallback so the world is always complete even while an island is under construction.
function buildPlain(kit, def) {
  const { THREE, Builder } = kit;
  const group = new THREE.Group();
  const B = new Builder();
  const rng = makeRng(def.radius * 7 + def.x);
  const isl = kit.island(B, { radius: def.radius, seed: Math.abs(def.x | 0) + 3, hills: 1.4 });
  for (let i = 0; i < 14; i++) {
    const a = rng() * 6.28, r = rng.range(5, def.radius * 0.8), x = Math.cos(a) * r, z = Math.sin(a) * r;
    kit.tree(B, x, isl.heightAt(x, z), z, rng.range(1, 1.7), { rng });
  }
  const tower = createBeaconTower(kit);
  tower.group.position.set(0, isl.heightAt(0, 0), 0);
  group.add(tower.group);
  group.add(B.build());
  return {
    group, heightAt: isl.heightAt,
    beacon: { local: new THREE.Vector3(0, isl.heightAt(0, 0) + tower.lampY, 0), radius: 6, light: tower.light },
    update(dt, t) { tower.light.update(dt, t); },
  };
}

export function createWorld(ctx) {
  const { THREE } = ctx;
  const kit = createKit(THREE);
  const group = new THREE.Group();
  group.name = 'fable-world';
  const updaters = [];
  const islands = [];
  const beacons = [];

  for (const def of ISLANDS) {
    const build = BUILDERS[def.id] || buildPlain;
    const isl = build(kit, def, ctx);
    isl.group.position.set(def.x, def.topY, def.z);
    isl.group.name = `island-${def.id}`;
    group.add(isl.group);
    if (isl.update) updaters.push(isl.update);
    const center = new THREE.Vector3(def.x, def.topY, def.z);
    islands.push({
      id: def.id, name: def.name, center, radius: def.radius, topY: def.topY, group: isl.group,
      heightAt: (x, z) => def.topY + isl.heightAt(x - def.x, z - def.z),
    });
    if (isl.beacon) {
      const b = isl.beacon;
      beacons.push({
        id: def.id, name: def.name,
        position: b.local.clone().add(center),
        radius: b.radius,
        setLit: (v) => { b.light.setLit(v); if (isl.onLit) isl.onLit(!!v); },
        get lit() { return b.light.lit; },
      });
    }
  }

  return {
    group, islands, beacons, kit, PAL,
    update(dt, t) { for (const u of updaters) u(dt, t); },
  };
}
