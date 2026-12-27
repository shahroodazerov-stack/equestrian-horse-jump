// Which fence decided the round. The list is read from the top, and the first
// kind that happened gives the fence. A kind can happen at several fences: then
// `best` says which of them counts.
import type {Course} from '../../../content/courses'
import {label} from '../../../content/courses'
import {tr} from '../../../content/text'
import {allows} from '../../interface/verdict'
import {ways,type Way} from '../facts'
import type {Jump} from '../moments'
import type {Against} from './against'
import type {At,Effort,Stock} from './stock'
import {largest,study,type Said,type Study} from './why'
export type Kind='out'|'rail'|'water'|'stop'|'lost'|'touch'|'turn'|'bold'|'last'
// `what` is the same as `head` without the number of the fence, for the label that has it in a cell of its own.
export type Decisive={gate:number,label:string,what:string,kind:Kind,from:number,to:number,study:Study,head:string,say:Said[],bend?:Bend}
// The turn before the fence: the ticks between which he goes round, and the tightest place of it.
export type Bend={from:number,to:number,tight:number,at:At}
type Round={course:Course,film:Stock,done:boolean,way:Map<number,Way>,foe?:Against}
const land=70,runIn=170 // ticks of the canter behind the fence and in front of it
// How much shorter the turn before a fence was than the track, in metres of radius.
const saved=(r:Round,j:Jump)=>Math.abs(j.turn)>60?(r.way.get(j.gate)?.radius??0)-j.radius:0
const omitted=(j:Jump)=>j.related&&j.part<2&&j.walked>3?j.walked-j.strides:0
const far=(j:Jump)=>Math.max(0,(j.report?.off??j.spot)-.3)
// The rider went with the horse. Where the horse jumped without them (or they went first, or caught it in the mouth) nothing is praised, however
// far the horse flew: the same limits as the words on the ride have. Rides from before revision 25 say nothing about it.
export const together=(e:Effort)=>Math.abs(e.jump?.report?.fold??0)<=allows.fold&&(e.jump?.report?.mouth??0)<=allows.mouth
const hard=(e:Effort)=>Math.max(...e.touches.map(t=>t.depth))
// Seconds that somebody who was beaten on the clock lost on the way to this fence.
const lost=(r:Round,e:Effort)=>{const q=e.jump&&r.foe?.legs.get(e.gate);return q&&q.mine-q.his}
// What is praised has won time, wherever that is known.
const won=(r:Round,e:Effort)=>(lost(r,e)??-1)<0
type Rule={kind:Kind,is:(e:Effort,r:Round)=>boolean,best:(e:Effort,r:Round)=>number}
export const rules:Rule[]=[
 // A round that ended at a fence was decided there and nowhere else.
 {kind:'out',is:(e,r)=>!r.done&&!!e.stop&&e===r.film.efforts.at(-1),best:()=>0},
 // Of several rails the one with the clearest reason: it has the most to teach.
 {kind:'rail',is:e=>!!e.jump?.down,best:(e,r)=>e.jump!.report?.cause&&e.jump!.report.cause!=='none'?1+Math.abs(e.jump!.report.off??0):largest(e.jump!,r.course.g[e.gate].w).clear},
 {kind:'water',is:e=>!!e.jump?.wet,best:()=>0},
 {kind:'stop',is:e=>!!e.stop,best:()=>0},
 // Nobody touched a pole of his that fell, and somebody else was quicker: then it is the way on which the most time went.
 {kind:'lost',is:(e,r)=>(lost(r,e)??0)>=.3,best:(e,r)=>lost(r,e)!},
 {kind:'touch',is:e=>!!e.touches.length,best:hard},
 // A clear round is won by a bolder distance or a shorter turn than the track asks for.
 {kind:'bold',is:(e,r)=>!!e.jump&&(omitted(e.jump)>0||far(e.jump)>0)&&together(e)&&won(r,e),best:e=>omitted(e.jump!)+far(e.jump!)},
 // The turn has to lead to the fence. After a gallop of six seconds nobody sees the two together.
 {kind:'turn',is:(e,r)=>!!e.jump&&e.jump.radius<16&&saved(r,e.jump)>.8&&near(r.film,e)&&together(e)&&won(r,e),best:(e,r)=>saved(r,e.jump!)},
 // The last fence, or the last one at which the two were together.
 {kind:'last',is:()=>true,best:(e,r)=>r.film.efforts.indexOf(e)+(together(e)?1000:0)}
]
const names:Record<Exclude<Kind,'lost'>,()=>string>={out:()=>tr`Eliminated`,rail:()=>tr`Rail down`,water:()=>tr`Foot in the water`,stop:()=>tr`Refusal`,touch:()=>tr`Touched`,turn:()=>tr`Shortest turn`,bold:()=>tr`Stride left out`,last:()=>tr`Last fence`}
// What a good fence gained, before the words about the jump itself.
const gained:Partial<Record<Kind,(j:Jump,r:Round,s:Study)=>string>>={
 turn:(j,r)=>tr`Turned on ${j.radius.toFixed(1)} m. The track gives ${r.way.get(j.gate)!.radius.toFixed(1)} m.`,
 bold:(j,_,s)=>omitted(j)>0?tr`${j.strides} strides where the course walks ${j.walked}.`:s.take?tr`Takes off ${s.take.metres.toFixed(1)} m in front of it.`:''
}
export function decisive(film:Stock,done:boolean,foe?:Against):Decisive|undefined{
 const course=film.course,r:Round={course,film,done,way:new Map(ways(course).map(w=>[w.i,w])),...(foe?{foe}:{})}
 for(const {kind,is,best} of rules){
  const all=film.efforts.filter(e=>is(e,r));if(!all.length)continue
  return about(film,all.reduce((a,b)=>best(b,r)>best(a,r)?b:a),kind,r)
 }
}
// The same for a fence that the player picked.
export function chosen(film:Stock,e:Effort):Decisive{
 const kind=rules.find(q=>['rail','water','stop','touch'].includes(q.kind)&&q.is(e,{} as Round))?.kind
 const d=about(film,e,kind??'last',{course:film.course,film,done:true,way:new Map()})
 return kind?d:{...d,head:tr`Fence ${d.label}`,what:tr`Clear`}
}
function about(film:Stock,e:Effort,kind:Kind,r:Round):Decisive{
 const s=study(film.course,film,e),name=label(film.course.g[e.gate]).replace(' • wide','')
 // A turn is shown from the landing before it, or not much earlier than it begins.
 const bend=kind==='turn'||kind==='lost'&&Math.abs(e.jump!.turn)>60&&near(film,e)?bendOf(film,landing(film,e),e.lift-40):undefined
 const start=Math.max(0,bend?Math.max(landing(film,e),Math.min(e.lift-600,bend.tight-200)):e.lift-runIn)
 const plus=e.jump?gained[kind]?.(e.jump,r,s):undefined,leg=kind==='lost'?r.foe!.legs.get(e.gate)!:undefined
 const what=leg?tr`${(leg.mine-leg.his).toFixed(2)} s lost`:kind==='touch'&&film.course.mode===2?tr`Touched`:kind==='bold'&&!omitted(e.jump!)?tr`Long take-off`:kind==='last'&&!e.jump?.last?tr`Clear`:names[kind as Exclude<Kind,'lost'>]()
 return {gate:e.gate,label:name,what,kind,from:start,to:Math.min(film.ticks,e.down+(e.stop?110:land)),study:s,head:tr`Fence ${name}`+', '+what,say:leg?[{when:'before',text:tr`${leg.mine.toFixed(2)} s from fence ${leg.from}. ${r.foe!.name} needs ${leg.his.toFixed(2)} s.`}]:[...plus?[{when:'before' as const,text:plus}]:[],...s.say],...bend?{bend}:{}}
}
// Whether the turn leads to the fence.
const near=(film:Stock,e:Effort)=>e.lift-bendOf(film,landing(film,e),e.lift-40).tight<500
const landing=(film:Stock,e:Effort)=>Math.max(0,(film.efforts[film.efforts.indexOf(e)-1]?.down??0)-10)
function bendOf(film:Stock,from:number,to:number):Bend{
 const round=(t:number)=>{const w=film.yaw(t)-film.yaw(t-1);return Math.atan2(Math.sin(w),Math.cos(w))}
 // The shortest radius, as the reader measures it.
 let best=Infinity,tight=from
 for(let t=from+1;t<to;t++){const a=film.body(t-1),b=film.body(t),d=Math.hypot(b[0]-a[0],b[2]-a[2]),r=d/Math.max(1e-6,Math.abs(round(t)));if(d>.02&&r<best){best=r;tight=t}}
 // From there back and on, as long as he still goes round to the same side.
 const way=Math.sign(round(tight)),all:number[]=[];let sum=0
 for(let t=from+1;t<to;t++)all.push(sum+=round(t)*way)
 const k=tight-from-1;let low=k,high=k
 for(let i=k;i>=0;i--)if(all[i]<all[low])low=i
 for(let i=k;i<all.length;i++)if(all[i]>all[high])high=i
 // Without the first and the last hint of it.
 const a=all[low],b=all[high],hint=.08*(b-a),p=film.body(tight)
 while(low<k&&all[low]<a+hint)low++
 while(high>k&&all[high-1]>b-hint)high--
 // A wide curve can go on for a long time before and after the place that counts.
 return {from:Math.max(from+1+low,tight-250),to:Math.min(from+1+high,tight+250),tight,at:[p[0],.1,p[2]]}
}
