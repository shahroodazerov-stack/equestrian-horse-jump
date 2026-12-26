// Windows takes half a minute for the whole of the coat's shader (tools/windows/shaders.mjs). So what a ride can never bring
// stands in none of it, and that is settled before the ride; and no noise is written out where the table has a place for it.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {clean,soiling} from '../../web/horse/soil'
import {everWet,conditionsOf} from '../../web/light/conditions'
import type {Course} from '../../content/courses'

const course=(more:object)=>({name:'',mode:0,jumps:[],len:400,...more}) as unknown as Course,ride=(c?:Course)=>{const d=clean();soiling(c,d);return d.ride}
const dry={seed:1,hour:12,cloud:0,rain:0,wet:0,mist:0,wind:[0,0]},sand={site:5,mount:0,sand:true},turf={site:0,mount:0,sand:false}
assert.equal(ride(),undefined,'at home nobody throws dirt, and it can rain')
assert.deepEqual(ride(course({circuit:sand,conditions:dry})),{soil:true,grass:false,rain:false})
assert.deepEqual(ride(course({circuit:turf,conditions:dry})),{soil:true,grass:true,rain:false})
assert.equal(ride(course({mode:1,conditions:dry}))!.soil,false)
assert.equal(ride(course({mode:2,land:'alps',conditions:dry}))!.grass,true)
// It rains from the start, it is wet from the night, or the rain comes on the way: he can get wet in all three.
for(const w of [{...dry,rain:.5},{...dry,wet:.3},{...dry,change:{from:2,to:9,rain:.6,cloud:1}}]){const c=course({circuit:turf,conditions:w});assert.equal(everWet(conditionsOf(c)),true);assert.equal(ride(c)!.rain,true)}

const text=readFileSync(new URL('../../web/hide.ts',import.meta.url),'utf8').replace(/\/\/.*/g,''),calls=text.match(/\bcloud3\(/g)!.length
assert.ok(calls<=14,`${calls} calls of cloud3 in web/hide.ts, one for the function itself: a new noise goes into ask_`)
const asked=[...text.matchAll(/\bask_\[(\d+)\]/g)].map(m=>+m[1]),told=[...text.matchAll(/\btold_\[(\d+)\]/g)].map(m=>+m[1]),room=+/float told_\[(\d+)\]/.exec(text)![1]
assert.ok(told.every(n=>n<=room&&(n===room||n>=24&&n<=27||asked.includes(n))),'a noise is read that nobody asked for')
console.log(`the coat: ${calls-1} calls of the noise, a table of ${room}, and only what the ride can bring`)
