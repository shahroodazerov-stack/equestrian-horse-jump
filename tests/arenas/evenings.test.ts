// By day, in the evening and under the lamps a ring is not made of the same things: lamps are lit on a far shore, awnings are down, other people sit there.
// Whatever a place adds for the last class of the day has to come up as well. New York once did not.
import assert from 'node:assert/strict'
import * as T from 'three'
import {backlot} from '../rig-canvas'
import {coursesAt,hours,stops,visit} from '../../content/circuit'
import {loadSkies} from '../../web/sky-atlas'
await Promise.all([backlot(),loadSkies()])
const {venue}=await import('../../web/venue'),only=process.argv[2]?.split(',').map(Number)??[21,22,23]
let n=0
for(const site of only){
 for(const hour of hours(site)){if(hour==='day')continue
  assert.doesNotThrow(()=>venue(new T.Scene(),visit(coursesAt(site)[0],site,0,stops[site].sand,hour),true,false),`${stops[site].name} does not open: ${hour}`);n++}
}
console.log(`${n} classes after the day's last open`)
