/*
 * Paints the first picture: on the outlines that pencil.js draws otherwise too, wet watercolor that runs into
 * damp paper, and when that is dry what lies in the shade, as a thin coat. Then smaller and smaller strokes of the brush, and for what is finest
 * a colored pencil. Every color is looked up in the real picture, and every stroke is there because it brought the
 * painting nearer to that. So the more of it there is, the less is left to do for the page, which takes over before the
 * last ones and lets it live, see drawing/crossing.js. Like the outlines it goes by how far things have got.
 */
// How large the picture is. All there is was painted once, and each shape of screen has its piece of it.
const [W,H] = self.name.split('x').map(Number)
// The moments of all that, in seconds from the first wash on. The water takes its time while it runs out over the paper, and by `done` it is dry.
const soaking = 4.4, done = .74, shading = [2.3,3.4], brushing = [3,6.05]
// What comes before this is done when the page takes over, and it counts from here in its own measure.
const late = 3.75, span = 3.6

const shared = `#version 300 es
precision highp float;precision highp int;
const vec2 SIZE=vec2(${W}.,${H}.);const vec3 PAPER=vec3(.953,.941,.847);
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float fbm(vec2 p){return noise(p)*.5+noise(p*2.03+17.)*.27+noise(p*4.1+5.)*.15+noise(p*8.3+41.)*.08;}
float tooth(vec2 p){return noise(p*.9)*.5+noise(p*2.1+31.)*.5;}
// How much of a leaf there is in a color: yellow to green, but neither orange nor gray.
float leaf(vec3 c){return c.g-c.b-2.*max(0.,c.r-c.g);}
float luma(vec3 c){return dot(c,vec3(.3,.59,.11));}
`
/* The water. Of every spot it is known when each of the three washes gets there, and what is left of them when it is dry. */
const water = shared+`uniform sampler2D uTimes,uBase,uGlaze,uFine,uNow,uDay,uLeaf;uniform vec4 uView;uniform vec3 uPaper;uniform float uT,uOther;in vec2 vAt;out vec4 oColor;
float grain(vec2 p){return noise(p*.62)*.55+noise(p*1.35+31.)*.45;}
vec4 cell(ivec2 o,int side){return texelFetch(uTimes,clamp(o,ivec2(0),ivec2(SIZE)-1)+ivec2(side*${W},0),0);}
vec2 soaked(vec2 p){return texture(uTimes,vec2(${W*2}.+clamp(p.x*.5,.5,${W+1>>1}.-.5),clamp(p.y*.5,.5,${H>>1}.-.5))/vec2(${W*2+(W+1>>1)}.,SIZE.y)).rg*255.;}
vec3 frame(vec2 p,float t){
 float h=grain(p);vec2 q=p-.5;ivec2 i=ivec2(floor(q));vec2 f=fract(q);
 // the ground: how the water spreads over it is smooth, one look is enough
 vec2 soak=soaked(p);
 vec3 on=vec3(0.),wet=vec3(0.),lip=vec3(0.);
 for(int n=0;n<4;n++){ivec2 o=ivec2(n&1,n>>1);vec3 m=cell(i+o,0).rgb*255.;vec3 l=cell(i+o,1).rgb;if(l.b>.5)m.rg=soak;
  float a=(o.x==1?f.x:1.-f.x)*(o.y==1?f.y:1.-f.y);vec3 age=t-(m-12.)/243.*.75-(h-.5)*.003,c=smoothstep(vec3(0.),vec3(l.b>.5?.011:.016,l.b>.5?.085:.016,.014),age)*step(7.,m);
  on+=a*c;wet+=a*c*(1.-smoothstep(.04,.2,age));lip+=a*c*(1.-smoothstep(.0,.035,age));}
 // pigment floats while it is wet and settles in the paper as it dries
 vec3 g=(h-.5)*mix(vec3(.75),vec3(.15),wet);
 vec3 col=PAPER*(1.+(h-.5)*.03*smoothstep(0.,.05,t));
 col*=mix(vec3(1.),pow(texture(uBase,p/SIZE).rgb,vec3(1.+g.r+.3*wet.r+.25*lip.r)),on.r);
 col*=mix(vec3(1.),pow(texture(uGlaze,p/SIZE).rgb*1.4,vec3(1.+g.g+.25*wet.g)),on.g);
 col*=mix(vec3(1.),pow(texture(uFine,p/SIZE).rgb,vec3(1.+g.b+.25*wet.b)),on.b);
 if(uOther>.5){
  // What was worked out by day, in the light there is now: as much lighter or darker than the day's picture, and as much off its
  // hue. But what is only paler than that, where the water took the color away, takes the hue of the hour.
  vec3 now=texture(uNow,p/SIZE).rgb,day=texture(uDay,p/SIZE).rgb+.01,thin=col/PAPER;float much=luma(col)/luma(day);
  // Grass is as green as its blades are, and a little greener where the haze left them pale. But not his eye: what glows red all around is not grass.
  vec3 green=texture(uLeaf,p/SIZE).rgb;float top=max(green.r,max(green.g,green.b)),dull=clamp(.4*top/max(.01,top-min(green.r,min(green.g,green.b))),1.,1.9);
  green=max(vec3(0),mix(vec3(luma(green)),green,dull));green.r=mix(green.r,min(green.r,green.g*.95),min(1.,(dull-1.)*2.));
  now=mix(now,green*luma(now)/max(luma(green),.01),smoothstep(-.02,.06,leaf(thin))*(1.-smoothstep(.06,.15,thin.r-thin.g))*(1.-smoothstep(.1,.2,now.r-now.g)));
  vec3 off=min(col/day/much,1.+1.5*smoothstep(-.3,0.,thin-max(thin.r,max(thin.g,thin.b))));
  // And what was gray by day does not turn violet.
  off.b=min(off.b,1.05+max(0.,leaf(thin)));
  off=mix(off,vec3(1),smoothstep(1.1,1.6,much)*smoothstep(.35,.6,min(thin.r,min(thin.g,thin.b))));
  vec3 lit=now*off;lit=mix(vec3(luma(now)),lit*luma(now)/max(luma(lit),.001),1.1);
  // Nothing gets much lighter than it is there, or than the paper.
  float most=min(luma(now)*1.2+.02,.93),l=luma(now)*much/most;l=most*(l<.7?l:.7+.3*(1.-exp((.7-l)/.3)));
  lit=max(vec3(0),lit)*l/max(luma(now),.001);
  // On dark paper the paint does not let it through, it covers it.
  float cover=max(on.r,max(on.g,on.b));col=mix(mix(col,uPaper*(1.+(h-.5)*.1*smoothstep(0.,.05,t)),step(uPaper.g,.5)),lit,cover);}
 float shine=smoothstep(.55,.75,fbm(mat2(.8,.6,-.6,.8)*p*.021+noise(p*.03)*1.3)*.88+h*.12)*max(wet.r,wet.g*.5);
 col=mix(col,uOther>.5?min(vec3(1),col*1.5+.05):vec3(1.,1.,.98),shine*.16);
 return col;}
void main(){oColor=vec4(frame(uView.xy+vAt*uView.zw,uT),1);}`
const flat = `#version 300 es
layout(location=0) in vec2 a;out vec2 vAt;void main(){vAt=vec2(a.x,1.-a.y);gl_Position=vec4(a*2.-1.,0,1);}`
/* One tone for everything that belongs together, with a clean edge around it: the calmest of eight sides of a spot. */
const simplify = shared+`uniform sampler2D uPicture;uniform float uReach;in vec2 vAt;out vec4 oColor;
void main(){vec2 p=vec2(vAt.x,1.-vAt.y)*SIZE;float lod=max(0.,log2(uReach*.22));vec3 sum=vec3(0);float all=0.;
 for(int s=0;s<8;s++){vec3 m=vec3(0);float v=0.,n=0.;float from=float(s)*.7854;
  for(int i=0;i<10;i++){float r=uReach*sqrt((float(i)+.5)/10.),a=from+(fract(float(i)*.618)-.5)*1.15;vec3 c=textureLod(uPicture,(p+r*vec2(cos(a),sin(a)))/SIZE,lod).rgb;m+=c;v+=dot(c,c);n++;}
  m/=n;v=abs(v/n-dot(m,m));float w=1./(1e-5+pow(v*60.,3.));sum+=m*w;all+=w;}
 oColor=vec4(sum/all,1);}`
