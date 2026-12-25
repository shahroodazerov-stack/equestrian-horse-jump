// A treat out of the hand: nothing in it may jump, the thing is gone before he says thank
// you, and an impatient horse needs less time for it than a polite one.
import assert from 'node:assert/strict'
import {act,beats,sizes,type Act,type Sweet} from '../../web/yard/barn/treat'

const flat=(a:Act)=>[...a.lip,a.open,a.flare,a.blow,a.chew,a.near*30,a.over[0]*30,a.over[1]*30,a.press,a.turn,a.roll,a.shove*30,a.inside,a.wet,a.up,a.hand]
for(const kind of Object.keys(sizes) as Sweet[])for(const greed of [0,.5,1]){
 const b=beats(kind,greed);let was=flat(act(0,kind,greed)),most=0
 assert.ok(b.feel<b.take&&b.take<b.had&&b.had<b.lick&&b.lick<b.chew&&b.chew<b.away&&b.away<b.over)
 for(let t=1/60;t<b.over;t+=1/60){const now=flat(act(t,kind,greed));now.forEach((v,i)=>{assert.ok(Number.isFinite(v));most=Math.max(most,Math.abs(v-was[i]))});was=now}
 // The quickest thing in it, the sideways flick of the lip, takes a seventh of a second from side to side.
 assert.ok(most<.16,`${kind} ${greed} jumps by ${most.toFixed(3)}`)
 assert.ok(act(b.take,kind,greed).inside===0&&act(b.had,kind,greed).inside===1)
 const end=act(b.over,kind,greed);assert.ok(end.hand===0&&end.up===1&&Math.abs(end.lip[0])<.02&&end.chew<.02,'he ends as he began')
}
assert.ok(beats('carrot',1).over<beats('carrot',0).over)
console.log('treat ok')
