// A season leads from land to land, and only the last few horizons are kept. Whoever comes back to
// the first land has to find its mountains again.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const asked:string[]=[],g=globalThis as any
g.Image=class{src='';naturalWidth=4096;naturalHeight=1024;async decode(){asked.push(this.src)}}
g.fetch=async(url:string)=>({json:async()=>JSON.parse(readFileSync('public/'+url.slice(2),'utf8'))})
const {horizonReady,loadHorizon}=await import('../../web/land')
const tour=['flathead','gericino','atholl','asama']
assert(!horizonReady(tour[0]),'before the journey nothing is there')
for(const name of tour){await loadHorizon(name);assert(horizonReady(name),name+' has its hills on arrival')}
assert(!horizonReady(tour[0]),'three lands later the first one has been given up')
const before=asked.length;await loadHorizon(tour[0])
assert(horizonReady(tour[0])&&asked.length===before+2,'and is fetched again on the way back')
await loadHorizon('nowhere');assert(horizonReady('nowhere'),'a place without a survey keeps nobody waiting')
console.log('Hills of '+tour.join(', ')+' and back again.')
