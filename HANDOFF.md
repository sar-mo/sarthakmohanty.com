# Handoff: `rain-polish`

Branched off `rain` at `df01af2`. Everything is on this one branch. Nothing is published: `main` is the live site and has not been touched. Delete this file before merging.

## To try it

    git fetch && git switch rain-polish && pnpm install && pnpm dev

Then open `/#debug`. It has a button for every kind of weather and every scene; the new ones are `hat`, `boat` and `snail`. A snail only comes out in the wet, so press `downpour` first and give it a minute.

## New

- **Sunshowers look sunny.** Thinner haze when the clouds are thin, warm shafts of light in the rain, brighter drops. A grey downpour is as it was.
- **First drops** no longer line up in rows on the path, or look like bricks on the boulders.
- **Leaf hat.** Too far from the oak in the rain, he heaves a dock leaf onto his head and is very proud of it. (`plants/docks.js`, `robot/scenes/hat.js`)
- **Leaf boat.** After rain an oak leaf sails down the stream; he runs along, frees it when it sticks, and sees it off. (`world/boat.js`, `robot/scenes/boat.js`)
- **Snails** come out in the wet, go after something, and go home when it dries. He waits for one to cross. (`animals/snails.js`, `robot/scenes/snail.js`)

Each of those three can be dropped by itself: remove its line in `wildlife.js` and its scene in `alive.js`.

## Faster

- The ground, grass and flowers no longer look for fire where nothing has burnt, and the drops do their arithmetic only when it is their turn. About 5.5% off a frame, dry and in a downpour, with the picture the same. Measured in software at phone size, before the hat, boat and snails.

## Fixed

- A chick fed in the middle of a tumble stayed sunk in the nest.
- A chick told to do something else in mid-flight hung there, and `#debug` scenes failed if the animals had not loaded.
- The tests no longer fail because Chrome is slow to let go of its folder.

## Checked

- `pnpm check`, and all 12 tests.
- Nine simulated lives of 5 or 6 minutes with weather and scenes forced on them, five of them with the new scenes: no errors, and nothing stuck. Before the new scenes, six more of 25 minutes.
- Left alone after a shower, he finds the hat, the boat and the snail by himself. Not every time.
- The hat ends as it should: by a gust, and when he is driven away in it.
- Touch, with simulated fingers at phone size: tap, drag, second finger, resting finger, pinch, and a cancelled touch. Nothing stuck and no errors.
- The rainbow's ending: he already walks out from behind the oak before he gives up.

## Not checked

- A real phone, or the iPhone simulator. Everything here was drawn in software, without a graphics card.
- The sounds, by ear. Nothing about them was changed.

## Known, and left

- A snail may crawl through a puddle, and he can walk through one if he is not looking.
- At night the dock leaves are rather dark.
- Cutting the flowers into squares, so that those out of view are not drawn, saved about 2% on a phone and nothing on a desk, for 15 more draw calls. Left out. It is worth another look only with a real phone to measure on.
