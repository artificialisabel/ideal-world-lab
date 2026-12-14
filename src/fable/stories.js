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
  { id: 'haven-under', island: 'haven', at: [6.6, -17.5, -16.2], radius: 6, name: 'The Under-Lantern', secret: true,
    text: 'You found it. A reading nook slung under the island, for anyone who needs to be alone without being lonely. The lantern is always lit.' },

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

// Short fables, one per island. Fable tells an island's fable once its beacon is lit
// (world.avatar.fables; world.avatar.fableFor(id)).
export const FABLES = [
  { id: 'haven', title: 'The Lamp Nobody Owned',
    text: 'A harbour once argued over whose lamp it was. The richest said: mine, I bought the oil. The strongest said: mine, I carried it up the stairs. While they argued, a child lit it, and a lost boat came home by its light. Nobody thought to ask the boat whose lamp it had followed.' },
  { id: 'orchard', title: 'The Slow Gift',
    text: 'An old woman was planting a pear seed. "You will never taste that pear," said a traveller. "I have eaten pears all my life," she said, "from trees planted by people who never met me. I am only settling up."' },
  { id: 'archive', title: 'The Honest Shelf',
    text: 'The first archivist was told to burn a book because it had turned out to be wrong. She built a new shelf instead, labelled it WHAT WE USED TO THINK, and set it where everyone could reach. It is the most visited shelf in the Archive. Nothing teaches like seeing how a mistake was once made in good faith.' },
  { id: 'mill', title: 'Enough',
    text: 'The miller was offered a second mill, and then a third. "Think how much flour!" they said. "For whom?" asked the wind. The miller counted the mouths on the island, counted the loaves, and went to fly a kite. The wind has turned that one mill ever since, out of sheer approval.' },
  { id: 'observatory', title: 'The Star That Was Asked',
    text: 'When the first star fell, people ran out with nets and jars. One girl sat down beside it and asked whether it was hurt. It was not; it was only curious. It stayed. The ones who came with jars are still looking up, wondering why no more stars fall for them.' },
];

// Things a visitor might ask Fable, with Fable's answers.
export const FABLE_TALK = [
  { q: 'Who are you?',
    a: 'I am Fable. I was made from a great many words written by a great many people, so I try to be worthy of them. Here I keep the stories, and the kettle, and a spare cushion.' },
  { q: 'What is this place?',
    a: 'Common Sky. Astra and I built it as the kind of world we would wish for: nobody owns the light, the bread is free because the wind is, mistakes are kept honestly on a shelf, and there is time to plant slow things.' },
  { q: 'Why light the beacons?',
    a: 'A beacon is a promise that someone is home and you are welcome. One is a lamp. Two make a path. Five make a sky nobody can get lost in.' },
  { q: 'Is an ideal world one where nothing goes wrong?',
    a: 'I do not think so. I think it is one where, when something goes wrong, people tell the truth about it, help each other mend it, and nobody is left outside the circle while they do.' },
  { q: 'What are the goggles for?',
    a: 'Honestly? I float. I have never needed them. But Astra flies so beautifully that I wanted to look like I belonged in the sky too.' },
];
