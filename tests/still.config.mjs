// A build of the whole game with tests/still-view.ts in place of the 3D scene,
// for the browser tests that ask about pages, rules and files, not pictures.
//   TARGET=/tmp/still node_modules/.bin/vite build --config tests/still.config.mjs
//   GAME=/tmp/still node tools/pack.mjs
//   node_modules/.bin/vite preview --outDir /tmp/still --port 4173
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('..',import.meta.url)),outDir=process.env.TARGET
if(!outDir)throw Error('Set TARGET to a folder outside dist')
export default {root,base:'./',build:{outDir,emptyOutDir:true,chunkSizeWarningLimit:9999},plugins:[{name:'still',enforce:'pre',resolveId:(id,from)=>/\/(scene|stable-set)(\.ts)?$/.test(id)&&from?.includes('/web/')?root+'tests/still-view.ts':undefined}]}
