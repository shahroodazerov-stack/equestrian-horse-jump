// The quarter of a second in which the game measures an unknown card: it ends in time, gives numbers that can be
// right, and gives none where nothing is really drawn. Here the processor draws, and that is very slow.
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {start} from '../../tools/shoot/host.mjs'
const {outputFiles:[f]}=await build({entryPoints:['web/view/probe.ts'],bundle:true,write:false,format:'iife',globalName:'P'})
const browser=await start()
try{
 const page=await browser.newPage();await page.goto('about:blank');await page.addScriptTag({content:f.text})
 const once=()=>page.evaluate(()=>{const from=performance.now();const speed=P.probe();return {speed,ms:performance.now()-from}})
 const a=await once();console.log(a)
 assert(a.speed,'a speed');assert(a.speed.sums>1e-4&&a.speed.sums<2,'the processor is no card');assert(a.speed.memory>.01&&a.speed.memory<200)
 assert(a.ms<4000,'also on the slowest it is over soon')
 await page.evaluate(()=>{WebGL2RenderingContext.prototype.drawArrays=()=>{}})
 assert.equal((await once()).speed,undefined,'a card that draws nothing')
}finally{await browser.close()}
console.log('probe: ok')
