// The two at the microphone in a dressage test. It follows the judge: when a movement has got
// its mark there may be a word about it, and then one about the next if that is new. Between
// two of these moments nobody speaks for a while, because the ring is quiet.
import {dice} from '../../../content/people'
import type {Mark,Movement} from '../../../content/tests'
import type {Said,Voice} from '../commentary'
import {court,percent,textOf,voiceOf,type Figure} from './words'

const rate=120,calm=6*rate
export const figureOf=(m:Movement):Figure=>{
 const k=Math.abs(m.special)
 if(m.gait===0)return 'halt'
 if(k===1)return 'piaffe';if(k===2)return 'passage';if(k===3)return 'pirouette';if(k===4)return 'shoulder';if(k===5)return 'half';if(k===8)return 'changes'
 if(m.gait===1)return 'walk';if(m.gait===3)return 'canter';if(k===6)return 'long'
 return /circle/.test(m.name)?'circle':/Centre line$|Finish line/.test(m.name)?'line':'trot'
}
// The mark of a whole test so far, in per cent.
export const mark=(marks:readonly Mark[])=>marks.reduce((n,q)=>n+q.mark*q.coef,0)*10/marks.reduce((n,q)=>n+q.coef,0)
// People who watch dressage clap for everybody. How long depends on the mark.
export const hands=(marks:readonly Mark[])=>{const p=marks.length?mark(marks):0;return {clean:p>=65,faults:p>=65?0:p>=55?4:8}}
export type Long=(voice:Voice,text:string)=>number|undefined
export class CourtTalk{
 readonly said:Said[]=[]
 private busy=0;private seen=0;private half=false;private judged=0
 private met=new Set<Figure>(['halt','line','trot']);private used=new Map<readonly string[],number>();private r:()=>number
 // `long` is how many seconds a sentence takes, `soft` for a test to music: less is said.
 constructor(private moves:readonly Movement[],id:string,private long:Long,private soft=false){this.r=dice('court',id)}
 private say(list:readonly string[]|undefined,at:number,group='jump'){
  if(!list?.length)return
  const n=this.used.get(list)??0;if(n>=list.length&&n)return
  // Whoever begins, the order is another one in every test, and nothing comes twice.
  const first=this.start(list),s=list[(first+n)%list.length];this.used.set(list,n+1)
  return this.put(s,at,group)
 }
 private starts=new Map<readonly string[],number>()
 private start(list:readonly string[]){let k=this.starts.get(list);if(k===undefined)this.starts.set(list,k=Math.floor(this.r()*list.length));return k}
 private put(line:string,at:number,group:string){
  const voice=voiceOf(line),text=textOf(line),t=Math.round(Math.max(at,this.busy+.45*rate)),until=t+Math.round((this.long(voice,text)??text.length/15+.3)*rate)
  this.said.push({id:'court',voice,text,at:t,until,group:group as Said['group'],on:'start',gate:0});this.busy=until;return true
 }
 // `after` is the tick at which the loudspeakers have said who it is.
 enter(after=0){this.say(court.enter,after+60,'who');this.say(court.count,0,'task')}
 // Once a tick, with the marks so far.
 step(marks:readonly Mark[],tick:number){
  if(marks.length===this.seen)return
  const i=this.seen=marks.length,m=marks[i-1],f=figureOf(this.moves[i-1]),next=this.moves[i];if(!next)return
  const free=tick-this.busy,at=tick+.5*rate
  const teach=this.met.has(figureOf(next))?undefined:court.next[figureOf(next)]
  const most=marks.slice(0,-1).reduce((n,q)=>Math.max(n,q.mark),0)
  // Still in the middle of a sentence: this one goes by, unless the next figure is a new one.
  if(free<0&&!teach)return
  const lost=m.mark===0,loud=lost||m.mark>=7.8&&m.mark>most
  if(free>=(loud?0:this.soft?3*calm:calm)&&(!this.soft||loud||!teach)){
   const spoke=lost?this.say(court.missed,at)&&(this.say(court.after,at),true):m.mark>=7.4?this.say(court.good[f],at):m.mark<5.6?this.say(court.bad[f],at):undefined
   if(spoke)this.judged++
   else if(!teach&&!this.half&&i>=this.moves.length/2){
    this.half=true;const p=mark(marks)
    this.say(court.half,at,'time');this.say(p>=70?court.going.high:p>=58?court.going.fair:court.going.low,at,'time')
   }
  }
  if(teach&&this.say(teach,at,'next'))this.met.add(figureOf(next))
 }
 // After the salute: the mark, and what it was made of. A test that ends early has none.
 end(marks:readonly Mark[],tick:number,whole:boolean){
  // What has not begun yet is not said any more.
  while(this.said.length&&this.said.at(-1)!.at>tick)this.said.pop()
  this.busy=Math.min(this.busy,Math.max(tick,this.said.at(-1)?.until??0))
  if(!whole||!marks.length)return
  this.say(court.end,tick+.4*rate,'end')
  const sum=new Map<Figure,[number,number]>();marks.forEach((m,i)=>{const f=figureOf(this.moves[i]),q=sum.get(f)??[0,0];sum.set(f,[q[0]+m.mark,q[1]+1])})
  const list=[...sum].map(([f,[a,n]])=>({f,v:a/n})).sort((a,b)=>b.v-a.v),top=list[0],low=list.at(-1)!
  this.put(percent(mark(marks)),tick,'end')
  if(top.v>=6.5)this.say(court.best[top.f],tick,'sum')
  if(low.v<6&&low.f!==top.f)this.say(court.worst[low.f],tick,'sum')
 }
}
