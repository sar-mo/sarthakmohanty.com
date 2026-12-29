Scripts from the trial of one shader in TSL. They have paths of the scratch folder in them.

- `gen.mjs` takes the ground's GLSL and has three's transpiler turn it into TSL, `asm.py` makes `soil.js` of that.
  Afterwards by hand: `mat2` of four numbers became two columns, because TSL reads plain numbers row by row, and
  `i % 3` became `float(i).mod(3)`, because `remainder` does not exist.
- `tsl-ab.js` and `tsl-bare.js` compare both in the same frame. `tsl-time.mjs` and `tsl-build.mjs` time them.
