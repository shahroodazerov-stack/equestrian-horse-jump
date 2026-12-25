// The course of the first evening may get a new drawing and a new name. Who rode it under an old one
// has had this evening: his jump-off is still open, London still waits, and he is not asked to Paris again.
import {strict as assert} from 'node:assert'
import {firstNight,isFirstNight,neverAtShow,ofNight} from '../../web/interface/first-class'
const names=['masters5h120','gp5sh120','night105h120','night105jh120',firstNight().id]
for(const id of names){
 const old={...firstNight(),id};assert.ok(isFirstNight(old),id);assert.ok(ofNight(id+'-a44-1'),id)
 assert.ok(neverAtShow({rides:[{c:old}] as never,best:{[id+'-a44-1']:62}}),'London still waits after '+id)
}
assert.ok(!ofNight('masters105h150-a44-1'))
console.log('The first evening is known by its',names.length,'names')
