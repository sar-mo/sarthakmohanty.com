# How this is put together

For whoever changes it next. Keep it short, and change it when it stops being true.

## The pieces

- `src/main.js` makes everything, introduces the pieces to each other, and says in what order things happen in a frame. Nothing else belongs in it.
- `src/world/` is the place: ground, sea, wind, light, fire, and whatever lies about.
- `src/plants/` and `src/animals/` are what lives there. `src/wildlife.js` makes them, except the grass, the flowers, the oak and the butterflies, which are there from the start.
- `src/robot/` is him. `alive.js` decides what to do next, `scenes/` are the things he does, `moves.js` is how he gets about while doing them, and `drive.js` is a visitor moving him.
- `src/sound/`, `src/interface/` and `src/drawing/` are what is heard, touched and seen.

Something new gets a file of its own. If it only needs a place in `main.js` or `wildlife.js`, that is a good sign.

## How things reach each other

Nothing keeps a list of who might care. Whatever is so at a place is asked for by place, and whatever happens is said once, by the one who did it:

- `gusts.at(p)` is the wind there, `burn.at(x,z)` how burnt the ground is, and `trail` where it has been trodden.
- `robot.feet` are where his feet are, and each says how far `up` it is, whether it has `landed` just now, and how hard (`quick`).
- `life.startle()` tells everybody near who has a mind. Something with a `startled()` on `life.all` hears it. A family shares one `mind`, or it would be told several times. A hello or a rainbow is no fright: that is `life.greet()`, and `noticed()`. While he takes aim `life.aimed()` tells whoever is in the way, and `dodge()` is how each of them gets out of it before the shot.
- `picture.sees(at)` is whether it is in the picture, whoever is looking.

So a new plant that asks these needs nobody to know about it.

## Adding an animal or a plant

1. Write `src/animals/newt.js` with `export function newts(world)`. It returns `{update(dt, time), obstacles?}`.
2. Add a line to `makers` in `wildlife.js`. If it looks at another kind, say so in `uses`, and ask with `?.`, because the other one may be missing.
3. Tell the others about each one with `life.add({kind, at, size, …})`. The top of `life.js` says what can be on it. Then shots, thumps and fires reach it by themselves.
4. If he should visit it, give it these. He goes to whoever has them, and `robot/company.js` may teach him how to imitate it.
   - `bears(pace)`: how near it lets him come at that pace. It flees by the same sum, so he comes nearer to a bold one than to a shy one, and nearest to an old friend.
   - `free`: whether it is worth walking over to. Only the animal knows, so nobody guesses from outside.
   - `reply()`: does something back, and says for how many seconds. 0 if it would rather not.
   - `visited(near)`: told again and again while he comes over and stays.
5. To stand on a flower of the meadow, ask it for its `seat()` (`plants/meadow.js`): every bloom is another size and hangs its own way.
6. Two animals never share a perch or a puddle: `life.claim()` and `life.leave()`.

## Adding something for him to do

1. It is one object in a file in `robot/scenes/`, and everything about it is in there. Nothing else has to know its name.
2. `act` is the scene itself, a generator. Each `yield` is a frame and hands back `dt`. It can be stopped at any of them. It says what he means to do in `intent` (where to go, where to look, how to stand), and that is wiped before each scene, so there is seldom anything to clean up. How he stands and for how long is one line: `yield* rest(.5,{height:-.2, roll:.1})`. What somebody else may end is said once for all of it: `during(run,act)` drops `run` as soon as `act` gives back something. What outlasts a scene goes in `now`. Do not name anything else `now`. If it returns `{name}`, that is what he goes straight on to.
3. `find` looks whether it is there to be done, and gives back `at` (where) and whatever `act` needs. `want` in it is how good a moment this is. How often: `first` (seconds after somebody arrives), `every`, and `keen`. How far he would go for it: `far`. What puts him in the mood for it: `after`. Not in the rain: `dry`. If a butterfly may lead him there: `lure`.
4. Or, if it comes over him instead, `when` says when.
5. `hold` is how firmly it has him. Whatever has the firmer hold gets him: 1 is anything, 2 a nap, 3 the first drop, 4 a gust, 5 the egg, the chick, the ducklings and the rainbow, 6 a fire, and 9 the visitor. If he had only just begun, he will want to again.
6. `#debug` can ask for it by itself.

