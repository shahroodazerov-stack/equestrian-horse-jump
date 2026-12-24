// The ten horses under one rider in different classes: who is the right horse
// for what, and by what do you know him. npx tsx tools/riding/ten.ts [n=66] [with=name:value]
import {fork} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {coursesAt,stops} from '../../content/circuit'
import {raised,sixbars} from '../../content/classes'
import {trails} from '../../content/country'
import {presets} from '../../content/ride-events'
import {horses} from '../../content/horses'
import {St} from '../../content/ride-events'
import {skills} from './players'
import {clear,knobs,round,rounds,wasm,type Ask,type Entry} from './round'
import {one,skills as country} from './physics/field'

type Class={name:string,who:keyof typeof skills,entries:(n:number)=>Entry[],ask?:Ask,field?:boolean}
const sprint=(tall:number)=>(n:number)=>Array.from({length:n},(_,i):Entry=>({course:raised(coursesAt(i%stops.length)[1],tall,i%4>1),seed:1+i}))
export const classes:Class[]=[
 {name:'first class 1.10, keyboard',who:'keyboard',entries:n=>rounds(110,n)},
 {name:'1.30',who:'good',entries:n=>rounds(130,n)},
 {name:'1.45',who:'good',entries:n=>rounds(145,n)},
 {name:'Grand Prix 1.60',who:'good',entries:n=>rounds(160,n)},
 {name:'jump-off 1.40, fast',who:'good',entries:sprint(140),ask:{fast:.7}},
 {name:'speed class 1.30, a rail is 4 s',who:'good',entries:sprint(130),ask:{fast:.7}},
 {name:'1.30, wet and deep',who:'good',entries:n=>rounds(130,n),ask:{ground:{grip:.8,deep:.4}}},
 {name:'1.10, a beginner with all help',who:'beginner',entries:n=>rounds(110,n),ask:{help:presets.guided}},
 {name:'six bars 1.75',who:'good',entries:n=>Array.from({length:n},(_,i)=>({course:sixbars(175),seed:1+i}))},
 {name:'cross-country, a beginner without help',who:'beginner',field:true,entries:n=>Array.from({length:Math.ceil(n/3)},(_,i)=>({course:trails[i%trails.length],seed:1+i}))}
]
const alone={...country.beginner,help:presets.expert}
type Line={faults:number[],time:number[],clear:number,feel:Record<string,number>}
const self=fileURLToPath(import.meta.url)
if(process.send)process.once('message',({mine,n,tune}:{mine:[number,number][],n:number,tune?:Record<string,number>})=>{
 const out=mine.map(([h,k]):Line=>{
  const c=classes[k],l:Line={faults:[],time:[],clear:0,feel:{}},add=(k:string,v:number)=>{l.feel[k]=(l.feel[k]??0)+v/n}
  for(const e of c.entries(n)){
   let own=0,ticks=0,looks=0,hand=0
   if(c.field){
    const {s}=one(wasm(),e.course,alone,horses[h].traits,e.seed,tune)
    l.faults.push(s[29]===1?s[27]:Math.max(60,s[27]));l.time.push(s[29]===1?s[26]:999);l.clear+=+(s[29]===1&&!s[27])/c.entries(n).length;continue
   }
   const r=round(e.course,skills[c.who],{...c.ask,seed:e.seed,traits:horses[h].traits,tune,act:s=>{if(s[19]<0&&s[5]===3){ticks++;own+=s[9];hand+=s[St.Hand]}}})
   l.faults.push(r.status===1?r.faults:Math.max(20,r.faults));l.time.push(r.status===1?r.time:999);l.clear+=+clear(r)/n
   const f=r.fences.filter(f=>f.jump),m=(q:(x:typeof f[0])=>number)=>f.reduce((a,x)=>a+q(x),0)/Math.max(1,f.length)
   for(const x of r.fences)looks+=+(x.look>.25)
   add('stride m',own/ticks);add('hand',hand/ticks);add('heat at end',f.at(-1)?.heat??0);add('tank at end',f.at(-1)?.tank??0);add('power at fence',m(x=>x.jump!.impulsion))
   add('air cm',100*m(x=>Math.min(x.jump!.fore,x.jump!.hind)));add('touched per 100',100*m(x=>+(x.rub||x.rail)));add('looks',looks);add('stops',r.stops)
  }
  return l
 })
 process.send!(out,()=>process.exit())
})
else{
 const o=Object.fromEntries(process.argv.slice(2).map(a=>a.split('=') as [string,string])),n=Number(o.n??66),of=Number(process.env.JOBS??3)
 const all=horses.flatMap((_,h)=>classes.map((_,k):[number,number]=>[h,k])),cells:Line[]=[]
 await Promise.all(Array.from({length:of},(_,part)=>new Promise<void>((ok,no)=>{
  const p=fork(self,[],{execArgv:process.execArgv.length?process.execArgv:['--import','tsx']}),mine=all.filter((_,i)=>i%of===part)
  p.once('message',m=>{(m as Line[]).forEach((l,i)=>cells[all.indexOf(mine[i])]=l);ok()});p.once('error',no);p.send({mine,n,tune:o.with?knobs(o.with):undefined})
 })))
 const at=(h:number,k:number)=>cells[h*classes.length+k],mean=(a:number[])=>a.reduce((x,y)=>x+y,0)/a.length
 console.log('Mean faults a round (clear rounds in %). In jump-off and speed class the share of starts he would win, all ten on the same course.\n')
 console.log('| horse | '+classes.map(c=>c.name).join(' | ')+' |\n| --- |'+classes.map(()=>' --- |').join(''))
 const wins=classes.map(c=>c.ask?.fast?horses.map(()=>0):undefined)
 wins.forEach((w,k)=>{
  // Faults first and then the time, or everything in seconds: a rail is four of them.
  const result=(h:number,i:number)=>{const l=at(h,k);return classes[k].name.startsWith('speed')?l.faults[i]+l.time[i]:l.faults[i]*1000+l.time[i]}
  if(w)for(let i=0;i<n;i++){let b=0;horses.forEach((_,h)=>{if(result(h,i)<result(b,i))b=h});w[b]+=1/n}
 })
 const score=(h:number,c:number)=>wins[c]?-wins[c]![h]:mean(at(h,c).faults)
 horses.forEach((h,i)=>console.log('| '+h.name+' | '+classes.map((_,c)=>{
  const order=horses.map((_,j)=>j).sort((a,b)=>score(a,c)-score(b,c)),place=order.indexOf(i)+1,text=wins[c]?'wins '+(100*wins[c]![i]).toFixed(0)+' %':score(i,c).toFixed(1)
  return (place===1?'**best** ':place===10?'**worst** ':place+'. ')+text+' ('+(100*at(i,c).clear).toFixed(0)+' %)'
 }).join(' | ')+' |'))
 const feel=Object.keys(at(0,2).feel)
 console.log('\nWhat the rider feels at 1.45 m\n\n| horse | '+feel.join(' | ')+' |\n| --- |'+feel.map(()=>' --- |').join(''))
 horses.forEach((h,i)=>console.log('| '+h.name+' | '+feel.map(f=>at(i,2).feel[f].toFixed(Math.abs(at(i,2).feel[f])<10?2:0)).join(' | ')+' |'))
}
