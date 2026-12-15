// Bedtime at the Rain Archive. After dark the librarian reads aloud on the rug in front of the steps, a line at a
// time, and each line lets a small paper picture out of the book; the pictures drift round over everybody's heads
// until the story ends. folk.js walks the listeners there and speaks the lines; this file has the stories and the stage.
import { PAL } from './kit.js';

/** Where things are, in the Archive's own coordinates. */
export const RUG = { x: 0.95, z: 10.6, r: 3.1, book: [1.44, 9.8], reader: [1.8, 9.2] };

// Each line: [picture, text]. A text starting with * makes the children cheer. Keep them under about 95 characters.
export const BEDTIME = [
  { title: 'The Lamp That Was Afraid of the Dark', lines: [
    ['lamp', 'Once there was a lamp who was afraid of the dark.'],
    ['lamp', 'Every evening it shut its eyes tight and shone as hard as it could.'],
    ['moon', '“Is it gone?” it asked the moon. “Is what gone?” said the moon.'],
    ['star', '“The dark!” The moon looked all about. “I\'ve never seen it,” she said.'],
    ['star', '“Everywhere I look there\'s a bit of light.” “That\'s funny,” said the lamp. “Same here.”'],
    ['star', 'So it opened one eye. And there was the whole sky, looking back.'],
    ['lamp', '*It still shines every night. But now it does it to say hello.'],
  ] },
  { title: 'The Snail Who Was Early', lines: [
    ['snail', 'A snail set out for a party, one garden away.'],
    ['bird', '“You\'ll be late!” said the bird.'],
    ['mushroom', '“I expect so,” said the snail, and stopped to admire a mushroom.'],
    ['tree', 'It rained. It snowed. The apple tree flowered twice.'],
    ['house', 'When the snail got there the party was long over, and everyone had gone home.'],
    ['snail', '*“Oh, good,” said the snail. “I\'m first for the next one.”'],
  ] },
  { title: 'The Boat on the Mountain', lines: [
    ['boat', 'A woman built a boat, and she lived on top of a mountain.'],
    ['house', '“There\'s no sea here,” said her neighbour. “Not yet,” said the woman.'],
    ['boat', 'She painted it red. She painted it blue. She grew old, and gave her granddaughter the brush.'],
    ['cloud', 'One morning the clouds came up as far as the front door, and stopped, and waited.'],
    ['bird', 'So the granddaughter climbed in, and pushed off with one foot.'],
    ['boat', '*That\'s how the first of us got here. And that\'s why no two boats are the same colour.'],
  ] },
  { title: 'The Star in the Soup', lines: [
    ['star', 'One night a star fell out of the sky and into somebody\'s soup.'],
    ['pot', '“Excuse me,” said the star. “Is this the sea?” “It\'s leek,” said the cook.'],
    ['pot', 'It was warm in there, so the star stayed until it was quite done.'],
    ['house', 'The cook shared that soup with the whole street. It seemed wrong not to.'],
    ['moon', 'Nobody needed a candle that night. They all glowed a little, round the edges.'],
    ['star', '*The star went home by ladder. It\'s the one up there that smells of leeks.'],
  ] },
  { title: 'The Key With No Door', lines: [
    ['key', 'A girl found a key, and went to look for its door.'],
    ['house', 'She tried the mill. She tried the school.'],
    ['tree', 'She tried a very patient tree.'],
    ['pot', 'Everybody let her try. And everybody said, “Stay for tea, since you\'re here.”'],
    ['house', 'By winter she\'d been in every house there was, and she knew everyone\'s name.'],
    ['key', '“I never found the door,” she told her grandmother.'],
    ['key', '*“Didn\'t you?” said her grandmother. “How many did it open?”'],
  ] },
];
// What the Host tells anybody who sits down at the Cloudtop Teahouse, by day or by night.
export const KETTLE = { title: 'The Kettle That Was a Mountain', lines: [
  ['pot', 'This kettle\'s been on for a hundred years, and it only knows one story.'],
  ['pot', 'It starts so quietly you have to lean in. “Once,” it says, “I was a mountain.”'],
  ['moon', '“I was cold, and I was very grand, and nobody ever came.”'],
  ['pot', '“Then somebody dug me up and hammered me hollow. I was furious.”'],
  ['house', '“And they filled me with water, and sat me by a fire, and asked two friends round.”'],
  ['pot', 'By now it\'s nearly singing. “I\'d been so full of mountain, I never knew what I was for.”'],
  ['pot', 'And then it boils, and can\'t say another word, because everyone\'s jumped up to pour.'],
] };
export const GOODNIGHT = ['That\'s the end of that one. Anybody still awake? ...All of you. Right.', 'The end. Somebody carry Pip. ...No? One more, then.'];

