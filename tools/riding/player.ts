// How the game treats somebody at a keyboard who follows the prompts, on Club.
// npx tsx tools/riding/player.ts [n=132] [who=keyboard,told] [horse=Thalia,Orion,Sienna] [tall=110,120,130,140] [tune=name:value]
import {ride,reasons,type Job,type Who} from './table'
import {skills} from './players'
import {knobs} from './round'
const o=Object.fromEntries(process.argv.slice(2).map(a=>a.split('=') as [string,string])),list=(k:string,d:string)=>(o[k]??d).split(',')
const jobs=list('who','keyboard').flatMap(who=>list('horse','Thalia,Orion,Sienna').flatMap(horse=>list('tall','110,120,130,140').map((tall):Job=>({who:who as Who,horse,tall:+tall,n:Number(o.n??132),tune:o.tune?knobs(o.tune):undefined}))))
const cells=await ride(jobs)
console.log('| rider | horse | height | clear | one or two down | fences lost a round | stops | out | over time | deep / right / long | why, per 100 fences |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
jobs.forEach((j,i)=>{
 const c=cells[i],pc=(x:number)=>(100*x/c.n).toFixed(0)+' %',all=Object.values(c.call).reduce((a,b)=>a+b,0)||1
 console.log('| '+[skills[j.who].name,j.horse,(j.tall/100).toFixed(2),'**'+pc(c.clear)+'**',pc(c.few),(c.rails/c.n).toFixed(1),(c.stops/c.n).toFixed(2),pc(c.out),pc(c.late),['deep','right','long'].map(k=>(100*(c.call[k]??0)/all).toFixed(0)).join(' / '),reasons(c)].join(' | ')+' |')
})
