// The best of all sensible weeks, found by search, for six horses that differ:
// one week before a show and four weeks before it. If two of them had the same
// week, training would be a recipe and not a choice.
//   npx tsx tools/yard/best-week.ts          the table
// tests/yard/weeks.test.ts asks the same of a few of them on every run.
import {mountOf,recordOf} from '../../content/horse'
import {boards,work,type Seven} from '../../content/yard/work'
import {moment,type Life,type Moment} from '../../web/yard/life'
import {lifeFor} from '../../web/yard/origin'
import {settled} from '../../web/yard/record'
import {advise,readiness,train} from '../../web/yard/training'

export const at0=moment(2,20)
// One of a kind: the rest of each is a decent horse of eight. All six have come
// out of three weeks of ordinary work.
type Is={name:string,calm:number,bold:number,careful:number,quick:number,frame:number,size:number,skill?:Partial<Record<number,number>>}
export const kinds:readonly Is[]=[
 {name:'Hot',calm:26,bold:58,careful:56,quick:52,frame:0,size:166},
 {name:'Heavy',calm:58,bold:58,careful:52,quick:50,frame:4,size:174},
 {name:'Timid',calm:52,bold:27,careful:60,quick:50,frame:0,size:165},
 {name:'Quick',calm:55,bold:56,careful:54,quick:80,frame:1,size:166},
 {name:'Slow and quiet',calm:76,bold:55,careful:52,quick:30,frame:2,size:166},
 {name:'Bold and careless',calm:52,bold:80,careful:28,quick:52,frame:1,size:167}
]
export function sixth(q:Is,seed=7):Life{
 const l=lifeFor({id:3,look:0,age:8,scope:150,grade:125,sex:1,coat:'darkbay',face:'none',legs:['none','none','none','none']},seed,at0)
 l.nature=[q.calm,q.bold,q.careful,55,q.quick];l.drift=[0,0,0,0,0];l.frame=q.frame;l.size=q.size;l.cap=[72,70,70,70,72,70];l.skill=[52,52,52,52,52,52];l.fears=['bag','clippers','umbrella'];l.sour=6;l.body.legs=94;l.body.weight=50;l.body.shod=at0-3;l.feed=[3,2,1];l.field=1;delete l.own;delete l.form
 return [1,2,3].reduce((q,i)=>over(train(q,[0,2,5,8,2,4,0],at0-4+i)),l)
}
// The night between two weeks: the field by day, as `pass` has it.
const over=(l:Life):Life=>{l.sour=Math.max(0,l.sour-3);return l}
export const weeks=(l:Life,list:readonly (readonly number[])[],at=at0)=>list.reduce((q,d,i)=>i<list.length-1?over(train(q,d,at+i)):train(q,d,at+i),l)
// What it brings into the ring on the Sunday: the mean of seven figures that the
// ride reads, two thirds of a point being a centimetre. What it still has to
// live with on the Monday counts a little.
const paper=recordOf({id:1,name:'x',look:0,sex:0,age:8},7)
export function brings(l:Life,at:Moment):number{
 const m=mountOf(settled(paper,l,at)),b=[m.strength,m.suppleness,m.rideability,m.technique,m.care,m.courage,m.stamina]
 return b.reduce((n,q)=>n+q,0)/7+readiness(l,at).score*.02+Math.min(0,l.body.legs-80)*.12-Math.max(0,l.sour-20)*.05
}
// A week that somebody could write without being laughed at: some work, a day
// out, at most three hard days, never the box twice.
export const sensible=(d:readonly number[])=>d.some(k=>k===0||k===8)&&d.filter(k=>work[k].limb>=1.5).length<4&&d.filter(k=>k===9).length<2&&d.filter(k=>k>1&&k!==9).length>1
const same=(a:readonly number[],b:readonly number[])=>a.join()===b.join()
// Every one of the 9,999,999 weeks could be tried. It is enough to change two
// days at once until nothing gets better, from many places.
export function climb(l:Life,n:number,from:Seven[],at=at0):{plan:Seven[],value:number}{
 let plan=from.map(d=>[...d] as Seven),value=brings(weeks(l,plan,at),at+n)
 for(let turn=0;turn<9;turn++){
  let better=false
  for(let w=n-1;w>=0;w--){
   const head=w?over(weeks(l,plan.slice(0,w),at)):l,tail=plan.slice(w+1),tried=(d:Seven)=>{
    if(!sensible(d))return
    const v=brings(weeks(head,[d,...tail],at+w),at+n);if(v>value+1e-6){value=v;plan=plan.map((q,i)=>i===w?d:q);better=true}
   }
   for(let i=0;i<7;i++)for(let a=0;a<10;a++){
    const one=[...plan[w]] as Seven;one[i]=a;tried(one)
    for(let j=i+1;j<7;j++)if(w===n-1)for(let b=0;b<10;b++){const two=[...plan[w]] as Seven;two[i]=a;two[j]=b;tried(two)}else if(!a){const two=[...plan[w]] as Seven;[two[i],two[j]]=[two[j],two[i]];tried(two)}
   }
  }
  if(!better)break
 }
 return {plan,value}
}
export function best(l:Life,n:number,starts=n>1?2:6,at=at0){
 const shows=boards.filter(b=>b.for==='show'),builds=boards.filter(b=>b.for==='build')
 return Array.from({length:starts},(_,i)=>climb(l,n,Array.from({length:n},(_,w)=>[...(w===n-1?shows[i%shows.length]:builds[(i+w)%builds.length]).days] as Seven),at)).reduce((a,b)=>b.value>a.value+1e-6?b:a)
}
const short=['field','walk','flat','GALLOP','POLES','HILL','COURSE','lunge','hack','box'],say=(d:readonly number[])=>d.map(k=>short[k]).join(' ')
if(process.argv[1]?.endsWith('best-week.ts')){
 const only=process.argv[2]
 for(const n of only?[Number(only)]:[1,4]){
  const own=kinds.map(q=>{const l=sixth(q);return {q,l,...best(l,n)}})
  console.log(`\n### ${n===1?'One week':'Four weeks'} before a show\n\n| Horse | Best week${n>1?'s, one under the other':''} | Points | Plan of the groom | Trainer | With the week of the others, on average |\n| --- | --- | ---: | ---: | ---: | ---: |`)
  for(const {q,l,plan,value} of own){
   const groom=brings(weeks(l,Array.from({length:n},()=>[0,2,2,0,3,2,0])),at0+n);let t=l;for(let w=0;w<n;w++){t=train(t,advise(t,at0+w,w===n-1?'show':'build').days,at0+w);if(w<n-1)over(t)}
   const others=own.filter(o=>o.q!==q).map(o=>brings(weeks(l,o.plan),at0+n)-value)
   console.log(`| ${q.name} | ${plan.map(say).join('<br>')} | ${value.toFixed(1)} | ${(groom-value).toFixed(1)} | ${(brings(t,at0+n)-value).toFixed(1)} | ${(others.reduce((a,b)=>a+b,0)/others.length).toFixed(1)} (${Math.min(...others).toFixed(1)}) |`)
  }
  const twice=own.filter((a,i)=>own.some((b,j)=>j<i&&a.plan.every((d,w)=>same(d,b.plan[w]))));console.log(twice.length?'\nTHE SAME: '+twice.map(a=>a.q.name):'\nNo two are the same.')
 }
}
