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
