// The sky whale: old, gentle, enormous, and in no hurry. She swims a wide slow circle
// round the archipelago with a small garden on her back. When the harbour band plays after dark she leaves
// her circle, comes down to the Harbor and goes slowly round the music until it stops.
import { PAL, makeRng } from './kit.js';

export function createWhale(kit, { center = [40, -52], radius = 168, height = 38, speed = 0.011, music = () => 0, harbour = { x: 0, z: 0, r: 56, y: 14, hop: [[50, 18]] }, avoid = [] } = {}) {
  const { THREE, Builder } = kit;
  const group = new THREE.Group();
  group.name = 'fable-sky-whale';
  const rig = new THREE.Group();
  group.add(rig);
  const top = new THREE.Color(0x3f8794), topDeep = new THREE.Color(0x2c6676), belly = new THREE.Color(PAL.ivory), groove = new THREE.Color(PAL.ivoryShade);

  const B = new Builder(), G = new Builder();
  const skin = (x, y, z, c) => {
    if (y < -0.55) { c.copy(Math.floor((x + 20) * 1.5) % 2 && z > -1 ? groove : belly); }
    else { c.copy(top).lerp(topDeep, Math.max(0, Math.min(1, y / 2.8))); if (y < -0.1) c.lerp(belly, 0.45); }
  };
  B.ball(1, 3, { scale: [3.4, 2.8, 9.5], flat: false, colorFn: skin });
  // brow + eyes + a contented mouth line
  for (const s of [-1, 1]) {
    B.ball(0.28, 1, { pos: [s * 2.62, 0.1, 5.7], color: 0x1c1a22, flat: false });
    B.ball(0.09, 0, { pos: [s * 2.78, 0.22, 5.85], color: 0xffffff });
    B.box(0.12, 0.12, 3.6, { pos: [s * 2.75, -0.85, 6.2], rot: [0, s * -0.42, 0], color: 0x2a5560 });
  }
  // barnacle-stones and a little garden on her back
  const rng = makeRng(321);
  B.ball(1, 1, { pos: [0, 2.45, 0.2], scale: [2.3, 0.5, 3.6], color: PAL.grass, jitter: 0.1 });
  kit.tree(B, -0.7, 2.75, 1.6, 0.8, { rng, leaf: PAL.teal });
  kit.tree(B, 0.9, 2.75, -1.6, 0.65, { rng, fruit: PAL.coral });
  kit.house(B, 0.3, 2.8, -0.1, { w: 1.5, d: 1.3, h: 1.1, roof: PAL.coral, rotY: 0.2, chimney: false });
  kit.flowers(B, rng, 0, 0.6, 1.6, 10, () => 2.85);
  B.cyl(0.05, 0.06, 1.3, 5, { pos: [-1.2, 3.4, -1.4], color: PAL.woodDark });
  G.ball(0.16, 0, { pos: [-1.2, 4.1, -1.4], color: 0xffe2a0 });
  for (let i = 0; i < 9; i++) { const a = rng() * 6.28; B.ball(rng.range(0.15, 0.3), 0, { pos: [Math.cos(a) * 3.0, rng.range(0.2, 1.4), rng.range(-6, 4)], color: PAL.stone }); }
  // freckles along her sides, in lamp-glass colour: cream by day, alight after dark
  for (const s of [-1, 1]) for (let i = 0; i < 17; i++) {
    const z = 5.0 - i * 0.78 + rng.range(-0.2, 0.2), w = Math.sqrt(Math.max(0, 1 - (z / 9.5) ** 2)), a = 0.16 + 0.3 * Math.sin(i * 1.9) + rng.range(-0.1, 0.1);
    B.ball(rng.range(0.07, 0.17), 1, { pos: [s * Math.cos(a) * 3.4 * w, Math.sin(a) * 2.8 * w, z], color: 0xffe9b8, flat: false });
  }
  // blowhole rim
  B.torus(0.35, 0.1, 4, 8, { pos: [0, 2.62, 4.6], rot: [Math.PI / 2, 0, 0], color: 0x2a5560 });
  rig.add(B.build());
  rig.add(G.build(kit.materials.glow, { cast: false, receive: false }));
  const lamp = kit.halo(0xffc878, 4, 0.6); lamp.position.set(-1.2, 4.1, -1.4); rig.add(lamp);

  // fins
  const fins = [];
  for (const s of [-1, 1]) {
    const g = new THREE.Group();
    g.position.set(s * 2.9, -1.2, 3.2);
    const F = new Builder();
    F.ball(1, 1, { pos: [s * 2.4, 0, -0.6], scale: [2.7, 0.22, 1.25], rot: [0, s * 0.35, 0], colorFn: (x, y, z, c) => { c.copy(y > 0 ? top : belly); }, flat: false });
    g.add(F.build());
    rig.add(g); fins.push({ g, s });
  }
  // tail
  const tail = new THREE.Group();
  tail.position.set(0, 0.1, -8.2);
  {
    const T = new Builder();
    T.cyl(1.9, 0.55, 6, 10, { pos: [0, 0, -2.6], rot: [Math.PI / 2, 0, 0], flat: false, colorFn: (x, y, z, c) => { c.copy(y > -0.3 ? top : belly); } });
    for (const s of [-1, 1]) T.ball(1, 1, { pos: [s * 1.9, 0, -6.1], scale: [2.3, 0.2, 1.25], rot: [0, s * -0.5, 0], colorFn: (x, y, z, c) => { c.copy(y > 0 ? topDeep : belly); }, flat: false });
    tail.add(T.build());
  }
  rig.add(tail);

  // spout: a few puffs rising from the blowhole now and then
  const puffGeo = new THREE.IcosahedronGeometry(0.5, 0);
  const puffs = new THREE.InstancedMesh(puffGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff3e6, emissiveIntensity: 0.3, roughness: 1, flatShading: true }), 6);
  puffs.frustumCulled = false; puffs.castShadow = false;
  rig.add(puffs);
  const dummy = new THREE.Object3D();

  rig.scale.setScalar(0.9);
  const [cx, cz] = center;
  // She steers: towards a point a little further round whichever ring she is on, at her own pace.
  const P = group.position, goal = new THREE.Vector3();
  let heading = 0, v = radius * speed, age = 0, near = 0;
  P.set(cx + Math.cos(2.2) * radius, height, cz + Math.sin(2.2) * radius); heading = Math.atan2(-Math.sin(2.2), Math.cos(2.2));
  function swim(dt, t) {
    age += dt;
    const on = music() > 0.5, ox = on ? harbour.x : cx, oz = on ? harbour.z : cz, R = on ? harbour.r : radius;
    if (on && age < 5) { P.set(ox + Math.cos(-2.75) * R, harbour.y, oz + Math.sin(-2.75) * R); heading = Math.atan2(-Math.sin(-2.75), Math.cos(-2.75)); age = 5; } // already there when the visitor arrives
    const d = Math.hypot(P.x - ox, P.z - oz), off = Math.abs(d - R), a = Math.atan2(P.z - oz, P.x - ox) + Math.max(0.12, 14 / R);
    goal.set(ox + Math.cos(a) * R, 0, oz + Math.sin(a) * R);
    let gx = goal.x - P.x, gz = goal.z - P.z; const l = Math.hypot(gx, gz) || 1; gx /= l; gz /= l;
    let lift = off > 22 ? 44 : on ? harbour.y + Math.sin(t * 0.21) * 2 : height + Math.sin(t * 0.13) * 5; // over the treetops on the way
    if (on) for (const [x, z] of harbour.hop) lift += 10 * Math.max(0, Math.min(1, 1.6 - Math.hypot(P.x - x, P.z - z) / 18)); // up and over the islet
    for (const q of avoid) { // and well clear of anything taller
      const x = P.x - q.x, z = P.z - q.z, e = Math.hypot(x, z), k = Math.max(0, 1 - (e - q.r) / 26);
      if (k > 0 && Math.abs(q.y - P.y) < 24) { gx += (x / e) * k * 2.2; gz += (z / e) * k * 2.2; }
    }
    let turn = Math.atan2(gx, gz) - heading; turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    heading += Math.max(-0.22, Math.min(0.22, turn * 0.8)) * dt;
    v += ((off > 22 ? 6.5 : on ? 1.5 : radius * speed) - v) * Math.min(1, dt * 0.35);
    P.x += Math.sin(heading) * v * dt; P.z += Math.cos(heading) * v * dt;
    P.y += Math.max(-2.2 * dt, Math.min(2.2 * dt, (lift - P.y) * dt * 0.5));
    near += ((on && off < 12 ? 1 : 0) - near) * Math.min(1, dt * 0.4);
    group.rotation.y = heading;
  }
  return {
    group,
    position: group.position,
    /** 0..1: at the Harbor, listening to the band. */
    get listening() { return near; },
    update(dt, t) {
      if (dt > 0) swim(Math.min(dt, 0.25), t);
      rig.rotation.x = Math.sin(t * 0.13 + 1.2) * 0.05;
      rig.rotation.z = Math.sin(t * 0.21) * 0.04 + near * Math.sin(t * 0.55) * 0.09; // swaying, if you watch
      tail.rotation.x = Math.sin(t * 0.9) * 0.28;
      for (const f of fins) f.g.rotation.z = f.s * (0.15 + Math.sin(t * 0.9 + 1) * 0.22);
      lamp.material.opacity = 0.5 + 0.15 * Math.sin(t * 1.4);
      const cyc = (t % 14) / 14; // one breath every fourteen seconds
      for (let i = 0; i < 6; i++) {
        const u = cyc * 3.2 - i * 0.12;
        const on = u > 0 && u < 1;
        dummy.position.set(Math.sin(i * 2.4) * 0.5 * u, 3 + u * 5.5, 4.6 - u * 1.5 + Math.cos(i * 1.7) * 0.4 * u);
        dummy.scale.setScalar(on ? Math.sin(u * Math.PI) * (0.6 + i * 0.12) : 0.0001);
        dummy.updateMatrix();
        puffs.setMatrixAt(i, dummy.matrix);
      }
      puffs.instanceMatrix.needsUpdate = true;
    },
  };
}