/* A picture as soft as it can be and still tell where the light falls. Or of everything around a spot only the color of its
   leaves, and not of the haze between them. */
const soften = shared+`uniform sampler2D uPicture;uniform float uLod,uLeaf;in vec2 vAt;out vec4 oColor;
void main(){vec2 u=vec2(vAt.x,1.-vAt.y);vec3 sum=vec3(0);float all=0.;
 for(int i=0;i<25;i++){vec2 o=vec2(i%5-2,i/5-2);float w=exp(-dot(o,o)*.35);sum+=textureLod(uPicture,u+o*8./SIZE,uLod).rgb*w;all+=w;}
 if(uLeaf>.5){sum=vec3(0);all=0.;
  for(int i=0;i<121;i++){vec2 o=vec2(i%11-5,i/11-5);vec3 c=textureLod(uPicture,u+o*3.5/SIZE,0.).rgb;float w=.0004+pow(max(0.,leaf(c)),2.);sum+=c*w;all+=w;}}
 oColor=vec4(sum/all,1);}`
/* A curve of two ends and a bend. It is laid by the brush, or if it is fine by a colored pencil. Or else it only tells when: when the shade
   seeps in there, or when the brush got there. */
const seep = 0, brush = 1, moments = 2
const curve = shared+`layout(location=1) in vec4 aFrom;layout(location=2) in vec4 aTo;layout(location=3) in vec2 aWhen;
uniform sampler2D uPicture;uniform vec4 uView;uniform vec2 uBetween;out vec2 vOn;out vec3 vColor;flat out vec4 vSelf;flat out vec2 vPart;
void main(){float s=float(gl_VertexID>>1)/10.,side=float(gl_VertexID&1)*2.-1.;vec2 a=aFrom.xy,b=aFrom.zw,c=aTo.xy;float w=aTo.z;
 vPart=clamp((uBetween-aWhen.x)/max(aWhen.y,1e-4),0.,1.);if(uBetween.x<aWhen.x)vPart.x=-1.;
 vec2 p=mix(mix(a,b,s),mix(b,c,s),s),d=mix(b-a,c-b,s);d=length(d)<1e-3?vec2(0,1):normalize(d);
 // a little past both ends, where it is round
 p+=d*(s-.5)*w*.9;p+=vec2(-d.y,d.x)*side*w*.5;
 vOn=vec2(s,side);vSelf=vec4(length(b-a)+length(c-b)+w,w,hash(a+c*.37),aWhen.x);
 vec2 mid=.25*a+.5*b+.25*c;vColor=textureLod(uPicture,mid/SIZE,max(0.,log2(w*.8))).rgb;
 vec2 q=(p-uView.xy)/uView.zw*2.-1.;gl_Position=vPart.y<=vPart.x?vec4(2,2,2,1):vec4(q.x,-q.y,0,1);}`
