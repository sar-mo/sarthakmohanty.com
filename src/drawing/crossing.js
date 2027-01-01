import * as THREE from 'three'
import { Break, Fn, If, Loop, clamp, dot, exp, float, length, log, max, min, mix, sRGBTransferOETF, select, sin, smoothstep, step, sub, uv, vec2, vec3, vec4 } from 'three/tsl'
import { landAt } from '../shading/land.js'
import { live, map, see } from '../shading/read.js'
import { common, pass } from './passes.js'

/*
 * From the painting to the meadow. While its last strokes are still to come, the page takes the sheet over and draws
 * the same painting itself, and those strokes too, on the surfaces that are really there: what was painted on his head goes
 * with his head, and the wind goes through the painted grass. So it is alive before it is real. Then the
 * difference between it and the real picture comes in, apart by what it is, each at its own time. He is first, and
 * what is as solid as he is, light and shade before its lines go. Then the grass behind the wind, which combs the washes into blades: the few boldest first, like strokes, then more and
 * more of them, all still in the colors of the painting. Only then the light: shade falls, and after it the sun.
 * At the end not a thing of the painting is left, and none of this is drawn any more.
 */
const seconds = 4.9
const at = uv(), ramp = (from, to, x) => { const t = clamp(x.sub(from).div(to-from),0,1); return t.mul(t).mul(t.mul(-2).add(3)) }

