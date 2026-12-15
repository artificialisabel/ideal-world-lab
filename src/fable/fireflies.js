// Summer nights: fireflies drift about wherever you walk. If you stand still for a little while they come together
// and draw you something, hold it for a few breaths, and go back to what they were doing.
const ring = (n, f) => Array.from({ length: n + 1 }, (_, i) => f((i / n) * Math.PI * 2));
const DRAWINGS = [
  ['a paper boat', [[[-0.95, 0], [-0.5, -0.45], [0.5, -0.45], [0.95, 0], [-0.95, 0]], [[-0.48, 0], [0, 0.68], [0.48, 0]], [[0, 0.68], [0, 0]]]],
  ['a whale', [[[-1, -0.02], [-0.92, 0.24], [-0.62, 0.42], [-0.2, 0.44], [0.2, 0.3], [0.55, 0.08], [0.78, 0.1], [0.86, 0.36], [1.08, 0.46], [1.0, 0.2], [1.14, 0.02], [0.88, 0.02], [0.66, -0.12], [0.2, -0.3], [-0.4, -0.36], [-0.84, -0.24], [-1, -0.02]], [[-0.62, 0.5], [-0.66, 0.72], [-0.82, 0.8]], [[-0.62, 0.5], [-0.56, 0.74], [-0.4, 0.8]], [[-0.7, 0.1], [-0.66, 0.1]], [[-0.3, -0.12], [-0.12, -0.52], [0.06, -0.14]]]],
  ['a kite', [[[0, 0.8], [0.45, 0.25], [0, -0.35], [-0.45, 0.25], [0, 0.8]], [[0, 0.8], [0, -0.35]], [[-0.45, 0.25], [0.45, 0.25]], [[0, -0.35], [0.14, -0.5], [-0.06, -0.66], [0.16, -0.82], [0.02, -1]]]],
  ['a heart', [ring(40, (a) => [0.052 * 16 * Math.sin(a) ** 3, 0.052 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) + 0.1])]],
  ['a lighthouse', [[[-0.3, -0.8], [-0.17, 0.3], [0.17, 0.3], [0.3, -0.8], [-0.3, -0.8]], [[-0.27, 0.3], [0.27, 0.3]], [[-0.14, 0.3], [-0.14, 0.55], [0.14, 0.55], [0.14, 0.3]], [[-0.22, 0.55], [0, 0.82], [0.22, 0.55], [-0.22, 0.55]], [[0.28, 0.45], [0.95, 0.62]], [[0.28, 0.4], [0.95, 0.22]], [[-0.28, 0.45], [-0.95, 0.62]], [[-0.28, 0.4], [-0.95, 0.22]]]],
  ['a star', [Array.from({ length: 11 }, (_, i) => { const a = (i / 10) * Math.PI * 2, r = i % 2 ? 0.38 : 0.92; return [Math.sin(a) * r, Math.cos(a) * r]; })]],
];
const N = 130, USED = 82;
const spread = (lines) => { // the same distance apart all the way along
  const len = (l) => l.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - l[i][0], p[1] - l[i][1]), 0), total = lines.reduce((s, l) => s + len(l), 0), out = [];
  for (const l of lines) { const L = len(l), n = Math.max(2, Math.round((L / total) * USED)); for (let k = 0; k < n; k++) { let s = (k / (n - 1)) * L, i = 1; while (i < l.length - 1 && s > Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1])) { s -= Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); i++; } const q = Math.min(1, s / (Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]) || 1)); out.push([l[i - 1][0] + (l[i][0] - l[i - 1][0]) * q, l[i - 1][1] + (l[i][1] - l[i - 1][1]) * q]); } }
  return out.slice(0, N);
};