const mark = shared+`const int SEEP=${seep},BRUSH=${brush},MOMENTS=${moments};uniform int uKind;uniform vec4 uView;uniform vec2 uScreen;uniform float uDure;in vec2 vOn;in vec3 vColor;flat in vec4 vSelf;flat in vec2 vPart;out vec4 oColor;
void main(){float s=vOn.x,v=vOn.y,l=vSelf.x,w=vSelf.y,own=vSelf.z;if(uKind!=MOMENTS&&(s<=vPart.x||s>vPart.y))discard;
 vec2 p=uView.xy+vec2(gl_FragCoord.x,uScreen.y-gl_FragCoord.y)/uScreen*uView.zw;
 float e=min(s,1.-s)*l/w*2.,round=e<1.?sqrt(max(0.,1.-(1.-e)*(1.-e))):1.,out_=abs(v)/max(round,.001),soft=min(1.,uView.z/uScreen.x*2./w);
 if(uKind==SEEP){ // when the water gets there: later towards the sides, as it has to creep
  if(out_>1.)discard;float t=clamp(vSelf.w+s*uDure+out_*out_*.07,0.,1.);oColor=vec4(1,t,1,1);return;}
 float bristle=noise(vec2(v*w*.9+own*90.,s*l*.05+own*7.)),hair=noise(vec2(v*w*2.3+own*50.,s*l*.09));
 float edge=1.-smoothstep(1.-max(soft,.12)-.16*bristle,1.,out_),a=edge;vec3 c=vColor;
 if(uKind==BRUSH&&w<2.8){a=edge*.92*smoothstep(.66,.36,tooth(p*1.9)*(1.-.25*sin(3.14*s)));}
 else if(uKind==BRUSH){a=edge*mix(1.,smoothstep(.16,.42,hair+.34*(1.-s)),smoothstep(.45,1.,s))*.97;c*=1.+(bristle-.5)*.09;}
 if(uKind==MOMENTS){if(a<.35)discard;float t=clamp((vSelf.w*${(brushing[1]-brushing[0]).toFixed(2)}+${brushing[0].toFixed(2)}-${late.toFixed(2)})/${span.toFixed(2)}*250./255./.64,0.,1.);oColor=vec4(t,t,0,1);return;}
 oColor=vec4(clamp(c,0.,1.)*a,a);}`
