// Prints the saves of three players who have ridden in Paris on the first evening, for the page
// tests: a rail in the first round, the jump-off ridden, and clear with the jump-off still to come.
// The game reads them like any other save, so they are checked here by its own rules first.
import {readFileSync} from 'node:fs'
import {firstNight,jumpOffOf} from '../web/interface/first-class'
import {Run} from '../web/run'
import {empty} from '../web/sim'
import {checked,fresh} from '../web/vault'
const c=firstNight(),wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const save=(course:typeof c,score:number)=>{
 // The strides and the fences do not matter to the menu, only the result written under them.
 const run=new Run(wasm,course,0,0);for(let i=0;i<240;i++)run.step(empty())
 const d={...fresh(),rides:[{...run.finish(6),events:[],result:{status:1,score,time:50}}],best:{'walkon-0-0':60}}
 checked(structuredClone(d));return d
}
process.stdout.write(JSON.stringify({rail:save(c,4),after:save(jumpOffOf(c),0),clear:save(c,0)}))
