// The second core (web/view/second.ts) is a module, as the page is.
import {defineConfig} from 'vite'
import {brokenNumbers} from './tools/three/numbers'
// With these two the page may share memory between its threads, and the engine works on several cores.
const headers={'Cross-Origin-Opener-Policy':'same-origin','Cross-Origin-Embedder-Policy':'require-corp'}
export default defineConfig({plugins:[brokenNumbers()],worker:{format:'es',plugins:()=>[brokenNumbers()]},server:{headers},preview:{headers}})
