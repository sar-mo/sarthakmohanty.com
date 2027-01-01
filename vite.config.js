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
    // The page says from the start what is going to be asked for, or one thing would only be sent for once
    // another is there. Nobody gets both of those who draw, see renderer.js. What is needed later waits
    // for what is needed first to arrive: on a slow connection it would only take up its room.
    name:'all-ahead',
    apply:'build',
    transformIndexHtml:{order:'post',handler(_, {bundle}) {
      const pieces = Object.values(bundle), fileOf = name => pieces.find(piece => piece.name === name).fileName
      const all = (known, ...names) => {
        const files = new Set(), add = file => { if (known.includes(file) || files.has(file) || !bundle[file]) return; files.add(file); bundle[file].imports.forEach(add) }
        for (const name of names) add(fileOf(name))
        return [...files]
      }
      const start = all([],'index'), main = all(start,'main'), known = [...start,...main], own = ['webgl','webgpu'].map(name => all(known,name))
      const second = all(known,'second'), wild = all([...known,...second],'wildlife'), list = files => JSON.stringify(files.map(file => '/'+file))
      return [
        ...main.map(file => ({tag:'link',attrs:{rel:'modulepreload',crossorigin:true,href:`/${file}`},injectTo:'head'})),
        {tag:'script',children:`{const ahead=files=>files.map(href=>{const link=Object.assign(document.createElement('link'),{rel:'modulepreload',crossOrigin:'',href});document.head.append(link);return link})
ahead(navigator.gpu&&(!/^Apple/.test(navigator.vendor)||parseFloat(/Version\\/([\\d.]+)/.exec(navigator.userAgent)?.[1])>=27.3)?${list(own[1])}:${list(own[0])})
document.querySelector('[href="/${main[0]}"]').onload=()=>ahead(${list(second)})[0].onload=()=>ahead(${list(wild)})}`,injectTo:'head'}
      ]
    }}
  }]
}))
