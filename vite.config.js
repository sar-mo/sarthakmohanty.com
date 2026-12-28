import { readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { defineConfig } from 'vite'

// Some hosts serve binary models uncompressed. Keep the original public URL
// for older browsers and emit a content-hashed, lossless copy for the rest.
export default defineConfig({
  plugins:[{
    name:'packed-robot',
    resolveId(id) { if (id === 'virtual:robot') return '\0robot' },
    load(id) {
      if (id !== '\0robot') return
      if (this.meta.watchMode) return 'export default null'
      const source = gzipSync(readFileSync(new URL('./public/robot.glb',import.meta.url)),{level:9})
      const ref = this.emitFile({type:'asset',name:'robot.bin',source})
      return `export default import.meta.ROLLUP_FILE_URL_${ref}`
    }
  }]
})
