// Common Sky — Fable's building kit.
// Low-poly, vertex-coloured, merged geometry so each island is only a few draw calls.
// Everything takes THREE from the host app so we share one three.js instance.

import { createSnow } from './snow.js';

export const PAL = {
  coral: 0xf2705d,
  coralDeep: 0xd9513f,
  coralSoft: 0xf79a85,
  ivory: 0xfff3dc,
  ivoryShade: 0xeadcc0,
  teal: 0x2fa39a,
  tealDeep: 0x1f7a76,
  tealSoft: 0x7fd1c4,
  grass: 0x58b889,
  grassLight: 0x86cf8f,
  grassDeep: 0x3c9b7c,
  moss: 0x4a8f6a,
  canvas: 0xf2c14e,
  canvasLight: 0xf8d98a,
  gold: 0xe9a23b,
  wood: 0xa97449,
  woodDark: 0x74502f,
  stone: 0xcabfae,
  stoneDark: 0x9d9384,
  rock: 0xb08e72,
  rockDeep: 0x82675a,
  rockShadow: 0x5f4d4b,
  sand: 0xedd9a6,
  water: 0x6fd0d6,
  waterDeep: 0x3aa8b8,
  night: 0x2b3a67,
  white: 0xffffff,
  slate: 0x56627a,
  berry: 0xc9406a,
  lilac: 0xb9a3e3,
};

export function makeRng(seed = 1) {
  let a = seed >>> 0;
  const f = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  f.range = (lo, hi) => lo + (hi - lo) * f();
  f.int = (lo, hi) => Math.floor(f.range(lo, hi + 1));
  f.pick = (arr) => arr[Math.floor(f() * arr.length)];
  f.sign = () => (f() < 0.5 ? -1 : 1);
  return f;
}

