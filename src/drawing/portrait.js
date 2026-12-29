import * as THREE from 'three'
import { parted } from '../plants/parted.js'
import { height, surface } from '../world/terrain.js'

/*
 * A photograph of one animal. The world is drawn once more, through a long lens that is
 * pointed at whoever it is, onto a small picture of its own: so an ant is as large in its
 * picture as a duck is in its, and made of as many pixels. It happens in the same frame as
 * the page's own picture and before it, which then covers up all trace of it.
 */
const fine = 180, times = 4
const lens = 24, spread = 2*Math.tan(lens*Math.PI/360)
// How far down an animal is looked at from, and how far round from its face, in radians.
// `perches` is for those on flowers and reeds: how far in front of it they are parted.
// `least` is the smallest it is taken for, in metres: folded wings should not fill a picture.
const usual = {down:.36, round:.7, least:0, front:1}
const ways = {
  duck:{front:-1, round:.95}, duckling:{front:-1, down:.3, round:.6}, rabbit:{round:.5}, snail:{front:-1, round:1.1},
  butterfly:{perches:1.05, front:-1, down:.62, round:.5, least:.42}, dragonfly:{perches:.7, front:-1, down:.6, round:.8},
  bee:{front:-1}, ladybird:{perches:1.05, front:-1, down:.5}, firefly:{front:-1, down:.3, round:2.2, least:.32},
  ant:{front:-1, down:.2, round:1}, pillbug:{front:-1, down:.27}, worm:{front:-1, down:.32, round:1.1}, spider:{down:.12, round:.45}
}

