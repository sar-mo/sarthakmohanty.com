/* The site, served to the tests: from source, or built the way visitors get it. */
import { build, createServer, preview } from 'vite'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..',import.meta.url))
const address = server => server.resolvedUrls.local[0].replace(/\/$/,'')

export async function source() {
  const server = await createServer({root,logLevel:'error',server:{port:0,hmr:false,watch:null}})
  await server.listen()
  return {origin:address(server), close:() => server.close()}
}
export async function built() {
  const outDir = fileURLToPath(new URL('../node_modules/.tests',import.meta.url))
  await build({root,logLevel:'error',build:{outDir,emptyOutDir:true}})
  const server = await preview({root,logLevel:'error',build:{outDir},preview:{port:0}})
  return {origin:address(server), close:() => server.close()}
}
