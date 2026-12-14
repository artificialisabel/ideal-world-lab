// Light-links: when two neighbouring beacons are both lit, a stream of small warm
// lights flows between their islands along a high arc — light that is shared, not kept.
// When all five are lit a slow crown of lights circles the whole archipelago.

export function createLinks(kit, beacons) {
  const { THREE } = kit;
  const group = new THREE.Group();
  group.name = 'fable-links';
  const order = ['haven', 'orchard', 'archive', 'mill', 'observatory'];
  const byId = Object.fromEntries(beacons.map((b) => [b.id, b]));
  const geo = new THREE.OctahedronGeometry(0.6, 0);
  const dummy = new THREE.Object3D();
  const N = 60;
  const links = [];

  const mkMesh = (count, color) => {
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    const mesh = new THREE.InstancedMesh(geo, mat, count);
    mesh.frustumCulled = false; mesh.castShadow = false; mesh.visible = false;
    mesh.renderOrder = 4;
    group.add(mesh);
    return { mesh, mat };
  };

  for (let i = 0; i < order.length; i++) {
    const a = byId[order[i]], b = byId[order[(i + 1) % order.length]];
    if (!a || !b) continue;
    const p0 = a.position.clone(), p2 = b.position.clone();
    const mid = p0.clone().add(p2).multiplyScalar(0.5);
    mid.y = Math.max(p0.y, p2.y) + 26 + p0.distanceTo(p2) * 0.12;
    const { mesh, mat } = mkMesh(N, i % 2 ? 0xffd27a : 0xffb38a);
    links.push({ a, b, p0, p1: mid, p2, mesh, mat, k: 0, seed: i * 1.7 });
  }
  const crown = mkMesh(70, 0xffe2a8);
  let crownK = 0;
  const C = new THREE.Vector3(40, 0, -52);
  const _p = new THREE.Vector3();

  return {
    group,
    update(dt, t) {
      let all = beacons.length > 0;
      for (const b of beacons) if (!b.lit) all = false;
      for (const L of links) {
        const want = L.a.lit && L.b.lit ? 1 : 0;
        L.k += (want - L.k) * Math.min(1, dt * 0.8);
        if (L.k < 0.004) { L.mesh.visible = false; continue; }
        L.mesh.visible = true;
        L.mat.opacity = L.k * 0.9;
        for (let i = 0; i < N; i++) {
          const u = ((i / N) + t * 0.035 + L.seed) % 1;
          const v = 1 - u;
          _p.set(
            v * v * L.p0.x + 2 * v * u * L.p1.x + u * u * L.p2.x,
            v * v * L.p0.y + 2 * v * u * L.p1.y + u * u * L.p2.y,
            v * v * L.p0.z + 2 * v * u * L.p1.z + u * u * L.p2.z,
          );
          const wob = Math.sin(t * 1.3 + i * 2.1 + L.seed);
          dummy.position.set(_p.x + Math.sin(i * 12.9) * 1.2, _p.y + wob * 0.8, _p.z + Math.cos(i * 7.3) * 1.2);
          const s = (0.55 + 0.45 * Math.sin(i * 3.7 + t * 2)) * Math.sin(u * Math.PI) ** 0.5 * (0.7 + L.k * 0.5);
          dummy.scale.setScalar(Math.max(0.001, s));
          dummy.rotation.set(t + i, t * 0.7 + i, 0);
          dummy.updateMatrix();
          L.mesh.setMatrixAt(i, dummy.matrix);
        }
        L.mesh.instanceMatrix.needsUpdate = true;
      }
      crownK += ((all ? 1 : 0) - crownK) * Math.min(1, dt * 0.5);
      if (crownK < 0.004) crown.mesh.visible = false;
      else {
        crown.mesh.visible = true;
        crown.mat.opacity = crownK * 0.9;
        for (let i = 0; i < 70; i++) {
          const a = (i / 70) * Math.PI * 2 + t * 0.05;
          const r = 118 + Math.sin(i * 5.1 + t * 0.4) * 5;
          dummy.position.set(C.x + Math.cos(a) * r * 1.05, 62 + Math.sin(a * 3 + t * 0.3) * 7, C.z + Math.sin(a) * r);
          dummy.scale.setScalar((0.9 + 0.6 * Math.sin(i * 2.3 + t * 1.7)) * (0.5 + crownK));
          dummy.rotation.set(t + i, t * 0.6 + i * 2, 0);
          dummy.updateMatrix();
          crown.mesh.setMatrixAt(i, dummy.matrix);
        }
        crown.mesh.instanceMatrix.needsUpdate = true;
      }
    },
  };
}
