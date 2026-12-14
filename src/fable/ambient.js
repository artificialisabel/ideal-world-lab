// Ambient sky life for Common Sky: cloud sea + drifting clouds, stepping-stone islets
// with waymark lanterns, bird flocks and wandering hot-air balloons.
import { PAL, makeRng } from './kit.js';

const CENTER = { x: 40, z: -52 }; // rough middle of the archipelago

export function createAmbient(kit, islandDefs, { clouds = false } = {}) {
  const { THREE, Builder } = kit;
  const group = new THREE.Group();
  group.name = 'fable-ambient';
  const rng = makeRng(777);
  const updaters = [];
  const dummy = new THREE.Object3D();

  // ---- clouds ----------------------------------------------------------
  // One faceted puff, instanced. Three layers turn slowly about the archipelago's
  // centre at different speeds, so the sky is never quite the same twice.
  const puffGeo = new THREE.IcosahedronGeometry(1, 1).toNonIndexed();
  puffGeo.computeVertexNormals();
  const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, emissive: 0xfff1e0, emissiveIntensity: 0.18 });
  const seaMat = new THREE.MeshStandardMaterial({ color: 0xfff6ec, roughness: 1, metalness: 0, emissive: 0xffe9d6, emissiveIntensity: 0.22 });

  function cloudLayer(count, placeFn, mat, speed) {
    const mats = [];
    for (let i = 0; i < count; i++) {
      const c = placeFn(i);
      if (!c) continue;
      const n = c.puffs || rng.int(4, 7);
      for (let k = 0; k < n; k++) {
        const s = c.size * (k === 0 ? 1 : rng.range(0.45, 0.8));
        const off = k === 0 ? 0 : 1;
        dummy.position.set(
          c.x + off * rng.range(-1.5, 1.5) * c.size,
          c.y + off * rng.range(-0.15, 0.3) * c.size,
          c.z + off * rng.range(-0.9, 0.9) * c.size,
        );
        dummy.rotation.set(rng() * 6, rng() * 6, rng() * 6);
        dummy.scale.set(s * 1.25, s * (c.flat || 0.62), s);
        dummy.updateMatrix();
        mats.push(dummy.matrix.clone());
      }
    }
    const mesh = new THREE.InstancedMesh(puffGeo, mat, mats.length);
    mats.forEach((m, i) => mesh.setMatrixAt(i, m));
    mesh.instanceMatrix.needsUpdate = true;
    mesh.castShadow = false; mesh.receiveShadow = false;
    mesh.frustumCulled = false;
    const pivot = new THREE.Group();
    pivot.position.set(CENTER.x, 0, CENTER.z);
    pivot.add(mesh);
    group.add(pivot);
    if (speed) updaters.push((dt, t) => { pivot.rotation.y = t * speed; });
    return mesh;
  }
  const nearIsland = (x, y, z, pad) => islandDefs.some((d) => Math.hypot(x + CENTER.x - d.x, z + CENTER.z - d.z) < d.radius + pad && Math.abs(y - d.topY) < 40);

  // Astra's sky module owns the cloud banks and cloud sea; these are only for the dev harness.
  if (clouds) {
    // the cloud sea far below
    cloudLayer(150, (i) => {
      const a = rng() * 6.28, r = Math.sqrt(rng()) * 520;
      return { x: Math.cos(a) * r, y: -78 + rng.range(-8, 6), z: Math.sin(a) * r, size: rng.range(16, 34), flat: 0.42, puffs: rng.int(3, 5) };
    }, seaMat, 0.0016);
    // big slow clouds out beyond the islands, at and above flying height
    cloudLayer(34, (i) => {
      const a = rng() * 6.28, r = rng.range(175, 420);
      return { x: Math.cos(a) * r, y: rng.range(-18, 85), z: Math.sin(a) * r, size: rng.range(10, 24) };
    }, cloudMat, -0.0035);
    // small friendly clouds drifting through the archipelago (kept off the islands)
    cloudLayer(26, (i) => {
      const a = rng() * 6.28, r = rng.range(25, 170);
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      const y = rng() < 0.5 ? rng.range(-24, -8) : rng.range(42, 70);
      if (nearIsland(x, y, z, 14) && y > 0 && y < 46) return null;
      return { x, y, z, size: rng.range(3.5, 7.5) };
    }, cloudMat, 0.006);
  }

  // ---- stepping-stone islets -------------------------------------------
  const WB = new Builder();
  const WG = new Builder();
  const WC = new Builder();
  const islets = [
    [-40, 2.5, -29, 5.2], [-33, 9, -104, 4.6], [52, 2, -40, 5.5], [60, 11, -112, 5.0],
    [50, 10, 18, 4.4], [103, 12, -23, 5.6], [18, 6, -70, 6.5], [-52, -3, 22, 4.2],
    [150, 3, -30, 5.0], [-20, 22, -175, 4.0], [62, 20, 78, 4.2], [-118, 12, -98, 4.8],
    [28, -4, 52, 3.6], [140, 16, 70, 3.8],
  ];
  const isletInfo = [];
  islets.forEach(([x, y, z, r], i) => {
    const B = new Builder(), G = new Builder(), C = new Builder();
    const isl = kit.island(B, { radius: r, seed: 300 + i * 13, depth: r * 2.1, hills: 0.5, lobes: 0.16, rings: 4, segments: 14, underRings: 5, shards: 2, tufts: 30, vines: 6 });
    const h0 = isl.heightAt(0, 0);
    const kind = i % 4;
    if (kind === 0 || kind === 2) {
      // waymark: striped pole, lantern, pennant
      for (let k = 0; k < 5; k++) B.cyl(0.13, 0.14, 0.6, 6, { pos: [0, h0 + 0.3 + k * 0.6, 0], color: k % 2 ? PAL.ivory : PAL.coral, flat: false });
      B.cone(0.34, 0.3, 6, { pos: [0, h0 + 3.55, 0], color: PAL.tealDeep });
      G.ball(0.2, 0, { pos: [0, h0 + 3.2, 0], color: 0xffe2a0 });
      C.tris([0.1, h0 + 3.0, 0, 1.3, h0 + 2.8, 0.15, 0.1, h0 + 2.55, 0], { color: i % 3 ? PAL.canvas : PAL.teal });
      kit.tree(B, r * 0.45, isl.heightAt(r * 0.45, 0.4), 0.4, 0.9, { rng });
      kit.bush(B, -r * 0.4, isl.heightAt(-r * 0.4, -r * 0.3), -r * 0.3, 1);
    } else if (kind === 1) {
      kit.tree(B, 0, h0, 0, 1.5, { rng, leaf: PAL.teal, fruit: PAL.coral });
      kit.tree(B, r * 0.5, isl.heightAt(r * 0.5, r * 0.2), r * 0.2, 0.9, { rng });
      kit.rock(B, -r * 0.5, isl.heightAt(-r * 0.5, 0), 0, 1.2);
      kit.flowers(B, rng, 0, 0, r * 0.7, 10, isl.heightAt);
    } else {
      // a bench with a view and a cypress pair
      kit.cypress(B, -r * 0.3, isl.heightAt(-r * 0.3, -r * 0.3), -r * 0.3, 1.1);
      kit.cypress(B, r * 0.1, isl.heightAt(r * 0.1, -r * 0.5), -r * 0.5, 0.8);
      B.box(1.3, 0.1, 0.45, { pos: [0.4, h0 + 0.45, 0.6], color: PAL.wood });
      B.box(1.3, 0.4, 0.08, { pos: [0.4, h0 + 0.75, 0.38], color: PAL.wood });
      for (const sx of [-0.15, 0.95]) B.box(0.1, 0.45, 0.4, { pos: [sx, h0 + 0.22, 0.6], color: PAL.woodDark });
      kit.flowers(B, rng, 0, 0, r * 0.7, 8, isl.heightAt);
    }
    WB.append(B, { pos: [x, y, z] }); WG.append(G, { pos: [x, y, z] }); WC.append(C, { pos: [x, y, z] });
    isletInfo.push({ center: new THREE.Vector3(x, y, z), radius: r });
  });
  // loose boulders tumbling slowly in the gaps (static mesh, a hint of old sky-stone)
  for (let i = 0; i < 40; i++) {
    const a = rng() * 6.28, r = rng.range(30, 190);
    const x = CENTER.x + Math.cos(a) * r, z = CENTER.z + Math.sin(a) * r, y = rng.range(-30, 4);
    if (islandDefs.some((d) => Math.hypot(x - d.x, z - d.z) < d.radius + 4)) continue;
    const s = rng.range(0.6, 2.2);
    WB.ball(s, 0, { pos: [x, y, z], rot: [rng() * 6, rng() * 6, rng() * 6], scale: [1, rng.range(0.6, 1.1), rng.range(0.7, 1.2)], color: rng() < 0.3 ? PAL.rockDeep : PAL.rock, jitter: 0.14, colorFn: (px, py, pz, c, nx, ny) => { if (ny > 0.55) c.set(PAL.grass); } });
  }
  group.add(WB.build());
  group.add(WG.build(kit.materials.glow, { cast: false, receive: false }));
  group.add(WC.build(kit.materials.canvas));

  // ---- birds -------------------------------------------------------------
  const birdGeo = new THREE.BufferGeometry();
  birdGeo.setAttribute('position', new THREE.Float32BufferAttribute([
    // body sliver
    0, 0, 0.45, 0.09, 0, -0.3, -0.09, 0, -0.3,
    // wings (raised; instance Y-scale flips them to flap)
    0, 0, 0.2, -0.95, 0.42, -0.1, 0, 0, -0.22,
    0, 0, 0.2, 0, 0, -0.22, 0.95, 0.42, -0.1,
  ], 3));
  birdGeo.computeVertexNormals();
  const birdMat = new THREE.MeshStandardMaterial({ color: 0xfffaf0, roughness: 0.9, side: THREE.DoubleSide, emissive: 0xfff0dd, emissiveIntensity: 0.25 });
  const flocks = [
    { c: [0, 26, 0], r: 34, n: 7, sp: 0.22 }, { c: [100, 30, -30], r: 48, n: 8, sp: -0.17 },
    { c: [-40, 28, -100], r: 44, n: 7, sp: 0.19 }, { c: [40, 44, -52], r: 120, n: 9, sp: 0.07 },
  ];
  const birdCount = flocks.reduce((s, f) => s + f.n, 0);
  const birds = new THREE.InstancedMesh(birdGeo, birdMat, birdCount);
  birds.frustumCulled = false; birds.castShadow = false;
  group.add(birds);
  const birdSeeds = [];
  flocks.forEach((f, fi) => { for (let i = 0; i < f.n; i++) birdSeeds.push({ f, i, off: rng() * 6.28, dr: rng.range(-3, 3), dy: rng.range(-2, 2) }); });
  updaters.push((dt, t) => {
    birdSeeds.forEach((b, idx) => {
      const f = b.f;
      const a = t * f.sp + b.i * 0.11 * Math.sign(f.sp) + (b.i % 2 ? 0.04 : 0);
      const r = f.r + b.dr + (b.i % 2 ? b.i * 0.7 : -b.i * 0.7);
      const x = f.c[0] + Math.cos(a) * r, z = f.c[2] + Math.sin(a) * r;
      const y = f.c[1] + b.dy + Math.sin(t * 0.4 + b.off) * 2.5;
      dummy.position.set(x, y, z);
      // heading = tangent of the circle
      dummy.rotation.set(0, -a + (f.sp > 0 ? Math.PI : 0), Math.sin(t * 0.4 + b.off) * 0.2 * Math.sign(f.sp), 'YXZ');
      const flap = Math.sin(t * 7 + b.off * 3);
      dummy.scale.set(1.5, 1.5 * (0.15 + flap), 1.5);
      dummy.updateMatrix();
      birds.setMatrixAt(idx, dummy.matrix);
    });
    birds.instanceMatrix.needsUpdate = true;
  });

  // ---- hot-air balloons -----------------------------------------------
  const balloonDefs = [
    { a: PAL.coral, b: PAL.ivory, c: [40, 34, -52], rx: 150, rz: 115, sp: 0.021, ph: 0.3 },
    { a: PAL.teal, b: PAL.canvasLight, c: [30, 52, -60], rx: 95, rz: 140, sp: -0.027, ph: 2.2 },
    { a: PAL.canvas, b: PAL.coralDeep, c: [55, 22, -40], rx: 200, rz: 170, sp: 0.014, ph: 4.1 },
    { a: PAL.lilac, b: PAL.ivory, c: [20, 64, -80], rx: 120, rz: 90, sp: 0.03, ph: 5.3 },
  ];
  const balloons = balloonDefs.map((d, i) => {
    const S = new Builder();
    const col = new THREE.Color();
    S.ball(3, 2, {
      pos: [0, 6.2, 0], scale: [1, 1.12, 1], flat: false, color: d.a,
      colorFn: (x, y, z, c) => {
        const seg = Math.floor(((Math.atan2(z, x) + Math.PI) / (Math.PI * 2)) * 10);
        c.set(seg % 2 ? d.a : d.b);
        if (y > 8.9) c.set(d.a);
        if (y < 4.4 && y > 3.9) c.set(PAL.canvas);
      },
    });
    S.cyl(1.7, 0.75, 1.5, 10, { pos: [0, 3.2, 0], color: d.a, flat: false, open: true, colorFn: (x, y, z, c) => { const seg = Math.floor(((Math.atan2(z, x) + Math.PI) / (Math.PI * 2)) * 10); c.set(seg % 2 ? d.a : d.b); } });
    S.cyl(0.78, 0.78, 0.14, 10, { pos: [0, 2.42, 0], color: PAL.woodDark });
    S.box(1.15, 0.85, 1.15, { pos: [0, 0.42, 0], color: PAL.wood, jitter: 0.08 });
    S.box(1.27, 0.14, 1.27, { pos: [0, 0.85, 0], color: PAL.woodDark });
    for (const [x, z] of [[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55]]) S.cyl(0.025, 0.025, 1.65, 4, { pos: [x, 1.65, z], color: PAL.woodDark });
    // sandbags + bunting ring
    for (const [x, z] of [[-0.66, 0], [0.66, 0], [0, 0.66]]) S.ball(0.16, 0, { pos: [x, 0.5, z], scale: [1, 1.3, 1], color: PAL.ivoryShade });
    for (let k = 0; k < 12; k++) {
      const an = (k / 12) * Math.PI * 2, an2 = ((k + 0.5) / 12) * Math.PI * 2, r = 2.95;
      S.tris([Math.cos(an) * r, 5.6, Math.sin(an) * r, Math.cos(an + 0.5) * r, 5.6, Math.sin(an + 0.5) * r, Math.cos(an2 - 0.02) * (r + 0.1), 4.9, Math.sin(an2 - 0.02) * (r + 0.1)], { color: k % 2 ? d.b : PAL.canvas });
    }
    const mesh = S.build(kit.materials.canvas);
    mesh.castShadow = true;
    const g = new THREE.Group();
    g.add(mesh);
    // burner glow
    const glow = kit.halo(0xffb060, 2.2, 0.7);
    glow.position.y = 2.2;
    g.add(glow);
    group.add(g);
    return { g, d, glow };
  });
  updaters.push((dt, t) => {
    balloons.forEach(({ g, d, glow }, i) => {
      const a = t * d.sp + d.ph;
      g.position.set(d.c[0] + Math.cos(a) * d.rx, d.c[1] + Math.sin(t * 0.21 + i * 1.7) * 4, d.c[2] + Math.sin(a) * d.rz);
      g.rotation.y = t * 0.05 + i;
      g.rotation.z = Math.sin(t * 0.5 + i) * 0.03;
      glow.material.opacity = 0.35 + 0.35 * Math.max(0, Math.sin(t * 1.3 + i * 2.1));
    });
  });

  return {
    group,
    islets: isletInfo,
    balloons: balloons.map((b) => b.g),
    update(dt, t) { for (const u of updaters) u(dt, t); },
  };
}
