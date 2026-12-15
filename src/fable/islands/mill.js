// Windward Mill — a big storybook windmill with golden canvas sails, wheat plots that
// ripple in the breeze, a bakery cottage, pinwheels along the fence and kites overhead.
import { PAL, makeRng } from '../kit.js';
import { createBeaconTower } from '../beacon.js';

export function buildMill(kit, def) {
  const { THREE, Builder } = kit;
  const group = new THREE.Group();
  const rng = makeRng(404);
  const B = new Builder();
  const C = new Builder(); // canvas / double-sided

  // The mill faces into the wind, which blows in from the Haven side.
  const F = { x: -0.6, z: 0.8 };
  const FACE = Math.atan2(F.x, F.z);
  const MILL = { x: -3, z: -6 };
  const BEACON = { x: -10.2, z: 13.2 };
  const BAKERY = { x: 10.8, z: 7.6 };
  const PLOTS = [
    { x: 12.4, z: -7.2, hu: 4.6, hv: 4.4, rot: 0.25 },
    { x: -14.6, z: -3.2, hu: 3.0, hv: 4.3, rot: -0.15 },
    { x: 2.4, z: 14.2, hu: 4.6, hv: 2.4, rot: 0.1 },
  ];
  const plotLocal = (p, x, z) => {
    const dx = x - p.x, dz = z - p.z, c = Math.cos(p.rot), s = Math.sin(p.rot);
    return [dx * c + dz * s, -dx * s + dz * c];
  };
  const plotWorld = (p, u, v) => {
    const c = Math.cos(p.rot), s = Math.sin(p.rot);
    return [p.x + u * c - v * s, p.z + u * s + v * c];
  };
  const inPlot = (x, z, m = 0) => {
    for (const p of PLOTS) {
      const [u, v] = plotLocal(p, x, z);
      if (Math.abs(u) < p.hu + m && Math.abs(v) < p.hv + m) return p;
    }
    return null;
  };
  const doorPt = [MILL.x + F.x * 5.2, MILL.z + F.z * 5.2];
  const paths = [
    [doorPt, [0.5, 3.2], [BAKERY.x - 2.6, BAKERY.z - 1.6]],
    [[0.5, 3.2], [-5.5, 8.5], [BEACON.x + 1.8, BEACON.z - 1.8]],
  ];
  const distSeg = (x, z, a, b) => {
    const vx = b[0] - a[0], vz = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((x - a[0]) * vx + (z - a[1]) * vz) / (vx * vx + vz * vz)));
    return Math.hypot(x - a[0] - vx * t, z - a[1] - vz * t);
  };
  const pathDist = (x, z) => {
    let d = 1e9;
    for (const p of paths) for (let i = 0; i < p.length - 1; i++) d = Math.min(d, distSeg(x, z, p[i], p[i + 1]));
    return d;
  };
  const sandC = new THREE.Color(PAL.sand), tmp = new THREE.Color();

  const isl = kit.island(B, {
    radius: def.radius, seed: 37, depth: 27, hills: 0.4, lobes: 0.08,
    grass: 0x74c27c, grassLight: 0xa6d98a, grassDeep: 0x4fae7f,
    heightFn: (x, z, h) => {
      const dm = Math.hypot(x - MILL.x, z - MILL.z);
      if (dm < 8) { const f = 1 - dm / 8; h += 1.1 * f * f * (3 - 2 * f); }
      const db = Math.hypot(x - BEACON.x, z - BEACON.z);
      if (db < 4.5) { const f = 1 - db / 4.5; h += 0.9 * f * f * (3 - 2 * f); }
      return h + 0.1;
    },
    grassFn: (x, y, z, c) => {
      const d = pathDist(x, z);
      if (d < 1.4) c.lerp(sandC, Math.min(1, (1.4 - d) / 0.6) * 0.9);
      const db = Math.hypot(x - BEACON.x, z - BEACON.z);
      if (db < 2.4) c.lerp(tmp.set(PAL.stone), 0.5);
    },
  });
  const heightAt = isl.heightAt;

  // ---- The windmill ------------------------------------------------------
  // Stairs wind up the outside to the gallery, and from the gallery a door opens onto the stone
  // floor, where the great wheel turns the millstones. Everything here is in the mill's own frame:
  // +Z faces the wind (and the door), angles run from +Z towards +X.
  const my = heightAt(MILL.x, MILL.z) - 0.25;
  const E8 = Math.PI / 8; // turn octagons so a flat face looks forward
  const TOWER_H = 12.6, BASE_H = 1.4, R0 = 3.5, R1 = 2.2;
  const rAt = (y) => R0 + (R1 - R0) * Math.max(0, Math.min(1, (y - BASE_H) / TOWER_H));
  const HUB_Y = 15.0, HUB_Z = 3.75, SAIL_L = 7.8;
  const GY = 4.4, GR = 5.0, FY = GY + 0.12; // gallery deck, its radius, and floor level
  const CEIL = 8.4, DOOR_W = 1.7, DOOR_H = 2.35, WALL = 0.24;
  const SO = GR + 1.7, A0 = -0.72, A1 = -2.0, LAND = 0.4, NST = 17; // outside stair: outer radius, foot, head, landing, treads
  const cF = Math.cos(FACE), sF = Math.sin(FACE);
  const millToIsland = (lx, lz) => [MILL.x + lx * cF + lz * sF, MILL.z - lx * sF + lz * cF];
  const footY = (() => { const [x, z] = millToIsland(Math.sin(A0 + 0.06) * (GR + 0.85), Math.cos(A0 + 0.06) * (GR + 0.85)); return heightAt(x, z) - my; })();
  /** Ground height for walkers: the gallery, the stone floor and the stair, or the grass. */
  const walkHeight = (x, z) => {
    const dx = x - MILL.x, dz = z - MILL.z, r = Math.hypot(dx, dz);
    if (r > SO) return heightAt(x, z);
    if (r < GR) return my + FY;
    const a = Math.atan2(dx * cF - dz * sF, dx * sF + dz * cF);
    if (a <= A1 && a >= A1 - LAND) return my + FY;
    if (a > A1 && a < A0) return my + footY + (FY - footY) * ((A0 - a) / (A0 - A1));
    return heightAt(x, z);
  };
  const fz = (y) => rAt(y) * Math.cos(E8);
  const LEAN = -Math.atan(((R0 - R1) * Math.cos(E8)) / TOWER_H);
  // a straight bar between two points
  const bar = (Bd, p, q, w, color) => {
    const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], len = Math.hypot(dx, dy, dz);
    Bd.box(w, w, len, { pos: [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], rot: [-Math.asin(dy / len), Math.atan2(dx, dz), 0], order: 'YXZ', color });
  };
  const polar = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r];

  B.push({ pos: [MILL.x, my, MILL.z], rot: [0, FACE, 0] });
  B.cyl(3.9, 4.35, BASE_H, 8, { pos: [0, BASE_H / 2, 0], rot: [0, E8, 0], color: PAL.stone, jitter: 0.07 });
  // tower: solid below the gallery, a shell round the stone floor, solid again above its ceiling
  const solidTower = (y0, y1, n) => {
    for (let i = 0; i < n; i++) { const h = (y1 - y0) / n, y = y0 + i * h; B.cyl(rAt(y + h), rAt(y), h, 8, { pos: [0, y + h / 2, 0], rot: [0, E8, 0], color: PAL.ivory, jitter: 0.035 }); }
  };
  solidTower(BASE_H, GY, 2); solidTower(CEIL, BASE_H + TOWER_H, 3);
  const I = new Builder(); // everything indoors, on a material that keeps a little lamplight of its own
  I.push({ pos: [MILL.x, my, MILL.z], rot: [0, FACE, 0] });
  const shell = (y0, y1, inset, color, jitter) => {
    const inward = inset > 0;
    (inward ? I : B).cyl(rAt(y1) - inset, rAt(y0) - inset, y1 - y0, 7, { pos: [0, (y0 + y1) / 2, 0], rot: [0, inward ? -E8 : E8, 0], scale: [inward ? -1 : 1, 1, 1], open: true, thetaStart: 0, thetaLength: (Math.PI * 7) / 4, color, jitter });
  };
  shell(GY, (GY + CEIL) / 2, 0, PAL.ivory, 0.035); shell((GY + CEIL) / 2, CEIL, 0, PAL.ivory, 0.035);
  shell(FY, FY + 1.05, WALL, 0xb98455, 0.08); shell(FY + 1.05, CEIL, WALL, 0xfbeed2, 0.03);
  // the front wall, with the doorway in it
  const frontBox = (w, h, x, y, color, d = WALL, out = 0) => B.box(w, h, d, { pos: [x, y, fz(y) - WALL / 2 + out], rot: [LEAN, 0, 0], color });
  const half = rAt(FY + 1) * Math.sin(E8), jamb = half - DOOR_W / 2 + 0.06;
  for (const s of [-1, 1]) frontBox(jamb, DOOR_H + 0.1, s * (DOOR_W / 2 + jamb / 2), FY + DOOR_H / 2, PAL.ivory);
  frontBox(2 * rAt(7.6) * Math.sin(E8) + 0.1, CEIL - FY - DOOR_H, 0, (CEIL + FY + DOOR_H) / 2, PAL.ivory);
  for (const s of [-1, 1]) frontBox(0.16, DOOR_H, s * (DOOR_W / 2 + 0.02), FY + DOOR_H / 2, PAL.coral, WALL + 0.14);
  frontBox(DOOR_W + 0.5, 0.2, 0, FY + DOOR_H + 0.08, PAL.coral, WALL + 0.2);
  for (const y of [BASE_H + 0.3, 8.85, BASE_H + TOWER_H - 0.35]) {
    B.cyl(rAt(y + 0.3) + 0.07, rAt(y - 0.3) + 0.07, 0.6, 8, { pos: [0, y, 0], rot: [0, E8, 0], color: PAL.coral });
  }
  // the flour-store door at the foot of the tower, with its steps
  B.box(1.2, 2.1, 0.3, { pos: [0, BASE_H + 1.4, fz(BASE_H + 1.4) - 0.02], color: PAL.tealDeep });
  B.cyl(0.6, 0.6, 0.3, 10, { pos: [0, BASE_H + 2.3, fz(BASE_H + 2.3) - 0.04], rot: [Math.PI / 2, 0, 0], color: PAL.tealDeep });
  B.box(0.12, 0.12, 0.12, { pos: [0.35, BASE_H + 1.4, fz(BASE_H + 1.4) + 0.14], color: PAL.canvas });
  for (let s = 0; s < 4; s++) B.box(2.0, 0.36, 0.6, { pos: [0, BASE_H + 0.17 - s * 0.36, 3.9 + s * 0.55], color: s % 2 ? PAL.stoneDark : PAL.stone });
  // windows climbing the tower (the ones round the stone floor show on the inside too)
  const winAt = (ang, y, inside) => {
    const r = fz(y) + 0.02;
    B.push({ rot: [0, ang, 0] });
    B.box(0.7, 0.9, 0.16, { pos: [0, y, r], color: 0x34506b });
    B.box(0.9, 0.12, 0.3, { pos: [0, y - 0.52, r + 0.02], color: PAL.ivoryShade });
    B.box(0.18, 0.9, 0.1, { pos: [-0.46, y, r + 0.02], color: PAL.teal });
    B.box(0.18, 0.9, 0.1, { pos: [0.46, y, r + 0.02], color: PAL.teal });
    if (inside) {
      B.box(0.96, 1.16, 0.06, { pos: [0, y, r - WALL - 0.06], color: PAL.woodDark });
      B.box(0.05, 0.9, 0.04, { pos: [0, y, r - WALL - 0.12], color: PAL.woodDark });
      B.box(0.9, 0.08, 0.24, { pos: [0, y - 0.56, r - WALL - 0.14], color: PAL.wood });
    }
    B.pop();
  };
  winAt(0, 7.55, true); winAt(0, 11.2);
  winAt(Math.PI / 2, 3.3); winAt(-Math.PI / 2, 3.3);
  winAt(Math.PI / 2, 7.3, true); winAt(-Math.PI / 2, 7.3, true); winAt(Math.PI, 7.55, true); winAt(Math.PI / 2, 11.2);

  // gallery deck, its braces and rail; the rail is open at the head of the stair
  B.cyl(GR, GR - 0.15, 0.24, 16, { pos: [0, GY, 0], jitter: 0.06, colorFn: (x, y, z, c, nx, ny) => { c.set(ny > 0.5 ? 0xc4905f : PAL.woodDark); } });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + E8;
    bar(B, polar(a, 3.2, GY - 2.3), polar(a, GR - 0.35, GY - 0.1), 0.17, PAL.woodDark);
  }
  const NP = 22, gap = (a) => { const d = Math.atan2(Math.sin(a - (A1 - LAND / 2)), Math.cos(a - (A1 - LAND / 2))); return Math.abs(d) < LAND / 2 + 0.02; };
  const railA = (i) => A1 + 0.05 + (i / NP) * (Math.PI * 2 - LAND - 0.1);
  for (let i = 0; i <= NP; i++) {
    const a = railA(i);
    B.box(0.1, 1.0, 0.1, { pos: polar(a, GR - 0.15, FY + 0.5), rot: [0, a, 0], color: PAL.ivoryShade });
    if (i < NP) for (const h of [1.0, 0.52]) bar(B, polar(a, GR - 0.15, FY + h), polar(railA(i + 1), GR - 0.15, FY + h), 0.08, PAL.ivory);
  }
  // the stair
  const stairY = (i) => footY + ((i + 1) / NST) * (FY - footY), stairA = (i) => A0 + ((i + 0.5) / NST) * (A1 - A0);
  const RM = (GR + SO) / 2, RW = SO - GR;
  for (let i = 0; i < NST; i++) {
    const a = stairA(i), y = stairY(i);
    B.box(RW, 0.13, 0.58, { pos: polar(a, RM, y - 0.065), rot: [0, a - Math.PI / 2, 0], color: i % 2 ? 0xc4905f : PAL.wood, jitter: 0.05 });
  }
  for (const r of [GR + 0.14, SO - 0.1]) for (let i = 0; i < NST; i++) bar(B, polar(stairA(i - 0.5), r, stairY(i - 0.5) - 0.24), polar(stairA(i + 0.5), r, stairY(i + 0.5) - 0.24), 0.2, PAL.woodDark);
  for (const i of [4, 8, 12, 16]) for (const r of [GR + 0.2, SO - 0.15]) { const a = stairA(i), y = stairY(i) - 0.2; B.box(0.18, y + 0.8, 0.18, { pos: polar(a, r, (y - 0.8) / 2), rot: [0, a, 0], color: PAL.woodDark }); }
  // landing at the head of the stair
  for (let i = 0; i < 4; i++) { const a = A1 - ((i + 0.5) / 4) * LAND; B.box(RW + 0.3, 0.14, 0.68, { pos: polar(a, RM - 0.1, FY - 0.075), rot: [0, a - Math.PI / 2, 0], color: i % 2 ? 0xc4905f : PAL.wood, jitter: 0.05 }); }
  for (const r of [GR + 0.2, SO - 0.15]) B.box(0.18, FY + 0.6, 0.18, { pos: polar(A1 - LAND, r, (FY - 0.8) / 2), rot: [0, A1 - LAND, 0], color: PAL.woodDark });
  const hand = [];
  for (let i = 0; i < NST; i += 2) hand.push(polar(stairA(i), SO - 0.1, stairY(i)));
  hand.push(polar(A1 - LAND / 2, SO - 0.1, FY), polar(A1 - LAND, SO - 0.1, FY), polar(A1 - LAND, GR + 0.05, FY));
  hand.forEach((p, i) => {
    B.box(0.1, 1.0, 0.1, { pos: [p[0], p[1] + 0.48, p[2]], color: PAL.ivoryShade });
    if (i) { const q = hand[i - 1]; for (const h of [0.98, 0.5]) bar(B, [q[0], q[1] + h, q[2]], [p[0], p[1] + h, p[2]], 0.08, PAL.ivory); }
  });
  B.cyl(0.07, 0.09, 2.1, 6, { pos: polar(A0 + 0.04, SO - 0.1, footY + 0.95), color: PAL.woodDark });
  B.cyl(0.17, 0.13, 0.3, 6, { pos: polar(A0 + 0.04, SO - 0.1, footY + 2.15), color: 0xffe9b8 });
  B.cone(0.24, 0.2, 6, { pos: polar(A0 + 0.04, SO - 0.1, footY + 2.4), color: PAL.coralDeep });

  // cap
  const CY = BASE_H + TOWER_H;
  B.cyl(2.55, 2.35, 0.45, 8, { pos: [0, CY + 0.22, 0], rot: [0, E8, 0], color: PAL.tealDeep });
  B.ball(2.45, 1, { pos: [0, CY + 0.5, -0.2], scale: [1.0, 0.95, 1.25], color: PAL.teal, jitter: 0.06, colorFn: (x, y, z, c, nx, ny) => { c.multiplyScalar(0.85 + Math.max(0, ny) * 0.25); } });
  B.ball(0.22, 0, { pos: [0, CY + 2.95, -0.2], color: PAL.canvas });
  B.cyl(0.24, 0.24, 2.4, 6, { pos: [0, HUB_Y, HUB_Z - 1.3], rot: [Math.PI / 2, 0, 0], color: PAL.woodDark });
  // tail pole + little fantail at the back of the cap
  B.box(0.16, 0.16, 3.2, { pos: [0, CY + 0.9, -3.6], rot: [0.25, 0, 0], color: PAL.woodDark });
  for (let i = 0; i < 6; i++) B.box(0.1, 1.5, 0.3, { pos: [0, CY + 1.3, -5.1], rot: [0, 0, (i / 6) * Math.PI], color: i % 2 ? PAL.coral : PAL.ivory });
  // grain sacks by the door
  const sack = (x, y, z, s = 1, ry = 0, Bd = B) => {
    Bd.ball(0.42 * s, 1, { pos: [x, y + 0.42 * s, z], scale: [1, 1.15, 0.82], rot: [0, ry, 0], color: PAL.canvasLight, jitter: 0.08 });
    Bd.cone(0.14 * s, 0.22 * s, 5, { pos: [x, y + 0.98 * s, z], rot: [Math.PI, 0, 0], color: 0xe2c06f });
  };
  sack(2.0, BASE_H - 0.9, 4.5); sack(2.7, BASE_H - 1.1, 4.9, 0.9, 1); sack(2.3, BASE_H - 0.45, 4.7, 0.85, 2); sack(-1.7, BASE_H - 1.0, 4.7, 1, 0.5);

  // ---- The stone floor -----------------------------------------------------
  const STONES = [[-1.08, -1.38], [1.08, -1.38]], WHEEL_Y = FY + 2.95;
  I.cyl(1.9, 1.9, 0.02, 14, { pos: [0, FY + 0.012, -0.1], color: 0xe9dcc0 }); // years of flour on the boards
  for (const z of [-1.5, 0, 1.5]) I.box(4.7 - Math.abs(z) * 0.3, 0.2, 0.2, { pos: [0, CEIL - 0.1, z], color: PAL.woodDark });
  I.box(0.56, 0.62, 0.56, { pos: [0, FY + 0.31, 0], color: PAL.woodDark }); // footstep bearing for the upright shaft
  I.box(0.66, 0.1, 0.66, { pos: [0, FY + 0.64, 0], color: PAL.slate });
  STONES.forEach(([x, z], i) => {
    I.cyl(0.74, 0.78, 0.46, 8, { pos: [x, FY + 0.23, z], color: PAL.wood, jitter: 0.05 });
    I.cyl(0.64, 0.64, 0.15, 14, { pos: [x, FY + 0.53, z], color: PAL.stoneDark });
    if (i === 0) { // this pair wears its wooden case; the other is open so that you can see it turn
      I.cyl(0.68, 0.7, 0.36, 10, { pos: [x, FY + 0.78, z], color: 0xc4905f, jitter: 0.06 });
      I.cyl(0.72, 0.72, 0.05, 10, { pos: [x, FY + 0.97, z], color: PAL.woodDark });
    }
    // grain hopper on its four-legged horse
    for (const sx of [-0.36, 0.36]) for (const sz of [-0.36, 0.36]) I.box(0.06, 0.85, 0.06, { pos: [x + sx, FY + 1.22, z + sz], color: PAL.woodDark });
    I.cyl(0.52, 0.14, 0.5, 4, { pos: [x, FY + 1.62, z], rot: [0, Math.PI / 4, 0], color: PAL.teal });
    I.cyl(0.44, 0.44, 0.04, 4, { pos: [x, FY + 1.86, z], rot: [0, Math.PI / 4, 0], color: 0xe3b84f });
    // flour spout, and the sack it fills
    I.box(0.2, 0.1, 0.5, { pos: [x, FY + 0.5, z + 0.86], rot: [0.5, 0, 0], color: PAL.wood });
    sack(x, FY - 0.04, z + 1.22, 0.6, i, I);
  });
  sack(-2.1, FY - 0.05, -0.1, 0.9, 0.3, I); sack(-2.15, FY - 0.05, 0.7, 0.8, 1.1, I); sack(-2.2, FY + 0.6, 0.3, 0.75, 2.0, I); sack(2.2, FY - 0.05, -0.35, 0.85, 0.8, I);
  // the miller's corner: a stool, a lunch, a broom, and the cat who runs the place
  I.box(0.9, 0.08, 0.5, { pos: [2.15, FY + 0.72, 0.72], rot: [0, -0.1, 0], color: PAL.wood });
  for (const sx of [-0.36, 0.36]) I.box(0.07, 0.7, 0.36, { pos: [2.15 + sx, FY + 0.35, 0.72], color: PAL.woodDark });
  I.ball(0.14, 0, { pos: [2.3, FY + 0.82, 0.68], scale: [1.4, 0.8, 1], color: 0xd9a55f });
  I.cyl(0.07, 0.06, 0.14, 7, { pos: [1.95, FY + 0.83, 0.8], color: PAL.coral });
  I.cyl(0.025, 0.025, 1.4, 5, { pos: [1.85, FY + 0.7, 1.75], rot: [0.12, 0, -0.12], color: PAL.wood });
  I.box(0.3, 0.22, 0.1, { pos: [1.77, FY + 0.12, 1.68], color: PAL.canvas });
  kit.cat(I, -2.15, FY + 1.28, 0.3, 1.2, 0x9aa0a6);
  // wall lamps, either side of the board
  const lampGlow = new Builder();
  for (const a of [Math.PI * 0.75, -Math.PI * 0.75]) {
    const p = polar(a, fz(FY + 2) - WALL - 0.16, FY + 1.95);
    I.box(0.1, 0.1, 0.2, { pos: p, rot: [0, a, 0], color: PAL.woodDark });
    lampGlow.ball(0.13, 1, { pos: [p[0], p[1] + 0.16, p[2]], color: 0xffdf9a, flat: false });
  }
  for (const [a, y] of [[0, 7.55], [Math.PI / 2, 7.3], [-Math.PI / 2, 7.3], [Math.PI, 7.55]]) {
    lampGlow.box(0.72, 0.92, 0.03, { pos: polar(a, fz(y) - WALL - 0.05, y), rot: [0, a, 0], color: 0xcfe8ee });
  }
  // on the gallery: a bench with the long view, and geraniums
  B.push({ pos: polar(2.25, 3.55, FY), rot: [0, 2.25, 0] });
  B.box(1.5, 0.08, 0.42, { pos: [0, 0.46, 0], color: PAL.wood }); B.box(1.5, 0.36, 0.06, { pos: [0, 0.78, -0.2], rot: [-0.12, 0, 0], color: PAL.wood });
  for (const sx of [-0.62, 0.62]) B.box(0.08, 0.46, 0.36, { pos: [sx, 0.23, 0], color: PAL.woodDark });
  B.pop();
  for (const a of [0.42, -0.42, 1.2, 3.0, 4.6]) {
    const p = polar(a, a === 0.42 || a === -0.42 ? 3.55 : GR - 0.5, FY);
    B.cyl(0.19, 0.13, 0.26, 7, { pos: [p[0], p[1] + 0.13, p[2]], color: 0xc9744a });
    B.ball(0.2, 0, { pos: [p[0], p[1] + 0.36, p[2]], scale: [1, 0.7, 1], color: 0x4fae7f });
    for (let i = 0; i < 4; i++) B.octa(0.07, { pos: [p[0] + Math.cos(i * 1.7) * 0.15, p[1] + 0.46 + (i % 2) * 0.05, p[2] + Math.sin(i * 1.7) * 0.15], color: i % 2 ? PAL.coral : PAL.coralSoft });
  }
  B.pop();

  I.pop();
  {
    const m = kit.materials.solid.clone();
    m.emissive = new THREE.Color(0xffb870); m.emissiveIntensity = 0.11;
    group.add(I.build(m));
  }

  // moving parts: the great wheel on its shaft, the two stone nuts it drives, and the open runner stone
  const works = new THREE.Group();
  works.position.set(MILL.x, my, MILL.z); works.rotation.y = FACE;
  const gearWheel = (Bd, y, r, teeth, arms, color) => {
    Bd.torus(r, 0.085, 4, 20, { pos: [0, y, 0], rot: [Math.PI / 2, 0, 0], color });
    for (let i = 0; i < arms; i++) Bd.box(r * 2, 0.1, 0.11, { pos: [0, y, 0], rot: [0, (i / arms) * Math.PI, 0], color: PAL.woodDark });
    for (let i = 0; i < teeth; i++) { const a = (i / teeth) * Math.PI * 2; Bd.box(0.07, 0.15, 0.14, { pos: [Math.sin(a) * (r + 0.09), y, Math.cos(a) * (r + 0.09)], rot: [0, a, 0], color: PAL.canvasLight }); }
  };
  const part = (fn, x = 0, z = 0) => { const Bd = new Builder(); fn(Bd); const g = new THREE.Group(); g.add(Bd.build(undefined, { cast: false })); g.position.set(x, 0, z); works.add(g); return g; };
  const greatWheel = part((Bd) => {
    Bd.cyl(0.15, 0.15, CEIL - FY - 0.65, 8, { pos: [0, (CEIL + FY + 0.65) / 2, 0], color: PAL.wood });
    gearWheel(Bd, WHEEL_Y, 1.1, 30, 4, PAL.wood);
    gearWheel(Bd, CEIL - 0.42, 0.5, 14, 2, PAL.coral);
    Bd.torus(0.17, 0.04, 4, 10, { pos: [0, FY + 1.5, 0], rot: [Math.PI / 2, 0, 0], color: PAL.gold });
  });
  const nuts = STONES.map(([x, z], i) => part((Bd) => {
    Bd.cyl(0.05, 0.05, WHEEL_Y - FY - 1.0, 6, { pos: [0, (WHEEL_Y + FY + 1.0) / 2, 0], color: PAL.slate });
    gearWheel(Bd, WHEEL_Y, 0.42, 14, 2, PAL.coral);
    if (i === 1) {
      Bd.cyl(0.6, 0.6, 0.18, 14, { pos: [0, FY + 0.72, 0], color: PAL.stone, jitter: 0.05 });
      Bd.cyl(0.13, 0.13, 0.02, 8, { pos: [0, FY + 0.82, 0], color: PAL.slate });
      for (let k = 0; k < 8; k++) Bd.box(0.04, 0.015, 0.42, { pos: [Math.sin(k * 0.785) * 0.36, FY + 0.815, Math.cos(k * 0.785) * 0.36], rot: [0, k * 0.785 + 0.35, 0], color: PAL.stoneDark });
    }
  }, x, z));
  works.add(lampGlow.build(kit.materials.glow, { cast: false, receive: false }));
  // flour dust, turning over in the light
  const MOTES = 48, moteSeed = [];
  const motes = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.009, 0), new THREE.MeshBasicMaterial({ color: 0xfff4d8, transparent: true, opacity: 0.75, depthWrite: false }), MOTES);
  for (let i = 0; i < MOTES; i++) { const a = i * 2.4, r = 0.5 + ((i * 0.37) % 1) * 1.9; moteSeed.push({ a, r, y: FY + 0.5 + ((i * 0.61) % 1) * 2.8, s: 0.6 + ((i * 0.23) % 1) }); }
  motes.frustumCulled = false; works.add(motes);
  // the miller's tally, chalked up over the stones
  {
    const c = document.createElement('canvas'); c.width = 768; c.height = 512;
    const x = c.getContext('2d');
    x.fillStyle = '#2b4644'; x.fillRect(0, 0, 768, 512);
    x.globalAlpha = 0.06; x.fillStyle = '#ffffff'; for (let i = 0; i < 26; i++) { x.beginPath(); x.ellipse((i * 137) % 768, (i * 91) % 512, 90, 22, i, 0, 7); x.fill(); } x.globalAlpha = 1;
    const f = (px, it = '') => `${it} ${px}px "Instrument Serif", Georgia, "Times New Roman", serif`;
    x.textBaseline = 'middle'; x.textAlign = 'center'; x.fillStyle = '#ffe3a0'; x.font = f(66, 'italic'); x.fillText('Today', 384, 62);
    x.strokeStyle = '#8fd1c4'; x.lineWidth = 3; x.beginPath(); x.moveTo(150, 106); x.quadraticCurveTo(384, 96, 618, 108); x.stroke();
    x.fillStyle = '#fff8e8'; x.font = f(52);
    [['Wind', 'enough'], ['Ground', '11 sacks'], ['Kept', '1'], ['Given away', '10']].forEach(([l, v], i) => {
      const y = 160 + i * 66; x.textAlign = 'left'; x.fillText(l, 110, y); x.textAlign = 'right'; x.fillText(v, 658, y);
      x.globalAlpha = 0.35; x.fillRect(110 + x.measureText(l).width + 130, y + 16, 400 - x.measureText(l).width - x.measureText(v).width + 10, 2); x.globalAlpha = 1;
    });
    x.textAlign = 'center'; x.fillStyle = '#ffb9a6'; x.font = f(46, 'italic'); x.fillText('Tomorrow: ask the wind', 384, 450);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const y = FY + 2.3, g = new THREE.Group();
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.44, 0.96), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.25 }));
    face.position.z = 0.045;
    const F_ = new Builder(); F_.box(1.6, 1.12, 0.07, { color: PAL.wood });
    g.add(F_.build(undefined, { cast: false }), face);
    g.position.set(0, y, -(fz(y) - WALL - 0.12)); g.rotation.x = -LEAN;
    works.add(g);
  }
  group.add(works);

  // sails (animated)
  const FACE_Q = new THREE.Vector3(0, 1, 0);
  const hubLocal = new THREE.Vector3(0, HUB_Y, HUB_Z).applyAxisAngle(FACE_Q, FACE).add(new THREE.Vector3(MILL.x, my, MILL.z));
  const sailsYaw = new THREE.Group();
  sailsYaw.position.copy(hubLocal);
  sailsYaw.rotation.y = FACE;
  sailsYaw.rotation.x = -0.09; // slight upward tilt of the windshaft
  const sails = new THREE.Group();
  sailsYaw.add(sails);
  {
    const S = new Builder();
    const W = 1.85, Y0 = 1.5, LEN = SAIL_L - Y0;
    for (let i = 0; i < 4; i++) {
      S.push({ rot: [0, 0, (i / 4) * Math.PI * 2 + 0.3] });
      S.box(0.26, SAIL_L, 0.22, { pos: [0, SAIL_L / 2, 0], color: PAL.woodDark });
      S.box(0.09, LEN, 0.09, { pos: [W, Y0 + LEN / 2, 0], color: PAL.wood });
      S.box(0.07, LEN, 0.07, { pos: [W / 2, Y0 + LEN / 2, 0.01], color: PAL.wood });
      S.box(0.5, LEN, 0.06, { pos: [-0.36, Y0 + LEN / 2, 0], color: 0xc4905f });
      const NB = 7, ph = LEN / NB;
      for (let k = 0; k <= NB; k++) S.box(W + 0.1, 0.08, 0.1, { pos: [W / 2, Y0 + k * ph, 0], color: PAL.wood });
      for (let k = 0; k < NB; k++) {
        S.box(W - 0.12, ph - 0.1, 0.03, { pos: [W / 2, Y0 + (k + 0.5) * ph, -0.06], color: k % 2 ? 0xfbe7b0 : PAL.canvasLight, jitter: 0.04 });
      }
      S.pop();
    }
    S.cyl(0.62, 0.62, 0.5, 8, { pos: [0, 0, 0.05], rot: [Math.PI / 2, 0, 0], color: PAL.coral });
    S.cone(0.4, 0.6, 8, { pos: [0, 0, 0.55], rot: [Math.PI / 2, 0, 0], color: PAL.canvas });
    const sailMat = kit.materials.solid.clone();
    sailMat.emissive = new THREE.Color(0x5a3c12); sailMat.emissiveIntensity = 0.55;
    sailMat.transparent = true; // still opaque to look at; this only tells the walking survey that a turning sail is not a wall
    sails.add(S.build(sailMat));
  }
  group.add(sailsYaw);

  // ---- Wheat plots (instanced, swaying) -----------------------------------
  const clumps = [];
  for (const p of PLOTS) {
    // raised bed: striped soil slab sitting level on the gently rolling ground
    let top = -1e9, low = 1e9;
    for (const [u, v] of [[0, 0], [-1, -1], [1, -1], [1, 1], [-1, 1], [0, 1], [0, -1], [1, 0], [-1, 0]]) {
      const [x, z] = plotWorld(p, u * p.hu, v * p.hv), h = heightAt(x, z);
      top = Math.max(top, h); low = Math.min(low, h);
    }
    p.top = top + 0.1; p.low = low;
    const rows = Math.round((p.hv * 2) / 0.7), rw = (p.hv * 2) / rows;
    for (let r = 0; r < rows; r++) {
      const [x, z] = plotWorld(p, 0, -p.hv + (r + 0.5) * rw);
      B.box(p.hu * 2, 0.5, rw, { pos: [x, p.top - 0.25, z], rot: [0, -p.rot, 0], color: r % 2 ? 0xd2aa55 : 0xbf9347, jitter: 0.05 });
    }
    for (let u = -p.hu + 0.4; u <= p.hu - 0.3; u += 0.72) {
      for (let v = -p.hv + 0.35; v <= p.hv - 0.3; v += 0.7) {
        const [x, z] = plotWorld(p, u + (rng() - 0.5) * 0.2, v + (rng() - 0.5) * 0.12);
        clumps.push({ x, y: p.top - 0.03, z, ry: rng() * 6.28, s: rng.range(0.85, 1.2) });
      }
    }
  }
  const wheatGeo = (() => {
    const W = new Builder();
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2, lx = Math.cos(a) * 0.14, lz = Math.sin(a) * 0.14;
      W.cyl(0.025, 0.07, 1.0, 3, { pos: [lx * 1.5, 0.5, lz * 1.5], rot: [lz * 0.9, 0, -lx * 0.9], order: 'XZY', color: 0xe8c55c, open: true });
      W.octa(0.13, { pos: [lx * 2.4, 1.08, lz * 2.4], scale: [0.8, 2.0, 0.8], rot: [lz * 0.9, 0, -lx * 0.9], order: 'XZY', color: i % 2 ? PAL.canvasLight : PAL.canvas });
    }
    return W.geometry();
  })();
  // Chunked: three's WebGL 2 fallback sends instance matrices in a uniform block, and many
  // devices cap that at 16 KB (256 matrices), so no single InstancedMesh goes above 240.
  const WHEAT_CHUNK = 240;
  const wheatMeshes = [];
  for (let i = 0; i < clumps.length; i += WHEAT_CHUNK) {
    const m = new THREE.InstancedMesh(wheatGeo, kit.materials.solid, Math.min(WHEAT_CHUNK, clumps.length - i));
    m.castShadow = false; m.receiveShadow = true; m.frustumCulled = false;
    group.add(m);
    wheatMeshes.push(m);
  }
  const dummy = new THREE.Object3D();
  dummy.rotation.order = 'YXZ';
  const setWheat = (t) => {
    for (let i = 0; i < clumps.length; i++) {
      const c = clumps[i];
      const w = Math.sin(t * 1.5 + c.x * 0.45 - c.z * 0.6) * 0.5 + Math.sin(t * 2.3 + c.x * 0.2) * 0.2;
      dummy.position.set(c.x, c.y, c.z);
      // lean downwind (wind blows toward -F)
      dummy.rotation.set(-F.z * (0.1 + w * 0.13), 0, F.x * (0.1 + w * 0.13));
      dummy.scale.setScalar(c.s);
      dummy.updateMatrix();
      wheatMeshes[(i / WHEAT_CHUNK) | 0].setMatrixAt(i % WHEAT_CHUNK, dummy.matrix);
    }
    for (const m of wheatMeshes) m.instanceMatrix.needsUpdate = true;
  };
  setWheat(0);
  // timber edging round each plot
  for (const p of PLOTS) {
    const cs = [[-p.hu, -p.hv], [p.hu, -p.hv], [p.hu, p.hv], [-p.hu, p.hv]].map(([u, v]) => plotWorld(p, u * 1.0 + Math.sign(u) * 0.12, v * 1.0 + Math.sign(v) * 0.12));
    const eh = p.top + 0.16 - (p.low - 0.25);
    for (let i = 0; i < 4; i++) {
      const a = cs[i], b = cs[(i + 1) % 4], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
      B.box(len + 0.24, eh, 0.24, { pos: [mx, p.top + 0.16 - eh / 2, mz], rot: [0, Math.atan2(-(b[1] - a[1]), b[0] - a[0]), 0], color: PAL.wood, jitter: 0.08 });
    }
  }
  // scarecrow in the west plot
  {
    const p = PLOTS[1], [x, z] = plotWorld(p, 0.2, 0.5), y = p.top;
    B.push({ pos: [x, y, z], rot: [0, FACE + 0.3, 0] });
    B.cyl(0.07, 0.08, 2.6, 5, { pos: [0, 1.3, 0], color: PAL.woodDark });
    B.box(2.0, 0.1, 0.1, { pos: [0, 1.95, 0], color: PAL.woodDark });
    B.box(0.9, 0.9, 0.36, { pos: [0, 1.75, 0], color: PAL.coral });
    B.box(0.5, 0.26, 0.3, { pos: [-0.75, 1.95, 0], color: PAL.coral }); B.box(0.5, 0.26, 0.3, { pos: [0.75, 1.95, 0], color: PAL.coral });
    B.ball(0.32, 1, { pos: [0, 2.5, 0], color: PAL.canvasLight });
    B.cyl(0.62, 0.66, 0.06, 8, { pos: [0, 2.72, 0], color: PAL.gold });
    B.cone(0.34, 0.5, 8, { pos: [0, 2.98, 0], color: PAL.gold });
    for (const s of [-1, 1]) B.ball(0.035, 0, { pos: [s * 0.11, 2.53, 0.3], color: 0x2b2420 });
    // the seed tray he is holding out, and two who have accepted
    B.box(0.66, 0.05, 0.5, { pos: [1.15, 2.03, 0.1], color: PAL.wood }); for (const [w, d, dx, dz] of [[0.66, 0.04, 0, 0.23], [0.66, 0.04, 0, -0.23], [0.04, 0.5, 0.31, 0], [0.04, 0.5, -0.31, 0]]) B.box(w, 0.11, d, { pos: [1.15 + dx, 2.07, 0.1 + dz], color: PAL.woodDark });
    for (let i = 0; i < 9; i++) B.ball(0.04, 0, { pos: [0.95 + (i % 3) * 0.17, 2.075, -0.02 + Math.floor(i / 3) * 0.11], color: i % 2 ? 0xe8b84a : 0x8a5f3c });
    for (const [x1, y1, z1, r1, c1] of [[1.36, 2.17, 0.3, 2.4, 0x5b8fd0], [-0.7, 2.14, 0, 0.5, 0xd9674a]]) {
      B.push({ pos: [x1, y1, z1], rot: [0, r1, 0] }); B.ball(0.09, 1, { pos: [0, 0.03, 0], scale: [0.8, 0.85, 1.25], color: c1 }); B.ball(0.062, 1, { pos: [0, 0.115, 0.085], color: c1 }); B.cone(0.02, 0.06, 4, { pos: [0, 0.11, 0.16], rot: [Math.PI / 2, 0, 0], color: 0xf0a23c }); B.box(0.06, 0.02, 0.13, { pos: [0, 0.03, -0.15], rot: [0.25, 0, 0], color: c1 }); B.pop();
    }
    B.pop();
  }

  // ---- Bakery -----------------------------------------------------------
  const by = heightAt(BAKERY.x, BAKERY.z) - 0.1;
  const bRot = Math.atan2(2 - BAKERY.x, 3 - BAKERY.z);
  kit.house(B, BAKERY.x, by, BAKERY.z, { w: 3.8, d: 3.0, h: 2.5, roof: PAL.coral, door: PAL.teal, awning: PAL.canvas, rotY: bRot });
  B.push({ pos: [BAKERY.x, by, BAKERY.z], rot: [0, bRot, 0] });
  // brick oven with chimney at the side
  B.box(1.6, 0.9, 1.5, { pos: [3.0, 0.45, 0.2], color: PAL.stone, jitter: 0.06 });
  B.ball(0.85, 1, { pos: [3.0, 0.9, 0.2], scale: [1, 0.85, 0.95], color: PAL.coralSoft, jitter: 0.08 });
  B.box(0.6, 0.45, 0.1, { pos: [3.0, 1.1, 0.98], color: 0x3a2d2a });
  B.cyl(0.2, 0.26, 1.5, 6, { pos: [3.0, 2.1, -0.2], color: PAL.stoneDark });
  // bread stall in front
  B.box(2.2, 0.12, 0.9, { pos: [-2.1, 0.95, 2.6], color: 0xc4905f });
  for (const [lx, lz] of [[-3.1, 2.25], [-1.1, 2.25], [-3.1, 2.95], [-1.1, 2.95]]) B.box(0.1, 0.95, 0.1, { pos: [lx, 0.47, lz], color: PAL.woodDark });
  for (let i = 0; i < 5; i++) B.ball(0.2, 0, { pos: [-2.9 + i * 0.4, 1.12, 2.6 + (i % 2 ? 0.15 : -0.12)], scale: [1.5, 0.75, 0.9], rot: [0, i, 0], color: i % 2 ? 0xd9a55f : 0xc98a45 });
  B.box(2.3, 0.02, 1.0, { pos: [-2.1, 1.02, 2.6], color: PAL.ivory });
  // hand cart with sacks
  B.push({ pos: [1.2, 0, 4.6], rot: [0, 0.7, 0] });
  B.box(1.2, 0.36, 1.9, { pos: [0, 0.78, 0], color: PAL.teal });
  B.box(1.3, 0.08, 2.0, { pos: [0, 0.58, 0], color: PAL.woodDark });
  for (const sx of [-0.72, 0.72]) {
    B.cyl(0.55, 0.55, 0.12, 10, { pos: [sx, 0.55, 0.1], rot: [0, 0, Math.PI / 2], color: PAL.woodDark });
    B.cyl(0.14, 0.14, 0.16, 6, { pos: [sx, 0.55, 0.1], rot: [0, 0, Math.PI / 2], color: PAL.coral });
    B.box(0.08, 0.08, 1.7, { pos: [sx * 0.75, 0.52, 1.7], rot: [-0.22, 0, 0], color: PAL.wood });
  }
  sack(-0.2, 0.9, -0.3, 0.85, 0.4); sack(0.25, 0.9, 0.45, 0.8, 1.2);
  B.pop();
  B.pop();

  // ---- Fence with pinwheels ----------------------------------------------
  const pin = [];
  {
    const p = PLOTS[0];
    const a = plotWorld(p, -p.hu - 1.0, -p.hv - 0.3), b = plotWorld(p, -p.hu - 1.0, p.hv + 0.3);
    kit.fence(B, a[0], a[1], b[0], b[1], heightAt);
    for (let i = 0; i < 6; i++) {
      const t = (i + 0.5) / 6, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, y = heightAt(x, z);
      const h = 1.7 + (i % 2) * 0.45;
      B.cyl(0.035, 0.045, h, 4, { pos: [x, y + h / 2, z], color: PAL.ivoryShade });
      pin.push({ x: x + F.x * 0.1, y: y + h, z: z + F.z * 0.1, sp: 3 + (i % 3) * 1.1, ph: i * 1.3, s: 1 });
    }
    // a couple more by the bakery and the beacon
    for (const [x, z, s] of [[BAKERY.x - 3.6, BAKERY.z + 3.4, 1.3], [BEACON.x + 3.3, BEACON.z + 0.6, 1.2], [BEACON.x - 0.8, BEACON.z - 3.4, 1.0]]) {
      const y = heightAt(x, z), h = 2.2 * s;
      B.cyl(0.04, 0.05, h, 4, { pos: [x, y + h / 2, z], color: PAL.ivoryShade });
      pin.push({ x: x + F.x * 0.1, y: y + h, z: z + F.z * 0.1, sp: 2.6, ph: x, s });
    }
  }
  const pinGeo = (() => {
    const P = new Builder();
    const cols = [PAL.coral, PAL.ivory, PAL.teal, PAL.canvas];
    for (let i = 0; i < 4; i++) {
      P.push({ rot: [0, 0, (i / 4) * Math.PI * 2] });
      P.tris([0, 0, 0, 0.5, 0, 0, 0.3, 0.3, 0.1], { color: cols[i] });
      P.tris([0, 0, 0, 0.3, 0.3, 0.1, 0.05, 0.24, 0.02], { color: cols[(i + 1) % 4] });
      P.pop();
    }
    P.octa(0.07, { pos: [0, 0, 0.06], color: PAL.woodDark });
    return P.geometry();
  })();
  const pins = new THREE.InstancedMesh(pinGeo, kit.materials.canvas, pin.length);
  pins.castShadow = true; pins.frustumCulled = false;
  group.add(pins);

  // ---- Kites ---------------------------------------------------------------
  const kiteDefs = [
    { ax: 6, az: 1, d: 8, h: 15.5, col: PAL.coral },
    { ax: -15, az: 7.5, d: 6, h: 16.5, col: PAL.teal },
    { ax: 16, az: 2.5, d: 6.5, h: 13.5, col: PAL.canvas },
    { ax: -3, az: 17.3, d: 9, h: 20, col: PAL.coralSoft },
  ];
  for (const k of kiteDefs) {
    k.ay = heightAt(k.ax, k.az);
    // peg + spool
    B.cyl(0.07, 0.09, 1.0, 5, { pos: [k.ax, k.ay + 0.5, k.az], color: PAL.woodDark });
    B.cyl(0.18, 0.18, 0.3, 6, { pos: [k.ax, k.ay + 0.9, k.az], rot: [0, FACE, Math.PI / 2], order: 'YXZ', color: PAL.ivory });
    k.ph = rng() * 6.28;
  }
  const kiteGeo = (() => {
    const K = new Builder();
    const top = [0, 1.0, 0], bot = [0, -1.25, 0], l = [-0.8, 0.2, 0], r = [0.8, 0.2, 0], c = [0, 0.2, 0.12];
    K.tris([...c, ...top, ...l], { color: 0xffffff });
    K.tris([...c, ...r, ...top], { color: 0xd8d8d8 });
    K.tris([...c, ...l, ...bot], { color: 0xd8d8d8 });
    K.tris([...c, ...bot, ...r], { color: 0xffffff });
    // tail of bows
    for (let i = 0; i < 6; i++) {
      const y = -1.5 - i * 0.55, x = Math.sin(i * 1.1) * 0.18, z = -i * 0.12;
      K.tris([x - 0.26, y + 0.14, z, x + 0.26, y - 0.14, z, x - 0.26, y - 0.14, z], { color: i % 2 ? 0xffffff : 0xfff0b0 });
      K.tris([x - 0.26, y + 0.14, z, x + 0.26, y + 0.14, z, x + 0.26, y - 0.14, z], { color: i % 2 ? 0xfff0b0 : 0xffffff });
    }
    return K.geometry();
  })();
  const kites = new THREE.InstancedMesh(kiteGeo, kit.materials.canvas, kiteDefs.length);
  const _col = new THREE.Color();
  kiteDefs.forEach((k, i) => kites.setColorAt(i, _col.set(k.col)));
  kites.frustumCulled = false; kites.castShadow = true;
  group.add(kites);
  const strGeo = new THREE.CylinderGeometry(0.02, 0.02, 1, 4, 1, true);
  strGeo.translate(0, 0.5, 0);
  const strings = new THREE.InstancedMesh(strGeo, new THREE.MeshBasicMaterial({ color: 0xfff7e6 }), kiteDefs.length);
  strings.frustumCulled = false;
  group.add(strings);
  // after dark the children hang lanterns on the kite strings
  const LAMPS = 8, lampCols = [0xffd98c, 0xffb07a, 0xfff0c0];
  const kiteLamps = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.17, 1), new THREE.MeshBasicMaterial({ toneMapped: false }), kiteDefs.length * LAMPS);
  const kiteHalos = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.75, 3), kit.haloMaterial(0xffa040, 0.6), kiteDefs.length * LAMPS);
  for (let i = 0; i < kiteDefs.length * LAMPS; i++) kiteLamps.setColorAt(i, _col.set(lampCols[i % 3]));
  for (const m of [kiteLamps, kiteHalos]) { m.frustumCulled = false; m.visible = false; group.add(m); }
  const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _dir = new THREE.Vector3(), _upv = new THREE.Vector3(0, 1, 0);
  const _yaw = new THREE.Quaternion(), _pit = new THREE.Quaternion(), _ax = new THREE.Vector3(1, 0, 0), _az = new THREE.Vector3(0, 0, 1);

  // ---- Beacon, haystacks, greenery ----------------------------------------
  const bey = heightAt(BEACON.x, BEACON.z) - 0.1;
  const tower = createBeaconTower(kit);
  tower.group.position.set(BEACON.x, bey, BEACON.z);
  group.add(tower.group);
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9 + 0.4, r = 2.5 + (i % 2) * 0.6, x = BEACON.x + Math.cos(a) * r, z = BEACON.z + Math.sin(a) * r;
    if (r + Math.hypot(BEACON.x, BEACON.z) * 0 > 0 && Math.hypot(x, z) > isl.edgeAt(Math.atan2(z, x)) - 0.8) continue;
    kit.rock(B, x, heightAt(x, z) - 0.05, z, 0.8 + (i % 3) * 0.35, i % 2 ? PAL.stone : PAL.stoneDark);
  }
  const lampLocal = new THREE.Vector3(BEACON.x, bey + tower.lampY, BEACON.z);

  for (const [x, z, s] of [[5.2, -16.2, 1.2], [1.4, -17.6, 0.95], [8.4, -14.6, 1.0], [-9.5, -13.5, 1.1]]) {
    const y = heightAt(x, z);
    B.cyl(1.05 * s, 1.2 * s, 0.9 * s, 8, { pos: [x, y + 0.4 * s, z], color: 0xe3b84f, jitter: 0.1 });
    B.cone(1.15 * s, 1.5 * s, 8, { pos: [x, y + 1.55 * s, z], color: PAL.canvas, jitter: 0.1 });
  }
  const free = (x, z, m = 1.6) => !inPlot(x, z, m) && pathDist(x, z) > 1.8 && Math.hypot(x - MILL.x, z - MILL.z) > 8.2 && Math.hypot(x - BAKERY.x, z - BAKERY.z) > 5 && Math.hypot(x - BEACON.x, z - BEACON.z) > 4.2;
  const treeSpots = [[-8, -15.5], [-13.5, 8.8], [17.5, 9], [14, 14], [-15, 11.5], [9.5, -16.8], [19.5, 1.5], [-3.5, 8.5], [6, 20], [-18.5, -9]];
  treeSpots.forEach(([x, z], i) => {
    if (!free(x, z, 1.2) || Math.hypot(x, z) > isl.edgeAt(Math.atan2(z, x)) - 1.5) return;
    kit.tree(B, x, heightAt(x, z) - 0.05, z, 1.0 + rng() * 0.5, { rng, leaf: i % 2 ? PAL.grassDeep : 0x4fae7f, leaf2: i % 3 ? PAL.grass : PAL.teal });
  });
  for (let i = 0; i < 30; i++) {
    const a = rng() * 6.28, r = rng.range(6, 20.5), x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (!free(x, z) || r > isl.edgeAt(a) - 1.2) continue;
    if (i % 4 === 0) kit.rock(B, x, heightAt(x, z), z, rng.range(0.5, 1.0));
    else kit.bush(B, x, heightAt(x, z), z, rng.range(0.7, 1.2), i % 2 ? PAL.moss : 0x4fae7f);
  }
  // poppies along the plot edges and round the mill mound
  for (const p of PLOTS) {
    for (let i = 0; i < 26; i++) {
      const side = i % 2 ? 1 : -1, [x, z] = plotWorld(p, rng.range(-p.hu, p.hu), side * (p.hv + rng.range(0.5, 1.1)));
      if (Math.hypot(x, z) > isl.edgeAt(Math.atan2(z, x)) - 1) continue;
      B.octa(0.12, { pos: [x, heightAt(x, z) + 0.2, z], color: i % 3 ? PAL.coral : PAL.ivory });
    }
  }
  kit.flowers(B, rng, MILL.x + F.x * 7, MILL.z + F.z * 7, 3.2, 34, heightAt, [PAL.coral, PAL.canvas, PAL.ivory]);
  kit.flowers(B, rng, 4, 8, 3, 26, heightAt);
  // bunting from the gallery to the bakery roof
  {
    const g0 = new THREE.Vector3(0, GY + 1.1, GR - 0.15).applyAxisAngle(FACE_Q, FACE + 1.43);
    kit.bunting(C, [MILL.x + g0.x, my + g0.y, MILL.z + g0.z], [BAKERY.x - 1.0, by + 4.2, BAKERY.z - 0.6], { sag: 1.6 });
  }

  // lamps along the paths
  for (const [x, z] of [[-8.4, 4.6], [2.6, 1.0], [6.2, 10.4], [12.2, 1.6]]) B.ball(0.15, 0, { pos: kit.lamp(B, x, heightAt(x, z), z, { cap: PAL.canvas, ground: heightAt }), color: 0xffe9b8 });

  // ---- The Cooperative's ledger board and the repair bench, beside the path from the jetty ----
  {
    const LX = 1.6, LZ = 6.4, ry = -Math.PI / 2 + 0.12; // faces visitors walking in from the west
    const board = kit.noticeBoard('Windward Mill Ledger', [
      'This week the wind made: 412 loaves, 3 kites and 1 argument (settled).',
      'Power is shared by need. The surplus goes to whoever is building something.',
      'Repair bench: bring it broken, leave when it works.',
    ], { footer: '— the Cooperative, all of us' });
    board.position.set(LX, heightAt(LX, LZ) - 0.05, LZ);
    board.rotation.y = ry;
    group.add(board);
    const bx = LX + 0.3, bz = LZ + 2.7, by = heightAt(bx, bz) - 0.05;
    B.push({ pos: [bx, by, bz], rot: [0, ry, 0] });
    B.box(2.2, 0.1, 0.9, { pos: [0, 0.85, 0], color: PAL.wood });
    for (const sx of [-0.95, 0.95]) for (const sz of [-0.35, 0.35]) B.box(0.1, 0.85, 0.1, { pos: [sx, 0.42, sz], color: PAL.woodDark });
    B.box(2.0, 0.06, 0.5, { pos: [0, 0.3, 0], color: PAL.woodDark });
    // a kite mid-repair, a kettle, a lamp with its shade off, a jar of screws
    B.tris([-0.9, 0.92, 0.3, -0.35, 0.92, 0.05, -0.5, 0.92, -0.35, -0.9, 0.92, 0.3, -0.5, 0.92, -0.35, -1.0, 0.92, -0.2], { color: PAL.coral });
    B.box(0.03, 0.03, 0.75, { pos: [-0.68, 0.94, -0.02], rot: [0, 0.5, 0], color: PAL.woodDark });
    B.cyl(0.16, 0.2, 0.24, 8, { pos: [0.1, 1.02, 0.05], color: PAL.teal, flat: false });
    B.cyl(0.03, 0.05, 0.2, 5, { pos: [0.3, 1.06, 0.05], rot: [0, 0, -0.9], color: PAL.teal });
    B.torus(0.11, 0.02, 4, 8, { pos: [0.1, 1.2, 0.05], color: PAL.woodDark, arc: Math.PI });
    B.cyl(0.09, 0.12, 0.3, 6, { pos: [0.65, 1.05, -0.15], color: PAL.gold });
    B.cyl(0.07, 0.07, 0.16, 7, { pos: [0.9, 0.98, 0.2], color: 0xbfe9ff });
    B.box(0.34, 0.05, 0.07, { pos: [0.45, 0.93, 0.28], rot: [0, 0.4, 0], color: PAL.slate });
    B.box(0.06, 0.05, 0.3, { pos: [-0.15, 0.93, 0.3], rot: [0, -0.3, 0], color: PAL.coralDeep });
    // toolbox underneath, a stool
    B.box(0.6, 0.3, 0.34, { pos: [-0.5, 0.48, 0], color: PAL.coral });
    B.box(0.5, 0.05, 0.06, { pos: [-0.5, 0.68, 0], color: PAL.woodDark });
    B.cyl(0.24, 0.24, 0.07, 8, { pos: [0.4, 0.5, 0.95], color: PAL.wood });
    for (let i = 0; i < 3; i++) B.box(0.06, 0.48, 0.06, { pos: [0.4 + Math.cos(i * 2.1) * 0.16, 0.24, 0.95 + Math.sin(i * 2.1) * 0.16], color: PAL.woodDark });
    B.pop();
  }
  kit.ledges(B, isl, { seed: 322, count: 12, strata: 11, maxK: 3 });
  group.add(B.build());
  group.add(C.build(kit.materials.canvas));

  let litTarget = 0, k = 0, spin = 0.6;
  const placeKites = (t) => {
    kiteLamps.visible = kiteHalos.visible = kit.night.level > 0.15;
    for (let i = 0; i < kiteDefs.length; i++) {
      const kd = kiteDefs[i];
      const ph = t * (0.7 + k * 0.25) + kd.ph;
      const d = kd.d + Math.sin(ph * 0.6) * 0.8, h = kd.h + k * 3.2 + Math.sin(ph) * 0.9 + Math.sin(ph * 2.3) * 0.25;
      const side = Math.sin(ph * 0.8 + 1) * 1.6;
      _b.set(kd.ax - F.x * d + F.z * side, kd.ay + h, kd.az - F.z * d - F.x * side);
      _yaw.setFromAxisAngle(_upv, FACE + Math.sin(ph * 0.8) * 0.25);
      _pit.setFromAxisAngle(_ax, -0.75 + Math.sin(ph * 1.3) * 0.08);
      dummy.position.copy(_b);
      dummy.quaternion.copy(_yaw).multiply(_pit);
      _pit.setFromAxisAngle(_az, Math.cos(ph * 0.8 + 1) * 0.3);
      dummy.quaternion.multiply(_pit);
      dummy.scale.setScalar(1.5);
      dummy.updateMatrix();
      kites.setMatrixAt(i, dummy.matrix);
      _a.set(kd.ax, kd.ay + 0.95, kd.az);
      _dir.subVectors(_b, _a);
      const len = _dir.length();
      dummy.position.copy(_a);
      dummy.quaternion.setFromUnitVectors(_upv, _dir.normalize());
      dummy.scale.set(1, len, 1);
      dummy.updateMatrix();
      strings.setMatrixAt(i, dummy.matrix);
      if (kiteLamps.visible) for (let j = 0; j < LAMPS; j++) {
        const n = i * LAMPS + j, lit = Math.max(0, Math.min(1, kit.night.level * 2.2 - 0.3 - j * 0.1)); // from the ground up, one after another
        dummy.position.lerpVectors(_a, _b, 0.14 + (j / (LAMPS - 1)) * 0.82); dummy.position.y -= 0.2; dummy.quaternion.identity();
        dummy.scale.setScalar(Math.max(0.001, lit * (1 + Math.sin(t * 3 + n * 2.1) * 0.07))); dummy.updateMatrix();
        kiteLamps.setMatrixAt(n, dummy.matrix); kiteHalos.setMatrixAt(n, dummy.matrix);
      }
    }
    if (kiteLamps.visible) kiteLamps.instanceMatrix.needsUpdate = kiteHalos.instanceMatrix.needsUpdate = true;
    kites.instanceMatrix.needsUpdate = true;
    strings.instanceMatrix.needsUpdate = true;
    dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1);
  };
  const placePins = (t) => {
    for (let i = 0; i < pin.length; i++) {
      const p = pin[i];
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(0, FACE, t * p.sp * (1 + k * 0.8) + p.ph);
      dummy.scale.setScalar(p.s);
      dummy.updateMatrix();
      pins.setMatrixAt(i, dummy.matrix);
    }
    pins.instanceMatrix.needsUpdate = true;
    dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1);
  };
  placeKites(0); placePins(0);

  return {
    group, heightAt: walkHeight, edgeAt: isl.edgeAt,
    gallerySeat: (() => { const at = (r) => [MILL.x + Math.sin(2.25 + FACE) * r, MILL.z + Math.cos(2.25 + FACE) * r]; return { at: at(3.58), face: at(12), from: at(4.25) }; })(),
    chimneys: [new THREE.Vector3(3.8 * 0.25, 0, -3.0 * 0.15).applyAxisAngle(new THREE.Vector3(0, 1, 0), bRot).add(new THREE.Vector3(BAKERY.x, by + 2.5 + 3.8 * 0.42 * 0.75 + 0.75, BAKERY.z))],
    beacon: { local: lampLocal, radius: 6, light: tower.light },
    onLit(v) { litTarget = v ? 1 : 0; },
    update(dt, t) {
      tower.light.update(dt, t);
      k += (litTarget - k) * Math.min(1, dt * 1.2);
      if (Math.abs(litTarget - k) < 0.003) k = litTarget;
      spin += dt * (0.32 + k * 0.85);
      sails.rotation.z = -spin;
      greatWheel.rotation.y = spin * 1.5;
      for (const g of nuts) g.rotation.y = -spin * 1.5 * (30 / 14);
      for (let i = 0; i < MOTES; i++) {
        const m = moteSeed[i], a = m.a + t * 0.05 * m.s;
        dummy.position.set(Math.sin(a) * m.r, m.y + Math.sin(t * 0.3 * m.s + m.a) * 0.35, Math.cos(a) * m.r);
        dummy.rotation.set(t * m.s, m.a, 0); dummy.scale.setScalar(m.s); dummy.updateMatrix();
        motes.setMatrixAt(i, dummy.matrix);
      }
      motes.instanceMatrix.needsUpdate = true;
      setWheat(t);
      placeKites(t);
      placePins(t);
    },
  };
}
