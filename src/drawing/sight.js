import * as THREE from 'three'
import { kept } from './depth.js'
import { instead, made } from '../nodes/trial.js'

/*
 * Whether somebody can really be seen, among all that grass. The outline of an animal is
 * worked out here, a few cells wide, and the graphics card is asked at each of them if it
 * is that animal which is there in the last picture, or something in front of it.
 */
const cells = 32, most = 4

export function sight({renderer, post}) {
  const ask = new Float32Array(cells*cells*most*4), given = new Uint8Array(cells*cells*most*4)
  const asked = new THREE.DataTexture(ask,cells,cells*most,THREE.RGBAFormat,THREE.FloatType)
  const answer = new THREE.WebGLRenderTarget(cells,cells*most,{depthBuffer:false})
  const {shared, run} = post.parts
  const material = new THREE.ShaderMaterial({
    depthTest:false, depthWrite:false, uniforms:{asked:{value:asked}, depth:{value:post.frame.depthTexture}, eyeAt:shared.eyeAt, range:shared.range},
    vertexShader:'void main() { gl_Position = vec4(position.xy,0.,1.); }',
    fragmentShader:`
      uniform sampler2D asked, depth;
      uniform vec4 eyeAt;
      uniform vec2 range;
      float metres(float d) { return eyeAt.w > .5 ? range.x*range.y/(range.y-d*(range.y-range.x)) : range.x+d*(range.y-range.x); }
      void main() {
        vec4 here = texelFetch(asked,ivec2(gl_FragCoord.xy),0);
        float between = metres(here.z)-metres(texture2D(depth,here.xy).r);
        gl_FragColor = vec4(here.w*step(abs(between),.05));
      }`
  })
  instead(material,() => made.asking)
  const point = new THREE.Vector3(), spots = [], grid = new Float32Array(cells*cells)

  /* Its outline on the page, in the pixels of the page: how far it reaches, how far away it
     is, and how close it comes to a place. `measure` tells every corner of it, three to a
     face, and then those of what is clear and hides nothing. Null if it is not all there. */
  function outline(measure, camera, x = 0, y = 0) {
    const {width, height} = post.frame
    let left = 1e9, right = -1e9, top = 1e9, bottom = -1e9, deep = 0, out = false, n = 0
    spots.length = 0
    const reach = corner => {
      point.copy(corner).project(camera)
      const far = kept(point.z,camera)
      out ||= far < 0 || far > 1
      const px = (point.x+1)*width/2, py = (point.y+1)*height/2
      left = Math.min(left,px); right = Math.max(right,px)
      top = Math.min(top,py); bottom = Math.max(bottom,py)
      return {x:px,y:py,z:far}
    }
    measure(corner => { const at = reach(corner); spots.push(at); deep += at.z; n++ })
    if (!n || out) return null
    const low = {left,top}, step = Math.max(1,(right-left)/(cells-1),(bottom-top)/(cells-1))
    const first = {x:Math.floor(low.left)+.5, y:Math.floor(low.top)+.5}
    measure(null,reach)
    grid.fill(2)
    for (let i = 0; i+2 < n; i += 3) {
      const a = spots[i], b = spots[i+1], c = spots[i+2], area = (b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x)
      if (Math.abs(area) < 1e-6) continue
      const across = [a.x,b.x,c.x].map(v => (v-first.x)/step), down = [a.y,b.y,c.y].map(v => (v-first.y)/step)
      for (let v = Math.max(0,Math.ceil(Math.min(...down))); v <= Math.min(cells-1,Math.floor(Math.max(...down))); v++) {
        for (let u = Math.max(0,Math.ceil(Math.min(...across))); u <= Math.min(cells-1,Math.floor(Math.max(...across))); u++) {
          const px = first.x+u*step, py = first.y+v*step
          const s = ((px-a.x)*(c.y-a.y)-(py-a.y)*(c.x-a.x))/area, t = ((b.x-a.x)*(py-a.y)-(b.y-a.y)*(px-a.x))/area
          if (s < 0 || t < 0 || s+t > 1) continue
          const z = a.z+(b.z-a.z)*s+(c.z-a.z)*t, slot = v*cells+u
          if (z < grid[slot]) grid[slot] = z
        }
      }
    }
    // The picture has a spare pixel on every side of the page, and counts from the bottom.
    const pageX = px => (px-1)/(width-2)*innerWidth, pageY = py => (1-(py-1)/(height-2))*innerHeight
    const filled = new Float32Array(cells*cells*4)
    let near = 1e9, count = 0
    for (let slot = 0; slot < cells*cells; slot++) {
      if (grid[slot] > 1) continue
      const px = first.x+slot%cells*step, py = first.y+Math.floor(slot/cells)*step
      filled.set([px/width,py/height,grid[slot],1],slot*4)
      near = Math.min(near,Math.hypot(pageX(px)-x,pageY(py)-y))
      count++
    }
    return count && {left:pageX(left), right:pageX(right), top:pageY(bottom), bottom:pageY(top), deep:deep/n, near, filled, count}
  }
  // How much of each of them is to be seen, from 0 to 1.
  const pose = outlines => {
    ask.fill(0)
    outlines.forEach(({filled},i) => ask.set(filled,i*filled.length))
    asked.needsUpdate = true
    run(material,answer)
  }
  const shares = outlines => outlines.map(({count},i) => {
    let seen = 0
    for (let k = i*cells*cells; k < (i+1)*cells*cells; k++) if (given[k*4] > 127) seen++
    return seen/count
  })
  return {
    most, material, outline,
    /* So that asking for the first time holds nothing up. */
    rehearse() { pose([]) },
    now(outlines) {
      // With WebGPU there is only `soon`. Nobody counts as hidden then.
      if (!renderer.readRenderTargetPixels) return outlines.map(() => 1)
      pose(outlines)
      renderer.readRenderTargetPixels(answer,0,0,cells,cells*most,given)
      return shares(outlines)
    },
    /* The same, without the page waiting for it. */
    async soon(outlines) {
      pose(outlines)
      await renderer.readRenderTargetPixelsAsync(answer,0,0,cells,cells*most,given)
      return shares(outlines)
    }
  }
}
