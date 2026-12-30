import * as THREE from 'three'
import { height, offshore, cairn } from './terrain.js'
import { etchedShader, grainShader } from './etched.js'
import { burnShader, burnt } from './burn.js'
import { trailShader } from './trail.js'
import { skyShader } from './sky.js'
import { beachShader } from './sea.js'
import { near, nearShader } from '../plants/near.js'
import { underfootShader } from './underfoot.js'
import { inside } from '../drawing/inside.js'
import { foam } from './foam.js'
import { runoffShader } from './runoff.js'
import { field as open } from '../drawing/stencil.js'
import { either, made } from '../nodes/trial.js'

// How many tiles there are in a strip.
const tiles = 14

/* The soil, the trail, scorch marks, and puddles. */
export function ground(scene, burn, sky, shore, trail, drains, etched) {
  const soil = inside.wears(foam.wears(new THREE.MeshStandardMaterial(open)))
  soil.onBeforeCompile = shader => {
    Object.assign(shader.uniforms,burn.uniforms,sky,shore,near,foam.uniforms,etched,{trailMap:{value:trail.map},wearMap:{value:trail.wear},runoffMap:{value:drains.map}})
    shader.vertexShader = 'varying vec3 field;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nfield = vec3(position.x,position.z,-position.y);')
    shader.fragmentShader = `
      varying vec3 field;
      ${burnShader}
      ${skyShader}
      ${etchedShader}
      ${beachShader}
      ${trailShader}
      ${runoffShader}
      // How black, how hot, how long a puddle stays boiled away here, and how
      // much soot is still afloat once the water has come back.
      vec4 soot(vec2 p) {
        vec2 f = burnAt(p);
        float lit = f.y*step(0.,f.x);
        return vec4(charred(f.x)*f.y, lit*exp(-f.x*1.5), lit*smoothstep(0.,.25,f.x)*(1.-smoothstep(1.8,6.5,f.x)), lit*(1.-smoothstep(4.,21.,f.x)));
      }
      // The map is coarse, so blend its four nearest cells.
      vec4 smoothSoot(vec2 p) {
        float c = ${(burnt.size/burnt.cells).toFixed(8)};
        vec2 g = p/c-.5, f = fract(g), a = (floor(g)+.5)*c;
        return mix(mix(soot(a),soot(a+vec2(c,0)),f.x),mix(soot(a+vec2(0,c)),soot(a+vec2(c)),f.x),f.y);
      }
      vec3 smolder;
      float wet, under;
      ${grainShader}
      #ifdef INSIDE
      ${nearShader}
      ${underfootShader}
      #endif
      // Round, each in its own time, and wider the more has fallen.
      float dabs(vec2 p) {
        vec2 home = floor(p);
        float luck = hash(home);
        return .3+.62*luck+.75*smoothstep(.12,.62,length(p-home-.5-.62*(vec2(hash(home+3.1),hash(home+7.3))-.5)));
      }
    ` + shader.fragmentShader.replace('#include <color_fragment>', `
      vec2 p = field.xz;
      float n = grain(p*1.3) + .3*grain(p*8.);
      vec4 turf, bed;
      lieAt(p,turf,bed);
      // Each kind of ground is only worked out where some of it shows.
      float sandy = bed.x, froth = 0., come = 0., damp = 0., bare = 1., cover_ = 0.;
      // The first drops each leave a dark spot. The spots join up, and when it dries it
      // dries in patches. Under the oak little of it ever gets this far.
      float roof = turf.w, wetted = 0.;
      if (soaked > 0.) {
        float spots = mix(min(dabs(mat2(.83,.56,-.56,.83)*p*4.6),dabs(mat2(.34,-.94,.94,.34)*p*6.3+3.7)),grain(p*.8)*.7+.3*grain(p*4.),max(smoothstep(.0,.02,.02-rain),smoothstep(.45,.8,soaked)));
        wetted = smoothstep(0.,.2,soaked*1.35*(1.-.78*roof)-spots*.95);
      }
      if (sandy < .9) {
        float edge = turf.x+.75*(n-.65);
        float moss = turf.y*smoothstep(.35,.95,n+.25*turf.y);
        vec3 lawn = mix(vec3(.075,.13,.04),vec3(.25,.31,.085),n*.7);
        #ifdef INSIDE
        // Out past the edge the grass gives out, and the ground is painted like it from there on.
        float outer = smoothstep(44.,58.,max(abs(p.x),abs(p.y)));
        if (outer > 0.) {
          float drier = .55-.31*sin(p.x*.55+p.y*.31+1.2)-.24*sin(p.y*.73-p.x*.4), low = grain(p*.23+5.)*.65+.35*grain(p*.71);
          float lush = smoothstep(1.1,1.7,sin(p.x*.16+p.y*.07)+sin(p.y*.19-p.x*.05+2.));
          vec3 painted = mix(vec3(.13,.235,.05),vec3(.43,.45,.115),clamp(drier*.5+low*.9-.2,0.,1.));
          painted *= (.8+.4*n)*(1.-.3*lush);
          lawn = mix(lawn,painted,outer);
        }
        #endif
        cover_ = max(smoothstep(-.5,.3,edge),moss*.7);
        bare = 1.-cover_;
        diffuseColor.rgb = mix(vec3(.48,.33,.19)*(.75+.36*n),lawn,cover_);
        // A patch it has worn bare around the tower.
        diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.46,.33,.2)*(.75+.36*n),1.-smoothstep(.6,1.35,length(p-vec2(${cairn.x.toFixed(3)},${cairn.z.toFixed(3)}))+.5*(n-.6)));
        // Where the animals have made a way of their own.
        float way = wornAt(p);
        if (way > .02) diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.4,.29,.17)*(.75+.36*n),smoothstep(.25,.9,way+.35*(n-.65))*.85);
        // The old garden's beds, dark and crumbly, going back to grass in places.
        float dug = turf.z;
        if (dug > 0.) diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.27,.175,.105)*(.62+.6*n),smoothstep(.1,.6,dug+.5*(n-.65)));
        // Leaf litter: overlapping flecks, thickest near the trunk.
        float litter = roof;
        vec2 fleck = mat2(.8,.6,-.6,.8)*p*6.5;
        float pick = hash(floor(fleck)), pick2 = hash(floor(fleck.yx*.83+4.));
        vec3 leaves = mix(vec3(.2,.105,.045),vec3(.6,.3,.075),pick*pick2);
        leaves = mix(leaves,vec3(.74,.47,.12),step(.86,pick));
        diffuseColor.rgb = mix(diffuseColor.rgb,leaves,smoothstep(.15,.95,litter+.5*(n-.65)+.35*(pick2-.5)));
      }
      // Sand: pale and plain, darker where the sea has just been.
      if (sandy > .001) {
        float s = offshore(p);
        float ripple = sin(s*7.+1.6*sin(p.y*1.3+s*.7)+n*3.)*(1.-smoothstep(-2.6,-1.6,s));
        vec3 grit = mix(vec3(.74,.525,.28),vec3(.87,.655,.375),n*.75+.05*ripple);
        float speck = hash(floor(p*17.));
        grit *= 1.-.2*step(.965,speck);
        grit = mix(grit,vec3(.86,.76,.6),step(.988,hash(floor(p*15.)+7.)));
        vec2 q = onStrip(p);
        if (inStrip(q)) {
          vec4 memory = texture2D(shoreMap,q);
          damp = memory.w;
          froth = memory.z;
          #ifdef FOAM_KEPT
          froth = 1.;
          #endif
          // A print is only ever seen by its lit and shaded sides.
          vec2 e = vec2(.045);
          vec2 marked = texture2D(printMap,q).xy;
          float print = marked.x;
          come = marked.y;
          vec2 lean = vec2(texture2D(printMap,onStrip(p+vec2(e.x,0.))).x-print,texture2D(printMap,onStrip(p+vec2(0.,e.y))).x-print);
          grit *= clamp(1.-dot(lean,normalize(toSun.xz+vec2(.0001)))*mix(.75,.35,night)+min(print,0.)*.2,.5,1.35);
        }
        // Soaked sand is dark and cool, then goes pale in patches as it dries.
        float drying = smoothstep(.16,.62,damp+.16*(n-.65));
        grit = mix(grit,grit*vec3(.55,.5,.46),drying);
        // Pale sand would burn out under its eye at night.
        grit /= 1.+1.3*lampLight(field);
        diffuseColor.rgb = mix(diffuseColor.rgb,grit,smoothstep(.3,.62,sandy+.35*(n-.65)));
        // Rain goes straight in: it darkens sand, and never makes it shine.
        diffuseColor.rgb = mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.66,.61,.57),wetted*sandy*(1.-drying));
        damp = smoothstep(.55,1.,damp)*sandy;
      }
      #ifdef INSIDE
      float by = closeTo(field,2.,8.5), shallow = bed.y;
      if (by > .01) {
        vec2 sunward = normalize(toSun.xz+.0001);
        float open_ = bare*(1.-smoothstep(.0,.35,roof))*(1.-smoothstep(.1,.4,sandy))*smoothstep(-.02,.1,shallow)*by;
        if (open_ > .01) {
          // Trodden earth: a crust that has cracked into flakes, grit, and what has been dropped on it.
          float crust = grain(p*vec2(9.,13.)+2.*grain(p*4.)), grit_ = grain(p*vec2(61.,53.)), crack = abs(grain(p*vec2(5.,6.)+.6*grain(p*19.))-.5);
          diffuseColor.rgb *= 1.+open_*(.14*(smoothstep(.42,.5,crust)-.5)+.16*(smoothstep(.72,.8,grit_)-smoothstep(.28,.2,grit_))-.3*(1.-smoothstep(.008,.026,crack))*smoothstep(.4,.7,grain(p*1.3+7.)));
          diffuseColor.rgb = strawy(diffuseColor.rgb,p,7.,2.,.3,open_);
          diffuseColor.rgb = stony(diffuseColor.rgb,p,15.,11.,.3,open_,sunward,wetted);
          diffuseColor.rgb = stony(diffuseColor.rgb,p,6.,23.,.2,open_,sunward,wetted);
        }
        if (cover_ > .01) {
          float turfy = cover_*(1.-roof)*by, low = grain(p*vec2(31.,27.)+3.)*.6+grain(p*11.)*.4;
          diffuseColor.rgb = mix(diffuseColor.rgb,mix(vec3(.085,.08,.035),vec3(.2,.27,.07),floor(low*3.99)/3.),turfy*.75);
          diffuseColor.rgb = strawy(diffuseColor.rgb,p,8.,4.,.4,turfy*.8);
        }
        if (roof > .02) {
          float littered = smoothstep(.02,.4,roof)*by;
          vec3 mould = mix(vec3(.13,.075,.04),vec3(.26,.15,.07),floor(grain(p*17.)*2.99)/2.);
          diffuseColor.rgb = mix(diffuseColor.rgb,mould,littered*.9);
          for (int i = 0; i < 4; i++) diffuseColor.rgb = leafy(diffuseColor.rgb,p*mat2(.8,.6,-.6,.8)+float(i)*3.7,4.2+.8*float(i),float(i)*13.,.45+.45*roof,littered);
        }
        if (sandy > .3) {
          float dryish = by*smoothstep(.3,.7,sandy)*smoothstep(-.3,.2,shallow), run_ = offshore(p);
          // The wind lays it in small waves, one side of each in the light.
          float wave = sin((run_+.12*sin(p.y*2.3)+.22*grain(p*1.7))*31.), calm = smoothstep(.35,.65,grain(p*.6+9.))*(1.-damp);
          diffuseColor.rgb *= 1.+dryish*(.075*wave*calm+.2*(smoothstep(.7,.8,grain(p*vec2(57.,63.)))-smoothstep(.3,.2,grain(p*vec2(57.,63.)))));
          diffuseColor.rgb = stony(diffuseColor.rgb,p,9.,31.,.075,dryish,sunward,wetted);
          vec3 at = piece(p,8.,41.);
          float shell = step(at.z,.05)*smoothstep(.0,.03,.12-length(at.xy*vec2(1.,1.3)))*step(-.05,at.y);
          diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.93,.84,.74)*(.82+.25*step(.5,fract(atan(at.x,at.y+.08)*2.6))),shell*dryish);
        }
      }
      #endif
      vec4 fire = singed < .5 ? vec4(0.) : smoothSoot(p+.12*vec2(grain(p*5.)-.5,grain(p*5.+9.)-.5));
      float black = smoothstep(.1,.6,fire.x+.35*(n-.65));
      if (black > 0.) diffuseColor.rgb = mix(diffuseColor.rgb,mix(vec3(.045,.032,.034),vec3(.15,.125,.125),grain(p*11.)*.55),black*.9);
      // Mud along the stream, and under it a bed of silt and small stones.
      float side = bed.y;
      // Where it comes out on the beach the sand is soaked a long way to either side.
      if (sandy > 0. && side < 1.6) diffuseColor.rgb *= mix(vec3(1.),vec3(.6,.55,.5),sandy*(1.-damp)*(1.-smoothstep(-.1,1.3,side+.7*(n-.65))));
      if (side < 1.) {
        float muddy = (1.-smoothstep(.02,.62,side+.5*(n-.65)))*(1.-.75*sandy);
        diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.3,.21,.125)*(.7+.4*n),muddy*.85);
        if (side < .12) {
          vec2 lie = p*vec2(5.2,6.4)+.7*vec2(grain(p*3.),grain(p*3.+7.));
          float pick = hash(floor(lie)), round = length(fract(lie)-.5);
          vec3 stone = mix(vec3(.24,.21,.16),vec3(.52,.48,.4),pick);
          // Loose sand has fewer of them in it.
          pick *= 1.-.6*sandy;
          vec3 silt = mix(vec3(.2,.16,.095)*(.7+.5*n),stone,(1.-smoothstep(.36,.5,round))*step(.45,pick));
          diffuseColor.rgb = mix(diffuseColor.rgb,silt,(1.-smoothstep(-.06,.12,side+.12*(n-.65)))*(1.-.85*sandy));
        }
        diffuseColor.rgb *= mix(1.,.72,(1.-.8*sandy)*(1.-smoothstep(.02,.34,side+.2*(n-.65))));
      }
      // Bare earth drinks it and goes dark and rich, fallen leaves deepen, and the roots of
      // the grass hardly change.
      if (wetted > 0.) diffuseColor.rgb *= mix(vec3(1.),mix(vec3(.82,.86,.84),mix(vec3(.5,.46,.45),vec3(.74,.62,.52),roof),bare),wetted*(1.-sandy)*(1.-black));
      // Cloud shadow drifts over; puddles darken the mud around them.
      diffuseColor.rgb *= mix(.68,1.06,cloudLight(field));
      float q = bed.z;
      if (q < 1.7) q += .32*(grain(p*2.6)-.5)+.08*(grain(p*9.)-.5);
      // It rises in the puddles there are, and finds every other hollow.
      float rills = 0.;
      if (brim > .01) {
        q -= brim*.3*(1.-smoothstep(1.2,1.7,q));
        vec4 r = runoffAt(p+.18*vec2(grain(p*2.1)-.5,grain(p*2.1+5.)-.5));
        float open_ = max(smoothstep(.35,.75,bare),.0)*(1.-smoothstep(.1,.4,sandy))*(1.-.9*roof)*smoothstep(.1,.5,side);
        q = min(q,1.5-.85*smoothstep(-.02,.3,r.x+.1*(grain(p*6.)-.5)-(1.-brim*.8))*open_);
        // What cannot stand runs on down in threads, as long as more is coming.
        rills = smoothstep(.36,.62,r.y+.12*(grain(p*vec2(5.,5.))-.5))*open_*smoothstep(.1,.5,rain)*brim*(1.-smoothstep(.0,.4,r.x));
        if (rills > .01) {
          vec2 way = r.zw*1.7;
          float s = fract(clock*.8), a = grain((p-way*s*.6)*vec2(9.)), b = grain((p-way*(fract(s+.5))*.6)*9.+3.7);
          rills *= .35+.65*smoothstep(.42,.72,mix(a,b,abs(2.*s-1.)));
        }
      }
      diffuseColor.rgb *= mix(.52,1.,smoothstep(.95,1.4,q));
      wet = max(max((1.-smoothstep(.93,1.,q)),damp*.34),max(wetted*bare*(1.-sandy)*(1.-roof)*(.1+.2*brim*smoothstep(.45,.8,n)),rills*.55));
      float puddle = (1.-smoothstep(.93,1.,q));
      // The bottom of a puddle does not shine. The water over it does that.
      under = 1.-.8*puddle*(1.-smoothstep(1.12,1.26,bed.z));
      // A shot boils its way through a puddle. The burnt bed shows until the
      // water closes over it from both sides, and leaves its soot on top.
      if (fire.z > 0.) wet *= 1.-smoothstep(.16,.4,fire.z+.34*(grain(p*3.1)-.5));
      diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.075,.062,.045),min(wet,puddle)*.4);
      // What the wash leaves behind on the sand.
      if (froth > .02 && seaward(p) < .3) {
        #ifdef HEARTY
        ride = foamSpot(p)-vec2(come,0.);
        #endif
        vec2 raft = foamOnSand(p,froth);
        diffuseColor.rgb = mix(diffuseColor.rgb,mix(vec3(.72,.78,.78),vec3(.92,.93,.9),raft.y),raft.x);
      }
      if (puddle*wet*fire.w > .01) {
        vec2 drift = p+.09*vec2(sin(clock*.31+p.y*2.3),cos(clock*.27+p.x*1.9));
        float scum = smoothstep(0.,.14,fire.w-.1-.78*(.62*grain(drift*3.6)+.38*grain(drift*12.)));
        float ash = grain(drift*15.+3.);
        diffuseColor.rgb = mix(diffuseColor.rgb,mix(vec3(.045,.036,.038),vec3(.24,.22,.21),ash*ash),scum*wet*.92);
        wet *= 1.-.82*scum;
      }
      smolder = vec3(0.);
      if (fire.y > 0.) {
        float veins = pow(1.-abs(2.*grain(p*4.5+vec2(0.,clock*.25))-1.),5.);
        float patches = smoothstep(.35,.85,grain(p*1.7+3.)+.3*fire.y);
        smolder = vec3(1.,.2,.02)*fire.y*(veins*1.9*patches+.3*fire.y*patches+.08)*(1.-wet);
      }
      smolder += diffuseColor.rgb*vec3(.75,.85,.2)*flyLight(field)*1.6;
      // Wet grit catches the light a grain at a time.
      if (wetted > .3) {
        vec2 bit = floor(p*24.);
        float gleam = step(.982,hash(bit))*(.5+.5*sin(clock*1.7+hash(bit+3.)*40.));
        smolder += gleam*wetted*max(bare,sandy*.6)*(1.-wet)*(direct*cloudLight(field)*shadowAt(field)*.9+ambient*.18+vec3(1.,.62,.34)*lampLight(field)*1.2);
      }
      smolder += (diffuseColor.rgb+.015)*vec3(1.,.4,.12)*fireLight(field)*mix(.9,1.3,night);
      if (blastLight > 0.) {
        vec2 away;
        float beam = fromBeam(p,away);
        smolder += (vec3(1.,.36,.1)*.75*exp(-beam*1.25)+vec3(.8,.12,.2)*.2*exp(-beam*.5))*blastLight;
      }
    `).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += smolder;')
      // The final pass reads this to know where to put reflections.
      .replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.a = 1.-wet*under;')
  }
  const laidWith = either('ground',soil,() => inside.wears(foam.wears(made.soilMaterial(open,{...burn.uniforms,...sky,...shore,...near,...foam.uniforms,...etched,wearMap:{value:trail.wear},runoffMap:{value:drains.map}}))))
  const laying = lie(), all = [], strips = []
  const lay = () => {
    const {value, done} = laying.next(), strip = []
    if (value) strips.push(strip)
    for (const tile of value ?? []) {
      const mesh = new THREE.Mesh(tile,laidWith)
      mesh.rotation.x = -Math.PI / 2
      mesh.updateMatrixWorld()
      // It never moves, so that need not be worked out again every frame.
      mesh.matrixAutoUpdate = false
      mesh.receiveShadow = true
      // Last of all that is solid, so that nothing is worked out for the ground under the grass.
      mesh.renderOrder = 1
      scene.add(mesh)
      const it = {mesh,tile,center:tile.boundingSphere.center.clone().applyMatrix4(mesh.matrixWorld),radius:tile.boundingSphere.radius}
      all.push(it)
      strip.push(it)
    }
    return done
  }
  // Tiles beside each other that are in the picture, and as fine as each other, are drawn in one go,
  // with the first of them.
  const sides = new THREE.Frustum(), seen = new THREE.Matrix4(), ball = new THREE.Sphere()
  scene.onBeforeRender = (renderer, _, camera) => {
    sides.setFromProjectionMatrix(seen.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem,camera.reversedDepth)
    for (const strip of strips) {
      let first = null
      for (const {mesh,center,radius} of strip) {
        const {geometry} = mesh, each = geometry.index.count/tiles
        ball.center.copy(center)
        ball.radius = radius
        mesh.visible = !mesh.frustumCulled || sides.intersectsSphere(ball)
        if (!mesh.visible || !mesh.layers.test(camera.layers)) { first = null; continue }
        if (first?.index === geometry.index) { first.drawRange.count += each; mesh.visible = false }
        else { first = geometry; first.drawRange.count = each }
      }
    }
  }
  // The first strip gives the graphics card its shader to build. The rest are
  // laid while it does, one at a time, so the page never stops for them.
  lay()
  const laid = new Promise(done => {
    const next = () => {
      let over = lay()
      // Behind another tab each wait would be a whole second.
      while (!over && document.hidden) over = lay()
      over ? done() : setTimeout(next)
    }
    setTimeout(next)
  })
  let simple = false
  return {laid, soil:laidWith, fit(eye) {
    if (!eye && !simple) return
    simple = !!eye
    // Far off, a tile may be a little wrong, as long as it is by less than half a pixel.
    for (const {mesh,tile,center,radius} of all) {
      let shape = tile
      if (eye) {
        const away = center.distanceTo(eye)-radius
        if (away > 5) for (const {simple,off} of tile.userData.rougher) if (off < away*.0012) shape = simple
      }
      mesh.geometry = shape
    }
  }}
}

