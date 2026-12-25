// The page tells a rider whose leg keeps coming to one side of the beat, and nobody else.
import assert from 'node:assert/strict'
import {St,stateSize} from '../../content/ride-events'
import {Rhythm,middle} from '../../web/hands/rhythm'
const s=new Float32Array(stateSize);s[6]=3;s[10]=1.8;s[19]=-1
const best=middle(30),long=.27
// One stride with a press of 0.15 s whose middle is at `at`.
const press=(r:Rhythm,at:number)=>{for(let i=0;i<=18;i++){s[St.LegL]=i<18?.5:0;s[7]=((at-long/2+i*.015)%1+1)%1;r.step(s,30)}}
const after=(...at:number[])=>{const r=new Rhythm();for(const a of at)press(r,a);return r}
const times=(n:number,at:number)=>Array<number>(n).fill(at)
assert.equal(after(...times(5,best+.25)).word(1000),'late')
assert.equal(after(...times(5,best-.25)).word(1000),'early')
assert.equal(after(...times(5,best+.45)).word(1000),'late','Late over the end of the stride is still late')
assert.equal(after(...times(3,best+.25)).word(1000),undefined,'Three can happen to anybody')
assert.equal(after(...times(12,best+.08)).word(1000),undefined)
assert.equal(after(...[1,-1,1,-1,1,-1,1,-1].map(k=>best+.25*k)).word(1000),undefined,'Now early, now late is no habit')
// It goes when he has it, and does not come back at once.
{const r=after(...times(5,best+.25));assert.equal(r.word(1000),'late');for(let i=0;i<3;i++)press(r,best);assert.equal(r.word(1100),undefined)
 for(let i=0;i<6;i++)press(r,best+.25);assert.equal(r.word(1400),undefined);assert.equal(r.word(2400),'late')}
// In a trot any leg will do.
{const r=new Rhythm();s[6]=2;for(const a of times(8,best+.25))press(r,a);assert.equal(r.word(1000),undefined);s[6]=3}
assert.ok(middle(26)<middle(30))
console.log('A leg that keeps coming early or late is told so')
