// Rain Archive — a library that keeps stories safe under its own gentle rain cloud.
// Ivory rotunda with a teal-copper dome, open-air shelves under golden canvas,
// giant books for benches, and a little cloud that waters a reflecting pool.
import { buildRug } from '../bedtime.js';
import { PAL, makeRng } from '../kit.js';
import { createBeaconTower } from '../beacon.js';
import { makeFallTexture } from './haven.js';

export function buildArchive(kit, def) {
  const { THREE, Builder } = kit;
  const group = new THREE.Group();
  const rng = makeRng(303);
  const B = new Builder(); // solid
  const C = new Builder(); // canvas / double-sided
  const G = new Builder(); // glow
  const W = new Builder(); // window panes (glow warm when lit)

  const ROT = { x: 1, z: -4 };            // rotunda centre; door faces +Z
  const POOL = { x: -10, z: 6.5, r: 4.2 };
  const BEACON = { x: 14.5, z: 8.5 };
  const CLOUD_Y = 17;

  const paths = [
    [[0.5, 19.5], [1, 4]],
    [[1, 9.5], [-6, 7.5]],
    [[1, 9.5], [10.5, 6.5]], [[10.5, 6.5], [14.5, 8.5]],
    [[10.5, 6.5], [13.5, -1]], [[13.5, -1], [12.5, -8.5]], [[12.5, -8.5], [9, -13.5]],
  ];
  const distSeg = (x, z, a, b) => {
    const vx = b[0] - a[0], vz = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((x - a[0]) * vx + (z - a[1]) * vz) / (vx * vx + vz * vz)));
    return Math.hypot(x - a[0] - vx * t, z - a[1] - vz * t);
  };
  const pathDist = (x, z) => {
    let d = 1e9;
    for (const [a, b] of paths) d = Math.min(d, distSeg(x, z, a, b));
    d = Math.min(d, Math.abs(Math.hypot(x - POOL.x, z - POOL.z) - (POOL.r + 1.6)) + 0.4); // walk round the pool
    return d;
  };
  const slate = new THREE.Color(0x8296ad), slate2 = new THREE.Color(0x6d8199), lush = new THREE.Color(0x2f9a80), tmp = new THREE.Color();

  const isl = kit.island(B, {
    radius: def.radius, seed: 37, depth: 27, hills: 0.9, lobes: 0.08,
    grass: 0x4fb48a, grassLight: 0x7fcc92, grassDeep: 0x379a80,
    heightFn: (x, z, h, rn) => {
      const dr = Math.hypot(x - ROT.x, z - ROT.z);
      const f = Math.max(0, Math.min(1, (11.5 - dr) / 3));
      h = h * (1 - f) + 0.15 * f;
      const dp = Math.hypot(x - POOL.x, z - POOL.z);
      if (dp < POOL.r + 1.5) h = h * Math.min(1, dp / (POOL.r + 1.5)) + 0.12 - 1.1 * Math.max(0, 1 - dp / (POOL.r + 1.5)) ** 0.7;
      const db = Math.hypot(x - BEACON.x, z - BEACON.z);
      if (db < 4) h += 0.9 * (1 - db / 4) ** 1.2;
      return h;
    },
    grassFn: (x, y, z, c, rn) => {
      const dp = Math.hypot(x - POOL.x, z - POOL.z);
      if (dp < 10) c.lerp(lush, (1 - dp / 10) * 0.55); // wetter, lusher under the cloud
      const d = pathDist(x, z);
      if (d < 1.5) c.lerp((Math.floor(x * 0.9) + Math.floor(z * 0.9)) % 2 ? slate : slate2, Math.min(1, (1.5 - d) / 0.6) * 0.92);
      if (dp < POOL.r + 0.6) c.lerp(tmp.set(0x5f7890), 0.8);
    },
  });
  const heightAt = (x, z) => {
    const dr = Math.hypot(x - ROT.x, z - ROT.z);
    if (dr < 7.85) return 1.1;
    if (dr < 8.25) return 0.82;
    if (dr < 8.7) return 0.54;
    return isl.heightAt(x, z);
  };

  const bookCols0 = [PAL.coral, PAL.teal, PAL.canvas, PAL.lilac, PAL.coralDeep, PAL.tealDeep, PAL.berry];
  // ---- Rotunda -------------------------------------------------------
  const F = 0.95; // floor level
  B.push({ pos: [ROT.x, 0.15, ROT.z] });
  W.push({ pos: [ROT.x, 0.15, ROT.z] });
  // stepped plinth: each riser is 0.28 so the walker can step up anywhere round it
  B.cyl(8.7, 8.95, 0.54, 28, { pos: [0, 0.12, 0], color: PAL.stone, jitter: 0.05 });
  B.cyl(8.25, 8.25, 0.28, 28, { pos: [0, 0.53, 0], color: PAL.ivoryShade });
  B.cyl(7.85, 7.85, 0.28, 28, { pos: [0, 0.81, 0], color: PAL.ivory });
  // colonnade
  const NCOL = 12;
  for (let i = 0; i < NCOL; i++) {
    const a = ((i + 0.5) / NCOL) * Math.PI * 2;
    const x = Math.sin(a) * 7.0, z = Math.cos(a) * 7.0;
    B.box(0.95, 0.3, 0.95, { pos: [x, F + 0.15, z], rot: [0, a, 0], color: PAL.ivoryShade });
    B.cyl(0.33, 0.4, 3.9, 8, { pos: [x, F + 2.25, z], color: PAL.ivory, flat: false });
    B.box(0.9, 0.3, 0.9, { pos: [x, F + 4.35, z], rot: [0, a, 0], color: PAL.coral });
  }
  // ambulatory roof (an open ring, so the hall inside is clear up to the dome) + coral tiled skirt
  const ringFlat = (r0, r1, y, up, color) => B.add(new THREE.RingGeometry(r0, r1, 24), { pos: [0, y, 0], rot: [up ? -Math.PI / 2 : Math.PI / 2, 0, 0], color });
  B.cyl(7.75, 7.75, 0.5, 24, { pos: [0, F + 4.75, 0], color: PAL.ivory, open: true });
  ringFlat(5.15, 7.75, F + 4.5, false, PAL.ivory);
  B.cyl(7.95, 7.95, 0.16, 24, { pos: [0, F + 5.05, 0], color: PAL.coral, open: true });
  ringFlat(7.55, 7.95, F + 5.13, true, PAL.coral);
  ringFlat(7.7, 7.95, F + 4.97, false, PAL.coral);
  B.cyl(5.35, 7.7, 1.0, 24, { pos: [0, F + 5.6, 0], color: PAL.coralDeep, jitter: 0.07, open: true });
  // drum: a real shell (outer + inner wall), open to the front in three tall bays
  const OPEN = Math.PI / 4, ARCH = 3.7, CEIL = 7.95, RI = 4.9;
  B.cyl(5.2, 5.2, 8.6, 18, { pos: [0, F + 4.3, 0], color: PAL.ivory, flat: false, open: true, thetaStart: OPEN, thetaLength: Math.PI * 2 - OPEN * 2 });
  B.cyl(5.2, 5.2, 8.6 - ARCH, 6, { pos: [0, F + (8.6 + ARCH) / 2, 0], color: PAL.ivory, flat: false, open: true, thetaStart: -OPEN, thetaLength: OPEN * 2 });
  const wallIn = new THREE.Color(0xf6ead2);
  B.cyl(RI, RI, CEIL, 18, { pos: [0, F + CEIL / 2, 0], scale: [-1, 1, 1], color: wallIn, open: true, thetaStart: OPEN, thetaLength: Math.PI * 2 - OPEN * 2 });
  B.cyl(RI, RI, CEIL - ARCH, 6, { pos: [0, F + (CEIL + ARCH) / 2, 0], scale: [-1, 1, 1], color: wallIn, open: true, thetaStart: -OPEN, thetaLength: OPEN * 2 });
  B.add(new THREE.RingGeometry(RI, 5.2, 6, 1, Math.PI / 4, Math.PI / 2), { pos: [0, F + ARCH, 0], rot: [Math.PI / 2, 0, 0], color: PAL.ivoryShade }); // soffit
  B.cyl(5.28, 5.28, 0.34, 6, { pos: [0, F + ARCH + 0.17, 0], color: PAL.coral, open: true, thetaStart: -OPEN, thetaLength: OPEN * 2 });
  B.cyl(4.82, 4.82, 0.34, 6, { pos: [0, F + ARCH + 0.17, 0], scale: [-1, 1, 1], color: PAL.coral, open: true, thetaStart: -OPEN, thetaLength: OPEN * 2 });
  for (const s of [-1, 1]) {
    // jamb piers at the ends of the opening, and a slim column each side of the middle bay
    B.box(0.62, ARCH, 0.62, { pos: [s * Math.sin(OPEN) * 5.05, F + ARCH / 2, Math.cos(OPEN) * 5.05], rot: [0, s * OPEN, 0], color: PAL.ivoryShade });
    const cx = s * Math.sin(Math.PI / 12) * 5.05, cz = Math.cos(Math.PI / 12) * 5.05;
    B.cyl(0.2, 0.25, ARCH - 0.5, 8, { pos: [cx, F + ARCH / 2, cz], color: PAL.ivory, flat: false });
    B.box(0.6, 0.25, 0.6, { pos: [cx, F + 0.125, cz], rot: [0, s * Math.PI / 12, 0], color: PAL.ivoryShade });
    B.box(0.6, 0.25, 0.6, { pos: [cx, F + ARCH - 0.125, cz], rot: [0, s * Math.PI / 12, 0], color: PAL.coral });
  }
  B.cyl(5.32, 5.32, 0.5, 24, { pos: [0, F + 8.2, 0], color: PAL.coral, flat: false });
  B.cyl(5.7, 5.45, 0.32, 24, { pos: [0, F + 8.75, 0], color: PAL.ivoryShade });
  // teal-copper dome with lighter ribs
  const domeY = F + 8.9;
  const copperA = new THREE.Color(PAL.teal), copperB = new THREE.Color(0x58bfae);
  B.add(new THREE.SphereGeometry(5.35, 16, 6, 0, Math.PI * 2, 0, Math.PI / 2), {
    pos: [0, domeY, 0], jitter: 0.05,
    colorFn: (x, y, z, c) => {
      const s = Math.floor((Math.atan2(z - ROT.z, x - ROT.x) + Math.PI) / (Math.PI / 8) + 1e-4);
      c.copy(s % 2 ? copperA : copperB);
      c.multiplyScalar(0.9 + (y - domeY - 0.15) * 0.03);
    },
  });
  B.cyl(1.25, 1.4, 0.3, 10, { pos: [0, domeY + 5.3, 0], color: PAL.ivoryShade });
  B.cyl(0.95, 0.95, 1.3, 10, { pos: [0, domeY + 6.05, 0], color: PAL.ivory, flat: false });
  B.add(new THREE.SphereGeometry(1.15, 10, 4, 0, Math.PI * 2, 0, Math.PI / 2), { pos: [0, domeY + 6.7, 0], color: PAL.tealDeep });
  B.ball(0.3, 1, { pos: [0, domeY + 8.05, 0], color: PAL.canvas });
  B.cone(0.12, 0.9, 5, { pos: [0, domeY + 8.6, 0], color: PAL.gold });
  // front steps down from the plinth (0.28 risers)
  for (let s = 0; s < 3; s++) B.box(3.6, 0.28, 0.62, { pos: [0, F - 0.13 - (s + 1) * 0.28, 8.0 + s * 0.55], color: PAL.ivoryShade });
  // tall arched windows between the columns + round clerestory windows above
  for (let i = 2; i < NCOL - 1; i++) {
    const a = (i / NCOL) * Math.PI * 2, sx = Math.sin(a), cz = Math.cos(a);
    B.box(1.3, 2.9, 0.2, { pos: [sx * 5.14, F + 2.55, cz * 5.14], rot: [0, a, 0], color: PAL.ivoryShade });
    W.box(0.95, 2.4, 0.2, { pos: [sx * 5.2, F + 2.5, cz * 5.2], rot: [0, a, 0] });
    W.cyl(0.475, 0.475, 0.2, 10, { pos: [sx * 5.2, F + 3.7, cz * 5.2], rot: [Math.PI / 2, a, 0] });
    B.box(1.25, 0.14, 0.3, { pos: [sx * 5.25, F + 1.25, cz * 5.25], rot: [0, a, 0], color: PAL.coral });
  }
  for (let i = 0; i < NCOL; i++) {
    const a = ((i + 0.5) / NCOL) * Math.PI * 2, sx = Math.sin(a), cz = Math.cos(a);
    B.cyl(0.6, 0.6, 0.16, 10, { pos: [sx * 5.16, F + 7.0, cz * 5.16], rot: [Math.PI / 2, a, 0], color: PAL.coral });
    W.cyl(0.44, 0.44, 0.2, 10, { pos: [sx * 5.2, F + 7.0, cz * 5.2], rot: [Math.PI / 2, a, 0] });
  }

  // ---- The Reading Room (walk in through the open bays) ----------------
  const SECTIONS = ['Stories for sleepless nights', 'Maps of places not yet built', 'Apologies, accepted', 'First drafts, kept kindly', 'Letters to the rain', 'Instructions for kites', 'Songs with missing verses', 'Answers still looking for questions', 'Things said by lamplight'];
  const plaques = [];
  const shelfCols = bookCols0.concat([PAL.ivory, PAL.slate, PAL.coralSoft]);
  // night-blue ceiling with gold stars, chandelier ring
  B.add(new THREE.CircleGeometry(RI, 24), { pos: [0, F + CEIL - 0.03, 0], rot: [Math.PI / 2, 0, 0], color: 0x263a66 });
  for (let i = 0; i < 46; i++) {
    const a = rng() * 6.28, r = Math.sqrt(rng()) * 4.5;
    G.octa(rng.range(0.05, 0.11), { pos: [Math.cos(a) * r, F + CEIL - 0.1, Math.sin(a) * r], color: i % 5 ? 0xffe2a0 : 0xffffff });
  }
  B.cyl(0.03, 0.03, 2.3, 4, { pos: [0, F + CEIL - 1.15, 0], color: PAL.woodDark });
  B.torus(1.5, 0.07, 5, 16, { pos: [0, F + CEIL - 2.3, 0], rot: [Math.PI / 2, 0, 0], color: PAL.gold });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 6.28;
    G.ball(0.17, 0, { pos: [Math.cos(a) * 1.5, F + CEIL - 2.5, Math.sin(a) * 1.5], color: 0xffe2a0 });
    if (i % 2 === 0) B.box(0.03, 0.03, 3.0, { pos: [0, F + CEIL - 2.3, 0], rot: [0, a, 0], color: PAL.woodDark });
  }
  // floor inlay
  ringFlat(3.25, 3.45, F + 0.012, true, PAL.coral);
  ringFlat(3.55, 3.62, F + 0.012, true, PAL.tealDeep);
  // shelves in nine bays, two tiers, with a brass section plate over each
  for (let i = 2; i <= 10; i++) {
    const a = (i / NCOL) * Math.PI * 2, sx = Math.sin(a), cz = Math.cos(a);
    B.push({ pos: [sx * 4.6, F, cz * 4.6], rot: [0, a + Math.PI, 0] });
    const Wd = 2.2;
    B.box(Wd, 7.3, 0.06, { pos: [0, 3.65, -0.2], color: PAL.woodDark });
    for (const s of [-1, 1]) B.box(0.1, 7.3, 0.44, { pos: [s * (Wd / 2), 3.65, 0], color: PAL.wood });
    for (let tier = 0; tier < 2; tier++) {
      const y0 = tier ? 3.95 : 0.1, rows = 4, gap = tier ? 0.82 : 0.8;
      for (let r = 0; r <= rows; r++) B.box(Wd, 0.08, 0.44, { pos: [0, y0 + r * gap, 0], color: PAL.wood });
      for (let r = 0; r < rows; r++) {
        let bx = -Wd / 2 + 0.1;
        while (bx < Wd / 2 - 0.3) {
          const bw = tier ? rng.range(0.24, 0.5) : rng.range(0.13, 0.26), bh = rng.range(0.48, 0.68);
          if (rng() < 0.1) { bx += bw; continue; }
          B.box(bw, bh, 0.28, { pos: [bx + bw / 2, y0 + r * gap + 0.04 + bh / 2, 0.02], color: rng.pick(shelfCols), jitter: tier ? 0.12 : 0 });
          bx += bw + 0.02;
        }
      }
    }
    B.box(Wd + 0.2, 0.2, 0.52, { pos: [0, 3.6, 0.02], color: PAL.coral });
    B.box(1.7, 0.3, 0.04, { pos: [0, 3.6, 0.29], color: PAL.gold });
    B.pop();
    plaques.push({ a, text: SECTIONS[i - 2] });
  }
  // pilasters with lamps between the bays
  for (let i = 2; i < 10; i++) {
    const a = ((i + 0.5) / NCOL) * Math.PI * 2, sx = Math.sin(a), cz = Math.cos(a);
    B.box(0.3, CEIL, 0.2, { pos: [sx * 4.8, F + CEIL / 2, cz * 4.8], rot: [0, a, 0], color: PAL.ivoryShade });
    B.box(0.12, 0.12, 0.3, { pos: [sx * 4.6, F + 3.05, cz * 4.6], rot: [0, a, 0], color: PAL.gold });
    G.ball(0.14, 0, { pos: [sx * 4.45, F + 2.95, cz * 4.45], color: 0xffe2a0 });
  }
  // rolling ladder against one bay
  {
    const a = (4 / NCOL) * Math.PI * 2;
    B.push({ pos: [Math.sin(a) * 4.15, F, Math.cos(a) * 4.15], rot: [0, a + Math.PI, 0] });
    for (const s of [-1, 1]) B.box(0.07, 3.7, 0.07, { pos: [0.55 + s * 0.3, 1.8, 0.25], rot: [0.2, 0, 0], color: PAL.woodDark });
    for (let r = 0; r < 7; r++) B.box(0.6, 0.05, 0.07, { pos: [0.55, 0.4 + r * 0.48, 0.52 - r * 0.097], color: PAL.wood });
    B.pop();
  }
  // the great open book on its dais
  B.cyl(1.55, 1.7, 0.2, 16, { pos: [0, F + 0.1, 0], color: 0x8296ad });
  B.cyl(0.32, 0.55, 1.0, 8, { pos: [0, F + 0.7, 0], color: PAL.ivoryShade });
  B.cyl(0.6, 0.34, 0.16, 8, { pos: [0, F + 1.2, 0], color: PAL.coral });
  B.push({ pos: [0, F + 1.42, 0.05], rot: [0.5, 0, 0] });
  B.box(2.7, 0.1, 1.8, { color: PAL.coralDeep });
  B.box(1.28, 0.1, 1.66, { pos: [-0.66, 0.08, 0], rot: [0, 0, 0.06], color: PAL.ivory });
  B.box(1.28, 0.1, 1.66, { pos: [0.66, 0.08, 0], rot: [0, 0, -0.06], color: PAL.ivory });
  B.pop();
  // cushions to read on, and the hall's own cat
  [[2.5, 1.3, PAL.coral], [-2.6, 0.6, PAL.teal], [-1.9, -2.3, PAL.canvas], [2.2, -2.0, PAL.lilac]].forEach(([x, z, col]) => {
    B.cyl(0.5, 0.55, 0.22, 9, { pos: [x, F + 0.11, z], color: col, jitter: 0.06 });
  });
  kit.cat(B, -2.6, F + 0.22, 0.6, 1.2, 0xf2e6d0, true);
  B.pop();
  W.pop();

  // section plates over the shelves (one small atlas, one draw call)
  {
    const n = plaques.length, c = document.createElement('canvas'); c.width = 512; c.height = 64 * n;
    const x = c.getContext('2d');
    x.textAlign = 'center'; x.textBaseline = 'middle';
    const P = [], U = [];
    plaques.forEach((pl, k) => {
      x.fillStyle = '#e9b949'; x.fillRect(0, k * 64, 512, 64);
      x.strokeStyle = '#8a5a1c'; x.lineWidth = 4; x.strokeRect(6, k * 64 + 6, 500, 52);
      x.fillStyle = '#3a2a14';
      let size = 34; x.font = `italic ${size}px "Instrument Serif", Georgia, "Times New Roman", serif`;
      while (x.measureText(pl.text).width > 470 && size > 18) { size -= 1; x.font = `italic ${size}px "Instrument Serif", Georgia, "Times New Roman", serif`; }
      x.fillText(pl.text, 256, k * 64 + 34);
      const sa = Math.sin(pl.a), ca = Math.cos(pl.a), r = 4.6 - 0.32;
      const cx = ROT.x + sa * r, cy = 0.15 + F + 3.6, cz = ROT.z + ca * r, hx = -ca * 0.85, hz = sa * 0.85, hy = 0.15;
      const v0 = 1 - (k + 1) / n, v1 = 1 - k / n;
      P.push(cx - hx, cy - hy, cz - hz, cx + hx, cy - hy, cz + hz, cx + hx, cy + hy, cz + hz, cx - hx, cy - hy, cz - hz, cx + hx, cy + hy, cz + hz, cx - hx, cy + hy, cz - hz);
      U.push(0, v0, 1, v0, 1, v1, 0, v0, 1, v1, 0, v1);
    });
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    g.computeVertexNormals();
    group.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.3 })));
  }
  // the pages of the great book — actually readable. After dark it turns them by itself, and by morning it is back at today's page
  const book_ = { near: false, /** called when it turns a page with somebody there to see it */ onSeen: null, /** called with {near} at every turn, for a sound */ onTurn: null, update() {} };
  {
    const serif = (px, it = true) => `${it ? 'italic ' : ''}${px}px "Instrument Serif", Georgia, "Times New Roman", serif`;
    const page = (draw) => {
      const c = document.createElement('canvas'); c.width = 512; c.height = 664;
      const x = c.getContext('2d');
      x.fillStyle = '#fff6e2'; x.fillRect(0, 0, 512, 664);
      x.textAlign = 'center'; x.textBaseline = 'middle';
      draw(x);
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
      return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.25 });
    };
    const lines = (x, rows, y, px, lh, col) => { x.fillStyle = col; x.font = serif(px); rows.forEach((r, i) => x.fillText(r, 256, y + i * lh)); };
    const left = page((x) => {
      x.fillStyle = '#b5532f'; x.font = '600 24px "DM Sans", Helvetica, Arial, sans-serif';
      x.fillText('THE RAIN ARCHIVE'.split('').join(' '), 256, 84);
      x.fillStyle = '#d9513f'; x.fillRect(206, 114, 100, 4);
      lines(x, ["Today's page"], 196, 78, 80, '#243b3a');
      lines(x, ['Every story ever told', 'to the rain is kept here,', 'and the rain has heard', 'a great many.'], 320, 44, 58, '#34504e');
      x.fillStyle = '#2fa39a'; x.font = serif(30); x.fillText('~  1  ~', 256, 610);
    });
    const right = page((x) => {
      lines(x, ['Borrow anything.', 'Bring it back changed.'], 130, 52, 70, '#243b3a');
      x.fillStyle = '#d9513f'; x.fillRect(206, 262, 100, 4);
      lines(x, ['Nothing in this room', 'is ever overdue.'], 336, 46, 60, '#34504e');
      lines(x, ['The rest of this page', 'is yours.'], 486, 38, 50, '#2f8f88');
      x.fillStyle = '#2fa39a'; x.font = serif(30); x.fillText('~  2  ~', 256, 610);
    });
    const bk = new THREE.Group();
    bk.position.set(ROT.x, 0.15 + F + 1.42, ROT.z + 0.05); bk.rotation.x = 0.5;
    const night = (title, rows, n) => page((x) => { lines(x, [title], 150, title.length > 18 ? 46 : 60, 60, '#243b3a'); x.fillStyle = '#d9513f'; x.fillRect(206, 206, 100, 4); lines(x, rows, 290, 44, 62, '#34504e'); x.fillStyle = '#2fa39a'; x.font = serif(30); x.fillText(`~  ${n}  ~`, 256, 610); });
    const spreads = [[left, right],
      [night('Tonight\'s page', ['Five lamps were lit,', 'one after another,', 'and nobody has said', 'who did it.'], 3), night('Things that came back', ['A cup. A whale.', 'A borrowed wrench.', 'The tune. Everybody,', 'by morning.'], 4)],
      [night('A small correction', ['We once wrote that clouds', 'have no feelings.', 'Gerald has been in touch.', 'We are sorry, Gerald.'], 5), night('Seen from the steps', ['One moth, reading.', 'Two people not talking,', 'very happily.'], 6)],
      [night('If you are still up', ['You needn\'t finish', 'the book. It is only', 'glad that you', 'opened it.'], 7), night('Tomorrow', ['is on the next page.', 'There is no hurry.', 'The book will turn it', 'while you sleep.'], 8)]];
    const flat = [], leaf = new THREE.Group(), sheet = new THREE.PlaneGeometry(1.24, 1.61); leaf.position.set(0, 0.145, 0); leaf.visible = false; bk.add(leaf);
    const front = new THREE.Mesh(sheet, right), back = new THREE.Mesh(sheet, left); front.rotation.x = -Math.PI / 2; front.position.set(0.65, 0.004, 0);
    back.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, -1, 0))); back.position.set(0.65, -0.004, 0); leaf.add(front, back);
    let at = 0, turn = -1, rest = 20;
    book_.update = (dt) => {
      const dark = kit.night.level > 0.6, day = kit.night.level < 0.35;
      if (turn < 0) {
        if (day) rest = Math.min(rest, 1);
        if ((!dark && !(day && at)) || (rest -= dt) > 0) return;
        const next = spreads[(at + 1) % spreads.length]; front.material = spreads[at][1]; back.material = next[0]; flat[1].material = next[1]; leaf.visible = true; turn = 0;
        if (dark && book_.near && book_.onSeen) book_.onSeen();
        if (book_.onTurn) book_.onTurn({ near: book_.near });
      }
      turn += dt / 1.7; const k = Math.min(1, turn), e = k * k * (3 - 2 * k); leaf.rotation.z = -0.06 + e * (Math.PI + 0.12); leaf.position.y = 0.145 + Math.sin(e * Math.PI) * 0.02;
      if (k === 1) { at = (at + 1) % spreads.length; flat[0].material = spreads[at][0]; leaf.visible = false; turn = -1; rest = day ? 0.6 : 26 + Math.random() * 14; }
    };
    [[-0.66, 0.06, left], [0.66, -0.06, right]].forEach(([px, rz, mat]) => {
      const pg = new THREE.Group(); pg.position.set(px, 0.08, 0); pg.rotation.z = rz;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 1.61), mat);
      m.rotation.x = -Math.PI / 2; m.position.y = 0.056; m.receiveShadow = true;
      pg.add(m); bk.add(pg); flat.push(m);
    });
    group.add(bk);
  }

  // gutter from the ambulatory roof down to a cistern on the cloud side
  {
    const cx = ROT.x - 9.9, cz = ROT.z + 1.2;
    const cy = isl.heightAt(cx, cz);
    B.cyl(1.1, 1.2, 1.5, 10, { pos: [cx, cy + 0.75, cz], color: PAL.stone, jitter: 0.06 });
    B.cyl(1.22, 1.22, 0.16, 10, { pos: [cx, cy + 1.2, cz], color: PAL.tealDeep });
    B.cyl(0.95, 0.95, 0.06, 10, { pos: [cx, cy + 1.5, cz], color: PAL.water });
    B.box(3.0, 0.14, 0.3, { pos: [cx + 1.35, cy + 3.6, cz - 0.15], rot: [0, 0.12, -1.02], order: 'YZX', color: PAL.tealDeep });
    B.box(0.14, 2.2, 0.14, { pos: [cx + 0.55, cy + 1.6, cz - 0.05], color: PAL.woodDark });
  }

  // ---- Giant books ---------------------------------------------------
  const book = (x, y, z, w, h, d, ry, color, tilt = 0) => {
    B.push({ pos: [x, y, z], rot: [tilt, ry, 0] });
    B.box(w, h * 0.16, d, { pos: [0, h * 0.08, 0], color });
    B.box(w, h * 0.16, d, { pos: [0, h * 0.92, 0], color });
    B.box(w * 0.08, h, d, { pos: [-w * 0.46, h / 2, 0], color });
    B.box(w * 0.9, h * 0.7, d * 0.93, { pos: [w * 0.02, h / 2, 0], color: PAL.ivory, jitter: 0.04 });
    B.box(w * 0.085, h * 1.01, d * 0.1, { pos: [-w * 0.462, h / 2, d * 0.28], color: PAL.canvas });
    B.box(w * 0.085, h * 1.01, d * 0.1, { pos: [-w * 0.462, h / 2, -d * 0.28], color: PAL.canvas });
    B.pop();
    return y + h;
  };
  const bookCols = bookCols0;
  const stack = (x, z, n, s = 1, seed = 0) => {
    let y = heightAt(x, z) - 0.05;
    for (let i = 0; i < n; i++) {
      const k = 1 - i * 0.13;
      y = book(x + (rng() - 0.5) * 0.25, y, z + (rng() - 0.5) * 0.25, 2.3 * s * k, 0.55 * s, 1.7 * s * k, rng.range(-0.5, 0.5) + seed, bookCols[(i + seed * 3) % bookCols.length]);
    }
    return y;
  };
  stack(-3.6, 6.9, 4, 1.0, 1);
  { const top = stack(5.4, 6.6, 3, 1.1, 2); kit.cat(B, 5.4, top, 6.6, 0.9, 0x4a4048); } // the archive cat, asleep on the tallest stack
  stack(-2.6, 15.2, 2, 0.9, 3);
  // a staircase of books up to a reading perch on the west lawn
  for (let i = 0; i < 5; i++) {
    const x = -6.5 - i * 1.25, z = -12.2 + i * 0.35;
    book(x, isl.heightAt(x, z) - 0.1, z, 1.9, 0.5 * (i + 1), 2.4, 0.2 + i * 0.05, bookCols[(i + 2) % bookCols.length]);
  }
  // open book on a lectern by the path fork
  {
    const x = 4.6, z = 11.6, y = isl.heightAt(x, z);
    B.cyl(0.22, 0.4, 1.3, 6, { pos: [x, y + 0.65, z], color: PAL.woodDark });
    B.push({ pos: [x, y + 1.35, z], rot: [-0.45, -0.5, 0] });
    B.box(2.2, 0.1, 1.5, { color: PAL.coralDeep });
    B.box(1.0, 0.12, 1.36, { pos: [-0.53, 0.1, 0], rot: [0, 0, 0.1], color: PAL.ivory });
    B.box(1.0, 0.12, 1.36, { pos: [0.53, 0.1, 0], rot: [0, 0, -0.1], color: PAL.ivory });
    B.box(0.12, 0.03, 1.5, { pos: [0.2, 0.2, 0.3], color: PAL.coral }); // ribbon bookmark
    B.pop();
  }

  // ---- Open-air shelves under golden canvas awnings --------------------
  const shelfUnit = (x, z, ry, len = 4.4) => {
    const y = isl.heightAt(x, z) - 0.08;
    B.push({ pos: [x, y, z], rot: [0, ry, 0] });
    B.box(len + 0.5, 0.25, 1.5, { pos: [0, 0.12, 0], color: PAL.stone });
    const H = 3.0;
    B.box(0.16, H, 0.8, { pos: [-len / 2, H / 2 + 0.25, 0], color: PAL.woodDark });
    B.box(0.16, H, 0.8, { pos: [len / 2, H / 2 + 0.25, 0], color: PAL.woodDark });
    B.box(len, H, 0.08, { pos: [0, H / 2 + 0.25, 0], color: PAL.wood });
    for (let r = 0; r <= 3; r++) B.box(len + 0.2, 0.12, 0.86, { pos: [0, 0.31 + r * (H / 3), 0], color: r === 3 ? PAL.woodDark : PAL.wood });
    for (let r = 0; r < 3; r++) {
      for (const side of [-1, 1]) {
        let bx = -len / 2 + 0.2;
        while (bx < len / 2 - 0.35) {
          const bw = rng.range(0.16, 0.34), bh = rng.range(0.55, 0.85);
          if (rng() < 0.12) { bx += bw + 0.1; continue; }
          const lean = rng() < 0.1 ? 0.25 : 0;
          B.box(bw, bh, 0.3, { pos: [bx + bw / 2, 0.37 + r * (H / 3) + bh / 2, side * 0.22], rot: [0, 0, lean], color: rng.pick(bookCols.concat([PAL.ivory, PAL.slate, PAL.coralSoft])) });
          bx += bw + 0.03 + lean * 0.5;
        }
      }
    }
    // awning: four posts and a striped golden tent roof
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) B.cyl(0.07, 0.09, 4.0, 5, { pos: [sx * (len / 2 + 0.45), 2.0, sz * 1.5], color: PAL.woodDark });
    const n = 8, w = (len + 1.5) / n, x0 = -(len + 1.5) / 2;
    for (let i = 0; i < n; i++) {
      const xa = x0 + i * w, xb = xa + w, col = i % 2 ? PAL.canvasLight : PAL.canvas;
      for (const sz of [-1, 1]) {
        C.push({ pos: [x, y, z], rot: [0, ry, 0] });
        C.quad([xa, 4.75, 0], [xb, 4.75, 0], [xb, 3.95, sz * 1.9], [xa, 3.95, sz * 1.9], { color: col });
        // scalloped hem
        C.tris([xa, 3.95, sz * 1.9, xb, 3.95, sz * 1.9, (xa + xb) / 2, 3.6, sz * 1.95], { color: i % 2 ? PAL.canvas : PAL.coral });
        C.pop();
      }
    }
    B.box(len + 1.6, 0.08, 0.08, { pos: [0, 4.75, 0], color: PAL.woodDark });
    B.pop();
  };
  const radial = (x, z) => Math.atan2(x - ROT.x, z - ROT.z); // long axis tangent to the rotunda
  shelfUnit(14.6, -1.6, radial(14.6, -1.6));
  shelfUnit(13.2, -8.8, radial(13.2, -8.8));
  shelfUnit(8.8, -14.2, radial(8.8, -14.2), 3.8);
  shelfUnit(8.6, 12.6, 0.5, 3.8);

  // ---- Reading nooks with striped umbrellas ----------------------------
  const nook = (x, z, colA, colB) => {
    const y = isl.heightAt(x, z);
    B.cyl(0.07, 0.09, 2.7, 5, { pos: [x, y + 1.35, z], color: PAL.woodDark });
    B.cyl(0.7, 0.7, 0.1, 10, { pos: [x, y + 0.85, z], color: PAL.wood });
    const ca = new THREE.Color(colA), cb = new THREE.Color(colB);
    C.cone(1.9, 0.75, 10, {
      pos: [x, y + 2.85, z],
      colorFn: (px, py, pz, c) => { const s = Math.floor((Math.atan2(pz - z, px - x) + Math.PI) / (Math.PI / 5) + 1e-4); c.copy(s % 2 ? ca : cb); },
    });
    B.ball(0.12, 0, { pos: [x, y + 3.28, z], color: PAL.canvas });
    for (let i = 0; i < 3; i++) {
      const a = i * 2.1 + x, sx = x + Math.cos(a) * 1.25, sz = z + Math.sin(a) * 1.25;
      book(sx, isl.heightAt(sx, sz) - 0.05, sz, 0.95, 0.5, 0.75, a, bookCols[(i + Math.abs(Math.round(x))) % bookCols.length]);
    }
    // an open book and a teacup left on the table
    B.box(0.5, 0.05, 0.36, { pos: [x + 0.25, y + 0.93, z + 0.1], rot: [0, 0.4, 0], color: PAL.ivory });
    B.cyl(0.08, 0.06, 0.1, 6, { pos: [x - 0.3, y + 0.95, z - 0.15], color: PAL.coral });
  };
  nook(5.2, 16.2, PAL.coral, PAL.ivory);
  nook(-5.2, 13.6, PAL.teal, PAL.ivory);
  nook(17.2, 3.2, PAL.canvas, PAL.coral);
  nook(-13.5, -7.5, PAL.coral, PAL.canvasLight);

  // ---- Reflecting pool, channel, waterfall -----------------------------
  const pond = new THREE.Mesh(new THREE.CircleGeometry(POOL.r + 0.3, 24), kit.materials.water);
  pond.rotation.x = -Math.PI / 2; pond.position.set(POOL.x, -0.4, POOL.z);
  pond.receiveShadow = true;
  group.add(pond);
  B.torus(POOL.r + 0.35, 0.36, 5, 24, { pos: [POOL.x, -0.22, POOL.z], rot: [Math.PI / 2, 0, 0], scale: [1, 1, 0.8], color: 0x93a4b8, jitter: 0.08 });
  const wa = Math.atan2(POOL.z, POOL.x);
  const edgeR = isl.edgeAt(wa);
  const ex = Math.cos(wa) * (edgeR + 0.25), ez = Math.sin(wa) * (edgeR + 0.25);
  const fallTex = makeFallTexture(THREE);
  const fallMat = new THREE.MeshBasicMaterial({ map: fallTex, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false, toneMapped: false });
  const fallH = 22;
  const fallGeo = new THREE.PlaneGeometry(1.4, fallH, 1, 8);
  {
    const FP = fallGeo.attributes.position;
    for (let i = 0; i < FP.count; i++) {
      const t = 0.5 - FP.getY(i) / fallH;
      FP.setX(i, FP.getX(i) * (1 + t * 1.3));
      FP.setZ(i, t * t * 1.4);
    }
  }
  const fall = new THREE.Mesh(fallGeo, fallMat);
  fall.position.set(ex, -fallH / 2 - 0.25, ez);
  fall.rotation.y = Math.atan2(ex, ez);
  group.add(fall);
  {
    const sx = POOL.x + Math.cos(wa) * (POOL.r - 0.2), sz = POOL.z + Math.sin(wa) * (POOL.r - 0.2);
    const nx = -Math.sin(wa) * 0.6, nz = Math.cos(wa) * 0.6;
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.Float32BufferAttribute([
      sx - nx, -0.36, sz - nz, sx + nx, -0.36, sz + nz, ex + nx, -0.33, ez + nz,
      sx - nx, -0.36, sz - nz, ex + nx, -0.33, ez + nz, ex - nx, -0.33, ez - nz,
    ], 3));
    sg.computeVertexNormals();
    const waterDS = kit.materials.water.clone(); waterDS.side = THREE.DoubleSide;
    group.add(new THREE.Mesh(sg, waterDS));
    // stone lips along the channel
    const lx = Math.cos(wa) * (edgeR - 1.0), lz = Math.sin(wa) * (edgeR - 1.0);
    const len = Math.hypot(lx - sx, lz - sz) - 0.6;
    for (const s of [-1, 1]) {
      B.box(len, 0.35, 0.3, { pos: [(sx + lx) / 2 + Math.cos(wa) * 0.3 + nx * s * 1.35, -0.22, (sz + lz) / 2 + Math.sin(wa) * 0.3 + nz * s * 1.35], rot: [0, -wa, 0], color: 0x93a4b8, jitter: 0.08 });
    }
  }

  // ---- The rain cloud --------------------------------------------------
  const cloud = new THREE.Group(); cloud.userData.airy = true; // a cloud doesn't keep the snow off
  {
    const S = new Builder();
    const white = new THREE.Color(0xffffff), belly = new THREE.Color(0x9db2c9);
    const puffs = [[0, 0, 0, 3.3], [-3.1, -0.3, 0.5, 2.5], [3.2, -0.2, -0.4, 2.7], [1.3, 1.5, 0.6, 2.4], [-1.5, 1.2, -0.8, 2.2], [0.5, -0.4, 2.3, 2.1], [-0.6, -0.3, -2.4, 2.2], [5.2, -0.7, 0.3, 1.7], [-5.1, -0.8, -0.2, 1.6], [2.6, 0.2, 2.0, 1.6], [-2.8, 0.1, -2.0, 1.7]];
    for (const [x, y, z, r] of puffs) {
      S.ball(r, 1, {
        pos: [x, y * 0.8, z], scale: [1, 0.72, 1], rot: [x, z, 0],
        colorFn: (px, py, pz, c, nx, ny) => { c.copy(belly).lerp(white, Math.max(0, Math.min(1, ny * 0.9 + 0.55 + py * 0.12))); },
      });
    }
    const m = S.build(); m.receiveShadow = false;
    cloud.add(m);
  }
  const cloudHome = new THREE.Vector3(POOL.x + 0.4, CLOUD_Y, POOL.z - 0.3);
  cloud.position.copy(cloudHome);
  group.add(cloud);

  let fell = 0;
  const RAIN_N = 150, rainTop = CLOUD_Y - 1.2, rainH = rainTop + 0.4;
  const rainMat = kit.fadeNear(new THREE.MeshBasicNodeMaterial({ color: 0xd4f1ff, transparent: true, opacity: 0.6, depthWrite: false, toneMapped: false }), 2, 6);
  const rain = new THREE.InstancedMesh(new THREE.BoxGeometry(0.045, 0.7, 0.045), rainMat, RAIN_N);
  rain.frustumCulled = false;
  const drops = [];
  for (let i = 0; i < RAIN_N; i++) {
    const a = rng() * 6.28, r = Math.sqrt(rng());
    drops.push({ x: cloudHome.x + Math.cos(a) * r * 5.0, z: cloudHome.z + Math.sin(a) * r * 3.4, ph: rng(), sp: rng.range(0.55, 0.8) });
  }
  const _m4 = new THREE.Matrix4();
  group.add(rain);

  // ripples on the pool
  const rippleMat = new THREE.MeshBasicMaterial({ color: 0xeaffff, transparent: true, opacity: 0.5, depthWrite: false, toneMapped: false });
  const rippleGeo = new THREE.RingGeometry(0.82, 1, 20); rippleGeo.rotateX(-Math.PI / 2);
  const ripples = new THREE.InstancedMesh(rippleGeo, rippleMat, 7);
  ripples.frustumCulled = false;
  const rip = [];
  for (let i = 0; i < 7; i++) { const a = rng() * 6.28, r = Math.sqrt(rng()) * (POOL.r - 1.2); rip.push({ x: POOL.x + Math.cos(a) * r, z: POOL.z + Math.sin(a) * r, ph: rng() }); }
  group.add(ripples);

  // ---- Rainbow (appears when the beacon is lit) ------------------------
  const rainbowMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false });
  const RB = new Builder();
  const bandCols = [PAL.coral, 0xf79a55, PAL.canvas, PAL.grassLight, PAL.teal, 0x6f9fe0, PAL.lilac];
  bandCols.forEach((col, i) => {
    const ro = 10.6 - i * 0.34;
    RB.add(new THREE.RingGeometry(ro - 0.34, ro, 48, 1, 0, Math.PI), { color: col });
  });
  const rainbow = RB.build(rainbowMat, { cast: false, receive: false });
  rainbow.position.set(-3.2, -0.6, 12.2);
  rainbow.rotation.y = 0.22;
  rainbow.renderOrder = 4;
  rainbow.visible = false;
  group.add(rainbow);

  // ---- Planting: lush near the rain, tidy elsewhere --------------------
  const fern = (x, z, s = 1) => {
    const y = isl.heightAt(x, z);
    const n = 7;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.28 + x, dx = Math.cos(a), dz = Math.sin(a), px = -dz * 0.2 * s, pz = dx * 0.2 * s;
      const col = i % 2 ? 0x2f9a80 : 0x53b98c;
      const m = [x + dx * 0.55 * s, y + 0.62 * s, z + dz * 0.55 * s];
      C.tris([x, y, z, m[0] + px, m[1], m[2] + pz, m[0] - px, m[1], m[2] - pz], { color: col });
      C.tris([m[0] + px, m[1], m[2] + pz, x + dx * 1.15 * s, y + 0.3 * s, z + dz * 1.15 * s, m[0] - px, m[1], m[2] - pz], { color: col });
    }
  };
  const clear = (x, z) => Math.hypot(x - ROT.x, z - ROT.z) > 9.6 && pathDist(x, z) > 1.7 && Math.hypot(x - POOL.x, z - POOL.z) > POOL.r + 1.0 && Math.hypot(x - BEACON.x, z - BEACON.z) > 3;
  for (let i = 0; i < 46; i++) {
    const a = rng() * 6.28, r = POOL.r + 1.2 + rng() * 5.5;
    const x = POOL.x + Math.cos(a) * r, z = POOL.z + Math.sin(a) * r;
    if (Math.hypot(x, z) > isl.edgeAt(Math.atan2(z, x)) - 1.2 || !clear(x, z)) continue;
    if (i % 4 === 0) kit.bush(B, x, isl.heightAt(x, z), z, rng.range(0.8, 1.4), i % 8 ? 0x2f9a80 : PAL.moss);
    else fern(x, z, rng.range(0.8, 1.4));
  }
  const treeSpots = [[-15.5, 0.5], [-17, 8.5], [-12.5, 14.5], [-9, -9], [-16, -3.5], [-3, -15.5], [3.5, -17.5], [-10.5, -13.5], [16.5, -5.5], [12, 15], [-7.5, 17], [17.5, -11], [19, 5]];
  treeSpots.forEach(([x, z], i) => {
    if (Math.hypot(x, z) > isl.edgeAt(Math.atan2(z, x)) - 1.5) return;
    kit.tree(B, x, isl.heightAt(x, z) - 0.05, z, 1.2 + rng() * 0.7, { rng, leaf: i % 2 ? PAL.tealDeep : 0x2f9a80, leaf2: i % 3 ? PAL.teal : PAL.grassDeep });
  });
  kit.cypress(B, -4.6, isl.heightAt(-4.6, 4.2), 4.2 + 0.3, 1.25);
  kit.cypress(B, 6.6, isl.heightAt(6.6, 4.2), 4.2 + 0.3, 1.25);
  for (let i = 0; i < 22; i++) {
    const a = rng() * 6.28, r = rng.range(10, 19), x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (Math.hypot(x, z) > isl.edgeAt(a) - 1.2 || !clear(x, z)) continue;
    if (i % 3 === 0) kit.rock(B, x, isl.heightAt(x, z), z, rng.range(0.5, 1.0), 0x93a4b8);
    else kit.bush(B, x, isl.heightAt(x, z), z, rng.range(0.7, 1.2), i % 2 ? PAL.moss : PAL.grassDeep);
  }
  kit.flowers(B, rng, 11, 11.5, 3, 26, isl.heightAt, [PAL.coral, PAL.canvas, PAL.ivory]);
  kit.flowers(B, rng, -4, 17.5, 2.5, 18, isl.heightAt, [PAL.lilac, PAL.ivory, PAL.coralSoft]);
  kit.flowers(B, rng, 4, -15, 3, 20, isl.heightAt, [PAL.lilac, PAL.canvas, PAL.ivory]);

  // the bedtime rug, in front of the steps
  buildRug(B, isl.heightAt, [[-0.57, 11.1], [1.23, 12.19], [2.5, 12.0], [3.3, 11.3], [-0.95, 10.0], [0.25, 11.95]]);

  // lamps along the path
  for (const [x, z] of [[-1.3, 12.5], [2.6, 17.2], [9.2, 8.3], [15.2, -5.2]]) {
    const p = kit.lamp(B, x, isl.heightAt(x, z), z, { cap: PAL.tealDeep, ground: isl.heightAt });
    G.ball(0.15, 0, { pos: p, color: 0xffe2a0 });
  }

  // ---- Beacon on the dry, sunny side ------------------------------------
  const tower = createBeaconTower(kit);
  const by = isl.heightAt(BEACON.x, BEACON.z) - 0.1;
  tower.group.position.set(BEACON.x, by, BEACON.z);
  group.add(tower.group);
  for (let i = 0; i < 6; i++) {
    const a = i * 1.05 + 0.3, x = BEACON.x + Math.cos(a) * 2.3, z = BEACON.z + Math.sin(a) * 2.3;
    kit.rock(B, x, isl.heightAt(x, z), z, rng.range(0.6, 1.0), i % 2 ? PAL.stone : PAL.stoneDark);
  }
  const lampLocal = new THREE.Vector3(BEACON.x, by + tower.lampY, BEACON.z);

  { const wa0 = Math.atan2(POOL.z, POOL.x); kit.ledges(B, isl, { seed: 433, count: 13, strata: 10, maxK: 3, skip: (p) => Math.abs(Math.atan2(Math.sin(p.angle - wa0), Math.cos(p.angle - wa0))) < 0.3 }); } // not under the waterfall
  group.add(B.build());
  group.add(C.build(kit.materials.canvas));
  group.add(G.build(kit.materials.glow, { cast: false, receive: false }));
  const winMat = new THREE.MeshStandardMaterial({ color: 0x34506b, roughness: 0.35, emissive: new THREE.Color(0xffc56e), emissiveIntensity: 0 });
  group.add(W.build(winMat, { cast: false, receive: true }));

  let litTarget = 0, litK = 0;
  const gerald = { cloud, under: false, niece: false, polite: 0 }; let dip = 0; // is somebody standing under him, is Drizzle visiting; how much of his rain he is holding back
  const _col = new THREE.Color();
  return {
    group, heightAt, edgeAt: isl.edgeAt, gerald, book: book_,
    beacon: { local: lampLocal, radius: 6, light: tower.light },
    onLit(v) { litTarget = v ? 1 : 0; },
    update(dt, t) {
      tower.light.update(dt, t); book_.update(dt);
      litK += (litTarget - litK) * Math.min(1, dt * 1.2);
      if (Math.abs(litTarget - litK) < 0.003) litK = litTarget;
      const glowK = Math.max(litK, kit.night.level * 0.8);
      winMat.emissiveIntensity = glowK * 1.5;
      winMat.color.setHex(0x34506b).lerp(_col.setHex(0xffe0a6), glowK * 0.8);
      rainbow.visible = litK > 0.01;
      rainbowMat.opacity = litK * (0.5 + 0.06 * Math.sin(t * 0.8));
      fallTex.offset.y = (t * 0.55) % 1;
      cloud.position.x = cloudHome.x + Math.sin(t * 0.17) * 0.5;
      cloud.position.y = cloudHome.y + Math.sin(t * 0.4) * 0.25 - dip * 4;
      dip += ((gerald.niece ? 1 : 0) - dip) * Math.min(1, dt * 0.8);
      // when it snows everywhere else, Gerald tries it too: fat slow flakes instead of rain
      const cold = Math.min(1, Math.max(0, kit.snow.level * 2 - 0.8));
      fell += dt * (1 - 0.84 * cold);
      const wide = 1 + cold * 1.9, tall = 1 - cold * 0.82;
      ripples.visible = cold < 0.5;
      let held = 0;
      for (let i = 0; i < RAIN_N; i++) {
        const d = drops[i];
        const f = (fell * d.sp + d.ph) % 1, sway = cold * 0.45;
        if (f < d.f) d.off = gerald.under; // it's being polite: what is already falling lands, and no more sets out
        d.f = f; if (d.off) { held++; _m4.makeScale(0, 0, 0); rain.setMatrixAt(i, _m4); continue; }
        _m4.makeScale(wide, tall, wide).setPosition(d.x + f * 0.5 + Math.sin(t * 1.1 + i) * sway, rainTop - dip * 4 - f * (rainH - dip * 4), d.z + Math.cos(t * 0.8 + i * 2) * sway);
        rain.setMatrixAt(i, _m4);
      }
      rain.instanceMatrix.needsUpdate = true; gerald.polite = held / RAIN_N; if (gerald.polite > 0.9) ripples.visible = false;
      for (let i = 0; i < rip.length; i++) {
        const r = rip[i];
        const f = (t * 0.6 + r.ph) % 1;
        const s = 0.15 + f * 0.9;
        _m4.makeScale(s, 1, s).setPosition(r.x, -0.385 + i * 0.0005, r.z);
        ripples.setMatrixAt(i, _m4);
      }
      ripples.instanceMatrix.needsUpdate = true;
    },
  };
}
