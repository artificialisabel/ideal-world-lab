// Secrets under the islands, for pilots who fly low:
//   orchard     — the Grandmother Tree's roots, hung with lamp-fruit
//   archive     — the Deep Stacks, a hanging ring of shelves
//   mill        — the Low Chimes, great brass tubes that sway in the under-wind
//   observatory — the Long Pendulum, swinging from the keel
// Each returns { update?(dt, t), place: [x, y, z] } in island-local coordinates.
import { PAL, makeRng } from './kit.js';

function chain(B, x, z, y0, y1, color = PAL.slate) {
  B.cyl(0.05, 0.05, y1 - y0, 4, { pos: [x, (y0 + y1) / 2, z], color });
}

function roots(kit, group) {
  const { Builder } = kit;
  const B = new Builder(), G = new Builder();
  const rng = makeRng(88);
  const lamps = [];
  for (let i = 0; i < 9; i++) {
    const a0 = (i / 9) * Math.PI * 2 + rng() * 0.4;
    let r = rng.range(0.8, 4.2), y = -17, a = a0;
    const len = rng.range(12, 22), segs = 6;
    let w = rng.range(0.75, 1.2);
    let px = -1 + Math.cos(a) * r, pz = -1 + Math.sin(a) * r;
    for (let s = 0; s < segs; s++) {
      const dy = len / segs;
      a += rng.range(-0.5, 0.5); r += rng.range(-0.3, 0.9);
      const nx = -1 + Math.cos(a) * r, nz = -1 + Math.sin(a) * r;
      const dx = nx - px, dz = nz - pz;
      const L = Math.hypot(dx, dy, dz);
      B.cyl(w * 0.72, w, L + 0.2, 6, {
        pos: [(px + nx) / 2, y - dy / 2, (pz + nz) / 2],
        rot: [Math.atan2(Math.hypot(dx, dz), dy), Math.atan2(-dx, -dz), 0], order: 'YXZ',
        color: s % 2 ? 0x6b4a33 : PAL.woodDark, jitter: 0.1,
      });
      px = nx; pz = nz; y -= dy; w *= 0.8;
    }
    if (i % 2 === 0) {
      B.cyl(0.03, 0.03, 0.9, 3, { pos: [px, y - 0.45, pz], color: PAL.moss });
      G.ball(0.36, 1, { pos: [px, y - 1.2, pz], scale: [0.85, 1.15, 0.85], color: i % 4 ? 0xffd27a : 0xffb38a });
      lamps.push([px, y - 1.2, pz]);
    } else {
      B.octa(0.3, { pos: [px, y - 0.2, pz], scale: [1, 1.6, 0.5], color: PAL.grassLight });
    }
  }
  group.add(B.build());
  group.add(G.build(kit.materials.glow, { cast: false, receive: false }));
  const halos = lamps.map((p) => { const h = kit.halo(0xffc878, 4.5, 0.6); h.position.set(p[0], p[1], p[2]); group.add(h); return h; });
  return { place: [-1, -30, -1], update(dt, t) { halos.forEach((h, i) => { h.material.opacity = 0.5 + 0.15 * Math.sin(t * 1.3 + i * 1.9); }); } };
}

function deepStacks(kit, group) {
  const { Builder } = kit;
  const B = new Builder(), G = new Builder();
  const c = { x: -8.5, y: -26, z: -8 };
  B.push({ pos: [c.x, c.y, c.z] });
  B.cyl(3.6, 3.3, 0.3, 10, { colorFn: (x, y, z, col, nx, ny) => { col.set(ny > 0.5 ? 0xc4905f : PAL.woodDark); }, jitter: 0.06 });
  B.cyl(1.2, 1.2, 0.05, 10, { pos: [0, 0.18, 0], color: PAL.teal });
  const cols = [PAL.coral, PAL.teal, PAL.canvas, PAL.lilac, PAL.ivory, PAL.berry, PAL.tealDeep, PAL.coralSoft];
  for (let i = 0; i < 7; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.4;
    B.push({ pos: [Math.cos(a) * 3.0, 0.15, Math.sin(a) * 3.0], rot: [0, -a - Math.PI / 2, 0] });
    B.box(1.9, 2.6, 0.45, { pos: [0, 1.3, 0], color: PAL.wood, jitter: 0.05 });
    for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) B.box(0.2, 0.55, 0.3, { pos: [-0.65 + k * 0.26, 0.5 + r * 0.8, -0.14], rot: [0, 0, ((k * 7 + r) % 3 - 1) * 0.07], color: cols[(k + r * 3 + i) % cols.length] });
    B.pop();
  }
  // reading chair, lamp, ladder up into the rock
  B.ball(0.5, 1, { pos: [0.4, 0.45, 0.2], scale: [1, 0.5, 1], color: PAL.coral, flat: false });
  B.box(0.9, 0.7, 0.2, { pos: [0.4, 0.75, -0.35], color: PAL.coralDeep });
  for (let i = 0; i < 14; i++) B.box(0.7, 0.06, 0.06, { pos: [2.6, 0.5 + i * 0.75, 2.2], rot: [0, 0.7, 0], color: PAL.woodDark });
  for (const s of [-0.33, 0.33]) B.box(0.07, 11, 0.07, { pos: [2.6 + s * 0.76, 5.6, 2.2 - s * 0.65], color: PAL.woodDark });
  for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.1; chain(B, Math.cos(a) * 3.3, Math.sin(a) * 3.3, 0, 13); }
  chain(B, 0, 0, 2.6, 13); B.cone(0.34, 0.25, 6, { pos: [0, 2.6, 0], color: PAL.tealDeep });
  G.base = B.base; G.ball(0.22, 0, { pos: [0, 2.3, 0], color: 0xffe2a0 }); G.base = null;
  B.pop();
  group.add(B.build());
  group.add(G.build(kit.materials.glow, { cast: false, receive: false }));
  const h = kit.halo(0xffc878, 7, 0.7); h.position.set(c.x, c.y + 2.3, c.z); group.add(h);
  return { place: [c.x, c.y + 1.5, c.z] };
}

