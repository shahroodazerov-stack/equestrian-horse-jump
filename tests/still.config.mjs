// A build of the whole game with tests/still-view.ts in place of the 3D scene,
// for the browser tests that ask about pages, rules and files, not pictures.
//   TARGET=/tmp/still node_modules/.bin/vite build --config tests/still.config.mjs
//   GAME=/tmp/still node tools/pack.mjs
//   node_modules/.bin/vite preview --outDir /tmp/still --port 4173
import {dirname,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('..',import.meta.url)),outDir=process.env.TARGET
if(!outDir)throw Error('Set TARGET to a folder outside dist')
// Only these two: web/show has a scene.ts as well, and that one stays.
const stands=/\/web\/(scene|stable-set)(\.ts)?$/
export default {root,base:'./',worker:{format:'es'},build:{outDir,emptyOutDir:true,chunkSizeWarningLimit:9999},plugins:[{name:'still',enforce:'pre',resolveId:(id,from)=>id.startsWith('.')&&from&&stands.test(resolve(dirname(from),id))?root+'tests/still-view.ts':undefined}]}
