// Which fence decided the round. The list is read from the top, and the first
// kind that happened gives the fence. A kind can happen at several fences: then
// `best` says which of them counts.
import type {Course} from '../../../content/courses'
import {label} from '../../../content/courses'
import {tr} from '../../../content/text'
import {ways,type Way} from '../facts'
import type {Jump} from '../moments'
import type {Effort,Stock} from './stock'
import {largest,study,type Said,type Study} from './why'
export type Kind='out'|'rail'|'water'|'stop'|'touch'|'turn'|'bold'|'last'
export type Decisive={gate:number,label:string,kind:Kind,from:number,to:number,study:Study,head:string,say:Said[]}
type Round={course:Course,film:Stock,done:boolean,way:Map<number,Way>}
const land=70,runIn=170 // ticks of the canter behind the fence and in front of it
// How much shorter the turn before a fence was than the track, in metres of radius.
const saved=(r:Round,j:Jump)=>Math.abs(j.turn)>60?(r.way.get(j.gate)?.radius??0)-j.radius:0
const omitted=(j:Jump)=>j.related&&j.part<2&&j.walked>3?j.walked-j.strides:0
const far=(j:Jump)=>Math.max(0,(j.report?.off??j.spot)-.3)
const hard=(e:Effort)=>Math.max(...e.touches.map(t=>t.depth))
type Rule={kind:Kind,is:(e:Effort,r:Round)=>boolean,best:(e:Effort,r:Round)=>number}
export const rules:Rule[]=[
 // A round that ended at a fence was decided there and nowhere else.
 {kind:'out',is:(e,r)=>!r.done&&!!e.stop&&e===r.film.efforts.at(-1),best:()=>0},
 // Of several rails the one with the clearest reason: it has the most to teach.
 {kind:'rail',is:e=>!!e.jump?.down,best:(e,r)=>e.jump!.report?.cause&&e.jump!.report.cause!=='none'?1+Math.abs(e.jump!.report.off??0):largest(e.jump!,r.course.g[e.gate].w).clear},
 {kind:'water',is:e=>!!e.jump?.wet,best:()=>0},
 {kind:'stop',is:e=>!!e.stop,best:()=>0},
 {kind:'touch',is:e=>!!e.touches.length,best:hard},
 // A clear round is won by a bolder distance or a shorter turn than the track asks for.
 {kind:'bold',is:e=>!!e.jump&&(omitted(e.jump)>0||far(e.jump)>0),best:e=>omitted(e.jump!)+far(e.jump!)},
 {kind:'turn',is:(e,r)=>!!e.jump&&e.jump.radius<16&&saved(r,e.jump)>.8,best:(e,r)=>saved(r,e.jump!)},
 {kind:'last',is:()=>true,best:(e,r)=>r.film.efforts.indexOf(e)}
]
const names:Record<Kind,()=>string>={out:()=>tr`Eliminated`,rail:()=>tr`Rail down`,water:()=>tr`Foot in the water`,stop:()=>tr`Refusal`,touch:()=>tr`Touched, and it stayed up`,turn:()=>tr`The shortest turn`,bold:()=>tr`The bold distance`,last:()=>tr`The last fence`}
// What a good fence gained, before the words about the jump itself.
const gained:Partial<Record<Kind,(j:Jump,r:Round)=>string>>={
 turn:(j,r)=>tr`Turned on ${j.radius.toFixed(1)} m. The track gives ${r.way.get(j.gate)!.radius.toFixed(1)} m.`,
 bold:j=>omitted(j)>0?tr`${j.strides} strides where the course walks ${j.walked}.`:tr`Took off a long way out, and it held.`
}
export function decisive(film:Stock,done:boolean):Decisive|undefined{
 const course=film.course,r:Round={course,film,done,way:new Map(ways(course).map(w=>[w.i,w]))}
 for(const {kind,is,best} of rules){
  const all=film.efforts.filter(e=>is(e,r));if(!all.length)continue
  return about(film,all.reduce((a,b)=>best(b,r)>best(a,r)?b:a),kind,r)
 }
}
// The same for a fence that the player picked.
export function chosen(film:Stock,e:Effort):Decisive{
 const kind=rules.find(q=>['rail','water','stop','touch'].includes(q.kind)&&q.is(e,{} as Round))?.kind
 const d=about(film,e,kind??'last',{course:film.course,film,done:true,way:new Map()})
 return kind?d:{...d,head:tr`Fence ${d.label}`}
}
function about(film:Stock,e:Effort,kind:Kind,r:Round):Decisive{
 const s=study(film.course,film,e),name=label(film.course.g[e.gate]).replace(' • wide',''),before=film.efforts[film.efforts.indexOf(e)-1]
 // A turn is shown from the landing before it.
 const start=Math.max(0,kind==='turn'&&before?Math.max(before.down-10,e.lift-600):e.lift-runIn)
 const plus=e.jump?gained[kind]?.(e.jump,r):undefined
 return {gate:e.gate,label:name,kind,from:start,to:Math.min(film.ticks,e.down+(e.stop?110:land)),study:s,head:tr`Fence ${name}`+' · '+(kind==='touch'&&film.course.mode===2?tr`Touched`:names[kind]()),say:[...plus?[{when:'before' as const,text:plus}]:[],...s.say]}
}
