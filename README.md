# sarthakmohanty.com

A small meadow and the robot that lives in it. Built with [three.js](https://threejs.org), with no engine and no downloaded sounds or textures: the light, the grass, the water and every sound are made in code while the page loads.

Leave it alone and the robot finds its own things to do. Or take over with `W A S D` or the arrow keys, aim with the mouse, and hold to fire. On a phone, drag to walk. Night falls when it does where you are. Add `#debug` to the address for the frame rate and some switches.

## Run it

Use Node.js 24 and pnpm 9.

```sh
pnpm install
pnpm dev
```

## Where things are

- `src/start.js` settles who draws, WebGL or WebGPU, and fetches the rest.
- `src/main.js` puts the world together and runs it.
- `src/world/`, `src/plants/` and `src/animals/` are the place and what lives there.
- `src/robot/` walks, decides what to do, and has a laser that is best kept away from the grass.
- `src/sound/`, `src/interface/` and `src/drawing/` are what is heard, touched and seen.
- `robot.py` builds the robot in Blender.

[GUIDE.md](GUIDE.md) says how it fits together and how to add to it. `pnpm check` and `pnpm test` say whether it still works.
