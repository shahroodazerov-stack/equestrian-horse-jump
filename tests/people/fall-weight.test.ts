// The same for a body with weight: engine/fall/person.h, web/people/ride-fall-weight.ts. A blow is a real one here, so a
// hand or a foot may stop dead at it, for as long as he rolls.
import {readFileSync} from 'node:fs'
import {Engine,setEngine} from '../../web/engine/engine'
import {falls} from './fall-kit'
setEngine(new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm'))))
console.log(await falls(34,[0,1,2],t=>t>.45&&t<2?75:25))
// From riding 37 on he may have had his own weight before he lost his hold, and then he goes on from there.
console.log(await falls(37,[0,1],t=>t>.40&&t<2?75:25,36))