A good scene has a cause anybody can see, and an ending. Something happens every second or two, he faces the camera, and he never stands about waiting. For the camera to come closer to something besides him, a scene sets `intent.frame`.

A visitor can take over at any moment, so nobody else's story may hang on a scene. The chick and the duck each know for themselves what comes next. The scene only sets it off and watches, and if he is driven away, they finish without him.

## Spotting

Touching an animal takes its picture and puts it in the field book: `interface/spotting.js` finds who is there, `interface/book.js` is the book, `paper.js` paints its page and the map, `hand.js` writes in it. It never pulls him out of what he is doing.

Touching him does, and so does the eye at the top or the key E: he looks up, and one looks out of his eyes. `interface/visit.js` is the way in and the way back, which is always that same button, or Escape. A finger on him means him, and does not fire.

- What a touch means is settled as the finger comes down (`meant` in `controls.js`): whoever is under it then, the ground there, or him. It happens when the finger lifts, and by then any of them may be somewhere else, so nothing is looked up again.
- One of a kind is enough, and a kind that is in the book is not offered again. To add another, give it an outline in `pages`, a place in `around` and a home on the map in `homes`, all in `book.js`. The sixteen there are just fill the page, so a seventeenth needs another row in `#book .page`. Its name may need letters that `hand.js` does not have yet.
- The photograph is what was on the page at that moment, from the same place, around that animal: `drawing/portrait.js` only draws that piece again with more pixels. Nobody is posed and nothing is moved aside.
- The cursor and the click ask the same question: is one of them there, and can enough of it be seen? `drawing/sight.js` answers from the depth of the last frame. For that, `measure(tell)` tells every corner of an animal as last drawn. Those in the zoo have it already.
- Give it `shown` if it is not always there to be seen: nobody else finds it either while that is false. It answers with `reply()`, or at least looks up (`noticed()`).
- Nothing says how it works. A viewfinder settles on somebody now and then until the first picture, and that is all.

## Water

- `terrain.js` says where water stands and how deep: `surface`, `depthAt`. `streambed.js` lays the pebbles and the rocks of the steps in the stream, which are `falls` in `terrain.js`.
- Where a puddle ends is in `shading/puddle.js`, for the ground and for the water in it. Whatever floats on the sea goes where `sea.carry()` takes it.
- `water.js` moves the puddles and the stream, as long as they are in the picture, and `sea.js` the shore. Waves are quick over deep water and slow over shallow. `splash.js` is what a foot throws up, for both, and `spatter.js` is where the drops come down.
- Glints are the sun or the moon in small ripples: most lie in a broken path towards it, only where the breeze ruffles the water, and few with it behind one. The water, the shade and the breeze each repeat after some 23 units, so `strayAt` in `ocean.js` shifts where they are read.
- Ducks go down the step above the pond. Going up, their mother flutters over it and the small ones walk round, so the far bank there has to stay clear.
- The ducklings only follow him when their mother has left them behind and he is right beside them. She comes back for them. He plays with them until she stands there, however long it takes her, and is sorry only then.

## Weather

`world/weather.js` decides when it rains and how hard, and keeps count of what has fallen: `rain` coming down, `cover` overhead, `wet` ground, and `brim`, how much stands on it. Every shader that has the sky has these. Anything new that lives outdoors should have an opinion about rain, and about the minutes after it.