export function portraits({renderer, scene, post, sky, scales, solid, him}) {
  const {shared,gather,soften,compose,run} = post.parts
  const target = (size, depth = false) => new THREE.WebGLRenderTarget(size,size,{type:THREE.HalfFloatType,depthBuffer:depth,stencilBuffer:depth})
  const frame = target(fine,true), finished = target(fine), glows = [target(fine/2),target(fine/2)]
  frame.depthTexture = new THREE.DepthTexture(fine,fine,THREE.UnsignedInt248Type)
  frame.depthTexture.format = THREE.DepthStencilFormat
  frame.samples = post.frame.samples
  const camera = new THREE.PerspectiveCamera(lens,1,.1,70), beam = scene.children.find(thing => thing.isSpotLight)
  const print = document.createElement('canvas')
  print.width = print.height = fine*times
  const pen = print.getContext('2d')
  pen.imageSmoothingEnabled = false

  // Sharp where the animal is and soft behind it, which is most of what makes it a
  // photograph. After dark there is a flash, and it does not reach far.
  const develop = new THREE.ShaderMaterial({
    depthTest:false, depthWrite:false,
    uniforms:{image:{value:finished.texture},depth:{value:frame.depthTexture},night:sky.night,near:{value:.1},far:{value:70},at:{value:1},deep:{value:.1}},
    vertexShader:'varying vec2 uv2; void main() { uv2 = uv; gl_Position = vec4(position.xy,0.,1.); }',
    fragmentShader:`
      varying vec2 uv2;
      uniform sampler2D image, depth;
      uniform float night, near, far, at, deep;
      float awayAt(vec2 uv) { return near*far/(far-texture2D(depth,uv).r*(far-near)); }
      float softAt(float away) { return 7.*smoothstep(0.,1.,max(0.,abs(away-at)-deep)/(at*.9)); }
      // The last pass before this one adds a fine weave, too faint to see until a flash is
      // put on it. It is taken out again.
      float weave(vec2 p) { return fract(52.9829189*fract(dot(floor(p),vec2(.06711056,.00583715)))); }
      vec3 lit(vec2 uv, float away) {
        vec3 color = max(vec3(0.),min(texture2D(image,uv).rgb,vec3(6.))-(weave(uv*${fine}.+7.)-.5)*.004);
        // What the lantern has lit already needs no more, nor does what glows by itself.
        float reach = at/max(away,at*.6), bright = dot(color,vec3(.3,.59,.11));
        return color*mix(vec3(1.),(1.+vec3(6.4,5.1,3.9)*reach*reach*reach)/(1.+5.*bright),night);
      }
      void main() {
        float away = awayAt(uv2), wide = softAt(away);
        vec3 sum = lit(uv2,away);
        float all = 1.;
        for (int i = 0; i < 48; i++) {
          float r = sqrt((float(i)+.5)/48.)*7., a = float(i)*2.3999632;
          vec2 uv = uv2+vec2(cos(a),sin(a))*r/${fine}.;
          float there = awayAt(uv);
          // What is sharp does not spill over what is behind it.
          float weight = smoothstep(r-1.,r,min(softAt(there),there > away ? wide : 9.)+.3);
          sum += lit(uv,there)*weight;
          all += weight;
        }
        vec3 color = sum/all;
        color = mix(vec3(dot(color,vec3(.3,.59,.11))),color,1.08)*vec3(1.03,1.,.95);
        vec2 corner = uv2-.5;
        color *= 1.-dot(corner,corner)*.55;
        gl_FragColor = vec4(color,1.);
        #include <colorspace_fragment>
      }`
  })

  const middle = new THREE.Vector3(), out = new THREE.Vector3(), right = new THREE.Vector3(), up = new THREE.Vector3(), face = new THREE.Vector3(), point = new THREE.Vector3()
  const ray = new THREE.Raycaster(), parts = [], quarter = new THREE.Vector4()
  // How much stands between it and there. There is no need to count past `most`.
  function hidden(corners, nose, far, deep, others, most) {
    let count = 0
    // A bank in front of it hides all of it at once.
    for (const t of [.12,.2,.3,.45,.7,1]) if (middle.y+out.y*far*t < height(middle.x+out.x*far*t,middle.z+out.z*far*t)+.04*far*t) count += 3
    // The nose counts twice: a picture without a face is not much of one.
    for (const from of [nose,nose,middle,...[.05,.25,.45,.65,.85].map(share => corners[Math.floor(corners.length*share)])]) {
      if (count >= most) return count
      ray.far = far
      ray.set(point.copy(from).addScaledVector(out,.02),out)
      let hit = ray.intersectObjects(solid,false).length || host && ray.intersectObjects(parts,false).length
      if (!hit) {
        // Its own body is among the others, so they are only looked for from in front of it.
        ray.far = far-deep
        ray.ray.origin.addScaledVector(out,deep+middle.dot(out)-from.dot(out))
        hit = ray.intersectObjects(others,false).length
      }
      if (hit) count++
    }
    return count
  }
  // Whether it is sitting on him. Otherwise he keeps out of its picture, unless he is only
  // somewhere in the background.
  let host = false
  function sitting(corners) {
    if (!parts.length) for (const piece of him()) piece.traverse(part => { if (part.isMesh) parts.push(part) })
    ray.far = .3
    return [0,.3,.6,.9].some(share => {
      ray.set(point.copy(corners[Math.floor(corners.length*share)]).setY(middle.y),face.set(0,-1,0))
      return ray.intersectObjects(parts,false).length > 0
    })
  }
  // Out from the animal, toward whoever is taking the picture.
  const aim = (turn, down) => out.set(Math.sin(turn)*Math.cos(down),Math.sin(down),Math.cos(turn)*Math.cos(down))
  // The corners as they are seen from there: the middle of them, and how far they reach.
  function measure(corners) {
    right.set(out.z,0,-out.x).normalize()
    up.crossVectors(out,right)
    const low = [1e9,1e9,1e9], high = [-1e9,-1e9,-1e9], axes = [right,up,out]
    for (const corner of corners) for (let i = 0; i < 3; i++) {
      const d = corner.dot(axes[i])
      low[i] = Math.min(low[i],d); high[i] = Math.max(high[i],d)
    }
    middle.set(0,0,0)
    axes.forEach((axis,i) => middle.addScaledVector(axis,(low[i]+high[i])/2))
    // By how much of the picture it covers, but with room for a wing held out.
    const w = high[0]-low[0], h = high[1]-low[1]
    return {across:Math.max(Math.sqrt(w*h)/.56,w/.86,h/.86), deep:(high[2]-low[2])/2}
  }

  /* `corners` are points all over it, `turned` is how it stands, if anybody knows, and
     `others` whatever else might be in the way. */
  function pose({kind, corners, turned, outward, others}) {
    const way = {...usual,...ways[kind]}
    aim(0,way.down)
    measure(corners)
    host = sitting(corners)
    let low = 1e9
    for (const corner of corners) low = Math.min(low,corner.y)
    const grounded = low < surface(middle.x,middle.z)+.35
    // Down there the plants are parted for it. Whoever sits on one keeps that, and only
    // those in front of it are.
    const free = grounded && !way.perches
    let front = Math.PI/4, sure = 0
    if (turned) {
      // Climbing, it is seen from the back, which is the side that is turned to the world.
      const steep = Math.hypot(turned.elements[4],turned.elements[6]) > Math.abs(turned.elements[5])
      face.setFromMatrixColumn(turned,steep ? 1 : 2)
      if (Math.hypot(face.x,face.z) > .001) { front = Math.atan2(face.x*(steep ? 1 : way.front),face.z*(steep ? 1 : way.front)); sure = 1 }
    }
    if (outward) front = Math.atan2(outward.x,outward.z)
    face.set(Math.sin(front),0,Math.cos(front))
    const nose = corners.reduce((best,corner) => corner.dot(face) > best.dot(face) ? corner : best), angles = []
    for (const down of [way.down,way.down+.25,way.down+.5]) {
      for (const round of [way.round,-way.round,way.round+.6,-way.round-.6,way.round+1.3,-way.round-1.3]) {
        aim(front+round,down)
        // From where its face is seen, and with the light on that side of it.
        angles.push({turn:front+round,down,cost:sure*Math.abs(round)*.8+(down-way.down)*1.5-.5*Math.max(-.6,out.dot(sky.toSun.value))})
      }
    }
    // The best of them that has nothing in the way, or else the one with the least.
    let best = null, least = 99, deep, across, far
    const from = angle => {
      aim(angle.turn,angle.down);
      ({across,deep} = measure(corners))
      across = Math.max(across,way.least)
      far = across/spread
    }
    const since = performance.now()
    for (const angle of angles.sort((a,b) => a.cost-b.cost)) {
      from(angle)
      const count = hidden(corners,nose,far,deep,others,least)
      if (count < least) { least = count; best = angle }
      // Looking any longer than this would hold up the page.
      if (!count || performance.now()-since > 6) break
    }
    from(best)
    camera.position.copy(middle).addScaledVector(out,far)
    camera.lookAt(middle)
    // Nothing closer than this is in the picture. The ground in front of it has to be.
    camera.near = Math.max(far*.12,far-deep-across*(free ? .95/Math.tan(best.down) : .03))
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    const ahead = free ? 0 : across*(way.perches ?? 1)
    parted.partedWide.value.set(across*.42,across*.55)
    parted.partedAlong.value.set(middle.x+out.x*ahead,middle.z+out.z*ahead,camera.position.x,camera.position.z)
    return {far,deep,across}
  }

  function draw({far, deep, across}) {
    const was = {image:shared.image.value,depth:shared.depth.value,simple:shared.simple.value,glow:compose.uniforms.glow.value,
      texel:shared.texel.value.clone(),near:scene.fog.near,far:scene.fog.far,lamp:sky.lamp.value,beam:beam?.intensity,shadows:renderer.shadowMap.autoUpdate,scales:scales.map(scale => scale.value)}
    shared.image.value = frame.texture
    shared.depth.value = frame.depthTexture
    shared.texel.value.setScalar(1/fine)
    // No shafts: they are worked out for looking down from afar.
    shared.simple.value = 1
    compose.uniforms.glow.value = glows[0].texture
    shared.centre.value.copy(middle)
    shared.eyeAt.value.setFromMatrixPosition(camera.matrixWorld).w = 1
    shared.range.value.set(camera.near,camera.far)
    // What he sees of himself in the water is only for him.
    post.own.shown.ownLevel.value = -99
    shared.toScreen.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    shared.toWorld.value.copy(shared.toScreen.value).invert()
    camera.matrixWorld.extractBasis(shared.sideways.value,shared.upward.value,shared.view.value)
    // His lantern would drown out the flash.
    sky.lamp.value *= .15
    if (beam) beam.intensity *= .15
    scene.fog.near = far+6
    scene.fog.far = far+40
    // Halos are for seeing them from afar.
    for (const scale of scales) scale.value = .25*fine/across
    renderer.shadowMap.autoUpdate = false

    const gone = host ? [] : him().filter(piece => piece.visible && point.copy(piece.position).sub(middle).dot(out) > -2.2*across-1)
    for (const piece of gone) piece.visible = false
    renderer.setRenderTarget(frame)
    renderer.render(scene,camera)
    for (const piece of gone) piece.visible = true
    run(gather,glows[0])
    const {along,image} = soften.uniforms
    image.value = glows[0].texture
    along.value.set(2/fine,0)
    run(soften,glows[1])
    image.value = glows[1].texture
    along.value.set(0,2/fine)
    run(soften,glows[0])
    run(compose,finished)
    Object.assign(develop.uniforms.near,{value:camera.near})
    Object.assign(develop.uniforms.at,{value:far})
    Object.assign(develop.uniforms.deep,{value:deep+across*.12})
    renderer.getViewport(quarter)
    renderer.setViewport(0,0,fine,fine)
    run(develop,null)
    renderer.setViewport(quarter)
    // Square pixels stay square, however large it is held up.
    pen.drawImage(renderer.domElement,0,renderer.domElement.height-fine,fine,fine,0,0,print.width,print.height)

    shared.image.value = was.image
    shared.depth.value = was.depth
    shared.simple.value = was.simple
    shared.texel.value.copy(was.texel)
    compose.uniforms.glow.value = was.glow
    sky.lamp.value = was.lamp
    if (beam) beam.intensity = was.beam
    scene.fog.near = was.near
    scene.fog.far = was.far
    scales.forEach((scale,i) => { scale.value = was.scales[i] })
    renderer.shadowMap.autoUpdate = was.shadows
    parted.partedWide.value.set(0,0)
  }

  return {
    develop,
    /* Once behind the veil, so that the first photograph is as quick as the rest. */
    rehearse() { draw({far:5,deep:.5,across:2}) },
    /* Has to be followed by the page's own picture in the same frame. */
    take(subject) { draw(pose(subject)); return print }
  }
}
