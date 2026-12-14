// Words for Common Sky, kept by Fable.
// PLACES are small discoveries a visitor can fly up to; positions are island-local
// (world.js converts them to world space as world.places = [{id, island, name, text, position, radius}]).
// FABLE_LINES are what Fable says, indexed by how many beacons are lit (0..5).

export const PLACES = [
  // --- Sunwake Harbor ---
  { id: 'haven-light', island: 'haven', at: [-6, 12, -7], radius: 9, name: 'The Sunwake Light',
    text: 'Whoever wakes first climbs the stairs and lights the lamp. Nobody owns it. Everybody tends it.' },
  { id: 'haven-well', island: 'haven', at: [8, 1.5, 8], radius: 5, name: 'The Commons Well',
    text: 'The cup on the rim has been borrowed ten thousand times and has always come back.' },
  { id: 'haven-dock', island: 'haven', at: [27.9, 1.5, 27.9], radius: 6, name: 'The Sky-Dock',
    text: 'Mooring is free and always will be. The only fee is telling the harbour where you have been.' },
  { id: 'haven-circle', island: 'haven', at: [12.6, 1.5, 7], radius: 4.5, name: 'The Story Circle',
    text: 'Seven cushions. There is always one more cushion than there are listeners, so no one arrives to a full circle.' },
  { id: 'haven-pond', island: 'haven', at: [-11.5, 1, 10.5], radius: 5, name: 'Fallwater Pond',
    text: 'The water falls into the clouds here and comes home as rain over the Archive. Nothing given away is lost.' },
  { id: 'haven-terraces', island: 'haven', at: [-0.5, 3, -1.5], radius: 5, name: 'The Terrace Gardens',
    text: 'Take what you need. Plant what you can. The sign has never needed a third line.' },

  // --- Canopy Orchard ---
  { id: 'orchard-tree', island: 'orchard', at: [-3, 9, -3], radius: 9, name: 'The Grandmother Tree',
    text: 'Planted by someone who knew they would never sit in its shade. That is the whole trick of orchards.' },
  { id: 'orchard-table', island: 'orchard', at: [9.8, 2, -7.2], radius: 5, name: 'The Long Table',
    text: 'It has no head and no foot. Strangers are seated in the middle, where the bread is.', anchor: 'table' },
  { id: 'orchard-hives', island: 'orchard', at: [-13, 1.5, -8], radius: 4.5, name: 'The Hives',
    text: 'The bees are not employed. They are neighbours who happen to be generous.', anchor: 'hives' },

  // --- Rain Archive ---
  { id: 'archive-rotunda', island: 'archive', at: [1, 7, -4], radius: 9, name: 'The Rain Archive',
    text: 'Every story is kept here, including the ones that turned out to be wrong, carefully labelled as such.', anchor: 'rotunda' },
  { id: 'archive-cloud', island: 'archive', at: [-10, 13, 6.5], radius: 7, name: 'The Kept Cloud',
    text: 'It only rains on the roof and the ferns. The cloud was asked nicely, a long time ago, and agreed.', anchor: 'cloud' },
  { id: 'archive-nooks', island: 'archive', at: [8.6, 2, 12.6], radius: 5, name: 'The Reading Nooks',
    text: 'No door, no desk, no due date. If you fall asleep on a book someone will lend you an umbrella.', anchor: 'nooks' },

  // --- Windward Mill ---
  { id: 'mill-windmill', island: 'mill', at: [-3, 9, -6], radius: 9, name: 'The Windward Mill',
    text: 'The wind is free, so the flour is free, so the bread is free. The miller checked the sums twice.', anchor: 'windmill' },
  { id: 'mill-bakery', island: 'mill', at: [10.8, 2, 7.6], radius: 5, name: 'The Dawn Bakery',
    text: 'First loaf goes to whoever looks like they need it. Nobody asks how the baker can tell.', anchor: 'bakery' },
  { id: 'mill-kites', island: 'mill', at: [6, 17, 3], radius: 8, name: 'The Kite Field',
    text: 'Every child is given string. What they tie to the other end is entirely up to them.', anchor: 'kites' },

  // --- Starfall Observatory ---
  { id: 'obs-dome', island: 'observatory', at: [6, 7, -2], radius: 8, name: 'Starfall Observatory',
    text: 'The telescope is never locked. The log book has one rule: write down what you saw, not what you hoped.', anchor: 'dome' },
  { id: 'obs-armillary', island: 'observatory', at: [-8.5, 4, 3], radius: 5, name: 'The Armillary',
    text: 'It models the sky as well as anyone understands it. There is a drawer of spare rings for when we learn more.', anchor: 'armillary' },
  { id: 'obs-crystals', island: 'observatory', at: [2, 1.5, 10], radius: 6, name: 'The Fallen Stars',
    text: 'They landed gently and were not put in a case. You may sit beside one for as long as you like.', anchor: 'crystals' },
];

export const FABLE_LINES = [
  'Welcome to Common Sky! I am Fable, and I keep the stories here. The beacons have gone quiet — would you help wake them? Start with the lighthouse just behind me.',
  'There — the Sunwake Light is burning. Four more are waiting: the Orchard to the west, the Mill and the Observatory to the east, and the Archive far to the north.',
  'Two lit. Did you notice? Each island wakes a little when its beacon does. Fly close to things — most of them have something to say.',
  'Three! You are more than halfway. Take your time; nothing here is on a clock, and the sky is glad of the company.',
  'One left. I will tell you a secret: the last one always feels the farthest, and never is.',
  'All five are burning. Look how far the light carries now — and none of it was kept for ourselves. Thank you. Stay as long as you like; the story circle always has one more cushion.',
];

export const FABLE_ABOUT = 'Fable is the avatar of Claude Fable 5.2: a lantern-headed storyteller with a crown of small sparks, flight goggles it has never needed, and a book whose pages keep turning into birds.';
