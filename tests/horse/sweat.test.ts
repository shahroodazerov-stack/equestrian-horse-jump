// Work shows: dry at the first fence, wet at the finish, streaming after the country, and more
// of it in the sun of Florida than in a hall in winter. It never goes back during a ride.
import assert from 'node:assert/strict'
import {ridden} from '../../tools/shoot/scripted'
import {sweated,warmth} from '../../web/horse/sweat'
import {stops,visit} from '../../content/circuit'
import {placeAt} from '../../content/season-plan'
import {Happens} from '../../content/ride-events'

const out={x:0,y:0,z:0,set(x:number,y:number,z:number){this.x=x;this.y=y;this.z=z}}
const site=(id:string)=>stops.findIndex((_,i)=>placeAt(i)?.id===id)
const at=(id:string,run:ReturnType<typeof ridden>)=>visit(run.rec.c,site(id),0,stops[site(id)].sand)
for(const [name,run] of [['ring',ridden({rider:'good',ring:3})],['country',ridden({rider:'guided',land:203})]] as const){
 const c=name==='ring'?at('dublin',run):run.rec.c,end=run.rec.events.at(-1)!.tick,jump=run.rec.events.find(e=>e.type===Happens.TakeOff)!.tick,seen:number[]=[]
 for(let t=0;t<=end;t+=Math.round(end/60)){run.seek(t);sweated(run.s,c,out);if(seen.length)assert(out.x>=seen.at(-1)!-1e-6,`${name}: he dries at tick ${t}`);seen.push(out.x)}
 run.seek(jump);sweated(run.s,c,out);const first=out.x;run.seek(end);sweated(run.s,c,out)
 console.log(name,'at the first fence',first.toFixed(2),'at the finish',out.x.toFixed(2),'lather',out.y.toFixed(2),'blown',out.z.toFixed(2))
 assert(first<.15,'wet at the first fence');if(name==='ring')assert(out.x>.55&&out.x<.9&&out.y>.3);else assert(out.x>.9&&out.y>.9)
}
const run=ridden({rider:'good',ring:3}),warm=(id:string)=>warmth(at(id,run))
console.log('Geneva',warm('geneva').toFixed(2),'Hamburg',warm('hamburg').toFixed(2),'Dublin',warm('dublin').toFixed(2),'Miami',warm('miami').toFixed(2),'Athens',warm('athens').toFixed(2))
assert(warm('geneva')<warm('dublin')&&warm('dublin')+.2<warm('miami'));assert.equal(warmth(undefined),1)
// The shortest round there is, in a cool hall: from the sixth fence his rider sees a darker neck, at the last one everybody does.
const hall=at('geneva',ridden({rider:'good',ring:5})),short=ridden({rider:'good',ring:5}),offs=short.rec.events.filter(e=>e.type===Happens.TakeOff).map(e=>e.tick),wet=offs.map(t=>{short.seek(t);sweated(short.s,hall,out);return out.x})
console.log('short round indoors',wet.map(x=>x.toFixed(2)).join(' '));assert(wet[0]<.15&&wet.at(-1)!>.6)
