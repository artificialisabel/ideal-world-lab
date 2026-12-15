// Who lives on Common Sky, where they stand, and what they say when you stop beside them.
// Each entry: [island, x, z, {who, say: [...], seat, child, hat, y (override ground), look: [x, z] (what they face),
//   night: {dance | play | tells | hear | sup | gaze, via, say, lift (seat height), face} (where they spend the evening: the way
//   there after dark, and what they say when they arrive; {n} in a line is the number of meteors so far),
//   walk: [[x, z], ...] (a stroll, there and back), greeter: 1 (waits by the jetty; x and z are then sideways and inland of its head)}]
// A line is a string, or {dark: '...'} / {lit: '...'} for before / after that island's beacon is burning,
// or {clear: '...'} for when there is no snow, or {night: '...'} for after dark only, or {after: '...'} for the morning after a night the visitor was here for.
// Keep lines under about 95 characters so they fit the speech bubble.

export const FOLK = [
  // --- Sunwake Harbor ---
  ['haven', 'cushion', 1, { who: 'Pim', seat: 1, child: 1, say: ['Shh. It\'s the bit with the lamp.', 'I\'ve heard this one nine times. The boat always makes it.'] }],
  ['haven', 'cushion', 3, { who: 'Oto', seat: 1, child: 1, say: ['That cushion is yours. We count them every morning.', 'When I grow up I\'m going to be a lighthouse.'] }],
  ['haven', 'cushion', 4, { who: 'Marisol', seat: 1, say: ['I came for one story. That was in spring.', 'Ask Fable about the goggles.'] }],
  ['haven', 19.6, 11.6, { who: 'Bertil, ropes', night: { play: 'drum', via: [[13.7, 12.3], [12.3, 11.8], [5.1, 11.2]], say: ['Two turns and a hitch. Same as knots. Everything\'s the same as knots.'] }, look: [12, 9], hat: 1, say: [{ after: 'Drummed a hole in my good bucket lid last night. Worth it.' }, 'Two turns round the post and a hitch. The sky does the rest.', { dark: 'Dark lamp up there. Somebody ought to see to that. Somebody with wings.' }, { lit: 'I can see to tie knots at midnight now. Much obliged.' }] }],
  ['haven', 21.6, 6.5, { who: 'Ines, net mender', night: { dance: 1, via: [[21.4, 5.1], [14.7, 5.6], [11.3, 8.4], [10.8, 7.5]], say: ['My knees are telling me about it. I\'m not listening.'] }, look: [12, 7], say: [{ after: 'My knees have sent me a letter of complaint.' }, 'We catch mostly hats. We give them back on Thursdays.', 'This net is older than me. Not one original knot left in it.'] }],
  ['haven', 5.4, 21.7, { who: 'Old Corvin', night: { play: 'squeezebox', via: [[4.1, 20.9], [3.6, 18.5], [5.1, 15.6], [4.1, 10.6], [3.6, 9.4]], say: ['I only know four tunes. Nobody\'s noticed yet.', 'The whale likes this one. Watch, she\'ll slow down.'] }, look: [8, 12], hat: 1, say: [{ after: 'She stayed till the last tune, the whale. She doesn\'t do that for everybody.' }, 'I flew the first mail here. Took me a week. I stopped a lot.', 'The whale goes by every little while. Never early, never late.'] }],
  ['haven', 17.4, 14.4, { who: 'Tove', night: { dance: 1, via: [[16.1, 13.2], [12.3, 11.8], [10.4, 10.4]], say: ['She made the late ferry! She\'s dancing! I was only four hours early.'] }, look: [26, 26], say: ['I\'m waiting for my sister on the ferry. I always come too early, on purpose.', 'You can ring the bell. That\'s what it\'s for.', 'The dog\'s called Ballast. He takes the ferry. Nobody\'s ever seen him pay.'] }],
  ['haven', -9.9, 1.4, { who: 'Hanneke, gardener', night: { dance: 1, via: [[-0.7, 1.2], [0.3, 0.8], [2.7, 1.7], [4.6, 4.1], [5.1, 6.0]], say: ['The slugs are at the lettuces and I\'m at the dance. Fair\'s fair.'] }, hat: 1, look: [0, 6], say: ['Slugs had the lettuces. Well. Slugs have to eat.', 'The top terrace gets the sun first. That\'s where I have my tea.'] }],
  ['haven', -8.5, 12.3, { who: 'Quiet Yusuf', seat: 1, look: [-11.5, 10.5], say: ['...', 'Good pond, this.', 'You don\'t have to say anything. I find that\'s the best part.'] }],
  ['haven', 15.3, -8.6, { who: 'Lotte', night: { dance: 1, via: [[14.7, -3.1], [11.3, 3.2], [9.4, 5.1]], say: ['I\'m allowed up until the moon goes behind the lighthouse!'] }, child: 1, look: [17, -10], say: ['The grey sheep is called Biscuit. The others are called Other Biscuit.', 'I counted them and got a different number. They keep moving.'] }],
  ['haven', 6.5, 9.4, { who: 'Amara', night: { dance: 1, via: [[6.0, 10.4]], say: ['There\'s always room in a ring. That\'s what makes it a ring.', 'You don\'t need to know the steps. Joost doesn\'t, and he\'s playing.'] }, look: [8, 8], say: [{ after: 'My feet still think it\'s last night.' }, 'Best water on five islands. Don\'t tell the Mill I said so.', 'The cup goes back on the rim. That\'s the only rule we\'ve got.'] }],
  ['haven', 4.7, 6.9, { who: 'Joost', night: { play: 'fiddle', via: [], say: ['It\'s tomorrow! I knew it\'d come.', 'You can hum if you like. It helps me find the note.'] }, seat: 1, look: [8, 8], say: [{ after: 'I\'ve lost the tune again. It\'ll be back this evening, it always is.' }, 'I\'m not lost. I\'m early for tomorrow.', 'Sit. The well isn\'t going anywhere.'] }],
  // --- Canopy Orchard ---
  ['orchard', 13.0, -5.3, { who: 'Nadia, cook', night: { sup: 1, lift: 0.56, face: [10.9, -7.87], via: [[13.6, -9.0], [11.7, -10.4], [9.9, -9.6], [10.3, -8.85]], say: ['Sit, sit. Nobody asks who brought what.', 'Seconds is just firsts again. Pass your bowl.'] }, look: [9.8, -7.2], say: [{ after: 'Somebody did all the washing up and won\'t say who. The plates were licked. I have a theory.' }, 'There\'s a place laid. There\'s always a place laid.', 'It\'s pear soup. It was going to be something else.'] }],
  ['orchard', 14.2, 4.0, { who: 'Wren', night: { sup: 1, lift: 0.56, face: [11.85, -8.45], via: [[15.0, 1.6], [16.5, -2.7], [15.0, -6.1], [14.1, -8.5], [11.7, -10.4], [11.1, -10.1], [11.58, -9.63]], say: ['I ate a cabbage I grew myself. It took me all spring and four minutes.'] }, child: 1, look: [12.6, 5.4], say: ['I took a Mystery packet. It might be a tree. It might be a cabbage.', 'You can have one too. You have to bring some back, though. In autumn.'] }],
  ['orchard', 6.9, -9.1, { who: 'Ilse', night: { sup: 1, lift: 0.56, face: [7.75, -5.95], via: [[6.8, -7.6], [7.15, -6.93]], say: ['I\'ve saved you the crust end. It\'s the best end.'] }, look: [9.8, -7.2], child: 1, say: ['I\'m sitting in the middle because that\'s where the bread is.', 'Do you like crusts? I\'ll swap you.'] }],
  ['orchard', 11.2, -10.2, { who: 'Teodor', night: { sup: 1, lift: 0.56, face: [9.12, -6.78], via: [[8.3, -8.6], [8.7, -7.86]], say: ['There\'s a place across from me with nobody in it. It\'s yours.', 'We agreed about the recipe tonight. It was very quiet.'] }, look: [9.8, -7.2], hat: 1, say: [{ after: 'There\'s leftovers. There\'s always leftovers. Take some on your plane.' }, 'We argued about the recipe for an hour. Then we ate both.', { dark: 'It gets dark early under the big tree. We could do with the lantern on the knoll.' }, { lit: 'Have you seen the fireflies since the lamp came on? Go and stand under the tree.' }, 'Ballast gets a crust. Ballast always gets a crust. He has a system.'] }],
  ['orchard', -11.4, -6.8, { who: 'Bea, beekeeper', look: [-13, -8], hat: 1, say: ['Move slowly and hum. Any tune. They aren\'t fussy.', 'They\'ve found the new garden beds already. I never told them.'] }],
  ['orchard', -9.5, 6.5, { who: 'Casimir, picker', night: { sup: 1, lift: 0.56, face: [7.75, -5.95], via: [[1.6, 2.1], [8.7, -4.3], [8.36, -4.97]], say: ['Last pear of the day always goes to whoever came furthest. That\'s you, I think.'] }, hat: 1, say: ['I only pick what comes away in the hand. The rest isn\'t ready.', 'Leave the top ones. The birds were promised.'] }],
  ['orchard', 3.5, 4.8, { who: 'Juno', night: { sup: 1, lift: 0.56, face: [10.48, -7.62], via: [[11.6, -6.2], [11.25, -6.75]], say: ['We\'re doing best-bits. Mine was you turning up.'] }, child: 1, look: [3.2, 9.8], say: ['Nobody owns the beds. I checked. I asked everyone.', 'If you plant something I\'ll water it. I\'m very good at watering.'] }],
  ['orchard', 0.3, -1.6, { who: 'Fig', y: 6.28, child: 1, look: [20, 16], say: ['You can see the whole sky from up here.', 'The rope ladder is faster but the stairs have better creaks.'] }],
  // --- Rain Archive ---
  ['archive', 6.1, 16.6, { who: 'Henrike', seat: 1, look: [5.2, 16.2], say: ['Page four hundred. No idea who the murderer is. Don\'t you dare.', 'I fell asleep here once and woke up under three blankets.'] }],
  ['archive', -4.3, 14.0, { who: 'Dov', night: { hear: 1, via: [[-6.2, 14.5], [-6.2, 11.1], [-4.2, 9.7], [-0.95, 10.0]], say: ['I\'m only here to mind the children.'] }, seat: 1, look: [-5.2, 13.6], say: [{ after: 'I only stayed to mind the children. How does the snail one end, though?' }, 'This one is about a man who builds a boat. So far, no boat.', 'I like the sound the rain makes when it isn\'t on me.'] }],
  ['archive', 16.4, 3.9, { who: 'Mina', night: { hear: 1, via: [[5.8, 8.2], [3.3, 11.3]], say: ['I\'m drawing it as she goes. Don\'t jog me.'] }, seat: 1, look: [17.2, 3.2], child: 1, say: ['It\'s got no pictures so I\'m drawing them in. They said I could.', 'This is you. You\'re the one with the big round head.'] }],
  ['archive', -1.2, 2.3, { who: 'Sefa, librarian', night: { tells: 1, via: [[-1.8, 3.0], [1.8, 9.2]], say: ['Shh. It\'s nearly time for the story.'] }, look: [1, 12], say: [{ after: 'Pip was carried home in the end. Pip says Pip walked.' }, 'Go on in. Wipe your feet or don\'t, it\'s a library, not a museum.', 'You can borrow anything here. Bring it back changed, if you can.', { dark: 'We\'ve been reading by candle since the beacon went out. Hard on the eyes.' }, 'Dogs are welcome. Ballast has his own reader\'s card.'] }],
  ['archive', 3.2, -6.0, { who: 'Anselm', seat: 1, look: [1, -4], say: ['The great book turns its own page at night. I\'ve never managed to catch it.', 'Read the right-hand page. The left one is only for confidence.'] }],
  ['archive', -4.6, 8.3, { who: 'Noor', night: { hear: 1, via: [[-1.8, 11.1], [-0.57, 11.1]], say: ['She does all the voices. Even the mushroom.'] }, child: 1, look: [-10, 6.5], say: ['That cloud lives here. Its name is Gerald.', 'If you stand right underneath it stops. It\'s being polite.'] }],
  ['archive', 12.6, -1.2, { who: 'Professor Adeyemi', look: [14.6, -1.6], say: ['Three of these are mine. I was so sure.', 'Being wrong in writing is a service. Someone gets to start further along.'] }],
  // --- Windward Mill ---
  ['mill', 8.6, 5.6, { who: 'Rosalind, baker', look: [2, 3], hat: 1, say: ['Mind, it\'s hot. Take the one at the end, it came out smiling.', 'Up at four. The dough doesn\'t care what day it is, and neither do I.'] }],
  ['mill', 0.9, 9.3, { who: 'Emeka, ledger', hat: 1, look: [1.9, 9.1], say: ['Eleven sacks in, eleven sacks out. I like a week like that.', 'Bring it broken. I won\'t ask how.'] }],
  ['mill', 6.4, 1.3, { who: 'Kit', child: 1, look: [6, 30], say: [{ after: 'One lamp got away in the night. I hope somebody\'s using it.' }, { night: 'I put a lamp on it so it can see where it\'s going.' }, 'My kite has been up since breakfast. I had to have lunch standing here.', 'It pulls like a dog that\'s seen another dog.'] }],
  ['mill', -15.3, 7.9, { who: 'Solveig', child: 1, look: [-15, 30], say: [{ night: 'From the Harbor they look like new stars. Somebody\'s probably naming mine.' }, 'I tied a letter to the tail. It\'s for whoever.', 'Mine\'s the teal one. It\'s the best one. That\'s not bragging, look at it.'] }],
  ['mill', 16.4, 2.8, { who: 'Abel', child: 1, look: [16, 30], say: [{ night: 'It\'s past bedtime but the kite isn\'t tired, so.' }, 'If I let go it\'ll visit the Observatory. I\'m thinking about it.', 'Can your plane do a loop? Can you do it now?'] }],
  ['mill', -2.6, 17.5, { who: 'Yuki', child: 1, look: [-3, 40], say: [{ after: 'We wound all the lanterns in. It took till breakfast.' }, { night: 'Eight lamps on one string. If you let some out, the top one gets to the moon.' }, 'Longest string on the island. I joined four together.', 'You have to let some out to make it go higher. Nobody believes me.'] }],
  ['mill', -4.26, -5.5, { who: 'Halvard, miller', look: [-8, 2], say: ['Hear that? That\'s her turning easy. When she groans, I oil her.', 'Wind\'s free, so the flour\'s free. I did the sums twice.', { dark: 'I grind by feel with the beacon out. It\'s fine. It\'s mostly fine.' }] }],
  ['mill', -0.1, -9.0, { who: 'Nell, apprentice', look: [4, -14], child: 1, say: ['I\'m meant to be sweeping. I\'m watching the weather. It counts.', 'Duck when the sails go by. You don\'t need to. Everyone does.'] }],
  ['mill', -5.2, 1.6, { who: 'Osric', look: [-14, 8], say: ['Stairs are round the side. Seventeen of them. I counted on the way down.', 'She was dark inside for years. Then somebody thought to prop the door.', 'Did that dog come with you? No? He never does.'] }],
  ['mill', 7.6, -3.4, { who: 'Petra', hat: 1, look: [12.4, -7.2], say: ['Another fortnight and it\'s ready. I said that a fortnight ago.', 'The red pinwheel squeaks. We all agreed to leave it.'] }],
  // --- Starfall Observatory ---
  ['observatory', -3.5, 12.0, { who: 'Ravi', night: { gaze: 1, lift: 0.02, face: [5.5, 14.6], via: [[-3.4, 13.8], [3.0, 14.3], [3.7, 13.95]], say: ['That\'s {n} so far. Grandmother\'s still up there, in the same place.', 'Don\'t look where the last one was. Look where you like.'] }, look: [-2.6, 12.6], say: ['Have a look. If it\'s blurry, that\'s a cloud. If it\'s a whale, wave.', 'I named one after my grandmother. She says it\'s too bright.'] }],
  ['observatory', 6.6, 13.1, { who: 'Elke', seat: 1, look: [5.5, 14.6], say: [{ after: '{n} last night. I\'ve scratched it on the bench so nobody can argue.' }, { night: '{n}. Lie back, you see more with your whole face.' }, 'We take turns pointing.', { dark: 'It\'s a good dark tonight. But I do miss our lamp.' }, { lit: 'I thought the beacon would drown out the stars. It didn\'t. There\'s room.' }] }],
  ['observatory', 4.2, 15.8, { who: 'Bo', seat: 1, child: 1, look: [5.5, 14.6], say: [{ after: 'I\'m not tired. I\'m just looking at the grass for a bit.' }, { night: 'Elke says {n}. I say {n} and a half. One was only little.' }, 'I saw one fall! I saw it first! Elke saw it second.', 'How far up does up go?'] }],
  ['observatory', -6.0, 5.4, { who: 'Ishaan, instruments', night: { gaze: 1, lift: 0.02, face: [5.5, 14.6], via: [[-1.5, 8.1], [0.9, 8.6], [1.8, 10.0], [2.8, 13.4], [4.0, 16.4], [5.67, 16.5]], say: ['I make it {n}. I left the instruments inside. You don\'t need them for this.'] }, look: [-8.5, 3], say: ['That ring is wrong by a hair. I know which hair. I\'m getting to it.', 'There\'s a spare in the drawer for the next thing we find out.'] }],
  ['observatory', 6.6, -4.0, { who: 'The Keeper', hat: 1, look: [6.9, -5.0], say: ['Write down what you saw. Not what you hoped. They\'re both good, but separately.', 'The cat has the chair. I\'ve stopped asking.'] }],
  ['observatory', 0.3, 8.7, { who: 'Suda', night: { gaze: 1, lift: 0.02, face: [5.5, 14.6], via: [[4.85, 12.8]], say: ['{n}! That\'s {n}! Did you see it?', 'In the morning I\'ll go and find where they landed, and put my hands near them.'] }, child: 1, look: [-1, 10], say: [{ after: 'I found one! It was in the ferns. It\'s still warm on one side.' }, 'This one\'s still warm. You can put your hands near it.', 'It hums if you hum first.'] }],
  // --- Cloudtop Teahouse: the host, and a guest who got there before you ---
  ['teahouse', -0.3, -2.3, { who: 'The Host', y: 0.62, look: [1.2, 6], say: ['You found the stairs that aren\'t there. Well done.', 'It\'s just come to the boil.'] }],
  ['teahouse', 2.6, -0.4, { who: 'A Guest', y: 0.62, seat: 1, hat: 1, look: [1.2, -1.4], say: ['I only stopped to ask directions.', 'Third cup. I\'ll go after this one.', 'The dog was here when I got here.'] }],

  // --- Waiting by each jetty, to wave in whoever steps ashore ---
  ['haven', 2.0, 3.4, { who: 'Dorrit, harbour', greeter: 1, say: [{ after: 'Morning! You look like somebody who\'s been dancing.' }, { night: 'You\'re just in time. They\'re dancing round the well, and nobody minds what your feet do.' }, 'Welcome to Sunwake Harbor! Mooring\'s free. Story circle\'s straight on, past the well.', 'Off again? Ring the bell if you\'d rather ride than fly.'] }],
  ['orchard', 1.9, 3.6, { who: 'Mateus, orchard', greeter: 1, hat: 1, say: [{ after: 'Morning! Your place is still laid. It\'s just breakfast now.' }, { night: 'Good evening! Supper\'s on, under the yellow canopy. Your place is laid.' }, 'Welcome to the Orchard! Seeds on the left, lunch on the right. Take what you need.', 'The garden beds are by the beacon. Plant anything. We like surprises.'] }],
  ['archive', 2.0, 4.2, { who: 'Liesl, archive', greeter: 1, say: [{ after: 'Good morning! Mind the rug, somebody may still be asleep on it.' }, { night: 'Good evening! Storytime\'s on the rug, just up the path. Walk softly.' }, { clear: 'Welcome to the Archive! It\'s only raining on the one side.' }, 'Up the steps and in. The big book\'s open.'] }],
  ['mill', -2.0, 3.9, { who: 'Gudrun, mill', greeter: 1, say: [{ after: 'Morning! Eleven lanterns in, eleven lanterns out. Well, ten.' }, { night: 'Evening! Mind the strings. The children have hung their lanterns on the wind.' }, 'Welcome to the Mill! Hold on to your hat. Or don\'t, we\'ll find you another.', 'Bakery\'s across the green. Follow your nose.'] }],
  ['observatory', -2.0, 3.9, { who: 'Farida, stars', greeter: 1, say: [{ after: 'Good morning! They\'ve stopped falling. We swept.' }, { night: 'You\'ve picked a good night. They\'re falling, and there\'s room in the ring by the south lawn.' }, 'Welcome to Starfall! Mind the meteorites, they were here first.', 'The door\'s open and the stars are on.'] }],

  // --- People out for a walk ---
  ['haven', 13.7, 5.1, { who: 'Greta', night: { dance: 1, via: [[10.8, 6.5]], say: ['Three times round the well. Doctor\'s orders.'] }, walk: [[13.7, 5.1], [11.8, 12.3], [16.1, 11.3], [17.6, 10.4], [20.4, 8.4]], say: ['Three times round the green before lunch. Doctor\'s orders. I\'m the doctor.', { clear: 'Lovely day for it. It\'s nearly always a lovely day for it.' }] }],
  ['haven', -3.1, 9.9, { who: 'Emil', night: { dance: 1, via: [[5.1, 9.4]], say: ['I put the loaf down somewhere and now everybody\'s eating it. Good.'] }, hat: 1, walk: [[-3.1, 9.9], [3.2, 12.8], [0.8, 13.7], [-0.2, 16.6], [1.7, 17.6], [5.1, 19.0]], say: ['I\'m taking this loaf to Joost. He thinks he\'s early for tomorrow.', 'I know a shortcut. It\'s longer, but there\'s a cat.'] }],
  ['orchard', 7.8, 1.1, { who: 'Paloma', night: { sup: 1, lift: 0.56, face: [11.85, -8.45], via: [[9.3, -3.7], [12.75, -6.85], [12.45, -7.47]], say: ['I\'ve said good night to all forty-one. Now I can eat.'] }, hat: 1, walk: [[7.8, 1.1], [3.5, 3.5], [1.1, 4.5], [-0.8, 6.4]], say: ['Forty-one trees. I say good morning to all of them.', 'That one\'s sulking. Pruned too hard. I\'ve apologised.'] }],
  ['archive', 8.2, 8.2, { who: 'Tomasz, returns', night: { hear: 1, via: [[4.1, 10.2]], say: ['I should be shelving. I\'ll shelve tomorrow.'] }, walk: [[8.2, 8.2], [1.4, 11.0], [-2.3, 11.1], [-3.8, 9.7], [-5.7, 10.6], [-8.1, 13.0]], say: ['Nothing\'s overdue. I only walk them home.', 'Cookery goes next to Poetry. It just works out better.'] }],
  ['mill', 3.1, 4.6, { who: 'Anouk, deliveries', walk: [[3.1, 4.6], [0.7, 4.6], [-2.2, 9.4], [-7.9, 7.9]], say: ['Two for the beacon keeper, one for me. Delivery fee.', 'If it\'s still warm when it gets there, I win.'] }],
  ['observatory', -8.2, 8.1, { who: 'Leopold', night: { gaze: 1, lift: 0.02, face: [5.5, 14.6], via: [[-3.4, 9.0], [-2.0, 8.1], [-0.1, 8.1], [5.6, 12.6], [7.6, 14.0], [7.3, 15.4]], say: ['{n} on the night watch. It\'s finally something to report.'] }, hat: 1, walk: [[-8.2, 8.1], [-3.0, 9.5], [1.4, 9.0], [1.8, 10.0], [2.3, 12.4]], say: [{ after: 'Night watch report: {n}. My longest report ever.' }, 'I walk backwards at night. You see more.', 'Night watch. Nothing to report. That\'s the report.', 'I logged the dog arriving at nine. At nine he was also at the harbour.'] }],
  // (added later, so they go last: everybody's looks are dealt out in this order)
  ['archive', -6.4, -8.6, { who: 'Bram', night: { hear: 1, via: [[-6.6, -4.7], [-6.6, 0.6], [-2.3, 5.8], [0.2, 10.4], [1.23, 12.19]], say: ['I\'m not sleepy. I\'m just resting my eyes at it.'] }, child: 1, look: [-9, -11.5], say: ['I\'m on the third book. Not reading it. Standing on it.', 'From the top one you can see the roof of the school.'] }],
  ['archive', 10.0, 6.0, { who: 'Pip', night: { hear: 1, via: [[6.3, 8.2], [3.0, 10.6], [2.5, 12.0]], say: ['I know how it ends and I\'m not telling you.'] }, child: 1, look: [14, 4], say: [{ after: 'I was awake for ALL of it.' }, 'I\'m looking for a book about me. I\'ll know it when I see it.', 'Somebody wrote PLEASE in this one, and somebody else wrote OF COURSE.'] }],
  // --- Out on the Harbor pond, whenever it holds (skate: [radius of their ring, starting angle, speed]) ---
  ['haven', 0, 0, { who: 'Aila', hat: 0, skate: [2.95, 0.4, 1.5], say: ['I practise all summer in my socks. It\'s nearly the same.', 'Bend your knees and look where you want to be. That\'s all of skating.', 'The middle\'s free. I like to see what people write on it.'] }],
  ['haven', 0, 0, { who: 'Nils', child: 1, skate: [2.75, 2.5, 1.4], say: ['I can do forwards. Stopping is next week.', 'Watch! Watch! Were you watching?', 'If you fall down you get to look at the fish.'] }],
  ['haven', 0, 0, { who: 'Odile', skate: [3.0, 4.5, 1.5], say: ['Same way round as the dancing. Otherwise we\'d all come undone.', 'I fell in love on this pond. Then I fell over. It was that order.'] }],
];

