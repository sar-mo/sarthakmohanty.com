# Handoff: `rain-polish`

Branched off `rain` at `df01af2`. Nothing here is published: `main` is the live site and has not been touched. Delete this file before merging.

## To try it

    git fetch && git switch rain-polish && pnpm install && pnpm dev

Then open `/#debug`. It has a button for every kind of weather and every scene.

## Changed so far

- Sunshowers look sunny: thinner haze when the clouds are thin, warm shafts of light in the rain, and brighter drops. A grey downpour is as it was.
- The first drops no longer line up in rows on the path, or look like bricks on the boulders.

## Checked

- Touch, with simulated fingers at phone size: a tap leaves him alone, a drag walks, a second finger aims and fires, a resting finger fires, two fingers zoom, and a cancelled touch lets go. Nothing stuck and no errors.
- The rainbow's ending: he already walks out from behind the oak before he gives up (`robot/scenes/rainbow.js`).

## Not checked

- A real phone. Everything here was drawn in software, without a graphics card.
- The sounds, by ear.
