// What people (and paws) do with snow: one snowman per island, built a ball at a time while you watch, and footprints.
import { PAL } from './kit.js';

const COAL = 0x2a2226, WOOD = 0x6b4a33, SNOW = 0xeef4fc;
// at [x, z] island-local. `dress(b)` adds what each island had lying about; +Z is the way they face, the hat sits at y 1.52.
export const SNOWFOLK = [
  { id: 'captain', island: 'haven', name: 'The Captain', at: [6.5, 2.0], face: [12.7, 12.7], scarf: PAL.coral, dress(b) {
    b.cyl(0.2, 0.17, 0.1, 10, { pos: [0, 1.52, -0.02], color: 0x35506a }); b.cyl(0.25, 0.22, 0.1, 10, { pos: [0, 1.61, -0.02], color: PAL.ivory });
    b.box(0.26, 0.025, 0.14, { pos: [0, 1.48, 0.2], rot: [0.25, 0, 0], color: COAL }); b.octa(0.045, { pos: [0, 1.56, 0.19], color: PAL.gold });
    b.cyl(0.035, 0.035, 0.3, 7, { pos: [0.5, 1.28, 0.34], rot: [1.35, 0, 0], color: PAL.gold }); b.cyl(0.05, 0.05, 0.16, 7, { pos: [0.5, 1.31, 0.52], rot: [1.35, 0, 0], color: PAL.coralDeep });
  } },
  { id: 'windfall', island: 'orchard', name: 'Old Windfall', at: [11, 3], face: [17, 4.5], scarf: PAL.teal, buttons: PAL.coral, dress(b) {
    b.cyl(0.15, 0.24, 0.2, 10, { pos: [0, 1.58, -0.02], color: 0xb98455 }); b.torus(0.235, 0.025, 4, 12, { pos: [0, 1.49, -0.02], rot: [Math.PI / 2, 0, 0], color: WOOD });
    b.ball(0.07, 1, { pos: [0.05, 1.73, 0], color: PAL.coral, flat: false }); b.octa(0.06, { pos: [-0.06, 1.72, 0.03], scale: [1.4, 0.5, 0.8], color: PAL.grass });
    b.cyl(0.17, 0.13, 0.18, 9, { pos: [0.42, 0.1, 0.42], color: 0xb98455 }); for (let i = 0; i < 5; i++) b.ball(0.07, 1, { pos: [0.42 + Math.cos(i * 1.3) * 0.08, 0.21 + (i === 4 ? 0.05 : 0), 0.42 + Math.sin(i * 1.3) * 0.08], color: i % 2 ? PAL.coral : PAL.canvas, flat: false });
  } },
  { id: 'reader', island: 'archive', name: 'The Slow Reader', at: [2.5, 20], face: [-3.2, 17.5], scarf: PAL.lilac, dress(b) {
    for (const s of [-1, 1]) { b.torus(0.065, 0.013, 4, 12, { pos: [s * 0.085, 1.37, 0.215], color: PAL.gold }); b.box(0.24, 0.02, 0.3, { pos: [s * 0.11, 0.93, 0.5], rot: [0.5, 0, s * 0.22], color: PAL.ivory }); b.box(0.25, 0.02, 0.32, { pos: [s * 0.115, 0.915, 0.5], rot: [0.5, 0, s * 0.22], color: PAL.coral }); }
    b.box(0.3, 0.06, 0.22, { pos: [0, 1.53, -0.02], rot: [0, 0.3, 0], color: PAL.teal }); b.box(0.26, 0.05, 0.2, { pos: [0.02, 1.585, -0.02], rot: [0, -0.2, 0], color: PAL.canvas });
  } },
  { id: 'cousin', island: 'mill', name: 'The Miller\'s Cousin', at: [-18.5, 12], face: [-15.3, 7.9], scarf: PAL.canvas, dress(b) {
    b.cyl(0.13, 0.2, 0.16, 8, { pos: [0, 1.56, -0.02], color: PAL.ivory }); b.ball(0.17, 1, { pos: [0.05, 1.68, -0.04], scale: [1.1, 0.6, 1.05], color: PAL.ivory });
    b.cyl(0.018, 0.018, 0.8, 5, { pos: [0.56, 1.35, 0.1], color: WOOD });
  } },
  { id: 'assistant', island: 'observatory', name: 'The Night Assistant', at: [-12, 5], face: [-11.4, -0.4], up: 0.5, scarf: PAL.berry, buttons: PAL.gold, dress(b) {
    b.cone(0.22, 0.5, 9, { pos: [0, 1.7, -0.03], rot: [-0.12, 0, 0], color: 0x4a4f86 }); for (const [x, y, z] of [[0.08, 1.62, 0.14], [-0.09, 1.74, 0.1], [0.02, 1.86, 0.07]]) b.octa(0.035, { pos: [x, y, z], color: PAL.gold });
    b.cyl(0.05, 0.035, 0.36, 8, { pos: [0.09, 1.42, 0.38], rot: [Math.PI / 2 - 0.1, 0, 0], color: PAL.teal }); b.cyl(0.058, 0.058, 0.05, 8, { pos: [0.09, 1.44, 0.55], rot: [Math.PI / 2 - 0.1, 0, 0], color: PAL.gold });
  } },
  { id: 'guest', island: 'teahouse', name: 'The Third Guest', at: [-5.4, 3.9], face: [0.4, 5.2], size: 0.72, scarf: PAL.coralSoft, dress(b) {
    b.cone(0.34, 0.18, 10, { pos: [0, 1.56, -0.02], color: PAL.canvasLight }); b.cyl(0.075, 0.05, 0.1, 8, { pos: [0.5, 1.2, 0.2], color: PAL.coral }); b.cyl(0.06, 0.06, 0.01, 8, { pos: [0.5, 1.25, 0.2], color: 0x8a5a34 });
  } },
];

