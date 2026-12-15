// The people of Common Sky: little peg-folk who live on the islands. They sway and look
// about, and when a visitor comes near they turn to face them and bounce a hello.
// Four instanced meshes in total (tunics, heads, hair, hats).
import { PAL, makeRng } from './kit.js';

// [island, x, z, {seat, child, hat, y (override ground), look:[x,z] (what they face)}]
const FOLK = [
  // Sunwake Harbor — listeners at the story circle (three of seven cushions; one is always free)
  ['haven', 'cushion', 1, { seat: 1, child: 1 }], ['haven', 'cushion', 3, { seat: 1, child: 1 }], ['haven', 'cushion', 4, { seat: 1 }],
  ['haven', 20.2, 11.3, { look: [12, 9], hat: 1 }], ['haven', 21.6, 6.5, { look: [12, 7] }], ['haven', 5.4, 21.7, { look: [8, 12], hat: 1 }],
  ['haven', 17.4, 14.4, { look: [26, 26] }], ['haven', -9.9, 1.4, { hat: 1, look: [0, 6] }], ['haven', -8.5, 12.3, { seat: 1, look: [-11.5, 10.5] }],
  ['haven', 15.3, -8.6, { child: 1, look: [17, -10] }], ['haven', 6.5, 9.4, { look: [8, 8] }], ['haven', 4.7, 6.9, { seat: 1, look: [8, 8] }],
  // Canopy Orchard
  ['orchard', 13.0, -5.3, { look: [9.8, -7.2] }], ['orchard', 14.2, 4.0, { child: 1, look: [12.6, 5.4] }], ['orchard', 6.9, -9.1, { look: [9.8, -7.2], child: 1 }], ['orchard', 11.2, -10.2, { look: [9.8, -7.2], hat: 1 }],
  ['orchard', -11.4, -6.8, { look: [-13, -8], hat: 1 }], ['orchard', -9.5, 6.5, { hat: 1 }], ['orchard', 3.5, 4.8, { child: 1, look: [3.2, 9.8] }],
  ['orchard', 0.3, -1.6, { y: 6.28, child: 1, look: [20, 16] }],
  // Rain Archive
  ['archive', 6.1, 16.6, { seat: 1, look: [5.2, 16.2] }], ['archive', -4.3, 14.0, { seat: 1, look: [-5.2, 13.6] }], ['archive', 16.4, 3.9, { seat: 1, look: [17.2, 3.2], child: 1 }],
  ['archive', -1.2, 2.3, { look: [1, 12] }], ['archive', 3.2, -6.0, { seat: 1, look: [1, -4] }], ['archive', -4.6, 8.3, { child: 1, look: [-10, 6.5] }], ['archive', 12.6, -1.2, { look: [14.6, -1.6] }],
  // Windward Mill
  ['mill', 8.6, 5.6, { look: [2, 3], hat: 1 }], ['mill', 0.9, 9.3, { hat: 1, look: [1.9, 9.1] }], ['mill', 6.4, 1.3, { child: 1, look: [6, 30] }], ['mill', -15.3, 7.9, { child: 1, look: [-15, 30] }],
  ['mill', 16.4, 2.8, { child: 1, look: [16, 30] }], ['mill', -2.6, 17.5, { child: 1, look: [-3, 40] }], ['mill', -6.6, -1.2, { look: [0, 6] }],
  ['mill', 7.6, -3.4, { hat: 1, look: [12.4, -7.2] }],
  // Starfall Observatory
  ['observatory', -3.5, 12.0, { look: [-2.6, 12.6] }], ['observatory', 6.6, 13.1, { seat: 1, look: [5.5, 14.6] }], ['observatory', 4.2, 15.8, { seat: 1, child: 1, look: [5.5, 14.6] }],
  ['observatory', -6.0, 5.4, { look: [-8.5, 3] }], ['observatory', 6.6, -4.0, { hat: 1, look: [6.9, -5.0] }], ['observatory', 0.3, 8.7, { child: 1, look: [-1, 10] }],
  // Cloudtop Teahouse — the host, and a guest who got there before you
  ['teahouse', -0.3, -2.3, { y: 0.62, look: [1.2, 6] }], ['teahouse', 2.6, -0.4, { y: 0.62, seat: 1, hat: 1, look: [1.2, -1.4] }],
];