/* A tile with only every so many of its corners inside, and all of them along its edge, so that it
   meets its neighbours whatever is done to them. */
function rough(step, skip) {
  const wide = step+1, index = [], at = (i, j) => j*wide+i
  for (let j = skip; j < step-skip; j += skip) for (let i = skip; i < step-skip; i += skip) {
    const a = at(i,j), b = at(i,j+skip), c = at(i+skip,j), d = at(i+skip,j+skip)
    index.push(a,b,c,b,d,c)
  }
  // Each side the same way, turned a quarter: along the edge, and `skip` further in.
  const turns = [(s,t) => at(s,t),(s,t) => at(step-t,s),(s,t) => at(step-s,step-t),(s,t) => at(t,step-s)]
  for (const turn of turns) for (let s = 0; s < step; s += skip) {
    const inner = Math.min(step-skip,Math.max(skip,s)), next = Math.min(step-skip,Math.max(skip,s+skip)), half = skip/2
    for (let k = 0; k < skip; k++) index.push(turn(s+k,0),turn(k < half ? inner : next,skip),turn(s+k+1,0))
    if (inner !== next) index.push(turn(s+half,0),turn(inner,skip),turn(next,skip))
  }
  return index
}
/* The most that such a tile is too high or too low anywhere. */
function amiss(place, wide, skip) {
  let most = 0
  for (let j = 0; j < wide-1; j += skip) for (let i = 0; i < wide-1; i += skip) {
    const tall = (u, v) => place[((j+v)*wide+i+u)*3+2], a = tall(0,0), b = tall(0,skip), c = tall(skip,0), d = tall(skip,skip)
    for (let v = 0; v <= skip; v++) for (let u = 0; u <= skip; u++) {
      const s = u/skip, t = v/skip
      most = Math.max(most,Math.abs(tall(u,v)-(s+t < 1 ? a+(c-a)*s+(b-a)*t : d+(b-d)*(1-s)+(c-d)*(1-t))))
    }
  }
  return most
}

