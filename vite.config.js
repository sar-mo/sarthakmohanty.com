import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'
import { defineConfig } from 'vite'

// Three comes as a few large files, and with them everybody would get both of its renderers. Out of
// the small ones it is made from, each visitor only gets what they need.
const three = file => fileURLToPath(new URL(`./node_modules/three/src/${file}.js`,import.meta.url))
const pieces = [['three','Three'],['three/webgpu','Three.WebGPU'],['three/tsl','Three.TSL']]

export default defineConfig(({command}) => ({
  resolve:{alias:command === 'build' ? pieces.map(([name,file]) => ({find:new RegExp(`^${name}$`),replacement:three(file)})) : []},
  plugins:[{
    // Some hosts serve binary models uncompressed. Keep the original public URL
    // for older browsers and emit a content-hashed, lossless copy for the rest.
    name:'packed-robot',
    resolveId(id) { if (id === 'virtual:robot') return '\0robot' },
    load(id) {
      if (id !== '\0robot') return
      if (this.meta.watchMode) return 'export default null'
      const source = gzipSync(readFileSync(new URL('./public/robot.glb',import.meta.url)),{level:9})
      const ref = this.emitFile({type:'asset',name:'robot.bin',source})
      return `export default import.meta.ROLLUP_FILE_URL_${ref}`
    }
  },{
    // What three does itself when it puts its large files together: shaders go without their comments.
    name:'bare-shaders',
    apply:'build',
    transform(code, id) {
      if (!id.includes('/three/src/renderers/shaders/')) return
      return {map:null,code:code.replace(/\/\* glsl \*\/`(.*?)`/gs,(_, text) => JSON.stringify(text.trim().replace(/[ \t]*\/\/.*\n/g,'').replace(/[ \t]*\/\*[\s\S]*?\*\//g,'').replace(/\n{2,}/g,'\n')))}
    }
  },{
    // The page says from the start what start.js is going to ask for.
    name:'main-ahead',
    apply:'build',
    transformIndexHtml:{order:'post',handler(_, {bundle}) {
      const files = new Set(), add = file => { if (files.has(file) || !bundle[file]) return; files.add(file); bundle[file].imports.forEach(add) }
      add(Object.values(bundle).find(({name}) => name === 'main').fileName)
      return [...files].map(file => ({tag:'link',attrs:{rel:'modulepreload',crossorigin:true,href:`/${file}`},injectTo:'head'}))
    }}
  }]
}))
