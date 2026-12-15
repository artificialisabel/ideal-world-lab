// The Common Garden — six raised beds on the Orchard, two rows of three, left open for whoever
// comes by. The beds are only soil here: Astra's side plants and tends them (world.garden).
import { PAL } from './kit.js';

// Centre (island-local), and the horizontal direction the rows face: out towards the path.
export const GARDEN = { x: 3.2, z: 9.8, fx: 0.8, fz: -0.6 };
const BED = { w: 1.7, d: 1.1, dx: 2.55, dz: 1.25, soil: 0.36 };
const YAW = Math.atan2(GARDEN.fx, GARDEN.fz);
const CS = Math.cos(YAW), SN = Math.sin(YAW);

/** Garden coordinates (u to a front-facing viewer's right, v out to the front) to island-local x, z. */
export const gardenPoint = (u, v) => [GARDEN.x + u * CS + v * SN, GARDEN.z - u * SN + v * CS];
/** Distance outside the garden plot (0 inside), for keeping trees and scatter off it. */
export function gardenDist(x, z) {
  const dx = x - GARDEN.x, dz = z - GARDEN.z;
  const u = dx * CS - dz * SN, v = dx * SN + dz * CS;
  return Math.hypot(Math.max(0, Math.abs(u) - 4.3), Math.max(0, Math.abs(v) - 2.7));
}

