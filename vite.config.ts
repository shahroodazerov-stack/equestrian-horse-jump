// The second core (web/view/second.ts) is a module, as the page is.
import {defineConfig} from 'vite'
import {fasterThree} from './tools/three/patch'
export default defineConfig({worker:{format:'es',plugins:()=>[fasterThree()]},plugins:[fasterThree()]})