export function crossing({shared, frame, focused, enlarge, target}) {
  const was = target(false), parts = [target(false),target(false)]
  const slots = {
    ...shared, real:{value:focused.texture}, full:{value:null}, bare:{value:null}, before:{value:null}, when:{value:null}, begun:{value:0}, was:{value:was.texture}, tones:{value:parts[0].texture},
    size:enlarge.size, slide:enlarge.slide, screen:enlarge.screen, slid:{value:new THREE.Vector2()}, toPainting:{value:new THREE.Matrix4()},
    // His head: from the world into it, from there to where it was painted, how large it is, and where he stands.
    inHead:{value:new THREE.Matrix4()}, headWas:{value:new THREE.Matrix4()}, low:{value:new THREE.Vector3(1,1,1)}, high:{value:new THREE.Vector3(-1,-1,-1)}, mid:{value:new THREE.Vector3()},
    him:{value:new THREE.Vector3()}, middle:{value:new THREE.Vector2()},
    // The color of its lines, and how many meters fit on the page from top to bottom.
    ink:{value:new THREE.Vector3()}, span:{value:23}, age:{value:0}, pace:{value:1}, along:{value:new THREE.Vector2()}
  }
  function known() {
    const all = common(slots,false), {depth, toScreen, worldAt, metres, gustAt, clock, view, night} = all
    const [size,slide,slid,screen] = [slots.size,slots.slide,slots.slid,slots.screen].map(slot => live(slot,'vec2')), age = live(slots.age,'float')
    const [toPainting,inHead,headWas] = [slots.toPainting,slots.inHead,slots.headWas].map(slot => live(slot,'mat4')), [low,high,mid,him] = [slots.low,slots.high,slots.mid,slots.him].map(slot => live(slot,'vec3'))
    const real = map(slots.real), full = map(slots.full), bare = map(slots.bare), before = map(slots.was), unfinished = map(slots.before), when = map(slots.when), begun = live(slots.begun,'float')
    const grid = size.sub(2), sheet = (from, p) => see(from,vec2(p.x,p.y.oneMinus())).rgb
    const inside = q => step(low,q).mul(step(q,high)), within = q => { const s = inside(q); return s.x.mul(s.y).mul(s.z) }
    /* The painting without its lines, as far as it has got. Its last strokes go on as in public/painting/painter.js. */
    const washed = p => {
      const m = sheet(when,p).toVar(), time = m.xy.mul(255/250*.64).toVar(), long = mix(.018,.032,m.z), now = begun.add(age.div(live(slots.pace,'float'))).toVar()
      const left = (t) => vec2(1).sub(smoothstep(vec2(0),vec2(1),t.sub(time).div(long)))
      const weight = vec2(1,.8), all = left(begun).mul(weight).toVar(), still = left(now).mul(weight).toVar(), sum = all.x.add(all.y).toVar()
      const done = sub(1,still.x.add(still.y).div(max(sum,.0001))).toVar()
      return mix(sheet(unfinished,p),sheet(bare,p),select(sum.greaterThan(.001),done,smoothstep(0,.3,age)))
    }
    const light = c => sRGBTransferOETF(clamp(c,0,1)), ink = live(slots.ink,'vec3'), span = live(slots.span,'float')
    // How far off on the screen the painting has what is at `p` now and was at `lay` then. And how deep it was there.
    const painted = (p, lay) => {
      const then = toPainting.mul(vec4(lay,1)), now = toScreen.mul(vec4(p,1))
      return {shift:then.xy.sub(now.xy).mul(.5).mul(size).sub(slid.sub(slide)).div(grid), lain:then.xyz.mul(.5).add(.5)}
    }
    // Everything there is to know at one point of the screen.
    const look = (here) => {
      const u = here.mul(grid).add(1).add(slide).div(size).toVar(), d = see(depth,u).r.toVar(), p = worldAt(u,d).toVar()
      const before_ = see(before,u).toVar(), tall = before_.b.toVar()
      // The ground it stands on there, so that single blades do not each go their own way.
      const foot = p.xz.sub(view.xz.mul(max(0,p.y.sub(landAt(p.xz).x)).div(view.y))).toVar(), squall = gustAt(foot).toVar()
      // The wind in what is painted: small and slow by itself, and all of it bows when the gust gets there.
      const phase = clock.mul(1.9).sub(foot.x.mul(.7)).add(foot.y.mul(.5)).toVar()
      const bow = tall.mul(add3(sin(phase).mul(.06),sin(phase.mul(2.3).add(foot.y)).mul(.022),squall.mul(.22))).mul(ramp(0,.7,age)).toVar()
      const away = length(p.xz.sub(him.xz)).toVar(), his = sub(1,smoothstep(1,1.35,away)).toVar()
      bow.mulAssign(sub(1,his))
      const still = painted(p,p.sub(vec3(.94,0,-.34).mul(bow))), home = here.add(still.shift).toVar(), depthThen = still.lain.z.toVar()
      // Around his head, and behind it, a flat piece of the painting goes along with it.
      const q = inHead.mul(vec4(p,1)).xyz.toVar(), own = within(q).toVar()
      const plane = p.add(view.mul(dot(mid.sub(p),view))).toVar(), around = inHead.mul(vec4(plane,1)).xyz.toVar()
      const back = painted(select(own.greaterThan(.5),p,plane),headWas.mul(vec4(select(own.greaterThan(.5),q,around),1)).xyz)
      const headHome = here.add(back.shift).toVar()
      const mask = place => see(before,place.mul(grid).add(1).add(slid).div(size)).toVar()
      const onHead = max(own,mask(headHome).g).toVar(), there = mask(home).toVar()
      return {u, d, foot, onHead, mask, gone:there.g.mul(sub(1,onHead)).toVar(), tall, squall, his, home:select(onHead.greaterThan(.5),headHome,home).toVar(),
        // What was not there when it was painted: a butterfly, or what his head was in front of. Fireflies wait for their glow.
        fresh:max(max(smoothstep(.9,1.3,metres(there.r).sub(metres(depthThen))).mul(mix(1,ramp(1.2,2.4,age),night)),smoothstep(.2,.4,metres(depthThen).sub(metres(there.a))).mul(his)),there.g).mul(sub(1,onHead)).toVar()}
    }
    const add3 = (a, b, c) => a.add(b).add(c)
    /* The color a painter would mix for it, with a little white where it is not dark. */
    const mixed = c => { const l = dot(c,vec3(.3,.59,.11)).toVar(); return clamp(mix(l.mul(1.07).add(c.sub(l).mul(1.2)),vec3(.97,.96,.93),min(1,l.mul(3)).mul(.14)),.03,.99) }
    const logs = c => log(c.add(.06))
    return {...all, washed, size, image:all.image, slide, screen, age, real, full, bare, grid, sheet, light, ink, span, look, mixed, logs, within, inHead, metres}
  }
  /* What was where when it was painted, and which of it is his head, with the line around it. */
  const remembering = pass(() => {
    const {depth, size, worldAt, within, inHead} = known()
    return Fn(() => {
      const nearest = float(1).toVar(), furthest = float(0).toVar(), mine = float(0).toVar(), all = float(0).toVar()
      for (const [x,y] of [[0,0],[1.5,0],[-1.5,0],[0,1.5],[0,-1.5],[2,2],[-2,2],[2,-2],[-2,-2]]) {
        const u = at.add(vec2(x,y).div(size)).toVar(), d = see(depth,u).r.toVar(), p = worldAt(u,d).toVar(), v = at.add(vec2(x,y).mul(2.5).div(size)).toVar(), q = worldAt(v,see(depth,v).r).toVar()
        nearest.assign(min(nearest,d))
        furthest.assign(max(furthest,d))
        mine.assign(max(mine,within(inHead.mul(vec4(p,1)).xyz)))
        // How high things stand there, softly: what is painted bows as a whole, and not by single blades.
        all.addAssign(clamp(q.y.sub(landAt(q.xz).x),0,1))
      }
      return vec4(nearest,mine,all.div(9),furthest)
    })()
  })
  /* How far the painting still is from the real thing, in large. */
  const differing = pass(() => {
    const {real, washed, light, look, mixed, logs} = known()
    return Fn(() => {
      const {u, home, fresh} = look(at), all = vec3(0).toVar(), texel = live(shared.texel,'vec2')
      for (let i = 0; i < 16; i++) {
        const o = vec2(i%4-1.5,(i>>2)-1.5).mul(2).mul(texel), a = light(see(real,u.add(o)).rgb).toVar()
        all.addAssign(logs(a).sub(logs(mix(washed(home.add(o)),mixed(a),fresh))))
      }
      return vec4(all.div(16),1)
    })()
  })
  const smoothing = {image:{value:null}, along:slots.along}
  const spreading = pass(() => {
    const image = map(smoothing.image), along = live(slots.along,'vec2')
    return Fn(() => {
      const sum = see(image,at).rgb.mul(.1964).toVar()
      for (const [o,w] of [[1.411,.2969],[3.294,.0945],[5.2,.0104]]) sum.addAssign(see(image,at.add(along.mul(o))).rgb.add(see(image,at.sub(along.mul(o))).rgb).mul(w))
      return vec4(sum,1)
    })()
  })
  const living = pass(() => {
    const {real, full, bare, image, size, slide, screen, grid, age, sheet, light, ink, span, look, mixed, logs, washed} = known(), tones = map(slots.tones), him = live(slots.him,'vec3')
    return Fn(() => {
      const {u, foot, tall, squall, his, home, fresh, onHead, mask, gone} = look(at)
      // As in `enlarging`: crisp pixels.
      const p = at.mul(grid).add(1).add(slide).toVar(), whole = p.add(.5).floor().toVar()
      p.assign(whole.add(clamp(p.sub(whole).mul(screen).div(grid),-.5,.5)))
      const truth = light(see(real,p.div(size)).rgb).toVar()
      const dry = sheet(bare,home).toVar(), plain = washed(home).toVar(), drawn = sheet(full,home).toVar()
      const line = clamp(dot(dry.sub(drawn),dry.sub(ink)).div(max(.01,dot(dry.sub(ink),dry.sub(ink)))),0,1).mul(sub(1,fresh)).toVar()
      // And when he blinks the yellow of his eye goes.
      const shut = step(.8,plain.r).mul(step(.6,plain.g)).mul(step(plain.b,.45)).mul(onHead).mul(sub(1,smoothstep(.45,.65,truth.g))).toVar()
      const paint = mix(plain,mixed(truth),max(fresh,shut)).toVar()
      // What his head was in front of is washed in with what is next to it.
      If(gone.greaterThan(.01),() => {
        const out = at.sub(live(slots.middle,'vec2')).mul(screen).normalize().div(screen).mul(screen.y.div(span)).toVar(), beside = vec2(home).toVar()
        Loop(7,() => {
          beside.addAssign(out.mul(.11))
          If(mask(beside).g.lessThan(.02),() => { Break() })
        })
        paint.assign(mix(paint,washed(beside),gone))
      })
      // He goes first, then the grass as the wind gets to it, with the lines, and the light last.
      const along = clamp(dot(foot.sub(him.xz),vec2(.94,-.34)).div(11).add(.5),0,1).toVar(), t = age.sub(mix(along.mul(.25).add(min(length(foot.sub(him.xz)),12).mul(.02)).add(.85),.45,his)).toVar()
      const fine = mix(ramp(-.2,2.1,t).mul(.4).add(clamp(t.add(.2).div(2.3),0,1).mul(.6)),ramp(0,1.2,t),his).toVar()
      const wet = smoothstep(.02,.15,sub(1,clamp(see(image,u).a,0,1))).toVar()
      // Bushes by their height, and rocks down to the ground by their gray: the darker, the less of a color is one.
      const most = max(dry.r,max(dry.g,dry.b)).toVar(), dim = clamp(most.mul(2.5),.1,1)
      const gray = sub(1,smoothstep(dim.mul(.07),dim.mul(.13),most.sub(min(dry.r,min(dry.g,dry.b))))).mul(sub(1,smoothstep(.74,.82,dry.b)))
      const solid = max(smoothstep(.45,.8,tall),gray).mul(sub(1,his)).mul(sub(1,wet)).toVar()
      // What was drawn around his head, like the antenna, does not stay behind when he moves it.
      const near = max(his,sub(1,smoothstep(1.27,2.08,length(at.sub(live(slots.middle,'vec2')).mul(vec2(screen.x.div(screen.y),1))).mul(span)))).toVar()
      const lines = mix(mix(ramp(-.1,1.7,t),ramp(.5,2,t),solid),ramp(.35,1.3,age),near).toVar()
      // Shade falls first, and into it the sun.
      const day = age.sub(along.mul(.2).add(2.7)).toVar(), broad = see(tones,u).rgb.toVar(), sunny = smoothstep(-.08,.08,dot(broad,vec3(.3,.59,.11))).toVar()
      const tone = mix(mix(mix(ramp(0,1.7,day),ramp(.2,2,day),sunny),ramp(-.1,1.3,t),solid),ramp(0,1.2,t),his).toVar()
      // Paper that was left open is what is painted over first.
      fine.assign(max(fine,ramp(-.9,.7,t).mul(smoothstep(.66,.8,dry.b))))
      // Where the gust is, the painted grass shows its pale side.
      paint.mulAssign(add(1,squall.mul(.24).mul(smoothstep(.02,.2,tall)).mul(sub(1,tone)).mul(sub(1,his))))
      const off = logs(truth).sub(logs(paint)).toVar(), rest = off.sub(broad).toVar()
      // By its strength: a stroke is there as a whole, and not one color of it before the others.
      const strong = length(rest).mul(.577).toVar(), least = sub(1,fine).pow(2.2).mul(.8).add(sub(1,fine).pow(24).mul(3)).toVar()
      // First the blades that catch the light, and then the dark between them, which alone would only be specks.
      least.mulAssign(smoothstep(.02,-.12,dot(rest,vec3(.3,.59,.11))).mul(sub(1,his)).mul(.9).add(1))
      // But what the water shows comes up softly, as it would.
      rest.mulAssign(mix(max(0,strong.sub(least)).div(max(strong,.0001)),fine,wet))
      const color = exp(logs(paint).add(broad.mul(tone)).add(rest)).sub(.06).toVar()
      // Lines get thinner before they are gone.
      const thin = smoothstep(lines.mul(.75),lines.mul(.75).add(.3),line.add(.3).mul(step(.01,line))).mul(line).mul(sub(1,lines)).toVar()
      const left = select(lines.greaterThan(.001),thin,line).toVar()
      color.assign(mix(color,ink,left))
      return vec4(mix(color,truth,smoothstep(.97,1,min(tone,fine))),1)
    })()
  })
  const add = (a, b) => float(a).add(b)
  let state = 'waiting', head = null, turned = false
  const headBox = new THREE.Box3(), back = new THREE.Matrix4(), part = new THREE.Matrix4(), box = new THREE.Box3()
  return {
    materials:[remembering,differing,spreading], last:living,
    get on() { return state !== 'over' },
    /* From here on it is drawn along, unseen, so that the card gets to know it. Before the page opens that would only hold it up. */
    prepare() { state = 'loading' },
    /* Whether there is something of the painting to be seen. */
    get shown() { return state === 'begun' },
    resize(width, height) {
      // What was there when it was painted cannot be asked for again. A phone that is turned shows more than was painted.
      if (state !== 'begun') was.setSize(width,height)
      else if (Math.abs(was.width/was.height-width/height) > .03) turned = true
      for (const one of parts) one.setSize(Math.ceil(width/4),Math.ceil(height/4))
    },
    /* The painting, with its lines and without, as it is now, when its last strokes come and how far they are, the
       color of its lines, and him, as he was painted. */
    begin({full, bare, now, when, at, pace, ink = '#39443a'}, his) {
      // Turned since.
      if (Math.abs(full.width/full.height-was.width/was.height) > .03) return this.drop()
      // As it is on the page: what it is mixed with is not in light either.
      slots.ink.value.setFromColor(new THREE.Color().setStyle(ink,THREE.LinearSRGBColorSpace))
      slots.pace.value = pace
      slots.begun.value = at
      for (const [slot,image] of [[slots.full,full],[slots.bare,bare],[slots.before,now],[slots.when,when]]) {
        slot.value = Object.assign(new THREE.Texture(image),{flipY:false,generateMipmaps:false,minFilter:image === when ? THREE.NearestFilter : THREE.LinearFilter,magFilter:image === when ? THREE.NearestFilter : THREE.LinearFilter,colorSpace:THREE.NoColorSpace,needsUpdate:true})
      }
      head = his
      head.updateWorldMatrix(true,true)
      back.copy(head.matrixWorld).invert()
      headBox.makeEmpty()
      head.traverse(one => {
        if (!one.isMesh) return
        if (!one.geometry.boundingBox) one.geometry.computeBoundingBox()
        headBox.union(box.copy(one.geometry.boundingBox).applyMatrix4(part.multiplyMatrices(back,one.matrixWorld)))
      })
      slots.low.value.copy(headBox.min).addScalar(-.02)
      slots.high.value.copy(headBox.max).addScalar(.02)
      slots.age.value = 0
      state = 'first'
    },
    /* Says so when it is over. */
    update(dt, hurry) {
      if (state !== 'begun') return
      if (!turned && (slots.age.value += dt*(hurry ? 5 : 1)) < seconds) return
      this.drop()
      return true
    },
    drop() {
      state = 'over'
      for (const {value} of [slots.full,slots.bare,slots.before,slots.when]) { value?.dispose(); value?.image.close?.() }
      for (const one of [was,...parts]) one.dispose()
    },
    /* Draws it on the page. */
    draw(run) {
      if (state === 'waiting') return
      if (head) {
        slots.inHead.value.copy(head.matrixWorld).invert()
        slots.mid.value.copy(headBox.getCenter(slots.mid.value)).applyMatrix4(head.matrixWorld)
      }
      if (state === 'first' || state === 'loading') {
        if (head) { slots.headWas.value.copy(head.matrixWorld); slots.him.value.setFromMatrixPosition(head.matrixWorld) }
        slots.toPainting.value.copy(shared.toScreen.value)
        slots.span.value = 2/Math.hypot(...[1,5,9].map(i => shared.toScreen.value.elements[i]))
        slots.slid.value.copy(slots.slide.value)
        run(remembering,was)
        if (head) {
          const {x, y} = slots.mid.value.clone().applyMatrix4(shared.toScreen.value)
          slots.middle.value.set(x/2+.5,y/2+.5)
          state = 'begun'
        }
      }
      run(differing,parts[0])
      for (const reach of [1,1.6]) for (const [from,to,x,y] of [[0,1,1,0],[1,0,0,1]]) {
        smoothing.image.value = parts[from].texture
        slots.along.value.set(x*reach/parts[0].width,y*reach/parts[0].height)
        run(spreading,parts[to])
      }
      run(living,null)
    }
  }
}
