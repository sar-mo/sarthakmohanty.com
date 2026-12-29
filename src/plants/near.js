import * as THREE from 'three'
import { height } from '../world/terrain.js'
import { inside } from '../drawing/inside.js'

/*
 * What changes for things that grow when somebody looks at them from among them, and not from
 * above: they bend out of the way of his eye, and light comes through them toward him. For whoever
 * looks down from up there it is not even in the shaders; see inside.js.
 */
export const near = {
  // Where his eye is, and how high the ground is under it. Which way it looks, and whether it does.
  lensAt:{value:new THREE.Vector4(0,-99,0,0)}, lensTo:{value:new THREE.Vector3(0,-1,0)},
  // How much he is moving through it, 0 to 1, and a clock to shiver by.
  brush:{value:new THREE.Vector2()}
}
const ahead = new THREE.Vector3()
export const nearing = {
  // What he sees through just now, if anybody is looking.
  camera:null,
  get on() { return near.lensTo.value.z > .5 },
  look(camera, dt) {
    this.camera = camera
    inside.on = !!camera
    const at = near.lensAt.value, to = near.lensTo.value
    if (!camera) { to.z = 0; return }
    camera.getWorldDirection(ahead)
    const l = Math.hypot(ahead.x,ahead.z) || 1
    const pace = Math.min(1,Math.hypot(camera.position.x-at.x,camera.position.z-at.z)/dt/2.2)
    // It starts with his first step, and dies away after his last.
    const {value:brush} = near.brush
    brush.x += (pace-brush.x)*(1-Math.exp(-(pace > brush.x ? 9 : 2.4)*dt))
    brush.y = (brush.y+dt)%600
    at.set(camera.position.x,camera.position.y,camera.position.z,height(camera.position.x,camera.position.z))
    to.set(ahead.x/l,ahead.z/l,1)
  }
}

export const nearShader = `
  uniform vec4 lensAt;
  uniform vec3 lensTo;
  uniform vec2 brush;
  // 1 right in front of him, 0 from \`far\` metres on, and always 0 for anybody else.
  float closeTo(vec3 p, float from, float far) { return lensTo.z > .5 ? 1.-smoothstep(from,far,distance(p,lensAt.xyz)) : 0.; }
  // How far something rooted here leans out of his way, at the height of p, if it is within
  // \`reach\`. It turns aside round a spot just behind his eye, so that it slides past and never
  // jumps from one side to the other, and shivers while he goes through.
  vec3 aside(vec2 root, vec3 p, float reach) {
    vec2 off = root-lensAt.xz+lensTo.xy*.3;
    float d = length(off);
    if (d > reach || lensTo.z < .5) return vec3(0.);
    float up = clamp((p.y-lensAt.w)/max(.4,lensAt.y-lensAt.w),0.,1.3), much = 1.-smoothstep(.25,reach,d);
    float shiver = 1.+brush.x*.22*sin(brush.y*21.+root.x*37.+root.y*23.);
    much *= mix(.95*up,1.25,clamp((reach-1.7)/.7,0.,1.)*.6)*up*shiver;
    return vec3(off.x/max(d,.12)*much,-min(1.,much*much)*.34*max(.4,up),off.y/max(d,.12)*much);
  }
  // Light from behind it, for whoever looks toward the sun. The lower the sun, the more.
  float against(vec3 p) {
    vec2 to = normalize(p.xz-cameraPosition.xz+.0001);
    float facing = max(0.,dot(to,normalize(toSun.xz+.0001)));
    return lensTo.z*facing*facing*(1.15-.75*toSun.y);
  }
`

/* The same for every one of them, in the fragment shader. Whatever is right at the lens is left out,
   pixel by pixel; it would only be a blot. */
export const clearOf = `
  float dice = fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
  if (1./gl_FragCoord.w < .3+.22*dice) discard;
`
/* And one of a pair gives way to the other. */
export const givesWay = fine => `${clearOf}\nif (tier ${fine ? '<=' : '>'} dice) discard;`
