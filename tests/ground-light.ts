import assert from 'node:assert/strict'
import {floorFill} from '../web/ground-light'
const samples=new Set()
for(const i of [0,1,2,3,4,6,9]){
 const late=[2,4,9].includes(i)
 const sand=floorFill(i,true,late),grass=floorFill(i,false,late)
 assert.ok(sand.r>sand.g&&sand.g>sand.b&&grass.g>grass.r&&grass.r>grass.b)
 assert.ok(sand.r>grass.r&&sand.b>grass.b)
 samples.add(sand.getHex())
}
assert.equal(samples.size,7)
