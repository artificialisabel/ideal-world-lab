// Fable — Claude Fable's avatar in Common Sky.
// A small lantern-headed storyteller: ivory robe with a coral hem, a golden aviator
// scarf, flight goggles pushed up on the forehead, a slowly turning crown of coral
// sparks, and an open book whose pages keep lifting off and circling like paper birds.
// It hovers a hand's breadth above the ground, turns to face whoever flies near, and waves.
import { PAL } from './kit.js';

export function createFableAvatar(kit, { scale = 1 } = {}) {
  const { THREE, Builder } = kit;
  const group = new THREE.Group();
  group.name = 'fable-avatar';
  const rig = new THREE.Group(); // hovers + turns
  group.add(rig);
  rig.scale.setScalar(scale);

  const cream = 0xffe6c2, ink = 0x2b2233;

  // ---- body ---------------------------------------------------------
  const body = new THREE.Group();
  rig.add(body);
  {
    const B = new Builder();
    // robe, with a soft scalloped flare
    B.cyl(0.3, 0.74, 1.25, 12, { pos: [0, 0.95, 0], color: PAL.ivory, flat: false, colorFn: (x, y, z, c) => { if (y < 0.52) c.set(PAL.coral); else if (y < 0.62) c.set(PAL.ivory); else if (y < 0.68) c.set(PAL.teal); } });
    B.cyl(0.74, 0.7, 0.1, 12, { pos: [0, 0.3, 0], color: PAL.coralDeep, flat: false });
    B.cyl(0.68, 0.755, 0.22, 12, { pos: [0, 0.46, 0], color: PAL.coral, flat: false, open: true });
    B.cyl(0.645, 0.66, 0.06, 12, { pos: [0, 0.63, 0], color: PAL.teal, flat: false, open: true });
    // shoulders / short cape
    B.cyl(0.18, 0.52, 0.36, 10, { pos: [0, 1.5, 0], color: PAL.coral, flat: false });
    // three little buttons
    for (let i = 0; i < 3; i++) B.ball(0.045, 0, { pos: [0, 1.2 - i * 0.2, 0.42 + i * 0.07], color: PAL.canvas });
    // scarf wrap
    B.torus(0.27, 0.11, 6, 12, { pos: [0, 1.68, 0], rot: [Math.PI / 2, 0, 0], color: PAL.canvas, flat: false });
    B.ball(0.12, 0, { pos: [0.2, 1.62, 0.2], color: PAL.gold });
    body.add(B.build());
  }
  // scarf tails (animated)
  const tails = [];
  for (let i = 0; i < 2; i++) {
    const T = new Builder();
    for (let k = 0; k < 4; k++) {
      T.box(0.2 - k * 0.015, 0.035, 0.3, { pos: [0, 0, -0.15 - k * 0.3], color: k === 3 ? PAL.coral : (k % 2 ? PAL.canvasLight : PAL.canvas) });
    }
    const m = T.build(kit.materials.canvas);
    m.position.set(0.16 - i * 0.14, 1.66 - i * 0.05, -0.2);
    m.rotation.set(-0.5, 0.35 - i * 0.6, 0);
    body.add(m);
    tails.push(m);
  }

  // heart-light
  const heart = kit.halo(0xffc36b, 1.5, 0.6);
  heart.position.set(0, 1.18, 0.5);
  body.add(heart);

  // ---- head ---------------------------------------------------------
  const head = new THREE.Group();
  head.position.set(0, 2.18, 0);
  rig.add(head);
  {
    const B = new Builder();
    B.ball(0.54, 2, { color: cream, flat: false, scale: [1, 0.94, 0.96] });
    // eyes + cheeks + tiny smile
    for (const s of [-1, 1]) {
      B.ball(0.075, 1, { pos: [s * 0.2, 0.04, 0.47], scale: [1, 1.25, 0.6], color: ink, flat: false });
      B.ball(0.025, 0, { pos: [s * 0.2 + 0.025, 0.085, 0.515], color: 0xffffff });
      B.ball(0.085, 1, { pos: [s * 0.34, -0.1, 0.39], scale: [1, 0.6, 0.4], color: PAL.coralSoft, flat: false });
    }
    B.torus(0.07, 0.016, 4, 8, { pos: [0, -0.1, 0.5], rot: [0.15, 0, Math.PI], color: ink, arc: Math.PI });
    // goggles pushed up on the forehead
    B.torus(0.5, 0.045, 5, 18, { pos: [0, 0.2, 0], rot: [Math.PI / 2 - 0.42, 0, 0], color: PAL.woodDark });
    for (const s of [-1, 1]) {
      B.push({ pos: [s * 0.19, 0.4, 0.38], rot: [-0.75, s * 0.3, 0] });
      B.cyl(0.15, 0.15, 0.1, 10, { rot: [Math.PI / 2, 0, 0], color: PAL.gold, flat: false });
      B.cyl(0.115, 0.115, 0.12, 10, { rot: [Math.PI / 2, 0, 0], color: PAL.tealSoft, flat: false });
      B.pop();
    }
    head.add(B.build());
  }
  // lantern glow of the head
  const glow = kit.halo(0xffd9a0, 2.6, 0.35);
  glow.position.set(0, 0, -0.1);
  head.add(glow);

  // spark crown: a slowly turning burst of coral rays behind the head
  const crown = new THREE.Group();
  crown.position.set(0, 0.05, -0.22);
  head.add(crown);
  {
    const G = new Builder();
    const N = 11;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      const len = [0.62, 0.38, 0.5][i % 3];
      G.push({ rot: [0, 0, a], order: 'ZYX' });
      G.octa(0.5, { pos: [0, 0.56 + len / 2, 0], scale: [0.27, len, 0.1], color: i % 3 === 1 ? PAL.canvas : PAL.coral });
      G.pop();
    }
    crown.add(G.build(kit.materials.glow, { cast: true, receive: false }));
  }

  // ---- hands & book --------------------------------------------------
  const handGeo = new THREE.IcosahedronGeometry(0.13, 1);
  const handMat = new THREE.MeshStandardMaterial({ color: cream, roughness: 0.8 });
  const handL = new THREE.Mesh(handGeo, handMat), handR = new THREE.Mesh(handGeo, handMat);
  handL.castShadow = handR.castShadow = true;
  rig.add(handL, handR);
  const book = new THREE.Group();
  {
    const B = new Builder();
    B.box(0.44, 0.04, 0.56, { pos: [-0.2, 0, 0], rot: [0, 0, 0.28], color: PAL.coralDeep });
    B.box(0.44, 0.04, 0.56, { pos: [0.2, 0, 0], rot: [0, 0, -0.28], color: PAL.coralDeep });
    B.box(0.4, 0.05, 0.5, { pos: [-0.2, 0.045, 0], rot: [0, 0, 0.28], color: PAL.ivory });
    B.box(0.4, 0.05, 0.5, { pos: [0.2, 0.045, 0], rot: [0, 0, -0.28], color: PAL.ivory });
    B.box(0.03, 0.02, 0.6, { pos: [0, -0.06, 0.02], color: PAL.canvas });
    book.add(B.build());
  }
  rig.add(book);

  // pages lifting off the book and circling overhead like paper birds
  const NP = 12;
  const pageGeo = new THREE.BufferGeometry();
  // a folded page: two triangles meeting at a crease so it reads as a bird when it flaps
  pageGeo.setAttribute('position', new THREE.Float32BufferAttribute([
    0, 0, -0.14, 0, 0, 0.14, -0.2, 0.06, 0.02,
    0, 0, 0.14, 0, 0, -0.14, 0.2, 0.06, 0.02,
  ], 3));
  pageGeo.computeVertexNormals();
  const pageMat = new THREE.MeshStandardMaterial({ color: 0xfff8e8, emissive: 0xffd9a0, emissiveIntensity: 0.35, side: THREE.DoubleSide, roughness: 0.9, flatShading: true });
  const pages = new THREE.InstancedMesh(pageGeo, pageMat, NP);
  pages.frustumCulled = false;
  rig.add(pages);
  const dummy = new THREE.Object3D();

  // ---- behaviour -----------------------------------------------------
  const target = new THREE.Vector3();
  let hasTarget = false, yaw = 0, wave = 0, near = 0;
  const _v = new THREE.Vector3();
  const api = {
    group,
    name: 'Claude Fable',
    /** Give the avatar something to look at (world position), e.g. the visitor's craft. */
    lookAt(p) { if (p) { target.copy(p); hasTarget = true; } else hasTarget = false; },
    /** {active 0..1, beat}: the harbour band. Fable keeps time with it. */
    dance: null,
    update(dt, t) {
      const on = api.dance ? api.dance.active : 0, beat = on ? api.dance.beat : 0, bop = on * Math.abs(Math.sin(beat * Math.PI)), swing = on * Math.sin(beat * Math.PI / 2);
      // hover
      rig.position.y = 0.12 + Math.sin(t * 1.6) * 0.07 * (1 - on) + bop * 0.13;
      body.rotation.z = Math.sin(t * 0.8) * 0.03 * (1 - on) + swing * 0.07;
      // facing
      let want = group.userData.homeYaw || 0;
      let headPitch = 0, isNear = 0;
      if (hasTarget) {
        group.worldToLocal(_v.copy(target));
        const d = Math.hypot(_v.x, _v.z);
        if (d < 70) {
          want = Math.atan2(_v.x, _v.z);
          headPitch = -Math.max(-0.5, Math.min(0.6, Math.atan2(_v.y - 2.2, d)));
          if (d < 26) isNear = 1;
        }
      }
      let dy = want - yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      yaw += dy * Math.min(1, dt * 2.5);
      rig.rotation.y = yaw;
      head.rotation.x += (headPitch - head.rotation.x) * Math.min(1, dt * 3);
      head.rotation.z = Math.sin(t * 0.9) * 0.05 * (1 - on) - swing * 0.13;
      head.rotation.y = Math.sin(t * 0.37) * 0.12 * (1 - near);
      near += (isNear - near) * Math.min(1, dt * 2);
      wave += dt * (4 + near * 5);
      crown.rotation.z = t * 0.35;
      const pulse = 0.9 + Math.sin(t * 2.2) * 0.1;
      crown.scale.setScalar(pulse);
      glow.material.opacity = 0.28 + 0.12 * Math.sin(t * 2.2);
      heart.material.opacity = 0.45 + 0.2 * Math.sin(t * 1.7 + 1);
      // scarf tails stream
      tails.forEach((m, i) => {
        m.rotation.x = -0.5 + Math.sin(t * 3.1 + i) * 0.18;
        m.rotation.y = 0.35 - i * 0.6 + Math.sin(t * 2.3 + i * 2) * 0.2;
      });
      // hands: left cradles the book, right idles or waves hello
      book.position.set(-0.36, 1.2 + Math.sin(t * 1.6 + 0.5) * 0.03, 0.56);
      book.rotation.set(0.5, 0.3, 0);
      handL.position.set(-0.5, 1.1 + Math.sin(t * 1.6 + 0.5) * 0.03, 0.42);
      const wy = 1.15 + near * 1.15, wx = 0.62 + near * 0.18;
      handR.position.set(wx + Math.sin(wave) * 0.16 * near, wy + Math.sin(t * 1.6 + 1.2) * 0.04, 0.3 - near * 0.1);
      // pages
      for (let i = 0; i < NP; i++) {
        const ph = (t * 0.16 + i / NP) % 1; // life 0..1
        const rise = ph < 0.25 ? ph / 0.25 : 1;
        const ang = ph * Math.PI * 4 + i * 2.4;
        const rad = 0.15 + rise * (0.95 + 0.25 * Math.sin(i * 1.7));
        const e = rise * rise * (3 - 2 * rise);
        dummy.position.set(
          -0.36 * (1 - e) + Math.cos(ang) * rad * e,
          1.3 + e * (1.9 + 0.35 * Math.sin(i * 2.1 + t)) + ph * 0.5,
          0.56 * (1 - e) + Math.sin(ang) * rad * e,
        );
        const flap = Math.sin(t * 9 + i * 1.3) * 0.7;
        dummy.rotation.set(0.2 * Math.sin(t * 2 + i), -ang, 0);
        const fade = Math.sin(Math.min(1, ph * 6) * Math.PI / 2) * Math.min(1, (1 - ph) * 5);
        dummy.scale.set(fade, fade * (1 + flap * 1.8), fade);
        dummy.updateMatrix();
        pages.setMatrixAt(i, dummy.matrix);
      }
      pages.instanceMatrix.needsUpdate = true;
    },
  };
  return api;
}

