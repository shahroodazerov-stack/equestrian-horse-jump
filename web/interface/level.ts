// How strong the other riders are: one number from 0 to 110, and what it means.
// 100 is what the class is like in real life. It changes the other riders and
// nothing else: not the horse, not the fences, not the time allowed.
import {counted,tr} from '../../content/text'
import type {Course} from '../../content/courses'
import {field,par,placed} from '../show'
import type {Ride} from '../vault'
import {sets,type Preset} from './aids'
import type {Account} from './account'
import type {Why} from './verdict'
export const least=0,most=110,step=5,real=100
export const marks=[20,50,80,100] as const
const names=()=>[tr`First shows`,tr`National`,tr`International`,tr`Five star`]
export const whole=(n:number)=>Math.min(most,Math.max(least,Math.round(n/step)*step))
// The word at this number, or the one below it.
export const word=(n:number)=>n>real?tr`Above five star`:n<marks[0]?tr`Below first shows`:names()[marks.filter(m=>m<=n).length-1]
// What the number does. `rail` is how many rails they have down and `pace` how
// fast they ride, both against real life. 80, 100 and 110 are the three
// settings that the career has had: Forgiving, True to life and Hard.
const line=(n:number,points:[number,number][])=>{
 const i=Math.max(1,points.findIndex(p=>n<=p[0])),[a,x]=points[i-1],[b,y]=points[i]
 return x+(y-x)*(n-a)/(b-a)
}
export const formerly=[80,100,110]
export function others(n:number){
 const at=Math.min(most,Math.max(least,n))
 return {rail:+line(at,[[0,3.4],[20,2.7],[50,1.8],[80,1.25],[100,1],[110,.72]]).toFixed(4),pace:+line(at,[[0,.915],[20,.93],[50,.957],[80,.982],[100,1],[110,1.02]]).toFixed(4)}
}

// What a round showed. Only what can be counted, because she says it aloud.
export type Matter='turn'|'distance'|'ask'|'line'|'pace'
const matter:Partial<Record<Why,Matter>>={turn:'turn',balance:'turn',landing:'turn',impulsion:'pace',slow:'pace',spread:'pace',fast:'pace',deep:'distance',wide:'distance',inside:'distance',long:'distance',distance:'distance',stride:'ask',early:'ask',late:'ask',unasked:'ask',aid:'ask',line:'line',narrow:'line',angle:'line'}
export type Seen={fences:number,jumped:number,met:number,down:number,stops:number,done:boolean,swift:number,pace:number,cost:[Matter,number][]}
// `par` is a good clear time over this course, from web/show.ts.
export function seen(a:Account,ride:Pick<Ride,'result'>,fences:number,len:number,par:number):Seen{
 const cost=new Map<Matter,number>(),bad=new Set<number>(),stops=a.jumps.filter(j=>j.word==='stop'||j.word==='out').length
 for(const j of a.jumps)if(!j.good||j.faults){
  bad.add(j.index);const m=matter[j.why];if(m)cost.set(m,(cost.get(m)??0)+(j.faults?2:1))
 }
 const ridden=new Set(a.jumps.map(j=>j.index)).size
 return {fences,jumped:new Set(a.jumps.filter(j=>j.lift).map(j=>j.index)).size,met:ridden-bad.size,down:a.jumps.filter(j=>j.faults&&j.word!=='stop'&&j.word!=='out').length,stops,done:a.done,swift:ride.result.time?par/ride.result.time:0,pace:ride.result.time?len/ride.result.time:0,cost:[...cost].sort((x,y)=>y[1]-x[1])}
}
export type Proposal={level:number,aids:Preset}
// A rail counts like one more fence met wrong, a stop like two. Somebody who
// meets every fence at the pace of a good clear round has jumped before.
export function propose(q:Seen):Proposal{
 const share=q.fences?q.met/q.fences:0,worth=q.fences?(q.met-q.down-2*q.stops)/q.fences:0
 const level=!q.done||worth<.35?10:worth<.6?20:worth<.8?35:worth<1||q.swift<.95?50:q.swift<.99?65:80
 return {level,aids:!q.done||q.stops>1||share<.5?'guided':worth>=1&&q.swift>=.99?'expert':'club'}
}
// What to do about the helps. Whoever has just ridden without one of them and stayed clear does not get it
// back, and nobody loses more than one step for one bad round. A mix of his own is his own after a clear one.
export function helpsAfter(offered:Preset,now:Preset|undefined,clear:boolean):Preset|undefined{
 if(!now)return clear?undefined:offered
 const at=sets.indexOf(now),to=sets.indexOf(offered)
 return to>at?offered:to<at&&offered==='guided'&&!clear?sets[at-1]:undefined
}
// One or two sentences with what was counted. Beside the trainer's own remark
// the count is enough: she has said already why.
export function because(q:Seen,why=true):string{
 const {fences,jumped,met,down,stops,cost}=q,first=cost[0]?.[0]
 const count=met<2?tr`${jumped} of ${fences} fences jumped.`:stops?tr`${met} of ${fences} fences right, ${counted(stops,'refusal')}.`:down?tr`${met} of ${fences} fences right, ${counted(down,'rail')} down.`:met===fences?tr`All ${fences} fences right.`:q.done?tr`Clear, with ${met} of ${fences} fences met well.`:tr`${met} of ${fences} fences right.`
 const more=!first?q.swift>=.95?tr`${Math.round(q.pace*60)} m/min.`:'':
  ({turn:tr`Work on the turns.`,distance:tr`Work on the distances.`,ask:tr`Work on when to ask.`,line:tr`Work on the line.`,pace:tr`Work on the canter.`})[first]
 return why&&more?count+' '+more:count
}
// Where a round would end up in a Grand Prix: the average over some weeks.
export function placeAt(n:number,faults:number,classes:readonly Course[]){
 const weeks=[1,2,3,4],all=classes.flatMap(c=>weeks.map(w=>placed([...field(c,0,w,undefined,n),{name:'',team:'',horse:'',faults,time:Math.min(c.limit,par(c,0)*1.08),you:true}])))
 return Math.round(all.reduce((a,b)=>a+b,0)/all.length)
}
