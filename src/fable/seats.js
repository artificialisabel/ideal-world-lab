// Places to sit down. Each: {id, island, name, position (top of the seat, world, live), yaw (0 looks towards -Z, like
// the walk camera), approach (a spot on foot beside it)}. folk.setSeated(id) tells the people round it that you've sat.
export function createSeats(kit, islands, built, secretIsles) {
  const { THREE } = kit, seats = [], moving = [];
  const isle = (id) => [...islands, ...secretIsles].find((i) => i.id === id);
  // at [x, z] island-local; `top` above the floor there; `face` [x, z] to look at; `from` [x, z] to walk up from
  const add = (id, island, name, [x, z], top, face, from) => {
    const i = isle(island), c = i.center, gy = i.heightAt(c.x + x, c.z + z);
    const s = { id, island, name, position: new THREE.Vector3(c.x + x, gy + top, c.z + z), yaw: Math.atan2(x - face[0], z - face[1]), approach: new THREE.Vector3(c.x + from[0], i.heightAt(c.x + from[0], c.z + from[1]), c.z + from[1]) };
    seats.push(s); return s;
  };
  const toward = ([x, z], yaw, d = 5) => [x + Math.sin(yaw) * d, z + Math.cos(yaw) * d]; // yaw here: 0 looks towards +Z, as in the builders

  const hv = built.haven, f = hv.avatarYaw || 0, a = -Math.PI * 0.42 + (2 / 6) * Math.PI * 0.84;
  const ring = (r) => [hv.avatarSpot.x + Math.sin(a) * r * Math.cos(f) + Math.cos(a) * r * Math.sin(f), hv.avatarSpot.z - Math.sin(a) * r * Math.sin(f) + Math.cos(a) * r * Math.cos(f)];
  add('haven-circle', 'haven', 'The spare cushion', ring(2.6), 0.29, [hv.avatarSpot.x, hv.avatarSpot.z], ring(3.5));
  add('orchard-supper', 'orchard', 'The empty place', [9.72, -5.8], 0.62, [9.12, -6.78], [10.15, -5.1]);
  add('archive-rug', 'archive', 'The sixth cushion', [0.25, 11.95], 0.17, [1.44, 9.8], [-0.2, 12.8]);
  add('observatory-ring', 'observatory', 'A cushion under the sky', [7.6, 14.2], 0.16, toward([7.6, 14.2], 0.74), [8.5, 13.4]);
  add('observatory-bench', 'observatory', 'The rim bench', [-5.2, 12.0], 0.56, toward([-5.2, 12.0], 0.35), [-4.9, 12.85]);
  const { swingSeat, deckSeat } = built.orchard;
  add('orchard-treehouse', 'orchard', 'The lilac cushion', deckSeat.at, 0.14, deckSeat.face, deckSeat.from);
  const sw = add('orchard-swing', 'orchard', 'The Long Swing', swingSeat.at, 0.6, swingSeat.face, swingSeat.from);
  moving.push(() => swingSeat.read(sw.position));
  const g = built.mill.gallerySeat; add('mill-gallery', 'mill', 'The gallery bench', g.at, 0.5, g.face, g.from);
  const t = built.teahouse.seat; add('teahouse', 'teahouse', 'The gold cushion', t.at, t.top, t.face, t.from);
  return { seats, update() { for (const m of moving) m(); } };
}
