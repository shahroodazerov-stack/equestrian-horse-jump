// What the pace challenges ask of a rider on the new riding: how often each of
// them stays clear, and which medal his time is worth.
// npx tsx tools/riding/medals.ts [n=2]
import {coursesAt,stops} from '../../content/circuit'
import {challenge,goldTime} from '../../content/pace'
import {skills} from './players'
import {clear,entitled,round,topHorse} from './round'
const n=+(process.argv[2]?.slice(2)??2),list=stops.flatMap((_,i)=>coursesAt(i)).filter(challenge)
console.log(list.length+' courses\n| rider | hurry | clear | rails a round | time against gold: best tenth, middle |\n| --- | --- | --- | --- | --- |')
for(const who of ['good','near'] as const)for(const fast of [0,.3,.6,.9]){
 let ok=0,rails=0;const t:number[]=[]
 for(const c of list)for(let seed=1;seed<=n;seed++){const r=round(c,skills[who],{seed,traits:who==='near'?topHorse:entitled(145),fast});ok+=+clear(r);rails+=r.rails;if(r.status===1)t.push(r.time/goldTime(c,0))}
 t.sort((a,b)=>a-b);console.log(`| ${who} | ${fast} | ${(100*ok/list.length/n).toFixed(0)} % | ${(rails/list.length/n).toFixed(1)} | ${t[t.length/10|0]?.toFixed(3)}, ${t[t.length>>1]?.toFixed(3)} |`)
}
