// Whoever rides beside you waits for the start with you. The leaf of the gate stands open into the ring there, and
// the guest never stands behind it, seen from the lens at your back.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {neutral} from '../../content/horse'
import {entryOf} from '../../web/arena/entry'
import {clockCourse,places} from '../../web/interface/clock'
import {coreFile,newest} from '../../web/riding-core'
import {Run} from '../../web/run'
import {beside} from '../../web/view/beside'
const version=newest(0),wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(version)));let other=0
// The hall Paris rode in before is the one whose gate opens on the right.
const all=[...places.map(p=>p.site),5]
for(const site of all){
 const c=clockCourse(0,site),{s}=new Run(wasm,c,0,0,0,0,undefined,{version,mount:neutral}),{by}=beside()(c,s,s),leaf=entryOf(c)-2.84-s[1]
 assert(Math.abs(by)>1.3,`${site}: ${by}`);assert(!(leaf>0&&leaf<3&&by>0)&&!(leaf<0&&leaf>-3&&by<0),`${site}: the leaf is at ${leaf.toFixed(1)} m and the guest at ${by.toFixed(1)}`);if(by<0)other++
}
assert(other>0);console.log(`Beside you at the start: in ${other} of ${all.length} places the guest waits on your left, because the open gate is on your right`)
