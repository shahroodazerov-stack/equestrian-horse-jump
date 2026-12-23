// Which preset the setting means, on a graphics card and without one.
import assert from 'node:assert/strict'
import {presetFor,presetOf,presets,sharpness} from '../../web/view/presets'
const card=[0,1,2,3].map(q=>presetOf(q,false).name),none=[0,1,2,3].map(q=>presetOf(q,true).name)
assert.deepEqual(card,['cinematic','performance','balanced','cinematic'],'Auto gives a card the full picture')
assert.deepEqual(none,['performance','performance','balanced','cinematic'],'Auto draws the least without one')
// What the venue builders are told is what they were told before the table.
for(const software of [false,true])for(const q of [0,1,2,3]){
 const p=presetOf(q,software);assert.equal(p.low,q===1||q===0&&software);assert.equal(p.rich,q===3||q!==1&&!software)
 assert.equal(presetOf(q,software),p,'the same row each time, or every ride would build its venue again')
}
assert.equal(presetFor(true),presets.performance);assert.equal(presetFor(false),presets.cinematic)
assert.deepEqual([1,1.4,2].map(r=>sharpness(presets.cinematic,r)),[1.17,1.4,1.6]);assert.equal(sharpness(presets.balanced,2),.96)
const {performance:a,balanced:b,cinematic:c}=presets
assert(a.scale[0]<b.scale[0]&&b.scale[1]<c.scale[0]&&b.nearShade<3072&&b.farShade<c.farShade&&b.plants<c.plants&&b.brief<c.brief,'Balanced is a step of its own')
// The passes of the lens and the largest pictures follow the same order.
assert(b.pictures<4096&&a.pictures<b.pictures&&c.pictures===0);assert.deepEqual(c.passes,{samples:4,arcs:3,steps:6,blur:44,beams:26},'Cinematic keeps every sample')
for(const k of ['samples','arcs','steps','blur','beams'] as const)assert(b.passes[k]<c.passes[k],'Balanced looks less often: '+k)
console.log('presets: ok')