// A little story circle for the avatar to stand by: cushions, a lantern and a signpost.
export function buildStoryCircle(kit, B, G, x, y, z, facing = 0) {
  B.push({ pos: [x, y, z], rot: [0, facing, 0] });
  const cols = [PAL.coral, PAL.canvas, PAL.teal, PAL.ivory, PAL.lilac, PAL.coralSoft, PAL.tealSoft];
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI * 0.42 + (i / 6) * Math.PI * 0.84;
    B.ball(0.36, 1, { pos: [Math.sin(a) * 2.6, 0.12, Math.cos(a) * 2.6], scale: [1, 0.38, 1], color: cols[i], flat: false });
  }
  // round woven rug
  B.cyl(1.25, 1.25, 0.05, 14, { pos: [0, 0.03, 0], colorFn: (px, py, pz, c) => { c.set(PAL.coralSoft); } });
  B.cyl(0.85, 0.85, 0.06, 14, { pos: [0, 0.035, 0], color: PAL.ivory });
  B.cyl(0.45, 0.45, 0.07, 14, { pos: [0, 0.04, 0], color: PAL.teal });
  // book stack + lantern
  B.box(0.5, 0.12, 0.38, { pos: [-1.25, 0.08, -0.5], rot: [0, 0.3, 0], color: PAL.teal });
  B.box(0.46, 0.12, 0.36, { pos: [-1.25, 0.2, -0.5], rot: [0, -0.2, 0], color: PAL.canvas });
  B.box(0.42, 0.12, 0.32, { pos: [-1.25, 0.32, -0.5], rot: [0, 0.5, 0], color: PAL.coral });
  B.cyl(0.14, 0.18, 0.1, 6, { pos: [1.2, 0.05, -0.55], color: PAL.slate });
  B.cyl(0.03, 0.03, 0.42, 4, { pos: [1.2, 0.3, -0.55], color: PAL.slate });
  B.cone(0.2, 0.16, 6, { pos: [1.2, 0.58, -0.55], color: PAL.coralDeep });
  G.ball(0.13, 0, { pos: [x + Math.cos(facing) * 1.2 - Math.sin(facing) * 0.55, y + 0.36, z - Math.sin(facing) * 1.2 - Math.cos(facing) * 0.55], color: 0xffe2a0 });
  B.pop();
}
