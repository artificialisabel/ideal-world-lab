// Snow that settles. `snow.set(0..1)` and everything built from the kit's shared materials turns white from the
// top down: roofs, trees, terraces, lantern caps. A map of the world seen from above (the highest surface at each
// spot) keeps it out of rooms and from under awnings, and leaves a bare ring round anything warm.
const SIZE = 1024, X0 = -108, Z0 = -170, SPAN = 246; // the five islands and the Teahouse, 24 cm to a cell
const OPEN = -60; // "nothing above here"

export function createSnow(THREE) {
  const { texture, uniform, uv, vec2, vec3, vec4, float, mix, smoothstep, positionWorld, normalWorld, vertexColor, materialColor, oneMinus, attribute, mx_cell_noise_float, dot, max } = THREE.TSL;
  const data = new Uint16Array(SIZE * SIZE * 4);
  const H = new Float32Array(SIZE * SIZE).fill(OPEN), L = new Float32Array(SIZE * SIZE).fill(OPEN), G = new Uint8Array(SIZE * SIZE); // highest surface, highest leaf, and whether the surface is grass
  const half = THREE.DataUtils.toHalfFloat;
  const map = new THREE.DataTexture(data, SIZE, SIZE, THREE.RGBAFormat, THREE.HalfFloatType);
  map.magFilter = map.minFilter = THREE.LinearFilter; map.generateMipmaps = false;
  for (let i = 0; i < data.length; i += 4) { data[i] = data[i + 3] = half(OPEN); }
  map.needsUpdate = true;
  const level = uniform(0), fall = uniform(0), bloom = uniform(0); // how much snow, how far the leaves have turned, and to what (0: autumn, 1: blossom)

  const at = texture(map, vec2(positionWorld.x.sub(X0), positionWorld.z.sub(Z0)).div(SPAN));
  // r: highest surface, g: patchiness (which spots whiten first), b: warmth (stays bare), a: highest leaf (snow sifts through)
  const paint = vertexColor().rgb;
  // autumn: every tree has a moment when it turns and a colour it turns to; what it drops lies underneath it
  const leaf = attribute('leaf', 'float'), isLeaf = smoothstep(0.02, 0.06, leaf);
  const turned = smoothstep(leaf.mul(0.6), leaf.mul(0.6).add(0.35), fall).mul(isLeaf);
  const two = (a, b) => mix(vec3(...a), vec3(...b), bloom);
  const gold = two([0.82, 0.42, 0.06], [0.95, 0.5, 0.6]), rust = two([0.74, 0.17, 0.05], [0.98, 0.76, 0.8]), wine = two([0.46, 0.07, 0.05], [0.84, 0.27, 0.43]), late = two([0.42, 0.42, 0.08], [0.3, 0.58, 0.16]);
  const tint = mix(mix(gold, rust, smoothstep(0.34, 0.42, leaf)), mix(wine, late, smoothstep(0.84, 0.88, leaf)), smoothstep(0.62, 0.7, leaf));
  const shade = dot(paint, vec3(0.25, 0.6, 0.15)).div(0.24);
  const green = smoothstep(0.03, 0.14, paint.g.sub(max(paint.r, paint.b))).mul(oneMinus(isLeaf)).mul(smoothstep(0.6, 0.9, normalWorld.y));
  const spot = vec2(positionWorld.x.add(positionWorld.z), positionWorld.x.sub(positionWorld.z)).mul(3.4);
  const below = smoothstep(0.6, 1.2, at.a.sub(positionWorld.y)).mul(smoothstep(0.55, 0.85, normalWorld.y)).mul(oneMinus(isLeaf)).mul(smoothstep(-0.75, -0.3, positionWorld.y.sub(at.r)));
  const litter = smoothstep(0.5, 0.52, mx_cell_noise_float(spot).add(fall.mul(0.35)).sub(at.g.mul(0.35))).mul(below).mul(smoothstep(0.3, 0.7, fall));
  const dropped = mix(gold, rust, smoothstep(0.4, 0.6, mx_cell_noise_float(spot.add(37.5)))).mul(0.9);
  const seasoned = mix(mix(mix(paint, two([0.5, 0.4, 0.13], [0.3, 0.6, 0.16]), green.mul(fall).mul(0.38)), dropped, litter), mix(gold.mul(shade), tint.mul(shade), smoothstep(0.45, 1, turned)), smoothstep(0, 0.5, turned)); // through gold, never through grey
  const open = smoothstep(-0.75, -0.3, positionWorld.y.sub(at.r));
  const sifted = smoothstep(-0.9, -0.2, positionWorld.y.sub(at.a)).mul(0.5).add(0.5);
  const up = smoothstep(0.3, 0.62, normalWorld.y);
  // slopes, and anything that is not grass, keep a few bare patches, so a red roof is still a red roof
  const holds = at.g.mul(0.7).add(smoothstep(0.6, 0.97, normalWorld.y).oneMinus().mul(0.6)).add(smoothstep(0.02, 0.12, paint.r.sub(paint.g)).mul(0.18));
  const lies = smoothstep(holds, holds.add(0.2), level.mul(oneMinus(at.b)).mul(sifted));
  const cover = open.mul(up).mul(lies);
  const SNOW = mix(vec3(0.68, 0.78, 0.93), vec3(0.95, 0.97, 1.0), smoothstep(0.15, 0.75, at.g));

  const snow = {
    level: 0, ready: false, warm: [], map,
    /** The colour node for a vertex-coloured material that snow can lie on. */
    colour: () => vec4(mix(seasoned, SNOW, cover.mul(0.96)), 1),
    /** Ponds: open water turns to pale ice with snow blown across it. */
    ice: () => { const f = smoothstep(0.25, 0.8, level); return mix(materialColor.rgb, mix(vec3(0.42, 0.66, 0.78), SNOW, smoothstep(0.45, 0.8, at.g).mul(0.65)), f); },
    iceOpacity: (o) => mix(float(o), float(0.97), smoothstep(0.25, 0.8, level)),
    iceRough: (r) => mix(float(r), float(0.32), smoothstep(0.25, 0.8, level)),
    set(v) { snow.level = v; level.value = v; },
    leaves: 0, blossom: false,
    turn(v, blossom) { snow.leaves = v; snow.blossom = blossom; fall.value = v; bloom.value = blossom ? 1 : 0; },
    /** Read the world from above. Called once, the first time it snows. roots: groups that stand still. */
    survey(roots, skip, area = null) {
      snow.ready = true;
      const k = SIZE / SPAN, cell = (w, o) => Math.max(0, Math.min(SIZE, Math.floor((w - o) * k)));
      // area {x, z, r}: look again at just that part of the world (somebody has built something there)
      const i0 = area ? cell(area.x - area.r, X0) : 0, i1 = area ? cell(area.x + area.r, X0) : SIZE, j0 = area ? cell(area.z - area.r, Z0) : 0, j1 = area ? cell(area.z + area.r, Z0) : SIZE;
      for (let j = j0; j < j1; j++) { H.fill(OPEN, j * SIZE + i0, j * SIZE + i1); L.fill(OPEN, j * SIZE + i0, j * SIZE + i1); }
      const v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
      for (const root of roots) {
        root.updateWorldMatrix(true, true);
        root.traverse((o) => {
          if (!o.isMesh || o.isInstancedMesh || !o.geometry.attributes.color || !o.material.isSnowy || skip(o)) return;
          const P = o.geometry.attributes.position, C = o.geometry.attributes.color, leaves = [...(o.geometry.userData.leaves || [])].sort((a, b) => a[0] - b[0]);
          let q = 0;
          for (let i = 0; i + 2 < P.count; i += 3) {
            while (q < leaves.length && i >= leaves[q][1]) q++;
            const to = q < leaves.length && i >= leaves[q][0] ? L : H;
            for (let j = 0; j < 3; j++) { v[j].fromBufferAttribute(P, i + j).applyMatrix4(o.matrixWorld); v[j].x = (v[j].x - X0) * k - 0.5; v[j].z = (v[j].z - Z0) * k - 0.5; }
            const [a, b, c] = v, D = (b.z - c.z) * (a.x - c.x) + (c.x - b.x) * (a.z - c.z);
            if (Math.abs(D) < 1e-6) continue;
            const grass = C.getY(i) - Math.max(C.getX(i), C.getZ(i)) > 0.05 ? 1 : 0;
            const x0 = Math.max(i0, Math.ceil(Math.min(a.x, b.x, c.x))), x1 = Math.min(i1 - 1, Math.floor(Math.max(a.x, b.x, c.x)));
            const z0 = Math.max(j0, Math.ceil(Math.min(a.z, b.z, c.z))), z1 = Math.min(j1 - 1, Math.floor(Math.max(a.z, b.z, c.z)));
            for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
              const s = ((b.z - c.z) * (x - c.x) + (c.x - b.x) * (z - c.z)) / D, t = ((c.z - a.z) * (x - c.x) + (a.x - c.x) * (z - c.z)) / D;
              if (s < -1e-4 || t < -1e-4 || s + t > 1.0001) continue;
              const y = s * a.y + t * b.y + (1 - s - t) * c.y, n = z * SIZE + x;
              if (y > to[n]) { to[n] = y; if (to === H) G[n] = grass; }
            }
          }
        });
      }
      const rnd = (x, z, f) => snow.noise(x * f, z * f);
      for (let z = j0; z < j1; z++) for (let x = i0; x < i1; x++) {
        const n = z * SIZE + x, wx = X0 + (x + 0.5) / k, wz = Z0 + (z + 0.5) / k;
        if (H[n] === OPEN && L[n] === OPEN) { data[n * 4] = data[n * 4 + 3] = half(OPEN); data[n * 4 + 1] = half(0.5); data[n * 4 + 2] = 0; continue; }
        let w = 0;
        for (const q of snow.warm) { const d = Math.hypot(wx - q.x, wz - q.z) / q.r; if (d < 1) w = Math.max(w, Math.min(1, (1 - d) * 2.2)); }
        data[n * 4] = half(H[n]); data[n * 4 + 1] = half(Math.min(1, Math.max(0, rnd(wx, wz, 0.35) * 0.65 + rnd(wx, wz, 1.9) * 0.35))); data[n * 4 + 2] = half(w); data[n * 4 + 3] = half(L[n]);
      }
      map.needsUpdate = true;
      /** Is world (x, y, z) under the open sky, with snow lying there? */
      snow.liesAt = (x, y, z) => {
        const i = Math.floor((x - X0) * k), j = Math.floor((z - Z0) * k); if (i < 0 || j < 0 || i >= SIZE || j >= SIZE) return false;
        if (H[j * SIZE + i] > y + 0.5) return false;
        return !snow.warm.some((q) => Math.hypot(x - q.x, z - q.z) < q.r * 0.8);
      };
      /** The built surface at (x, z), or -60 over open sky; leaves are not counted. */
      snow.topAt = (x, z) => { const i = Math.floor((x - X0) * k), j = Math.floor((z - Z0) * k); return i < 0 || j < 0 || i >= SIZE || j >= SIZE ? OPEN : H[j * SIZE + i]; };
      /** Is the highest surface at (x, z) grass? */
      snow.grassAt = (x, z) => { const i = Math.floor((x - X0) * k), j = Math.floor((z - Z0) * k); return i >= 0 && j >= 0 && i < SIZE && j < SIZE && H[j * SIZE + i] > OPEN && G[j * SIZE + i] === 1; };
      snow.leafAt = (x, z) => { const i = Math.floor((x - X0) * k), j = Math.floor((z - Z0) * k); return i < 0 || j < 0 || i >= SIZE || j >= SIZE ? OPEN : L[j * SIZE + i]; };
    },
  };
  return snow;
}