export function addGarden(kit, B, C, heightAt) {
  const { THREE } = kit;
  const at = (u, v, lift = 0) => { const [x, z] = gardenPoint(u, v); return [x, heightAt(x, z) + lift, z]; };
  const put = (u, v, rotY, fn, lift = 0) => { B.push({ pos: at(u, v, lift), rot: [0, YAW + rotY, 0] }); fn(); B.pop(); };
  const beds = [];

  // beds, far row first, left to right for someone standing at the front
  for (const v of [-BED.dz, BED.dz]) {
    for (const u of [-BED.dx, 0, BED.dx]) {
      const [x, , z] = at(u, v);
      let top = -1e9;
      for (const su of [-1, 0, 1]) for (const sv of [-1, 1]) { const p = at(u + su * BED.w / 2, v + sv * BED.d / 2); top = Math.max(top, p[1]); }
      const soil = top + BED.soil;
      B.push({ pos: [x, soil, z], rot: [0, YAW, 0] });
      B.box(BED.w - 0.1, 0.7, BED.d - 0.1, { pos: [0, -0.35, 0], color: 0x6b4a35, jitter: 0.1 });
      for (const s of [-1, 1]) {
        B.box(BED.w + 0.16, 0.66, 0.1, { pos: [0, -0.25, s * BED.d / 2], color: PAL.wood, jitter: 0.08 });
        B.box(0.1, 0.66, BED.d + 0.06, { pos: [s * BED.w / 2, -0.25, 0], color: 0xb98455, jitter: 0.08 });
        for (const q of [-1, 1]) B.box(0.15, 0.78, 0.15, { pos: [s * BED.w / 2, -0.22, q * BED.d / 2], color: PAL.woodDark });
      }
      B.pop();
      beds.push(new THREE.Vector3(x, soil, z));
    }
  }

  // a low picket fence round the back and sides; the front is open, and stays open
  const post = (u, v, r) => put(u, v, r, () => {
    B.box(0.11, 0.74, 0.05, { pos: [0, 0.35, 0], color: PAL.ivory, jitter: 0.05 });
    B.cone(0.085, 0.14, 4, { pos: [0, 0.78, 0], rot: [0, Math.PI / 4, 0], color: PAL.ivory });
  });
  const rail = (u0, v0, u1, v1) => {
    const a = at(u0, v0, 0.5), b = at(u1, v1, 0.5), len = Math.hypot(b[0] - a[0], b[2] - a[2]);
    for (const dy of [0, -0.26]) B.box(len, 0.06, 0.04, { pos: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + dy, (a[2] + b[2]) / 2], rot: [0, Math.atan2(-(b[2] - a[2]), b[0] - a[0]), 0], color: PAL.ivoryShade });
  };
  const U = 4.35, V0 = -2.75, V1 = 1.9;
  for (let i = 0; i <= 20; i++) post(-U + (i / 20) * U * 2, V0, 0);
  for (const s of [-1, 1]) for (let i = 1; i <= 10; i++) post(s * U, V0 + (i / 10) * (V1 - V0), Math.PI / 2);
  for (let i = 0; i < 4; i++) rail(-U + i * U / 2, V0, -U + (i + 1) * U / 2, V0);
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) rail(s * U, V0 + i * (V1 - V0) / 2, s * U, V0 + (i + 1) * (V1 - V0) / 2);

  // rain butt with a tap, watering cans, and tools leaning on the corner
  put(-3.95, 2.75, 0.3, () => {
    kit.barrel(B, 0, 0, 0, 0.5);
    B.cyl(0.4, 0.4, 0.03, 10, { pos: [0, 0.97, 0], color: 0x6fc3d8 });
    B.box(0.08, 0.08, 0.22, { pos: [0, 0.3, 0.52], color: PAL.gold });
    for (const [x, z, c] of [[0.75, 0.25, PAL.teal], [0.55, 0.75, PAL.coral]]) {
      B.cyl(0.15, 0.18, 0.28, 8, { pos: [x, 0.14, z], color: c });
      B.cyl(0.03, 0.04, 0.34, 5, { pos: [x + 0.22, 0.2, z], rot: [0, 0, -0.9], color: c });
      B.torus(0.12, 0.02, 4, 8, { pos: [x - 0.03, 0.31, z], color: c });
    }
  });
  put(U - 0.02, 2.35, 0, () => {
    B.box(0.1, 1.3, 0.1, { pos: [0, 0.65, 0.35], color: PAL.woodDark }); B.box(0.1, 1.3, 0.1, { pos: [0, 0.65, -0.35], color: PAL.woodDark });
    B.box(0.1, 0.1, 0.95, { pos: [0, 1.15, 0], color: PAL.wood });
    [[-0.28, PAL.coral], [0, PAL.teal], [0.28, PAL.canvas]].forEach(([z, c], i) => {
      B.cyl(0.028, 0.028, 1.45, 5, { pos: [-0.14, 0.76, z], rot: [0, 0, -0.1], color: PAL.wood });
      B.box(0.06, i === 1 ? 0.26 : 0.12, 0.2, { pos: [-0.06, 1.5, z], rot: [0, 0, -0.1], color: c });
    });
  });
  // a string of flags over the back fence, with beans climbing its poles
  const poles = [-U, 0, U].map((u) => { const p = at(u, V0 - 0.12); B.cyl(0.05, 0.07, 2.5, 5, { pos: [p[0], p[1] + 1.25, p[2]], color: PAL.woodDark }); return [p[0], p[1] + 2.4, p[2]]; });
  kit.bunting(C, poles[0], poles[1], { sag: 0.45 }); kit.bunting(C, poles[1], poles[2], { sag: 0.45 });
  for (const p of poles) for (let i = 0; i < 7; i++) {
    const a = i * 2.2, r = 0.13;
    B.octa(0.13, { pos: [p[0] + Math.cos(a) * r, p[1] - 2.1 + i * 0.26, p[2] + Math.sin(a) * r], scale: [1, 0.55, 1], color: i % 2 ? 0x4fae7f : PAL.grassLight });
    if (i % 3 === 1) B.octa(0.06, { pos: [p[0] - Math.cos(a) * 0.17, p[1] - 2.0 + i * 0.26, p[2] - Math.sin(a) * 0.17], color: PAL.coralSoft });
  }
  // the sign, at the front corner
  const sign = kit.nameSign('The Common Garden', { sub: 'plant what you like', width: 2.2, height: 1.75 });
  sign.position.set(...at(5.7, 2.5, -0.05)); sign.rotation.y = YAW - 0.3;

  return { beds, sign, front: new THREE.Vector3(GARDEN.fx, 0, GARDEN.fz), right: new THREE.Vector3(CS, 0, -SN), yaw: YAW, size: { width: BED.w - 0.1, depth: BED.d - 0.1 }, center: new THREE.Vector3(...at(0, 0)), standLocal: at(0, 3.1) };
}
