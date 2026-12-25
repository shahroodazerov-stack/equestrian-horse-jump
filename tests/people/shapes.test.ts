// The big shapes of web/people/ride-shape.ts, through the lens behind him: from one still picture one has to know whether he
// gallops, turns, waits for the fence, is over it or has just landed. A critic had held six pictures of one round side by
// side, and it was the same back in all of them: the helmet at one height to within four hundredths.
//   npx tsx tests/people/shapes.test.ts     WHO=3 one alone, SHOW=1 the table
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {ridden} from '../../tools/shoot/scripted'
import {mare} from '../rig-canvas'
import {poseOf} from './behind-kit'
import {stands} from '../../web/view/follow'
const {pair}=await import('../../web/pair'),{loadRider}=await import('../../web/rider'),{lookOf}=await import('../../web/wardrobe')
const names=['Elena','Marcus','Marta','Halvard','Luana','Valentin'],who_=process.env.WHO?[+process.env.WHO]:[0,1,2,3,4,5],wrong:string[]=[];await Promise.all(who_.map(loadRider))
const hold=(what:string,v:number,lo:number,hi:number)=>{if(!(v>=lo&&v<=hi))wrong.push(`${what} is ${v.toFixed(2)}, wanted ${lo} to ${hi}`)}
const run=ridden({rider:'good',version:32}),low=await mare(true),deg=180/Math.PI
// Which moment a tick belongs to, by what the riding says and not by what he does.
type When='room'|'turn'|'waits'|'flight'|'lands'
const when:Record<When,number[]>={room:[],turn:[],waits:[],flight:[],lands:[]}
let landed=-999,flew=false,round=0
for(let t=1;t<run.rec.ticks;t++){
 run.seek(t);const s=run.s,air=s[19]>=0,since=(t-landed)/120,d=s[21],v=s[4];if(flew&&!air)landed=t;flew=air
 // For how long he has been in the same turn: the lean of a body follows after a moment.
 const lean=v*s[32]/9.81;round=!air&&Math.abs(lean)>.24?round*lean>0?round+Math.sign(lean):Math.sign(lean):0
 if(s[29]||v<5||t%3)continue
 if(air){if(s[19]>.50&&s[19]<.72)when.flight.push(t)}
 else if(since<.30){if(since>.10)when.lands.push(t)}
 else if(Math.abs(round)>54)when.turn.push(t)
 else if(Math.abs(lean)<.08&&since>1.1){if(d>17)when.room.push(t);else if(d<8.5&&d>5.2)when.waits.push(t)}
}
for(const [k,v] of Object.entries(when))assert(v.length>=6,`The ride has only ${v.length} ticks for ${k}`)
// Where a place is in the picture, in hundredths of the height of the pair as the lens sees it at the halt.
const {back,high,side}=stands.free,seen=(p:Vector3)=>{const k=back/(p.x+back)*100/2.55;return [(p.z-side)*k,(p.y-high)*k]}
const mean=(v:number[])=>v.reduce((a,b)=>a+b,0)/v.length,kinds=Object.keys(when) as When[]
for(const who of who_){
 const actor=pair(low,0,0,true,run.course,false,{...lookOf(0),who}),of={} as Record<When,number[]>
 for(const k of kinds){
  const all=when[k],every=Math.max(1,Math.floor(all.length/26)),rows=all.filter((_,i)=>!(i%every)).map(t=>{
   poseOf(actor,run,t);const l=actor.limbs,h=actor.torso.position,top=seen(actor.face.position.clone().add(new Vector3(0,.13,0))),hip=seen(h),L=seen(l[0].arm.position),R=seen(l[1].arm.position),mid=l[0].arm.position.clone().add(l[1].arm.position).multiplyScalar(.5)
   const inward=Math.sign(run.s[32]),gap=h.clone().applyMatrix4(actor.bones[0].matrix.clone().invert()).y*100-173.3
   // Helmet over the hips. The shoulder of the inside under the other one, degrees. Air under the seat, centimetres. The trunk
   // in front of the upright, degrees. From elbow to elbow. How far the helmet stands beside the hips.
   return [top[1]-hip[1],k==='turn'?-Math.atan2(R[1]-L[1],R[0]-L[0])*deg*inward:Math.abs(Math.atan2(R[1]-L[1],R[0]-L[0])*deg)*.5,gap,Math.atan2(mid.x-h.x,mid.y-h.y)*deg,seen(l[1].sleeve.position)[0]-seen(l[0].sleeve.position)[0],k==='turn'?(top[0]-hip[0]-1)*inward:0]
  });of[k]=rows[0].map((_,i)=>mean(rows.map(r=>r[i])))
 }
 if(process.env.SHOW)for(const k of kinds)console.log(names[who].padEnd(9),k.padEnd(7),String(when[k].length).padStart(4),of[k].map(v=>v.toFixed(1).padStart(6)).join(''))
 const on=names[who]+', '
 hold(on+'the trunk with room ahead',of.room[3],30,44);hold(on+'the trunk while he waits',of.waits[3],0,16);hold(on+'the helmet with room ahead against the one while he waits',of.room[0]/of.waits[0],.66,.88)
 hold(on+'the helmet over the fence against the one while he waits',of.flight[0]/of.waits[0],.30,.66)
 hold(on+'the inside shoulder in a turn',of.turn[1],7,24)
 // One is what somebody sees at once. Every moment against every other one.
 const once=[2.0,4,4,8,3,4]
 for(const a of kinds)for(const b of kinds)if(a<b)hold(`${on}${a} against ${b}`,Math.hypot(...once.map((u,i)=>(of[a][i]-of[b][i])/u)),1.6,99)
}
assert(!wrong.length,'\n'+wrong.join('\n'))
console.log('From behind one sees whether he has room, turns, waits, flies or lands')
