// Beacons: the shared visual language of "a place that has been woken up".
// createLight() is the lamp itself (crystal, halo, sky-beam, sweeping rays).
// createBeaconTower() is a small coral & ivory tower carrying a lamp, used on every
// island except Haven, where the lighthouse carries the lamp.
import { PAL } from './kit.js';

export function createLight(kit, { size = 1, color = 0xffc36b, beamHeight = 60 } = {}) {
  const { THREE } = kit;
  const group = new THREE.Group();

  // Crystal core
  const crystalMat = new THREE.MeshStandardMaterial({ color: 0x8fa3b8, roughness: 0.25, metalness: 0.1, emissive: new THREE.Color(color), emissiveIntensity: 0, flatShading: true });
  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.55 * size, 0), crystalMat);
  crystal.scale.set(1, 1.5, 1);
  group.add(crystal);

  const halo = kit.halo(color, 7 * size, 0);
  group.add(halo);
  const halo2 = kit.halo(0xffffff, 2.6 * size, 0);
  group.add(halo2);

  // Sky beam: additive cylinder fading to nothing with height.
  const beamGeo = new THREE.CylinderGeometry(0.22 * size, 0.5 * size, beamHeight, 10, 6, true);
  const c = new THREE.Color(color);
  const cols = [];
  const P = beamGeo.attributes.position;
  for (let i = 0; i < P.count; i++) {
    const t = (P.getY(i) + beamHeight / 2) / beamHeight;
    const f = Math.pow(1 - t, 1.6) * 0.6;
    cols.push(c.r * f, c.g * f, c.b * f);
  }
  beamGeo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  const addMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, opacity: 0 });
  const beam = new THREE.Mesh(beamGeo, addMat);
  beam.position.y = beamHeight / 2;
  beam.renderOrder = 5;
  group.add(beam);

  // Sweeping lighthouse rays (two opposite flat cones).
  const rays = new THREE.Group();
  const rayLen = 26 * size;
  const rayGeo = new THREE.CylinderGeometry(2.4 * size, 0.2 * size, rayLen, 8, 4, true);
  const rc = [];
  const RP = rayGeo.attributes.position;
  for (let i = 0; i < RP.count; i++) {
    const t = (RP.getY(i) + rayLen / 2) / rayLen;
    const f = Math.pow(1 - t, 1.4) * 0.3;
    rc.push(c.r * f, c.g * f, c.b * f);
  }
  rayGeo.setAttribute('color', new THREE.Float32BufferAttribute(rc, 3));
  rayGeo.rotateZ(-Math.PI / 2); // lay along +X
  rayGeo.translate(rayLen / 2, 0, 0);
  const rayMat = addMat.clone();
  for (let i = 0; i < 2; i++) {
    const r = new THREE.Mesh(rayGeo, rayMat);
    r.rotation.y = i * Math.PI;
    r.scale.set(1, 0.35, 1);
    r.renderOrder = 5;
    rays.add(r);
  }
  group.add(rays);

  // Expanding ring pulse fired at the moment of lighting.
  const ringGeo = new THREE.TorusGeometry(1, 0.06, 4, 40);
  ringGeo.rotateX(Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  group.add(ring);

  let target = 0, k = 0, pulse = 1;
  const api = {
    group,
    get lit() { return target === 1; },
    setLit(v) {
      const nv = v ? 1 : 0;
      if (nv === 1 && target === 0) pulse = 0;
      target = nv;
    },
    update(dt, t) {
      k += (target - k) * Math.min(1, dt * 2.2);
      if (Math.abs(target - k) < 0.002) k = target;
      const flick = 0.92 + 0.08 * Math.sin(t * 5.3) * Math.sin(t * 2.1);
      crystal.rotation.y = t * (0.4 + k * 1.2);
      crystal.position.y = Math.sin(t * 1.4) * 0.08 * size;
      crystalMat.emissiveIntensity = k * 2.4 * flick;
      crystalMat.color.setHex(0x8fa3b8).lerp(_warm, k);
      halo.material.opacity = k * 0.85 * flick;
      halo2.material.opacity = k * 0.9;
      addMat.opacity = k * flick;
      rayMat.opacity = k;
      beam.visible = rays.visible = halo.visible = halo2.visible = k > 0.003;
      rays.rotation.y = t * 0.7;
      if (pulse < 1) {
        pulse = Math.min(1, pulse + dt * 0.45);
        const e = 1 - Math.pow(1 - pulse, 3);
        ring.visible = true;
        ring.scale.setScalar(1 + e * 34 * size);
        ringMat.opacity = (1 - pulse) * 0.9;
      } else ring.visible = false;
    },
  };
  const _warm = new THREE.Color(0xfff0c8);
  api.update(0, 0);
  return api;
}

// Small beacon tower. Local origin at its foot. Lamp sits at y = lampY.
export function createBeaconTower(kit, { color } = {}) {
  const { THREE, Builder } = kit;
  const group = new THREE.Group();
  const B = new Builder();
  // plinth
  B.cyl(1.5, 1.8, 0.5, 8, { pos: [0, 0.25, 0], color: PAL.stone, jitter: 0.06 });
  B.cyl(1.15, 1.3, 0.4, 8, { pos: [0, 0.7, 0], color: PAL.stoneDark, jitter: 0.06 });
  // striped shaft
  const bands = 5, bh = 0.8;
  for (let i = 0; i < bands; i++) {
    const r0 = 0.9 - i * 0.07, r1 = 0.9 - (i + 1) * 0.07;
    B.cyl(r1, r0, bh, 10, { pos: [0, 0.9 + bh * (i + 0.5), 0], color: i % 2 ? PAL.ivory : PAL.coral, flat: false });
  }
  const top = 0.9 + bands * bh;
  B.cyl(1.0, 0.7, 0.25, 10, { pos: [0, top + 0.12, 0], color: PAL.tealDeep });
  // lantern cage
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    B.box(0.08, 1.5, 0.08, { pos: [Math.cos(a) * 0.75, top + 1.0, Math.sin(a) * 0.75], color: PAL.slate });
  }
  B.cone(1.05, 0.8, 8, { pos: [0, top + 2.15, 0], color: PAL.coralDeep });
  B.ball(0.14, 0, { pos: [0, top + 2.62, 0], color: PAL.canvas });
  group.add(B.build());
  const lampY = top + 1.0;
  const light = createLight(kit, { size: 0.8, color });
  light.group.position.y = lampY;
  group.add(light.group);
  return { group, lampY, light };
}