const PICTURES = {
  lamp(b, A, C) { b.cyl(0.09, 0.09, 0.2, 6, { color: A }); b.cone(0.14, 0.1, 6, { pos: [0, 0.15, 0], color: C }); b.cyl(0.11, 0.11, 0.04, 6, { pos: [0, -0.12, 0], color: C }); },
  moon(b, A) { for (let i = 0; i < 9; i++) { const a = -2.1 + i * 0.525; b.ball(0.035 + 0.045 * Math.sin((i / 8) * Math.PI), 0, { pos: [-Math.cos(a) * 0.17, Math.sin(a) * 0.19, 0], color: A }); } },
  star(b, A) { for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; b.cone(0.065, 0.17, 4, { pos: [-Math.sin(a) * 0.1, Math.cos(a) * 0.1, 0], rot: [0, 0, a], color: A }); } b.ball(0.075, 0, { color: A }); },
  snail(b, A, C) { b.torus(0.09, 0.05, 5, 9, { pos: [-0.03, 0.06, 0], color: C }); b.box(0.36, 0.055, 0.08, { pos: [0.02, -0.07, 0], color: A }); b.box(0.06, 0.14, 0.07, { pos: [0.18, -0.01, 0], rot: [0, 0, -0.25], color: A }); for (const s of [-1, 1]) b.cyl(0.008, 0.008, 0.09, 4, { pos: [0.21, 0.09, s * 0.025], rot: [0, 0, -0.3], color: A }); },
  bird(b, A, C) { b.ball(0.08, 0, { scale: [1.5, 0.8, 0.7], color: A }); b.cone(0.025, 0.07, 4, { pos: [0.15, 0.01, 0], rot: [0, 0, -Math.PI / 2], color: C }); for (const s of [-1, 1]) b.box(0.13, 0.015, 0.22, { pos: [-0.02, 0.06, s * 0.12], rot: [s * -0.5, 0, 0], color: A }); },
  mushroom(b, A, C) { b.cyl(0.04, 0.055, 0.17, 6, { pos: [0, -0.06, 0], color: A }); b.cone(0.17, 0.14, 8, { pos: [0, 0.08, 0], color: C }); },
  tree(b, A, C) { b.cyl(0.03, 0.04, 0.16, 5, { pos: [0, -0.13, 0], color: C }); b.ball(0.15, 0, { pos: [0, 0.05, 0], color: A }); for (let i = 0; i < 4; i++) b.ball(0.028, 0, { pos: [Math.sin(i * 1.6) * 0.14, 0.04 + (i % 2) * 0.07, Math.cos(i * 1.6) * 0.14], color: PAL.coral }); },
  house(b, A, C) { b.box(0.24, 0.17, 0.17, { pos: [0, -0.04, 0], color: A }); b.cone(0.2, 0.15, 4, { pos: [0, 0.12, 0], rot: [0, Math.PI / 4, 0], color: C }); b.box(0.05, 0.1, 0.18, { pos: [0, -0.075, 0], color: C }); },
  boat(b, A, C) { b.cyl(0.19, 0.1, 0.09, 6, { pos: [0, -0.1, 0], scale: [1, 1, 0.5], color: C }); b.cyl(0.01, 0.01, 0.3, 4, { pos: [0, 0.07, 0], color: A }); b.tris([[0.015, -0.03, 0], [0.16, -0.03, 0], [0.015, 0.21, 0], [0.16, -0.03, 0], [0.015, -0.03, 0], [0.015, 0.21, 0]].flat(), { color: A }); },
  cloud(b, A) { b.ball(0.1, 0, { color: A }); b.ball(0.075, 0, { pos: [0.11, -0.02, 0], color: A }); b.ball(0.07, 0, { pos: [-0.11, -0.025, 0], color: A }); },
  pot(b, A, C) { b.cyl(0.15, 0.12, 0.16, 8, { pos: [0, -0.05, 0], color: C }); b.torus(0.15, 0.018, 4, 10, { pos: [0, 0.035, 0], rot: [Math.PI / 2, 0, 0], color: A }); for (let i = 0; i < 3; i++) b.ball(0.022, 0, { pos: [Math.sin(i * 2) * 0.05, 0.1 + i * 0.055, 0], color: A }); },
  key(b, A) { b.torus(0.07, 0.022, 5, 10, { pos: [-0.12, 0, 0], color: A }); b.box(0.24, 0.035, 0.035, { pos: [0.06, 0, 0], color: A }); b.box(0.03, 0.08, 0.035, { pos: [0.16, -0.04, 0], color: A }); b.box(0.03, 0.06, 0.035, { pos: [0.1, -0.035, 0], color: A }); },
};