const all = shared+`uniform sampler2D uPicture,uNear,uWhen,uWater,uInk,uStrokes,uHeld;uniform vec4 uView;uniform vec3 uInkColor;uniform float uT,uLine,uLines,uOver,uOther;in vec2 vAt;out vec4 oColor;
void main(){vec2 p=uView.xy+vAt*uView.zw,u=p/SIZE,here=vec2(vAt.x,1.-vAt.y);vec3 col=texture(uWater,here).rgb;
 // What lies in the shade, over it when it is dry, so with an edge that runs a little.
 if(uT>${shading[0].toFixed(2)}){float h=tooth(p),when=texture(uWhen,vec2(u.x,1.-u.y)+(vec2(noise(p*.05),noise(p*.05+40.))-.5)*.02).g;
  when=step(.995,when)*9.+when*${(shading[1]-shading[0]).toFixed(2)}+${shading[0].toFixed(2)}+(fbm(p*.05+9.)-.5)*.5;
  float age=uT-when,on=smoothstep(0.,.5,age),lip=on*(1.-smoothstep(.2,.7,age));
  vec3 near=texture(uNear,u+(vec2(noise(p*.2),noise(p*.2+20.))-.5)*.0025).rgb,deep=clamp(near/max(col,.04),.3,1.);
  col*=mix(vec3(1),pow(deep,vec3(.8+(h-.5)*.4+.2*lip)),on*smoothstep(.02,.16,1.-luma(deep)));
  // By day the wash is right, or too light. In another light it may be too dark, too.
  if(uOther>.5)col*=mix(vec3(1),clamp(near/max(col,.04),1.,1.5),on);}
 // The outline lies under the paint, and is gone where that covers it.
 vec4 i=texture(uInk,u);float line=(i.a<.02?0.:i.a*smoothstep(i.r/i.a-.004,i.r/i.a+.004,uLine))*uLines;
 if(uOver<.5)col=mix(col,uInkColor,line);
 vec4 s=texture(uStrokes,here);col=col*(1.-s.a)+s.rgb;if(uOver>.5)col=mix(col,uInkColor,line*(1.-texture(uHeld,here).a));

 oColor=vec4(col,1);}`

/* What is left of the outline: the more there is on top of it, the less one needs it. */
const faded = t => { const s = Math.min(1,Math.max(0,(t-3.3)/2.4)); return 1-.75*s*s*(3-2*s) }

/* Packed by columns, which packs better: how many, then for each kind of number the low halves and the high ones. Two of them are the
   first corner, in so many parts of a pixel, four the way from there to the others, and then come width, moment and how long it takes. */
