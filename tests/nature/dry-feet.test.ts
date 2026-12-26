// Nobody of the public stands in water. The countryside is built as the game builds it, and everybody who is handed to the crowd
// is asked: river, stream, pond, and on the beach the sand that the last sheet of a wave still reaches.
import assert from 'node:assert/strict'
import * as T from 'three'
import {backlot} from '../rig-canvas'
import {trails,inWater} from '../../content/country'
import {loadSkies} from '../../web/sky-atlas'
await Promise.all([backlot(),loadSkies()])
const {venue}=await import('../../web/venue'),{roster}=await import('../../web/crowd'),{relief}=await import('../../web/wild-relief'),{soaked}=await import('../../web/nature/ashore')
// The falls of Montana and Rio need pictures that only the browser has: their people are asked by landmarks.test.ts.
const lands=process.env.LAND?[process.env.LAND]:['shore','heather','autumn','bluegrass']
for(const c of trails)if(lands.includes(c.land!)){
 type Person=(typeof roster)[number]
 const all:Person[]=[],own=Array.prototype.splice as (this:Person[],a:number,b?:number)=>Person[]
 roster.splice=function(this:Person[],a:number,b=Infinity){const l=own.call(this,a,b);all.push(...l);return l} as typeof roster.splice
 venue(new T.Scene(),c,false,true)
 const r=relief(c)!,wet=all.filter(p=>inWater(c,p.x,-p.z)||soaked(r,p.x,-p.z))
 assert.ok(all.length>100,`${c.land}: only ${all.length} people`)
 assert.equal(wet.length,0,`${c.land}: ${wet.length} stand in the water, one at ${wet[0]?.x.toFixed(0)}, ${wet[0]?.z.toFixed(0)}`)
 for(const p of all)assert.ok(Math.abs(p.y-r.height(p.x,-p.z))<.12,`${c.land}: feet off the ground at ${p.x.toFixed(0)}, ${p.z.toFixed(0)}`)
 console.log(`${c.land}: ${all.length} people, all with dry feet`)
}
process.exit(0)
