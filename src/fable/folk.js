// The people of Common Sky: little peg-folk who live on the islands. They sway and look about,
// some of them are out for a walk, and one waits beside every jetty. They wave at planes and at
// whoever comes ashore, and if you stop beside one of them they will tell you something.
// Six instanced meshes plus one speech bubble. Who they are and what they say: people.js.
import { PAL, makeRng } from './kit.js';
import { FOLK, ERRANDS, ALL_DONE, SAT_DOWN, SHOUTS, WINTER, AUTUMN, SPRING, SUMMER } from './people.js';
import { CALLERS, createCallers } from './callers.js';
import { buildItem, buildInstrument } from './items.js';
import { BEDTIME, GOODNIGHT, KETTLE, RUG, createPictures } from './bedtime.js';

const NUMBERS = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const CLOTHES = [PAL.coral, PAL.teal, PAL.canvas, PAL.lilac, PAL.tealDeep, PAL.coralSoft, PAL.berry, PAL.slate, PAL.grassLight, PAL.ivory, PAL.gold, PAL.coralDeep];
const SKIN = [0xf6d2b0, 0xe6b58c, 0xc98f62, 0x9c6844, 0x6e452c, 0xffe0c4];
const HAIR = [0x2c2420, 0x4a3324, 0x7a4a2a, 0xc9a25c, 0x9a9a9a, 0xb5532f, 0x1f1b24];

