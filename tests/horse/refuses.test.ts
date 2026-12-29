// He says no. The core does that in one tick: the gait he was asked for is gone, the fence is gone, and a good part of his speed.
// Nothing of a horse of half a ton, and nothing of the rider on him, may be somewhere else in that tick. 240 pictures a second, as in even.test.ts.
import assert from 'node:assert/strict'
import {pictures,uneven} from '../../tools/shoot/even'
import {ridden} from '../../tools/shoot/scripted'

const worst=async(ride:Record<string,unknown>,from:number,to:number,which=/./)=>{
 const p=await pictures(ridden(ride as never),from,to);let most=0,said=''
 uneven(p).forEach((o,i)=>o.forEach((x,j)=>{if(p.when[i+4]>from+6&&x>most&&which.test(p.names[j])){most=x;said=`${p.names[j]} by ${x.toFixed(1)} mm at tick ${p.when[i+4]}`}}));return {most,said}
}
// He had been asked for a canter and still trotted. The trot went out of him in that tick: a foreleg and the face of the rider jumped by three to five centimetres.
for(const [seed,horse,at] of [[8,3,1539],[63,4,1520]]){const w=await worst({rider:'stop',seed,horse},at-130,at+30);assert(w.most<12,'out of a trot: '+w.said)}
// Round a turn he sees the fence from one stride away, and his rider sat back for it in the tick in which he did.
{const w=await worst({rider:'stop',seed:6,horse:1},3170,3291,/^r /);assert(w.most<8,'the rider: '+w.said)}
console.log('A refusal goes through the horse and his rider, and nothing jumps')