const columns = 9
function unpack(buffer, fine) {
  const many = new DataView(buffer).getUint32(0,true), bytes = new Uint8Array(buffer,4), list = new Float32Array(many*columns)
  for (let c = 0; c < columns; c++) for (let i = 0, last = 0; i < many; i++) {
    const n = bytes[c*2*many+i]|bytes[(c*2+1)*many+i]<<8, signed = n<<16>>16, from = c < 2 ? 0 : list[i*columns+c%2]
    list[i*columns+c] = c < 6 ? signed/fine[c < 2 ? 0 : 1]+from : c === 6 ? signed/fine[2] : c === 7 ? (last = last+n&65535)/65535 : n*fine[3]/65535
  }
  return list
}

function painter(ink) {
  const canvas = new OffscreenCanvas(2,2), gl = canvas.getContext('webgl2',{antialias:false,preserveDrawingBuffer:true,premultipliedAlpha:false})
  canvas.addEventListener('webglcontextlost',() => stop('was taken away'))
  const program = (vertex, fragment) => {
    const made = gl.createProgram()
    for (const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
      const shader = gl.createShader(type)
      gl.shaderSource(shader,source)
      gl.compileShader(shader)
      gl.attachShader(made,shader)
    }
    gl.linkProgram(made)
    return new Proxy({made},{get:(own,name) => own[name] ??= gl.getUniformLocation(made,name)})
  }
  const programs = {simplify:program(flat,simplify), curve:program(curve,mark), all:program(flat,all), water:program(flat,water), soften:program(flat,soften)}
  function sheet(width, height, source, {coarser = false, lucid = false} = {}) {
    const texture = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D,texture)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,lucid)
    if (source) gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source)
    else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,width,height,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,coarser ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR)
    for (const way of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,way,gl.CLAMP_TO_EDGE)
    if (coarser) gl.generateMipmap(gl.TEXTURE_2D)
    if (source) return {texture}
    const frame = gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER,frame)
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0)
    return {texture,frame,width,height}
  }
  const onto = (to, clear) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER,to?.frame ?? null)
    gl.viewport(0,0,to?.width ?? canvas.width,to?.height ?? canvas.height)
    if (clear) { gl.clearColor(...clear); gl.clear(gl.COLOR_BUFFER_BIT) }
  }
  const give = (own, images) => Object.entries(images).forEach(([name,{texture}],i) => { gl.activeTexture(gl.TEXTURE0+i); gl.bindTexture(gl.TEXTURE_2D,texture); gl.uniform1i(own[name],i) })
  const corner = gl.createVertexArray()
  gl.bindVertexArray(corner)
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,2,0,0,2]),gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)
  const lines = sheet(0,0,ink,{lucid:true})
  let curves = null, own, times, base, glaze, fine, near, when, paint, held, soaked, dry, view, had, hour, leaves, noon, paper, tint
  function draw(which, kind, to, from, till) {
    const {array,buffer,many,longest,first} = curves[which], a = Math.max(0,first(from-longest)), b = till >= 1 ? many : first(till)
    if (b <= a) return
    const set = programs.curve
    gl.useProgram(set.made)
    onto(to)
    give(set,{uPicture:own})
    gl.uniform4f(set.uView,...to === when ? [0,0,W,H] : view)
    gl.uniform2f(set.uScreen,to.width,to.height)
    gl.uniform2f(set.uBetween,from,till)
    gl.uniform1i(set.uKind,kind)
    gl.uniform1f(set.uDure,.22)
    gl.bindVertexArray(array)
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
    gl.vertexAttribPointer(1,4,gl.FLOAT,false,columns*4,a*columns*4)
    gl.vertexAttribPointer(2,3,gl.FLOAT,false,columns*4,a*columns*4+16)
    gl.vertexAttribPointer(3,2,gl.FLOAT,false,columns*4,a*columns*4+28)
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,22,b-a)
  }
  const cover = () => { gl.disable(gl.BLEND); gl.bindVertexArray(corner); gl.drawArrays(gl.TRIANGLES,0,3) }
  function fresh() {
    for (const one of [paint,held,soaked]) if (one) { gl.deleteTexture(one.texture); gl.deleteFramebuffer(one.frame) }
    ;[paint,held,soaked] = [0,1,2].map(() => sheet(canvas.width,canvas.height))
    dry = false
    had = -1
    onto(paint,[0,0,0,0])
  }
  return {
    canvas,
    /* Here is the paint. The lists are the curves of the shade and of the brush, each in the order of their moments. The water is mixed
       for the day: in any other light there has to be a small picture of that as well, to tell what is different. */
    fill({picture, sheets, lists, day}) {
      for (const {made} of Object.values(programs)) if (!gl.getProgramParameter(made,gl.LINK_STATUS)) throw Error(gl.getAttachedShaders(made).map(shader => gl.getShaderInfoLog(shader)).join())
      own = sheet(W,H,picture,{coarser:true})
      ;[times,base,glaze,fine] = sheets.map(one => sheet(0,0,one))
      near = sheet(W,H)
      when = sheet(W>>1,H>>1)
      curves = lists.map(list => {
        const array = gl.createVertexArray(), buffer = gl.createBuffer(), many = list.length/columns
        gl.bindVertexArray(array)
        gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
        gl.bufferData(gl.ARRAY_BUFFER,list,gl.STATIC_DRAW)
        for (const i of [1,2,3]) { gl.enableVertexAttribArray(i); gl.vertexAttribDivisor(i,1) }
        // By when the last of the first so many is done, so that only those on their way are looked at.
        let longest = 0
        for (let i = 0; i < many; i++) longest = Math.max(longest,list[i*columns+8])
        const first = t => { let a = 0, b = many; while (a < b) { const m = a+b>>1; list[m*columns+7] < t ? a = m+1 : b = m } return a }
        return {array,buffer,many,longest,first}
      })
      gl.useProgram(programs.simplify.made)
      onto(near)
      give(programs.simplify,{uPicture:own})
      gl.uniform1f(programs.simplify.uReach,5)
      cover()
      if (day) {
        gl.useProgram(programs.soften.made)
        ;[hour,leaves,noon] = [[own,3],[own,0,1],[sheet(0,0,day),0]].map(([uPicture,lod,leaf = 0]) => {
          const soft = sheet(W>>2,H>>2)
          onto(soft)
          give(programs.soften,{uPicture})
          gl.uniform1f(programs.soften.uLod,lod)
          gl.uniform1f(programs.soften.uLeaf,leaf)
          cover()
          return soft
        })
      }
      onto(when,[1,1,1,1])
      gl.enable(gl.BLEND)
      gl.blendEquation(gl.MIN)
      draw(0,seep,when,-1,9)
      fresh()
    },
    /* Which part of it is seen, in its own measure, and how large. Everything is drawn again from the start. */
    size(width, height, seen, colors) {
      Object.assign(canvas,{width,height})
      // Of the sheet and of the pencil, rounded like those in here.
      ;[paper,tint] = colors.map(color => [1,3,5].map(i => Math.round(parseInt(color.slice(i,i+2),16)/.255)/1000))
      view = seen
      if (curves) fresh()
    },
    /* As it is when so much of the outline is there, 0 to 1, and so many seconds of the painting are over. It never goes back. */
    at(line, t, pencil = faded(t), over = false) {
      const now = Math.max(-1,(t-brushing[0])/(brushing[1]-brushing[0]))
      gl.enable(gl.BLEND)
      if (now > had) {
        gl.blendEquation(gl.FUNC_ADD)
        gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
        draw(1,brush,paint,had,now)
        had = now
      }
      // Once it is dry it stays as it is.
      if (!dry) {
        const far = Math.min(done,Math.max(0,t/soaking)**1.45)
        gl.useProgram(programs.water.made)
        onto(soaked)
        give(programs.water,{uTimes:times,uBase:base,uGlaze:glaze,uFine:fine,uNow:hour ?? base,uDay:noon ?? base,uLeaf:leaves ?? base})
        gl.uniform3f(programs.water.uPaper,...paper)
        gl.uniform1f(programs.water.uOther,+!!hour)
        gl.uniform4f(programs.water.uView,...view)
        gl.uniform1f(programs.water.uT,far*.75/.64)
        cover()
        dry = far >= done
      }
      gl.useProgram(programs.all.made)
      onto(null)
      give(programs.all,{uPicture:own,uNear:near,uWhen:when,uWater:soaked,uInk:lines,uStrokes:paint,uHeld:held})
      gl.uniform4f(programs.all.uView,...view)
      gl.uniform1f(programs.all.uT,t)
      gl.uniform1f(programs.all.uLine,line)
      gl.uniform1f(programs.all.uLines,pencil)
      gl.uniform1f(programs.all.uOver,+over)
      gl.uniform1f(programs.all.uOther,+!!hour)
      gl.uniform3f(programs.all.uInkColor,...tint)
      cover()
    },
    /* Keeps in mind which lines are painted over by now. */
    hold() {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,paint.frame)
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,held.frame)
      gl.blitFramebuffer(0,0,canvas.width,canvas.height,0,0,canvas.width,canvas.height,gl.COLOR_BUFFER_BIT,gl.NEAREST)
    },
    /* Instead of its color, when the last stroke got to each spot. */
    when() {
      const all = sheet(canvas.width,canvas.height)
      onto(all,[0,0,0,1])
      gl.disable(gl.BLEND)
      draw(1,moments,all,-1,9)
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,all.frame)
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,null)
      gl.blitFramebuffer(0,0,canvas.width,canvas.height,0,0,canvas.width,canvas.height,gl.COLOR_BUFFER_BIT,gl.NEAREST)
    }
  }
}

