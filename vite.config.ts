// The second core (web/view/second.ts) is a module, as the page is.
import {defineConfig,type Plugin} from 'vite'
import {fasterThree} from './tools/three/patch'
import {brokenNumbers} from './tools/three/numbers'
// With these two the page may share memory between its threads, and the engine works on several cores.
const headers={'Cross-Origin-Opener-Policy':'same-origin','Cross-Origin-Embedder-Policy':'require-corp'}
// web/app/early.ts runs before the game itself, so it is a script of its own in the page, and the first.
const early:Plugin={name:'early',transformIndexHtml:{order:'post',handler(html,{bundle}){
 const c=bundle&&Object.values(bundle).find(c=>c.type==='chunk'&&c.isEntry&&c.name==='early')
 return c?html.replace('<script type="module"',`<script type="module" crossorigin src="./${c.fileName}"></script><script type="module"`):html
}}}
// Strip Node/tsx-only static arena imports from web/arena/places.ts in Vite dev & production builds so
// all 33 venues stay code-split into per-venue dynamic import() chunks with zero top-level await.
const lazyPlaces=():Plugin=>({
 name:'lazy-places',
 enforce:'pre',
 transform(code,id){
  if(!id.replaceAll('\\','/').endsWith('/web/arena/places.ts'))return
  return {code:code.replace(/\/\* @node-static-start \*\/[\s\S]*?\/\* @node-static-end \*\//g,''),map:null}
 }
})
const venueFiles=new Set(['aachen','alula','athens','barcelona','bercy','calgary','cascais','chantilly','shaqab','dublin','falsterbo','palexpo','hamburg','hickstead','labaule','london','mexico','miami','monaco','newyork','paris','rio','rome','rotterdam','shanghai','stgallen','stockholm','sydney','tokyo','tropez','vejer','versailles','wellington'])
// Keep manualChunks strictly to pure leaf/root groups with zero outward app dependencies so Rollup
// never folds shared modules (like content/text or vite/preload-helper) into lazy venue/feature chunks,
// and never pulls Three.js (shapes.ts) into early.ts's engine-core chunk.
function manualChunks(id:string){
 const p=id.replaceAll('\\','/')
 if(p.includes('vite/preload-helper')||p.endsWith('/content/text/index.ts'))return 'boot-core'
 if(p.includes('/node_modules/three/'))return 'three'
 if(p.endsWith('/content/text/de.ts'))return 'locale-de'
 if(/\/web\/engine\/(engine|kept|wasm-pool|packs|megapack)\.ts$/.test(p)||/\/web\/(riding-core|physics\/module)\.ts$/.test(p))return 'engine-core'
 return undefined
}
function chunkFileNames(chunk:{facadeModuleId:string|null}){
 const m=chunk.facadeModuleId?.replaceAll('\\','/')
 if(m){
  const vm=/\/web\/arena\/(?:real\/)?([a-z]+)\.ts$/.exec(m)
  if(vm&&venueFiles.has(vm[1]))return `assets/venue-${vm[1]}-[hash].js`
  if(m.endsWith('/web/speed/feature.ts'))return 'assets/speed-bench-[hash].js'
  if(m.endsWith('/web/four/feature.ts'))return 'assets/four-[hash].js'
 }
 return 'assets/[name]-[hash].js'
}
export default defineConfig({
 plugins:[lazyPlaces(),early,fasterThree(),brokenNumbers()],
 build:{
  chunkSizeWarningLimit:1200,
  rollupOptions:{
   input:{index:'index.html',early:'web/app/early.ts'},
   output:{manualChunks,chunkFileNames}
  }
 },
 worker:{format:'es',plugins:()=>[lazyPlaces(),fasterThree(),brokenNumbers()]},
 server:{headers},
 preview:{headers}
})
