// Ballast, the ferry dog. Land on any island and he is already there, sitting by the jetty. Walk up to
// him and he comes along, trotting exactly where you walked (so he never needs a map of his own), sits
// when you stop, and lies down if you stay. Nobody has ever seen him board the ferry.
import { PAL } from './kit.js';

const COAT = 0xf3dfba, PATCH = 0xa8683c, NOSE = 0x2a211e;
// where he waits: metres inland from the end of the jetty, and to the side (clear of greeters, strolls and furniture)
const SPOT = { haven: [3.5, -1.15], orchard: [3.5, -1.8], archive: [2.5, 2.4], mill: [3.5, 1.15], observatory: [3.5, 1.15], teahouse: [2.5, -1.2] };

export function createDog(kit, isles) {
  const { THREE, Builder } = kit;
  const group = new THREE.Group(); group.name = 'fable-dog'; group.visible = false;
  const coat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 }); // his own: snow doesn't settle on a dog
  const part = (fn, x, y, z, parent = group) => { const b = new Builder(); fn(b); const g = new THREE.Group(); g.add(b.build(coat)); g.position.set(x, y, z); parent.add(g); return g; };
  // +Z is forwards. `rig` tips up when he sits.
  const rig = new THREE.Group(); group.add(rig);
  part((b) => {
    b.ball(0.17, 1, { pos: [0, 0.02, 0.17], scale: [0.95, 1, 1.05], color: COAT, flat: false });
    b.cyl(0.155, 0.15, 0.36, 9, { pos: [0, 0.01, -0.02], rot: [Math.PI / 2, 0, 0], color: COAT, flat: false });
    b.ball(0.155, 1, { pos: [0, 0.01, -0.2], color: COAT, flat: false });
    b.ball(0.13, 1, { pos: [0.05, 0.07, -0.08], scale: [1, 0.75, 1.25], color: PATCH, flat: false });
  }, 0, 0.4, 0, rig);
  const head = part((b) => {
    b.ball(0.155, 2, { pos: [0, 0.08, 0.05], color: COAT, flat: false });
    b.ball(0.085, 1, { pos: [0, 0.03, 0.19], scale: [0.95, 0.8, 1.25], color: 0xfff3dc, flat: false });
    b.ball(0.034, 1, { pos: [0, 0.065, 0.29], color: NOSE, flat: false });
    b.ball(0.085, 1, { pos: [0.085, 0.13, 0.1], scale: [1, 1.05, 0.8], color: PATCH, flat: false });
    for (const s of [-1, 1]) b.ball(0.024, 0, { pos: [s * 0.072, 0.115, 0.19], color: NOSE });
    b.box(0.045, 0.012, 0.07, { pos: [0.015, -0.035, 0.245], rot: [0.5, 0, 0], color: PAL.coral });
    b.torus(0.125, 0.04, 5, 10, { pos: [0, -0.06, -0.01], rot: [Math.PI / 2 - 0.35, 0, 0], color: PAL.coral, flat: false });
    b.ball(0.03, 0, { pos: [0, -0.12, 0.12], color: PAL.gold });
  }, 0, 0.56, 0.27, rig);
  const ears = [-1, 1].map((s) => part((b) => b.ball(0.085, 1, { pos: [s * 0.035, -0.07, 0], scale: [0.45, 1.15, 0.75], color: s > 0 ? PATCH : 0xd9a774, flat: false }), s * 0.12, 0.17, 0.03, head));
  const tail = part((b) => { b.cyl(0.028, 0.05, 0.28, 6, { pos: [0, 0.13, 0], color: COAT, flat: false }); b.ball(0.04, 1, { pos: [0, 0.28, 0], color: 0xfff3dc, flat: false }); }, 0, 0.45, -0.31, rig);
  const legs = [[-0.09, 0.2], [0.09, 0.2], [-0.09, -0.2], [0.09, -0.2]].map(([x, z], i) => part((b) => {
    b.cyl(0.048, 0.04, 0.32, 6, { pos: [0, -0.15, 0], color: i === 1 ? PATCH : COAT, flat: false }); b.ball(0.05, 1, { pos: [0, -0.3, 0.015], scale: [1, 0.7, 1.2], color: 0xfff3dc, flat: false });
  }, x, 0.34, z, rig));
  group.scale.setScalar(1.15);

  const visitor = new THREE.Vector3(), last = new THREE.Vector3(1e6, 0, 0);
  let seen = false, isle = null, state = 'wait', yaw = 0, speed = 0, gait = 0, rest = 0, sit = 1, lie = 0, joy = 0, pace = 0, trail = [];
  const api = { group, position: group.position, name: 'Ballast', /** One more island he knows about (same id: instead of the old one). */ know(i) { const k = isles.findIndex((q) => q.id === i.id); if (k < 0) isles.push(i); else isles[k] = i; if (isle && isle.id === i.id) isle = i; }, /** 'wait' by the jetty, or 'follow'. */ get state() { return state; }, get island() { return isle ? isle.id : null; }, /** the harbour band, {active, beat, position}: he can't help himself */ dance: null, setVisitor(v) { if (v) { visitor.copy(v); seen = true; } else seen = false; }, update };

  const settle = (i) => { // sit on the grass at the head of that island's jetty, facing whoever is coming
    isle = i; state = 'wait'; trail = []; speed = 0; sit = 1; lie = 0; joy = 0;
    const c = i.center, s = i.pad.shore, dx = s.x - c.x, dz = s.z - c.z, r = Math.hypot(dx, dz), ox = dx / r, oz = dz / r;
    const [inland, side] = SPOT[i.id] || [3.5, 1.15];
    const x = s.x - ox * inland + oz * side, z = s.z - oz * inland - ox * side;
    group.position.set(x, i.heightAt(x, z), z); yaw = Math.atan2(ox, oz); group.visible = true;
  };
  const turn = (want, rate, dt) => { const d = Math.atan2(Math.sin(want - yaw), Math.cos(want - yaw)); yaw += d * Math.min(1, dt * rate); };

  function update(dt, t) {
    if (seen && dt > 0) {
      const v = last.distanceTo(visitor) / dt; last.copy(visitor);
      pace += (Math.min(40, v) - pace) * Math.min(1, dt * 5);
      // whichever island the visitor is making for, he is there first
      let best = null, bd = 1e9;
      for (const i of isles) { const d = Math.hypot(visitor.x - i.center.x, visitor.z - i.center.z, (visitor.y - i.center.y) * 0.8) - i.radius; if (d < bd) { bd = d; best = i; } }
      if (best && best !== isle && bd < 45) settle(best);
      const onFoot = isle && pace < 9 && isle.isGround(visitor.x, visitor.z) && Math.abs(visitor.y - isle.heightAt(visitor.x, visitor.z)) < 1.6;
      const P = group.position, dx = visitor.x - P.x, dz = visitor.z - P.z, d = Math.hypot(dx, dz);
      let want = 0;
      if (!onFoot) { if (state === 'follow') { state = 'wait'; trail = []; } if (d < 60) turn(Math.atan2(dx, dz), 2, dt); }
      else if (state === 'wait') {
        turn(Math.atan2(dx, dz), 4, dt);
        if (d < 3.2) { state = 'follow'; joy = 2.5; trail = [[visitor.x, visitor.z]]; }
      } else {
        const e = trail[trail.length - 1];
        if (!e || Math.hypot(visitor.x - e[0], visitor.z - e[1]) > 0.3) trail.push([visitor.x, visitor.z]);
        if (trail.length > 400) settle(isle);
        let left = trail.length ? Math.hypot(trail[0][0] - P.x, trail[0][1] - P.z) : 0;
        for (let k = 1; k < trail.length; k++) left += Math.hypot(trail[k][0] - trail[k - 1][0], trail[k][1] - trail[k - 1][1]);
        // keep a length behind: start off late, trot to keep up, run if left behind
        if (trail.length && (left > 2.3 || speed > 0.3) && left > 1.35 && d > 1.15) want = Math.min(7.2, (left - 1.1) * 2.4);
      }
      speed += (want - speed) * Math.min(1, dt * 7);
      let step = speed * dt;
      while (step > 1e-4 && trail.length) {
        const [tx, tz] = trail[0], ex = tx - P.x, ez = tz - P.z, l = Math.hypot(ex, ez);
        if (l > 0.02) turn(Math.atan2(ex, ez), 10, dt);
        if (l <= step) { P.x = tx; P.z = tz; step -= l; trail.shift(); } else { P.x += (ex / l) * step; P.z += (ez / l) * step; step = 0; }
      }
      if (isle) P.y += (isle.heightAt(P.x, P.z) - P.y) * Math.min(1, dt * 14);
      rest = speed < 0.15 ? rest + dt : 0;
      if (state === 'follow' && rest > 0.5) turn(Math.atan2(dx, dz), 3, dt);
      joy = Math.max(0, joy - dt);
    }
    // ---- how he holds himself ----
    const moving = Math.min(1, speed / 1.2), wantSit = state === 'wait' ? 1 : rest > 1.1 && rest < 14 ? 1 : 0, wantLie = state === 'follow' && rest >= 14 ? 1 : 0;
    sit += (wantSit - sit) * Math.min(1, dt * 6); lie += (wantLie - lie) * Math.min(1, dt * 3);
    gait += dt * (5 + speed * 2.6);
    const run = Math.min(1, speed / 5), bob = moving * Math.abs(Math.sin(gait)) * (0.03 + run * 0.06), reel = api.dance && moving < 0.5 && state === 'follow' && Math.hypot(api.dance.position.x - group.position.x, api.dance.position.z - group.position.z) < 6.5 ? api.dance.active : 0;
    const hop = reel ? reel * Math.abs(Math.sin(api.dance.beat * Math.PI)) * 0.2 : joy > 0 && moving < 0.5 ? Math.abs(Math.sin(t * 9)) * 0.12 : 0;
    if (reel > 0.5) { sit += (0 - sit) * Math.min(1, dt * 12); lie += (0 - lie) * Math.min(1, dt * 12); }
    group.rotation.y = yaw + reel * Math.sin(api.dance ? api.dance.beat * Math.PI / 4 : 0) * 0.9;
    rig.position.set(0, bob + hop - sit * 0.1 - lie * 0.24, -sit * 0.05);
    rig.rotation.x = -sit * 0.5 + moving * Math.sin(gait * 2) * 0.04;
    head.rotation.set(sit * 0.5 + lie * 0.25 + Math.sin(t * 0.9) * 0.05 * (1 - moving), Math.sin(t * 0.6) * 0.22 * (1 - moving), Math.max(0, Math.sin(t * 0.37)) ** 8 * 0.4 * (1 - moving));
    const swing = Math.sin(gait) * 0.75 * moving;
    legs.forEach((l, i) => { const front = i < 2, s = i === 0 || i === 3 ? 1 : -1; l.rotation.x = s * swing + (front ? sit * 0.5 - lie * 1.35 : sit * -0.95 + lie * 1.3); l.position.y = 0.34 + (front ? 0 : sit * 0.02); });
    const wag = state === 'follow' || joy > 0 ? 1 : 0.35;
    tail.rotation.set(-0.75 + moving * 0.3 + lie * -0.5, 0, Math.sin(t * (8 + wag * 8)) * 0.55 * wag * (1 - lie * 0.7));
    ears.forEach((e, i) => { e.rotation.x = -bob * 4 - run * 0.5; e.rotation.z = (i ? -1 : 1) * (0.12 + run * 0.3); });
  }
  return api;
}