- `shading/foam.js` is all the white water: hard edges in a few flat tones, never a haze. It goes away by getting smaller, not fainter. A wave lays it on thick where it goes over, holes open in that, the threads between them tear, and the water running back draws out what is left and parts it into streaks. `world/strand.js` keeps how thick it lies, how much air is still coming up under it, and how far the water has carried it, up the beach and along it. Where that differs from one place to the next the foam is stretched, or wound into curls. The air is what makes it rough, so it is only that near the front: a little of that goes a long way, and it must never look like bubbles. `world/spray.js` throws the few drops off the lip. Water is painted in short strokes of one colour each.
- `rain.js` is the drops, `runoff.js` finds the hollows where puddles stand, `nodes/damp.js` is wet stone, and `robot/wet.js` is how wet he is.
- `prints.js` is what his feet leave in mud, and `drips.js` is what the oak lets go of. Toadstools swell, worms come up, and birds come down for both.
- About a quarter of the showers by day are sunshowers, and in most of the others the clouds part once. A sunshower has shut cloud with a few holes in it (`thinAt` in `heavens.js`), which open and close as they drift. It is thinner around the sun, which shines into it, and light comes down in shafts through holes and thin places.
- Something that only happens because it rained: the worms come out.
- `weather.fine` is the finest drops, which hang in the air for a minute after the rain. `rainbow.js` is as strong as there are fine drops and sun on them, moment by moment, after most sunshowers and some of the rest, and never in dry air. In some of the mist at first light it is a pale fogbow. There is only ever one, always in the same place: from the grass beside the trail over to the hill behind the oak. `post.js` draws it by working out where each line of sight goes through it, so it stays where it is when the view moves, and whoever stands in the near end of it (`bow.ends[1]`) has the colours on him. From his eyes it needs the sun behind him, and in the end of it the drops are all round him.
- `clouds.js` paints the clouds once, `hours.js` has the sky's colors for each height of the sun, and `over` in `weather.js` says what hangs up there in each kind of rain. `cloudAt()` in `heavens.js` repeats the shader's sum so that the meadow darkens when the sun goes in: change both.
- `heavens.js` is the sky, for whoever looks out of his eyes (`eyes.js`). The puddles use the same one there (`glimpseAt`), and from above a map of it (`overheadAt`). Life that is left out from far off asks `picture.sees()` first, whichever way one is looking. `twin.js` draws him, and what stands near, once more for the water there. For him alone the water leans a little and his head is turned, so that he always meets his own eye. He is in one water at a time, and goes out of one before he comes into the next. The laser leaves by the same lens (`through` and `glare` in `laser.js`), and goes where he looks. The sea and the hills go on past the edge for them only (`beyond.js`, `sea.far`), the shadows reach further, and far grass is thinned (`sparse` in `grass.js`). What grows out there is in `plants/afar.js`: broader tufts, fewer the further off, until the ground itself is painted like grass (`outer` in `ground.js`). That view has perspective, which the usual one has not: a point's size must be divided by its distance unless `isOrthographic`.
- On a slow connection the world opens after 12 seconds without the animals and the taller plants. `drawing/arriving.js` lets them in later, and nothing else waits for them, not even looking out of his eyes: it keeps them out of sight until the graphics card knows them all, then plants come up out of the ground and animals grow where they are. If the connection was gone it asks again.
- From inside, his head is as solid as his body: `butt()` in `drive.js` keeps it out of things, and `crest` and `berth` on an obstacle say how high it is and how near a head may come. What only a head can meet, a low bough or the nest, is a `bough` in `oak.boughs`, and nobody who looks on from above is stopped by it. `eyes.js` also leans out of the way of his own knees, and small fliers go round his eye (`nearing.round`). `eyes.js` puts his steps and knocks into the view, `lids.js` is his eyelids, which close for sleep and between the two views, and never to blink. Rain never leaves drops on the picture: that looked like glass beads. A click takes the mouse, Escape lets it go. Looking down from up there must go on as if none of this existed.
- What grows is made twice: plainly, for the view from above, and finely, for whoever stands beside it. `near.js` knows where that is; `twice()` in `sprig.js` makes both. One gives way to the other pixel by pixel between 4 and 7 m, and only the plain one casts a shadow.
- A shower stays under a minute, and it is bright. No thunder.

