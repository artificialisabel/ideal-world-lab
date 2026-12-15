// The Cloudtop Teahouse — a secret sixth isle high above Starfall Observatory.
// Not on the atlas. A round pavilion, a moon gate, a bent pine, and a pot that is always on.
import { PAL, makeRng } from '../kit.js';
import { addLandingPad } from '../pad.js';

export const TEAHOUSE = { id: 'teahouse', name: 'Cloudtop Teahouse', x: 122, topY: 62, z: 58, radius: 7.5 };

export function buildTeahouse(kit, def = TEAHOUSE) {
  const { THREE, Builder } = kit;
  const group = new THREE.Group();
  const rng = makeRng(606);
  const B = new Builder(), C = new Builder(), G = new Builder();
  const POND = { x: -3.2, z: 2.6, r: 1.7 };
  const isl = kit.island(B, {
    radius: def.radius, seed: 61, depth: 13, hills: 0.35, lobes: 0.1, rings: 7, segments: 26, underRings: 6, shards: 3,
    heightFn: (x, z, h) => { const d = Math.hypot(x - POND.x, z - POND.z); return h + 0.1 - (d < POND.r + 1 ? 0.6 * Math.max(0, 1 - d / (POND.r + 1)) : 0); },
    grassFn: (x, y, z, c) => { if (Math.abs(x - z * 0.15) < 0.7 && z > 0.5) c.lerp(new THREE.Color(PAL.sand), 0.8); },
  });
  const heightAt = isl.heightAt;

  // pavilion
  const PV = { x: 1.2, z: -1.4 };
  const py = heightAt(PV.x, PV.z);
  B.push({ pos: [PV.x, py, PV.z] });
  B.cyl(2.9, 3.0, 0.5, 12, { pos: [0, 0.25, 0], colorFn: (x, y, z, c, nx, ny) => { c.set(ny > 0.5 ? 0xc4905f : PAL.woodDark); }, jitter: 0.05 });
  B.cyl(1.2, 1.3, 0.2, 8, { pos: [0, 0.1, 3.3], color: PAL.stone });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    B.cyl(0.11, 0.13, 2.7, 6, { pos: [Math.cos(a) * 2.45, 1.85, Math.sin(a) * 2.45], color: PAL.coralDeep, flat: false });
    // low rail, except at the entrance (+Z)
    const a2 = ((i + 1) / 6) * Math.PI * 2 + Math.PI / 6;
    const mx = (Math.cos(a) + Math.cos(a2)) * 1.225, mz = (Math.sin(a) + Math.sin(a2)) * 1.225;
    if (mz < 1.6) B.box(2.45, 0.08, 0.08, { pos: [mx, 1.05, mz], rot: [0, -Math.atan2(Math.sin(a2) - Math.sin(a), Math.cos(a2) - Math.cos(a)), 0], color: PAL.woodDark });
  }
  // two-tier roof with upturned eaves
  B.cyl(1.5, 3.7, 0.9, 12, { pos: [0, 3.55, 0], color: PAL.tealDeep, flat: false, jitter: 0.04 });
  B.cyl(3.75, 3.6, 0.12, 12, { pos: [0, 3.08, 0], color: PAL.coral });
  B.cyl(0.25, 1.7, 1.0, 12, { pos: [0, 4.45, 0], color: PAL.teal, flat: false });
  B.ball(0.24, 1, { pos: [0, 5.1, 0], color: PAL.canvas });
  // table, pot, cups, cushions
  B.cyl(0.85, 0.85, 0.1, 10, { pos: [0, 1.09, 0], color: PAL.wood });
  B.cyl(0.14, 0.2, 0.6, 6, { pos: [0, 0.78, 0], color: PAL.woodDark });
  B.ball(0.22, 1, { pos: [0, 1.34, 0], scale: [1, 0.85, 1], color: PAL.coral, flat: false });
  B.cyl(0.03, 0.05, 0.25, 5, { pos: [0.26, 1.38, 0], rot: [0, 0, -0.9], color: PAL.coral });
  B.torus(0.12, 0.025, 4, 8, { pos: [-0.24, 1.36, 0], color: PAL.coralDeep });
  B.ball(0.05, 0, { pos: [0, 1.56, 0], color: PAL.canvas });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.5;
    B.cyl(0.07, 0.05, 0.09, 6, { pos: [Math.cos(a) * 0.55, 1.19, Math.sin(a) * 0.55], color: PAL.ivory });
    B.ball(0.38, 1, { pos: [Math.cos(a) * 1.55, 0.62, Math.sin(a) * 1.55], scale: [1, 0.35, 1], color: [PAL.coral, PAL.canvas, PAL.teal, PAL.lilac][i], flat: false });
  }
  kit.cat(B, 1.55 * Math.cos(0.5), 0.76, 1.55 * Math.sin(0.5), 2.2, 0xfff3dc); // asleep on the coral cushion
  // paper lanterns under the eaves
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    B.cyl(0.012, 0.012, 0.5, 3, { pos: [Math.cos(a) * 3.2, 2.85, Math.sin(a) * 3.2], color: PAL.woodDark });
    G.base = B.base; G.ball(0.2, 1, { pos: [Math.cos(a) * 3.2, 2.5, Math.sin(a) * 3.2], scale: [1, 1.25, 1], color: i % 2 ? 0xffd9a0 : 0xffb38a }); G.base = null;
  }
  B.pop();

  // moon gate on the path
  B.torus(1.5, 0.2, 6, 20, { pos: [0.5, heightAt(0.5, 4.6) + 1.45, 4.6], color: PAL.ivory, flat: false });
  B.box(0.9, 0.3, 0.6, { pos: [-1.05, heightAt(0.5, 4.6) + 0.1, 4.6], color: PAL.stone });
  B.box(0.9, 0.3, 0.6, { pos: [2.05, heightAt(0.5, 4.6) + 0.1, 4.6], color: PAL.stone });
  // stepping stones
  for (let i = 0; i < 4; i++) B.cyl(0.4, 0.45, 0.1, 7, { pos: [0.6 + Math.sin(i) * 0.25, heightAt(0.6, 2.4 + i * 0.75) + 0.04, 2.2 + i * 0.75], color: PAL.stone, jitter: 0.08 });
  // bent pine
  {
    const x = -4.4, z = -2.2, y = heightAt(x, z);
    B.cyl(0.16, 0.26, 2.0, 6, { pos: [x, y + 0.95, z], rot: [0, 0, 0.25], color: PAL.woodDark });
    B.cyl(0.11, 0.16, 1.7, 6, { pos: [x - 0.75, y + 2.4, z], rot: [0, 0, 0.85], color: PAL.woodDark });
    for (const [ox, oy, s] of [[-1.5, 3.0, 1.0], [-0.4, 2.4, 0.7], [-2.2, 2.6, 0.75], [0.2, 1.9, 0.5]]) B.ball(s, 1, { pos: [x + ox, y + oy, z + (oy - 2.5) * 0.3], scale: [1.25, 0.5, 1.1], color: PAL.tealDeep, jitter: 0.12 });
  }
  kit.cypress(B, 4.6, heightAt(4.6, 1.5), 1.5, 0.9);
  kit.bush(B, -1.8, heightAt(-1.8, 5), 5, 0.8, PAL.grassDeep);
  kit.rock(B, -4.9, heightAt(-4.9, 1.4), 1.4, 1.1); kit.rock(B, -2.0, heightAt(-2, 4.2), 4.2, 0.7, PAL.stoneDark);
  kit.flowers(B, rng, 2.5, 3.5, 2.2, 14, heightAt, [PAL.coralSoft, PAL.ivory, PAL.lilac]);
  kit.flowers(B, rng, -3, -4, 2, 10, heightAt, [PAL.coralSoft, PAL.ivory]);
  // stone lantern by the pond
  {
    const x = -1.4, z = 1.4, y = heightAt(x, z);
    B.cyl(0.14, 0.2, 0.7, 6, { pos: [x, y + 0.35, z], color: PAL.stoneDark });
    B.box(0.5, 0.1, 0.5, { pos: [x, y + 0.75, z], color: PAL.stone });
    B.cone(0.42, 0.3, 4, { pos: [x, y + 1.25, z], rot: [0, Math.PI / 4, 0], color: PAL.stoneDark });
    G.ball(0.16, 0, { pos: [x, y + 0.96, z], color: 0xffe2a0 });
  }
  const pond = new THREE.Mesh(new THREE.CircleGeometry(POND.r + 0.3, 14), kit.materials.water);
  pond.rotation.x = -Math.PI / 2; pond.position.set(POND.x, heightAt(POND.x, POND.z) + 0.32, POND.z);
  group.add(pond);
  // a line of prayer-flag bunting from the roof to the pine
  kit.bunting(C, [PV.x - 2.6, py + 3.1, PV.z - 0.6], [-5.6, heightAt(-5.6, -2.2) + 3.1, -2.2], { sag: 0.5, colors: [PAL.coral, PAL.canvas, PAL.teal, PAL.ivory, PAL.lilac] });

  // the cloud chimes: eight brass tubes in a frame, tuned so that no two of them can quarrel
  const CH = { x: 3.75, z: 3.7, ry: -0.18, n: 8, gap: 0.33, top: 2.15 };
  const chy = heightAt(CH.x, CH.z) - 0.05, chW = (CH.n + 0.6) * CH.gap;
  B.push({ pos: [CH.x, chy, CH.z], rot: [0, CH.ry, 0] });
  for (const s of [-1, 1]) {
    B.cyl(0.07, 0.09, 2.4, 6, { pos: [s * chW / 2, 1.2, 0], color: PAL.coralDeep });
    B.box(0.14, 0.1, 0.7, { pos: [s * chW / 2, 0.08, 0], color: PAL.coralDeep });
  }
  B.box(chW + 0.7, 0.12, 0.14, { pos: [0, CH.top + 0.2, 0], color: PAL.coralDeep }); B.box(chW + 1.0, 0.1, 0.18, { pos: [0, CH.top + 0.42, 0], color: PAL.coral });
  for (const s of [-1, 1]) B.box(0.34, 0.1, 0.18, { pos: [s * (chW / 2 + 0.6), CH.top + 0.48, 0], rot: [0, 0, s * 0.4], color: PAL.coral });
  for (let i = 0; i < CH.n; i++) B.cyl(0.01, 0.01, 0.2, 3, { pos: [(i - (CH.n - 1) / 2) * CH.gap, CH.top + 0.08, 0], color: PAL.woodDark });
  B.cyl(0.03, 0.03, 0.6, 5, { pos: [chW / 2 + 0.16, 1.1, 0.12], rot: [0.15, 0, 0], color: PAL.wood }); B.ball(0.08, 1, { pos: [chW / 2 + 0.16, 0.8, 0.07], color: PAL.canvasLight, flat: false });
  B.pop();
  const tubeGeo = (() => { const T = new Builder(); T.cyl(0.075, 0.075, 1, 10, { pos: [0, -0.5, 0], flat: false, color: 0xffffff }); T.cyl(0.085, 0.085, 0.03, 10, { pos: [0, -0.06, 0], flat: false, color: 0xd0d0d0 }); return T.geometry(); })();
  const tubes = new THREE.InstancedMesh(tubeGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0.25 }), CH.n);
  tubes.castShadow = true; tubes.frustumCulled = false; tubes.position.set(CH.x, chy + CH.top, CH.z); tubes.rotation.y = CH.ry;
  group.add(tubes);
  const brass = new THREE.Color(PAL.gold), hot = new THREE.Color(0xfff3c4), mix = new THREE.Color();
  const NOTES = [60, 62, 64, 67, 69, 72, 74, 76]; // a major pentatonic, so every order is a tune
  const ringing = NOTES.map(() => 0);
  const chimes = NOTES.map((note, i) => {
    const len = 1.5 - i * 0.12, off = (i - (CH.n - 1) / 2) * CH.gap;
    return { note, freq: 440 * 2 ** ((note - 69) / 12), len, off, local: new THREE.Vector3(CH.x + off * Math.cos(CH.ry), chy + CH.top - len * 0.6, CH.z - off * Math.sin(CH.ry)), strike() { ringing[i] = 1; } };
  });
  NOTES.forEach((_, i) => tubes.setColorAt(i, brass));

  // after dark the moon gate is a moon: the ring warms up, and a thin light stands in it like a film of soap
  const moon = new THREE.Group(); moon.position.set(0.5, heightAt(0.5, 4.6) + 1.45, 4.6); moon.visible = false; group.add(moon);
  const moonRing = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.225, 8, 40), new THREE.MeshBasicMaterial({ color: 0xfff0c8, transparent: true, opacity: 0, toneMapped: false }));
  const moonGlow = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.62, 14, 48), kit.haloMaterial(0xffd590, 0));
  const moonFilm = new THREE.Mesh(new THREE.CircleGeometry(1.36, 40), new THREE.MeshBasicMaterial({ color: 0xffe2b0, transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  moon.add(moonRing, moonGlow, moonFilm);

  // a jetty after all, for those who find the place: it comes in through the moon gate
  const landingPad = addLandingPad(kit, group, { edgeAt: isl.edgeAt, heightAt, angle: 1.5, radius: 3.4, inland: 1.5, ferry: false });
  // floor of the pavilion and its step, for walkers
  const walkHeight = (x, z) => {
    const r = Math.hypot(x - PV.x, z - PV.z);
    if (r < 2.95) return py + 0.5;
    if (Math.hypot(x - PV.x, z - PV.z - 3.3) < 1.25) return py + 0.2;
    return heightAt(x, z);
  };

  group.add(B.build());
  group.add(C.build(kit.materials.canvas));
  group.add(G.build(kit.materials.glow, { cast: false, receive: false }));
  const halo = kit.halo(0xffc878, 9, 0.5);
  halo.position.set(PV.x, py + 2.4, PV.z);
  group.add(halo);

  // steam from the pot
  const steamGeo = new THREE.IcosahedronGeometry(0.12, 0);
  const steam = new THREE.InstancedMesh(steamGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 }), 4);
  steam.frustumCulled = false; steam.castShadow = false;
  group.add(steam);
  const dummy = new THREE.Object3D();

  return {
    group, heightAt: walkHeight, edgeAt: isl.edgeAt, landingPad, chimes, seat: { at: [PV.x + Math.cos(2.071) * 1.55, PV.z + Math.sin(2.071) * 1.55], top: 0.25, face: [PV.x, PV.z], from: [PV.x + Math.cos(2.3) * 2.15, PV.z + Math.sin(2.3) * 2.15] }, chimesStand: [CH.x + Math.sin(CH.ry) * 1.1, CH.z + Math.cos(CH.ry) * 1.1],
    hostSpot: [PV.x - 1.5, PV.z - 0.9, py + 0.5],
    update(dt, t) {
      landingPad.update(dt, t);
      const nk = kit.night.level; moon.visible = nk > 0.02;
      if (moon.visible) { moonRing.material.opacity = nk; moonGlow.material.opacity = nk * (0.6 + 0.08 * Math.sin(t * 0.9)); moonFilm.material.opacity = nk * (0.1 + 0.03 * Math.sin(t * 0.7)); }
      for (let i = 0; i < CH.n; i++) {
        ringing[i] = Math.max(0, ringing[i] - dt * 0.45);
        const k = ringing[i] * ringing[i];
        dummy.position.set(chimes[i].off, 0, 0);
        dummy.rotation.set(Math.sin(t * 1.1 + i * 0.7) * 0.025 + Math.sin(t * 16 + i) * 0.16 * k, 0, Math.sin(t * 0.8 + i) * 0.015);
        dummy.scale.set(1, chimes[i].len, 1); dummy.updateMatrix();
        tubes.setMatrixAt(i, dummy.matrix); tubes.setColorAt(i, mix.copy(brass).lerp(hot, k));
      }
      tubes.instanceMatrix.needsUpdate = true; tubes.instanceColor.needsUpdate = true;
      dummy.rotation.set(0, 0, 0);
      halo.material.opacity = 0.42 + 0.1 * Math.sin(t * 1.3);
      for (let i = 0; i < 4; i++) {
        const u = (t * 0.3 + i / 4) % 1;
        dummy.position.set(PV.x + 0.3 + Math.sin(t + i * 2) * 0.08 * u, py + 1.54 + u * 1.1, PV.z + Math.cos(t * 0.8 + i) * 0.06);
        dummy.scale.setScalar(Math.max(0.001, Math.sin(u * Math.PI) * (0.6 + u)));
        dummy.updateMatrix();
        steam.setMatrixAt(i, dummy.matrix);
      }
      steam.instanceMatrix.needsUpdate = true;
    },
  };
}
