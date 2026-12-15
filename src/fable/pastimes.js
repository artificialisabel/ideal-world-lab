// Small things to do in the mild seasons: leaf piles to run through in autumn, and in spring a duck on the Harbor
// pond with five ducklings, who will come and look at you, in order of size, and then remember where they were going.
import { PAL } from './kit.js';

const PILES = [['haven', -0.5, 5.2], ['orchard', 10, 5], ['archive', -11.5, 18.2], ['mill', -17.5, 14.5]];
const COLOURS = [0xe9a93a, 0xd9662f, 0xb5432d, 0xf0c45a, 0xc9772f, 0x9a8a2c];

export function createPastimes(kit, isles) {
  const { THREE, Builder, snow } = kit;
  const group = new THREE.Group(); group.name = 'fable-pastimes';
  const col = new THREE.Color(), d = new THREE.Object3D();

  // ---- leaf piles ----
  const N = 130, leafGeo = new THREE.BufferGeometry();
  leafGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.1, 0.06, 0.025, 0, 0, 0, 0.1, 0, 0, -0.1, 0, 0, 0.1, -0.06, 0.025, 0], 3)); leafGeo.computeVertexNormals();
  const leafMat = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.9 });
  const piles = PILES.map(([id, lx, lz]) => {
    const isle = isles.find((i) => i.id === id), x = isle.center.x + lx, z = isle.center.z + lz, at = new THREE.Vector3(x, isle.heightAt(x, z), z);
    const mesh = new THREE.InstancedMesh(leafGeo, leafMat, N); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.visible = false; group.add(mesh);
    const bits = Array.from({ length: N }, (_, i) => {
      const a = i * 2.4, u = (i + 0.5) / N, r = Math.sqrt(u) * 0.95, h = 0.5 * (1 - u) ** 0.8 + 0.03;
      mesh.setColorAt(i, col.set(COLOURS[(i * 7) % COLOURS.length]));
      return { hx: Math.sin(a) * r, hy: h * (0.75 + ((i * 0.37) % 1) * 0.3), hz: Math.cos(a) * r, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, loose: 0, rx: ((i * 0.71) % 1) - 0.5, ry: i * 1.9, rz: ((i * 0.43) % 1) - 0.5 };
    });
    return { id, isle, position: at, mesh, bits, flown: 99 };
  });
  function kick(p, vx, vz, force) {
    p.flown = 0;
    for (const b of p.bits) {
      if (b.loose <= 0) { b.x = b.hx; b.y = b.hy; b.z = b.hz; }
      const r = Math.hypot(b.x, b.z) || 1, k = force * (0.5 + Math.random() * 0.8);
      b.vx = (b.x / r) * k * 0.9 + vx * 0.35 * Math.random(); b.vz = (b.z / r) * k * 0.9 + vz * 0.35 * Math.random(); b.vy = (1.6 + Math.random() * 2.2) * Math.min(1.3, force);
      b.loose = 7 + Math.random() * 5;
    }
    if (api.onLeaves) api.onLeaves({ position: p.position });
  }

  // ---- the duck and her ducklings ----
  const bird = (fn) => { const b = new Builder(); fn(b); const m = new THREE.Mesh(b.geometry(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 })); m.castShadow = true; const g = new THREE.Group(); g.add(m); group.add(g); g.visible = false; return g; };
  const shape = (body, head, bill, ring) => (b) => {
    b.ball(0.2, 2, { pos: [0, 0.1, 0], scale: [0.85, 0.7, 1.3], color: body, flat: false }); b.cone(0.09, 0.2, 6, { pos: [0, 0.18, -0.27], rot: [-1.1, 0, 0], color: body });
    for (const s of [-1, 1]) b.ball(0.13, 1, { pos: [s * 0.13, 0.13, -0.03], scale: [0.4, 0.6, 1.2], color: ring, flat: false });
    b.cyl(0.055, 0.075, 0.16, 7, { pos: [0, 0.22, 0.19], rot: [0.2, 0, 0], color: head, flat: false }); b.ball(0.1, 2, { pos: [0, 0.34, 0.22], color: head, flat: false });
    b.box(0.075, 0.025, 0.11, { pos: [0, 0.325, 0.34], color: bill }); for (const s of [-1, 1]) b.ball(0.015, 0, { pos: [s * 0.06, 0.365, 0.295], color: 0x1c1a22 });
  };
  const haven = isles.find((i) => i.id === 'haven');
  const duck = bird(shape(0xb98a5c, 0x8a5f3c, 0xf0a23c, 0x9a7048)); duck.scale.setScalar(1.25);
  const ducklings = [0.74, 0.7, 0.64, 0.6, 0.5].map((s) => { const g = bird(shape(0xf6d65a, 0xf8dc6e, 0xf0923c, 0xe3bd45)); g.scale.setScalar(s); return g; });
  const wake = []; let a = 0, look = 0, out = 0; // where she has been, how far round, and how curious they are
  const api = {
    group, /** [{id, position}] */ piles, duck, ducklings,
    /** called with {position} when somebody has run through a pile */ onLeaves: null,
    pond: null,
    update(dt, t, visitor, pace, dog) {
      const lv = snow.blossom ? 0 : snow.leaves, size = Math.max(0, Math.min(1, (lv - 0.5) * 2.5)) * (1 - snow.level * 0.9);
      for (const p of piles) {
        p.mesh.visible = size > 0.02; if (!p.mesh.visible) continue;
        p.flown += dt;
        if (visitor) {
          const q = Math.hypot(visitor.x - p.position.x, visitor.z - p.position.z), dy = Math.abs(visitor.y - p.position.y);
          if (q < 1.15 && dy < 1.5 && pace > 0.9 && p.flown > 0.9) kick(p, 0, 0, Math.min(1.5, 0.7 + pace * 0.14));
          else if (dog && p.flown > 5 && Math.hypot(dog.x - p.position.x, dog.z - p.position.z) < 0.9 && Math.abs(dog.y - p.position.y) < 1) kick(p, 0, 0, 0.9);
        }
        p.bits.forEach((b, i) => {
          if (b.loose > 0) {
            b.loose -= dt; b.vy -= 4.2 * dt; const drag = Math.exp(-dt * 1.7); b.vx *= drag; b.vz *= drag; if (b.vy < -0.9) b.vy = -0.9;
            b.x += (b.vx + Math.sin(t * 3 + i) * 0.35 * (b.y > 0.05 ? 1 : 0)) * dt; b.z += b.vz * dt; b.y += b.vy * dt;
            if (b.y < 0.03) { b.y = 0.03; b.vx = b.vz = 0; }
            const fly = b.y > 0.05 ? 1 : 0; d.rotation.set(b.rx + fly * Math.sin(t * 6 + i), b.ry + fly * t * 2, b.rz);
          } else { // somebody rakes it up again
            const k = Math.min(1, dt * 1.4); b.x += (b.hx - b.x) * k; b.y += (b.hy - b.y) * k; b.z += (b.hz - b.z) * k; d.rotation.set(b.rx, b.ry, b.rz);
          }
          d.position.set(p.position.x + b.x, p.position.y + b.y * size, p.position.z + b.z); d.scale.setScalar(2.1 * size); d.updateMatrix(); p.mesh.setMatrixAt(i, d.matrix);
        });
        p.mesh.instanceMatrix.needsUpdate = true;
      }
      const spring = snow.blossom && snow.leaves > 0.6 && snow.level < 0.2 && api.pond; out += ((spring ? 1 : 0) - out) * Math.min(1, dt * 1.5);
      const shown = out > 0.03; duck.visible = shown; for (const g of ducklings) g.visible = shown; if (!shown) return;
      const c = api.pond, y = -0.43 + haven.center.y, d0 = visitor ? Math.hypot(visitor.x - c.x, visitor.z - c.z) : 99;
      const near = visitor && d0 < 7.5 && pace < 1.2 && Math.abs(visitor.y - y) < 3; look = Math.max(0, Math.min(1, look + (near ? dt : -dt) / 1.5));
      // she goes round; when somebody is at the edge she brings them over to see
      let tx, tz; a += dt * 0.24;
      if (look > 0.5) { const k = Math.min(1.9, d0 - 0.6) / d0; tx = c.x + (visitor.x - c.x) * k; tz = c.z + (visitor.z - c.z) * k; } else { tx = c.x + Math.sin(a) * 1.75; tz = c.z + Math.cos(a) * 1.4; }
      const P = duck.position; if (!wake.length) { P.set(tx, y, tz); for (let i = 0; i < 80; i++) wake.push([tx - Math.cos(a) * i * 0.05, tz + Math.sin(a) * i * 0.05]); }
      const dx = tx - P.x, dz = tz - P.z, m = Math.hypot(dx, dz), step = Math.min(m, dt * Math.min(0.75, m * 1.2));
      if (m > 0.02) { P.x += (dx / m) * step; P.z += (dz / m) * step; }
      if (Math.hypot(P.x - wake[0][0], P.z - wake[0][1]) > 0.05) { wake.unshift([P.x, P.z]); if (wake.length > 90) wake.pop(); }
      const face = (g, yaw, r) => { const q = Math.atan2(Math.sin(yaw - g.rotation.y), Math.cos(yaw - g.rotation.y)); g.rotation.y += q * Math.min(1, dt * r); };
      if (step > dt * 0.08) face(duck, Math.atan2(dx, dz), 3); else if (visitor && look > 0.5) face(duck, Math.atan2(visitor.x - P.x, visitor.z - P.z), 2);
      P.y = y + Math.sin(t * 1.7) * 0.012; duck.rotation.z = Math.sin(t * 2.1) * 0.03;
      ducklings.forEach((g, i) => {
        const w = wake[Math.min(wake.length - 1, 9 + i * 7)], Q = g.position, ex = w[0] - Q.x, ez = w[1] - Q.z, l = Math.hypot(ex, ez);
        if (!Q.y) Q.set(w[0], y, w[1]);
        const s = Math.min(l, dt * Math.min(1, l * 3 + 0.05)); if (l > 0.03) { Q.x += (ex / l) * s; Q.z += (ez / l) * s; face(g, Math.atan2(ex, ez), 5); } else if (visitor && look > 0.5) face(g, Math.atan2(visitor.x - Q.x, visitor.z - Q.z), 3);
        Q.y = y + 0.01 + Math.abs(Math.sin(t * 4 + i * 1.3)) * 0.012; g.rotation.z = Math.sin(t * 5 + i) * 0.06;
      });
      duck.scale.setScalar(1.25 * out); ducklings.forEach((g, i) => g.scale.setScalar([0.74, 0.7, 0.64, 0.6, 0.5][i] * out));
    },
  };
  return api;
}
