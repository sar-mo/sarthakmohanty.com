# Handoff: the rain, on `rain-polish`

For whoever picks this up next, person or assistant, with none of the earlier chat. Read `GUIDE.md` first: it has the rules for where things go, the style, and speed. This file is what happened, what was decided, and what is left.

Delete this file and `handoff/` (the pictures) before merging.

## Where it stands

- The site is a meadow with a small robot who lives his own life until a visitor takes over. Three.js, Vite, plain JS, pnpm.
- `main` is the live site: pushing to it publishes. **Nothing here is published, and the owner has not said yes to publishing.** Ask first.
- `rain` (tip `df01af2`) is 16 commits on top of `main`: all the weather, made in a local session. `rain-polish` is `rain` plus the work below, made in a cloud session. `rain-polish` has everything; the other branches are not needed.

## To try it

    git fetch && git switch rain-polish && pnpm install && pnpm dev

Open `/#debug`: a button for every weather and every scene. Snails only come out in the wet, so press `downpour` and give it a minute before `snail`. `?seed=7` repeats the same life, `?hour=21` starts in the evening.

Checks: `pnpm check`, and `node --test tests/*.test.js` (needs Chrome, takes about two minutes).

## What the owner asked for

In his words, or close to them:

- "keep iterating on the quality and interactions and polish for the rain"
- "make sure style is maintained for all of this"
- The rainbow "should be realistic like how a rainbow you can see it but if you get close it goes away"
- Sunshowers: "light like peeking through the rain sometimes?"
- For this round: keep iterating, simplify, make it faster, try extra ideas if there is room, and put all of it on one branch.
- He does not want unnecessary bloat in the code.

He also passed on a list to aim for: cloud and rainfall independent of each other; materials that take moisture differently; water that follows the terrain; streaks that answer to light, wind and depth; the same chunky pixels everywhere; shelter and runoff under the oak; falling rain, surface water and canopy water kept separate; rain that matters to fire, plants, animals and the robot; day and night keeping their look; it being obvious that it has just rained; and thinking of second and third consequences.

**Decided against:** deer, bats, owls. **Not now:** a whale, glowing tide, a giant robot, a game of fetch. The beach stays nearly empty.

## Already on `rain`, from the local session

- Four kinds of rain, drizzle to downpour, 34 to 42 s each after a 15 s build-up. Puddles fill the hollows, fires go out, the oak drips afterwards, animals take cover.
- About a quarter of daytime showers are sunshowers, and in a little over half of the grey ones the clouds part once.
- An egg that hatches, a chick, a parade of ducklings, a rainbow that fades as he approaches, shelter, stomping in puddles, and a wet oak that empties itself on him.
- The fire button is gone: on a phone, drag to walk and hold to fire.
- Reviewed there by helpers. A code review found seven bugs and a scene critic made twelve notes; the seven were reported fixed, and nearly all of the notes taken.

## New on `rain-polish`

- **Sunshowers look sunny.** Thinner haze, warm shafts in the rain, brighter drops. Grey downpours are as they were.
- **First drops** no longer line up in rows on the path, or look like bricks on the boulders.
- **Leaf hat.** Nearer to a dock plant than to the oak, he heaves a leaf onto his head, shows it off, and loses it to the wind or a bow. (`plants/docks.js`, `robot/scenes/hat.js`)
- **Leaf boat.** After rain an oak leaf sails down the stream. He runs along, frees it when it sticks, and sees it off. (`world/boat.js`, `robot/scenes/boat.js`)
- **Snails** come out in the wet, go after something, and go home when it dries. He waits for one to cross. (`animals/snails.js`, `robot/scenes/snail.js`)

To drop one of those three, remove its line in `wildlife.js` and its scene in `alive.js`, then let `pnpm check` find what still mentions it.

| Sunshower before | Sunshower now | Leaf hat | Leaf boat |
|---|---|---|---|
| ![](handoff/sunshower-before.jpg) | ![](handoff/sunshower-now.jpg) | ![](handoff/leaf-hat.jpg) | ![](handoff/leaf-boat.jpg) |

| Snail | Rainbow | Downpour at night |
|---|---|---|
| ![](handoff/snail.jpg) | ![](handoff/rainbow.jpg) | ![](handoff/downpour-night.jpg) |

### Faster

- Ground, grass and flowers no longer look for fire where nothing has burnt, and drops do their arithmetic only when it is their turn. About 5.5% off a frame, dry and in a downpour, with the same picture. Measured in software at phone size, before the hat, boat and snails.
- The snails cost nothing measurable. The hat and boat were not measured by themselves.
- In the local session, `rain` drew about 10% slower than the live site, and a downpour added about a fifth. `GUIDE.md` says a tenth for a downpour. Neither has been measured on a phone.

### Bugs fixed

- A chick fed in mid-tumble stayed sunk in the nest, and one told to do a trick in mid-flight hung in the air.
- `#debug` scenes threw errors if the animals had not loaded.
- Every leaf boat after the first hopped along above the water.
- He set off after boats too far away to catch, and gave up at once.
- The hat felt the wind of the middle of the world instead of where he was.
- Snails let out by the dew never got home.
- The tests failed when Chrome was slow to let go of its folder.

## Checked

- `pnpm check`, the build, and all 12 tests.
- Two simulated lives of ten showers each, with the new scenes: no errors, nothing stuck, and no growth in memory or geometry.
- Fifteen shorter ones with weather, scenes, driving and shots forced on them.
- Driving him away partway through the new scenes always frees him.
- Touch, with simulated fingers at phone size: tap, drag, second finger, resting finger, pinch, and a cancelled touch.

## Still to do

1. **Try it on a real phone.** All of the cloud work was drawn in software without a graphics card. Look at speed, heat and touch.
2. **Listen to the rain.** Nobody has. In the open it measured as rather steady noise. The local session proposed two tunings, called E and F; they are not in this repo, and it is not known here what they were or whether any of it was applied.
3. **Decide about publishing.** His call.

Small things, known and left:

- A snail may crawl through a puddle, and he can walk through one if he is not looking.
- At night the dock leaves are rather dark.
- On touch, a second finger landing within 220 ms of a walking one counts as a pinch. Read in the code, not tried.
- Some shaders use `smoothstep` with its edges reversed, which GLSL leaves undefined though common drivers cope: `ground.js`, `stream.js`, `sea.js`, `rainbow.js`, `laser.js`.

Tried and left out:

- Cutting the flowers into squares, so that those out of view are not drawn. About 2% on a phone and nothing on a desk, for 15 more draw calls. Worth another look only with a real phone to measure on.
- Sending less of the trail map to the graphics card each frame. Nothing to win.

Ideas for speed, not tried: squared distances in `poolAt`, uniform-only work in `grass.js`, and working out `worldAt` once in `post.js`.

Worth knowing: adding any object to the scene changes what `?seed=` plays out, because three.js draws its names from the same dice. Do not compare two versions by seed alone.

## What is missing here

This was written from a summary of the local session, not its full chat. On the owner's Mac there are also that chat, an older handoff from before the last of the rain work, and the two sound tunings. If something here seems to lack a reason, look there or ask him.
