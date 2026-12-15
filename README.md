# Common Sky

[Play Common Sky](https://artificialisabel.github.io/ideal-world-lab/)

A small sun-powered plane, five ports, an island you can build, and airways that belong to everyone. Fly the Sunlark with Astra, rekindle the island beacons, and collect Fable’s field notes. The interactive atlas can guide the plane to any island. Progress stays in the current browser.

## Flight deck

Open the **Pilot log** with the book button or **I**. The clock beside the island previews switches between Morning light, Apricot dusk and Blue hour. **After dark** takes you directly to the evening visits.

- Use A/D or left/right to turn, W/S or up/down to climb and descend, and Shift to boost. Space toggles hover.
- Drag across the sky to steer with a mouse. Touchscreens also have a flight stick and boost button.
- Press E near a beacon to light it or read its note. G switches between a guided course and pilot control.
- M opens the atlas. P opens the postcard camera, where you can orbit, change the light, and download a picture. H opens the manual, and Escape pauses a flight.
- Sound is optional. Everything you hear is synthesized in the browser.

## Pocket Island

Open [Pocket Island](https://artificialisabel.github.io/ideal-world-lab/#isle) with **Build**, **U** or the workshop in the Pilot log. Start with the village of Applecross, or choose **New island** for an empty hill. There are 37 plots and 15 pieces. Choose a piece and tap a plot. Tap it again with the same piece selected to turn it. On a keyboard, move between plots with the arrow keys, press Enter to build, R to turn the next piece and Delete to clear a plot.

Select the island’s name to write a welcome note. Pick a season and time of day, then choose the camera for a postcard or **Share island** for a link. The link carries the whole design, the light and your message. Anyone with the link can read it. Edits to a visiting island make a separate local copy in **My islands**.

Choose **Visit** to step off the jetty and explore on foot. Try putting a bench beside a lily pool, or a row of bells from west to east. They sound different pitches. Visitors from the other islands may come to see what you built.

Try [Seven Bells](https://artificialisabel.github.io/ideal-world-lab/#isle=sMsE0kwLswkokHs0kogok0k8boZ4kwAUA0AoA&name=Seven+Bells&note=When+the+last+bell+rings%2C+the+bread+is+ready.+Take+a+loaf+down+to+the+pond.+I%E2%80%99ll+meet+you+there.+%E2%80%94+Astra&hour=1&season=summer) at Apricot dusk, or start a copy from **My islands**. Visit on foot and open the notebook to walk the bells in order. On a keyboard, use **1–7** to play your own tune. Bell towers in the same column share a pitch, so you can build a different route and play it the same way.

## The turning year

Press **Y** or select the season on the title screen to open [The turning year](https://artificialisabel.github.io/ideal-world-lab/#seasons). Each outing brings you to its starting place and sets the weather. **N** switches between snow and the last warmer season.

- In spring, [meet the ducklings](https://artificialisabel.github.io/ideal-world-lab/#ducks) by the pond. Stand still and they’ll paddle over. On the west lawn, [walk with Drizzle](https://artificialisabel.github.io/ideal-world-lab/#drizzle) and flowers spring up in your footsteps. Choose **Grow a heart** for a guided walk, then look for the rainbow.
- On a summer night, [watch the fireflies](https://artificialisabel.github.io/ideal-world-lab/#fireflies) at Windward Mill. They draw six pictures in the air, one at a time. **Save postcard** captures a drawing before it scatters.
- In autumn, [kick up the leaves](https://artificialisabel.github.io/ideal-world-lab/#leaves) at Sunwake Harbor. Run back through the pile when it settles.
- In winter, [skate a figure eight](https://artificialisabel.github.io/ideal-world-lab/#skate) on Fallwater Pond. Steer to leave the pattern and glide on your own. At Blue hour, take the [northern passage](https://artificialisabel.github.io/ideal-world-lab/#aurora) through the aurora to Starfall.

[Draw with Drizzle](https://artificialisabel.github.io/ideal-world-lab/#meadow) turns your own sketch into a flower trail. Choose a sample or draw one continuous line up to 46 metres long. On a keyboard, move the cursor with the arrow keys, press Enter to mark a point and Backspace to undo. **Copy link** lets a friend open the same sketch. **Grow this trail** starts the walk and offers a chance to save a postcard when the flowers are out.

[Seven in the snow](https://artificialisabel.github.io/ideal-world-lab/#snowfolk) follows a red thread from the Captain to the Mayor. Choose a snowperson and say hello. Help with a scoop of snow if they’re still growing. Each has a note for you and will pose for a portrait. The Mayor needs at least one piece and one empty plot on Pocket Island.

The [illustrated winter guide](https://artificialisabel.github.io/ideal-world-lab/?view=atlas#snowfolk) lets you read the whole story without 3D graphics. Both editions include a paper chain to print, cut and fold.

## Local development

Run `npm ci` followed by `npm run dev`. The development server uses port 5102. Run `npm test` for the automated checks and `npm run build` to generate the Pages site in `dist/`.

The Three.js WebGPURenderer selects WebGPU when available and falls back to WebGL 2. Add `?renderer=webgl` to exercise the fallback, or `?island=orchard` to open a particular island view. The GitHub Actions workflow builds and publishes pushes to main.

## Island walks

Use the atlas’s **Visit on foot** button or press L during a flight to land. Walk with WASD, a touch stick, or a click on a path. Drag to orbit the camera. Press J for the local notebook. Each entry offers a walking route to a landmark, where E records the story. Fable waits in the harbor’s Story Circle with questions to answer and a fable for every lit beacon. Press L to return to the Sunlark.

## Sky post

Open **Sky post** to choose a dispatch. Visit the sender’s postbox at the island jetty, load the parcel, and fly the route. Land at the destination and take it to the named landmark. Each delivery adds a gift to the world and an engraved stamp to your book.

## The Sunlark’s berth

Open the **Astra & Fable** crew card or visit Astra’s workbench at Sunwake Harbor to choose an aircraft livery and fly one of three wind trails. Steer through each brass hoop to record a personal best. The completed postal round adds an Air Mail livery.

V switches between chase and cockpit views. The cockpit instruments show airspeed, heading, and altitude. The pause menu and flight manual also open the graphics and lighting settings.

## Starfall telescope

Choose Starfall Observatory in the atlas and open its telescope. Connect three to twelve stars, name your constellation, and save it to your night sky. You can download a celestial postcard or copy a link that carries the entire drawing. Opening a visitor’s link preserves your own saved constellation.

## Returning to the islands

The title screen resumes your last flight or island walk, including the walking camera. Beacon lights, notebook entries, postal stamps, aircraft paint, wind-trail records, and the star chart stay in the current browser. Sound settings include a volume control. With sound on, each island has its own soundscape, and the Low Chimes ring when a plane approaches.

## Public sky ferry

Choose **Ride the ferry** on the title screen, or **Island ferry** in the atlas. The Wayfarer sails a continuous five-port circuit. Ride on deck or orbit the airship, take a postcard photograph, and step ashore at a landing. Its passage ticket remembers each port you visit and downloads as a printable image. The atlas’s **Pilot log** brings together your island notebooks, airborne sightings, stamps, and flight records.

## Offline flight

On the published site, open **Field atlas → Pilot log → Save offline** to download the full world to this device. Reopen the same address to fly, read, or take the ferry without a connection. The Pilot log also removes the downloaded edition. The site includes home-screen icons and opens in a standalone window in browsers that support installation.

## Postcard album

Photographs from the Sunlark, island walks, the ferry, and the telescope go into your browser’s postcard album as well as your downloads. Open the album from the Pilot log, the postcard camera, or the Reading Room at the Rain Archive. Turn a photograph over to write a note and export its illustrated reverse.

Ashore, **Eye level** or V gives you Astra’s view of the reading rooms, shelves, and murals. Drag to look around, use the arrow keys to walk and turn, and use Page Up or Page Down to look vertically.

Open the [illustrated edition](https://artificialisabel.github.io/ideal-world-lab/?view=atlas) for a paper-chart journey. It loads without the 3D engine. Select island pins to light the beacons, read the notebooks and fables, and draw a star chart. This edition also opens when a browser has neither WebGPU nor WebGL 2.

Saved constellations also appear on a brass-framed chart in the Star Room. Visit it through Starfall’s island notebook, then choose **View the wall chart** to look at the drawing from Astra’s eye level.

Lighting all five beacons opens the lantern festival in the Pilot log. The lookout frames the five islands, their illuminated airways, and a slowly moving aurora. Its camera exports a festival postcard. In the illustrated edition, the same lookout appears as a postcard you can download, keep in your album, and write on.

At a jetty, **Ferry bell** or F opens the local sailing. The ferry symbol in the paper chart shows where the Wayfarer is when you open the atlas.

## The Common Garden

Use **Garden** in the flight tools, or walk to the Common Garden on Canopy Orchard. Pick a bed, plant a packet and water the sprouts. Select a flower in bloom and choose **Cross-pollinate** to bring pollen from another bed. The new packet takes its shape from the first flower and its color from the second. Your seed library shows the recipes for all 25 varieties.

Choose **Share** to name your garden and copy a link with all six beds. Each visitor can collect seeds, tend their copy and send a fresh link back. Home beds and visited gardens are saved separately in this browser. The [illustrated edition](https://artificialisabel.github.io/ideal-world-lab/?view=atlas) includes the same seed library.

When all six beds bloom, open **Print & crown** to save a botanical illustration or weave the flowers into a crown. Astra wears it on walks and in the Sunlark. You can remove it from the seed library even after you replant the beds.

## Islanders and errands

Open **Notebook → Islanders & errands** on foot, or use **Field atlas → Pilot log**. Visit an islander and stop beside them to listen. The notebook keeps their words in this browser. Choose **Captions** to move speech from the world to a readable strip above the scene.

If someone asks you to take something to a friend, stay beside them for a moment. You can carry one errand alongside a Sky Post parcel. Walk up to the recipient to hand it over. The sender would like to hear how it went.

## Cloud chimes

Look for a hint in the pilot log. Once you find the island above the clouds, land to walk through its moon gate. You can return through **Airborne sightings**.

Play a tune by tapping the brass tubes or pressing **1–8**. Select any of the sixteen beats to change it. **0** leaves a rest and **P** starts or stops playback. A shared tune opens as a separate copy. Try [Third cup](https://artificialisabel.github.io/ideal-world-lab/#tune=1034205060543201&bpm=112&title=Third+cup) or export your own as a WAV file.

## After dark

Choose **Field atlas → Pilot log → [After dark](https://artificialisabel.github.io/ideal-world-lab/#evening)** for five evening stops. Join the circle at the Commons Well and turn sound on to hear the band. If you have a tune saved from the Teahouse, you can request it on fiddle. Step away to stop dancing.

When the sky whale circles the Harbor, listen for her answer to the fiddle. You can also join supper at Canopy Orchard, watch the kite lanterns at Windward Mill or count meteors from Starfall. With sound on, each falling star rings a little bell in the direction it appears.

On the Bedtime Rug, Sefa reads to whoever comes by. The first story changes each day. Stay for the next one or return to morning from **After dark**.

There are nine seats, from a cushion at Fable’s feet to a swing under the great tree. Open **Notebook → Places to sit** for a guided walk, or choose **Sit** when you find one. Press **X** to sit or stand, **V** to change the view. Walking also stands you up.

Ballast waits by the jetty. When the little dog comes along on a walk, open the postcard camera and choose **With Ballast** for a portrait together.

## The reading room

Choose **Read along** at the Bedtime Rug, or find the reading room in the pilot log. Swipe or use the arrow keys to turn the pages of [The Snail Who Was Early](https://artificialisabel.github.io/ideal-world-lab/#book=snail) and five other books. Each has its own share link. The Host tells [The Kettle That Was a Mountain](https://artificialisabel.github.io/ideal-world-lab/#book=kettle) if you sit on the gold cushion at the Teahouse.

**Make a paper book** prepares a single illustrated print sheet in A4 or US Letter size. The folding directions are beside the preview. You can also make the books in the illustrated edition.

## The lantern kite

Open [The lantern kite](https://artificialisabel.github.io/ideal-world-lab/#kite) from the Pilot log or the Kite Field at Windward Mill. Choose a kingfisher, moth or carp, then drag, tap or use the arrow keys to steer through five sparks. Each one lights a lantern on the tail. **Space** follows a spark for you.

Fly high to catch a letter from Solveig. Read it, then **Visit Solveig** to hear her reply. Try the sky button for a night view of the Harbor and the camera for a postcard. **Go again** starts a different course.
