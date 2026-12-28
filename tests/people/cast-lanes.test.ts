// The people in the lane behind the gate, in every ring that has them, among what really stands there: the whole place is built as
// the game builds it (lane-kit.ts), and at no second is a body, what it carries or the umbrella over it inside of a fence, a hedge,
// a flag, a wall or somebody of the show. The horse and the lens are asked about in cast-passers.test.ts.
// Numbers of the stops as arguments look at those only.
import assert from 'node:assert/strict'
import {wayIn} from '../../web/people/cast-lane'
import {passersOf,rings,sites} from '../../web/people/cast-passers'
import {three} from '../../web/people/cast-rail'
import {floorAt} from '../../content/small'
import {laneOf} from './lane-kit'

const {cos,sin,hypot}=Math,only=process.argv.slice(2).map(Number),body=.22
assert.equal(three.length,3);assert.deepEqual(sites,[1,2,4,5,8,21,32])
for(const site of only.length?only:sites){
 const ring=rings[site],lane=laneOf(site),above=ring.open?laneOf(site,1.9,2.3):undefined,wrong=new Map<string,number>();let seen=0
 const ask=(what:string,x:number,z:number,r:number,t:number,where=lane)=>{seen++;const q=where.free(x,z,r);if(q){const k=`${what} at ${x.toFixed(1)}, ${z.toFixed(1)} in ${q}`;if(!wrong.has(k))wrong.set(k,t)}}
 for(const [from,pace,says] of [[-27.5,3.3,undefined],[-27.5,2.9,3.4],[-27.5,3.8,1.6],[-13.5,3.3,undefined]] as const){
  if(-from>(floorAt(site).lane??99))continue
  const hers=wayIn({from,pace,side:1,says,place:{x:-.6,z:4.7,turn:0}}).hanneke(0)
  for(const p of passersOf({from,pace,hers:hers.x},ring))for(let t=0;t<9;t+=.2){
   const q=p.way(t),c=cos(q.turn),s=sin(q.turn),to=(f:number,r:number)=>[q.x+f*c+r*s,q.z-f*s+r*c] as const
   ask(p.who,q.x,q.z,body,t)
   // The chair lies along his left side, half a metre ahead and as much behind.
   if(p.who==='steward')for(const f of [-.40,0,.45])ask('what he carries',...to(f,-.27),.06,t)
   if(p.who==='groom'&&ring.bucket!==undefined)ask('the bucket',...to(.04,.30),.14,t)
   if(p.who==='president'&&above)ask('the umbrella',...to(.10,.06),.50,t,above)
  }
 }
 // The family at the rail: where each of them waits, and where they stand when he comes by.
 let rail=9
 if(ring.rail){
 const {x,z,tight,own}=ring.rail;for(const [a,b] of tight?[[0,.03],[-1.22,-.02],[-.56,-.04],[1.18,-.02],[.60,-.05]]:[[0,.03],[-.62,-.62],[-.56,-.04],[.72,-.45],[.60,-.05]])ask('the family',x+a,z+b,tight?.17:.20,0)
 // And within reach of something to lean on.
 for(let d=.1;d<1.2;d+=.05)if(lane.at(x,z+d)){rail=d;break}
 if(own){rail=own;for(const a of [-1.2,-.9,0,.9,1.2])ask('their barrier',x+a,z+own,.28,0);assert(Math.abs(z+own)>2.2,'the barrier is in the way')}
 // The trainer has a word for him somewhere along the left side.
 for(const pace of [2.9,3.3,3.8])for(const says of [undefined,1.6,3.4,5.2])for(const from of [-27.5,-13.5]){const q=wayIn({from,pace,side:1,says,place:{x:-.6,z:4.7,turn:0}}).hanneke(0);for(const a of [-1.22,-.56,0,.6,1.18])if(z<0)assert(hypot(q.x-x-a,q.z-z)>.62,`${lane.name}: the trainer stands ${hypot(q.x-x-a,q.z-z).toFixed(2)} from the family`)}
 }
 console.log(`${site} ${lane.name}: ${seen} places, ${wrong.size} of them taken, ${ring.rail?`the rail is ${rail.toFixed(2)} m before the child`:'nobody of the family'}`)
 assert(!wrong.size,`${lane.name}: ${[...wrong].slice(0,12).map(([k,t])=>k+' at second '+t.toFixed(1)).join('; ')}`);assert(!ring.rail||rail<.95,`${lane.name}: nothing to lean on`)
}