/* The live pencil itself draws the outline: as it is when so much of it is there, 0 to 1, which never goes back, and
   `all` of it at once with the moment of each bit as its color. */
function outlined(code, rows, color = '#000') {
  const drafts = []
  const list = rows.trim().split('\n').map(row => row.split(',').map(Number)), draft = () => { const one = new OffscreenCanvas(W*2,H*2); drafts.push(one); return one.getContext('2d') }
  const begin = (on, color) => new Function('i','p','r','colors',`let onmessage;${code};ink=i;paper=p;rows=r;lay({width:${W},height:${H},sharp:2,x:0,y:0,scale:1,colors});return {strokes,draw,to:much=>{shown=much;step(1)}}`)(on,draft(),list,['#fff',color])
  const on = draft(), {strokes, draw} = begin(on,color), lines = strokes.filter(stroke => !stroke.brush), last = Math.max(...lines.map(({till}) => till)), steps = 8
  for (const stroke of lines) for (let i = 1; i <= steps; i++) {
    on.strokeStyle = `rgb(${(stroke.from+(stroke.till-stroke.from)*i/steps)/last*255|0},0,0)`
    draw(stroke,stroke.long*i/steps)
  }
  const sheet = draft(), pencil = begin(sheet,color)
  // They are large, and a phone has little room for them. So they go as soon as nobody needs them.
  return {all:on.canvas, upTo(line) { pencil.to(line*last); return sheet.canvas }, clear() { for (const one of drafts.splice(0)) one.width = one.height = 0 }}
}

