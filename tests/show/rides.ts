// Rounds for the sound, the commentary and the replays to be tried on: a rider
// of paper with a hand and an eye that are only so good. The same number always
// gives the same round. Nothing here ships with the game.
import {readFileSync} from 'node:fs'
import {Run} from '../../web/run'
import {empty,followLine} from '../../web/sim'
import {approach} from '../../web/stride'
import {stops,visit} from '../../content/circuit'
import {fieldCourses} from '../field-courses'
import type {Course} from '../../content/courses'
import type {Ride} from '../../web/vault'

export const wasm=new WebAssembly.Module(readFileSync(new URL('../../public/ride.wasm',import.meta.url)))
export const dice=(seed:number)=>()=>{seed=Math.imul(seed^seed>>>15,1|seed);seed=seed+Math.imul(seed^seed>>>7,61|seed)^seed;return ((seed^seed>>>14)>>>0)/4294967296}
// `eye` is how far the aid misses its moment, in seconds, `hand` how far the
// line wanders, `pace` from −1 to 1, `nerve` how often a fence goes wrong.
export type Hand={eye:number,hand:number,pace:number,nerve:number}
export function ride(c:Course,horse:number,h:Hand,seed:number):Ride{
 const r=dice(seed*7919+13),bell=()=>(r()+r()+r()+r()-2)*1.2,run=new Run(wasm,c,horse,1)
 let aimed=-1,early=0,w=0,rush=0
 while(!run.finished&&run.s[0]<120*c.limit*2.2){
  const m=empty(),s=run.s;m[6]=1
  if(s[5]<3&&s[0]%8===0)m[5]=1
  m[1]=Math.max(-1,Math.min(1,h.pace+rush))
  w+=-.02*w+h.hand*bell()*.1
  m[0]=Math.max(-1,Math.min(1,followLine(s,run.path,run.j)+w))
  if(Math.abs(m[0])>.4)m[4]=.6
  const a=approach(c,s)
  if(a&&s[19]<0){
   if(a.index!==aimed){
    aimed=a.index;const slip=r()<h.nerve
    // A lapse is an aid that comes far too soon. Now and then it never comes.
    early=slip?r()<.12?-1:.62+.2*r():Math.max(-.16,h.eye*bell());rush=.5*h.eye*bell()
   }
   if(a.left/Math.max(1,s[4])<.2+early&&s[23]<=0)m[5]|=8
  }
  run.step(m)
 }
 run.finish(run.finished?0:6)
 return run.rec
}
// Rides a stored round again, for a reader that needs the state of every tick.
export const again=(r:Ride)=>new Run(wasm,r.c,r.horse,r.help,r.fatigue,r.start,r)
const styles:Hand[]=[
 {eye:.04,hand:.05,pace:.15,nerve:0},{eye:.08,hand:.08,pace:.3,nerve:.04},{eye:.1,hand:.12,pace:.2,nerve:.08},
 {eye:.12,hand:.1,pace:.5,nerve:.05},{eye:.1,hand:.15,pace:-.3,nerve:.06},{eye:.16,hand:.2,pace:.35,nerve:.14}
]
// One class over one track, with riders of every kind.
export function klass(site:number,course=0,count=40,seed=1):Ride[]{
 const c=visit(fieldCourses(site)[course],site,0,stops[site].sand),r=dice(seed)
 return Array.from({length:count},(_,i)=>{const h=styles[Math.floor(r()*styles.length)];return ride(c,i%3,h,seed*1000+i)})
}
export const describe=(r:Ride)=>`${r.result.status===1?r.result.score+' faults':['','','eliminated','wrong course','out of time','fell','retired'][r.result.status]}, ${r.result.time.toFixed(2)} s`