// Cheap hash-based value noise (deterministic, no dependencies).
function hash2(ix, iz, seed) {
  let h = (ix * 374761393 + iz * 668265263 + seed * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
export function noise2(x, z, seed = 0) {
  const ix = Math.floor(x), iz = Math.floor(z);
  const fx = x - ix, fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz, seed), b = hash2(ix + 1, iz, seed);
  const c = hash2(ix, iz + 1, seed), d = hash2(ix + 1, iz + 1, seed);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}
export function fbm(x, z, seed = 0, oct = 3) {
  let v = 0, amp = 0.5, f = 1, tot = 0;
  for (let i = 0; i < oct; i++) {
    v += noise2(x * f, z * f, seed + i * 17) * amp;
    tot += amp; amp *= 0.5; f *= 2.03;
  }
  return v / tot;
}

export function createKit(THREE) {
  const _m = new THREE.Matrix4();
  const _q = new THREE.Quaternion();
  const _e = new THREE.Euler();
  const _p = new THREE.Vector3();
  const _s = new THREE.Vector3();
  const _c = new THREE.Color();
  const _c2 = new THREE.Color();
  const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _cc = new THREE.Vector3();
  const _n = new THREE.Vector3();
  const _nm = new THREE.Matrix3();

  const snow = createSnow(THREE);
  snow.noise = (x, z) => noise2(x, z, 5);
  const snowy = (o) => { const m = new THREE.MeshStandardNodeMaterial(o); m.colorNode = snow.colour(); m.vertexColors = false; m.isSnowy = true; // the node reads the vertex colours itself
    return m; };
  const icy = (o) => { const m = new THREE.MeshStandardNodeMaterial(o); m.colorNode = snow.ice(); m.opacityNode = snow.iceOpacity(o.opacity); m.roughnessNode = snow.iceRough(o.roughness); return m; };
  const materials = {
    solid: snowy({ vertexColors: true, roughness: 0.82, metalness: 0.0 }),
    glow: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
    water: icy({
      color: PAL.water, roughness: 0.18, metalness: 0.05, transparent: true, opacity: 0.82,
    }),
    canvas: snowy({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide }),
    night: new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }),
    pool: new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
  };

  function compose(o = {}) {
    const pos = o.pos || [0, 0, 0];
    const rot = o.rot || [0, 0, 0];
    const sc = o.scale === undefined ? [1, 1, 1] : (typeof o.scale === 'number' ? [o.scale, o.scale, o.scale] : o.scale);
    _p.set(pos[0], pos[1], pos[2]);
    _e.set(rot[0], rot[1], rot[2], o.order || 'YXZ');
    _q.setFromEuler(_e);
    _s.set(sc[0], sc[1], sc[2]);
    const m = new THREE.Matrix4().compose(_p, _q, _s);
    if (o.parent) m.premultiply(o.parent);
    return m;
  }

  // ---- After dark ------------------------------------------------------
  // Every pane of window glass (WINDOW) and every lamp glass (LAMP_GLASS) gets a warm twin that only shows at
  // night, and every street lamp gets a halo and a pool of light on the grass. Builders do this by themselves;
  // night.set(0..1) turns it all up or down (world.js calls it).
  const WINDOW = new THREE.Color(0x34506b), LAMP_GLASS = new THREE.Color(0xffe9b8);
  const WARM = [0xffd58a, 0xffc46b, 0xffe0a6, 0xffb866].map((h) => new THREE.Color(h));
  const night = {
    level: 0, groups: [],
    set(v) {
      night.level = v;
      materials.night.opacity = Math.min(1, v * 1.1);
      materials.pool.opacity = v * 0.8;
      if (nightHalo) nightHalo.opacity = v * 0.75;
      for (const g of night.groups) g.visible = v > 0.01;
    },
  };
  let nightHalo = null;
  const same = (col, i, c) => Math.abs(col[i] - c.r) + Math.abs(col[i + 1] - c.g) + Math.abs(col[i + 2] - c.b) < 0.004;
  function nightOverlay(b) {
    const pos = [], col = [], { pos: P, nor: N, col: C } = b;
    let last = -9, run = 0, warm = null;
    for (let i = 0; i < C.length; i += 9) {
      const pane = same(C, i, WINDOW), glass = !pane && same(C, i, LAMP_GLASS);
      if (!pane && !glass) continue;
      // a pane is one box (12 triangles); about one in five is dark, because somebody is asleep
      if (glass) warm = LAMP_GLASS;
      else if (i !== last + 9 || ++run >= 12) { run = 0; const h = hash2(Math.round(P[i] * 13), Math.round((P[i + 1] + P[i + 2]) * 11), 3); warm = h < 0.2 ? null : WARM[Math.floor(h * 97) % 4]; }
      last = i;
      if (!warm) continue;
      for (let k = 0; k < 9; k += 3) { for (let a = 0; a < 3; a++) pos.push(P[i + k + a] + N[i + k + a] * 0.012); col.push(warm.r, warm.g, warm.b); }
    }
    const lamps = b.lamps || [];
    if (!pos.length && !lamps.length) return null;
    const g = new THREE.Group(); g.visible = false; night.groups.push(g);
    const mesh = (p, c, mat) => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); const m = new THREE.Mesh(geo, mat); m.renderOrder = 2; g.add(m); };
    if (pos.length) mesh(pos, col, materials.night);
    const pp = [], pc = [], rings = [[0, 1], [0.8, 0.62], [1.7, 0.2], [2.7, 0]];
    for (const l of lamps) {
      if (!nightHalo) { nightHalo = halo(0xffc878, 1, 0).material; }
      const s = new THREE.Sprite(nightHalo); s.scale.setScalar(2.6); s.position.copy(l.at); g.add(s);
      if (!l.ground) continue;
      const v = (r, a) => { const x = l.at.x + Math.cos(a) * r, z = l.at.z + Math.sin(a) * r; return [x, l.ground(x, z) + 0.07, z]; };
      const put = (q, k) => { pp.push(...q); pc.push(0.62 * k, 0.36 * k, 0.12 * k); };
      for (let j = 0; j + 1 < rings.length; j++) for (let i = 0; i < 12; i++) {
        const a0 = (i / 12) * Math.PI * 2, a1 = ((i + 1) / 12) * Math.PI * 2, [r0, k0] = rings[j], [r1, k1] = rings[j + 1];
        if (r0 > 0) { put(v(r0, a0), k0); put(v(r0, a1), k0); put(v(r1, a1), k1); }
        put(v(r0, a0), k0); put(v(r1, a1), k1); put(v(r1, a0), k1);
      }
    }
    if (pp.length) mesh(pp, pc, materials.pool);
    return g;
  }

  // Collects coloured triangles; build() returns one Mesh.
  class Builder {
    constructor() {
      this.pos = []; this.nor = []; this.col = [];
      this.leaves = []; // [from, to] vertex ranges that are foliage: snow sifts through them
      this.stack = [];
      this.base = null; // Matrix4 applied to everything added (for placing sub-assemblies)
    }
    push(opts) {
      const m = compose(opts);
      if (this.base) m.premultiply(this.base);
      this.stack.push(this.base);
      this.base = m;
      return this;
    }
    pop() { this.base = this.stack.pop() || null; return this; }

    /** Everything added inside fn is foliage. */
    leafy(fn) { const from = this.pos.length / 3; fn(); this.leaves.push([from, this.pos.length / 3]); return this; }

    // opts: {color, pos, rot, scale, flat=true, colorFn(x,y,z,outColor,nx,ny,nz), jitter}
    add(geom, opts = {}) {
      const g = geom.index ? geom.toNonIndexed() : geom;
      const m = compose(opts);
      if (this.base) m.premultiply(this.base);
      const flat = opts.flat !== false;
      const P = g.attributes.position;
      const N = g.attributes.normal;
      _nm.getNormalMatrix(m);
      if (opts.color !== undefined) _c.set(opts.color);
      else _c.set(0xffffff);
      const jit = opts.jitter || 0;
      const base = { r: _c.r, g: _c.g, b: _c.b };
      for (let i = 0; i < P.count; i += 3) {
        _a.fromBufferAttribute(P, i).applyMatrix4(m);
        _b.fromBufferAttribute(P, i + 1).applyMatrix4(m);
        _cc.fromBufferAttribute(P, i + 2).applyMatrix4(m);
        this.pos.push(_a.x, _a.y, _a.z, _b.x, _b.y, _b.z, _cc.x, _cc.y, _cc.z);
        // face normal
        const ux = _b.x - _a.x, uy = _b.y - _a.y, uz = _b.z - _a.z;
        const vx = _cc.x - _a.x, vy = _cc.y - _a.y, vz = _cc.z - _a.z;
        let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
        const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
        if (flat || !N) {
          this.nor.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
        } else {
          for (let k = 0; k < 3; k++) {
            _n.fromBufferAttribute(N, i + k).applyMatrix3(_nm).normalize();
            this.nor.push(_n.x, _n.y, _n.z);
          }
        }
        _c2.setRGB(base.r, base.g, base.b);
        if (opts.colorFn) {
          opts.colorFn((_a.x + _b.x + _cc.x) / 3, (_a.y + _b.y + _cc.y) / 3, (_a.z + _b.z + _cc.z) / 3, _c2, nx, ny, nz);
        }
        if (jit) {
          const j = 1 + (hash2(Math.round(_a.x * 31 + _b.y * 17), Math.round(_cc.z * 29 + _a.y * 13), 7) - 0.5) * jit;
          _c2.r *= j; _c2.g *= j; _c2.b *= j;
        }
        this.col.push(_c2.r, _c2.g, _c2.b, _c2.r, _c2.g, _c2.b, _c2.r, _c2.g, _c2.b);
      }
      if (g !== geom) g.dispose();
      return this;
    }

    // Copy another builder's triangles in, transformed (lets you build at the origin, then place).
    append(other, opts = {}) {
      const m = compose(opts);
      if (this.base) m.premultiply(this.base);
      _nm.getNormalMatrix(m);
      const P = other.pos, N = other.nor;
      for (let i = 0; i < P.length; i += 3) {
        _a.set(P[i], P[i + 1], P[i + 2]).applyMatrix4(m);
        this.pos.push(_a.x, _a.y, _a.z);
        _n.set(N[i], N[i + 1], N[i + 2]).applyMatrix3(_nm).normalize();
        this.nor.push(_n.x, _n.y, _n.z);
      }
      for (let i = 0; i < other.col.length; i++) this.col.push(other.col[i]);
      const from = this.pos.length / 3 - P.length / 3; for (const [a, b] of other.leaves || []) this.leaves.push([a + from, b + from]);
      return this;
    }
    box(w, h, d, o) { return this.add(new THREE.BoxGeometry(w, h, d), o); }
    cyl(rt, rb, h, seg = 10, o = {}) { return this.add(new THREE.CylinderGeometry(rt, rb, h, seg, 1, !!o.open, o.thetaStart || 0, o.thetaLength === undefined ? Math.PI * 2 : o.thetaLength), o); }
    cone(r, h, seg = 8, o) { return this.add(new THREE.ConeGeometry(r, h, seg), o); }
    ball(r, detail = 1, o) { return this.add(new THREE.IcosahedronGeometry(r, detail), o); }
    octa(r, o) { return this.add(new THREE.OctahedronGeometry(r, 0), o); }
    torus(r, tube, rs = 6, ts = 16, o = {}) { return this.add(new THREE.TorusGeometry(r, tube, rs, ts, o.arc === undefined ? Math.PI * 2 : o.arc), o); }
    // Triangular prism (gable roof): width along X, ridge along Z.
    gable(w, h, d, o) {
      const x = w / 2, z = d / 2;
      const v = [
        // front tri
        -x, 0, z, x, 0, z, 0, h, z,
        // back tri
        x, 0, -z, -x, 0, -z, 0, h, -z,
        // left slope
        -x, 0, -z, -x, 0, z, 0, h, z, -x, 0, -z, 0, h, z, 0, h, -z,
        // right slope
        x, 0, z, x, 0, -z, 0, h, -z, x, 0, z, 0, h, -z, 0, h, z,
        // bottom
        -x, 0, -z, x, 0, -z, x, 0, z, -x, 0, -z, x, 0, z, -x, 0, z,
      ];
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
      return this.add(g, o);
    }
    // Arbitrary triangles: flat array of xyz.
    tris(v, o) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
      return this.add(g, o);
    }
    // Quad a-b-c-d (counter-clockwise seen from the front).
    quad(a, b, c, d, o) {
      return this.tris([...a, ...b, ...c, ...a, ...c, ...d], o);
    }

    get triangleCount() { return this.pos.length / 9; }

    geometry() {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
      g.computeBoundingSphere();
      g.computeBoundingBox();
      g.userData.leaves = this.leaves;
      // 0: not a leaf; otherwise a number of its own for each clump, so that every tree turns its own colour
      const leaf = new Float32Array(this.pos.length / 3);
      for (const [a, b] of this.leaves) leaf.fill(0.1 + 0.9 * hash2(Math.round(this.pos[a * 3] * 7), Math.round(this.pos[a * 3 + 2] * 7), 11), a, b);
      g.setAttribute('leaf', new THREE.BufferAttribute(leaf, 1));
      return g;
    }
    build(material = materials.solid, { cast = true, receive = true } = {}) {
      const mesh = new THREE.Mesh(this.geometry(), material);
      mesh.castShadow = cast; mesh.receiveShadow = receive;
      const after = nightOverlay(this);
      if (after) mesh.add(after);
      return mesh;
    }
  }

  // ------------------------------------------------------------------
  // Floating island body. Local origin = centre of the top surface (y = 0).
  // opts: {radius, depth, seed, hills, lobes, heightFn(x,z,base,rn), grassFn}
  // Returns {heightAt(x,z), edgeAt(theta), radius}
  // ------------------------------------------------------------------
  function island(B, opts) {
    const R = opts.radius, seed = opts.seed || 1;
    const depth = opts.depth || R * 1.15;
    const hills = opts.hills === undefined ? 1.2 : opts.hills;
    const lobes = opts.lobes === undefined ? 0.12 : opts.lobes;
    const rng = makeRng(seed);
    const ph1 = rng() * 6.28, ph2 = rng() * 6.28, ph3 = rng() * 6.28;
    const edgeAt = (th) => R * (1 + lobes * Math.sin(th * 2 + ph1) + lobes * 0.6 * Math.sin(th * 3 + ph2) + lobes * 0.35 * Math.sin(th * 5 + ph3));
    const baseH = (x, z) => {
      const r = Math.hypot(x, z);
      const th = Math.atan2(z, x);
      const rn = Math.min(1, r / edgeAt(th));
      const fall = 1 - rn * rn * rn;
      let h = (fbm(x * 0.07 + 11, z * 0.07 - 5, seed, 3) - 0.35) * hills * 2.2 * fall;
      h -= Math.pow(rn, 6) * 0.5;
      return { h, rn };
    };
    const heightAt = (x, z) => {
      const { h, rn } = baseH(x, z);
      return opts.heightFn ? opts.heightFn(x, z, h, rn) : h;
    };

    const RINGS = opts.rings || 14, SEG = opts.segments || 56;
    const top = [];
    for (let i = 0; i <= RINGS; i++) {
      const row = [];
      const f = Math.pow(i / RINGS, 0.85);
      for (let j = 0; j < SEG; j++) {
        const th = (j / SEG) * Math.PI * 2;
        const r = f * edgeAt(th);
        const x = Math.cos(th) * r, z = Math.sin(th) * r;
        row.push([x, heightAt(x, z), z]);
      }
      top.push(row);
    }
    const grass = new THREE.Color(), tmp = new THREE.Color();
    const gA = new THREE.Color(opts.grass || PAL.grass), gB = new THREE.Color(opts.grassLight || PAL.grassLight), gC = new THREE.Color(opts.grassDeep || PAL.grassDeep);
    const sand = new THREE.Color(opts.rim || PAL.sand);
    const topColor = (x, y, z, c, nx, ny) => {
      const n = fbm(x * 0.16, z * 0.16, seed + 3, 2);
      grass.copy(gA).lerp(n > 0.5 ? gB : gC, Math.abs(n - 0.5) * 1.6);
      const rn = Math.hypot(x, z) / edgeAt(Math.atan2(z, x));
      if (rn > 0.93) grass.lerp(sand, Math.min(1, (rn - 0.93) / 0.05) * 0.55);
      if (ny < 0.8) grass.lerp(tmp.set(PAL.rock), Math.min(1, (0.8 - ny) * 2.5));
      c.copy(grass);
      if (opts.grassFn) opts.grassFn(x, y, z, c, rn);
    };
    const v = [];
    for (let i = 0; i < RINGS; i++) {
      for (let j = 0; j < SEG; j++) {
        const j2 = (j + 1) % SEG;
        const a = top[i][j], b = top[i][j2], c = top[i + 1][j2], d = top[i + 1][j];
        if (i === 0) v.push(...a, ...c, ...d);
        else if ((i + j) % 2) v.push(...a, ...b, ...c, ...a, ...c, ...d);
        else v.push(...a, ...b, ...d, ...b, ...c, ...d);
      }
    }
    B.tris(v, { colorFn: topColor, jitter: 0.05 });

    // Underside: a tapering, layered rock keel.
    const UR = opts.underRings || 9;
    const under = [];
    const rim = top[RINGS];
    const rockA = new THREE.Color(opts.rock || PAL.rock), rockB = new THREE.Color(opts.rockDeep || PAL.rockDeep), rockC = new THREE.Color(PAL.rockShadow);
    const soil = new THREE.Color(opts.soil || 0x8c6a4f);
    const tipX = rng.range(-0.15, 0.15) * R, tipZ = rng.range(-0.15, 0.15) * R;
    for (let k = 0; k <= UR; k++) {
      const row = [];
      const t = k / UR;
      for (let j = 0; j < SEG; j++) {
        const th = (j / SEG) * Math.PI * 2;
        if (k === 0) { row.push(rim[j]); continue; }
        const n = fbm(Math.cos(th) * 2.2 + t * 3, Math.sin(th) * 2.2 - t * 2, seed + 9, 3);
        const prof = k === 1 ? 1.01 : Math.pow(1 - t, 0.62) * (0.8 + n * 0.45) + 0.02;
        const r = edgeAt(th) * prof;
        const y = k === 1 ? rim[j][1] - 0.9 : rim[j][1] * (1 - t) - 0.9 - depth * Math.pow(t, 1.25) * (0.8 + n * 0.4);
        row.push([Math.cos(th) * r + tipX * t, y, Math.sin(th) * r + tipZ * t]);
      }
      under.push(row);
    }
    const uv = [];
    for (let k = 0; k < UR; k++) {
      for (let j = 0; j < SEG; j++) {
        const j2 = (j + 1) % SEG;
        const a = under[k][j], b = under[k][j2], c = under[k + 1][j2], d = under[k + 1][j];
        if ((k + j) % 2) uv.push(...a, ...b, ...c, ...a, ...c, ...d);
        else uv.push(...a, ...b, ...d, ...b, ...c, ...d);
      }
    }
    // close the tip
    const tipRow = under[UR];
    let ty = 0; for (const p of tipRow) ty += p[1]; ty = ty / SEG - depth * 0.12;
    for (let j = 0; j < SEG; j++) uv.push(...tipRow[j], ...tipRow[(j + 1) % SEG], tipX, ty, tipZ);
    const underColor = (x, y, z, c) => {
      const d = -y / depth;
      const band = fbm(x * 0.05 + 3, y * 0.9, seed + 21, 2);
      if (d < 0.07) c.copy(soil).lerp(gC, 0.25);
      else {
        c.copy(rockA).lerp(rockB, Math.min(1, d * 1.3 + (band - 0.5) * 0.7));
        if (band > 0.62) c.lerp(tmp.set(PAL.coralSoft), 0.22);
        c.lerp(rockC, Math.max(0, d - 0.55) * 0.9);
      }
    };
    B.tris(uv, { colorFn: underColor, jitter: 0.08 });

    // A few hanging rock shards under the keel.
    const shards = opts.shards === undefined ? 7 : opts.shards;
    for (let i = 0; i < shards; i++) {
      const th = rng() * 6.28, rr = rng.range(0.25, 0.8) * R;
      const len = rng.range(0.12, 0.3) * depth;
      const yy = -0.9 - depth * Math.pow(1 - rr / R, 0.62) * 0.35;
      B.cone(rng.range(0.05, 0.11) * R, len, 5, {
        pos: [Math.cos(th) * rr, yy - len * 0.4, Math.sin(th) * rr], rot: [Math.PI + rng.range(-0.15, 0.15), rng() * 6, rng.range(-0.15, 0.15)],
        colorFn: underColor, jitter: 0.1,
      });
    }
    // Grass tufts: tiny crossed blades scattered wherever the ground is still plain grass
    // (paths, sand and pond beds are skipped by reading the ground colour).
    const tufts = opts.tufts === undefined ? Math.round(R * R * 1.1) : opts.tufts;
    if (tufts) {
      const trng = makeRng(seed * 17 + 3);
      const tc = new THREE.Color();
      const P = new THREE.Vector3();
      const put = (x, y, z, r, g, b) => {
        P.set(x, y, z); if (B.base) P.applyMatrix4(B.base);
        B.pos.push(P.x, P.y, P.z); B.nor.push(0, 1, 0); B.col.push(r, g, b);
      };
      for (let i = 0; i < tufts; i++) {
        const th = trng() * 6.28, r = Math.sqrt(trng()) * edgeAt(th) * 0.94;
        const x = Math.cos(th) * r, z = Math.sin(th) * r, y = heightAt(x, z) - 0.02;
        topColor(x, y, z, tc, 0, 1);
        if (tc.g < tc.r * 1.22 || tc.g < tc.b * 1.02) continue; // not grass here
        const k = 0.86 + trng() * 0.34, h = trng.range(0.2, 0.38), w = trng.range(0.14, 0.24), a0 = trng() * 3.14;
        const cr = tc.r * k, cg = tc.g * (k + 0.06), cb = tc.b * k;
        for (let bl = 0; bl < 3; bl++) {
          const a = a0 + bl * 2.1, dx = Math.cos(a) * w, dz = Math.sin(a) * w;
          const tx = x + Math.cos(a + 1.3) * 0.08, tz = z + Math.sin(a + 1.3) * 0.08;
          put(x - dx, y, z - dz, cr * 0.8, cg * 0.8, cb * 0.8); put(x + dx, y, z + dz, cr * 0.8, cg * 0.8, cb * 0.8); put(tx, y + h, tz, cr * 1.12, cg * 1.12, cb * 1.05);
          put(x + dx, y, z + dz, cr * 0.8, cg * 0.8, cb * 0.8); put(x - dx, y, z - dz, cr * 0.8, cg * 0.8, cb * 0.8); put(tx, y + h, tz, cr * 1.12, cg * 1.12, cb * 1.05);
        }
      }
    }

    // Hanging vines and root-threads around the rim, so the islands feel alive from below.
    const vines = opts.vines === undefined ? Math.round(R * 1.5) : opts.vines;
    const vrng = makeRng(seed * 31 + 5);
    for (let i = 0; i < vines; i++) {
      const th = vrng() * 6.28;
      const r = edgeAt(th) * vrng.range(0.985, 1.01);
      const x = Math.cos(th) * r, z = Math.sin(th) * r;
      const y0 = heightAt(x * 0.98, z * 0.98) - 0.15;
      const len = vrng.range(1.2, 5.5) * (R > 10 ? 1 : 0.5);
      const col = vrng() < 0.5 ? (opts.grassDeep || PAL.grassDeep) : PAL.moss;
      B.cyl(0.03, 0.09, len, 4, { pos: [x, y0 - len / 2, z], rot: [vrng.range(-0.06, 0.06), vrng() * 6, vrng.range(-0.06, 0.06)], color: col, jitter: 0.1 });
      const leaves = Math.round(len * 1.2);
      for (let k = 0; k < leaves; k++) {
        const t = (k + 0.5) / leaves;
        B.octa(0.24, { pos: [x + vrng.range(-0.14, 0.14), y0 - len * t, z + vrng.range(-0.14, 0.14)], scale: [1, 1.5, 0.5], rot: [0, vrng() * 6, 0], color: k % 3 === 0 ? PAL.grassLight : col });
      }
      if (vrng() < 0.18) B.octa(0.14, { pos: [x, y0 - len - 0.1, z], color: vrng() < 0.5 ? PAL.coral : PAL.canvas });
    }
    // A point on the rock keel: th = angle, k = ring (2..underRings-1, lower is nearer the rim).
    // Snapped to a real mesh vertex, so anything built there is attached to the cliff.
    const underAt = (th, k) => {
      const j = ((Math.round((th / (Math.PI * 2)) * SEG) % SEG) + SEG) % SEG;
      const p = under[Math.max(1, Math.min(UR, Math.round(k)))][j];
      return { x: p[0], y: p[1], z: p[2], angle: (j / SEG) * Math.PI * 2 };
    };
    return { heightAt, edgeAt, underAt, radius: R, depth };
  }

  // ------------------------------------------------------------------
  // Props
  // ------------------------------------------------------------------
  function tree(B, x, y, z, s = 1, o = {}) {
    const rng = o.rng || Math.random;
    const leaf = o.leaf || PAL.grassDeep, leaf2 = o.leaf2 || PAL.teal;
    const h = (o.trunk || 1.6) * s;
    B.cyl(0.14 * s, 0.24 * s, h, 6, { pos: [x, y + h / 2, z], color: o.bark || PAL.woodDark, jitter: 0.1 });
    B.leafy(() => {
    const blobs = o.blobs || 3;
    for (let i = 0; i < blobs; i++) {
      const r = (i === 0 ? 1.0 : 0.72) * s * (0.9 + rng() * 0.25);
      const ax = i === 0 ? 0 : (rng() - 0.5) * 1.3 * s, az = i === 0 ? 0 : (rng() - 0.5) * 1.3 * s;
      B.ball(r, 1, {
        pos: [x + ax, y + h + r * 0.55 + (i === 0 ? 0.1 : (rng() - 0.3) * 0.5) * s, z + az], rot: [rng() * 3, rng() * 3, 0],
        scale: [1, 0.86, 1], color: i % 2 ? leaf2 : leaf, jitter: 0.12,
        colorFn: (px, py, pz, c, nx, ny) => { c.multiplyScalar(0.82 + Math.max(0, ny) * 0.3); },
      });
    }
    });
    if (o.fruit) {
      for (let i = 0; i < 7; i++) {
        const th = rng() * 6.28, ph = rng.range ? rng.range(-0.2, 0.9) : rng();
        const r = 1.0 * s;
        B.octa(0.13 * s, { pos: [x + Math.cos(th) * Math.cos(ph) * r, y + h + r * 0.55 + Math.sin(ph) * r * 0.8, z + Math.sin(th) * Math.cos(ph) * r], color: o.fruit });
      }
    }
  }

  function cypress(B, x, y, z, s = 1, o = {}) {
    B.cyl(0.1 * s, 0.14 * s, 0.6 * s, 5, { pos: [x, y + 0.3 * s, z], color: PAL.woodDark });
    const col = o.leaf || PAL.tealDeep;
    B.cone(0.55 * s, 1.6 * s, 6, { pos: [x, y + 1.3 * s, z], color: col, jitter: 0.1 });
    B.cone(0.42 * s, 1.5 * s, 6, { pos: [x, y + 2.2 * s, z], rot: [0, 0.5, 0], color: col, jitter: 0.1 });
    B.cone(0.26 * s, 1.2 * s, 6, { pos: [x, y + 3.0 * s, z], rot: [0, 1, 0], color: col, jitter: 0.1 });
  }

  function bush(B, x, y, z, s = 1, color = PAL.moss) {
    B.ball(0.5 * s, 0, { pos: [x, y + 0.25 * s, z], scale: [1.2, 0.8, 1], rot: [0, x * 3, 0], color, jitter: 0.12 });
  }

  function rock(B, x, y, z, s = 1, color = PAL.stone) {
    B.ball(0.5 * s, 0, { pos: [x, y + 0.15 * s, z], scale: [1.3, 0.7, 1], rot: [x, z, x * z], color, jitter: 0.12 });
  }

  // Storybook house. o: {w,d,h, roof, wall, door, rotY, chimney, awning}
  function house(B, x, y, z, o = {}) {
    const w = o.w || 3, d = o.d || 2.6, h = o.h || 2.2;
    const wall = o.wall || PAL.ivory, roof = o.roof || PAL.coral, door = o.door || PAL.teal;
    B.push({ pos: [x, y, z], rot: [0, o.rotY || 0, 0] });
    B.box(w + 0.2, 0.3, d + 0.2, { pos: [0, 0.05, 0], color: PAL.stone });
    B.box(w, h, d, { pos: [0, h / 2 + 0.2, 0], color: wall, colorFn: (px, py, pz, c, nx, ny) => { if (ny < -0.5) c.multiplyScalar(0.7); } });
    const rh = o.roofH || w * 0.42;
    B.gable(w + 0.5, rh, d + 0.6, { pos: [0, h + 0.2, 0], color: roof, jitter: 0.06, colorFn: (px, py, pz, c, nx, ny, nz) => { if (Math.abs(ny) < 0.1) c.set(wall).multiplyScalar(0.96); } });
    // door + step
    B.box(0.62, 1.15, 0.1, { pos: [o.doorX || 0, 0.78, d / 2 + 0.03], color: door });
    B.box(0.12, 0.12, 0.12, { pos: [(o.doorX || 0) + 0.18, 0.8, d / 2 + 0.08], color: PAL.canvas });
    B.box(0.9, 0.14, 0.4, { pos: [o.doorX || 0, 0.2, d / 2 + 0.2], color: PAL.stoneDark });
    // windows with shutters
    const win = (wx, wy, wz, ry) => {
      B.push({ pos: [wx, wy, wz], rot: [0, ry, 0] });
      B.box(0.6, 0.6, 0.08, { color: 0x34506b });
      if (o.glow) { o.glow.base = B.base; o.glow.box(0.5, 0.5, 0.02, { pos: [0, 0, 0.045], color: 0xffd58a }); o.glow.base = null; }
      B.box(0.66, 0.08, 0.12, { pos: [0, -0.34, 0.02], color: PAL.woodDark });
      B.box(0.14, 0.6, 0.06, { pos: [-0.39, 0, 0.02], color: door });
      B.box(0.14, 0.6, 0.06, { pos: [0.39, 0, 0.02], color: door });
      B.pop();
    };
    const wy = h * 0.62 + 0.2;
    if (w > 2.4) { win(-w * 0.3, wy, d / 2 + 0.02, 0); win(w * 0.3, wy, d / 2 + 0.02, 0); }
    win(w / 2 + 0.02, wy, 0, Math.PI / 2);
    win(-w / 2 - 0.02, wy, 0, -Math.PI / 2);
    win(0, wy, -d / 2 - 0.02, Math.PI);
    if (o.chimney !== false) {
      B.box(0.4, 1.0, 0.4, { pos: [w * 0.25, h + rh * 0.75, -d * 0.15], color: PAL.stone });
      B.box(0.5, 0.12, 0.5, { pos: [w * 0.25, h + rh * 0.75 + 0.5, -d * 0.15], color: PAL.stoneDark });
    }
    if (o.awning) {
      // striped canvas awning over the door
      for (let i = 0; i < 5; i++) {
        B.box(0.3, 0.05, 0.9, { pos: [(o.doorX || 0) - 0.6 + i * 0.3, 1.62, d / 2 + 0.42], rot: [0.35, 0, 0], color: i % 2 ? PAL.ivory : o.awning });
      }
    }
    B.pop();
  }

  function fence(B, x1, z1, x2, z2, yFn, o = {}) {
    const len = Math.hypot(x2 - x1, z2 - z1), n = Math.max(2, Math.round(len / 1.1));
    const ang = Math.atan2(-(z2 - z1), x2 - x1);
    const col = o.color || PAL.ivoryShade;
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = x1 + (x2 - x1) * t, z = z1 + (z2 - z1) * t, y = yFn(x, z);
      B.box(0.12, 0.7, 0.12, { pos: [x, y + 0.35, z], color: col });
      if (i < n) {
        const xb = x1 + (x2 - x1) * (t + 0.5 / n), zb = z1 + (z2 - z1) * (t + 0.5 / n);
        const y2 = yFn(x1 + (x2 - x1) * ((i + 1) / n), z1 + (z2 - z1) * ((i + 1) / n));
        const slope = Math.atan2(y2 - y, len / n);
        B.box(len / n, 0.08, 0.06, { pos: [xb, (y + y2) / 2 + 0.52, zb], rot: [0, ang, slope], order: 'YZX', color: col });
        B.box(len / n, 0.08, 0.06, { pos: [xb, (y + y2) / 2 + 0.28, zb], rot: [0, ang, slope], order: 'YZX', color: col });
      }
    }
  }

  /** Makes a transparent node material thin out between `far` and `near` metres from the camera, so it never fills the lens. */
  function fadeNear(m, near, far) {
    const { materialOpacity, positionView, smoothstep } = THREE.TSL;
    m.opacityNode = materialOpacity.mul(smoothstep(near, far, positionView.z.negate()));
    return m;
  }
  /** A soft ball of light for a sphere mesh (works instanced): brightest in the middle, nothing at the rim. */
  function haloMaterial(color, opacity = 0.5, from = 1.5, full = 7) {
    const { normalView, positionViewDirection, positionView, materialOpacity, smoothstep } = THREE.TSL;
    const m = new THREE.MeshBasicNodeMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    m.opacityNode = materialOpacity.mul(normalView.dot(positionViewDirection).clamp(0, 1).pow(2.6)).mul(smoothstep(from, full, positionView.z.negate())); // thins out when the camera is right beside it
    return m;
  }
  function lamp(B, x, y, z, o = {}) {
    B.cyl(0.06, 0.09, 1.9, 5, { pos: [x, y + 0.95, z], color: PAL.slate });
    B.box(0.34, 0.08, 0.34, { pos: [x, y + 1.92, z], color: PAL.slate });
    B.cone(0.26, 0.22, 4, { pos: [x, y + 2.42, z], rot: [0, Math.PI / 4, 0], color: o.cap || PAL.coralDeep });
    const at = new THREE.Vector3(x, y + 2.14, z);
    if (B.base) at.applyMatrix4(B.base);
    (B.lamps = B.lamps || []).push({ at, ground: o.ground || null });
    return [x, y + 2.14, z]; // lantern glass position (caller adds a glow)
  }

  // Bunting: little flags along a sagging line. Goes into a canvas (double-sided) builder.
  function bunting(B, a, b, o = {}) {
    const n = o.count || Math.max(4, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 0.7));
    const sag = o.sag === undefined ? 0.9 : o.sag;
    const cols = o.colors || [PAL.coral, PAL.canvas, PAL.teal, PAL.ivory];
    const P = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * sag, a[2] + (b[2] - a[2]) * t];
    const dx = b[0] - a[0], dz = b[2] - a[2], dl = Math.hypot(dx, dz) || 1;
    for (let i = 0; i < n; i++) {
      const p0 = P(i / n), p1 = P((i + 1) / n);
      // string
      B.tris([...p0, ...p1, p1[0], p1[1] - 0.04, p1[2], ...p0, p1[0], p1[1] - 0.04, p1[2], p0[0], p0[1] - 0.04, p0[2]], { color: PAL.woodDark });
      const t0 = P((i + 0.15) / n), t1 = P((i + 0.85) / n);
      const mid = [(t0[0] + t1[0]) / 2 + (dz / dl) * 0.08, (t0[1] + t1[1]) / 2 - 0.5, (t0[2] + t1[2]) / 2 - (dx / dl) * 0.08];
      B.tris([...t0, ...t1, ...mid], { color: cols[i % cols.length] });
    }
  }

  function crate(B, x, y, z, s = 0.6, ry = 0) {
    B.box(s, s, s, { pos: [x, y + s / 2, z], rot: [0, ry, 0], color: PAL.wood, jitter: 0.1 });
    B.box(s * 1.04, s * 0.12, s * 1.04, { pos: [x, y + s * 0.85, z], rot: [0, ry, 0], color: PAL.woodDark });
  }
  function barrel(B, x, y, z, s = 0.5) {
    B.cyl(0.32 * s * 2, 0.32 * s * 2, 0.9 * s * 2, 8, { pos: [x, y + 0.45 * s * 2, z], color: PAL.wood, jitter: 0.08 });
    B.cyl(0.335 * s * 2, 0.335 * s * 2, 0.08 * s * 2, 8, { pos: [x, y + 0.7 * s * 2, z], color: PAL.slate });
    B.cyl(0.335 * s * 2, 0.335 * s * 2, 0.08 * s * 2, 8, { pos: [x, y + 0.2 * s * 2, z], color: PAL.slate });
  }

  // Flowers: tiny coloured octahedra scattered, cheap but lively.
  function flowers(B, rng, cx, cz, rad, count, yFn, colors = [PAL.coral, PAL.canvas, PAL.ivory, PAL.lilac]) {
    for (let i = 0; i < count; i++) {
      const th = rng() * 6.28, r = Math.sqrt(rng()) * rad;
      const x = cx + Math.cos(th) * r, z = cz + Math.sin(th) * r;
      B.octa(0.11, { pos: [x, yFn(x, z) + 0.16, z], color: rng.pick(colors) });
    }
  }

  // A glowing sprite-like halo texture shared by lamps/beacons.
  let _halo = null;
  function haloTexture() {
    if (_halo) return _halo;
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.25, 'rgba(255,255,255,0.55)');
    gr.addColorStop(0.6, 'rgba(255,255,255,0.12)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    _halo = new THREE.CanvasTexture(c);
    _halo.colorSpace = THREE.SRGBColorSpace;
    return _halo;
  }
  function halo(color = 0xffd59a, size = 3, opacity = 0.9) {
    const m = new THREE.SpriteMaterial({ map: haloTexture(), color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    const s = new THREE.Sprite(m);
    s.scale.setScalar(size);
    return s;
  }

  // A painted notice board with a title and several lines (text on the front only).
  function noticeBoard(title, lines, { width = 2.5, footer = '' } = {}) {
    const g = new THREE.Group();
    const W = 512, H = 640;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d');
    x.fillStyle = '#fff3dc'; x.fillRect(0, 0, W, H);
    x.strokeStyle = '#d9513f'; x.lineWidth = 8; x.strokeRect(10, 10, W - 20, H - 20);
    x.strokeStyle = '#2fa39a'; x.lineWidth = 3; x.strokeRect(22, 22, W - 44, H - 44);
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillStyle = '#b5532f'; x.font = '600 21px "DM Sans", Helvetica, Arial, sans-serif';
    x.fillText(title.toUpperCase().split('').join('\u200a'), W / 2, 66);
    x.fillStyle = '#d9513f'; x.fillRect(W / 2 - 40, 90, 80, 3);
    const serif = (px) => `italic ${px}px "Instrument Serif", Georgia, "Times New Roman", serif`;
    const wrap = (text, px, maxW) => {
      x.font = serif(px);
      const words = text.split(' '), out = []; let line = '';
      for (const w of words) { const t = line ? line + ' ' + w : w; if (x.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; }
      if (line) out.push(line);
      return out;
    };
    let y = 132;
    x.fillStyle = '#243b3a';
    lines.forEach((ln) => {
      const rows = wrap(ln, 31, W - 96);
      rows.forEach((r) => { x.font = serif(31); x.fillText(r, W / 2, y); y += 36; });
      y += 20;
    });
    if (footer) { x.fillStyle = '#2f8f88'; x.font = serif(25); x.fillText(footer, W / 2, H - 58); }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const h = width * (H / W);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(width, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }));
    m.position.set(0, 0.75 + h / 2, 0.07);
    g.add(m);
    const B = new Builder();
    B.box(width + 0.18, h + 0.18, 0.1, { pos: [0, 0.75 + h / 2, 0], color: PAL.woodDark });
    B.gable(width + 0.5, 0.35, 0.5, { pos: [0, 0.75 + h + 0.09, 0], color: PAL.coral });
    for (const sx of [-1, 1]) B.box(0.14, 0.75 + h, 0.14, { pos: [sx * (width / 2 - 0.1), (0.75 + h) / 2, -0.08], color: PAL.woodDark });
    g.add(B.build());
    return g;
  }

  // A small cat, curled up asleep (or sitting, if sit=true). Every good place has one.
  function cat(B, x, y, z, ry = 0, color = 0xe9a23b, sit = false) {
    B.push({ pos: [x, y, z], rot: [0, ry, 0] });
    const belly = 0xfff3dc;
    if (sit) {
      B.ball(0.22, 1, { pos: [0, 0.22, 0], scale: [0.9, 1.15, 1], color, flat: false });
      B.ball(0.16, 1, { pos: [0, 0.52, 0.08], color, flat: false });
      B.ball(0.07, 0, { pos: [0, 0.3, 0.17], color: belly });
      for (const s of [-1, 1]) { B.cone(0.06, 0.11, 4, { pos: [s * 0.09, 0.68, 0.08], color }); B.ball(0.022, 0, { pos: [s * 0.06, 0.55, 0.22], color: 0x2b2233 }); }
      B.torus(0.2, 0.035, 4, 8, { pos: [0.12, 0.05, -0.1], rot: [Math.PI / 2, 0, 0], color, arc: Math.PI * 1.2 });
    } else {
      B.ball(0.26, 1, { pos: [0, 0.14, 0], scale: [1.15, 0.6, 0.95], color, flat: false });
      B.ball(0.14, 1, { pos: [0.2, 0.15, 0.14], color, flat: false });
      for (const s of [-1, 1]) B.cone(0.05, 0.09, 4, { pos: [0.2 + s * 0.07, 0.29, 0.14], color });
      B.torus(0.24, 0.04, 4, 8, { pos: [0, 0.07, 0.02], rot: [Math.PI / 2, 0, 2.4], color: belly, arc: Math.PI * 1.1 });
    }
    B.pop();
  }

  // A hand-painted name board on two posts (text on both faces). Returns a Group whose
  // local +Z is the front; origin on the ground between the posts.
  function nameSign(text, { width = 3.4, height = 2.9, sub = '' } = {}) {
    const g = new THREE.Group();
    const c = document.createElement('canvas'); c.width = 512; c.height = 128;
    const x = c.getContext('2d');
    x.fillStyle = '#fff3dc'; x.fillRect(0, 0, 512, 128);
    x.strokeStyle = '#d9513f'; x.lineWidth = 8; x.strokeRect(8, 8, 496, 112);
    x.strokeStyle = '#2fa39a'; x.lineWidth = 3; x.strokeRect(18, 18, 476, 92);
    x.fillStyle = '#243b3a'; x.textAlign = 'center'; x.textBaseline = 'middle';
    let size = sub ? 50 : 58;
    x.font = `italic ${size}px "Instrument Serif", Georgia, "Times New Roman", serif`;
    while (x.measureText(text).width > 440 && size > 24) { size -= 2; x.font = `italic ${size}px "Instrument Serif", Georgia, "Times New Roman", serif`; }
    x.fillText(text, 256, sub ? 54 : 66);
    if (sub) { x.fillStyle = '#b5532f'; x.font = '600 20px "DM Sans", Helvetica, Arial, sans-serif'; x.fillText(sub.toUpperCase().split('').join('\u200a'), 256, 96); }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 });
    const bw = width - 0.3, bh = bw / 4;
    for (const s of [1, -1]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), mat);
      m.position.set(0, height, s * 0.07); m.rotation.y = s > 0 ? 0 : Math.PI;
      g.add(m);
    }
    const B = new Builder();
    B.box(bw + 0.16, bh + 0.16, 0.1, { pos: [0, height, 0], color: PAL.woodDark });
    for (const sx of [-1, 1]) {
      B.cyl(0.09, 0.12, height + bh / 2 + 0.2, 6, { pos: [sx * (width / 2), (height + bh / 2 + 0.2) / 2, 0], color: PAL.woodDark });
      B.ball(0.14, 0, { pos: [sx * (width / 2), height + bh / 2 + 0.3, 0], color: sx > 0 ? PAL.coral : PAL.canvas });
    }
    g.add(B.build());
    return g;
  }

  // Overhanging strata and mossy shelves round an island's rock keel (isl = what island() returned).
  // o: {seed, count (<=18 mossy ledges), strata (bare plates), maxK (deepest ring), skip(p) -> bool, rock, rockDeep, rockLight}
  function ledges(B, isl, o = {}) {
    const lr = makeRng(o.seed || 577);
    const count = o.count || 18, maxK = o.maxK || 5, skip = o.skip || null;
    const rockA = o.rock || PAL.rock, rockB = o.rockDeep || PAL.rockDeep;
    const rockCols = [rockA, rockB, o.rockLight || 0xb98a6a, o.rock ? rockA : PAL.stone];
    const mossCols = [PAL.grass, PAL.moss, PAL.grassDeep, 0x53b98c];
    const ledge = (th, k, s, extra) => {
      const p = isl.underAt(th, k);
      if (skip && skip(p)) return;
      B.push({ pos: [p.x, p.y, p.z], rot: [0, Math.PI / 2 - p.angle + lr.range(-0.2, 0.2), 0] }); // local +Z points out of the cliff
      // strata: each plate reaches further out than the one below it
      const plates = 2 + (lr() < 0.5 ? 1 : 0), el = lr.range(1.4, 2.3);
      let y = -0.5 * s * plates;
      for (let i = 0; i < plates; i++) {
        const f = 0.62 + (i / plates) * 0.45, h = lr.range(0.4, 0.7) * s;
        B.cyl(1.9 * s * f, 1.6 * s * f, h, 7, { pos: [lr.range(-0.5, 0.5) * s, y + h / 2, 0.35 * s * i + 0.2], rot: [0, lr.range(-0.2, 0.2), 0], scale: [el, 1, 1], color: rockCols[(i + k) % rockCols.length], jitter: 0.1 });
        y += h;
      }
      const top = y, reach = 0.35 * s * (plates - 1) + 0.2;
      B.cyl(1.75 * s, 1.95 * s, 0.22 * s, 7, { pos: [0, top + 0.08 * s, reach], rot: [0, lr.range(-0.2, 0.2), 0], scale: [el, 1, 1], color: lr.pick(mossCols), jitter: 0.08 });
      const gy = top + 0.19 * s;
      // moss spilling over the lip, and a few hanging vines
      for (let i = 0; i < 5; i++) {
        const a = lr.range(-1.2, 1.2), r = 1.8 * s, x = Math.sin(a) * r * el, z = reach + Math.cos(a) * r;
        const len = lr.range(0.7, 2.6) * s;
        B.box(0.09 * s, len, 0.07 * s, { pos: [x, gy - len / 2, z], rot: [0, a, 0], color: i % 2 ? PAL.moss : PAL.grassDeep });
        if (i % 2) B.octa(0.13 * s, { pos: [x, gy - len, z], color: lr.pick([PAL.coral, PAL.canvas, PAL.lilac]) });
      }
      if (extra === 'tree') tree(B, 0.2 * s, gy - 0.05, reach + 0.3 * s, 0.75 * s, { rng: lr, leaf: PAL.tealDeep, leaf2: PAL.teal });
      else if (extra === 'cypress') cypress(B, -0.3 * s, gy, reach + 0.2 * s, 0.8 * s);
      else if (extra === 'bush') { bush(B, 0.4 * s, gy, reach + 0.4 * s, 0.9 * s, PAL.moss); bush(B, -0.7 * s, gy, reach - 0.1 * s, 0.6 * s, PAL.grassDeep); }
      else if (extra === 'rocks') { rock(B, 0.5 * s, gy, reach + 0.3 * s, 0.55 * s, PAL.stone); rock(B, -0.6 * s, gy, reach, 0.4 * s, PAL.stoneDark); }
      B.pop();
    };
    const kinds = ['tree', 'bush', 'rocks', 'cypress', 'bush', null, 'tree', 'rocks', 'bush', 'cypress', null, 'bush', 'tree', 'rocks', 'bush', 'tree', null, 'bush'].slice(0, count);
    // bare overhanging strata: long thin plates jutting from the upper cliff
    for (let i = 0; i < (o.strata === undefined ? 13 : o.strata); i++) {
      const p = isl.underAt(i * 0.483 + 0.2 + lr.range(-0.1, 0.1), 1 + (i % 3));
      const w = lr.range(2.2, 4.2), h = lr.range(0.3, 0.55);
      B.push({ pos: [p.x, p.y + lr.range(-0.6, 0.6), p.z], rot: [0, Math.PI / 2 - p.angle + lr.range(-0.15, 0.15), lr.range(-0.06, 0.06)] });
      B.cyl(1.2, 1.0, h, 6, { pos: [0, 0, 0.15], scale: [w / 1.2, 1, 1], color: i % 2 ? (o.rockLight || 0xc9a283) : rockA, jitter: 0.1 });
      B.cyl(0.9, 0.75, h * 0.9, 6, { pos: [lr.range(-0.6, 0.6), -h * 0.95, -0.1], scale: [w / 1.4, 1, 1], color: rockB, jitter: 0.1 });
      B.pop();
    }
    kinds.forEach((kind, i) => {
      const th = (i / kinds.length) * Math.PI * 2 + lr.range(-0.12, 0.12);
      const k = Math.min(maxK, 2 + (i * 7) % 3 + (i % 5 === 4 ? 1 : 0));
      ledge(th, k, lr.range(0.85, 1.45) * (k > 3 ? 1.15 : 1), kind);
    });
  }

  return { THREE, PAL, Builder, nameSign, noticeBoard, cat, materials, compose, island, ledges, tree, cypress, bush, rock, house, fence, fadeNear, haloMaterial, lamp, bunting, crate, barrel, flowers, halo, night, snow, makeRng, noise2, fbm };
}
