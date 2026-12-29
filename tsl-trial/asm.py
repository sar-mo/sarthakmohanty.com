import re,sys
t=open('soil.tsl.js').read()
used=re.search(r'import \{ (.*?) \} from',t).group(1).split(', ')
t=t[t.index('const pools'):]
t=re.sub(r'\n\s*\n+','\n',t)
t=t.replace('export const','const').replace('/*@__PURE__*/ ','')
t=re.sub(r'- 20\.6\.add','float( - 20.6 ).add',t)
t=re.sub(r'(?<=[ (])- (?=[\d.])','-',t)
# the way only his eyes see it
out=[];ind=None
for l in t.split('\n'):
    if 'If( INSIDEJS' in l: ind=re.match(r'\t*',l).group(0); out.append(ind+'if ( eyes ) {'); continue
    if ind is not None and l==ind+'} );': out.append(ind+'}'); ind=None; continue
    out.append(l)
t='\n'.join(out)
t=t.replace(").toVar();\nconst burnAt",")\nconst burnAt")
i=t.index('const soilMain');lib,main=t[:i],t[i:]
main=re.sub(r"const soilMain = Fn\( \( \[ field \] \) => \{","const soil = eyes => Fn( () => {",main)
main=re.sub(r"\}, \{ field: 'vec3', return: 'void' \} \);","\treturn vec4( soilTone, 1 );\n} )();",main)
main=main.replace("=> {\n","=> {\n\tsoilTone.assign( vec3( 1 ) );\n",1)
def style(x):
    x=x.replace('( ','(').replace(' )',')').replace('[ ','[').replace(' ]',']').replace(';','')
    x=re.sub(r'(?<![\w.])(\d+)\.(?!\d|[a-z])',r'\1',x)
    x=re.sub(r'(?<![\w])(\d*\.\d*?)0+(?=[,)\s])',lambda m:m.group(1).rstrip('.') or '0',x)
    x=x.replace('(0.','(.').replace(' 0.',' .').replace('(-0.','(-.').replace(' -0.',' -.')
    x=x.replace(', ',',').replace('\t','  ')
    return x
