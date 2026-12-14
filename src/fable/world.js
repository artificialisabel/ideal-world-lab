// Common Sky — island environments, landmarks, beacons and Fable's avatar.
// Contract (agreed with Astra):
//   createWorld({THREE, scene, renderer}) ->
//     { group, update(dt, t),
//       islands: [{id, name, center: Vector3, radius, topY, heightAt(x, z)}],
//       beacons: [{id, position: Vector3, radius, setLit(bool), lit}],
//       avatar: {group, position, lookAt(worldVec3 | null)},   // Fable; turns & waves at the target
//       landingPads: [{id, position: Vector3, radius}] }
// The host adds `group` to the scene. heightAt takes WORLD x/z and returns world y.
import { createKit, PAL } from './kit.js';
import { createFableAvatar } from './avatar.js';
import { createAmbient } from './ambient.js';
import { buildHaven } from './islands/haven.js';
import { buildOrchard } from './islands/orchard.js';
import { buildArchive } from './islands/archive.js';
import { buildMill } from './islands/mill.js';
import { buildObservatory } from './islands/observatory.js';
import { buildPlain } from './islands/plain.js';

export const ISLANDS = [
  { id: 'haven', name: 'Sunwake Harbor', x: 0, topY: 0, z: 0, radius: 25 },
  { id: 'orchard', name: 'Canopy Orchard', x: -78, topY: 7, z: -62, radius: 21 },
  { id: 'archive', name: 'Rain Archive', x: 18, topY: 14, z: -140, radius: 23 },
  { id: 'mill', name: 'Windward Mill', x: 104, topY: 5, z: -76, radius: 24 },
  { id: 'observatory', name: 'Starfall Observatory', x: 98, topY: 18, z: 32, radius: 19 },
];

const BUILDERS = { haven: buildHaven, orchard: buildOrchard, archive: buildArchive, mill: buildMill, observatory: buildObservatory };

export function createWorld(ctx) {
  const { THREE } = ctx;
  const kit = createKit(THREE);
  const group = new THREE.Group();
  group.name = 'fable-world';
  const updaters = [];
  const islands = [];
  const beacons = [];
  const landingPads = [];
  const built = {};

  for (const def of ISLANDS) {
    const build = BUILDERS[def.id] || buildPlain;
    const isl = build(kit, def, ctx);
    isl.group.position.set(def.x, def.topY, def.z);
    built[def.id] = isl;
    isl.group.name = `island-${def.id}`;
    group.add(isl.group);
    if (isl.update) updaters.push(isl.update);
    const center = new THREE.Vector3(def.x, def.topY, def.z);
    islands.push({
      id: def.id, name: def.name, center, radius: def.radius, topY: def.topY, group: isl.group,
      heightAt: (x, z) => def.topY + isl.heightAt(x - def.x, z - def.z),
    });
    if (isl.landingPad) landingPads.push({ id: def.id, position: isl.landingPad.local.clone().add(center), radius: isl.landingPad.radius });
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

  // Fable's avatar lives on Haven's plaza beside the story circle.
  const avatar = createFableAvatar(kit, { scale: 1.15 });
  avatar.position = avatar.group.position;
  if (built.haven && built.haven.avatarSpot) {
    avatar.group.position.copy(built.haven.avatarSpot).add(islands[0].center);
    avatar.group.userData.homeYaw = built.haven.avatarYaw || 0;
  }
  group.add(avatar.group);
  updaters.push(avatar.update);

  // Clouds, islets, birds, balloons.
  const ambient = createAmbient(kit, ISLANDS, { clouds: ctx.devClouds === true });
  group.add(ambient.group);
  updaters.push(ambient.update);

  return {
    group, islands, beacons, avatar, landingPads, ambient, kit, PAL,
    update(dt, t) { for (const u of updaters) u(dt, t); },
  };
}
