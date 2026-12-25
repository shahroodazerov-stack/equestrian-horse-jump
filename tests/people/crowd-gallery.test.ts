// The gallery of the hall in Paris: full on the day of the Grand Prix, nobody in a pier,
// a rib or the rail, nobody inside somebody else, and the same people in every replay.
import assert from 'node:assert/strict'
import {coursesAt,stops,visit} from '../../content/circuit'
import {attendance} from '../../web/season'
import {gallery} from '../../web/arena/palais-form'
import {galleryPeople,onSide,room} from '../../web/people/crowd-gallery'
import {pairFrom,type Guest} from '../../web/people/crowd-parties'

const paris=stops.findIndex(s=>s.scene==='glass'),at=(i:number)=>visit(coursesAt(paris)[i],paris,0,stops[paris].sand)
const people=galleryPeople(at(0)),again=galleryPeople(at(0)),few=galleryPeople(at(0),[],true)
// So many to every metre of it, whatever the size of the hall.
const long=2*gallery.half.reduce((a,b)=>a+b),dense=people.length/long,thin=few.length/long;assert(dense>.8&&dense<1.33,`${people.length} people on ${long.toFixed(0)} m of gallery`);assert(thin>.14&&thin<.34,`${few.length} of them on a small device`)
assert.deepEqual(people,again,'A replay finds other people')
// Back from the arena to a side, metres along it and from its wall.
const spot=(p:Guest)=>[0,1,2,3].map(side=>{const a=side*Math.PI/2,s=Math.sin(a),c=Math.cos(a);const z=side%2?p.z-gallery.mid:p.z;return {side,u:p.x*c-z*s,o:gallery.d[side]+p.x*s+z*c}}).sort((a,b)=>Math.abs(a.o)-Math.abs(b.o))[0]
const count=[0,0,0,0];let front=0
for(const p of people){
 const q=spot(p),[x,z]=onSide(q.side,q.u,q.o);assert(Math.hypot(x-p.x,z-p.z)<1e-6);count[q.side]++;if(q.o>.4)front++
 assert(room(q,.2),`Somebody stands in the iron at ${p.x.toFixed(1)} ${p.z.toFixed(1)}`);assert.equal(p.y,gallery.floor)
 // Whoever is at the rail looks at the ring.
 if(q.o>.4){const turn=Math.atan2(Math.sin(p.yaw-q.side*Math.PI/2),Math.cos(p.yaw-q.side*Math.PI/2));assert(Math.abs(turn)<.3,'The back to the ring')}
}
console.log(people.length,'people,',front,'at the rail, by side',count.join(' '),'and',few.length,'on a small device')
assert(count.every((n,side)=>n>gallery.half[side]),'One side is empty');assert(front>people.length*.6)
let closest=9;people.forEach((p,i)=>people.slice(0,i).forEach(q=>{const d=Math.hypot(p.x-q.x,p.z-q.z);if(d<closest)closest=d}));assert(closest>.44,`Two people ${closest.toFixed(2)} m apart`)
// Nobody stands beside a double.
let same=0;people.forEach((p,i)=>people.slice(0,i).forEach(q=>{if(p.sheet===q.sheet&&p.who===q.who&&p.who!<pairFrom&&Math.hypot(p.x-q.x,p.z-q.z)<1.6)same++}))
assert(same<people.length*.03,`${same} doubles side by side`)
// Fewer come to a small class, and nowhere else is there such a gallery.
const small=coursesAt(paris).map((_,i)=>at(i)).sort((a,b)=>attendance(a)-attendance(b))[0],then=galleryPeople(small).length;console.log(then,'at',small.id)
assert(then<people.length);assert.equal(galleryPeople(visit(coursesAt(0)[0],0,0,false)).length,0)
// Those who are already there keep their place.
const guest=people[100];assert(!galleryPeople(at(0),[guest]).some(p=>Math.hypot(p.x-guest.x,p.z-guest.z)<.4))