## Style

- Few colours, flat facets, chunky pixels, soft light. Nothing glossy, nothing downloaded.
- No path that an animal follows every time. It wants something, and gets there itself.
- Everything touches something else. A fence nobody sits on does not belong here.
- The beach stays nearly empty.
- Clicking is for the visitor. It never pulls him out of what he is doing.
- Whatever is in the first picture is there from the start: nothing ever appears in it, and nothing holds it up. Until then `index.html` shows a picture of it in the light of the hour (`public/sight/`), with him in it, looking about, and over it a sheet of paper on which `public/pencil.js` draws the outlines of it all, him first, and then colours it in, which rubs the paper away in strokes and lets through what is under it. How far that is goes by what `door.loaded()` is told and nothing else. It is done by a worker, since the page has no time. Which stroke comes when is in `public/sight/*.txt`, made from the meadow itself by `tests/sketch.js`: whole things one after the other, all over the picture, never in a ring. Whoever wants less motion, or has a browser that cannot do that, sees the picture at once. He begins as he stands in the picture, so one turns into the other. `pnpm build` takes the pictures and the drawing again by itself when the meadow does not look like them any more (`tests/sight.js`). Vercel has no graphics card for that and uses what was committed, so `.githooks/pre-push` looks as well, and lets nothing through to `main` that does not fit. `pnpm install` switches it on.
- That drawing is painted (`public/painting/`): watercolor, then shade, and then a stroke of its own for each petal, each side of a stone and each blade of grass, until it is finished. Only then does he wake up. There are two, `tall` and `wide`, for what `interface/camera.js` shows at most: 13.6 meters across, or 12.4 from top to bottom. The upright one is made from the meadow that a phone plants and the wide one from that of a computer, which has more flowers and another grass. A window so wide that it would see more than that begins closer to him. What goes where is the same at every hour. The colors come from the real picture of the hour (`public/sight/`), so there is nothing to make for a new light or a new size of window. As it shows what is really there, the meadow only has to take its place, from him outwards (`drawing/crossing.js`). That is why everything holds still until then and everybody has the same dice. It never holds anybody up: the paint is sent for once nothing else is on its way, and if it is not there when the meadow is, or anything goes wrong with it, `pencil.js` goes on from the same outline. `pnpm build` paints it again too, last of all (`tests/painting/`): it asks the world what is where, so whatever is moved or added there is painted where it is. Nothing in it goes by a place in the picture.
- While the world is being made the page is too busy to move anything. What has to move then is an `animate()` or a CSS animation of `transform` or `opacity` without a delay, on something that is one image: the browser goes on with those by itself.
- One step a line, and a name for what it is: code is read more often than it is written. Comments say why, in plain words. Two spaces, single quotes, no semicolons.
- Sums that everybody needs are in `sums.js` (`between`, `wrap`, `flat`, `smooth`), and dice that always fall the same in `random.js`. Look there before writing one out.
- Shaders are written once, in three's node language (TSL), and three turns them into what WebGPU or WebGL wants. `shading/` has what several of them share, `nodes/` the small ones, and the large ones lie beside what they are for: `soil.js` by `ground.js`, `brine.js` by `sea.js`, `blades.js` by `grass.js`. There is no GLSL, but for a few lines in `drawing/webgpu.js` that mend three's own. A number in a shader comes from a `{value}` through `live()` in `shading/read.js`. What looks another way from his eyes is made by a function of `eyes` and handed to `inside.wears()`, which makes a second material the first time somebody looks out of them, and puts it on everything while they do. Where we change what three itself has written, it goes through `drawing/mend.js`, which says so when a new version of three no longer writes it that way.
- `terrain.js` says where land and water lie, for the page. Its height reaches the shaders as a picture, `landAt()`, and so does every wave with its size and its timing (`combers.js`), what is burnt, trodden or wet, and where the runoff goes: prefer that to writing a sum twice. Only what needs a sharp edge is there twice: the outlines in `shading/land.js`, how a wave rises and runs up the sand (`shore.js`, `shading/waves.js`), how long a gust or a burn lasts, and `cloudAt()`. Change both. Numbers that both sides can share, such as how far a wave runs up, are in one place and imported by the other. For the rest `tests/sums.js` has the page and the shaders work them out at a few hundred places, and says which of them no longer agree: part of `pnpm test`. A new sum that is there twice gets a line in it.

