// The walk through the empty hall, without a picture: when there is one, what there is
// to look at, how long the lights burn, and what a horse remembers of it.
import type {Course,Gate} from '../../../content/courses'
import {places,showOf} from '../../../content/season-plan'
import {asBegun,classes,courseOf,type Class} from '../../contest'
import type {Career} from '../../career'
import type {Evening} from '../evening'
import {clamp,feeling,remember,temper,type Life,type Moment} from '../life'
import {fenceOf,type Fence} from '../rounds'

// The evening before the last class of the show in Paris, whichever tour it counts for.
// A small show has another class on Sunday morning, and the Grand Prix after it.
export type Eve={cls:Class,course:Course}
export function eveOfParis(c:Pick<Career,'state'>,e:Evening):Eve|undefined{
 const v=c.state?.visit,s=v&&asBegun(showOf(v.season,v.show),v.drawn);if(!v||!s||s.place!=='paris'||places[s.place].land)return
 const cls=classes(s).find((k,i)=>i>=v.next&&(k.kind==='grandprix'||k.kind==='final')&&k.day===e.next)
 return cls&&{cls,course:courseOf(s,v.season,cls)}
}

// What there is to see: each fence that he will jump tomorrow, as the ride tells them
// apart. The parts of a double are one thing, and one looks at the first of them.
export type Look={index:number,num:number,kind:Fence,fear:number,x:number,z:number,dx:number,dz:number,half:number,deep:number,high:number}
export function looksOf(c:Course,l:Life,at:Moment):Look[]{
 const out:Look[]=[]
 c.g.forEach((g,index)=>{
  const kind=fenceOf(c,g);if(!kind||g.part>1)return
  // A double is feared for its second part.
  const next=g.part===1?fenceOf(c,c.g[index+1]):undefined,fear=Math.max(dread(l,kind,at),next?dread(l,next,at):0)
  out.push({index,num:g.num,kind:next&&dread(l,next,at)>dread(l,kind,at)?next:kind,fear,...stands(g)})
 })
 return out
}
const stands=(g:Gate)=>({x:g.p[0],z:-g.p[1],dx:g.d[0],dz:-g.d[1],half:g.w/2,deep:g.l,high:g.h})
// From 0 to 1, by the same measure that the ride has in shyOn (web/yard/rounds.ts).
export const dread=(l:Life,kind:Fence,at:Moment)=>{const n=-feeling(l,kind,at);return n>15?clamp((n-10)/70,0,1):0}

// --- Time -----------------------------------------------------------------------------
// The caretaker goes from the far end to the gate. A row is out at so many seconds,
// and whoever stands still in the dark afterwards is sent to bed.
export const outAt=[20,38,56,74] as const,ends=79
export const burning=(row:number,t:number)=>t<outAt[row]
// A lamp dies in a third of a second and glows on for one more.
export const glowOf=(row:number,t:number)=>{const u=t-outAt[row];return u<0?1:u<.12?.55:Math.max(0,.10*Math.exp(-u*2.2)-.002)}
// Which row lights this place, the nearest one.
export const rowOf=(z:number,rows:readonly number[])=>rows.reduce((b,q,i)=>Math.abs(q-z)<Math.abs(rows[b]-z)?i:b,0)

// --- What it takes ------------------------------------------------------------------------
// Seconds on a slack rope until he goes to it. Somebody who trusts you asks you first,
// and a bold one hardly stops.
export const patience=(l:Life,look:Pick<Look,'fear'>)=>1.1+look.fear*(8.4-temper(l,'bold')*.03-l.trust*.025)
// Pulling costs time: for each second of it he wants so many more.
export const stubborn=1.15
// What he keeps of it. A thing that he touched on a slack rope is known, one to which he
// was dragged a little less. The same weight as an hour with the clippers.
export const worthOf=(pulled:number)=>Math.round(24*clamp(1-pulled/6,.35,1))
export function saw(was:Life,look:Pick<Look,'kind'>,pulled:number,at:Moment):Life{
 const l=structuredClone(was);remember(l,look.kind,worthOf(pulled),at);return l
}
