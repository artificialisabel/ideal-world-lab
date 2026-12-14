// Sky-jetty + landing pad that any island can carry. Built at a chosen compass angle on the
// rim: a short boardwalk from the grass out over the edge to an octagonal pad with the same
// coral & ivory rings as Haven's dock, mooring posts, and a windsock.
import { PAL } from './kit.js';

export function addLandingPad(kit, islandGroup, { edgeAt, heightAt, angle, radius = 3.9, name = '', sub = '' }) {
  const { THREE, Builder } = kit;
  const B = new Builder();
  const edgeR = edgeAt(angle);
  const r0 = edgeR - 4.2, r1 = edgeR + 3.2, padR = r1 + radius - 0.6;
  const cx = Math.cos(angle), cz = Math.sin(angle);
  const y = Math.max(heightAt(cx * r0, cz * r0), heightAt(cx * (edgeR - 1.5), cz * (edgeR - 1.5))) + 0.32;
  // local frame: +Z runs outward along the jetty
  B.push({ pos: [0, y, 0], rot: [0, Math.atan2(cx, cz), 0] });
  const n = Math.round((r1 - r0) / 0.55);
  for (let i = 0; i < n; i++) {
    const z = r0 + (i + 0.5) * ((r1 - r0) / n);
    B.box(2.5 + (i % 3 === 0 ? 0.14 : 0), 0.14, 0.48, { pos: [0, 0, z], color: i % 2 ? PAL.wood : 0xb98455, jitter: 0.08 });
  }
  for (const sx of [-1.1, 1.1]) B.box(0.2, 0.22, r1 - r0, { pos: [sx, -0.16, (r0 + r1) / 2], color: PAL.woodDark });
  // continuous sub-deck under the planks, so walk surveys see one unbroken floor
  B.box(2.3, 0.06, r1 - r0 + 0.5, { pos: [0, -0.05, (r0 + r1) / 2 + 0.25], color: PAL.woodDark });
  // two steps down to the grass at the inland end
  B.box(2.2, 0.16, 0.5, { pos: [0, -0.14, r0 - 0.3], color: PAL.woodDark });
  B.box(2.0, 0.16, 0.5, { pos: [0, -0.26, r0 - 0.75], color: PAL.woodDark });
  // pad
  B.cyl(radius, radius - 0.3, 0.3, 10, { pos: [0, -0.06, padR], colorFn: (px, py, pz, c, nx, ny) => { c.set(ny > 0.5 ? 0xc4905f : PAL.woodDark); }, jitter: 0.06 });
  B.torus(radius * 0.72, 0.2, 4, 20, { pos: [0, 0.07, padR], rot: [Math.PI / 2, 0, 0], scale: [1, 1, 0.25], color: PAL.coral });
  B.torus(radius * 0.33, 0.18, 4, 14, { pos: [0, 0.07, padR], rot: [Math.PI / 2, 0, 0], scale: [1, 1, 0.25], color: PAL.ivory });
  // braces + keel
  B.box(0.28, 0.28, r1 - edgeR + radius * 1.6, { pos: [0, -2.6, edgeR + (r1 - edgeR + radius * 1.6) / 2 - 0.5], color: PAL.woodDark });
  for (const z of [edgeR + 1.2, padR - 1, padR + radius - 1.6]) B.box(0.18, 2.5, 0.18, { pos: [0, -1.35, z], color: PAL.woodDark });
  for (const sx of [-1.9, 1.9]) B.box(0.18, 0.18, 4.4, { pos: [sx * 0.9, -1.5, padR - 1.4], rot: [0.75, sx > 0 ? -0.25 : 0.25, 0], color: PAL.woodDark });
  // mooring posts along the jetty
  for (let i = 0; i < 3; i++) {
    const z = r0 + 1 + i * ((r1 - r0 - 1.2) / 2);
    for (const sx of [-1.28, 1.28]) {
      B.cyl(0.12, 0.14, 1.0, 6, { pos: [sx, 0.45, z], color: PAL.woodDark });
      B.cyl(0.16, 0.16, 0.12, 6, { pos: [sx, 0.9, z], color: i % 2 ? PAL.coral : PAL.ivory });
    }
  }
  for (const sx of [-1.28, 1.28]) B.box(0.05, 0.05, r1 - r0 - 1.2, { pos: [sx, 0.68, (r0 + r1) / 2 + 0.4], color: PAL.canvasLight });
  // crates + mast
  kit.crate(B, radius * 0.55, 0.07, padR + radius * 0.5, 0.6, 0.4);
  kit.barrel(B, -radius * 0.6, 0.07, padR + radius * 0.45, 0.42);
  B.cyl(0.08, 0.11, 4.6, 6, { pos: [-radius * 0.8, 2.3, padR - radius * 0.35], color: PAL.woodDark });
  B.pop();
  islandGroup.add(B.build());

  const rotY = Math.atan2(cx, cz);
  const toLocal = (lx, ly, lz) => new THREE.Vector3(lx, y + ly, lz).applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
  // windsock
  const sock = new THREE.Group();
  const S = new Builder();
  for (let i = 0; i < 5; i++) {
    const a = 0.38 - i * 0.055, b = 0.38 - (i + 1) * 0.055;
    S.cyl(b, a, 0.5, 8, { pos: [0.28 + i * 0.5, 0, 0], rot: [0, 0, -Math.PI / 2], color: i % 2 ? PAL.ivory : PAL.coral, open: true, flat: false });
  }
  sock.add(S.build(kit.materials.canvas));
  sock.position.copy(toLocal(-radius * 0.8, 4.55, padR - radius * 0.35));
  islandGroup.add(sock);

  if (name) {
    const sign = kit.nameSign(name, { sub });
    sign.position.copy(toLocal(0, -0.32, r0 - 0.2));
    sign.rotation.y = rotY;
    islandGroup.add(sign);
  }
  const local = toLocal(0, 0.12, padR);
  const sn = Math.sin(rotY), cs = Math.cos(rotY);
  return {
    local, radius: radius - 0.3,
    // deck height at island-local (x, z), or null when not over the jetty/pad
    deckAt(x, z) {
      const u = x * cs - z * sn, v = x * sn + z * cs;
      if (Math.hypot(u, v - padR) < radius - 0.15) return y + 0.1;
      if (Math.abs(u) < 1.2 && v > r0 - 0.2 && v < r1 + 0.6) return y + 0.08;
      return null;
    },
    // where the boardwalk meets the grass (handy start point for walking paths)
    shoreLocal: toLocal(0, -0.3, r0 - 1.2),
    update(dt, t) {
      sock.rotation.y = -0.6 + Math.sin(t * 0.7 + angle) * 0.25;
      sock.rotation.z = -0.18 + Math.sin(t * 2.3 + angle) * 0.06;
    },
  };
}
