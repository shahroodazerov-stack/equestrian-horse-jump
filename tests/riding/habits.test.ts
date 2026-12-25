// No key and no habit rides a course by itself. Whoever steers like an expert and does one and
// the same thing with his legs and hands does not come home clear, with the help of the club
// neither, and somebody who rides does.
import assert from 'node:assert/strict'
import {presets} from '../../content/ride-events'
import {habits,tryHabit} from '../../tools/riding/habits'
import {clear,entitled,round,rounds} from '../../tools/riding/round'
import {skills} from '../../tools/riding/players'
const said:string[]=[]
for(const [help,tall,n,names] of [['expert',130,3,['legs twice a second','legs every .65 s','legs in the beat']],['club',110,6,['legs twice a second','legs every .65 s','legs every .8 s']]] as const)for(const name of names){
 const r=tryHabit(habits[name],tall,n,presets[help])
 assert.equal(r.clear,0,`${name}, ${help}, ${tall}: somebody came home clear`)
 if(help==='expert')assert.ok(r.home<.5,`${name} got home without any help: ${r.home}`)
 // Since riding 30 a fence ridden past no longer ends the round of who has his turns ridden for him, so
 // rounds that were out before are home now and count here. Still more than a rail and a half.
 else if(r.home)assert.ok(r.faults>6,`${name}, ${help}: only ${r.faults} faults`)
 said.push(`${help}, ${name}: ${r.home?r.faults.toFixed(0)+' faults':'not home'}`)
}
let clean=0,faults=0;const n=10
for(const [k,e] of rounds(110,n).entries()){const r=round(e.course,skills.near,{seed:e.seed+k,traits:entitled(110)});assert.equal(r.status,1,'who rides gets home');clean+=+clear(r);faults+=r.faults/n}
assert.ok(clean>0&&faults<9,`somebody who rides, all helps off: ${clean} of ${n} clear, ${faults} faults`)
console.log(said.join('\n')+`\nsomebody who rides, all helps off: ${clean} of ${n} clear, ${faults.toFixed(1)} faults`)