/* Paints a picture of nothing, which nobody looks at. Every shader has to be built before it can be used, and who draws with
   one that is not has to wait, in Safari for seconds. So somebody else does that first, and after that it is quick for everybody. */
function practise() {
  const work = painter(new ImageData(8,8)), dot = new ImageData(8,8), stroke = new Float32Array(columns)
  work.size(8,8,[0,0,8,8],['#fff','#000'])
  work.fill({picture:dot, sheets:[dot,dot,dot,dot], lists:[stroke,stroke], day:dot})
  work.at(1,brushing[1])
  work.hold()
  work.when()
  new OffscreenCanvas(8,8).getContext('2d').drawImage(work.canvas,0,0)
  postMessage('practised')
}

// How far the painting is when the page may have it, in its own seconds, and what it makes do with as long as there is no page.
const hand = 4.25, enough = 3.85
let size = null, on = null, work = null, outline = null, made = null, told = 0, asked = false, line = 0, t = 0, last = 0, since = 0, practised = false, over = false
const seen = () => { const {width, height, scale, x, y} = size; return [-x/scale,-y/scale,width/scale,height/scale] }
/* Whoever cannot have the painting, or only too late, has it coloured in from here on by the one who draws the other ones. */
function stop(why) {
  if (over) return
  over = true
  if (why) console.warn('painting',why)
  postMessage({line})
}
onunhandledrejection = ({reason}) => stop(reason)

