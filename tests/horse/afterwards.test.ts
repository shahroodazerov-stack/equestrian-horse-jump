// What he does when it is over (web/horse/afterwards.ts): never sudden, the same from both
// sides of a seek, nothing for a round with rails down, and the rider's fall before all else.
import assert from 'node:assert/strict'
import {afterwards,joyOf,rejoice,alone,type Joy} from '../../web/horse/afterwards'
import {blank,bounded,calm,type Mood} from '../../web/horse/reactions'
import {Happens,St,stateSize} from '../../content/ride-events'
const flat=(m:Readonly<Mood>)=>Object.values(m).flat() as number[],keys=['neck','head','bend','face','tilt','pitch','tuck','roll','swing'] as const,deg=180/Math.PI
// The core comes back from canter to walk in five seconds, and to a halt after a fall.
const slowing=(t:number)=>Math.max(1.6,6-.95*t),halting=(t:number)=>Math.max(0,5.5-.95*t)
const smooth=(name:string,at:(t:number)=>Mood,to:number)=>{
 let last=at(-1/120);for(let t=0;t<to;t+=1/120){const m=at(t);for(const k of keys)assert(Math.abs(m[k]-last[k])*deg<2.6,`${name}: ${k} jumps by ${(Math.abs(m[k]-last[k])*deg).toFixed(1)}° at ${t.toFixed(2)} s`);last=m}
}
for(const kind of ['buck','toss','proud','spent','quiet'] as const)for(const side of [1,-1]){
 const joy:Joy={kind,size:1,at:.5,side};smooth(kind,t=>{const m=blank();rejoice(m,t,joy,slowing(t));return bounded(m)},9)
 const m=blank();rejoice(m,0,joy,6);assert.deepEqual(m,blank(),kind+' begins before the finish')
}
for(const side of [1,-1])smooth('fall',t=>{const m=blank();if(t>0)alone(m,t,side,halting(t),3);return bounded(m)},7)
{const m=blank();alone(m,1.1,1,5,3);const n=blank();alone(n,1.1,-1,5,3);assert(m.bend>.1&&n.bend<-.1&&m.flag>.5,'he does not look round for his rider')}
// Which horse does what: a tired one blows, most are only glad, and one in four or so bucks.
const seen:Record<string,number>={}
for(let i=0;i<4000;i++){const r=(k:number)=>(i*.6180339*k)%1,{kind}=joyOf(i%97,5000+i,{trust:.45+.45*r(1),heat:.1+.5*r(2),tank:.35+.6*r(3),faults:0,jig:.4*r(4)});seen[kind]=(seen[kind]??0)+1/40}
assert(seen.buck>8&&seen.buck<35&&seen.toss>15&&seen.proud>15,JSON.stringify(seen))
assert.equal(joyOf(3,900,{trust:1,heat:1,tank:.05,faults:0,jig:1}).kind,'spent')
assert.equal(joyOf(3,900,{trust:1,heat:1,tank:1,faults:4,jig:1}).kind,'quiet')
// From the events and the state alone.
const s=new Float32Array(stateSize);s[4]=5;s[St.Tank]=.8;s[St.Trust]=.9;s[0]=1100
const run=(events:{type:number,tick:number}[])=>{const m=blank();afterwards(m,events,s,1,5,1);return m},end={type:Happens.Finish,tick:1000}
assert.deepEqual(run([]),{...calm});assert.deepEqual(run([{...end,tick:1200}]),{...calm},'the finish is still to come');assert(flat(run([end])).some(x=>x))
assert.deepEqual(run([end]),run([end]));s[27]=4;assert.deepEqual(run([end]),{...calm})
s[St.Down]=1;s[St.DownSide]=1;assert(run([]).flag>.3)
console.log('Of a hundred clear rounds: '+Object.entries(seen).map(([k,n])=>Math.round(n)+' '+k).join(', '))
