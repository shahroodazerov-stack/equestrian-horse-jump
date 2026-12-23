// Health that can be seen coming. A sign first, then a choice, then what comes
// of it, and never two of them in one week. A horse whose sign nobody answers is
// looked after by the groom: he takes the hard days out of the week and calls
// whoever has to be called. Only somebody who says "go on", or who takes the
// horse to a show with it, runs the risk.
import {troubles,troubleOf} from '../../content/yard/health'
import {work,type Seven} from '../../content/yard/work'
import {clamp,drawn,tenth,weekOf,write,type Life,type Moment} from './life'
import {formOf,inHand} from './training'

export type Sign=NonNullable<Life['signs']>[number]
export const go=0,ease=1,help=2
export const signsOf=(l:Life):Sign[]=>l.signs??[]
export const ill=(l:Life,at:Moment)=>l.body.hurt&&l.body.hurt[1]>at?l.body.hurt:undefined
// What each visitor costs who is called out of turn. What comes in turn, every
// six to eight weeks or once a year, is part of what the yard costs anyway.
export const visits={farrier:120,dentist:110,vaccine:70} as const
const put=(l:Life,signs:Sign[])=>{if(signs.length)l.signs=signs.slice(0,4);else delete l.signs}
// The week as the groom lets it happen.
const soft:Record<string,(k:number)=>number>={
 legs:k=>k===0?0:1,
 saddle:k=>work[k].load&&k!==0&&k!==1?7:k,
 wind:k=>k===0?0:work[k].load>30?1:k,
 none:k=>k
}
export function spared(l:Life,days:Seven,at:Moment):Seven{
 if(ill(l,at))return days.map(k=>l.body.hurt![0]==='worn'?0:k===0&&l.body.hurt![0]!=='strain'?0:1) as Seven
 let out=[...days] as Seven
 for(const [what,,,choice] of signsOf(l))if(choice!==go){
  // A sheepskin, a shoe or a rasp mends the thing itself, and the work goes on.
  if(choice===help&&what!=='heat'&&what!=='cough'&&what!=='feed')continue
  out=out.map(soft[troubleOf(what)?.spares??'none']) as Seven
 }
 return out
}
// Your answer to a sign. Returns the life and what it costs.
export function answer(was:Life,what:string,choice:0|1|2,at:Moment):{life:Life,price:number}{
 const l=structuredClone(was),q=signsOf(l).find(s=>s[0]===what),t=troubleOf(what);if(!q||!t)return {life:l,price:0}
 q[3]=choice
 if(choice===help){
  if(what==='heat')l.body.legs=tenth(clamp(l.body.legs+8))
  if(what==='short')l.body.shod=at
  if(what==='teeth')l.body.teeth=at
 }
 write(l,at,['went on','eased','called'][choice],what,...(choice===help?[t.help.who]:[]))
 return {life:l,price:choice===help?t.help.price:0}
}
// Someone comes before he has to: shoes before the show and not after it, the
// needle in a quiet week.
export function visit(was:Life,who:keyof typeof visits,at:Moment):{life:Life,price:number}{
 const l=structuredClone(was);l.body[who==='farrier'?'shod':who==='dentist'?'teeth':'jab']=at
 if(who==='farrier')put(l,signsOf(l).filter(s=>s[0]!=='short'))
 if(who==='dentist')put(l,signsOf(l).filter(s=>s[0]!=='teeth'))
 return {life:l,price:visits[who]}
}
export type Watched={away:boolean,vet?:number,days:readonly number[]}
// The end of a week. Changes the life it is given.
export function watch(l:Life,at:Moment,w:Watched):void{
 const b=l.body,r=drawn(l,'health',at),vet=w.vet??0,y=(at-l.born)/52,out=(l.field?1:0)
 if(b.hurt&&b.hurt[1]<=at+1){write(l,at,'mended',b.hurt[0]);delete b.hurt;b.legs=Math.max(b.legs,72);if(l.form)l.form[1]=Math.min(l.form[1],l.form[0])}
 // --- What became of the signs of last week
 const left:Sign[]=[];let worse=false
 for(const s of signsOf(l)){
  const [what,from,leg,choice]=s,t=troubleOf(what);if(!t)continue
  const on=w.away||choice===go,still=what==='heat'?b.legs<64:what==='feed'?inHand(l)<-.05:what==='teeth'?at-b.teeth>1:false
  if(on){
   // Every week of going on is another throw. A good vet has seen it before.
   const [ends,a,z,chance]=t.turns??['',0,0,0],odds=what==='heat'?chance*clamp((64-b.legs)/22,.3,1.7):chance
   if(ends&&!b.hurt&&!worse&&r()<odds*[1,.75,.55][vet]){
    const weeks=Math.max(1,Math.round((a+r()**1.6*(z-a))*[1,.85,.7][vet]));b.hurt=[ends,at+1+weeks,leg];worse=true;write(l,at,'ill',ends,weeks,leg);continue
   }
   if(what==='feed'){b.weight=tenth(clamp(b.weight-1.2));l.sour=tenth(clamp(l.sour+3))}
   if(what==='heat'||still||r()<.6){left.push([what,from,leg,...(choice===undefined?[]:[choice]) as [number?]]);continue}
  }else if(still&&at-from<8){left.push(s);continue}
  // The groom has called whoever it takes.
  if(what==='short')b.shod=Math.max(b.shod,at)
  if(what==='teeth')b.teeth=Math.max(b.teeth,at)
  write(l,at,'cooled',what)
 }
 // --- What is new, one thing at a time
 const has=(k:string)=>left.some(s=>s[0]===k),worked=w.days.filter(k=>k>1&&k!==9).length,week=weekOf(at),winter=week>=44||week<=9,late=Math.max(0,at-b.shod-6),leg=Math.floor(r()*4)
 const chances:[string,number,number][]=[
  ['heat',b.legs<60?1:0,leg],
  ['feed',inHand(l)<-.4&&!w.away?.8:0,-1],
  ['short',.004+(w.away?.006:0)+late*.03,leg],
  ['cough',winter?.014*(out?1:2.4)*(w.away?1.6:1)*(y<5?1.5:1):.002,-1],
  ['rub',.0022*worked*(b.weight<38||b.weight>64?2:1)*(b.dirt>38?1.8:1),-1],
  ['teeth',at-b.teeth>46?.06+(at-b.teeth-46)*.02:0,-1]
 ]
 if(!b.hurt&&left.length<3)for(const [what,p,where] of chances)if(!has(what)&&p&&r()<p){left.push([what,at,where]);write(l,at,'sign',what,where);break}
 put(l,b.hurt?left.filter(s=>s[0]!=='heat'):left)
 // --- What comes in turn. The groom waits for a quiet week with the needle.
 if(at-b.shod>=8)b.shod=at
 if(at-b.teeth>=58)b.teeth=at
 if(at-b.jab>=22&&(!w.away&&worked<3||at-b.jab>=27))b.jab=at
}
export {troubles,formOf}
