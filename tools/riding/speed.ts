// How fast riders go round when they stay clear, and how often they do: what a
// field of rivals has to look like. npx tsx tools/riding/speed.ts [n=60] [fast=0]
import {skills} from './players'
import {clear,entitled,round,rounds,topHorse} from './round'
const o=Object.fromEntries(process.argv.slice(2).map(a=>a.split('='))),n=+(o.n??60),fast=+(o.fast??0)
const at=(a:number[],q:number)=>a.length?a[Math.floor(q*(a.length-1))].toFixed(2):'-'
console.log('| rider | height | clear | rails a fence | stops a fence | out | m/s, middle and best tenth | against the time allowed |\n| --- | --- | --- | --- | --- | --- | --- | --- |')
for(const who of (o.who??'good,near').split(',') as ('good'|'near')[])for(const tall of (o.tall??'110,130,145,160').split(',').map(Number)){
 let ok=0,rails=0,stops=0,fences=0,out=0;const v:number[]=[],used:number[]=[]
 for(const e of rounds(tall,n)){
  const r=round(e.course,skills[who],{seed:e.seed,traits:who==='near'?topHorse:entitled(tall),fast})
  ok+=+clear(r);rails+=r.rails;stops+=r.stops;fences+=r.efforts;out+=+(r.status!==1)
  if(r.status===1){v.push(e.course.len/r.time);used.push(r.time/r.limit)}
 }
 v.sort((a,b)=>a-b);used.sort((a,b)=>a-b)
 console.log(`| ${who} | ${tall} | ${(100*ok/n).toFixed(0)} % | ${(rails/fences).toFixed(3)} | ${(stops/fences).toFixed(3)} | ${(100*out/n).toFixed(0)} % | ${at(v,.5)}, ${at(v,.9)} | ${at(used,.5)} |`)
}
