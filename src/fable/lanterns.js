// Sky lanterns: every island whose beacon is lit lets a slow stream of paper lanterns go,
// so from anywhere in the sky you can see which places are awake. When all five are lit
// the streams thicken into a festival.
import { makeRng } from './kit.js';

export function createLanterns(kit, beacons, islands) {
  const { THREE } = kit;
  const group = new THREE.Group();
  group.name = 'fable-lanterns';
  const PER = 26;
  const rng = makeRng(5150);
  const geo = new THREE.CylinderGeometry(0.34, 0.24, 0.62, 6, 1, false);
  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  const list = [];
  for (const b of beacons) {
    const isl = islands.find((i) => i.id === b.id);
    if (!isl) continue;
    for (let k = 0; k < PER; k++) {
      const a = rng() * 6.28, r = Math.sqrt(rng()) * isl.radius * 0.7;
      list.push({
        b, x: isl.center.x + Math.cos(a) * r, z: isl.center.z + Math.sin(a) * r, y0: isl.topY + 1.5,
        ph: rng(), sp: rng.range(0.016, 0.026), rise: rng.range(38, 58), sway: rng() * 6.28, dx: rng.range(-9, 9), dz: rng.range(-9, 9),
        s: rng.range(1.3, 2.1), extra: k >= 12, // the second half only fly once every beacon is lit
      });
    }
  }
  const mesh = new THREE.InstancedMesh(geo, mat, list.length);
  mesh.frustumCulled = false; mesh.castShadow = false; mesh.visible = false;
  const col = new THREE.Color();
  const tints = [0xffb347, 0xff9a62, 0xffd27a, 0xffc0a0, 0xffe2a8];
  list.forEach((l, i) => mesh.setColorAt(i, col.set(tints[i % tints.length])));
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  group.add(mesh);

  const dummy = new THREE.Object3D();
  const k = new Map(beacons.map((b) => [b, 0]));
  let allK = 0;
  return {
    group,
    update(dt, t) {
      let all = beacons.length > 0, any = false;
      for (const b of beacons) {
        const v = k.get(b) + ((b.lit ? 1 : 0) - k.get(b)) * Math.min(1, dt * 0.6);
        k.set(b, v);
        if (!b.lit) all = false;
        if (v > 0.003) any = true;
      }
      allK += ((all ? 1 : 0) - allK) * Math.min(1, dt * 0.4);
      mesh.visible = any;
      if (!any) return;
      for (let i = 0; i < list.length; i++) {
        const l = list[i];
        const on = k.get(l.b) * (l.extra ? allK : 1);
        if (on < 0.003) { dummy.scale.setScalar(0); dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix); continue; }
        const u = (t * l.sp + l.ph) % 1;
        const e = u * u * (3 - 2 * u);
        dummy.position.set(
          l.x + l.dx * u + Math.sin(t * 0.5 + l.sway) * 0.8,
          l.y0 + e * l.rise,
          l.z + l.dz * u + Math.cos(t * 0.4 + l.sway) * 0.8,
        );
        const fade = Math.min(1, u * 12) * Math.min(1, (1 - u) * 5);
        dummy.scale.setScalar(Math.max(0.0001, l.s * fade * on * (0.92 + 0.08 * Math.sin(t * 3 + l.sway))));
        dummy.rotation.set(Math.sin(t * 0.7 + l.sway) * 0.08, t * 0.2 + l.sway, Math.cos(t * 0.6 + l.sway) * 0.08);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
