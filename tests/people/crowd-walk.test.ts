// People who walk in the stands and across the ring: the foot that carries stays where it is, nobody floats or sinks in, and no two
// of the nine walkers have the same step.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {unpack} from '../../web/people/crowd-pack'
import {ask,ASKS,LAID,scripted} from '../../web/people/crowd-body'
import {climb,joints,landed,twoSteps,walk} from '../../web/people/crowd-walk'
const raw=readFileSync('public/crowd/near.bin'),pack=await unpack(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length) as ArrayBuffer)
const body=scripted(1),gait=new Float32Array(joints),{shape}=pack.people.get('standing3')!,J=shape.joints,q=body.rows.subarray(0,ASKS)
body.poses(0,J,[shape.turns],[0],1)
const sole=J[24*3+1]-.075,seen=new Set<number>(),rows:string[]=[]
// A point of the standing body, where the bone has it now.
const at=(b:number,x:number,y:number,z:number)=>{
 const o=b*8,D=body.laid,[a,bb,c,w,A,B,C,W]=D.subarray(o,o+8),ux=2*(bb*z-c*y),uy=2*(c*x-a*z),uz=2*(a*y-bb*x)
 return [x+w*ux+bb*uz-c*uy+2*(w*A-W*a+bb*C-c*B),y+w*uy+c*ux-a*uz+2*(w*B-W*bb+c*A-a*C)]
}
for(let n=0;n<9;n++){
 const seed=(n+.5)/7.31,far=twoSteps(seed);seen.add(far);let slides=0,high=-1,low=1,last:number[][]|undefined
 const N=240;for(let i=0;i<=N;i++){
  walk(gait,i/N*2*Math.PI,seed);q.fill(0,ask.weight);q[ask.weight]=1;q[ask.size]=1;q[ask.gap]=50;q[ask.goes]=1;q[ask.up]=gait[joints-1];for(let k=0;k<10;k++)q[ask.walk+k]=gait[k]
  body.lay(1);assert(body.laid.subarray(0,LAID).every(Number.isFinite))
  const feet=[24,25].flatMap(b=>[-.05,.13].map(x=>at(b,J[b*3]+x,sole,J[b*3+2]))),least=Math.min(...feet.map(p=>p[1]))-sole;high=Math.max(high,least);low=Math.min(low,least)
  // The lowest of the four is on the ground: it goes back under him as fast as he comes forward.
  if(last){const k=feet.findIndex(p=>p[1]-sole===least);slides+=Math.abs(feet[k][0]-last[k][0]+far/N)}
  last=feet
 }
 rows.push(`${far.toFixed(2)} m, slides ${(slides*100).toFixed(0)} cm in two steps, sole ${(low*100).toFixed(1)} to ${(high*100).toFixed(1)} cm`)
 assert(slides<.13*far,`Walker ${n} slides ${slides.toFixed(2)} m of ${far}`);assert(low>-.02&&high<.025,`Walker ${n} is ${low.toFixed(3)} to ${high.toFixed(3)} over the ground`)
}
console.log(rows.join('\n'));assert.equal(seen.size,9)
// On stairs one foot always stands on a tread, on the way up as well as down: rows of 39 cm on 84, with a half step to each.
for(const rise of [.386/.84,-.386/.84])for(let n=0;n<9;n++){
 const seed=(n+.5)/7.31,row=.84,tread=row/2;let off=0,quick=0,last:number[]|undefined;const N=240
 for(let i=0;i<=N;i++){
  climb(gait,i/N*2*Math.PI,seed,rise,row);const comes=i/N*row,least=[0,5].map(o=>{
   const t=gait[o],k=gait[o+1],p=gait[o+2],x=.346*Math.sin(t)+.392*Math.sin(t-k)+.04+comes-landed*row,y=-.346*Math.cos(t)-.392*Math.cos(t-k)-.075*Math.cos(p)+Math.min(-.05*Math.sin(p),.13*Math.sin(p))+.813+gait[joints-1]+.009+rise*comes
   return Math.abs(y-(Math.round(x/tread)*tread+landed*row)*rise)})
  off=Math.max(off,Math.min(...least));const now=[...gait.subarray(0,10)];if(last)quick=Math.max(quick,...now.map((v,j)=>Math.abs(v-last![j])));last=now
 }
 assert(off<.06,`Walker ${n} is ${(off*100).toFixed(1)} cm off every tread, ${rise>0?'up':'down'}`);assert(quick<.2,`Walker ${n} has a joint that jumps by ${quick.toFixed(2)}`)
}
