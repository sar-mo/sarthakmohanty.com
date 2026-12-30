import * as THREE from 'three'
import { glowing as additive } from '../drawing/stencil.js'

import { DecalGeometry } from 'three/addons/geometries/DecalGeometry.js'
import { either, made } from '../nodes/trial.js'

const chargeTime = .7
const duration = .4
const up = new THREE.Vector3(0,1,0)
const outward = new THREE.Vector3(0,0,1)
const smooth = THREE.MathUtils.smoothstep

export function laser(scene, targets = [], {onFire, dust, reach = () => 32, ground = () => -99, top = ground, calm} = {}) {
  const origin = new THREE.Vector3()
  const direction = new THREE.Vector3()
  const ray = new THREE.Raycaster()
  const marks = []
  const impacts = []
  const ring = new THREE.RingGeometry(.955,1,56)
  const spark = new THREE.OctahedronGeometry(1)

  // Charging: motes fall into the eye while a thin iris closes around it.
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({color:0xff5a2a,...additive}))
  const light = new THREE.PointLight(0xff5a24,0,6)
  const iris = new THREE.Mesh(new THREE.RingGeometry(.955,1,40),new THREE.MeshBasicMaterial({color:0xffb070,side:THREE.DoubleSide,...additive}))
  const charge = new THREE.Group()
  charge.add(halo,iris)
  // The light stays on, at nothing. Surfaces are built for a set number of
  // lights, so one that comes and goes means building all of them again.
  light.intensity = 0
  scene.add(charge,light)
  const motes = Array.from({length:22}, (_,i) => {
    const mote = new THREE.Mesh(spark,new THREE.MeshBasicMaterial({color:i%3 ? 0xffb35c : 0xfff0c8}))
    charge.add(mote)
    return {mote,angle:i*2.4,tilt:Math.sin(i*5.1),offset:i/22}
  })

  // Pressure rings the shot punches through on its way out.
  const rings = [.55,1.5,2.7].map((distance,i) => {
    const mesh = new THREE.Mesh(new THREE.RingGeometry(.93,1,40),new THREE.MeshBasicMaterial({color:[0xfff0cc,0xffa45a,0xe0507a][i],side:THREE.DoubleSide,...additive}))
    mesh.visible = false
    scene.add(mesh)
    return {mesh,distance,delay:i*.035}
  })
  let ringAge = 9

  const uniforms = {width:{value:0},clock:{value:0},span:{value:1},sight:{value:0}}
  const vertexShader = `
    varying vec2 at;
    uniform float span;
    void main(){
      vec4 p=modelViewMatrix*vec4(0.,position.y,0.,1.);
      vec2 axis=normalize(modelViewMatrix[1].xy);
      p.xy+=vec2(-axis.y,axis.x)*position.x*3.;
      at=vec2(position.x*3.,uv.y*span);
      gl_Position=projectionMatrix*p;
    }`
  const fragmentShader = `
    varying vec2 at;
    uniform float width,clock,span,sight;
    float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.545);}
    float grain(vec2 p){
      vec2 a=floor(p),f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),mix(hash(a+vec2(0,1)),hash(a+1.),f.x),f.y);
    }
    void main(){
      float r=abs(at.x), s=at.y;
      // Narrow at the eye, swelling as it leaves.
      float body=width*mix(.45,1.,smoothstep(0.,1.6,s));
      float flow=grain(vec2(s*1.3-clock*34.,at.x*4.))*.65+grain(vec2(s*3.7-clock*52.,at.x*9.))*.35;
      float edge=.1*body*(.75+.6*flow);
      float core=1.-smoothstep(edge*.55,edge,r);
      float sheath=exp(-r/(.21*body+.004))*(.66+.62*flow);
      // Two filaments wound around the core.
      float turn=s*2.3-clock*26.;
      float swing=.33*body*(.8+.2*sin(s*.7));
      float wind=exp(-abs(at.x-sin(turn)*swing)*30.)*(.6+.4*cos(turn))
                +exp(-abs(at.x+sin(turn)*swing)*30.)*(.6-.4*cos(turn));
      float heat=max(core,sheath*.72)+wind*.5*smoothstep(.25,.8,body);
      heat*=smoothstep(0.,.12,width)*(1.-smoothstep(.7,1.5,r));
      heat=max(heat,sight*(1.-smoothstep(.012,.03,r))*(.45+.3*step(.5,fract(s*1.6-clock*5.)))*exp(-s*.07));
      // Step the falloff so it sits with the pixels around it.
      float dither=(mod(floor(gl_FragCoord.x)+2.*floor(gl_FragCoord.y),4.)-1.5)*.012;
      heat=floor(clamp(heat+dither,0.,1.)*9.+.5)/9.;
      if(heat<.05) discard;
      vec3 color=mix(vec3(.3,.03,.3),vec3(.9,.04,.12),smoothstep(.05,.28,heat));
      color=mix(color,vec3(1.,.32,.04),smoothstep(.25,.55,heat));
      color=mix(color,vec3(1.,.8,.4),smoothstep(.5,.78,heat));
      color=mix(color,vec3(1.,.985,.93),smoothstep(.76,.95,heat));
      gl_FragColor=vec4(color,1.);
      #include <colorspace_fragment>
      float cover=smoothstep(.02,.42,heat);
      gl_FragColor=vec4(gl_FragColor.rgb*max(cover,heat*.8),cover*.92);
    }`
  const strip = new THREE.PlaneGeometry(1,1)
  const beamMaterial = (name, extra) => either(name,new THREE.ShaderMaterial({
    uniforms,vertexShader,fragmentShader,transparent:true,depthWrite:false,side:THREE.DoubleSide,
    blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,...extra
  }),made.beamNodes)
  // First what is in plain view, then what only the hillside is covering.
  // Pixels marked solid (the robot, rocks, flowers) are left alone.
  const beam = new THREE.Group()
  for (const material of [beamMaterial('beam',{}),beamMaterial('beamHidden',{
    depthFunc:THREE.GreaterDepth,stencilWrite:true,stencilRef:0,stencilFunc:THREE.EqualStencilFunc
  })]) {
    const mesh = new THREE.Mesh(strip,material)
    mesh.renderOrder = 2
    mesh.frustumCulled = false
    beam.add(mesh)
  }
  beam.visible = false
  scene.add(beam)

  // The same shot for whoever is looking out of the lens it leaves by: he is inside it, and
  // it runs away from him on all sides to the one spot it is going to.
  const strips = 26, round = 32, around = [], faces = []
  for (let i = 0; i <= strips; i++) for (let j = 0; j <= round; j++) {
    around.push(Math.cos(j/round*2*Math.PI),Math.sin(j/round*2*Math.PI),(i/strips)**3)
    if (i < strips && j < round) { const a = i*(round+1)+j, b = a+round+1; faces.push(a,a+1,b,a+1,b+1,b) }
  }
  const tube = new THREE.BufferGeometry()
  tube.setAttribute('position',new THREE.Float32BufferAttribute(around,3))
  tube.setIndex(faces)
  const through = new THREE.Mesh(tube,either('through',new THREE.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,side:THREE.DoubleSide,
    blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,
    vertexShader:`
      varying vec3 at;
      uniform float span;
      void main() {
        float s = .12+position.z*max(span-.12,.1);
        at = vec3(position.xy,s);
        gl_Position = projectionMatrix*modelViewMatrix*vec4(position.xy*(.07+.42*exp(-s*.5)),s,1.);
      }`,
    fragmentShader:`
      varying vec3 at;
      uniform float width, clock, span;
      float dice(vec2 p) { return fract(sin(dot(p,vec2(127.1,311.7)))*43758.545); }
      void main() {
        // Strokes of one colour each. They get shorter the further they are, as anything does
        // that runs off into the distance.
        float turn = atan(at.y,at.x)/6.2832+.5, far = log(at.z+.25), heat = 0.;
        for (int i = 0; i < 2; i++) {
          float lanes = i == 0 ? 34. : 19., lane = floor(turn*lanes), luck = dice(vec2(lane,float(i)+3.));
          float go = far*(1.5+luck)-clock*(9.+7.*luck)+luck*20., bit = dice(vec2(lane,floor(go)));
          float side = abs(fract(turn*lanes)-.5)*2., along = fract(go);
          // Each is a long splinter, blunt behind and sharp in front.
          float thin = 1.-smoothstep(.75,1.,side/max(.02,min(along*7.,1.-along)*(.5+.5*luck)));
          heat = max(heat,step(.44,bit)*thin*(.5+.5*bit));
        }
        float close = 1.-smoothstep(.35,3.2,at.z);
        heat = mix(max(heat,.72),heat,close)*min(1.,width);
        // Thin where it passes his eye, or he would see nothing else.
        heat *= mix(1.,.56,close)*smoothstep(.12,.3,at.z);
        heat = floor(heat*8.+.5)/8.;
        if (heat < .1) discard;
        vec3 color = mix(vec3(.75,.03,.16),vec3(1.,.32,.04),smoothstep(.1,.42,heat));
        color = mix(color,vec3(1.,.8,.4),smoothstep(.42,.68,heat));
        color = mix(color,vec3(1.,.985,.93),smoothstep(.68,.9,heat));
        gl_FragColor = vec4(color,1.);
        #include <colorspace_fragment>
        // Up close it adds light and hides next to nothing.
        float cover = smoothstep(.05,.6,heat);
        gl_FragColor = vec4(gl_FragColor.rgb*cover*mix(1.1,.8,close),cover*mix(.92,.6,close));
      }`
  }),made.throughNodes))
  through.renderOrder = 2
  through.frustumCulled = false
  through.visible = false
  scene.add(through)
  // What the lens itself does to the view: how far it is wound up, and how hot it is still.
  const glare = new THREE.Vector3()
  const flash = new THREE.PointLight(0xff6b20,0,9)
  scene.add(flash)
  const flare = new THREE.Sprite(new THREE.SpriteMaterial({color:0xffb27a,depthTest:false,...additive}))
  flare.renderOrder = 4
  flare.visible = false
  scene.add(flare)
  let flareAge = 9
  let elapsed = 0
  let remaining = 0
  let length = 32
  let barred = false, open = false
  const muzzle = new THREE.Vector3()
  const recoil = new THREE.Vector3(), along = new THREE.Vector3()
  const turn = new THREE.Quaternion()

  // What an impact is made of. One of each is kept, never shown, so the first
  // one does not have to be built while someone is watching.
  const burning = () => new THREE.ShaderMaterial({
      transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,
      uniforms:{age:{value:0}},
      vertexShader:`varying vec2 p;
        void main(){p=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec2 p;uniform float age;
        void main(){
          float r=length(p)+.035*sin(p.x*61.)*cos(p.y*71.);
          float heat=exp(-age*2.)*(1.-smoothstep(.05,.32,r));
          vec3 c=vec3(.025,.01,.009)+heat*vec3(1.,.19,.01);
          gl_FragColor=vec4(c,(1.-smoothstep(.29,.49,r))*(1.-smoothstep(2.,4.,age)));
          #include <colorspace_fragment>
        }`
    })
  // Made of nodes there is only one, and what is a mark's own goes with the mark.
  const marked = either('scorch',burning(),made.scorchNodes), charring = marked.isNodeMaterial ? () => marked : burning
  const shocking = () => new THREE.MeshBasicMaterial({color:0xffc880,...additive,depthTest:false,side:THREE.DoubleSide})
  const breaking = color => new THREE.MeshBasicMaterial({color,transparent:true,depthWrite:false})
  const spare = new THREE.Group()
  spare.add(new THREE.Mesh(strip,marked),new THREE.Mesh(ring,shocking()),new THREE.Mesh(spark,breaking(0xff631c)))
  spare.visible = false
  scene.add(spare)

  function scorch(hit) {
    const normal = hit.face.normal.clone().transformDirection(hit.object.matrixWorld)
    const rotation = new THREE.Euler().setFromQuaternion(
      new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1),normal)
    )
    const geometry = new DecalGeometry(hit.object,hit.point,rotation,
      // Round things need a smaller mark that wraps further.
      hit.object.userData.round ? new THREE.Vector3(.62,.8,.7) : new THREE.Vector3(1.35,1.35,.55))
    const mark = new THREE.Mesh(geometry,charring())
    mark.userData.age = mark.material.uniforms?.age ?? {value:0}
    scene.add(mark)
    marks.push(mark)
  }

  // Down there he shoots what he looks at. It ends on the ground, on the water, or out in
  // the open sky, over the edge of everything.
  function straight(eye) {
    eye.getWorldDirection(direction)
    direction.y = THREE.MathUtils.clamp(direction.y,-.86,.6)
    const flat = Math.sqrt(1-direction.y**2)/Math.hypot(direction.x,direction.z)
    direction.x *= flat
    direction.z *= flat
    ray.set(origin,direction)
    let s = 0, x, y, z
    const go = far => { s = far; x = origin.x+direction.x*s; y = origin.y+direction.y*s; z = origin.z+direction.z*s; return y < top(x,z) }
    barred = false
    let down = false
    for (let far = .3; far < 64 && !down; far += .3) {
      down = go(far)
      if (!down && Math.hypot(x,z) > reach(x,z)) { barred = y < top(x,z)+6.5; if (barred) break }
    }
    if (down) for (let i = 0, from = s-.3, to = s; i < 8; i++) { if (go((from+to)/2)) to = s; else from = s }
    ray.far = s
    const hit = ray.intersectObjects(targets,false)[0]
    length = hit ? hit.distance : s
    if (hit) barred = false
    else open = !down && !barred
    if (hit) return hit
    // Water has no scorch to show for it, and throws itself up without any help.
    return down && ground(x,z) > y-.03 ? {point:new THREE.Vector3(x,y,z)} : null
  }

  // Level, unless there is a hill ahead: then it tips up just far enough to
  // clear it, or it would go in at the bottom while its scorch went over the top.
  function rising(dx, dz) {
    let rise = 0
    for (let s = 2.5; s < 40; s += 1) {
      const x = origin.x+dx*s, z = origin.z+dz*s
      if (Math.hypot(x,z) > reach(x,z)) break
      rise = Math.max(rise,(ground(x,z)+.75-origin.y)/s)
    }
    return Math.min(.32,rise)
  }
  function climb() {
    direction.y = 0
    direction.normalize()
    direction.y = rising(direction.x,direction.z)
    direction.normalize()
  }

  function sweep(eye) {
    open = false
    if (eye) return straight(eye)
    climb()
    ray.set(origin,direction)
    // Nothing leaves the meadow: it ends on the barrier if nothing is in the way.
    let edge = 0, past = 64
    for (let i = 0; i < 20; i++) {
      const middle = (edge+past)/2, x = origin.x+direction.x*middle, z = origin.z+direction.z*middle
      if (Math.hypot(x,z) < reach(x,z)) edge = middle
      else past = middle
    }
    edge = Math.max(.05,edge)
    ray.far = edge
    const hit = ray.intersectObjects(targets,false)[0]
    length = hit ? hit.distance : edge
    barred = !hit
    return hit
  }

  function fire(eye) {
    remaining = duration
    elapsed = 0
    const hit = sweep(eye)
    const end = hit?.point ?? new THREE.Vector3().copy(origin).addScaledVector(direction,length)
    if (hit) {
      explode(hit.point)
      if (hit.face) scorch(hit)
    }
    flare.position.copy(end).addScaledVector(direction,-.2)
    flareAge = open ? 9 : 0
    ringAge = 0
    for (const {mesh,distance} of rings) {
      mesh.position.copy(origin).addScaledVector(direction,distance)
      mesh.quaternion.setFromUnitVectors(outward,direction)
      mesh.userData.reached = distance < length
    }
    // What goes up into the sky does nothing to the field beyond where it has left it.
    let low = length
    if (open) for (low = 0; low < length && origin.y+direction.y*low < ground(origin.x+direction.x*low,origin.z+direction.z*low)+4;) low += .5
    onFire?.({origin,direction,length:low,hit:hit?.point ?? null, barred:barred ? end : null})
  }

  function explode(point) {
    const burst = new THREE.Group()
    burst.position.copy(point).addScaledVector(direction,-.08)
    flash.position.copy(point).addScaledVector(direction,-.55)
    const shock = new THREE.Mesh(ring,shocking())
    shock.onBeforeRender = (_,scene,camera) => {
      shock.quaternion.copy(camera.quaternion)
      shock.updateMatrixWorld()
    }
    shock.renderOrder = 2
    burst.add(shock)
    const debris = []
    for (let i=0;i<54;i++) {
      const smoke = i<8
      const color = smoke ? 0x3a2c40 : i%2 ? 0xff631c : 0xfff2ac
      const fragment = new THREE.Mesh(spark,breaking(color))
      const velocity = new THREE.Vector3().randomDirection()
      velocity.addScaledVector(direction,-.62).normalize().multiplyScalar(smoke ? 1.7 : 4+Math.random()*10)
      velocity.y += 1.2
      fragment.quaternion.setFromUnitVectors(up,velocity.clone().normalize())
      debris.push({fragment,velocity,smoke,life:smoke ? .72 : .23+Math.random()*.35})
      burst.add(fragment)
    }
    scene.add(burst)
    impacts.push({burst,shock,debris,age:0})
  }

  function remove(group) {
    scene.remove(group)
    for (const child of group.children) child.material.dispose()
  }

  let smoking = 0, within = false
  // Where he is looking, and which way is up and to the right in the picture.
  const sight = new THREE.Vector3(), over = new THREE.Vector3(), beside = new THREE.Vector3()
  // `eye` is the camera of whoever looks out of the same lens, if anybody does.
  const update = (dt,head,holding,eye = null) => {
    uniforms.clock.value += dt
    const before = remaining
    remaining = Math.max(0,remaining-dt)
    if (before && !remaining) smoking = eye ? 0 : .7
    if (head && !remaining) {
      if (eye) origin.copy(eye.position)
      else {
        head.localToWorld(origin.set(0,.39,-.86))
        direction.set(0,0,-1).transformDirection(head.matrixWorld)
        direction.y = 0
        direction.normalize()
      }
      within = Boolean(eye)
      iris.material.depthTest = halo.material.depthTest = !within
      elapsed = holding ? elapsed+dt : 0
      if (elapsed >= chargeTime) fire(eye)
    }
    const power = Math.min(1,elapsed/chargeTime)
    charge.visible = Boolean(head && holding && !remaining)
    light.intensity = 0
    if (head && !halo.material.map) halo.material.map = flare.material.map = head.children.find(child => child.isSprite)?.material.map
    if (charge.visible) {
      // Swells, then draws in to a point just before it goes.
      const breath = power < .82 ? smooth(power,0,.82) : 1-.8*smooth(power,.82,1)
      const quiver = 1+.1*Math.sin(uniforms.clock.value*70)*power
      if (eye) aimed(eye,power,quiver)
      else {
        charge.position.copy(origin).addScaledVector(direction,.13)
        halo.scale.setScalar((.4+2.5*breath)*quiver)
        iris.scale.setScalar(.13+1.25*(1-power)**1.6)
        iris.material.opacity = smooth(power,.05,.35)
        turn.setFromUnitVectors(outward,direction)
        iris.quaternion.copy(turn)
        for (const {mote,angle,tilt,offset} of motes) {
          const fall = (elapsed*2.1+offset)%1
          const radius = 1.45*(1-fall)**1.5
          const spin = angle+fall*2.6
          mote.position.set(Math.cos(spin)*radius,Math.sin(spin)*radius,.55*tilt*radius).applyQuaternion(turn)
          mote.quaternion.identity()
          mote.scale.setScalar((.016+.04*fall)*smooth(power,0,.2)*(power > .9 ? 0 : 1))
        }
      }
      light.position.copy(eye ? origin : charge.position)
      light.intensity = (eye ? 13 : 26)*power*power
    }
    // The glass heats up while he holds it, glows when it has gone, and cools.
    glare.x = eye && charge.visible ? power : 0
    glare.y = eye ? remaining ? 1 : glare.y*Math.exp(-dt*3.2) : 0
    glare.z = eye && remaining ? Math.exp(-(duration-remaining)*13) : 0

    // A faint sight line while charging; the beam itself on release.
    const sighting = charge.visible && !eye && power > .35
    beam.visible = !within && remaining > 0 || sighting
    through.visible = within && remaining > 0
    uniforms.sight.value = sighting ? smooth(power,.35,.8) : 0
    uniforms.width.value = 0
    if (sighting) {
      sweep()
      muzzle.copy(origin)
    }
    if (remaining) {
      const t = 1-remaining/duration
      // Slams open, settles, then pinches out to a thread.
      uniforms.width.value = (1+.85*Math.exp(-t*13))*(1-.96*smooth(t,.5,1))*(1+.07*Math.sin(t*90))
      const kick = .24*Math.exp(-t*4.5)*Math.min(1,t*30)
      if (eye && !calm?.matches) {
        // Thrown back and up by it, and the view with him.
        eye.position.addScaledVector(direction,-kick*.9)
        eye.rotateX(kick*.2)
        eye.rotateZ(kick*.12*Math.sin(t*60))
        eye.updateMatrixWorld()
      }
      recoil.copy(direction).multiplyScalar(-kick)
      head.position.add(recoil.applyQuaternion(head.parent.quaternion.clone().invert()))
      // Follow the eye along the firing line as the body rocks back.
      head.updateWorldMatrix(true,false)
      head.localToWorld(muzzle.set(0,.39,-.86)).sub(origin)
      const slid = muzzle.dot(direction)
      muzzle.copy(origin).addScaledVector(direction,slid)
    }
    if (beam.visible) {
      // From wherever it starts to where it ends, which is the same for everybody.
      along.copy(origin).addScaledVector(direction,length)
      const reach = along.sub(muzzle).length()
      beam.quaternion.setFromUnitVectors(up,along.normalize())
      beam.position.copy(muzzle).addScaledVector(along,reach/2)
      beam.scale.y = reach
      uniforms.span.value = reach
    }
    if (through.visible) {
      through.position.copy(origin)
      through.quaternion.setFromUnitVectors(outward,direction)
      uniforms.span.value = length
    }
    if (smoking > 0 && !remaining && head) {
      smoking -= dt
      if (Math.random() < dt*16) dust?.smoke(origin.x,origin.y,origin.z,.08+Math.random()*.08,.8)
    }

    ringAge += dt
    for (const {mesh,distance,delay} of rings) {
      const t = (ringAge-delay)/.34
      // The first one is too close to his own eye to be a ring.
      mesh.visible = Boolean(mesh.userData.reached) && t > 0 && t < 1 && !(within && distance < 1)
      if (!mesh.visible) continue
      mesh.scale.setScalar(.18+1.25*(1-(1-t)**3))
      mesh.material.opacity = (1-t)**2*(within ? .4 : 1)
    }
    flareAge += dt
    flare.visible = flareAge < .16
    flare.scale.setScalar(6.5*(1-flareAge/.16)+.5)
    for (let i=marks.length-1;i>=0;i--) {
      const mark = marks[i]
      mark.userData.age.value += dt
      if (mark.userData.age.value >= 4) {
        scene.remove(mark)
        mark.geometry.dispose()
        // The material stays, and with it what WebGPU keeps for each thing it has drawn with it.
        mark.dispatchEvent({type:'dispose'})
        if (mark.material !== marked) mark.material.dispose()
        marks.splice(i,1)
      }
    }
    flash.intensity = 0
    for (let i=impacts.length-1;i>=0;i--) {
      const impact = impacts[i]
      impact.age += dt
      const age = impact.age
      flash.intensity = Math.max(flash.intensity,110*Math.exp(-age*11))
      impact.shock.scale.setScalar(.2+3.4*(1-Math.exp(-age*6)))
      impact.shock.material.opacity = Math.max(0,1-age*2.6)**2
      for (const {fragment,velocity,smoke,life} of impact.debris) {
        const t = Math.min(1,age/life)
        velocity.y += (smoke ? 1 : -18)*dt
        fragment.position.addScaledVector(velocity,dt)
        if (smoke) {
          fragment.scale.setScalar(.16+.49*t)
          fragment.material.opacity = .48*Math.sin(t*Math.PI)
        } else {
          const width = .105*(1-t)
          fragment.scale.set(width,width*3.8,width)
          fragment.material.opacity = 1-t*t
        }
      }
      if (age >= .72) {
        remove(impact.burst)
        impacts.splice(i,1)
      }
    }
  }
  // Seen from inside: the light comes in from all round and goes to where he is looking,
  // and a small ring closes on that spot. The spot itself is left clear.
  function aimed(eye, power, quiver) {
    sweep(eye)
    const far = Math.max(.5,length-.15)
    charge.position.copy(origin).addScaledVector(direction,far)
    over.setFromMatrixColumn(eye.matrixWorld,1)
    beside.setFromMatrixColumn(eye.matrixWorld,0)
    iris.quaternion.copy(eye.quaternion)
    iris.scale.setScalar(far*(.03+.3*(1-power)**2)*(power > .85 ? quiver : 1))
    iris.material.opacity = smooth(power,.05,.4)
    halo.scale.setScalar(far*.05*smooth(power,.3,1)*quiver)
    for (const {mote,angle,tilt,offset} of motes) {
      const fall = (elapsed*1.5+offset)%1, near = 1-fall, spin = angle+fall*1.1
      const away = .45+Math.min(far-.1,3.2)*fall**1.6, wide = away*(1.05+.35*tilt)*near**1.3+.012
      sight.copy(over).multiplyScalar(Math.sin(spin)).addScaledVector(beside,Math.cos(spin))
      mote.position.copy(direction).multiplyScalar(away-far).addScaledVector(sight,wide)
      mote.quaternion.setFromUnitVectors(up,sight)
      const size = away*(.0045+.004*near)*smooth(power,0,.2)*smooth(fall,0,.12)*(power > .94 ? 0 : 1)
      mote.scale.set(size,size*(2+7*near),size)
    }
  }
  // The caller sets the head's rest position each frame; recoil is added on top.
  return {
    update,
    // The flash at the end of the beam, which is nearly always free to borrow.
    flash,
    /* For the last pass: how far the glass is wound up, how hot it is, and the flash. */
    glare,
    get locked() { return remaining > 0 },
    /* How much a beam from here would tip up, if he turned that way. */
    rising:yaw => rising(-Math.sin(yaw),-Math.cos(yaw)),
    /* How far along the current charge is, from 0 to 1. */
    get charge() { return remaining ? 0 : Math.min(1,elapsed/chargeTime) },
    get light() { return remaining ? uniforms.width.value : 0 }
  }
}
