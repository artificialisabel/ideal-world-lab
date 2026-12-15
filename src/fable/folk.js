// The people of Common Sky: little peg-folk who live on the islands. They sway and look about,
// some of them are out for a walk, and one waits beside every jetty. They wave at planes and at
// whoever comes ashore, and if you stop beside one of them they will tell you something.
// Six instanced meshes plus one speech bubble. Who they are and what they say: people.js.
import { PAL, makeRng } from './kit.js';
import { FOLK, ERRANDS, ALL_DONE } from './people.js';
import { buildItem } from './items.js';

const CLOTHES = [PAL.coral, PAL.teal, PAL.canvas, PAL.lilac, PAL.tealDeep, PAL.coralSoft, PAL.berry, PAL.slate, PAL.grassLight, PAL.ivory, PAL.gold, PAL.coralDeep];
const SKIN = [0xf6d2b0, 0xe6b58c, 0xc98f62, 0x9c6844, 0x6e452c, 0xffe0c4];
const HAIR = [0x2c2420, 0x4a3324, 0x7a4a2a, 0xc9a25c, 0x9a9a9a, 0xb5532f, 0x1f1b24];

export function createFolk(kit, built, islandDefs, { isLit = () => false } = {}) {
  const { THREE, Builder } = kit;
  const group = new THREE.Group();
  group.name = 'fable-folk';
  const rng = makeRng(4242);
  const defs = Object.fromEntries(islandDefs.map((d) => [d.id, d]));

  // geometries (white vertex colours, tinted per instance)
  const geoOf = (fn) => { const b = new Builder(); fn(b); return b.geometry(); };
  const bodyGeo = geoOf((b) => {
    b.cyl(0.13, 0.27, 0.62, 9, { pos: [0, 0.31, 0], flat: false, color: 0xffffff });
    b.cyl(0.275, 0.26, 0.06, 9, { pos: [0, 0.03, 0], flat: false, color: 0xd8d8d8 });
    b.cyl(0.05, 0.065, 0.3, 5, { pos: [-0.2, 0.42, 0.02], rot: [0, 0, -0.35], flat: false, color: 0xf2f2f2 });
    b.torus(0.125, 0.04, 4, 9, { pos: [0, 0.62, 0], rot: [Math.PI / 2, 0, 0], color: 0xe6e6e6, flat: false });
  });
  const headGeo = geoOf((b) => {
    b.ball(0.19, 2, { pos: [0, 0.8, 0], flat: false, color: 0xffffff });
    for (const s of [-1, 1]) b.ball(0.026, 0, { pos: [s * 0.07, 0.82, 0.175], color: 0x161214 });
    b.ball(0.035, 0, { pos: [-0.25, 0.3, 0.07], color: 0xffffff }); // left hand
  });
  // the right arm and hand are their own meshes, hung from the shoulder, so they can wave
  const armGeo = geoOf((b) => { b.cyl(0.05, 0.065, 0.3, 5, { pos: [0, -0.14, 0], flat: false, color: 0xf2f2f2 }); });
  const handGeo = geoOf((b) => { b.ball(0.05, 1, { pos: [0, -0.31, 0.02], color: 0xffffff, flat: false }); });
  const hairGeo = geoOf((b) => {
    b.ball(0.205, 1, { pos: [0, 0.83, -0.025], scale: [1, 0.95, 1], flat: false, color: 0xffffff, colorFn: (x, y, z, c) => { /* trimmed below */ } });
  });
  // keep only the cap of the hair sphere (drop faces low on the front so the face shows)
  {
    const P = hairGeo.attributes.position, N = hairGeo.attributes.normal, Cc = hairGeo.attributes.color;
    const p = [], n = [], c = [];
    for (let i = 0; i < P.count; i += 3) {
      const cy = (P.getY(i) + P.getY(i + 1) + P.getY(i + 2)) / 3, cz = (P.getZ(i) + P.getZ(i + 1) + P.getZ(i + 2)) / 3;
      if (cy < 0.86 - (cz < 0 ? 0.12 : 0) && cz > -0.12) continue;
      if (cy < 0.72) continue;
      for (let k = 0; k < 3; k++) { p.push(P.getX(i + k), P.getY(i + k), P.getZ(i + k)); n.push(N.getX(i + k), N.getY(i + k), N.getZ(i + k)); c.push(Cc.getX(i + k), Cc.getY(i + k), Cc.getZ(i + k)); }
    }
    hairGeo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    hairGeo.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
    hairGeo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  }
  const hatGeo = geoOf((b) => {
    b.cone(0.36, 0.2, 10, { pos: [0, 1.02, 0], color: 0xffffff, flat: false });
    b.cyl(0.36, 0.37, 0.025, 10, { pos: [0, 0.925, 0], color: 0xe8e8e8, flat: false });
  });

  // resolve positions
  const people = [];
  const up = new THREE.Vector3(0, 1, 0);
  for (const [island, a, b, o = {}] of FOLK) {
    const def = defs[island], isl = built[island];
    if (!def || !isl) continue;
    let x, z, look = o.look;
    if (a === 'cushion') {
      if (!isl.avatarSpot) continue;
      const f = isl.avatarYaw || 0, ang = -Math.PI * 0.42 + (b / 6) * Math.PI * 0.84;
      const lx = Math.sin(ang) * 2.6, lz = Math.cos(ang) * 2.6;
      x = isl.avatarSpot.x + lx * Math.cos(f) + lz * Math.sin(f);
      z = isl.avatarSpot.z - lx * Math.sin(f) + lz * Math.cos(f);
      look = [isl.avatarSpot.x, isl.avatarSpot.z];
    } else if (o.greeter) {
      const sh = isl.landingPad && isl.landingPad.shoreLocal;
      if (!sh) continue;
      const R = Math.hypot(sh.x, sh.z), ox = sh.x / R, oz = sh.z / R; // outward along the jetty
      x = ox * (R - b) + oz * a; z = oz * (R - b) - ox * a;
      look = [ox * (R + 12), oz * (R + 12)];
    } else { x = a; z = b; }
    const gy = o.y !== undefined ? o.y : isl.heightAt(x, z);
    const s = (o.child ? 0.72 : 1) * rng.range(0.94, 1.08) * 1.25;
    people.push({
      island,
      pos: new THREE.Vector3(def.x + x, def.topY + gy - (o.seat ? 0.02 : 0) + (a === 'cushion' ? 0.14 : 0), def.z + z),
      yaw0: look ? Math.atan2(look[0] - x, look[1] - z) : rng() * 6.28,
      yaw: 0, s, seat: !!o.seat, hat: !!o.hat, child: !!o.child, ph: rng() * 6.28, hi: 0,
      id: `${island}-${(o.who || 'someone').split(',')[0].toLowerCase().replace(/[^a-z]+/g, '-')}`, who: o.who || '', say: o.say || [], next: 0, greeter: !!o.greeter, met: false, wave: 0, pace: 0,
      walk: o.walk ? { pts: o.walk.map(([wx, wz]) => [wx, wz]), i: 1, dir: 1, rest: 2 + rng() * 4, isl, def } : null,
      cloth: rng.pick(CLOTHES), skin: rng.pick(SKIN), hair: rng.pick(HAIR),
    });
  }
  people.forEach((p) => { if (p.child && p.hair === 0x9a9a9a) p.hair = 0x7a4a2a; }); // nobody here goes grey at seven
  people.forEach((p) => { p.yaw = p.yaw0; });
  const n = people.length;

  const mat = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
  const mk = (geo) => { const m = new THREE.InstancedMesh(geo, mat(), n); m.castShadow = true; m.frustumCulled = false; group.add(m); return m; };
  const bodies = mk(bodyGeo), heads = mk(headGeo), hairs = mk(hairGeo), hats = mk(hatGeo), arms = mk(armGeo), hands = mk(handGeo);
  const all = [bodies, heads, hairs, hats, arms, hands];
  const col = new THREE.Color();
  people.forEach((p, i) => {
    bodies.setColorAt(i, col.set(p.cloth));
    arms.setColorAt(i, col);
    heads.setColorAt(i, col.set(p.skin));
    hands.setColorAt(i, col);
    hairs.setColorAt(i, col.set(p.hair));
    hats.setColorAt(i, col.set(i % 3 ? PAL.canvasLight : PAL.canvas));
  });
  for (const m of all) if (m.instanceColor) m.instanceColor.needsUpdate = true;

  // after dark, grown-ups on their feet carry a lantern in the other hand
  const bearers = people.filter((p) => !p.seat && !p.child);
  const lanternGeo = geoOf((b) => {
    b.ball(0.075, 1, { pos: [0, -0.16, 0], flat: false, color: 0xffd98c });
    b.cone(0.09, 0.07, 6, { pos: [0, -0.07, 0], color: 0x5a3a1c }); b.cyl(0.07, 0.07, 0.02, 6, { pos: [0, -0.25, 0], color: 0x5a3a1c });
  });
  const lanterns = new THREE.InstancedMesh(lanternGeo, kit.materials.glow, Math.max(1, bearers.length));
  const glows = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.34, 2), new THREE.MeshBasicMaterial({ color: 0xffb057, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }), Math.max(1, bearers.length));
  for (const m of [lanterns, glows]) { m.frustumCulled = false; m.visible = false; group.add(m); }
  const dummy = new THREE.Object3D();
  const zero = new THREE.Matrix4().makeScale(0, 0, 0);
  const visitor = new THREE.Vector3(), before = new THREE.Vector3();
  let hasVisitor = false, pace = 0, still = 0; // still: seconds the visitor has been standing, so nobody presses a parcel on a passer-by
  const tmp = new THREE.Vector3();
  const limb = new THREE.Matrix4(), armRot = new THREE.Matrix4();

  // ---- the speech bubble: one sprite, redrawn whenever somebody new has something to say ----
  const W = 640, H = 320;
  const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = 4;
  const bubble = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false, depthWrite: false, fog: false, opacity: 0 }));
  bubble.material.color.setScalar(1.18); // paper stays bright through the tone mapping
  bubble.center.set(0.5, 0); bubble.renderOrder = 50; bubble.visible = false; bubble.frustumCulled = false;
  group.add(bubble);
  const ndc = new THREE.Vector3();
  let slide = 0.5, duck = 0;
  let unit = 3.2; // bubble width in world units; follows the camera so that the words stay the same size on screen
  bubble.onBeforeRender = (_r, _s, cam) => {
    if (!cam.isPerspectiveCamera) return;
    const e = cam.matrixWorld.elements, d = Math.hypot(e[12] - bubble.position.x, e[13] - bubble.position.y, e[14] - bubble.position.z);
    const share = Math.min(0.46, 0.84 * cam.aspect);
    unit = share * 2 * d * Math.tan((cam.fov * Math.PI) / 360);
    // slide sideways over the speaker's head when they stand near the edge of the view
    ndc.copy(bubble.position).project(cam);
    const at = ndc.x, tall = (2 * share * H) / W;
    duck = Math.max(0, Math.min(0.7, (ndc.y + tall - 0.96) / tall));
    const wide = (2 * share) / cam.aspect;
    slide = Math.max(0.1, Math.min(0.9, Math.min((at + 0.97) / wide, Math.max(1 - (0.97 - at) / wide, 0.5))));
  };
  const serif = (px) => `${px}px "Instrument Serif", Georgia, "Times New Roman", serif`;
  function draw(who, line) {
    const x = canvas.getContext('2d');
    x.clearRect(0, 0, W, H);
    let px = 48, rows;
    for (; px > 26; px -= 2) {
      x.font = serif(px); rows = [''];
      for (const w of line.split(' ')) {
        const tryRow = rows[rows.length - 1] ? rows[rows.length - 1] + ' ' + w : w;
        if (x.measureText(tryRow).width > W - 84) rows.push(w); else rows[rows.length - 1] = tryRow;
      }
      if (rows.length <= 3) break;
    }
    const lh = px * 1.08, bh = 70 + rows.length * lh + 18, top = H - 34 - bh;
    const wide = Math.max(230, ...rows.map((r) => x.measureText(r).width)) + 72, left = (W - wide) / 2;
    x.beginPath(); x.roundRect(left, top, wide, bh, 26);
    x.moveTo(W / 2 - 20, top + bh - 1); x.lineTo(W / 2, H - 6); x.lineTo(W / 2 + 20, top + bh - 1); x.closePath();
    x.fillStyle = '#fffaf0'; x.fill();
    x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    x.fillStyle = '#b5532f'; x.font = '600 23px "DM Sans", Helvetica, Arial, sans-serif'; x.fillText(who, W / 2, top + 42);
    x.fillStyle = '#243b3a'; x.font = serif(px);
    rows.forEach((r, k) => x.fillText(r, W / 2, top + 58 + (k + 0.82) * lh));
    texture.needsUpdate = true;
  }

  // ---- small kindnesses: things to carry from one person to another (people.js: ERRANDS) ----
  const byId = Object.fromEntries(people.map((p) => [p.id, p]));
  const errands = ERRANDS.filter((e) => byId[e.from] && byId[e.to]).map((e) => {
    const mesh = buildItem(kit, e.item);
    group.add(mesh);
    return { ...e, mesh, state: 'waiting', at: new THREE.Vector3(), k: 1, start: new THREE.Vector3(), told: false };
  });
  let carried = null, offering = null, pending = null;
  // a small gold spark turns over the head of whoever has something for you, or is waiting for what you hold
  const sparks = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.13, 0), new THREE.MeshBasicMaterial({ color: 0xffc94f, toneMapped: false }), errands.length || 1);
  sparks.frustumCulled = false; group.add(sparks);
  // and a handful of them fly up when something arrives
  const BURST = 18, burst = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.05, 0), new THREE.MeshBasicMaterial({ color: 0xffdf8e, toneMapped: false }), BURST);
  burst.frustumCulled = false; burst.visible = false; group.add(burst);
  const burstAt = new THREE.Vector3(); let burstT = 9;
  const publicErrand = (e) => ({ id: e.id, label: e.label, state: e.state, from: e.from, to: e.to, fromWho: byId[e.from].who, toWho: byId[e.to].who, fromIsland: byId[e.from].island, toIsland: byId[e.to].island, position: byId[e.state === 'carried' ? e.to : e.from].pos });
  const tell = (e) => { api.carrying = carried ? publicErrand(carried) : null; if (api.onErrand) api.onErrand(publicErrand(e)); };
  const hand = (p, out, side = 1) => out.set(side * 0.33, 0.5, 0.2).multiplyScalar(p.s).applyAxisAngle(up, p.yaw).add(p.pos);
  const take = (e) => { e.state = 'carried'; e.k = 0; e.start.copy(e.at); carried = e; tell(e); };
  const deliver = (e) => { e.state = 'done'; e.k = 0; e.start.copy(e.at); e.told = false; carried = null; tell(e); };

  const api = {
    group, count: n,
    /** What the visitor is carrying: {id, label, toWho, toIsland, fromWho, fromIsland, position (of the recipient)} or null. */
    carrying: null,
    /** Optional callback: called with an errand ({id, label, state: 'carried' | 'done' | 'waiting', ...}) whenever it changes hands. */
    onErrand: null,
    /** Every errand and its state, in order. */
    errands: () => errands.map(publicErrand),
    /** Restore a visitor's progress: {done: [ids], carrying: id | null}. Does not call onErrand. */
    setErrands({ done = [], carrying = null } = {}) {
      carried = null; offering = pending = null;
      for (const e of errands) { e.state = done.includes(e.id) ? 'done' : 'waiting'; e.k = 1; if (e.id === carrying && e.state !== 'done') { e.state = 'carried'; carried = e; } }
      api.carrying = carried ? publicErrand(carried) : null;
    },
    /** {id, who, line, island, position} while somebody is talking to the visitor, otherwise null. */
    speaking: null,
    /** Optional callback: called with the same object each time a new line is spoken (for sound or captions). */
    onSpeak: null,
    people: people.map((p) => ({ id: p.id, island: p.island, who: p.who, position: p.pos })),
    /** Hide (or show) the 3D bubble, for photographs or when captions are on. `speaking` and `onSpeak` carry on. */
    setBubbleVisible(v) { bubbleOn = !!v; if (!bubbleOn) bubble.visible = false; },
    setVisitor(v) { if (v) { visitor.copy(v); if (!hasVisitor) before.copy(v); hasVisitor = true; } else hasVisitor = false; },
    update,
  };

  let bubbleOn = true;
  let talker = null, said = 0, held = 0, fade = 0;
  const linesOf = (p) => p.say.map((l) => (typeof l === 'string' ? l : isLit(p.island) ? l.lit : l.dark)).filter(Boolean);
  function speak(p) {
    const lines = linesOf(p);
    if (!lines.length) return;
    let line = null;
    const news = errands.find((e) => e.from === p.id && e.state === 'done' && !e.told);
    if (carried && carried.to === p.id) { line = carried.give; deliver(carried); }
    else if (news) { line = news.back; news.told = true; }
    else if (!carried && (pending = errands.find((e) => e.from === p.id && e.state === 'waiting'))) { line = pending.ask; offering = pending; }
    else if (errands.length && errands.every((e) => e.state === 'done') && p.next % 3 === 2) line = ALL_DONE[p.next % 2];
    else if (carried && p.next % 2 === 0 && errands.some((e) => e.from === p.id && e.state === 'waiting')) line = 'Hands full? It\'ll keep. Come back when you\'ve dropped that off.';
    else line = lines[p.next % lines.length];
    p.next += 1; said += 1; held = 0; p.said = true;
    draw(p.who, line);
    api.speaking = { id: p.id, who: p.who, line, island: p.island, position: p.pos };
    if (api.onSpeak) api.onSpeak(api.speaking);
  }

  function moveErrands(dt, t, aloft) {
    // whoever asked hands it over once you have stayed a moment
    if (offering) { if (talker !== byId[offering.from]) offering = null; else if (held > 0.8 && still > 1 && !carried) { take(offering); offering = null; } }
    errands.forEach((e, i) => {
      const keeper = byId[e.state === 'done' ? e.to : e.from];
      if (e.state === 'carried') {
        const a = t * 0.9;
        tmp.set(visitor.x + Math.sin(a) * 0.75, visitor.y + 1.05 + Math.sin(t * 2) * 0.07, visitor.z + Math.cos(a) * 0.75);
      } else hand(keeper, tmp, e.state === 'done' ? -1 : 1);
      e.k = Math.min(1, e.k + dt / 0.9);
      const f = e.k * e.k * (3 - 2 * e.k);
      if (e.k < 1) { e.at.lerpVectors(e.start, tmp, f); e.at.y += Math.sin(f * Math.PI) * 0.7; if (e.state === 'done' && e.k > 0.93) { burstAt.copy(e.at); if (burstT > 2) burstT = 0; } }
      else e.at.copy(tmp);
      e.mesh.position.copy(e.at);
      e.mesh.rotation.y = e.state === 'carried' ? t * 1.2 : keeper.yaw;
      e.mesh.visible = !(e.state === 'carried' && aloft);
      const who = e.state === 'waiting' && !carried ? byId[e.from] : e.state === 'carried' ? byId[e.to] : null;
      if (who && who !== talker) {
        dummy.position.set(who.pos.x, who.pos.y + 1.55 * who.s + Math.sin(t * 2 + i) * 0.06, who.pos.z);
        dummy.rotation.set(0, t * 1.6 + i, 0); dummy.scale.set(0.8, 1.35, 0.8); dummy.updateMatrix();
        sparks.setMatrixAt(i, dummy.matrix);
      } else sparks.setMatrixAt(i, zero);
    });
    sparks.instanceMatrix.needsUpdate = true;
    burstT += dt; burst.visible = burstT < 1.4;
    if (burst.visible) {
      for (let i = 0; i < BURST; i++) {
        const a = i * 2.4, v = 0.5 + ((i * 0.37) % 1) * 0.8;
        dummy.position.set(burstAt.x + Math.sin(a) * v * burstT, burstAt.y + (1.6 + ((i * 0.61) % 1)) * burstT - 1.6 * burstT * burstT, burstAt.z + Math.cos(a) * v * burstT);
        dummy.rotation.set(a, burstT * 5, 0); dummy.scale.setScalar(Math.max(0.001, 1 - burstT / 1.4)); dummy.updateMatrix();
        burst.setMatrixAt(i, dummy.matrix);
      }
      burst.instanceMatrix.needsUpdate = true;
    }
  }

  function stroll(p, dt) {
    const w = p.walk;
    let target = 0;
    if (p !== talker && p.wave <= 0) {
      if (w.rest > 0) w.rest -= dt; else target = 0.95;
    }
    p.pace += (target - p.pace) * Math.min(1, dt * 5);
    if (p.pace < 0.02) return null;
    const lx = p.pos.x - w.def.x, lz = p.pos.z - w.def.z, [gx, gz] = w.pts[w.i];
    const dx = gx - lx, dz = gz - lz, d = Math.hypot(dx, dz), step = p.pace * dt;
    if (d <= step + 0.02) {
      if (w.i + w.dir < 0 || w.i + w.dir >= w.pts.length) { w.dir = -w.dir; w.rest = 4 + ((p.ph * 7) % 5); }
      w.i += w.dir;
    } else {
      p.pos.x += (dx / d) * step; p.pos.z += (dz / d) * step;
      p.pos.y = w.def.topY + w.isl.heightAt(p.pos.x - w.def.x, p.pos.z - w.def.z);
    }
    return Math.atan2(dx, dz);
  }

  function update(dt, t) {
    let flying = false, best = null, bestD = 3.4;
    if (hasVisitor) {
      const v = dt > 0 ? before.distanceTo(visitor) / dt : 0;
      before.copy(visitor);
      pace += (Math.min(60, v) - pace) * Math.min(1, dt * 4);
      flying = pace > 8;
      still = pace < 0.6 ? still + dt : 0;
    }
    for (let i = 0; i < n; i++) {
      const p = people[i];
      let want = p.yaw0 + Math.sin(t * 0.3 + p.ph) * 0.35, cheer = 0;
      if (p.walk) { const w = stroll(p, dt); if (w !== null) p.yaw0 = want = w; }
      if (hasVisitor) {
        const dx = visitor.x - p.pos.x, dz = visitor.z - p.pos.z, dy = visitor.y - p.pos.y;
        const d = Math.hypot(dx, dz, dy), aloft = flying || Math.abs(dy) > 3;
        const sees = aloft ? 24 : p.greeter ? 13 : 7;
        if (d < sees && d > 0.4) {
          if (!p.walk || p === talker || p.wave > 0) want = Math.atan2(dx, dz);
          if (!p.met) { p.met = true; p.wave = aloft ? 4 : p.greeter ? 4.5 : 2.2; }
          else if (aloft && p.wave <= 0) p.wave = 2;
        } else if (d > sees * 1.5) { p.met = false; }
        if (p.said && (aloft || d > 40)) p.said = false;
        // whoever is already talking keeps the floor unless somebody else is clearly nearer
        if (!aloft && p.say.length) { const k = d - (p === talker ? (held < 5 ? 3 : 0.8) : 0) - (carried && carried.to === p.id ? 4 : p.greeter && !p.said ? 3 : !carried && errands.some((e) => e.from === p.id && e.state === 'waiting') ? 1 : 0); if (k < bestD) { bestD = k; best = p; } }
      }
      if (p.wave > 0) { p.wave -= dt; cheer = 1; }
      p.hi += (cheer - p.hi) * Math.min(1, dt * 5);
      let dyaw = want - p.yaw; dyaw = Math.atan2(Math.sin(dyaw), Math.cos(dyaw));
      p.yaw += dyaw * Math.min(1, dt * 4);
      const talk = p === talker && held < 2.4 ? 1 : 0;
      const hop = (p.seat ? 0 : Math.abs(Math.sin(t * 5 + p.ph)) * 0.1 * p.hi) + Math.abs(Math.sin(t * 7 + p.ph)) * 0.06 * Math.min(1, p.pace);
      const breathe = 1 + Math.sin(t * 1.8 + p.ph) * 0.015 + talk * Math.sin(t * 15) * 0.02;
      dummy.position.set(p.pos.x, p.pos.y + hop * p.s, p.pos.z);
      dummy.rotation.set(Math.sin(t * 1.1 + p.ph) * 0.02, p.yaw, Math.sin(t * 0.9 + p.ph) * 0.035 + Math.sin(t * 7 + p.ph) * (0.03 * p.hi + 0.07 * Math.min(1, p.pace)));
      dummy.scale.set(p.s, p.s * breathe * (p.seat ? 0.86 : 1), p.s);
      dummy.updateMatrix();
      bodies.setMatrixAt(i, dummy.matrix);
      heads.setMatrixAt(i, dummy.matrix);
      hairs.setMatrixAt(i, p.hat ? zero : dummy.matrix);
      hats.setMatrixAt(i, p.hat ? dummy.matrix : zero);
      armRot.makeRotationZ(0.35 + p.hi * (2.1 + Math.sin(t * 9 + p.ph) * 0.4)).setPosition(0.15, 0.55, 0.02);
      limb.multiplyMatrices(dummy.matrix, armRot);
      arms.setMatrixAt(i, limb); hands.setMatrixAt(i, limb);
    }
    for (const m of all) m.instanceMatrix.needsUpdate = true;
    lanterns.visible = glows.visible = kit.night.level > 0.02;
    if (lanterns.visible) {
      const k = kit.night.level;
      glows.material.opacity = 0.16 * k;
      bearers.forEach((p, i) => {
        hand(p, dummy.position, -0.85); dummy.position.y -= 0.12 * p.s;
        dummy.rotation.set(0, p.yaw, Math.sin(t * 2.2 + p.ph) * (0.06 + 0.16 * Math.min(1, p.pace)));
        dummy.scale.setScalar(p.s * Math.min(1, k * 1.6)); dummy.updateMatrix();
        lanterns.setMatrixAt(i, dummy.matrix);
        dummy.position.y -= 0.16 * p.s; dummy.scale.setScalar(p.s * (1 + Math.sin(t * 5 + p.ph) * 0.05)); dummy.updateMatrix();
        glows.setMatrixAt(i, dummy.matrix);
      });
      lanterns.instanceMatrix.needsUpdate = glows.instanceMatrix.needsUpdate = true;
    }

    // one voice at a time
    if (best !== talker) { talker = best; said = 0; if (talker) speak(talker); else api.speaking = null; }
    else if (talker && (held += dt) > 7 && (said < linesOf(talker).length || (carried && carried.to === talker.id))) speak(talker);
    moveErrands(dt, t, flying);
    fade += ((talker ? 1 : 0) - fade) * Math.min(1, dt * (talker ? 9 : 6));
    bubble.visible = bubbleOn && fade > 0.02;
    if (talker) bubble.position.set(talker.pos.x, talker.pos.y + (talker.hat ? 1.22 : 1.12) * talker.s + 0.1, talker.pos.z);
    bubble.material.opacity = Math.min(1, fade);
    const w = unit * (0.86 + 0.14 * fade);
    bubble.scale.set(w, (w * H) / W, 1);
    bubble.center.y += (duck - bubble.center.y) * Math.min(1, dt * 8);
    bubble.center.x += (slide - bubble.center.x) * Math.min(1, dt * 8);
  }
  update(0, 0);
  return api;
}
