// Drizzle, Gerald's niece: a very small rain cloud who visits by day in spring and summer. She waits near you,
// raining on one patch of grass, and after a while edges nearer. Walk under her and she comes along, and flowers come up wherever the two of you go.
// When she has rained herself white she leaves a rainbow over the flowers and goes off to sea for a drink.
import { PAL } from './kit.js';

const DROPS = 130, FLOWERS = 230, SHOWER = 48, HIGH = 3.9; // seconds of rain in her, and how far up she floats
const PETALS = [0xff8fa3, 0xffd166, 0xfff6e0, 0xb79cf0, 0xff9f5a, 0x8ec9ff];
const HELLO = ['Oh! Hello, Drizzle.', 'It\'s only Drizzle. She means well.', 'I wondered who\'d watered my shoes.', 'Bring her round by the beans, would you?', 'Does Gerald know she\'s out?', 'That\'s the good rain, that is. Mind the puddles.'];

export function createDrizzle(kit, groundNear, lookDown, folk) {
  const { THREE, Builder, snow } = kit;
  const group = new THREE.Group(); group.name = 'fable-drizzle';
  const d = new THREE.Object3D(), col = new THREE.Color(), zero = new THREE.Matrix4().makeScale(0, 0, 0);

  // ---- herself: grey while there is rain in her, white when there isn't ----
  const cloud = new THREE.Group(); cloud.visible = false; group.add(cloud);
  const tint = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, emissive: 0x8fa3b8, emissiveIntensity: 0.22 });
  { const b = new Builder(), top = new THREE.Color(0xffffff), belly = new THREE.Color(0xa9bdd4);
    for (const [x, y, z, r] of [[0, 0.06, 0, 0.72], [-0.72, -0.06, 0.02, 0.5], [0.74, -0.04, -0.04, 0.54], [0.3, 0.42, -0.1, 0.5], [-0.34, 0.34, -0.12, 0.46], [1.2, -0.14, 0, 0.3], [-1.16, -0.16, 0.02, 0.28], [0.1, -0.04, -0.5, 0.5]])
      b.ball(r, 2, { pos: [x, y, z], scale: [1, 0.76, 0.92], rot: [x, z, 0], colorFn: (px, py, pz, c, nx, ny) => c.copy(belly).lerp(top, Math.max(0, Math.min(1, ny * 0.8 + 0.55 + py * 0.3))) });
    const m = new THREE.Mesh(b.geometry(), tint); m.castShadow = true; cloud.add(m); }
  const eyes = new THREE.Group(); cloud.add(eyes);
  { const dark = new THREE.MeshBasicMaterial({ color: 0x27303f }), pink = new THREE.MeshBasicMaterial({ color: 0xf7a6ae }), ball = new THREE.IcosahedronGeometry(1, 2);
    for (const s of [-1, 1]) {
      const e = new THREE.Mesh(ball, dark); e.position.set(s * 0.21, 0.02, 0.655); e.scale.set(0.05, 0.07, 0.03); eyes.add(e);
      const c = new THREE.Mesh(ball, pink); c.position.set(s * 0.37, -0.1, 0.6); c.scale.set(0.075, 0.045, 0.03); cloud.add(c);
    } }

  // ---- her rain ----
  const rain = new THREE.InstancedMesh(new THREE.BoxGeometry(0.02, 0.3, 0.02), kit.fadeNear(new THREE.MeshBasicNodeMaterial({ color: 0xd4f1ff, transparent: true, opacity: 0.62, depthWrite: false, toneMapped: false }), 1, 3), DROPS);
  const ringGeo = new THREE.RingGeometry(0.78, 1, 14); ringGeo.rotateX(-Math.PI / 2);
  const rings = new THREE.InstancedMesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xeaffff, transparent: true, opacity: 0.45, depthWrite: false, toneMapped: false }), 14);
  for (const m of [rain, rings]) { m.frustumCulled = false; m.visible = false; group.add(m); }
  const drops = Array.from({ length: DROPS }, () => ({ x: 0, y: 0, z: 0, to: 0, on: false })), splashes = Array.from({ length: 14 }, () => ({ x: 0, y: 0, z: 0, age: 9 })); let nextSplash = 0;
  const floorUnder = (x, z) => Math.max(snow.topAt(x, z), snow.leafAt(x, z)); // rain stops at the first thing it meets

  // ---- the flowers ----
  const bloomGeo = (() => { const b = new Builder(); for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283; b.ball(0.055, 1, { pos: [Math.sin(a) * 0.062, 0.245, Math.cos(a) * 0.062], scale: [1, 0.42, 1], color: 0xffffff }); } return b.geometry(); })();
  const stemGeo = (() => { const b = new Builder(); b.cyl(0.009, 0.013, 0.24, 4, { pos: [0, 0.12, 0], color: 0x4f9a5c }); for (const s of [-1, 1]) b.ball(0.05, 0, { pos: [s * 0.045, 0.06, 0], scale: [1.2, 0.3, 0.5], rot: [0, 0, s * 0.5], color: 0x5fae66 }); b.ball(0.036, 1, { pos: [0, 0.262, 0], scale: [1, 0.7, 1], color: 0xf7c548 }); return b.geometry(); })();
  const fm = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 });
  const blooms = new THREE.InstancedMesh(bloomGeo, fm(), FLOWERS), stems = new THREE.InstancedMesh(stemGeo, fm(), FLOWERS);
  for (const m of [blooms, stems]) { m.frustumCulled = false; m.receiveShadow = true; m.visible = false; group.add(m); for (let i = 0; i < FLOWERS; i++) m.setMatrixAt(i, zero); }
  for (let i = 0; i < FLOWERS; i++) blooms.setColorAt(i, col.set(PETALS[(i * 5 + (i >> 3)) % PETALS.length]));
  const bed = Array.from({ length: FLOWERS }, () => ({ x: 0, y: -999, z: 0, age: -1, s: 1, yaw: 0 })); let sown = 0, sowing = 0;

  // ---- umbrellas for whoever she passes over ----
  const brolly = (odd) => { const b = new Builder(), N = 8;
    for (let i = odd; i < N; i += 2) { const a = (i / N) * 6.283, a2 = ((i + 1) / N) * 6.283, g = new THREE.BufferGeometry(), P = []; const at = (ang, r, y) => [Math.sin(ang) * r, y, Math.cos(ang) * r];
      const tri = (p, q, r) => { P.push(...p, ...q, ...r); P.push(...p, ...r, ...q); };
      tri(at(0, 0, 0.3), at(a, 0.36, 0.21), at(a2, 0.36, 0.21)); tri(at(a, 0.36, 0.21), at(a, 0.6, 0), at(a2, 0.6, 0)); tri(at(a, 0.36, 0.21), at(a2, 0.6, 0), at(a2, 0.36, 0.21));
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); b.add(g, { color: odd ? 0xfff4dc : 0xffffff }); }
    return b.geometry(); };
  const poleGeo = (() => { const b = new Builder(); b.cyl(0.016, 0.016, 1.1, 5, { pos: [0, -0.25, 0], color: 0x7a4b2c }); b.ball(0.025, 1, { pos: [0, 0.32, 0], color: 0x7a4b2c }); return b.geometry(); })();
  const tops = new THREE.InstancedMesh(brolly(0), fm(), 8), panels = new THREE.InstancedMesh(brolly(1), fm(), 8), poles = new THREE.InstancedMesh(poleGeo, fm(), 8), held = Array.from({ length: 8 }, () => ({ who: null, k: 0 }));
  for (const m of [tops, panels, poles]) { m.frustumCulled = false; m.castShadow = true; m.visible = false; group.add(m); }
  [PAL.coral, PAL.teal, 0xf2b544, PAL.lilac, 0x6f9fe0, 0xe98aa5, 0x77b06a, 0xd9662f].forEach((c, i) => tops.setColorAt(i, col.set(c)));

  // ---- the rainbow ----
  const bowMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false });
  const bow = (() => { const b = new Builder(); [PAL.coral, 0xf79a55, PAL.canvas, PAL.grassLight, PAL.teal, 0x6f9fe0, PAL.lilac].forEach((c, i) => b.add(new THREE.RingGeometry(3.5 - (i + 1) * 0.13, 3.5 - i * 0.13, 40, 1, 0, Math.PI), { color: c })); return new THREE.Mesh(b.geometry(), bowMat); })();
  bow.renderOrder = 4; bow.visible = false; group.add(bow);

  const eye = new THREE.Vector3(), pos = cloud.position, goal = new THREE.Vector3();
  // draw everything once, too small to see, while the page is still opening: then nothing has to be prepared when she arrives
  const parts = [cloud, rain, rings, blooms, stems, tops, panels, poles, bow]; let ready = 0; cloud.scale.setScalar(0.0001); bow.scale.setScalar(0.0001);
  cloud.traverse((o) => { o.frustumCulled = false; }); bow.frustumCulled = false; for (const o of parts) o.visible = true;
  blooms.onBeforeRender = rain.onBeforeRender = (_r, _s, cam) => { if (cam.isPerspectiveCamera) { eye.setFromMatrixPosition(cam.matrixWorld); ready++; } };
  let wait = 14, size = 0, clock = 0, shine = 0, hello = Math.floor(Math.random() * HELLO.length), blink = 3, called = false, visiting = false, drew = false, aside = 0; const stood = new THREE.Vector3();
  const open = (x, z, y) => { const g = groundNear(x, z, y); return g !== null && snow.topAt(x, z) < g + 0.35 && snow.leafAt(x, z) < g; };

  function arrive(v) { // a patch of grass under open sky, a few steps from the visitor
    for (let k = 0; k < 40; k++) {
      const a = Math.random() * 6.283, r = 3.6 + Math.random() * 3, x = v.x + Math.sin(a) * r, z = v.z + Math.cos(a) * r;
      if (!open(x, z, v.y) || !snow.grassAt(x, z) || ![0, 1, 2, 3].every((i) => open(x + Math.sin(i * 1.57) * 1.1, z + Math.cos(i * 1.57) * 1.1, v.y))) continue;
      goal.set(x, groundNear(x, z, v.y) + HIGH, z);
      if (api.state === 'away') size = 0, pos.set(x + Math.sin(a) * 16, goal.y + 7, z + Math.cos(a) * 16);
      api.state = 'waiting'; clock = 0; return true;
    }
    return false;
  }
  function leave() { api.state = 'leaving'; clock = 0; }
  function sow(x, z, y) { for (let k = api.tracing ? 6 : 1; k > 0 && !plant(x, z, y); k--); }
  function plant(x, z, y) {
    const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * (api.tracing ? 0.42 : 1.15), fx = x + Math.sin(a) * r, fz = z + Math.cos(a) * r, g = groundNear(fx, fz, y);
    if (g === null || !snow.grassAt(fx, fz) || Math.abs(snow.topAt(fx, fz) - g) > 0.3 || bed.some((q) => q.age >= 0 && Math.hypot(q.x - fx, q.z - fz) < (api.tracing ? 0.2 : 0.27) * (q.s + 0.2))) return false; // a little room each
    const f = bed[sown]; if (f.age < 0) api.flowers++; Object.assign(f, { x: fx, y: Math.max(g, snow.topAt(fx, fz)) - 0.02, z: fz, age: 0, gone: false, s: api.tracing ? 0.95 + Math.random() * 0.3 : 0.8 + Math.random() * 0.75, yaw: Math.random() * 6 }); sown = (sown + 1) % FLOWERS; return true;
  }

  const api = {
    group, position: pos, /** 'away', 'waiting' (near the visitor), 'following' or 'leaving' */ state: 'away',
    /** how much rain she has left, 0..1 */ rain: 1, /** how many flowers are out */ flowers: 0,
    /** Set while the visitor draws a pattern: she keeps right overhead and the flowers come up in a narrow, close line. */ tracing: false,
    /** called when she takes a liking to the visitor */ onFollow: null, /** called with {position, flowers} as the rainbow comes out */ onRainbow: null,
    /** where Gerald is (world), and whether she is with him */ uncle: null, get visiting() { return visiting && api.state === 'following'; },
    /** Is the weather right for her? */
    get possible() { return kit.night.level < 0.45 && snow.level < 0.15 && (snow.blossom || snow.leaves < 0.2); },
    /** Ask for rain: she comes straight away, if it is a spring or summer day. Returns whether she will. */
    call() { if (!api.possible) return false; if (api.state === 'away' || api.state === 'leaving') { called = true; wait = 0; api.rain = 1; } return true; },
    /** A clean lawn for a new drawing: the flowers fold up (in about a second), the rainbow goes, and she is away with a full load of rain until `call()`. */
    newPage() { for (const f of bed) if (f.age >= 0) f.gone = true; shine = Math.min(shine, 1); api.state = 'away'; api.rain = 1; api.tracing = false; called = visiting = drew = false; aside = clock = 0; wait = 70; },
    update(dt, t, v) {
      if (!dt) return;
      if (ready < 6) return;
      if (!snow.ready) lookDown();
      if (bow.scale.x < 1) { bow.scale.setScalar(1); for (const o of parts) o.visible = false; }
      const floor = v ? groundNear(v.x, v.z, v.y) : null, here = floor !== null && api.possible; clock += dt;
      if (api.state === 'away') {
        if (here && (wait -= dt) <= 0) { lookDown(); api.rain = 1; if (!arrive(v)) wait = called ? 0.5 : 4; else called = false; }
      } else if (api.state === 'waiting') {
        const away = v ? Math.hypot(v.x - pos.x, v.z - pos.z) : 99;
        if (!here || clock > 100) leave();
        else if (away < 1.7 && size > 0.9) { api.state = 'following'; clock = 0; if (api.onFollow) api.onFollow(); }
        else if (Math.hypot(v.x - goal.x, v.z - goal.z) > 13 && !arrive(v)) leave();
        else if (clock > 20 && away < 9) { // shy, but curious: she edges nearer
          const k = (dt * 0.45) / Math.max(0.5, away), x = goal.x + (v.x - goal.x) * k, z = goal.z + (v.z - goal.z) * k; goal.set(x, Math.max(floor + HIGH, Math.min(floor + 9, floorUnder(x, z) + 1.3)), z);
        }
      } else if (api.state === 'following') {
        if (!here) leave();
        else {
          goal.set(v.x, Math.max(floor + HIGH, Math.min(floor + 9, floorUnder(v.x, v.z) + 1.3)), v.z);
          const uncle = api.uncle && Math.hypot(api.uncle.x - pos.x, api.uncle.z - pos.z) < 7.5;
          if (uncle !== visiting) { visiting = uncle; if (uncle) folk.remark('archive-noor', 'He gave her some of his! Did you SEE?'); }
          // a drawing has just been finished: she floats off to the side, so that it can be seen, until the visitor walks on
          if (drew && !api.tracing) { aside = 18; stood.copy(v); }
          drew = api.tracing; aside = api.tracing || Math.hypot(v.x - stood.x, v.z - stood.z) > 1.2 ? 0 : Math.max(0, aside - dt);
          if (aside > 0) { const s = api.spot && api.spot.position, at = s && Math.hypot(v.x - s.x, v.z - s.z) < 9 ? [s.x - 2, s.z - 8.6] : [v.x - 5, v.z - 5]; goal.set(at[0], Math.max(floor + HIGH, Math.min(floor + 9, floorUnder(...at) + 1.3)), at[1]); }
          if (size > 0.9) api.rain = uncle ? Math.min(1, api.rain + dt / 7) : Math.max(0, api.rain - dt / SHOWER); // Gerald tops her up
          if (api.rain === 0) {
            if (aside > 0) bow.position.set(v.x, floor - 0.3, v.z); else bow.position.set(pos.x, floor - 0.3, pos.z); bow.rotation.y = Math.atan2(eye.x - pos.x, eye.z - pos.z); shine = 16;
            if (api.onRainbow) api.onRainbow({ position: bow.position, flowers: api.flowers }); leave();
          }
        }
      } else if (clock > 9) { api.state = 'away'; wait = api.rain > 0.5 ? 70 : 150; }

      // moving about: quick to set off, slow to arrive, bobbing a little
      const going = api.state === 'leaving'; if (going) { pos.y += dt * (clock > 2 ? 1.1 : 0.2); pos.x += dt * Math.min(clock, 3) * 0.5; }
      else if (api.state !== 'away') { const k = Math.min(1, dt * (api.state === 'following' && !aside ? (api.tracing ? 5 : 2.1) : 0.75)); pos.x += (goal.x - pos.x) * k; pos.z += (goal.z - pos.z) * k; pos.y += (goal.y + Math.sin(t * 1.3) * 0.1 - pos.y) * Math.min(1, dt * 1.6); }
      size += ((api.state === 'away' || (going && clock > 5) ? 0 : 1) - size) * Math.min(1, dt * 1.3); cloud.visible = size > 0.02;
      const wet = going ? 0 : 1;
      if (cloud.visible) {
        cloud.scale.setScalar(size * (0.82 + 0.2 * api.rain)); tint.color.setScalar(1 - 0.3 * api.rain); tint.emissiveIntensity = 0.34 - 0.16 * api.rain;
        const want = Math.atan2(eye.x - pos.x, eye.z - pos.z); cloud.rotation.y += Math.atan2(Math.sin(want - cloud.rotation.y), Math.cos(want - cloud.rotation.y)) * Math.min(1, dt * 2.5); cloud.rotation.z = Math.sin(t * 0.9) * 0.04;
        blink -= dt; if (blink < 0) blink = 2 + Math.random() * 3; eyes.scale.y = blink < 0.12 ? 0.15 : 1;
      }

      // rain
      let any = false; const heavy = api.state === 'following' ? 0.45 + 0.55 * api.rain : 0.45;
      if (wet && size > 0.6 || rain.visible) {
        for (let i = 0; i < DROPS; i++) {
          const q = drops[i];
          if (q.on) { q.y -= dt * 8.5; if (q.y < q.to) { q.on = false; if (i % 4 === 0) { Object.assign(splashes[nextSplash], { x: q.x, y: q.to + 0.04, z: q.z, age: 0 }); nextSplash = (nextSplash + 1) % splashes.length; } } }
          else if (wet && size > 0.6 && i / DROPS < heavy && Math.random() < dt * 7) { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * 1.05; q.x = pos.x + Math.sin(a) * r; q.z = pos.z + Math.cos(a) * r * 0.75; q.y = pos.y - 0.35; q.to = Math.max(floorUnder(q.x, q.z), pos.y - 14); q.on = q.to < q.y; }
          if (q.on) { any = true; d.position.set(q.x, q.y, q.z); d.rotation.set(0, 0, 0); d.scale.setScalar(1); d.updateMatrix(); rain.setMatrixAt(i, d.matrix); } else rain.setMatrixAt(i, zero);
        }
        splashes.forEach((s, i) => { s.age += dt * 2.6; if (s.age > 1) rings.setMatrixAt(i, zero); else { any = true; d.position.set(s.x, s.y, s.z); d.rotation.set(0, 0, 0); d.scale.setScalar(0.03 + s.age * 0.13); d.updateMatrix(); rings.setMatrixAt(i, d.matrix); } });
        rain.instanceMatrix.needsUpdate = rings.instanceMatrix.needsUpdate = true; rain.visible = rings.visible = any;
      }

      // flowers: more of them while she is following, a small patch while she waits
      if (wet && size > 0.9 && v && !aside) { sowing += dt * (api.state === 'following' ? (api.tracing ? 5.2 : 5) : clock < 16 ? 1.3 : 0); while (sowing > 1) { sowing--; sow(pos.x, pos.z, v.y); } }
      const fade = snow.level > 0.1 || (!snow.blossom && snow.leaves > 0.6); let live = false;
      for (let i = 0; i < FLOWERS; i++) {
        const f = bed[i]; if (f.age < 0) continue;
        live = true; f.age += dt; if (fade || f.gone) f.s -= dt * (f.gone ? 1.4 : 0.25); if (f.s <= 0.02) { f.age = -1; api.flowers--; stems.setMatrixAt(i, zero); blooms.setMatrixAt(i, zero); continue; }
        const g = Math.min(1, f.age / 0.9), up = g >= 1 ? 1 + Math.exp(-(f.age - 0.9) * 4) * Math.sin((f.age - 0.9) * 12) * 0.18 : g * g * (3 - 2 * g);
        d.position.set(f.x, f.y, f.z); d.rotation.set(Math.sin(t * 1.4 + f.x) * 0.07, f.yaw, Math.cos(t * 1.1 + f.z) * 0.07); d.scale.set(f.s * up, f.s * up, f.s * up); d.updateMatrix(); stems.setMatrixAt(i, d.matrix); blooms.setMatrixAt(i, d.matrix);
      }
      blooms.visible = stems.visible = live; if (live) blooms.instanceMatrix.needsUpdate = stems.instanceMatrix.needsUpdate = true;

      // umbrellas
      if (wet && size > 0.6) for (const p of folk.within(pos, 2.1)) {
        if (held.some((h) => h.who === p)) continue; const h = held.find((q) => !q.who); if (!h) break;
        h.who = p; h.k = 0; folk.remark(p.id, HELLO[hello = (hello + 1) % HELLO.length]);
      }
      let up = false;
      held.forEach((h, i) => {
        const p = h.who; if (!p) { tops.setMatrixAt(i, zero); panels.setMatrixAt(i, zero); poles.setMatrixAt(i, zero); return; }
        const under = wet && size > 0.6 && Math.hypot(p.pos.x - pos.x, p.pos.z - pos.z) < 2.6; h.k = Math.max(0, Math.min(1, h.k + (under ? dt * 2.6 : -dt * 0.9))); if (!under && h.k === 0) h.who = null;
        up = true; const s = p.s, e = h.k * h.k * (3 - 2 * h.k), side = 0.27 * s;
        d.position.set(p.pos.x + Math.cos(p.yaw) * side, p.pos.y + (p.hat ? 1.5 : 1.38) * s, p.pos.z - Math.sin(p.yaw) * side); d.rotation.set(0, p.yaw, -0.1); d.scale.set(s * (0.12 + 0.88 * e) * Math.min(1, h.k * 8), s * Math.min(1, h.k * 8) * (1.5 - 0.5 * e), s * (0.12 + 0.88 * e) * Math.min(1, h.k * 8)); d.updateMatrix(); tops.setMatrixAt(i, d.matrix); panels.setMatrixAt(i, d.matrix);
        d.scale.setScalar(s * Math.min(1, h.k * 8)); d.updateMatrix(); poles.setMatrixAt(i, d.matrix);
      });
      if (up || tops.visible) { tops.instanceMatrix.needsUpdate = panels.instanceMatrix.needsUpdate = poles.instanceMatrix.needsUpdate = true; } tops.visible = panels.visible = poles.visible = up;

      shine = Math.max(0, shine - dt); bow.visible = shine > 0; if (bow.visible) bowMat.opacity = Math.min(1, (16 - shine) / 3, shine / 4) * 0.55;
    },
  };
  return api;
}