export function createFolk(kit, built, islandDefs, { isLit = () => false, meteors = null } = {}) {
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
  // winter things: a bobble hat (for whoever has no hat already) and a scarf
  const bobbleGeo = geoOf((b) => {
    b.cyl(0.165, 0.236, 0.14, 10, { pos: [0, 0.955, -0.025], rot: [-0.1, 0, 0], color: 0xffffff, flat: false }); b.ball(0.168, 2, { pos: [0, 1.02, -0.032], scale: [1, 0.5, 1], color: 0xffffff, flat: false });
    b.torus(0.222, 0.036, 5, 12, { pos: [0, 0.895, -0.02], rot: [Math.PI / 2 - 0.1, 0, 0], color: 0xfff6e6, flat: false }); b.ball(0.062, 1, { pos: [0, 1.135, -0.045], color: 0xfff6e6 });
  });
  const scarfGeo = geoOf((b) => {
    b.torus(0.135, 0.05, 5, 12, { pos: [0, 0.645, 0], rot: [Math.PI / 2, 0, 0], color: 0xffffff, flat: false });
    b.box(0.085, 0.24, 0.03, { pos: [0.07, 0.52, 0.2], rot: [-0.18, 0, 0.12], color: 0xf4f4f4 }); b.box(0.087, 0.04, 0.034, { pos: [0.086, 0.42, 0.222], rot: [-0.18, 0, 0.12], color: 0xfff0c8 });
  });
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
    } else if (o.skate) { x = isl.pond.x + Math.sin(o.skate[1]) * o.skate[0]; z = isl.pond.z + Math.cos(o.skate[1]) * o.skate[0]; } else { x = a; z = b; }
    const gy = o.skate ? isl.pond.y : o.y !== undefined ? o.y : isl.heightAt(x, z);
    const s = (o.child ? 0.72 : 1) * rng.range(0.94, 1.08) * 1.25;
    people.push({
      island,
      pos: new THREE.Vector3(def.x + x, def.topY + gy - (o.seat ? 0.02 : 0) + (a === 'cushion' ? 0.14 : 0), def.z + z),
      yaw0: look ? Math.atan2(look[0] - x, look[1] - z) : rng() * 6.28,
      yaw: 0, s, seat: !!o.seat, hat: !!o.hat, child: !!o.child, ph: rng() * 6.28, hi: 0,
      id: `${island}-${(o.who || 'someone').split(',')[0].toLowerCase().replace(/[^a-z]+/g, '-')}`, who: o.who || '', say: o.say || [], next: 0, greeter: !!o.greeter, met: false, wave: 0, pace: 0,
      eve: o.night ? { ...o.night, line: [[x, z], ...o.night.via], s: 0, k: 0, isl, def, y0: def.topY + gy - (o.seat ? 0.02 : 0), lift: o.night.hear && !o.walk ? 0.13 : o.night.lift || 0, face: o.night.face || (o.night.tells ? [RUG.x, RUG.z] : o.night.hear ? RUG.book : null) } : null,
      walk: o.walk ? { pts: o.walk.map(([wx, wz]) => [wx, wz]), i: 1, dir: 1, rest: 2 + rng() * 4, isl, def } : null,
      skate: o.skate ? { r: o.skate[0], a: o.skate[1], v: o.skate[2], cx: def.x + isl.pond.x, cz: def.z + isl.pond.z, out: 0, go: 0, spin: 9 } : null,
      cloth: rng.pick(CLOTHES), skin: rng.pick(SKIN), hair: rng.pick(HAIR),
    });
  }
  // callers: they only exist once the visitor has an island of their own (callers.js)
  const callers = createCallers(kit);
  CALLERS.forEach((c, i) => {
    const first = c.who.split(',')[0].toLowerCase();
    people.push({ island: 'pocket', pos: new THREE.Vector3(0, -900, 0), yaw0: 0, yaw: 0, s: (c.child ? 0.72 : 1) * 1.22, hat: !!c.hat, child: !!c.child, ph: rng() * 6.28, hi: 0, id: `pocket-${first}`, who: c.who, say: [''], next: 0, met: false, wave: 0, pace: 0,
      call: { i, from: c.from, out: 0, stop: null, way: null, rest: 0 }, cloth: rng.pick(CLOTHES), skin: rng.pick(SKIN), hair: rng.pick(HAIR) });
  });
  people.forEach((p) => { if (p.child && p.hair === 0x9a9a9a) p.hair = 0x7a4a2a; }); // nobody here goes grey at seven
  people.forEach((p) => { p.yaw = p.yaw0; });
  const n = people.length;

  const mat = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
  const mk = (geo) => { const m = new THREE.InstancedMesh(geo, mat(), n); m.castShadow = true; m.frustumCulled = false; group.add(m); return m; };
  const bodies = mk(bodyGeo), heads = mk(headGeo), hairs = mk(hairGeo), hats = mk(hatGeo), arms = mk(armGeo), hands = mk(handGeo);
  const all = [bodies, heads, hairs, hats, arms, hands];
  const bobbles = mk(bobbleGeo), scarves = mk(scarfGeo), warm = [bobbles, scarves];
  const col = new THREE.Color();
  people.forEach((p, i) => {
    bodies.setColorAt(i, col.set(p.cloth));
    arms.setColorAt(i, col);
    heads.setColorAt(i, col.set(p.skin));
    hands.setColorAt(i, col);
    hairs.setColorAt(i, col.set(p.hair));
    const w = CLOTHES.filter((c) => c !== p.cloth && c !== PAL.ivory && c !== PAL.slate); // knitted by somebody else, so it never matches
    bobbles.setColorAt(i, col.set(w[(i * 5) % w.length])); scarves.setColorAt(i, col.set(w[(i * 7 + 3) % w.length]));
    hats.setColorAt(i, col.set(i % 3 ? PAL.canvasLight : PAL.canvas));
  });
  for (const m of [...all, ...warm]) if (m.instanceColor) m.instanceColor.needsUpdate = true;

  // after dark, grown-ups on their feet carry a lantern in the other hand
  const bearers = people.filter((p) => !p.seat && !p.child);
  const lanternGeo = geoOf((b) => {
    b.ball(0.075, 1, { pos: [0, -0.16, 0], flat: false, color: 0xffd98c });
    b.cone(0.09, 0.07, 6, { pos: [0, -0.07, 0], color: 0x5a3a1c }); b.cyl(0.07, 0.07, 0.02, 6, { pos: [0, -0.25, 0], color: 0x5a3a1c });
  });
  const lanterns = new THREE.InstancedMesh(lanternGeo, kit.materials.glow, Math.max(1, bearers.length));
  const glows = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.46, 3), kit.haloMaterial(0xffa24a, 0), Math.max(1, bearers.length));
  for (const m of [lanterns, glows]) { m.frustumCulled = false; m.visible = false; group.add(m); }
  const dummy = new THREE.Object3D();
  const zero = new THREE.Matrix4().makeScale(0, 0, 0);
  const visitor = new THREE.Vector3(), before = new THREE.Vector3();
  let seat = null, quip = null, kettle = -1; // where the visitor is sitting, what somebody is about to say about it, and how far the kettle has got
  let shout = 0, hush = 0; // hush: seconds during which whoever is nearest keeps their thoughts to themselves
  let was4 = 0, dusk = 0, morning = false; // whether the visitor has been here for a whole evening, and it is now the day after
  let listening = true, hasVisitor = false, pace = 0, still = 0; // still: seconds the visitor has been standing, so nobody presses a parcel on a passer-by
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
    const d = Math.max(0.5, -ndc.copy(bubble.position).applyMatrix4(cam.matrixWorldInverse).z); // depth, so it is the same size at the edges of the view
    const share = Math.min(0.46, 0.84 * cam.aspect);
    unit = share * 2 * d * Math.tan((cam.fov * Math.PI) / 360);
    // slide sideways over the speaker's head when they stand near the edge of the view
    ndc.copy(bubble.position).project(cam);
    const at = ndc.x, tall = (2 * share * H) / W;
    const roomy = cam.aspect > 1, ceiling = roomy ? 0.96 : 0.6; // on a phone the cards fill the top of the screen
    duck = Math.max(0, Math.min(0.7, (ndc.y + tall - ceiling) / tall));
    const wide = (2 * share) / cam.aspect;
    const high = roomy && ndc.y + tall * (1 - duck) > 0.42, edge = high ? -0.56 : -0.97, far = high ? 0.71 : 0.97; // keep clear of the name card (top left) and the buttons (top right)
    slide = Math.max(-1.5, Math.min(2.5, Math.min((at - edge) / wide, Math.max(1 - (far - at) / wide, 0.5))));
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
    /** false: nobody starts talking, and no parcels change hands (joining the dance, taking photographs). Everything else carries on. */
    setListening(v) { listening = !!v; if (!listening) offering = null; },
    callers,
    /** The visitor's own island (or null): see callers.set. Whoever is there looks round again from wherever they were. */
    visitPocket(island) { callers.set(island); for (const p of people) if (p.call) p.call.stop = p.call.way = null; },
    /** Whoever is on the move near v (world position), for footprints. */
    strolling: (v) => (v ? people.filter((p) => !p.skate && p.pace > 0.15 && Math.abs(p.pos.x - v.x) < 45 && Math.abs(p.pos.z - v.z) < 45) : []),
    /** Everybody within r of a world position (and not far above or below it). The skaters are only there in winter, so they are left out. */
    within: (v, r) => people.filter((p) => !p.skate && Math.abs(p.pos.x - v.x) < r && Math.abs(p.pos.z - v.z) < r && Math.hypot(p.pos.x - v.x, p.pos.z - v.z) < r && Math.abs(p.pos.y - v.y) < 9),
    /** A handle on one person, for games: where they are, whether they are free, and a throwing arm. */
    figure(id) {
      const p = byId[id]; if (!p) return null;
      return { pos: p.pos, home: () => !p.eve || (p.eve.s <= 0 && p.eve.k <= 0), busy: () => p === talker && held < 8, toss(yaw) { p.toss = 1; p.aim = yaw; }, jolt() { p.jolt = 1; }, hand: (out) => hand(p, out).setY(p.pos.y + 1.0 * p.s) };
    },
    /** Gives somebody (folk id) a thing to say the next time the visitor stops beside them, once. */
    remark(id, line) { if (byId[id]) byId[id].remark = line; },
    /** Solveig's letter, caught on a kite string and read. */
    letterRead() { api.remark('mill-solveig', 'You GOT it? It worked? ...What\'s it like where you are?'); },
    /** The visitor has sat down on world.seats[].id (null: got up again). The people round about notice. */
    setSeated(id) {
      if (id === seat) return; seat = id || null; quip = null; kettle = -1;
      if (!seat) return;
      for (const p of people) if (Math.hypot(p.pos.x - visitor.x, p.pos.z - visitor.z) < 4.5 && Math.abs(p.pos.y - visitor.y) < 2.5) p.wave = 1.8;
      const q = SAT_DOWN[seat];
      if (q && byId[q[0]] && (!q[2] || kit.night.level > 0.5)) quip = { p: byId[q[0]], line: q[1], t: 5 };
    },
    get seated() { return seat; },
    setVisitor(v) { if (v) { visitor.copy(v); if (!hasVisitor) before.copy(v); hasVisitor = true; } else hasVisitor = false; },
    update,
  };

  let bubbleOn = true;
  let talker = null, said = 0, held = 0, fade = 0;
  const snowed = () => kit.snow.level > 0.6;
  const season = () => (snowed() ? 1 : kit.snow.leaves > 0.6 ? (kit.snow.blossom ? 3 : 2) : 0);
  function linesOf(p) {
    if (p.call) return callers.lines(p.call.stop, p.call.n);
    const out = p.eve && p.eve.k > 0.5, night = kit.night.level, book = [SUMMER, WINTER, AUTUMN, SPRING][season()], cold = (book && book[p.id]) || [];
    const lights = cold.map((l) => (night > 0.9 && l.lights) || (night > 0.5 && l.dusk)).filter(Boolean), snow = cold.filter((l) => typeof l === 'string');
    const own = (out ? p.eve.say : p.say).map((l) => (typeof l === 'string' ? l : l.clear ? (snowed() ? null : l.clear) : l.night ? (night > 0.5 ? l.night : null) : l.after ? (morning ? l.after : null) : isLit(p.island) ? l.lit : l.dark)).filter(Boolean);
    return out ? [...lights, ...own, ...snow] : [...lights, ...snow, ...own]; // the sky first, then the weather, then everything else
  }
  function speak(p) {
    const lines = linesOf(p);
    if (!lines.length) return;
    let line = null;
    const news = errands.find((e) => e.from === p.id && e.state === 'done' && !e.told);
    if (carried && carried.to === p.id) { line = carried.give; deliver(carried); }
    else if (p.remark) { line = p.remark; p.remark = null; }
    else if (quip && quip.p === p && !quip.said) { line = quip.line; quip.said = true; }
    else if (tells(p)) { kettle += 1; line = kettle ? KETTLE.lines[kettle - 1][1] : `Sit, sit. I'll tell you “${KETTLE.title}”.`; }
    else if (p === reader && reading() && !(tale.told && !tale.read && !carried && errands.some((e) => e.from === p.id && e.state === 'waiting') && !offering)) line = nextLine(); // (a parcel can be asked about between stories)
    else if (news) { line = news.back; news.told = true; }
    else if (!carried && (pending = errands.find((e) => e.from === p.id && e.state === 'waiting'))) { line = pending.ask; offering = pending; }
    else if (errands.length && errands.every((e) => e.state === 'done') && p.next % 3 === 2) line = ALL_DONE[p.next % 2];
    else if (carried && p.next % 2 === 0 && errands.some((e) => e.from === p.id && e.state === 'waiting')) line = 'Hands full? It\'ll keep. Come back when you\'ve dropped that off.';
    else line = lines[p.next % lines.length];
    if (line.includes('{n}')) { const c = Math.max(1, meteors ? meteors.count || meteors.last : 1); line = line.replace(/\{n\}/g, c < 13 ? NUMBERS[c] : String(c)); line = line[0].toUpperCase() + line.slice(1); }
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

  // ---- the harbour dance: after dark, people walk to the Commons Well and dance in a ring round it ----
  const WELL = { x: 8, z: 8, r: 2.5 }, BPM = 112;
  const ring = people.filter((p) => p.eve && p.eve.dance), band = people.filter((p) => p.eve && p.eve.play);
  for (const p of people) if (p.eve) { const L = p.eve.line; p.eve.at = [0]; for (let i = 1; i < L.length; i++) p.eve.at.push(p.eve.at[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1])); p.eve.len = p.eve.at[L.length - 1]; }
  ring.sort((a, b) => Math.atan2(a.eve.line.at(-1)[0] - WELL.x, a.eve.line.at(-1)[1] - WELL.z) - Math.atan2(b.eve.line.at(-1)[0] - WELL.x, b.eve.line.at(-1)[1] - WELL.z));
  ring.forEach((p, i) => { p.eve.slot = (i / ring.length) * Math.PI * 2 + Math.atan2(ring[0].eve.line.at(-1)[0] - WELL.x, ring[0].eve.line.at(-1)[1] - WELL.z); });
  for (const p of band) { p.eve.prop = buildInstrument(kit, p.eve.play); p.eve.prop.visible = false; group.add(p.eve.prop); }
  const noteTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
    x.fillStyle = '#ffe9b8'; x.beginPath(); x.ellipse(24, 48, 11, 8, -0.35, 0, 7); x.fill(); x.fillRect(31, 10, 4, 38);
    x.beginPath(); x.moveTo(33, 10); x.quadraticCurveTo(52, 18, 46, 34); x.quadraticCurveTo(46, 24, 33, 22); x.fill();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const notes = [0, 1, 2, 3, 4, 5].map(() => { const n = new THREE.Sprite(new THREE.SpriteMaterial({ map: noteTex, transparent: true, depthWrite: false, opacity: 0 })); n.visible = false; group.add(n); return n; });
  let clock = 0;
  const wellDef = defs.haven;
  api.dance = { active: 0, bpm: BPM, beat: 0, position: new THREE.Vector3(wellDef.x + WELL.x, wellDef.topY + built.haven.heightAt(WELL.x, WELL.z), wellDef.z + WELL.z) };

  // ---- bedtime at the Archive: the librarian reads, a line at a time, to whoever comes and stands by the rug ----
  const reader = people.find((p) => p.eve && p.eve.tells), listeners = people.filter((p) => p.eve && p.eve.hear);
  const aDef = defs.archive, pictures = createPictures(kit, new THREE.Vector3(aDef.x, aDef.topY, aDef.z), built.archive.heightAt);
  group.add(pictures.group);
  const tale = { n: Math.floor(Date.now() / 864e5) % BEDTIME.length, i: -1, read: false, told: 0 }; // everyone gets the same story first on the same day
  const reading = () => !!reader && reader.eve.k > 0.9;
  /** The bedtime story: {active, title, line (-1 = title), lines, position}. */
  api.bedtime = { get active() { return reading(); }, get title() { return BEDTIME[tale.n].title; }, get line() { return tale.i; }, get lines() { return BEDTIME[tale.n].lines.map((l) => l[1].replace(/^\*/, '')); }, position: pictures.position };
  const atRug = () => hasVisitor && Math.hypot(visitor.x - pictures.position.x, visitor.z - pictures.position.z) < 5.2 && Math.abs(visitor.y - pictures.position.y) < 2.5;
  if (meteors) meteors.heard = () => { for (const p of people) if (p.eve && p.eve.gaze && p.eve.k > 0.8 && (p.child || Math.random() < 0.3)) p.wave = 1.3;
    // a big one gets a shout, if the ring has gone quiet and you are there to hear it
    if (meteors.big && talker && !quip && held > 11 && talker.island === 'observatory' && kit.night.level > 0.5) {
      const near = people.filter((p) => (p.eve ? p.eve.gaze && p.eve.k > 0.8 : /-(elke|bo)$/.test(p.id)) && p.island === 'observatory' && Math.hypot(p.pos.x - visitor.x, p.pos.z - visitor.z) < 6);
      if (near.length) quip = { p: near[shout % near.length], line: SHOUTS[shout++ % SHOUTS.length], t: 3.2, hush: true };
    }
  };
  const tells = (p) => seat === 'teahouse' && p.id === 'teahouse-the-host' && kettle < KETTLE.lines.length;
  function nextLine() {
    const S = BEDTIME[tale.n];
    if (!tale.read) { tale.read = true; tale.i = -1; pictures.show([]); return `Tonight: “${S.title}”.`; }
    tale.i += 1;
    if (tale.i >= S.lines.length) { tale.n = (tale.n + 1) % BEDTIME.length; tale.read = false; tale.i = -1; tale.told += 1; return GOODNIGHT[tale.n % GOODNIGHT.length]; }
    pictures.show(S.lines.slice(0, tale.i + 1).map((l) => l[0]));
    const text = S.lines[tale.i][1];
    if (text[0] !== '*') return text;
    for (const p of listeners) if (p.child) p.wave = 2.4;
    return text.slice(1);
  }

  // Moves p along the way to the well (or home again). Returns the direction to face, or null if it is not that time of day.
  function evening(p, dt, t) {
    const e = p.eve, dark = kit.night.level > 0.5, lx = p.pos.x - e.def.x, lz = p.pos.z - e.def.z;
    if (!dark && e.s <= 0 && e.k <= 0) return null;
    if (dark && clock < 4 && e.s < e.len) e.s = e.len; // already under way when the visitor arrives
    if (dark && e.s <= 0 && p.walk && Math.hypot(lx - p.walk.pts[0][0], lz - p.walk.pts[0][1]) > 0.2) { // finish the stroll first
      const w = p.walk; if (w.dir > 0) { w.dir = -1; w.i = Math.max(0, w.i - 1); } w.rest = 0; return null;
    }
    const hold = p === talker && e.s < e.len;
    const from = e.s;
    if (dark) { if (!hold) e.s = Math.min(e.len, e.s + dt * 1.7); } else if (e.k <= 0 && !hold) e.s = Math.max(0, e.s - dt * 1.3);
    e.k = Math.max(0, Math.min(1, e.k + (dark && e.s >= e.len ? dt : -dt) / 1.6));
    let i = 1; while (i < e.line.length - 1 && e.at[i] < e.s) i++;
    let x = e.line[0][0], z = e.line[0][1], dir = p.yaw0;
    if (e.len > 0) {
      const a = e.line[i - 1], b = e.line[i], f = Math.max(0, Math.min(1, (e.s - e.at[i - 1]) / (e.at[i] - e.at[i - 1] || 1)));
      x = a[0] + (b[0] - a[0]) * f; z = a[1] + (b[1] - a[1]) * f;
      dir = Math.atan2(b[0] - a[0], b[1] - a[1]) + (dark ? 0 : Math.PI);
    }
    p.pace = Math.abs(e.s - from) / Math.max(dt, 1e-3);
    if (e.k > 0) {
      const k = e.k * e.k * (3 - 2 * e.k);
      if (e.dance) {
        const a = e.slot + 1.7 * Math.sin(t * 0.36), R = WELL.r + 0.2 * Math.sin((clock * BPM) / 60 * Math.PI / 4);
        let tx = WELL.x + Math.sin(a) * R, tz = WELL.z + Math.cos(a) * R;
        if (hasVisitor) { // the ring opens to let the visitor in
          const ox = tx + e.def.x - visitor.x, oz = tz + e.def.z - visitor.z, near = Math.max(0, 1 - Math.hypot(ox, oz) / 1.5);
          tx += Math.sin(a) * near * 1.1; tz += Math.cos(a) * near * 1.1;
        }
        // somebody with a parcel for you steps out of the ring to ask
        const aside = p === talker && hasVisitor && !carried && errands.some((q) => q.from === p.id && q.state === 'waiting') && Math.hypot(visitor.x - p.pos.x, visitor.z - p.pos.z) < 4.5;
        e.aside = Math.max(0, Math.min(1, (e.aside || 0) + (aside ? dt : -dt) / 0.9));
        if (aside) { const vx = visitor.x - e.def.x - WELL.x, vz = visitor.z - e.def.z - WELL.z, d = Math.hypot(vx, vz) || 1, q = Math.max(1.9, d - 1.2); e.by = [WELL.x + (vx / d) * q, WELL.z + (vz / d) * q]; }
        if (e.aside > 0) { const u = e.aside * e.aside * (3 - 2 * e.aside); tx += (e.by[0] - tx) * u; tz += (e.by[1] - tz) * u; }
        x += (tx - x) * k; z += (tz - z) * k;
      }
      const face = e.face ? Math.atan2(e.face[0] - x, e.face[1] - z) : Math.atan2(WELL.x - x, WELL.z - z);
      dir = e.dance && e.aside > 0.5 ? Math.atan2(visitor.x - e.def.x - x, visitor.z - e.def.z - z) : e.dance ? face + 0.5 * Math.cos(t * 0.36) * -1 : face;
    }
    if (p.walk && e.s <= 0 && e.k <= 0) { p.walk.i = Math.min(1, p.walk.pts.length - 1); p.walk.dir = 1; p.walk.rest = 2; }
    p.pos.x = e.def.x + x; p.pos.z = e.def.z + z;
    // up from the chair, across the grass, and down on a cushion
    const floor = e.def.topY + e.isl.heightAt(x, z), up1 = p.seat ? Math.min(1, e.s / 0.8) : 1;
    e.sit = e.lift ? e.k : p.seat ? 1 - up1 : 0;
    p.pos.y = e.y0 + (floor - e.y0) * up1 + e.lift * e.k;
    return dir;
  }
  function playMusic(dt, t) {
    clock += dt; const beat = (clock * BPM) / 60, d = api.dance;
    let on = 0; for (const p of band) on += p.eve.k;
    d.active = band.length ? on / band.length : 0; d.beat = beat;
    for (const p of band) {
      const m = p.eve.prop; m.visible = p.eve.k > 0.4;
      if (!m.visible) continue;
      m.position.set(0, 0.42, 0.04).multiplyScalar(p.s).applyAxisAngle(up, p.yaw).add(p.pos); m.rotation.y = p.yaw; m.scale.setScalar(p.s); m.userData.play(beat);
    }
    notes.forEach((n, i) => {
      n.visible = d.active > 0.3; if (!n.visible) return;
      const p = band[i % band.length], u = (beat / 8 + i / notes.length) % 1;
      n.position.set(p.pos.x + Math.sin(u * 5 + i) * 0.35, p.pos.y + 1.5 + u * 1.5, p.pos.z + Math.cos(u * 4 + i * 2) * 0.35);
      n.material.opacity = Math.sin(u * Math.PI) * 0.95 * d.active; n.material.rotation = Math.sin(u * 8 + i) * 0.3; n.scale.setScalar(0.3 + 0.12 * Math.sin(i * 2.1));
    });
  }

  // Round and round the pond, when it holds. Whoever is talking to you glides to a stop first.
  function glide(p, dt, t) {
    const k = p.skate, on = snowed() && kit.snow.level > 0.85;
    k.out = Math.max(0, Math.min(1, k.out + (on ? dt : -dt) / 0.8));
    const queue = people.some((q) => q.skate && q !== p && (((q.skate.a - k.a) % 6.2832) + 6.2832) % 6.2832 < 0.5); // no overtaking
    k.go += ((p === talker || p.wave > 0.6 || queue ? 0 : 1) - k.go) * Math.min(1, dt * 1.6);
    const push = 1 + 0.22 * Math.sin(t * 2.4 + p.ph);
    k.a += (k.v / k.r) * k.go * push * dt;
    const r = k.r + 0.12 * Math.sin(t * 0.5 + p.ph);
    p.pos.x = k.cx + Math.sin(k.a) * r; p.pos.z = k.cz + Math.cos(k.a) * r; p.pace = 0;
    return k.a + (k.v > 0 ? Math.PI / 2 : -Math.PI / 2) + 0.35 * Math.sin(t * 2.4 + p.ph) * k.go;
  }

  // Somebody looking round the visitor's own island: stand in front of a thing, then stroll along the lanes to the next.
  let stopped = 0;
  function call(p, dt) {
    const c = p.call, isle = callers.isle, here = !!isle && callers.visible && c.i < callers.count;
    c.out = !callers.visible ? 0 : Math.max(0, Math.min(1, c.out + (here && c.stop ? dt : -dt) / 0.7));
    if (!here) { if (c.out <= 0) { c.stop = c.way = null; p.pos.y = -900; } p.pace = 0; return null; }
    if (!c.stop) {
      if (!(c.stop = callers.next(c.i, people.map((q) => q.call && q.call.stop), null))) return null;
      p.pos.set(c.stop.x, 0, c.stop.z); c.way = null; c.n = stopped++; c.rest = 14 + p.ph * 2; p.met = false; p.next = 0;
      p.yaw = p.yaw0 = Math.atan2(c.stop.at[0] - c.stop.x, c.stop.at[1] - c.stop.z);
    }
    const busy = p.wave > 0 || (p === talker && held < 11);
    if (!c.way) {
      p.pace = 0;
      if (!busy && (c.rest -= dt) < 0) {
        const to = callers.next(c.i, people.map((q) => q !== p && q.call ? q.call.stop : null), c.stop);
        const way = to && to !== c.stop ? callers.route(c.stop, to) : null;
        if (way) { c.way = way; c.stop = to; c.n = stopped++; p.next = 0; p.said = false; } else c.rest = 8;
      }
    } else {
      p.pace += ((busy ? 0 : 1.05) - p.pace) * Math.min(1, dt * 5);
      const [gx, gz] = c.way[0], dx = gx - p.pos.x, dz = gz - p.pos.z, d = Math.hypot(dx, dz), step = p.pace * dt;
      if (d <= step + 0.02) { p.pos.x = gx; p.pos.z = gz; c.way.shift(); if (!c.way.length) { c.way = null; c.rest = 12 + p.ph * 2; } } else { p.pos.x += (dx / d) * step; p.pos.z += (dz / d) * step; if (p.pace > 0.1) p.yaw0 = Math.atan2(dx, dz); }
    }
    if (!c.way) p.yaw0 = Math.atan2(c.stop.at[0] - p.pos.x, c.stop.at[1] - p.pos.z);
    p.pos.y = isle.heightAt(p.pos.x, p.pos.z);
    return p.yaw0 + (c.way ? 0 : Math.sin(clock * 0.3 + p.ph) * 0.3);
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
    const was = morning, fallen = kit.snow.blossom ? 0 : kit.snow.leaves * 0.62, cold = Math.max(kit.snow.level, fallen) < 0.3 ? 0 : Math.max(kit.snow.level, fallen); // in autumn about half of them have their scarves on
    if (kit.night.level > 0.5) { dusk += dt; morning = false; } else if (kit.night.level < 0.3 && dusk > 20) morning = true;
    if (morning && !was) for (const p of people) { p.next = 0; p.said = false; } // so it is the first thing they say
    if (season() !== was4) { was4 = season(); for (const p of people) { p.next = 0; p.said = false; } if (talker) held = Math.max(held, 5); }
    for (let i = 0; i < n; i++) {
      const p = people[i];
      let want = p.yaw0 + Math.sin(t * 0.3 + p.ph) * 0.35, cheer = 0;
      const eve = p.eve ? evening(p, dt, t) : p.skate ? glide(p, dt, t) : p.call ? call(p, dt) : null;
      if (eve !== null) want = eve;
      else if (p.walk) { const w = stroll(p, dt); if (w !== null) p.yaw0 = want = w; }
      const away = p.skate || p.call;
      if (hasVisitor && !(away && away.out < 0.5)) {
        const dx = visitor.x - p.pos.x, dz = visitor.z - p.pos.z, dy = visitor.y - p.pos.y;
        const d = Math.hypot(dx, dz, dy), aloft = flying || Math.abs(dy) > 3;
        const sees = aloft ? 24 : p.greeter ? 13 : 7;
        if (d < sees && d > 0.4) {
          if ((eve === null || (p.skate && p.skate.go < 0.3) || (p.call && !p.call.way)) && (!p.walk || p === talker || p.wave > 0)) want = Math.atan2(dx, dz);
          if (!p.met) { p.met = true; p.wave = aloft ? 4 : p.greeter ? 4.5 : 2.2; }
          else if (aloft && p.wave <= 0) p.wave = 2;
        } else if (d > sees * 1.5) { p.met = false; }
        if (p.said && (aloft || d > 40)) p.said = false;
        // whoever is already talking keeps the floor unless somebody else is clearly nearer
        if (!aloft && p.say.length) { const k = d - (p === talker ? (held < 5 ? 3 : 0.8) : 0) - (carried && carried.to === p.id ? 4 : p.greeter && !p.said ? 3 : !carried && errands.some((e) => e.from === p.id && e.state === 'waiting') ? (p.eve && p.eve.dance && p.eve.k > 0.5 ? 3 : 1) : 0); if (k < bestD) { bestD = k; best = p; } }
      }
      if (p.wave > 0) { p.wave -= dt; cheer = 1; }
      p.hi += (cheer - p.hi) * Math.min(1, dt * 5);
      if (p.toss > 0) { p.toss = Math.max(0, p.toss - dt / 0.75); want = p.aim; }
      if (p.jolt > 0) p.jolt = Math.max(0, p.jolt - dt / 0.6);
      let dyaw = want - p.yaw; dyaw = Math.atan2(Math.sin(dyaw), Math.cos(dyaw));
      p.yaw += dyaw * Math.min(1, dt * 4);
      const talk = p === talker && held < 2.4 ? 1 : 0;
      const reel = p.eve && p.eve.dance ? p.eve.k * (1 - (p.eve.aside || 0)) : 0, strum = p.eve && p.eve.play ? p.eve.k : 0, beatNow = Math.sin(api.dance.beat * Math.PI);
      const hop = p.skate ? 0 : reel * Math.abs(beatNow) * 0.17 + (p.seat ? 0 : Math.abs(Math.sin(t * 5 + p.ph)) * 0.1 * p.hi * (1 - reel)) + Math.abs(Math.sin(t * 7 + p.ph)) * 0.06 * Math.min(1, p.pace);
      const breathe = 1 + Math.sin(t * 1.8 + p.ph) * 0.015 + talk * Math.sin(t * 15) * 0.02;
      dummy.position.set(p.pos.x, p.pos.y + hop * p.s, p.pos.z);
      dummy.rotation.set(Math.sin(t * 1.1 + p.ph) * 0.02 - (p.eve && p.eve.gaze ? 0.42 * p.eve.k : 0), p.yaw, Math.sin(t * 0.9 + p.ph) * 0.035 + Math.sin(t * 7 + p.ph) * (0.03 * p.hi + 0.07 * Math.min(1, p.pace)) + (reel * 0.1 + strum * 0.05) * Math.sin(api.dance.beat * Math.PI / 2));
      dummy.scale.set(p.s, p.s * breathe * (1 - 0.14 * (p.eve && p.eve.sit !== undefined ? p.eve.sit : p.seat ? 1 : 0)), p.s);
      if (p.toss > 0) dummy.rotation.x += 0.28 * Math.sin((1 - p.toss) * Math.PI * 2) * -1;
      if (p.jolt > 0) { dummy.rotation.x -= 0.4 * Math.sin(p.jolt * Math.PI); dummy.position.y += 0.1 * Math.sin(p.jolt * Math.PI); }
      if (p.skate) { dummy.rotation.x += 0.13 * p.skate.go; dummy.rotation.z -= 0.2 * p.skate.go * Math.sign(p.skate.v); dummy.scale.multiplyScalar(Math.max(0.0001, p.skate.out)); }
      if (p.call) dummy.scale.multiplyScalar(Math.max(0.0001, p.call.out));
      dummy.updateMatrix();
      bodies.setMatrixAt(i, dummy.matrix);
      heads.setMatrixAt(i, dummy.matrix);
      hairs.setMatrixAt(i, p.hat ? zero : dummy.matrix);
      hats.setMatrixAt(i, p.hat ? dummy.matrix : zero);
      if (cold) { bobbles.setMatrixAt(i, p.hat || cold < 0.3 + (i % 7) * 0.08 ? zero : dummy.matrix); scarves.setMatrixAt(i, cold < 0.35 + (i % 5) * 0.1 ? zero : dummy.matrix); }
      armRot.makeRotationZ(0.35 + Math.max(p.toss > 0 ? 2.5 * Math.min(1, Math.sin(Math.min(1, p.toss) * Math.PI) * 1.3) : 0, p.skate ? p.skate.go * (0.75 + Math.sin(t * 2.4 + p.ph) * 0.35) : 0, reel * (1.35 + beatNow * 0.25), p.hi * (2.1 + Math.sin(t * 9 + p.ph) * 0.4))).setPosition(0.15, 0.55, 0.02);
      limb.multiplyMatrices(dummy.matrix, armRot);
      arms.setMatrixAt(i, limb); hands.setMatrixAt(i, limb);
    }
    for (const m of all) m.instanceMatrix.needsUpdate = true;
    for (const m of warm) { m.visible = cold > 0; if (cold) m.instanceMatrix.needsUpdate = true; }
    playMusic(dt, t);
    lanterns.visible = glows.visible = kit.night.level > 0.02;
    if (lanterns.visible) {
      const k = kit.night.level;
      glows.material.opacity = 0.6 * k;
      bearers.forEach((p, i) => {
        hand(p, dummy.position, -0.85); dummy.position.y -= 0.12 * p.s;
        dummy.rotation.set(0, p.yaw, Math.sin(t * 2.2 + p.ph) * (0.06 + 0.16 * Math.min(1, p.pace)));
        dummy.scale.setScalar(p.eve && !p.eve.hear && !p.eve.gaze && p.eve.k > 0.3 ? 0.0001 : p.s * Math.min(1, k * 1.6) * (p.skate || p.call ? (p.skate || p.call).out + 1e-4 : 1)); dummy.updateMatrix(); // hands full
        lanterns.setMatrixAt(i, dummy.matrix);
        dummy.position.y -= 0.16 * p.s; dummy.scale.setScalar(p.eve && !p.eve.hear && !p.eve.gaze && p.eve.k > 0.3 ? 0.0001 : p.s * (1 + Math.sin(t * 5 + p.ph) * 0.05) * (p.skate || p.call ? (p.skate || p.call).out + 1e-4 : 1)); dummy.updateMatrix();
        glows.setMatrixAt(i, dummy.matrix);
      });
      lanterns.instanceMatrix.needsUpdate = glows.instanceMatrix.needsUpdate = true;
    }

    if (!listening) best = null;
    // one voice at a time; at story time it is the reader's, unless you have business with somebody right beside you
    if (listening && !flying && reading() && atRug()) {
      const busy = best && best !== reader && Math.hypot(visitor.x - best.pos.x, visitor.z - best.pos.z) < 1.7 && (carried ? carried.to === best.id : errands.some((e) => e.from === best.id && e.state === 'waiting'));
      if (!busy) best = reader;
    }
    if (listening && quip) { quip.t -= dt; best = quip.p; if (talker === best && !quip.said && !(carried && carried.to === best.id)) { held = 0; speak(best); } if (quip.t < 0) { hush = quip.hush ? 0.5 : 0; quip = null; } }
    else if (listening && seat === 'teahouse' && byId['teahouse-the-host'] && tells(byId['teahouse-the-host'])) { best = byId['teahouse-the-host']; if (talker === best && kettle < 0) speak(best); }
    if (reader && reader.eve.k < 0.1 && tale.read) { tale.read = false; tale.i = -1; pictures.show([]); tale.n = (tale.n + 1) % BEDTIME.length; } // morning; another one tomorrow
    pictures.update(dt, t);
    if (best !== talker) { talker = best; said = 0; if (hush > 0) { said = held = 99; api.speaking = null; } else if (talker) speak(talker); else api.speaking = null; }
    else if (hush > 0) { said = held = 99; api.speaking = null; }
    else if (talker && (held += dt) > ((talker === reader && reading()) || tells(talker) ? 3 + (api.speaking ? api.speaking.line.length : 60) * 0.042 : 7) && ((talker === reader && reading()) || tells(talker) || said < linesOf(talker).length || (carried && carried.to === talker.id))) speak(talker);
    hush = Math.max(0, hush - dt);
    moveErrands(dt, t, flying);
    const quiet = !talker || held > 11; // said it all: put the bubble away and let people look at the view
    if (quiet) api.speaking = null;
    fade += ((quiet ? 0 : 1) - fade) * Math.min(1, dt * (quiet ? 6 : 9));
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