## Speed

Phones should hold 60 frames a second. Measured in December 2026, in the meadow by day: about 85 draw calls and 410,000 triangles a frame from above, 155 and 700,000 from his eyes, and about half a millisecond of thinking on a laptop. A downpour adds a tenth of what it takes to draw a frame. Before adding to that:

- Most visitors come on a phone, once, and leave if it takes long. So the page opens as soon as the graphics card knows what is in the first picture (`drawing/ready.js`), and starts on that while the world is still being made. All the rest is held back out of the frame and gets in one kind at a time (`drawing/turns.js`), with rests in between that are longer while somebody drives. A card takes a moment the first time it draws something, however well it was prepared, and in Safari whoever asks it anything waits for all it has been given: hence one after the other, a rest for the card after every few, and `linked` asks everything at once.
- A shader is made for so many lights and for one kind of target. Anything that changes that after `ready.begin()` has every one of them built twice. That is why the two lights of the laser are made before the ground (`lamps`).
- Any sum that takes longer than half a frame goes to a worker (`sound/beforehand.js`) or stops in between. The spare sounds of the sea once held up the picture five times a second for ten seconds, and nobody knew why.
- What about the land and the clouds is the same on every visit is worked out by another worker (`world/survey.js`), from the moment the page begins. Whoever needs some of it asks `surveyed()`. It may use nothing that only a page has, and without a worker the page does it by itself.
- With WebGPU a few workers build every shader first and draw once with it (`drawing/beside.js`, `drawing/rehearser.js`), and the page then has it at once. In Safari all that is drawn waits in the same line as what is built, and the last part of the work is only done at the first draw. On an iPhone four workers took half as long as the page alone. So do the shadows that are new later on. Whoever waits for shaders goes by whether more are still coming, never by a fixed time: an iPhone may need half a minute.
- A file that is missing while a new version goes up must not be kept as missing: `vercel.json` only lets browsers keep what is there, and `mend` in `index.html` fetches everything anew, once, if the page cannot start.
- There is one renderer, three's WebGPURenderer, and no rule for any browser or phone. Where there is no WebGPU it draws with WebGL by itself. In Safari whatever asks the card for something, such as handing it a canvas or drawing on the page, has the page wait until the card has built all the shaders it was given before. So these are asked for on the side (`renderer.ahead`), what is drawn before opening goes on a sheet aside (`renderer.piecemeal`), and small pictures are handed over as numbers (`drawing/painted.js`). With WebGL a shader is only done once something is drawn with it, so `piecemeal` also sees to that, a few at a time. After ten seconds in which no shader gets done the page opens all the same, and `piecemeal` stops.
- Whoever cannot keep up gets a coarser picture, and then thinner grass and a plainer lens (`pace.js`), from the first seconds on. Each step is a trial and is taken back if it does not help. The first one gives most of what there is to gain: further ones would show, and gain next to nothing.
- A phone that is kept busy gets hot, however smooth it looks. So a touch screen that could show 120 pictures a second gets every second one. That is never less than 60, and always evenly: one with 90 gets all of them. Shadows and what stands about in the water are drawn every other time (`post.js`, `twin.js`).
- What only his eyes need is built in the background a few seconds after somebody has come in (`inside.js`), one thing at a time. Whoever asks sooner sees him blink once (`lids.js`, two paintings over the page that the browser moves), and then his lids stay shut with the percent on them until all of it is there. From then on it goes before everything else, whatever shape the phone is in, until they are in or have turned back (`eyes.awaited`). Shut lids alone look like a page that has frozen. What is drawn for him alone has to be known to `inside`, or the first look out of his eyes stutters. What nobody else needs to have made at all goes in `inside.later()`.
- Many of one thing are one instanced draw. Small moving parts go through `zoo.js`, small plants through `flora.js`, and the clear part of small wings through `gauze.js`.
- Only what is in the picture is drawn. Grass beds, animals and ground tiles are looked at one by one. But every thing drawn costs a few microseconds of thinking, and several times that on a phone: some thousand corners too many cost less than one more thing. That is why the flowers of the meadow are not parted into squares.
- Whatever stands still and has one look lies in one buffer, square after square, and the first square in the picture draws those that follow it (`joined.js`; `rows.js` for whatever stands still). So `visible` on one of them says nothing about whether it is seen. The shadow of them all is one mesh.
- What moves and has one look is a batch: animals in `zoo.js`, stones and the swing in another of those (`loose` in `main.js`), his legs in `finish.js`.
- What is out, used up or faded is `visible = false`, not of no size: a thing of no size is still a draw. And whatever is clear with two sides needs `forceSinglePass`, or it is drawn twice.
- The picture is small, about 420 pixels across, so a triangle far off is less than a pixel. Far grass and far ground have simpler shapes (`grass.js`, `ground.js`).
- What never changes is worked out once and kept in a texture: what the ground is made of, and its noise (`etched.js`). The sea keeps how steep it is beside how high (`ocean.js`).
- The shadow map covers what is in the picture and no more (`cover` in `sky.js`).
- Make vectors once, outside the frame.
- Anything that shows up later has to be in the scene from the start, hidden, or the first sight of it stutters.
- `renderer.info` counts draws, and `robot.wild.cost` in the console says what each kind takes while developing.

