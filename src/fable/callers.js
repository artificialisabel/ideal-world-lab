// Callers: when a visitor has built something on an island of their own, people come over to have a look at it.
// They walk the lanes between the tiles, stop in front of things, and say what they think. folk.js draws them.
const TILE = 4.8;

// how many pieces must be standing before each of them comes
export const CALLERS = [
  { who: 'Marguerite, off the ferry', from: 1, hat: 1 },
  { who: 'Ingrid', from: 4, child: 1 },
  { who: 'Tobias, passing by', from: 7 },
  { who: 'Wilf, with a stick', from: 11, hat: 1 },
];

// What they say in front of each kind of thing. {day}, {night} or {snow} for lines that only suit then.
const ABOUT = {
  cottage: ['A whole house! Who\'s it for? ...You don\'t have to know yet.', 'I\'d put my boots just there, by the door.', { night: 'Somebody\'s left a light on. That\'s the nicest thing a house can do.' }, { snow: 'Snow on the roof, and the door still opens. That\'s a good house.' }],
  bakery: ['I smelled this from the ferry. I didn\'t have to ask the way.', 'Rosalind will want to know what flour you use. Say "the good one".', { snow: 'I\'m standing here for the warm. And the buns. Mostly the buns.' }],
  mill: ['It turns! Did you know it would turn?', 'Windward Mill\'s going to be so proud. Or jealous. One of those.', { night: 'You can hear it going round in the dark. It\'s like being hummed to.' }],
  tower: ['From the top you could wave at the Harbor, and they\'d wave back.', 'Every island needs somewhere to look out from.', { night: 'I counted five islands lit up from here. Then I looked down, and that\'s six.' }],
  arch: ['You can\'t not walk through an arch. I\'ve been through it four times.', 'It isn\'t in the way. It IS the way.'],
  bench: ['You put a bench. People forget the bench.', 'I\'ll just sit a minute. That\'s what I said an hour ago.', { night: 'Two people could sit here and not say anything at all. Perfect.' }],
  tent: ['Is it a shop? Is it a circus? Don\'t tell me, I like it like this.', 'You could keep anything in there. Melons. A secret.'],
  fountain: ['I threw a button in. I didn\'t have a coin. I wished anyway.', 'Amara says her well\'s better. She hasn\'t seen this.', { snow: 'Still running, in this! Stubborn. I like it.' }],
  bell: ['May I? ...No, you first. It\'s your bell.', 'You\'ll hear that in Canopy Orchard, if the wind\'s kind.'],
  path: ['It goes somewhere. That\'s all I ask of a path.', 'I walked on the edges, so as not to wear it out.', { snow: 'Is there a path under here? My feet think so.' }],
  cedar: ['That\'ll be taller than both of us one day. It\'s in no hurry.', { snow: 'It\'s holding its arms out for more snow. Look at it.' }, 'Smells like the inside of a pencil box.'],
  cherry: ['Stand under it and look up. Go on, I\'ll wait.', 'Casimir will be over with a basket the minute this fruits.', { snow: 'I can\'t tell which bits are blossom and which are snow. Don\'t help me.' }],
  meadow: ['Nobody\'s told these flowers where to stand. Good.', 'Bea\'s bees have already found it. They send one ahead to check.', { snow: 'They\'re all asleep under there. I\'m walking quietly.' }],
  fire: ['A fire! Now it\'s a place.', { night: 'Sit on this side, the smoke likes the other one.' }, { snow: 'Hold your hands out. There. Now it\'s a good day.' }, 'Somebody ought to tell a story. I only know the one about the goat.'],
  pond: ['There\'s a whole sky in there as well.', 'I said hello and it wobbled. I think that\'s hello back.', { snow: 'Don\'t skate on this one yet. I asked it and it creaked.' }],
};
// and about the island as a whole: the first one that fits, then the next
const WHOLE = [
  [(c) => c.n < 4, 'We saw it from the Harbor. Somebody shouted: somebody\'s BUILT something!'],
  [(c) => c.mill && c.bakery, 'The mill feeds the bakery. You thought of that. I bet you didn\'t even notice.'],
  [(c) => c.tower && c.bell, 'A tower AND a bell. You\'re nearly a town. Do you want to be a town?'],
  [(c) => c.cottage >= 3, 'That\'s a street, that is. Streets need a cat.'],
  [(c) => c.cherry + c.cedar >= 5, 'It\'s a wood! A small one. They all were, once.'],
  [(c) => c.pond && c.bench, 'Bench, pond. You understand what people are like.'],
  [(c) => c.fire && c.tent, 'Fire, tent. I could stay a week. Don\'t say that out loud, I will.'],
  [(c) => c.n > 5 && !c.bench, 'There\'s nowhere to sit, yet. I\'m not hinting. I\'m leaning.'],
  [(c) => c.n > 14, 'There isn\'t another one like it. I\'ve been round the whole sky, so I\'d know.'],
  [() => true, 'It\'s got your name all over it. Not written. You know what I mean.'],
];

