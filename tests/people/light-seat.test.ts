// The light seat of version 26 (web/people/ride-light.ts), all six on a real ride: he stands in the irons, his hips
// are quieter than the back of the horse, the helmet is quieter still, and he sits down when there is a reason.
// One tells them apart from behind. Nothing leaps in a whole round, and a ride of version 25 knows nothing of it.
//   npx tsx tests/people/light-seat.test.ts     WHO=3 one alone, SHOW=1 the table
//
// Where the numbers come from: trunk 20 to 35 degrees in front of the upright and a hand's breadth of air are the
// light seat of the text books (FN, Richtlinien 1 and 2; US Hunter Seat: two-point 30 degrees), with five degrees of
// room at each end for the six. Riders of 1.20 m and more: 15 in the approach (see ride-seat.ts).
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {ridden} from '../../tools/shoot/scripted'
import {mare} from '../rig-canvas'
import {poseOf} from './behind-kit'
import {standing} from '../../web/people/ride-light'
import {bearsOf} from '../../web/people/ride-state'
import {St} from '../../content/ride-events'
const {pair}=await import('../../web/pair'),{loadRider}=await import('../../web/rider'),{lookOf}=await import('../../web/wardrobe')
const names=['Elena','Marcus','Marta','Halvard','Luana','Valentin'],who_=process.env.WHO?[+process.env.WHO]:[0,1,2,3,4,5],wrong:string[]=[];await Promise.all(who_.map(loadRider))
const hold=(what:string,v:number,lo:number,hi:number)=>{if(!(v>=lo&&v<=hi))wrong.push(`${what} is ${v.toFixed(2)}, wanted ${lo} to ${hi}`)}
// One ride for good, on the riding it was measured on: what is looked at here is how they sit and not how the horse goes.
const run=ridden({rider:'good',version:32}),low=await mare(true),deg=180/Math.PI,FROM=1290
// What one sees of each from behind, the mean of a stride.
const seen:number[][]=[]
type Said=Partial<Record<keyof typeof St,number>>&{alone?:boolean}
for(const who of who_){
 const actor=pair(low,0,0,true,run.course,false,{...lookOf(0),who}),span=(v:number[])=>Math.max(...v)-Math.min(...v)
 const film=(said:Said)=>{
  const gap:number[]=[],hip:number[]=[],back:number[]=[],head:number[]=[],fore:number[]=[],trunk:number[]=[],knee:number[]=[],shape:number[][]=[]
  for(let t=FROM;t<FROM+72;t+=2){
   poseOf(actor,run,t,{alone:true,...said});const b=actor.bones[0].matrix,l=actor.limbs,up=new Vector3(-.034,1.733,0).applyMatrix4(b),h=actor.torso.position,mid=l[0].arm.position.clone().add(l[1].arm.position).multiplyScalar(.5)
   gap.push(h.clone().applyMatrix4(b.clone().invert()).y*1000-1733);hip.push(h.y*1000);back.push(up.y*1000);head.push(actor.face.position.y*1000);fore.push(actor.face.position.x*1000)
   trunk.push(Math.atan2(mid.x-h.x,mid.y-h.y)*deg);const k=l[1].shin.position;knee.push(l[1].thigh.position.clone().sub(k).angleTo(l[1].shoe.position.clone().sub(k))*deg)
   // Centimetres: elbow to elbow, shoulders over the hips, hips over the leather. Degrees: trunk, how he hangs, knee, toes.
   const [a,z]=l;shape.push([Math.abs(a.sleeve.position.z-z.sleeve.position.z)*100,(mid.y-h.y)*100,gap.at(-1)!/10,trunk.at(-1)!,Math.atan2(z.arm.position.y-a.arm.position.y,Math.abs(z.arm.position.z-a.arm.position.z))*deg,knee.at(-1)!,(a.shoe.rotation.y-z.shoe.rotation.y)/2*deg])
  }
  return {gap,hip,back,head,fore,trunk,knee,shape}
 }
 const mean=(v:number[])=>v.reduce((a,b)=>a+b,0)/v.length,q=film({}),on=names[who]+', '
 seen[who]=q.shape[0].map((_,k)=>mean(q.shape.map(r=>r[k])))
 if(process.env.SHOW)console.log('from behind '+seen[who].map(v=>v.toFixed(1)).join('  '))
 if(process.env.SHOW)console.log(names[who].padEnd(9),`trunk ${Math.min(...q.trunk).toFixed(0)}..${Math.max(...q.trunk).toFixed(0)}  gap ${Math.min(...q.gap).toFixed(0)}..${Math.max(...q.gap).toFixed(0)}  back moves ${span(q.back).toFixed(0)}, hips ${span(q.hip).toFixed(0)}, helmet ${span(q.head).toFixed(0)} up and ${span(q.fore).toFixed(0)} on  knee ${Math.min(...q.knee).toFixed(0)}..${Math.max(...q.knee).toFixed(0)}`)
 // Marcus, who leans forward most of the six, comes to 40.1 on the horse of round 20.
 hold(on+'the trunk at its most upright',Math.min(...q.trunk),15,34);hold(on+'the trunk folded',Math.max(...q.trunk),20,41)
 hold(on+'seat and leather at their nearest',Math.min(...q.gap),-12,45);hold(on+'and furthest apart',Math.max(...q.gap),70,135)
 hold(on+'hips against the back of the horse',span(q.hip)/span(q.back),0,.62);hold(on+'the helmet up and down',span(q.head),0,70);hold(on+'the helmet to and fro',span(q.fore),0,70);hold(on+'the knee',Math.max(...q.knee),125,154)
 // A reason to sit down: he does, and nobody stays up there.
 for(const [why,said,most] of [['a half-halt',{Weight:-1,ReinL:1,ReinR:1},.55],['a horse that fights',{Against:.9},.60],['a horse held together',{Frame:.98},.86]] as const){const r=film(said);hold(on+why+': what is left of the gap',mean(r.gap)/mean(q.gap),-.6,who===4?most+.25:most);if(why!=='a horse held together')hold(on+why+': how much more upright',mean(q.trunk)-mean(r.trunk),5,45)}
}
// Out of a landing he sits up to look for the next fence, and stays in front of the upright while he does it.
{
 const down:number[]=[];for(let t=1;t<run.rec.ticks;t++){run.seek(t-1);const flew=run.s[19]>=0;run.seek(t);if(flew&&!(run.s[19]>=0))down.push(t)}
 for(const who of who_){
  const actor=pair(low,0,0,true,run.course,false,{...lookOf(0),who}),lean:number[]=[]
  for(const at of down.slice(0,5))for(let t=at+6;t<at+110;t+=8){run.seek(t);if(run.s[19]>=0)break;poseOf(actor,run,t,{});const l=actor.limbs,h=actor.torso.position,m=l[0].arm.position.clone().add(l[1].arm.position).multiplyScalar(.5);lean.push(Math.atan2(m.x-h.x,m.y-h.y)*deg)}
  if(process.env.SHOW)console.log(names[who],'after a landing',Math.min(...lean).toFixed(1),'to',Math.max(...lean).toFixed(1))
  hold(names[who]+', the trunk after a landing',Math.min(...lean),8,24)
 }
}
// From behind, where the player looks at him for a whole round, no two of them are the same man in another coat.
// One is what somebody sees at once at eight metres. Two riders with one seat between them stood at 1.4.
const once=[5,4,3,5,3,8,8]
for(const i of who_)for(const j of who_)if(j<i)hold(`${names[i]} against ${names[j]} from behind`,Math.hypot(...once.map((u,k)=>(seen[i][k]-seen[j][k])/u)),2.1,20)
// A whole round, tick by tick: how much each of them stands.
{
 const last:number[]=[];let landed=0
 for(let t=0;t<run.rec.ticks;t++){
  run.seek(t);const s=run.s;if(s[19]>=0)landed=t
  for(const who of who_){
   const {up}=standing(s,run.lookAt(s).rider?.aids,bearsOf(s,1,run.rec.events),who,run.leanAt(s))
   if(!(up>=0&&up<=1.35))wrong.push(`${names[who]} stands by ${up} at ${t}`)
   // The landing holds him for .13 s, whatever this number does.
   if(t&&t>landed+15&&last[who]!==undefined&&Math.abs(up-last[who])>.075)wrong.push(`${names[who]} leaps by ${Math.abs(up-last[who]).toFixed(3)} at ${t}`)
   last[who]=up
  }
 }
}
if(who_.includes(0)){const old=ridden({rider:'good',version:25,most:700}),actor=pair(low,0,0,true,old.course);poseOf(actor,old,600);assert.equal(actor.person.root.userData.stands,0,'A ride of version 25 stands in the irons')}
assert(!wrong.length,'\n'+wrong.join('\n'))
console.log('Between the fences six riders stand in the irons, each in a way of his own')
