// Starfall Observatory — the highest, rockiest island. An ivory drum with a teal dome
// and brass telescope, a star-chart plaza with an armillary sphere, standing stones,
// and little craters where fallen stars still glow.
import { PAL, makeRng, fbm } from '../kit.js';
import { createBeaconTower } from '../beacon.js';

export function buildObservatory(kit, def) {
  const { THREE, Builder } = kit;
  const group = new THREE.Group();
  const rng = makeRng(505);
  const B = new Builder();
  const G = new Builder();

  const OBS = { x: 6, z: -2, r: 5.6, top: 2.2 };   // platform + drum
  const PL = { x: -8.5, z: 3, r: 4.4 };            // star-chart plaza
  const BE = { x: -4, z: -11 };                    // beacon outcrop
  const CRATERS = [
    { x: -1, z: 10, r: 1.7, col: 0xcdb8ff }, { x: 5.5, z: 9.5, r: 1.2, col: 0xffd98a },
    { x: -12.6, z: -4.6, r: 1.4, col: 0xffd98a }, { x: 10, z: -10.5, r: 1.5, col: 0xcdb8ff },
    { x: 1.2, z: -5.6, r: 1.0, col: 0xffd98a },
  ];
  const BRASS = PAL.gold, BRASS_D = 0xb8792c;
  const stoneC = new THREE.Color(0xb9b2ac), scorch = new THREE.Color(0x5a5468), pathC = new THREE.Color(0xcfc6b4), tmp = new THREE.Color();
  const dvx = OBS.x - PL.x, dvz = OBS.z - PL.z, dvl = Math.hypot(dvx, dvz);
  const dir = [dvx / dvl, dvz / dvl];
  const distSeg = (x, z, a, b) => {
    const vx = b[0] - a[0], vz = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((x - a[0]) * vx + (z - a[1]) * vz) / (vx * vx + vz * vz)));
    return Math.hypot(x - a[0] - vx * t, z - a[1] - vz * t);
  };
  const paths = [[[PL.x, PL.z], [OBS.x, OBS.z]], [[PL.x, PL.z], [-15.5, 4.5]], [[-6.5, -1], [BE.x, BE.z]], [[-6, 6.5], [-1.5, 11.5]]];
  const pathDist = (x, z) => { let d = 1e9; for (const [a, b] of paths) d = Math.min(d, distSeg(x, z, a, b)); return d; };

  const isl = kit.island(B, {
    radius: def.radius, seed: 71, depth: 30, hills: 1.5, lobes: 0.09, rings: 18, segments: 64, shards: 10,
    grass: 0x62b092, grassLight: 0x93cfa5, grassDeep: 0x4a9585, rock: 0xa08c82, rockDeep: 0x756570, rim: 0xd9d2c0,
    heightFn: (x, z, h, rn) => {
      const dpl = Math.hypot(x - PL.x, z - PL.z);
      const f = Math.max(0, Math.min(1, (PL.r + 2.6 - dpl) / 2.2));
      h = h * (1 - f) + 0.2 * f;
      const dob = Math.hypot(x - OBS.x, z - OBS.z);
      const fo = Math.max(0, Math.min(1, (OBS.r + 3.4 - dob) / 2.5));
      h = h * (1 - fo) + 0.5 * fo;
      const db = Math.hypot(x - BE.x, z - BE.z);
      if (db < 5) h += 1.9 * Math.min(1, (1 - db / 5) * 1.8) ** 1.3;
      for (const c of CRATERS) {
        const d = Math.hypot(x - c.x, z - c.z) / c.r;
        if (d < 2) h += -0.75 * c.r * Math.max(0, 1 - d * d) + 0.3 * c.r * Math.exp(-((d - 1.15) ** 2) * 9);
      }
      return h;
    },
    grassFn: (x, y, z, c, rn) => {
      const n = fbm(x * 0.13 + 4, z * 0.13 - 7, 5, 3);
      if (n > 0.52) c.lerp(stoneC, Math.min(1, (n - 0.52) * 7) * 0.85);
      const db = Math.hypot(x - BE.x, z - BE.z);
      if (db < 4.5) c.lerp(stoneC, 0.8);
      const d = pathDist(x, z);
      if (d < 1.2) c.lerp(pathC, Math.min(1, (1.2 - d) / 0.5) * 0.85);
      for (const k of CRATERS) {
        const dc = Math.hypot(x - k.x, z - k.z) / k.r;
        if (dc < 1.5) c.lerp(scorch, Math.min(1, (1.5 - dc) * 1.6) * 0.85);
      }
    },
  });
  const heightAt = (x, z) => {
    const dob = Math.hypot(x - OBS.x, z - OBS.z);
    if (dob < OBS.r) return OBS.top;
    { // the stairs from the plaza count as a ramp, so walkers (and the nav survey) can climb them
      const rx = x - PL.x, rz = z - PL.z, d = rx * dir[0] + rz * dir[1], s0 = PL.r + 0.5, s1 = dvl - OBS.r + 0.2;
      if (d >= s0 && d <= s1 + 0.3 && Math.abs(rx * dir[1] - rz * dir[0]) < 1.2) return 0.45 + Math.min(1, (d - s0) / (s1 - s0)) * (OBS.top - 0.45);
    }
    if (dob < OBS.r + 1.2) return 1.1;
    if (Math.hypot(x - PL.x, z - PL.z) < PL.r) return 0.4;
    return isl.heightAt(x, z);
  };
  const onLand = (x, z, m = 1.2) => Math.hypot(x, z) < isl.edgeAt(Math.atan2(z, x)) - m;
  const clear = (x, z) => Math.hypot(x - OBS.x, z - OBS.z) > OBS.r + 2 && Math.hypot(x - PL.x, z - PL.z) > PL.r + 2.2 && pathDist(x, z) > 1.5
    && Math.hypot(x - BE.x, z - BE.z) > 2.6 && CRATERS.every((c) => Math.hypot(x - c.x, z - c.z) > c.r * 1.6);

  // ---- Observatory platform + drum -------------------------------------
  B.cyl(OBS.r + 1.2, OBS.r + 1.7, 1.6, 22, { pos: [OBS.x, 0.3, OBS.z], jitter: 0.08, colorFn: (x, y, z, c, nx, ny) => { c.set(ny > 0.5 ? 0xbdb5ab : 0xa39a92); } });
  B.cyl(OBS.r, OBS.r + 0.15, 1.3, 22, { pos: [OBS.x, OBS.top - 0.65, OBS.z], jitter: 0.05, colorFn: (x, y, z, c, nx, ny) => { c.set(ny > 0.5 ? PAL.ivoryShade : PAL.stone); } });
  const DR = 4.0, DH = 4.2;
  B.push({ pos: [OBS.x, OBS.top, OBS.z] });
  // the drum is a real shell with an open archway facing the plaza: walk in to the Star Room
  const doorA = Math.atan2(-dir[0], -dir[1]);
  const DA = 0.36, RI = DR - 0.25, ARCH = 2.9, FULL = Math.PI * 2 - DA * 2;
  B.cyl(DR + 0.25, DR + 0.35, 0.4, 18, { pos: [0, 0.2, 0], color: PAL.stone, open: true, thetaStart: doorA + DA, thetaLength: FULL });
  B.add(new THREE.RingGeometry(DR - 0.05, DR + 0.25, 18, 1, doorA + DA - Math.PI / 2, FULL), { pos: [0, 0.4, 0], rot: [-Math.PI / 2, 0, 0], color: PAL.stone });
  B.cyl(DR, DR, DH, 18, { pos: [0, DH / 2, 0], color: PAL.ivory, flat: false, open: true, thetaStart: doorA + DA, thetaLength: FULL });
  B.cyl(DR, DR, DH - ARCH, 3, { pos: [0, (DH + ARCH) / 2, 0], color: PAL.ivory, flat: false, open: true, thetaStart: doorA - DA, thetaLength: DA * 2 });
  B.cyl(RI, RI, DH, 18, { pos: [0, DH / 2, 0], scale: [-1, 1, 1], color: 0x4a5796, open: true, thetaStart: -doorA + DA, thetaLength: FULL });
  B.cyl(RI, RI, DH - ARCH, 3, { pos: [0, (DH + ARCH) / 2, 0], scale: [-1, 1, 1], color: 0x4a5796, open: true, thetaStart: -doorA - DA, thetaLength: DA * 2 });
  B.cyl(RI - 0.02, RI - 0.02, 0.9, 18, { pos: [0, 0.45, 0], scale: [-1, 1, 1], color: PAL.woodDark, open: true, thetaStart: -doorA + DA, thetaLength: FULL }); // wainscot
  B.cyl(DR + 0.07, DR + 0.07, 0.75, 20, { pos: [0, DH - 1.0, 0], color: PAL.coral, flat: false, open: true });
  B.cyl(DR + 0.35, DR + 0.1, 0.35, 20, { pos: [0, DH + 0.1, 0], color: PAL.ivoryShade });
  B.cyl(DR + 0.22, DR + 0.3, 0.22, 20, { pos: [0, DH + 0.36, 0], color: PAL.tealDeep });
  B.push({ rot: [0, doorA, 0] });
  {
    const jx = Math.sin(DA) * (DR - 0.12), jz = Math.cos(DA) * (DR - 0.12);
    for (const s of [-1, 1]) B.box(0.34, ARCH, 0.5, { pos: [s * jx, ARCH / 2, jz], rot: [0, s * DA, 0], color: PAL.coral });
    B.box(jx * 2 + 0.5, 0.34, 0.5, { pos: [0, ARCH + 0.05, jz + 0.08], color: PAL.coral });
  }
  // a gold star above the door
  B.octa(0.3, { pos: [0, 3.55, DR + 0.12], scale: [1, 1, 0.3], color: PAL.canvas });
  B.pop();
  // ---- The Star Room ------------------------------------------------------
  const sr = makeRng(909);
  const charts = [];
  const orrery = [];
  {
    const at = (d, r) => [Math.sin(doorA + d) * r, Math.cos(doorA + d) * r];
    B.add(new THREE.CircleGeometry(RI, 20), { pos: [0, DH - 0.1, 0], rot: [Math.PI / 2, 0, 0], color: 0x1d2748 });
    for (let i = 0; i < 44; i++) {
      const a = sr() * 6.28, r = Math.sqrt(sr()) * (RI - 0.3);
      G.octa(sr.range(0.04, 0.1), { pos: [OBS.x + Math.cos(a) * r, OBS.top + DH - 0.17, OBS.z + Math.sin(a) * r], color: i % 4 ? 0xfff0c8 : 0xbfe9ff });
    }
    B.add(new THREE.RingGeometry(2.5, 2.64, 24), { pos: [0, 0.012, 0], rot: [-Math.PI / 2, 0, 0], color: BRASS });
    B.add(new THREE.RingGeometry(1.05, 1.12, 20), { pos: [0, 0.012, 0], rot: [-Math.PI / 2, 0, 0], color: BRASS_D });
    // orrery overhead on a tall brass column (planets are separate, turning meshes)
    B.cyl(0.42, 0.62, 0.7, 8, { pos: [0, 0.35, 0], color: PAL.slate });
    B.cyl(0.07, 0.1, 1.9, 6, { pos: [0, 1.6, 0], color: BRASS_D });
    G.ball(0.3, 1, { pos: [OBS.x, OBS.top + 2.62, OBS.z], color: 0xffd27a });
    [[0.75, 0.12, PAL.coral, 0.9], [1.15, 0.16, PAL.teal, 0.55], [1.55, 0.11, PAL.lilac, 0.33], [1.95, 0.1, PAL.ivory, 0.2]].forEach(([r, sz, col, sp], i) => {
      const O = new Builder();
      O.box(r, 0.03, 0.03, { pos: [r / 2, 0, 0], color: BRASS_D });
      O.cyl(0.015, 0.015, 0.22, 4, { pos: [r, 0.1, 0], color: BRASS_D });
      O.ball(sz, 1, { pos: [r, 0.26, 0], color: col, flat: false });
      const m = O.build(kit.materials.solid, { cast: false, receive: true }); // not shadow-casting: stays out of the walk survey
      m.position.set(OBS.x, OBS.top + 2.25 + i * 0.07, OBS.z); m.rotation.y = i * 1.7;
      group.add(m); orrery.push({ m, sp });
    });
    // bookshelf
    {
      const [x, z] = at(0.98, RI - 0.32);
      B.push({ pos: [x, 0, z], rot: [0, doorA + 0.98 + Math.PI, 0] });
      B.box(1.5, 2.5, 0.06, { pos: [0, 1.25, -0.2], color: PAL.woodDark });
      for (const s of [-1, 1]) B.box(0.09, 2.5, 0.42, { pos: [s * 0.75, 1.25, 0], color: PAL.wood });
      for (let r = 0; r <= 3; r++) B.box(1.5, 0.07, 0.42, { pos: [0, 0.08 + r * 0.8, 0], color: PAL.wood });
      for (let r = 0; r < 3; r++) {
        let bx = -0.68;
        while (bx < 0.5) { const bw = sr.range(0.12, 0.24), bh = sr.range(0.45, 0.66); B.box(bw, bh, 0.27, { pos: [bx + bw / 2, 0.12 + r * 0.8 + bh / 2, 0.02], color: sr.pick([PAL.coral, PAL.teal, PAL.canvas, PAL.lilac, PAL.ivory, PAL.tealDeep, PAL.berry]) }); bx += bw + 0.02; }
      }
      B.pop();
    }
    // ladder up to the telescope hatch
    {
      const [x, z] = at(1.62, RI - 0.45);
      B.push({ pos: [x, 0, z], rot: [0, doorA + 1.62 + Math.PI, 0] });
      for (const s of [-1, 1]) B.box(0.07, DH, 0.07, { pos: [s * 0.3, DH / 2, 0], rot: [-0.1, 0, 0], color: PAL.woodDark });
      for (let r = 0; r < 8; r++) B.box(0.6, 0.05, 0.07, { pos: [0, 0.4 + r * 0.48, -0.17 + r * 0.045], color: PAL.wood });
      B.box(1.0, 0.06, 1.0, { pos: [0, DH - 0.14, 0.35], color: PAL.woodDark });
      B.pop();
    }
    // the keeper's desk under the third chart
    {
      const [x, z] = at(4.09, RI - 0.6);
      B.push({ pos: [x, 0, z], rot: [0, doorA + 4.09 + Math.PI, 0] });
      B.box(1.7, 0.08, 0.8, { pos: [0, 0.82, 0], color: PAL.wood });
      for (const sx of [-0.75, 0.75]) for (const sz of [-0.3, 0.3]) B.box(0.08, 0.8, 0.08, { pos: [sx, 0.4, sz], color: PAL.woodDark });
      B.box(0.62, 0.05, 0.44, { pos: [-0.25, 0.89, 0.05], rot: [0, 0.15, 0], color: PAL.ivory });
      B.box(0.03, 0.06, 0.44, { pos: [-0.25, 0.9, 0.05], rot: [0, 0.15, 0], color: PAL.coralDeep });
      B.cyl(0.05, 0.08, 0.3, 6, { pos: [0.5, 1.0, -0.1], color: BRASS_D });
      B.cyl(0.07, 0.09, 0.62, 8, { pos: [0.5, 1.22, -0.1], rot: [0.9, 0.5, 0], color: BRASS, flat: false });
      G.ball(0.1, 0, { pos: [OBS.x + at(4.09, RI - 0.5)[0] + 0.5, OBS.top + 1.25, OBS.z + at(4.09, RI - 0.5)[1]], color: 0xffe2a0 });
      B.cyl(0.26, 0.3, 0.5, 8, { pos: [0.1, 0.25, 0.75], color: PAL.coral });
      kit.cat(B, 0.62, 0.86, 0.2, 2.2, 0x3a3340, true);
      B.pop();
    }
    // cushions by the door for looking up from
    for (const [d, r, col] of [[5.25, 2.9, PAL.teal], [5.7, 2.6, PAL.canvas]]) { const [x, z] = at(d, r); B.cyl(0.45, 0.5, 0.2, 9, { pos: [x, 0.1, z], color: col, jitter: 0.06 }); }
    // wall lamps
    for (const d of [0.62, 2.66, 3.62, 5.66]) { const [x, z] = at(d, RI - 0.18); G.ball(0.12, 0, { pos: [OBS.x + x, OBS.top + 2.75, OBS.z + z], color: 0xffe2a0 }); B.box(0.1, 0.1, 0.22, { pos: [at(d, RI - 0.1)[0], 2.62, at(d, RI - 0.1)[1]], rot: [0, doorA + d, 0], color: BRASS_D }); }
    [2.19, Math.PI, 4.09].forEach((d) => charts.push(doorA + d));
  }
  for (let i = 1; i < 6; i++) {
    const a = doorA + (i / 6) * Math.PI * 2, sx = Math.sin(a), cz = Math.cos(a);
    B.box(0.7, 1.1, 0.2, { pos: [sx * DR, 1.9, cz * DR], rot: [0, a, 0], color: 0x34506b });
    B.cyl(0.35, 0.35, 0.2, 8, { pos: [sx * DR, 2.45, cz * DR], rot: [Math.PI / 2, a, 0], color: 0x34506b });
    B.box(0.9, 0.12, 0.3, { pos: [sx * DR, 1.3, cz * DR], rot: [0, a, 0], color: PAL.ivoryShade });
  }
  B.pop();
  // keeper's hut tucked behind the drum
  {
    // back wall flush against the drum (it must not poke into the Star Room)
    kit.house(B, OBS.x + 3.05, OBS.top - 0.1, OBS.z + 4.15, { w: 2.2, d: 1.5, h: 1.7, roof: PAL.coralDeep, door: PAL.tealDeep, rotY: 0.635, chimney: true });
  }
  // railing round the platform edge (gap at the stairs)
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2;
    const px = Math.cos(a), pz = Math.sin(a);
    if (px * -dir[0] + pz * -dir[1] > 0.93) continue;
    B.box(0.12, 0.75, 0.12, { pos: [OBS.x + px * (OBS.r - 0.2), OBS.top + 0.37, OBS.z + pz * (OBS.r - 0.2)], color: PAL.ivory });
  }
  B.torus(OBS.r - 0.2, 0.05, 4, 40, { pos: [OBS.x, OBS.top + 0.75, OBS.z], rot: [Math.PI / 2, 0, Math.atan2(-dir[1], -dir[0]) + 0.38], arc: Math.PI * 2 - 0.76, color: PAL.ivory });

  // stairs: plaza -> platform
  {
    const s0 = PL.r + 0.5, s1 = dvl - OBS.r + 0.2, n = 9, run = (s1 - s0) / n, ry = Math.atan2(dir[0], dir[1]);
    for (let i = 0; i < n; i++) {
      const d = s0 + (i + 0.5) * run, top = 0.45 + ((i + 1) / n) * (OBS.top - 0.45);
      B.box(2.4, top + 0.6, run + 0.04, { pos: [PL.x + dir[0] * d, top / 2 - 0.3, PL.z + dir[1] * d], rot: [0, ry, 0], color: i % 2 ? PAL.ivoryShade : PAL.stone, jitter: 0.04 });
    }
    // low side walls with lantern posts
    for (const s of [-1, 1]) {
      const px = -dir[1] * s * 1.35, pz = dir[0] * s * 1.35;
      for (const d of [s0 + 0.2, (s0 + s1) / 2, s1 - 0.4]) {
        const top = 0.45 + Math.max(0, Math.min(1, (d - s0) / (s1 - s0))) * (OBS.top - 0.45);
        B.box(0.3, top + 1.5, 0.3, { pos: [PL.x + dir[0] * d + px, top / 2 + 0.15, PL.z + dir[1] * d + pz], rot: [0, ry, 0], color: PAL.stone });
        G.octa(0.16, { pos: [PL.x + dir[0] * d + px, top + 1.1, PL.z + dir[1] * d + pz], color: 0xffe2a0 });
      }
    }
  }

  // star charts on the Star Room wall
  let starChart = null;
  {
    const PANELS = [
      { title: 'The Unnamed Stars', sub: 'free to a good home — name one', pts: null },
      { title: 'The Lantern-Bearer', sub: 'rises over Sunwake Harbor on story nights', pts: [[256, 70], [226, 104], [286, 104], [256, 138], [256, 200], [206, 176], [306, 176], [228, 262], [284, 262]], lines: [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [4, 5], [4, 6], [4, 7], [4, 8]] },
      { title: 'The Sunlark', sub: 'five stars, flying east', pts: [[120, 170], [220, 150], [330, 130], [250, 80], [240, 215]], lines: [[0, 1], [1, 2], [3, 1], [1, 4]] },
    ];
    const PW = 512, PH = 352, c = document.createElement('canvas'); c.width = PW; c.height = PH * 3;
    const c0 = document.createElement('canvas'); c0.width = PW; c0.height = PH; // 'The Unnamed Stars' has its own canvas (Astra draws visitors' constellations on it)
    const cr = makeRng(4242);
    const P = [], U = [];
    const paint = (x, pn, y0, stars) => {
      x.fillStyle = '#18224a'; x.fillRect(0, y0, PW, PH);
      x.strokeStyle = '#e9b949'; x.lineWidth = 6; x.strokeRect(8, y0 + 8, PW - 16, PH - 16);
      x.strokeStyle = 'rgba(233,185,73,0.35)'; x.lineWidth = 1.5;
      x.save(); x.beginPath(); x.rect(12, y0 + 12, PW - 24, PH - 24); x.clip();
      for (let r = 60; r < 330; r += 60) { x.beginPath(); x.arc(256, y0 + 150, r, 0, 6.3); x.stroke(); }
      x.restore();
      for (const [sx, sy, sr2, blue] of stars) { x.fillStyle = blue ? '#bfe9ff' : 'rgba(255,240,200,0.75)'; x.beginPath(); x.arc(sx, y0 + sy, sr2, 0, 6.3); x.fill(); }
      if (pn.pts) {
        x.strokeStyle = '#ffe2a0'; x.lineWidth = 2.5;
        for (const [a, b] of pn.lines) { x.beginPath(); x.moveTo(pn.pts[a][0], y0 + pn.pts[a][1]); x.lineTo(pn.pts[b][0], y0 + pn.pts[b][1]); x.stroke(); }
        x.fillStyle = '#fff6d8';
        for (const [px, py] of pn.pts) { x.beginPath(); x.arc(px, y0 + py, 6, 0, 6.3); x.fill(); }
      }
      x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillStyle = '#fff3dc'; x.font = 'italic 40px "Instrument Serif", Georgia, "Times New Roman", serif';
      x.fillText(pn.title, 256, y0 + 292);
      x.fillStyle = '#e9b949';
      const subText = pn.sub.toUpperCase().split('').join(String.fromCharCode(0x200a));
      let fs = 15; x.font = `600 ${fs}px "DM Sans", Helvetica, Arial, sans-serif`;
      while (x.measureText(subText).width > 452 && fs > 9) { fs -= 0.5; x.font = `600 ${fs}px "DM Sans", Helvetica, Arial, sans-serif`; }
      x.fillText(subText, 256, y0 + 326);
    };
    const x = c.getContext('2d');
    const CW = 1.9, CH = 1.306;
    PANELS.forEach((pn, k) => {
      const stars = [];
      for (let i = 0; i < 70; i++) stars.push([20 + cr() * 472, 20 + cr() * 250, 0.8 + cr() * 1.8, i % 5 === 0]);
      // the wall is round and the charts are flat, so they hang a little proud of it in brass frames
      const a = charts[k], sa = Math.sin(a), ca = Math.cos(a), r = RI - 0.36;
      const cx = OBS.x + sa * r, cy = OBS.top + 2.0, cz = OBS.z + ca * r, hx = -ca * CW / 2, hz = sa * CW / 2, hy = CH / 2;
      B.box(CW + 0.14, CH + 0.14, 0.06, { pos: [cx + sa * 0.04, cy, cz + ca * 0.04], rot: [0, a, 0], color: BRASS_D });
      if (k === 0) {
        const redraw = () => paint(c0.getContext('2d'), pn, 0, stars);
        redraw();
        const tex0 = new THREE.CanvasTexture(c0); tex0.colorSpace = THREE.SRGBColorSpace; tex0.anisotropy = 8;
        const m0 = new THREE.Mesh(new THREE.PlaneGeometry(CW, CH), new THREE.MeshStandardMaterial({ map: tex0, roughness: 0.8, emissive: 0xffffff, emissiveMap: tex0, emissiveIntensity: 0.45 }));
        m0.position.set(cx, cy, cz); m0.rotation.y = a + Math.PI; m0.name = 'star-chart-unnamed';
        group.add(m0);
        starChart = { mesh: m0, canvas: c0, texture: tex0, redraw, stars, width: CW, height: CH, localCenter: new THREE.Vector3(cx, cy, cz), localNormal: new THREE.Vector3(-sa, 0, -ca) };
        return;
      }
      paint(x, pn, k * PH, stars);
      const v0 = 1 - (k + 1) / 3, v1 = 1 - k / 3;
      P.push(cx - hx, cy - hy, cz - hz, cx + hx, cy - hy, cz + hz, cx + hx, cy + hy, cz + hz, cx - hx, cy - hy, cz - hz, cx + hx, cy + hy, cz + hz, cx - hx, cy + hy, cz - hz);
      U.push(0, v0, 1, v0, 1, v1, 0, v0, 1, v1, 0, v1);
    });
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    g.computeVertexNormals();
    group.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.45 })));
  }

  // ---- Rotating dome + telescope ---------------------------------------
  const domeY = OBS.top + DH + 0.45;
  const domeR = 4.15, GAP = 0.62;
  const domeGroup = new THREE.Group();
  {
    const D = new Builder();
    const tA = new THREE.Color(PAL.teal), tB = new THREE.Color(0x58bfae);
    D.add(new THREE.SphereGeometry(domeR, 20, 7, GAP / 2, Math.PI * 2 - GAP, 0, Math.PI / 2), {
      jitter: 0.05,
      colorFn: (x, y, z, c) => { let ph = Math.atan2(z, -x); if (ph < 0) ph += Math.PI * 2; const s = Math.floor((ph - GAP / 2) / ((Math.PI * 2 - GAP) / 20) + 1e-4); c.copy((s >> 1) % 2 ? tA : tB); },
    });
    D.add(new THREE.SphereGeometry(domeR - 0.22, 16, 6, 0, Math.PI * 2, 0, Math.PI / 2), { color: 0x25305a });
    // ivory trims along the slit, and a cap
    for (const s of [-1, 1]) D.torus(domeR + 0.02, 0.13, 4, 10, { arc: Math.PI / 2, rot: [0, Math.PI + s * GAP / 2, 0], color: PAL.ivory });
    D.cyl(domeR + 0.12, domeR + 0.12, 0.25, 20, { pos: [0, 0.05, 0], color: PAL.ivoryShade });
    D.ball(0.22, 0, { pos: [0.4, domeR + 0.1, 0], color: PAL.canvas });
    domeGroup.add(D.build());
  }
  domeGroup.position.set(OBS.x, domeY, OBS.z);
  group.add(domeGroup);
  const scope = new THREE.Group();
  {
    const T = new Builder();
    T.cyl(0.5, 0.6, 5.6, 10, { pos: [0, 2.7, 0], color: BRASS, flat: false });
    for (const y of [0.5, 2.7, 5.1]) T.cyl(0.68, 0.68, 0.26, 10, { pos: [0, y, 0], color: BRASS_D, flat: false });
    T.cyl(0.74, 0.6, 0.75, 10, { pos: [0, 5.75, 0], color: PAL.ivory, flat: false });
    T.cyl(0.6, 0.6, 0.06, 10, { pos: [0, 6.05, 0], color: 0xbfe9ff });
    T.cyl(0.13, 0.13, 2.2, 6, { pos: [0, 3.6, 0.72], color: BRASS_D });
    T.cyl(0.42, 0.5, 0.7, 8, { pos: [0, -0.3, 0], color: PAL.slate });
    T.box(0.5, 0.5, 1.9, { pos: [0, 0.2, 0], color: PAL.slate });
    scope.add(T.build());
  }
  scope.position.set(0, 0.5, 0);
  domeGroup.add(scope);

  // ---- Star-chart plaza --------------------------------------------------
  const PY = 0.4;
  B.cyl(PL.r, PL.r + 0.2, 0.5, 28, { pos: [PL.x, PY - 0.25, PL.z], jitter: 0.04, colorFn: (x, y, z, c, nx, ny) => { c.set(ny > 0.5 ? 0x7c869c : PAL.stoneDark); } });
  const flat = (geo, y, color) => B.add(geo, { pos: [PL.x, PY + y, PL.z], rot: [-Math.PI / 2, 0, 0], color });
  flat(new THREE.RingGeometry(PL.r - 0.55, PL.r - 0.2, 36), 0.012, PAL.ivory);
  flat(new THREE.RingGeometry(2.55, 2.7, 32), 0.012, PAL.canvas);
  flat(new THREE.CircleGeometry(1.1, 16), 0.014, PAL.ivoryShade);
  const upTri = (a, b, c, color) => {
    const ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
    B.tris(ny >= 0 ? [...a, ...b, ...c] : [...a, ...c, ...b], { color });
  };
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2, len = i % 2 ? 2.3 : 3.6, w = 0.36;
    const y = PY + 0.02 + (i % 2 ? 0 : 0.004);
    const tip = [PL.x + Math.cos(a) * len, y, PL.z + Math.sin(a) * len];
    const l = [PL.x + Math.cos(a + w) * 1.1, y, PL.z + Math.sin(a + w) * 1.1], r = [PL.x + Math.cos(a - w) * 1.1, y, PL.z + Math.sin(a - w) * 1.1];
    const c0 = [PL.x + Math.cos(a) * 0.9, y, PL.z + Math.sin(a) * 0.9];
    upTri(c0, l, tip, i % 2 ? PAL.ivory : PAL.canvas);
    upTri(c0, tip, r, i % 2 ? PAL.ivoryShade : PAL.gold);
  }
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    B.box(i % 6 === 0 ? 0.5 : 0.25, 0.04, 0.1, { pos: [PL.x + Math.cos(a) * (PL.r - 0.95), PY + 0.02, PL.z + Math.sin(a) * (PL.r - 0.95)], rot: [0, -a, 0], color: i % 6 === 0 ? PAL.canvas : PAL.ivory });
  }
  // constellation studs
  for (let i = 0; i < 14; i++) {
    const a = rng() * 6.28, r = rng.range(1.5, 3.6);
    G.octa(0.09, { pos: [PL.x + Math.cos(a) * r, PY + 0.05, PL.z + Math.sin(a) * r], scale: [1, 0.4, 1], color: 0xfff0b8 });
  }

  // ---- Armillary sphere ---------------------------------------------------
  const AY = PY + 3.7, AR = 1.9;
  B.cyl(1.25, 1.4, 0.45, 8, { pos: [PL.x, PY + 0.22, PL.z], color: PAL.stone, jitter: 0.05 });
  B.cyl(0.9, 1.0, 0.5, 8, { pos: [PL.x, PY + 0.7, PL.z], color: PAL.ivoryShade, jitter: 0.05 });
  B.cyl(0.16, 0.3, 0.75, 6, { pos: [PL.x, PY + 1.3, PL.z], color: BRASS_D });
  // cradle arms + fixed horizon ring
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + Math.PI / 4, hr = AR + 0.28;
    const x0 = Math.cos(a) * 0.2, z0 = Math.sin(a) * 0.2, x1 = Math.cos(a) * hr, z1 = Math.sin(a) * hr;
    const len = Math.hypot(hr - 0.2, AY - (PY + 1.6));
    B.box(0.1, len, 0.1, { pos: [PL.x + (x0 + x1) / 2, (AY + PY + 1.6) / 2, PL.z + (z0 + z1) / 2], rot: [0, -a, -Math.atan2(hr - 0.2, AY - (PY + 1.6))], color: BRASS_D });
  }
  B.torus(AR + 0.28, 0.1, 5, 28, { pos: [PL.x, AY, PL.z], rot: [Math.PI / 2, 0, 0], color: BRASS_D });
  const ringMesh = (r, tube, color, extra) => {
    const R = new Builder();
    R.torus(r, tube, 5, 28, { color });
    if (extra) extra(R);
    return R.build();
  };
  const arm = new THREE.Group();
  arm.position.set(PL.x, AY, PL.z);
  const ring1 = ringMesh(AR, 0.09, BRASS, (R) => {
    R.cyl(0.04, 0.04, AR * 2, 5, { color: BRASS_D });
    R.ball(0.42, 1, { color: 0xffd98a });
  });
  const tiltG = new THREE.Group(); tiltG.rotation.z = 0.41;
  const ring2 = ringMesh(AR - 0.32, 0.075, 0xf1b955, (R) => { R.ball(0.14, 0, { pos: [AR - 0.32, 0, 0], color: PAL.coral }); });
  const ring3 = ringMesh(AR - 0.62, 0.06, BRASS_D, (R) => { R.ball(0.12, 0, { pos: [0, AR - 0.62, 0], color: PAL.tealSoft }); });
  ring1.add(ring2); ring2.add(ring3);
  tiltG.add(ring1); arm.add(tiltG);
  group.add(arm);

  // ---- Standing stones round the plaza -----------------------------------
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + 0.2;
    const cx = Math.cos(a), cz = Math.sin(a);
    if (cx * dir[0] + cz * dir[1] > 0.8) continue;          // stairs
    const x = PL.x + cx * (PL.r + 1.5), z = PL.z + cz * (PL.r + 1.5);
    if (distSeg(x, z, paths[1][0], paths[1][1]) < 1.3 || !onLand(x, z, 0.8)) continue;
    const h = rng.range(2.3, 3.5), y = isl.heightAt(x, z) - 0.2;
    B.cyl(0.36, 0.6, h, 5, { pos: [x, y + h / 2, z], rot: [rng.range(-0.08, 0.08), -a + Math.PI / 2, rng.range(-0.08, 0.08)], scale: [1, 1, 0.62], color: i % 2 ? 0xa9a39b : 0x8f8b92, jitter: 0.1 });
    G.octa(0.13, { pos: [x - cx * 0.34, y + h * 0.62, z - cz * 0.34], scale: [1, 1.5, 1], color: i % 2 ? 0xffe2a0 : 0xd9c8ff });
  }

  // ---- Fallen stars --------------------------------------------------------
  const halos = [];
  CRATERS.forEach((c, i) => {
    const y = isl.heightAt(c.x, c.z);
    G.octa(c.r * 0.5, { pos: [c.x, y + c.r * 0.38, c.z], scale: [0.72, 1.7, 0.72], rot: [0.28, i * 1.3, 0.2], color: c.col });
    for (let k = 0; k < 3; k++) {
      const a = k * 2.1 + i, r = c.r * 0.42;
      G.octa(c.r * 0.17, { pos: [c.x + Math.cos(a) * r, isl.heightAt(c.x + Math.cos(a) * r, c.z + Math.sin(a) * r) + 0.1, c.z + Math.sin(a) * r], scale: [0.7, 1.5, 0.7], rot: [a, a, 0.5], color: k % 2 ? 0xfff0c8 : c.col });
    }
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * 6.28 + i, r = c.r * rng.range(1.1, 1.3), x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r;
      kit.rock(B, x, isl.heightAt(x, z) - 0.05, z, c.r * rng.range(0.35, 0.6), k % 2 ? 0x6d6878 : 0x8a8490);
    }
    const h = kit.halo(c.col, c.r * 3.4, 0.3);
    h.position.set(c.x, y + c.r * 0.5, c.z);
    group.add(h);
    halos.push({ sprite: h, ph: i * 1.7 });
  });

  // ---- Beacon on a rocky outcrop -------------------------------------------
  const tower = createBeaconTower(kit);
  const by = isl.heightAt(BE.x, BE.z) - 0.15;
  tower.group.position.set(BE.x, by, BE.z);
  group.add(tower.group);
  for (let i = 0; i < 11; i++) {
    const a = i * 0.6 + 0.2, r = 2.0 + (i % 3) * 0.75, x = BE.x + Math.cos(a) * r, z = BE.z + Math.sin(a) * r;
    if (!onLand(x, z, 0.6)) continue;
    const s = rng.range(1.0, 2.1);
    B.ball(0.5 * s, 0, { pos: [x, isl.heightAt(x, z) + 0.1 * s, z], scale: [1.2, rng.range(0.7, 1.3), 1], rot: [x, z, i], color: i % 2 ? 0xa9a39b : 0x8f8b92, jitter: 0.12 });
  }
  const lampLocal = new THREE.Vector3(BE.x, by + tower.lampY, BE.z);

  // ---- Wind-bent cypresses, rocks, sparse flowers ---------------------------
  const bentCypress = (x, z, s, dx, dz) => {
    const y = isl.heightAt(x, z) - 0.05;
    B.cyl(0.1 * s, 0.16 * s, 0.9 * s, 5, { pos: [x, y + 0.45 * s, z], color: PAL.woodDark });
    for (let i = 0; i < 4; i++) {
      const off = i * i * 0.13 * s, tilt = 0.13 * i;
      B.cone((0.62 - 0.13 * i) * s, 1.5 * s, 6, { pos: [x + dx * off, y + (1.3 + 0.85 * i) * s, z + dz * off], rot: [dz * tilt, 0, -dx * tilt], color: i % 2 ? 0x237f78 : PAL.tealDeep, jitter: 0.1 });
    }
  };
  for (const [x, z, s] of [[11.5, 6.5, 1.3], [-7.4, 13.4, 1.1], [13.2, -5.5, 1.0], [-11.5, 9.8, 1.2], [-9.5, -7.5, 0.9]]) {
    if (onLand(x, z, 0.8)) bentCypress(x, z, s, 0.8, 0.6);
  }
  for (let i = 0; i < 46; i++) {
    const a = rng() * 6.28, r = rng.range(3, 16.5), x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (!onLand(x, z) || !clear(x, z)) continue;
    const y = isl.heightAt(x, z);
    if (i % 5 === 0) kit.bush(B, x, y, z, rng.range(0.6, 1.0), 0x4a9585);
    else if (i % 5 === 1) B.cone(0.35, rng.range(0.9, 1.7), 5, { pos: [x, y + 0.4, z], rot: [rng.range(-0.2, 0.2), a, rng.range(-0.2, 0.2)], color: 0x9a949c, jitter: 0.12 });
    else kit.rock(B, x, y, z, rng.range(0.5, 1.5), i % 2 ? 0xa9a39b : 0x8f8b92);
  }
  kit.flowers(B, rng, -3, 5, 3, 22, isl.heightAt, [PAL.lilac, PAL.ivory, 0xd9c8ff]);
  kit.flowers(B, rng, 9, 9, 2.5, 14, isl.heightAt, [PAL.lilac, PAL.canvasLight, PAL.ivory]);

  // visitors' telescope + bench looking out over the rim
  {
    const x = -2.6, z = 12.6, y = isl.heightAt(x, z);
    for (let k = 0; k < 3; k++) {
      const a = k * 2.094;
      B.cyl(0.04, 0.04, 1.5, 4, { pos: [x + Math.cos(a) * 0.3, y + 0.68, z + Math.sin(a) * 0.3], rot: [Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4], color: PAL.woodDark });
    }
    B.cyl(0.11, 0.16, 1.5, 8, { pos: [x, y + 1.55, z + 0.1], rot: [1.05, 0, 0], color: BRASS, flat: false });
    B.cyl(0.19, 0.19, 0.14, 8, { pos: [x, y + 1.88, z + 0.68], rot: [1.05, 0, 0], color: BRASS_D });
    const bx = -5.2, bz = 12.0, bY = isl.heightAt(bx, bz);
    B.push({ pos: [bx, bY, bz], rot: [0, 0.35, 0] });
    B.box(1.9, 0.12, 0.55, { pos: [0, 0.5, 0], color: PAL.wood });
    B.box(1.9, 0.45, 0.1, { pos: [0, 0.9, -0.24], color: PAL.wood });
    B.box(0.14, 0.5, 0.5, { pos: [-0.75, 0.22, 0], color: PAL.woodDark });
    B.box(0.14, 0.5, 0.5, { pos: [0.75, 0.22, 0], color: PAL.woodDark });
    B.pop();
  }
  // stargazers' ring: curved stone benches round a little star-lantern on the south lawn
  {
    const cx = 5.5, cz = 14.6, cy = isl.heightAt(cx, cz);
    B.cyl(0.55, 0.7, 0.5, 7, { pos: [cx, cy + 0.2, cz], color: PAL.stone, jitter: 0.06 });
    B.cyl(0.08, 0.1, 0.9, 5, { pos: [cx, cy + 0.9, cz], color: BRASS_D });
    G.octa(0.3, { pos: [cx, cy + 1.6, cz], scale: [0.8, 1.4, 0.8], color: 0xffe2a0 });
    for (let i = 0; i < 9; i++) {
      if (i % 3 === 2) continue;
      const a = (i / 9) * Math.PI * 2 + 0.5, x = cx + Math.cos(a) * 2.6, z = cz + Math.sin(a) * 2.6;
      if (!onLand(x, z, 0.8)) continue;
      B.box(0.6, 0.5, 1.7, { pos: [x, isl.heightAt(x, z) + 0.2, z], rot: [0, -a, 0], color: i % 2 ? PAL.ivoryShade : PAL.stone, jitter: 0.05 });
      B.box(0.5, 0.1, 0.9, { pos: [x, isl.heightAt(x, z) + 0.5, z], rot: [0, -a, 0], color: i % 3 ? PAL.coral : PAL.tealSoft });
    }
  }
  B.cyl(0.36, 0.4, 0.14, 10, { pos: [7.6, isl.heightAt(7.6, 14.2) + 0.09, 14.2], color: PAL.canvas, flat: false }); // the spare one
  for (const [x, z] of [[-13.2, 6.2], [-6.6, -4.6], [-4.4, 8.6]]) {
    if (!onLand(x, z, 0.6)) continue;
    const p = kit.lamp(B, x, isl.heightAt(x, z), z, { cap: PAL.night, ground: isl.heightAt });
    G.ball(0.15, 0, { pos: p, color: 0xffe2a0 });
  }

  // ---- Stars that rise when the beacon is lit --------------------------------
  const STAR_N = 28;
  const starMat = new THREE.MeshBasicMaterial({ color: 0xffd56a, toneMapped: false });
  const stars = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.42, 0), starMat, STAR_N);
  stars.frustumCulled = false; stars.visible = false;
  const starData = [];
  for (let i = 0; i < STAR_N; i++) starData.push({ a: (i / STAR_N) * 6.28 + rng() * 0.15, r: rng.range(5.2, 7.2), y: rng.range(-0.9, 1.6), s: rng.range(0.5, 1.15), ph: rng() * 6.28, sp: rng.range(0.16, 0.26) });
  group.add(stars);
  const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();

  kit.ledges(B, isl, { seed: 544, count: 11, strata: 12, maxK: 3, rock: 0xa08c82, rockDeep: 0x756570, rockLight: 0xb9a79c });
  group.add(B.build());
  group.add(G.build(kit.materials.glow, { cast: false, receive: false }));

  let litTarget = 0, litK = 0;
  const baseYaw = -0.3;
  return {
    group, heightAt, edgeAt: isl.edgeAt, starChart,
    beacon: { local: lampLocal, radius: 6, light: tower.light },
    onLit(v) { litTarget = v ? 1 : 0; },
    update(dt, t) {
      tower.light.update(dt, t);
      litK += (litTarget - litK) * Math.min(1, dt * 0.9);
      if (Math.abs(litTarget - litK) < 0.003) litK = litTarget;
      domeGroup.rotation.y = baseYaw + Math.sin(t * 0.11) * 0.45;
      scope.rotation.z = Math.PI / 2 - (0.86 + Math.sin(t * 0.19 + 1) * 0.1);
      for (const o of orrery) o.m.rotation.y += dt * o.sp;
      tiltG.rotation.y = t * 0.25;
      ring2.rotation.x = t * 0.6;
      ring3.rotation.y = t * 0.9;
      for (const h of halos) h.sprite.material.opacity = (0.28 + litK * 0.55) * (0.85 + 0.15 * Math.sin(t * 1.7 + h.ph));
      stars.visible = litK > 0.01;
      if (stars.visible) {
        const e = litK * litK * (3 - 2 * litK);
        for (let i = 0; i < STAR_N; i++) {
          const d = starData[i];
          const a = d.a + t * d.sp;
          const r = 1.5 + (d.r - 1.5) * e;
          _p.set(OBS.x + Math.cos(a) * r, domeY + 1.5 + e * (4.6 + d.y) + Math.sin(t * 0.9 + d.ph) * 0.3, OBS.z + Math.sin(a) * r);
          _e.set(t * 0.7 + d.ph, t * 1.1 + d.ph, 0); _q.setFromEuler(_e);
          const s = e * d.s * (0.8 + 0.2 * Math.sin(t * 3.1 + d.ph));
          _s.set(s * 0.75, s * 1.4, s * 0.75);
          _m4.compose(_p, _q, _s);
          stars.setMatrixAt(i, _m4);
        }
        stars.instanceMatrix.needsUpdate = true;
      }
    },
  };
}