export function createCallers(kit) {
  let isle = null, stops = [], count = {}, off = [0, 0];
  const api = {
    /** false while somebody is moving the furniture. */
    visible: true,
    get isle() { return isle; }, get count() { return isle ? CALLERS.filter((c) => c.from <= count.n).length : 0; },
    /** {center, radius, heightAt(x, z), pieces: [{type, position, yaw}]}, all in world space; null: there's no such island. */
    set(island) {
      isle = island && island.pieces && island.pieces.length ? island : null; stops = []; count = { n: 0, cherry: 0, cedar: 0 };
      if (!isle) return;
      for (const p of isle.pieces) { count.n += 1; count[p.type] = (count[p.type] || 0) + 1; }
      off = [isle.pieces[0].position.x + TILE / 2, isle.pieces[0].position.z + TILE / 2];
      for (const p of isle.pieces) { // stand in the lane in front of it, or on whichever side is furthest from the edge
        let best = null;
        for (let k = 0; k < 4; k++) {
          const a = Math.round(p.yaw / (Math.PI / 2)) * (Math.PI / 2) + k * Math.PI / 2, x = p.position.x + Math.sin(a) * TILE / 2, z = p.position.z + Math.cos(a) * TILE / 2, r = Math.hypot(x - isle.center.x, z - isle.center.z);
          if (r > isle.radius * 0.86) continue;
          best = { x, z, type: p.type, at: [p.position.x, p.position.z], along: Math.abs(Math.cos(a)) > 0.5 ? 'x' : 'z' }; break;
        }
        if (best) stops.push(best);
      }
    },
    /** What there is to say at this stop; n (counting up, stop by stop) picks which remark about the whole island goes with it, every other time. */
    lines(stop, n = 0) {
      const night = kit.night.level > 0.5, snow = kit.snow.level > 0.6;
      const own = stop && ABOUT[stop.type] ? ABOUT[stop.type] : [], said = (l) => (typeof l === 'string' ? l : l.night ? (night ? l.night : null) : l.snow ? (snow ? l.snow : null) : null);
      const now = own.filter((l) => typeof l !== 'string').map(said).filter(Boolean), always = own.filter((l) => typeof l === 'string'), fits = WHOLE.filter(([f]) => f(count)), whole = n % 2 ? [] : [fits[(n / 2) % fits.length][1]];
      const r = n % (always.length || 1), all = [...now, ...always.slice(r), ...always.slice(0, r)]; // so two people don't open with the same thing
      return [...all.slice(0, 1), ...whole, ...all.slice(1)];
    },
    /** Somewhere for caller i to go next: a stop nobody else (taken) is at. After dark and in snow, people drift to the fire. */
    next(i, taken, from) {
      const free = stops.filter((s) => s !== from && !taken.some((q) => q && Math.hypot(q.x - s.x, q.z - s.z) < 1.2));
      if (!free.length) return from && stops.includes(from) ? from : null;
      const warm = kit.night.level > 0.5 || kit.snow.level > 0.6 ? free.filter((s) => s.type === 'fire' || s.type === 'bakery') : [];
      return warm.length && Math.random() < 0.5 ? warm[Math.floor(Math.random() * warm.length)] : free[Math.floor(Math.random() * free.length)];
    },
    /** The way there along the lanes: [[x, z], ...] world space. */
    route(a, b) {
      const lane = (v, o) => o + Math.round((v - o) / TILE) * TILE, inside = (x, z) => Math.hypot(x - isle.center.x, z - isle.center.z) < isle.radius * 0.93;
      // a stop is halfway along a tile's edge; its two corners are half a tile either side
      const corners = (s) => [-1, 1].map((k) => (s.along === 'x' ? [s.x + k * TILE / 2, s.z] : [s.x, s.z + k * TILE / 2])).map(([x, z]) => [lane(x, off[0]), lane(z, off[1])]).filter((c) => inside(...c));
      let best = null, len = 1e9;
      for (const c of corners(a)) for (const d of corners(b)) for (const m of [[c[0], d[1]], [d[0], c[1]]]) {
        if (!inside(...m)) continue;
        const l = Math.hypot(c[0] - a.x, c[1] - a.z) + Math.abs(c[0] - d[0]) + Math.abs(c[1] - d[1]) + Math.hypot(d[0] - b.x, d[1] - b.z);
        if (l < len) { len = l; best = [c, m, d, [b.x, b.z]]; }
      }
      return best;
    },
  };
  return api;
}
