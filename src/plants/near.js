import * as THREE from 'three'
import { height } from '../world/terrain.js'

/*
 * What changes for things that grow when somebody looks at them from among them, and not from
 * above: they bend out of the way of his eye, and light comes through them toward him. All of it
 * is off, and costs next to nothing, for whoever looks down from up there.
 */
export const near = {
  // Where his eye is, and how high the ground is under it. Which way it looks, and whether it does.
  lensAt:{value:new THREE.Vector4(0,-99,0,0)}, lensTo:{value:new THREE.Vector3(0,-1,0)}
}
const ahead = new THREE.Vector3()
export const nearing = {
  // What he sees through just now, if anybody is looking.
  camera:null,
  get on() { return near.lensTo.value.z > .5 },
  look(camera) {
    this.camera = camera
    const at = near.lensAt.value, to = near.lensTo.value
    if (!camera) { to.z = 0; return }
    camera.getWorldDirection(ahead)
    const l = Math.hypot(ahead.x,ahead.z) || 1
    at.set(camera.position.x,camera.position.y,camera.position.z,height(camera.position.x,camera.position.z))
    to.set(ahead.x/l,ahead.z/l,1)
  }
}

export const nearShader = `
  uniform vec4 lensAt;
  uniform vec3 lensTo;
  // 1 right in front of him, 0 from \`far\` metres on, and always 0 for anybody else.
  float closeTo(vec3 p, float from, float far) { return lensTo.z > .5 ? 1.-smoothstep(from,far,distance(p,lensAt.xyz)) : 0.; }
  // How far something rooted here leans out of his way, at the height of p. It turns aside round
  // a spot just behind his eye, so that it slides past and never jumps from one side to the other.
  vec3 aside(vec2 root, vec3 p) {
    if (lensTo.z < .5) return vec3(0.);
    vec2 off = root-lensAt.xz+lensTo.xy*.3;
    float d = length(off);
    if (d > 1.7) return vec3(0.);
    float up = clamp((p.y-lensAt.w)/max(.4,lensAt.y-lensAt.w),0.,1.3), much = 1.-smoothstep(.25,1.7,d);
    much *= .95*up*up;
    return vec3(off.x/max(d,.12)*much,-much*much*.34,off.y/max(d,.12)*much);
  }
  // Light from behind it, for whoever looks toward the sun. The lower the sun, the more.
  float against(vec3 p) {
    vec2 to = normalize(p.xz-cameraPosition.xz+.0001);
    float facing = max(0.,dot(to,normalize(toSun.xz+.0001)));
    return lensTo.z*facing*facing*(1.15-.75*toSun.y);
  }
`