function chimes(kit, group) {
  const { THREE, Builder } = kit;
  const c = { x: 7, y: -25, z: 8.5 };
  const B = new Builder();
  chain(B, c.x, c.z, c.y, c.y + 13, PAL.woodDark);
  group.add(B.build());
  const sway = new THREE.Group();
  sway.position.set(c.x, c.y, c.z);
  const S = new Builder();
  S.cyl(2.3, 2.3, 0.22, 10, { color: PAL.woodDark });
  S.cyl(2.0, 2.0, 0.24, 10, { color: PAL.coral });
  S.cone(1.2, 0.9, 8, { pos: [0, 0.5, 0], color: PAL.tealDeep });
  sway.add(S.build());
  const tubes = [];
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2, len = 3.5 + ((i * 3) % 7) * 0.75;
    const g = new THREE.Group();
    g.position.set(Math.cos(a) * 1.75, -0.1, Math.sin(a) * 1.75);
    const T = new Builder();
    T.cyl(0.02, 0.02, 0.7, 3, { pos: [0, -0.35, 0], color: PAL.woodDark });
    T.cyl(0.2, 0.2, len, 8, { pos: [0, -0.7 - len / 2, 0], color: i % 2 ? PAL.gold : PAL.canvas, flat: false, open: true });
    g.add(T.build(kit.materials.canvas));
    sway.add(g);
    tubes.push({ g, ph: i * 1.3 });
  }
  // the clapper and its sail
  const clap = new THREE.Group();
  const K = new Builder();
  K.cyl(0.02, 0.02, 5.2, 3, { pos: [0, -2.6, 0], color: PAL.woodDark });
  K.cyl(0.6, 0.6, 0.16, 10, { pos: [0, -3.2, 0], color: PAL.wood });
  K.tris([0, -5.2, 0, 0.9, -6.6, 0, -0.9, -6.6, 0, 0, -5.2, 0, 0, -8.0, 0, 0.9, -6.6, 0, 0, -5.2, 0, -0.9, -6.6, 0, 0, -8.0, 0], { color: PAL.coral });
  clap.add(K.build(kit.materials.canvas));
  sway.add(clap);
  group.add(sway);
  return {
    place: [c.x, c.y - 4, c.z],
    update(dt, t) {
      sway.rotation.x = Math.sin(t * 0.5) * 0.05; sway.rotation.z = Math.cos(t * 0.37) * 0.05;
      for (const tb of tubes) { tb.g.rotation.x = Math.sin(t * 0.9 + tb.ph) * 0.09; tb.g.rotation.z = Math.cos(t * 0.7 + tb.ph * 1.7) * 0.09; }
      clap.rotation.x = Math.sin(t * 0.8) * 0.16; clap.rotation.z = Math.sin(t * 0.61 + 1) * 0.16;
    },
  };
}

function pendulum(kit, group) {
  const { THREE, Builder } = kit;
  const B = new Builder();
  // a banded collar round the end of the keel
  B.cyl(4.6, 2.2, 7, 10, { pos: [0, -34.5, 0], color: PAL.slate, flat: true, jitter: 0.06, open: false });
  B.torus(4.5, 0.3, 5, 14, { pos: [0, -31.2, 0], rot: [Math.PI / 2, 0, 0], color: PAL.gold });
  B.torus(2.4, 0.25, 5, 12, { pos: [0, -37.8, 0], rot: [Math.PI / 2, 0, 0], color: PAL.gold });
  group.add(B.build());
  const arm = new THREE.Group();
  arm.position.set(0, -38, 0);
  const S = new Builder(), G = new Builder();
  S.cyl(0.07, 0.07, 13, 5, { pos: [0, -6.5, 0], color: PAL.gold });
  S.ball(1.15, 2, { pos: [0, -13.6, 0], color: PAL.gold, flat: false });
  S.cone(0.5, 1.6, 8, { pos: [0, -15.2, 0], rot: [Math.PI, 0, 0], color: PAL.coralDeep });
  S.torus(1.2, 0.09, 4, 16, { pos: [0, -13.6, 0], rot: [Math.PI / 2, 0, 0], color: PAL.tealDeep });
  G.octa(0.3, { pos: [0, -16.3, 0], color: 0xffe2a0 });
  arm.add(S.build());
  arm.add(G.build(kit.materials.glow, { cast: false, receive: false }));
  const h = kit.halo(0xffd27a, 5, 0.7); h.position.set(0, -16.3, 0); arm.add(h);
  group.add(arm);
  return {
    place: [0, -50, 0],
    update(dt, t) {
      // the swing plane turns slowly, as a Foucault pendulum's should
      const plane = t * 0.02;
      const sw = Math.sin(t * 0.72) * 0.34;
      arm.rotation.set(Math.cos(plane) * sw, 0, Math.sin(plane) * sw);
    },
  };
}

export function addUnderSecrets(kit, built) {
  const makers = { orchard: roots, archive: deepStacks, mill: chimes, observatory: pendulum };
  const out = {};
  const updaters = [];
  for (const id of Object.keys(makers)) {
    if (!built[id]) continue;
    const r = makers[id](kit, built[id].group);
    out[id] = r.place;
    if (r.update) updaters.push(r.update);
  }
  return { places: out, update(dt, t) { for (const u of updaters) u(dt, t); } };
}
