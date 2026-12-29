// What a horse remembers of a fence. Not every fence says something to him: a row of plain
// poles is one like the other. A wall, water, planks, a gate, casks, brush, flowers and a box
// are things he knows again, and so are a double and a wide spread. What happened there with
// this rider stays with him from show to show, and the saddle hears it as `known`, see
// sim/ride36.cpp: he looks at it, sucks back and wants the leg, or he goes there as to an
// old friend.
//
// He forgets nothing by himself. What takes it back is a good jump, and the best moment for
// it is the same round: who stops and is then brought over it well keeps half of it.
import type {Course,Gate} from '../../../content/courses'
import {Happens} from '../../../content/ride-events'
import {design,type Kind} from '../../arena/fence-style'
import type {RideEvent} from '../../sim'

export const things=['water','wall','planks','gate','casks','brush','flowers','box','double','spread'] as const
export type Thing=typeof things[number]
// `z` from -1 to 1. `bad` is the worst that he still has in mind: when, where and what.
export type Bad={at:number,place:string,what:'stop'|'fall'|'rail'}
export type Recall=Partial<Record<Thing,{z:number,bad?:Bad}>>

// The riding from which on the saddle hears it. Before that nobody speaks of it.
export const heard=34
const told:Partial<Record<Kind,Thing>>={water:'water',wall:'wall',planks:'planks',gate:'gate',casks:'casks',brush:'brush',flowers:'flowers',box:'box'}
// What he sees when he canters towards it.
export function thingsAt(c:Course,g:Gate):Thing[]{
 if(!g.k||c.mode===1||c.mode===2)return []
 const seen=g.k===2||g.k===6?'water':told[design(c,g)?.kind??'poles'],out:Thing[]=seen?[seen]:[]
 if(g.part)out.push('double');else if(!seen&&g.l>=1)out.push('spread')
 return out
}
const cent=(x:number)=>Math.round(Math.min(1,Math.max(-1,x))*100)/100
// A stop, a fall and a pole that he hit; what a good jump afterwards leaves of it; and what one
// good round takes back or adds. Below `gone` it is over.
export const weighs={stop:.5,fall:.65,rail:.06},left=.5,heals=.2,grows=.05,gone=.12
type Met={bad?:Bad['what'],good:boolean}
// What this round was for each thing: the worst of it, and whether the last time was a good one.
function met(c:Course,events:readonly RideEvent[]):Map<Thing,Met>{
 const all=new Map<Thing,Met>(),of=(i:number)=>c.g[i]?thingsAt(c,c.g[i]):[],rank={rail:0,stop:1,fall:2}
 const bad=(i:number,what:Bad['what'])=>{for(const k of of(i)){const q=all.get(k)??{good:false};if(!q.bad||rank[what]>rank[q.bad])q.bad=what;q.good=false;all.set(k,q)}}
 let last=-1
 for(const e of events)switch(e.type){
  case Happens.Refusal:last=e.index;bad(e.index,'stop');break
  case Happens.RiderFall:bad(e.index>=0?e.index:last,'fall');break
  // Without a fence he slipped, and no fence is to blame for it.
  case Happens.Solid:bad(e.index,'fall');break
  case Happens.Rail:case Happens.Water:bad(e.index,'rail');break
  case Happens.TakeOff:last=e.index;break
  case Happens.Cleared:for(const k of of(e.index)){const q=all.get(k)??{good:false};q.good=true;all.set(k,q)}
 }
 return all
}
// After a round. `young` horses take everything to heart, the bad and the good.
export function recall(was:Recall|undefined,c:Course,events:readonly RideEvent[],o:{at:number,place:string,age:number}):Recall|undefined{
 const out:Recall={...was},quick=o.age<8?1.25:o.age<13?1:.8
 for(const [k,q] of met(c,events)){
  const {z=0,bad}=out[k]??{};let now=z,then=bad
  if(q.bad){
   const by=weighs[q.bad]*quick*(q.good?left:1);now=Math.min(z,.3*Math.max(0,z))-by
   if(q.bad!=='rail'||!then)then={at:o.at,place:o.place,what:q.bad}
  }else if(q.good)now=z<0?Math.min(0,z+heals*quick):z+grows
  now=cent(now);if(now<=-gone)out[k]={z:now,...(then?{bad:then}:{})};else if(now>0||q.bad)out[k]={z:now};else delete out[k]
 }
 return Object.keys(out).length?out:undefined
}
// A good ride at home over the same thing counts like a good round and a half.
export function eased(r:Recall|undefined,k:Thing):Recall|undefined{
 const q=r?.[k];if(!r||!q||q.z>=0)return r
 const z=cent(Math.min(0,q.z+1.5*heals)),out={...r};if(z<=-gone)out[k]={...q,z};else delete out[k]
 return Object.keys(out).length?out:undefined
}
// For the saddle: one number for each gate of the course. What he fears goes before what he
// likes. With every help the fear counts half: nobody's second class shall be harder because
// of his first.
export function knownOf(r:Recall|undefined,c:Course,helped=false):number[]|undefined{
 if(!r)return
 const all=c.g.map(g=>{const z=thingsAt(c,g).map(k=>r[k]?.z??0),low=Math.min(0,...z.filter(v=>v<=-gone));return low?low*(helped?.5:1):Math.max(0,...z)})
 return all.some(v=>v)?all:undefined
}
// The fence of this course that he minds most.
export function minds(r:Recall|undefined,c:Course):{thing:Thing,num:number,z:number,bad?:Bad}|undefined{
 if(!r)return
 return c.g.flatMap(g=>thingsAt(c,g).flatMap(k=>{const q=r[k];return q&&q.z<=-.2?[{thing:k,num:g.num,...q}]:[]})).sort((a,b)=>a.z-b.z)[0]
}
export const checkedRecall=(r:unknown):boolean=>!!r&&typeof r==='object'&&Object.entries(r as Recall).every(([k,q])=>(things as readonly string[]).includes(k)&&!!q&&Number.isFinite(q.z)&&Math.abs(q.z)<=1
 &&(q.bad===undefined||Number.isInteger(q.bad.at)&&typeof q.bad.place==='string'&&/^[a-z ]{1,40}$/.test(q.bad.place)&&['stop','fall','rail'].includes(q.bad.what)))
