// The small things people ask you to carry (people.js: ERRANDS). Each is a little mesh about 0.4 across.
import { PAL } from './kit.js';

export function buildItem(kit, kind) {
  const B = new kit.Builder();
  if (kind === 'loaf') {
    B.ball(0.17, 1, { scale: [1.5, 0.8, 0.95], color: 0xd9a55f });
    for (const x of [-0.11, 0, 0.11]) B.box(0.03, 0.03, 0.2, { pos: [x, 0.125, 0], rot: [0, 0.5, 0], color: 0xf6dfae });
    B.box(0.5, 0.05, 0.3, { pos: [0, -0.12, 0], color: PAL.ivory });
  } else if (kind === 'hat') {
    B.cyl(0.26, 0.27, 0.03, 12, { pos: [0, -0.07, 0], color: PAL.teal, flat: false });
    B.cyl(0.13, 0.16, 0.17, 10, { pos: [0, 0.03, 0], color: PAL.teal, flat: false });
    B.cyl(0.162, 0.166, 0.05, 10, { pos: [0, -0.03, 0], color: PAL.canvas, flat: false });
  } else if (kind === 'book') {
    B.box(0.32, 0.08, 0.4, { color: PAL.berry }); B.box(0.29, 0.06, 0.41, { pos: [0.02, 0, 0], color: PAL.ivory });
    B.box(0.05, 0.1, 0.42, { color: PAL.canvas });
  } else if (kind === 'honey') {
    B.cyl(0.13, 0.13, 0.22, 10, { color: 0xf0a83a, flat: false }); B.cyl(0.14, 0.14, 0.06, 10, { pos: [0, 0.14, 0], color: PAL.coral, flat: false });
    B.box(0.16, 0.1, 0.02, { pos: [0, 0, 0.125], color: PAL.ivory });
  } else if (kind === 'letter') {
    B.box(0.42, 0.27, 0.025, { rot: [-0.2, 0, 0], color: PAL.ivory });
    B.tris([-0.2, 0.13, 0.0, 0, -0.02, 0.045, 0.2, 0.13, 0.0], { color: PAL.ivoryShade });
    B.octa(0.04, { pos: [0, 0, 0.045], color: PAL.coral });
  } else if (kind === 'star') {
    B.octa(0.17, { scale: [0.8, 1.3, 0.8], rot: [0.3, 0.2, 0.3], color: 0xbfe9ff }); B.octa(0.1, { pos: [0.13, -0.05, 0.04], rot: [0.8, 0, 0.5], color: PAL.lilac });
  } else if (kind === 'packet') {
    B.box(0.24, 0.32, 0.04, { color: PAL.canvasLight }); B.box(0.25, 0.06, 0.05, { pos: [0, 0.13, 0], color: PAL.teal });
    B.octa(0.06, { pos: [0, -0.02, 0.03], color: PAL.coral }); B.box(0.015, 0.1, 0.01, { pos: [0, -0.1, 0.025], color: PAL.grassDeep });
  } else if (kind === 'kite') {
    B.tris([0, 0.3, 0, -0.22, 0.06, 0, 0, 0, 0.05, 0.22, 0.06, 0, 0, 0.3, 0, 0, 0, 0.05], { color: PAL.coral });
    B.tris([-0.22, 0.06, 0, 0, -0.34, 0, 0, 0, 0.05, 0, -0.34, 0, 0.22, 0.06, 0, 0, 0, 0.05], { color: PAL.canvas });
    B.tris([0.04, 0.02, 0.05, 0.14, 0.03, 0.04, 0.08, 0.12, 0.045], { color: PAL.lilac });
    for (let i = 0; i < 3; i++) B.octa(0.04, { pos: [Math.sin(i) * 0.04, -0.42 - i * 0.1, 0], scale: [1.4, 0.5, 0.5], color: PAL.ivory });
  }
  const g = new kit.THREE.Group();
  g.add(B.build(kit.materials.canvas, { receive: false }));
  return g;
}

// What the harbour band plays. Origin at the player's chest, +Z forwards. `play(beat)` moves it in time.
export function buildInstrument(kit, kind) {
  const { THREE, Builder } = kit, g = new THREE.Group();
  const piece = (fn) => { const b = new Builder(); fn(b); const m = new THREE.Group(); m.add(b.build()); g.add(m); return m; };
  if (kind === 'drum') {
    piece((b) => { b.cyl(0.2, 0.2, 0.2, 12, { pos: [0, -0.12, 0.3], color: PAL.coral, flat: false }); for (const y of [-0.02, -0.22]) b.cyl(0.21, 0.21, 0.03, 12, { pos: [0, y, 0.3], color: PAL.ivory, flat: false }); });
    const sticks = [-1, 1].map((s) => { const m = piece((b) => { b.cyl(0.013, 0.013, 0.3, 4, { pos: [0, 0, 0.13], rot: [Math.PI / 2, 0, 0], color: PAL.wood }); b.ball(0.028, 0, { pos: [0, 0, 0.28], color: PAL.canvasLight }); }); m.position.set(s * 0.15, 0.06, 0.08); m.rotation.y = -s * 0.35; return m; });
    g.userData.play = (beat) => sticks.forEach((m, i) => { m.rotation.x = 0.22 - Math.abs(Math.sin((beat + i * 0.5) * Math.PI)) * 0.6; });
  } else if (kind === 'squeezebox') {
    const ends = [-1, 1].map((s) => piece((b) => { b.cyl(0.13, 0.13, 0.06, 6, { rot: [0, 0, Math.PI / 2], pos: [0, 0, 0.26], color: PAL.tealDeep }); for (let i = 0; i < 3; i++) b.ball(0.015, 0, { pos: [s * 0.035, 0.05 - i * 0.05, 0.29], color: PAL.gold }); }));
    const bellows = piece((b) => { for (let i = 0; i < 7; i++) b.cyl(i % 2 ? 0.1 : 0.12, i % 2 ? 0.12 : 0.1, 1 / 7, 6, { rot: [0, 0, Math.PI / 2], pos: [(i - 3) / 7, 0, 0.26], color: i % 2 ? PAL.coral : PAL.canvas }); });
    g.userData.play = (beat) => { const w = 0.3 + Math.sin(beat * Math.PI / 2) * 0.12; bellows.scale.x = w; ends[0].position.x = -w / 2; ends[1].position.x = w / 2; };
  } else {
    piece((b) => { b.push({ pos: [-0.1, 0.1, 0.2], rot: [0.25, -0.7, 0.2] }); b.ball(0.09, 1, { pos: [0, 0, 0], scale: [1, 0.35, 1.1], color: 0xb5622f, flat: false }); b.ball(0.07, 1, { pos: [0, 0, 0.12], scale: [1, 0.4, 1.1], color: 0xb5622f, flat: false }); b.box(0.025, 0.025, 0.24, { pos: [0, 0.02, 0.28], color: PAL.woodDark }); b.pop(); });
    const bow = piece((b) => { b.cyl(0.009, 0.009, 0.46, 4, { rot: [0, 0, Math.PI / 2], color: PAL.ivory }); });
    g.userData.play = (beat) => { bow.position.set(0.02 + Math.sin(beat * Math.PI) * 0.12, 0.17, 0.3); bow.rotation.set(0, 0.5, -0.15); };
  }
  g.userData.play(0);
  return g;
}
