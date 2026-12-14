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
  const my = heightAt(MILL.x, MILL.z) - 0.25;
  const E8 = Math.PI / 8; // turn octagons so a flat face looks forward
  const TOWER_H = 12, BASE_H = 1.4, R0 = 3.1, R1 = 2.05;
  const rAt = (y) => R0 + (R1 - R0) * Math.max(0, Math.min(1, (y - BASE_H) / TOWER_H));
  const HUB_Y = 14.4, HUB_Z = 3.7, SAIL_L = 8.3;
  B.push({ pos: [MILL.x, my, MILL.z], rot: [0, FACE, 0] });
  B.cyl(3.5, 3.95, BASE_H, 8, { pos: [0, BASE_H / 2, 0], rot: [0, E8, 0], color: PAL.stone, jitter: 0.07 });
  const SEGS = 6, sh = TOWER_H / SEGS;
  for (let i = 0; i < SEGS; i++) {
    const y0 = BASE_H + i * sh;
    B.cyl(rAt(y0 + sh), rAt(y0), sh, 8, { pos: [0, y0 + sh / 2, 0], rot: [0, E8, 0], color: PAL.ivory, jitter: 0.035 });
  }
  for (const y of [BASE_H + 0.3, BASE_H + 7.4, BASE_H + TOWER_H - 0.35]) {
    B.cyl(rAt(y + 0.3) + 0.07, rAt(y - 0.3) + 0.07, 0.6, 8, { pos: [0, y, 0], rot: [0, E8, 0], color: PAL.coral });
  }
  // door (front), arch, steps
  const fz = (y) => rAt(y) * Math.cos(E8);
  B.box(1.2, 2.1, 0.3, { pos: [0, BASE_H + 1.4, fz(BASE_H + 1.4) - 0.02], color: PAL.tealDeep });
  B.cyl(0.6, 0.6, 0.3, 10, { pos: [0, BASE_H + 2.45, fz(BASE_H + 2.4) - 0.04], rot: [Math.PI / 2, 0, 0], color: PAL.tealDeep });
  B.box(0.12, 0.12, 0.12, { pos: [0.35, BASE_H + 1.4, fz(BASE_H + 1.4) + 0.14], color: PAL.canvas });
  for (let s = 0; s < 4; s++) B.box(2.0, 0.36, 0.6, { pos: [0, BASE_H + 0.17 - s * 0.36, 3.5 + s * 0.55], color: s % 2 ? PAL.stoneDark : PAL.stone });
  // windows climbing the tower
  const winAt = (ang, y) => {
    const r = fz(y) + 0.02;
    B.push({ rot: [0, ang, 0] });
    B.box(0.7, 0.9, 0.16, { pos: [0, y, r], color: 0x34506b });
    B.box(0.9, 0.12, 0.3, { pos: [0, y - 0.52, r + 0.02], color: PAL.ivoryShade });
    B.box(0.18, 0.9, 0.1, { pos: [-0.46, y, r + 0.02], color: PAL.teal });
    B.box(0.18, 0.9, 0.1, { pos: [0.46, y, r + 0.02], color: PAL.teal });
    B.pop();
  };
  winAt(0, BASE_H + 6.0); winAt(0, BASE_H + 9.6);
  winAt(Math.PI / 2, BASE_H + 2.2); winAt(-Math.PI / 2, BASE_H + 2.2);
  winAt(Math.PI / 2, BASE_H + 9.0); winAt(-Math.PI / 2, BASE_H + 6.2); winAt(Math.PI, BASE_H + 6.0);
  // gallery deck
  const GY = 4.4, GR = 4.4;
  B.cyl(GR, GR - 0.15, 0.24, 12, { pos: [0, GY, 0], jitter: 0.06, colorFn: (x, y, z, c, nx, ny) => { c.set(ny > 0.5 ? 0xc4905f : PAL.woodDark); } });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + E8;
    B.box(0.16, 2.3, 0.16, { pos: [Math.sin(a) * 3.55, GY - 0.95, Math.cos(a) * 3.55], rot: [0.62, a, 0], order: 'YXZ', color: PAL.woodDark });
  }
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    B.box(0.1, 0.9, 0.1, { pos: [Math.cos(a) * (GR - 0.15), GY + 0.55, Math.sin(a) * (GR - 0.15)], color: PAL.ivoryShade });
  }
  B.torus(GR - 0.15, 0.06, 4, 28, { pos: [0, GY + 1.0, 0], rot: [Math.PI / 2, 0, 0], color: PAL.ivory });
  B.torus(GR - 0.15, 0.04, 4, 28, { pos: [0, GY + 0.55, 0], rot: [Math.PI / 2, 0, 0], color: PAL.ivory });
  // cap
  const CY = BASE_H + TOWER_H;
  B.cyl(2.45, 2.2, 0.45, 8, { pos: [0, CY + 0.22, 0], rot: [0, E8, 0], color: PAL.tealDeep });
  B.ball(2.35, 1, { pos: [0, CY + 0.5, -0.2], scale: [1.0, 0.95, 1.25], color: PAL.teal, jitter: 0.06, colorFn: (x, y, z, c, nx, ny) => { c.multiplyScalar(0.85 + Math.max(0, ny) * 0.25); } });
  B.ball(0.22, 0, { pos: [0, CY + 2.85, -0.2], color: PAL.canvas });
  B.cyl(0.24, 0.24, 2.4, 6, { pos: [0, HUB_Y, HUB_Z - 1.3], rot: [Math.PI / 2, 0, 0], color: PAL.woodDark });
  // tail pole + little fantail at the back of the cap
  B.box(0.16, 0.16, 3.2, { pos: [0, CY + 0.9, -3.6], rot: [0.25, 0, 0], color: PAL.woodDark });
  for (let i = 0; i < 6; i++) B.box(0.1, 1.5, 0.3, { pos: [0, CY + 1.3, -5.1], rot: [0, 0, (i / 6) * Math.PI], color: i % 2 ? PAL.coral : PAL.ivory });
  // grain sacks by the door
  const sack = (x, y, z, s = 1, ry = 0) => {
    B.ball(0.42 * s, 1, { pos: [x, y + 0.42 * s, z], scale: [1, 1.15, 0.82], rot: [0, ry, 0], color: PAL.canvasLight, jitter: 0.08 });
    B.cone(0.14 * s, 0.22 * s, 5, { pos: [x, y + 0.98 * s, z], rot: [Math.PI, 0, 0], color: 0xe2c06f });
  };
  sack(2.0, BASE_H - 0.9, 4.0); sack(2.7, BASE_H - 1.1, 4.5, 0.9, 1); sack(2.3, BASE_H - 0.45, 4.2, 0.85, 2); sack(-2.2, BASE_H - 0.9, 4.1, 1, 0.5);
  B.pop();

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
    const W = 1.95, Y0 = 1.5, LEN = SAIL_L - Y0;
    for (let i = 0; i < 4; i++) {
      S.push({ rot: [0, 0, (i / 4) * Math.PI * 2 + 0.3] });
      S.box(0.26, SAIL_L, 0.22, { pos: [0, SAIL_L / 2, 0], color: PAL.woodDark });
      S.box(0.09, LEN, 0.09, { pos: [W, Y0 + LEN / 2, 0], color: PAL.wood });
      S.box(0.07, LEN, 0.07, { pos: [W / 2, Y0 + LEN / 2, 0.01], color: PAL.wood });
      S.box(0.5, LEN, 0.06, { pos: [-0.36, Y0 + LEN / 2, 0], color: 0xc4905f });
      const NP = 7, ph = LEN / NP;
      for (let k = 0; k <= NP; k++) S.box(W + 0.1, 0.08, 0.1, { pos: [W / 2, Y0 + k * ph, 0], color: PAL.wood });
      for (let k = 0; k < NP; k++) {
        S.box(W - 0.12, ph - 0.1, 0.03, { pos: [W / 2, Y0 + (k + 0.5) * ph, -0.06], color: k % 2 ? 0xfbe7b0 : PAL.canvasLight, jitter: 0.04 });
      }
      S.pop();
    }
    S.cyl(0.62, 0.62, 0.5, 8, { pos: [0, 0, 0.05], rot: [Math.PI / 2, 0, 0], color: PAL.coral });
    S.cone(0.4, 0.6, 8, { pos: [0, 0, 0.55], rot: [Math.PI / 2, 0, 0], color: PAL.canvas });
    const sailMat = kit.materials.solid.clone();
    sailMat.emissive = new THREE.Color(0x5a3c12); sailMat.emissiveIntensity = 0.55;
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
  const free = (x, z, m = 1.6) => !inPlot(x, z, m) && pathDist(x, z) > 1.8 && Math.hypot(x - MILL.x, z - MILL.z) > 7.2 && Math.hypot(x - BAKERY.x, z - BAKERY.z) > 5 && Math.hypot(x - BEACON.x, z - BEACON.z) > 4.2;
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
    const g0 = new THREE.Vector3(GR - 0.2, GY + 1.1, 1.0).applyAxisAngle(FACE_Q, FACE + 1.9);
    kit.bunting(C, [MILL.x + g0.x, my + g0.y, MILL.z + g0.z], [BAKERY.x - 1.0, by + 4.2, BAKERY.z - 0.6], { sag: 1.6 });
  }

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
    }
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
    group, heightAt, edgeAt: isl.edgeAt,
    chimneys: [new THREE.Vector3(3.8 * 0.25, 0, -3.0 * 0.15).applyAxisAngle(new THREE.Vector3(0, 1, 0), bRot).add(new THREE.Vector3(BAKERY.x, by + 2.5 + 3.8 * 0.42 * 0.75 + 0.75, BAKERY.z))],
    beacon: { local: lampLocal, radius: 6, light: tower.light },
    onLit(v) { litTarget = v ? 1 : 0; },
    update(dt, t) {
      tower.light.update(dt, t);
      k += (litTarget - k) * Math.min(1, dt * 1.2);
      if (Math.abs(litTarget - k) < 0.003) k = litTarget;
      spin += dt * (0.32 + k * 0.85);
      sails.rotation.z = -spin;
      setWheat(t);
      placeKites(t);
      placePins(t);
    },
  };
}
