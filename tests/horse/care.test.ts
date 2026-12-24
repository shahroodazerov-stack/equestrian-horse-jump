// What was done for him in the yard goes with his body into the ring, and a horse without a
// yard looks as horses always did.
import assert from 'node:assert/strict'
import {careFrom,careOf,usual} from '../../web/horse/care'
import {buildOf} from '../../web/horse/build'
import {recordOf} from '../../content/horse'

const life=(shine:number,dirt:number)=>({body:{shine,dirt,shod:0}}),of=(shine:number,dirt:number)=>careFrom({id:5,life:life(shine,dirt)})
const kept=of(68,4),plain=of(54,12),left=of(46,42)
assert(kept.bloom>.7&&kept.dust===0&&kept.oil>.8&&kept.straws===0,'nobody sees that he was groomed')
assert(Math.abs(plain.bloom)<.1&&plain.dust===0)
assert(left.bloom<-.5&&left.dust>.8&&left.oil<-.8&&left.straws>1,'nobody sees that he was not')
let last=left;for(let i=1;i<=20;i++){const c=of(46+i*1.1,42-2*i);assert(c.bloom>=last.bloom&&c.dust<=last.dust&&c.oil>=last.oil);last=c}
assert.equal(careFrom({id:1}),usual);assert.equal(careFrom({id:1,life:{body:{shine:'x',dirt:NaN}}}).dust,0);assert.equal(careOf(undefined),usual)
const r=recordOf({id:5,name:'Ada',look:2,sex:0,age:8});assert.equal(careOf(buildOf(r)),usual)
assert.deepEqual(careOf(buildOf({...r,life:life(68,4)} as unknown as typeof r)),kept)
console.log('care ok')
