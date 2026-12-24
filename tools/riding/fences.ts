// What a rider brings to the fences, on average, and what he pays for it: with
// his own aids, with every one of them ridden for him, and on an older riding.
// npx tsx tools/riding/fences.ts [height=160] [who=near] [n=16] [tune=name:value,…]
import {entitled,round,rounds} from './round'
import {named,walk} from './walk'
import {skills} from './players'
const arg=(k:string,d:string)=>process.argv.find(a=>a.startsWith(k+'='))?.slice(k.length+1)??d
const tall=+arg('height','160'),who=arg('who','near') as 'near',n=+arg('n','16')
const tune=arg('tune','')?Object.fromEntries(arg('tune','').split(',').map(x=>{const [a,b]=x.split(':');return [a,+b]})):undefined
const mean=(x:number[])=>x.length?x.reduce((a,b)=>a+b,0)/x.length:NaN
for(const [name,help] of [['own aids',undefined],['leg helped',{takeOff:true}],['hand helped',{balance:true}],['seat helped',{seat:true}]] as const){
 const free:number[][]=[],close:number[][]=[];let rails=0,tank=0
 for(let i=0;i<n;i++){
  const all=rounds(tall),entry=all[i%all.length],skill=skills[who]
  const r=round(entry.course,help?{...skill,help:{...skill.help,...help}}:skill,{seed:i+1,traits:entitled(tall),tune}),w=walk(r.course)
  tank+=r.fences.filter(f=>f.jump).at(-1)?.tank??0
  for(const f of r.fences)if(f.jump){
   const j=f.jump,q=w.stops[f.i];rails+=+!!f.rail
   ;(q.bend<25&&q.gap<15&&/B|C/.test(named(f.g))?close:free).push([j.forward,j.impulsion??0,j.balance??0,Math.abs(j.off),j.up,Math.min(j.fore,j.hind),j.mouth??0,Math.abs(j.fold??0),j.fold??0,j.align,f.heat])
  }
 }
 const line=(a:number[][])=>[0,1,2,3,4,5,6,7,8,9,10].map(k=>mean(a.map(x=>x[k])).toFixed(2)).join(' ')
 console.log(name.padEnd(12),'rails a round',(rails/n).toFixed(1),' free:',line(free),' close behind another:',line(close),' tank',(tank/n).toFixed(2))
}
console.log('pace, power, balance, metres off, speed up, least room, mouth, fold missed, too late or early, square, heat')
