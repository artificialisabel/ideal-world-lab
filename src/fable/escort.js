// Fable's paper birds: a few pages from the storybook that fly out to meet a visitor who
// comes near the harbour, keep them company for a while, and then wing back to the book.
export function createEscort(kit, avatar, { count = 6, range = 60 } = {}) {
  const { THREE } = kit;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([
    0, 0, -0.26, 0, 0, 0.3, -0.42, 0.12, 0.02,
    0, 0, 0.3, 0, 0, -0.26, 0.42, 0.12, 0.02,
  ], 3));
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ color: 0xfff8e8, emissive: 0xffd9a0, emissiveIntensity: 0.45, side: THREE.DoubleSide, roughness: 0.9, flatShading: true });
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.frustumCulled = false; mesh.castShadow = true;
  mesh.name = 'fable-paper-birds';
  const birds = [];
  for (let i = 0; i < count; i++) birds.push({ p: new THREE.Vector3(), v: new THREE.Vector3(), ph: i * 1.7, r: 2.2 + (i % 3) * 0.9, sp: 0.9 + (i % 4) * 0.22, init: false });
  const visitor = new THREE.Vector3();
  let has = false, k = 0, wet = 0;
  const home = new THREE.Vector3(), want = new THREE.Vector3(), d = new THREE.Vector3();
  const dummy = new THREE.Object3D();
  return {
    mesh,
    /** It is raining on the visitor: they are made of paper, so they go home and wait until it has been dry for a while. */
    shelter() { wet = 25; },
    setVisitor(p) { if (p) { visitor.copy(p); has = true; } else has = false; },
    update(dt, t) {
      home.copy(avatar.group.position); home.y += 4.2;
      const dist = has ? visitor.distanceTo(home) : Infinity;
      wet = Math.max(0, wet - dt);
      const follow = dist < range && dist > 5 && !wet ? 1 : 0;
      k += (follow - k) * Math.min(1, dt * 1.5);
      for (let i = 0; i < count; i++) {
        const b = birds[i];
        const a = t * b.sp + b.ph;
        const rr = b.r * (follow ? 1.25 : 0.75);
        // orbit either the visitor or the storyteller's head
        want.set(Math.cos(a) * rr, Math.sin(a * 1.7) * 0.7 + (follow ? 1.6 : 0), Math.sin(a) * rr).add(follow ? visitor : home);
        if (!b.init) { b.p.copy(want); b.init = true; }
        d.subVectors(want, b.p);
        const len = d.length();
        const maxStep = (follow ? 26 : 14) * dt;
        const step = Math.min(len, Math.max(len * Math.min(1, dt * 2.4), Math.min(len, maxStep * 0.25)));
        if (len > 1e-4) { d.multiplyScalar(Math.min(step, maxStep) / len); b.p.add(d); b.v.lerp(d, 0.2); }
        dummy.position.copy(b.p);
        const vl = Math.hypot(b.v.x, b.v.z);
        dummy.rotation.set(0, vl > 1e-5 ? Math.atan2(b.v.x, b.v.z) : a, Math.sin(a * 2) * 0.25, 'YXZ');
        const flap = Math.sin(t * 11 + b.ph * 3);
        dummy.scale.set(1.25, 1.25 * (0.25 + flap * 1.7), 1.25);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
