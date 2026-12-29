# Codex handoff — rain polish

Based on Claude's rain-polish at 25d218d. No changes to Claude's branch or main. Keep unpublished until Sarthak approves. Read HANDOFF.md and GUIDE.md as well. Remove this note with the other handoff material before publishing.

## codex/rain-polish

- A drag that has crossed the walking threshold stays a walk. The second finger aims even inside 220 ms. Put both down before dragging to pinch. Added the missing tap hint without a new control.
- Gusts bring out the high end of the rain in the open. Kept the old under-tree drip timing. This is a small independent tuning, not the unavailable E/F versions.
- Snails plan around the expanding edges of the permanent pools. This does not account for every temporary runoff hollow, or prevent the robot stepping through a snail.
- Lifted the broad dock leaf colour at night. Rewrote 27 reversed literal GLSL smoothsteps with ascending edges and inverted results. poolAt compares squared distances and takes one square root at the end. No new draws or dependencies. No measured FPS claim.

## Verification and remaining decisions

- Original snapshot passed all 12 tests here. Check the branch's GitHub Actions run for the latest suite. Source checks and build passed locally. Touch handler exercised at 120, 219, 221 and 300 ms plus pinch and cancel. Checked hint layout from 320 to 430 CSS pixels.
- Offline Web Audio render of isolated rain at intensity .82 with a fixed seed: about +1 dB during a full gust in the open, almost unchanged under the oak. Listen on speakers and headphones before choosing the mix. No subjective listening or physical phone test here.
- Try phone heat, FPS and pinch vs walking on real hardware. Check the hat at night and coast, rainbow and puddle edges on mobile GPUs. No decision to publish.
- Optional codex/interactions branches from this work. Review it separately. No personal content or minigames added.

## codex/interactions — optional leaf boat

Built on 389d273. Tap or click open stream water away from stepping stones to set one oak leaf afloat, even on a dry day. Tap beside it to push it with the existing ripples. The same boat must finish its voyage before another can start. Natural launches still work. No new models, controls, timers or render passes.

Verified in phone-size Chromium with simulated touch at x=2.5 on the stream. A tap launched the leaf, a second did not reset it, and it moved with the water. No console errors during the check. Try the small-screen gestures on device. If launching without rain feels too common, consider limiting launches to damp ground. To leave this experiment out, use codex/rain-polish instead.

## codex/field-notes — optional visitor experiment by Codex

Based on codex/interactions at 1086938. The only new work after that commit is this experiment. No changes to Claude’s branches or the live site. Keep it separate for review.

- After Explore, choose Find things. Up to three labels follow objects in view. Click the label or tap its tip. Hide hints returns to the normal view. Seed 7 at hour 13 starts near the oak, swing and dandelions on desktop. On a tall phone, look for the stream and a pebble first.
- Shake the oak, push the swing in its direction of travel, kick a stone, stir a gust at a flower, blow a clearing of dandelion seeds or launch a leaf. The swing, tree, dandelions and water also record ordinary interactions with hints off. The visitor never commands a robot scene.
- Field notes remembers six discoveries and three photo marks in localStorage under meadow-notes. The camera takes the next rendered frame without UI and opens the book. Only the latest JPEG stays in memory. Download before another shot or a reload. Nothing is uploaded. Rain in sunshine includes breaks in cloud cover. Rainbow checks the foot in frame and strength, not pixel occlusion.
- src/interface/notes.js owns the prompts, collection and shutter. No new 3D draws, dependencies or continuous image capture. Projection only runs with hints open. The book leaves the simulation running.
- Verified all six actions across camera positions, a mouse click while driving without firing, touch on a label and on the stream, saved notes after reload and Escape. Checked a real rendered phone-size photo and sunshower mark. Forced a downpour and rainbow to test their marks with rendering skipped. Build and source checks passed. See Actions for the full suite on this revision.
- Still worth checking on a physical phone: moving labels under a thumb, notch clearance, sustained frame rate, JPEG download and whether Find things earns its screen space. To omit the whole experiment use codex/interactions. No publishing approval.

## codex/fireflies — Codex night experiment

Based on codex/field-notes at 51da16e. Use that branch to leave this out. Still unpublished. No edits to main or rain-polish.

- Try ?hour=21&seed=7 or switch to night. Open Find things and choose Call fireflies on a flower. Other hints step aside. Tap dry grass to guide the same seven strays to a new spot. On desktop, let go of driving first so clicks reach the ground. Use the camera when five are circling together. Each new tap gives them nine more seconds. Daylight, substantial rain, a nearby shot or walking far away breaks the gathering.
- Reuses existing fireflies, lights and point geometry. The prompt now samples flowers across different clumps. No extra draw calls or dependencies. The photo mark counts bright visitors near the call in the camera frame, without checking occlusion or overlap.
- Checked mouse and simulated touch in Chromium, the rendered phone layout at 390×844, photo credit, off-camera rejection, timeout, scattering, rain and daylight. Build and source checks passed. Check Actions on this branch. Still needs real phone testing and a decision on whether the hint layer should stay. No approval to publish.

## codex/spotting — animal album by Codex

Built on codex/fireflies at 887c3a1. Use that parent to keep fireflies and the larger prompts without the album. Keep unpublished.

- Choose Find things. Small gold sparkles mark actions, with text on hover or keyboard focus. Animals are deliberately unmarked. A crosshair over one on desktop and a short hint on entry teach the interaction. Tap or click an animal and the robot blinks as the camera takes its portrait. Field notes shows eight species. Tap the animal again to retake, or the saved print to download. No auto-credit just for walking by. No shot or startle from the photo tap.
- src/interface/album.js crops the next rendered scene into one 160 px JPEG per species. Local browser storage only, in memory if blocked. The regular camera still takes full scenes. Animal positions are checked on tap and mouse movement while hints are on. No extra scene render. These are crops of the visitor view, not a robot-eye camera.
- Hiding, underground, away and offscreen animals are filtered. Foreground grass, the oak and overlapping subjects can still get in the way. A test with ladybirds gave a photo of a leaf, so the eighth slot is butterflies instead. Check phone-size photos before choosing the lineup. Try ?seed=7&hour=13 in the flowers.
- Checked mouse, simulated touch, actual rendered butterfly print, reload and species picking. Build and source checks passed. See Actions for the branch suite. No physical phone test.