## Checking

- `?webgl` has the renderer do without WebGPU, and `?cold` has everything built as on a first visit. `?report` is for phones we do not have (`interface/report.js`): it times itself, and whoever holds the phone sends on what it says. Look at both after changing a shader.
- `pnpm check` takes a second and finds names and imports that do not exist, and whatever is made and never used. It also says when three is not what we count on.
- `pnpm test` opens the site as a visitor would, and lives through some minutes of it. It takes about half a minute, and GitHub runs both on every push.
- Three is held at one version, because we reach into it: a new one comes in on purpose or not at all. Change `three` and `@types/three` in `package.json` together, `pnpm install`, and run `pnpm check`. It names everything in three that we replace or repeat (`tests/three.txt`) and that has changed. Read each one (`npm diff --diff=three@<old> --diff=three@<new> src/<file>`), put ours right, and only then `node tests/three.js read` and `made` in `drawing/quick.js`. Whatever else we begin to count on in there gets a line in `three.txt`.
- Then `pnpm test`, which also fails when `mend()` finds nothing to mend or three says that something is going away. Look at the site yourself, with and without `?webgl`, and on a phone: shadows, water, grass in the wind, and all of it out of his eyes. `measure` in `#debug` says whether it got slower.

**Do not add a test for each feature.** These are broad on purpose, so that changing how he behaves does not mean changing tests. Add one only for something that broke, would break again, and that nobody would notice. If they ever take longer than a minute, take something out.

For moving code around without changing what it does, there is something stricter. `pnpm replay save` writes down an hour of his life, second by second, and `pnpm replay` afterwards says where it first went differently. After a change that is meant to change something it will differ, and that is fine: do not keep it up to date.

- `?seed=7` gives the same life every time, and `?hour=21` starts in the evening.
- `#debug` shows the frame rate, and can ask for any scene. `measure` in it says what each part of the picture costs on that very machine (`prices.js`): use it before making anything faster, and measure the same thing twice to see how far to trust it. Each row under `choices` in `panel.js` is one thing, and lights the one button that is so.
- An hour does not contain everything. Replays never move the mouse, and seldom show his guilt after a fire or the swing knocking him over. Look at those by hand if you touched them.
