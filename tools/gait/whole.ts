// Whole rides, tick by tick, out of the pose that the game draws: what of him moves in a single tick, and which hoof slides over
// the ground while it stands. A dozen moments that somebody thought of never show what a rider meets in an hour.
//   npx tsx tools/gait/whole.ts '{"rider":"good","site":5,"seed":1,"tall":160,"drops":7}' '{"rider":"stop"}' …
// Every ride is asked for as in tools/shoot/scripted.ts. "from" and "to" ride a part of it, "style" is the horse, 0 to 5,
// and "horse" the same with the body that is his own. "step" and "off" show it as a screen does, whose pictures fall between the ticks:
// "step":2,"off":0.3 are 60 of them in a second. What a movement gains or loses is that of one tick then too.
import {Vector3} from 'three'
import {mare} from '../../tests/rig-canvas'
import {follow} from '../../web/horse/life'
import {PoseBuffer} from '../../web/pose'
import {pointAt,type PointName} from '../../web/horse/rig-points'
import {styles} from '../../web/horse/style-table'
import type {Run} from '../../web/run'
import {empty} from '../../web/sim'
import {ridden} from '../shoot/scripted'
const {pair}=await import('../../web/pair'),deg=180/Math.PI
// What one tick may add to a movement or take from it: centimetres and degrees. A blow is more than that, a mistake too.
export const most={croup:1.0,withers:1.0,poll:1.6,neck:.8,nose:1.0,trunk:.6,tips:.8,rolls:.8,tail:3} as const
export type What=keyof typeof most
export const names=Object.keys(most) as What[]
export type Step={tick:number,gait:number,air:number,landed:number,by:Partial<Record<What,number>>,events:number[],changed:string[]}
// A stance of one hoof: how far it went over the ground between the first and the last tick in which it had all the weight, by the
// core and in the picture, in centimetres, and how high the picture had it over the ground at most.
// slid: how far the hoof slides into its print in the first six ticks (web/horse/touchdown.ts). core and seen count from there on.
export type Stance={limb:number,tick:number,ticks:number,slid:number,core:number,seen:number,high:number,turn:number,grade:number,v:number,gait:number}
const hooves:PointName[]=['hindHoofL','foreHoofL','hindHoofR','foreHoofR']
export async function whole(run:Run,{style=0,horse=0,from=60,to=1e9,step=1,off=0,ground,see}:{style?:number,horse?:number,from?:number,to?:number,step?:number,off?:number,ground?:(x:number,v:number)=>number,see?:(now:Readonly<Record<What,number>>,s:Float32Array)=>void}={}){
 const actor=pair(await mare(true),horse,run.course.mode,true,run.course),buffer=new PoseBuffer(),bone=(n:string)=>actor.horse.skeleton.getBoneByName(n)!.matrixWorld.elements,steps:Step[]=[],stances:Stance[]=[]
 actor.way.manner=styles[style];actor.way.seed=style
 const p=(n:PointName)=>pointAt(actor.horse.skeleton,n,new Vector3()),last:Record<What,number>[]=[],on:({first:number,slid:number,core:[number,number],seen:Vector3,l:{tick:number,core:number,seen:number,high:number}[]}|undefined)[]=[]
 // Where the ends of his tail are, all of them together: they may swing to a side and not leap there.
 const hair=()=>actor.tail.ends.reduce((a,q)=>a.add(q),new Vector3()).divideScalar(actor.tail.ends.length).applyMatrix4(actor.tail.mesh.matrixWorld)
 run.seek(Math.max(0,from-120));let was=run.s.slice(),i=0
 for(let first=run.s[0]+1+off,t=first;t<Math.min(to,run.rec.ticks);t=first+ ++i*step){
  while(run.s[0]<t-1e-6){buffer.previous.set(run.s);run.step(empty())}
  const s=buffer.sample(run.s,t-run.s[0]+1,run.rec.version)
  follow(actor.way,{events:run.rec.events,c:run.course,version:run.rec.version,steps:run.rec.steps,start:run.rec.start} as never,s,s[0]/120,run.leanAt(s))
  actor.pose(s,t/120,0,run.landingAt(s),false,run.prepared,run.leanAt(s),run.lookAt(s),run.rec.version,run.shoesAt(s));actor.root.updateMatrixWorld(true)
  const e=actor.root.matrixWorld.elements,local=(v:Vector3)=>{const x=v.x-e[12],z=v.z-e[14],k=Math.hypot(e[0],e[2]);return {x:(x*e[0]+z*e[2])/k,y:v.y-e[13],z:(-x*e[2]+z*e[0])/k}}
  const [w,c,q,f,n]=(['withers','croup','poll','forehead','nose'] as const).map(k=>local(p(k))),spine=bone('Spine'),pelvis=bone('Pelvis'),tip=(m:number[])=>Math.atan2(m[1],Math.hypot(m[0],m[2]))*deg
  const now:Record<What,number>={croup:100*c.y,withers:100*w.y,poll:100*q.y,neck:Math.atan2(q.y-w.y,Math.hypot(q.x-w.x,q.z-w.z))*deg,nose:Math.atan2(n.x-f.x,f.y-n.y)*deg,trunk:tip(spine as never),tips:tip(pelvis as never),rolls:Math.asin(Math.max(-1,Math.min(1,pelvis[9]/Math.hypot(pelvis[8],pelvis[9],pelvis[10]))))*deg,tail:100*local(hair()).z}
  last.push(now);if(last.length>3)last.shift()
  if(t>from)see?.(now,s)
  if(last.length===3&&t>from){
   const by:Step['by']={};for(const k of names){const d=Math.abs(last[2][k]-2*last[1][k]+last[0][k])/step;if(d>most[k])by[k]=d}
   if(Object.keys(by).length){
    const changed:string[]=[];for(let i=1;i<s.length;i++){const d=Math.abs(s[i]-was[i]);if(![7,9,22].includes(i)&&d>.2&&d>.1*Math.abs(was[i]))changed.push(`${i}:${was[i].toFixed(2)}>${s[i].toFixed(2)}`)}
    steps.push({tick:t,gait:s[6],air:s[19],landed:run.landingAt(s),by,events:run.rec.events.filter(e=>Math.abs(e.tick-t)<4).map(e=>e.type),changed})
   }
  }
  was=s.slice()
  // The hooves. Forward is (sin, cos) of the heading, right of it (cos, -sin).
  const dx=Math.sin(s[3]),dv=Math.cos(s[3])
  for(let i=0;i<4;i++){
   const l=48+4*i,down=s[19]<0&&!!(s[15]&1<<i);if(!down){close(i);continue}
   const x=s[1]+dx*s[l]+dv*s[l+2],v=s[2]+dv*s[l]-dx*s[l+2],h=p(hooves[i]);on[i]??={first:t,slid:0,core:[x,v],seen:h,l:[]}
   const o=on[i]!;if(t-o.first===6){o.slid=100*Math.hypot(h.x-o.seen.x,h.z-o.seen.z);o.core=[x,v];o.seen=h;for(const q of o.l)q.core=q.seen=0}
   o.l.push({tick:t,core:100*Math.hypot(x-o.core[0],v-o.core[1]),seen:100*Math.hypot(h.x-o.seen.x,h.z-o.seen.z),high:100*(h.y-(ground?.(h.x,-h.z)??e[13]))})
  }
 }
 function close(i:number){
  const o=on[i],s=run.s;on[i]=undefined;if(!o||o.first<=from||o.l.length<6)return
  // The heel comes up over the toe in the last part of it, and that is no slide.
  const flat=o.l.slice(0,Math.ceil(.7*o.l.length));stances.push({limb:i,tick:o.first,ticks:o.l.length,slid:o.slid,core:Math.max(...flat.map(q=>q.core)),seen:Math.max(...flat.map(q=>q.seen)),high:Math.max(...flat.map(q=>q.high)),turn:s[32],grade:s[34]??0,v:s[4],gait:s[6]})
 }
 return {steps,stances}
}
if(process.argv[1]?.endsWith('whole.ts'))for(const a of process.argv.slice(2)){
 const o=JSON.parse(a),run=ridden(o),{steps,stances}=await whole(run,o),groups:Record<string,Step[]>={}
 for(const q of steps)(groups[q.air>=0?'in the air':q.landed<.45?'landing':'on the flat']??=[]).push(q)
 console.log(`== ${a} riding ${run.rec.version}, ${(run.rec.ticks/120).toFixed(0)} s`)
 for(const [k,l] of Object.entries(groups)){
  const worst=(q:Step)=>Math.max(...names.map(n=>(q.by[n]??0)/most[n]));l.sort((a,b)=>worst(b)-worst(a));console.log(` ${k}: ${l.length}`)
  for(const q of l.slice(0,o.show??8))console.log(`  ${q.tick} gait ${q.gait}${q.air>=0?` air ${q.air.toFixed(2)}`:` landed ${q.landed.toFixed(2)}`} ${names.filter(n=>q.by[n]).map(n=>n+' '+q.by[n]!.toFixed(2)).join(' ')} | ${q.changed.slice(0,9).join(' ')} | ${q.events}`)
 }
 for(let i=0;i<4;i++){const l=stances.filter(q=>q.limb===i).sort((a,b)=>b.seen-a.seen),m=(f:(q:Stance)=>number)=>l.reduce((x,q)=>x+f(q),0)/Math.max(1,l.length);if(l.length)console.log(` ${hooves[i]}: ${l.length} stances, slides ${m(q=>q.seen).toFixed(1)} cm (core ${m(q=>q.core).toFixed(1)}), worst ${l.slice(0,4).map(q=>`${q.seen.toFixed(1)}/${q.core.toFixed(1)} at ${q.tick} turn ${q.turn.toFixed(2)} v ${q.v.toFixed(1)} g${q.gait}`).join('; ')}`)}
}
