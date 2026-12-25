// The player never sees a tick of the ride, only what lies between two of them. There a horse once had no memory at all: everything that
// his neck, his croup and his back take from the last half second was gone at 60 pictures a second, and the head was 8 cm off on average and
// up to 36. At the take-off he hung in the air for a tick without knowing it. All the other tests look at whole ticks and saw nothing.
import assert from 'node:assert/strict'
import {Happens as H} from '../../content/ride-events'
import {apart,every,pictures,type Wish} from '../../tools/jump/between'

const say=(what:string,all:ReturnType<typeof apart>)=>console.log(`${what}: ${all.map(a=>`${a.part} ${a.mean.toFixed(1)}/${a.most.toFixed(0)}/${a.jump.toFixed(1)}`).join(', ')} mm (mean/most/from one picture to the next)`)
// A hoof in the air may be 20 mm off for one picture, all else 15: at a canter of 6 m/s it goes forward at twice that, 80 mm from one
// picture to the next at 144 a second. The right hind does that once in horse 4, 17 mm, 52 ticks after his second landing.
// A screen with 60 pictures a second, and one with 144.
for(const [wish,step,off] of [[{horse:0,site:5,tall:150,most:1300},2,.3],[{horse:4,site:5,tall:140,seed:'4',most:900},120/144,.1]] as [Partial<Wish>,number,number][]){
 const whole=await pictures(wish,every(1,1,wish.most!+1)),screen=await pictures(wish,every(step,1+off,wish.most!)),all=apart(whole.shown,screen.shown)
 say(`horse ${wish.horse}, ${(120/step).toFixed(0)} pictures a second`,all)
 for(const {part,mean,most,jump} of all){assert(mean<2.5,`${part}: a screen shows another horse than the ride has, ${mean.toFixed(1)} mm off on average`);assert(most<40,`${part} is ${most.toFixed(0)} mm off between two ticks`);assert(jump<(/^[LR][HF]$/.test(part)?20:15),`${part} jumps by ${jump.toFixed(0)} mm from one picture to the next`)}
}
// Slow motion, four pictures a tick, over every take-off and every touch. The second ride is one at site 6.
// Open: in Athens (site 0, the same rider and height) the eyes are 12 mm off for a quarter of a tick just before the third landing.
for(const wish of [{horse:0,site:5,tall:150,most:1700},{horse:2,site:6,tall:120,seed:'3',most:1300}]){
 const {run}=await pictures(wish,[1]),ends=run.rec.events.filter(e=>(e.type===H.TakeOff||e.type===H.Landing)&&e.tick>200&&e.tick<wish.most-10).map(e=>e.tick)
 assert(ends.length>3)
 const slowly=(n:number)=>function*(){for(let t=1;t<=wish.most;t++)if(n>1&&ends.some(e=>t>e-4&&t<=e+4))for(let q=n-1;q>=0;q--)yield t-q/n;else yield t}
 const whole=await pictures(wish,slowly(1)()),slow=await pictures(wish,slowly(4)()),all=apart(whole.shown,slow.shown)
 say(`horse ${wish.horse}, a quarter of the speed over ${ends.length/2} fences`,all)
 for(const {part,jump} of all)assert(jump<10,`${part} jumps by ${jump.toFixed(0)} mm between two ticks at a take-off or a landing`)
}
