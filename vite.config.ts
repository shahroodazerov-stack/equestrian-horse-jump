// The second core (web/view/second.ts) is a module, as the page is.
import {defineConfig} from 'vite'
import {fasterThree} from './tools/three/patch'
import {brokenNumbers} from './tools/three/numbers'
// With these two the page may share memory between its threads, and the engine works on several cores.
const headers={'Cross-Origin-Opener-Policy':'same-origin','Cross-Origin-Embedder-Policy':'require-corp'}
// web/app/early.ts runs before the game itself, so it is a script of its own in the page, and the first.
const early={name:'early',transformIndexHtml:{order:'post',handler(html,{bundle}){
 const c=bundle&&Object.values(bundle).find(c=>c.type==='chunk'&&c.isEntry&&c.name==='early')
 return c?html.replace('<script type="module"',`<script type="module" crossorigin src="./${c.fileName}"></script><script type="module"`):html
}}}
export default defineConfig({plugins:[early,fasterThree(),brokenNumbers()],build:{rollupOptions:{input:{index:'index.html',early:'web/app/early.ts'}}},worker:{format:'es',plugins:()=>[fasterThree(),brokenNumbers()]},server:{headers},preview:{headers}})
