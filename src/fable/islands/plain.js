// Fallback island so the world is always complete even while an island is under construction.
import { makeRng } from '../kit.js';
import { createBeaconTower } from '../beacon.js';

export function buildPlain(kit, def) {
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