body=style(lib)+style(main)
body='\n'.join('  '+l if l else l for l in body.split('\n')).rstrip()
import json
uni=json.load(open('soil.json'));g=open('soil.glsl').read()
names=[n for n in uni if re.search(r'\b'+n+r'\b',g)]
tex=[n for n in names if uni[n].startswith('sampler')];arr=[n for n in names if uni[n].endswith('[]')];plain=[n for n in names if n not in tex and n not in arr]
kinds={}
for n in plain: kinds.setdefault(uni[n],[]).append(n)
u="  const live = (name, type) => { const node = uniform(new kinds[type](),type); Object.defineProperty(node,'value',{get:() => slots[name].value ?? null,set() {}}); return node }\n"
decl='\n'.join(f"  const {','.join(v)} = [{','.join(repr(x) for x in v)}].map(name => live(name,'{k}'))".replace('const ','const [',1).replace(' = [','] = [',1) for k,v in kinds.items())
fetched=set(used)|set(re.findall(r'\b(property|uniform|texture|uniformArray|positionGeometry|varying|output)\b','property uniform texture uniformArray positionGeometry varying output'))|{'screenCoordinate','screenSize','textureSize','textureLoad'}
fetched={x for x in fetched if re.search(r'\b'+x+r'\(',body)}|{'Fn','property','uniform','texture','uniformArray','positionGeometry','varying','output','screenCoordinate','screenSize','vec4','vec3','vec2','float','ivec2','mix','step','fract','floor','dot','sin','cos','sqrt','clamp','add'}
head=f"""import {{ DepthTexture, LessEqualCompare, MeshStandardNodeMaterial, Texture }} from 'three/webgpu'
import {{ {', '.join(sorted(fetched))} }} from 'three/tsl'
import {{ byHand }} from '../drawing/shadows.js'

/*
 * The ground once more, in the shading language that both WebGL and WebGPU can be made from. A
 * trial: ground.js still has the one in GLSL, and only `?tsl` lays this one. Same sums, same order.
 */
// For whatever is not there yet when the shader is built.
const none = new Texture(), noShade = new DepthTexture(1,1)
noShade.compareFunction = byHand ? null : LessEqualCompare
// Our textures are read the way they were drawn, so nothing is to be turned over.
const asDrawn = node => {{ node.setupUV = (_, at) => at; return node }}
const see = (map, at) => asDrawn(map.sample(at).level(0))
// The four nearest depths, blended, as in shadows.js.
const litIn = map => s => {{
  if (!byHand) return asDrawn(map.sample(s.xy).compare(s.z))
  const size = map.value.image, wide = vec2(size.width,size.height), p = s.xy.mul(wide).sub(.5).toVar(), f = fract(p).toVar(), i = ivec2(floor(p)).toVar()
  const nearer = (x, y) => step(s.z,asDrawn(map.load(clamp(i.add(ivec2(x,y)),ivec2(0,0),ivec2(wide).sub(1)))).r)
  return mix(mix(nearer(0,0),nearer(1,0),f.x),mix(nearer(0,1),nearer(1,1),f.x),f.y)
}}
/* How three softens the sun's shadow, turned the same way at every pixel as in its GLSL. */
export function soften(shadow) {{
  shadow.filterNode = ({{depthTexture, shadowCoord}}) => {{
    const lit = litIn(texture(depthTexture)), at = vec2(shadowCoord.x,shadowCoord.y.oneMinus()).toVar(), z = shadowCoord.z.toVar()
    if (byHand) return lit(vec3(at,z))
    const spot = vec2(screenCoordinate.x,screenSize.y.sub(screenCoordinate.y))
    const turn = fract(fract(dot(spot,vec2(.06711056,.00583715))).mul(52.9829189)).mul(Math.PI*2).toVar()
    const one = i => {{ const way = turn.add(i*2.399963229728653); return lit(vec3(at.add(vec2(cos(way),sin(way)).mul(Math.sqrt((i+.5)/5)*shadow.radius/shadow.mapSize.x)),z)) }}
    return one(0).add(one(1)).add(one(2)).add(one(3)).add(one(4)).mul(.2)
  }}
}}

const kinds = {{float:Number, vec2:Vector2, vec3:Vector3, vec4:Vector4, mat4:Matrix4}}
export function soilMaterial(options, slots) {{
  // The same numbers every other shader has, read where they are kept.
"""
head=head.replace('MeshStandardNodeMaterial, Texture','Matrix4, MeshStandardNodeMaterial, Texture, Vector2, Vector3, Vector4')
mid=f"""
  const map = (name, empty = none) => {{ const node = texture(empty); Object.defineProperty(node,'value',{{get:() => slots[name].value ?? empty,set() {{}}}}); return node }}
  const [{','.join(tex)}] = [{','.join(repr(x) for x in tex)}].map(name => map(name))
  const [{','.join(arr)}] = [{','.join(repr(x) for x in arr)}].map(name => uniformArray(slots[name].value,'vec4'))
  const litBy = litIn(map('shadowMap',noShade)), fetch = (map, at) => asDrawn(map.load(at))
  const field = varying(vec3(positionGeometry.x,positionGeometry.z,positionGeometry.y.negate()))
  const soilTone = property('vec3','soilTone'), smolder = property('vec3','smolder'), wet = property('float','wet'), under = property('float','under')
"""
tail="""
  const material = new MeshStandardNodeMaterial(options), above = soil(false), within = soil(true)
  material.roughness = 1
  material.emissiveNode = smolder
  // The final pass reads this to know where to put reflections.
  material.outputNode = vec4(output.rgb,wet.mul(under).oneMinus())
  /* Whether somebody looks at it from among the grass; see inside.js. */
  material.dress = eyes => { material.colorNode = eyes ? within : above; material.needsUpdate = true }
  material.dress(false)
  return material
}
"""
open(sys.argv[1],'w').write(head+u+decl+mid+body+tail)
