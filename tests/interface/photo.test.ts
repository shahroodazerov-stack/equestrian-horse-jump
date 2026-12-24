// The dials of the camera: whole stops, no further than their ends, and from the
// eye to a distance one begins where the picture is sharp now.
import assert from 'node:assert/strict'
import {byHand,marks,nearest,order,read,starts,turned} from '../../web/interface/photo-dials'
for(const k of order){
 const all=marks[k];assert.ok(all.includes(starts[k]),k+' starts between two marks')
 for(let i=1;i<all.length;i++)assert.ok(all[i]>all[i-1],k+' runs backwards')
 assert.equal(turned(k,all[0],-1),all[0]);assert.equal(turned(k,all.at(-1)!,1),all.at(-1));assert.equal(turned(k,all[0],1),all[1])
 const said=all.map(v=>read(k,v));assert.equal(new Set(said).size,said.length,k+' says the same twice');assert.ok(said.every(t=>t&&!/NaN|undefined|—/.test(t)))
}
assert.equal(read('lens',85),'85 mm');assert.equal(read('stop',2.8),'f/2.8');assert.equal(read('focus',0),'Eye');assert.equal(read('light',-1/3),'−0.3')
for(const m of [.7,2.4,9,20]){const near=byHand(m,0);assert.ok(Math.abs(near-m)<=.06*m,`${m} m became ${near}`);assert.ok(byHand(m,1)>near);assert.ok(byHand(m,-1)<near||near===marks.focus[1])}
assert.equal(byHand(900,3),marks.focus.at(-1));assert.equal(nearest('lens',84),7)
console.log('The dials of the camera')