// Small kindnesses: somebody has something for somebody else, usually on another island. Stop beside them and,
// if your hands are free, they hand it over; stop beside the other person to deliver it. No clock, no reward
// beyond the obvious one. `from` and `to` are folk ids (island + first name).
export const ERRANDS = [
  { id: 'loaf', item: 'loaf', label: 'a warm loaf', from: 'mill-rosalind', to: 'observatory-the-keeper',
    ask: 'Going up to Starfall? This one\'s for the Keeper. It\'s best warm.',
    give: 'From Rosalind? She thinks I forget to eat. ...She\'s right.', back: 'All of it? The crust as well? Good.' },
  { id: 'hat', item: 'hat', label: 'somebody\'s hat', from: 'haven-ines', to: 'mill-abel',
    ask: 'This came up in the net. Name inside says Abel, Windward Mill. Going that way?',
    give: 'MY HAT! It went over the edge! Did you dive for it?', back: 'Back on his head? Lovely. I\'ve already caught another.' },
  { id: 'chapter', item: 'book', label: 'the last chapter', from: 'archive-sefa', to: 'haven-marisol',
    ask: 'Marisol went home without her ending. Could you drop it at the story circle?',
    give: 'The last chapter! Don\'t tell me how it ends. Thank you. Don\'t tell me.', back: 'She\'ll be up all night with it. That\'s what it\'s for.' },
  { id: 'honey', item: 'honey', label: 'a jar of honey', from: 'orchard-bea', to: 'observatory-elke',
    ask: 'First jar of the year. Elke up at Starfall has a cough. Would you?',
    give: 'Bea heard about my cough? I only ever mentioned it to the bees.', back: 'Better already? That\'ll be the honey. Or the visit.' },
  { id: 'letter', item: 'letter', label: 'a letter about a whale', from: 'mill-solveig', to: 'haven-old-corvin',
    ask: 'This is for the oldest pilot in the harbour. It\'s a question about the whale.',
    give: 'A real letter. Tell Solveig: yes, twice, and the second time she winked.', back: 'She WINKED? I knew it. I KNEW it.' },
  { id: 'star', item: 'star', label: 'a piece of star', from: 'observatory-suda', to: 'archive-noor',
    ask: 'This bit\'s gone cold but it hums near clouds. Noor\'s got a cloud. Can you take it?',
    give: 'It\'s humming! Look, Gerald\'s raining on it on PURPOSE!', back: 'It worked? I want a cloud now.' },
  { id: 'packet', item: 'packet', label: 'a Mystery packet', from: 'orchard-wren', to: 'haven-hanneke',
    ask: 'I took two Mystery packets by mistake. One\'s for Hanneke. She only grows lettuce.',
    give: 'A mystery! In by the lettuces, then. If it\'s a tree we\'ll all have to move.', back: 'She planted it? Then we wait. I\'m bad at that part.' },
  { id: 'kite', item: 'kite', label: 'a mended kite', from: 'mill-emeka', to: 'orchard-fig',
    ask: 'Fig\'s kite, good as mended, which is better than new. Top of the big tree, Orchard.',
    give: 'You climbed all the way up! It\'s got a patch! It\'s BETTER!', back: 'Flying, is it? Then the bench can have a day off.' },
];
// What the two of them say once nothing is left to carry.
// What somebody says when a visitor sits down near them: seat id -> [folk id, line]. `night` seats only count after dark.
export const SAT_DOWN = {
  'orchard-supper': ['orchard-teodor', 'There. Now we\'re all here. Somebody pass the bread!', 'night'],
  'haven-circle': ['haven-oto', 'Told you it was yours.'],
  'observatory-ring': ['observatory-bo', 'Now we\'ve got more eyes. We won\'t miss any.'],
  'orchard-treehouse': ['orchard-fig', 'That\'s the good cushion. You can have it today.'],
};
// What somebody in the stargazers' ring shouts when a big one falls.
export const SHOUTS = ['OH! Look at THAT one!', '{n}! That one had a tail!', 'Did you make a wish? I forgot to!', '{n}! That was the best one. No, wait. Yes, the best one.'];
export const ALL_DONE = ['Everybody\'s talking about you. Nicely.', 'You\'re the one who carries things. Sit down a minute.'];