// The seventh lives on the visitor's own island, on the empty plot nearest the jetty.
const MAYOR = { id: 'mayor', island: 'pocket', name: 'The Mayor', at: [0, 0], face: [0, 1], size: 0.95, scarf: PAL.tealDeep, buttons: PAL.gold, dress(b) {
  b.cyl(0.17, 0.17, 0.3, 12, { pos: [0, 1.66, -0.02], color: 0x2f2a3a }); b.cyl(0.29, 0.29, 0.025, 12, { pos: [0, 1.51, -0.02], color: 0x2f2a3a }); b.cyl(0.175, 0.175, 0.06, 12, { pos: [0, 1.56, -0.02], color: PAL.coral });
  for (let i = -3; i <= 3; i++) b.ball(0.034, 1, { pos: [i * 0.062, 0.9 + i * i * 0.014, 0.335 - i * i * 0.008], color: PAL.gold }); b.cyl(0.07, 0.07, 0.025, 10, { pos: [0, 0.85, 0.35], rot: [Math.PI / 2, 0, 0], color: PAL.gold });
} };

export function createWinter(kit, isles) {
  const { THREE, Builder, snow } = kit;
  const group = new THREE.Group(); group.name = 'fable-winter'; group.visible = false;
  const paint = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide });
  const part = (parent, fn) => { const b = new Builder(); fn(b); const m = new THREE.Mesh(b.geometry(), paint); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  const ease = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };

  const make = (d) => {
    const isle = isles.find((i) => i.id === d.island) || { center: new THREE.Vector3(), heightAt: () => -900 }, g = new THREE.Group(), c = isle.center;
    const x = c.x + d.at[0], z = c.z + d.at[1];
    g.position.set(x, isle.heightAt(x, z) - 0.06, z); g.rotation.y = Math.atan2(d.face[0] - d.at[0], d.face[1] - d.at[1]); g.scale.setScalar((d.size || 1) * 1.1);
    group.add(g);
    const ball = (r, y) => { const m = part(g, (b) => b.ball(r, 2, { color: SNOW, flat: false, scale: [1, 0.92, 1], jitter: 0.02 })); m.userData.y = y; return m; };
    const low = ball(0.46, 0.38), mid = ball(0.34, 0.95), head = new THREE.Group(); head.userData.y = 1.36; g.add(head);
    part(head, (b) => {
      b.ball(0.235, 2, { color: SNOW, flat: false });
      for (const s of [-1, 1]) b.ball(0.032, 1, { pos: [s * 0.085, 0.045, 0.213], color: COAL });
      for (let i = -2; i <= 2; i++) b.ball(0.016, 0, { pos: [i * 0.042, -0.09 + i * i * 0.011, 0.215 - i * i * 0.006], color: COAL });
      b.cone(0.038, 0.24, 6, { pos: [0, -0.01, 0.32], rot: [Math.PI / 2, 0, 0], color: 0xf08a3c });
    });
    const coat = part(g, (b) => { // scarf, arms and buttons
      b.torus(0.215, 0.06, 6, 14, { pos: [0, 1.16, 0], rot: [Math.PI / 2, 0, 0], color: d.scarf, flat: false }); b.box(0.12, 0.36, 0.04, { pos: [0.13, 0.98, 0.31], rot: [-0.12, 0, 0.1], color: d.scarf }); b.box(0.12, 0.05, 0.045, { pos: [0.147, 0.83, 0.33], rot: [-0.12, 0, 0.1], color: PAL.ivory });
      for (const s of [-1, 1]) { b.cyl(0.018, 0.026, 0.46, 5, { pos: [s * 0.45, 1.1, 0.1], rot: [0.35, 0, s * -0.95], color: WOOD }); b.cyl(0.01, 0.014, 0.16, 4, { pos: [s * 0.6, 1.25, 0.14], rot: [0.3, 0, s * -0.2], color: WOOD }); }
      for (let i = 0; i < 3; i++) b.ball(0.034, 1, { pos: [0, 1.06 - i * 0.13, 0.325 + (i === 1 ? 0.018 : 0)], color: d.buttons || COAL });
    });
    const hat = new THREE.Group(); g.add(hat);
    part(hat, d.dress);
    if (d.up) { head.rotation.x = -d.up * 0.4; }
    let wheel = null;
    if (d.id === 'cousin') { wheel = part(hat, (b) => { for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, q = a + 0.7; b.tris([0, 0, 0, Math.cos(a) * 0.24, Math.sin(a) * 0.24, 0.03, Math.cos(q) * 0.15, Math.sin(q) * 0.15, 0.06], { color: i % 2 ? PAL.coral : PAL.ivory }); } b.ball(0.03, 0, { pos: [0, 0, 0.03], color: PAL.gold }); }); wheel.position.set(0.56, 1.72, 0.14); }
    return { id: d.id, island: d.island, name: d.name, position: new THREE.Vector3(x, g.position.y, z), made: 0, g, low, mid, head, coat, hat, wheel, ph: d.at[0] };
  };
  const snowfolk = SNOWFOLK.map(make), mayor = make(MAYOR); mayor.g.visible = false;

  // ---- footprints: the last couple of hundred steps anybody took ----
  const N = 240;
  const flat = new THREE.CircleGeometry(1, 9); flat.rotateX(-Math.PI / 2);
  const prints = new THREE.InstancedMesh(flat, new THREE.MeshStandardMaterial({ color: 0x8ba3c8, roughness: 1, transparent: true, opacity: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), N);
  prints.frustumCulled = false; prints.receiveShadow = true; prints.renderOrder = 1; group.add(prints);
  const d = new THREE.Object3D(), none = new THREE.Matrix4().makeScale(0, 0, 0);
  for (let i = 0; i < N; i++) prints.setMatrixAt(i, none);
  let next = 0; const walkers = new Map();
  const ground = (x, z, y) => { for (const i of isles) if (Math.hypot(x - i.center.x, z - i.center.z) < i.radius * 1.5 && i.isGround(x, z)) { const h = i.heightAt(x, z); if (Math.abs(h - y) > 2.2) continue; const top = snow.topAt(x, z); return Math.abs(top - h) < 0.14 ? top : h; } return null; };
  const press = (x, y, z, yaw, w, l) => { d.position.set(x, y + 0.03, z); d.rotation.set(0, yaw, 0); d.scale.set(w, 1, l); d.updateMatrix(); prints.setMatrixAt(next, d.matrix); next = (next + 1) % N; prints.instanceMatrix.needsUpdate = true; };
  /** Somebody (any key) is at p. Every `stride` metres they leave a mark: feet, or paws. */
  function step(key, p, { stride = 0.42, w = 0.075, l = 0.14, gap = 0.1, paws = false } = {}) {
    let k = walkers.get(key); if (!k) walkers.set(key, k = { x: p.x, z: p.z, side: 1 });
    const dx = p.x - k.x, dz = p.z - k.z, m = Math.hypot(dx, dz);
    if (m < stride) return;
    k.x = p.x; k.z = p.z; if (m > stride * 4) return; // flew, or was carried
    k.side = -k.side;
    const yaw = Math.atan2(dx, dz), sx = Math.cos(yaw) * gap * k.side, sz = -Math.sin(yaw) * gap * k.side;
    if (snow.level < 0.6) return;
    for (const q of paws ? [0, 0.3] : [0]) {
      const x = p.x + sx - Math.sin(yaw) * q, z = p.z + sz - Math.cos(yaw) * q, y = ground(x, z, p.y);
      if (y === null || !snow.liesAt(x, y, z) || api.ponds.some((o) => Math.hypot(x - o.center.x, z - o.center.z) < o.radius + 0.2)) continue;
      press(x, y, z, yaw, w, l);
    }
  }

  let first = true, clock = 0;
  const api = {
    group, step, ponds: [],
    /** The snowmen: {id, island, name, position, made (0..1, how far they've got)}. */
    snowfolk, mayor,
    /** Find the Mayor a plot: spots are world [x, z], taken the same; face is where the jetty is. Moves only if the old plot has been built on. */
    settle(isle, spots, taken, face) {
      const free = (q) => !taken.some((o) => Math.hypot(o[0] - q[0], o[1] - q[1]) < 2), here = [mayor.position.x, mayor.position.z];
      if (isle && mayor.home && spots.some((q) => Math.hypot(q[0] - here[0], q[1] - here[1]) < 0.5) && free(here)) return;
      const q = isle && spots.filter(free).sort((a, b) => Math.hypot(a[0] - face.x, a[1] - face.z) - Math.hypot(b[0] - face.x, b[1] - face.z))[0];
      mayor.home = !!q; mayor.g.visible = !!q; if (!q) return;
      mayor.position.set(q[0], isle.heightAt(q[0], q[1]) - 0.06, q[1]); mayor.g.position.copy(mayor.position); mayor.g.rotation.y = Math.atan2(face.x - q[0], face.z - q[1]); mayor.made = Math.min(mayor.made, 0.02);
    },
    update(dt, t) {
      clock += dt;
      const lv = snow.level; group.visible = lv > 0.02;
      if (!group.visible) { if (next || walkers.size) { for (let i = 0; i < N; i++) prints.setMatrixAt(i, none); prints.instanceMatrix.needsUpdate = true; next = 0; walkers.clear(); } for (const s of [...snowfolk, mayor]) s.made = 0; return; }
      prints.material.opacity = 0.6 * ease((lv - 0.55) / 0.3);
      [...snowfolk, mayor].forEach((s, i) => {
        if (lv > 0.9) { if (first && clock < 25) s.made = 1; else s.made = Math.min(1, s.made + dt / (50 + i * 6)); }
        else if (lv < 0.6) s.made = Math.min(s.made, lv / 0.6);
        const m = s.made, grow = (o, a) => { const u = ease((m - a) / 0.2); o.visible = u > 0.01; o.scale.setScalar(Math.max(0.01, u)); if (o.userData.y) o.position.y = o.userData.y * (0.35 + 0.65 * u); return u; };
        grow(s.low, 0.02); s.mid.position.x = 0; grow(s.mid, 0.25); grow(s.head, 0.48);
        for (const [o, a] of [[s.coat, 0.7], [s.hat, 0.82]]) { const u = ease((m - a) / 0.1); o.visible = u > 0.01; o.position.y = (1 - u) * 0.5; }
        if (s.wheel) s.wheel.rotation.z = -t * 2.6 + Math.sin(t * 0.7) * 1.4;
      });
      if (lv > 0.9) first = false;
    },
  };
  return api;
}
