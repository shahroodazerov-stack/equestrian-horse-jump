// The tail on the nine ropes of world.wasm. A replay may be cut into anywhere: the picture after a
// leap in time is the same one every time, near to the one that riding up to it gives, and never
// a tail in mid-fall. No hair hangs in the quarters. A hard stop throws the tail forward, a turn
// carries it out, and a page without world.wasm, or with LOW=1, keeps the wave that was worked out.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Vector3} from 'three'
import {mare} from '../rig-canvas'
import {follow} from '../../web/horse/life'
import {pointAt} from '../../web/horse/rig-points'
import {ridden} from '../../tools/shoot/scripted'
import {setWorld} from '../../web/physics/module'
import {hang} from '../../web/wardrobe'
const {pair}=await import('../../web/pair')
const run=ridden({rider:'paces',version:25}),model=await mare(false),make=()=>pair(model,0,run.course.mode,false,run.course)
const plain=make(),p=new Vector3(),q=new Vector3()
type Actor=typeof plain
const at=(a:Actor,t:number,said:Record<number,number>={})=>{
 run.seek(t);const s=run.s;for(const k in said)s[k]=said[k];follow(a.way,{events:run.rec.events,c:run.course,version:run.rec.version,steps:run.rec.steps,start:run.rec.start},s)
 a.pose(s,s[0]/120,0,run.landingAt(),false,run.prepared,run.leanAt(),run.lookAt(),run.rec.version,run.shoesAt());a.root.updateMatrixWorld(true)
 return Float32Array.from(a.tail.mesh.geometry.attributes.position.array)
}
// Where the ends are, from the dock: back, down and to his right, in centimetres.
const ends=(a:Actor)=>{const e=a.root.matrixWorld.elements;q.set(0,0,0);for(const x of a.tail.ends)q.add(p.copy(x).applyMatrix4(a.tail.mesh.matrixWorld));q.divideScalar(a.tail.ends.length);q.sub(pointAt(a.horse.skeleton,'dock',p))
 return {back:-100*(q.x*e[0]+q.y*e[1]+q.z*e[2]),down:-100*q.y,right:100*(q.x*e[8]+q.y*e[9]+q.z*e[10])}}
const wave=at(plain,900),weak=()=>pair(model,0,run.course.mode,true,run.course),light=at(weak(),900)
setWorld(new WebAssembly.Module(readFileSync('public/world.wasm')))
assert.deepEqual(at(weak(),900),light,'on a weak machine the tail costs what the ropes cost')
const horse=make(),other=make()
assert(at(horse,900).some((x,i)=>Math.abs(x-wave[i])>.02),'the ropes do nothing')
const far=(a:Float32Array,b:Float32Array)=>{let n=0,sum=0;for(let i=0;i<a.length;i+=3){sum+=Math.hypot(a[i]-b[i],a[i+1]-b[i+1],a[i+2]-b[i+2]);n++}return sum/n}
// Two seeks, one picture. And the same on another horse of the same kind.
const first=at(horse,900);at(horse,2300);at(horse,470);const again=at(horse,900),twin=at(other,900)
assert.equal(far(first,again),0,'the same tick gives another tail');assert(far(first,twin)<1e-6,'two horses share a tail')
// Ridden up to a moment, and dropped into it: a hand's breadth on average is what one may see.
let worst=0,sum=0,n=0;const cold=make()
for(const t of [300,520,640,880,1010,1200,1420,1700,1900,2300]){
 for(let u=t-240;u<t;u+=2)at(horse,u);const warm=at(horse,t);at(cold,t>1500?200:2600);const leap=at(cold,t),d=100*far(warm,leap);worst=Math.max(worst,d);sum+=d;n++
}
console.log('a leap against a ride',+(sum/n).toFixed(1),'cm, worst',+worst.toFixed(1))
assert(worst<24&&sum/n<14,`after a leap the tail hangs ${worst} cm away from where it was`)
// Not one picture later does it fall into place either.
at(cold,2600);let was=at(cold,900),jerk=0;for(let t=901;t<940;t++){const now=at(cold,t);jerk=Math.max(jerk,100*far(was,now));was=now}
let quiet=0;for(let t=700;t<900;t++)at(horse,t);was=at(horse,900);for(let t=901;t<940;t++){const now=at(horse,t);quiet=Math.max(quiet,100*far(was,now));was=now}
console.log('fastest tick after a leap',+jerk.toFixed(1),'cm, ridden',+quiet.toFixed(1));assert(jerk<1.6*quiet+.5,'after a leap the tail falls')
// He is somewhere else and the clock runs on: the prize-giving cuts to the lap of honour like this.
{const cut=make(),there=make();for(let t=840;t<900;t++)at(cut,t);run.seek(900);const to={1:run.s[1]+21,2:run.s[2]-14,3:run.s[3]+2.2},d=100*far(at(cut,900,to),at(there,900,to))
 console.log('put down elsewhere, from one who was always there',+d.toFixed(1),'cm');assert(d<1,'the tail flies after him through a cut')}
// The stop from the canter at 2040, against the canter before it.
let before=0,forward=1e9;for(let t=1900;t<2320;t+=2){at(horse,t);const e=ends(horse);if(t>1960&&t<2030)before+=e.back/35;if(t>=2040)forward=Math.min(forward,e.back)}
console.log('ends behind the dock at the canter',+before.toFixed(0),'cm, at the stop at least',+forward.toFixed(0));assert(forward<before-12,'a stop does not throw it forward')
// The right circle from 960 on and the left one after 1500: outwards, against what the wind of the place does in both.
const inCircle=(from:number,to:number)=>{let sum=0,m=0;for(let t=from-120;t<to;t+=2){at(horse,t);if(t>from){sum+=ends(horse).right;m++}}return sum/m},toRight=inCircle(1060,1300),toLeft=inCircle(1600,1960)
console.log('in the right circle',+toRight.toFixed(1),'cm to his right, in the left one',+toLeft.toFixed(1));assert(toLeft-toRight>10,'a turn does not carry it out')
// What it costs: a tick of the ride, and a leap.
let start=performance.now();for(let t=900;t<1020;t++)at(horse,t);const each=(performance.now()-start)/120;start=performance.now();for(let k=0;k<12;k++)at(horse,k%2?900:2400);const leapt=(performance.now()-start)/12
console.log('ms for a pose',+each.toFixed(2),'with a leap',+leapt.toFixed(1))
// Carried high, with the rider in rhythm and the horse in a frame, the hair still falls from the dock and does not fly level.
{let back=0,down=0;const lofty=make();for(let t=1820;t<2030;t+=3){at(lofty,t,{161:.8,156:1});if(t>1900){const e=ends(lofty);back+=e.back;down+=e.down}}
 const below=Math.atan2(down,back)*180/Math.PI;console.log('carried high it hangs',+below.toFixed(1),'degrees below level');assert(below>38,'a carried tail flies level')}
// Cut level or left full, no lock is longer than its hair: one that ends above the last point of the ropes was drawn on past it, and flew off.
for(const tail of ['banged','full']){hang({horses:[{tail}]});const a=make();let far=0;for(const t of [340,640,900,2100]){const p=at(a,t);for(let i=0;i<p.length;i+=3)far=Math.max(far,Math.hypot(p[i]-p[0],p[i+1]-p[1],p[i+2]-p[2]))}
 console.log(tail,'reaches',+far.toFixed(2),'m');assert(far<(tail==='full'?1.65:1.35),`the ${tail} tail reaches ${far} m from the dock`)}
hang(undefined)
