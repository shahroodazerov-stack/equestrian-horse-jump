// What one knob does to everybody. Clear rounds in %, and rails and stops in 100 fences.
// npx tsx tools/riding/sweep.ts [n=66] [who=pace,good,near] [tall=110,140,160] [with=name:value,...] name=value,value,value
// Whole sets side by side: or=name:value,name:value/name:value,name:value
import {ride,type Job,type Who} from './table'
const o=Object.fromEntries(process.argv.slice(2).map(a=>a.split('=') as [string,string])),{n='66',who='pace,beginner,good,near',with:fixed='',or='',tall='110,140,160',...knobs}=o
const pairs=(t:string)=>Object.fromEntries(t.split(',').filter(Boolean).map(a=>{const [k,v]=a.split(':');return [k,Number(v)]}))
const sets:[string,Record<string,number>][]=Object.entries(knobs).flatMap(([k,v])=>v.split(',').map(x=>[k+' '+x,{...pairs(fixed),[k]:Number(x)}] as [string,Record<string,number>]))
for(const x of or.split('/').filter(Boolean))sets.push([x,{...pairs(fixed),...pairs(x)}])
if(!sets.length)sets.push(['as it is',pairs(fixed)])
const all=who.split(',') as Who[],jobs:Job[]=sets.flatMap(([,tune])=>all.flatMap(w=>tall.split(',').map(Number).map(tall=>({who:w,tall,n:Number(n),tune}))))
const cells=await ride(jobs)
const wide=Math.max(22,...sets.map(x=>x[0].length+2))
console.log(''.padEnd(wide)+all.map(w=>w.padEnd(39)).join(''))
let i=0
for(const [name] of sets){
 let line=name.padEnd(wide)
 for(const _ of all){
  const c=tall.split(',').map(()=>cells[i++]),p=(f:(x:typeof c[0])=>number,d=0)=>c.map(x=>f(x).toFixed(d)).join('/')
  line+=(p(x=>100*x.clear/x.n)+'  r '+p(x=>100*x.rails/x.fences,1)+' s '+p(x=>100*x.stops/x.fences,1)).padEnd(39)
 }
 console.log(line)
}