const CLOTHES = [PAL.coral, PAL.teal, PAL.canvas, PAL.lilac, PAL.tealDeep, PAL.coralSoft, PAL.berry, PAL.slate, PAL.grassLight, PAL.ivory, PAL.gold, PAL.coralDeep];
const SKIN = [0xf6d2b0, 0xe6b58c, 0xc98f62, 0x9c6844, 0x6e452c, 0xffe0c4];
const HAIR = [0x2c2420, 0x4a3324, 0x7a4a2a, 0xc9a25c, 0x9a9a9a, 0xb5532f, 0x1f1b24];

export function createFolk(kit, built, islandDefs) {
  const { THREE, Builder } = kit;
  const group = new THREE.Group();
  group.name = 'fable-folk';
  const rng = makeRng(4242);
  const defs = Object.fromEntries(islandDefs.map((d) => [d.id, d]));

  // geometries (white vertex colours, tinted per instance)
  const geoOf = (fn) => { const b = new Builder(); fn(b); return b.geometry(); };
  const bodyGeo = geoOf((b) => {
    b.cyl(0.13, 0.27, 0.62, 9, { pos: [0, 0.31, 0], flat: false, color: 0xffffff });
    b.cyl(0.275, 0.26, 0.06, 9, { pos: [0, 0.03, 0], flat: false, color: 0xd8d8d8 });
    for (const s of [-1, 1]) {
      b.cyl(0.05, 0.065, 0.3, 5, { pos: [s * 0.2, 0.42, 0.02], rot: [0, 0, s * 0.35], flat: false, color: 0xf2f2f2 });
    }
    b.torus(0.125, 0.04, 4, 9, { pos: [0, 0.62, 0], rot: [Math.PI / 2, 0, 0], color: 0xe6e6e6, flat: false });
  });
  const headGeo = geoOf((b) => {
    b.ball(0.19, 2, { pos: [0, 0.8, 0], flat: false, color: 0xffffff });
    for (const s of [-1, 1]) {
      b.ball(0.026, 0, { pos: [s * 0.07, 0.82, 0.175], color: 0x161214 });
      b.ball(0.035, 0, { pos: [s * 0.25, 0.3, 0.07], color: 0xffffff }); // hands
    }
  });
  const hairGeo = geoOf((b) => {
    b.ball(0.205, 1, { pos: [0, 0.83, -0.025], scale: [1, 0.95, 1], flat: false, color: 0xffffff, colorFn: (x, y, z, c) => { /* trimmed below */ } });
  });
  // keep only the cap of the hair sphere (drop faces low on the front so the face shows)
  {
    const P = hairGeo.attributes.position, N = hairGeo.attributes.normal, Cc = hairGeo.attributes.color;
    const p = [], n = [], c = [];
    for (let i = 0; i < P.count; i += 3) {
      const cy = (P.getY(i) + P.getY(i + 1) + P.getY(i + 2)) / 3, cz = (P.getZ(i) + P.getZ(i + 1) + P.getZ(i + 2)) / 3;
      if (cy < 0.86 - (cz < 0 ? 0.12 : 0) && cz > -0.12) continue;
      if (cy < 0.72) continue;
      for (let k = 0; k < 3; k++) { p.push(P.getX(i + k), P.getY(i + k), P.getZ(i + k)); n.push(N.getX(i + k), N.getY(i + k), N.getZ(i + k)); c.push(Cc.getX(i + k), Cc.getY(i + k), Cc.getZ(i + k)); }
    }
    hairGeo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    hairGeo.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
    hairGeo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  }
  const hatGeo = geoOf((b) => {
    b.cone(0.36, 0.2, 10, { pos: [0, 1.02, 0], color: 0xffffff, flat: false });
    b.cyl(0.36, 0.37, 0.025, 10, { pos: [0, 0.925, 0], color: 0xe8e8e8, flat: false });
  });

  // resolve positions
  const people = [];
  const up = new THREE.Vector3(0, 1, 0);
  for (const [island, a, b, o = {}] of FOLK) {
    const def = defs[island], isl = built[island];
    if (!def || !isl) continue;
    let x, z, look = o.look;
    if (a === 'cushion') {
      if (!isl.avatarSpot) continue;
      const f = isl.avatarYaw || 0, ang = -Math.PI * 0.42 + (b / 6) * Math.PI * 0.84;
      const lx = Math.sin(ang) * 2.6, lz = Math.cos(ang) * 2.6;
      x = isl.avatarSpot.x + lx * Math.cos(f) + lz * Math.sin(f);
      z = isl.avatarSpot.z - lx * Math.sin(f) + lz * Math.cos(f);
      look = [isl.avatarSpot.x, isl.avatarSpot.z];
    } else { x = a; z = b; }
    const gy = o.y !== undefined ? o.y : isl.heightAt(x, z);
    const s = (o.child ? 0.72 : 1) * rng.range(0.94, 1.08) * 1.25;
    people.push({
      island,
      pos: new THREE.Vector3(def.x + x, def.topY + gy - (o.seat ? 0.02 : 0) + (a === 'cushion' ? 0.14 : 0), def.z + z),
      yaw0: look ? Math.atan2(look[0] - x, look[1] - z) : rng() * 6.28,
      yaw: 0, s, seat: !!o.seat, hat: !!o.hat, ph: rng() * 6.28, hi: 0,
      cloth: rng.pick(CLOTHES), skin: rng.pick(SKIN), hair: rng.pick(HAIR),
    });
  }
  people.forEach((p) => { p.yaw = p.yaw0; });
  const n = people.length;

  const mat = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
  const mk = (geo) => { const m = new THREE.InstancedMesh(geo, mat(), n); m.castShadow = true; m.frustumCulled = false; group.add(m); return m; };
  const bodies = mk(bodyGeo), heads = mk(headGeo), hairs = mk(hairGeo), hats = mk(hatGeo);
  const col = new THREE.Color();
  people.forEach((p, i) => {
    bodies.setColorAt(i, col.set(p.cloth));
    heads.setColorAt(i, col.set(p.skin));
    hairs.setColorAt(i, col.set(p.hair));
    hats.setColorAt(i, col.set(i % 3 ? PAL.canvasLight : PAL.canvas));
  });
  for (const m of [bodies, heads, hairs, hats]) if (m.instanceColor) m.instanceColor.needsUpdate = true;

  const dummy = new THREE.Object3D();
  const zero = new THREE.Matrix4().makeScale(0, 0, 0);
  const visitor = new THREE.Vector3();
  let hasVisitor = false;

  function update(dt, t) {
    for (let i = 0; i < n; i++) {
      const p = people[i];
      let want = p.yaw0 + Math.sin(t * 0.3 + p.ph) * 0.35;
      let near = 0;
      if (hasVisitor) {
        const dx = visitor.x - p.pos.x, dz = visitor.z - p.pos.z, dy = visitor.y - p.pos.y;
        const d = Math.hypot(dx, dz, dy);
        if (d < 24 && d > 0.4) { want = Math.atan2(dx, dz); near = 1; }
      }
      p.hi += (near - p.hi) * Math.min(1, dt * 3);
      let dyaw = want - p.yaw; dyaw = Math.atan2(Math.sin(dyaw), Math.cos(dyaw));
      p.yaw += dyaw * Math.min(1, dt * 3);
      const hop = p.seat ? 0 : Math.abs(Math.sin(t * 5 + p.ph)) * 0.16 * p.hi;
      const breathe = 1 + Math.sin(t * 1.8 + p.ph) * 0.015;
      dummy.position.set(p.pos.x, p.pos.y + hop * p.s, p.pos.z);
      dummy.rotation.set(Math.sin(t * 1.1 + p.ph) * 0.02, p.yaw, Math.sin(t * 0.9 + p.ph) * 0.035 + Math.sin(t * 7 + p.ph) * 0.08 * p.hi);
      dummy.scale.set(p.s, p.s * breathe * (p.seat ? 0.86 : 1), p.s);
      dummy.updateMatrix();
      bodies.setMatrixAt(i, dummy.matrix);
      heads.setMatrixAt(i, dummy.matrix);
      hairs.setMatrixAt(i, p.hat ? zero : dummy.matrix);
      hats.setMatrixAt(i, p.hat ? dummy.matrix : zero);
    }
    bodies.instanceMatrix.needsUpdate = heads.instanceMatrix.needsUpdate = hairs.instanceMatrix.needsUpdate = hats.instanceMatrix.needsUpdate = true;
  }
  update(0, 0);

  return {
    group, count: n,
    people: people.map((p) => ({ island: p.island, position: p.pos })),
    setVisitor(v) { if (v) { visitor.copy(v); hasVisitor = true; } else hasVisitor = false; },
    update,
  };
}
