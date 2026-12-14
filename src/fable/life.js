// Small living details: chimney smoke over the harbour and butterflies over every island.
import { PAL, makeRng } from './kit.js';

export function createLife(kit, built, islandDefs) {
  const { THREE } = kit;
  const group = new THREE.Group();
  group.name = 'fable-life';
  const rng = makeRng(909);
  const dummy = new THREE.Object3D();
  const updaters = [];

  // ---- chimney smoke -----------------------------------------------------
  const chimneys = [];
  for (const def of islandDefs) {
    const isl = built[def.id];
    if (!isl || !isl.chimneys) continue;
    for (const c of isl.chimneys) chimneys.push(new THREE.Vector3(def.x + c.x, def.topY + c.y, def.z + c.z));
  }
  if (chimneys.length) {
    const PER = 5;
    const geo = new THREE.IcosahedronGeometry(0.3, 0);
    const mat = new THREE.MeshStandardMaterial({ color: 0xfffaf2, roughness: 1, emissive: 0xfff3e6, emissiveIntensity: 0.25, flatShading: true, transparent: true, opacity: 0.85 });
    const smoke = new THREE.InstancedMesh(geo, mat, chimneys.length * PER);
    smoke.frustumCulled = false; smoke.castShadow = false;
    group.add(smoke);
    updaters.push((dt, t) => {
      let i = 0;
      for (let c = 0; c < chimneys.length; c++) {
        const p = chimneys[c];
        for (let k = 0; k < PER; k++, i++) {
          const u = (t * 0.16 + k / PER + c * 0.37) % 1;
          dummy.position.set(p.x + u * u * 1.6 + Math.sin(t * 0.8 + k + c) * 0.12 * u, p.y + u * 3.4, p.z + Math.cos(c * 1.7) * u * 0.6);
          const s = (0.35 + u * 1.1) * Math.sin(Math.min(1, u * 5) * Math.PI / 2) * Math.min(1, (1 - u) * 2.4);
          dummy.scale.setScalar(Math.max(0.001, s));
          dummy.rotation.set(u * 2 + k, u * 3 + c, 0);
          dummy.updateMatrix();
          smoke.setMatrixAt(i, dummy.matrix);
        }
      }
      smoke.instanceMatrix.needsUpdate = true;
    });
  }

  // ---- butterflies ---------------------------------------------------------
  const flies = [];
  const cols = [PAL.coral, PAL.canvas, PAL.lilac, PAL.ivory, PAL.coralSoft, PAL.tealSoft, PAL.gold];
  for (const def of islandDefs) {
    const isl = built[def.id];
    if (!isl) continue;
    for (let k = 0; k < 9; k++) {
      const a = rng() * 6.28, r = rng.range(0.15, 0.78) * def.radius;
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      flies.push({ c: new THREE.Vector3(def.x + x, def.topY + isl.heightAt(x, z) + rng.range(0.7, 1.9), def.z + z), r: rng.range(0.8, 2.6), sp: rng.range(0.5, 1.1) * rng.sign(), ph: rng() * 6.28, col: rng.pick(cols), s: rng.range(0.8, 1.25) });
    }
  }
  const wing = new THREE.BufferGeometry();
  wing.setAttribute('position', new THREE.Float32BufferAttribute([
    0, 0, -0.09, 0, 0, 0.09, -0.2, 0.09, 0.13, 0, 0, -0.09, -0.2, 0.09, 0.13, -0.17, 0.07, -0.12,
    0, 0, 0.09, 0, 0, -0.09, 0.2, 0.09, 0.13, 0, 0, -0.09, 0.17, 0.07, -0.12, 0.2, 0.09, 0.13,
  ], 3));
  wing.computeVertexNormals();
  const bmat = new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide, roughness: 0.8, emissive: 0xffffff, emissiveIntensity: 0.12 });
  const bf = new THREE.InstancedMesh(wing, bmat, flies.length);
  bf.frustumCulled = false; bf.castShadow = false;
  const col = new THREE.Color();
  flies.forEach((f, i) => bf.setColorAt(i, col.set(f.col)));
  if (bf.instanceColor) bf.instanceColor.needsUpdate = true;
  group.add(bf);
  updaters.push((dt, t) => {
    for (let i = 0; i < flies.length; i++) {
      const f = flies[i];
      const a = t * f.sp + f.ph;
      const rr = f.r * (0.7 + 0.3 * Math.sin(t * 0.37 + f.ph * 2));
      dummy.position.set(f.c.x + Math.cos(a) * rr, f.c.y + Math.sin(t * 1.9 + f.ph) * 0.35 + Math.sin(t * 0.23 + f.ph) * 0.4, f.c.z + Math.sin(a * 1.3) * rr);
      dummy.rotation.set(0, -a + (f.sp > 0 ? 0 : Math.PI), 0);
      const flap = Math.sin(t * 16 + f.ph * 5);
      dummy.scale.set(f.s, f.s * (0.2 + flap * 2.2), f.s);
      dummy.updateMatrix();
      bf.setMatrixAt(i, dummy.matrix);
    }
    bf.instanceMatrix.needsUpdate = true;
  });

  return { group, update(dt, t) { for (const u of updaters) u(dt, t); } };
}