/** Rug, cushions, book stand and night-lights; `y` is the Archive's heightAt, B its solid Builder. */
export function buildRug(B, y, spots) {
  const N = 28, rings = [0, 0.9, 1.1, 2.0, 2.2, RUG.r - 0.15, RUG.r], cols = [PAL.tealDeep, PAL.canvasLight, PAL.coralDeep, PAL.canvasLight, PAL.tealDeep, PAL.gold];
  const at = (r, i) => { const a = (i / N) * Math.PI * 2, x = RUG.x + Math.sin(a) * r, z = RUG.z + Math.cos(a) * r; return [x, y(x, z) + 0.05, z]; };
  for (let k = 0; k < cols.length; k++) for (let i = 0; i < N; i++) {
    const a = at(rings[k], i), b = at(rings[k + 1], i), c = at(rings[k + 1], i + 1), d = at(rings[k], i + 1);
    B.tris((k ? [a, b, c, a, c, d] : [a, b, c]).flat(), { color: cols[k] });
  }
  spots.forEach(([x, z], i) => B.cyl(0.36, 0.4, 0.12, 10, { pos: [x, y(x, z) + 0.1, z], color: [PAL.coral, PAL.canvas, PAL.teal, PAL.lilac][i % 4], flat: false }));
  const [bx, bz] = RUG.book, by = y(bx, bz), yaw = Math.atan2(RUG.reader[0] - bx, RUG.reader[1] - bz);
  B.push({ pos: [bx, by, bz], rot: [0, yaw, 0] });
  B.cyl(0.05, 0.16, 0.62, 6, { pos: [0, 0.31, 0], color: PAL.wood });
  B.box(0.62, 0.04, 0.42, { pos: [0, 0.66, 0], rot: [0.4, 0, 0], color: PAL.woodDark });
  for (const s of [-1, 1]) B.box(0.27, 0.05, 0.35, { pos: [s * 0.14, 0.71, 0], rot: [0.4, 0, s * 0.1], color: PAL.ivory });
  B.pop();
  for (const [x, z] of [[-1.6, 8.9], [3.4, 12.6], [-0.9, 12.6]]) { const h = y(x, z) + 0.05; B.cyl(0.13, 0.15, 0.05, 8, { pos: [x, h + 0.03, z], color: PAL.woodDark }); B.ball(0.14, 1, { pos: [x, h + 0.19, z], color: 0xffe9b8, flat: false }); }
}

/** The pictures. `show(kinds)` says which are out of the book by now (the last one is the line being read). */
export function createPictures(kit, origin, y) {
  const { THREE, Builder } = kit, group = new THREE.Group(); group.name = 'fable-bedtime'; group.visible = false;
  const protos = {}, slots = [];
  const proto = (k) => { if (!protos[k]) { const b = new Builder(); PICTURES[k](b, 0xffe2a0, 0xff9a62); protos[k] = b.geometry(); } return protos[k]; };
  const mat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, toneMapped: false });
  for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(proto('star'), mat); m.visible = false; m.frustumCulled = false; group.add(m); slots.push({ m, k: 0, age: 0, on: false }); }
  const book = new THREE.Vector3(origin.x + RUG.book[0], origin.y + y(...RUG.book) + 0.75, origin.z + RUG.book[1]), rug = new THREE.Vector3(origin.x + RUG.x, origin.y + y(RUG.x, RUG.z), origin.z + RUG.z);
  return {
    group, position: rug,
    show(kinds) { slots.forEach((s, i) => { const on = i < kinds.length; if (on && !s.on) { s.m.geometry = proto(kinds[i]); s.age = 0; } s.on = on; }); },
    update(dt, t) {
      let any = false; const out = slots.filter((s) => s.on).length;
      slots.forEach((s, i) => {
        s.age += dt; s.k += ((s.on ? 1 : 0) - s.k) * Math.min(1, dt * 3); s.m.visible = s.k > 0.02; if (!s.m.visible) return; any = true;
        // up out of the book, then off to join the others going round
        const u = Math.min(1, s.age / 3.2), e = u * u * (3 - 2 * u), a = t * 0.16 + i * 0.95, r = 2.35;
        const tx = rug.x + Math.sin(a) * r, tz = rug.z + Math.cos(a) * r, ty = rug.y + 2.15 + Math.sin(t * 0.7 + i * 1.7) * 0.14;
        s.m.position.set(book.x + (tx - book.x) * e, book.y + (ty - book.y) * Math.min(1, u * 1.6) + Math.sin(u * Math.PI) * 0.35, book.z + (tz - book.z) * e);
        s.m.rotation.y = t * 0.5 + i; s.m.scale.setScalar(Math.max(0.001, s.k * (1.25 + (i === out - 1 ? 0.45 : 0))));
      });
      group.visible = any;
    },
  };
}
