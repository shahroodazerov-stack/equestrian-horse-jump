// The gallery of the hall in Paris: full on the day of the Grand Prix, nobody in a pier,
// a rib or the rail, nobody inside somebody else, and the same people in every replay.
import assert from 'node:assert/strict'
import {coursesAt,stops,visit} from '../../content/circuit'
import {attendance} from '../../web/season'
import {gallery} from '../../web/arena/palais-form'
import {lip,step} from '../../web/arena/palais-stair'
import {galleryPeople,onSide,room} from '../../web/people/crowd-gallery'
import {pairFrom,type Guest} from '../../web/people/crowd-parties'

const paris=stops.findIndex(s=>s.scene==='glass'),at=(i:number)=>visit(coursesAt(paris)[i],paris,0,stops[paris].sand)
const all=galleryPeople(at(0)),again=galleryPeople(at(0)),little=galleryPeople(at(0),[],true)
// The great stair and the balcony over it belong to the far end, everybody else to the slab.
const onStair=(p:Guest)=>p.y<gallery.floor||Math.abs(p.x)<gallery.stair&&p.z<gallery.mid-30
const people=all.filter(p=>!onStair(p)),few=little.filter(p=>!onStair(p)),stair=all.filter(onStair)
// So many to every metre of it, whatever the size of the hall.
const long=2*gallery.half.reduce((a,b)=>a+b),dense=people.length/long,thin=few.length/long;assert(dense>.8&&dense<1.33,`${people.length} people on ${long.toFixed(0)} m of gallery`);assert(thin>.14&&thin<.34,`${few.length} of them on a small device`)
assert.deepEqual(all,again,'A replay finds other people')
// Back from the arena to a side, metres along it and from its wall.
const spot=(p:Guest)=>[0,1,2,3].map(side=>{const a=side*Math.PI/2,s=Math.sin(a),c=Math.cos(a);const z=side%2?p.z-gallery.mid:p.z;return {side,u:p.x*c-z*s,o:gallery.d[side]+p.x*s+z*c}}).sort((a,b)=>Math.abs(a.o)-Math.abs(b.o))[0]
const count=[0,0,0,0];let front=0
for(const p of people){
 const q=spot(p),[x,z]=onSide(q.side,q.u,q.o);assert(Math.hypot(x-p.x,z-p.z)<1e-6);count[q.side]++;if(q.o>.4)front++
 assert(room(q,.2),`Somebody stands in the iron at ${p.x.toFixed(1)} ${p.z.toFixed(1)}`);assert.equal(p.y,gallery.floor)
 // Whoever is at the rail looks at the ring.
 if(q.o>.4){const turn=Math.atan2(Math.sin(p.yaw-q.side*Math.PI/2),Math.cos(p.yaw-q.side*Math.PI/2));assert(Math.abs(turn)<.3,'The back to the ring')}
}
// On the stair: feet on a tread, the carpet left free for the winner, the iron of the rail too.
const treads=Array.from({length:28},(_,i)=>step(i)),steps=stair.filter(p=>p.y<gallery.floor),above=stair.filter(p=>p.y===gallery.floor)
for(const p of steps){
 // The steps bulge towards the ring, so each is measured where the person is.
 const i=treads.findIndex(q=>q.y===p.y),t=step(i,p.x),seat=step(i+2,p.x),sits=p.sheet==='seated';assert(i>=0,'Somebody floats over the stair')
 // Whoever has sat down has the feet on one step and a seat two steps higher, as high as a chair.
 if(sits)assert(Math.abs(seat.y-t.y-.445)<.02&&seat.z-p.z>.05&&seat.z-p.z<.2&&p.z+.42<t.z+.05&&p.z+.42>step(i+1,p.x).z,'Somebody sits on air');else assert(Math.abs(p.z-t.z)<.2,'Somebody floats over the stair')
 assert(Math.abs(p.x)>1.8&&Math.abs(p.x)<t.w-1.5,`Somebody stands on the carpet or in the rail at ${p.x.toFixed(2)}`)
}
for(const p of above)assert(p.z<lip(p.x)-.4,'Somebody stands over the edge of the balcony')
assert(steps.length>34&&steps.length<80&&steps.filter(p=>p.sheet==='seated').length>5&&above.length>14,`${steps.length} people on the stair and ${above.length} over it`)
console.log(steps.length,'on the stair,',above.length,'over it');console.log(people.length,'people,',front,'at the rail, by side',count.join(' '),'and',few.length,'on a small device')
assert(count.every((n,side)=>n>gallery.half[side]),'One side is empty');assert(front>people.length*.6)
let closest=9;all.forEach((p,i)=>all.slice(0,i).forEach(q=>{const d=Math.hypot(p.x-q.x,p.z-q.z);if(d<closest)closest=d}));assert(closest>.44,`Two people ${closest.toFixed(2)} m apart`)
// Nobody stands beside a double.
let same=0;people.forEach((p,i)=>people.slice(0,i).forEach(q=>{if(p.sheet===q.sheet&&p.who===q.who&&p.who!<pairFrom&&Math.hypot(p.x-q.x,p.z-q.z)<1.6)same++}))
assert(same<people.length*.03,`${same} doubles side by side`)
// Fewer come to a small class, and nowhere else is there such a gallery.
const small=coursesAt(paris).map((_,i)=>at(i)).sort((a,b)=>attendance(a)-attendance(b))[0],then=galleryPeople(small).filter(p=>!onStair(p)).length;console.log(then,'at',small.id)
assert(then<people.length);assert.equal(galleryPeople(visit(coursesAt(0)[0],0,0,false)).length,0)
// Those who are already there keep their place.
const guest=people[100];assert(!galleryPeople(at(0),[guest]).some(p=>Math.hypot(p.x-guest.x,p.z-guest.z)<.4))
