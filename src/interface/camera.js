import * as THREE from 'three'

/*
 * The one who is watching. Always from the same side and the same way up: it goes
 * after the robot, leans in and back, and is shaken when something big happens.
 */
const {clamp} = THREE.MathUtils
// Everything that any window sees where the site begins, in one picture. Only for who paints it, see tests/painting/.
export const whole = import.meta.env.DEV && new URLSearchParams(location.search).has('whole')

export function watcher({scene, renderer, calm}) {
  const camera = new THREE.OrthographicCamera(-5,5,5,-5,.1,120)
  const offset = new THREE.Vector3(3,5.6,9).setLength(45)
  camera.position.copy(offset)
  camera.lookAt(0,0,0)
  const view = offset.clone().normalize()
  const focus = new THREE.Vector3(), goal = new THREE.Vector3(), wanted = new THREE.Vector3()
  const lead = new THREE.Vector3(), aside = new THREE.Vector3(), kick = new THREE.Vector3(), right = new THREE.Vector3(), across = new THREE.Vector3()
  // Pixels to a metre, before anyone leans in.
  let grain = 1
  let shake = 0, follow = 2.6, charging = 1, nearer = 1
  // Along the picture, to the right or up.
  const along = axis => right.setFromMatrixColumn(camera.matrixWorld,axis)
  return {
    camera, offset, view, focus,
    // How many times more of the world is in view than usual. Only #debug asks.
    wide:1,
    get grain() { return grain },
    /* Fits the window. `rough` is for a phone that cannot keep up. */
    resize(post, rough) {
      const {wide} = this
      const half = wide * (whole ? 11.5 : Math.max(6.2, Math.min(11.5, 6.8 * innerHeight / innerWidth)))
      // A phone fits more of the field on a smaller screen, so its pixels are finer
      // and the robot is drawn with as many as it gets anywhere else.
      // Where it cannot keep up they get coarser, but never so much that it looks broken.
      const small = Math.min(innerWidth,innerHeight) < 600
      const block = whole ? 1 : small ? [1,1.4,1.75][rough] : 2
      const width = Math.ceil(innerWidth / block)
      const tall = Math.ceil(innerHeight / block)
      // Square pixels, plus one spare around the edge.
      const pixel = 2 * half / tall
      camera.top = pixel * (tall / 2 + 1)
      camera.bottom = -camera.top
      camera.right = pixel * (width / 2 + 1)
      camera.left = -camera.right
      // Depth and haze stretch with it, or the far side would be lost in fog.
      camera.near = 45 - 44.9 * wide
      camera.far = 45 + 75 * wide
      scene.fog.near = 45 - 7 * wide
      scene.fog.far = 45 + 37 * wide
      camera.updateProjectionMatrix()
      grain = 1 / pixel
      const sharp = Math.min(2, devicePixelRatio)
      const over = Math.round(innerWidth * sharp)
      const down = Math.round(innerHeight * sharp)
      renderer.setSize(over, down, false)
      post.resize(width, tall, over, down)
    },
    /* Where something is across the screen, for sounds to come from. */
    side(point) { return across.subVectors(point,focus).dot(along(0))/camera.right },
    /* Is there at once, instead of going there. */
    settle(player, ground) { focus.copy(player).setY(ground+.82); lead.set(0,0,0); aside.set(0,0,0) },
    /* Something shook the ground, and threw the picture that way. */
    jolt(amount, x, z, y = 0) {
      if (calm.matches) return
      shake = Math.max(shake,amount)
      kick.set(x,y,z)
    },
    /* `drive` is where a driver is headed, `friend` whoever he is with, and `framing` the way in. */
    update(dt, time, {player, ground, driven, drive, friend, frame, framing, fire, close, glance, visit}) {
      // Look a little way ahead of someone in a hurry.
      if (driven) wanted.copy(drive).multiplyScalar(.26)
      else wanted.set(0,0,0)
      lead.lerp(wanted,1-Math.exp(-4*dt))
      goal.copy(player).add(lead).setY(ground + .82)
      // In company the picture is of both of them. It is eased into and out of, or
      // the camera would set off with a lurch.
      wanted.set(0,0,0)
      if (friend) wanted.set(clamp((friend.x-player.x)*.42,-1.7,1.7),0,clamp((friend.z-player.z)*.42,-1.7,1.7))
      // Or something is going on that nobody should miss, and it may well be up a tree.
      if (frame) wanted.copy(frame.at).sub(goal).multiplyScalar(frame.share).clampLength(0,3)
      goal.add(aside.lerp(wanted,1-Math.exp(-2.5*dt)))
      // Let it move around the frame by itself; lock on when someone is driving.
      follow += ((driven ? 9 : 2.6) - follow) * (1 - Math.exp(-5*dt))
      focus.lerp(goal,1 - Math.exp(-follow*dt))
      camera.position.copy(focus).add(offset).add(kick)
      // On the doorstep the robot stands aside for the words.
      if (framing.away) camera.position.addScaledVector(along(1),-2*framing.y*camera.top/framing.zoom)
      // On the way to his eye it ends up in the middle, and never swerves getting there.
      if (visit.near) camera.position.addScaledVector(wanted.subVectors(visit.eye,focus),1-(1-visit.near)/visit.zoom)
      kick.multiplyScalar(Math.exp(-9*dt))
      shake = Math.max(0,shake-dt*1.9)
      if (shake) {
        // Layered sines give a rattle that decays without jumping.
        const force = .34*shake*shake
        camera.position.addScaledVector(along(0),force*(Math.sin(time*83)+.6*Math.sin(time*131+1)))
        camera.position.addScaledVector(along(1),force*(Math.sin(time*97+2)+.6*Math.sin(time*149)))
      }
      // Lean in while it charges, get thrown back when it fires.
      charging += ((fire.locked ? .965 : 1+.045*fire.charge)-charging)*(1-Math.exp(-(fire.locked ? 30 : 7)*dt))
      // Small things are watched from a little nearer. It drifts in, never jumps.
      nearer += (close-nearer)*(1-Math.exp(-(driven ? 5 : 1.9)*dt))
      camera.zoom = charging*nearer*framing.zoom*glance*visit.zoom
      camera.updateProjectionMatrix()
    }
  }
}