function turn(now) {
  if (over) return
  const dt = Math.min(.05,(now-last)/1000), much = Math.min(1,told/.46)
  last = now
  if (line < 1) line = Math.min(1,line+Math.min(1.15,Math.max(told > .46 ? .5 : .1,(Math.max(line,much)-line)*6))*dt)
  if (!work) {
    // The page is there, and the paint is not.
    if (asked && line >= 1 && !made) return stop()
    if (practised && made) try {
      work = painter(outline.all)
      fit()
      work.fill(made)
      for (const one of [made.picture,...made.sheets,made.day]) one?.close()
    } catch (why) { return stop(why) }
  }
  // The water may start while the last corners are still being drawn. Without a page to go on with it takes its time.
  else if (line > .86) t += dt*(asked ? 1 : Math.min(1,Math.max(t < enough ? .12 : 0,(enough+.4-t)*1.1/Math.max(.6,(now-since)/1000*(1/Math.max(told,.1)-1)))))
  if (t) {
    outline.clear()
    work.at(line,t)
    on.drawImage(work.canvas,0,0)
  } else {
    const {sharp, scale, x, y, colors} = size
    on.fillStyle = colors[0]
    on.fillRect(0,0,on.canvas.width,on.canvas.height)
    on.drawImage(outline.upTo(line),x*sharp,y*sharp,W*scale*sharp,H*scale*sharp)
  }
  if (!asked || t < hand || line < 1) return requestAnimationFrame(turn)
  // As it is, as it will be with its last stroke, with and without the outline, and when each of those strokes comes.
  const own = new OffscreenCanvas(on.canvas.width,on.canvas.height), copy = own.getContext('2d'), take = () => { copy.drawImage(work.canvas,0,0); return own.transferToImageBitmap() }
  work.hold()
  work.at(1,t,0)
  const before = take()
  work.at(1,30,0)
  const bare = take()
  work.at(1,30,faded(t),true)
  const full = take()
  work.when()
  const when = take()
  over = true
  postMessage({painting:{full,bare,now:before,when,at:(t-late)/span,pace:span,ink:size.colors[1]}},[full,bare,before,when])
}

function fit() {
  Object.assign(on.canvas,{width:size.width*size.sharp,height:size.height*size.sharp})
  work?.size(on.canvas.width,on.canvas.height,seen(),size.colors)
}
onmessage = async ({data}) => {
  if (data.practise) return practise()
  if (data.told) told = Math.max(told,data.told)
  if (data.asked) asked = true
  if (data.size) { size = data.size; if (outline) fit() }
  if (data.canvas) {
    since = performance.now()
    on = data.canvas.getContext('2d')
    const other = new Worker(self.location.href,{type:'module',name:self.name}), ready = () => { practised = true; other.terminate() }
    other.onmessage = other.onerror = ready
    other.postMessage({practise:true})
    outline = outlined(await data.pencil.text(),await data.outline.text(),size.colors[1])
    fit()
    last = performance.now()
    // The page leaves its blank sheet where it is: this one covers it, and without it what lies below would show for a moment.
    turn(last)
  }
  if (!data.paint) return
  const [picture,shade,strokes,...rest] = data.paint, image = blob => createImageBitmap(blob,{premultiplyAlpha:'none',colorSpaceConversion:'none'})
  // Five of them, if it is not day.
  const [times,base,glaze,fine,day] = await Promise.all(rest.map(image))
  const all = {picture:await image(picture), sheets:[times,base,glaze,fine], day, lists:[unpack(await shade.arrayBuffer(),[1,1,2,2048]),unpack(await strokes.arrayBuffer(),[4,4,8,256])]}
  made = all
}
