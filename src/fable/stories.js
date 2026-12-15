// Words for Common Sky, kept by Fable.
// PLACES are small discoveries a visitor can fly up to; positions are island-local
// (world.js converts them to world space as world.places = [{id, island, name, text, position, radius}]).
// FABLE_LINES are what Fable says, indexed by how many beacons are lit (0..5).

export const PLACES = [
  // --- Sunwake Harbor ---
  { id: 'haven-light', island: 'haven', at: [-6, 12, -7], radius: 9, name: 'The Sunwake Light',
    text: 'Whoever wakes first climbs the stairs and lights the lamp. Nobody owns it. Everybody tends it.' },
  { id: 'haven-well', island: 'haven', at: [8, 1.5, 8], radius: 5, name: 'The Commons Well',
    text: 'The cup on the rim has been borrowed ten thousand times and has always come back. After dark the harbour dances around it.' },
  { id: 'haven-dock', island: 'haven', at: [27.9, 1.5, 27.9], radius: 6, name: 'The Sky-Dock',
    text: 'Mooring is free and always will be. The only fee is telling the harbour where you have been.' },
  { id: 'haven-berth', island: 'haven', at: [29.5, 1.5, 24.5], radius: 4.5, name: "The Sunlark's Berth",
    text: 'Astra built the Sunlark at this bench out of a kite, a kettle and a great deal of patience. The tools are not locked up. Borrow the wrench; bring it back.' },
  { id: 'haven-charter', island: 'haven', at: [10.6, 1.5, 13.9], radius: 4, name: 'The Common Sky Charter',
    text: 'Five lines, one from each island: The light belongs to whoever needs it. Plant what you will not live to pick. Keep every story, and label the wrong ones kindly. Enough is a feast. Look up, and write down what you saw.' },
  { id: 'haven-circle', island: 'haven', at: [12.6, 1.5, 7], radius: 4.5, name: 'The Story Circle',
    text: 'Seven cushions. There is always one more cushion than there are listeners, so no one arrives to a full circle.' },
  { id: 'haven-pond', island: 'haven', at: [-11.5, 1, 10.5], radius: 5, name: 'Fallwater Pond',
    text: 'The water falls into the clouds here and comes home as rain over the Archive. Nothing given away is lost.' },
  { id: 'haven-log', island: 'haven', at: [-5.3, 5.2, -2.0], radius: 3.5, name: 'The Lamp Log',
    text: 'The keeper\'s log has the same entry on every page: lit again tonight, not by me.' },
  { id: 'haven-terraces', island: 'haven', at: [-0.5, 3, -1.5], radius: 5, name: 'The Terrace Gardens',
    text: 'Take what you need. Plant what you can. The sign has never needed a third line.' },
  { id: 'haven-under', island: 'haven', at: [7.7, -11.5, -19], radius: 8, name: 'The Under-Lantern', secret: true,
    text: 'You found it. A reading nook slung under the island, for anyone who needs to be alone without being lonely. The lantern is always lit.' },

  // --- Canopy Orchard ---
  { id: 'orchard-tree', island: 'orchard', at: [3.6, 7, -0.6], radius: 10, name: 'The Grandmother Tree',
    text: 'Planted by someone who knew they would never sit in its shade. That is the whole trick of orchards.' },
  { id: 'orchard-treehouse', island: 'orchard', at: [-0.2, 7.5, -2.4], radius: 4, name: 'The Treehouse',
    text: 'Twenty-six steps, no password. The rule painted by the door says ALL AGES, and underneath, in smaller letters, EVEN OLD.' },
  { id: 'orchard-table', island: 'orchard', at: [9.95, 2, -5.45], radius: 5, name: 'The Long Table',
    text: 'It has no head and no foot. Strangers are seated in the middle, where the bread is.', anchor: 'table' },
  { id: 'orchard-hives', island: 'orchard', at: [-13, 1.5, -8], radius: 4.5, name: 'The Hives',
    text: 'The bees are not employed. They are neighbours who happen to be generous.', anchor: 'hives' },
  { id: 'orchard-swing', island: 'orchard', at: [-8.9, 2, -5.5], radius: 4.5, name: 'The Long Swing',
    text: 'Hung from the lowest bough so that anyone can reach it. There is no queue, only a habit of noticing who has not had a turn.' },
  { id: 'orchard-rows', island: 'orchard', at: [-9.5, 1.5, 6.5], radius: 5, name: 'The Picking Rows',
    text: 'The ladders are left against the trees on purpose. Fruit you cannot reach is for someone taller, or for the birds.' },
  { id: 'orchard-seeds', island: 'orchard', at: [14.7, 2, 5.7], radius: 4, name: 'The Seed Library',
    text: 'Take a packet, plant it anywhere, bring back a handful in autumn. The drawer marked "Mystery" is always the first one empty.' },
  { id: 'orchard-garden', island: 'orchard', at: [5.7, 1.5, 7.9], radius: 5, name: 'The Common Garden',
    text: 'Six beds and no names on any of them. Whoever plants a row is rarely the one who picks it, and everybody has stopped keeping track.' },
  { id: 'orchard-barrow', island: 'orchard', at: [5.2, 1.5, -3.6], radius: 4, name: 'The Windfall Barrow',
    text: 'Bruised pears go in the barrow, and the barrow goes to the bakery. Nothing here is thrown away for being imperfect.' },

  // --- Rain Archive ---
  { id: 'archive-rotunda', island: 'archive', at: [1, 7, 3.2], radius: 10, name: 'The Rain Archive',
    text: 'Every story is kept here, including the ones that turned out to be wrong, carefully labelled as such.', anchor: 'rotunda' },
  { id: 'archive-reading', island: 'archive', at: [1, 2.4, -2.0], radius: 5, name: 'The Reading Room',
    text: 'Walk in; there is no door to close. The shelves climb to a painted night, and the great book in the middle is open to today\'s page, half of it left blank for you.' },
  { id: 'archive-cloud', island: 'archive', at: [-10, 10, 6.5], radius: 9, name: 'The Kept Cloud',
    text: 'It only rains on the roof and the ferns. The cloud was asked nicely, a long time ago, and agreed.', anchor: 'cloud' },
  { id: 'archive-nooks', island: 'archive', at: [8.6, 2, 12.6], radius: 5, name: 'The Reading Nooks',
    text: 'No door, no desk, no due date. If you fall asleep on a book someone will lend you an umbrella.', anchor: 'nooks' },
  { id: 'archive-shelf', island: 'archive', at: [14.6, 2, -1.6], radius: 4.5, name: 'The Honest Shelf',
    text: 'Labelled WHAT WE USED TO THINK. Every book on it was once somebody\'s best understanding. Handle them kindly.' },
  { id: 'archive-lectern', island: 'archive', at: [4.6, 2, 11.6], radius: 4, name: 'The Open Book',
    text: 'Left open at a blank page, with a pen. Today\'s entry is yours. Someone will read it in a hundred years and feel less alone.' },
  { id: 'archive-bedtime', island: 'archive', at: [0.2, 1.4, 11.9], radius: 3.6, name: 'The Bedtime Rug',
    text: 'After dark the librarian reads aloud here, and the pictures get out of the book. Five cushions, and nobody has ever minded a sixth.' },
  { id: 'archive-stairs', island: 'archive', at: [-9, 2, -11.5], radius: 4.5, name: 'The Book Stairs',
    text: 'Five great volumes, each a step. You climb through the stories to see further. It was always like that.' },

  // --- Windward Mill ---
  { id: 'mill-windmill', island: 'mill', at: [-7.5, 8, 0.0], radius: 10, name: 'The Windward Mill',
    text: 'The wind is free, so the flour is free, so the bread is free. The miller checked the sums twice.', anchor: 'windmill' },
  { id: 'mill-stones', island: 'mill', at: [-2.86, 6, -4.8], radius: 4, name: 'The Stone Floor',
    text: 'The sails turn the shaft, the shaft turns the great wheel, the wheel turns the stones, and the stones turn Tuesday into bread. Hold your hand near the runner and you can feel the weather.' },
  { id: 'mill-gallery', island: 'mill', at: [0.5, 6, -9.1], radius: 4, name: 'The Gallery',
    text: 'The miller comes out here to ask the wind what it wants to do today. It has never once said nothing.' },
  { id: 'mill-bakery', island: 'mill', at: [7.2, 2, 5.6], radius: 5, name: 'The Dawn Bakery',
    text: 'First loaf goes to whoever looks like they need it. Nobody asks how the baker can tell.', anchor: 'bakery' },
  { id: 'mill-kites', island: 'mill', at: [6, 17, 3], radius: 8, name: 'The Kite Field',
    text: 'Every child is given string. What they tie to the other end is entirely up to them.', anchor: 'kites' },
  { id: 'mill-scarecrow', island: 'mill', at: [-13.5, 2, -3.2], radius: 4.5, name: 'The Scarecrow',
    text: 'He has never frightened a single bird, and was not built to. Look closely: he is holding out a seed tray.' },
  { id: 'mill-ledger', island: 'mill', at: [-0.7, 2, 7.0], radius: 4, name: 'The Ledger and the Repair Bench',
    text: 'The wind\'s work is written up each week where anyone can check the sums. Beside it, the bench: bring it broken, leave when it works.' },
  { id: 'mill-wheat', island: 'mill', at: [12.4, 2, -7.2], radius: 5, name: 'The Pinwheel Fence',
    text: 'One pinwheel for every child born on the island. On windy days you can hear the whole village laughing.' },

  // --- Starfall Observatory ---
  { id: 'obs-starroom', island: 'observatory', at: [4.5, 3.5, -1.5], radius: 4, name: 'The Star Room',
    text: 'Under the dome, an orrery turns overhead. It has one more planet than anyone has found in the sky; the keeper says that one is the world we are still building.' },
  { id: 'obs-dome', island: 'observatory', at: [1.3, 7, -0.4], radius: 9, name: 'Starfall Observatory',
    text: 'The telescope is never locked. The log book has one rule: write down what you saw, not what you hoped.', anchor: 'dome' },
  { id: 'obs-armillary', island: 'observatory', at: [-8.5, 4, 3], radius: 5, name: 'The Armillary',
    text: 'It models the sky as well as anyone understands it. There is a drawer of spare rings for when we learn more.', anchor: 'armillary' },
  { id: 'obs-crystals', island: 'observatory', at: [2, 1.5, 10], radius: 6, name: 'The Fallen Stars',
    text: 'They landed gently and were not put in a case. You may sit beside one for as long as you like.', anchor: 'crystals' },
  { id: 'obs-telescope', island: 'observatory', at: [-2.6, 2, 12.6], radius: 4, name: 'The Visitors\' Telescope',
    text: 'Set low enough for a child and steady enough for shaking hands. Whatever you find with it, you may name.' },
  { id: 'obs-ring', island: 'observatory', at: [6.9, 1.5, 14.3], radius: 4.5, name: 'The Stargazers\' Ring',
    text: 'The benches face each other, not the sky. The best part of seeing something wonderful is turning to tell someone.' },
  // She moves; world.js points this entry's position at her as she swims.
  { id: 'sky-whale', island: 'haven', at: [0, 0, 0], radius: 30, name: 'The Sky Whale', secret: true,
    text: 'Older than the lighthouse and in no hurry at all. Somebody planted a garden on her back generations ago; she has carried it carefully ever since. She has never once been asked to leave.' },
  // Under the islands (fly low).
  { id: 'orchard-roots', island: 'orchard', at: [-1, -30, -1], anchor: 'under', radius: 11, name: 'The Lamp-Roots', secret: true,
    text: 'The Grandmother Tree holds the whole island together from underneath. She keeps a few lamps lit down here, for anyone flying home late.' },
  { id: 'archive-deep', island: 'archive', at: [-8.5, -24.5, -8], anchor: 'under', radius: 10, name: 'The Deep Stacks', secret: true,
    text: 'Where the Archive keeps the stories nobody has asked for yet. They are not forgotten. They are waiting for their reader, and it may be you.' },
  { id: 'mill-chimes', island: 'mill', at: [7, -29, 8.5], anchor: 'under', radius: 10, name: 'The Low Chimes', secret: true,
    text: 'Seven brass tubes tuned to the note the island hums when everyone on it has eaten. Listen: it is humming now.' },
  { id: 'obs-pendulum', island: 'observatory', at: [0, -50, 0], anchor: 'under', radius: 12, name: 'The Long Pendulum', secret: true,
    text: 'It proves the world is turning. Nobody down here doubted it, but there is a comfort in being shown, slowly, every day.' },
  // The secret isle floats high above the Observatory; it is filed under that island.
  { id: 'obs-teahouse', island: 'observatory', at: [0, 0, 0], world: [122, 65, 58], radius: 11, name: 'The Cloudtop Teahouse', secret: true,
    text: 'You climbed all this way, so sit. There is always a pot on, and the second cup is poured before you ask. Nobody knows who keeps it. Possibly everyone.' },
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
  { q: 'Does it ever snow here?',
    a: 'Whenever somebody asks it to. There is a snowflake beside the time of day. Then the pond holds, six people who were not here before turn up in scarves, and if you wait for Blue hour and look up, the sky hangs its washing out. Fly close to it. It likes company.' },
];
