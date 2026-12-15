// Autumn and spring: the colours are in snow.js (one material does both); this is the leaves that come down. They fall from
// real trees, wherever the visitor is, turn over a few times, lie on the ground a while, and start again somewhere else.
const GOLD = [0xe9a93a, 0xd9662f, 0xb5432d, 0xf0c45a, 0xc9772f], PETAL = [0xffc2d2, 0xfff0f2, 0xf49ab4, 0xffdbe3, 0xffb3c7];

export function createAutumn(kit) {
  const { THREE, snow } = kit, N = 220;
  const group = new THREE.Group(); group.name = 'fable-autumn'; group.visible = false;
  const geo = new THREE.BufferGeometry(); // a folded leaf: two triangles, bent along the rib
  geo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.1, 0.055, 0.022, 0, 0, 0, 0.1, 0, 0, -0.1, 0, 0, 0.1, -0.055, 0.022, 0], 3)); geo.computeVertexNormals();
  const mesh = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.9 }), N);
  mesh.frustumCulled = false; group.add(mesh);
  const col = new THREE.Color(), d = new THREE.Object3D(), none = new THREE.Matrix4().makeScale(0, 0, 0);
  const leaves = Array.from({ length: N }, (_, i) => { mesh.setColorAt(i, col.set(GOLD[i % GOLD.length])); mesh.setMatrixAt(i, none); return { on: false, wait: Math.random() * 6, ph: Math.random() * 6.28, sp: 0.45 + Math.random() * 0.4 }; });
  const at = new THREE.Vector3(); let petals = false;
  return {
    group,
    update(dt, t, visitor) {
      const lv = snow.leaves; group.visible = lv > 0.15 && snow.ready; if (!group.visible) return;
      if (snow.blossom !== petals) { petals = snow.blossom; leaves.forEach((q, i) => mesh.setColorAt(i, col.set((petals ? PETAL : GOLD)[i % 5]))); mesh.instanceColor.needsUpdate = true; }
      const size = petals ? 1.3 : 2.1;
      // a wind that changes its mind, in gusts
      const way = 0.6 + Math.sin(t * 0.05) * 1.4, gust = Math.max(0, Math.sin(t * 0.33) * 0.6 + Math.sin(t * 0.21 + 1) * 0.5), wx = Math.sin(way), wz = Math.cos(way);
      if (visitor) at.copy(visitor); else at.set(0, 0, 0);
      for (let i = 0; i < N; i++) {
        const q = leaves[i];
        if (!q.on) {
          mesh.setMatrixAt(i, none);
          if (i > N * lv || (q.wait -= dt) > 0) continue;
          let found = false;
          for (let k = 0; k < 6 && !found; k++) {
            const a = Math.random() * 6.28, r = 2 + Math.sqrt(Math.random()) * 24, x = at.x + Math.sin(a) * r, z = at.z + Math.cos(a) * r, top = snow.leafAt(x, z), floor = snow.topAt(x, z);
            if (top < -30 || top < floor + 1 || Math.abs(top - at.y) > 40) continue;
            // let go from the lower half of the crown, on whichever side the wind leaves by
            found = true; q.x = x + wx * 0.8; q.z = z + wz * 0.8; q.y = Math.max(floor + 1, top - 1 - Math.random() * 1.6);
          }
          if (!found) { q.wait = 0.2 + Math.random() * 0.4; continue; }
          q.on = true; q.lie = 0;
        }
        const floor = snow.topAt(q.x, q.z) + 0.04;
        if (q.y > floor && q.lie === 0) {
          q.y -= q.sp * (1.1 - gust * 0.55 + Math.sin(t * 2.6 + q.ph) * 0.5) * dt; q.x += (wx * (0.4 + gust * 1.7) + Math.sin(t * 1.7 + q.ph) * 0.8) * dt; q.z += (wz * (0.4 + gust * 1.7) + Math.cos(t * 1.3 + q.ph) * 0.7) * dt;
          if (q.y < at.y - 30) { q.on = false; q.wait = Math.random() * 2; } // over the edge
          d.position.set(q.x, q.y, q.z); d.rotation.set(Math.sin(t * 2.6 + q.ph) * 0.9, t * 1.4 + q.ph, Math.cos(t * 2.1 + q.ph) * 0.9); d.scale.setScalar(size);
        } else {
          q.lie += dt; if (q.lie === dt) q.y = Math.max(q.y, floor);
          d.position.set(q.x, q.y, q.z); d.rotation.set(0.12, q.ph, 0.1); d.scale.setScalar(size * Math.max(0.001, Math.min(1, 5 - q.lie)));
          if (q.lie > 5) { q.on = false; q.wait = Math.random() * 2; }
        }
        d.updateMatrix(); mesh.setMatrixAt(i, d.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
