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

- `main.js` puts the world together and runs it.
- `terrain.js`, `ground.js`, `grass.js`, `meadow.js`, `tree.js`, `water.js`, `sky.js` and `wind.js` are the place.
- `gait.js` walks, `alive.js` decides what to do, and `laser.js` is best kept away from the grass.
- `atmosphere.js` and `effects.js` are the sound.
- `robot.py` builds the robot in Blender.
- `archive/` is the 2023 website, a separate project served at [archive.sarthakmohanty.com](https://archive.sarthakmohanty.com).
