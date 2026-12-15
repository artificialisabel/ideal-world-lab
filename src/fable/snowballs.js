// The snowball fight at the Archive. It has been going on since the first flake, Pip is winning, and if you stand
// too close you are in it. The Professor was aiming at something else.
export function createSnowballs(kit, folk) {
  const { THREE, snow } = kit, group = new THREE.Group(); group.name = 'fable-snowballs'; group.visible = false;
  const white = new THREE.MeshStandardMaterial({ color: 0xf4f8ff, roughness: 0.9 });
  const BALLS = 4, BITS = 48, d = new THREE.Object3D(), none = new THREE.Matrix4().makeScale(0, 0, 0);
  const balls = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.085, 1), white, BALLS), bits = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.035, 0), white, BITS);
  for (const m of [balls, bits]) { m.frustumCulled = false; m.castShadow = true; group.add(m); for (let i = 0; i < m.count; i++) m.setMatrixAt(i, none); }
  const pair = ['archive-pip', 'archive-professor-adeyemi'].map((id) => folk.figure(id));
  const air = [], specks = []; let wait = 2, turn = 0, clock = 0, hits = 0;
  const puff = (p, n) => { for (let i = 0; i < n && specks.length < BITS; i++) { const a = i * 2.4 + clock, v = 0.6 + ((i * 0.37) % 1) * 1.1; specks.push({ x: p.x, y: p.y, z: p.z, vx: Math.sin(a) * v, vy: 0.8 + ((i * 0.61) % 1) * 1.6, vz: Math.cos(a) * v, age: 0 }); } };
  const api = {
    group, /** how many have landed on the visitor */ get hits() { return hits; }, /** called with {position, visitor: bool} when one lands */ onLand: null,
    update(dt, t, visitor) {
      const on = snow.level > 0.85 && pair.every((p) => p && p.home());
      group.visible = on || air.length > 0 || specks.length > 0;
      if (!group.visible) return;
      clock += dt;
      if (on && (wait -= dt) < 0) {
        const a = pair[turn], b = pair[1 - turn]; turn = Math.random() < 0.3 ? turn : 1 - turn;
        wait = 2.2 + Math.random() * 3;
        if (!a.busy()) {
          const near = visitor && Math.hypot(visitor.x - a.pos.x, visitor.z - a.pos.z) < 9 && Math.hypot(visitor.x - a.pos.x, visitor.z - a.pos.z) > 2.2 && Math.abs(visitor.y - a.pos.y) < 2;
          const you = near && Math.random() < 0.3, hit = Math.random() < (you ? 0.6 : 0.4), aim = you ? visitor : b.pos, s = hit ? 0 : (Math.random() < 0.5 ? -1 : 1) * (0.6 + Math.random() * 0.5);
          const dx = aim.x - a.pos.x, dz = aim.z - a.pos.z, l = Math.hypot(dx, dz) || 1, far = hit ? 0.97 : 0.85 + Math.random() * 0.35;
          const to = new THREE.Vector3(a.pos.x + dx * far - (dz / l) * s, aim.y + (hit ? (you ? 0.75 : 0.7) : 0.04), a.pos.z + dz * far + (dx / l) * s);
          a.toss(Math.atan2(dx, dz));
          air.push({ a, b, you, hit, to, from: null, age: -0.32, time: 0.45 + l * 0.065 });
        }
      }
      for (let i = air.length - 1; i >= 0; i--) {
        const q = air[i]; q.age += dt; if (q.age < 0) continue;
        if (!q.from) q.from = q.a.hand(new THREE.Vector3());
        if (q.age >= q.time) {
          puff(q.to, q.hit ? 14 : 9); air.splice(i, 1);
          if (q.hit && !q.you) q.b.jolt();
          if (q.you && q.hit) { hits += 1; folk.remark('archive-pip', hits % 2 ? 'That was the Professor.' : 'That one WAS me.'); folk.remark('archive-professor-adeyemi', hits % 2 ? 'I was aiming at the tree. I was so sure.' : 'It slipped. Upwards. Quite fast.'); }
          if (api.onLand) api.onLand({ position: q.to, visitor: q.you && q.hit });
        }
      }
      for (let i = 0; i < BALLS; i++) {
        const q = air[i]; if (!q || q.age < 0 || !q.from) { balls.setMatrixAt(i, none); continue; }
        const u = q.age / q.time; d.position.lerpVectors(q.from, q.to, u); d.position.y += Math.sin(u * Math.PI) * (0.35 + q.time * 0.7); d.rotation.set(u * 9, u * 5, 0); d.scale.setScalar(1); d.updateMatrix(); balls.setMatrixAt(i, d.matrix);
      }
      for (let i = specks.length - 1; i >= 0; i--) { const s = specks[i]; s.age += dt; s.vy -= 6 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; if (s.age > 0.7) specks.splice(i, 1); }
      for (let i = 0; i < BITS; i++) { const s = specks[i]; if (!s) { bits.setMatrixAt(i, none); continue; } d.position.set(s.x, s.y, s.z); d.rotation.set(s.age * 8, i, 0); d.scale.setScalar(1.3 * (1 - s.age / 0.7)); d.updateMatrix(); bits.setMatrixAt(i, d.matrix); }
      balls.instanceMatrix.needsUpdate = bits.instanceMatrix.needsUpdate = true;
    },
  };
  return api;
}