/* One surface, cut into tiles so that only the ones in view are drawn. Yields
   them a strip at a time, from north to south. */
export function* lie() {
  const cells = 560, side = cells+1, step = cells/tiles, wide = step+1
  // In the plane's own terms: x east, y north, and z up.
  const spots = Float32Array.from({length:side},(_,i) => i*.2-56)
  const tall = new Float32Array(side*side), normal = new Float32Array(side*side*3)
  const index = []
  for (let j = 0; j < step; j++) for (let i = 0; i < step; i++) {
    const a = j*wide+i, b = a+wide
    index.push(a,b,a+1,b,b+1,a+1)
  }
  // For as many of them in a row as there can be. Each starts with its own.
  const inRow = index => new THREE.BufferAttribute(Uint16Array.from({length:index.length*tiles},(_,i) => index[i%index.length]+Math.floor(i/index.length)*wide*wide),1)
  const shared = inRow(index), rougher = [2,4,8].map(skip => ({skip,index:inRow(rough(step,skip))}))
  // What three's computeVertexNormals does, without a call for every number.
  function face(a, b, c, x, y, z) {
    normal[a] += x; normal[a+1] += y; normal[a+2] += z
    normal[b] += x; normal[b+1] += y; normal[b+2] += z
    normal[c] += x; normal[c+1] += y; normal[c+2] += z
  }
  let known = 0, sloped = 0
  for (let v = 0; v < tiles; v++) {
    const from = v*step, to = from+step
    // Slopes along the strip's last row need one more row beyond it.
    for (const last = Math.min(cells,to+1); known <= last; known++) {
      const z = spots[known]
      for (let i = 0; i < side; i++) tall[known*side+i] = height(spots[i],z)
    }
    for (const last = Math.min(cells,to+1); sloped < last; sloped++) {
      const deep = spots[sloped+1]-spots[sloped]
      for (let i = 0; i < cells; i++) {
        const a = sloped*side+i, b = a+side, over = spots[i+1]-spots[i]
        const ha = tall[a], hb = tall[b], hc = tall[b+1], hd = tall[a+1]
        face(a*3,b*3,a*3+3,deep*(ha-hd),over*(hb-ha),over*deep)
        face(b*3,b*3+3,a*3+3,deep*(hb-hc),over*(hc-hd),over*deep)
      }
    }
    const strip = [], own = wide*wide*6, row = new THREE.InterleavedBuffer(new Float32Array(own*tiles),6)
    for (let u = 0; u < tiles; u++) {
      // Far enough out the sea hides the bottom completely. The easternmost
      // vertex is closest to shore on each row.
      let near = Infinity
      for (let j = from; j <= to; j++) near = Math.min(near,offshore(spots[(u+1)*step],spots[j]))
      if (near > 17) continue
      const place = new Float32Array(wide*wide*3), up = new Float32Array(wide*wide*3)
      for (let j = 0, k = 0; j < wide; j++) for (let i = 0; i < wide; i++, k += 3) {
        const at = (from+j)*side+u*step+i
        place[k] = spots[u*step+i]
        place[k+1] = -spots[from+j]
        place[k+2] = tall[at]
        const x = normal[at*3], y = normal[at*3+1], z = normal[at*3+2]
        const size = 1/Math.sqrt(x*x+y*y+z*z)
        up[k] = x*size
        up[k+1] = y*size
        up[k+2] = z*size
      }
      const tile = new THREE.BufferGeometry(), start = strip.length*own
      for (let k = 0; k < wide*wide; k++) for (let n = 0; n < 3; n++) {
        row.array[start+k*6+n] = place[k*3+n]
        row.array[start+k*6+3+n] = up[k*3+n]
      }
      tile.setAttribute('position',new THREE.BufferAttribute(place,3))
      tile.computeBoundingSphere()
      tile.setAttribute('position',new THREE.InterleavedBufferAttribute(row,3,start))
      tile.setAttribute('normal',new THREE.InterleavedBufferAttribute(row,3,start+3))
      tile.setIndex(shared)
      tile.setDrawRange(0,index.length)
      // The same corners, fewer of them, and how far that is from the real thing.
      tile.userData.rougher = rougher.map(({skip,index}) => {
        const simple = new THREE.BufferGeometry()
        simple.setAttribute('position',tile.attributes.position)
        simple.setAttribute('normal',tile.attributes.normal)
        simple.setIndex(index)
        simple.boundingSphere = tile.boundingSphere
        return {simple,off:amiss(place,wide,skip)}
      })
      strip.push(tile)
    }
    yield strip
  }
}
