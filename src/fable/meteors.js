// The meteor shower over Starfall. After dark something falls every few seconds; the people in the stargazers' ring count out loud.
export function createMeteors(kit, center) {
  const { THREE } = kit, group = new THREE.Group(); group.name = 'fable-meteors'; group.visible = false;
  // a long taper, bright at the head (+Y) and gone by the tail
  const geo = new THREE.CylinderGeometry(0.16, 0.0, 1, 5, 8, false), P = geo.attributes.position, c = new Float32Array(P.count * 3);
  for (let i = 0; i < P.count; i++) { const u = P.getY(i) + 0.5, k = u * u * u; c[i * 3] = k; c[i * 3 + 1] = k * 0.93; c[i * 3 + 2] = k * 0.74; }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
  const up = new THREE.Vector3(0, 1, 0), rand = kit.makeRng ? kit.makeRng(77) : Math.random;
  const pool = [0, 1, 2, 3].map(() => {
    const mat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false });
    const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.visible = false; group.add(m);
    return { m, age: 9, life: 1, from: new THREE.Vector3(), dir: new THREE.Vector3(), speed: 0, big: 0 };
  });
  let next = 2;
  const api = {
    group, /** the direction most of them fall in, as atan2(x, z) */ toward: 0.74, /** how many have fallen since it got dark */ count: 0, /** and how many fell last night */ last: 0, /** called with {count, big, position} as each one appears */ onFall: null,
    update(dt) {
      const k = kit.night.level; group.visible = k > 0.3;
      if (k < 0.1 && api.count) { api.last = api.count; api.count = 0; }
      if (k > 0.5 && (next -= dt) < 0) {
        next = 1.6 + rand() * 4.2; if (rand() < 0.2) next = 0.35; // now and then, two at once
        const s = pool.find((q) => q.age > q.life);
        if (s) {
          // four in five fall in the quarter of the sky the ring looks at (over the Teahouse), and cross it rather than fly at you
          const ahead = rand() < 0.8, a = ahead ? api.toward + (rand() - 0.5) * 1.15 : rand() * Math.PI * 2, r = 95 + rand() * 110;
          const b = ahead ? a + (rand() < 0.5 ? -1 : 1) * (1.25 + rand() * 0.6) : rand() * Math.PI * 2;
          s.big = rand() < 0.15 ? 1 : 0; s.age = 0; s.life = 1.1 + rand() * 0.6 + s.big * 0.8; s.speed = 55 + rand() * 30;
          s.from.set(center.x + Math.sin(a) * r, center.y - 2 + rand() * 78, center.z + Math.cos(a) * r);
          s.dir.set(Math.sin(b), -0.3 - rand() * 0.35, Math.cos(b)).normalize();
          s.m.quaternion.setFromUnitVectors(up, s.dir); api.count += 1;
          if (api.onFall) api.onFall({ count: api.count, big: !!s.big, position: s.from });
          api.big = !!s.big; if (api.heard) api.heard();
        }
      }
      for (const s of pool) {
        s.age += dt; s.m.visible = s.age < s.life; if (!s.m.visible) continue;
        const u = s.age / s.life, len = (30 + s.big * 26) * Math.min(1, u * 4);
        s.m.position.copy(s.from).addScaledVector(s.dir, s.age * s.speed - len / 2);
        s.m.scale.set(3.4 + s.big * 2.2, len, 3.4 + s.big * 2.2); s.m.material.opacity = Math.sin(Math.PI * Math.min(1, u * 1.02)) * k;
      }
    },
  };
  return api;
}
