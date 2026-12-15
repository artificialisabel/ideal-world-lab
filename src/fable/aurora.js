// The northern lights: long curtains of light that come out over the islands on snowy nights. They are slow, they
// never repeat, and they brighten and ripple wherever somebody flies close to them.
export function createAurora(kit) {
  const { THREE } = kit, { positionLocal, positionWorld, uv, uniform, vec3, float, mix, smoothstep, sin, time, attribute, length, abs, pow, mx_noise_float, vec2 } = THREE.TSL;
  const group = new THREE.Group(); group.name = 'fable-aurora'; group.visible = false;
  const glow = uniform(0), guest = uniform(new THREE.Vector3(0, -999, 0)), near = uniform(0), beat = uniform(0);
  // each curtain: a wandering line across the sky [x, z] with its foot at height y, h tall
  const curtains = [
    { y: 62, h: 64, hue: 0, pts: [[-190, -60], [-120, -118], [-40, -92], [20, -60], [72, -118], [140, -150], [230, -110]] },
    { y: 78, h: 78, hue: 0.45, pts: [[-210, -170], [-110, -215], [-10, -190], [60, -232], [150, -220], [240, -180]] },
    { y: 70, h: 56, hue: 0.8, pts: [[-150, 60], [-80, 22], [0, 74], [60, 120], [140, 92], [220, 40]] },
  ];
  curtains.forEach((c, n) => {
    const curve = new THREE.CatmullRomCurve3(c.pts.map(([x, z]) => new THREE.Vector3(x, c.y, z))), N = 160, ROWS = 6;
    const pos = [], uvs = [], idx = [], len = curve.getLength();
    for (let i = 0; i <= N; i++) { const p = curve.getPointAt(i / N); for (let j = 0; j <= ROWS; j++) { pos.push(p.x, c.y + (j / ROWS) * c.h, p.z); uvs.push((i / N) * (len / 100), j / ROWS); } }
    for (let i = 0; i < N; i++) for (let j = 0; j < ROWS; j++) { const a = i * (ROWS + 1) + j, b = a + ROWS + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(idx);
    const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false, toneMapped: false });
    const u = uv().x, v = uv().y, T = time.mul(0.05).add(n * 7.3);
    // the folds sway more towards the top
    const sway = mx_noise_float(vec2(u.mul(1.7), T)).mul(13).add(sin(u.mul(9).add(time.mul(0.35))).mul(2.4)).mul(v.mul(0.7).add(0.5));
    m.positionNode = positionLocal.add(vec3(sway.mul(0.5), sin(u.mul(2.2).add(T.mul(3))).mul(5), sway));
    const d = length(positionWorld.sub(guest)), close = smoothstep(8, 60, d).oneMinus().mul(near);
    const wave = sin(d.mul(0.22).sub(time.mul(3.2))).mul(0.5).add(0.5).mul(close);
    const rays = mx_noise_float(vec2(u.mul(16).add(sway.mul(0.06)), T.mul(2.2))).mul(0.5).add(0.5);
    const fine = mx_noise_float(vec2(u.mul(52), T.mul(4))).mul(0.5).add(0.5);
    const patches = smoothstep(0.32, 0.72, mx_noise_float(vec2(u.mul(0.9).sub(T.mul(0.8)), T.mul(0.6))).mul(0.5).add(0.5));
    const foot = smoothstep(0, 0.07, v), top = pow(float(1).sub(v), float(1.7));
    const ends = smoothstep(0.05, 0.7, u).mul(smoothstep(len / 100 - 0.7, len / 100 - 0.05, u).oneMinus());
    const green = vec3(0.16, 0.95, 0.56), teal = vec3(0.12, 0.62, 0.86), rose = vec3(0.92, 0.28, 0.62), violet = vec3(0.45, 0.3, 0.95);
    const low = mix(green, teal, float(c.hue).mul(0.7)), high = mix(violet, rose, smoothstep(0.35, 0.75, patches.mul(rays)));
    m.colorNode = mix(low, high, smoothstep(0.12, 0.75, v)).add(vec3(0.5, 0.42, 0.28).mul(wave));
    m.opacityNode = foot.mul(top).mul(ends).mul(patches.mul(0.85).add(0.15)).mul(rays.mul(0.75).add(fine.mul(0.35))).mul(float(0.62).add(beat.mul(0.16)).add(wave.mul(0.9)).add(close.mul(0.3))).mul(glow);
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = -1; group.add(mesh);
  });

  const lines = curtains.map((c) => new THREE.CatmullRomCurve3(c.pts.map(([x, z]) => new THREE.Vector3(x, 0, z))).getSpacedPoints(70).map((p) => [p.x, p.z, c.y, c.y + c.h]));
  let was = 0, clock = 0;
  const api = {
    group,
    /** 0..1, how bright they are: they need darkness and fallen snow. */
    level: 0,
    /** 0..1, how close the visitor is to a curtain (1: flying through it). For sound. */
    touch: 0,
    /** the harbour band, {active, beat} */
    dance: null,
    update(dt, t, visitor) {
      clock += dt;
      const want = kit.night.level > 0.5 && kit.snow.level > 0.5 ? Math.min(1, (kit.snow.level - 0.5) * 2) * (kit.night.level > 0.9 ? 1 : 0.35) : 0;
      api.level += (want - api.level) * Math.min(1, dt * (clock < 5 ? 4 : 0.5)); if (api.level < 0.004 && !want) api.level = 0;
      group.visible = api.level > 0; glow.value = api.level;
      let d = 1e9;
      if (visitor && group.visible) { guest.value.copy(visitor); for (const L of lines) for (const [x, z, y0, y1] of L) { const dy = visitor.y < y0 ? y0 - visitor.y : visitor.y > y1 ? visitor.y - y1 : 0; d = Math.min(d, Math.hypot(visitor.x - x, visitor.z - z, dy)); } }
      api.touch = api.level * Math.max(0, Math.min(1, 1 - (d - 8) / 34));
      was += ((d < 75 ? 1 : 0) - was) * Math.min(1, dt * 1.2); near.value = was;
      beat.value = api.dance && api.dance.active ? api.dance.active * Math.abs(Math.sin((api.dance.beat * Math.PI) / 2)) : 0; // when there's music, they can hear it too
    },
  };
  return api;
}
