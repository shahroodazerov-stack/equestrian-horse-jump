// The people of the show in the lane behind the gate: that each of them is out of the way before the horse is there, that
// nobody walks through the trainer, the groom at the horse's head, another one or the lens that goes backwards in front of them,
// that no foot slides, and that a hand gets to where it is wanted.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {known} from '../../web/people/cast-body'
import {wayIn} from '../../web/people/cast-lane'
import {unpackCast} from '../../web/people/cast-pack'
import {footAt} from '../../web/people/cast-rig'
import {crew,passers,passersOf,railing,rings,sites} from '../../web/people/cast-passers'
import {read,three} from '../../web/people/cast-rail'
import {coursesAt,visit} from '../../content/circuit'
import {floorAt} from '../../content/small'
import {entryOf} from '../../web/arena/entry'

const near=()=>{const b=readFileSync('public/crowd/lane.bin');return b.buffer.slice(b.byteOffset,b.byteOffset+b.length) as ArrayBuffer}
const raw=readFileSync('public/crowd/givers.bin');for(const p of await unpackCast(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length) as ArrayBuffer))known(p)
for(const p of await read(near()))known(p.pack)
const {hypot,abs,min,max}=Math;let slide=0,room=9,first=9,stride=0
// In every ring that has them. The long way in and the short one, at the paces of six horses, with the trainer at the gate or further back.
for(const site of sites)for(const [from,far] of [[-27.5,14],[-13.5,0]] as const)for(const pace of [2.9,3.3,3.8])for(const says of [undefined,1.6,3.4,5.2])for(const side of [1,-1]){
 // A hall may end sooner behind its gate, and then he starts nearer to it (small.ts).
 if(-from>(floorAt(site).lane??99))continue
 const tomek=wayIn({from,pace,side,says,place:{x:-.6,z:side*4.7,turn:0}}),hers=tomek.hanneke(0),list=passersOf({from,pace,hers:hers.x},rings[site]),name=`${site}: ${from} at ${pace}, trainer at ${hers.x.toFixed(1)}`
 assert(far?list.length===3:list.length>=2,`${name}: ${list.length} people`)
 for(let t=0;t<9;t+=1/30){
  const x=from+pace*t,at=list.map(p=>({who:p.who,...p.way(t)}))
  for(const [i,p] of at.entries()){
   // Shoulder to stirrup: a horse with a rider is 1.05 m wide, from 1.95 m ahead of the saddle to 1.3 m behind it.
   if(p.x>x-1.5&&p.x<x+2.1){room=min(room,abs(p.z));assert(abs(p.z)>1.25,`${name}: ${p.who} is ${abs(p.z).toFixed(2)} from the middle of the lane when the horse is there, ${t.toFixed(2)}`)}
   assert(abs(p.z)<2.9,`${name}: ${p.who} is in the wall`)
   if(from+pace*t<-3.6){const q=tomek.tomek(t);assert(hypot(q.x-p.x,q.z-p.z)>.62,`${name}: ${p.who} is ${hypot(q.x-p.x,q.z-p.z).toFixed(2)} from the groom at ${t.toFixed(2)}`)}
   if(p.z<0)assert(hypot(hers.x-p.x,hers.z-p.z)>.75,`${name}: ${p.who} is ${hypot(hers.x-p.x,hers.z-p.z).toFixed(2)} from the trainer at ${t.toFixed(2)}`)
   // The lens before them (web/show/entrance.ts): 5.2 m ahead and .75 to the side at first.
   const gone=(x-from)/7.5;if(far&&gone<1)assert(hypot(x+5.2-.7*gone-p.x,.75-.3*gone-p.z)>.8,`${name}: ${p.who} runs into the lens at ${t.toFixed(2)}`)
   for(const q of at.slice(i+1))assert(hypot(q.x-p.x,q.z-p.z)>.8,`${name}: ${p.who} and ${q.who} at ${t.toFixed(2)}`)
  }
 }
 // Nobody lunges: from one foot to the other it is at most what somebody in a hurry takes.
 for(const p of list)for(let t=0;t<9;t+=1/30){const [a,b]=p.feet.map(l=>footAt(l,t));stride=max(stride,hypot(a.x-b.x,a.z-b.z));assert(stride<.95,`${name}: ${p.who} takes a step of ${stride.toFixed(2)} at ${t.toFixed(2)}`)}
 for(const p of list)for(const l of p.feet){let was=footAt(l,0);for(let t=1/60;t<9;t+=1/60){const f=footAt(l,t);if(f.up===0&&was.up===0&&f.held>0&&was.held>0)slide=max(slide,hypot(f.x-was.x,f.z-was.z));was=f}}
 // No two of them hear it in the same moment, and each is out of the way in time.
 const times=list.map(p=>p.by);for(const [i,a] of times.entries())for(const b of times.slice(i+1))first=min(first,abs(a-b))
}
assert(slide<1e-6,`a foot slides ${slide}`);assert(first>.7,`two of them at once, ${first}`)
// The hands: at the chair, at the rope, at the ear.
const paris=coursesAt(5).map(c=>visit(c,5,0,true)).find(c=>(c.mode===0||c.mode===3)&&!c.land)!,g=passers(new T.Group(),paris,false),s=new Float32Array(40);let short=0
for(let k=0;k<9*30;k++){s[0]=k*4;s[1]=entryOf(paris);s[2]=-87.5+3.3*k/30;s[3]=0;s[4]=3.3;g.update(s);for(const [who,f] of g.figures)if(f.me.mesh.visible)for(const j of [0,1])if(!(who==='steward'&&j))short=max(short,f.me.short[j]);for(const w of three)for(const j of [0,1])short=max(short,g.rail.rigs![w].me.short[j]);for(const w of three)for(const f of g.rail.rigs![w].me.feet)assert(abs(f.z)>3.45&&abs(f.x-railing.x)<1.6,`${w} has a foot on the wrong side of the rail, ${f.x.toFixed(2)} ${f.z.toFixed(2)}`)}
assert.equal(g.figures.size,crew.length);assert(short<.05,`a hand is ${short.toFixed(3)} short of what it is at`);g.dispose()
console.log(`they keep ${room.toFixed(2)} m from the middle when the horse is there, the longest step is ${stride.toFixed(2)} m, a hand is at most ${(1000*short).toFixed(0)} mm short`)
