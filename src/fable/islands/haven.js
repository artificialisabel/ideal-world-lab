// Sunwake Harbor — the hero island. Coral & ivory lighthouse on green terraces,
// harbor houses round a little plaza, and a sky-dock reaching out toward +X/+Z.
import { PAL, makeRng } from '../kit.js';
import { createLight } from '../beacon.js';
import { buildStoryCircle } from '../avatar.js';

export function buildHaven(kit, def) {
  const { THREE, Builder } = kit;
  const group = new THREE.Group();
  const rng = makeRng(101);
  const B = new Builder();
  const C = new Builder(); // canvas / double-sided
  const G = new Builder(); // glow bits
  const W = new Builder(); // window light, fades in when the beacon is lit

  const HILL = { x: -6, z: -7 };
  const TERR = [[10.2, 1.2], [7.7, 2.4], [5.3, 3.6]];
  const POND = { x: -11.5, z: 10.5, r: 3.3 };
  const path = [[16, 16], [8, 8], [1.2, 0.2], [-1.5, -2.5]];
  const distSeg = (x, z, a, b) => {
    const vx = b[0] - a[0], vz = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((x - a[0]) * vx + (z - a[1]) * vz) / (vx * vx + vz * vz)));
    return Math.hypot(x - a[0] - vx * t, z - a[1] - vz * t);
  };
  const pathDist = (x, z) => {
    let d = 1e9;
    for (let i = 0; i < path.length - 1; i++) d = Math.min(d, distSeg(x, z, path[i], path[i + 1]));
    return Math.min(d, Math.hypot(x - 8, z - 8) - 3.2); // plaza disc
  };
  const sandC = new THREE.Color(PAL.sand), tmp = new THREE.Color();

  const isl = kit.island(B, {
    radius: def.radius, seed: 11, depth: 30, hills: 0.5, lobes: 0.075,
    heightFn: (x, z, h, rn) => {
      const dp = Math.hypot(x - POND.x, z - POND.z);
      if (dp < POND.r + 1.5) h -= 1.0 * Math.max(0, 1 - dp / (POND.r + 1.5)) ** 0.7;
      return h + 0.1;
    },
    grassFn: (x, y, z, c) => {
      const d = pathDist(x, z);
      if (d < 1.6) c.lerp(sandC, Math.min(1, (1.6 - d) / 0.7) * 0.9);
      const dp = Math.hypot(x - POND.x, z - POND.z);
      if (dp < POND.r + 0.9) c.lerp(tmp.set(PAL.sand), 0.7);
    },
  });
  const terraceAt = (x, z) => {
    const d = Math.hypot(x - HILL.x, z - HILL.z);
    for (let i = TERR.length - 1; i >= 0; i--) if (d < TERR[i][0]) return TERR[i][1];
    return -1;
  };
  // the stairs count as a ramp, so walkers (and the nav survey) can climb them
  const stairAt = (x, z) => {
    const dx = x - HILL.x, dz = z - HILL.z;
    if (Math.abs(dx - dz) * Math.SQRT1_2 > 1.1 || dx + dz < 0) return -1;
    const d = Math.hypot(dx, dz);
    for (let i = TERR.length - 1; i >= 0; i--) {
      const [r, h] = TERR[i];
      if (d >= r && d < r + 1.53) return h - 1.2 * ((d - r) / 1.5);
    }
    return -1;
  };
  const heightAt = (x, z) => Math.max(isl.heightAt(x, z), terraceAt(x, z), stairAt(x, z));

  // ---- Terraced hill ------------------------------------------------
  const gTop = new THREE.Color(PAL.grassLight), gTop2 = new THREE.Color(PAL.grass);
  TERR.forEach(([r, h], i) => {
    B.cyl(r, r + 0.25, 1.9, 28, {
      pos: [HILL.x, h - 0.95, HILL.z], jitter: 0.07,
      colorFn: (x, y, z, c, nx, ny) => {
        if (ny > 0.5) c.copy(i % 2 ? gTop : gTop2);
        else { c.set(PAL.stone); if (y > h - 0.35) c.set(PAL.ivoryShade); }
      },
    });
  });
  // stairs up the terraces, facing the plaza (+X+Z)
  const sd = Math.SQRT1_2;
  TERR.forEach(([r, h]) => {
    for (let s = 0; s < 4; s++) {
      const rr = r + 1.3 - s * 0.42;
      B.box(1.7, 0.3, 0.46, { pos: [HILL.x + sd * rr, h - 1.2 + 0.3 * (s + 1) - 0.15, HILL.z + sd * rr], rot: [0, Math.PI / 4, 0], color: PAL.ivory });
    }
  });
  // terrace gardens: rows of crops/bushes & cypresses following the rings
  for (let i = 0; i < 2; i++) {
    const rIn = TERR[i + 1][0], rOut = TERR[i][0], h = TERR[i][1];
    const rm = (rIn + rOut) / 2;
    const n = Math.floor(rm * 3.2);
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2;
      const da = Math.abs(((a - Math.PI / 4 + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
      if (da < 0.22) continue; // keep the stairs clear
      const x = HILL.x + Math.cos(a) * rm, z = HILL.z + Math.sin(a) * rm;
      if (k % 7 === 3) kit.cypress(B, x, h, z, 0.8 + rng() * 0.3);
      else if (i === 0) B.ball(0.34, 0, { pos: [x, h + 0.2, z], scale: [1, 0.8, 1], color: k % 2 ? PAL.grassDeep : PAL.moss, jitter: 0.15 });
      else B.octa(0.2, { pos: [x, h + 0.25, z], color: rng.pick([PAL.coral, PAL.canvas, PAL.coralSoft, PAL.ivory]) }), B.ball(0.25, 0, { pos: [x, h + 0.08, z], color: PAL.grassDeep });
    }
  }

  // ---- Lighthouse ---------------------------------------------------
  const LH = { x: HILL.x, y: 3.6, z: HILL.z };
  B.push({ pos: [LH.x, LH.y, LH.z] });
  B.cyl(3.0, 3.3, 0.9, 16, { pos: [0, 0.45, 0], color: PAL.stone, jitter: 0.05 });
  const bands = 7, bh = 2.0;
  for (let i = 0; i < bands; i++) {
    const r0 = 2.55 - i * 0.135, r1 = 2.55 - (i + 1) * 0.135;
    B.cyl(r1, r0, bh, 18, { pos: [0, 0.9 + bh * (i + 0.5), 0], color: i % 2 ? PAL.ivory : PAL.coral, flat: false });
  }
  const topY = 0.9 + bands * bh;
  // door + windows (door faces the plaza)
  B.push({ rot: [0, Math.PI / 4, 0] });
  B.box(1.0, 1.9, 0.3, { pos: [0, 1.85, 2.5], color: PAL.tealDeep });
  B.cyl(0.5, 0.5, 0.3, 10, { pos: [0, 2.8, 2.5], rot: [Math.PI / 2, 0, 0], color: PAL.tealDeep });
  B.box(1.5, 0.25, 0.8, { pos: [0, 0.95, 2.7], color: PAL.stoneDark });
  B.pop();
  for (let i = 0; i < 5; i++) {
    const a = Math.PI / 4 + i * 1.9, y = 4.4 + i * 2.1, r = 2.55 - ((y - 0.9) / bh) * 0.135 - 0.02;
    B.box(0.55, 0.8, 0.22, { pos: [Math.sin(a) * r, y, Math.cos(a) * r], rot: [0, a, 0], color: 0x34506b });
    W.base = B.base; W.box(0.45, 0.7, 0.02, { pos: [Math.sin(a) * (r + 0.115), y, Math.cos(a) * (r + 0.115)], rot: [0, a, 0], color: 0xffd58a }); W.base = null;
    B.box(0.7, 0.1, 0.3, { pos: [Math.sin(a) * r, y - 0.45, Math.cos(a) * r], rot: [0, a, 0], color: PAL.ivoryShade });
  }
  // gallery
  B.cyl(2.5, 1.9, 0.45, 16, { pos: [0, topY + 0.2, 0], color: PAL.tealDeep });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    B.box(0.08, 0.7, 0.08, { pos: [Math.cos(a) * 2.35, topY + 0.78, Math.sin(a) * 2.35], color: PAL.ivory });
  }
  B.torus(2.35, 0.05, 4, 24, { pos: [0, topY + 1.14, 0], rot: [Math.PI / 2, 0, 0], color: PAL.ivory });
  // lantern room
  B.cyl(1.45, 1.45, 0.4, 12, { pos: [0, topY + 0.62, 0], color: PAL.ivory });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    B.box(0.1, 2.0, 0.1, { pos: [Math.cos(a) * 1.35, topY + 1.8, Math.sin(a) * 1.35], rot: [0, -a, 0], color: PAL.slate });
  }
  B.cyl(1.6, 1.6, 0.18, 12, { pos: [0, topY + 2.85, 0], color: PAL.ivory });
  B.cone(1.85, 1.7, 12, { pos: [0, topY + 3.75, 0], color: PAL.coralDeep, jitter: 0.05 });
  B.ball(0.25, 1, { pos: [0, topY + 4.7, 0], color: PAL.canvas });
  B.cyl(0.03, 0.03, 1.2, 4, { pos: [0, topY + 5.3, 0], color: PAL.slate });
  B.pop();
  // pennant on the finial
  C.tris([LH.x, LH.y + topY + 5.9, LH.z, LH.x + 1.5, LH.y + topY + 5.6, LH.z + 0.2, LH.x, LH.y + topY + 5.3, LH.z], { color: PAL.canvas });

  const lampLocal = new THREE.Vector3(LH.x, LH.y + topY + 1.8, LH.z);
  const light = createLight(kit, { size: 1.5, beamHeight: 90 });
  light.group.position.copy(lampLocal);
  group.add(light.group);

  // ---- Plaza, houses ------------------------------------------------
  const face = (x, z, tx = 8, tz = 8) => Math.atan2(tx - x, tz - z);
  const houses = [
    { x: 15.6, z: 2.8, w: 3.2, roof: PAL.coral, awning: PAL.teal },
    { x: 17.2, z: -4.6, w: 2.6, d: 2.4, roof: PAL.teal, door: PAL.coral, tx: 10, tz: -1 },
    { x: 2.6, z: 15.8, w: 3.4, roof: PAL.canvas, door: PAL.coralDeep, awning: PAL.coral },
    { x: -4.8, z: 17.2, w: 2.8, roof: PAL.coral, tx: 0, tz: 9 },
    { x: 9.4, z: -3.6, w: 3.6, d: 3, h: 3.6, roof: PAL.coralDeep, awning: PAL.canvas, tx: 6, tz: 4 },
    { x: -14.5, z: 4.2, w: 2.6, d: 2.4, roof: PAL.teal, door: PAL.canvas, tx: -9, tz: 9 },
    { x: 8.5, z: 17.5, w: 2.4, d: 2.2, h: 1.9, roof: PAL.coralSoft, tx: 8, tz: 8 },
  ];
  const chimneys = [];
  for (const h of houses) {
    const ry = face(h.x, h.z, h.tx, h.tz), hy = heightAt(h.x, h.z) - 0.1;
    kit.house(B, h.x, hy, h.z, { ...h, rotY: ry, glow: W });
    const w = h.w || 3, d = h.d || 2.6, hh = h.h || 2.2, rh = w * 0.42;
    chimneys.push(new THREE.Vector3(w * 0.25, 0, -d * 0.15).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry).add(new THREE.Vector3(h.x, hy + hh + rh * 0.75 + 0.75, h.z)));
  }
  // well / fountain in the plaza
  const py = heightAt(8, 8);
  B.cyl(1.25, 1.35, 0.6, 10, { pos: [8, py + 0.3, 8], color: PAL.stone, jitter: 0.06 });
  B.cyl(1.0, 1.0, 0.1, 10, { pos: [8, py + 0.58, 8], color: PAL.water });
  B.cyl(0.18, 0.25, 1.3, 6, { pos: [8, py + 1.0, 8], color: PAL.stoneDark });
  B.cyl(0.6, 0.2, 0.2, 8, { pos: [8, py + 1.7, 8], color: PAL.stone });
  B.ball(0.2, 0, { pos: [8, py + 1.95, 8], color: PAL.coral });
  // the cup that always comes back
  B.cyl(0.1, 0.075, 0.17, 9, { pos: [7.2, py + 0.685, 8.79], color: 0xf6f0e0 }); B.cyl(0.104, 0.104, 0.025, 9, { pos: [7.2, py + 0.765, 8.79], color: 0x2f6fa8 }); B.cyl(0.085, 0.085, 0.01, 9, { pos: [7.2, py + 0.776, 8.79], color: PAL.water });
  B.torus(0.05, 0.014, 4, 8, { pos: [7.125, py + 0.69, 8.865], rot: [0, Math.PI / 4, 0], color: 0x2f6fa8 });

  // lamps + bunting
  const lampSpots = [[11.5, 10.5], [10.8, 4.6], [4.6, 10.9], [4.2, 4.0], [17.2, 20.4], [-0.2, -4.2]];
  const lampTops = lampSpots.map(([x, z]) => {
    const p = kit.lamp(B, x, heightAt(x, z), z, { ground: heightAt });
    G.ball(0.15, 0, { pos: p, color: 0xffe2a0 });
    return p;
  });
  const lt = (i) => [lampTops[i][0], lampTops[i][1] + 0.2, lampTops[i][2]];
  kit.bunting(C, lt(0), lt(1), { sag: 0.6 });
  kit.bunting(C, lt(1), lt(3), { sag: 0.6 });
  kit.bunting(C, lt(3), lt(2), { sag: 0.6 });
  kit.bunting(C, lt(2), lt(0), { sag: 0.6 });
  kit.bunting(C, lt(0), lt(4), { sag: 0.8 });
  // string lights over the plaza (lamp glass, so they come on by themselves at dusk)
  for (const [a, b] of [[0, 1], [1, 3], [3, 2], [2, 0]]) for (let i = 1; i < 9; i++) {
    const p = lt(a), q = lt(b), u = i / 9;
    B.ball(0.075, 1, { pos: [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u - Math.sin(u * Math.PI) * 0.6 - 0.06, p[2] + (q[2] - p[2]) * u], color: 0xffe9b8, flat: false });
  }

  // ---- Trees, flowers, rocks ---------------------------------------
  const treeSpots = [[-16, -2], [-18, -8], [-2, -19], [6, -17], [13, -12], [19, 6], [-9, 19], [-17, 13], [21.5, 1.5], [-1, 8], [20, -9], [-12, -17], [3, -12]];
  treeSpots.forEach(([x, z], i) => {
    if (terraceAt(x, z) > 0) return;
    kit.tree(B, x, heightAt(x, z) - 0.05, z, 1.1 + rng() * 0.6, { rng, leaf: i % 3 === 0 ? PAL.teal : PAL.grassDeep, leaf2: i % 2 ? PAL.grass : PAL.tealDeep, fruit: i % 4 === 1 ? PAL.coral : null });
  });
  for (let i = 0; i < 26; i++) {
    const a = rng() * 6.28, r = rng.range(5, 21), x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (terraceAt(x, z) > 0 || pathDist(x, z) < 2 || Math.hypot(x - POND.x, z - POND.z) < POND.r + 0.5) continue;
    if (i % 3 === 0) kit.rock(B, x, heightAt(x, z), z, rng.range(0.5, 1.1));
    else kit.bush(B, x, heightAt(x, z), z, rng.range(0.7, 1.3), i % 2 ? PAL.moss : PAL.grassDeep);
  }
  kit.flowers(B, rng, 3, 4, 4.5, 40, heightAt);
  kit.flowers(B, rng, -10, 0, 4, 30, heightAt);
  kit.flowers(B, rng, 14, 9, 3, 24, heightAt);
  kit.fence(B, 12.5, -0.2, 12.9, -6.5, heightAt);
  kit.fence(B, -1.2, 19.5, 5.5, 19.3, heightAt);

  // ---- Pond + waterfall --------------------------------------------
  const pond = new THREE.Mesh(new THREE.CircleGeometry(POND.r + 0.4, 20), kit.materials.water);
  pond.rotation.x = -Math.PI / 2; pond.position.set(POND.x, -0.38, POND.z);
  pond.receiveShadow = true;
  group.add(pond);
  for (let i = 0; i < 9; i++) {
    const a = i * 0.7 + rng() * 0.3, r = POND.r + 0.7;
    kit.rock(B, POND.x + Math.cos(a) * r, heightAt(POND.x + Math.cos(a) * r, POND.z + Math.sin(a) * r), POND.z + Math.sin(a) * r, rng.range(0.4, 0.8), i % 2 ? PAL.stone : PAL.stoneDark);
  }
  // stream to the rim and a ribbon of falling water
  const wa = Math.atan2(POND.z, POND.x);
  const edgeR = isl.edgeAt(wa);
  const ex = Math.cos(wa) * (edgeR + 0.25), ez = Math.sin(wa) * (edgeR + 0.25);
  const fallTex = makeFallTexture(THREE);
  const fallMat = new THREE.MeshBasicMaterial({ map: fallTex, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false, toneMapped: false });
  const fallH = 26;
  const fallGeo = new THREE.PlaneGeometry(1.8, fallH, 1, 8);
  // taper + drift so it reads as water dissolving into mist
  const FP = fallGeo.attributes.position;
  for (let i = 0; i < FP.count; i++) {
    const t = 0.5 - FP.getY(i) / fallH;
    FP.setX(i, FP.getX(i) * (1 + t * 1.3));
    FP.setZ(i, t * t * 1.4);
  }
  const fall = new THREE.Mesh(fallGeo, fallMat);
  fall.position.set(ex, -fallH / 2 - 0.2, ez);
  fall.rotation.y = Math.atan2(ex, ez);
  group.add(fall);
  // stream strip
  {
    const sx = POND.x + Math.cos(wa) * POND.r, sz = POND.z + Math.sin(wa) * POND.r;
    const nx = -Math.sin(wa) * 0.8, nz = Math.cos(wa) * 0.8;
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.Float32BufferAttribute([
      sx - nx, -0.36, sz - nz, sx + nx, -0.36, sz + nz, ex + nx, -0.3, ez + nz,
      sx - nx, -0.36, sz - nz, ex + nx, -0.3, ez + nz, ex - nx, -0.3, ez - nz,
    ], 3));
    sg.computeVertexNormals();
    const stream = new THREE.Mesh(sg, kit.materials.water);
    const n = sg.attributes.normal; if (n.getY(0) < 0) stream.scale.y = 1, stream.material.side = THREE.DoubleSide;
    group.add(stream);
  }

  // ---- Sky-dock ------------------------------------------------------
  const dockA = Math.PI / 4;
  const dockR0 = 19, dockR1 = 36, dockY = heightAt(15, 15) + 0.35;
  B.push({ pos: [0, dockY, 0], rot: [0, dockA, 0] }); // local +Z runs outward along the dock
  const nPl = Math.round((dockR1 - dockR0) / 0.55);
  for (let i = 0; i < nPl; i++) {
    const z = dockR0 + (i + 0.5) * ((dockR1 - dockR0) / nPl);
    B.box(2.8 + (i % 3 === 0 ? 0.15 : 0), 0.14, 0.48, { pos: [0, 0, z], rot: [0, (rng() - 0.5) * 0.03, 0], color: i % 2 ? PAL.wood : 0xb98455, jitter: 0.08 });
  }
  for (const sx of [-1.25, 1.25]) B.box(0.2, 0.22, dockR1 - dockR0, { pos: [sx, -0.16, (dockR0 + dockR1) / 2], color: PAL.woodDark });
  // a continuous sub-deck under the planks: closes the gaps so the walk survey sees one unbroken floor
  B.box(2.6, 0.06, dockR1 - dockR0 + 0.6, { pos: [0, -0.05, (dockR0 + dockR1) / 2 + 0.3], color: PAL.woodDark });
  // braces back to the cliff
  for (const z of [25, 29.5, 34]) {
    for (const sx of [-1.25, 1.25]) {
      B.box(0.2, 0.2, 4.2, { pos: [sx, -1.55, z - 1.45], rot: [0.75, 0, 0], color: PAL.woodDark });
    }
    B.box(2.9, 0.18, 0.2, { pos: [0, -0.3, z], color: PAL.woodDark });
  }
  // landing pad
  const padZ = dockR1 + 3.4;
  B.cyl(4.6, 4.3, 0.3, 10, { pos: [0, -0.06, padZ], colorFn: (x, y, z, c, nx, ny) => { c.set(ny > 0.5 ? 0xc4905f : PAL.woodDark); }, jitter: 0.06 });
  B.torus(3.3, 0.22, 4, 20, { pos: [0, 0.07, padZ], rot: [Math.PI / 2, 0, 0], scale: [1, 1, 0.25], color: PAL.coral });
  B.torus(1.5, 0.2, 4, 14, { pos: [0, 0.07, padZ], rot: [Math.PI / 2, 0, 0], scale: [1, 1, 0.25], color: PAL.ivory });
  B.box(0.2, 0.2, 5, { pos: [-2.2, -1.8, padZ - 1.8], rot: [0.8, 0.2, 0], color: PAL.woodDark });
  B.box(0.2, 0.2, 5, { pos: [2.2, -1.8, padZ - 1.8], rot: [0.8, -0.2, 0], color: PAL.woodDark });
  // a keel beam under the whole dock so the braces have something to hold
  B.box(0.3, 0.3, dockR1 - dockR0 + 3, { pos: [0, -3.1, (dockR0 + dockR1) / 2 - 1.5], color: PAL.woodDark });
  for (const z of [22, 26.5, 31]) B.box(0.18, 3.0, 0.18, { pos: [0, -1.6, z - 0.2], color: PAL.woodDark });
  // mooring posts with rope caps and lamps
  const postPts = [];
  for (let i = 0; i < 6; i++) {
    const z = dockR0 + 2 + i * 3;
    for (const sx of [-1.45, 1.45]) {
      B.cyl(0.13, 0.15, 1.1, 6, { pos: [sx, 0.5, z], color: PAL.woodDark });
      B.cyl(0.17, 0.17, 0.12, 6, { pos: [sx, 0.95, z], color: i % 2 ? PAL.coral : PAL.ivory });
      postPts.push([sx, 1.0, z]);
    }
  }
  // rope rails (thin boxes sagging) between posts
  for (let i = 0; i < postPts.length - 2; i++) {
    const a = postPts[i], b = postPts[i + 2];
    B.box(0.05, 0.05, 3.0, { pos: [a[0], 0.72, (a[2] + b[2]) / 2], color: PAL.canvasLight });
  }
  kit.crate(B, -0.9, 0.07, padZ + 2.6, 0.7, 0.3); kit.crate(B, -1.7, 0.07, padZ + 2.1, 0.55, 0.9); kit.crate(B, -1.0, 0.77, padZ + 2.5, 0.5, 0.6);
  kit.barrel(B, 2.4, 0.07, padZ + 1.9, 0.5); kit.barrel(B, 3.0, 0.07, padZ + 1.1, 0.45);
  // signal mast with golden canvas shade at the pad
  B.cyl(0.09, 0.12, 5.2, 6, { pos: [-3.4, 2.6, padZ - 1.2], color: PAL.woodDark });
  B.box(1.6, 0.08, 0.08, { pos: [-2.7, 4.9, padZ - 1.2], color: PAL.woodDark });
  // The Sunlark's berth: Astra's workbench at the edge of the pad — tools, a spare
  // propeller, an oil can, and a plan of the plane pinned to a board.
  B.push({ pos: [3.45, 0.09, padZ - 1.5], rot: [0, 1.99, 0] });
  B.box(1.9, 0.1, 0.75, { pos: [0, 0.82, 0], color: PAL.wood, jitter: 0.06 });
  for (const sx of [-0.85, 0.85]) for (const sz of [-0.3, 0.3]) B.box(0.09, 0.8, 0.09, { pos: [sx, 0.4, sz], color: PAL.woodDark });
  B.box(1.7, 0.06, 0.6, { pos: [0, 0.28, 0], color: PAL.woodDark });
  B.box(0.5, 0.26, 0.3, { pos: [-0.5, 1.0, 0.05], color: PAL.coral }); B.box(0.2, 0.05, 0.05, { pos: [-0.5, 1.17, 0.05], color: PAL.slate });
  B.cyl(0.09, 0.11, 0.2, 6, { pos: [0.15, 0.97, 0.12], color: PAL.teal }); B.cyl(0.015, 0.03, 0.22, 4, { pos: [0.27, 1.07, 0.12], rot: [0, 0, -0.9], color: PAL.teal });
  B.box(0.34, 0.04, 0.07, { pos: [0.55, 0.89, -0.1], rot: [0, 0.4, 0], color: PAL.slate }); B.box(0.07, 0.04, 0.3, { pos: [0.7, 0.89, 0.12], rot: [0, 0.2, 0], color: PAL.woodDark });
  // plan board behind the bench
  B.box(0.07, 2.0, 0.07, { pos: [-0.7, 1.0, 0.5], color: PAL.woodDark }); B.box(0.07, 2.0, 0.07, { pos: [0.7, 1.0, 0.5], color: PAL.woodDark });
  B.box(1.6, 1.0, 0.05, { pos: [0, 1.62, 0.5], color: PAL.ivory });
  B.box(1.0, 0.05, 0.02, { pos: [0, 1.7, 0.46], color: PAL.tealDeep }); B.box(0.12, 0.5, 0.02, { pos: [0, 1.62, 0.46], color: PAL.tealDeep });
  B.box(0.36, 0.04, 0.02, { pos: [0, 1.4, 0.46], color: PAL.tealDeep }); B.box(0.22, 0.04, 0.02, { pos: [0, 1.88, 0.46], rot: [0, 0, 0.5], color: PAL.coral });
  // spare propeller leaning on the bench
  B.box(0.16, 1.5, 0.05, { pos: [1.15, 0.72, 0.1], rot: [0.1, 0, -0.22], color: PAL.canvas }); B.cyl(0.09, 0.09, 0.1, 6, { pos: [1.15, 0.72, 0.1], rot: [Math.PI / 2, 0, 0], color: PAL.coralDeep });
  B.pop();
  B.pop();

  // windsock (animated) at the mast top
  const mastLocal = new THREE.Vector3(-3.4, dockY + 5.25, padZ - 1.2).applyAxisAngle(new THREE.Vector3(0, 1, 0), dockA);
  const sock = new THREE.Group();
  {
    const S = new Builder();
    for (let i = 0; i < 5; i++) {
      const r0 = 0.42 - i * 0.06, r1 = 0.42 - (i + 1) * 0.06;
      S.cyl(r1, r0, 0.55, 8, { pos: [0.3 + i * 0.55, 0, 0], rot: [0, 0, -Math.PI / 2], color: i % 2 ? PAL.ivory : PAL.coral, open: true, flat: false });
    }
    sock.add(S.build(kit.materials.canvas));
  }
  sock.position.copy(mastLocal);
  group.add(sock);

  // moored sky-boat bobbing beside the dock (storybook aviation!)
  const boat = new THREE.Group();
  {
    const S = new Builder();
    // hull
    S.ball(1, 1, { pos: [0, 0, 0], scale: [1.1, 0.7, 2.4], color: PAL.wood, jitter: 0.08, colorFn: (x, y, z, c) => { if (y > 0.18) c.set(PAL.ivory); else if (y > 0.02) c.set(PAL.coral); } });
    S.box(1.5, 0.12, 3.2, { pos: [0, 0.42, 0], color: 0xc4905f });
    S.box(0.9, 0.5, 1.0, { pos: [0, 0.7, -0.6], color: PAL.ivory });
    S.gable(1.1, 0.4, 1.2, { pos: [0, 0.95, -0.6], color: PAL.teal });
    // balloon envelope
    S.ball(1, 2, { pos: [0, 3.6, 0], scale: [1.5, 1.35, 2.9], color: PAL.canvas, flat: false, colorFn: (x, y, z, c) => { const s = Math.floor((Math.atan2(y - 3.6, x) + Math.PI) / (Math.PI / 5)); if (s % 2) c.set(PAL.canvasLight); if (Math.abs(z) > 2.3) c.set(PAL.coral); } });
    S.cone(0.5, 1.0, 6, { pos: [0, 3.6, -3.1], rot: [-Math.PI / 2, 0, 0], color: PAL.coral });
    // tail fins
    S.box(0.06, 1.3, 0.9, { pos: [0, 3.6, -2.7], color: PAL.coralDeep });
    S.box(1.6, 0.06, 0.8, { pos: [0, 3.6, -2.7], color: PAL.coralDeep });
    // ropes
    for (const [x, z] of [[-0.6, 1.2], [0.6, 1.2], [-0.6, -1.2], [0.6, -1.2]]) S.cyl(0.025, 0.025, 2.3, 4, { pos: [x * 1.05, 1.6, z], rot: [0, 0, x > 0 ? 0.12 : -0.12], color: PAL.woodDark });
    // little propeller hub
    S.cyl(0.12, 0.12, 0.3, 6, { pos: [0, 0.5, -2.45], rot: [Math.PI / 2, 0, 0], color: PAL.slate });
    boat.add(S.build());
  }
  const boatHome = new THREE.Vector3(5.2, dockY + 0.7, 29).applyAxisAngle(new THREE.Vector3(0, 1, 0), dockA);
  boat.position.copy(boatHome);
  boat.rotation.y = dockA;
  group.add(boat);
  // mooring line
  {
    const a = new THREE.Vector3(1.45, dockY + 1.0, 29).applyAxisAngle(new THREE.Vector3(0, 1, 0), dockA);
    C.tris([a.x, a.y, a.z, boatHome.x, boatHome.y + 0.3, boatHome.z, boatHome.x, boatHome.y + 0.36, boatHome.z], { color: PAL.canvasLight });
  }

  // ---- Everyday life: market stalls, gardens, benches, sheep -----------
  const stall = (x, z, ry, colA, goods) => {
    const y = heightAt(x, z);
    B.push({ pos: [x, y, z], rot: [0, ry, 0] });
    B.box(2.2, 0.8, 1.0, { pos: [0, 0.4, 0], color: PAL.wood, jitter: 0.06 });
    B.box(2.4, 0.08, 1.2, { pos: [0, 0.84, 0], color: PAL.woodDark });
    for (const sx of [-1.05, 1.05]) for (const sz of [-0.5, 0.5]) B.box(0.09, 2.3, 0.09, { pos: [sx, 1.15, sz], color: PAL.woodDark });
    for (let i = 0; i < 8; i++) B.box(0.32, 0.05, 1.7, { pos: [-1.12 + i * 0.32, 2.42 - 0.0, 0.1], rot: [0.22, 0, 0], color: i % 2 ? PAL.ivory : colA });
    for (let i = 0; i < 6; i++) B.ball(0.15, 0, { pos: [-0.8 + i * 0.32, 0.98, (i % 2) * 0.3 - 0.1], color: goods[i % goods.length] });
    B.pop();
  };
  stall(19.2, 10.8, face(19.2, 10.8, 12, 9), PAL.coral, [PAL.coral, PAL.canvas, PAL.grassLight]);
  stall(20.6, 6.6, face(20.6, 6.6, 12, 7), PAL.teal, [PAL.ivory, PAL.gold, PAL.berry]);
  stall(5.6, 20.6, face(5.6, 20.6, 8, 12), PAL.canvas, [PAL.coralSoft, PAL.lilac, PAL.canvasLight]);
  // kitchen garden beside the pond cottage: neat rows in a fenced plot
  for (let r = 0; r < 5; r++) {
    for (let k = 0; k < 7; k++) {
      const x = -9.5 + k * 0.85 - r * 0.25, z = 17.6 + r * 0.95 - k * 0.3;
      if (Math.hypot(x, z) > 21.5) continue;
      const y = heightAt(x, z);
      B.box(0.7, 0.14, 0.5, { pos: [x, y + 0.04, z], rot: [0, 0.34, 0], color: 0x8c6a4f });
      if (r % 2) B.ball(0.2, 0, { pos: [x, y + 0.22, z], color: k % 2 ? PAL.grassLight : PAL.grassDeep });
      else B.cone(0.13, 0.4, 5, { pos: [x, y + 0.32, z], color: r === 0 ? PAL.coral : PAL.canvas });
    }
  }
  // benches round the plaza
  const bench = (x, z, ry) => {
    const y = heightAt(x, z);
    B.push({ pos: [x, y, z], rot: [0, ry, 0] });
    B.box(1.5, 0.1, 0.5, { pos: [0, 0.45, 0], color: PAL.wood });
    B.box(1.5, 0.45, 0.08, { pos: [0, 0.78, -0.24], color: PAL.wood });
    for (const sx of [-0.6, 0.6]) B.box(0.1, 0.45, 0.45, { pos: [sx, 0.22, 0], color: PAL.woodDark });
    B.pop();
  };
  bench(4.6, 7.2, face(4.6, 7.2)); bench(7.4, 4.4, face(7.4, 4.4)); bench(-8.5, 12.6, face(-8.5, 12.6, POND.x, POND.z));
  // a small flock on the east meadow
  const sheep = (x, z, ry, s = 1, wool = PAL.ivory) => {
    const y = heightAt(x, z);
    B.push({ pos: [x, y, z], rot: [0, ry, 0], scale: s });
    B.ball(0.45, 1, { pos: [0, 0.62, 0], scale: [1, 0.85, 1.3], color: wool, jitter: 0.05 });
    B.ball(0.2, 0, { pos: [0, 0.74, 0.62], scale: [0.9, 1, 1.1], color: 0x4a4048 });
    for (const [lx, lz] of [[-0.2, 0.3], [0.2, 0.3], [-0.2, -0.3], [0.2, -0.3]]) B.box(0.09, 0.4, 0.09, { pos: [lx, 0.2, lz], color: 0x4a4048 });
    B.pop();
  };
  [[16.5, -10.5, 0.4, 1], [18.6, -8.2, 2.1, 0.9, 0x9b9aa3], [14.6, -13.2, -1.0, 1.05], [19.5, -12, 3.5, 0.7], [12.2, -9.6, 1.3, 0.95]].forEach((a) => sheep(...a));
  kit.fence(B, 11, -7.5, 11.6, -15.5, heightAt);
  kit.flowers(B, rng, 16, -11, 5, 26, heightAt, [PAL.ivory, PAL.canvasLight, PAL.lilac]);
  kit.flowers(B, rng, 17, 14, 2.5, 14, heightAt);
  kit.flowers(B, rng, -15, -12, 4, 22, heightAt);
  // woodpile + cart by the harbourmaster's house
  kit.crate(B, 12.2, heightAt(12.2, -1), -1.0, 0.6, 0.4); kit.barrel(B, 13.0, heightAt(13, -1.6), -1.6, 0.45);
  kit.barrel(B, 19.6, heightAt(19.6, 15.0), 15.0, 0.5); kit.crate(B, 14.4, heightAt(14.4, 18.8), 18.8, 0.7, 0.8);

  // ---- The Under-Lantern: a hidden reading nook slung beneath the island ----
  const NOOK = { x: 7.7, y: -13.5, z: -19 };
  {
    B.push({ pos: [NOOK.x, NOOK.y, NOOK.z], rot: [0, 0.6, 0] });
    B.cyl(3.0, 2.8, 0.25, 8, { pos: [0, 0, 0], colorFn: (px, py, pz, c, nx, ny) => { c.set(ny > 0.5 ? 0xc4905f : PAL.woodDark); }, jitter: 0.06 });
    // chains up into the rock
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.4;
      B.cyl(0.04, 0.04, 8.5, 4, { pos: [Math.cos(a) * 2.6, 4.2, Math.sin(a) * 2.6], color: PAL.slate });
      B.cyl(0.1, 0.12, 0.9, 5, { pos: [Math.cos(a) * 2.6, 0.5, Math.sin(a) * 2.6], color: PAL.woodDark });
    }
    B.torus(2.6, 0.045, 4, 16, { pos: [0, 0.92, 0], rot: [Math.PI / 2, 0, 0], color: PAL.canvasLight, arc: Math.PI * 1.5 });
    // rug, cushions, bookshelf, a telescope pointing down at the cloud sea
    B.cyl(1.5, 1.5, 0.04, 12, { pos: [0, 0.15, 0], color: PAL.coral });
    B.cyl(1.0, 1.0, 0.05, 12, { pos: [0, 0.155, 0], color: PAL.ivory });
    B.ball(0.4, 1, { pos: [0.7, 0.3, 0.5], scale: [1, 0.4, 1], color: PAL.teal, flat: false });
    B.ball(0.4, 1, { pos: [-0.6, 0.3, 0.7], scale: [1, 0.4, 1], color: PAL.canvas, flat: false });
    B.box(1.6, 1.4, 0.4, { pos: [0, 0.85, -2.0], color: PAL.wood });
    for (let r = 0; r < 2; r++) for (let k = 0; k < 6; k++) B.box(0.18, 0.5, 0.3, { pos: [-0.6 + k * 0.24, 0.55 + r * 0.62, -1.9], rot: [0, 0, (k % 3 - 1) * 0.06], color: [PAL.coral, PAL.teal, PAL.canvas, PAL.lilac, PAL.ivory, PAL.berry][(k + r * 2) % 6] });
    B.cyl(0.05, 0.05, 1.3, 5, { pos: [-1.8, 0.75, 0.2], color: PAL.woodDark });
    B.cyl(0.1, 0.15, 1.0, 8, { pos: [-1.95, 1.3, 0.35], rot: [0.9, 0, 0.5], color: PAL.gold, flat: false });
    // hanging lantern
    B.cyl(0.02, 0.02, 2.2, 4, { pos: [0, 3.3, 0], color: PAL.slate });
    B.cone(0.3, 0.22, 6, { pos: [0, 2.3, 0], color: PAL.coralDeep });
    B.cyl(0.2, 0.2, 0.06, 6, { pos: [0, 1.82, 0], color: PAL.slate });
    // fairy lights along the rail
    for (let i = 0; i < 9; i++) { const a = (i / 12) * Math.PI * 2; G.base = B.base; G.ball(0.07, 0, { pos: [Math.cos(a) * 2.6, 0.86, Math.sin(a) * 2.6], color: i % 2 ? 0xffe2a0 : 0xffb38a }); G.base = null; }
    B.pop();
    G.ball(0.2, 0, { pos: [NOOK.x, NOOK.y + 2.02, NOOK.z], color: 0xffe2a0 });
    const h = kit.halo(0xffc878, 5, 0.75); h.position.set(NOOK.x, NOOK.y + 2.02, NOOK.z); group.add(h);
  }

  // harbour cats
  kit.cat(B, 7.4, heightAt(7.4, 4.4) + 0.5, 4.4, 0.6, 0xe9a23b);              // asleep on the plaza bench
  kit.cat(B, 9.15, heightAt(8, 8) + 0.6, 8.35, 1.9, 0x56627a, true);           // sitting on the rim of the well
  kit.cat(B, 14.4, heightAt(14.4, 18.8) + 0.7, 18.8, -0.8, 0xfff3dc, true);    // on the crate by the dock

  // Fable's story circle on the plaza edge
  const AV = { x: 12.6, z: 7.0 };
  const avFacing = Math.atan2(1, 1); // toward the dock and the opening camera
  buildStoryCircle(kit, B, G, AV.x, heightAt(AV.x, AV.z), AV.z, avFacing);

  // The Common Sky Charter, on a board beside the path up from the dock
  {
    const board = kit.noticeBoard('The Common Sky Charter', [
      'The light belongs to whoever needs it.',
      'Plant what you will not live to pick.',
      'Keep every story. Label the wrong ones kindly.',
      'Enough is a feast.',
      'Look up. Write down what you saw.',
    ], { footer: '— and always one more cushion' });
    const cx = 10.0, cz = 13.4;
    board.position.set(cx, heightAt(cx, cz) - 0.05, cz);
    board.rotation.y = Math.atan2(15 - cx, 15.6 - cz); // faces people arriving from the dock
    group.add(board);
  }

  // name board over the head of the dock
  {
    const sign = kit.nameSign(def.name || 'Sunwake Harbor', { sub: def.motto || '', width: 3.8, height: 3.2 });
    sign.position.copy(new THREE.Vector3(0, dockY - 0.4, dockR0 - 0.5).applyAxisAngle(new THREE.Vector3(0, 1, 0), dockA));
    sign.rotation.y = dockA;
    group.add(sign);
  }

  // ---- Top terrace: the keeper's lamp log and a bench with the best view in the harbour ----
  {
    const TOP = TERR[TERR.length - 1][1];
    const la = 1.45, lr0 = 4.05, lx = HILL.x + Math.cos(la) * lr0, lz = HILL.z + Math.sin(la) * lr0, lry = Math.atan2(Math.cos(la), Math.sin(la));
    B.push({ pos: [lx, TOP, lz], rot: [0, lry, 0] }); // local +Z points away from the lighthouse, toward the reader
    B.cyl(0.16, 0.3, 1.0, 6, { pos: [0, 0.5, 0], color: PAL.woodDark });
    B.push({ pos: [0, 1.1, 0.03], rot: [0.5, 0, 0] });
    B.box(1.69, 0.07, 1.16, { color: PAL.tealDeep });
    B.box(1.57, 0.05, 1.07, { pos: [0, 0.05, 0], color: PAL.ivory });
    B.pop();
    B.pop();
    const c = document.createElement('canvas'); c.width = 768; c.height = 512;
    const x = c.getContext('2d');
    x.fillStyle = '#fff6e2'; x.fillRect(0, 0, 768, 512);
    x.fillStyle = 'rgba(52,80,78,0.25)'; x.fillRect(383, 14, 2, 484);
    x.textAlign = 'center'; x.textBaseline = 'middle';
    const serif = (px) => `italic ${px}px "Instrument Serif", Georgia, "Times New Roman", serif`;
    x.fillStyle = '#b5532f'; x.font = '600 20px "DM Sans", Helvetica, Arial, sans-serif';
    x.fillText('LAMP LOG'.split('').join(String.fromCharCode(0x200a)), 192, 60);
    x.fillStyle = '#d9513f'; x.fillRect(152, 84, 80, 3);
    x.fillStyle = '#243b3a'; x.font = serif(40);
    ['Lit again tonight.', 'Not by me.'].forEach((t, i) => x.fillText(t, 192, 160 + i * 52));
    x.fillStyle = '#34504e'; x.font = serif(30);
    ['A stranger carried', 'the flame up from', 'the harbour,', 'as usual.'].forEach((t, i) => x.fillText(t, 192, 290 + i * 40));
    x.fillStyle = '#243b3a'; x.font = serif(34);
    ['I only keep', 'the glass clean.'].forEach((t, i) => x.fillText(t, 576, 130 + i * 46));
    x.fillStyle = '#2f8f88'; x.font = serif(28);
    ['Tomorrow, the same,', 'I hope.'].forEach((t, i) => x.fillText(t, 576, 280 + i * 38));
    x.fillStyle = '#b5532f'; x.font = serif(30); x.fillText('— the Keeper', 576, 420);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const holder = new THREE.Group();
    holder.position.set(lx, TOP + 1.1, lz); holder.rotation.y = lry;
    const tilt = new THREE.Group(); tilt.position.set(0, 0, 0.03); tilt.rotation.x = 0.5;
    const pg = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 1.04), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }));
    pg.rotation.x = -Math.PI / 2; pg.position.y = 0.08; pg.receiveShadow = true;
    tilt.add(pg); holder.add(tilt); group.add(holder);
    // bench looking out over the plaza and the dock
    const ba = 0.12, br = 4.55, bx = HILL.x + Math.cos(ba) * br, bz = HILL.z + Math.sin(ba) * br;
    B.push({ pos: [bx, TOP, bz], rot: [0, Math.atan2(Math.cos(ba), Math.sin(ba)), 0] });
    B.box(1.5, 0.08, 0.46, { pos: [0, 0.46, 0], color: PAL.wood });
    B.box(1.5, 0.42, 0.07, { pos: [0, 0.82, -0.22], rot: [-0.14, 0, 0], color: PAL.wood });
    for (const sx of [-0.65, 0.65]) { B.box(0.08, 0.46, 0.4, { pos: [sx, 0.23, 0], color: PAL.woodDark }); B.box(0.07, 0.62, 0.07, { pos: [sx, 0.74, -0.23], rot: [-0.14, 0, 0], color: PAL.woodDark }); }
    kit.cat(B, 0.45, 0.5, 0.02, 0.4, 0xe9a23b);
    B.pop();
  }

  // ---- Cliff ledges: overhanging strata and mossy shelves round the keel ----
  kit.ledges(B, isl, { seed: 577, skip: (p) => Math.hypot(p.x - NOOK.x, p.z - NOOK.z) < 9 && p.y < -7 }); // keep the Under-Lantern's approach clear

  group.add(B.build());
  group.add(C.build(kit.materials.canvas));
  group.add(G.build(kit.materials.glow, { cast: false, receive: false }));
  const winMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, toneMapped: false });
  const winMesh = W.build(winMat, { cast: false, receive: false });
  winMesh.visible = false;
  group.add(winMesh);
  // lamp halos that brighten once the harbour wakes
  const lampHalos = lampTops.map((p) => { const h = kit.halo(0xffd08a, 1.6, 0); h.position.set(p[0], p[1], p[2]); group.add(h); return h; });
  let wake = 0;

  const avatarSpot = new THREE.Vector3(AV.x, heightAt(AV.x, AV.z) + 0.05, AV.z);

  return {
    group, heightAt, edgeAt: isl.edgeAt,
    deckAt(x, z) {
      const sn = Math.sin(dockA), cs = Math.cos(dockA);
      const u = x * cs - z * sn, v = x * sn + z * cs;
      if (Math.hypot(u, v - padZ) < 4.4) return dockY + 0.1;
      if (Math.abs(u) < 1.35 && v > dockR0 - 0.3 && v < dockR1 + 0.6) return dockY + 0.08;
      return null;
    },
    beacon: { local: lampLocal, radius: 7, light },
    avatarSpot, avatarYaw: avFacing, pond: { x: POND.x, y: -0.27, z: POND.z, r: 3.6 },
    chimneys,
    landingPad: { local: new THREE.Vector3(0, dockY + 0.12, padZ).applyAxisAngle(new THREE.Vector3(0, 1, 0), dockA), radius: 4.3, shoreLocal: new THREE.Vector3(0, dockY - 0.3, dockR0 - 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), dockA) },
    update(dt, t) {
      pond.position.y = -0.38 + 0.11 * Math.min(1, Math.max(0, kit.snow.level * 2 - 0.6)); // ice takes up more room than water
      light.update(dt, t);
      wake += ((light.lit ? 1 : 0) - wake) * Math.min(1, dt * 1.2);
      winMesh.visible = wake > 0.01;
      winMat.opacity = wake * (0.85 + 0.1 * Math.sin(t * 3.1));
      for (let i = 0; i < lampHalos.length; i++) { lampHalos[i].visible = wake > 0.01; lampHalos[i].material.opacity = wake * (0.55 + 0.12 * Math.sin(t * 2 + i)); }
      fallTex.offset.y = (t * 0.55) % 1;
      sock.rotation.y = -0.6 + Math.sin(t * 0.7) * 0.25;
      sock.rotation.z = -0.18 + Math.sin(t * 2.3) * 0.06;
      boat.position.y = boatHome.y + Math.sin(t * 0.9) * 0.22;
      boat.rotation.z = Math.sin(t * 0.7) * 0.04;
      boat.rotation.x = Math.sin(t * 0.53 + 1) * 0.03;
    },
  };
}

export function makeFallTexture(THREE) {
  const c = document.createElement('canvas'); c.width = 64; c.height = 256;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 64, 256);
  g.fillStyle = 'rgba(150,225,232,0.55)'; g.fillRect(0, 0, 64, 256);
  let s = 7;
  const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < 60; i++) {
    const x = r() * 64, y = r() * 256, len = 30 + r() * 80, w = 1 + r() * 3;
    g.fillStyle = `rgba(255,255,255,${0.35 + r() * 0.5})`;
    g.fillRect(x, y, w, len); g.fillRect(x, y - 256, w, len);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
