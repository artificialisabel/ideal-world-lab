// The fish in the Harbor pond: nine of them, one of them old. They come over to whoever stands quietly at the edge,
// dart off if you run, and when the pond freezes they are shapes under the ice that follow your skates.
const COATS = [0xf08a3c, 0xfff1dc, 0xf6b73c, 0xe8643c, 0xfff1dc, 0xf08a3c, 0x5b6478, 0xf6b73c, 0xe8643c];
const EDGE = 2.6;

export function createFish(kit, pond) {
  const { THREE, Builder, snow } = kit, N = COATS.length, group = new THREE.Group(); group.name = 'fable-fish';
  const geo = (() => {
    const b = new Builder(); b.ball(0.1, 1, { pos: [0, 0, 0.02], scale: [0.62, 0.6, 1.75], color: 0xffffff });
    const fin = (...p) => b.tris([...p, p[0], p[1], p[2], p[6], p[7], p[8], p[3], p[4], p[5]], { color: 0xffe9d0 });
    fin(0, 0, -0.12, -0.085, 0, -0.27, 0, 0.01, -0.22); fin(0, 0, -0.12, 0, 0.01, -0.22, 0.085, 0, -0.27); fin(-0.05, 0, 0.06, -0.14, -0.01, 0, -0.05, 0, 0); fin(0.05, 0, 0.06, 0.05, 0, 0, 0.14, -0.01, 0);
    return b.geometry();
  })();
  const live = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, transparent: true, opacity: 0.82, depthWrite: false }), N); live.renderOrder = 3; // drawn just on the surface, flat, as you see a fish through water
  const under = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0x1d4660, transparent: true, opacity: 0.42, depthWrite: false }), N); under.renderOrder = 3;
  const col = new THREE.Color(), d = new THREE.Object3D(); for (let i = 0; i < N; i++) live.setColorAt(i, col.set(COATS[i]));
  for (const m of [live, under]) { m.frustumCulled = false; group.add(m); }
  const fish = COATS.map((_, i) => ({ x: Math.sin(i * 2.4) * 1.6, z: Math.cos(i * 2.4) * 1.6, yaw: i, v: 0.2, s: i === 6 ? 1.75 : 0.8 + ((i * 0.37) % 1) * 0.45, ph: i * 1.7, dart: 0 }));
  let trust = 0;
  return {
    group, fish,
    update(dt, t, visitor, pace) {
      const far = !visitor || Math.hypot(visitor.x - pond.x, visitor.z - pond.z) > 45, ice = snow.level > 0.55;
      const vx = visitor ? visitor.x - pond.x : 99, vz = visitor ? visitor.z - pond.z : 99, dv = Math.hypot(vx, vz), level = visitor && Math.abs(visitor.y - pond.y) < 3;
      const skating = ice && level && dv < 3.4, near = level && dv < 5.6;
      if (near && !ice && pace > 2.6 && trust > 0.15) { for (const f of fish) f.dart = 1 + Math.random() * 0.6; trust = 0; }
      trust = Math.max(0, Math.min(1, trust + (near && (pace < 0.8 || skating) ? dt / (skating ? 1 : 3) : -dt / 2)));
      fish.forEach((f, i) => {
        f.dart = Math.max(0, f.dart - dt);
        const a = t * (0.1 + (i % 3) * 0.03) * (i % 2 ? 1 : -1) + f.ph, r = 0.7 + ((i * 0.61) % 1) * 1.7; let x = Math.sin(a) * r, z = Math.cos(a) * r, top = 0.45;
        if (f.dart > 0) { const k = Math.hypot(f.x, f.z) || 1; x = -vx / (dv || 1) * 2.2 + (f.x / k) * 0.5; z = -vz / (dv || 1) * 2.2 + (f.z / k) * 0.5; top = 2.8; }
        else if (trust > (i + 1) / (N + 2)) { // the bold ones first
          const m = skating ? Math.min(2.4, dv) : 2.35, g = i * 2.4, sp = skating ? 0.75 : 0.5; top = skating ? 2.4 : 0.8;
          x = (vx / (dv || 1)) * m + Math.sin(g + t * 0.25) * sp * (0.5 + (i % 3) * 0.45); z = (vz / (dv || 1)) * m + Math.cos(g + t * 0.25) * sp * (0.5 + (i % 3) * 0.45);
        }
        const l = Math.hypot(x, z); if (l > EDGE) { x *= EDGE / l; z *= EDGE / l; }
        const dx = x - f.x, dz = z - f.z, m = Math.hypot(dx, dz), want = Math.atan2(dx, dz), turn = Math.atan2(Math.sin(want - f.yaw), Math.cos(want - f.yaw));
        f.yaw += turn * Math.min(1, dt * (f.dart > 0 ? 9 : 2.6)); f.v += (Math.min(top, 0.06 + m * 1.1) * Math.max(0.15, Math.cos(turn)) - f.v) * Math.min(1, dt * 3);
        f.x += Math.sin(f.yaw) * f.v * dt; f.z += Math.cos(f.yaw) * f.v * dt; const e = Math.hypot(f.x, f.z); if (e > EDGE) { f.x *= EDGE / e; f.z *= EDGE / e; }
        if (far) return;
        d.position.set(pond.x + f.x, pond.y + (ice ? 0.03 : -0.102 + i * 0.0006), pond.z + f.z); d.rotation.set(0, f.yaw + Math.sin(t * (4 + f.v * 9) + f.ph) * 0.16, 0); d.scale.set(f.s, ice ? 0.01 : 0.05, f.s); d.updateMatrix(); (ice ? under : live).setMatrixAt(i, d.matrix);
      });
      under.material.opacity = 0.42 + 0.3 * kit.night.level; under.material.color.setHex(0x1d4660).multiplyScalar(1 - 0.75 * kit.night.level);
      live.visible = !far && !ice; under.visible = !far && ice; (ice ? under : live).instanceMatrix.needsUpdate = true;
    },
  };
}
