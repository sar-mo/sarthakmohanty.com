import * as THREE from 'three'

/*
 * What lies on the glass he looks through: his two lids, and the rain. They go over the
 * finished picture, so nothing of the world is drawn differently for them.
 */
const most = 16

export function lids(renderer, post, random = Math.random) {
  const between = (a, b) => a+random()*(b-a)
  const flat = new THREE.OrthographicCamera(-1,1,1,-1,0,1)
  const {image} = post.last.uniforms
  const shared = {image, size:post.last.uniforms.size, screen:post.last.uniforms.screen}
  const pass = (uniforms, vertexShader, fragmentShader) => new THREE.ShaderMaterial({uniforms:{...shared,...uniforms}, vertexShader, fragmentShader, depthTest:false, depthWrite:false, transparent:true})

  // Two shutters with a bow in them, as his are, and a little light on their edges.
  const shut = {value:0}, glow = {value:1}
  const lid = new THREE.Mesh(new THREE.PlaneGeometry(2,2),pass({shut,glow},`
    varying vec2 at;
    void main() { at = position.xy; gl_Position = vec4(position.xy,0.,1.); }`,`
    varying vec2 at;
    uniform float shut, glow;
    uniform vec2 size;
    void main() {
      vec2 p = (floor((at*.5+.5)*size)+.5)/size*2.-1.;
      // How far this spot is past the edge of the nearer lid. The upper one does most of it.
      float bow = .3*(1.-p.x*p.x)*(1.-shut*.86);
      float upper = p.y-mix(1.02,-.22,shut)-bow, lower = mix(-1.02,-.18,shut)-bow*.7-p.y;
      float past = max(upper,lower);
      float rim = smoothstep(.0,.012,past)*(1.-smoothstep(.02,.055,past));
      float shade = smoothstep(-.34,0.,past)*.4*shut;
      vec3 shell = mix(vec3(.011,.008,.017)+vec3(.04,.03,.06)*glow*exp(-max(0.,past)*7.),vec3(.2,.16,.28)*glow,rim);
      float solid = step(0.,past);
      gl_FragColor = vec4(mix(vec3(.03,.02,.05),shell,solid),max(shade,solid));
      #include <colorspace_fragment>
    }`))
  lid.frustumCulled = false

  // Drops. Each shows the world upside down, as they do, darker along the top and bright below.
  const quad = new THREE.InstancedBufferGeometry()
  quad.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3))
  quad.setIndex([0,1,2,0,2,3])
  const spots = new THREE.InstancedBufferAttribute(new Float32Array(most*4),4)
  quad.setAttribute('spot',spots)
  const wet = new THREE.Mesh(quad,pass({},`
    attribute vec4 spot;
    varying vec2 at;
    varying vec4 drop;
    uniform vec2 size;
    void main() {
      drop = spot;
      vec2 reach = spot.z*vec2(1.15,1.2+spot.w)*2./size;
      at = spot.xy+position.xy*reach;
      gl_Position = vec4(at,0.,1.);
    }`,`
    varying vec2 at;
    varying vec4 drop;
    uniform vec2 size;
    uniform sampler2D image;
    void main() {
      // Measured in the same chunky pixels as everything else.
      vec2 p = (floor((at*.5+.5)*size)+.5-(drop.xy*.5+.5)*size)/drop.z;
      // Drawn out upwards while it runs.
      p.y /= p.y > 0. ? 1.+drop.w : 1.;
      p.x *= 1.+.35*max(0.,p.y)*min(1.,drop.w+.25);
      float d = length(p);
      if (d > 1.) discard;
      vec2 from = clamp(drop.xy*.5+.5-p*vec2(.09,.13)*(1.+d*d),.01,.99);
      // Only the large shapes of it, or there would be more going on in a drop than behind it.
      vec3 seen = texture2D(image,from).rgb*.28;
      for (int i = 0; i < 4; i++) seen += texture2D(image,clamp(from+vec2(i < 2 ? -.028 : .028,i%2 == 0 ? -.04 : .04),.01,.99)).rgb*.18;
      float edge = smoothstep(.62,1.,d);
      seen *= mix(1.04,p.y > 0. ? .66 : .92,edge);
      seen += vec3(.2,.21,.23)*step(length(p-vec2(-.34,.36)),.2);
      seen += vec3(.09)*edge*step(p.y,-.45);
      gl_FragColor = vec4(seen,.86);
      #include <colorspace_fragment>
    }`))
  wet.frustumCulled = false
  const drops = Array.from({length:most}, () => ({x:0, y:0, r:0, full:0, age:0, life:0, run:0, wait:0}))
  let due = 0

  function land(size) {
    const drop = drops.find(drop => drop.life <= 0)
    if (!drop) return
    // Seldom right in the middle, where he is looking.
    let x, y
    do { x = between(-1,1); y = between(-.9,1) } while (Math.hypot(x,y*1.2) < .34)
    Object.assign(drop,{x, y, r:0, full:size, age:0, life:between(3,7), run:0, off:0, wait:between(.6,5)})
  }

  return {
    /* How far they are closed, from 0 to 1, and how light it is out there. */
    close(amount, light = 1) { shut.value = amount; glow.value = light },
    /* Water in his face: this many drops at once, and how big. */
    splash(count, size = 1) { for (let i = 0; i < count; i++) land(between(.5,1.1)*size) },
    /* `rain` is how hard it comes at the glass, and `shaking` whether he is throwing it off. */
    update(dt, rain, shaking) {
      due += rain*dt*3.2
      for (; due > 1; due--) land(between(.4,1)*(.75+.25*rain))
      const tall = shared.size.value.y
      drops.forEach((drop,i) => {
        if (drop.life > 0) {
          drop.age += dt
          drop.life -= dt
          // One after the other they lose their hold, and are gone over the nearer side.
          if (shaking && !drop.off && random() < dt*9) drop.off = Math.sign(drop.x || 1)*between(1.6,3.2)
          if (drop.off) {
            drop.off *= 1+5*dt
            drop.x += drop.off*dt
            drop.y += Math.abs(drop.off)*.16*dt
            if (Math.abs(drop.x) > 1.15) drop.life = 0
          }
          // The heavy ones let go after a while, catch, and go on.
          drop.wait -= dt
          if (drop.wait < 0 && drop.full > .62) { drop.wait = between(.25,1.3); drop.goal = between(.12,.55) }
          drop.run += ((drop.wait > .2 && drop.goal ? drop.goal : 0)-drop.run)*(1-Math.exp(-5*dt))
          if (drop.wait < .2) drop.goal = 0
          drop.y -= drop.run*dt
          if (drop.y < -1.1) drop.life = 0
          drop.r = drop.full*Math.min(1,drop.age*14)*Math.min(1,Math.max(0,drop.life)*1.4)
        }
        spots.setXYZW(i,drop.x,drop.y,drop.life > 0 ? Math.max(.01,drop.r*tall*.031) : 0,Math.min(.8,drop.run*2))
      })
      spots.needsUpdate = true
    },
    clear() { for (const drop of drops) drop.life = 0 },
    /* Over whatever is on the screen by now. */
    render() {
      const some = drops.some(drop => drop.life > 0)
      if (!some && shut.value < .004) return
      const {autoClear} = renderer, shadows = renderer.shadowMap.autoUpdate
      renderer.autoClear = renderer.shadowMap.autoUpdate = false
      renderer.setRenderTarget(null)
      if (some) renderer.render(wet,flat)
      if (shut.value >= .004) renderer.render(lid,flat)
      renderer.autoClear = autoClear
      renderer.shadowMap.autoUpdate = shadows
    }
  }
}