export function createFireflies(kit, groundNear, lookDown) {
  const { THREE, snow } = kit, group = new THREE.Group(); group.name = 'fable-fireflies'; group.visible = false;
  const cores = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.02, 0), new THREE.MeshBasicMaterial({ color: 0xfff3b0, toneMapped: false }), N);
  const glows = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.085, 2), kit.haloMaterial(0xe6f06a, 0.75, 0.2, 1.2), N);
  for (const m of [cores, glows]) { m.frustumCulled = false; group.add(m); }
  const drawings = DRAWINGS.map(([name, lines]) => ({ name, pts: spread(lines) }));
  const flies = Array.from({ length: N }, (_, i) => ({ x: 0, y: -999, z: 0, ax: 0, ay: 0, az: 0, ph: (i * 2.39996) % 6.283, sp: 0.5 + ((i * 0.37) % 1) * 0.7, on: false }));
  const d = new THREE.Object3D(), forward = new THREE.Vector3(0, 0, -1), centre = new THREE.Vector3(), right = new THREE.Vector3(), eye = new THREE.Vector3(), ray = new THREE.Vector3(); let view = null, SIZE = 0.95;
  cores.onBeforeRender = (_r, _s, cam) => { if (!cam.isPerspectiveCamera) return; cam.getWorldDirection(forward); eye.setFromMatrixPosition(cam.matrixWorld); view = cam; };
  let out = 0, still = 0, hold = 0, n = Math.floor(Math.random() * drawings.length), shown = 0, asked = 0;
  const api = {
    group, /** what they are drawing just now ('a whale'), or null */ drawing: null, /** called with that name as a drawing comes together */ onDrawing: null,
    /** Somebody has come specially: the next drawing starts after about two seconds of standing still, whoever is talking. */
    invite() { asked = 60; },
    update(dt, t, visitor, pace, talking = false) {
      asked = Math.max(0, asked - dt);
      const summer = kit.night.level > 0.5 && snow.leaves < 0.2 && snow.level < 0.2;
      out = Math.max(0, Math.min(1, out + (summer && visitor ? dt : -dt) / 3)); group.visible = out > 0;
      if (!group.visible || !visitor) { still = 0; api.drawing = null; hold = 0; return; }
      const floor = groundNear(visitor.x, visitor.z, visitor.y), afoot = floor !== null;
      still = pace < 0.25 && afoot ? still + dt : 0; if (asked > 0) { if (still > 0 && still < 5) still = 5; } else if (talking && hold <= 0) still = Math.min(still, 5); // not while somebody is speaking
      if (hold > 0) { hold -= dt; if (hold <= 0 || still === 0) { hold = 0; still = -9; api.drawing = null; n = (n + 1) % drawings.length; } }
      else if (still > 7 && out >= 1) {
        lookDown(); // the map of what stands where (snow.js)
        right.set(-forward.z, 0, forward.x); if (right.lengthSq() < 0.01) right.set(1, 0, 0); right.normalize();
        // somewhere on the screen with room for it and nothing in front: beside the visitor, or, on a narrow phone, in front of them
        let found = false;
        const free = (x, y, z) => snow.topAt(x, z) < y - 0.15 && snow.leafAt(x, z) < y - 0.15, away = Math.hypot(visitor.x - eye.x, visitor.z - eye.z);
        for (const [nx, ny] of !view ? [] : view.aspect < 1 ? [[0, -0.12], [0, 0.1]] : [[0.36, 0.22], [-0.36, 0.22], [0.5, 0.22], [-0.5, 0.22], [0.3, 0.5]]) {
          ray.set(nx, ny, 0.5).unproject(view).sub(eye); const flat = Math.hypot(ray.x, ray.z); if (flat < 0.05) continue;
          const narrow = view.aspect < 1; SIZE = narrow ? Math.min(0.6, away * 0.6 * Math.tan((view.fov * Math.PI) / 360) * view.aspect * 0.72) : 0.95;
          for (const more of narrow ? [-0.4 * away] : [2.6, 1.4, 4]) {
            const far = away + more, x = eye.x + (ray.x / flat) * far, z = eye.z + (ray.z / flat) * far, y = eye.y + (ray.y / flat) * far;
            if (y < floor + SIZE * (narrow ? 0.4 : 0.95) || y > floor + 5) continue;
            let ok = true;
            for (let k = -1; k <= 1 && ok; k += 0.25) { const ex = x + right.x * k * SIZE, ez = z + right.z * k * SIZE; for (let u = 0.35; u <= 1 && ok; u += 0.08) for (const h of narrow ? [0] : [-0.7, 0.5]) if (!free(eye.x + (ex - eye.x) * u, eye.y + (y + h * SIZE - eye.y) * u, eye.z + (ez - eye.z) * u)) { ok = false; break; } }
            if (ok) { centre.set(x, y, z); found = true; break; }
          }
          if (found) break;
        }
        if (!found) { still = 2; return; } // turn round, or try again in a moment
        asked = 0; hold = 13; api.drawing = drawings[n].name;
        if (api.onDrawing) api.onDrawing(api.drawing);
      }
      shown = Math.max(0, Math.min(1, shown + (hold > 0 ? dt : -dt) / 1.5));
      const pts = drawings[n].pts;
      for (let i = 0; i < N; i++) {
        const f = flies[i];
        if (!f.on || Math.hypot(f.x - visitor.x, f.z - visitor.z) > 19 || Math.abs(f.y - visitor.y) > 14) {
          const a = Math.random() * 6.283, r = 2 + Math.sqrt(Math.random()) * 14, x = visitor.x + Math.sin(a) * r, z = visitor.z + Math.cos(a) * r, g = groundNear(x, z, visitor.y);
          f.on = g !== null; if (f.on) { f.ax = f.x = x; f.az = f.z = z; f.ay = f.y = g + 0.4 + Math.random() * 1.9; }
        }
        if (!f.on) { d.position.set(0, -999, 0); d.scale.setScalar(0.0001); d.updateMatrix(); cores.setMatrixAt(i, d.matrix); glows.setMatrixAt(i, d.matrix); continue; }
        const q = hold > 0 && i < pts.length ? pts[i] : null;
        let gx = f.ax + Math.sin(t * 0.31 * f.sp + f.ph) * 1.5, gy = f.ay + Math.sin(t * 0.53 * f.sp + f.ph * 2) * 0.45, gz = f.az + Math.cos(t * 0.27 * f.sp + f.ph * 3) * 1.5, k = 0.8;
        if (q) { gx = centre.x + right.x * q[0] * SIZE + Math.sin(t * 2 + f.ph) * 0.012; gy = centre.y + q[1] * SIZE + Math.cos(t * 1.7 + f.ph) * 0.012; gz = centre.z + right.z * q[0] * SIZE; k = 2.4; }
        const u = Math.min(1, dt * k); f.x += (gx - f.x) * u; f.y += (gy - f.y) * u; f.z += (gz - f.z) * u;
        const blink = Math.max(0, Math.sin(t * (1.1 + f.sp * 0.5) + f.ph * 4)) ** 0.6, s = out * (q ? Math.max(blink * (1 - shown), shown * (0.8 + 0.2 * Math.sin(t * 3 + f.ph * 5))) : blink * (hold > 0 ? 0.45 : 1)) + 0.0001;
        d.position.set(f.x, f.y, f.z); d.scale.setScalar(q ? s * (1 - shown * (1 - Math.min(1, SIZE * 1.15))) : s); d.updateMatrix(); cores.setMatrixAt(i, d.matrix); glows.setMatrixAt(i, d.matrix);
      }
      cores.instanceMatrix.needsUpdate = glows.instanceMatrix.needsUpdate = true;
    },
  };
  return api;
}