// What people say first when there is snow on the ground ({lights: '...'}: only while the northern lights are out).
export const WINTER = {
  'haven-dorrit': [{ lights: 'Look up! No, further up! They only come when it\'s cold and somebody\'s watching.' }, 'It\'s snowing! The pond\'s holding, if you\'ve got the knees for it. Left at the cabbages.'],
  'haven-quiet-yusuf': [{ lights: '...Green.' }, 'Listen. It sings a little, before it holds.', 'Good ice, this.'],
  'haven-hanneke': ['The lettuces are under there somewhere, being brave.'],
  'haven-bertil': ['Frozen rope\'s just a stick with ideas. I\'ve got nine sticks.'],
  'haven-ines': ['Caught eleven snowflakes in this net. Couldn\'t prove it.'],
  'haven-old-corvin': [{ lights: 'Flew through them once. My moustache glowed till Thursday.' }, 'Flew through worse. Couldn\'t see my own hat. I was wearing my own hat.'],
  'haven-tove': ['The ferry\'s never late for snow. I\'ve brought a blanket in case it\'s early.'],
  'haven-lotte': [{ lights: 'Is it BREATHING?' }, 'Nobody can find the sheep! They\'re RIGHT THERE.', 'We did the Captain\'s bottom half. That\'s the half that counts.'],
  'haven-amara': ['The well never freezes. It\'s too busy.'],
  'haven-joost': ['It\'s quieter today. I can nearly hear the tune.'],
  'haven-pim': ['Fable said we could stop for snow. Then nobody wanted to stop.'],
  'haven-oto': ['We swept your cushion.'],
  'haven-marisol': ['I came in spring. Look at it now. I\'ll go home when it thaws. Maybe.'],
  'haven-greta': ['Three times round, and I can count my own footprints. Very satisfying.'],
  'haven-emil': ['The loaf\'s in my coat. One of us is keeping the other warm.'],
  'orchard-mateus': [{ lights: 'The sky\'s put its curtains up. Come and look before it tidies them away.' }, 'Mind the branches. They wait until you\'re underneath.'],
  'orchard-nadia': ['Soup. It\'s a soup day. Don\'t argue, sit.'],
  'orchard-wren': ['You can\'t plant anything in this. I\'ve planted three things.'],
  'orchard-bea': ['They\'re all in there in a ball, taking turns to be in the middle.'],
  'orchard-casimir': ['A frozen apple is a very slow drink.'],
  'orchard-fig': [{ lights: 'From up here I can nearly touch the green bit.' }, 'From up here you can see who\'s walked where. Somebody went round the same tree FOUR times.'],
  'orchard-paloma': ['All forty-one have got their hats on.'],
  'orchard-juno': ['Windfall\'s buttons are the good apples. I chose them.'],
  'archive-liesl': [{ lights: 'We\'ve a whole shelf of people trying to describe that. Nobody\'s managed it. Have a go.' }, 'Stamp your feet, please. Not you. Well, yes, you.'],
  'archive-dov': ['I\'m only here to get warm. I\'ve been only here to get warm since ten.'],
  'archive-sefa': ['There are forty words for this on the third shelf. My favourite just means "oh".'],
  'archive-henrike': ['I\'m not cold. I\'m on page four hundred and six.'],
  'archive-noor': ['Gerald\'s so proud. He thinks he did all of it.'],
  'archive-bram': ['The snow one\'s been on the same page all day. I like that about him.'],
  'archive-pip': ['The Professor can\'t throw. Don\'t tell anybody.', 'Stand over there. No, there. A bit more in the way.'],
  'archive-professor-adeyemi': ['I have calculated the arc exactly. It will hit the awning.', 'I\'m losing to a nine-year-old. I\'ve written it up.'],
  'archive-mina': ['I\'ve drawn forty-one snowflakes and one snowball. The snowball wasn\'t my idea.'],
  'archive-tomasz': ['Somebody\'s returned a book with a snowflake in it, pressed. It\'s just a wet page now.'],
  'mill-gudrun': [{ lights: 'The kites go a bit sideways when the lights are out. I think they\'re showing off.' }, 'Flour or snow? If it\'s cold, it\'s snow. If it\'s Halvard, it\'s flour.'],
  'mill-rosalind': ['Stand by the oven a minute. Everybody does, I\'ve stopped pretending to mind.'],
  'mill-solveig': ['I gave the Cousin a pinwheel so he\'s got something to do.'],
  'mill-halvard': [{ lights: 'She makes no noise at all, that up there. I\'d like to know who oils her.' }, 'She turns slower with snow on. So would you.'],
  'mill-nell': ['They said sweep. I said sweep WHICH.'],
  'mill-kit': ['If you stand still long enough the kite gets a hat.'],
  'mill-anouk': ['Two for the keeper, one for me, one for the snowman. He didn\'t want his.'],
  'observatory-farida': [{ lights: 'No stars tonight. Look what came instead.' }, 'No stars through this. But look, they\'re coming down to us.'],
  'observatory-the-keeper': [{ lights: 'I\'ve left the dome open and the pencil down. Some nights you just look.' }, 'I tried to write down how many. I\'ve written "yes".'],
  'observatory-ravi': [{ lights: 'If you fly close it ripples. I\'ve written that down. I\'ve underlined it.' }, 'Every one\'s different, they say. I\'ve checked sixty. So far, yes.'],
  'observatory-bo': [{ lights: 'I waved and it WAVED.' }, 'The Night Assistant never blinks. That\'s why he got the job.'],
  'observatory-elke': ['Bring the blanket round a bit. There. Now it\'s snowing on both of us.'],
  'observatory-leopold': ['Nothing to report. It\'s a very beautiful nothing.'],
  'teahouse-the-host': [{ lights: 'I set an extra cup out, for whoever\'s making that.' }, 'The third guest won\'t come in. I take the cup out to him.'],
  'teahouse-a-guest': ['I was going to leave. Then it snowed. What can you do.'],
};
