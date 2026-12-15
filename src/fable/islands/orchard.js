// Canopy Orchard — one enormous old tree with a treehouse, lantern boughs and a swing,
// ringed by tidy rows of fruit trees, beehives and a long table laid for everyone.
import { PAL, makeRng } from '../kit.js';
import { createBeaconTower } from '../beacon.js';
import { addGarden, gardenDist } from '../garden.js';

export function buildOrchard(kit, def) {
  const { THREE, Builder } = kit;
  const group = new THREE.Group();
  const rng = makeRng(207);
  const B = new Builder();
  const C = new Builder(); // canvas / double-sided

  const TREE = { x: -3, z: -3 };
  const KNOLL = { x: 11.2, z: 10.4, r: 5.2, h: 1.9 };
  const TABLE = { x: 9.8, z: -7.2, rot: 0.55 };
  const path = [[KNOLL.x - 2.5, KNOLL.z - 2.5], [3.2, 2.6], [1.5, -1.2], [TABLE.x - 2.6, TABLE.z + 2.2]];
  const distSeg = (x, z, a, b) => {
    const vx = b[0] - a[0], vz = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((x - a[0]) * vx + (z - a[1]) * vz) / (vx * vx + vz * vz)));
    return Math.hypot(x - a[0] - vx * t, z - a[1] - vz * t);
  };
  const pathDist = (x, z) => {
    let d = 1e9;
    for (let i = 0; i < path.length - 1; i++) d = Math.min(d, distSeg(x, z, path[i], path[i + 1]));
    return d;
  };
  const sandC = new THREE.Color(PAL.sand), tmp = new THREE.Color();

  const isl = kit.island(B, {
    radius: def.radius, seed: 23, depth: 25, hills: 0.55, lobes: 0.08,
    grass: 0x5cbb82, grassLight: 0x93d58c, grassDeep: 0x3f9f7a,
    heightFn: (x, z, h) => {
      const dk = Math.hypot(x - KNOLL.x, z - KNOLL.z);
      if (dk < KNOLL.r) { const f = 1 - dk / KNOLL.r; h += KNOLL.h * f * f * (3 - 2 * f); }
      const dt = Math.hypot(x - TREE.x, z - TREE.z);
      if (dt < 6) { const f = 1 - dt / 6; h += 0.7 * f * f; }
      return h + 0.1;
    },
    grassFn: (x, y, z, c) => {
      const d = pathDist(x, z);
      if (d < 1.3) c.lerp(sandC, Math.min(1, (1.3 - d) / 0.6) * 0.9);
      const dt = Math.hypot(x - TREE.x, z - TREE.z);
      if (dt < 5.5) c.lerp(tmp.set(PAL.moss), 0.45 * (1 - dt / 5.5));
      const dk = Math.hypot(x - KNOLL.x, z - KNOLL.z);
      if (dk < 2.6) c.lerp(tmp.set(PAL.stone), 0.55);
      const dg = gardenDist(x, z);
      if (dg < 0.9) c.lerp(tmp.set(0xc9a673), (1 - dg / 0.9) * 0.75);
    },
  });
  const heightAt = isl.heightAt;

  // limb between two points (tapered cylinder)
  const _up = new THREE.Vector3(0, 1, 0), _d = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
  const limb = (Bd, a, b, r0, r1, color, seg = 6, jitter = 0.1) => {
    _d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const len = _d.length();
    _q.setFromUnitVectors(_up, _d.normalize());
    _e.setFromQuaternion(_q, 'YXZ');
    Bd.cyl(r1, r0, len, seg, { pos: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], rot: [_e.x, _e.y, _e.z], color, jitter });
  };

  // ---- The great canopy tree ------------------------------------------
  const ty = heightAt(TREE.x, TREE.z) - 0.2;
  const BARK = 0x7d5636, BARK2 = 0x8f6742;
  B.push({ pos: [TREE.x, ty, TREE.z] });
  B.cyl(1.55, 2.5, 6.2, 9, { pos: [0, 3.1, 0], color: BARK, jitter: 0.14 });
  B.cyl(1.25, 1.55, 4.2, 9, { pos: [0, 8.2, 0], rot: [0, 0.3, 0], color: BARK, jitter: 0.14 });
  // roots
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.3;
    limb(B, [Math.cos(a) * 1.6, 1.5, Math.sin(a) * 1.6], [Math.cos(a) * 4.2, -0.3, Math.sin(a) * 4.2], 0.75, 0.22, BARK2, 5, 0.14);
  }
  // boughs + canopy
  const boughs = [];
  const NB = 7;
  for (let i = 0; i < NB; i++) {
    const a = (i / NB) * Math.PI * 2 + 0.45;
    const r = 6.2 + (i % 2) * 1.1, y = 12.2 + (i % 3) * 0.8;
    const tip = [Math.cos(a) * r, y, Math.sin(a) * r];
    limb(B, [Math.cos(a) * 0.7, 8.2 + (i % 2) * 1.2, Math.sin(a) * 0.7], tip, 0.6, 0.28, BARK, 6, 0.14);
    boughs.push({ a, tip });
  }
  limb(B, [0, 9.5, 0], [0.4, 15.5, -0.3], 1.0, 0.4, BARK, 6, 0.14);
  const leafCols = [0x3f9f7a, PAL.teal, 0x58b889, 0x2f8f7c, 0x6cc58a];
  const shade = (px, py, pz, c, nx, ny) => { c.multiplyScalar(0.8 + Math.max(0, ny) * 0.32); };
  const blob = (x, y, z, r, i) => B.leafy(() => B.ball(r, 1, { pos: [x, y, z], rot: [rng() * 3, rng() * 3, 0], scale: [1, 0.74, 1], color: leafCols[i % leafCols.length], jitter: 0.12, colorFn: shade }));
  blob(0.3, 16.4, -0.2, 5.6, 0);
  boughs.forEach((b, i) => {
    blob(b.tip[0] * 1.08, b.tip[1] + 1.3, b.tip[2] * 1.08, 4.1 + (i % 2) * 0.5, i + 1);
    const a2 = b.a + 0.45;
    blob(Math.cos(a2) * 4.2, 17.2 + (i % 2) * 0.9, Math.sin(a2) * 4.2, 3.2, i + 3);
  });
  blob(-0.5, 20.3, 0.6, 3.6, 2);
  blob(2.2, 19.2, -2.0, 2.8, 4);
  // fruit glints tucked into the underside of the bough canopies
  boughs.forEach((b, i) => {
    const cx = b.tip[0] * 1.08, cy = b.tip[1] + 1.3, cz = b.tip[2] * 1.08, r = 4.1 + (i % 2) * 0.5;
    for (let f = 0; f < 4; f++) {
      const a = rng() * 6.28, p = rng.range(0.25, 0.95);
      B.octa(0.27, { pos: [cx + Math.cos(a) * Math.cos(p) * r * 0.97, cy - Math.sin(p) * r * 0.74 * 0.97, cz + Math.sin(a) * Math.cos(p) * r * 0.97], color: (i + f) % 2 ? PAL.coral : PAL.canvas });
    }
  });
  // treehouse deck round the trunk
  const DY = 6.1, DR = 4.3;
  B.cyl(DR, DR - 0.15, 0.26, 12, { pos: [0, DY, 0], jitter: 0.07, colorFn: (x, y, z, c, nx, ny) => { c.set(ny > 0.5 ? 0xc4905f : PAL.woodDark); } });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.2;
    limb(B, [Math.cos(a) * 1.9, DY - 2.6, Math.sin(a) * 1.9], [Math.cos(a) * (DR - 0.5), DY - 0.1, Math.sin(a) * (DR - 0.5)], 0.14, 0.12, PAL.woodDark, 5);
  }
  const GATE = 0.9; // gap angle (where the stair arrives)
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    if (Math.abs(a - GATE) < 0.25) continue;
    B.box(0.12, 0.95, 0.12, { pos: [Math.cos(a) * (DR - 0.15), DY + 0.58, Math.sin(a) * (DR - 0.15)], color: PAL.ivoryShade });
  }
  B.torus(DR - 0.15, 0.06, 4, 28, { pos: [0, DY + 1.05, 0], rot: [Math.PI / 2, 0, GATE + 0.3], arc: Math.PI * 2 - 0.6, color: PAL.ivory });
  B.torus(DR - 0.15, 0.04, 4, 28, { pos: [0, DY + 0.6, 0], rot: [Math.PI / 2, 0, GATE + 0.3], arc: Math.PI * 2 - 0.6, color: PAL.ivory });
  // little hut on the deck (opposite the gate)
  {
    const ha = GATE + Math.PI, hx = Math.cos(ha) * 2.75, hz = Math.sin(ha) * 2.75;
    B.push({ pos: [hx, DY + 0.13, hz], rot: [0, Math.atan2(-hx, -hz) + Math.PI, 0] });
    B.box(2.5, 1.9, 2.0, { pos: [0, 0.95, 0], color: PAL.ivory });
    B.gable(3.0, 1.2, 2.5, { pos: [0, 1.9, 0], color: PAL.coral, jitter: 0.06, colorFn: (px, py, pz, c, nx, ny) => { if (Math.abs(ny) < 0.1) c.set(PAL.ivoryShade); } });
    B.box(0.6, 0.6, 0.08, { pos: [0, 1.15, 1.02], color: 0x34506b });
    B.box(0.72, 0.08, 0.14, { pos: [0, 0.8, 1.04], color: PAL.woodDark });
    B.box(0.08, 0.6, 0.6, { pos: [1.27, 1.15, 0], color: 0x34506b });
    B.box(0.08, 1.2, 0.6, { pos: [-1.27, 0.75, 0], color: PAL.teal });
    B.box(0.05, 0.56, 0.66, { pos: [-1.27, 1.3, 0.64], color: PAL.woodDark });
    B.pop();
    // the rule painted by the door
    const c = document.createElement('canvas'); c.width = 384; c.height = 320; const x = c.getContext('2d'); x.fillStyle = '#fff3dc'; x.fillRect(0, 0, 384, 320); x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillStyle = '#d9513f'; x.font = '700 74px "DM Sans", Helvetica, Arial, sans-serif'; x.fillText('ALL', 192, 78); x.fillText('AGES', 192, 158); x.fillStyle = '#24706b'; x.font = '600 34px "DM Sans", Helvetica, Arial, sans-serif'; x.fillText('EVEN OLD', 192, 250);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const hut = new THREE.Group(), rule = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.48), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }));
    hut.position.set(TREE.x + hx, ty + DY + 0.13, TREE.z + hz); hut.rotation.y = Math.atan2(-hx, -hz) + Math.PI; rule.position.set(-1.3, 1.3, 0.64); rule.rotation.y = -Math.PI / 2; hut.add(rule); group.add(hut);
  }
  // what children keep in a treehouse: cushions, a crate table, a spyglass on the rail, a flag
  for (const [a, rr, c] of [[0.1, 3.0, PAL.coral], [-0.45, 3.2, PAL.canvas], [1.9, 3.0, PAL.lilac]]) B.cyl(0.34, 0.38, 0.14, 9, { pos: [Math.cos(a) * rr, DY + 0.2, Math.sin(a) * rr], color: c, flat: false });
  B.box(0.5, 0.4, 0.5, { pos: [Math.cos(-0.18) * 2.5, DY + 0.33, Math.sin(-0.18) * 2.5], rot: [0, 0.4, 0], color: PAL.wood });
  B.cyl(0.08, 0.1, 0.16, 6, { pos: [Math.cos(-0.18) * 2.5, DY + 0.61, Math.sin(-0.18) * 2.5], color: 0xffe9b8 });
  B.push({ pos: [Math.cos(1.45) * (DR - 0.2), DY + 1.25, Math.sin(1.45) * (DR - 0.2)], rot: [0, Math.PI / 2 - 1.45, 0] });
  B.cyl(0.09, 0.06, 0.55, 7, { pos: [0, 0.08, 0.1], rot: [Math.PI / 2 - 0.12, 0, 0], color: PAL.gold }); B.cyl(0.03, 0.03, 0.3, 5, { pos: [0, -0.08, 0], color: PAL.woodDark });
  B.pop();
  // spiral stair wrapping the outside of the deck
  const NS = 26, SR = DR + 0.85, SPAN = 4.0, STEP = SPAN / (NS - 1);
  for (let i = 0; i < NS; i++) {
    const a = GATE - (NS - 1 - i) * STEP;
    const y = ((i + 1) / NS) * DY + 0.05;
    const sx = Math.cos(a) * SR, sz = Math.sin(a) * SR;
    B.box(1.5, 0.14, 0.98, { pos: [sx, y, sz], rot: [0, -a, 0], color: i % 2 ? 0xc4905f : PAL.wood, jitter: 0.06 });
    if (i % 3 === 1) B.cyl(0.08, 0.1, y + 0.6, 5, { pos: [Math.cos(a) * (SR + 0.6), y / 2 - 0.3, Math.sin(a) * (SR + 0.6)], color: PAL.woodDark });
    if (i % 2 === 0) B.box(0.09, 0.9, 0.09, { pos: [Math.cos(a) * (SR + 0.65), y + 0.5, Math.sin(a) * (SR + 0.65)], color: PAL.ivoryShade });
  }
  // where a walker's feet are: the stair, the deck, or the grass
  const walkHeight = (x, z) => {
    const dx = x - TREE.x, dz = z - TREE.z, r = Math.hypot(dx, dz);
    if (r > SR + 0.75) return heightAt(x, z);
    if (r < DR) return ty + DY + 0.13;
    const up = ((GATE + STEP / 2 - Math.atan2(dz, dx)) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2); // angle below the head of the stair
    if (up > SPAN + STEP) return heightAt(x, z);
    return ty + ((NS - Math.floor(up / STEP)) / NS) * DY + 0.12;
  };
  // rope ladder on the far side
  {
    const a = GATE + 2.1, lx = Math.cos(a) * (DR + 0.05), lz = Math.sin(a) * (DR + 0.05);
    const tx = -Math.sin(a) * 0.32, tz = Math.cos(a) * 0.32;
    B.cyl(0.035, 0.035, DY, 4, { pos: [lx + tx, DY / 2, lz + tz], color: PAL.canvasLight });
    B.cyl(0.035, 0.035, DY, 4, { pos: [lx - tx, DY / 2, lz - tz], color: PAL.canvasLight });
    for (let i = 1; i < 11; i++) B.box(0.75, 0.07, 0.09, { pos: [lx, i * 0.55, lz], rot: [0, -a + Math.PI / 2, 0], color: PAL.wood });
  }

  // hanging lanterns
  const lanterns = [];
  const LN = 9;
  for (let i = 0; i < LN; i++) {
    const a = (i / LN) * Math.PI * 2 + 0.15, r = 5.6 + (i % 3) * 1.25;
    const x = Math.cos(a) * r, z = Math.sin(a) * r, top = 12.2, y = 8.6 + (i % 2) * 0.9;
    B.cyl(0.025, 0.025, top - y, 4, { pos: [x, (top + y) / 2, z], color: PAL.woodDark });
    B.cone(0.3, 0.22, 6, { pos: [x, y - 0.02, z], color: i % 2 ? PAL.coralDeep : PAL.tealDeep });
    B.cyl(0.24, 0.2, 0.46, 6, { pos: [x, y - 0.36, z], color: 0xffe9b8 });
    B.cyl(0.14, 0.2, 0.08, 6, { pos: [x, y - 0.63, z], color: i % 2 ? PAL.coralDeep : PAL.tealDeep });
    lanterns.push(new THREE.Vector3(TREE.x + x, ty + y - 0.36, TREE.z + z));
  }
  B.pop();

  // swing hanging from a long low bough
  const SW = { a: 3.55 };
  const swingPivot = new THREE.Vector3(TREE.x + Math.cos(SW.a) * 6.4, ty + 8.4, TREE.z + Math.sin(SW.a) * 6.4);
  limb(B, [TREE.x + Math.cos(SW.a) * 1.2, ty + 7.6, TREE.z + Math.sin(SW.a) * 1.2], [TREE.x + Math.cos(SW.a) * 7.6, ty + 8.6, TREE.z + Math.sin(SW.a) * 7.6], 0.5, 0.2, BARK, 6, 0.14);
  const swing = new THREE.Group();
  {
    const S = new Builder();
    const L = 8.4 - 1.25 - (heightAt(swingPivot.x, swingPivot.z) - ty);
    S.cyl(0.03, 0.03, L, 4, { pos: [0, -L / 2, -0.45], color: PAL.canvasLight });
    S.cyl(0.03, 0.03, L, 4, { pos: [0, -L / 2, 0.45], color: PAL.canvasLight });
    S.box(0.5, 0.1, 1.2, { pos: [0, -L, 0], color: PAL.coral });
    swing.add(S.build());
  }
  const swingDrop = 8.4 - 1.25 - (heightAt(swingPivot.x, swingPivot.z) - ty) - 0.05;
  let swinging = 0, aboard = false;
  const swingOut = [Math.cos(SW.a), Math.sin(SW.a)];
  swing.position.copy(swingPivot);
  swing.rotation.y = Math.PI / 2 - SW.a; // local Z (rope spacing) runs along the bough
  group.add(swing);

  // ---- Beacon on its stone knoll --------------------------------------
  const ky = heightAt(KNOLL.x, KNOLL.z);
  const tower = createBeaconTower(kit);
  tower.group.position.set(KNOLL.x, ky - 0.1, KNOLL.z);
  group.add(tower.group);
  for (let i = 0; i < 8; i++) {
    const a = i * 0.8 + 0.2, r = 2.6 + (i % 2) * 0.7, x = KNOLL.x + Math.cos(a) * r, z = KNOLL.z + Math.sin(a) * r;
    kit.rock(B, x, heightAt(x, z) - 0.1, z, 0.9 + (i % 3) * 0.4, i % 2 ? PAL.stone : PAL.stoneDark);
  }
  // steps up the knoll from the path
  for (let i = 0; i < 4; i++) {
    const t = 0.35 + i * 0.16, x = KNOLL.x - 4.2 * (1 - t), z = KNOLL.z - 4.2 * (1 - t);
    B.box(1.4, 0.22, 0.6, { pos: [x, heightAt(x, z) + 0.02, z], rot: [0, Math.PI / 4, 0], color: PAL.ivory });
  }
  const lampLocal = new THREE.Vector3(KNOLL.x, ky - 0.1 + tower.lampY, KNOLL.z);

  // ---- Orchard rows ----------------------------------------------------
  const rowTrees = [];
  const ROW = 0.42; // row direction
  const cr = Math.cos(ROW), sr = Math.sin(ROW);
  for (let i = -5; i <= 5; i++) {
    for (let j = -5; j <= 5; j++) {
      const u = i * 4.3, v = j * 4.0;
      const x = u * cr - v * sr, z = u * sr + v * cr;
      const r = Math.hypot(x, z), edge = isl.edgeAt(Math.atan2(z, x));
      if (r > edge - 2.6) continue;
      if (Math.hypot(x - TREE.x, z - TREE.z) < 9.6) continue;
      if (Math.hypot(x - KNOLL.x, z - KNOLL.z) < 5.4) continue;
      if (Math.hypot(x - TABLE.x, z - TABLE.z) < 5.6) continue;
      if (pathDist(x, z) < 1.9) continue;
      rowTrees.push([x, z, i + j]);
    }
  }
  rowTrees.forEach(([x, z, k], n) => {
    // one tree is left out to open a clearing in front of the Seed Library (built into a scrap builder so the rng order is unchanged)
    const T_ = Math.hypot(x - 15.7, z - 7.0) < 1.5 || Math.hypot(x - 17.3, z - 3.4) < 1.5 || gardenDist(x, z) < 1 ? new Builder() : B; // (the first two stood on the walk in from the jetty; the rest where the Common Garden is)
    const fruit = ((k % 2) + 2) % 2 ? PAL.coral : PAL.canvas;
    kit.tree(T_, x, heightAt(x, z) - 0.05, z, 0.95 + rng() * 0.25, { rng, trunk: 1.3, leaf: n % 2 ? 0x4fae7f : 0x3f9f7a, leaf2: n % 3 ? 0x6cc58a : PAL.teal, fruit });
    // tidy mulch ring
    T_.cyl(0.62, 0.7, 0.4, 8, { pos: [x, heightAt(x, z) - 0.14, z], color: 0x8c6a4f, jitter: 0.1 });
    if (n % 4 === 1) { // ladder leaning on the tree
      const ry = rng() * 6.28;
      T_.push({ pos: [x, heightAt(x, z), z], rot: [0, ry, 0] });
      T_.push({ pos: [0, 0, 1.25], rot: [-0.38, 0, 0] });
      T_.box(0.07, 2.9, 0.07, { pos: [-0.27, 1.45, 0], color: PAL.wood });
      T_.box(0.07, 2.9, 0.07, { pos: [0.27, 1.45, 0], color: PAL.wood });
      for (let s = 0; s < 6; s++) T_.box(0.6, 0.06, 0.06, { pos: [0, 0.35 + s * 0.45, 0], color: PAL.canvasLight });
      T_.pop(); T_.pop();
    }
    if (n % 3 === 0) { // basket of fruit
      const a = rng() * 6.28, bx = x + Math.cos(a) * 1.4, bz = z + Math.sin(a) * 1.4, by = heightAt(bx, bz);
      T_.cyl(0.34, 0.26, 0.36, 7, { pos: [bx, by + 0.18, bz], color: 0xd9a55f, jitter: 0.08 });
      T_.torus(0.34, 0.04, 4, 8, { pos: [bx, by + 0.36, bz], rot: [Math.PI / 2, 0, 0], color: PAL.wood });
      for (let f = 0; f < 4; f++) T_.octa(0.13, { pos: [bx + (rng() - 0.5) * 0.3, by + 0.42, bz + (rng() - 0.5) * 0.3], color: fruit });
    }
  });

  // ---- Communal table under a golden canopy ---------------------------
  {
    const y0 = heightAt(TABLE.x, TABLE.z);
    B.push({ pos: [TABLE.x, y0, TABLE.z], rot: [0, TABLE.rot, 0] });
    C.push({ pos: [TABLE.x, y0, TABLE.z], rot: [0, TABLE.rot, 0] });
    B.box(7.0, 0.14, 1.4, { pos: [0, 0.95, 0], color: 0xc4905f, jitter: 0.05 });
    for (const x of [-3, 0, 3]) B.box(0.16, 0.95, 1.1, { pos: [x, 0.47, 0], color: PAL.woodDark });
    for (const z of [-1.15, 1.15]) {
      B.box(6.8, 0.1, 0.42, { pos: [0, 0.52, z], color: PAL.wood, jitter: 0.05 });
      for (const x of [-2.9, 0, 2.9]) B.box(0.12, 0.5, 0.36, { pos: [x, 0.25, z], color: PAL.woodDark });
    }
    // runner, bowls, fruit, jugs
    B.box(6.4, 0.02, 0.5, { pos: [0, 1.03, 0], color: PAL.coral });
    for (let i = 0; i < 7; i++) {
      const x = -2.7 + i * 0.9;
      if (i % 2) { B.cyl(0.26, 0.16, 0.14, 7, { pos: [x, 1.1, 0], color: PAL.ivory }); B.octa(0.12, { pos: [x - 0.06, 1.24, 0.03], color: PAL.coral }); B.octa(0.12, { pos: [x + 0.08, 1.24, -0.04], color: PAL.canvas }); }
      else { B.cyl(0.09, 0.13, 0.36, 6, { pos: [x, 1.22, 0.05], color: PAL.teal }); }
      B.cyl(0.17, 0.17, 0.03, 7, { pos: [x + 0.2, 1.05, 0.45], color: PAL.ivory });
      B.cyl(0.17, 0.17, 0.03, 7, { pos: [x - 0.2, 1.05, -0.45], color: PAL.ivory });
    }
    // candles down the middle and four lanterns under the ridge; lamp glass, so they light themselves at dusk
    for (const x of [-2.25, -0.45, 0.45, 2.25]) { B.cyl(0.035, 0.04, 0.16, 6, { pos: [x, 1.12, 0.12], color: PAL.ivory }); B.ball(0.05, 1, { pos: [x, 1.25, 0.12], scale: [0.8, 1.5, 0.8], color: 0xffe9b8, flat: false }); }
    for (const x of [-2.7, -0.9, 0.9, 2.7]) { B.cyl(0.012, 0.012, 1.1, 4, { pos: [x, 3.35, 0], color: PAL.woodDark }); B.ball(0.17, 1, { pos: [x, 2.72, 0], scale: [1, 1.15, 1], color: 0xffe9b8, flat: false }); B.cone(0.13, 0.1, 6, { pos: [x, 2.94, 0], color: PAL.coral }); }
    // canopy: four posts, striped golden canvas with a gentle peak
    const PX = 3.9, PZ = 1.9, PH = 3.0, RH = 3.9;
    for (const x of [-PX, PX]) for (const z of [-PZ, PZ]) B.cyl(0.09, 0.11, PH, 5, { pos: [x, PH / 2, z], color: PAL.woodDark });
    B.box(PX * 2 + 0.3, 0.1, 0.1, { pos: [0, RH, 0], color: PAL.woodDark });
    for (const x of [-PX, PX]) B.cyl(0.07, 0.07, RH - 1.0, 5, { pos: [x, (RH + 1.0) / 2 + 0.3, 0], color: PAL.woodDark });
    const NSV = 10, sw = (PX * 2 + 0.6) / NSV;
    for (let i = 0; i < NSV; i++) {
      const x0 = -PX - 0.3 + i * sw, x1 = x0 + sw, col = i % 2 ? PAL.ivory : PAL.canvas;
      C.quad([x0, PH - 0.15, PZ + 0.5], [x1, PH - 0.15, PZ + 0.5], [x1, RH + 0.06, 0], [x0, RH + 0.06, 0], { color: col });
      C.quad([x0, RH + 0.06, 0], [x1, RH + 0.06, 0], [x1, PH - 0.15, -PZ - 0.5], [x0, PH - 0.15, -PZ - 0.5], { color: col });
      // scalloped edge
      C.tris([x0, PH - 0.15, PZ + 0.5, (x0 + x1) / 2, PH - 0.6, PZ + 0.56, x1, PH - 0.15, PZ + 0.5], { color: i % 2 ? PAL.canvas : PAL.coral });
      C.tris([x0, PH - 0.15, -PZ - 0.5, x1, PH - 0.15, -PZ - 0.5, (x0 + x1) / 2, PH - 0.6, -PZ - 0.56], { color: i % 2 ? PAL.canvas : PAL.coral });
    }
    B.pop(); C.pop();
  }
  // bunting from the canopy to the great tree's stair
  {
    const y0 = heightAt(TABLE.x, TABLE.z);
    const a = [TABLE.x - 3.2, y0 + 3.7, TABLE.z + 1.6];
    const b = [TREE.x + Math.cos(GATE) * (DR - 0.1), ty + DY + 1.1, TREE.z + Math.sin(GATE) * (DR - 0.1)];
    kit.bunting(C, a, b, { sag: 1.3 });
  }

  // ---- Beehives ----------------------------------------------------------
  const hives = [[-13.2, -8.6], [-14.9, -6.4], [-11.2, -10.6], [-15.4, -3.6]];
  hives.forEach(([x, z], i) => {
    const y = heightAt(x, z);
    B.push({ pos: [x, y, z], rot: [0, 0.4 + i * 0.5, 0] });
    for (const lx of [-0.3, 0.3]) for (const lz of [-0.3, 0.3]) B.box(0.1, 0.4, 0.1, { pos: [lx, 0.2, lz], color: PAL.woodDark });
    B.box(0.9, 0.5, 0.9, { pos: [0, 0.65, 0], color: PAL.ivory });
    B.box(0.9, 0.42, 0.9, { pos: [0, 1.13, 0], color: i % 2 ? PAL.canvasLight : PAL.ivoryShade });
    B.box(0.3, 0.08, 0.06, { pos: [0, 0.5, 0.46], color: PAL.woodDark });
    B.box(1.1, 0.14, 1.1, { pos: [0, 1.42, 0], color: PAL.coral });
    B.pop();
  });
  kit.flowers(B, rng, -13.5, -7, 3.6, 46, heightAt, [PAL.lilac, PAL.canvas, PAL.ivory, PAL.coralSoft]);
  kit.flowers(B, rng, 5.5, 6, 3.2, 34, heightAt);
  kit.flowers(B, rng, -8, 11, 4, 30, heightAt, [PAL.coral, PAL.ivory, PAL.canvas]);
  kit.flowers(B, rng, 13, -1, 2.6, 22, heightAt);
  for (let i = 0; i < 18; i++) {
    const a = rng() * 6.28, r = rng.range(15, 19.2), x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (r > isl.edgeAt(a) - 1.2 || Math.hypot(x - KNOLL.x, z - KNOLL.z) < 4.5 || pathDist(x, z) < 1.6) continue;
    if (i % 3 === 0) kit.rock(B, x, heightAt(x, z), z, rng.range(0.5, 1.0));
    else kit.bush(B, x, heightAt(x, z), z, rng.range(0.8, 1.4), i % 2 ? PAL.moss : 0x3f9f7a);
  }
  // wheelbarrow of fruit by the path
  {
    const x = 5.2, z = -3.6, y = heightAt(x, z);
    B.push({ pos: [x, y, z], rot: [0, 1.1, 0] });
    B.box(0.9, 0.4, 1.3, { pos: [0, 0.6, 0], color: PAL.teal });
    B.cyl(0.3, 0.3, 0.12, 8, { pos: [0, 0.3, 0.85], rot: [0, 0, Math.PI / 2], color: PAL.woodDark });
    B.box(0.07, 0.07, 1.3, { pos: [-0.4, 0.62, -1.0], rot: [0.2, 0, 0], color: PAL.wood });
    B.box(0.07, 0.07, 1.3, { pos: [0.4, 0.62, -1.0], rot: [0.2, 0, 0], color: PAL.wood });
    for (let f = 0; f < 9; f++) B.octa(0.16, { pos: [(rng() - 0.5) * 0.6, 0.86 + rng() * 0.12, (rng() - 0.5) * 0.9], color: f % 2 ? PAL.coral : PAL.canvas });
    B.pop();
  }

  // ---- The Seed Library: a cabinet of little drawers by the path in from the jetty ----
  {
    const SX = 12.6, SZ = 5.4, ry = 1.42, // faces visitors walking in from the jetty
      y = heightAt(SX, SZ) - 0.1;
    B.push({ pos: [SX, y, SZ], rot: [0, ry, 0] });
    for (const sx of [-1.05, 1.05]) B.box(0.16, 1.0, 0.16, { pos: [sx, 0.5, 0], color: PAL.woodDark });
    B.box(2.5, 1.45, 0.62, { pos: [0, 1.62, 0], color: PAL.wood });
    B.box(2.66, 0.1, 0.78, { pos: [0, 0.92, 0.04], color: PAL.woodDark });
    B.gable(2.9, 0.7, 1.0, { pos: [0, 2.34, 0.04], color: PAL.coral });
    B.box(2.9, 0.06, 1.04, { pos: [0, 2.34, 0.04], color: PAL.coralDeep });
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) B.ball(0.04, 0, { pos: [-0.886 + c * 0.59, 1.031 + r * 0.355, 0.345], color: PAL.gold });
    // seed packets, a trowel pot and a watering can on the ledge
    [[-1.0, PAL.canvas], [-0.82, PAL.coralSoft], [-0.64, PAL.ivory], [0.7, PAL.lilac]].forEach(([px, col], i) => B.box(0.13, 0.19, 0.03, { pos: [px, 1.07, 0.36], rot: [-0.25, 0, (i - 1.5) * 0.06], color: col }));
    B.cyl(0.13, 0.1, 0.22, 7, { pos: [1.02, 1.08, 0.3], color: PAL.tealDeep });
    B.box(0.03, 0.3, 0.03, { pos: [1.02, 1.3, 0.3], rot: [0, 0, 0.2], color: PAL.woodDark });
    B.cyl(0.16, 0.18, 0.3, 8, { pos: [1.75, 0.15, 0.3], color: PAL.teal });
    B.cyl(0.03, 0.04, 0.34, 5, { pos: [1.98, 0.22, 0.3], rot: [0, 0, -0.9], color: PAL.teal });
    // seedlings in pots at its feet
    [[-1.6, 0.5], [-1.9, 0.0], [-0.3, 0.75], [0.4, 0.7]].forEach(([px, pz], i) => {
      B.cyl(0.14, 0.1, 0.18, 7, { pos: [px, 0.12, pz], color: i % 2 ? 0xc9744a : 0xb9623c });
      C.tris([px, 0.2, pz, px - 0.16, 0.48, pz + 0.03, px - 0.02, 0.36, pz, px, 0.2, pz, px + 0.15, 0.52, pz - 0.03, px + 0.02, 0.36, pz], { color: i % 2 ? 0x53b98c : PAL.grassLight });
    });
    B.pop();
    // front panel: title and twelve labelled drawers, readable up close
    const c = document.createElement('canvas'); c.width = 1024; c.height = 592;
    const x = c.getContext('2d');
    x.fillStyle = '#c98f5a'; x.fillRect(0, 0, 1024, 592);
    x.fillStyle = '#fff3dc'; x.fillRect(16, 14, 992, 112);
    x.strokeStyle = '#2fa39a'; x.lineWidth = 4; x.strokeRect(24, 22, 976, 96);
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillStyle = '#243b3a'; x.font = 'italic 62px "Instrument Serif", Georgia, "Times New Roman", serif';
    x.fillText('The Seed Library', 512, 58);
    x.fillStyle = '#b5532f'; x.font = '600 19px "DM Sans", Helvetica, Arial, sans-serif';
    x.fillText('TAKE A PACKET · PLANT IT ANYWHERE · BRING BACK A HANDFUL'.split('').join(' '), 512, 100);
    const LABELS = ['Tomatoes that forgive', 'Beans for beginners', 'Shade, eventually', 'Sunflowers (tall tales)', 'Apples from pips: patience', 'Mystery — plant and see', 'Wildflowers for verges', 'Pumpkins for sharing', 'Herbs for soup', 'Kite-string peas', "Next year's", 'Returned, with thanks'];
    LABELS.forEach((t, i) => {
      const col = i % 4, row = Math.floor(i / 4), dx = 16 + col * 250, dy = 140 + row * 150;
      x.fillStyle = '#b9794a'; x.fillRect(dx, dy, 242, 140);
      x.strokeStyle = '#7a4a28'; x.lineWidth = 5; x.strokeRect(dx + 3, dy + 3, 236, 134);
      x.fillStyle = '#fff3dc'; x.fillRect(dx + 18, dy + 18, 206, 58);
      x.strokeStyle = '#8a5a1c'; x.lineWidth = 2; x.strokeRect(dx + 18, dy + 18, 206, 58);
      x.fillStyle = '#34504e';
      let size = 25; x.font = `italic ${size}px "Instrument Serif", Georgia, "Times New Roman", serif`;
      while (x.measureText(t).width > 194 && size > 13) { size -= 1; x.font = `italic ${size}px "Instrument Serif", Georgia, "Times New Roman", serif`; }
      x.fillText(t, dx + 121, dy + 48);
    });
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(2.42, 1.4), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }));
    panel.position.set(SX + Math.sin(ry) * 0.317, y + 1.62, SZ + Math.cos(ry) * 0.317); panel.rotation.y = ry; panel.receiveShadow = true;
    group.add(panel);
  }
  // lamps by the seed library, the garden and the long table
  for (const [x, z] of [[14.6, 8.0], [8.3, 5.2], [5.2, -5.9], [-7.4, 4.0]]) B.ball(0.15, 0, { pos: kit.lamp(B, x, heightAt(x, z), z, { cap: PAL.coral, ground: heightAt }), color: 0xffe9b8 });

  // ---- The Common Garden ----
  const garden = addGarden(kit, B, C, heightAt);
  group.add(garden.sign);

  kit.ledges(B, isl, { seed: 211, count: 13, strata: 10, maxK: 3 });
  group.add(B.build());
  group.add(C.build(kit.materials.canvas));

  // ---- Lit state: lantern glow + fireflies -----------------------------
  const glowMat = kit.haloMaterial(0xffb552, 0);
  const glow = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 3), glowMat, lanterns.length * 2);
  const dummy = new THREE.Object3D();
  lanterns.forEach((p, i) => {
    dummy.position.copy(p); dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(0.42); dummy.updateMatrix(); glow.setMatrixAt(i * 2, dummy.matrix);
    dummy.scale.setScalar(1.5); dummy.updateMatrix(); glow.setMatrixAt(i * 2 + 1, dummy.matrix);
  });
  glow.instanceMatrix.needsUpdate = true;
  glow.frustumCulled = false; glow.visible = false; glow.renderOrder = 4;
  group.add(glow);

  const FF = 36;
  const flyMat = new THREE.MeshBasicMaterial({ color: 0xffe89a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const flies = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.11, 0), flyMat, FF);
  const flySeed = [];
  for (let i = 0; i < FF; i++) {
    const a = rng() * 6.28, r = rng.range(3, 17);
    flySeed.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, y: rng.range(1.2, 9), p: rng() * 6.28, s: rng.range(0.4, 1.0), r: rng.range(0.6, 1.8) });
  }
  flies.frustumCulled = false; flies.visible = false; flies.renderOrder = 4;
  group.add(flies);

  let litTarget = 0, k = 0;
  return {
    group, heightAt: walkHeight, edgeAt: isl.edgeAt, garden,
    deckSeat: { at: [TREE.x + Math.cos(1.9) * 3.0, TREE.z + Math.sin(1.9) * 3.0], face: [TREE.x + Math.cos(1.9) * 12, TREE.z + Math.sin(1.9) * 12], from: [TREE.x + Math.cos(1.55) * 2.7, TREE.z + Math.sin(1.55) * 2.7] },
    swingSeat: {
      at: [swingPivot.x, swingPivot.z], face: [swingPivot.x + Math.sin(SW.a) * 5, swingPivot.z - Math.cos(SW.a) * 5], from: [swingPivot.x + swingOut[0] * 1.5, swingPivot.z + swingOut[1] * 1.5],
      /** world position of the top of the plank, right now */
      read(v) { swing.updateWorldMatrix(true, false); return swing.localToWorld(v.set(0, -swingDrop, 0)); },
      set aboard(on) { aboard = on; },
    },
    beacon: { local: lampLocal, radius: 6, light: tower.light },
    onLit(v) { litTarget = v ? 1 : 0; },
    update(dt, t) {
      tower.light.update(dt, t);
      swinging += ((aboard ? 1 : 0) - swinging) * Math.min(1, dt * 0.35); // a push, if somebody is on it
      swing.rotation.z = Math.sin(t * 1.15) * (0.2 + swinging * 0.16);
      k += (litTarget - k) * Math.min(1, dt * 1.5);
      if (Math.abs(litTarget - k) < 0.003) k = litTarget;
      const on = k > 0.004, g = Math.max(k, kit.night.level * 0.9);
      glow.visible = g > 0.01; glowMat.opacity = g * (0.62 + 0.06 * Math.sin(t * 3.1)); flies.visible = on;
      if (!on) return;
      flyMat.opacity = k * 0.95;
      for (let i = 0; i < FF; i++) {
        const f = flySeed[i];
        const ph = t * f.s + f.p;
        dummy.position.set(f.x + Math.sin(ph) * f.r, f.y + Math.sin(ph * 1.7) * 0.6, f.z + Math.cos(ph * 0.8) * f.r);
        dummy.rotation.set(ph, ph * 1.3, 0);
        dummy.scale.setScalar(0.7 + 0.5 * Math.sin(ph * 4.0 + i));
        dummy.updateMatrix();
        flies.setMatrixAt(i, dummy.matrix);
      }
      flies.instanceMatrix.needsUpdate = true;
    },
  };
}
