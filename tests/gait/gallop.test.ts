// The gallop across country, on a whole ride over the hills of the Highlands, beside a real racehorse (docs/gaits.md).
// Until riding 26 the head went up and down by half a metre in every stride, crest and back were one line, uphill,
// downhill and tired looked the same, and downhill a hind foot jumped up by 12 cm from one tick to the next.
import assert from 'node:assert/strict'
import {gallop} from '../../tools/gait/gallop'

// Twelve strides of each: with six, the withers of a tired horse went 1.4 cm more or 2.2, depending on where the rider was on his way.
const {flat,uphill,downhill,tired}=await gallop({most:12}),all=Object.entries({flat,uphill,downhill,tired})
const within=(name:string,x:number,a:number,b:number)=>assert(x>=a&&x<=b,`${name}: ${x.toFixed(1)}, should be ${a} to ${b}`)
for(const [where,r] of all){
 assert(r.n>=5,`${where}: only ${r.n} strides to look at`)
 within(where+', head up and down, cm',r.poll,17,where==='tired'?34:29);within(where+', hips tip, degrees',r.tips,18,29)
 within(where+', croup up and down, cm',r.croup,10,22);within(where+', withers up and down, cm',r.withers,11,22)
 within(where+', a stifle in 1/60 s, degrees',r.shuts,0,26)
}
within('flat, neck above level',flat.carries,19,28);within('flat, nose ahead of the plumb line',flat.face,28,50)
// The rider behind him sees where he goes and what is left of him.
assert(flat.carries-uphill.carries>6,'uphill the neck does not go down');assert(downhill.carries-uphill.carries>10,'uphill and downhill look the same')
assert(flat.carries-tired.carries>8&&tired.withers>flat.withers+1.5,'at the end of the way he goes as at the start')
console.log(`The gallop is that of a horse: head ${flat.poll.toFixed(0)} cm, neck ${uphill.carries.toFixed(0)} degrees up a hill, ${flat.carries.toFixed(0)} on the flat, ${downhill.carries.toFixed(0)} down it, ${tired.carries.toFixed(0)} when he is tired`)
