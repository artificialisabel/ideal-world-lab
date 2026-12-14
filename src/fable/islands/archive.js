// Rain Archive — a library that keeps stories safe under its own gentle rain cloud.
// Ivory rotunda with a teal-copper dome, open-air shelves under golden canvas,
// giant books for benches, and a little cloud that waters a reflecting pool.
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
    if (dr < 7.8) return 1.1;
    if (dr < 8.7) return 0.5;
    return isl.heightAt(x, z);
  };

  // ---- Rotunda -------------------------------------------------------
  const F = 0.95; // floor level
  B.push({ pos: [ROT.x, 0.15, ROT.z] });
  W.push({ pos: [ROT.x, 0.15, ROT.z] });
  B.cyl(8.7, 8.95, 0.5, 28, { pos: [0, 0.1, 0], color: PAL.stone, jitter: 0.05 });
  B.cyl(8.25, 8.25, 0.3, 28, { pos: [0, 0.5, 0], color: PAL.ivoryShade, jitter: 0.04 });
  B.cyl(7.85, 7.85, 0.3, 28, { pos: [0, 0.8, 0], color: PAL.ivory, jitter: 0.03 });
  // colonnade
  const NCOL = 12;
  for (let i = 0; i < NCOL; i++) {
    const a = ((i + 0.5) / NCOL) * Math.PI * 2;
    const x = Math.sin(a) * 7.0, z = Math.cos(a) * 7.0;
    B.box(0.95, 0.3, 0.95, { pos: [x, F + 0.15, z], rot: [0, a, 0], color: PAL.ivoryShade });
    B.cyl(0.33, 0.4, 3.9, 8, { pos: [x, F + 2.25, z], color: PAL.ivory, flat: false });
    B.box(0.9, 0.3, 0.9, { pos: [x, F + 4.35, z], rot: [0, a, 0], color: PAL.coral });
  }
  // ambulatory roof + coral tiled skirt
  B.cyl(7.75, 7.75, 0.5, 24, { pos: [0, F + 4.75, 0], color: PAL.ivory });
  B.cyl(7.95, 7.95, 0.16, 24, { pos: [0, F + 5.05, 0], color: PAL.coral });
  B.cyl(5.35, 7.7, 1.0, 24, { pos: [0, F + 5.6, 0], color: PAL.coralDeep, jitter: 0.07 });
  // drum
  B.cyl(5.2, 5.2, 8.6, 24, { pos: [0, F + 4.3, 0], color: PAL.ivory, flat: false });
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
  // door (a = 0 → +Z) with coral frame
  B.box(2.3, 3.5, 0.3, { pos: [0, F + 1.75, 5.2], color: PAL.coral });
  B.cyl(1.15, 1.15, 0.3, 12, { pos: [0, F + 3.5, 5.2], rot: [Math.PI / 2, 0, 0], color: PAL.coral });
  B.box(1.7, 3.3, 0.3, { pos: [0, F + 1.65, 5.3], color: PAL.tealDeep });
  B.cyl(0.85, 0.85, 0.3, 12, { pos: [0, F + 3.3, 5.3], rot: [Math.PI / 2, 0, 0], color: PAL.tealDeep });
  B.box(0.06, 3.3, 0.04, { pos: [0, F + 1.65, 5.47], color: PAL.canvas });
  B.ball(0.1, 0, { pos: [0.25, F + 1.6, 5.5], color: PAL.canvas });
  B.ball(0.1, 0, { pos: [-0.25, F + 1.6, 5.5], color: PAL.canvas });
  // front steps down from the stylobate
  for (let s = 0; s < 3; s++) B.box(3.4, 0.3, 0.6, { pos: [0, F - 0.15 - s * 0.3, 8.0 + s * 0.55], color: PAL.ivoryShade });
  // tall arched windows between the columns + round clerestory windows above
  for (let i = 1; i < NCOL; i++) {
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
  B.pop();
  W.pop();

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
  const bookCols = [PAL.coral, PAL.teal, PAL.canvas, PAL.lilac, PAL.coralDeep, PAL.tealDeep, PAL.berry];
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
  const cloud = new THREE.Group();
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

  const RAIN_N = 150, rainTop = CLOUD_Y - 1.2, rainH = rainTop + 0.4;
  const rainMat = new THREE.MeshBasicMaterial({ color: 0xd4f1ff, transparent: true, opacity: 0.6, depthWrite: false, toneMapped: false });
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
  const treeSpots = [[-15.5, 0.5], [-17, 8.5], [-12.5, 14.5], [-9, -9], [-16, -3.5], [-3, -15.5], [3.5, -17.5], [-10.5, -13.5], [16.5, -5.5], [12, 15], [-7.5, 17], [17.5, -11], [-1.5, 10.5]];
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

  // lamps along the path
  for (const [x, z] of [[-1.3, 12.5], [2.6, 17.2], [9.2, 8.3], [15.2, -5.2]]) {
    const p = kit.lamp(B, x, isl.heightAt(x, z), z, { cap: PAL.tealDeep });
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

  group.add(B.build());
  group.add(C.build(kit.materials.canvas));
  group.add(G.build(kit.materials.glow, { cast: false, receive: false }));
  const winMat = new THREE.MeshStandardMaterial({ color: 0x34506b, roughness: 0.35, emissive: new THREE.Color(0xffc56e), emissiveIntensity: 0 });
  group.add(W.build(winMat, { cast: false, receive: true }));

  let litTarget = 0, litK = 0;
  const _col = new THREE.Color();
  return {
    group, heightAt, edgeAt: isl.edgeAt,
    beacon: { local: lampLocal, radius: 6, light: tower.light },
    onLit(v) { litTarget = v ? 1 : 0; },
    update(dt, t) {
      tower.light.update(dt, t);
      litK += (litTarget - litK) * Math.min(1, dt * 1.2);
      if (Math.abs(litTarget - litK) < 0.003) litK = litTarget;
      winMat.emissiveIntensity = litK * 1.5;
      winMat.color.setHex(0x34506b).lerp(_col.setHex(0xffe0a6), litK * 0.8);
      rainbow.visible = litK > 0.01;
      rainbowMat.opacity = litK * (0.5 + 0.06 * Math.sin(t * 0.8));
      fallTex.offset.y = (t * 0.55) % 1;
      cloud.position.x = cloudHome.x + Math.sin(t * 0.17) * 0.5;
      cloud.position.y = cloudHome.y + Math.sin(t * 0.4) * 0.25;
      for (let i = 0; i < RAIN_N; i++) {
        const d = drops[i];
        const f = (t * d.sp + d.ph) % 1;
        _m4.makeTranslation(d.x + f * 0.5, rainTop - f * rainH, d.z);
        rain.setMatrixAt(i, _m4);
      }
      rain.instanceMatrix.needsUpdate = true;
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
