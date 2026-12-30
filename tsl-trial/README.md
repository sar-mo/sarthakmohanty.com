Scripts from the trial of one shader in TSL. They have paths of the scratch folder in them.

- `gen.mjs` takes the ground's GLSL and has three's transpiler turn it into TSL, `asm.py` makes `soil.js` of that.
  Afterwards by hand: `mat2` of four numbers became two columns, because TSL reads plain numbers row by row, and
  `i % 3` became `float(i).mod(3)`, because `remainder` does not exist.
- `tsl-ab.js` and `tsl-bare.js` compare both in the same frame. `tsl-time.mjs` and `tsl-build.mjs` time them.

## Step 0: what is shared
- `shared.mjs` made `src/shading/{sky,land,burn,marks,grain,near,waves,ocean,foam,drops,heavens}.js` out of the GLSL, once. They are kept by hand from here on; running it again overwrites them.
- `functions.js` (with `functions-page.js`, `shared.json`) compares every shared function with its GLSL, over 16384 throws of the dice.
- `tsl-proofs.js` compares the flowers, stems and motes, `tsl-ab.js` and `tsl-bare.js` the ground.
- `draws.mjs` times the script for each draw.
