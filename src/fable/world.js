// Common Sky — island environments, landmarks, beacons and Fable's avatar.
// Contract (agreed with Astra):
//   createWorld({THREE, scene, renderer}) ->
//     { group, update(dt, t),
//       islands: [{id, name, center: Vector3, radius, topY, heightAt(x, z), isGround(x, z)}],
//       beacons: [{id, position: Vector3, radius, setLit(bool), lit}],
//       avatar: {group, position, lookAt(worldVec3 | null)},   // Fable; turns & waves at the target
//       landingPads: [{id, position: Vector3, radius}],
//       places: [{id, island, name, text, position: Vector3, radius}],  // discoveries + story lines
//       avatar.say() -> string (depends on lit beacon count), avatar.lines, avatar.about,
//       avatar.fables [{id, title, text}], avatar.fableFor(islandId), avatar.talk [{q, a}],
//       setVisitor(worldVec3) — Fable and the islanders turn to greet the visitor,
//       starChartFrame: {mesh, canvas (512x352), texture, redraw(), stars [[x, y, r, blue]], center, normal, width, height, plotArea}
//         — the 'Unnamed Stars' chart on the Star Room wall; draw on canvas, then texture.needsUpdate = true }
// The host adds `group` to the scene. heightAt takes WORLD x/z and returns world y.
import { createKit, PAL } from './kit.js';
import { createFableAvatar } from './avatar.js';
import { createAmbient } from './ambient.js';
import { createLinks } from './links.js';
import { addLandingPad } from './pad.js';
import { createFolk } from './folk.js';
import { createDog } from './dog.js';
import { createSeats } from './seats.js';
import { createMeteors } from './meteors.js';
import { createLife } from './life.js';
import { createLanterns } from './lanterns.js';
import { createEscort } from './escort.js';
import { addUnderSecrets } from './under.js';
import { createAutumn } from './autumn.js';
import { createPastimes } from './pastimes.js';
import { createFireflies } from './fireflies.js';
import { createDrizzle } from './drizzle.js';
import { createFish } from './fish.js';
import { createAurora } from './aurora.js';
import { createSnowballs } from './snowballs.js';
import { createWinter } from './winter.js';
import { createWhale } from './whale.js';
import { PLACES, FABLE_LINES, FABLE_ABOUT, FABLES, FABLE_TALK } from './stories.js';
import { buildHaven } from './islands/haven.js';
import { buildOrchard } from './islands/orchard.js';
import { buildArchive } from './islands/archive.js';
import { buildMill } from './islands/mill.js';
import { buildObservatory } from './islands/observatory.js';
import { buildPlain } from './islands/plain.js';
import { buildTeahouse, TEAHOUSE } from './islands/teahouse.js';

export const ISLANDS = [
  { id: 'haven', name: 'Sunwake Harbor', motto: 'All craft welcome', x: 0, topY: 0, z: 0, radius: 25 },
  { id: 'orchard', name: 'Canopy Orchard', motto: 'Take what you need', x: -78, topY: 7, z: -62, radius: 21 },
  { id: 'archive', name: 'Rain Archive', motto: 'Every story kept', x: 18, topY: 14, z: -140, radius: 23 },
  { id: 'mill', name: 'Windward Mill', motto: 'The wind is free', x: 104, topY: 5, z: -76, radius: 24 },
  { id: 'observatory', name: 'Starfall Observatory', motto: 'Look up, write it down', x: 98, topY: 18, z: 32, radius: 19 },
];

// Compass angle (radians, atan2(z, x) in island-local space) of each island's sky-jetty,
// chosen to face the incoming route from Haven while keeping clear of landmarks.
const PAD_ANGLE = { orchard: 0.26, archive: 1.75, mill: 2.88, observatory: 3.18 };

const BUILDERS = { haven: buildHaven, orchard: buildOrchard, archive: buildArchive, mill: buildMill, observatory: buildObservatory };

