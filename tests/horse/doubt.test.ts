// What he says a stride before he falls out of the canter or will not go to the fence. A doubt the core says from
// version 27 on, a dying canter from 30 on. Before that a dying canter is guessed and shown weakly, and a doubt never.
import assert from 'node:assert/strict'
import {ridden} from '../../tools/shoot/scripted'
import {tracer} from '../../tools/shoot/trace'
import {St} from '../../content/ride-events'
import {doubting,unsure,wavering} from '../../web/horse/doubt'
import {told} from '../../web/horse/gait-change'
import {blank,bounded,calm,type Mood,type Way} from '../../web/horse/reactions'
import {follow} from '../../web/horse/life'
import {styles} from '../../web/horse/style-table'
const state=(said:Record<number,number>={})=>{const s=new Float32Array(192);s[4]=5.8;s[5]=s[6]=3;s[7]=.4;s[10]=1.6;s[19]=-1;for(const k in said)s[k]=said[k];return s}
const size=(m:Mood)=>Math.max(...(Object.values(m).flat() as number[]).map(Math.abs)),of=(said:Record<number,number>,version:number,free=1)=>{const m=blank();unsure(m,state(said),version,free,3.1,1);return m}
// Older ridings have nothing in these places, and what stands there by chance is not read.
for(const v of [23,24,25,26])assert.equal(size(of({[St.Fades]:1,[St.Wavers]:1},v)),0)
assert.equal(size(of({4:3.2},told)),0,'30 says it itself, and nobody guesses');assert.equal(size(of({[St.Wavers]:1},told,0)),0,'over a fence he has decided')
// The guess: only slow, only without the leg, never near a fence, never as strong as what the core says.
for(const v of [25,26]){
 assert(wavering(state({4:4.2}),v)>.2&&wavering(state({4:4.2}),v)<.6);assert.equal(wavering(state({4:5.2}),v),0);assert.equal(wavering(state({4:4.2,[St.Leg]:.5}),v),0);assert.equal(wavering(state({4:4.2,36:.6}),v),0);assert.equal(wavering(state({4:3,6:2}),v),0)
 assert.equal(doubting(state({4:3,[St.Wavers]:1}),v),0)
}
// What one sees: the back goes hollow and the steps short, or the neck goes up and the quarters stay behind him.
const waver=of({[St.Fades]:1},told),doubt=bounded(of({[St.Wavers]:1},told))
assert(waver.arch<-.01&&waver.step<-.15&&Math.min(...waver.ears)<-.9&&Math.max(...waver.ears)>-.1,'he does not ask for the leg')
assert(doubt.neck>.25&&doubt.ears.every(e=>e>.9)&&doubt.tuck>.12&&doubt.ahead<-.05,'he does not suck back from the fence')
// On the horse: they come up over a stride, and he is saved or is not, with no jerk and no leg pulled out.
const run=ridden({rider:'paces'}),ramp=(t:number,a:number,b:number)=>{const x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x)}
const bare:number[]=[]
for(const [name,place] of [['nothing',0],['wavers',St.Fades],['doubts',St.Wavers]] as const){
 let now=0;const f=await tracer(run,{version:told,lay:s=>{s[St.Changed]=5;s[St.Before]=2;if(place)s[place]=ramp(now,860,930)*(1-ramp(now,990,1050))}}),rows=[]
 for(now=850;now<1060;now++)rows.push(f(now))
 // A foreleg that the core picks up early turns by 17 degrees in this ride whatever he feels: only what comes on top counts.
 if(!place){bare.push(...rows.map(r=>r.turn));continue}
 let jerk=0,socket=0,turn=0,slide=0
 rows.forEach((r,i)=>{socket=Math.max(socket,r.socket);turn=Math.max(turn,r.turn-bare[i]);slide=Math.max(slide,r.slide);if(i>1)for(const k of ['neck','trunk','head','croup'] as const)jerk=Math.max(jerk,Math.abs(r[k]-2*rows[i-1][k]+rows[i-2][k]))})
 // At a walk a hoof runs into its print over the first three ticks, by up to nine millimetres. It stopped dead there before.
 console.log(name,'jerk',jerk.toFixed(2),'socket',socket.toFixed(1),'fastest joint, more than without',turn.toFixed(1));assert(jerk<1.1&&socket<19&&turn<4&&slide<1,`${name}: jerk ${jerk}, socket ${socket}, turn ${turn}, slide ${slide}`)
}
// Only the fence that he goes to. The core works a doubt out for whatever he has in sight: before fence 6 in Paris he looks past one that is not his
// turn, it says 1.0, and he shied from nothing in every round. In front of the wall at which he does stop it is all there half a second later, and
// from behind one sees it: his head comes out beside the rider and his croup goes down.
{
 const eye=(run:ReturnType<typeof ridden>)=>{const way:Way={form:styles[0],manner:styles[0],mood:calm,back:{rise:0,push:0,roll:0,side:0,turn:0,across:0,tilt:0}};return (from:number,to:number)=>{let shows=0,says=0,bend=0,sink=0
  for(let t=from;t<to;t++){run.seek(t);follow(way,{events:run.rec.events,c:run.course,version:run.rec.version,steps:run.rec.steps,start:run.rec.start} as never,run.s,t/120,run.leanAt());says=Math.max(says,run.s[St.Wavers]);shows=Math.max(shows,doubting(run.s,run.rec.version));bend=Math.max(bend,Math.abs(way.mood.bend));sink=Math.max(sink,way.mood.sink)}
  return {says,shows,bend,sink}}}
 const past=eye(ridden({rider:'near',site:5,seed:1,tall:150,version:34}))(3960,4130),wall=eye(ridden({rider:'stop',version:34}))(1330,1440)
 console.log('looks past a fence: the core says',past.says.toFixed(2),'he shows',past.shows.toFixed(2),'| goes to the wall:',wall.says.toFixed(2),wall.shows.toFixed(2),'neck to the side',wall.bend.toFixed(2),'sinks',wall.sink.toFixed(3))
 assert(past.says>.9&&past.shows<.1,'he doubts a fence that is not his turn');assert(wall.shows>.9&&wall.bend>.35&&wall.sink>.1,'nobody sees from behind that he doubts')
}
