// Whole rides on the flat, every tick of them: a good round, and a rider who keeps sending him at a fence and stopping him. Before
// the fence that he refused again and again his neck jumped by up to thirteen degrees each time that he was sent on.
import assert from 'node:assert/strict'
import {names as all,whole,type What} from '../../tools/gait/whole'
import {Happens} from '../../content/ride-events'
import {ridden} from '../../tools/shoot/scripted'

// The tail has the end of this test to itself: when he lashes out with it, it whips.
const names=all.filter(k=>k!=='tail'),most:Record<What,number>={croup:1.6,withers:1.3,poll:2.1,neck:1.3,nose:2,trunk:1.3,tips:2.3,rolls:1.5,tail:4}
// The moments below were found on riding 34, so it is ridden here. How he is drawn is the same for both.
await Promise.all([{rider:'stop'},{rider:'good',site:5,seed:1,tall:160,drops:7}].map(async o=>{
 const run=ridden({version:34,...o} as never),{steps,stances}=await whole(run),flat=steps.filter(q=>q.air<0&&q.landed>.45),named=JSON.stringify(o)
 for(const q of flat)for(const k of names)assert((q.by[k]??0)<most[k],`${k} makes a step of ${q.by[k]?.toFixed(2)} in tick ${q.tick} of ${named}`)
 // He slides when he digs his heels in, and at no other time: only the hoof of a canter or a gallop goes on into its print, for the six ticks after it touches, and then it stands. At a trot it goes on too, by three centimetres at 4.2 m/s, in every stride of it: arrives() in touchdown.ts takes it by his speed and not by his gait.
 const no=(t:number)=>run.rec.events.some(e=>e.type===Happens.Refusal&&Math.abs(e.tick-t)<120),held=stances.filter(q=>!no(q.tick))
 assert(held.length>40,`only ${held.length} steps`);for(const q of held){assert(q.slid<(q.gait>2?8.5:q.gait>1?4:3),`hoof ${q.limb} slides ${q.slid.toFixed(1)} cm into its print in tick ${q.tick} of ${named}`);assert(q.seen-q.core<2,`hoof ${q.limb} slides ${q.seen.toFixed(1)} cm from tick ${q.tick} of ${named}`)}
 console.log(`${named}: ${flat.length} small steps in ${run.rec.ticks} ticks, ${held.length} hooves on the ground, the worst goes ${Math.max(...held.map(q=>q.seen)).toFixed(1)} cm`)
}))
// Two moments of other horses in Paris. Something frightens Mistral at 7945, which made him hot in one tick, and his head went up by four
// centimetres with it. And from Orion the core wants one more short stride at 6619, after his forehand had come up already.
// On riding 26, which careers from before still ride: Vesper is tired at 10626 and trots, the leg wakes her up, and her head flew up by ten.
await Promise.all([[4,7850,8000],[1,6560,6680],[5,10560,10700,26]].map(async ([horse,from,to,version])=>{
 const {steps}=await whole(ridden({rider:'good',site:5,seed:2,tall:160,drops:11,horse,version:version??34}),{style:horse,from,to}),flat=steps.filter(q=>q.air<0&&q.landed>.45)
 for(const q of flat)for(const k of names)assert((q.by[k]??0)<most[k],`${k} makes a step of ${q.by[k]?.toFixed(2)} in tick ${q.tick} of horse ${horse}`)
 console.log(`horse ${horse}, ticks ${from} to ${to}: ${flat.length} small steps`)
}))
// Sent at a fence and stopped. Vesper dances while she stands, and in the tick in which she set off at 1938 that was cut off, 10 cm at the poll. And
// Sienna carries her neck upright as it is: when she said no at 3438 it flew back past upright.
// And Vesper sees the fence behind her for a moment at 6394 whenever she is sent on right in front of the wall: her neck went over by three degrees each time.
await Promise.all([[5,1880,1960],[2,3420,3500],[5,6380,6470]].map(async ([horse,from,to])=>{
 const {steps}=await whole(ridden({rider:'stop',horse,version:34}),{style:horse,from,to})
 for(const q of steps)for(const k of names)assert((q.by[k]??0)<most[k],`${k} makes a step of ${q.by[k]?.toFixed(2)} in tick ${q.tick} of horse ${horse}, stopped again and again`)
 console.log(`horse ${horse}, ticks ${from} to ${to}, stopped and sent on: ${steps.length} small steps`)
}))
// Up the two steps of a bank in the Highlands. The ground goes up by two thirds of a metre within a hand's breadth there, and trunk, neck and head
// went with it in two ticks: 14 cm at the poll. Between the landing on the upper step and the edge that he jumps down from he goes on quietly.
{
 const {steps}=await whole(ridden({land:206,before:true,rider:'good',seed:2,horse:3,version:27}),{style:3,from:9060,to:9260}),on=steps.filter(q=>q.air<0&&q.landed>.02)
 for(const q of on)for(const k of names)assert((q.by[k]??0)<most[k],`${k} makes a step of ${q.by[k]?.toFixed(2)} in tick ${q.tick} on the bank`)
 console.log(`on the bank: ${on.length} small steps`)
}
// He flies on the one lead and lands on the other, as he does out of many a line. The tail went over with it, 15 cm to the side in the tick of the touchdown.
await Promise.all([[5,8180,8260,30],[4,2660,2740,30],[0,9390,9470,26]].map(async ([horse,from,to,version])=>{
 const {steps}=await whole(ridden({rider:'good',site:5,seed:2,tall:160,drops:11,horse,version}),{style:horse,from,to})
 for(const q of steps)assert((q.by.tail??0)<most.tail,`the tail leaps by ${q.by.tail?.toFixed(1)} cm in tick ${q.tick} of horse ${horse}`)
 console.log(`horse ${horse}, landing on the other lead: his tail swings over`)
}))
// Take-offs out of the ordinary. Who has lost his way goes to a fence whose turn it is not: his horse did not gather himself for
// it, and the whole of him was thrown up by 14 cm as he went off. And who goes off in the middle of a stride, because the second
// part of a double came too soon, changes his lead in that tick: his back went over to the other side by 5 cm.
// The third is no take-off: he goes close by one fence, and all at once the core shows him the next. In the fourth he sees three of them one
// after the other on the way round a turn, before the first has let go of him. In the last he refuses, sets off again and stops after half a step.
await Promise.all([[{rider:'near',site:5,seed:4,tall:140,drops:4,horse:4},3850,4044],[{rider:'good',site:5,seed:1,tall:160,drops:7,horse:3},7060,7180],[{rider:'good',site:5,seed:1,tall:160,drops:7,horse:0,version:26},6120,6240],[{rider:'near',site:5,seed:2,tall:150,horse:1,version:32},8800,8940],[{rider:'near',site:3,seed:8,tall:145,horse:2,version:32},10400,10460]].map(async a=>{
 const [ride,from,to]=a as [{horse:number},number,number],{steps}=await whole(ridden({version:30,...ride} as never),{style:ride.horse,from,to})
 for(const q of steps)for(const k of names)assert((q.by[k]??0)<most[k],`${k} makes a step of ${q.by[k]?.toFixed(2)} in tick ${q.tick} of horse ${ride.horse}, out of the ordinary`)
 console.log(`horse ${ride.horse}, ticks ${from} to ${to}, out of the ordinary: ${steps.length} small steps`)
}))