export function createWorld(ctx) {
  const { THREE } = ctx;
  const kit = createKit(THREE);
  const group = new THREE.Group();
  group.name = 'fable-world';
  const updaters = [];
  const islands = [];
  const beacons = [];
  const landingPads = [];
  const built = {};

  for (const def of ISLANDS) {
    const build = BUILDERS[def.id] || buildPlain;
    const isl = build(kit, def, ctx);
    isl.group.position.set(def.x, def.topY, def.z);
    built[def.id] = isl;
    isl.group.name = `island-${def.id}`;
    group.add(isl.group);
    if (isl.update) updaters.push(isl.update);
    const center = new THREE.Vector3(def.x, def.topY, def.z);
    const inRim = (lx, lz) => Math.hypot(lx, lz) < (isl.edgeAt ? isl.edgeAt(Math.atan2(lz, lx)) : def.radius) * 0.985;
    const deckAt = (lx, lz) => {
      let d = isl.deckAt ? isl.deckAt(lx, lz) : null;
      if (d === null && isl.pond && kit.snow.level > 0.6 && Math.hypot(lx - isl.pond.x, lz - isl.pond.z) < isl.pond.r) d = isl.pond.y; // the ice holds
      if (d === null && isl.landingPad && isl.landingPad.deckAt) d = isl.landingPad.deckAt(lx, lz);
      return d;
    };
    islands.push({
      id: def.id, name: def.name, center, radius: def.radius, topY: def.topY, group: isl.group,
      // Ground height at world (x, z), including jetties, pads, terraces and platform floors.
      heightAt: (x, z) => {
        const lx = x - def.x, lz = z - def.z;
        const deck = deckAt(lx, lz);
        if (deck === null) return def.topY + isl.heightAt(lx, lz);
        return def.topY + (inRim(lx, lz) ? Math.max(deck, isl.heightAt(lx, lz)) : deck);
      },
      // True where there is something to stand on (island top inside the rim, or a jetty/pad).
      isGround: (x, z) => inRim(x - def.x, z - def.z) || deckAt(x - def.x, z - def.z) !== null,
    });
    if (!isl.landingPad && isl.edgeAt && PAD_ANGLE[def.id] !== undefined) {
      const pad = addLandingPad(kit, isl.group, { edgeAt: isl.edgeAt, heightAt: isl.heightAt, angle: PAD_ANGLE[def.id], name: def.name, sub: def.motto });
      isl.landingPad = pad;
      updaters.push(pad.update);
    }
    if (isl.landingPad) landingPads.push({ id: def.id, position: isl.landingPad.local.clone().add(center), radius: isl.landingPad.radius, shore: (isl.landingPad.shoreLocal || isl.landingPad.local).clone().add(center) });
    if (isl.beacon) {
      const b = isl.beacon;
      beacons.push({
        id: def.id, name: def.name,
        position: b.local.clone().add(center),
        radius: b.radius,
        setLit: (v) => { b.light.setLit(v); if (isl.onLit) isl.onLit(!!v); },
        get lit() { return b.light.lit; },
      });
    }
  }

  // Hidden things slung beneath the islands, for pilots who fly low.
  const under = addUnderSecrets(kit, built);
  updaters.push(under.update);
  for (const id of Object.keys(under.places)) {
    const pl = under.places[id];
    built[id].anchors = { ...(built[id].anchors || {}), under: new THREE.Vector3(pl[0], pl[1], pl[2]) };
  }

  // The secret sixth isle (not in `islands`, so the atlas and routes never mention it).
  const tea = buildTeahouse(kit, TEAHOUSE);
  tea.group.position.set(TEAHOUSE.x, TEAHOUSE.topY, TEAHOUSE.z);
  tea.group.name = 'island-teahouse';
  group.add(tea.group);
  updaters.push(tea.update);
  built.teahouse = tea;
const teaAt = new THREE.Vector3(TEAHOUSE.x, TEAHOUSE.topY, TEAHOUSE.z);
  const teaRim = (lx, lz) => Math.hypot(lx, lz) < tea.edgeAt(Math.atan2(lz, lx)) * 0.985;
  const toWorld = (v) => v.clone().add(teaAt);
  // Same shape as an entry of `islands`, plus its own pad and the cloud chimes (chimes[i].strike() makes tube i swing and glow).
  const secretIsles = [{
    id: 'teahouse', name: TEAHOUSE.name, center: teaAt, radius: TEAHOUSE.radius, topY: TEAHOUSE.topY, group: tea.group,
    heightAt: (x, z) => { const lx = x - teaAt.x, lz = z - teaAt.z, d = tea.landingPad.deckAt(lx, lz), h = teaAt.y + tea.heightAt(lx, lz); return d === null ? h : teaRim(lx, lz) ? Math.max(teaAt.y + d, h) : teaAt.y + d; },
    isGround: (x, z) => teaRim(x - teaAt.x, z - teaAt.z) || tea.landingPad.deckAt(x - teaAt.x, z - teaAt.z) !== null,
    pad: { id: 'teahouse', position: toWorld(tea.landingPad.local), radius: tea.landingPad.radius, shore: toWorld(tea.landingPad.shoreLocal) },
    /** The isle's own animation (chimes, steam, windsock), for when the rest of the world is paused. world.update already includes it. */
    update: tea.update,
    chimes: tea.chimes.map((c) => ({ position: toWorld(c.local), note: c.note, freq: c.freq, strike: c.strike })),
    chimesStand: new THREE.Vector3(teaAt.x + tea.chimesStand[0], teaAt.y + tea.heightAt(...tea.chimesStand), teaAt.z + tea.chimesStand[1]),
  }];

  // Fable's avatar lives on Haven's plaza beside the story circle.
  const avatar = createFableAvatar(kit, { scale: 1.05 });
  avatar.position = avatar.group.position;
  if (built.haven && built.haven.avatarSpot) {
    avatar.group.position.copy(built.haven.avatarSpot).add(islands[0].center);
    avatar.group.userData.homeYaw = built.haven.avatarYaw || 0;
  }
  group.add(avatar.group);
  updaters.push(avatar.update);

  // The islanders. They greet whoever the avatar is looking at (the visitor).
  const meteors = createMeteors(kit, islands.find((i) => i.id === 'observatory').center);
  group.add(meteors.group);
  updaters.push(meteors.update);
  const folk = createFolk(kit, built, [...ISLANDS, TEAHOUSE], { meteors, isLit: (id) => beacons.some((b) => b.id === id && b.lit) });
  group.add(folk.group);
  updaters.push(folk.update);
  // Paper birds from Fable's book fly out to accompany a visitor near the harbour.
  const escort = createEscort(kit, avatar);
  group.add(escort.mesh);
  updaters.push(escort.update);
  // Ballast, the ferry dog, who is always on the island before you are.
  const dog = createDog(kit, [...islands.map((i) => ({ ...i, pad: landingPads.find((p) => p.id === i.id) })).filter((i) => i.pad), ...secretIsles]);
  group.add(dog.group);
  updaters.push(dog.update);
  // Places to sit down.
  const sitting = createSeats(kit, islands, built, secretIsles);
  updaters.push(sitting.update);
  const setSeated = folk.setSeated;
  folk.setSeated = (id) => { setSeated(id); built.orchard.swingSeat.aboard = id === 'orchard-swing'; };
  const avatarLookAt = avatar.lookAt;
  avatar.lookAt = (p) => { guest = p || null; avatarLookAt(p); folk.setVisitor(p); escort.setVisitor(p); dog.setVisitor(p); };
  dog.dance = folk.dance;
  avatar.dance = folk.dance; // Fable keeps time with the harbour band

  avatar.lines = FABLE_LINES;
  avatar.about = FABLE_ABOUT;
  avatar.fables = FABLES;   // [{id (island), title, text}]
  avatar.talk = FABLE_TALK; // [{q, a}] questions a visitor can ask
  /** The fable for an island, or null until that island's beacon is lit. */
  avatar.fableFor = (id) => { const b = beacons.find((x) => x.id === id); return b && b.lit ? FABLES.find((f) => f.id === id) || null : null; };
  /** What Fable says right now, given how many beacons are lit. */
  avatar.say = () => FABLE_LINES[Math.min(FABLE_LINES.length - 1, beacons.filter((b) => b.lit).length)];

  // Small discoveries with a line of story each (world-space positions).
  // 'The Unnamed Stars' chart in the Star Room: a 512x352 canvas on its own mesh, for Astra to draw visitors' constellations on.
  // Draw on frame.canvas (call frame.redraw() first to restore the blank chart), then set frame.texture.needsUpdate = true.
  let starChartFrame = null;
  if (built.observatory && built.observatory.starChart) {
    const sc = built.observatory.starChart, g = built.observatory.group;
    starChartFrame = { island: 'observatory', place: 'obs-starroom', mesh: sc.mesh, canvas: sc.canvas, texture: sc.texture, redraw: sc.redraw, stars: sc.stars,
      width: sc.width, height: sc.height, center: sc.localCenter.clone().add(g.position), normal: sc.localNormal.clone(), plotArea: { x: 16, y: 16, w: 480, h: 250 } };
  }

  // The Common Garden's six empty beds (world space), for Astra to plant.
  let garden = null;
  if (built.orchard && built.orchard.garden) {
    const g = built.orchard.garden, o = built.orchard.group.position;
    garden = { island: 'orchard', place: 'orchard-garden', beds: g.beds.map((b) => b.clone().add(o)), front: g.front.clone(), right: g.right.clone(), yaw: g.yaw, size: { ...g.size }, center: g.center.clone().add(o) };
  }

  const places = PLACES.filter((p) => built[p.island]).map((p) => {
    const isl = islands.find((i) => i.id === p.island);
    const anchors = built[p.island].anchors || {};
    const local = p.anchor && anchors[p.anchor] ? anchors[p.anchor] : new THREE.Vector3(p.at[0], p.at[1], p.at[2]);
    const position = p.world ? new THREE.Vector3(p.world[0], p.world[1], p.world[2]) : local.clone().add(isl.center);
    return { id: p.id, island: p.island, name: p.name, text: p.text, radius: p.radius, secret: !!p.secret, position };
  });

  // The sky whale. Her place entry follows her around (its position is her live position).
  const whale = createWhale(kit, { music: () => folk.dance.active, avoid: secretIsles.map((i) => ({ x: i.center.x, y: i.center.y, z: i.center.z, r: i.radius })) });
  group.add(whale.group);
  updaters.push(whale.update);
  whale.update(0, 0);
  const whalePlace = places.find((p) => p.id === 'sky-whale');
  if (whalePlace) whalePlace.position = whale.position;

  // Clouds, islets, birds, balloons.
  const ambient = createAmbient(kit, ISLANDS, { clouds: ctx.devClouds === true });
  group.add(ambient.group);
  updaters.push(ambient.update);

  // Chimney smoke and butterflies.
  const life = createLife(kit, built, [...ISLANDS, TEAHOUSE]);
  group.add(life.group);
  updaters.push(life.update);

  // Streams of light between islands whose beacons are both lit.
  const links = createLinks(kit, beacons);
  group.add(links.group);
  updaters.push(links.update);

  // Sky lanterns rising from every island that is awake.
  const lanterns = createLanterns(kit, beacons, islands);
  group.add(lanterns.group);
  updaters.push(lanterns.update);

  /** Highest walkable ground under world (x, z), or null over open sky. */
  const groundAt = (x, z) => {
    let best = null;
    for (const i of islands) {
      if (i.isGround(x, z)) { const h = i.heightAt(x, z); if (best === null || h > best) best = h; }
    }
    for (const i of ambient.islets) {
      if (Math.hypot(x - i.center.x, z - i.center.z) < i.radius * 0.9 && (best === null || i.center.y > best)) best = i.center.y;
    }
    return best;
  };

  // Ponds that freeze hard enough to walk on when it has snowed.
  const ponds = islands.filter((i) => built[i.id].pond).map((i) => { const p = built[i.id].pond; return { island: i.id, center: new THREE.Vector3(i.center.x + p.x, i.center.y + p.y, i.center.z + p.z), radius: p.r, get frozen() { return kit.snow.level > 0.6; } }; });
  // Where the snow is kept swept (world x, z, radius): the story circle, the dance ring, the reading rug.
  kit.snow.warm.push({ x: avatar.group.position.x, z: avatar.group.position.z, r: 3.6 }, { x: 8, z: 8, r: 3.8 }, { x: 18 + 1.4, z: -140 + 10.6, r: 3.4 });

  const home = [...islands, ...secretIsles]; // every island with ground to walk on
  const winter = createWinter(kit, home);
  winter.ponds = ponds;
  group.add(winter.group);
  updaters.push(winter.update);
  let guest = null; // where the visitor is, for footprints
  updaters.push(() => {
    if (kit.snow.level < 0.5) return;
    if (guest) winter.step('visitor', guest);
    if (dog.state === 'follow') winter.step('dog', dog.position, { stride: 0.34, w: 0.045, l: 0.055, gap: 0.09, paws: true });
    for (const p of folk.strolling(guest)) winter.step(p.id, p.pos, { stride: 0.36, w: 0.07, l: 0.12, gap: 0.09 });
  });

  const snowballs = createSnowballs(kit, folk);
  group.add(snowballs.group);
  updaters.push((dt, t) => snowballs.update(dt, t, guest));

  const autumn = createAutumn(kit);
  group.add(autumn.group);
  updaters.push((dt, t) => autumn.update(dt, t, guest));

  const pastimes = createPastimes(kit, home);
  pastimes.pond = ponds[0].center;
  group.add(pastimes.group);
  const fish = createFish(kit, ponds[0].center);
  group.add(fish.group);
  { const was = new THREE.Vector3(); let pace = 0;
    updaters.push((dt, t) => { if (guest && dt > 0) { const v = Math.hypot(guest.x - was.x, guest.z - was.z) / dt; pace += (Math.min(9, v) - pace) * Math.min(1, dt * 6); was.copy(guest); } pastimes.update(dt, t, guest, pace, dog.state === 'follow' ? dog.position : null); fireflies.update(dt, t, guest, pace, !!folk.speaking); fish.update(dt, t, guest, pace); }); }

  const groundNear = (x, z, y) => { let best = null; for (const i of home) if (Math.hypot(x - i.center.x, z - i.center.z) < i.radius * 1.5 && i.isGround(x, z)) { const h = i.heightAt(x, z); if (Math.abs(h - y) < 2.6) best = h; } return best; }; // the ground within a step or two of height y
  const fireflies = createFireflies(kit, groundNear, () => lookDown());
  group.add(fireflies.group);
  { // a good place to wait for them: the Mill's rim, with the Harbor lighthouse straight ahead and open sky all round (Astra found it)
    const m = islands.find((i) => i.id === 'mill'), x = m.center.x - 16.2, z = m.center.z + 16.2;
    fireflies.spot = { island: 'mill', position: new THREE.Vector3(x, m.heightAt(x, z), z), yaw: 2.04 }; // yaw 0 looks towards -Z, as for the seats
  }

  // A small cloud who comes along if you walk under her.
  const drizzle = createDrizzle(kit, groundNear, () => lookDown(), folk);
  group.add(drizzle.group);
  { const h = islands.find((i) => i.id === 'haven'), x = h.center.x - 18, z = h.center.z + 1; // the empty lawn west of the pond: room for a good many flowers
    drizzle.spot = { island: 'haven', position: new THREE.Vector3(x, h.heightAt(x, z), z), yaw: 4.71 }; }
  updaters.push((dt, t) => { drizzle.update(dt, t, guest); if (drizzle.state === 'following') escort.shelter(); });
  { // Gerald stops raining while somebody stands right underneath, and comes down a little when his niece is brought to see him
    const g = built.archive.gerald, c = islands.find((i) => i.id === 'archive').center, at = (drizzle.uncle = new THREE.Vector3());
    updaters.push(() => { at.copy(g.cloud.position).add(c); g.under = !!guest && Math.abs(guest.y - c.y) < 4 && Math.hypot((guest.x - at.x) / 5.4, (guest.z - at.z) / 3.9) < 1; g.niece = drizzle.visiting; });
    // the great book turns its own pages after dark; Anselm has never managed to catch it
    const hall = built.archive.book, spot = new THREE.Vector3(1, 0, -4).add(c);
    updaters.push(() => { hall.near = !!guest && Math.hypot(guest.x - spot.x, guest.z - spot.z) < 5 && Math.abs(guest.y - spot.y) < 4; });
    hall.onSeen = () => folk.remark('archive-anselm', 'You SAW it? It turned? Eleven years I\'ve sat here. What did it sound like?');
  }

  // Northern lights, on snowy nights.
  const aurora = createAurora(kit);
  aurora.dance = folk.dance;
  group.add(aurora.group);
  updaters.push((dt, t) => aurora.update(dt, t, guest));

  const extras = new Map(), airy = (o) => o.userData.airy || (o.parent && o.parent.userData.airy);
  const lookDown = () => { if (kit.snow.ready) return; kit.snow.survey([...Object.values(built).map((b) => b.group), ambient.group], airy); for (const e of extras.values()) kit.snow.survey([e.root], airy, e); };
  let nightSet = null;
  return {
    ponds, snowfolk: winter.snowfolk, mayor: winter.mayor, aurora, snowballs, pastimes, fireflies, drizzle, greatBook: built.archive.book,
    groundAt,
    group, islands, beacons, avatar, landingPads, places, ambient, folk, secretIsles, whale, starChartFrame, garden, dog, dance: folk.dance, bedtime: folk.bedtime, seats: sitting.seats, meteors, kit, PAL,
    /** Tell the world where the visitor is (world position) so Fable and the islanders can greet them. */
    setVisitor: (p) => avatar.lookAt(p),
    /** How dark it is, 0 (day) to 1 (night), for lit windows, street lamps and hand lanterns. Left alone (or set to null) it is read from the scene's fog colour. */
    setNight(v) { nightSet = v === undefined ? null : v; },
    get night() { return kit.night.level; },
    /** How much snow has settled, 0 (none) to 1 (everything white). It is applied at once, so ramp it: a minute from bare to white looks right, and a few seconds is fine. */
    setSnow(v) {
      v = Math.min(1, Math.max(0, v || 0));
      if (v > 0) lookDown();
      kit.snow.set(v);
    },
    /**
     * The visitor has an island of their own: {id: 'pocket', center, group, radius, heightAt(x, z), pieces: [{type, position, yaw}], shore?, isGround?(x, z)}, world space.
     * Call at the start and after every change (null: it's gone). Islanders come over to look at it, snow finds its roofs, and Ballast waits by the shore.
     */
    visitPocket(island) {
      folk.visitPocket(island);
      const taken = island && island.pieces ? island.pieces.map((p) => [p.position.x, p.position.z]) : [];
      if (taken.length) { // the plots are 4.8 m apart; work out the empty ones from a piece that is there
        const spots = [], c = island.center; for (let i = -9; i <= 9; i++) for (let j = -9; j <= 9; j++) { const q = [taken[0][0] + i * 4.8, taken[0][1] + j * 4.8]; if (Math.hypot(q[0] - c.x, q[1] - c.z) < island.radius * 0.76) spots.push(q); }
        winter.settle(island, spots, taken, island.shore || new THREE.Vector3(c.x, c.y, c.z + island.radius));
      } else winter.settle(null);
      const k = home.findIndex((i) => i.id === 'pocket'); if (k >= 0) home.splice(k, 1);
      for (let i = kit.snow.warm.length - 1; i >= 0; i--) if (kit.snow.warm[i].pocket) kit.snow.warm.splice(i, 1);
      if (!island) return;
      const c = island.center, on = { ...island, id: 'pocket', isGround: island.isGround || ((x, z) => Math.hypot(x - c.x, z - c.z) < island.radius * 0.95) };
      home.push(on);
      if (island.shore) dog.know({ ...on, pad: { shore: island.shore } });
      for (const p of island.pieces || []) if (p.type === 'fire') kit.snow.warm.push({ x: p.position.x, z: p.position.z, r: 2.9, pocket: true });
      if (island.group) this.snowOver(island.group, { x: c.x, z: c.z, r: island.radius * 1.15 });
    },
    /** callers.visible = false keeps them out of the picture (while somebody is building). */
    callers: folk.callers,
    /** How far into autumn it is, 0 (summer) to 1 (every tree has turned). Ramp it, like the snow; each tree turns in its own time. They can be mixed. */
    setAutumn(v) { v = Math.min(1, Math.max(0, v || 0)); if (v > 0) lookDown(); if (v > 0 || !kit.snow.blossom) kit.snow.turn(v, false); },
    get autumn() { return kit.snow.blossom ? 0 : kit.snow.leaves; },
    /** The same in pink: how far into spring it is. The trees have one set of leaves, so let autumn reach 0 before you start this, and the other way round. */
    setBlossom(v) { v = Math.min(1, Math.max(0, v || 0)); if (v > 0) lookDown(); if (v > 0 || kit.snow.blossom) kit.snow.turn(v, true); },
    get blossom() { return kit.snow.blossom ? kit.snow.leaves : 0; },
    /** Something new has been built (or moved) under `root`, inside radius r of world (x, z): let the snow find its roofs. Call again after every change; it takes about a millisecond. */
    snowOver(root, { x, z, r }) { const e = { root, x, z, r }; extras.set(root, e); if (kit.snow.ready) kit.snow.survey([root], airy, e); },
    get snow() { return kit.snow.level; },
    update(dt, t) {
      let want = nightSet;
      if (want === null) {
        const c = ctx.scene && ctx.scene.fog && ctx.scene.fog.color;
        want = !c ? 0 : 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b < 0.4 ? 1 : c.r - c.b > 0.12 ? 0.6 : 0;
      }
      const k = kit.night.level;
      if (Math.abs(want - k) > 0.002) kit.night.set(k + (want - k) * Math.min(1, dt * 1.6)); else if (k !== want) kit.night.set(want);
      for (const u of updaters) u(dt, t);
    },
  };
}
